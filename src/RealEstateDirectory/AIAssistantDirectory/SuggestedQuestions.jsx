import React from "react";
import { SUGGESTED_QUESTIONS } from "./dummyData";

const SuggestedQuestions = ({ onAsk }) => {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
        Suggested Questions
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {SUGGESTED_QUESTIONS.map((q, idx) => (
          <button
            key={idx}
            onClick={() => onAsk(q)}
            className="text-left p-3.5 bg-white border border-slate-200/80 rounded-xl hover:border-indigo-300 hover:bg-indigo-50/30 transition-all group"
          >
            <div className="flex items-start gap-2.5">
              <span className="flex-shrink-0 w-5 h-5 bg-slate-100 group-hover:bg-indigo-100 rounded-md flex items-center justify-center text-[11px] font-bold text-slate-500 group-hover:text-indigo-600 transition-colors">
                {idx + 1}
              </span>
              <span className="text-sm font-medium text-slate-600 group-hover:text-slate-800 transition-colors leading-snug">
                {q}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default SuggestedQuestions;
