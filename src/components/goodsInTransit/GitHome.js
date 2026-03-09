import React, { useState, useRef, useEffect } from "react";
import {
  Save,
  PlusSquare,
  FileText,
  Globe,
  Truck,
  DollarSign,
  CreditCard,
  PackageSearch,
  ChevronDown,
  CheckCircle2,
  Hash,
  Tag,
  MapPin,
  Boxes,
  PackageCheck,
  Clock,
  Search,
  X,
  Building2,
  Phone,
  Mail,
  BadgeCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";

// ── Mock supplier data ──────────────────────────────────────────────
const SUPPLIERS = [
  {
    id: 1,
    code: "SUP-001",
    name: "Al Futtaim Trading Co.",
    trn: "100358385100003",
    country: "UAE",
    phone: "+971 4 200 9999",
    email: "procurement@alfuttaim.ae",
    status: "verified",
  },
  {
    id: 2,
    code: "SUP-002",
    name: "Gulf Petrochem Group",
    trn: "100485672300007",
    country: "UAE",
    phone: "+971 6 526 9000",
    email: "supply@gulfpetrochem.com",
    status: "verified",
  },
  {
    id: 3,
    code: "SUP-003",
    name: "Pranava General Trading LLC",
    trn: "100912344500012",
    country: "UAE",
    phone: "+971 4 338 1234",
    email: "orders@pranava.ae",
    status: "verified",
  },
  {
    id: 4,
    code: "SUP-004",
    name: "Delta Marine Supplies",
    trn: "100731882200009",
    country: "UAE",
    phone: "+971 2 674 5500",
    email: "info@deltamarine.ae",
    status: "pending",
  },
  {
    id: 5,
    code: "SUP-005",
    name: "Apex Industrial LLC",
    trn: "100623981100004",
    country: "UAE",
    phone: "+971 4 887 3300",
    email: "sales@apexind.ae",
    status: "verified",
  },
];

// ── Supplier Picker Modal ───────────────────────────────────────────
const SupplierPicker = ({ selected, onSelect, onClose }) => {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const filtered = SUPPLIERS.filter(
    (s) =>
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.code.toLowerCase().includes(query.toLowerCase()) ||
      s.trn.includes(query),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backdropFilter: "blur(4px)", background: "rgba(15,23,42,0.45)" }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-[560px] max-h-[520px] flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Building2 size={14} className="text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800 leading-none">
                Select Supplier
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">
                {SUPPLIERS.length} suppliers available
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center transition-colors"
          >
            <X size={14} className="text-slate-400" />
          </button>
        </div>

        {/* Search */}
        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/60">
          <div className="flex items-center gap-2.5 bg-white border border-slate-200 rounded-xl px-3 py-2 focus-within:border-indigo-400 transition-colors shadow-sm">
            <Search size={13} className="text-slate-400 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search by name, code or TRN…"
              className="flex-1 text-xs outline-none bg-transparent text-slate-700 placeholder-slate-300"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button onClick={() => setQuery("")}>
                <X size={11} className="text-slate-300 hover:text-slate-500" />
              </button>
            )}
          </div>
        </div>

        {/* List */}
        <div className="overflow-y-auto flex-1 p-2">
          {filtered.length === 0 && (
            <div className="py-10 text-center text-slate-300">
              <Building2 size={28} className="mx-auto mb-2 opacity-30" />
              <p className="text-xs font-medium">
                No suppliers match your search
              </p>
            </div>
          )}
          {filtered.map((s) => {
            const isSel = selected?.id === s.id;
            return (
              <button
                key={s.id}
                onClick={() => {
                  onSelect(s);
                  onClose();
                }}
                className={`w-full text-left flex items-start gap-3 px-3.5 py-3 rounded-xl mb-1 transition-all group ${isSel ? "bg-indigo-50 border border-indigo-200" : "hover:bg-slate-50 border border-transparent"}`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${isSel ? "bg-indigo-100" : "bg-slate-100 group-hover:bg-slate-200"}`}
                >
                  <Building2
                    size={14}
                    className={isSel ? "text-indigo-600" : "text-slate-400"}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span
                      className={`text-xs font-bold truncate ${isSel ? "text-indigo-700" : "text-slate-700"}`}
                    >
                      {s.name}
                    </span>
                    {s.status === "verified" && (
                      <BadgeCheck
                        size={11}
                        className="text-emerald-500 shrink-0"
                      />
                    )}
                    {s.status === "pending" && (
                      <span className="text-[9px] bg-amber-50 text-amber-500 border border-amber-200 px-1.5 py-0.5 rounded-full font-bold">
                        Pending
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="mono text-[10px] text-slate-400">
                      {s.code}
                    </span>
                    <span className="text-slate-200">·</span>
                    <span className="mono text-[10px] text-slate-400">
                      TRN: {s.trn}
                    </span>
                  </div>
                </div>
                {isSel && (
                  <CheckCircle2
                    size={14}
                    className="text-indigo-500 shrink-0 mt-1"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-5 py-2.5 border-t border-slate-100 bg-slate-50/60">
          <p className="text-[10px] text-slate-400">
            TRN and contact details are auto-filled on selection
          </p>
        </div>
      </div>
    </div>
  );
};

// ── Main Component ──────────────────────────────────────────────────
const GitHome = () => {
  const [orderType, setOrderType] = useState("Import");
  const [filterActive, setFilterActive] = useState(false);
  const [supplier, setSupplier] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const [items, setItems] = useState([
    {
      id: 1,
      poNo: "PO-992",
      code: "00933-1301A",
      desc: "PLUG BLIND",
      loc: "A",
      unit: "PCS",
      shipQty: 0,
      pendQty: 100,
      cost: 200,
    },
    {
      id: 2,
      poNo: "PO-1005",
      code: "00112-9988",
      desc: "GASKET",
      loc: "B",
      unit: "SET",
      shipQty: 0,
      pendQty: 20,
      cost: 120,
    },
    {
      id: 3,
      poNo: "PO-1005",
      code: "00445-6621",
      desc: "O-RING",
      loc: "A",
      unit: "PCS",
      shipQty: 0,
      pendQty: 50,
      cost: 15,
    },
  ]);

  const handleQtyChange = (id, val) =>
    setItems(
      items.map((item) =>
        item.id === id ? { ...item, shipQty: parseFloat(val) || 0 } : item,
      ),
    );

  const activeItems = items.filter((i) => i.shipQty > 0);
  const totalQty = activeItems.reduce((s, i) => s + i.shipQty, 0);
  const netAmount = activeItems.reduce((s, i) => s + i.shipQty * i.cost, 0);
  const displayedItems = filterActive ? activeItems : items;
  const fmt = (n) =>
    n.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <div
      style={{ fontFamily: "'DM Sans','Segoe UI',sans-serif" }}
      className=" p-3"
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&family=DM+Mono:wght@400;500&display=swap');
        * { font-family:'DM Sans','Segoe UI',sans-serif; }
        .mono { font-family:'DM Mono',monospace; }
        .row-hover:hover { background:#f8faff !important; }
        input[type=number]::-webkit-inner-spin-button { opacity:0; }
        input[type=number]:hover::-webkit-inner-spin-button { opacity:1; }
      `}</style>

      {pickerOpen && (
        <SupplierPicker
          selected={supplier}
          onSelect={setSupplier}
          onClose={() => setPickerOpen(false)}
        />
      )}

      {/* ── HEADER ── */}
      <header className="bg-white rounded-2xl shadow-sm border border-slate-200/80 px-5 py-3.5 mb-4 flex justify-between items-center">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200">
            <Truck size={18} className="text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900 tracking-tight">
                Goods In Transit
              </h1>
              <span className="mono text-[10px] bg-indigo-50 text-indigo-600 border border-indigo-100 px-1.5 py-0.5 rounded-md font-medium">
                GIT-1002
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">
              {supplier ? supplier.name : "No supplier selected"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <button className="flex items-center gap-2 bg-slate-50 border border-slate-200 text-slate-600 px-4 py-2 rounded-xl font-semibold text-xs hover:bg-slate-100 transition">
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
          <div className="flex items-center gap-2 mb-3">
            <div className="w-5 h-5 rounded-md bg-slate-100 flex items-center justify-center">
              <FileText size={11} className="text-slate-500" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Basic Info
            </span>
          </div>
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
                readOnly
                value={supplier?.trn ?? ""}
                placeholder="Auto-populated on supplier select"
                className="w-full text-xs mono border-0 border-b border-dashed border-slate-200 outline-none py-1 bg-slate-50/50 text-slate-500"
              />
            </div>
          </div>
        </div>

        {/* Logistics — includes supplier chooser */}
        <div className="col-span-6 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-5 h-5 rounded-md bg-slate-100 flex items-center justify-center">
              <Globe size={11} className="text-slate-500" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Logistics & Shipping
            </span>
          </div>

          {/* Supplier chooser */}
          <div className="mb-4">
            <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
              Supplier
            </label>
            <button
              onClick={() => setPickerOpen(true)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl border transition-all text-left ${supplier ? "border-indigo-200 bg-indigo-50/40 hover:bg-indigo-50" : "border-dashed border-slate-300 bg-slate-50 hover:border-indigo-300 hover:bg-indigo-50/20"}`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${supplier ? "bg-indigo-100" : "bg-slate-200"}`}
              >
                <Building2
                  size={13}
                  className={supplier ? "text-indigo-600" : "text-slate-400"}
                />
              </div>
              {supplier ? (
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-800 truncate">
                      {supplier.name}
                    </span>
                    {supplier.status === "verified" && (
                      <BadgeCheck
                        size={11}
                        className="text-emerald-500 shrink-0"
                      />
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="mono text-[10px] text-slate-400">
                      {supplier.code}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="mono text-[10px] text-slate-400">
                      TRN {supplier.trn}
                    </span>
                  </div>
                </div>
              ) : (
                <span className="text-xs text-slate-400 font-medium">
                  Click to choose a supplier…
                </span>
              )}
              <div className="ml-auto shrink-0 flex items-center gap-1">
                {supplier ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSupplier(null);
                    }}
                    className="w-5 h-5 rounded hover:bg-red-50 flex items-center justify-center group transition-colors"
                  >
                    <X
                      size={11}
                      className="text-slate-300 group-hover:text-red-400"
                    />
                  </button>
                ) : (
                  <ChevronDown size={13} className="text-slate-400" />
                )}
              </div>
            </button>

            {supplier && (
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                  <Phone size={9} className="text-slate-400" />
                  {supplier.phone}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                  <Mail size={9} className="text-slate-400" />
                  {supplier.email}
                </span>
              </div>
            )}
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
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-slate-100 flex items-center justify-center">
              <DollarSign size={11} className="text-slate-500" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Financials
            </span>
          </div>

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

        {/* Column headers */}
        <div
          className="grid bg-slate-50 border-b border-slate-100 px-3"
          style={{
            gridTemplateColumns:
              "40px 110px 1fr 60px 70px 90px 120px 100px 120px",
          }}
        >
          {[
            { label: "#", align: "text-center" },
            { label: "PO Ref", align: "text-left", icon: <Tag size={9} /> },
            { label: "Item Details", align: "text-left" },
            { label: "Loc", align: "text-center", icon: <MapPin size={9} /> },
            { label: "Unit", align: "text-center" },
            { label: "Pending", align: "text-right" },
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
                  gridTemplateColumns:
                    "40px 110px 1fr 60px 70px 90px 120px 100px 120px",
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
              gridTemplateColumns:
                "40px 110px 1fr 60px 70px 90px 120px 100px 120px",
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
    </div>
  );
};

export default GitHome;
