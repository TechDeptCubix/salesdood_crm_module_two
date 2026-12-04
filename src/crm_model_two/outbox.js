/**
 * Offline outbox for lead entries.
 *
 * Every lead gets a client-generated id (clientId) and a unix timestamp (createdAt).
 * Photos are stored as Blobs in IndexedDB next to the lead, so nothing is lost if the
 * page is closed, the phone restarts or there is no signal. Everything is sent when the
 * connection is available, and removed from the device only after the server confirms it.
 *
 * The server should treat clientId as an idempotency key (same clientId twice = same lead),
 * and each photo's meta.clientPhotoId the same way, so a retry never creates duplicates.
 */

const DB_NAME = 'lead-outbox';
const DB_VERSION = 1;
const ENTRIES = 'entries';
const PHOTOS = 'photos';

export const SEND_TIMEOUT_MS = 12000;

/* ------------------------------ small helpers ------------------------------ */

export function newClientId() {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  } catch {
    /* fall through */
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;
}

export function formatBytes(n) {
  if (!Number.isFinite(n)) return '-';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let v = n;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i += 1;
  }
  return `${v >= 100 || i === 0 ? Math.round(v) : v.toFixed(1)} ${units[i]}`;
}

export function isQuotaError(err) {
  return err?.name === 'QuotaExceededError' || /quota/i.test(err?.message || '');
}

/**
 * true  = worth retrying later (no network, timeout, server down)
 * false = the server understood the request and said no (validation, auth, ...)
 */
export function isRetryableError(err) {
  if (err?.errors || err?.response?.data?.errors || err?.data?.errors) return false;
  const status = err?.status ?? err?.response?.status;
  if (typeof status === 'number' && status >= 400 && status < 500 && status !== 408 && status !== 429) {
    return false;
  }
  return true;
}

export function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('The server took too long to respond')), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/**
 * The API may answer { id }, { leadId }, { LeadId }, or just the number/string.
 * Returns the server lead id, or null if none can be found.
 */
export function extractLeadId(saved) {
  if (saved == null) return null;
  if (typeof saved === 'number' || typeof saved === 'string') return saved;
  return saved.id ?? saved.leadId ?? saved.LeadId ?? null;
}

/** The payload sent to onSubmitLead (also used by the background sync). */
export function buildLeadPayload(entry) {
  return {
    ...entry.lead,
    clientId: entry.clientId,
    clientCreatedAt: entry.createdAt,
    checkInLocation: entry.location || null,
    // At creation time. The backend should recalculate it from the real data.
    siteProofPending: !entry.location || entry.photoIds.length === 0
  };
}

/* ------------------------------- storage quota ------------------------------ */

export async function requestPersistence() {
  try {
    if (!navigator.storage?.persist) return 'unsupported';
    if (await navigator.storage.persisted()) return 'granted';
    return (await navigator.storage.persist()) ? 'granted' : 'denied';
  } catch {
    return 'unsupported';
  }
}

export async function getStorageEstimate() {
  try {
    if (!navigator.storage?.estimate) return null;
    const { usage = 0, quota = 0 } = await navigator.storage.estimate();
    return quota > 0 ? { usage, quota } : null;
  } catch {
    return null;
  }
}

/* ------------------------------ IndexedDB store ----------------------------- */

function createIdbStore() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available'));
      return;
    }
    let req;
    try {
      req = indexedDB.open(DB_NAME, DB_VERSION);
    } catch (err) {
      reject(err);
      return;
    }
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(ENTRIES)) {
        db.createObjectStore(ENTRIES, { keyPath: 'clientId' });
      }
      if (!db.objectStoreNames.contains(PHOTOS)) {
        const photos = db.createObjectStore(PHOTOS, { keyPath: 'id' });
        photos.createIndex('clientId', 'clientId');
      }
    };
    req.onerror = () => reject(req.error || new Error('Could not open the device database'));
    req.onblocked = () => reject(new Error('The device database is blocked by another tab'));
    req.onsuccess = () => {
      const db = req.result;
      // If the browser closes this connection (another tab upgrades the database, storage is
      // cleared, ...), forget it: the next getStore() call opens a fresh one.
      const forget = () => {
        storePromise = null;
      };
      db.onversionchange = () => {
        db.close();
        forget();
      };
      db.onclose = forget;
      resolve(buildIdbStore(db));
    };
  });
}

function buildIdbStore(db) {
  // Runs `work` inside one transaction and resolves when it has fully committed.
  const run = (names, mode, work) =>
    new Promise((resolve, reject) => {
      let tx;
      try {
        tx = db.transaction(names, mode);
      } catch (err) {
        reject(err);
        return;
      }
      let value = null;
      tx.oncomplete = () => resolve(value);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('Device storage transaction aborted'));
      work(tx, (v) => {
        value = v;
      });
    });

  return {
    mode: 'device',

    listEntries: () =>
      run([ENTRIES], 'readonly', (tx, set) => {
        const r = tx.objectStore(ENTRIES).getAll();
        r.onsuccess = () => set(r.result.sort((a, b) => a.createdAt - b.createdAt));
      }),

    getEntry: (id) =>
      run([ENTRIES], 'readonly', (tx, set) => {
        const r = tx.objectStore(ENTRIES).get(id);
        r.onsuccess = () => set(r.result || null);
      }),

    // Lead + photos are written in ONE transaction: all or nothing.
    saveEntry: (entry, photos) =>
      run([ENTRIES, PHOTOS], 'readwrite', (tx) => {
        tx.objectStore(ENTRIES).put(entry);
        const store = tx.objectStore(PHOTOS);
        photos.forEach((p) => store.put(p));
      }),

    // patch can be an object (merged) or a function (record) => newRecord, applied to the latest record
    updateEntry: (id, patch) =>
      run([ENTRIES], 'readwrite', (tx, set) => {
        const store = tx.objectStore(ENTRIES);
        const r = store.get(id);
        r.onsuccess = () => {
          const cur = r.result;
          if (!cur) {
            set(null);
            return;
          }
          const next = typeof patch === 'function' ? patch(cur) : { ...cur, ...patch };
          store.put(next);
          set(next);
        };
      }),

    deleteEntry: (id) =>
      run([ENTRIES, PHOTOS], 'readwrite', (tx) => {
        tx.objectStore(ENTRIES).delete(id);
        const photos = tx.objectStore(PHOTOS);
        const keys = photos.index('clientId').getAllKeys(id);
        keys.onsuccess = () => keys.result.forEach((k) => photos.delete(k));
      }),

    getPhoto: (id) =>
      run([PHOTOS], 'readonly', (tx, set) => {
        const r = tx.objectStore(PHOTOS).get(id);
        r.onsuccess = () => set(r.result || null);
      }),

    deletePhoto: (id) =>
      run([PHOTOS], 'readwrite', (tx) => {
        tx.objectStore(PHOTOS).delete(id);
      })
  };
}

/* ------------------- in-memory fallback (private mode, etc.) ----------------- */

function createMemoryStore() {
  const entries = new Map();
  const photos = new Map();
  return {
    mode: 'memory',
    async listEntries() {
      return [...entries.values()].sort((a, b) => a.createdAt - b.createdAt).map((e) => ({ ...e }));
    },
    async getEntry(id) {
      const e = entries.get(id);
      return e ? { ...e } : null;
    },
    async saveEntry(entry, ps) {
      entries.set(entry.clientId, { ...entry });
      ps.forEach((p) => photos.set(p.id, p));
    },
    async updateEntry(id, patch) {
      const cur = entries.get(id);
      if (!cur) return null;
      const next = typeof patch === 'function' ? patch({ ...cur }) : { ...cur, ...patch };
      entries.set(id, next);
      return { ...next };
    },
    async deleteEntry(id) {
      entries.delete(id);
      [...photos.values()].filter((p) => p.clientId === id).forEach((p) => photos.delete(p.id));
    },
    async getPhoto(id) {
      return photos.get(id) || null;
    },
    async deletePhoto(id) {
      photos.delete(id);
    }
  };
}

let storePromise = null;

/** The device database, or an in-memory fallback when the browser does not allow it. */
export function getStore() {
  if (!storePromise) {
    storePromise = createIdbStore().catch(() => createMemoryStore());
  }
  return storePromise;
}

/* ---------------------------------- sync ----------------------------------- */

const locationStillNeeded = (e, handlers) =>
  !!e.location &&
  !e.locationInLead &&
  !e.locationSynced &&
  typeof handlers.onUpdateLeadLocation === 'function';

/**
 * Sends one entry: lead first (so the manager sees it), then the late location,
 * then photos one by one. Returns true when nothing is left for this entry.
 * Never throws: failures are stored on the entry as lastError.
 */
export async function syncEntry(store, entry, handlers, onProgress = () => {}) {
  let cur = entry;
  try {
    // 1) the lead itself
    if (!cur.leadId) {
      const payload = buildLeadPayload(cur);
      const sentLocation = !!payload.checkInLocation;
      const saved = await handlers.onSubmitLead(payload);
      const savedId = extractLeadId(saved);
      if (!savedId) throw new Error('The server did not return a lead id');
      cur =
        (await store.updateEntry(cur.clientId, (e) => ({
          ...e,
          leadId: savedId,
          locationInLead: sentLocation,
          lastError: ''
        }))) || { ...cur, leadId: savedId, locationInLead: sentLocation };
      handlers.onLeadConfirmed?.(cur.clientId, savedId);
      await onProgress();
    }

    // 2) a location that arrived after the lead was sent
    cur = (await store.getEntry(cur.clientId)) || cur;
    if (locationStillNeeded(cur, handlers)) {
      await handlers.onUpdateLeadLocation(cur.leadId, cur.location);
      cur = (await store.updateEntry(cur.clientId, { locationSynced: true, lastError: '' })) || cur;
      await onProgress();
    }

    // 3) photos, one at a time (gentle on mobile data)
    for (const photoId of [...cur.photoIds]) {
      const photo = await store.getPhoto(photoId);
      if (photo) {
        const file = new File([photo.blob], photo.name, { type: photo.type });
        await handlers.onUploadLeadImage(cur.leadId, file, { clientPhotoId: photo.id, ...photo.meta });
        await store.deletePhoto(photoId);
      }
      cur =
        (await store.updateEntry(cur.clientId, (e) => ({
          ...e,
          photoIds: e.photoIds.filter((id) => id !== photoId),
          lastError: ''
        }))) || cur;
      await onProgress();
    }

    // 4) finished? (re-read: a location may have arrived while we were uploading)
    cur = (await store.getEntry(cur.clientId)) || cur;
    if (cur.photoIds.length === 0 && !cur.awaitingLocation && !locationStillNeeded(cur, handlers)) {
      await store.deleteEntry(cur.clientId);
      handlers.onEntryComplete?.(cur);
      await onProgress();
      return true;
    }
    return false;
  } catch (err) {
    await store
      .updateEntry(entry.clientId, (e) => ({
        ...e,
        attempts: (e.attempts || 0) + 1,
        lastError: err?.message || 'Sync failed'
      }))
      .catch(() => {});
    await onProgress();
    return false;
  }
}

/** Sends every waiting entry, oldest first. Returns the entries that were completed. */
export async function runSync(store, handlers, onProgress = () => {}) {
  const completed = [];
  const list = await store.listEntries();
  for (const entry of list) {
    // eslint-disable-next-line no-await-in-loop
    const done = await syncEntry(store, entry, handlers, onProgress);
    if (done) completed.push(entry);
  }
  return completed;
}

/* ---------------------------- status text for the UI ------------------------- */

export function describeEntry(entry, { online, syncing }) {
  const photos = entry.photoIds.length;
  const locationWaiting =
    entry.awaitingLocation || (!!entry.location && !entry.locationInLead && !entry.locationSynced);
  const waiting = [
    photos ? `${photos} photo${photos > 1 ? 's' : ''}` : null,
    locationWaiting ? 'location' : null
  ]
    .filter(Boolean)
    .join(' and ');

  if (!entry.leadId) {
    let detail = 'Waiting to send';
    if (entry.lastError) detail = `Last attempt failed: ${entry.lastError}`;
    else if (!online) detail = 'Waiting for network';
    else if (syncing) detail = 'Sending...';
    return {
      serverSaved: false,
      tone: entry.lastError ? 'error' : 'warn',
      title: 'Saved on this device, not sent yet',
      detail
    };
  }
  let detail = 'Finishing up...';
  if (waiting) detail = `${waiting} still to upload`;
  if (entry.lastError) detail += `. Last attempt failed: ${entry.lastError}`;
  return {
    serverSaved: true,
    tone: entry.lastError ? 'error' : 'ok',
    title: 'Lead saved (your manager can see it)',
    detail
  };
}