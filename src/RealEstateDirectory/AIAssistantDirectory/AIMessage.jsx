import React from "react";
import { User, Sparkles } from "lucide-react";

const AIMessage = ({ message }) => {
  const isUser = message.role === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="flex-shrink-0 mt-1">
          <div className="p-2 bg-indigo-500/10 rounded-xl">
            <Sparkles className="w-4 h-4 text-indigo-500" />
          </div>
        </div>
      )}

      <div
        className={`max-w-[85%] ${isUser ? "order-1" : ""}`}
      >
        <div className="flex items-center gap-2 mb-1.5">
          {isUser ? (
            <>
              <span className="text-xs font-bold text-slate-500">You</span>
              <User className="w-3 h-3 text-slate-400" />
            </>
          ) : (
            <>
              <Sparkles className="w-3 h-3 text-indigo-400" />
              <span className="text-xs font-bold text-indigo-600">
                AI Property Assistant
              </span>
            </>
          )}
        </div>

        <div
          className={`rounded-xl px-4 py-3 ${
            isUser
              ? "bg-indigo-600 text-white"
              : "bg-white border border-slate-200/80 shadow-sm"
          }`}
        >
          {isUser ? (
            <p className="text-sm font-medium">{message.content.text}</p>
          ) : (
            <div className="space-y-4">{message.content}</div>
          )}
        </div>
      </div>

      {isUser && (
        <div className="flex-shrink-0 mt-1">
          <div className="p-2 bg-slate-200 rounded-xl">
            <User className="w-4 h-4 text-slate-500" />
          </div>
        </div>
      )}
    </div>
  );
};

export default AIMessage;
