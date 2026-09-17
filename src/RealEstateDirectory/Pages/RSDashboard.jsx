import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2, Users, TrendingUp,
  ArrowUpRight, ArrowDownRight,
  FileText,
  CheckCircle,
  XCircle,
  AlertTriangle,
  BadgeCheck,
  CalendarPlus,
  DollarSign,
  Wallet,
  BarChart3,
  MapPin,
  Clock,
  Home,
  ArrowRight,
  RefreshCw,
  PieChart,
  Landmark,
  Receipt,
} from "lucide-react";

const AnimatedCounter = ({ value, duration = 1200, prefix = '', suffix = '' }) => {
  const strValue = String(value ?? '0');
  const [display, setDisplay] = useState(strValue);
  useEffect(() => {
    const numericVal = parseFloat(strValue.replace(/[^0-9.-]/g, ''));
    if (isNaN(numericVal)) { setDisplay(strValue); return; }
    let start = 0;
    const step = Math.ceil(numericVal / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= numericVal) { setDisplay(strValue); clearInterval(timer); return; }
      const formatted = numericVal >= 1000 ? start.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : start.toFixed(2);
      setDisplay(strValue.replace(/[0-9,.-]+/, formatted));
    }, 16);
    return () => clearInterval(timer);
  }, [strValue, duration]);
  return <span>{prefix}{display}{suffix}</span>;
};

const FadeInCard = ({ children, delay = 0, className = '' }) => (
  <div
    className={`animate-fadeInUp ${className}`}
    style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
  >
    {children}
  </div>
);

const fmt = (value) => {
  const num = Number(value);
  if (isNaN(num)) return '0.00';
  return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const DonutChart = ({ segments, size = 120, thickness = 18 }) => {
  const total = segments.reduce((s, seg) => s + seg.value, 0);
  if (total === 0) return null;
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  let accumulated = 0;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {segments.map((seg, i) => {
          const pct = seg.value / total;
          const dashLen = pct * circumference;
          const dashOffset = -accumulated * circumference;
          accumulated += pct;
          return (
            <circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={thickness}
              strokeDasharray={`${dashLen} ${circumference - dashLen}`}
              strokeDashoffset={dashOffset}
              className="transition-all duration-1000"
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[9px] font-bold text-slate-400 uppercase">Total</span>
        <span className="text-xs font-extrabold text-slate-700">{fmt(total)}</span>
      </div>
    </div>
  );
};

export default function RSDashboard() {
  const navigate = useNavigate();
  const [hoveredCard, setHoveredCard] = useState(null);
  const [dashboard, setDashboard] = useState();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRSDashboardData();
  }, []);

  const fetchRSDashboardData = async () => {
    try {
      setLoading(true);
      const COMPANY_CODE = localStorage?.getItem("companyCode") || "-";
      let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
        ? JSON.parse(localStorage.getItem("apiPaths"))
        : "-";
      const apiBaseURL = apiPaths_from_local_storage[0]?.API_CONFIG;
      const response = await fetch(`${apiBaseURL}/api/cpayscount/${COMPANY_CODE}/REALESTATEDASHBOARD/-/-`);
      const data = await response.json();
      setDashboard(data[0]);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // ─── TOP-LINE METRICS ────────────────────────────────────────────────
  const toplineMetrics = [
    { label: "TOTAL CONTRACTS", value: Number(dashboard?.TotalContracts || 0), icon: FileText, gradient: "from-blue-200 to-indigo-300" },
    { label: "ACTIVE", value: Number(dashboard?.ActiveContracts || 0), icon: CheckCircle, gradient: "from-emerald-200 to-green-300" },
    { label: "EXPIRED", value: Number(dashboard?.ExpiredContracts || 0), icon: XCircle, gradient: "from-rose-200 to-red-300" },
    { label: "EXPIRING 30 DAYS", value: Number(dashboard?.Expiring30Days || 0), icon: AlertTriangle, gradient: "from-amber-200 to-orange-300" },
    { label: "APPROVED", value: Number(dashboard?.ApprovedContracts || 0), icon: BadgeCheck, gradient: "from-violet-200 to-purple-300" },
    { label: "TOTAL TENANTS", value: Number(dashboard?.TotalTenants || 0), icon: Users, gradient: "from-cyan-200 to-blue-300" },
    { label: "BUILDINGS", value: Number(dashboard?.TotalBuildings || 0), icon: Building2, gradient: "from-indigo-200 to-violet-300" },
    { label: "UPCOMING", value: Number(dashboard?.UpcomingContracts || 0), icon: CalendarPlus, gradient: "from-teal-200 to-emerald-300" },
  ];

  // ─── FINANCIAL METRICS ──────────────────────────────────────────────
  const totalRent = Number(dashboard?.TotalRent || 0);
  const totalRentVat = Number(dashboard?.TotalRentVat || 0);
  const totalCommission = Number(dashboard?.TotalCommission || 0);
  const totalDeposit = Number(dashboard?.TotalDeposit || 0);
  const totalRevenue = totalRent + totalRentVat + totalCommission + totalDeposit;

  const financialCards = [
    { label: "TOTAL RENT", value: totalRent, icon: Home, color: "text-blue-600", bg: "from-blue-50 to-indigo-50", borderColor: "border-blue-200" },
    { label: "RENT VAT", value: totalRentVat, icon: Receipt, color: "text-violet-600", bg: "from-violet-50 to-purple-50", borderColor: "border-violet-200" },
    { label: "COMMISSION", value: totalCommission, icon: Wallet, color: "text-emerald-600", bg: "from-emerald-50 to-green-50", borderColor: "border-emerald-200" },
    { label: "DEPOSITS HELD", value: totalDeposit, icon: Landmark, color: "text-amber-600", bg: "from-amber-50 to-orange-50", borderColor: "border-amber-200" },
  ];

  // ─── REVENUE BREAKDOWN SEGMENTS ─────────────────────────────────────
  const revenueSegments = [
    { label: 'Rent', value: totalRent, color: '#6366f1' },
    { label: 'Rent VAT', value: totalRentVat, color: '#8b5cf6' },
    { label: 'Commission', value: totalCommission, color: '#10b981' },
    { label: 'Deposit', value: totalDeposit, color: '#f59e0b' },
  ].filter(s => s.value > 0);

  // ─── CONTRACT STATUS DISTRIBUTION ───────────────────────────────────
  const contractStatusData = [
    { label: 'Active', value: Number(dashboard?.ActiveContracts || 0), color: 'from-emerald-400 to-emerald-500', bg: 'bg-emerald-50', dot: 'bg-emerald-500' },
    { label: 'Expiring 30d', value: Number(dashboard?.Expiring30Days || 0), color: 'from-amber-400 to-orange-500', bg: 'bg-amber-50', dot: 'bg-amber-500' },
    { label: 'Expired', value: Number(dashboard?.ExpiredContracts || 0), color: 'from-rose-400 to-red-500', bg: 'bg-rose-50', dot: 'bg-rose-500' },
    { label: 'Approved', value: Number(dashboard?.ApprovedContracts || 0), color: 'from-violet-400 to-purple-500', bg: 'bg-violet-50', dot: 'bg-violet-500' },
    { label: 'Upcoming', value: Number(dashboard?.UpcomingContracts || 0), color: 'from-cyan-400 to-blue-500', bg: 'bg-cyan-50', dot: 'bg-cyan-500' },
  ];
  const maxContractVal = Math.max(...contractStatusData.map(d => d.value), 1);
  const occupancyRate = dashboard?.TotalContracts > 0
    ? Math.round((dashboard.ActiveContracts / dashboard.TotalContracts) * 100)
    : 0;

  // ─── QUICK NAVIGATION ───────────────────────────────────────────────
  const quickActions = [
    { label: 'Contracts', icon: FileText, path: '/real-estate/tenancy-contract-register', color: 'from-blue-400 to-indigo-500' },
    { label: 'Units', icon: Home, path: '/real-estate/rental-units-dashboard', color: 'from-emerald-400 to-green-500' },
    { label: 'Receipts', icon: Receipt, path: '/real-estate/receipt-view-re', color: 'from-violet-400 to-purple-500' },
    { label: 'Reports', icon: BarChart3, path: '/real-estate/contract-analysis', color: 'from-amber-400 to-orange-500' },
    { label: 'Tenants', icon: Users, path: '/real-estate/tenant-register', color: 'from-cyan-400 to-blue-500' },
    { label: 'Buildings', icon: Building2, path: '/real-estate/building-register', color: 'from-rose-400 to-pink-500' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/20 text-slate-800 font-sans antialiased flex">
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse-soft {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease-out forwards;
        }
        .animate-pulse-soft {
          animation: pulse-soft 2s ease-in-out infinite;
        }
        .card-hover-lift {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .card-hover-lift:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 40px -12px rgba(0, 0, 0, 0.12);
        }
        .chart-bar {
          transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .chart-bar:hover {
          transform: scaleY(1.1) translateY(-2px);
          opacity: 0.9;
        }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        .donut-segment { transition: all 1s ease-out; }
      `}</style>

      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto">

          {/* ─── HEADER ──────────────────────────────────────────────── */}
          <FadeInCard delay={0}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-slate-700 via-slate-500 to-indigo-600 bg-clip-text text-transparent">
                  <span className="text-2xl font-medium text-slate-900 ml-2">Real Estate Dashboard</span>
                </h1>
                <p className="text-xs text-slate-400 mt-1 ml-2">Overview of contracts, revenue, and portfolio performance</p>
              </div>
              <button
                onClick={fetchRSDashboardData}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:border-indigo-300 hover:text-indigo-600 hover:shadow-md transition-all duration-300"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>
          </FadeInCard>

          {/* ─── TOP-LINE METRICS ────────────────────────────────────── */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
            {toplineMetrics.map((metric, idx) => {
              const Icon = metric.icon;
              return (
                <FadeInCard key={idx} delay={50 + idx * 30}>
                  <div
                    className="bg-gradient-to-br from-white to-slate-50 border border-indigo-100/80 rounded-xl p-3 shadow-sm card-hover-lift overflow-hidden relative group"
                    onMouseEnter={() => setHoveredCard(`topline-${idx}`)}
                    onMouseLeave={() => setHoveredCard(null)}
                  >
                    <div className={`absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r ${metric.gradient}`} />
                    <div className="relative z-10">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-wider truncate">{metric.label}</p>
                          <p className="text-sm font-extrabold text-slate-900 truncate mt-0.5">
                            <AnimatedCounter value={metric.value} duration={800} />
                          </p>
                        </div>
                        <div className={`p-1.5 bg-gradient-to-br ${metric.gradient} rounded-lg shrink-0 ml-1`}>
                          <Icon size={12} className="text-indigo-800" />
                        </div>
                      </div>
                    </div>
                  </div>
                </FadeInCard>
              );
            })}
          </div>

          {/* ─── FINANCIAL PERFORMANCE + REVENUE BREAKDOWN ───────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
            {/* 4 Financial Cards */}
            <div className="lg:col-span-3 grid grid-cols-2 gap-3">
              {financialCards.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <FadeInCard key={idx} delay={350 + idx * 60}>
                    <div className={`bg-gradient-to-br ${card.bg} border ${card.borderColor} rounded-2xl p-4 shadow-sm card-hover-lift`}>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{card.label}</p>
                        <div className={`p-1.5 bg-white/60 rounded-lg`}>
                          <Icon size={14} className={card.color} />
                        </div>
                      </div>
                      <p className="text-xl font-extrabold text-slate-800">
                        <AnimatedCounter value={card.value} duration={900} />
                      </p>
                    </div>
                  </FadeInCard>
                );
              })}
            </div>

            {/* Revenue Breakdown Donut */}
            <FadeInCard delay={600} className="lg:col-span-2">
              <div className="bg-gradient-to-br from-white to-slate-50 border border-indigo-100/80 rounded-2xl p-5 shadow-sm h-full">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-5 bg-gradient-to-b from-indigo-300 to-violet-400 rounded-full" />
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Revenue Breakdown</h3>
                </div>
                <div className="flex items-center gap-6">
                  <DonutChart segments={revenueSegments} size={110} thickness={16} />
                  <div className="flex-1 space-y-2">
                    {revenueSegments.map((seg, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
                          <span className="text-[10px] font-semibold text-slate-500">{seg.label}</span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-700">{fmt(seg.value)}</span>
                      </div>
                    ))}
                    <div className="border-t border-slate-200 pt-1.5 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-600">TOTAL</span>
                      <span className="text-[10px] font-extrabold text-indigo-600">{fmt(totalRevenue)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </FadeInCard>
          </div>

          {/* ─── OCCUPANCY + TARGET + QUICK ACTIONS ──────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Occupancy Rate */}
            <FadeInCard delay={650}>
              <div className="bg-gradient-to-br from-white to-slate-50 border border-indigo-100/80 rounded-2xl p-5 shadow-sm h-full">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-5 bg-gradient-to-b from-emerald-300 to-green-400 rounded-full" />
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Occupancy Overview</h3>
                </div>
                <div className="flex items-center gap-5">
                  {/* Circular progress */}
                  <div className="relative" style={{ width: 90, height: 90 }}>
                    <svg width={90} height={90} className="-rotate-90">
                      <circle cx={45} cy={45} r={38} fill="none" stroke="#e2e8f0" strokeWidth={7} />
                      <circle
                        cx={45} cy={45} r={38} fill="none"
                        stroke={occupancyRate >= 80 ? '#10b981' : occupancyRate >= 50 ? '#f59e0b' : '#ef4444'}
                        strokeWidth={7}
                        strokeDasharray={`${(occupancyRate / 100) * 238.76} ${238.76}`}
                        strokeLinecap="round"
                        className="transition-all duration-1000"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-lg font-extrabold text-slate-800">{occupancyRate}%</span>
                      <span className="text-[7px] font-bold text-slate-400 uppercase">Occupied</span>
                    </div>
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span className="text-[10px] font-semibold text-slate-500">Active</span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-700">{dashboard?.ActiveContracts || 0}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-amber-500" />
                        <span className="text-[10px] font-semibold text-slate-500">Expiring Soon</span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-700">{dashboard?.Expiring30Days || 0}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-rose-500" />
                        <span className="text-[10px] font-semibold text-slate-500">Expired</span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-700">{dashboard?.ExpiredContracts || 0}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-violet-500" />
                        <span className="text-[10px] font-semibold text-slate-500">Pending Approval</span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-700">{dashboard?.ApprovedContracts || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            </FadeInCard>

            {/* Target vs Actual */}
            <FadeInCard delay={710}>
              <div className="bg-gradient-to-br from-white to-slate-50 border border-indigo-100/80 rounded-2xl p-5 shadow-sm h-full">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-5 bg-gradient-to-b from-amber-300 to-orange-400 rounded-full" />
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Target vs Actual</h3>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-semibold text-slate-500">Monthly Target</span>
                      <span className="text-[10px] font-bold text-slate-700">{fmt(dashboard?.TargetVsActual || 0)}</span>
                    </div>
                    <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-1000"
                        style={{ width: `${Math.min(100, 75)}%` }}
                      />
                    </div>
                  </div>
                  <div className="border-t border-slate-100 pt-3">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Sales Forecast</p>
                    <p className="text-lg font-extrabold text-emerald-600">
                      <AnimatedCounter value={dashboard?.SalesForecast || 0} duration={900} />
                    </p>
                    <p className="text-[10px] font-medium text-slate-500 mt-1">{dashboard?.TargetVsActualChange || 'Annual projection'}</p>
                  </div>
                  <div className="border-t border-slate-100 pt-3">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Buildings</p>
                    <div className="flex items-center gap-2">
                      <Building2 size={16} className="text-indigo-500" />
                      <span className="text-lg font-extrabold text-slate-800">{dashboard?.TotalBuildings || 0}</span>
                      <span className="text-[10px] font-medium text-slate-500">properties in portfolio</span>
                    </div>
                  </div>
                </div>
              </div>
            </FadeInCard>

            {/* Quick Actions */}
            <FadeInCard delay={770}>
              <div className="bg-gradient-to-br from-white to-slate-50 border border-indigo-100/80 rounded-2xl p-5 shadow-sm h-full">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-5 bg-gradient-to-b from-cyan-300 to-blue-400 rounded-full" />
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Quick Actions</h3>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {quickActions.map((action, idx) => {
                    const Icon = action.icon;
                    return (
                      <button
                        key={idx}
                        onClick={() => navigate(action.path)}
                        className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white border border-slate-100 hover:border-indigo-200 hover:shadow-md transition-all duration-200 group"
                      >
                        <div className={`p-2 bg-gradient-to-br ${action.color} rounded-lg group-hover:scale-110 transition-transform`}>
                          <Icon size={14} className="text-white" />
                        </div>
                        <span className="text-[9px] font-bold text-slate-600 uppercase tracking-wider">{action.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </FadeInCard>
          </div>

          {/* ─── CONTRACT STATUS DISTRIBUTION ────────────────────────── */}
          <FadeInCard delay={830}>
            <div className="bg-gradient-to-br from-white to-slate-50 border border-indigo-100/80 rounded-2xl p-5 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-1.5 h-5 bg-gradient-to-b from-blue-300 to-indigo-400 rounded-full" />
                    CONTRACT STATUS DISTRIBUTION
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">Overview of all contracts by status</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">TOTAL</span>
                  <span className="text-sm font-bold text-indigo-600">
                    <AnimatedCounter value={dashboard?.TotalContracts || 0} />
                  </span>
                </div>
              </div>

              {/* Summary Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-5">
                {contractStatusData.map((item, i) => (
                  <div key={i} className={`${item.bg} rounded-xl p-3 border border-indigo-100/60`}>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">{item.label}</span>
                      <span className="text-sm font-extrabold text-slate-900">{item.value}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Horizontal Bar Chart */}
              <div className="space-y-3">
                {contractStatusData.map((item, i) => {
                  const pct = maxContractVal > 0 ? (item.value / maxContractVal) * 100 : 0;
                  return (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-[11px] font-bold text-slate-500 w-24 shrink-0 text-right">{item.label}</span>
                      <div className="flex-1 h-7 bg-indigo-50 rounded-lg overflow-hidden relative">
                        <div
                          className={`h-full bg-gradient-to-r ${item.color} rounded-lg transition-all duration-1000 ease-out flex items-center justify-end pr-2`}
                          style={{ width: `${Math.max(pct, 4)}%` }}
                        >
                          <span className="text-[11px] font-bold text-white drop-shadow-sm">{item.value}</span>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-slate-400 w-10 text-right">
                        {dashboard?.TotalContracts > 0
                          ? Math.round((item.value / dashboard.TotalContracts) * 100)
                          : 0}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </FadeInCard>

        </main>
      </div>
    </div>
  );
}
