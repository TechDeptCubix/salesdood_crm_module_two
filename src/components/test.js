import React, { useState, useRef, Suspense, useMemo, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, Environment, OrbitControls, Html } from "@react-three/drei";
import * as SpeechSDK from "microsoft-cognitiveservices-speech-sdk";
import { Loader2, MessageSquare, X, Volume2 } from "lucide-react";

const VISEME_MAP = {
  1: "mouthOpen",
  2: "mouthOpen",
  3: "mouthOpen",
  4: "mouthOpen",
  5: "mouthOpen",
  6: "mouthOpen",
  7: "mouthOpen",
  8: "mouthOpen",
  9: "mouthOpen",
  10: "mouthOpen",
  11: "mouthOpen",
  12: "mouthOpen",
  13: "mouthOpen",
  14: "mouthOpen",
  21: "viseme_sil",
};

function AvatarModel({ url, visemeRef }) {
  const { scene } = useGLTF(url);
  // 1. Add state at top of AiTutor component

  // 1. Memoize the target mesh once
  const mesh = useMemo(() => {
    let target = null;
    scene.traverse((child) => {
      if (child.isMesh && child.morphTargetDictionary) {
        if (
          child.name.toLowerCase().includes("head") ||
          child.name.toLowerCase().includes("avatar")
        ) {
          target = child;
        }
      }
    });
    if (!target) {
      scene.traverse((child) => {
        if (child.isMesh && child.morphTargetDictionary && !target)
          target = child;
      });
    }
    return target;
  }, [scene]);

  // 2. High-performance Animation Loop (Ref-based)
  useFrame((state, delta) => {
    if (!mesh || !mesh.morphTargetDictionary) return;

    const influences = mesh.morphTargetInfluences;
    const dictionary = mesh.morphTargetDictionary;
    const currentVisemeId = visemeRef.current;

    // Smoothly decay all morphs (standard mouth "cooldown")
    Object.values(VISEME_MAP).forEach((name) => {
      const index = dictionary[name];
      if (index !== undefined) {
        influences[index] = Math.max(0, influences[index] - delta * 15);
      }
    });

    // Apply active viseme from Ref
    const targetName = VISEME_MAP[currentVisemeId];
    const targetIndex = dictionary[targetName];

    if (targetIndex !== undefined) {
      // Logic for varying intensity based on vowel types
      const intensity = [10, 13, 14].includes(currentVisemeId) ? 1.0 : 0.7;
      influences[targetIndex] = intensity;
    }

    // Static friendly expression
    if (dictionary["mouthSmile"] !== undefined) {
      influences[dictionary["mouthSmile"]] = 0.2;
    }
  });

  return <primitive object={scene} position={[0, -1.5, 0]} />;
}

const AiTutor = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [script, setScript] = useState("");
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [audioReady, setAudioReady] = useState(false);

  // REFS for performance
  const playerRef = useRef(null);
  const visemeRef = useRef(21); // Default to silence
  const timeoutsRef = useRef([]); // To clear timeouts if session ends

  const MODEL_URL =
    "https://models.readyplayer.me/699853ff8c4f96df511ab97c.glb";

  const clearAllScheduledVisemes = () => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
    visemeRef.current = 21;
  };

  // Replace your audio-related state and refs with these:
  const synthesizerRef = useRef(null);
  const audioContextRef = useRef(null);

  // Add this unlock function — call it on ANY button click before synthesis:
  const unlockAudioContext = async () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (
        window.AudioContext || window.webkitAudioContext
      )();
    }
    if (audioContextRef.current.state === "suspended") {
      await audioContextRef.current.resume();
    }
  };
  const startTutorSession = async () => {
    setIsOpen(true);
    setIsSyncing(true);
    setScript("Connecting to ERP Tutor...");
    clearAllScheduledVisemes();

    // CRITICAL: Unlock AudioContext on this user gesture click
    await unlockAudioContext();

    try {
      const [tutorRes, tokenRes] = await Promise.all([
        fetch("https://cubixweberp.com:213/api/avatar/tutor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            Module: "Sales",
            Screen: "SalesOrder",
            Role: "Sales Executive",
            UserQuestion: "Explain Sales Order step by step.",
            UserId: "U12345",
            CompanyCode: "SUNRISEWEB",
            Mode: "Training",
            FocusField: "Header Section",
            UserLevel: "Beginner",
            Language: "EN",
          }),
        }),
        fetch("https://cubixweberp.com:213/api/avatar/speech-token"),
      ]);

      const tutorData = await tutorRes.json();
      const { token, region } = await tokenRes.json();
      setScript(tutorData.script);

      const speechConfig = SpeechSDK.SpeechConfig.fromAuthorizationToken(
        token,
        region,
      );
      speechConfig.speechSynthesisOutputFormat =
        SpeechSDK.SpeechSynthesisOutputFormat.Audio16Khz32KBitRateMonoMp3;

      // Use null audio config — we'll handle playback ourselves
      const synthesizer = new SpeechSDK.SpeechSynthesizer(speechConfig, null);
      synthesizerRef.current = synthesizer;

      // Viseme sync (unchanged)
      synthesizer.visemeReceived = (s, e) => {
        const offsetMs = e.audioOffset / 10000;
        const timeoutId = setTimeout(() => {
          visemeRef.current = e.visemeId;
        }, offsetMs);
        timeoutsRef.current.push(timeoutId);
      };

      synthesizer.speakSsmlAsync(
        tutorData.ssml,
        async (result) => {
          if (
            result.reason === SpeechSDK.ResultReason.SynthesizingAudioCompleted
          ) {
            try {
              // Decode and play via unlocked AudioContext
              const audioData = result.audioData; // ArrayBuffer
              const audioBuffer =
                await audioContextRef.current.decodeAudioData(audioData);
              const source = audioContextRef.current.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(audioContextRef.current.destination);
              source.start(0);
              source.onended = () => {
                setIsSyncing(false);
                visemeRef.current = 21;
              };
            } catch (decodeErr) {
              console.error("Audio decode error:", decodeErr);
              setIsSyncing(false);
            }
            synthesizer.close();
          } else {
            console.error("Synthesis failed:", result.errorDetails);
            setIsSyncing(false);
            synthesizer.close();
          }
        },
        (err) => {
          console.error("Synthesis Error:", err);
          setIsSyncing(false);
          synthesizer.close();
        },
      );
    } catch (error) {
      console.error("Session Error:", error);
      setScript("Failed to load tutor.");
      setIsSyncing(false);
    }
  };
  // 3. Add a click handler to enable audio (user gesture)
  const enableAudio = async () => {
    if (!playerRef.current || !playerRef.current.htmlAudio) return;

    try {
      // Resume internal AudioContext if SDK exposes it
      if (
        playerRef.current.context &&
        playerRef.current.context.state === "suspended"
      ) {
        await playerRef.current.context.resume();
      }

      // Play the audio element (this must be run from a user gesture)
      await playerRef.current.htmlAudio.play();
      setAudioEnabled(true);
      // optional: remove visual hint once enabled
    } catch (err) {
      console.error("Failed to enable audio:", err);
      // keep audioEnabled false; show a message to the user if desired
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-100 p-4">
      <button
        onClick={startTutorSession}
        className="flex items-center gap-3 px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg"
      >
        <MessageSquare /> Start Learning
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-5xl h-[80vh] bg-slate-900 rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col md:flex-row">
            <button
              onClick={() => {
                setIsOpen(false);
                clearAllScheduledVisemes();
              }}
              className="absolute top-6 right-6 z-30 p-2 bg-white/10 text-white rounded-full"
            >
              <X size={20} />
            </button>

            <div className="w-full md:w-1/2 h-[40%] md:h-full relative bg-slate-800">
              <Canvas camera={{ position: [0, 0, 0.7], fov: 45 }}>
                <Suspense
                  fallback={
                    <Html center>
                      <Loader2 className="animate-spin text-white" size={40} />
                    </Html>
                  }
                >
                  <ambientLight intensity={1} />
                  <pointLight position={[5, 5, 5]} intensity={1} />
                  <Environment preset="city" />
                  <AvatarModel url={MODEL_URL} visemeRef={visemeRef} />
                  <OrbitControls enableZoom={false} target={[0, 0, 0]} />
                </Suspense>
              </Canvas>
            </div>

            <div className="w-full md:w-1/2 h-[60%] md:h-full p-8 flex flex-col justify-center bg-slate-900 overflow-y-auto">
              <div className="flex items-center gap-2 mb-4 text-indigo-400 font-bold text-xs uppercase tracking-widest">
                <Volume2
                  size={16}
                  className={isSyncing ? "animate-pulse" : ""}
                />
                Live Tutorial
              </div>
              <p className="text-white text-lg md:text-xl leading-relaxed whitespace-pre-line">
                {script}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AiTutor;
