import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const PRIORITY = {
  CRITICAL: {
    rank: 0,
    label: "Critical",
    badge: "bg-red-50 text-red-700 border-red-200",
    bar: "bg-red-500",
    edge: "border-l-red-500",
    dot: "bg-red-500",
  },
  HIGH: {
    rank: 1,
    label: "High",
    badge: "bg-orange-50 text-orange-700 border-orange-200",
    bar: "bg-orange-500",
    edge: "border-l-orange-500",
    dot: "bg-orange-500",
  },
  MEDIUM: {
    rank: 2,
    label: "Medium",
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    bar: "bg-amber-400",
    edge: "border-l-amber-400",
    dot: "bg-amber-400",
  },
  LOW: {
    rank: 3,
    label: "Low",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    bar: "bg-emerald-500",
    edge: "border-l-emerald-500",
    dot: "bg-emerald-500",
  },
};

const CATEGORY_LABEL = { FINANCE: "Finance", CRM: "Customers", SALES: "Sales" };
const TYPE_LABEL = {
  CASH_DEFICIT: "Cash deficit",
  SALES_RISK: "Collection risk",
  CHURN_ALERT: "Churn alert",
  OPPORTUNITY: "Opportunity",
};

/* ------------------------------- Small Utils ------------------------------ */

const pr = (p) => PRIORITY[p] || PRIORITY.LOW;
const num = (v) => (typeof v === "number" ? v : Number(v) || 0);

const money = (v, currency = "AED", compact = false) =>
  new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency,
    maximumFractionDigits: compact ? 1 : 2,
    notation: compact ? "compact" : "standard",
  }).format(num(v));

const dateLabel = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

const timeLabel = (iso) =>
  iso
    ? new Date(iso).toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

const parsePayload = (s) => {
  try {
    return s ? JSON.parse(s) : {};
  } catch {
    return {};
  }
};

const toWhatsApp = (raw) => {
  if (!raw) return null;
  let d = String(raw).replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0")) d = "971" + d.slice(1);
  return /^9715\d{8}$/.test(d) ? d : null;
};

const toTel = (raw) => (raw ? String(raw).replace(/[^\d+]/g, "") : null);

const downloadCsv = (rows, filename) => {
  const cols = [
    "priority",
    "category",
    "findingType",
    "title",
    "entityName",
    "financialExposure",
    "recommendedAction",
    "status",
  ];
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [
    cols.join(","),
    ...rows.map((r) => cols.map((c) => esc(r[c])).join(",")),
  ].join("\n");
  const url = URL.createObjectURL(
    new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

/* ------------------------- Speech helpers (EN / AR) ----------------------- */

// Remove things speech engines choke on (markdown, emoji, symbols) so no
// section gets silently skipped.
const cleanForSpeech = (text) =>
  String(text || "")
    .replace(/[*_#`>~|]/g, " ")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, " ")
    .replace(/[ \t]+/g, " ")
    .trim();

// Split into short chunks. Browsers (esp. Chrome) stop long utterances after
// ~15s, and Arabic text often has no "." so we also split on Arabic comma,
// line breaks and length.
const chunkScript = (text, max = 160) => {
  const parts = cleanForSpeech(text)
    .split(/(?<=[.!?؟۔؛\n])\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

  const out = [];
  for (const p of parts) {
    if (p.length <= max) {
      out.push(p);
      continue;
    }
    let buf = "";
    for (const w of p.split(/(?<=[,،:])\s+|\s+/)) {
      if ((buf + " " + w).trim().length > max && buf) {
        out.push(buf.trim());
        buf = w;
      } else {
        buf = (buf + " " + w).trim();
      }
    }
    if (buf) out.push(buf.trim());
  }
  return out;
};

function useVoices() {
  const [voices, setVoices] = useState([]);
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const load = () => setVoices(synth.getVoices());
    load();
    synth.addEventListener?.("voiceschanged", load);
    return () => synth.removeEventListener?.("voiceschanged", load);
  }, []);
  return voices;
}

/* --------------------------------- Icons ---------------------------------- */

const ICONS = {
  play: "M5 3l14 9-14 9V3z",
  pause: "M6 4h4v16H6zM14 4h4v16h-4z",
  refresh: "M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5",
  download: "M12 3v12m0 0l-4-4m4 4l4-4M4 21h16",
  check: "M20 6L9 17l-5-5",
  x: "M18 6L6 18M6 6l12 12",
  phone:
    "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z",
  chat: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z",
  task: "M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11",
  copy: "M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z",
  chevronUp: "M18 15l-6-6-6 6",
  chevronDown: "M6 9l6 6 6-6",
  sparkles:
    "M12 3v3m0 12v3m9-9h-3M6 12H3m15.364-6.364l-2.121 2.121M6.757 17.243l-2.121 2.121m12.728 0l-2.121-2.121M6.757 6.757L4.636 4.636",
  volume: "M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 010 7.07",
  alert:
    "M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z",
  trendUp: "M23 6l-9.5 9.5-5-5L1 18M17 6h6v6",
  trendDown: "M23 18l-9.5-9.5-5 5L1 6M17 18h6v-6",
};

const Icon = ({ name, className = "h-4 w-4" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d={ICONS[name]} />
  </svg>
);

/* --------------------------------- Components ----------------------------- */

function KpiCard({ label, value, hint, tone = "slate", icon, loading }) {
  const tones = {
    slate: { text: "text-slate-900", chip: "bg-slate-100 text-slate-600" },
    green: {
      text: "text-emerald-600",
      chip: "bg-emerald-100 text-emerald-700",
    },
    red: { text: "text-red-600", chip: "bg-red-100 text-red-700" },
    amber: { text: "text-amber-600", chip: "bg-amber-100 text-amber-700" },
  };
  const t = tones[tone] || tones.slate;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <p className="text-[11px]  tracking-wider text-slate-500 uppercase">
          {label}
        </p>
        {icon && (
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-lg ${t.chip}`}
          >
            <Icon name={icon} className="h-3.5 w-3.5" />
          </span>
        )}
      </div>
      {loading ? (
        <div className="mt-3 space-y-2">
          <div className="h-8 w-24 animate-pulse rounded-md bg-slate-200" />
          <div className="h-3 w-32 animate-pulse rounded bg-slate-100" />
        </div>
      ) : (
        <>
          <p className={`mt-2 text-3xl tracking-tight tabular-nums ${t.text}`}>
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
        </>
      )}
    </div>
  );
}

function AudioBriefing({ scriptEn, scriptAr, audioBase64, loading }) {
  const [lang, setLang] = useState("en");
  const [status, setStatus] = useState("idle");
  const [active, setActive] = useState(-1);
  const [rate, setRate] = useState(1);
  const [open, setOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const runId = useRef(0);
  const voices = useVoices();

  const supported =
    typeof window !== "undefined" && "speechSynthesis" in window;
  const isAr = lang === "ar";
  const script = (isAr ? scriptAr : scriptEn) || "";
  const chunks = useMemo(() => chunkScript(script), [script]);

  const voice = useMemo(() => {
    const prefix = isAr ? "ar" : "en";
    const list = voices.filter((v) =>
      v.lang.toLowerCase().replace("_", "-").startsWith(prefix),
    );
    // prefer a local / default voice first
    return (
      list.find((v) => v.localService) ||
      list.find((v) => v.default) ||
      list[0] ||
      null
    );
  }, [voices, isAr]);

  // Arabic text spoken by an English voice => only digits get read.
  const missingVoice = supported && voices.length > 0 && !voice;

  const stop = useCallback(() => {
    runId.current += 1;
    if (supported) window.speechSynthesis.cancel();
    setStatus("idle");
    setActive(-1);
  }, [supported]);

  const speakFrom = useCallback(
    (start) => {
      if (!supported || !chunks.length) return;
      if (isAr && !voice) return; // never fall back to a wrong-language voice
      const synth = window.speechSynthesis;
      synth.cancel();
      const id = ++runId.current;

      const next = (i) => {
        if (id !== runId.current) return;
        if (i >= chunks.length) {
          setStatus("idle");
          setActive(-1);
          return;
        }
        const u = new SpeechSynthesisUtterance(chunks[i]);
        u.lang = voice?.lang || (isAr ? "ar-SA" : "en-US");
        if (voice) u.voice = voice;
        u.rate = rate;
        u.onstart = () => setActive(i);
        u.onend = () => next(i + 1);
        // On error skip to the next chunk instead of stopping everything
        u.onerror = (e) => {
          if (id !== runId.current) return;
          if (e.error === "canceled" || e.error === "interrupted") return;
          next(i + 1);
        };
        synth.speak(u);
      };

      setStatus("playing");
      next(start);
    },
    [supported, chunks, isAr, voice, rate],
  );

  const toggle = () => {
    if (status === "idle") return speakFrom(0);
    const synth = window.speechSynthesis;
    if (status === "playing") {
      synth.pause();
      setStatus("paused");
    } else {
      synth.resume();
      setStatus("playing");
    }
  };

  // stop when language changes or on unmount
  useEffect(() => stop, [lang, stop]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(script);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked */
    }
  };

  if (loading) {
    return (
      <div className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 animate-pulse rounded-full bg-slate-200" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-48 animate-pulse rounded bg-slate-200" />
            <div className="h-3 w-32 animate-pulse rounded bg-slate-100" />
          </div>
        </div>
      </div>
    );
  }

  const minutes = Math.max(1, Math.round(script.split(/\s+/).length / 140));
  const disabled = !supported || !script || (isAr && !voice);

  return (
    <section className="h-full rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/60 via-white to-slate-50 p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-base  text-slate-900">Audio Briefing</h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100/80 px-2 py-0.5 text-[11px] font-semibold text-indigo-800">
            <Icon name="volume" className="h-3 w-3" /> Voice AI
          </span>
        </div>
        <div
          className="inline-flex overflow-hidden rounded-lg bg-slate-100 p-0.5"
          role="group"
        >
          {[
            ["en", "EN"],
            ["ar", "العربية"],
          ].map(([k, label]) => (
            <button
              key={k}
              onClick={() => setLang(k)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                lang === k
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-4">
        <button
          onClick={toggle}
          disabled={disabled}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 active:scale-95 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
          aria-label={status === "playing" ? "Pause briefing" : "Play briefing"}
        >
          <Icon
            name={status === "playing" ? "pause" : "play"}
            className="h-6 w-6 fill-current"
          />
        </button>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-800">
            {status === "playing"
              ? "Playing..."
              : status === "paused"
                ? "Paused"
                : isAr
                  ? "Arabic summary"
                  : "English summary"}
          </p>
          <p className="text-xs text-slate-500">
            {script ? `About ${minutes} min` : "No script available"}
            {chunks.length > 0 && status !== "idle" && active >= 0
              ? ` · part ${active + 1}/${chunks.length}`
              : ""}
          </p>
          {chunks.length > 0 && (
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-indigo-500 transition-all"
                style={{
                  width: `${active >= 0 ? ((active + 1) / chunks.length) * 100 : 0}%`,
                }}
              />
            </div>
          )}
        </div>

        <select
          value={rate}
          onChange={(e) => setRate(Number(e.target.value))}
          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700"
          aria-label="Speech speed"
        >
          {[0.75, 1, 1.25, 1.5].map((r) => (
            <option key={r} value={r}>
              {r}x
            </option>
          ))}
        </select>
      </div>

      {!supported && (
        <p className="mt-3 rounded-lg bg-slate-100 p-2.5 text-xs text-slate-600">
          Speech is not supported in this browser.
        </p>
      )}

      {missingVoice && isAr && (
        <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900">
          No Arabic voice is installed on this device, so playback is disabled
          (an English voice would only read the numbers). Install an Arabic
          voice in your system's language / speech settings
          {audioBase64 ? ", or use the recorded audio below." : "."}
        </p>
      )}

      {isAr && !scriptAr && (
        <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900">
          The Arabic script was not returned by the server for today's briefing.
        </p>
      )}

      {audioBase64 && (
        <div className="mt-4 border-t border-slate-100 pt-3">
          <p className="mb-1 text-[11px] font-semibold text-slate-400 uppercase">
            Recorded audio
          </p>
          <audio
            controls
            className="h-8 w-full"
            src={`data:audio/mpeg;base64,${audioBase64}`}
          />
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
      >
        <Icon
          name={open ? "chevronUp" : "chevronDown"}
          className="h-3.5 w-3.5"
        />
        {open ? "Hide transcript" : "Show transcript"}
      </button>

      {open && (
        <div className="mt-3 border-t border-slate-200/60 pt-3">
          <div className="mb-2 flex justify-end">
            <button
              onClick={copy}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              <Icon name="copy" className="h-3.5 w-3.5" />
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <p
            dir={isAr ? "rtl" : "ltr"}
            className={`max-h-56 overflow-y-auto text-sm leading-7 text-slate-700 ${isAr ? "text-right" : ""}`}
          >
            {chunks.map((s, i) => (
              <span
                key={i}
                onClick={() => speakFrom(i)}
                title="Click to play from here"
                className={`cursor-pointer rounded px-0.5 transition-colors ${
                  i === active
                    ? "bg-indigo-100 font-medium text-indigo-950"
                    : "hover:bg-slate-100"
                }`}
              >
                {s}{" "}
              </span>
            ))}
          </p>
        </div>
      )}
    </section>
  );
}

function SummaryPanel({ data, stats, loading, topItems, currency }) {
  const total = Math.max(
    stats.byPriority.CRITICAL +
      stats.byPriority.HIGH +
      stats.byPriority.MEDIUM +
      stats.byPriority.LOW,
    1,
  );

  return (
    <section className="h-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-base  text-slate-900">Today at a glance</h2>
        <span className="text-xs font-medium text-slate-400">
          {stats.open} open actions
        </span>
      </div>

      {loading ? (
        <div className="mt-4 space-y-2">
          <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
          <div className="h-3 w-5/6 animate-pulse rounded bg-slate-100" />
          <div className="h-3 w-2/3 animate-pulse rounded bg-slate-100" />
        </div>
      ) : (
        <>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            {data?.executiveSummary || "No summary available for today."}
          </p>

          {/* priority distribution */}
          <div className="mt-5">
            <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-100">
              {Object.keys(PRIORITY).map((p) => (
                <div
                  key={p}
                  className={PRIORITY[p].bar}
                  style={{ width: `${(stats.byPriority[p] / total) * 100}%` }}
                />
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {Object.keys(PRIORITY).map((p) => (
                <span
                  key={p}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-600"
                >
                  <span className={`h-2 w-2 rounded-full ${PRIORITY[p].dot}`} />
                  {PRIORITY[p].label}{" "}
                  <strong className="tabular-nums text-slate-900">
                    {stats.byPriority[p]}
                  </strong>
                </span>
              ))}
            </div>
          </div>

          {/* start here */}
          {topItems.length > 0 && (
            <div className="mt-5 rounded-xl bg-red-50/50 p-3 ring-1 ring-red-100">
              <p className="mb-2 flex items-center gap-1.5 text-xs  tracking-wide text-red-700 uppercase">
                <Icon name="alert" className="h-3.5 w-3.5" /> Start here
              </p>
              <ol className="space-y-2">
                {topItems.map((i, idx) => (
                  <li
                    key={i.findingId}
                    className="flex items-start justify-between gap-3 text-xs"
                  >
                    <span className="text-slate-800">
                      <span className="mr-1.5  text-red-600">{idx + 1}.</span>
                      {i.title}
                    </span>
                    <span className="shrink-0  tabular-nums text-slate-900">
                      {money(i.financialExposure, currency, true)}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function ExposureChart({ items, currency, loading }) {
  // One row per customer (distinct entityCode)
  const rows = useMemo(() => {
    const byCode = new Map();
    for (const i of items) {
      if (!i.entityCode || !i.entityName) continue;
      const prev = byCode.get(i.entityCode);
      if (!prev) {
        byCode.set(i.entityCode, i);
        continue;
      }
      // keep the larger exposure, and the more severe priority
      const keep =
        num(i.financialExposure) > num(prev.financialExposure) ? i : prev;
      byCode.set(i.entityCode, {
        ...keep,
        priority:
          pr(i.priority).rank < pr(prev.priority).rank
            ? i.priority
            : prev.priority,
      });
    }
    return [...byCode.values()]
      .sort((a, b) => num(b.financialExposure) - num(a.financialExposure))
      .slice(0, 8);
  }, [items]);
  const max = Math.max(...rows.map((r) => num(r.financialExposure)), 1);

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base  text-slate-900">Exposure Breakdown</h2>
        <p className="text-xs text-slate-500">Top customer balances flagged</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-2 w-2/3 animate-pulse rounded bg-slate-200" />
            </div>
          ))}
        </div>
      ) : (
        <ul className="space-y-3.5">
          {rows.map((r) => (
            <li key={r.findingId} className="group">
              <div className="mb-1 flex justify-between gap-3 text-xs font-semibold">
                <span className="truncate text-slate-700 group-hover:text-slate-900">
                  {r.entityName}
                </span>
                <span className="shrink-0 tabular-nums text-slate-900">
                  {money(r.financialExposure, currency, true)}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-2 rounded-full transition-all duration-500 ${pr(r.priority).bar}`}
                  style={{
                    width: `${(num(r.financialExposure) / max) * 100}%`,
                  }}
                />
              </div>
            </li>
          ))}
          {rows.length === 0 && (
            <li className="py-4 text-center text-xs text-slate-500">
              No specific customer exposures flagged.
            </li>
          )}
        </ul>
      )}
    </section>
  );
}

function ActionCard({
  item,
  currency,
  companyName,
  done,
  onDone,
  onDismiss,
  onCreateTask,
}) {
  const payload = parsePayload(item.actionPayload);
  const wa = toWhatsApp(payload.phone);
  const tel = toTel(payload.phone);

  const waLink = () => {
    const text = `Dear ${item.entityName},\n\nThis is a friendly reminder from ${companyName} regarding an outstanding balance of ${money(
      payload.amount ?? item.financialExposure,
      currency,
    )}. Kindly share the expected payment date.\n\nThank you.`;
    return `https://wa.me/${wa}?text=${encodeURIComponent(text)}`;
  };

  return (
    <article
      className={`relative rounded-2xl border border-l-4 border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md ${pr(item.priority).edge} ${done ? "bg-slate-50/60 opacity-60" : ""}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs  ${pr(item.priority).badge}`}
          >
            {pr(item.priority).label}
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
            {CATEGORY_LABEL[item.category] || item.category}
          </span>
          <span className="text-xs font-medium text-slate-400">
            {TYPE_LABEL[item.findingType] || item.findingType}
          </span>
        </div>

        {done && (
          <span className="inline-flex items-center gap-1 text-xs  text-emerald-600">
            <Icon name="check" className="h-3.5 w-3.5" />
            {done === "DONE" ? "Completed" : "Dismissed"}
          </span>
        )}
      </div>

      <div className="mt-3 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-base  leading-snug text-slate-900">
            {item.title}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            {item.description}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
            {item.entityName ? "Exposure" : "Amount"}
          </p>
          <p className="text-lg  tabular-nums text-slate-900">
            {money(item.financialExposure, currency, true)}
          </p>
        </div>
      </div>

      {item.entityName && (
        <p className="mt-3 text-xs text-slate-500">
          Customer: <span className=" text-slate-800">{item.entityName}</span>
          {item.entityCode && (
            <span className="text-slate-400"> ({item.entityCode})</span>
          )}
        </p>
      )}

      <div className="mt-3 rounded-xl border border-indigo-100 bg-indigo-50/40 p-3 text-xs text-indigo-950">
        <span className=" text-indigo-900">Recommended action: </span>
        {item.recommendedAction}
      </div>

      {!done && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
          {item.actionType === "WHATSAPP_REMINDER" && wa && (
            <a
              href={waLink()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95"
            >
              <Icon name="chat" className="h-3.5 w-3.5" /> WhatsApp Reminder
            </a>
          )}
          {item.actionType === "WHATSAPP_REMINDER" && !wa && tel && (
            <a
              href={`tel:${tel}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-900 active:scale-95"
            >
              <Icon name="phone" className="h-3.5 w-3.5" /> Call {payload.phone}
            </a>
          )}
          {item.actionType === "CREATE_CRM_TASK" && (
            <button
              onClick={() => onCreateTask(item, payload)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-95"
            >
              <Icon name="task" className="h-3.5 w-3.5" /> Create CRM Task
            </button>
          )}
          <button
            onClick={() => onDone(item)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-95"
          >
            <Icon name="check" className="h-3.5 w-3.5 text-emerald-600" /> Mark
            done
          </button>
          <button
            onClick={() => onDismiss(item)}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <Icon name="x" className="h-3.5 w-3.5" /> Dismiss
          </button>
        </div>
      )}
    </article>
  );
}

/* -------------------------------- Main Page ------------------------------- */

export default function DailyBriefingPage({
  companyName = "Sunrise DXB",
  baseUrl = "https://cubixweberp.com:213",
  headers = {},
  currency = "AED",
  onCreateTask,
  onActionDone,
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [local, setLocal] = useState({});
  const [toast, setToast] = useState("");

  const [category, setCategory] = useState("ALL");
  const [priority, setPriority] = useState("ALL");
  const [type, setType] = useState("ALL");
  const [showClosed, setShowClosed] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("priority");

  const COMPCODE = localStorage.getItem("companyCode");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `${baseUrl}/api/action-engine/daily-briefing/${COMPCODE}`,
        { headers: { Accept: "application/json", ...headers } },
      );
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const json = await res.json();
      if (json.status !== "SUCCESS" || !json.briefing)
        throw new Error("Briefing details unavailable.");
      setData(json.briefing);
    } catch (e) {
      setError(e.message || "Could not load briefing.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseUrl, COMPCODE]);

  useEffect(() => {
    load();
  }, [load]);

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  };

  const items = data?.actionItems || [];

  const stats = useMemo(() => {
    const customers = items.filter((i) => i.entityCode);
    const openItems = items.filter((i) => !local[i.findingId]);
    const byPriority = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
    openItems.forEach((i) => {
      if (byPriority[i.priority] !== undefined) byPriority[i.priority] += 1;
      else byPriority.LOW += 1;
    });
    return {
      receivables: customers.reduce((s, i) => s + num(i.financialExposure), 0),
      customers: customers.length,
      open: openItems.length,
      urgent: byPriority.CRITICAL + byPriority.HIGH,
      byPriority,
      previous: data
        ? num(data.currentSales) / (1 + num(data.growthRate) / 100)
        : 0,
    };
  }, [items, local, data]);

  const topItems = useMemo(
    () =>
      items
        .filter((i) => !local[i.findingId])
        .sort(
          (a, b) =>
            pr(a.priority).rank - pr(b.priority).rank ||
            num(b.financialExposure) - num(a.financialExposure),
        )
        .slice(0, 3),
    [items, local],
  );

  const types = useMemo(
    () => [...new Set(items.map((i) => i.findingType))],
    [items],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((i) => category === "ALL" || i.category === category)
      .filter((i) => priority === "ALL" || i.priority === priority)
      .filter((i) => type === "ALL" || i.findingType === type)
      .filter((i) => showClosed || !local[i.findingId])
      .filter(
        (i) =>
          !q ||
          `${i.title} ${i.description} ${i.entityName || ""} ${i.entityCode || ""}`
            .toLowerCase()
            .includes(q),
      )
      .sort((a, b) =>
        sort === "exposure"
          ? num(b.financialExposure) - num(a.financialExposure)
          : pr(a.priority).rank - pr(b.priority).rank ||
            num(b.financialExposure) - num(a.financialExposure),
      );
  }, [items, category, priority, type, showClosed, query, sort, local]);

  const categoryCount = (c) =>
    items.filter(
      (i) => (c === "ALL" || i.category === c) && !local[i.findingId],
    ).length;

  const close = (item, status) => {
    setLocal((l) => ({ ...l, [item.findingId]: status }));
    onActionDone?.(item, status);
  };

  const createTask = (item, payload) => {
    if (onCreateTask) onCreateTask(item, payload);
    flash("CRM task created");
  };

  const growth = num(data?.growthRate);

  return (
    <div className="space-y-6 bg-slate-50/50 p-4 font-sans text-slate-800 sm:p-6 lg:p-8">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl text-slate-900">
              {greeting()}, here's your briefing
            </h1>
            {/* <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200/60 bg-indigo-50 px-2.5 py-0.5 text-xs  text-indigo-700">
              <Icon name="sparkles" className="h-3 w-3" /> Live
            </span> */}
          </div>
          <p className="mt-1 text-xs font-medium text-slate-500">
            {companyName} ({data?.cmpCode || COMPCODE})
            {data?.briefingDate && ` · ${dateLabel(data.briefingDate)}`}
            {items[0]?.createdAt &&
              ` · Generated at ${timeLabel(items[0].createdAt)}`}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() =>
              downloadCsv(
                filtered,
                `briefing-${data?.cmpCode || "ERP"}-${data?.briefingDate?.slice(0, 10) || "export"}.csv`,
              )
            }
            disabled={loading || !data}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-95 disabled:opacity-50"
          >
            <Icon name="download" className="h-4 w-4" /> Export
          </button>
          <button
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800 active:scale-95 disabled:opacity-50"
          >
            <Icon
              name="refresh"
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>
      </header>

      {error && !data && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <h2 className=" text-red-800">Briefing unavailable</h2>
          <p className="mt-1 text-xs text-red-700">{error}</p>
          <button
            onClick={load}
            className="mt-3 rounded-xl bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
          >
            Retry loading
          </button>
        </div>
      )}

      {/* 1. KPIs */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Sales this month"
          value={data ? money(data.currentSales, currency, true) : "—"}
          hint={
            data
              ? `Previous month: ${money(stats.previous, currency, true)}`
              : ""
          }
          icon={growth >= 0 ? "trendUp" : "trendDown"}
          loading={loading}
        />
        <KpiCard
          label="Growth vs last month"
          value={data ? `${growth >= 0 ? "+" : ""}${growth.toFixed(2)}%` : "—"}
          tone={growth >= 0 ? "green" : "red"}
          hint={growth >= 0 ? "Ahead of last month" : "Behind last month"}
          icon={growth >= 0 ? "trendUp" : "trendDown"}
          loading={loading}
        />
        <KpiCard
          label="Receivables exposure"
          value={data ? money(stats.receivables, currency, true) : "—"}
          tone="amber"
          hint={`Across ${stats.customers} flagged accounts`}
          icon="alert"
          loading={loading}
        />
        <KpiCard
          label="Pending actions"
          value={data ? stats.open : "—"}
          tone={stats.urgent ? "red" : "slate"}
          hint={`${stats.urgent} critical / high priority`}
          icon="task"
          loading={loading}
        />
      </section>

      {/* 2. Summary (2/3) + Audio (1/3) */}
      <div className="grid items-stretch gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SummaryPanel
            data={data}
            stats={stats}
            topItems={topItems}
            currency={currency}
            loading={loading}
          />
        </div>
        <div className="lg:col-span-1">
          <AudioBriefing
            scriptEn={data?.audioScriptEn}
            scriptAr={data?.audioScriptAr}
            audioBase64={data?.audioBase64}
            loading={loading}
          />
        </div>
      </div>

      {/* 3. Action centre */}
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap gap-1.5">
              {["ALL", ...Object.keys(CATEGORY_LABEL)].map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    category === c
                      ? "bg-slate-900 text-white shadow-sm"
                      : "bg-slate-100/80 text-slate-600 hover:bg-slate-200/60"
                  }`}
                >
                  {c === "ALL" ? "All areas" : CATEGORY_LABEL[c]}
                  <span
                    className={`rounded-full px-1.5 text-[10px] tabular-nums ${
                      category === c ? "bg-white/20" : "bg-white text-slate-500"
                    }`}
                  >
                    {categoryCount(c)}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search customer, code or issue..."
                className="min-w-[180px] flex-1 rounded-xl border border-slate-200/80 bg-slate-50/50 px-3 py-1.5 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
              >
                <option value="ALL">All priorities</option>
                {Object.keys(PRIORITY).map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY[p].label}
                  </option>
                ))}
              </select>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
              >
                <option value="ALL">All types</option>
                {types.map((t) => (
                  <option key={t} value={t}>
                    {TYPE_LABEL[t] || t}
                  </option>
                ))}
              </select>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
              >
                <option value="priority">Sort: Priority</option>
                <option value="exposure">Sort: Exposure</option>
              </select>
            </div>

            <div className="flex items-center justify-between pt-1 text-xs text-slate-500">
              <span>
                Showing <strong>{filtered.length}</strong> of {items.length}{" "}
                items
              </span>
              <label className="flex cursor-pointer select-none items-center gap-2">
                <input
                  type="checkbox"
                  checked={showClosed}
                  onChange={(e) => setShowClosed(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Show completed
              </label>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-40 animate-pulse rounded-2xl bg-slate-200/60"
                />
              ))}
            </div>
          ) : (
            filtered.map((item) => (
              <ActionCard
                key={item.findingId}
                item={item}
                currency={currency}
                companyName={companyName}
                done={local[item.findingId]}
                onDone={(i) => close(i, "DONE")}
                onDismiss={(i) => close(i, "DISMISSED")}
                onCreateTask={createTask}
              />
            ))
          )}

          {!loading && filtered.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="font-semibold text-slate-700">
                No matching action items
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try adjusting your search or filters.
              </p>
              <button
                onClick={() => {
                  setCategory("ALL");
                  setPriority("ALL");
                  setType("ALL");
                  setQuery("");
                  setShowClosed(true);
                }}
                className="mt-3 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
              >
                Reset all filters
              </button>
            </div>
          )}
        </div>

        <div className="space-y-4 lg:sticky lg:top-6 lg:col-span-1">
          <ExposureChart items={items} currency={currency} loading={loading} />
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
