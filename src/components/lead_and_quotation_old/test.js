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
  Image as ImageIcon,
  Paperclip,
  Loader2,
  Globe,
  ExternalLink,
  ShoppingBag,
} from "lucide-react";
import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const ChatAssistantModal = ({ setIsAssistantOpen }) => {
  // --- CONFIGURATION ---
  const API_PATHS = JSON.parse(localStorage.getItem("apiPaths") || "[]");
  const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";
  const COMPANY_CODE = localStorage.getItem("companyCode") || "SUNRISEWEB";
  const DEPARTMENT =
    localStorage.getItem("currentSelectedDepartment") || "MAIN";

  // --- STATE MANAGEMENT ---
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hello! I'm Cubina. Upload an image and I'll identify the part for you!",
      time: "Just now",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [targetCategory, setTargetCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recordingTarget, setRecordingTarget] = useState("main");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, imagePreview]);

  // --- AUDIO UTILITIES ---
  function bufferToWave(abuffer, len) {
    let numOfChan = abuffer.numberOfChannels,
      length = len * numOfChan * 2 + 44,
      buffer = new ArrayBuffer(length),
      view = new DataView(buffer),
      channels = [],
      i,
      sample,
      pos = 0;
    const setUint16 = (data) => {
      view.setUint16(pos, data, true);
      pos += 2;
    };
    const setUint32 = (data) => {
      view.setUint32(pos, data, true);
      pos += 4;
    };
    setUint32(0x46464952);
    setUint32(length - 8);
    setUint32(0x45564157);
    setUint32(0x20746d66);
    setUint32(16);
    setUint16(1);
    setUint16(numOfChan);
    setUint32(abuffer.sampleRate);
    setUint32(abuffer.sampleRate * 2 * numOfChan);
    setUint16(numOfChan * 2);
    setUint16(16);
    setUint32(0x61746164);
    setUint32(length - pos - 4);
    for (i = 0; i < abuffer.numberOfChannels; i++)
      channels.push(abuffer.getChannelData(i));
    let offset = 0;
    while (pos < length) {
      for (i = 0; i < numOfChan; i++) {
        sample = Math.max(-1, Math.min(1, channels[i][offset]));
        sample = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
        view.setInt16(pos, sample, true);
        pos += 2;
      }
      offset++;
    }
    return new Blob([buffer], { type: "audio/wav" });
  }

  async function convertToMonoWav(audioBuffer, targetSampleRate = 16000) {
    const rawData = audioBuffer.getChannelData(0);
    const ratio = audioBuffer.sampleRate / targetSampleRate;
    const newLength = Math.max(1, Math.floor(rawData.length / ratio));
    const resampledData = new Float32Array(newLength);
    for (let i = 0; i < newLength; i++)
      resampledData[i] = rawData[Math.floor(i * ratio)];
    const mockBuffer = {
      numberOfChannels: 1,
      sampleRate: targetSampleRate,
      getChannelData: () => resampledData,
      length: newLength,
    };
    return bufferToWave(mockBuffer, newLength);
  }

  const toggleRecording = async (target = "main") => {
    if (!isRecording) {
      try {
        setRecordingTarget(target);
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
          setIsProcessing(true);
          setIsRecording(false);
          const recordedBlob = new Blob(chunksRef.current);
          const arrayBuffer = await recordedBlob.arrayBuffer();
          const audioContext = new AudioContext();
          const decodedBuffer = await audioContext.decodeAudioData(arrayBuffer);
          const wavBlob = await convertToMonoWav(decodedBuffer, 16000);
          const formData = new FormData();
          formData.append("audioFile", wavBlob, "recorded.wav");
          try {
            const response = await axios.post(
              `${BASE_URL}/api/CRMAIAssistantRequestAIAVoice/transcribe?userId=admin`,
              formData,
            );
            const text = response.data.transcription || "";
            if (target === "category") setTargetCategory(text);
            else setInputValue(text);
          } catch (err) {
            console.error("Transcription failed", err);
          } finally {
            streamRef.current?.getTracks().forEach((track) => track.stop());
            setIsProcessing(false);
          }
        };
        mediaRecorder.start();
        setIsRecording(true);
      } catch (err) {
        alert("Microphone access denied");
      }
    } else {
      mediaRecorderRef.current?.stop();
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // --- NEW: LINK DISPLAY COMPONENT ---
  const PlatformLinks = ({ links }) => {
    if (!links) return null;
    const platforms = [
      {
        id: "google",
        label: "Google",
        icon: <Globe className="w-3 h-3" />,
        color: "bg-blue-50 text-blue-600",
      },
      {
        id: "amazon",
        label: "Amazon",
        icon: <ShoppingBag className="w-3 h-3" />,
        color: "bg-orange-50 text-orange-600",
      },
      {
        id: "alibaba",
        label: "Alibaba",
        icon: <ShoppingBag className="w-3 h-3" />,
        color: "bg-red-50 text-red-600",
      },
      {
        id: "wikipedia",
        label: "Wiki",
        icon: <ExternalLink className="w-3 h-3" />,
        color: "bg-slate-50 text-slate-600",
      },
    ];

    return (
      <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-100">
        {platforms.map(
          (p) =>
            links[p.id] && (
              <a
                key={p.id}
                href={links[p.id]}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-bold uppercase transition-transform hover:scale-105 ${p.color}`}
              >
                {p.icon} {p.label}
              </a>
            ),
        )}
      </div>
    );
  };

  const handleImageSubmit = async () => {
    if (!selectedImage || !targetCategory.trim()) {
      alert("Please provide both an image and a target industry.");
      return;
    }
    setLoading(true);
    const timeNow = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        text: `Identifying in: ${targetCategory}`,
        image: imagePreview,
        time: timeNow,
      },
    ]);

    const formData = new FormData();
    formData.append("Image", selectedImage);
    formData.append("TargetCategory", targetCategory);
    formData.append("Prompt", "Identify object and provide marketplace links");

    try {
      const response = await axios.post(
        `${BASE_URL}/api/ai/object-recognition/identify`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );

      const res = response.data; // This matches your provided JSON structure

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          isRichResponse: true,
          objectName: res.object_name,
          category: res.category,
          description: res.description,
          confidence: res.confidence,
          links: res.reference_links,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Failed to identify image.", time: "Now" },
      ]);
    } finally {
      setLoading(false);
      setSelectedImage(null);
      setImagePreview(null);
      setTargetCategory("");
    }
  };

  const handleSendText = async () => {
    if (!inputValue.trim()) return;
    const query = inputValue;
    setMessages((prev) => [
      ...prev,
      { role: "user", text: query, time: "Just now" },
    ]);
    setInputValue("");
    setLoading(true);
    try {
      const response = await axios.post(`${BASE_URL}/api/chatbot/ask`, {
        Question: query,
        CmpCode: COMPANY_CODE,
        DeptNo: DEPARTMENT,
        History: [],
      });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: response.data.intent?.intent || "Request processed.",
          tableData: response.data.data,
          time: "Just now",
        },
      ]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-4 w-[400px] h-[600px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
      {/* Header */}
      <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-700 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          <h3 className="text-sm font-bold leading-none">
            Cubina AI{" "}
            <span className="text-[10px] opacity-70 font-normal ml-1">
              Vision
            </span>
          </h3>
        </div>
        <button
          onClick={() => setIsAssistantOpen(false)}
          className="hover:bg-white/10 p-1 rounded-full"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className={`p-3 rounded-2xl text-sm max-w-[90%] shadow-sm ${msg.role === "user" ? "bg-blue-600 text-white rounded-tr-none" : "bg-white border border-slate-200 text-slate-700 rounded-tl-none"}`}
            >
              {msg.image && (
                <img
                  src={msg.image}
                  className="w-full h-32 object-cover rounded-lg mb-2 border"
                  alt="upload"
                />
              )}

              {/* Render Rich Identification Response */}
              {msg.isRichResponse ? (
                <div className="space-y-1">
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="font-bold text-blue-600 leading-tight">
                      {msg.objectName}
                    </h4>
                    <span className="text-[9px] bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-full font-bold">
                      {Math.round(msg.confidence * 100)}% Match
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    {msg.category}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600 mt-1">
                    {msg.description}
                  </p>
                  <PlatformLinks links={msg.links} />
                </div>
              ) : (
                <p className="whitespace-pre-wrap">{msg.text}</p>
              )}
            </div>
            <span className="text-[10px] text-slate-400 mt-1 mx-1">
              {msg.time}
            </span>
          </div>
        ))}
        {loading && (
          <div className="text-xs text-slate-400 flex items-center gap-2 px-2">
            <Loader2 className="w-3 h-3 animate-spin" /> Identifying object...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Image Preview Interaction */}
      {imagePreview && (
        <div className="p-3 bg-indigo-50 border-t border-indigo-100 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-indigo-600 uppercase">
              Image Identification
            </span>
            <button
              onClick={() => {
                setSelectedImage(null);
                setImagePreview(null);
              }}
            >
              <X className="w-3 h-3 text-indigo-400" />
            </button>
          </div>
          <div className="flex gap-2">
            <div className="relative w-12 h-12 flex-shrink-0">
              <img
                src={imagePreview}
                className="w-full h-full object-cover rounded border-2 border-white shadow-sm"
                alt="pre"
              />
            </div>
            <div className="flex-1 relative">
              <input
                value={targetCategory}
                onChange={(e) => setTargetCategory(e.target.value)}
                placeholder="Target industry (e.g. Auto)"
                className="w-full h-12 pl-3 pr-10 text-xs border-none rounded-xl shadow-inner bg-white focus:ring-2 focus:ring-indigo-400"
              />
              <button
                onClick={() => toggleRecording("category")}
                className={`absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg ${isRecording && recordingTarget === "category" ? "bg-red-500 text-white animate-pulse" : "text-slate-400 hover:bg-slate-100"}`}
              >
                <Mic className="w-4 h-4" />
              </button>
            </div>
            <button
              onClick={handleImageSubmit}
              className="bg-indigo-600 text-white p-3 rounded-xl hover:bg-indigo-700 transition-shadow shadow-md"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Standard Input Area */}
      {!imagePreview && (
        <div className="p-4 bg-white border-t border-slate-100">
          <div className="flex items-center gap-2">
            <button
              onClick={() => fileInputRef.current.click()}
              className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all"
            >
              <ImageIcon className="w-5 h-5" />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              hidden
              accept="image/*"
              onChange={handleImageSelect}
            />

            <div className="relative flex-1">
              <input
                id="cubina-input"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendText()}
                placeholder={isRecording ? "Listening..." : "Ask Cubina..."}
                disabled={isProcessing}
                className="w-full pl-4 pr-12 py-3 bg-slate-100 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button
                onClick={handleSendText}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 text-white rounded-xl"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => toggleRecording("main")}
              className={`p-3 rounded-2xl transition-all ${isRecording && recordingTarget === "main" ? "bg-red-500 text-white animate-pulse" : "bg-slate-100 text-slate-500 hover:bg-blue-50"}`}
            >
              {isRecording && recordingTarget === "main" ? (
                <Square className="w-5 h-5 fill-current" />
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatAssistantModal;

