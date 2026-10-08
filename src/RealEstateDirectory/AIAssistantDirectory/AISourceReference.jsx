import React from "react";

const AISourceReference = ({ dateRange = "01 Sep 2026 – 19 Sep 2026" }) => {
  return (
    <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100">
      <div>
        <p className="text-[11px] font-semibold text-slate-400">
          Based on ERP records
        </p>
        <p className="text-[11px] text-slate-400 mt-0.5">{dateRange}</p>
      </div>
      <button className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
        View records →
      </button>
    </div>
  );
};

export default AISourceReference;
