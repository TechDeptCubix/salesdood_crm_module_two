import React, { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { getStorageEstimate, formatBytes } from './outbox';

const LOW_BYTES = 50 * 1024 * 1024; // warn below 50 MB
const FULL_BYTES = 5 * 1024 * 1024; // treat as "no more space" below 5 MB

/**
 * Shows nothing while there is enough space. Appears only when the device storage
 * available to this website is running low or is used up.
 * onFullChange(true) lets the form disable Take Photo when there is no space left.
 */
export function StorageWarning({ refreshKey, onFullChange }) {
  const [info, setInfo] = useState(null);

  useEffect(() => {
    let alive = true;
    getStorageEstimate().then((i) => alive && setInfo(i));
    return () => {
      alive = false;
    };
  }, [refreshKey]);

  const free = info ? Math.max(0, info.quota - info.usage) : Infinity;
  const full = free < FULL_BYTES;
  const low = free < LOW_BYTES;

  useEffect(() => {
    onFullChange?.(full);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full]);

  if (!low) return null;

  return (
    <div
      className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium ${
        full ? 'border-rose-200 bg-rose-50 text-rose-800' : 'border-amber-200 bg-amber-50 text-amber-800'
      }`}
      role="alert"
    >
      <AlertCircle className={`w-4 h-4 shrink-0 mt-0.5 ${full ? 'text-rose-600' : 'text-amber-600'}`} />
      <span>
        {full
          ? 'No storage left on this device, so new photos cannot be saved. Let your saved leads sync or free up space on the phone, then try again.'
          : `Phone storage is running low (${formatBytes(free)} left). Let your saved leads sync or free up space soon.`}
      </span>
    </div>
  );
}
