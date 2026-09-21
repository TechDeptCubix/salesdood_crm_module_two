import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  FileText,
  CalendarClock,
  Receipt,
  CreditCard,
  BarChart3,
  CalendarDays,
  LineChart,
  XCircle,
  ClipboardList,
  Wallet,
  RefreshCw,
  Printer,
  Download,
  Search,
  User,
  ChevronDown,
  RotateCcw,
  DatabaseZap,
  Table2,
  PieChart,
} from "lucide-react";

const sidebarItems = [
  { label: "Contract List", icon: FileText, apiMode: "CONTRACTLIST" },
  { label: "Contract Expiry", icon: CalendarClock, apiMode: "EXPIRYLIST" },
  { label: "Tax Payable", icon: Receipt, apiMode: "TAXPAYABLE" },
  { label: "Payment Details", icon: CreditCard, apiMode: "PAYMENTLIST" },
  { label: "Income Analysis", icon: BarChart3, apiMode: "INCOMEANALYSIS" },
  { label: "Monthwise Income", icon: CalendarDays, apiMode: "MONTHWISEINCOME" },
  { label: "Daily Income Analysis", icon: LineChart, apiMode: "DAILYINCOMEANALYSIS" },
  { label: "Cancelled Contracts", icon: XCircle, apiMode: "CANCELLEDCONTRACTS" },
  { label: "Receipt Analysis", icon: ClipboardList, apiMode: "RECEIPTANALYSIS" },
  { label: "Payment Analysis", icon: Wallet, apiMode: "PAYMENTANALYSIS" },
  { label: "Renewal List", icon: RefreshCw, apiMode: "RENEWALLIST" },
  { label: "Deferred Income", icon: CalendarDays, apiMode: "DEFERREDINCOME" },
];

// const statusFilters = ["All", "Active", "Expiring", "Expired"];
const statusFilters = ["All","APPROVED", "FOR APPROVAL"];

function Field({ label, children }) {
  return (
    <div className="flex-1 min-w-[150px]">
      <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-1">
        {label}
      </label>
      {children}
    </div>
  );
}

function formatDate(d) {
  const dt = new Date(d);
  if (isNaN(dt)) return d || "-";
  return dt.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function formatCurrency(val) {
  if (val === null || val === undefined || val === "") return "-";
  const num = Number(val);
  if (isNaN(num)) return val;
  return num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const amountKeys = ["Rent", "RentVat", "Rent VAT", "Deposit", "Service Charge", "Service VAT", "Rent_Per_Month", "Total_Taxable_Rent", "VAT", "DIPTax(@15%)", "Monthly Rent", "Deferred Amount", "Commission", "Total Income"];

function getColumnSum(data, key) {
  return data.reduce((acc, row) => {
    const num = Number(row[key]);
    return acc + (isNaN(num) ? 0 : num);
  }, 0);
}

const contractListColumns = [
  { key: "contractNo", label: "Contract No" },
  { key: "Contract Date", label: "Date", render: formatDate },
  { key: "CURR_STATUS", label: "Contract Type" },
  { key: "Status", label: "Status" },
  { key: "Building", label: "Building" },
  { key: "Type", label: "Type" },
  { key: "Units", label: "Unit ID" },
  { key: "Tenant", label: "Tenant" },
  { key: "Account", label: "Account" },
  { key: "Rent", label: "Rent", render: formatCurrency },
  { key: "RentVat", label: "Rent VAT", render: formatCurrency },
  { key: "NetRent", label: "Net Rent", render: formatCurrency },
  { key: "ejari", label: "Ejari", render: formatCurrency },
  { key: "OthersSplit", label: "Other Fee (Incl VAT)", render: formatCurrency },
  { key: "OtherFeeExcl", label: "Other Fee (Excl VAT)", render: formatCurrency },
  { key: "Deposit", label: "Deposit", render: formatCurrency },
  { key: "Service Charge", label: "Service Chg", render: formatCurrency },
  { key: "DepositUnit", label: "Discount", render: formatCurrency },
  { key: "SCafterDiscount", label: "SC After Discount", render: formatCurrency },
  { key: "GasSplit", label: "Parking Fee (Incl VAT)", render: formatCurrency },
  { key: "ParkingFeeExcl", label: "Parking Fee (Excl VAT)", render: formatCurrency },
  { key: "commi", label: "Commission Fee (Incl VAT)", render: formatCurrency },
  { key: "CommissionFeeExcl", label: "Commission Fee (Excl VAT)", render: formatCurrency },
  { key: "presettled", label: "Presettled", render: formatCurrency },
  { key: "GrossTotal", label: "Gross Total", render: formatCurrency },
  { key: "PeriodFrom", label: "From", render: formatDate },
  { key: "PeriodTo", label: "To", render: formatDate },
  { key: "INVNO", label: "Invoice No" },
];

const contractExpiryColumns = [
  { key: "Contract No", label: "Contract No" },
  { key: "Contract Date", label: "Contract Date", render: formatDate },
  { key: "Building", label: "Building" },
  { key: "Type", label: "Type" },
  { key: "Units", label: "Unit ID" },
  { key: "Tenant", label: "Tenant" },
  { key: "Account", label: "Account" },
  { key: "Period From", label: "Period From", render: formatDate },
  { key: "Period To", label: "Period To", render: formatDate },
  { key: "EXP_DAYS", label: "Expiry Days" },
  { key: "Rent", label: "Rent", render: formatCurrency },
  { key: "Rent VAT", label: "Rent VAT", render: formatCurrency },
  { key: "Service Charge", label: "Service Chg", render: formatCurrency },
  { key: "Service VAT", label: "Service VAT", render: formatCurrency },
  { key: "Deposit", label: "Deposit", render: formatCurrency },
  { key: "Invoice No", label: "Invoice No" },
  { key: "Receipt No", label: "Receipt No" },
  { key: "Receipt Date", label: "Receipt Date", render: formatDate },
  { key: "Vacating Date", label: "Vacating Date", render: formatDate },
  { key: "Current Status", label: "Current Status" },
  { key: "Status", label: "Status" },
];

const taxPayableColumns = [
  { key: "contractNo", label: "Contract No" },
  { key: "Contract Date", label: "Contract Date", render: formatDate },
  { key: "Tenant", label: "Tenant" },
  { key: "Cont_Start_Dt", label: "Cont Start Date", render: formatDate },
  { key: "Cont_End_Dt", label: "Cont End Date", render: formatDate },
  { key: "Period", label: "Period" },
  // { key: "Period", label: "Period", render: (val, row) => {
  //   const y = row.T_YEARS || row.set_Years || "0";
  //   const m = row.T_MONTHS || row.set_months || "0";
  //   const d = row.T_DAYS || row.set_days || "0";
  //   return `${y}Y ${m}M ${d}D`;
  // }},

  { key: "Units", label: "Units" },
  { key: "Rent_Per_Month", label: "Rent Per Month", render: formatCurrency },
  // { key: "Total_Taxable_Rent", label: "Total Taxable Rent", render: (val, row) => {
  //   const rent = Number(row.Rent) || 0;
  //   const y = Number(row.T_YEARS || row.set_Years) || 0;
  //   const m = Number(row.T_MONTHS || row.set_months) || 0;
  //   const total = rent * (y * 12 + m);
  //   return formatCurrency(total);
  // }},
  {
    key: "Total_Taxable_Rent", label: "Total Taxable Rent", render: formatCurrency
  },
  // {
  //   key: "DIPTax(@15%)", label: "DIP Tax", render: (val, row) => {
  //     const rent = Number(row.Rent) || 0;
  //     const dip = rent * 0.05;
  //     return formatCurrency(dip);
  //   }
  // },
  {
    key: "DIPTax(@15%)", label: "DIP Tax"
  },
  { key: "VAT", label: "VAT", render: formatCurrency },
  { key: "Status", label: "Status" },
  { key: "Building", label: "Building" },
  { key: "Type", label: "Type" },
  { key: "No of Units", label: "No of Units" },
  { key: "Account", label: "Account" },
  { key: "TRN", label: "TRN" },
];

const paymentDetailsColumns = [
  { key: "contractNo", label: "Contract No" },
  { key: "Tenant", label: "Tenant" },
  { key: "Receipt No", label: "Receipt No" },
  { key: "RV_DATE", label: "Receipt Date", render: formatDate },
  { key: "Rent", label: "Rent", render: formatCurrency },
  { key: "Deposit", label: "Deposit", render: formatCurrency },
  { key: "Service Charge", label: "Service Chg", render: formatCurrency },
  { key: "INVNO", label: "Invoice No" },
];

const deferredIncomeColumns = [
  { key: "Contract No", label: "Contract No" },
  { key: "Contract Date", label: "Contract Date", render: formatDate },
  { key: "Status", label: "Status" },
  { key: "Current Status", label: "Current Status" },
  { key: "Building", label: "Building" },
  { key: "Property Type", label: "Property Type" },
  { key: "Tenant", label: "Tenant" },
  { key: "Account", label: "Account" },
  { key: "Period From", label: "Period From", render: formatDate },
  { key: "Period To", label: "Period To", render: formatDate },
  { key: "Contract Rent", label: "Yearly Rent", render: formatCurrency },
  { key: "Monthly Rent", label: "Monthly Rent", render: formatCurrency },
  { key: "Contract Months", label: "Contract Months" },
  { key: "Deferred Months", label: "Deferred Months" },
  { key: "Deferred Amount", label: "Deferred Amount", render: formatCurrency },
  { key: "Deposit", label: "Deposit", render: formatCurrency },
  { key: "Commission", label: "Commission", render: formatCurrency },
  { key: "Deferred From", label: "Deferred From", render: formatDate },
  { key: "Deferred To", label: "Deferred To", render: formatDate },
];

const incomeAnalysisColumns = [
  { key: "Contract No", label: "Contract No" },
  { key: "Contract Date", label: "Contract Date", render: formatDate },
  { key: "Building", label: "Building" },
  { key: "Type", label: "Type" },
  { key: "Units", label: "Unit ID" },
  { key: "Tenant", label: "Tenant" },
  { key: "Account", label: "Account" },
  { key: "Period From", label: "Period From", render: formatDate },
  { key: "Period To", label: "Period To", render: formatDate },
  { key: "Rent", label: "Rent", render: formatCurrency },
  { key: "Rent VAT", label: "Rent VAT", render: formatCurrency },
  { key: "Service Charge", label: "Service Chg", render: formatCurrency },
  { key: "Service VAT", label: "Service VAT", render: formatCurrency },
  { key: "Deposit", label: "Deposit", render: formatCurrency },
  { key: "Total Income", label: "Total Income", render: formatCurrency },
  { key: "TRN", label: "TRN" },
  { key: "No of Units", label: "No of Units" },
  { key: "Status", label: "Status" },
];

const monthwiseIncomeColumns = [
  { key: "Year", label: "Year" },
  { key: "Month", label: "Month" },
  { key: "Month No", label: "Month No" },
  { key: "Rent", label: "Rent", render: formatCurrency },
  { key: "Rent VAT", label: "Rent VAT", render: formatCurrency },
  { key: "Service Charge", label: "Service Chg", render: formatCurrency },
  { key: "Service VAT", label: "Service VAT", render: formatCurrency },
  { key: "Deposit", label: "Deposit", render: formatCurrency },
  { key: "Total Income", label: "Total Income", render: formatCurrency },
];

const defaultColumns = [
  { key: "contractNo", label: "Contract No" },
  { key: "Contract Date", label: "Date", render: formatDate },
  { key: "Building", label: "Building" },
  { key: "Type", label: "Type" },
  { key: "Tenant", label: "Tenant" },
  { key: "Rent", label: "Rent", render: formatCurrency },
  { key: "Status", label: "Status" },
];

function getColumnsForItem(apiMode) {
  switch (apiMode) {
    case "CONTRACTLIST":
      return contractListColumns;
    case "EXPIRYLIST":
      return contractExpiryColumns;
    case "TAXPAYABLE":
      return taxPayableColumns;
    case "PAYMENTLIST":
    case "RECEIPTANALYSIS":
    case "PAYMENTANALYSIS":
      return paymentDetailsColumns;
    case "DEFERREDINCOME":
      return deferredIncomeColumns;
    case "INCOMEANALYSIS":
      return incomeAnalysisColumns;
    case "MONTHWISEINCOME":
      return monthwiseIncomeColumns;
    default:
      return defaultColumns;
  }
}

export default function ContractAnalysis() {
  const [activeTab, setActiveTab] = useState("Contract Analysis");
  const [activeItem, setActiveItem] = useState("Contract List");
  const [status, setStatus] = useState("All");
  const [groupView, setGroupView] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const today = new Date().toISOString().split("T")[0];

  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);
  const [buildingFilter, setBuildingFilter] = useState("");
  const [contractNoFilter, setContractNoFilter] = useState("");
  const [contractTypeFilter, setContractTypeFilter] = useState("");
  const [tenantFilter, setTenantFilter] = useState("");
  const [buildings, setBuildings] = useState([]);
  const [showMonthsAccordion, setShowMonthsAccordion] = useState(false);
  const [expiryMonths, setExpiryMonths] = useState(null);

  const apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
  const BASE_URL = apiPaths[0]?.API_CONFIG;
  const COMPANY_CODE = localStorage.getItem("company_code") || "SUNRISEWEB";

  const activeItemConfig = sidebarItems.find((i) => i.label === activeItem);
  const columns = getColumnsForItem(activeItemConfig?.apiMode);

  useEffect(() => {
    const fetchBuildings = async () => {
      try {
        const url = `${BASE_URL}/api/CRMTaskMainListFilter/${COMPANY_CODE}/BUILDING/-/-/-/-/-/1900-01-01/1900-01-01/-/-/-`;
        const res = await axios.get(url);
        if (Array.isArray(res.data)) {
          setBuildings(res.data);
        }
      } catch (err) {
        console.error("Failed to fetch buildings:", err);
      }
    };
    fetchBuildings();
  }, [BASE_URL, COMPANY_CODE]);

  const fetchReport = useCallback(async () => {
    if (!activeItemConfig) return;
    setLoading(true);
    setError(null);
    try {
      let url;
      let rawData;

      if (activeItemConfig.apiMode === "DEFERREDINCOME") {
        url = `${BASE_URL}/api/CRMSalesReport/${COMPANY_CODE}/DEFERREDAMOUNT/${fromDate}/${toDate}/-/-`;
        const res = await axios.get(url);
        rawData = Array.isArray(res.data) ? res.data : [];
        setData(rawData);
      } else {
        url = `${BASE_URL}/api/CRMSalesReport/${COMPANY_CODE}/${activeItemConfig.apiMode}/${fromDate}/${toDate}/-/-`;
        const res = await axios.get(url);
        rawData = Array.isArray(res.data) ? res.data : [];
        setData(rawData);
      }
    } catch (err) {
      console.error("Failed to fetch report:", err);
      setError("Failed to load data. Please try again.");
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [activeItemConfig, fromDate, toDate, BASE_URL, COMPANY_CODE]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const filteredData = data.filter((row) => {
    const matchesSearch =
      !searchQuery ||
      Object.values(row).some(
        (val) =>
          val !== null &&
          val !== undefined &&
          String(val).toLowerCase().includes(searchQuery.toLowerCase())
      );

    // const matchesStatus =
    //   status === "All" ||
    //   (status === "Active" && row.Status?.toLowerCase() === "active") ||
    //   (status === "Expired" && row.Status?.toLowerCase() === "expired") ||
    //   (status === "Expiring" &&
    //     row.Status?.toLowerCase()?.includes("expir"));
    const matchesStatus =
      status === "All" ||
      (status === "FOR APPROVAL" && row.Status?.toLowerCase() === "for approval") ||
      (status === "APPROVED" && row.Status?.toLowerCase() === "approved");

    const matchesBuilding =
      !buildingFilter ||
      String(row.Building)?.toLowerCase().includes(buildingFilter.toLowerCase());

    const matchesContractNo =
      !contractNoFilter ||
      String(row["Contract No"] || row.contractNo || "")?.toLowerCase().includes(contractNoFilter.toLowerCase());

    const matchesContractType =
      !contractTypeFilter ||
      String(row.Type)?.toLowerCase() === contractTypeFilter.toLowerCase();

    const matchesTenant =
      !tenantFilter ||
      String(row.Tenant)?.toLowerCase().includes(tenantFilter.toLowerCase());

    let matchesExpiryMonths = true;
    if (expiryMonths && activeItemConfig?.apiMode === "EXPIRYLIST") {
      const periodTo = row["Period To"] || row.PeriodTo;
      if (periodTo) {
        const expiryDate = new Date(periodTo);
        const today = new Date();
        const cutoffDate = new Date();
        cutoffDate.setMonth(cutoffDate.getMonth() + expiryMonths);
        matchesExpiryMonths = expiryDate >= today && expiryDate <= cutoffDate;
      } else {
        matchesExpiryMonths = false;
      }
    }

    return (
      matchesSearch &&
      matchesStatus &&
      matchesBuilding &&
      matchesContractNo &&
      matchesContractType &&
      matchesTenant &&
      matchesExpiryMonths
    );
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      <header className="px-6 pt-5">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
            Contract Analysis
          </h1>
        </div>
      </header>

      <div className="flex gap-4 p-4 lg:p-6">
        <div className=" w-64 shrink-0 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-2">
            <p className="px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Reports
            </p>
            <ul className="space-y-1">
              {sidebarItems.map(({ label, icon: Icon }) => {
                const isActive = label === activeItem;
                return (
                  <li key={label}>
                    <button
                      onClick={() => {
                        if (label === activeItem) return;
                        setActiveItem(label);
                        setSearchQuery("");
                        setExpiryMonths(null);
                        setShowMonthsAccordion(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium ${isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-600 hover:bg-slate-50"
                        }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${isActive ? "text-blue-600" : "text-slate-400"
                          }`}
                      />
                      <span className="text-left">{label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-3">
              Status
            </p>
            <div className="space-y-2">
              {statusFilters.map((s) => (
                <label
                  key={s}
                  className="flex items-center gap-2.5 cursor-pointer"
                >
                  <span
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${status === s
                      ? "border-blue-600"
                      : "border-slate-300"
                      }`}
                  >
                    {status === s && (
                      <span className="w-2 h-2 rounded-full bg-blue-600" />
                    )}
                  </span>
                  <input
                    type="radio"
                    name="status"
                    className="hidden"
                    checked={status === s}
                    onChange={() => setStatus(s)}
                  />
                  <span
                    className={`text-sm ${status === s
                      ? "text-slate-900 font-medium"
                      : "text-slate-500"
                      }`}
                  >
                    {s}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <main className="flex-1 min-w-0 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <div className="flex flex-wrap items-end gap-3">
              <Field label="From">
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
                />
              </Field>
              <Field label="To">
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
                />
              </Field>
              {activeItemConfig?.apiMode === "EXPIRYLIST" && (
                <div className="relative">
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-1">
                    Expiring In
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowMonthsAccordion(!showMonthsAccordion)}
                    className="h-[38px] px-4 rounded-lg bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-semibold transition-all shadow-sm hover:shadow-md whitespace-nowrap flex items-center gap-1.5"
                  >
                    {expiryMonths ? `${expiryMonths} Month${expiryMonths > 1 ? "s" : ""}` : "Months"}
                    <svg className={`w-3 h-3 transition-transform ${showMonthsAccordion ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {showMonthsAccordion && (
                    <div className="absolute z-50 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg p-2 w-48">
                      <button
                        type="button"
                        onClick={() => {
                          setExpiryMonths(null);
                          setShowMonthsAccordion(false);
                        }}
                        className="w-full h-7 text-[10px] font-semibold rounded bg-slate-100 hover:bg-red-100 hover:text-red-700 text-slate-500 transition-colors mb-1"
                      >
                        Clear Selection
                      </button>
                      <div className="grid grid-cols-4 gap-1">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((months) => (
                          <button
                            key={months}
                            type="button"
                            onClick={() => {
                              setExpiryMonths(months);
                              setShowMonthsAccordion(false);
                            }}
                            className={`h-7 text-[10px] font-semibold rounded transition-colors ${expiryMonths === months
                                ? "bg-blue-600 text-white"
                                : "bg-slate-100 hover:bg-blue-100 hover:text-blue-700 text-slate-700"
                              }`}
                          >
                            {months}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
              <Field label="Building">
                <div className="relative">
                  <select
                    value={buildingFilter}
                    onChange={(e) => setBuildingFilter(e.target.value)}
                    className="w-full appearance-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 pr-8 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
                  >
                    <option value="">All buildings</option>
                    {buildings.map((b, i) => {
                      const name = b.BuildingName || b.BUILDING || b.building_name || "";
                      return (
                        // <option key={i} value={name}>
                        //   {name}
                        // </option>
                        <option key={b.BuildingID} value={b.BuildingID}>{b.BuildingID} ({b.BuildingName})</option>

                      );
                    })}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </Field>
              <Field label="Contract No">
                <input
                  type="text"
                  placeholder="Enter contract no"
                  value={contractNoFilter}
                  onChange={(e) => setContractNoFilter(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
                />
              </Field>
              <Field label="Contract Type">
                <div className="relative">
                  <select
                    value={contractTypeFilter}
                    onChange={(e) => setContractTypeFilter(e.target.value)}
                    className="w-full appearance-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 pr-8 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
                  >
                    <option value="">All types</option>
                    <option value="New">New</option>
                    <option value="Renewal">Renewal</option>
                    <option value="Case">Case</option>
                    <option value="Terminated">Terminated</option>
                    <option value="Closed">Closed</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </Field>
              <Field label="Tenant">
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search tenant"
                    value={tenantFilter}
                    onChange={(e) => setTenantFilter(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
                  />
                </div>
              </Field>



              <div className="flex gap-2 ml-auto">
                <button
                  onClick={fetchReport}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 shadow-sm shadow-blue-200 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Refresh
                </button>
                <button
                  onClick={() => {
                    setFromDate("2024-01-01");
                    setToDate("2026-09-01");
                    setBuildingFilter("");
                    setContractNoFilter("");
                    setContractTypeFilter("");
                    setTenantFilter("");
                    setStatus("All");
                    setSearchQuery("");
                    setExpiryMonths(null);
                    setShowMonthsAccordion(false);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 text-sm font-medium px-4 py-2 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset
                </button>
                <button className="inline-flex items-center gap-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 text-sm font-medium px-4 py-2 transition-colors">
                  <Printer className="w-4 h-4" />
                  Print
                </button>
                <button className="inline-flex items-center gap-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 text-sm font-medium px-4 py-2 transition-colors">
                  <Download className="w-4 h-4" />
                  Export
                </button>
              </div>
            </div>

            <label className="mt-3 flex items-center gap-2 w-fit cursor-pointer">
              <input
                type="checkbox"
                checked={groupView}
                onChange={() => setGroupView(!groupView)}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500/40"
              />
              <span className="text-sm text-slate-600">Group view</span>
            </label>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h3 className="text-sm font-semibold text-slate-700">
                {activeItem}
                {!loading && (
                  <span className="ml-2 text-slate-400 font-normal">
                    ({filteredData.length} records)
                  </span>
                )}
              </h3>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-300 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  placeholder="Search results"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-56 rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
                />
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
                <div className="w-10 h-10 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin mb-4" />
                <h3 className="text-sm font-semibold text-slate-700">
                  Loading {activeItem}...
                </h3>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
                <XCircle className="w-10 h-10 text-red-400 mb-4" />
                <h3 className="text-sm font-semibold text-slate-700">{error}</h3>
                <button
                  onClick={fetchReport}
                  className="mt-3 text-sm text-blue-600 hover:underline"
                >
                  Retry
                </button>
              </div>
            ) : filteredData.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center mb-4">
                  <DatabaseZap className="w-7 h-7 text-slate-300" />
                </div>
                <h3 className="text-sm font-semibold text-slate-700">
                  No records found
                </h3>
                <p className="text-sm text-slate-400 mt-1 max-w-sm">
                  Adjust the date range or status filter above to find the
                  records you're looking for.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/60">
                      {columns.map((col) => (
                        <th
                          key={col.key}
                          className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500 whitespace-nowrap"
                        >
                          {col.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.map((row, idx) => (
                      <tr
                        key={idx}
                        className="border-b border-slate-100 hover:bg-blue-50/30 transition-colors"
                      >
                        {columns.map((col) => {
                          const val = row[col.key];
                          return (
                            <td
                              key={col.key}
                              className="px-4 py-2.5 text-slate-700 whitespace-nowrap"
                            >
                              {col.render ? col.render(val, row) : val || "-"}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                    {filteredData.length > 0 && (
                      <tr className="bg-slate-50 border-t-2 border-slate-200 font-semibold">
                        {columns.map((col) => {
                          const isAmount = amountKeys.includes(col.key);
                          const sum = isAmount ? getColumnSum(filteredData, col.key) : null;
                          return (
                            <td
                              key={col.key}
                              className="px-4 py-3 text-slate-900 whitespace-nowrap"
                            >
                              {isAmount ? (
                                <span className="text-blue-700">{formatCurrency(sum)}</span>
                              ) : col.key === columns[0]?.key ? (
                                <span className="text-[11px] uppercase tracking-wide text-slate-500">Total ({filteredData.length})</span>
                              ) : null}
                            </td>
                          );
                        })}
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
