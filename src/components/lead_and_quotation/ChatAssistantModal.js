import axios from "axios";
import {
  Camera,
  Copy,
  ExternalLink,
  FolderOpen,
  Globe,
  ImageIcon,
  Link,
  Mic,
  Plus,
  Send,
  ShoppingBag,
  Sparkles,
  Speaker,
  Square,
  Volume2,
  X,
} from "lucide-react";
import React, { useRef, useState, useEffect } from "react";
import googleIcon from "../../img/googleIcon.svg";
import wikipediaIcon from "../../img/wikipidiaIcon.svg";
import amazonIcon from "../../img/amazonIcon.svg";
import alibabaIcon from "../../img/alibabaIcon.svg";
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
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [targetCategory, setTargetCategory] = useState("");
  const fileInputRef = useRef(null);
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
            if (imagePreview) {
              // If an image is being uploaded, fill the category field
              setTargetCategory(text);
            } else {
              // Otherwise, fill the standard chat input
              setInputValue(text);
            }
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
  const PlatformLinks = ({ links }) => {
    if (!links) return null;

    const platforms = [
      {
        id: "google",
        label: "Google",
        icon: <img src={googleIcon} alt="Google" className="w-5 h-5" />,
      },
      {
        id: "amazon",
        label: "Amazon",
        icon: <img src={amazonIcon} alt="Amazon" className="w-5 h-5" />,
      },
      {
        id: "alibaba",
        label: "Alibaba",
        icon: <img src={alibabaIcon} alt="Alibaba" className="w-5 h-5" />,
      },
      {
        id: "wikipedia",
        label: "Wiki",
        icon: <img src={wikipediaIcon} alt="Wikipedia" className="w-5 h-5" />,
      },
    ];

    return (
      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-100">
        {platforms.map(
          (p) =>
            links[p.id] && (
              <a
                key={p.id}
                href={links[p.id]}
                target="_blank"
                rel="noopener noreferrer"
                title={p.label}
                className=" opacity-90 hover:grayscale-0 hover:opacity-100 transition-all duration-200 transform hover:scale-110"
              >
                {p.icon}
              </a>
            ),
        )}
      </div>
    );
  };
  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };
  const handleImageSubmit = async () => {
    if (!selectedImage) {
      alert("Please select an image first");
      return;
    }

    const preview = imagePreview;
    const imageFile = selectedImage;

    // If targetCategory is empty, we default to "General"
    const category = targetCategory.trim() || "General";

    setSelectedImage(null);
    setImagePreview(null);
    setTargetCategory("");

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        text: `Identify image in: ${category}`,
        image: preview,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);

    setLoading(true);

    const formData = new FormData();
    formData.append("Image", imageFile);
    // Ensure the API receives "General" if no input was provided
    formData.append("TargetCategory", category);
    formData.append("Prompt", "Identify object and provide details");

    try {
      const response = await axios.post(
        `${BASE_URL}/api/ai/object-recognition/identify`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      );

      const res = response.data;

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          isRichResponse: true,
          objectName: res.object_name,
          confidence: res.confidence,
          category: res.target_category || category,
          description: res.description,
          links: res.reference_links,
          OemPartNumber: res.oem_part_number,
          alternativePartNumbers: res.aftermarket_part_numbers,
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Image identification failed.",
          time: "Now",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const videoRef = useRef(null);
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState(null);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });
      setStream(mediaStream);
      if (videoRef.current) videoRef.current.srcObject = mediaStream;
      setShowCamera(true);
    } catch (err) {
      console.error("Camera access denied", err);
      alert("Please allow camera access.");
    }
  };

  const capturePhoto = () => {
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext("2d").drawImage(videoRef.current, 0, 0);

    const base64Image = canvas.toDataURL("image/jpeg");
    setImagePreview(base64Image); // Use your existing logic to show preview
    stopCamera();
  };

  const stopCamera = () => {
    stream?.getTracks().forEach((track) => track.stop());
    setShowCamera(false);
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

  const getPlaceholderText = () => {
    if (isRecording)
      return imagePreview ? "Listening for category..." : "Listening...";
    if (isProcessing) return "Processing audio...";
    return "Type your request...";
  };

  return (
    <div
      ref={assistantRef}
      className="mb-2 w-[380px] h-[540px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-300"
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
              className={`p-3 rounded-2xl text-sm max-w-[90%] shadow-sm ${msg.role === "user" ? "bg-blue-600 text-white rounded-tr-none" : "bg-white border border-slate-200 text-slate-700 rounded-tl-none"}`}
            >
              {msg.image && (
                <img
                  src={msg.image}
                  className="w-full h-32 object-cover rounded-lg mb-2 border"
                  alt="upload"
                />
              )}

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
                  {/* Conditional Container: Only renders if OEM or Alternative exists */}
                  {(msg.OemPartNumber ||
                    (msg.alternativePartNumbers &&
                      msg.alternativePartNumbers.length > 0)) && (
                    <div className="grid grid-cols-1 gap-1.5 py-2 border-y border-slate-100 my-2 animate-in fade-in duration-300">
                      {/* 1. OEM Part Number Row */}
                      {msg.OemPartNumber && (
                        <div className="flex items-center justify-between bg-slate-50 p-1.5 rounded-lg border border-slate-100 group/item">
                          <div className="flex flex-col">
                            <span className="text-[9px] font-bold text-slate-400 uppercase leading-none mb-0.5">
                              OEM Part #
                            </span>
                            <span className="text-[11px] font-mono font-bold text-slate-700">
                              {msg.OemPartNumber}
                            </span>
                          </div>
                          <div>
                            <button
                              onClick={() =>
                                navigator.clipboard.writeText(msg.OemPartNumber)
                              }
                              className="p-1 hover:bg-white rounded border border-transparent hover:border-slate-200 text-slate-400 hover:text-blue-600 transition-all"
                              title="Copy Number"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                            <button
                              title="View Stock List"
                              onClick={() =>
                                navigate("/stock-list", {
                                  state: {
                                    searchQuery: msg.OemPartNumber,
                                    filterBy: "OEM",
                                  },
                                })
                              }
                              className="p-1 hover:bg-white rounded border border-transparent hover:border-slate-200 text-slate-400 hover:text-blue-600 transition-all"
                            >
                              <Link className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* 2. Aftermarket Row */}
                      {msg.alternativePartNumbers &&
                        msg.alternativePartNumbers.length > 0 && (
                          <div className="flex flex-col bg-blue-50/50 p-1.5 rounded-lg border border-blue-100">
                            <span className="text-[9px] font-bold text-blue-400 uppercase mb-1">
                              Aftermarket / Alternatives
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {Array.isArray(msg.alternativePartNumbers) ? (
                                msg.alternativePartNumbers.map((num, i) => (
                                  <span
                                    key={i}
                                    className="text-[10px] bg-white px-1.5 py-0.5 rounded border border-blue-100 text-blue-700 font-medium shadow-sm"
                                  >
                                    {num}
                                  </span>
                                ))
                              ) : (
                                <span className="text-[11px] font-mono text-blue-700">
                                  {msg.alternativePartNumbers}
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                    </div>
                  )}
                  <p className="text-xs leading-relaxed text-slate-600 mt-1">
                    {msg.description}
                  </p>
                  <PlatformLinks links={msg.links} />
                </div>
              ) : (
                /* 2. Standard Text Response */
                <div className="space-y-2">
                  <p className="whitespace-pre-wrap">{msg.text}</p>

                  {/* Account Info Card (For Statements/Outstanding) */}
                  {msg.accountInfo && (
                    <>
                      <div className="py-1 border-t border-slate-100 flex justify-between items-center">
                        <div className=" ">
                          <span className="text-[10px] text-slate-400 uppercase tracking-tight">
                            Account
                          </span>
                          <p className="text-xs text-slate-600 leading-none">
                            {msg.accountInfo.code}
                          </p>
                        </div>
                        <div className="flex flex-col text-right">
                          <span className="text-[10px] text-slate-400 uppercase tracking-tight">
                            {msg.accountInfo.isOutstanding
                              ? "Total Outstanding"
                              : "Closing Balance"}
                          </span>
                          <p
                            className={`text-xs font-semibold ${msg.accountInfo.balance < 0 ? "text-red-500" : "text-slate-700"}`}
                          >
                            {msg.accountInfo.balance.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                            })}
                          </p>
                        </div>
                      </div>
                    </>
                  )}

                  {msg.tableData && msg.tableData.length > 0 && (
                    <div className="mt-1">
                      <ChatTable data={msg.tableData} />
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className=" flex items-center">
              <span className="text-[10px] text-slate-400 mt-1 mx-1">
                {msg.time}
              </span>
            </div>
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

      <div className="p-4 bg-white border-t border-slate-100">
        {/* Hidden File Input */}
        <input
          type="file"
          ref={fileInputRef}
          hidden
          accept="image/*"
          onChange={handleImageSelect}
        />

        {/* 1. Compact Image Preview 
      Appears only when an image is selected. 
      Keeps the main input visible and functional. */}
        {imagePreview && (
          <div className="flex items-center gap-3 mb-3 p-2 bg-indigo-50 border border-indigo-100 rounded-xl animate-in fade-in slide-in-from-bottom-2">
            <div className="relative h-12 w-12 flex-shrink-0">
              <img
                src={imagePreview}
                className="h-full w-full object-cover rounded-lg border border-white shadow-sm"
                alt="preview"
              />
              <button
                onClick={() => {
                  setSelectedImage(null);
                  setImagePreview(null);
                  setTargetCategory("");
                }}
                className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 shadow-sm"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <div className="flex-1">
              <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-tight">
                Image Identification Mode
              </p>
              <p className="text-[11px] text-slate-500">
                Specify industry in the box below
              </p>
            </div>
          </div>
        )}

        {!showSuggestions && !isRecording && !isProcessing && !imagePreview && (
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

        {/* 3. Main Action Row */}
        <div className="relative flex items-center gap-2">
          {/* Upload Trigger */}
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isRecording || isProcessing}
            className={`p-3 rounded-2xl transition-all ${
              imagePreview
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-100"
                : "bg-slate-100 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
            title="Upload Image"
          >
            <ImageIcon className="w-5 h-5" />
          </button>
          <button
            onClick={startCamera}
            disabled={isRecording || isProcessing}
            className="p-3 rounded-2xl bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 transition-all"
          >
            <Camera className="w-5 h-5" />
          </button>

          <div className="relative flex-1">
            <input
              id="cubina-input"
              autoFocus
              value={imagePreview ? targetCategory : inputValue}
              onChange={(e) =>
                imagePreview
                  ? setTargetCategory(e.target.value)
                  : setInputValue(e.target.value)
              }
              disabled={isProcessing}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !isRecording && !isProcessing) {
                  imagePreview ? handleImageSubmit() : handleSendText();
                }
              }}
              placeholder={
                imagePreview
                  ? "Enter target industry (e.g. Auto)..."
                  : getPlaceholderText()
              }
              className={`w-full pl-4 pr-12 py-3 bg-slate-100 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 transition-all outline-none text-slate-700 ${
                isRecording || isProcessing
                  ? "text-blue-500 font-medium animate-pulse placeholder:text-blue-300"
                  : ""
              }`}
            />

            {!isRecording && !isProcessing && (
              <button
                onClick={() =>
                  imagePreview ? handleImageSubmit() : handleSendText()
                }
                className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-xl text-white transition-all transform active:scale-95 ${
                  imagePreview
                    ? "bg-indigo-600 hover:bg-indigo-700 shadow-sm"
                    : "bg-blue-600 hover:bg-blue-700 shadow-sm"
                }`}
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </div>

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
        {showCamera && (
          <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-4">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="rounded-xl w-full max-w-md"
            />
            <div className="flex gap-4 mt-6">
              <button
                onClick={stopCamera}
                className="px-6 py-2 bg-white/20 text-white rounded-full"
              >
                Cancel
              </button>
              <button
                onClick={capturePhoto}
                className="px-8 py-4 bg-emerald-500 text-white rounded-full font-bold shadow-lg"
              >
                CAPTURE
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatAssistantModal;
