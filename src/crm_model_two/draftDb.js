const DB_NAME = 'salesdood_crm_model_two_lead_drafts_v1';
const DB_VERSION = 1;
const DRAFTS_STORE = 'drafts';
const PHOTOS_STORE = 'draftPhotos';

function openDraftDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(DRAFTS_STORE)) {
        db.createObjectStore(DRAFTS_STORE, { keyPath: 'draftId' });
      }
      if (!db.objectStoreNames.contains(PHOTOS_STORE)) {
        const photoStore = db.createObjectStore(PHOTOS_STORE, { keyPath: 'id' });
        photoStore.createIndex('byDraftId', 'draftId', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/**
 * Creates or patches an active draft record in IndexedDB by draftId.
 */
export async function upsertDraft(draftId, patch) {
  const db = await openDraftDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DRAFTS_STORE, 'readwrite');
    const store = tx.objectStore(DRAFTS_STORE);
    const getReq = store.get(draftId);

    getReq.onsuccess = () => {
      const existing = getReq.result || { draftId, createdAt: Date.now() };
      const updated = {
        ...existing,
        ...patch,
        draftId,
        updatedAt: Date.now()
      };
      store.put(updated);
    };

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * Retrieves the most recently updated unfinished draft (if the app crashed/reloaded).
 */
export async function getLatestDraft() {
  const db = await openDraftDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DRAFTS_STORE, 'readonly');
    const store = tx.objectStore(DRAFTS_STORE);
    const req = store.getAll();

    req.onsuccess = () => {
      const list = req.result || [];
      if (list.length === 0) {
        resolve(null);
        return;
      }
      list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      resolve(list[0]);
    };
    req.onerror = () => reject(req.error);
  });
}

/**
 * Saves a compressed photo Blob locally to IndexedDB first, tied to draftId.
 */
export async function saveDraftPhoto(photoRecord) {
  const db = await openDraftDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PHOTOS_STORE, 'readwrite');
    tx.objectStore(PHOTOS_STORE).put(photoRecord);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * Loads all locally stored photos belonging to a draftId.
 */
export async function getDraftPhotos(draftId) {
  const db = await openDraftDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PHOTOS_STORE, 'readonly');
    const index = tx.objectStore(PHOTOS_STORE).index('byDraftId');
    const req = index.getAll(draftId);
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

/**
 * Deletes a single photo from IndexedDB when removed by user.
 */
export async function deleteDraftPhoto(photoId) {
  const db = await openDraftDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PHOTOS_STORE, 'readwrite');
    tx.objectStore(PHOTOS_STORE).delete(photoId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * Clears the draft and its local draft photos once handed over to Outbox/Server.
 */
export async function clearDraft(draftId) {
  const db = await openDraftDb();
  const photos = await getDraftPhotos(draftId);
  return new Promise((resolve, reject) => {
    const tx = db.transaction([DRAFTS_STORE, PHOTOS_STORE], 'readwrite');
    tx.objectStore(DRAFTS_STORE).delete(draftId);
    const photoStore = tx.objectStore(PHOTOS_STORE);
    photos.forEach((p) => photoStore.delete(p.id));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllDrafts() {
  const db = await openDraftDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DRAFTS_STORE, 'readonly');
    const store = tx.objectStore(DRAFTS_STORE);
    const req = store.getAll();

    req.onsuccess = () => {
      const list = req.result || [];
      // Sort newest first
      list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      resolve(list);
    };
    req.onerror = () => reject(req.error);
  });
}