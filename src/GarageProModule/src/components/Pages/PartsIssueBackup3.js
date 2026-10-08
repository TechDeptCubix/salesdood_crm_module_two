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
const PartsIssueBackup3 = () => {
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

    const part = partsItems.find((p) => cleanCode(p.MatCode ?? "") === code);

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

      {/* ── HEADER ──────────────────────────────────────────── */}
      <div className="sticky top-0 z-10 bg-white border-b border-slate-100 shadow-sm px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center shrink-0">
            <svg
              className="w-5 h-5 text-orange-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-800 leading-tight">
              Parts Issue Management
            </h1>
            <p className="text-xs text-slate-400">
              Job{" "}
              <span className="font-semibold text-slate-600">#{jobNumber}</span>
            </p>
          </div>
        </div>
        <button
          onClick={onBackClick}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 active:scale-95 transition-all group shadow-sm"
        >
          <svg
            className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          {!isMobile && <span>Back</span>}
        </button>
      </div>

      <div className="px-4 py-5 space-y-6 max-w-4xl mx-auto">
        {/* ── REQUESTED PARTS TABLE ───────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Requested Parts
              </span>
              {partsItems?.length > 0 && (
                <span className="text-xs font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                  {partsItems.length}
                </span>
              )}
            </div>
            {/* ── PARTS ISSUE REQUEST BUTTON ── */}
            {!scannerActive &&
              partsItems?.some((p) => p.Qty - p.REQ_QTY > 0) && (
                <button
                  onClick={activateScanner}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700
                  text-white text-sm font-semibold shadow-sm active:scale-95 transition-all"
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
                      d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 3.5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                    />
                  </svg>
                  Parts Issue Request
                </button>
              )}
          </div>

          {partsItems && partsItems.length > 0 ? (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="h-0.5 bg-orange-400" />
              {/* Table header */}
              <div className="grid grid-cols-12 gap-2 px-4 py-2.5 bg-slate-50 border-b border-slate-100">
                <div className="col-span-3 text-xs font-bold text-slate-500 uppercase tracking-wide">
                  Code
                </div>
                <div className="col-span-5 text-xs font-bold text-slate-500 uppercase tracking-wide">
                  Description
                </div>
                <div className="col-span-1 text-xs font-bold text-slate-500 uppercase tracking-wide text-center">
                  Qty
                </div>
                <div className="col-span-1 text-xs font-bold text-slate-500 uppercase tracking-wide text-center">
                  Issued
                </div>
                <div className="col-span-2 text-xs font-bold text-slate-500 uppercase tracking-wide text-center">
                  Status
                </div>
              </div>
              <div className="divide-y divide-slate-50">
                {partsItems.map((part, i) => {
                  const balance = Number(part.Qty) - Number(part.REQ_QTY);
                  return (
                    <div
                      key={i}
                      className="grid grid-cols-12 gap-2 px-4 py-3 items-center hover:bg-slate-50/60 transition-colors"
                    >
                      <div className="col-span-3">
                        <span className="text-xs font-bold font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                          {part.MatCode}
                        </span>
                      </div>
                      <div className="col-span-5">
                        <p className="text-xs text-slate-600 leading-snug line-clamp-2">
                          {part.Remarks}
                        </p>
                      </div>
                      <div className="col-span-1 text-center">
                        <span className="text-sm font-bold text-slate-800">
                          {part.Qty}
                        </span>
                      </div>
                      <div className="col-span-1 text-center">
                        <span className="text-sm font-semibold text-slate-600">
                          {part.REQ_QTY}
                        </span>
                      </div>
                      <div className="col-span-2 flex justify-center">
                        <BalanceBadge balance={balance} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-10 text-center">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
                <svg
                  className="w-6 h-6 text-slate-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
              </div>
              <p className="text-sm text-slate-400">{noPartsMessage}</p>
            </div>
          )}
        </div>

        {/* ── SCANNER SESSION PANEL ────────────────────────── */}
        {scannerActive && (
          <div className="space-y-3 animate-fade-in">
            {/* Scanner status bar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
                <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                  Scanner Active — Scan a barcode
                </span>
              </div>
              <button
                onClick={deactivateScanner}
                className="text-xs text-slate-400 hover:text-red-500 font-medium transition-colors flex items-center gap-1"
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
                Cancel
              </button>
            </div>

            {/* Scanned items table */}
            <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm overflow-hidden">
              <div className="h-0.5 bg-emerald-400" />

              {/* Header */}
              <div className="grid grid-cols-12 gap-2 px-4 py-2.5 bg-emerald-50 border-b border-emerald-100">
                <div className="col-span-3 text-xs font-bold text-emerald-800 uppercase tracking-wide">
                  Scanned Code
                </div>
                <div className="col-span-5 text-xs font-bold text-emerald-800 uppercase tracking-wide">
                  Description
                </div>
                <div className="col-span-2 text-xs font-bold text-emerald-800 uppercase tracking-wide text-center">
                  Qty
                </div>
                <div className="col-span-2 text-xs font-bold text-emerald-800 uppercase tracking-wide text-center">
                  Remove
                </div>
              </div>

              <div className="divide-y divide-slate-50">
                {/* Scanned rows */}
                {validScannedRows.map((row, i) => (
                  <div
                    key={row.MatCode}
                    className="grid grid-cols-12 gap-2 px-4 py-3 items-center animate-fade-in"
                  >
                    <div className="col-span-3">
                      <span className="text-xs font-bold font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                        {row.MatCode}
                      </span>
                    </div>
                    <div className="col-span-5">
                      <p className="text-xs text-slate-600 leading-snug line-clamp-2">
                        {row.Remarks}
                      </p>
                    </div>
                    <div className="col-span-2 flex justify-center">
                      <input
                        type="number"
                        value={row.qty}
                        min={1}
                        max={row.maxQty}
                        onChange={(e) =>
                          handleManualQtyChange(row.MatCode, e.target.value)
                        }
                        onFocus={() => scanInputRef.current?.focus()}
                        className="w-16 text-center text-sm font-bold text-slate-800
                          border border-slate-200 rounded-lg px-2 py-1
                          focus:outline-none focus:ring-2 focus:ring-emerald-400/30 focus:border-emerald-400
                          transition-all"
                      />
                    </div>
                    <div className="col-span-2 flex justify-center">
                      <button
                        onClick={() => removeScannedRow(row.MatCode)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-300
                          hover:bg-red-50 hover:text-red-500 transition-colors"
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
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}

                {/* Blank / awaiting row */}
                <div className="grid grid-cols-12 gap-2 px-4 py-3 items-center bg-slate-50/60">
                  <div className="col-span-3">
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <svg
                        className="w-3.5 h-3.5 text-emerald-400 animate-pulse"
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
                      <span className="italic">Awaiting scan…</span>
                    </div>
                  </div>
                  <div className="col-span-9 text-xs text-slate-300 italic">
                    Scan a barcode to populate
                  </div>
                </div>
              </div>
            </div>

            {/* Submit */}
            {validScannedRows.length > 0 && (
              <div className="flex justify-end">
                <button
                  onClick={handleSubmitRequest}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700
                    text-white text-sm font-bold shadow-sm active:scale-95 transition-all"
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
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  Submit Issue Request
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── ISSUED PARTS HISTORY ─────────────────────────── */}
        {hasRequestedQty && !scannerActive && (
          <div className="space-y-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Issued Parts History
            </span>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="h-0.5 bg-slate-300" />
              <div className="grid grid-cols-12 gap-2 px-4 py-2.5 bg-slate-50 border-b border-slate-100">
                <div className="col-span-3 text-xs font-bold text-slate-500 uppercase tracking-wide">
                  Code
                </div>
                <div className="col-span-7 text-xs font-bold text-slate-500 uppercase tracking-wide">
                  Description
                </div>
                <div className="col-span-2 text-xs font-bold text-slate-500 uppercase tracking-wide text-right">
                  Issued
                </div>
              </div>
              <div className="divide-y divide-slate-50">
                {partsItems
                  ?.filter((r) => r.REQ_QTY > 0)
                  .map((req, i) => (
                    <div
                      key={i}
                      className="grid grid-cols-12 gap-2 px-4 py-3 items-center"
                    >
                      <div className="col-span-3">
                        <span className="text-xs font-bold font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                          {req.MatCode}
                        </span>
                      </div>
                      <div className="col-span-7">
                        <p className="text-xs text-slate-600 line-clamp-2 leading-snug">
                          {req.Remarks}
                        </p>
                      </div>
                      <div className="col-span-2 text-right">
                        <span className="text-sm font-bold text-slate-800">
                          {req.REQ_QTY}
                        </span>
                      </div>
                    </div>
                  ))}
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

export default PartsIssueBackup3;
