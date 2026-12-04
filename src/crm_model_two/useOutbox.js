import { useCallback, useEffect, useRef, useState } from 'react';
import { getStore, runSync } from './outbox';

/**
 * React hook around the outbox.
 *  - syncs when the app opens, when the phone comes back online, when the tab becomes visible again,
 *    and when syncNow() is called (manual "Retry upload")
 *  - exposes the entries that are still waiting on this device
 *
 * handlers: { onSubmitLead, onUpdateLeadLocation, onUploadLeadImage, onEntryComplete }
 */
export function useOutbox(handlers) {
  const [entries, setEntries] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const [online, setOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine !== false
  );
  const [notice, setNotice] = useState('');
  const [storageMode, setStorageMode] = useState('device'); // 'device' | 'memory'
  const [confirmedLeadIds, setConfirmedLeadIds] = useState({}); // clientId -> server lead id

  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;
  const syncingRef = useRef(false);
  const rerunRef = useRef(false);
  const mountedRef = useRef(true);
  const noticeTimer = useRef(null);

  const refresh = useCallback(async () => {
    try {
      const store = await getStore();
      const list = await store.listEntries();
      if (!mountedRef.current) return;
      setEntries(list);
      setStorageMode(store.mode);
    } catch {
      /* ignore: the panel simply keeps its last state */
    }
  }, []);

  const syncNow = useCallback(async () => {
    if (syncingRef.current) {
      rerunRef.current = true; // something changed mid-sync: go around once more
      return;
    }
    syncingRef.current = true;
    if (mountedRef.current) setSyncing(true);
    const completed = [];
    try {
      do {
        rerunRef.current = false;
        if (typeof navigator !== 'undefined' && navigator.onLine === false) break;
        const store = await getStore();
        const h = handlersRef.current;
        // eslint-disable-next-line no-await-in-loop
        const done = await runSync(
          store,
          {
            onSubmitLead: (p) => h.onSubmitLead(p),
            onUpdateLeadLocation: h.onUpdateLeadLocation
              ? (id, loc) => h.onUpdateLeadLocation(id, loc)
              : undefined,
            onUploadLeadImage: (id, file, meta) => {
              if (!h.onUploadLeadImage) throw new Error('Photo upload is not configured');
              return h.onUploadLeadImage(id, file, meta);
            },
            onLeadConfirmed: (clientId, leadId) => {
              if (mountedRef.current) setConfirmedLeadIds((prev) => ({ ...prev, [clientId]: leadId }));
            },
            onEntryComplete: (entry) => h.onEntryComplete?.(entry)
          },
          refresh
        );
        completed.push(...done);
      } while (rerunRef.current);
    } catch {
      // Device storage problem while listing entries: leave everything as it is,
      // the next trigger (online, app open, Retry upload) tries again.
    } finally {
      syncingRef.current = false;
      if (mountedRef.current) setSyncing(false);
      await refresh();
    }

    // Only announce entries that waited a while (not the ones that synced right after Save)
    const late = completed.filter((e) => Date.now() - e.createdAt > 20000);
    if (late.length > 0 && mountedRef.current) {
      setNotice(`${late.length} saved lead${late.length > 1 ? 's' : ''} fully synced`);
      clearTimeout(noticeTimer.current);
      noticeTimer.current = setTimeout(() => mountedRef.current && setNotice(''), 8000);
    }
  }, [refresh]);

  useEffect(() => {
    mountedRef.current = true;

    (async () => {
      try {
        const store = await getStore();
        // A location request from an earlier session can never finish: stop waiting for it.
        const list = await store.listEntries();
        await Promise.all(
          list
            .filter((e) => e.awaitingLocation)
            .map((e) => store.updateEntry(e.clientId, { awaitingLocation: false }))
        );
      } catch {
        /* ignore */
      }
      await refresh();
      syncNow(); // app opened
    })();

    const onOnline = () => {
      setOnline(true);
      syncNow(); // phone is back online
    };
    const onOffline = () => setOnline(false);
    const onVisible = () => {
      if (document.visibilityState === 'visible') syncNow();
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      mountedRef.current = false;
      clearTimeout(noticeTimer.current);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refresh, syncNow]);

  /** Stores a lead (+ photos) on the device, then starts sending. Rejects if the device cannot store it. */
  const enqueue = useCallback(
    async (entry, photos) => {
      const store = await getStore();
      await store.saveEntry(entry, photos);
      await refresh();
      syncNow();
      return entry;
    },
    [refresh, syncNow]
  );

  /** Called when the GPS request that was still running at Save time finishes. */
  const resolveLocation = useCallback(
    async (clientId, loc) => {
      try {
        const store = await getStore();
        await store.updateEntry(clientId, { location: loc || null, awaitingLocation: false });
        await refresh();
        syncNow();
      } catch {
        /* ignore: the lead stays pending site proof */
      }
    },
    [refresh, syncNow]
  );

  return { entries, syncing, online, notice, storageMode, confirmedLeadIds, enqueue, resolveLocation, syncNow };
}
