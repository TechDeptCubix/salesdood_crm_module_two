import React, { useEffect, useState } from 'react';
import { getStorageEstimate, formatBytes } from './outbox';

const LOW_SPACE_BYTES = 50 * 1024 * 1024;

const PERSIST_TEXT = {
  granted: { text: 'Protected: the browser will not clear this data automatically', tone: 'text-emerald-700' },
  denied: { text: 'Not protected: the browser may clear this data. Sync before clearing browser data', tone: 'text-amber-700' },
  unsupported: { text: 'Protection not supported on this browser. Sync before clearing browser data', tone: 'text-amber-700' }
};

/**
 * Pie chart of this website's storage on the device: free space vs space used by the app
 * (saved leads and photos waiting to sync). Numbers are per website (origin), like localStorage.
 */
export function StorageGauge({ refreshKey, persistStatus }) {
  const [info, setInfo] = useState(null);

  useEffect(() => {
    let alive = true;
    getStorageEstimate().then((i) => alive && setInfo(i));
    return () => {
      alive = false;
    };
  }, [refreshKey, persistStatus]);

  if (!info) return null;

  const free = Math.max(0, info.quota - info.usage);
  const usedFraction = Math.min(1, info.usage / info.quota);
  const low = free < LOW_SPACE_BYTES;
  const persist = PERSIST_TEXT[persistStatus];

  // A real pie: a circle of radius 16 drawn with a 32px stroke fills the whole disc.
  const R = 16;
  const C = 2 * Math.PI * R;

  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
      <svg
        viewBox="0 0 64 64"
        className="w-14 h-14 shrink-0"
        role="img"
        aria-label={`Device storage: ${formatBytes(free)} free of ${formatBytes(info.quota)}`}
      >
        <circle cx="32" cy="32" r="32" fill={low ? '#fecaca' : '#a7f3d0'} />
        {usedFraction > 0 && (
          <circle
            cx="32"
            cy="32"
            r={R}
            fill="none"
            stroke={low ? '#dc2626' : '#f59e0b'}
            strokeWidth="32"
            strokeDasharray={`${usedFraction * C} ${C}`}
            transform="rotate(-90 32 32)"
          />
        )}
      </svg>

      <div className="min-w-0 text-xs leading-relaxed">
        <div className="font-semibold text-slate-800">Device storage</div>
        <div className="text-slate-600">
          <span className="inline-block w-2 h-2 rounded-full align-baseline mr-1" style={{ background: low ? '#fecaca' : '#a7f3d0' }} />
          {formatBytes(free)} free of {formatBytes(info.quota)}
        </div>
        <div className="text-slate-600">
          <span className="inline-block w-2 h-2 rounded-full align-baseline mr-1" style={{ background: low ? '#dc2626' : '#f59e0b' }} />
          {formatBytes(info.usage)} used by this app
        </div>
        {low && (
          <div className="font-medium text-rose-600">Low space: sync your leads or free up space on the phone</div>
        )}
        {persist && <div className={persist.tone}>{persist.text}</div>}
      </div>
    </div>
  );
}
