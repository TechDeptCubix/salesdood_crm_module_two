import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Plus,
  Trash2,
  Check,
  HelpCircle,
  FileText,
  Building2,
  Send,
  X,
  AlertCircle,
  ClipboardList,
  Landmark,
  MapPin,
  Layers,
  ShoppingCart,
  Receipt,
  ChevronDown,
  Info,
  Maximize2,
  Minimize2,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Fonts — Space Grotesk for numerals & headings (ledger feel), Inter for body
// ---------------------------------------------------------------------------
function useDocumentFonts() {
  useEffect(() => {
    if (document.getElementById("uae-einv-fonts")) return;
    const link = document.createElement("link");
    link.id = "uae-einv-fonts";
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap";
    document.head.appendChild(link);
  }, []);
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const TRANSACTION_TYPES = [
  { key: "b2b", label: "B2B" },
  { key: "b2g", label: "B2G" },
  { key: "exportTx", label: "Export" },
  { key: "selfBilling", label: "Self-Billing" },
  { key: "creditDebitNotes", label: "Credit / Debit Notes" },
];

const NUMERIC_FIELDS = [
  "salesInvoices",
  "b2b",
  "b2g",
  "exportTx",
  "selfBilling",
  "creditDebitNotes",
  "purchaseInvoices",
  "locations",
  "transformations",
];

const PROGRAMME_FACTS = [
  "Peppol 5-corner model",
  "PINT AE data standard",
  "B2B & B2G in scope",
  "Mandatory from Jan 2027",
  "AED 5,000/mo penalty for non-compliance",
];

function makeEntity(id, ordinal) {
  return {
    id,
    ordinal,
    name: "",
    hasVendorPortal: "yes",
    vendorPortalName: "CUBIX IT SOLUTIONS LLC",
    salesInvoices: "",
    b2b: "",
    b2g: "",
    exportTx: "",
    selfBilling: "",
    creditDebitNotes: "",
    purchaseInvoices: "",
    locations: "",
    transformations: "",
  };
}

function toNum(v) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : 0;
}

// ---------------------------------------------------------------------------
// Small reusable pieces
// ---------------------------------------------------------------------------
function FieldLabel({ children, hint }) {
  return (
    <label className="flex items-center gap-1.5 text-[13px] font-medium text-slate-600 mb-1.5">
      {children}
      {hint && (
        <span className="group relative inline-flex">
          <HelpCircle className="w-3.5 h-3.5 text-slate-400 cursor-help" />
          <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-56 rounded-lg bg-blue-900 text-white text-xs leading-relaxed p-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-50 shadow-xl">
            {hint}
          </span>
        </span>
      )}
    </label>
  );
}

function TextInput({ value, onChange, placeholder, error, id, onClick }) {
  return (
    <input
      id={id}
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onClick={onClick}
      placeholder={placeholder}
      className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-[14.5px] text-slate-800 placeholder:text-slate-400 outline-none transition-all duration-150
        ${error
          ? "border-rose-300 focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
          : "border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
        }`}
    />
  );
}

function NumberInput({ value, onChange, placeholder, id, icon: Icon }) {
  return (
    <div className="relative">
      {Icon && (
        <Icon className="w-4 h-4 text-blue-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      )}
      <input
        id={id}
        type="number"
        min="0"
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || "0"}
        className={`w-full rounded-lg border border-slate-200 bg-white ${Icon ? "pl-9" : "pl-3.5"
          } pr-3 py-2.5 text-[14.5px] text-slate-800 font-medium placeholder:text-slate-400 placeholder:font-normal outline-none transition-all duration-150 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
      />
    </div>
  );
}

function SegmentedToggle({ value, onChange, disabled }) {
  const opts = [
    { key: "yes", label: "Yes" },
    { key: "no", label: "No" },
  ];
  return (
    <div className={`inline-flex rounded-lg border border-blue-100 bg-blue-50/70 p-1 gap-1 ${disabled ? "opacity-70 cursor-not-allowed" : ""}`}>
      {opts.map((o) => (
        <button
          key={o.key}
          type="button"
          disabled={disabled}
          onClick={() => onChange(o.key)}
          className={`px-4 py-1.5 rounded-md text-[13.5px] font-semibold transition-all duration-150 ${value === o.key
            ? "bg-blue-600 text-white shadow-sm"
            : "text-slate-500 hover:text-blue-700"
            }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// Generic collapsible section (used both for entity cards and inner subsections)
// Overflow is only clipped while closed (needed for the grid-rows animation trick).
// Once open, overflow is left visible so tooltips (e.g. the "?" hints) aren't
// cut off by an ancestor's clipping box.
function Collapsible({ open, children }) {
  return (
    <div
      className={`grid transition-all duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
    >
      <div className={open ? "overflow-visible" : "overflow-hidden"}>
        {children}
      </div>
    </div>
  );
}

// Collapsible accordion section used inside each entity card
function Accordion({ icon: Icon, title, subtitle, badge, open, onToggle, children }) {
  return (
    <div className="rounded-xl border border-blue-100 bg-white">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-t-xl bg-gradient-to-r from-blue-50 to-white hover:from-blue-100/70 transition-colors duration-150"
      >
        <div className="flex items-center gap-3 text-left">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600 text-white shrink-0">
            <Icon className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[13.5px] font-semibold text-blue-950 leading-tight">
              {title}
            </p>
            {subtitle && (
              <p className="text-[12px] text-slate-500 leading-tight mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {badge !== undefined && badge !== null && (
            <span
              className="hidden sm:inline-flex items-center rounded-full bg-blue-100 text-blue-700 text-xs font-semibold px-2.5 py-1 tabular-nums"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              {badge.toLocaleString()}
            </span>
          )}
          <ChevronDown
            className={`w-4.5 h-4.5 text-blue-500 transition-transform duration-300 ${open ? "rotate-180" : ""
              }`}
          />
        </div>
      </button>

      <Collapsible open={open}>
        <div className="px-4 sm:px-5 pt-4 pb-5 border-t border-blue-50">
          {children}
        </div>
      </Collapsible>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Entity Card — collapsible at the top level so many entities stay scannable
// ---------------------------------------------------------------------------
function EntityCard({
  entity,
  index,
  total,
  onUpdate,
  onRemove,
  errors,
  cardOpen,
  onToggleCard,
  accordionState,
  onToggleAccordion,
}) {
  const showVendorField = entity.hasVendorPortal === "yes";
  const ordinalStr = String(index + 1).padStart(2, "0");

  const salesTotal =
    toNum(entity.salesInvoices) +
    toNum(entity.b2b) +
    toNum(entity.b2g) +
    toNum(entity.exportTx) +
    toNum(entity.selfBilling) +
    toNum(entity.creditDebitNotes);

  const opsTotal =
    toNum(entity.purchaseInvoices) +
    toNum(entity.locations) +
    toNum(entity.transformations);

  return (
    <div
      className={`relative bg-white rounded-2xl border transition-all duration-300 ${errors.hasError
        ? "border-rose-300 ring-4 ring-rose-50"
        : "border-blue-100"
        } shadow-[0_1px_3px_rgba(30,64,175,0.06)] overflow-hidden`}
    >
      {/* Ledger tab */}
      <div className="absolute top-0 left-0 h-full w-1.5 bg-gradient-to-b from-sky-400 to-blue-700" />

      {/* Card header — always visible, click to expand/collapse */}
      <button
        type="button"
        onClick={onToggleCard}
        className="w-full flex items-start justify-between gap-4 pl-6 pr-5 sm:pr-6 py-4 text-left hover:bg-blue-50/30 transition-colors duration-150"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="flex items-center justify-center w-11 h-11 rounded-xl bg-blue-600 text-white shrink-0"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            <span className="text-[15px] font-semibold">{ordinalStr}</span>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-500">
              Entity {index + 1} of {total}
              {errors.hasError && (
                <span className="ml-2 inline-flex items-center gap-1 text-rose-500 normal-case font-medium">
                  <AlertCircle className="w-3 h-3" /> needs attention
                </span>
              )}
            </p>
            <h3
              className="text-[15px] font-semibold text-blue-950 leading-tight truncate"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              {entity.name?.trim() ? entity.name : "Untitled entity"}
            </h3>
            {!cardOpen && (
              <p className="text-[12px] text-slate-500 mt-0.5 truncate">
                Sales {salesTotal.toLocaleString()} · Purchases{" "}
                {opsTotal.toLocaleString()} · Vendor portal{" "}
                {entity.hasVendorPortal === "yes" ? "Yes" : entity.hasVendorPortal === "no" ? "No" : "—"}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {total > 1 && (
            <span
              role="button"
              tabIndex={0}
              onClick={(ev) => {
                ev.stopPropagation();
                onRemove(entity.id);
              }}
              onKeyDown={(ev) => {
                if (ev.key === "Enter") {
                  ev.stopPropagation();
                  onRemove(entity.id);
                }
              }}
              className="flex items-center gap-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors duration-150"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Remove</span>
            </span>
          )}
          <ChevronDown
            className={`w-5 h-5 text-blue-500 transition-transform duration-300 ${cardOpen ? "rotate-180" : ""
              }`}
          />
        </div>
      </button>

      <Collapsible open={cardOpen}>
        <div className="pl-6 pr-5 sm:pr-6 pb-5 pt-1">
          {/* Entity details */}
          <div className="mb-5">
            <FieldLabel>Entity / Company Name</FieldLabel>
            <TextInput
              id={`name-${entity.id}`}
              value={entity.name}
              onChange={(v) => onUpdate(entity.id, "name", v)}
              placeholder="e.g. Acme Gulf LLC"
              error={errors.name}
            />
            {errors.name && (
              <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> Entity name is required
              </p>
            )}
          </div>

          {/* Vendor portal */}
          <div className="mb-5 rounded-xl border border-blue-100 bg-blue-50/40 px-4 py-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <FieldLabel hint="A vendor portal is a system suppliers use to submit or view purchase invoices electronically.">
                Do you have a vendor portal to book purchase invoices?
              </FieldLabel>
              <SegmentedToggle
                value={entity.hasVendorPortal}
                onChange={(v) => onUpdate(entity.id, "hasVendorPortal", v)}
                disabled
              />
            </div>

            <Collapsible open={showVendorField}>
              <div className="pt-4">
                <FieldLabel>Name and version of vendor portal</FieldLabel>
                <TextInput
                  id={`vp-${entity.id}`}
                  value={"CUBIX IT SOLUTIONS"}
                  onChange={(v) => onUpdate(entity.id, "vendorPortalName", v)}
                  placeholder="e.g., SAP Ariba v12.1"
                  error={errors.vendorPortalName}
                />
                {errors.vendorPortalName && (
                  <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> Please specify the
                    portal name & version
                  </p>
                )}
              </div>
            </Collapsible>
          </div>

          {/* Accordions */}
          <div className="space-y-3">
            <Accordion
              icon={Receipt}
              title="Sales Invoice Metrics"
              subtitle="Volumes per annum under eInvoicing, by transaction type"
              badge={salesTotal}
              open={accordionState.sales}
              onToggle={() => onToggleAccordion(entity.id, "sales")}
            >
              <div className="mb-4">
                <FieldLabel>
                  Total No. of Sales Invoices per annum under eInvoicing
                </FieldLabel>
                <NumberInput
                  id={`sales-${entity.id}`}
                  value={entity.salesInvoices}
                  onChange={(v) => onUpdate(entity.id, "salesInvoices", v)}
                  icon={FileText}
                />
              </div>

              <div className="rounded-xl bg-blue-50/60 border border-blue-100 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-500 mb-3">
                  Breakdown by Transaction Type
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {TRANSACTION_TYPES.map((t) => (
                    <div key={t.key}>
                      <label
                        htmlFor={`${t.key}-${entity.id}`}
                        className="block text-xs text-slate-500 mb-1.5"
                      >
                        {t.label}
                      </label>
                      <NumberInput
                        id={`${t.key}-${entity.id}`}
                        value={entity[t.key]}
                        onChange={(v) => onUpdate(entity.id, t.key, v)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </Accordion>

            <Accordion
              icon={ShoppingCart}
              title="Purchase & Operational Metrics"
              subtitle="Purchasing volumes, footprint and build effort"
              badge={opsTotal}
              open={accordionState.purchase}
              onToggle={() => onToggleAccordion(entity.id, "purchase")}
            >
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <FieldLabel hint="Include Credit & Debit Notes in this total.">
                    Total Purchase Invoices p.a.
                  </FieldLabel>
                  <NumberInput
                    id={`purch-${entity.id}`}
                    value={entity.purchaseInvoices}
                    onChange={(v) => onUpdate(entity.id, "purchaseInvoices", v)}
                    icon={ShoppingCart}
                  />
                </div>
                <div>
                  <FieldLabel>Total Locations / Branches</FieldLabel>
                  <NumberInput
                    id={`loc-${entity.id}`}
                    value={entity.locations}
                    onChange={(v) => onUpdate(entity.id, "locations", v)}
                    icon={MapPin}
                  />
                </div>
                <div>
                  <FieldLabel hint="Both Input & Output transformations to be developed.">
                    Transformations to Develop
                  </FieldLabel>
                  <NumberInput
                    id={`tr-${entity.id}`}
                    value={entity.transformations}
                    onChange={(v) => onUpdate(entity.id, "transformations", v)}
                    icon={Layers}
                  />
                </div>
              </div>
            </Accordion>
          </div>
        </div>
      </Collapsible>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Compact info strip — just enough context, no clutter
// ---------------------------------------------------------------------------
function ProgrammeInfoStrip() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 mb-6 text-[12.5px] text-blue-900">
      <span className="flex items-center gap-1.5 font-semibold text-blue-700 shrink-0">
        <Info className="w-3.5 h-3.5" />
        UAE e-Invoicing
      </span>
      {PROGRAMME_FACTS.map((fact, i) => (
        <React.Fragment key={fact}>
          {i > 0 && <span className="text-blue-300">•</span>}
          <span className="text-blue-800/80">{fact}</span>
        </React.Fragment>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Summary ledger (signature element)
// ---------------------------------------------------------------------------
function SummaryPanel({ entities }) {
  const totals = entities.reduce(
    (acc, e) => {
      acc.sales += toNum(e.salesInvoices);
      acc.purchase += toNum(e.purchaseInvoices);
      acc.locations += toNum(e.locations);
      acc.transformations += toNum(e.transformations);
      if (e.hasVendorPortal === "yes") acc.portals += 1;
      return acc;
    },
    { sales: 0, purchase: 0, locations: 0, transformations: 0, portals: 0 }
  );

  const rows = [
    { label: "Entities configured", value: entities.length, icon: Building2 },
    { label: "Sales invoices / yr", value: totals.sales, icon: Receipt },
    { label: "Purchase invoices / yr", value: totals.purchase, icon: ShoppingCart },
    { label: "Locations / branches", value: totals.locations, icon: MapPin },
    { label: "Transformations to build", value: totals.transformations, icon: Layers },
    { label: "Entities with vendor portal", value: totals.portals, icon: Landmark },
  ];

  return (
    <div className="bg-gradient-to-b from-blue-700 to-blue-800 rounded-2xl p-5 sm:p-6 text-white shadow-lg shadow-blue-900/15">
      <div className="flex items-center gap-2 mb-5">
        <ClipboardList className="w-4 h-4 text-sky-300" />
        <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
          Submission Summary
        </p>
      </div>
      <div className="space-y-0.5">
        {rows.map((r) => (
          <div
            key={r.label}
            className="flex items-center justify-between py-2.5 border-l-2 border-sky-400/40 pl-3 hover:border-sky-300 transition-colors duration-150"
          >
            <span className="flex items-center gap-2 text-[13px] text-blue-100">
              <r.icon className="w-3.5 h-3.5 text-blue-300" />
              {r.label}
            </span>
            <span
              className="text-[15px] font-semibold tabular-nums"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              {r.value.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-5 pt-4 border-t border-white/10 text-[12px] text-blue-200 leading-relaxed">
        Figures update live as you complete each entity card. Nothing is sent
        until you submit the request.
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Success Modal
// ---------------------------------------------------------------------------
function SuccessModal({ open, onClose, onNewRequest, entityCount }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-blue-950/50 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-7 text-center relative animate-[popIn_0.25s_ease-out]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-4">
          <Check className="w-7 h-7 text-blue-600" strokeWidth={2.5} />
        </div>
        <h3
          className="text-lg font-semibold text-blue-950 mb-1.5"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          Request submitted
        </h3>
        <p className="text-sm text-slate-500 leading-relaxed mb-6">
          Implementation details for{" "}
          <span className="font-semibold text-slate-700">
            {entityCount} {entityCount === 1 ? "entity" : "entities"}
          </span>{" "}
          have been captured. The e-Invoicing team will review and reach out
          shortly.
        </p>
        <div className="flex flex-col gap-2.5">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors duration-150"
          >
            Done
          </button>
          <button
            onClick={onNewRequest}
            className="w-full py-2.5 rounded-lg text-slate-500 text-sm font-medium hover:bg-slate-50 transition-colors duration-150"
          >
            Start a new request
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
export default function UAEEInvoicingForm() {
  useDocumentFonts();

  const idRef = useRef(1);
  const [entities, setEntities] = useState([makeEntity(0, 1)]);
  const [cardOpenMap, setCardOpenMap] = useState({ 0: true });
  const [accordionMap, setAccordionMap] = useState({ 0: { sales: true, purchase: true } });
  const [errorMap, setErrorMap] = useState({});
  const [showErrorBanner, setShowErrorBanner] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [lastSubmitCount, setLastSubmitCount] = useState(0);
  const [contactName, setContactName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [commonErrors, setCommonErrors] = useState({ contactName: false, phoneNumber: false });
  const cardsTopRef = useRef(null);

  const updateEntity = useCallback((id, field, value) => {
    setEntities((prev) =>
      prev.map((e) => {
        if (e.id !== id) return e;
        if (field === "hasVendorPortal" && value === "no") {
          return { ...e, hasVendorPortal: value, vendorPortalName: "" };
        }
        if (NUMERIC_FIELDS.includes(field)) {
          const cleaned = value.replace(/[^0-9]/g, "");
          return { ...e, [field]: cleaned };
        }
        return { ...e, [field]: value };
      })
    );
  }, []);

  const toggleAccordion = useCallback((id, section) => {
    setAccordionMap((prev) => ({
      ...prev,
      [id]: { ...prev[id], [section]: !prev[id]?.[section] },
    }));
  }, []);

  const toggleCard = useCallback((id) => {
    setCardOpenMap((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const addEntity = () => {
    const newId = idRef.current++;
    setEntities((prev) => [...prev, makeEntity(newId, prev.length + 1)]);
    setAccordionMap((prev) => ({ ...prev, [newId]: { sales: true, purchase: true } }));
    // Keep the list scannable: collapse everything else, open only the new one
    setCardOpenMap((prev) => {
      const collapsed = Object.fromEntries(Object.keys(prev).map((k) => [k, false]));
      return { ...collapsed, [newId]: true };
    });
  };

  const removeEntity = (id) => {
    setEntities((prev) => prev.filter((e) => e.id !== id));
    setAccordionMap((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setCardOpenMap((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const expandAll = () =>
    setCardOpenMap(Object.fromEntries(entities.map((e) => [e.id, true])));
  const collapseAll = () =>
    setCardOpenMap(Object.fromEntries(entities.map((e) => [e.id, false])));

  const validate = () => {
    const map = {};
    let valid = true;

    const contactNameError = !contactName.trim();
    const phoneNumberError = !phoneNumber.trim();
    if (contactNameError || phoneNumberError) valid = false;
    setCommonErrors({ contactName: contactNameError, phoneNumber: phoneNumberError });

    entities.forEach((e) => {
      const nameError = !e.name.trim();
      const vendorError =
        e.hasVendorPortal === "yes" && !e.vendorPortalName.trim();
      if (nameError || vendorError) valid = false;
      map[e.id] = {
        name: nameError,
        vendorPortalName: vendorError,
        hasError: nameError || vendorError,
      };
    });
    setErrorMap(map);
    return valid;
  };

  const handleSubmit = () => {
    const isValid = validate();
    if (!isValid) {
      setShowErrorBanner(true);
      // Auto-expand any invalid cards so they're visible
      setCardOpenMap((prev) => {
        const next = { ...prev };
        entities.forEach((e) => {
          const nameError = !e.name.trim();
          const vendorError =
            e.hasVendorPortal === "yes" && !e.vendorPortalName.trim();
          if (nameError || vendorError) next[e.id] = true;
        });
        return next;
      });
      cardsTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setShowErrorBanner(false);

    const payload = {
      contactName: contactName.trim(),
      phoneNumber: phoneNumber.trim(),
      entities: entities.map((e) => ({
        entityName: e.name.trim(),
        vendorPortal: {
          hasPortal: e.hasVendorPortal === "yes",
          nameAndVersion:
            e.hasVendorPortal === "yes" ? e.vendorPortalName.trim() : null,
        },
        salesInvoiceMetrics: {
          totalPerAnnum: toNum(e.salesInvoices),
          breakdown: {
            b2b: toNum(e.b2b),
            b2g: toNum(e.b2g),
            export: toNum(e.exportTx),
            selfBilling: toNum(e.selfBilling),
            creditDebitNotes: toNum(e.creditDebitNotes),
          },
        },
        operationalMetrics: {
          purchaseInvoicesPerAnnum: toNum(e.purchaseInvoices),
          locationsBranches: toNum(e.locations),
          transformationsToDevelop: toNum(e.transformations),
        },
      })),
    };

    // eslint-disable-next-line no-console
    console.log("UAE e-Invoicing Implementation Request Payload:", payload);

    setLastSubmitCount(entities.length);
    setModalOpen(true);
  };

  const resetForm = () => {
    idRef.current = 1;
    setEntities([makeEntity(0, 1)]);
    setCardOpenMap({ 0: true });
    setAccordionMap({ 0: { sales: true, purchase: true } });
    setErrorMap({});
    setCommonErrors({ contactName: false, phoneNumber: false });
    setContactName("");
    setPhoneNumber("");
    setShowErrorBanner(false);
    setModalOpen(false);
  };

  return (
    <div
      className="min-h-screen bg-blue-50/40"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes popIn { from { opacity: 0; transform: scale(0.94) translateY(6px) } to { opacity: 1; transform: scale(1) translateY(0) } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: translateY(0) } }
        .card-enter { animation: slideUp 0.35s ease-out; }
      `}</style>

      {/* Header */}
      <header className="bg-gradient-to-r from-blue-800 via-blue-700 to-blue-600 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="flex items-center gap-2 text-sky-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Landmark className="w-3.5 h-3.5" />
            UAE Ministry of Finance · Electronic Invoicing System
          </div>
          <h1
            className="text-2xl sm:text-3xl font-semibold tracking-tight mb-2"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            e-Invoicing Implementation Information Request
          </h1>
          <p className="text-blue-100 text-sm sm:text-[15px] max-w-2xl leading-relaxed">
            Provide invoicing volumes and system details for each entity
            in scope. Add every company that will be onboarded to the
            e-Invoicing solution.
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 pb-24">
        <div className="pt-6">
          {/* <ProgrammeInfoStrip /> */}
        </div>

        {/* Error banner */}
        {showErrorBanner && (
          <div className="mb-5 flex items-start gap-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-4 py-3.5 shadow-sm">
            <AlertCircle className="w-4.5 h-4.5 mt-0.5 shrink-0" />
            <p className="text-sm">
              Some required fields are missing. The affected entity cards
              have been expanded below — please review and complete them.
            </p>
          </div>
        )}

        <div className="grid lg:grid-cols-[1fr_300px] gap-6 items-start pt-6">
          {/* Left: entities */}
          <div ref={cardsTopRef} className="space-y-5 ">
            {/* Common Contact Fields */}
            <div className="bg-white rounded-2xl border border-blue-100 shadow-[0_1px_3px_rgba(30,64,175,0.06)] p-5">
              <div className="flex items-center gap-2 mb-4">
                <Building2 className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-semibold text-blue-950">Contact Information</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Contact Person Name</FieldLabel>
                  <TextInput
                    id="common-contact-name"
                    value={contactName}
                    onChange={setContactName}
                    placeholder="e.g. John Doe"
                    error={commonErrors.contactName}
                  />
                  {commonErrors.contactName && (
                    <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Contact name is required
                    </p>
                  )}
                </div>
                <div>
                  <FieldLabel>Phone Number</FieldLabel>
                  <TextInput
                    id="common-phone-number"
                    value={phoneNumber}
                    onChange={setPhoneNumber}
                    placeholder="e.g. +971 50 123 4567"
                    error={commonErrors.phoneNumber}
                  />
                  {commonErrors.phoneNumber && (
                    <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Phone number is required
                    </p>
                  )}
                </div>
              </div>
            </div>
            {/* <div className="flex items-center justify-between bg-white rounded-2xl border border-blue-100 px-5 py-4 shadow-sm">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-semibold text-blue-950">
                  Configuring {entities.length}{" "}
                  {entities.length === 1 ? "entity" : "entities"}
                </span>
              </div>
              {entities.length > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={expandAll}
                    className="flex items-center gap-1.5 text-blue-600 hover:bg-blue-50 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors duration-150"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Expand all</span>
                  </button>
                  <button
                    type="button"
                    onClick={collapseAll}
                    className="flex items-center gap-1.5 text-slate-500 hover:bg-slate-50 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors duration-150"
                  >
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Collapse all</span>
                  </button>
                </div>
              )}
            </div> */}

            {entities.map((entity, index) => (
              <div key={entity.id} className="card-enter">
                <EntityCard
                  entity={entity}
                  index={index}
                  total={entities.length}
                  onUpdate={updateEntity}
                  onRemove={removeEntity}
                  errors={
                    errorMap[entity.id] || {
                      name: false,
                      vendorPortalName: false,
                      hasError: false,
                    }
                  }
                  cardOpen={!!cardOpenMap[entity.id]}
                  onToggleCard={() => toggleCard(entity.id)}
                  accordionState={
                    accordionMap[entity.id] || { sales: true, purchase: true }
                  }
                  onToggleAccordion={toggleAccordion}
                />
              </div>
            ))}

            <button
              type="button"
              onClick={addEntity}
              className="w-full flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-blue-200 bg-white hover:bg-blue-50 hover:border-blue-400 text-blue-500 hover:text-blue-700 py-4 text-sm font-semibold transition-all duration-150"
            >
              <Plus className="w-4 h-4" />
              Add Another Entity / Company
            </button>

            {/* Submit — desktop, inline under cards */}
            <div className="hidden lg:flex justify-end pt-2">
              <button
                type="button"
                onClick={handleSubmit}
                className="flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 text-sm font-semibold shadow-md shadow-blue-600/20 transition-all duration-150 active:scale-[0.98]"
              >
                <Send className="w-4 h-4" />
                Submit Request
              </button>
            </div>
          </div>

          {/* Right: sticky summary */}
          <div className="lg:sticky lg:top-6 space-y-4">
            <SummaryPanel entities={entities} />
          </div>
        </div>

        {/* Submit — mobile, full width */}
        <div className="lg:hidden mt-6">
          <button
            type="button"
            onClick={handleSubmit}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 text-sm font-semibold shadow-md shadow-blue-600/20 transition-all duration-150 active:scale-[0.98]"
          >
            <Send className="w-4 h-4" />
            Submit Request
          </button>
        </div>
      </main>

      <SuccessModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onNewRequest={resetForm}
        entityCount={lastSubmitCount}
      />
    </div>
  );
}