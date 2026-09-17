import React, { useMemo, useState, useEffect } from "react";
import axios from "axios";
import {
  Building2,
  CalendarDays,
  ChevronDown,
  Home,
  Clock3,
  DollarSign,
  BarChart3,
  RefreshCw,
  Loader2,
  AlertCircle,
} from "lucide-react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
  Legend,
} from "recharts";

const VacancyLossAnalysis = () => {
  const [fromDate, setFromDate] = useState("2026-01-01");
  const [toDate, setToDate] = useState("2026-12-31");
  const [selectedBuilding, setSelectedBuilding] = useState("All Buildings");
  const [selectedPropertyType, setSelectedPropertyType] = useState("All Types");
  const [selectedUnitType, setSelectedUnitType] = useState("All Unit Types");

  const [vacancyData, setVacancyData] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ---------------------------------------------------------------------------
  // FETCH DATA
  // ---------------------------------------------------------------------------

  useEffect(() => {
    fetchVacancyData();
    fetchBuildings();
  }, []);

  const fetchVacancyData = async () => {
    setLoading(true);
    setError(null);
    try {
      const apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
      const COMPANY_CODE = localStorage.getItem("companyCode") || "-";
      const BASE_URL = apiPaths[0]?.API_CONFIG;
      const url = `${BASE_URL}/api/CRMSalesReport/${COMPANY_CODE}/VACANCYLOSS/${fromDate}/${toDate}/-/-`;
      const response = await axios.get(url);
      setVacancyData(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Error fetching vacancy data:", err);
      setError("Failed to load vacancy loss data. Please try again.");
      setVacancyData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchBuildings = async () => {
    try {
      const apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
      const COMPANY_CODE = localStorage.getItem("companyCode") || "-";
      const url = `${apiPaths[0]?.API_CONFIG}/api/CRMTaskMainListFilter/${COMPANY_CODE}/BUILDING/-/-/-/-/-/1900-01-01/1900-01-01/-/-/-`;
      const response = await axios.get(url);
      setBuildings(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Error fetching buildings:", err);
    }
  };

  const getBuildingName = (buildingId) => {
    const building = buildings.find((b) => b.BuildingID === buildingId || b.BuildingCode === String(buildingId));
    return building?.BuildingName || String(buildingId);
  };

  // ---------------------------------------------------------------------------
  // NORMALIZE DATA
  // ---------------------------------------------------------------------------

  const vacancyDetails = useMemo(() => {
    return vacancyData.map((item) => ({
      unitId: item["Unit ID"] || 0,
      unitNo: item["Unit No"] || "-",
      unitName: item["Unit Name"] || "-",
      buildingId: item["Building ID"] || item["Building"] || 0,
      building: getBuildingName(item["Building ID"] || item["Building"]),
      unitType: item["Unit Type"] || "-",
      propertyType: item["Property Type"] || "-",
      monthlyRent: Number(item["Monthly Rent"]) || 0,
      annualRent: Number(item["Annual Rent"]) || 0,
      availabilityDate: item["Availability Date"] ? item["Availability Date"].split("T")[0] : "-",
      vacantSince: item["Vacant Since"] ? item["Vacant Since"].split("T")[0] : "-",
      vacancyDays: Number(item["Vacancy Days"]) || 0,
      estimatedLoss: Number(item["Estimated Lost Rent (Annual)"]) || 0,
      unitStatus: item["Unit Status"] || "-",
      remarks: item["Remarks"] || "",
      vacantFlag: item["Vacant Flag"] || 0,
      occupiedFlag: item["Occupied Flag"] || 0,
    }));
  }, [vacancyData, buildings]);

  // ---------------------------------------------------------------------------
  // DYNAMIC FILTER OPTIONS
  // ---------------------------------------------------------------------------

  const buildingOptions = useMemo(() => {
    const names = [...new Set(vacancyDetails.map((d) => d.building))].filter(Boolean);
    return ["All Buildings", ...names.sort()];
  }, [vacancyDetails]);

  const propertyTypeOptions = useMemo(() => {
    const types = [...new Set(vacancyDetails.map((d) => d.propertyType))].filter((t) => t !== "-");
    return ["All Types", ...types.sort()];
  }, [vacancyDetails]);

  const unitTypeOptions = useMemo(() => {
    const types = [...new Set(vacancyDetails.map((d) => d.unitType))].filter((t) => t !== "-");
    return ["All Unit Types", ...types.sort()];
  }, [vacancyDetails]);

  // ---------------------------------------------------------------------------
  // FILTER
  // ---------------------------------------------------------------------------

  const filteredDetails = useMemo(() => {
    return vacancyDetails.filter((item) => {
      const buildingMatch = selectedBuilding === "All Buildings" || item.building === selectedBuilding;
      const propertyMatch = selectedPropertyType === "All Types" || item.propertyType === selectedPropertyType;
      const unitTypeMatch = selectedUnitType === "All Unit Types" || item.unitType === selectedUnitType;
      return buildingMatch && propertyMatch && unitTypeMatch;
    });
  }, [vacancyDetails, selectedBuilding, selectedPropertyType, selectedUnitType]);

  // ---------------------------------------------------------------------------
  // KPI CALCULATIONS
  // ---------------------------------------------------------------------------

  const totalUnits = vacancyDetails.length;
  const vacantUnits = filteredDetails.filter((d) => d.vacantFlag === 1).length;
  const occupiedUnits = filteredDetails.filter((d) => d.occupiedFlag === 1).length;
  const vacancyRate = totalUnits > 0 ? ((vacantUnits / totalUnits) * 100).toFixed(1) : "0.0";
  const occupancyRate = totalUnits > 0 ? ((occupiedUnits / totalUnits) * 100).toFixed(1) : "0.0";
  const annualLostRent = filteredDetails.reduce((sum, item) => sum + item.estimatedLoss, 0);
  const averageVacancyDays = filteredDetails.length > 0
    ? Math.round(filteredDetails.filter((d) => d.vacancyDays > 0).reduce((sum, item) => sum + item.vacancyDays, 0) / Math.max(filteredDetails.filter((d) => d.vacancyDays > 0).length, 1))
    : 0;

  // ---------------------------------------------------------------------------
  // CHART DATA - computed from real data
  // ---------------------------------------------------------------------------

  const unitStatusData = useMemo(() => [
    { name: "Occupied", value: occupiedUnits },
    { name: "Vacant", value: vacantUnits },
  ], [occupiedUnits, vacantUnits]);

  const buildingLossData = useMemo(() => {
    const map = {};
    filteredDetails.forEach((item) => {
      if (!map[item.building]) map[item.building] = { building: item.building, units: 0, loss: 0 };
      map[item.building].units += 1;
      map[item.building].loss += item.estimatedLoss;
    });
    return Object.values(map).sort((a, b) => b.loss - a.loss);
  }, [filteredDetails]);

  const unitTypeLossData = useMemo(() => {
    const map = {};
    filteredDetails.forEach((item) => {
      const key = item.unitType || "Unknown";
      if (!map[key]) map[key] = { type: key, loss: 0 };
      map[key].loss += item.estimatedLoss;
    });
    return Object.values(map).sort((a, b) => b.loss - a.loss);
  }, [filteredDetails]);

  const vacancyTrendData = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const year = new Date().getFullYear();
    return months.map((m, i) => {
      const monthVacant = filteredDetails.filter((d) => {
        if (!d.vacantSince || d.vacantSince === "-") return false;
        const dt = new Date(d.vacantSince);
        return dt.getMonth() <= i && d.vacancyDays > 0;
      }).length;
      return { month: `${m}-${String(year).slice(2)}`, vacant: monthVacant };
    });
  }, [filteredDetails]);

  // ---------------------------------------------------------------------------
  // HELPERS
  // ---------------------------------------------------------------------------

  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "AED", maximumFractionDigits: 0 }).format(value);

  const formatNumber = (value) => new Intl.NumberFormat("en-US").format(value);

  const COLORS = ["#6366f1", "#f59e0b"];

  // ---------------------------------------------------------------------------
  // LOADING / ERROR
  // ---------------------------------------------------------------------------

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/20">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-500">Loading vacancy loss data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/20">
        <div className="text-center max-w-sm mx-auto p-8 bg-white rounded-2xl border border-indigo-100/80 shadow-sm">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800 mb-2">Failed to Load Data</h3>
          <p className="text-xs text-slate-500 mb-4">{error}</p>
          <button onClick={fetchVacancyData} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-all">
            Retry
          </button>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // UI
  // ---------------------------------------------------------------------------

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/20 text-slate-800 font-sans antialiased">
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeInUp { animation: fadeInUp 0.6s ease-out forwards; }
        .card-hover-lift { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        .card-hover-lift:hover { transform: translateY(-2px); box-shadow: 0 12px 24px -8px rgba(0,0,0,0.1); }
      `}</style>

      <div className="max-w-[1600px] mx-auto p-6 lg:p-8 space-y-6">

        {/* HEADER */}
        <div className="animate-fadeInUp" style={{ animationDelay: '0ms', animationFillMode: 'both' }}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-slate-700 via-slate-500 to-indigo-600 bg-clip-text text-transparent">
                <span className="text-2xl font-medium text-slate-900 ml-2">Vacancy Loss Analysis Report</span>
              </h1>
              <p className="text-xs text-slate-400 mt-1 ml-2">Identify Unoccupied Units | Measure Lost Rental Income | Improve Occupancy</p>
            </div>
            <button onClick={fetchVacancyData} className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:border-indigo-300 hover:text-indigo-600 hover:shadow-md transition-all duration-300">
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>

        {/* FILTERS */}
        <div className="animate-fadeInUp bg-gradient-to-br from-white to-slate-50 border border-indigo-100/80 rounded-2xl p-4 shadow-sm" style={{ animationDelay: '50ms', animationFillMode: 'both' }}>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-1.5 h-5 bg-gradient-to-b from-indigo-300 to-violet-400 rounded-full" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Filters</h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Date From</label>
              <div className="relative">
                <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)}
                  className="w-full h-9 px-2.5 pr-8 border border-indigo-200 rounded-xl text-xs text-slate-700 bg-white focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
                <CalendarDays size={13} className="absolute right-2.5 top-2.5 text-indigo-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Date To</label>
              <div className="relative">
                <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)}
                  className="w-full h-9 px-2.5 pr-8 border border-indigo-200 rounded-xl text-xs text-slate-700 bg-white focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
                <CalendarDays size={13} className="absolute right-2.5 top-2.5 text-indigo-400 pointer-events-none" />
              </div>
            </div>
            <FilterSelect label="Building" value={selectedBuilding} onChange={setSelectedBuilding} options={buildingOptions} />
            <FilterSelect label="Property Type" value={selectedPropertyType} onChange={setSelectedPropertyType} options={propertyTypeOptions} />
            <div className="col-span-2 sm:col-span-4 xl:col-span-1">
              <FilterSelect label="Unit Type" value={selectedUnitType} onChange={setSelectedUnitType} options={unitTypeOptions} />
            </div>
          </div>
          <div className="mt-3 flex justify-end">
            <button onClick={fetchVacancyData} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-all shadow-sm">
              Apply Filters
            </button>
          </div>
        </div>

        {/* KPI CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="animate-fadeInUp" style={{ animationDelay: '100ms', animationFillMode: 'both' }}>
            <KpiCard title="Total Units" value={formatNumber(totalUnits)} subtitle="Portfolio total" icon={<Home size={20} />} gradient="from-indigo-500 to-violet-500" />
          </div>
          <div className="animate-fadeInUp" style={{ animationDelay: '150ms', animationFillMode: 'both' }}>
            <KpiCard title="Vacant Units" value={formatNumber(vacantUnits)} subtitle={`${vacancyRate}% vacancy rate`} icon={<Clock3 size={20} />} gradient="from-amber-400 to-orange-500" />
          </div>
          <div className="animate-fadeInUp" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>
            <KpiCard title="Annual Lost Rent" value={formatCurrency(annualLostRent)} subtitle={`${vacantUnits} vacant units`} icon={<DollarSign size={20} />} gradient="from-rose-400 to-red-500" />
          </div>
          <div className="animate-fadeInUp" style={{ animationDelay: '250ms', animationFillMode: 'both' }}>
            <KpiCard title="Avg Vacancy Days" value={`${averageVacancyDays} days`} subtitle="From availability to now" icon={<CalendarDays size={20} />} gradient="from-violet-400 to-purple-500" />
          </div>
          <div className="animate-fadeInUp" style={{ animationDelay: '300ms', animationFillMode: 'both' }}>
            <KpiCard title="Occupied Units" value={formatNumber(occupiedUnits)} subtitle={`${occupancyRate}% occupancy`} icon={<BarChart3 size={20} />} gradient="from-emerald-400 to-green-500" />
          </div>
        </div>

        {/* CHARTS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-3">
          <div className="animate-fadeInUp" style={{ animationDelay: '350ms', animationFillMode: 'both' }}>
            <ChartCard title="Unit Status Distribution">
              <div className="h-[260px] relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={unitStatusData} cx="43%" cy="50%" innerRadius={58} outerRadius={88} paddingAngle={2} dataKey="value">
                      {unitStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value} units`, "Count"]} />
                    <Legend verticalAlign="middle" align="right" layout="vertical" iconType="circle" wrapperStyle={{ fontSize: "11px" }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute left-[43%] top-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                  <div className="text-xl font-bold text-slate-800">{totalUnits}</div>
                  <div className="text-[10px] text-slate-400 font-semibold">Total</div>
                </div>
              </div>
            </ChartCard>
          </div>

          <div className="animate-fadeInUp" style={{ animationDelay: '400ms', animationFillMode: 'both' }}>
            <ChartCard title="Vacancy Loss by Building">
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={buildingLossData} margin={{ top: 15, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="building" tick={{ fontSize: 10, fill: "#475569" }} />
                    <YAxis tick={{ fontSize: 10, fill: "#475569" }} />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Bar dataKey="loss" fill="#6366f1" radius={[4, 4, 0, 0]} label={{ position: "top", fontSize: 10, fill: "#475569", formatter: (v) => `${v.toLocaleString()}` }} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          <div className="animate-fadeInUp" style={{ animationDelay: '450ms', animationFillMode: 'both' }}>
            <ChartCard title="Vacancy Loss by Unit Type">
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart layout="vertical" data={unitTypeLossData} margin={{ top: 5, right: 35, left: 15, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                    <XAxis type="number" tick={{ fontSize: 10 }} />
                    <YAxis dataKey="type" type="category" width={75} tick={{ fontSize: 11, fill: "#475569" }} />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Bar dataKey="loss" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={22} label={{ position: "right", fontSize: 10, fill: "#475569", formatter: (v) => `${v.toLocaleString()}` }} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          <div className="animate-fadeInUp" style={{ animationDelay: '500ms', animationFillMode: 'both' }}>
            <ChartCard title="Vacancy Trend (Monthly)">
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={vacancyTrendData} margin={{ top: 10, right: 5, left: -20, bottom: 5 }}>
                    <defs>
                      <linearGradient id="vacancyGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="month" angle={-35} textAnchor="end" height={45} tick={{ fontSize: 9 }} />
                    <YAxis domain={[0, 'auto']} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="vacant" stroke="#6366f1" strokeWidth={2} fill="url(#vacancyGradient)" dot={{ r: 3, fill: "#6366f1" }} activeDot={{ r: 5 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>
        </div>

        {/* DETAILS TABLE */}
        <div className="animate-fadeInUp bg-gradient-to-br from-white to-slate-50 border border-indigo-100/80 rounded-2xl shadow-sm overflow-hidden" style={{ animationDelay: '550ms', animationFillMode: 'both' }}>
          <div className="px-5 py-3 border-b border-indigo-100/80 flex items-center gap-2">
            <span className="w-1.5 h-5 bg-gradient-to-b from-indigo-300 to-violet-400 rounded-full" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Vacancy Loss Details</h3>
            <span className="ml-auto text-[10px] font-semibold text-slate-400">{filteredDetails.length} records</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1200px] text-xs">
              <thead>
                <tr className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white">
                  <TableHeader>Unit ID</TableHeader>
                  <TableHeader>Unit No</TableHeader>
                  <TableHeader>Unit Name</TableHeader>
                  <TableHeader>Building</TableHeader>
                  <TableHeader>Unit Type</TableHeader>
                  <TableHeader>Property Type</TableHeader>
                  <TableHeader>Monthly Rent</TableHeader>
                  <TableHeader>Annual Rent</TableHeader>
                  <TableHeader>Available From</TableHeader>
                  <TableHeader>Vacant Since</TableHeader>
                  <TableHeader>Days Vacant</TableHeader>
                  <TableHeader>Est. Loss (Annual)</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader>Remarks</TableHeader>
                </tr>
              </thead>
              <tbody>
                {filteredDetails.length === 0 ? (
                  <tr>
                    <td colSpan={14} className="px-5 py-12 text-center text-sm text-slate-400">
                      No vacancy loss records found for the selected filters.
                    </td>
                  </tr>
                ) : (
                  filteredDetails.map((item) => (
                    <tr key={item.unitId} className="border-b border-slate-100 hover:bg-indigo-50/30 transition-colors">
                      <TableCell>{item.unitId}</TableCell>
                      <TableCell>{item.unitNo}</TableCell>
                      <TableCell>{item.unitName}</TableCell>
                      <TableCell>{item.building}</TableCell>
                      <TableCell>{item.unitType}</TableCell>
                      <TableCell>{item.propertyType}</TableCell>
                      <TableCell>{formatCurrency(item.monthlyRent)}</TableCell>
                      <TableCell>{formatCurrency(item.annualRent)}</TableCell>
                      <TableCell>{item.availabilityDate}</TableCell>
                      <TableCell>{item.vacantSince}</TableCell>
                      <TableCell>{item.vacancyDays}</TableCell>
                      <TableCell className="font-semibold text-rose-600">{formatCurrency(item.estimatedLoss)}</TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${item.unitStatus === 'Vacant' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                          {item.unitStatus}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-[190px]">{item.remarks}</TableCell>
                    </tr>
                  ))
                )}
                {filteredDetails.length > 0 && (
                  <tr className="bg-indigo-50/50 font-bold text-slate-800">
                    <TableCell>Total ({filteredDetails.length} units)</TableCell>
                    <TableCell>–</TableCell>
                    <TableCell>–</TableCell>
                    <TableCell>–</TableCell>
                    <TableCell>–</TableCell>
                    <TableCell>–</TableCell>
                    <TableCell>{formatCurrency(filteredDetails.reduce((s, i) => s + i.monthlyRent, 0))}</TableCell>
                    <TableCell>{formatCurrency(filteredDetails.reduce((s, i) => s + i.annualRent, 0))}</TableCell>
                    <TableCell>–</TableCell>
                    <TableCell>–</TableCell>
                    <TableCell>{filteredDetails.reduce((s, i) => s + i.vacancyDays, 0)}</TableCell>
                    <TableCell className="text-rose-600">{formatCurrency(filteredDetails.reduce((s, i) => s + i.estimatedLoss, 0))}</TableCell>
                    <TableCell>–</TableCell>
                    <TableCell>–</TableCell>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* INSIGHTS + ACTIONS */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-3 animate-fadeInUp bg-gradient-to-br from-white to-slate-50 border border-indigo-100/80 rounded-2xl shadow-sm" style={{ animationDelay: '600ms', animationFillMode: 'both' }}>
            <div className="flex items-center gap-2 px-5 py-3 border-b border-indigo-100/80">
              <span className="w-1.5 h-5 bg-gradient-to-b from-amber-300 to-orange-400 rounded-full" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Key Insights</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-indigo-100/60">
              <Insight value={vacantUnits} label="Units vacant" description={`${vacancyRate}% of total portfolio`} />
              <Insight value={formatCurrency(annualLostRent)} label="Annual rental loss" description="Based on current rent" />
              <Insight value={buildingLossData[0]?.building || "-"} label="Highest contributor" description={`${buildingLossData[0]?.units || 0} units`} />
              <Insight value={unitTypeLossData[0]?.type || "-"} label="Most affected type" description={formatCurrency(unitTypeLossData[0]?.loss || 0)} />
            </div>
          </div>

          <div className="lg:col-span-2 animate-fadeInUp bg-gradient-to-br from-white to-slate-50 border border-indigo-100/80 rounded-2xl shadow-sm" style={{ animationDelay: '650ms', animationFillMode: 'both' }}>
            <div className="flex items-center gap-2 px-5 py-3 border-b border-indigo-100/80">
              <span className="w-1.5 h-5 bg-gradient-to-b from-emerald-300 to-green-400 rounded-full" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Recommended Actions</h3>
            </div>
            <div className="p-4">
              <ol className="space-y-2 text-xs text-slate-600 list-decimal pl-4">
                {buildingLossData.length > 0 && (
                  <li>Prioritize marketing for {buildingLossData[0]?.building} ({buildingLossData[0]?.units} vacant units).</li>
                )}
                <li>Review rental pricing for units with longest vacancy duration.</li>
                <li>Accelerate tenant onboarding for long-vacant units.</li>
                <li>Track vacancy trend monthly and set target to reduce below 10%.</li>
              </ol>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

// ============================================================================
// FILTER SELECT
// ============================================================================

const FilterSelect = ({ label, value, onChange, options }) => (
  <div>
    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{label}</label>
    <div className="relative">
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="appearance-none w-full h-9 px-2.5 pr-8 border border-indigo-200 rounded-xl text-xs text-slate-700 bg-white focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 cursor-pointer transition-all">
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
      <ChevronDown size={13} className="absolute right-2.5 top-2.5 text-indigo-400 pointer-events-none" />
    </div>
  </div>
);

// ============================================================================
// KPI CARD
// ============================================================================

const KpiCard = ({ title, value, subtitle, icon, gradient }) => (
  <div className="bg-gradient-to-br from-white to-slate-50 border border-indigo-100/80 rounded-2xl p-4 shadow-sm card-hover-lift relative overflow-hidden">
    <div className={`absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r ${gradient}`} />
    <div className="flex items-start justify-between">
      <div className="min-w-0">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{title}</p>
        <p className="text-xl font-extrabold text-slate-800 mt-0.5">{value}</p>
        <p className="text-[10px] font-semibold text-slate-500 mt-0.5">{subtitle}</p>
      </div>
      <div className={`p-2 bg-gradient-to-br ${gradient} rounded-xl shrink-0`}>
        <span className="text-white">{icon}</span>
      </div>
    </div>
  </div>
);

// ============================================================================
// CHART CARD
// ============================================================================

const ChartCard = ({ title, children }) => (
  <div className="bg-gradient-to-br from-white to-slate-50 border border-indigo-100/80 rounded-2xl shadow-sm overflow-hidden">
    <div className="px-4 py-2.5 border-b border-indigo-100/80 flex items-center gap-2">
      <span className="w-1 h-4 bg-gradient-to-b from-indigo-300 to-violet-400 rounded-full" />
      <h3 className="text-[11px] font-bold text-slate-900 uppercase tracking-widest">{title}</h3>
    </div>
    <div className="px-2 py-1">{children}</div>
  </div>
);

// ============================================================================
// TABLE COMPONENTS
// ============================================================================

const TableHeader = ({ children }) => (
  <th className="px-2.5 py-2.5 text-left font-bold whitespace-nowrap">{children}</th>
);

const TableCell = ({ children, className = "" }) => (
  <td className={`px-2.5 py-2.5 align-middle whitespace-nowrap text-slate-700 ${className}`}>{children}</td>
);

// ============================================================================
// INSIGHT
// ============================================================================

const Insight = ({ value, label, description }) => (
  <div className="px-4 py-4">
    <div className="text-lg font-extrabold text-indigo-600">{value}</div>
    <div className="text-[11px] font-semibold text-slate-700 mt-1">{label}</div>
    <div className="text-[10px] text-slate-400 mt-0.5">{description}</div>
  </div>
);

export default VacancyLossAnalysis;
