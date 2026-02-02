import React, { useRef, useState } from "react";

import {
  ArrowRight,
  ArrowUpRight,
  Command,
  FolderOpen,
  Mic,
  Plus,
  Send,
  Sparkles,
  Square,
  X,
} from "lucide-react";

import "../../css/Home.css";

import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

import {
  getAllMenuModulePathAndLogo,
  getAllModuleImages,
  getAllSubModuleImages,
} from "../../utils/MenuModulePathAndLogoListOfThisProduct";

import { useOutletContext } from "react-router-dom";
import axios from "axios";

const LoadingSpinner = () => (
  <div className="flex flex-col items-center justify-center py-20">
    <div className="relative w-20 h-20">
      <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
      <div className="absolute inset-0 border-4 border-t-blue-600 rounded-full animate-spin"></div>
    </div>
    <p className="mt-6 text-gray-600 font-medium">Loading</p>
  </div>
);
function Home() {
  const prevRoute = sessionStorage.getItem("previousRoute");
  const assistantRef = useRef(null);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const {
    currentSelectedMouleObject,
    groupedModuleSubmoduleMain,
    loadinggetAllMenuOfThisRole,
  } = useOutletContext();

  const menu_list = getAllMenuModulePathAndLogo();
  const sub_module_list = getAllSubModuleImages();
  const API_PATHS = JSON.parse(localStorage.getItem("apiPaths") || "[]");
  const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";
  const COMPANY_CODE = localStorage.getItem("companyCode") || "SUNRISEWEB";

  const [current_role_of_logged_in_user, setCurrent_role_of_logged_in_user] =
    useState(null);

  const navigate = useNavigate();

  const getRoleOfUser = () => {
    const currentUserObject = JSON.parse(localStorage.getItem("currentUser"));

    const userAccessGroup = currentUserObject[0].accessgrp;

    setCurrent_role_of_logged_in_user(userAccessGroup?.trim().toUpperCase());
  };

  useEffect(() => {
    getRoleOfUser();
  }, []);

  const [currentSubmodules, setCurrentSubmodules] = useState([]);

  useEffect(() => {
    if (groupedModuleSubmoduleMain && currentSelectedMouleObject?.MODULEID) {
      const matchedModule = groupedModuleSubmoduleMain.find(
        (item) => item.MODULEID === currentSelectedMouleObject.MODULEID,
      );
      setCurrentSubmodules(matchedModule?.SUBMODULES || []);
    }
  }, [groupedModuleSubmoduleMain, currentSelectedMouleObject]);

  console.log(
    "currentSelectedMouleObject Home groupedModuleSubmoduleMain menu_list_hardcoded -->",
    currentSelectedMouleObject,
    groupedModuleSubmoduleMain,
    menu_list,
  );
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [audioMessages, setAudioMessages] = useState([]);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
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

  return (
    <div className="pt-4 bg-gray-50/50 ">
      {loadinggetAllMenuOfThisRole ? (
        <div className="flex flex-col items-center justify-center py-20">
          <LoadingSpinner />
          <p className="mt-4 text-sm text-gray-500 animate-pulse">
            Loading system modules...
          </p>
        </div>
      ) : groupedModuleSubmoduleMain ? (
        <div className="max-w-[1600px] mx-auto">
          {/* Module Header Section */}
          <div className="px-8 mb-8">
            <div className="flex items-center gap-3">
              <div className="h-8 w-1.5 bg-blue-600 rounded-full"></div>
              <div>
                <h2 className="text-xl font-semibold text-blue-700 tracking-tight uppercase">
                  {currentSelectedMouleObject?.MODULENAME}
                </h2>

                <p className="text-sm text-gray-500">
                  Select a submodule to manage your tasks
                </p>
              </div>
            </div>
          </div>

          {/* Submodule Grid */}
          <div className="px-8 pb-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-start">
              {groupedModuleSubmoduleMain
                ?.filter(
                  (m) => m.MODULEID === currentSelectedMouleObject?.MODULEID,
                )[0]
                ?.SUBMODULES?.map((submodule, index) => (
                  <div
                    key={submodule.SUBMODULEID}
                    className="bg-white rounded-xl shadow-lg  hover:border-blue-300 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 overflow-hidden group/card"
                    style={{
                      animation: `fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${
                        index * 0.05
                      }s both`,
                    }}
                  >
                    {/* Submodule Header */}
                    <div className="px-5 py-4 bg-white border-b border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {/* Accent + Icon */}
                        <div className="flex items-center gap-2">
                          {/* Vertical line */}
                          <span className="h-8 w-1 bg-blue-500 rounded-full" />
                        </div>

                        {/* Title */}
                        <h5 className="text-sm font-bold text-gray-800 tracking-wide">
                          {submodule.SUBMODULENAME}
                        </h5>
                      </div>

                      {/* Menu count */}
                      <span className="text-[11px] bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full font-semibold border border-blue-200">
                        {submodule.MENUS?.length || 0} Menus
                      </span>
                    </div>

                    {/* Menu List */}
                    <div className="p-2">
                      <div className="space-y-1">
                        {currentSubmodules
                          ?.filter(
                            (s) => s.SUBMODULEID === submodule.SUBMODULEID,
                          )
                          .flatMap((s) => s.MENUS)
                          .map((itemMenu) => {
                            const matchedMenu = menu_list.find(
                              (m) =>
                                m.menu_id.trim().toUpperCase() ===
                                itemMenu.MENUID?.trim().toUpperCase(),
                            );

                            const isActive =
                              menu_list.find(
                                (m) =>
                                  m.url_path.trim().toUpperCase() ===
                                  prevRoute.trim().toUpperCase(),
                              )?.menu_id === itemMenu.MENUID;

                            return (
                              <button
                                key={itemMenu.MENUID}
                                onClick={() =>
                                  matchedMenu
                                    ? navigate(matchedMenu.url_path)
                                    : alert("No path defined")
                                }
                                className={`
                              w-full group relative flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200
                              ${
                                isActive
                                  ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                                  : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"
                              }
                            `}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div
                                    className={`
                                flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors
                                ${
                                  isActive
                                    ? "bg-white/20"
                                    : "bg-gray-100 group-hover:bg-blue-100"
                                }
                              `}
                                  >
                                    {matchedMenu?.image ? (
                                      <img
                                        className="w-4 h-4 object-contain"
                                        src={matchedMenu.image}
                                        alt=""
                                      />
                                    ) : (
                                      <div
                                        className={`w-2 h-2 rounded-full ${
                                          isActive ? "bg-white" : "bg-gray-400"
                                        }`}
                                      />
                                    )}
                                  </div>

                                  <span className="text-[13px] font-semibold truncate">
                                    {itemMenu.MENUNAME}
                                  </span>
                                </div>

                                {isActive ? (
                                  <ArrowRight className="w-4 h-4 flex-shrink-0" />
                                ) : (
                                  <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-all translate-x-[-4px] group-hover:translate-x-0" />
                                )}
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <div className="bg-gray-100 p-4 rounded-full mb-4">
            <FolderOpen className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500 font-medium">
            No submodules found for this module
          </p>
        </div>
      )}
      {/* --- CUBINA ASSISTANT CONTAINER --- */}
      <div className="fixed bottom-10 right-10 z-[999] flex flex-col items-end">
        {/* CHAT WINDOW */}
        {isAssistantOpen && (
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
              <div className="flex flex-col items-start">
                <div className="bg-white border border-slate-200 text-slate-700 p-3 rounded-2xl rounded-tl-none text-sm shadow-sm max-w-[85%]">
                  Hello! I'm **Cubina**. How can I help you navigate your ERP
                  today?
                </div>
                <span className="text-[10px] text-slate-400 mt-1 ml-1">
                  Just now
                </span>
              </div>

              {/* Suggested Actions */}
              <div className="space-y-2 mt-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                  Suggested Actions
                </p>
                <div className="grid gap-2">
                  <button className="flex items-center gap-2 w-full p-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:border-blue-400 hover:text-blue-600 transition-all text-left group">
                    <div className="p-1.5 bg-slate-50 rounded-lg group-hover:bg-blue-50">
                      <Plus className="w-3.5 h-3.5" />
                    </div>
                    Create New Sales Order
                  </button>
                  <button className="flex items-center gap-2 w-full p-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:border-blue-400 hover:text-blue-600 transition-all text-left group">
                    <div className="p-1.5 bg-slate-50 rounded-lg group-hover:bg-blue-50">
                      <FolderOpen className="w-3.5 h-3.5" />
                    </div>
                    View Stock Report
                  </button>
                </div>
              </div>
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
                    placeholder={
                      isRecording
                        ? "Recording audio..."
                        : "Type your request..."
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
                      onClick={() => {
                        /* handle text send */
                      }}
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
        )}

        {/* TOGGLE BUTTON LOGIC */}
        {!isAssistantOpen ? (
          /* SHOW AURA BUTTON WHEN CLOSED */
          <button
            onClick={() => setIsAssistantOpen(true)}
            className="group relative p-[2px] rounded-full overflow-hidden transition-all duration-500 hover:scale-105 active:scale-95 shadow-[0_10px_30px_rgba(236,72,153,0.15)] hover:shadow-cyan-400/40"
          >
            <div className="absolute inset-[-100%] animate-aura bg-[conic-gradient(from_0deg,transparent_0deg,transparent_120deg,#ec4899_180deg,transparent_240deg,#22d3ee_300deg,transparent_360deg)] opacity-100"></div>
            <div className="relative flex items-center gap-4 bg-white px-5 py-3.5 rounded-full transition-colors group-hover:bg-slate-50">
              <div className="relative">
                <div className="absolute inset-0 bg-red-400 blur-md opacity-30 animate-pulse"></div>
                <div className="relative bg-gradient-to-tr from-[#f72d4b] via-[#ec4899] to-[#2281ee] p-2 rounded-full shadow-sm">
                  <Sparkles className="w-5 h-5 text-white" strokeWidth={2.5} />
                </div>
              </div>
              <div className="flex flex-col items-start leading-none mr-2">
                <span className="text-[9px] uppercase font-black tracking-[0.2em] text-blue-600 mb-0.5">
                  CUBINA
                </span>
                <span className="font-bold text-sm text-slate-800 tracking-tight">
                  Ask Assistant
                </span>
              </div>
            </div>
          </button>
        ) : (
          /* SHOW CLOSE BUTTON WHEN OPEN */
          <button
            onClick={() => setIsAssistantOpen(false)}
            className="p-4 bg-white text-slate-800 rounded-full shadow-2xl border border-slate-200 hover:bg-slate-50 transition-all animate-in fade-in zoom-in"
          >
            <X className="w-6 h-6" />
          </button>
        )}
      </div>
    </div>
  );
}

export default Home;
