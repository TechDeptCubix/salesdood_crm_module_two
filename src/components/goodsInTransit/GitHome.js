import React, { useState, useRef, useEffect, useCallback } from "react";
import { Autocomplete, TextField, CircularProgress, Chip } from "@mui/material";
import useApi from "../../hooks/useApi";
import {
  Save,
  PlusSquare,
  FileText,
  Globe,
  DollarSign,
  PackageSearch,
  ChevronDown,
  CheckCircle2,
  Hash,
  Tag,
  MapPin,
  PackageCheck,
  Search,
  X,
  Building2,
  Phone,
  Mail,
  BadgeCheck,
} from "lucide-react";
import Modal from "../common/CommonModal";
import CreditCustomerList from "../common/CreditCustomerList";
import TransferOrderModal from "../salesInvoice/TransferOrderModal";
import { DOCUMENT_TYPES, getDocumentConfig } from "../config/DocumentConfig";

const GitHome = ({ documentType = DOCUMENT_TYPES.GOODS_IN_TRANSIT }) => {
  const COMPANY_CODE = localStorage?.getItem("companyCode") || "DOODDEMO";
  const DEPARTMENT =
    localStorage.getItem("currentSelectedDepartment") || "MAIN";
  const API_PATHS = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : "-";
  const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";
  const config = getDocumentConfig(documentType);

  const [documentNo, setDocumentNo] = useState("");
  useEffect(() => {
    async function getDocNo() {
      try {
        const response = await fetch(
          `${BASE_URL}/api/CRMVoucherSettings/${COMPANY_CODE}/VOUCHERNUMBERS/${DEPARTMENT}/GET/GI/-`,
        );
        const data = await response.json();
        setDocumentNo(data[0].NEXT_NO || "");
      } catch (err) {
        setDocumentNo("");
      }
    }
    getDocNo();
  }, []);
  const [orderType, setOrderType] = useState("Import");
  const [filterActive, setFilterActive] = useState(false);

  const [supplier, setSupplier] = useState(null);
  const [supplierInput, setSupplierInput] = useState("");
  const [supplierOptions, setSupplierOptions] = useState([]);
  const [supplierLoading, setSupplierLoading] = useState(false);
  const [modalState, setModalState] = useState({
    isOpen: false,
    type: "", // 'add', 'cr-list'
    customer: null,
  });
  const [modalSearchTerm, setModalSearchTerm] = useState("");
  const [selectedDocType, setSelectedDocType] = useState("");
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [modalData, setModalData] = useState([]);
  const [loadingModalData, setLoadingModalData] = useState(false);

  const autocompleteRef = useRef();
  const { request } = useApi();

  const fetchSuppliers = useCallback(
    async (query = "-") => {
      setSupplierLoading(true);
      try {
        const COMPANY_CODE = localStorage?.getItem("companyCode") || "DOODDEMO";
        const DEPARTMENT =
          localStorage.getItem("currentSelectedDepartment") || "MAIN";
        const API_PATHS = localStorage.getItem("apiPaths")
          ? JSON.parse(localStorage.getItem("apiPaths"))
          : "-";
        const BASE_URL =
          API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";

        const url = `${BASE_URL}/api/CRMAccountList/${COMPANY_CODE}/ACCOUNTLIST/${DEPARTMENT}/SUPPLIERS/-/${encodeURIComponent(query?.trim())}`;

        const response = await request({ url, method: "GET", timeout: 1000 });
        setSupplierOptions(response || []);
      } catch (err) {
        console.error("Supplier fetch error:", err);
        setSupplierOptions([]);
      } finally {
        setSupplierLoading(false);
      }
    },
    [request],
  );
  useEffect(() => {
    if (supplierInput && supplierInput.length > 0) {
      const timeout = setTimeout(() => {
        fetchSuppliers(supplierInput);
      }, 300);
      return () => clearTimeout(timeout);
    } else {
      setSupplierOptions([]);
    }
  }, [supplierInput]);

  const [items, setItems] = useState([
    {
      id: 1,
      poNo: "",
      code: "",
      desc: "",
      loc: "",
      unit: "PCS",
      pendQty: 10,
      shipQty: 0,
      cost: 0,
    },
  ]);
  const tableGrid =
    "40px 120px 1fr 70px 70px 110px 110px 110px 120px 120px 100px 100px";
  const handleQtyChange = (id, value) => {
    const numValue = parseFloat(value) || 0;
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, shipQty: Math.min(numValue, item.pendQty) }
          : item,
      ),
    );
  };

  // Filter Logic
  const activeItems = items.filter((i) => i.shipQty > 0);
  const displayedItems = filterActive ? activeItems : items;

  // Financial Calculations
  const totalQty = activeItems.reduce((acc, curr) => acc + curr.shipQty, 0);
  const netAmount = activeItems.reduce(
    (acc, curr) => acc + curr.shipQty * curr.cost,
    0,
  );

  // Number Formatter
  const fmt = (val) =>
    new Intl.NumberFormat("en-AE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(val);

  const closeModal = () => {
    setModalState({
      isOpen: false,
      type: "",
      customer: null,
    });
  };
  const getOrderId = (order = {}) => {
    return (
      order.QUOTNO ||
      order.ORDNO ||
      order.SONO ||
      order.PONO ||
      order.DONO ||
      order.ISSUE_NO ||
      order.lead_id ||
      order.id || // fallback if given
      null
    );
  };
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedOrders(modalData.map(getOrderId).filter(Boolean));
    } else {
      setSelectedOrders([]);
    }
  };

  const handleSelectOrder = (orderId) => {
    if (!orderId) return; // skip bad rows
    console.log("Toggling order ID:", orderId);
    setSelectedOrders((prev) =>
      prev.includes(orderId)
        ? prev.filter((id) => id !== orderId)
        : [...prev, orderId],
    );
  };

  const fetchModalData = async () => {
    const query = modalSearchTerm.trim() === "" ? "-" : modalSearchTerm;
    const url = `${BASE_URL}/api/CRMDocTransfer/${COMPANY_CODE}/LIST/PORD/-/${
      supplier?.account || supplier?.ACCOUNT || "-"
    }/${DEPARTMENT}/${query}/-`;
    try {
      const response = await request({
        url: url,
        method: "GET",
        timeout: 10000,
      });
      console.log("Response", response);
      setModalData(response || []);
    } catch (err) {
      console.error("Error loading data:", err);
      setModalData([]);
    }
  };
  // Fix: Accept (docType, selectedRows) to match TransferOrderModal
  const handleTransfer = async (docType, selectedRows) => {
    console.log(
      "Selected rows for Transfer:",
      selectedRows,
      "Doc Type:",
      docType,
    );
    setModalState((prev) => ({ ...prev, isOpen: false }));
    if (!selectedRows || selectedRows.length === 0) {
      alert("Please select at least one PO to import.");
      return;
    }
    // Compose docNos string
    const docNos = selectedRows.map((row) => row.ORDNO).join(",");
    console.log("Composed docNos for API:", docNos);
    const masterUrl = `${BASE_URL}${config.apiEndpoints.transfer.master(
      COMPANY_CODE,
      DEPARTMENT,
      docNos,
      docType,
    )}`;
    const detailUrl = `${BASE_URL}${config.apiEndpoints.transfer.detail(
      COMPANY_CODE,
      DEPARTMENT,
      docNos,
      docType,
    )}`;
    try {
      const masterRes = await fetch(masterUrl);
      const masterData = await masterRes.json();
      console.log("[GitHome] Master Transfer Response:", masterData);
      if (masterData && masterData.length > 0) {
        // You can update supplier or other header fields here if needed
      }
      const detailRes = await fetch(detailUrl);
      const detailData = await detailRes.json();
      console.log("[GitHome] Detail Transfer Response:", detailData);
      if (detailData && detailData.length > 0) {
        const importedItems = detailData.map((row, idx) => ({
          id: idx + 1,
          poNo: row.po_no || row.ORDNO || row.SONO,
          code: row.code || row.po_icode || row.so_icode || row.idesc,
          desc: row.idesc,
          loc: row.po_locn || row.locn,
          unit: row.unit?.trim(),
          pendQty: row.po_qty || row.so_qty || 0,
          shipQty: 0,
          cost: row.cost_unit || row.so_fccost || row.po_cost || 0,
        }));
        setItems(importedItems);
      }
    } catch (err) {
      console.error("[GitHome] Error fetching transfer data:", err);
    }
  };
  return (
    <div>
      {/* ── HEADER ── */}
      <header className="bg-white rounded-2xl shadow-sm border border-slate-200/80 px-5 py-3.5 mb-4 flex justify-between items-center">
        <div className="flex items-center gap-3.5">
          {/* <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200">
            <Truck size={18} className="text-white" />
          </div> */}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900 tracking-tight">
                Goods In Transit
              </h1>
              <span className="mono text-[10px] bg-indigo-50 text-indigo-600 border border-indigo-100 px-1.5 py-0.5 rounded-md font-medium">
                {documentNo || "..."}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            className="flex items-center gap-2 bg-slate-50 border border-slate-200 text-slate-600 px-4 py-2 rounded-xl font-semibold text-xs hover:bg-slate-100 transition"
            onClick={() => {
              console.log("Import POs button clicked");
              setModalState({
                isOpen: true,
                type: "po-import",
                customer: null,
              });
            }}
            disabled={!supplier}
            title={!supplier ? "Select a supplier first" : "Import POs"}
          >
            <PlusSquare size={14} /> Import POs
          </button>

          <button className="bg-indigo-600 text-white px-5 py-2 rounded-xl font-semibold text-xs shadow-lg shadow-indigo-200/60 hover:bg-indigo-700 transition flex items-center gap-2">
            <Save size={14} /> Save Record
          </button>
        </div>
      </header>

      {/* ── META GRID ── */}
      <div className="grid grid-cols-12 gap-4 mb-4">
        {/* Basic Info */}
        <div className="col-span-3 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm">
          <div className="space-y-3.5">
            <div>
              <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                Order Type
              </label>
              <div className="flex bg-slate-100 p-0.5 rounded-lg">
                {["Import", "Local"].map((t) => (
                  <button
                    key={t}
                    onClick={() => setOrderType(t)}
                    className={`flex-1 py-1.5 text-[10px] font-bold rounded-md uppercase transition-all ${orderType === t ? "bg-white shadow-sm text-indigo-600" : "text-slate-400 hover:text-slate-600"}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                  A/C Number
                </label>
                <input
                  type="text"
                  defaultValue="22050009"
                  className="w-full text-xs font-semibold border-0 border-b border-slate-200 focus:border-indigo-400 outline-none py-1 bg-transparent transition-colors"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                  Entry Date
                </label>
                <input
                  type="date"
                  defaultValue="2026-03-07"
                  className="w-full text-xs border-0 border-b border-slate-200 outline-none py-1 bg-transparent"
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Supplier TRN
              </label>
              <input
                type="text"
                value={supplier?.TRN ?? ""}
                placeholder="Auto-populated on supplier select"
                className="w-full text-xs mono border-0 border-b border-dashed border-slate-200 outline-none py-1 bg-slate-50/50 text-slate-500"
              />
            </div>
          </div>
        </div>

        {/* Logistics — includes supplier chooser */}
        <div className="col-span-6 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm">
          {/* <div className="flex items-center gap-2 mb-3">
            <div className="w-5 h-5 rounded-md bg-slate-100 flex items-center justify-center">
              <Globe size={11} className="text-slate-500" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Logistics & Shipping
            </span>
          </div> */}

          {/* Supplier chooser (MUI Autocomplete) */}
          <div className="mb-4">
            {/* <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
              Supplier
            </label> */}
            <Autocomplete
              ref={autocompleteRef}
              value={supplier}
              onChange={(event, newValue) => {
                setSupplier(newValue);
              }}
              inputValue={supplierInput}
              onInputChange={(event, newInputValue) => {
                setSupplierInput(newInputValue);
              }}
              options={supplierOptions}
              getOptionLabel={(option) =>
                option.DESCRIPTION || option.name || ""
              }
              loading={supplierLoading}
              filterOptions={(x) => x} // Disable built-in filtering
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select a supplier"
                  variant="standard"
                  size="small"
                  placeholder="Search supplier..."
                  onKeyDown={(e) => {
                    if (e.key === "F2") {
                      e.preventDefault();

                      if (autocompleteRef.current) {
                        autocompleteRef.current.blur();
                      }
                      setModalState({
                        isOpen: true,
                        type: "cr-list",
                        customer: null,
                      });
                    }
                  }}
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {supplierLoading && (
                          <CircularProgress color="inherit" size={20} />
                        )}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
              renderOption={(props, option) => (
                <li {...props}>
                  <div className="flex items-center justify-between w-full">
                    <span>{option.DESCRIPTION || option.name}</span>
                    {option.ACCOUNT && (
                      <Chip
                        label={option.ACCOUNT}
                        size="small"
                        color={"primary"}
                        sx={{ height: 20, fontSize: 10 }}
                      />
                    )}
                  </div>
                </li>
              )}
              noOptionsText={
                supplierInput.length === 0
                  ? "Start typing to search..."
                  : "No suppliers found"
              }
            />
          </div>

          <div className="grid grid-cols-4 gap-x-5 gap-y-3.5">
            {[
              "Order Ref",
              "Attention",
              "Terms",
              "Delivery",
              "C&F Agent",
              "Ship. Ref",
              "LC No.",
            ].map((label) => (
              <div key={label}>
                <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                  {label}
                </label>
                <input
                  type="text"
                  className="w-full text-xs border-0 border-b border-slate-200 focus:border-indigo-400 outline-none py-1 bg-transparent transition-colors"
                />
              </div>
            ))}
            <div>
              <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Arrival Date
              </label>
              <input
                type="date"
                defaultValue="2026-06-01"
                className="w-full text-xs font-semibold border-0 border-b border-slate-200 outline-none py-1 bg-transparent text-blue-600"
              />
            </div>
          </div>
        </div>

        {/* Financials — compact Net + BC cards */}
        <div className="col-span-3 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-col gap-3">
          {/* <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-slate-100 flex items-center justify-center">
              <DollarSign size={11} className="text-slate-500" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Financials
            </span>
          </div> */}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Currency
              </label>
              <div className="relative">
                <select className="w-full text-xs font-bold border-0 border-b border-slate-200 outline-none py-1 bg-transparent appearance-none cursor-pointer">
                  <option>AED</option>
                  <option>USD</option>
                </select>
                <ChevronDown
                  size={10}
                  className="absolute right-0 top-2 text-slate-400 pointer-events-none"
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Rate
              </label>
              <input
                type="number"
                defaultValue="1.0000"
                className="mono w-full text-xs text-right border-0 border-b border-slate-200 outline-none py-1 bg-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-1">
            <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-2">
              <p className="text-[8px] font-black text-indigo-400 uppercase tracking-tighter">
                Net Amount
              </p>
              <p className="text-sm font-black text-indigo-700 leading-none">
                {netAmount.toLocaleString()}
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-right">
              <p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">
                BC Amount
              </p>
              <p className="text-sm font-black text-slate-600 leading-none">
                {netAmount.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── LINE ITEMS TABLE ── */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="px-5 py-3 border-b border-slate-100 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-800 leading-none">
                Line Items
              </h2>
              <p className="text-[10px] text-slate-400 mt-0.5">
                {items.length} items ·{" "}
                {[...new Set(items.map((i) => i.poNo))].length} purchase orders
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-0.5">
            <button
              onClick={() => setFilterActive(false)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold uppercase rounded-md transition-all ${!filterActive ? "bg-white shadow-sm text-indigo-600" : "text-slate-400 hover:text-slate-600"}`}
            >
              <Hash size={10} /> All ({items.length})
            </button>
            <button
              onClick={() => setFilterActive(true)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold uppercase rounded-md transition-all ${filterActive ? "bg-white shadow-sm text-indigo-600" : "text-slate-400 hover:text-slate-600"}`}
            >
              <PackageCheck size={10} /> Shipped ({activeItems.length})
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          {/* Column headers */}
          <div
            className="grid bg-slate-50 border-b border-slate-100 px-3"
            style={{
              gridTemplateColumns: tableGrid,
            }}
          >
            {[
              { label: "#", align: "text-center" },
              { label: "PO Ref", align: "text-left", icon: <Tag size={9} /> },
              { label: "Item Details", align: "text-left" },
              { label: "Loc", align: "text-center", icon: <MapPin size={9} /> },
              { label: "Unit", align: "text-center" },
              { label: "PO No", align: "text-right" }, // NEW
              { label: "Ord Qty", align: "text-right" }, // NEW
              { label: "Rcvd Qty", align: "text-right" }, // NEW
              { label: "Shipped Qty", align: "text-right", highlight: true },
              { label: "Unit Cost", align: "text-right" },
              { label: "Line Total", align: "text-right" },
            ].map(({ label, align, highlight, icon }) => (
              <div key={label} className={`py-2.5 px-2 ${align}`}>
                <span
                  className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest ${highlight ? "text-indigo-500" : "text-slate-400"}`}
                >
                  {icon}
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Rows */}
        <div className="divide-y divide-slate-50">
          {displayedItems.map((item, idx) => {
            const isActive = item.shipQty > 0;
            const lineTotal = item.shipQty * item.cost;
            return (
              <div
                key={item.id}
                className={`row-hover grid px-3 items-center transition-all duration-150 ${isActive ? "bg-emerald-50/30" : "bg-white"}`}
                style={{
                  gridTemplateColumns: tableGrid,
                }}
              >
                <div className="py-3.5 px-2 text-center">
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center mx-auto ${isActive ? "bg-emerald-100" : "bg-slate-100"}`}
                  >
                    {isActive ? (
                      <CheckCircle2 size={12} className="text-emerald-500" />
                    ) : (
                      <span className="mono text-[9px] text-slate-400 font-bold">
                        {idx + 1}
                      </span>
                    )}
                  </div>
                </div>

                <div className="py-3.5 px-2">
                  <span className="mono inline-block text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200/80">
                    {item.poNo}
                  </span>
                </div>

                <div className="py-3.5 px-2">
                  <p className="mono text-xs font-semibold text-slate-700 leading-tight">
                    {item.code}
                  </p>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                    {item.desc}
                  </p>
                </div>

                <div className="py-3.5 px-2 text-center">
                  <input
                    type="text"
                    defaultValue={item.loc}
                    className="w-8 text-center text-xs font-bold border border-transparent hover:border-slate-200 focus:border-indigo-400 focus:bg-indigo-50 rounded-lg outline-none py-0.5 transition-all"
                  />
                </div>

                <div className="py-3.5 px-2 text-center">
                  <span className="text-[10px] font-bold text-slate-400 bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded">
                    {item.unit}
                  </span>
                </div>
                {/* PO No */}
                <div className="py-3.5 px-2 text-right">
                  <span className="mono text-xs text-slate-400">
                    {item.poNo}
                  </span>
                </div>

                {/* Rcvd Qty */}
                <div className="py-3.5 px-2 text-right">
                  <span className="mono text-xs text-slate-400">
                    {item.rcvdQty || 0}
                  </span>
                </div>

                <div className="py-3.5 px-2 text-right">
                  <span className="mono text-xs text-slate-400">
                    {item.pendQty.toLocaleString()}
                  </span>
                </div>

                <div className="py-3.5 px-2 flex justify-end">
                  <div
                    className={`inline-flex items-center rounded-lg border transition-all duration-200 ${isActive ? "border-emerald-300 bg-emerald-50 shadow-sm shadow-emerald-100" : "border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-indigo-50/30"}`}
                  >
                    <input
                      type="number"
                      placeholder="0"
                      className={`mono w-20 text-right text-sm font-bold bg-transparent outline-none py-1.5 px-2 transition-all ${isActive ? "text-emerald-700" : "text-slate-400 placeholder-slate-300"}`}
                      value={item.shipQty || ""}
                      onChange={(e) => handleQtyChange(item.id, e.target.value)}
                    />
                  </div>
                </div>

                <div className="py-3.5 px-2 text-right">
                  <input
                    type="number"
                    defaultValue={item.cost}
                    className="mono w-20 text-right text-xs text-slate-500 bg-transparent outline-none border-0 border-b border-transparent hover:border-slate-200 focus:border-indigo-300 transition-colors py-1"
                  />
                </div>

                <div className="py-3.5 px-2 text-right">
                  {isActive ? (
                    <span className="mono text-sm font-bold text-slate-900">
                      {fmt(lineTotal)}
                    </span>
                  ) : (
                    <span className="mono text-xs text-slate-300">—</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {displayedItems.length === 0 && (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center">
              <PackageSearch size={24} className="text-slate-300" />
            </div>
            <p className="text-sm font-semibold text-slate-400">
              No items in this view
            </p>
            <p className="text-xs text-slate-300 -mt-2">
              Enter shipping quantities to mark items as shipped
            </p>
          </div>
        )}

        {/* Subtotals */}
        {activeItems.length > 0 && (
          <div
            className="grid bg-slate-50 border-t border-slate-200 px-3 py-3 items-center"
            style={{
              gridTemplateColumns: tableGrid,
            }}
          >
            <div />
            <div />
            <div className="px-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {activeItems.length} item(s) with quantity
              </span>
            </div>
            <div />
            <div />
            <div className="text-right px-2">
              <span className="mono text-xs font-bold text-slate-600">
                {totalQty.toFixed(2)}
              </span>
            </div>
            <div />
            <div />
            <div className="text-right px-2">
              <span className="mono text-sm font-bold text-indigo-600">
                {fmt(netAmount)}
              </span>
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={modalState.isOpen}
        onClose={closeModal}
        size="xxl"
        header={true}
        title={
          modalState.type === "cr-list"
            ? "Choose a supplier"
            : "Choose purchase order to import"
        }
      >
        {modalState.type === "cr-list" && (
          <CreditCustomerList
            defaultType="Suppliers"
            handleCustomerSelect={(newValue) => {
              console.log("Supplier data new Value", newValue);
              setSupplier(newValue);
              // setSupplierData(newValue);
              console.log("Selected Supplier", newValue);
              closeModal();
            }}
          />
        )}
        {modalState.type === "po-import" && (
          // <TransferInvoiceListModal
          //   setIsModalOpen={setPoImportModalOpen}
          //   initialSearchQuery={supplier?.ACCOUNT || supplier?.code || ""}
          // />
          <TransferOrderModal
            handleSelectAll={handleSelectAll}
            handleSelectOrder={handleSelectOrder}
            orders={modalData}
            loading={loadingModalData}
            selectedOrders={selectedOrders}
            handleTransfer={handleTransfer}
            selectedDocType={"PORD"}
            searchTerm={modalSearchTerm}
            setSearchTerm={setModalSearchTerm}
            fetchModalData={fetchModalData}
            loadingModalData={loadingModalData}
            setSelectedOrders={setSelectedOrders}
            getOrderId={getOrderId}
          />
        )}
      </Modal>
    </div>
  );
};

export default GitHome;
