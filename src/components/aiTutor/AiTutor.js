import React, { useState, useRef, Suspense, useMemo, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, Environment, OrbitControls, Html } from "@react-three/drei";
import {
  Loader2,
  MessageSquare,
  X,
  Volume2,
  ChevronDown,
  GraduationCap,
  Send,
} from "lucide-react";

// ─────────────────────────────────────────────
// Static config – extend as needed
// ─────────────────────────────────────────────
const MODULES = [
  {
    label: "Inventory",
    screens: ["StockMovement", "ItemMaster", "Adjustments", "Transfer"],
  },
  {
    label: "Sales",
    screens: ["SalesOrder", "Invoice", "CustomerReturn", "Quotation"],
  },
  {
    label: "Finance",
    screens: [
      "GeneralLedger",
      "Accounts Payable",
      "Accounts Receivable",
      "BudgetPlanning",
    ],
  },
  {
    label: "HR",
    screens: ["EmployeeMaster", "Payroll", "Leave", "Attendance"],
  },
  {
    label: "Procurement",
    screens: ["PurchaseOrder", "SupplierMaster", "GoodsReceipt", "RFQ"],
  },
];

const LANGUAGES = [
  { code: "EN", label: "English" },
  { code: "AR", label: "العربية (Arabic)" },
  { code: "FR", label: "Français (French)" },
  { code: "DE", label: "Deutsch (German)" },
  { code: "ES", label: "Español (Spanish)" },
  { code: "ZH", label: "中文 (Chinese)" },
];

// ─────────────────────────────────────────────
// 3-D Avatar
// ─────────────────────────────────────────────
function AvatarModel({ url, analyzer, isPlaying }) {
  const { scene } = useGLTF(url);
  const blinkState = useRef({ nextBlink: 0, progress: 0, isBlinking: false });

  // Memoize meshes for performance
  const headMesh = useMemo(() => {
    let target = null;
    scene.traverse((child) => {
      if (
        child.isMesh &&
        child.morphTargetDictionary &&
        (child.name.toLowerCase().includes("head") ||
          child.name.toLowerCase().includes("avatar"))
      ) {
        console.log(
          "Found Mesh with Morph Targets:",
          child.name,
          child.morphTargetDictionary,
        );
        target = child;
      }
      if (child.isMesh) {
        console.log("Mesh Name:", child.name);

        if (child.morphTargetDictionary) {
          console.log(
            "   Morph Targets:",
            Object.keys(child.morphTargetDictionary),
          );
        }
      }
    });
    return target;
  }, [scene]);

  useFrame((state) => {
    if (!headMesh || !headMesh.morphTargetInfluences) return;

    const influences = headMesh.morphTargetInfluences;
    const dictionary = headMesh.morphTargetDictionary;

    // 1. LIP SYNC LOGIC (Your existing code)
    if (analyzer && isPlaying) {
      const dataArray = new Uint8Array(analyzer.fftSize);
      analyzer.getByteTimeDomainData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        const value = (dataArray[i] - 128) / 128;
        sum += value * value;
      }
      const rms = Math.sqrt(sum / dataArray.length);
      const mouthOpening = Math.min(1, rms * 3);

      // Smoothly reduce other influences
      for (let i = 0; i < influences.length; i++) influences[i] *= 0.6;

      const openIndex = dictionary["mouthOpen"] ?? dictionary["viseme_aa"];
      if (openIndex !== undefined) influences[openIndex] = mouthOpening;
    }

    // 2. BLINK LOGIC (New)
    const time = state.clock.getElapsedTime();
    const blinkLeft = dictionary["eyeBlinkLeft"];
    const blinkRight = dictionary["eyeBlinkRight"];

    if (blinkLeft !== undefined && blinkRight !== undefined) {
      // If we aren't blinking, check if it's time to start
      if (
        !blinkState.current.isBlinking &&
        time > blinkState.current.nextBlink
      ) {
        blinkState.current.isBlinking = true;
        blinkState.current.progress = 0;
      }

      if (blinkState.current.isBlinking) {
        // Speed of the blink (0.2 seconds total)
        blinkState.current.progress += 0.15;

        // Use a Sine wave to create a smooth down-up motion (0 to 1 to 0)
        const blinkValue = Math.sin(blinkState.current.progress * Math.PI);

        influences[blinkLeft] = blinkValue;
        influences[blinkRight] = blinkValue;

        // End blink cycle
        if (blinkState.current.progress >= 1) {
          blinkState.current.isBlinking = false;
          influences[blinkLeft] = 0;
          influences[blinkRight] = 0;
          // Set next blink random time (between 2 to 5 seconds)
          blinkState.current.nextBlink = time + 2 + Math.random() * 3;
        }
      }
    }
  });

  return <primitive object={scene} position={[0, -1.5, 0]} />;
}

function Select({ label, value, onChange, options, disabled }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
        {label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="w-full appearance-none bg-slate-800/70 outline-none border border-slate-600/50 text-white rounded-xl px-4 py-3 pr-10 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 disabled:opacity-50 transition-all"
        >
          {options.map((o) => (
            <option key={o.value ?? o} value={o.value ?? o}>
              {o.label ?? o}
            </option>
          ))}
        </select>
        <ChevronDown
          size={14}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        />
      </div>
    </div>
  );
}

function ConfigPanel({ onStart, isLoading }) {
  const [module, setModule] = useState(MODULES[0].label);
  const [screen, setScreen] = useState(MODULES[0].screens[0]);
  const [language, setLanguage] = useState("EN");
  const [question, setQuestion] = useState("");

  const screens = useMemo(
    () => MODULES.find((m) => m.label === module)?.screens ?? [],
    [module],
  );

  const handleModuleChange = (val) => {
    setModule(val);
    const found = MODULES.find((m) => m.label === val);
    setScreen(found?.screens[0] ?? "");
  };

  const handleSubmit = () => {
    if (!question.trim()) return;
    onStart({ module, screen, language, question });
  };

  return (
    <div className="w-full h-full flex flex-col justify-center px-8 py-10 bg-slate-900 overflow-y-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">
            AI ERP Tutor
          </span>
        </div>
        <h2 className="text-white text-2xl font-bold leading-tight">
          What would you like
          <br />
          to learn today?
        </h2>
        <p className="text-slate-400 text-sm mt-2">
          Choose your module, screen, language and ask your question.
        </p>
      </div>

      {/* Fields */}
      <div className="flex flex-col gap-5">
        <Select
          label="Module"
          value={module}
          onChange={handleModuleChange}
          options={MODULES.map((m) => ({ value: m.label, label: m.label }))}
          disabled={isLoading}
        />

        <Select
          label="Screen / Feature"
          value={screen}
          onChange={setScreen}
          options={screens}
          disabled={isLoading}
        />

        <Select
          label="Language"
          value={language}
          onChange={setLanguage}
          options={LANGUAGES.map((l) => ({ value: l.code, label: l.label }))}
          disabled={isLoading}
        />

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Your Question
          </label>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            disabled={isLoading}
            rows={3}
            placeholder="e.g. Explain stock movement and common mistakes to avoid."
            className="w-full bg-slate-800/70 outline-none border border-slate-600/50 text-white rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 placeholder-slate-500 disabled:opacity-50 transition-all"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={isLoading || !question.trim()}
          className="flex items-center justify-center gap-2 w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-xl font-semibold text-sm transition-all active:scale-95"
        >
          {isLoading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Connecting…
            </>
          ) : (
            <>
              <Send size={16} />
              Start Session
            </>
          )}
        </button>
      </div>
    </div>
  );
}
function useTypewriter(text, speed = 50, active = false) {
  const [displayedText, setDisplayedText] = useState("");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active) {
      setDisplayedText("");
      setIndex(0);
      return;
    }

    if (index < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText((prev) => prev + text[index]);
        setIndex((prev) => prev + 1);
      }, speed);
      return () => clearTimeout(timeout);
    }
  }, [index, text, speed, active]);

  return displayedText;
}
function SpeakingPanel({ isSpeaking, config, onReset }) {
  // Reveal text at ~50ms per character to match natural speech
  const liveText = useTypewriter(config.transcript || "", 40, isSpeaking);
  const scrollRef = useRef(null);

  // Auto-scroll to bottom as text appears
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [liveText]);

  return (
    <div className="w-full h-full flex flex-col bg-slate-950 font-sans">
      {/* Header Status */}

      {/* Modern Transcription UI */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-8 py-6 custom-scrollbar"
      >
        <div className="prose prose-invert max-w-none">
          <p className="text-slate-100 text-lg leading-relaxed whitespace-pre-wrap font-medium tracking-tight">
            {/* The "Lively" part: showing the typewriter text */}
            {liveText}
            {isSpeaking && (
              <span className="inline-block w-2 h-5 ml-1 bg-indigo-500 animate-pulse align-middle" />
            )}
          </p>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="p-8 bg-gradient-to-t from-slate-950 via-slate-950 to-transparent">
        <button
          onClick={onReset}
          className="group flex items-center justify-center gap-2 w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold text-sm transition-all shadow-lg shadow-indigo-500/20 active:scale-[0.98]"
        >
          <MessageSquare
            size={18}
            className="group-hover:rotate-12 transition-transform"
          />
          Ask Another Question
        </button>
      </div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-slate-500 uppercase tracking-wider">
        {label}
      </span>
      <span className="text-sm text-white font-medium">{value}</span>
    </div>
  );
}

function AiTutorModal({ onClose }) {
  const [phase, setPhase] = useState("config"); // "config" | "session"
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [analyzer, setAnalyzer] = useState(null);
  const [sessionConfig, setSessionConfig] = useState(null);

  const audioContextRef = useRef(null);
  const audioRef = useRef(null);
  const sourceRef = useRef(null);

  const handleStart = async ({ module, screen, language, question }) => {
    setIsLoading(true);

    // Initialize Audio Context
    if (!audioContextRef.current) {
      audioContextRef.current = new (
        window.AudioContext || window.webkitAudioContext
      )();
    }
    const ctx = audioContextRef.current;
    if (ctx.state === "suspended") await ctx.resume();

    try {
      const response = await fetch(
        "https://cubixweberp.com:213/api/salesdood-ai-tutor/generate",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            module,
            Screen: screen,
            role: "Inventory Manager",
            userQuestion: question,
            userId: "U1004",
            companyCode: "SUNRISEWEB",
            Mode: "Training",
            focusField: screen,
            UserLevel: "Expert",
            Language: language,
          }),
        },
      );

      if (!response.ok) throw new Error("API Response Error");

      const data = await response.json(); // Use .json() now

      // Store both config and the transcription result
      setSessionConfig({
        module,
        screen,
        language,
        question,
        transcript: data.transcript, // Store the text here
      });

      // Handle Base64 Audio
      const audioUrl = `data:audio/mp3;base64,${data.audioBase64}`;
      const audio = new Audio();
      audio.src = audioUrl;
      audio.crossOrigin = "anonymous";
      audioRef.current = audio;

      audio.oncanplaythrough = () => {
        if (!sourceRef.current) {
          const newAnalyzer = ctx.createAnalyser();
          newAnalyzer.fftSize = 64;
          const source = ctx.createMediaElementSource(audio);
          source.connect(newAnalyzer);
          newAnalyzer.connect(ctx.destination);
          sourceRef.current = source;
          setAnalyzer(newAnalyzer);
        }
        audio.play();
        setIsSpeaking(true);
        setIsLoading(false);
        setPhase("session");
      };

      audio.onended = () => setIsSpeaking(false);
      audio.onerror = () => setIsLoading(false);
    } catch (err) {
      console.error("Error starting session:", err);
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    audioRef.current?.pause();
    setIsSpeaking(false);
    onClose();
  };

  const handleReset = () => {
    audioRef.current?.pause();
    setIsSpeaking(false);
    sourceRef.current = null; // allow new source
    setPhase("config");
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div
        className="relative w-full max-w-5xl bg-slate-900 rounded-[2.5rem] overflow-hidden flex flex-col md:flex-row shadow-2xl"
        style={{ height: "85vh" }}
      >
        {/* Close */}
        <button
          onClick={handleClose}
          className="absolute top-5 right-5 z-30 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors"
        >
          <X size={18} />
        </button>

        {/* LEFT – 3-D Avatar */}
        <div className="w-full md:w-1/2 h-64 md:h-full relative bg-gradient-to-br from-slate-800 to-slate-900">
          <Canvas camera={{ position: [0, 0, 0.7], fov: 45 }}>
            <Suspense
              fallback={
                <Html center>
                  <Loader2 className="animate-spin text-white" size={28} />
                </Html>
              }
            >
              <ambientLight intensity={1} />
              <Environment preset="city" />
              <AvatarModel
                url="https://models.readyplayer.me/699da4705f0ce8d11698df13.glb"
                analyzer={analyzer}
                isPlaying={isSpeaking}
              />
              <OrbitControls enableZoom={false} />
            </Suspense>
          </Canvas>

          {/* Subtle brand badge */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/30 backdrop-blur-sm rounded-full px-3 py-1.5">
            <GraduationCap size={12} className="text-indigo-400" />
            <span className="text-white text-xs font-medium">ERP AI Tutor</span>
          </div>
        </div>

        {/* RIGHT – Config or Session info */}
        <div className="w-full md:w-1/2 h-full overflow-y-auto">
          {phase === "config" ? (
            <ConfigPanel onStart={handleStart} isLoading={isLoading} />
          ) : (
            <SpeakingPanel
              isSpeaking={isSpeaking}
              config={sessionConfig}
              onReset={handleReset}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default AiTutorModal;
