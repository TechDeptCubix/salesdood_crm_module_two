import axios from "axios";
import { FolderOpen, Mic, Plus, Send, Sparkles, Square, X } from "lucide-react";
import React, { useRef, useState } from "react";

const ChatAssistantModal = ({ setIsAssistantOpen }) => {
  const API_PATHS = JSON.parse(localStorage.getItem("apiPaths") || "[]");
  const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";
  const COMPANY_CODE = localStorage.getItem("companyCode") || "SUNRISEWEB";
  const DEPARTMENT =
    localStorage.getItem("currentSelectedDepartment") || "MAIN";
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [audioMessages, setAudioMessages] = useState([]);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const assistantRef = useRef(null);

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
  // Minimal WAV encoder

  const toggleRecording = async () => {
    if (!isRecording) {
      // ===== START RECORDING =====
      try {
        setTranscription("");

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
          const recordedBlob = new Blob(chunksRef.current);
          const audioUrl = URL.createObjectURL(recordedBlob); // For UI Playback
          const arrayBuffer = await recordedBlob.arrayBuffer();

          const audioContext = new AudioContext();
          const decodedBuffer = await audioContext.decodeAudioData(arrayBuffer);

          // 1. Convert for Backend (60Hz Mono)
          const wav60HzBlob = await convertToMonoWav(decodedBuffer, 16000);

          // 2. Update State to show in Chat
          const newMessage = {
            id: Date.now(),
            blob: recordedBlob, // Keep original for reference
            url: audioUrl, // This works in the <audio> tag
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

            // If you want to show the transcription in the input or a state:
            setTranscription(response.data.transcription || "");
          } catch (err) {
            console.error("Backend upload failed:", err);
          } finally {
            // Clean up mic and state
            streamRef.current?.getTracks().forEach((track) => track.stop());
            setIsRecording(false);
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
      mediaRecorderRef.current?.stop();
    }
  };
  // Add a messages state to track the conversation
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hello! I'm Cubina. How can I help you navigate your ERP today?",
      time: "Just now",
    },
  ]);
  const [loading, setLoading] = useState(false);

  const handleSendText = async (textOverride = "") => {
    const query = textOverride || inputValue;
    if (!query.trim()) return;

    // 1. Add user message to UI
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
        //     History: messages
        //       .map((m) => ({ role: m.role, content: m.text }))
        //       .slice(-5), // Send last 5 messages for context
        //   };
        History: [],
      };

      const response = await axios.post(`${BASE_URL}/api/chatbot/ask`, payload);

      const assistantMessage = {
        role: "assistant",
        text: `Here is the ${response.data.intent?.intent || "requested data"}:`,
        tableData: response.data.data || [], // Store the actual array here
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error("Chat Error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Sorry, I'm having trouble connecting right now.",
          time: "Now",
        },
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
            <div
              className={`p-3 rounded-2xl text-sm shadow-sm max-w-[85%] ${
                msg.role === "user"
                  ? "bg-blue-600 text-white rounded-tr-none"
                  : "bg-white border border-slate-200 text-slate-700 rounded-tl-none"
              }`}
            >
              {msg.text}
              {msg.tableData && msg.tableData.length > 0 && (
                <ChatTable data={msg.tableData} />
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
      </div>
      {audioMessages?.map((audio) => (
        <div key={audio.id} className="flex flex-col items-end">
          <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-tr-none shadow-sm max-w-[85%]">
            <audio controls src={audio.url} className="w-full" />

            <div className="flex justify-between items-center mt-2">
              <span className="text-[10px] text-slate-400">
                {audio.createdAt}
              </span>

              {/* Download button */}
              <a
                href={audio.url}
                download="recorded.wav"
                className="text-[10px] font-semibold text-blue-600 hover:underline"
              >
                Download
              </a>
            </div>
          </div>
        </div>
      ))}

      {/* Chat input Area */}
      <div className="p-4 bg-white border-t border-slate-100">
        <div className="relative flex items-center gap-2">
          <div className="relative flex-1">
            <input
              autoFocus
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={isRecording}
              onKeyDown={(e) => e.key === "Enter" && handleSendText()}
              placeholder={
                isRecording ? "Recording audio..." : "Type your request..."
              }
              className={`w-full pl-4 pr-12 py-3 bg-slate-100 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 transition-all outline-none ${
                isRecording
                  ? "text-red-500 font-medium animate-pulse"
                  : "text-slate-700"
              }`}
            />

            {/* Send Button (Text) */}
            {!isRecording && (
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
            className={`p-3 rounded-2xl transition-all duration-300 ${
              isRecording
                ? "bg-red-500 text-white animate-bounce shadow-lg shadow-red-200"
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

        {isRecording && (
          <div className="flex justify-center mt-2">
            <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping"></span>
              Live Recording... Click square to send
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatAssistantModal;
