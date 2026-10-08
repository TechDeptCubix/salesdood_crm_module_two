import React, { useEffect, useRef, useState, useCallback } from "react";
import axios from "axios";
import { BASE_URL, companyCode } from "../databaseName";
import { useNavigate, useParams } from "react-router-dom";
import { useTheme, useMediaQuery } from "@mui/material";

/* ═══════════════════════════════════════════════════════════
   TOAST
═══════════════════════════════════════════════════════════ */
const Toast = ({ open, onClose, severity, message }) => {
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(onClose, 5000);
    return () => clearTimeout(t);
  }, [open, onClose]);
  if (!open) return null;
  const palette = {
    success: "bg-emerald-600",
    error: "bg-red-600",
    warning: "bg-amber-500",
    info: "bg-blue-600",
  };
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-slide-down min-w-[260px] max-w-sm">
      <div
        className={`flex items-center gap-3 px-5 py-3 rounded-2xl shadow-2xl text-sm font-semibold text-white ${palette[severity] || palette.info}`}
      >
        <span className="flex-1">{message}</span>
        <button
          onClick={onClose}
          className="opacity-60 hover:opacity-100 shrink-0"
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
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════
   BALANCE BADGE
═══════════════════════════════════════════════════════════ */
const BalanceBadge = ({ balance }) =>
  balance <= 0 ? (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
      Fulfilled
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
      {balance} remaining
    </span>
  );

/* ═══════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════ */
const PartsIssueScan = () => {
  const { jno } = useParams();
  const jobNumber = jno;
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  /* ── data ── */
  const [jobItems, setJobItems] = useState([]);
  const [partsItems, setPartsItems] = useState(null);
  const [hasRequestedQty, setHasRequestedQty] = useState(false);
  const [noPartsMessage, setNoPartsMessage] = useState("Loading…");

  /* ── scanner session ── */
  const [scannerActive, setScannerActive] = useState(false);
  const [scannedRows, setScannedRows] = useState([]); // [{MatCode, Remarks, qty, avlQty, valid}]
  const [scanBuffer, setScanBuffer] = useState("");
  const scanInputRef = useRef(null);

  /* ── toast ── */
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const showToast = (message, severity = "success") =>
    setToast({ open: true, message, severity });

  /* ══════════════════════════════════════
     FETCH
  ══════════════════════════════════════ */
  useEffect(() => {
    fetchJobItems();
    setTimeout(
      () => setNoPartsMessage("🚫 No parts available for this job."),
      800,
    );
  }, []);

  const fetchJobItems = async () => {
    try {
      const res = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOB_ITEMS&deptno=HO&JobNo=${jobNumber}&searchKey=NA`,
      );
      if (res.status === 200) {
        const data = res.data;
        setJobItems(data);
        setHasRequestedQty(data.some((i) => i.REQ_QTY > 0));
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (!jobItems.length) return;
    setPartsItems(jobItems.filter((i) => i.Categ === "PARTS"));
  }, [jobItems]);

  /* ══════════════════════════════════════
     SCANNER LOGIC
  ══════════════════════════════════════ */
  const activateScanner = () => {
    setScannerActive(true);
    setScannedRows([
      { MatCode: "", Remarks: "", qty: 1, avlQty: 0, valid: null },
    ]);
    setTimeout(() => scanInputRef.current?.focus(), 100);
  };

  const deactivateScanner = () => {
    setScannerActive(false);
    setScannedRows([]);
    setScanBuffer("");
  };

  // Hidden input captures barcode scanner keystrokes (ends with Enter)
  const handleScanInput = useCallback(
    (e) => {
      if (e.key === "Enter") {
        const code = scanBuffer.trim();
        setScanBuffer("");
        if (!code) return;
        processScannedCode(code);
      } else {
        setScanBuffer((prev) => prev + e.key);
      }
    },
    [scanBuffer, partsItems, scannedRows],
  );

  const bufferRef = useRef("");
  const lastKeyTimeRef = useRef(0);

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
  ]);

  useEffect(() => {
    if (!scannerActive) return;

    const handler = (e) => {
      // Don't capture if user is typing in a qty input
      if (e.target.tagName === "INPUT" && e.target.type === "number") return;
      if (IGNORED_KEYS.has(e.key)) return;

      const now = Date.now();
      // If gap > 300ms since last key, it's a new scan — reset buffer
      // (human typing is slow; scanner fires full barcode in < 50ms)
      if (now - lastKeyTimeRef.current > 300) {
        bufferRef.current = "";
      }
      lastKeyTimeRef.current = now;

      if (e.key === "Enter") {
        const code = cleanCode(bufferRef.current);
        bufferRef.current = "";
        if (code) processScannedCode(code);
      } else if (e.key.length === 1) {
        bufferRef.current += e.key;
      }
    };

    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [scannerActive, partsItems, scannedRows]);

  const processScannedCode = (rawCode) => {
    const code = cleanCode(rawCode);
    if (!code || !partsItems) return;

    let part = partsItems.find((p) => cleanCode(p.MatCode ?? "") === code);

    if (!part) {
      // Check barcode linking data: scanned code might be a supplier barcode
      try {
        const linkingData = JSON.parse(localStorage.getItem("barcodeLinkingData") || "{}");
        for (const [itemCode, entry] of Object.entries(linkingData)) {
          if (entry.barcodes.some((bc) => cleanCode(bc) === code)) {
            part = partsItems.find((p) => cleanCode(p.MatCode ?? "") === cleanCode(itemCode));
            if (part) {
              showToast(`"${code}" mapped to item ${itemCode}`, "info");
            }
            break;
          }
        }
      } catch (e) {
        console.error("Error reading barcode linking data:", e);
      }
    }

    if (!part) {
      showToast(
        `"${code}" is not in the requested parts list for this job.`,
        "warning",
      );
      return;
    }

    setScannedRows((prev) => {
      const existing = prev.find((r) => r.MatCode === part.MatCode);

      if (existing) {
        const maxQty = Number(part.Qty) - Number(part.REQ_QTY);
        const newQty = existing.qty + 1;
        if (newQty > maxQty) {
          showToast(
            `Max issuable quantity for ${part.MatCode} is ${maxQty}.`,
            "warning",
          );
          return prev;
        }
        showToast(`${part.MatCode} — qty updated to ${newQty}`, "info");
        return prev.map((r) =>
          r.MatCode === part.MatCode ? { ...r, qty: newQty } : r,
        );
      }

      // New part
      const maxQty = Number(part.Qty) - Number(part.REQ_QTY);
      const newRow = {
        MatCode: part.MatCode,
        Remarks: part.Remarks,
        qty: 1,
        avlQty: Number(part.Qty),
        maxQty,
        valid: true,
      };

      showToast(`${part.MatCode} added`, "success");

      const hasBlank = prev.some((r) => r.MatCode === "");
      if (hasBlank) {
        return prev.map((r) => (r.MatCode === "" ? newRow : r));
      }
      return [
        ...prev,
        newRow,
        { MatCode: "", Remarks: "", qty: 1, avlQty: 0, valid: null },
      ];
    });
  };

  const handleManualQtyChange = (matCode, val) => {
    const newQty = Math.max(1, parseInt(val) || 1);
    const part = partsItems?.find((p) => p.MatCode === matCode);
    const maxQty = part ? Number(part.Qty) - Number(part.REQ_QTY) : Infinity;
    if (newQty > maxQty) {
      showToast(`Max issuable quantity is ${maxQty}`, "warning");
      return;
    }
    setScannedRows((prev) =>
      prev.map((r) => (r.MatCode === matCode ? { ...r, qty: newQty } : r)),
    );
  };

  const removeScannedRow = (matCode) => {
    setScannedRows((prev) =>
      prev.filter((r) => r.MatCode !== matCode || r.MatCode === ""),
    );
  };

  /* ══════════════════════════════════════
     SUBMIT
  ══════════════════════════════════════ */
  const handleSubmitRequest = async () => {
    const validRows = scannedRows.filter((r) => r.MatCode && r.qty > 0);
    if (!validRows.length) {
      showToast("Please scan at least one part before submitting.", "warning");
      return;
    }

    const today = new Date().toISOString().split("T")[0];
    const payload = {
      modeOp: "SAVE",
      invNo: 0,
      custAcc: "",
      invTotal: 0,
      invCost: 0,
      jvNum: "",
      comments: "",
      discAmt: 0,
      saleMan: "",
      lpoNo: "",
      doNo: 0,
      dueDate: today,
      areaCode: "",
      type: "P",
      doData: "",
      qNo: 0,
      invType: "",
      userId: "",
      fdiscAmt: 0,
      costc: "",
      jobCode: jobNumber,
      invFcTota: 0,
      fc: "AED",
      awb: "",
      blno: "",
      pkg: "",
      rate2: 0,
      rate: 1,
      invCurr: "",
      suplCode: "",
      status: "",
      trRefno: "",
      payment: "",
      manuf: "",
      origin: "",
      shipment: "",
      delivery: "",
      packing: "",
      netwt: "",
      grosswt: "",
      insurance: "",
      custom: "",
      validity: "",
      foot1: "",
      frdet: "",
      fruPrice: 0,
      framt: 0,
      fob: "",
      repeat: "",
      comm: 0,
      datePaid: today,
      commDue: 0,
      commPaid: 0,
      commP: 0,
      typeNo: "",
      paidAmt: 0,
      clientPd: "",
      tel: "",
      custref: "",
      terms: "",
      deptno: "HO",
      month: "",
      cashcred: "",
      invDate: today,
      soNo: 0,
      sysDate: today,
      commPdDt: today,
      pump: "",
      slno: "",
      governor: "",
      feedpump: "",
      injector: "",
      starter: "",
      enginetype: "",
      dateProm: today,
      dateDelvd: today,
      invQty: 0,
      rcvdAmt: 0,
      time: "",
      labCharge: 0,
      othCharge: 0,
      s: "",
      m: 0,
      d: 0,
      e: 0,
      w: 0,
      wa: 0,
      pgroup: "",
      upd: "",
      doDate: today,
      lpoDate: today,
      vehicleno: "",
      drivername: "",
      delivSite: "",
      head1: "",
      cap: "",
      pissItems: validRows.map((r) => ({
        slno: "",
        code: r.MatCode,
        description: r.Remarks,
        locn: "",
        unit: "",
        qty: r.qty,
        billedAmt: 0,
        unitCost: 0,
        amount: 0,
        x: "",
        cntrl: "",
        fraction: 1,
        confirm: "",
        avlQty: r.avlQty,
        reqDep: "",
        reqNO: "",
      })),
      salesAccDesc: "",
      salesacc: "",
    };

    try {
      const res = await axios.post(
        `${BASE_URL}/api/PissueSingle?cmpCode=${companyCode}`,
        payload,
        { headers: { "Content-Type": "application/json" } },
      );
      if (res.status === 200) {
        showToast(
          `Request ${res.data.identity} submitted successfully!`,
          "success",
        );
        setHasRequestedQty(true);
        localStorage.setItem("partsRequested_" + jobNumber, "true");
        deactivateScanner();
        fetchJobItems();
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to submit request. Please try again.", "error");
    }
  };

  const onBackClick = () => navigate("/partsIssueDashboard");

  /* ══════════════════════════════════════
     RENDER
  ══════════════════════════════════════ */
  const validScannedRows = scannedRows.filter((r) => r.MatCode);

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Hidden scanner capture input */}
      {scannerActive && (
        <input
          ref={scanInputRef}
          onKeyDown={handleScanInput}
          className="opacity-0 pointer-events-none fixed top-0 left-0 w-0 h-0"
          readOnly={false}
          autoFocus
        />
      )}

      <div className="px-4 py-5 space-y-8 max-auto max-w-7xl">

        {/* ── SECTION 1: REQUESTED PARTS & LIVE WORKLOAD ───────────────────────── */}
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-4 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-blue-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
                <h2 className="text-sm font-bold uppercase tracking-wider text-blue-50">1. Requested Parts</h2>
              </div>
              <p className="text-xs text-blue-100 mt-1">Review quantities requested in job.</p>
            </div>

            {/* ── PARTS ISSUE REQUEST BUTTON ── */}
            {!scannerActive && partsItems?.some((p) => p.Qty - p.REQ_QTY > 0) && (
              <button
                onClick={activateScanner}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white hover:bg-blue-50
              text-blue-700 text-sm font-bold shadow transition-all active:scale-95 whitespace-nowrap"
              >
                <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 3.5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
                Scan to Issue Parts
              </button>
            )}
          </div>

          {partsItems && partsItems.length > 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              {/* Enhanced Table Header */}
              <div className="bg-slate-100/70 border-b border-slate-200">
                <div className="grid grid-cols-12 gap-3 px-4 py-3.5">
                  <div className="col-span-3">
                    <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Part Reference</span>
                  </div>
                  <div className="col-span-4">
                    <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Description</span>
                  </div>
                  <div className="col-span-3 text-center">
                    <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Fulfillment Progress</span>
                  </div>
                  <div className="col-span-2 text-center">
                    <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Availability Status</span>
                  </div>
                </div>
              </div>

              {/* Table Body */}
              <div className="divide-y divide-slate-100">
                {partsItems.map((part, i) => {
                  const balance = Number(part.Qty) - Number(part.REQ_QTY);
                  const progressPercent = Math.min(100, Math.round((Number(part.REQ_QTY) / Number(part.Qty)) * 100)) || 0;

                  return (
                    <div key={i} className="grid grid-cols-12 gap-3 px-4 py-4 items-center hover:bg-slate-50/80 transition-colors">
                      <div className="col-span-3">
                        <div className="flex items-center gap-2.5">
                          <span className={`w-2 h-2 rounded-full ${balance === 0 ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                          <span className="text-sm font-bold font-mono text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                            {part.MatCode}
                          </span>
                        </div>
                      </div>
                      <div className="col-span-4">
                        <p className="text-sm text-slate-600 leading-normal line-clamp-2" title={part.Remarks}>
                          {part.Remarks || <span className="text-slate-400 italic">No description provided</span>}
                        </p>
                      </div>
                      <div className="col-span-3 px-2">
                        <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-1">
                          <span>Issued: <strong className="text-slate-800 font-bold">{part.REQ_QTY}</strong></span>
                          <span>Target: <strong className="text-slate-800 font-bold">{part.Qty}</strong></span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden flex">
                          <div
                            className={`h-full transition-all duration-300 ${progressPercent === 100 ? 'bg-emerald-500' : 'bg-blue-500'}`}
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                      </div>
                      <div className="col-span-2 flex justify-center">
                        <BalanceBadge balance={balance} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-slate-50 border-t border-slate-200 px-4 py-3 flex items-center justify-between">
                <div className="text-xs font-medium text-slate-500">
                  Total Managed Positions: <span className="font-bold text-slate-700">{partsItems.length}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <p className="text-sm font-medium text-slate-500">{noPartsMessage}</p>
            </div>
          )}
        </div>

        {/* ── SCANNER SESSION PANEL ────────────────────────── */}
        {scannerActive && (
          <div className="space-y-4 animate-fade-in border-2 border-emerald-500/30 rounded-2xl p-4 bg-emerald-50/10">
            <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
              <div className="flex items-center gap-3">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
                </span>
                <div>
                  <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider block">Live Dispatch Scanner</span>
                  <span className="text-xs text-slate-500">Scanning maps directly into allocation processing</span>
                </div>
              </div>
              <button
                onClick={deactivateScanner}
                className="text-xs bg-white border border-slate-200 shadow-sm px-3 py-1.5 rounded-lg text-slate-600 hover:text-red-600 font-semibold transition-colors flex items-center gap-1.5"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Exit Scanner Mode
              </button>
            </div>

            <div className="bg-white rounded-xl border border-emerald-200 shadow-sm overflow-hidden">
              <div className="bg-emerald-600 text-white">
                <div className="grid grid-cols-12 gap-3 px-4 py-3">
                  <div className="col-span-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">Scanned Item Code</span>
                  </div>
                  <div className="col-span-5">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">Target Description</span>
                  </div>
                  <div className="col-span-2 text-center">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">Disburse Qty</span>
                  </div>
                  <div className="col-span-2 text-center">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">Action</span>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {validScannedRows.map((row) => (
                  <div key={row.MatCode} className="grid grid-cols-12 gap-3 px-4 py-3.5 items-center bg-emerald-50/30 hover:bg-emerald-50/50 transition-colors">
                    <div className="col-span-3">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-sm font-bold font-mono text-slate-800 bg-white border border-emerald-200 px-2 py-0.5 rounded shadow-sm">
                          {row.MatCode}
                        </span>
                      </div>
                    </div>
                    <div className="col-span-5">
                      <p className="text-sm text-slate-700 font-medium line-clamp-2">{row.Remarks}</p>
                    </div>
                    <div className="col-span-2 flex justify-center">
                      <input
                        type="number"
                        value={row.qty}
                        min={1}
                        max={row.maxQty}
                        onChange={(e) => handleManualQtyChange(row.MatCode, e.target.value)}
                        onFocus={() => scanInputRef.current?.focus()}
                        className="w-24 text-center text-sm font-bold text-slate-800
                      border-2 border-emerald-300 rounded-lg px-3 py-1.5 bg-white
                      focus:outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500
                      transition-all"
                      />
                    </div>
                    <div className="col-span-2 flex justify-center">
                      <button
                        onClick={() => removeScannedRow(row.MatCode)}
                        className="p-2 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}

                {validScannedRows.length === 0 && (
                  <div className="grid grid-cols-12 gap-3 px-4 py-8 items-center bg-slate-50/50">
                    <div className="col-span-12 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <div className="p-3 bg-white rounded-full shadow-sm border border-slate-100">
                          <svg className="w-6 h-6 text-emerald-500 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 3.5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                          </svg>
                        </div>
                        <p className="text-sm font-semibold text-slate-700 mt-1">Awaiting hardware scan signals...</p>
                        <p className="text-xs text-slate-400">Aim your physical barcode engine and shoot an item label.</p>
                      </div>
                    </div>
                  </div>
                )}

                {validScannedRows.length > 0 && (
                  <div className="grid grid-cols-12 gap-3 px-4 py-3.5 items-center bg-slate-50/80 border-t border-dashed border-slate-200">
                    <div className="col-span-12 text-center text-xs text-slate-500 font-medium italic flex items-center justify-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                      Ready for subsequent components. Scan another item at any time.
                    </div>
                  </div>
                )}
              </div>

              {validScannedRows.length > 0 && (
                <div className="bg-slate-50 border-t border-slate-100 px-4 py-3 flex items-center justify-between">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                    Queue Summary
                  </div>
                  <div className="flex gap-6 text-sm">
                    <span className="text-slate-600 font-medium">Distinct Positions: <strong className="text-slate-900 font-bold">{validScannedRows.length}</strong></span>
                    <span className="text-emerald-700 font-medium">Accumulated Unit Volume: <strong className="text-emerald-800 font-black">{validScannedRows.reduce((sum, r) => sum + Number(r.qty), 0)}</strong></span>
                  </div>
                </div>
              )}
            </div>

            {validScannedRows.length > 0 && (
              <div className="flex justify-end">
                <button
                  onClick={handleSubmitRequest}
                  className="flex items-center gap-2 px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700
                text-white text-sm font-bold shadow transition-all active:scale-95"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Commit & Finalize Issue Voucher
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── SECTION 2: ISSUED PARTS HISTORY (HISTORICAL INVENTORY COMPLETED) ── */}
        {hasRequestedQty && !scannerActive && (
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-xl p-4 text-white shadow-sm">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-emerald-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m4.5 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-50">2. Issued Parts</h2>
              </div>
              <p className="text-xs text-emerald-100 mt-1">This panel displays items that have Items Issued.</p>
            </div>

            <div className="bg-white rounded-xl border border-emerald-100 shadow-sm overflow-hidden">
              {/* Historical Table Header */}
              <div className="bg-emerald-50/40 border-b border-emerald-100">
                <div className="grid grid-cols-12 gap-3 px-4 py-3.5">
                  <div className="col-span-3">
                    <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Material Code</span>
                  </div>
                  <div className="col-span-7">
                    <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Item Specifications</span>
                  </div>
                  <div className="col-span-2 text-right">
                    <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Processed Volume</span>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {partsItems
                  ?.filter((r) => r.REQ_QTY > 0)
                  .map((req, i) => (
                    <div key={i} className="grid grid-cols-12 gap-3 px-4 py-3.5 items-center hover:bg-emerald-50/10 transition-colors">
                      <div className="col-span-3">
                        <div className="flex items-center gap-2.5">
                          <div className="p-1 bg-emerald-100 rounded">
                            <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                          <span className="text-sm font-bold font-mono text-emerald-900 bg-emerald-50/60 border border-emerald-100 px-2 py-0.5 rounded">
                            {req.MatCode}
                          </span>
                        </div>
                      </div>
                      <div className="col-span-7">
                        <p className="text-sm text-slate-600 leading-normal line-clamp-2">
                          {req.Remarks || <span className="text-slate-400 italic">No description provided</span>}
                        </p>
                      </div>
                      <div className="col-span-2 text-right">
                        <span className="inline-flex items-center justify-center min-w-[54px] px-3 py-1 rounded-md bg-emerald-100 text-emerald-800 text-sm font-black tracking-wide">
                          {req.REQ_QTY}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>

              {/* Aggregate Summary Footer */}
              <div className="bg-emerald-50/30 border-t border-emerald-100 px-4 py-3">
                <div className="flex justify-end">
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-2">
                    Aggregated Disbursed Base Units:
                    <span className="text-base font-black text-emerald-900 bg-white border border-emerald-200 px-3 py-1 rounded-md shadow-sm">
                      {partsItems?.filter((r) => r.REQ_QTY > 0).reduce((sum, r) => sum + Number(r.REQ_QTY), 0)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Toast
        open={toast.open}
        onClose={() => setToast((p) => ({ ...p, open: false }))}
        severity={toast.severity}
        message={toast.message}
      />

      <style>{`
    @keyframes slide-down {
      from { opacity: 0; transform: translate(-50%, -12px); }
      to   { opacity: 1; transform: translate(-50%, 0); }
    }
    @keyframes fade-in {
      from { opacity: 0; transform: translateY(6px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .animate-slide-down { animation: slide-down 0.2s ease-out both; }
    .animate-fade-in    { animation: fade-in 0.2s ease-out both; }
  `}</style>
    </div>


  );
};

export default PartsIssueScan;
