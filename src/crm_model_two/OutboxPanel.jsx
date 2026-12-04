import React from 'react';
import { CheckCircle2, AlertCircle, CloudOff, Loader2, RefreshCw, Clock } from 'lucide-react';
import { describeEntry } from './outbox';

const TONE = {
  ok: { box: 'border-emerald-200', icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />, title: 'text-emerald-800' },
  warn: { box: 'border-amber-200', icon: <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />, title: 'text-amber-800' },
  error: { box: 'border-rose-200', icon: <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />, title: 'text-rose-800' }
};

/**
 * Shows what is still waiting on this device, and lets the user retry manually.
 * Renders nothing when everything is synced (except a short notice / offline hint).
 */
export function OutboxPanel({ entries, online, syncing, notice, storageMode, onSyncNow }) {
  const waiting = entries.length;

  return (
    <>
      {notice && (
        <div className="bg-emerald-50/80 border-b border-emerald-100 text-emerald-900 text-xs px-5 py-3 flex items-center gap-2.5 font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          {notice}
        </div>
      )}

      {!online && (
        <div className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs px-5 py-3 flex items-center gap-2.5 font-medium">
          <CloudOff className="w-4 h-4 text-slate-500 shrink-0" />
          You are offline. Leads are saved on this device and will sync automatically when the connection returns.
        </div>
      )}

      {storageMode === 'memory' && waiting > 0 && (
        <div className="bg-rose-50 border-b border-rose-100 text-rose-800 text-xs px-5 py-3 flex items-start gap-2.5 font-medium">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          This browser does not allow offline storage (private mode?). Keep this page open until everything is sent.
        </div>
      )}

      {waiting > 0 && (
        <div className="bg-amber-50/70 border-b border-amber-100 px-5 py-3.5 text-xs space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-amber-900">
              Saved on this device, not yet synced ({waiting})
            </span>
            <button
              type="button"
              onClick={onSyncNow}
              disabled={syncing || !online}
              className="inline-flex items-center gap-1.5 bg-white border border-amber-200 hover:bg-amber-100 disabled:opacity-50 text-amber-900 font-semibold px-3 py-1.5 rounded-lg transition-colors"
            >
              {syncing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
              {syncing ? 'Syncing...' : 'Retry upload'}
            </button>
          </div>

          <ul className="space-y-2">
            {entries.map((entry) => {
              const d = describeEntry(entry, { online, syncing });
              const tone = TONE[d.tone] || TONE.warn;
              return (
                <li key={entry.clientId} className={`flex items-start gap-2.5 rounded-lg bg-white border ${tone.box} p-2.5`}>
                  {tone.icon}
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-slate-800 truncate">
                      {entry.lead?.customerName || 'Lead'}{' '}
                      <span className="font-normal text-slate-500">
                        · {new Date(entry.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className={`font-medium ${tone.title}`}>{d.title}</div>
                    <div className="text-slate-600 break-words">{d.detail}</div>
                  </div>
                </li>
              );
            })}
          </ul>

          <p className="text-amber-800">
            Do not clear browser data or switch phones until this reaches 0. A lead that shows "your manager can see it"
            is already safe on the server; only its photos or location are still waiting.
          </p>
        </div>
      )}
    </>
  );
}
