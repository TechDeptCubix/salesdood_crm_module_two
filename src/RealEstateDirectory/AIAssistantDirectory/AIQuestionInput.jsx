import React, { useRef, useEffect } from "react";
import { Sparkles, Send } from "lucide-react";

const AIQuestionInput = ({ input, setInput, onSubmit }) => {
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="relative">
      <div className="flex items-center bg-white border border-slate-200 rounded-xl shadow-sm focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-400 transition-all">
        <div className="pl-4 py-3">
          <Sparkles className="w-5 h-5 text-indigo-400" />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about your portfolio..."
          className="flex-1 px-3 py-3 text-sm font-medium text-slate-700 placeholder-slate-400 bg-transparent focus:outline-none"
        />
        <button
          onClick={onSubmit}
          disabled={!input.trim()}
          className="mr-2 p-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:cursor-not-allowed text-white rounded-lg transition-all"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default AIQuestionInput;
