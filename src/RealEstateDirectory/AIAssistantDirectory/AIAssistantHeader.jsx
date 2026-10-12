import React from "react";
import { Sparkles } from "lucide-react";

const AIAssistantHeader = () => {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-indigo-500/10 rounded-xl">
          <Sparkles className="w-5 h-5 text-indigo-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            AI Assistant
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Ask questions about your properties, tenants, contracts, rent and
            maintenance.
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-xs font-semibold text-emerald-700">
          AI Assistant
        </span>
      </div>
    </div>
  );
};

export default AIAssistantHeader;
