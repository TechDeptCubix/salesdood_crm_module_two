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
];

const statusFilters = ["All", "Active", "Expiring", "Expired"];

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

const amountKeys = ["Rent", "RentVat", "Deposit", "Service Charge", "Rent_Per_Month", "Total_Taxable_Rent", "VAT", "DIPTax(@15%)"];

function getColumnSum(data, key) {
  return data.reduce((acc, row) => {
    const num = Number(row[key]);
    return acc + (isNaN(num) ? 0 : num);
  }, 0);
}

const contractListColumns = [
  { key: "contractNo", label: "Contract No" },
  { key: "Contract Date", label: "Date", render: formatDate },
  { key: "Status", label: "Status" },
  { key: "Building", label: "Building" },
  { key: "Type", label: "Type" },
  { key: "Units", label: "Units" },
  { key: "Tenant", label: "Tenant" },
  { key: "Rent", label: "Rent", render: formatCurrency },
  { key: "RentVat", label: "VAT", render: formatCurrency },
  { key: "Deposit", label: "Deposit", render: formatCurrency },
  { key: "Service Charge", label: "Service Chg", render: formatCurrency },
  { key: "PeriodFrom", label: "From", render: formatDate },
  { key: "PeriodTo", label: "To", render: formatDate },
  { key: "INVNO", label: "Invoice No" },
  { key: "CURR_STATUS", label: "Approval" },
];

const contractExpiryColumns = [
  { key: "contractNo", label: "Contract No" },
  { key: "Contract Date", label: "Date", render: formatDate },
  { key: "Building", label: "Building" },
  { key: "Type", label: "Type" },
  { key: "Tenant", label: "Tenant" },
  { key: "PeriodTo", label: "Expiry Date", render: formatDate },
  { key: "Rent", label: "Rent", render: formatCurrency },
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

  const [fromDate, setFromDate] = useState("2024-01-01");
  const [toDate, setToDate] = useState("2026-09-01");
  const [buildingFilter, setBuildingFilter] = useState("");
  const [contractNoFilter, setContractNoFilter] = useState("");
  const [contractTypeFilter, setContractTypeFilter] = useState("");
  const [tenantFilter, setTenantFilter] = useState("");
  const [buildings, setBuildings] = useState([]);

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
      const url = `${BASE_URL}/api/CRMSalesReport/${COMPANY_CODE}/${activeItemConfig.apiMode}/${fromDate}/${toDate}/-/-`;
      const res = await axios.get(url);
      setData(Array.isArray(res.data) ? res.data : []);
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

    const matchesStatus =
      status === "All" ||
      (status === "Active" && row.Status?.toLowerCase() === "active") ||
      (status === "Expired" && row.Status?.toLowerCase() === "expired") ||
      (status === "Expiring" &&
        row.Status?.toLowerCase()?.includes("expir"));

    const matchesBuilding =
      !buildingFilter ||
      String(row.Building)?.toLowerCase().includes(buildingFilter.toLowerCase());

    const matchesContractNo =
      !contractNoFilter ||
      String(row.contractNo)?.toLowerCase().includes(contractNoFilter.toLowerCase());

    const matchesContractType =
      !contractTypeFilter ||
      String(row.Type)?.toLowerCase() === contractTypeFilter.toLowerCase();

    const matchesTenant =
      !tenantFilter ||
      String(row.Tenant)?.toLowerCase().includes(tenantFilter.toLowerCase());

    return (
      matchesSearch &&
      matchesStatus &&
      matchesBuilding &&
      matchesContractNo &&
      matchesContractType &&
      matchesTenant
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





         
 {/* Property Locations Section 
          <FadeInCard delay={670}>
            <div className="bg-gradient-to-br from-white to-slate-50 border border-indigo-100/80 rounded-2xl p-5 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-1.5 h-5 bg-gradient-to-b from-blue-300 to-indigo-400 rounded-full" />
                    PROPERTY LOCATIONS · LIVE
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">Last updated 09:56</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">TOTAL INVENTORY</span>
                  <span className="text-sm font-bold text-emerald-600 flex items-center gap-1">
                    <TrendingUp size={14} />
                    120 Properties
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="bg-indigo-50/50 rounded-xl p-3 border border-indigo-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">For Sale</span>
                    <span className="text-sm font-bold text-slate-900">85</span>
                  </div>
                </div>
                <div className="bg-indigo-50/50 rounded-xl p-3 border border-indigo-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">For Rent</span>
                    <span className="text-sm font-bold text-slate-900">35</span>
                  </div>
                </div>
                <div className="bg-indigo-50/50 rounded-xl p-3 border border-indigo-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">Avg Days on Market</span>
                    <span className="text-sm font-bold text-slate-900">24</span>
                  </div>
                </div>
                <div className="bg-indigo-50/50 rounded-xl p-3 border border-indigo-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">Total Sq Ft</span>
                    <span className="text-sm font-bold text-slate-900">185K</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-4">
                <button className={`time-btn px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${selectedBranch === '1H' ? 'active' : 'bg-indigo-50 text-slate-600 hover:bg-indigo-100'}`}>
                  1H
                </button>
                <button className={`time-btn px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${selectedBranch === '4H' ? 'active' : 'bg-indigo-50 text-slate-600 hover:bg-indigo-100'}`}>
                  4H
                </button>
                <button className={`time-btn px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${selectedBranch === 'TODAY' ? 'active' : 'bg-indigo-50 text-slate-600 hover:bg-indigo-100'}`}>
                  TODAY
                </button>
                <button className={`time-btn px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${selectedBranch === 'ALL' ? 'active' : 'bg-indigo-50 text-slate-600 hover:bg-indigo-100'}`}>
                  ALL
                </button>
                <div className="w-px h-6 bg-slate-200 mx-1" />
                {branches.map((branch) => (
                  <button
                    key={branch.code}
                    className={`branch-btn px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${selectedBranch === branch.code ? 'active' : 'bg-indigo-50 text-slate-600 hover:bg-indigo-100'}`}
                    onClick={() => setSelectedBranch(branch.code)}
                  >
                    <span className={`branch-dot w-1.5 h-1.5 rounded-full ${branch.color}`} />
                    {branch.code}
                  </button>
                ))}
              </div> */}