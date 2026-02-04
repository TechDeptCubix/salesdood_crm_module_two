import axios from "axios";
import {
  FolderOpen,
  Mic,
  Plus,
  Send,
  Sparkles,
  Square,
  SquareArrowOutUpRight,
  X,
} from "lucide-react";
import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const ChatAssistantModal = ({ setIsAssistantOpen }) => {
  const API_PATHS = JSON.parse(localStorage.getItem("apiPaths") || "[]");
  const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";
  const COMPANY_CODE = localStorage.getItem("companyCode") || "SUNRISEWEB";
  const DEPARTMENT =
    localStorage.getItem("currentSelectedDepartment") || "MAIN";

  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcription, setTranscription] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [audioMessages, setAudioMessages] = useState([]);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const assistantRef = useRef(null);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  function bufferToWave(abuffer, len) {
    let numOfChan = abuffer.numberOfChannels,
      length = len * numOfChan * 2 + 44,
      buffer = new ArrayBuffer(length),
      view = new DataView(buffer),
      channels = [],
      i,
      sample,
      offset = 0,
      pos = 0;

    // Write WAV header
    setUint32(0x46464952); // "RIFF"
    setUint32(length - 8); // file length - 8
    setUint32(0x45564157); // "WAVE"
    setUint32(0x20746d66); // "fmt " chunk
    setUint32(16); // length = 16
    setUint16(1); // PCM (uncompressed)
    setUint16(numOfChan);
    setUint32(abuffer.sampleRate);
    setUint32(abuffer.sampleRate * 2 * numOfChan); // avg. bytes/sec
    setUint16(numOfChan * 2); // block-align
    setUint16(16); // 16-bit
    setUint32(0x61746164); // "data" - chunk
    setUint32(length - pos - 4); // chunk length

    // Write interleaved samples
    for (i = 0; i < abuffer.numberOfChannels; i++)
      channels.push(abuffer.getChannelData(i));

    while (pos < length) {
      for (i = 0; i < numOfChan; i++) {
        // interleave channels
        sample = Math.max(-1, Math.min(1, channels[i][offset])); // clamp
        sample = sample < 0 ? sample * 0x8000 : sample * 0x7fff; // scale to 16-bit signed int
        view.setInt16(pos, sample, true); // update data chunk
        pos += 2;
      }
      offset++;
    }

    return new Blob([buffer], { type: "audio/wav" });

    function setUint16(data) {
      view.setUint16(pos, data, true);
      pos += 2;
    }
    function setUint32(data) {
      view.setUint32(pos, data, true);
      pos += 4;
    }
  }
  async function convertToMonoWav(audioBuffer, targetSampleRate = 60) {
    // 1. Get raw PCM data from the first channel (Mono)
    const rawData = audioBuffer.getChannelData(0);

    // 2. Manual Resampling Logic
    const ratio = audioBuffer.sampleRate / targetSampleRate;
    const newLength = Math.max(1, Math.floor(rawData.length / ratio));
    const resampledData = new Float32Array(newLength);

    for (let i = 0; i < newLength; i++) {
      // Basic linear interpolation/picking
      resampledData[i] = rawData[Math.floor(i * ratio)];
    }

    // 3. Create a mock buffer object for bufferToWave
    // We mimic the structure bufferToWave expects
    const mockBuffer = {
      numberOfChannels: 1,
      sampleRate: targetSampleRate,
      getChannelData: () => resampledData,
      length: newLength,
    };

    return bufferToWave(mockBuffer, newLength);
  }

  const toggleRecording = async () => {
    if (!isRecording) {
      // ===== START RECORDING =====
      try {
        setTranscription("");
        setInputValue(""); // Clear input when starting

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        streamRef.current = stream;

        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        chunksRef.current = [];

        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunksRef.current.push(e.data);
        };

        mediaRecorder.onstop = async () => {
          // Set processing state immediately
          setIsProcessing(true);
          setIsRecording(false);

          const recordedBlob = new Blob(chunksRef.current);
          const audioUrl = URL.createObjectURL(recordedBlob);
          const arrayBuffer = await recordedBlob.arrayBuffer();

          const audioContext = new AudioContext();
          const decodedBuffer = await audioContext.decodeAudioData(arrayBuffer);

          // 1. Convert for Backend (16000Hz Mono)
          const wav60HzBlob = await convertToMonoWav(decodedBuffer, 16000);

          // 2. Update State to show in Chat
          const newMessage = {
            id: Date.now(),
            blob: recordedBlob,
            url: audioUrl,
            createdAt: new Date().toLocaleTimeString(),
          };

          setAudioMessages((prev) => [...prev, newMessage]);

          // 3. Prepare Upload
          const formData = new FormData();
          formData.append("audioFile", wav60HzBlob, "recorded.wav");

          try {
            const response = await axios.post(
              `${BASE_URL}/api/CRMAIAssistantRequestAIAVoice/transcribe?userId=admin`,
              formData,
              { headers: { "Content-Type": "multipart/form-data" } },
            );

            // Show the transcription in the input
            const text = response.data.transcription || "";
            setTranscription(text);
            setInputValue(text);

            // Focus the input so user can review/send
            setTimeout(() => {
              const el = document.querySelector("#cubina-input");
              el?.focus();
            }, 50);
          } catch (err) {
            console.error("Backend upload failed:", err);
            setInputValue(""); // Clear on error
          } finally {
            // Clean up mic and state
            streamRef.current?.getTracks().forEach((track) => track.stop());
            setIsProcessing(false);
          }
        };

        mediaRecorder.start();
        setIsRecording(true);
      } catch (err) {
        console.error("Microphone error:", err);
        alert("Microphone access denied or unavailable");
        setIsRecording(false);
      }
    } else {
      // ===== STOP RECORDING =====
      // Request data and stop immediately to reduce delay
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        mediaRecorderRef.current.stop();
      }
    }
  };
  // Logic for suggestion pills
  const showSuggestions = inputValue.trim().length > 0;

  const handleSuggestionClick = (type) => {
    const text =
      type === "statement"
        ? `show statement of ${inputValue}`
        : `show outstanding of ${inputValue}`;

    setInputValue(text);
    // Optional: Auto-send the message immediately
    // handleSendText(text);
  };
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hello! I'm Cubina. How can I help you navigate your ERP today?",
      time: "Just now",
    },
  ]);
  const [loading, setLoading] = useState(false);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSendText = async (textOverride = "") => {
    const query = textOverride || inputValue;
    if (!query.trim()) return;

    const userMessage = {
      role: "user",
      text: query,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setLoading(true);

    try {
      const payload = {
        Question: query,
        CmpCode: COMPANY_CODE,
        DeptNo: DEPARTMENT,
        History: [],
      };

      const response = await axios.post(`${BASE_URL}/api/chatbot/ask`, payload);
      const resData = response.data;
      const intent = resData.intent?.intent || resData.intent;

      let assistantMessage = {
        role: "assistant",
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        intent: intent,
        tableData: resData.data || [],
      };

      if (intent === "STATEMENT_OF_ACCOUNT" && resData.data?.length > 0) {
        // 1. Identify the last row to get the final Closing Balance
        const lastRow = resData.data[resData.data.length - 1];

        // 2. Map the data using the root-level keys from your JSON
        assistantMessage.text = `Statement of ${resData.customerName || "Account"}`;
        assistantMessage.accountInfo = {
          name: resData.customerName,
          code: resData.account,
          // Use the BALANCE from the very last entry in the list
          balance: lastRow.BALANCE || 0,
        };
      } else if (
        intent === "OUTSTANDING_OF_ACCOUNT" &&
        resData.data?.length > 0
      ) {
        // Extracting the single value from the Outstanding Balance key
        const outstandingVal = resData.data[0]["Outstanding Balance"] || 0;
        assistantMessage.text = `Outstanding Balance for ${resData.customerName || "Account"}`;
        assistantMessage.accountInfo = {
          name: resData.customerName,
          code: resData.account,
          balance: outstandingVal,
          isOutstanding: true,
        };
        // We can clear tableData if we only want to show the balance card for this intent
        assistantMessage.tableData = [];
      } else if (intent === "unknown") {
        assistantMessage.text =
          "I'm sorry, I couldn't find that information. Could you try rephrasing?";
      } else {
        assistantMessage.text = `Here is the ${intent?.replace(/_/g, " ") || "requested data"}:`;
      }

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error("Chat Error:", err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Connection error.", time: "Now" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const ChatTable = ({ data }) => {
    if (!data || data.length === 0) return null;

    // Get headers from the keys of the first object
    const headers = Object.keys(data[0]);

    return (
      <div className="mt-3 border rounded-lg overflow-hidden bg-white shadow-sm">
        <div className="overflow-x-auto max-h-64">
          <table className="w-full text-[11px] text-left border-collapse">
            <thead className="sticky top-0 bg-slate-100 shadow-sm">
              <tr>
                {headers.map((key) => (
                  <th
                    key={key}
                    className="p-2 font-bold text-slate-600 uppercase border-b"
                  >
                    {key.replace(/_/g, " ")}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((row, i) => (
                <tr key={i} className="hover:bg-blue-50/50">
                  {headers.map((key) => (
                    <td
                      key={key}
                      className="p-2 text-slate-600 whitespace-nowrap"
                    >
                      {typeof row[key] === "number"
                        ? row[key].toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                          })
                        : row[key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // Helper function to get input placeholder text
  const getPlaceholderText = () => {
    if (isRecording) return "Listening...";
    if (isProcessing) return "Processing audio...";
    return "Type your request...";
  };

  return (
    <div
      ref={assistantRef}
      className="mb-4 w-[380px] h-[500px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-300"
    >
      {/* Chat Header */}
      <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-700 text-white flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2">
          <div className="bg-white/20 p-1.5 rounded-lg">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-bold leading-tight">Cubina AI</h3>
            <p className="text-[10px] text-blue-100">Always active</p>
          </div>
        </div>
        <button
          onClick={() => setIsAssistantOpen(false)}
          className="hover:bg-white/10 p-1.5 rounded-full transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Chat Messages / Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
          >
            {/* Inside messages.map */}
            <div
              className={`p-3 rounded-2xl text-sm shadow-sm ${
                msg.tableData?.length > 0 ? "max-w-[95%] w-full" : "max-w-[85%]"
              } ${
                msg.role === "user"
                  ? "bg-blue-600 text-white rounded-tr-none"
                  : "bg-white border border-slate-200 text-slate-700 rounded-tl-none"
              }`}
            >
              <div className=" flex items-center justify-between">
                <p
                  className={
                    msg.role === "user"
                      ? "text-white"
                      : "text-slate-700 font-medium"
                  }
                >
                  {msg.text}
                </p>
                {msg.role === "assistant" && msg.accountInfo && (
                  <button
                    onClick={() => {
                      navigate("/statements", {
                        state: {
                          accountCode: msg.accountInfo.code,
                          accountName: msg.accountInfo.name,
                          accountBalance: msg.accountInfo.balance,
                        },
                      });
                    }}
                    title="Open Statement Page"
                    className="mt-0.5 p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                  >
                    <SquareArrowOutUpRight className="w-4 h-4" />
                  </button>
                )}
              </div>
              {/* Account Summary - Minimalist Layout */}
              {msg.accountInfo && (
                <>
                  <div className="mt-2 py-2 border-t border-slate-100 flex justify-between items-end">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase tracking-tight">
                        Account
                      </span>
                      <p className="text-xs text-slate-600 leading-none">
                        {msg.accountInfo.name} ({msg.accountInfo.code})
                      </p>
                    </div>
                    <div className="flex flex-col text-right">
                      <span className="text-[10px] text-slate-400 uppercase tracking-tight">
                        {msg.accountInfo.isOutstanding
                          ? "Total Outstanding"
                          : "Closing Balance"}
                      </span>
                      <span
                        className={`text-xs font-semibold ${msg.accountInfo.balance < 0 ? "text-red-500" : "text-slate-700"}`}
                      >
                        {msg.accountInfo.balance.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {/* Table Rendering */}
              {msg.tableData && msg.tableData.length > 0 && (
                <div className="mt-1">
                  <ChatTable data={msg.tableData} />
                </div>
              )}
            </div>
            <span className="text-[10px] text-slate-400 mt-1 mx-1">
              {msg.time}
            </span>
          </div>
        ))}

        {loading && (
          <div className="flex items-start animate-pulse">
            <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-tl-none text-xs text-slate-400">
              Cubina is thinking...
            </div>
          </div>
        )}

        {/* Invisible element for auto-scroll */}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat input Area */}
      <div className="p-4 bg-white border-t border-slate-100">
        {!showSuggestions && !isRecording && !isProcessing && (
          <div className="flex gap-2 mb-3 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <button
              onClick={() => handleSuggestionClick("statement")}
              className="px-3 py-1.5 bg-blue-50 border border-blue-100 text-blue-600 rounded-full text-[10px] font-bold uppercase tracking-wide hover:bg-blue-600 hover:text-white transition-all shadow-sm flex items-center gap-1"
            >
              <Plus className="w-3 h-3" /> View Statement
            </button>
            <button
              onClick={() => handleSuggestionClick("outstanding")}
              className="px-3 py-1.5 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-full text-[10px] font-bold uppercase tracking-wide hover:bg-indigo-600 hover:text-white transition-all shadow-sm flex items-center gap-1"
            >
              <Plus className="w-3 h-3" /> Show Outstanding
            </button>
          </div>
        )}
        <div className="relative flex items-center gap-2">
          <div className="relative flex-1">
            <input
              id="cubina-input"
              autoFocus
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={isRecording || isProcessing}
              onKeyDown={(e) =>
                e.key === "Enter" &&
                !isRecording &&
                !isProcessing &&
                handleSendText()
              }
              placeholder={getPlaceholderText()}
              className={`w-full pl-4 pr-12 py-3 bg-slate-100 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 transition-all outline-none ${
                isRecording || isProcessing
                  ? "text-blue-500 font-medium animate-pulse"
                  : "text-slate-700"
              }`}
            />

            {/* Send Button (Text) */}
            {!isRecording && !isProcessing && (
              <button
                onClick={() => handleSendText()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Voice Recorder Button */}
          <button
            onClick={toggleRecording}
            disabled={isProcessing}
            className={`p-3 rounded-2xl transition-all duration-300 ${
              isRecording
                ? "bg-red-500 text-white animate-pulse shadow-lg shadow-red-200"
                : isProcessing
                  ? "bg-slate-300 text-slate-400 cursor-not-allowed"
                  : "bg-slate-100 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
            }`}
          >
            {isRecording ? (
              <Square className="w-5 h-5 fill-current" />
            ) : (
              <Mic className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatAssistantModal;
