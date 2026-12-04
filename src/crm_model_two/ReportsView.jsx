import React, { useMemo, useState, useEffect } from 'react';
import {
  BarChart3,
  Users,
  Trophy,
  Clock,
  TrendingUp,
  MapPin,
  Car,
  Tag,
  AlertCircle,
  Calendar
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { UAE_EMIRATES, CATEGORIES_LIST, SALES_AGENTS } from '../constants';
import { LeadMap } from './LeadMap';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

const TOOLTIP_STYLE = {
  backgroundColor: '#0f172a',
  borderColor: '#334155',
  color: '#fff',
  fontSize: '12px',
  borderRadius: '8px'
};

// True when the screen is narrower than the Tailwind `sm` breakpoint (640px)
function useIsMobile(query = '(max-width: 639px)') {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches
  );

  useEffect(() => {
    const mq = window.matchMedia(query);
    const handler = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [query]);

  return isMobile;
}

// Wraps a chart so it can scroll sideways on phones when it has many categories,
// instead of squashing the labels together. `w-0 min-w-full` stops the chart's
// min-width from stretching the page.
function ChartScroller({ minWidth = 0, height = 256, children }) {
  return (
    <div className="w-0 min-w-full overflow-x-auto overscroll-x-contain">
      <div style={{ minWidth, height }}>{children}</div>
    </div>
  );
}

const shorten = (s, n = 12) => (String(s).length > n ? `${String(s).slice(0, n - 1)}…` : s);

export function ReportsView({ leads }) {
  const isMobile = useIsMobile();

  // Date Filter State
  const [dateRange, setDateRange] = useState('thisMonth');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  // Primary Filtered Leads Memo
  const filteredLeads = useMemo(() => {
    const now = new Date();

    return leads.filter(lead => {
      if (!lead.createdAt) return true;

      const leadDate = new Date(lead.createdAt);

      if (dateRange === 'today') {
        const today = new Date();
        return leadDate.toDateString() === today.toDateString();
      }

      if (dateRange === 'thisMonth') {
        return (
          leadDate.getMonth() === now.getMonth() &&
          leadDate.getFullYear() === now.getFullYear()
        );
      }

      if (dateRange === 'lastMonth') {
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        return (
          leadDate.getMonth() === lastMonth.getMonth() &&
          leadDate.getFullYear() === lastMonth.getFullYear()
        );
      }

      if (dateRange === 'custom') {
        if (!customStartDate && !customEndDate) return true;
        const start = customStartDate ? new Date(customStartDate) : new Date('1970-01-01');
        const end = customEndDate ? new Date(`${customEndDate}T23:59:59`) : new Date();
        return leadDate >= start && leadDate <= end;
      }

      return true;
    });
  }, [leads, dateRange, customStartDate, customEndDate]);

  // Derived Lead Categories from Filtered Leads
  const activeLeads = useMemo(() => filteredLeads.filter(l => l.status === 'active'), [filteredLeads]);
  const wonLeads = useMemo(() => filteredLeads.filter(l => l.status === 'won'), [filteredLeads]);
  const lostLeads = useMemo(() => filteredLeads.filter(l => l.status === 'lost'), [filteredLeads]);

  // Financial Metrics
  const activePipelineAed = useMemo(() => {
    return activeLeads.reduce((acc, l) => acc + (Number(l.budgetAed) || 0), 0);
  }, [activeLeads]);

  const wonPipelineAed = useMemo(() => {
    return wonLeads.reduce((acc, l) => acc + (Number(l.budgetAed) || 0), 0);
  }, [wonLeads]);

  const conversionRate = useMemo(() => {
    const closedTotal = wonLeads.length + lostLeads.length;
    if (closedTotal === 0) return 0;
    return Math.round((wonLeads.length / closedTotal) * 100);
  }, [wonLeads, lostLeads]);

  // Today's due follow-ups
  const todayStr = new Date().toISOString().split('T')[0];

  const dueFollowUpsList = useMemo(() => {
    const list = [];
    filteredLeads.forEach(lead => {
      if (lead.followUps) {
        lead.followUps.forEach(f => {
          if (f.status === 'pending' && f.date <= todayStr) {
            list.push({
              followUp: f,
              lead
            });
          }
        });
      }
    });
    return list;
  }, [filteredLeads, todayStr]);

  // 1. Lead Distribution by SUBCATEGORY (Active vs Won)
  const subCategoryData = useMemo(() => {
    const map = {};

    filteredLeads.forEach(lead => {
      const subCat = lead.vehicleSubCategory || lead.subCategory || 'Other';
      if (!map[subCat]) {
        map[subCat] = { name: subCat, Active: 0, Won: 0, Total: 0 };
      }
      map[subCat].Total += 1;
      if (lead.status === 'active') map[subCat].Active += 1;
      if (lead.status === 'won') map[subCat].Won += 1;
    });

    return Object.values(map).sort((a, b) => b.Total - a.Total);
  }, [filteredLeads]);

  // 2. Demand by MAIN CATEGORY (Volume AED)
  const mainCategoryData = useMemo(() => {
    const map = {};

    // Initialize with default list if defined, or dynamically aggregate
    CATEGORIES_LIST.forEach(cat => {
      map[cat] = { name: cat, volume: 0, count: 0 };
    });

    filteredLeads.forEach(lead => {
      const mainCat = lead.vehicleCategory || lead.mainCategory || lead.category || 'Other';
      if (!map[mainCat]) {
        map[mainCat] = { name: mainCat, volume: 0, count: 0 };
      }
      map[mainCat].count += 1;
      map[mainCat].volume += (Number(lead.budgetAed) || 0);
    });

    return Object.values(map).filter(c => c.count > 0 || c.volume > 0);
  }, [filteredLeads]);

  // 3. Lead Source Breakdown
  const sourceData = useMemo(() => {
    const counts = {};
    filteredLeads.forEach(l => {
      if (l.source) {
        counts[l.source] = (counts[l.source] || 0) + 1;
      }
    });

    return Object.entries(counts).map(([source, count]) => ({
      name: source,
      value: count
    }));
  }, [filteredLeads]);

  // 4. Lost Reason Analytics
  const lostReasonData = useMemo(() => {
    const counts = {};
    lostLeads.forEach(l => {
      const r = l.lostReason || 'Other';
      counts[r] = (counts[r] || 0) + 1;
    });

    return Object.entries(counts).map(([reason, count]) => ({
      name: reason,
      count
    }));
  }, [lostLeads]);

  // 5. Leads Generated per Salesperson
  const salespersonData = useMemo(() => {
    const map = {};

    SALES_AGENTS.forEach(agent => {
      map[agent] = {
        name: agent,
        Total: 0,
        Active: 0,
        Won: 0,
        Lost: 0,
        VolumeAED: 0
      };
    });

    filteredLeads.forEach(lead => {
      const agent = lead.assignedAgent || 'Unassigned';
      if (!map[agent]) {
        map[agent] = {
          name: agent,
          Total: 0,
          Active: 0,
          Won: 0,
          Lost: 0,
          VolumeAED: 0
        };
      }
      map[agent].Total += 1;
      if (lead.status === 'active') map[agent].Active += 1;
      if (lead.status === 'won') map[agent].Won += 1;
      if (lead.status === 'lost') map[agent].Lost += 1;
      map[agent].VolumeAED += (Number(lead.budgetAed) || 0);
    });

    return Object.values(map).sort((a, b) => b.Total - a.Total);
  }, [filteredLeads]);

  // Chart sizing: on phones give each category enough room, and let the chart scroll
  const perBar = isMobile ? 64 : 0;
  const subCategoryMinWidth = isMobile ? Math.max(300, subCategoryData.length * perBar) : 0;
  const salespersonMinWidth = isMobile ? Math.max(300, salespersonData.length * perBar) : 0;
  const mainCategoryHeight = Math.max(256, mainCategoryData.length * (isMobile ? 40 : 34));

  const kpiCard =
    'bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-2xs transition-all min-w-0';

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">

      {/* Analytics Banner & Date Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200/60 pb-4">
        <div className="min-w-0">
          <div className="flex items-start sm:items-center gap-2 mb-1">
            <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
               Analytics & Executive Dashboard
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Comprehensive overview of active inquiries, revenue pipeline, follow-ups due, and sales channel performance across all 7 Emirates.
          </p>
        </div>

        {/* Date Filter Controls */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 bg-white p-2 sm:p-1.5 rounded-xl border border-slate-200 shadow-2xs w-full lg:w-auto">
          <div className="flex items-center gap-2 sm:gap-1.5 sm:px-2 text-slate-400">
            <Calendar className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-semibold text-slate-600">Filter:</span>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="flex-1 sm:flex-none text-base sm:text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 sm:py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="thisMonth">This Month</option>
              <option value="today">Today</option>
              <option value="lastMonth">Last Month</option>
              <option value="all">All Time</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>

          {dateRange === 'custom' && (
            <div className="flex items-center gap-1.5 sm:pl-1">
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="flex-1 min-w-0 text-base sm:text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-2 py-2 sm:py-1 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <span className="text-xs text-slate-400">to</span>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="flex-1 min-w-0 text-base sm:text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-2 py-2 sm:py-1 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}
        </div>
      </div>

      {/* Executive Metric KPI Cards Row */}
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">

        {/* KPI 1: Active Inquiries */}
        <div className={`${kpiCard} hover:border-emerald-500/40`}>
          <div className="flex items-start justify-between gap-2 text-slate-500 mb-2">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">Active Inquiries</span>
            <div className="p-1.5 sm:p-2 rounded-lg bg-blue-50 text-blue-600 shrink-0">
              <Users className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">{activeLeads.length}</div>
          <div className="text-xs font-semibold text-slate-500 mt-1 break-words">
            Pipeline: <span className="text-emerald-700 font-bold whitespace-nowrap">{activePipelineAed.toLocaleString()} AED</span>
          </div>
        </div>

        {/* KPI 2: Won Deals */}
        <div className={`${kpiCard} hover:border-emerald-500/40`}>
          <div className="flex items-start justify-between gap-2 text-slate-500 mb-2">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">Won Closed Deals</span>
            <div className="p-1.5 sm:p-2 rounded-lg bg-emerald-50 text-emerald-600 shrink-0">
              <Trophy className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">{wonLeads.length}</div>
          <div className="text-xs font-semibold text-slate-500 mt-1 break-words">
            Closed Revenue: <span className="text-emerald-700 font-bold whitespace-nowrap">{wonPipelineAed.toLocaleString()} AED</span>
          </div>
        </div>

        {/* KPI 3: Lost Leads */}
        <div className={`${kpiCard} hover:border-rose-500/40`}>
          <div className="flex items-start justify-between gap-2 text-slate-500 mb-2">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">Lost Leads</span>
            <div className="p-1.5 sm:p-2 rounded-lg bg-rose-50 text-rose-600 shrink-0">
              <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">{lostLeads.length}</div>
          <div className="text-xs font-semibold text-rose-600 mt-1">
            Closed Lost Inquiries
          </div>
        </div>

        {/* KPI 4: Due Follow-ups Today */}
        <div className={`${kpiCard} hover:border-emerald-500/40`}>
          <div className="flex items-start justify-between gap-2 text-slate-500 mb-2">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">Follow-ups Due Today</span>
            <div className="p-1.5 sm:p-2 rounded-lg bg-amber-50 text-amber-600 shrink-0">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">{dueFollowUpsList.length}</div>
          <div className="text-xs font-semibold text-amber-600 mt-1">
            {dueFollowUpsList.length > 0 ? 'Urgent client tasks waiting' : 'All follow-ups complete'}
          </div>
        </div>

        {/* KPI 5: Win Conversion Rate (spans the full row on 2-column phones so it isn't orphaned) */}
        <div className={`${kpiCard} hover:border-emerald-500/40 min-[420px]:col-span-2 md:col-span-1`}>
          <div className="flex items-start justify-between gap-2 text-slate-500 mb-2">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">Win Conversion</span>
            <div className="p-1.5 sm:p-2 rounded-lg bg-purple-50 text-purple-600 shrink-0">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">{conversionRate}%</div>
          <div className="text-xs font-semibold text-slate-500 mt-1">
            {lostLeads.length} lost leads logged
          </div>
        </div>

      </div>

      {/* Grid of Analytical Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 pt-2">

        {/* Chart 1: Lead Distribution by SUBCATEGORY Bar Chart */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Car className="w-4 h-4 text-emerald-600 shrink-0" />
              Lead Distribution by Subcategory
            </h3>
            <span className="text-xs text-slate-500">Active vs Won</span>
          </div>

          <ChartScroller minWidth={subCategoryMinWidth} height={isMobile ? 280 : 256}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={subCategoryData}
                margin={{ top: 10, right: 10, left: -20, bottom: isMobile ? 35 : 20 }}
              >
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10 }}
                  interval={0}
                  angle={isMobile ? -35 : -15}
                  textAnchor="end"
                  height={isMobile ? 60 : 40}
                  tickFormatter={(v) => (isMobile ? shorten(v, 14) : v)}
                />
                <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="Active" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Won" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartScroller>
        </div>

        {/* Chart 2: Lead Channel Sources Pie Chart */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Tag className="w-4 h-4 text-emerald-600 shrink-0" />
              Lead Acquisition Channels
            </h3>
            <span className="text-xs text-slate-500">Source Mix</span>
          </div>

          <div className={isMobile ? 'h-72 w-full' : 'h-64 w-full'}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sourceData}
                  cx="50%"
                  cy={isMobile ? '42%' : '50%'}
                  innerRadius={isMobile ? 42 : 50}
                  outerRadius={isMobile ? 68 : 80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {sourceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Demand by MAIN CATEGORY (Volume AED) Breakdown */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Car className="w-4 h-4 text-emerald-600 shrink-0" />
              Demand by Main Category (Volume AED)
            </h3>
          </div>

          <div className="w-full pt-2" style={{ height: mainCategoryHeight }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={mainCategoryData}
                layout="vertical"
                margin={{ top: 5, right: isMobile ? 10 : 20, left: isMobile ? 0 : 20, bottom: 5 }}
              >
                <XAxis
                  type="number"
                  tick={{ fontSize: 10 }}
                  tickFormatter={(v) => (isMobile && v >= 1000 ? `${Math.round(v / 1000)}k` : v)}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  tick={{ fontSize: 10 }}
                  width={isMobile ? 80 : 120}
                  tickFormatter={(v) => (isMobile ? shorten(v, 13) : v)}
                />
                <Tooltip
                  formatter={(value) => `${Number(value).toLocaleString()} AED`}
                  contentStyle={TOOLTIP_STYLE}
                />
                <Bar dataKey="volume" fill="#059669" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Lost Reason Breakdown */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              Lost Lead Reason Analysis
            </h3>
            <span className="text-xs text-rose-600 font-bold">
              {lostLeads.length} Lost Inquiries
            </span>
          </div>

          {lostReasonData.length > 0 ? (
            <div className="space-y-3 pt-2">
              {lostReasonData.map((item, idx) => {
                const totalLost = lostLeads.length || 1;
                const percentage = Math.round((item.count / totalLost) * 100);

                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between gap-3 text-xs font-semibold text-slate-700">
                      <span className="min-w-0 break-words">{item.name}</span>
                      <span className="shrink-0">{item.count} ({percentage}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-rose-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-500 py-12 text-center">No lost leads recorded in database for this period.</p>
          )}
        </div>

      </div>

      {/* Leads Generated per Salesperson */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 sm:space-y-5 min-w-0">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-2 border-b border-slate-100">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-600 shrink-0" />
              Leads Generated per Salesperson
            </h3>
            <p className="text-xs text-slate-500">Distribution of active inquiries, won deals, and total deal value per assigned sales representative.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              Won Deals
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
              Active Leads
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              Lost
            </span>
          </div>
        </div>

        {/* Bar Chart: Salesperson Lead Generation */}
        <div className="pt-2">
          <ChartScroller minWidth={salespersonMinWidth} height={isMobile ? 290 : 288}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={salespersonData}
                margin={{ top: 15, right: isMobile ? 10 : 20, left: isMobile ? -15 : 0, bottom: isMobile ? 35 : 25 }}
              >
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: isMobile ? 10 : 11, fontWeight: 600 }}
                  interval={0}
                  angle={isMobile ? -35 : -15}
                  textAnchor="end"
                  height={isMobile ? 60 : 40}
                  tickFormatter={(v) => (isMobile ? shorten(v, 14) : v)}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(value, name) => [`${value} leads`, name]}
                />
                <Bar dataKey="Won" name="Won Deals" fill="#10b981" stackId="a" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Active" name="Active Leads" fill="#3b82f6" stackId="a" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Lost" name="Lost Leads" fill="#f43f5e" stackId="a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartScroller>
        </div>

        {/* ---------- Phones: salesperson cards ---------- */}
        <div className="md:hidden space-y-3">
          {salespersonData.map((agent) => (
            <div
              key={agent.name}
              className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-extrabold text-xs shrink-0">
                    {agent.name.charAt(0)}
                  </div>
                  <span className="font-bold text-slate-900 text-sm break-words">{agent.name}</span>
                </div>
                <span className="shrink-0 text-xs font-extrabold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
                  {agent.Total} total
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-blue-50 py-2">
                  <div className="text-base font-extrabold text-blue-700">{agent.Active}</div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-blue-600/80">Active</div>
                </div>
                <div className="rounded-lg bg-emerald-50 py-2">
                  <div className="text-base font-extrabold text-emerald-700">{agent.Won}</div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600/80">Won</div>
                </div>
                <div className="rounded-lg bg-rose-50 py-2">
                  <div className="text-base font-extrabold text-rose-600">{agent.Lost}</div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-rose-600/80">Lost</div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                <span className="font-semibold text-slate-500">Total Deal Volume</span>
                <span className="font-extrabold text-slate-900">{agent.VolumeAED.toLocaleString()} AED</span>
              </div>
            </div>
          ))}
        </div>

        {/* ---------- Tablet / desktop: salesperson table ---------- */}
        <div className="hidden md:block overflow-x-auto border border-slate-200 rounded-xl overflow-hidden mt-4">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-[11px] font-extrabold text-slate-600 uppercase tracking-wider border-b border-slate-200">
                <th className="py-3 px-4">Salesperson</th>
                <th className="py-3 px-4 text-center">Total Leads Generated</th>
                <th className="py-3 px-4 text-center">Active Leads</th>
                <th className="py-3 px-4 text-center">Won Deals</th>
                <th className="py-3 px-4 text-center">Lost Leads</th>
                <th className="py-3 px-4 text-right">Total Deal Volume (AED)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs text-slate-800 bg-white">
              {salespersonData.map((agent) => (
                <tr key={agent.name} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900 flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-extrabold text-xs shrink-0">
                        {agent.name.charAt(0)}
                      </div>
                      <span>{agent.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-center font-extrabold text-slate-900">
                    <span className="bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
                      {agent.Total}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center font-bold text-blue-700">{agent.Active}</td>
                  <td className="py-3 px-4 text-center font-bold text-emerald-700">{agent.Won}</td>
                  <td className="py-3 px-4 text-center font-bold text-rose-600">{agent.Lost}</td>
                  <td className="py-3 px-4 text-right font-extrabold text-slate-900 whitespace-nowrap">
                    {agent.VolumeAED.toLocaleString()} AED
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <LeadMap />
        
      </div>

    </div>
  );
}