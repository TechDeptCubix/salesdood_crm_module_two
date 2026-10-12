import React from "react";
import { Sparkles } from "lucide-react";

const AIWelcome = () => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="p-4 bg-indigo-500/10 rounded-2xl mb-4">
        <Sparkles className="w-8 h-8 text-indigo-500" />
      </div>
      <h2 className="text-xl font-bold text-slate-900 tracking-tight">
        AI Property Assistant
      </h2>
      <p className="text-sm text-slate-500 mt-2 text-center max-w-md">
        Ask questions about your properties, tenants, contracts, rent, payments
        and maintenance.
      </p>
    </div>
  );
};

export default AIWelcome;
