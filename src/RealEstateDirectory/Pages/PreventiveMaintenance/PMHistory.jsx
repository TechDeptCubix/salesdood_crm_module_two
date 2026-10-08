import React from "react";
import { CheckCircle, Clock } from "lucide-react";

const formatDisplayDate = (dateStr) => {
  if (!dateStr) return "-";
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
};

const PMHistory = ({ history = [] }) => {
  if (history.length === 0) {
    return (
      <div className="text-center py-8 text-sm text-slate-400">
        No maintenance history available.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {history.map((entry, idx) => (
        <div
          key={idx}
          className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100"
        >
          <div className="mt-0.5">
            {entry.status === "Completed" ? (
              <CheckCircle className="w-4 h-4 text-emerald-500" />
            ) : (
              <Clock className="w-4 h-4 text-amber-500" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700">
                {entry.service}
              </span>
              <span className="text-xs text-slate-400">
                {formatDisplayDate(entry.date)}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-1">
              <span
                className={`text-[11px] font-bold uppercase tracking-wider ${
                  entry.status === "Completed"
                    ? "text-emerald-600"
                    : "text-amber-600"
                }`}
              >
                {entry.status}
              </span>
              {entry.technician && (
                <span className="text-xs text-slate-500">
                  Technician: {entry.technician}
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default PMHistory;
