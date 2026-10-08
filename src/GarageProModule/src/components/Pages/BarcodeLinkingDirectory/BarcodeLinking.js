import axios from "axios";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";

/* ═══════════════════════════════════════════════════════════
   UTILS
═══════════════════════════════════════════════════════════ */
const cleanCode = (str) =>
    str
        .replace(/[\r\n\t]/g, "")
        .replace(/[^\x20-\x7E]/g, "")
        .trim();

const IGNORED_KEYS = new Set([
    "Shift",
    "Control",
    "Alt",
    "CapsLock",
    "Tab",
    "ArrowUp",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "Backspace",
    "Escape",
    "Meta",
    "F1",
    "F2",
    "F3",
    "F4",
    "F5",
    "F6",
    "F7",
    "F8",
    "F9",
    "F10",
    "F11",
    "F12",
]);

/* ═══════════════════════════════════════════════════════════
   TOAST
═══════════════════════════════════════════════════════════ */
const Toast = ({ toasts, removeToast }) => (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 pointer-events-none">
        {" "}
        {toasts.map((t) => {
            const palette = {
                success: "bg-emerald-600",
                error: "bg-red-600",
                warning: "bg-amber-500",
                info: "bg-blue-600",
            };
            return (
                <div
                    key={t.id}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-xl shadow-2xl text-sm font-semibold text-slate-900
            pointer-events-auto animate-toast-in ${palette[t.severity] || palette.info}`}
                >
                    <span>{t.message}</span>
                    <button
                        onClick={() => removeToast(t.id)}
                        className="opacity-60 hover:opacity-100"
                    >
                        <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                </div>
            );
        })}
    </div>
);

/* ═══════════════════════════════════════════════════════════
   BARCODE PILL
═══════════════════════════════════════════════════════════ */
const BarcodePill = ({ code, onRemove }) => (
    <div
        className="group flex items-center gap-1.5 bg-slate-900 text-slate-100 pl-2.5 pr-1.5 py-1
    rounded-lg text-xs font-mono font-semibold border border-slate-700 "
    >
        <svg
            className="w-3 h-3 text-slate-600 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 3.5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
            />
        </svg>
        <span className="tracking-wider">{code}</span>
        <button
            onClick={() => onRemove(code)}
            className="w-4 h-4 rounded flex items-center justify-center opacity-0 group-hover:opacity-100
        hover:bg-red-500 text-slate-600 hover:text-slate-900 transition-all"
        >
            <svg
                className="w-2.5 h-2.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M6 18L18 6M6 6l12 12"
                />
            </svg>
        </button>
    </div>
);

/* ═══════════════════════════════════════════════════════════
   MAIN
═══════════════════════════════════════════════════════════ */
const BarcodeLinking = () => {
    const [formData, setFormData] = useState(null)

    const handleGetAllItems = async () => {
        try {
            let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
            const apiBaseURL = apiPaths[0]?.API_CONFIG;
            const response = await axios.get(`${apiBaseURL}/api/item-master/fetch-item`)
            // if(response.data) {
            //     setFormData(response.data)
            // }
        } catch (error) {
            console.log("Error fetching items:", error)
            setFormData(null)
        }
    }

    // useEffect(() => {
    //     handleGetAllItems()
    // }, [])

    /* ── form state ── */
    const [itemCode, setItemCode] = useState("");
    const [barcodeInput, setBarcodeInput] = useState("");
    //   const [scanMode, setScanMode] = useState(true);
    const [scanMode, setScanMode] = useState(false);

    /* ── data: { [itemCode]: { barcodes: string[], description: string } } ── */
    const [itemMap, setItemMap] = useState({});

    /* ── search / expand ── */
    const [search, setSearch] = useState("");
    const [expanded, setExpanded] = useState(null);

    /* ── toasts ── */
    const [toasts, setToasts] = useState([]);
    const toastId = useRef(0);
    const showToast = useCallback((message, severity = "success") => {
        const id = ++toastId.current;
        setToasts((p) => [...p, { id, message, severity }]);
        setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 4000);
    }, []);
    const removeToast = useCallback(
        (id) => setToasts((p) => p.filter((t) => t.id !== id)),
        [],
    );

    /* ── scanner buffer ── */
    const bufferRef = useRef("");
    const lastKeyRef = useRef(0);
    const barcodeInputRef = useRef(null);
    const itemInputRef = useRef(null);

    useEffect(() => {
        setItemCode(formData?.code || "");
    }, [formData?.code]);

    /* ── load saved data from localStorage on mount ── */
    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem("barcodeLinkingData") || "{}");
            if (Object.keys(saved).length > 0) {
                setItemMap((prev) => {
                    const merged = { ...prev };
                    for (const [item, entry] of Object.entries(saved)) {
                        if (merged[item]) {
                            const existingBarcodes = new Set(merged[item].barcodes);
                            entry.barcodes.forEach((bc) => existingBarcodes.add(bc));
                            merged[item] = { ...merged[item], barcodes: [...existingBarcodes] };
                        } else {
                            merged[item] = entry;
                        }
                    }
                    return merged;
                });
            }
        } catch (e) {
            console.error("Error loading saved barcode data:", e);
        }
    }, []);

    /* ── scanner listener (document-level) ── */
    useEffect(() => {
        if (!scanMode) return;
        const handler = (e) => {
            if (e.target === itemInputRef.current) return; // don't capture when typing item code
            if (IGNORED_KEYS.has(e.key)) return;

            const now = Date.now();
            if (now - lastKeyRef.current > 300) bufferRef.current = "";
            lastKeyRef.current = now;

            if (e.key === "Enter") {
                const code = cleanCode(bufferRef.current);
                bufferRef.current = "";
                if (code) handleAddBarcode(code);
            } else if (e.key.length === 1) {
                bufferRef.current += e.key;
            }
        };
        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, [scanMode, itemCode]);
    //   }, [scanMode, itemCode, itemMap]);

    /* ── core: add barcode to item ── */
    const handleAddBarcode = useCallback(
        (rawCode) => {
            const code = cleanCode(rawCode);
            if (!code) return;

            const item = cleanCode(itemCode).toUpperCase();

            if (!item) {
                showToast("Enter an Item Code first before scanning.", "warning");
                return;
            }

            const existing = itemMap[item]?.barcodes || [];

            // 🔥 check BEFORE setState
            if (existing.includes(code)) {
                showToast(`Barcode "${code}" already linked to ${item}.`, "warning");
                return;
            }

            // update state
            setItemMap((prev) => {
                const entry = prev[item] || { barcodes: [] };

                return {
                    ...prev,
                    [item]: {
                        ...entry,
                        barcodes: [...entry.barcodes, code],
                    },
                };
            });

            showToast(`Barcode "${code}" saved under ${item}.`, "success");

            setBarcodeInput("");
            setExpanded(item);
        },
        [itemCode, itemMap, showToast],
    );

    /* ── manual form submit ── */
    const handleManualAdd = (e) => {
        e.preventDefault();
        const code = cleanCode(barcodeInput);
        if (!code) return;
        handleAddBarcode(code);
    };

    /* ── remove barcode ── */
    const handleRemoveBarcode = (item, code) => {
        setItemMap((prev) => {
            const updated = prev[item].barcodes.filter((b) => b !== code);
            if (!updated.length) {
                const next = { ...prev };
                delete next[item];
                return next;
            }
            return { ...prev, [item]: { ...prev[item], barcodes: updated } };
        });
        showToast(`Barcode "${code}" removed.`, "info");
    };

    /* ── filtered list ── */
    const filteredItems = Object.entries(itemMap).filter(([code]) =>
        code.toLowerCase().includes(search.toLowerCase()),
    );

    /* ═══════════════════════════════════════════════════════
       RENDER
    ═══════════════════════════════════════════════════════ */

    const [isSameCode, setIsSameCode] = useState(false);
    const [supplierPart, setSupplierPart] = useState("");


    const navigate = useNavigate()

    const onBackClick = () => {
        navigate(`/StoreManagerDashboard`);
    }

    const handleSave = () => {
        if (Object.keys(itemMap).length === 0) {
            showToast("No barcode links to save.", "warning");
            return;
        }
        const existing = JSON.parse(localStorage.getItem("barcodeLinkingData") || "{}");
        const merged = { ...existing };
        for (const [item, entry] of Object.entries(itemMap)) {
            if (merged[item]) {
                const existingBarcodes = new Set(merged[item].barcodes);
                entry.barcodes.forEach((bc) => existingBarcodes.add(bc));
                merged[item] = { ...merged[item], barcodes: [...existingBarcodes] };
            } else {
                merged[item] = entry;
            }
        }
        localStorage.setItem("barcodeLinkingData", JSON.stringify(merged));
        showToast("All barcode links saved successfully.", "success");
    }

    return (
        <div className="border rounded-sm  text-slate-100 font-sans flex flex-col">
            {/* ── TOP NAV ─────────────────────────────────────── */}
            <header className="border-b border-slate-200 px-6 py-3 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center ">
                        <svg
                            className="w-4 h-4 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 3.5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                            />
                        </svg>
                    </div>
                    <div>
                        <h1 className="text-sm font-bold text-slate-600 tracking-tight leading-none">
                            Barcode Linking
                        </h1>
                        <p className="text-xs text-slate-600 mt-0.5">
                            Map supplier barcodes to internal item codes
                        </p>
                    </div>
                   
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {Object.keys(itemMap).length} items &middot;{" "}
                    {Object.values(itemMap).reduce((a, v) => a + v.barcodes.length, 0)}{" "}
                    barcodes
                </div>
                 <div className="flex items-center gap-2">
                     <button onClick={onBackClick} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Back
                    </button>
                    <button onClick={handleSave} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 border border-blue-600 rounded-lg hover:bg-blue-500 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                        </svg>
                        Save
                    </button>
                 </div>
            </header>

            {/* ── MAIN LAYOUT ─────────────────────────────────── */}
            <div className="bg-white flex flex-1 overflow-hidden">
                {/* ════════════════════════════════════════════════
            LEFT — INPUT PANEL
        ════════════════════════════════════════════════ */}
                <aside className="w-80 shrink-0 border-r border-slate-200 flex flex-col bg-white">
                    {/* Panel header */}
                    <div className="px-5 pt-5 pb-4 border-b border-slate-200">
                        <h2 className="text-xs font-bold text-slate-600 uppercase tracking-widest">
                            Link Barcode
                        </h2>
                    </div>

                    <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
                        {/* Item Code */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-600  tracking-wider">
                                Item Code
                            </label>
                            <div className="relative">
                                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600">
                                    <svg
                                        className="w-3.5 h-3.5"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14"
                                        />
                                    </svg>
                                </div>
                                <input
                                    ref={itemInputRef}
                                    type="text"
                                    value={itemCode}
                                    //   readOnly
                                    // disabled
                                    onChange={(e) => setItemCode(e.target.value.toUpperCase())}
                                    //   placeholder="e.g. M750-PPF"
                                    // read
                                    className="w-full bg-white border border-slate-300 rounded-xl pl-8 pr-3 py-2.5
                    text-sm font-mono font-semibold text-slate-900 placeholder-slate-400
                    focus:outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/10
                    transition-all"
                                />
                            </div>
                        </div>

                        {/* Scan Mode Toggle */}
                        <div className="flex items-center justify-between bg-white rounded-xl border border-slate-200 px-4 py-3">
                            <div>
                                <p className="text-xs font-semibold text-slate-300">
                                    Scanner Mode
                                </p>
                                <p className="text-xs text-slate-600 mt-0.5">
                                    {scanMode ? "Ready — scan a barcode" : "Off"}
                                </p>
                            </div>
                            <button
                                onClick={() => setScanMode((p) => !p)}
                                className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none
                  ${scanMode ? "bg-blue-600" : "bg-slate-700"}`}
                            >
                                <span
                                    className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200
                  ${scanMode ? "translate-x-5" : "translate-x-0"}`}
                                />
                            </button>
                        </div>

                        {/* Scanner active indicator */}
                        {scanMode && (
                            <div className="flex items-center gap-2.5 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 animate-pulse-slow">
                                <span className="relative flex h-2 w-2 shrink-0">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
                                </span>
                                <p className="text-xs text-blue-700 font-medium">
                                    Listening for scanner input…
                                </p>
                            </div>
                        )}

                        {/* Divider */}
                        <div className="flex items-center gap-3">
                            <div className="flex-1 h-px bg-white/5" />
                            <span className="text-xs text-slate-600 font-medium">
                                or type manually
                            </span>
                            <div className="flex-1 h-px bg-white/5" />
                        </div>
                        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2">
                            <input
                                type="checkbox"
                                checked={isSameCode}
                                onChange={(e) => setIsSameCode(e.target.checked)}
                                className="w-4 h-4"
                            />
                            <span className="text-xs text-slate-700 font-medium">
                                Supplier Part No. = Barcode
                            </span>
                        </div>

                        {/* Manual Barcode Input */}
                        <form onSubmit={handleManualAdd} className="space-y-3">
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-600  tracking-wider">
                                    {/* Barcode */}
                                    Supplier Part Number
                                </label>
                                <div className="relative">
                                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600">
                                        <svg
                                            className="w-3.5 h-3.5"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 3.5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                                            />
                                        </svg>
                                    </div>
                                    <input
                                        ref={barcodeInputRef}
                                        type="text"
                                        value={barcodeInput}
                                        onChange={(e) => setBarcodeInput(e.target.value)}
                                        placeholder="e.g. 4902430364263"
                                        className="w-full bg-white border border-slate-300 rounded-xl pl-8 pr-3 py-2.5
                      text-sm font-mono text-slate-900 placeholder-slate-400
                      focus:outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/10
                      transition-all"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={!barcodeInput.trim() || !itemCode.trim()}
                                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl
                  bg-blue-600 hover:bg-blue-500 disabled:bg-slate-200 disabled:text-slate-600
                  text-slate-900 text-sm font-semibold transition-all active:scale-95 shadow-lg shadow-blue-900/30
                  disabled:cursor-not-allowed disabled:shadow-none"
                            >
                                <svg
                                    className="w-4 h-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 4v16m8-8H4"
                                    />
                                </svg>
                                Add Barcode
                            </button>
                        </form>

                        {/* Current item preview */}
                        {itemCode && itemMap[cleanCode(itemCode).toUpperCase()] && (
                            <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
                                <p className="text-xs text-slate-600 font-semibold uppercase tracking-wide">
                                    Linked to{" "}
                                    <span className="text-blue-400">
                                        {cleanCode(itemCode).toUpperCase()}
                                    </span>
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {itemMap[cleanCode(itemCode).toUpperCase()].barcodes.map(
                                        (bc) => (
                                            <BarcodePill
                                                key={bc}
                                                code={bc}
                                                onRemove={(c) =>
                                                    handleRemoveBarcode(
                                                        cleanCode(itemCode).toUpperCase(),
                                                        c,
                                                    )
                                                }
                                            />
                                        ),
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </aside>

                {/* ════════════════════════════════════════════════
            RIGHT — ITEMS LIST
        ════════════════════════════════════════════════ */}
                <main className="flex-1 flex flex-col overflow-hidden">
                    {/* Table toolbar */}
                    <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-3 shrink-0">
                        <div className="relative flex-1 max-w-xs">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600">
                                <svg
                                    className="w-3.5 h-3.5"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                    />
                                </svg>
                            </div>
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search item code…"
                                className="w-full bg-white border border-slate-300 rounded-xl pl-8 pr-3 py-2
                  text-sm text-slate-900 placeholder-slate-400
                  focus:outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/10
                  transition-all"
                            />
                        </div>
                        <span className="text-xs text-slate-600 ml-auto">
                            {filteredItems.length} item{filteredItems.length !== 1 ? "s" : ""}
                        </span>
                    </div>

                    {/* Table */}
                    <div className="flex-1 overflow-y-auto">
                        {filteredItems.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-8">
                                <div className="w-16 h-16 rounded-2xl bg-white/3 border border-slate-200 flex items-center justify-center">
                                    <svg
                                        className="w-7 h-7 text-slate-700"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={1.5}
                                            d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 3.5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                                        />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-slate-600">
                                        No barcodes saved yet
                                    </p>
                                    <p className="text-xs text-slate-600 mt-1">
                                        Enter an item code on the left and scan or type a barcode to
                                        get started.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <table className="w-full text-sm border-collapse">
                                <thead className="sticky top-0 z-10">
                                    <tr className="bg-white border-b border-slate-200">
                                        <th
                                            className="text-left text-xs font-bold text-slate-600 uppercase tracking-widest
                      px-6 py-3 w-48"
                                        >
                                            Item Code
                                        </th>
                                        <th
                                            className="text-left text-xs font-bold text-slate-600 uppercase tracking-widest
                      px-6 py-3"
                                        >
                                            Barcodes
                                        </th>
                                        <th
                                            className="text-right text-xs font-bold text-slate-600 uppercase tracking-widest
                      px-6 py-3 w-24"
                                        >
                                            Count
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/3">
                                    {filteredItems.map(([code, entry], idx) => {
                                        const isExpanded = expanded === code;
                                        const isActive = cleanCode(itemCode).toUpperCase() === code;
                                        return (
                                            <tr
                                                key={code}
                                                onClick={() => setExpanded(isExpanded ? null : code)}
                                                className={`cursor-pointer group
                            ${isActive ? "bg-blue-50" : ""}`}
                                                style={{ animationDelay: `${idx * 30}ms` }}
                                            >
                                                {/* Item code cell */}
                                                <td className="px-6 py-3.5 align-top">
                                                    <div className="flex items-center gap-2">
                                                        {isActive && (
                                                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                                                        )}
                                                        <span
                                                            className={`font-mono font-bold text-sm tracking-wide
                              ${isActive ? "text-blue-700" : "text-slate-200"}`}
                                                        >
                                                            {code}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* Barcodes cell */}
                                                <td className="px-6 py-3.5">
                                                    {isExpanded ? (
                                                        <div className="flex flex-wrap gap-1.5 animate-fade-in">
                                                            {entry.barcodes.map((bc) => (
                                                                <BarcodePill
                                                                    key={bc}
                                                                    code={bc}
                                                                    onRemove={(c) => {
                                                                        handleRemoveBarcode(code, c);
                                                                    }}
                                                                />
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-center gap-2">
                                                            {entry.barcodes.slice(0, 3).map((bc) => (
                                                                <span
                                                                    key={bc}
                                                                    className="text-xs font-mono text-slate-600 bg-white/5 px-2 py-0.5 rounded-md border border-slate-200"
                                                                >
                                                                    {bc}
                                                                </span>
                                                            ))}
                                                            {entry.barcodes.length > 3 && (
                                                                <span className="text-xs text-slate-600 font-medium">
                                                                    +{entry.barcodes.length - 3} more
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}
                                                </td>

                                                {/* Count + expand */}
                                                <td className="px-6 py-3.5 text-right align-top">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <span
                                                            className="text-xs font-bold text-slate-600 bg-white/5
                              px-2 py-0.5 rounded-md border border-slate-200"
                                                        >
                                                            {entry.barcodes.length}
                                                        </span>
                                                        <svg
                                                            className={`w-3.5 h-3.5 text-slate-600 transition-transform duration-200
                                ${isExpanded ? "rotate-180" : ""}`}
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            stroke="currentColor"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                strokeWidth={2}
                                                                d="M19 9l-7 7-7-7"
                                                            />
                                                        </svg>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        )}
                    </div>
                </main>
            </div>

            <Toast toasts={toasts} removeToast={removeToast} />

            <style>{`
        @keyframes toast-in {
          from { opacity: 0; transform: translateX(16px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-toast-in  { animation: toast-in 0.2s ease-out both; }
        .animate-fade-in   { animation: fade-in 0.15s ease-out both; }
        .animate-pulse-slow { animation: pulse 2s cubic-bezier(0.4,0,0.6,1) infinite; }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .6; }
        }
        .bg-white\\/3  { background-color: rgba(255,255,255,0.03); }
        .hover\\:bg-white\\/3:hover { background-color: rgba(255,255,255,0.03); }

     main * {
    filter: none !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
  }

  /* Prevent blur when hovering left side */
  .flex.flex-1.overflow-hidden:hover main {
    filter: none !important;
    backdrop-filter: none !important;
  }

  /* Extra protection */
  table, thead, tbody, tr, td, th {
    filter: none !important;
  }
      `}</style>
        </div>
    );
};

export default BarcodeLinking;
