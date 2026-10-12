import React, { useState, useRef, useEffect } from "react";
import { detectQuestionType } from "./dummyData";
import AIAssistantHeader from "./AIAssistantHeader";
import AIWelcome from "./AIWelcome";
import AIQuestionInput from "./AIQuestionInput";
import SuggestedQuestions from "./SuggestedQuestions";
import AIMessage from "./AIMessage";
import { renderAIResponse } from "./AIResponseRenderers";

const AIAssistant = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const conversationEndRef = useRef(null);

  const scrollToBottom = () => {
    conversationEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (questionText) => {
    const text = questionText || input.trim();
    if (!text) return;

    const userMessage = {
      id: Date.now(),
      role: "user",
      content: { text },
    };

    const questionType = detectQuestionType(text);

    const assistantMessage = {
      id: Date.now() + 1,
      role: "assistant",
      questionType,
      content: renderAIResponse(questionType),
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setInput("");
  };

  const handleSuggestedQuestion = (question) => {
    setInput(question);
    setTimeout(() => handleSubmit(question), 50);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      <div className="p-6 pb-0">
        <AIAssistantHeader />
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {messages.length === 0 ? (
          <div className="max-w-3xl mx-auto space-y-8">
            <AIWelcome />
            <AIQuestionInput
              input={input}
              setInput={setInput}
              onSubmit={() => handleSubmit()}
            />
            <SuggestedQuestions onAsk={handleSuggestedQuestion} />
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="space-y-5">
              {messages.map((msg) => (
                <AIMessage key={msg.id} message={msg} />
              ))}
              <div ref={conversationEndRef} />
            </div>
          </div>
        )}
      </div>

      {messages.length > 0 && (
        <div className="sticky bottom-0 bg-slate-50/90 backdrop-blur-sm border-t border-slate-200/50 p-4">
          <div className="max-w-3xl mx-auto">
            <AIQuestionInput
              input={input}
              setInput={setInput}
              onSubmit={() => handleSubmit()}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AIAssistant;
