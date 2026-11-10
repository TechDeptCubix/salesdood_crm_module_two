import React, { useState } from 'react';
import {
  TrendingUp,
  CheckCircle2,
  XCircle,
  Clock,
  UserCheck,
  Award,
  Filter,
  X,
  User,
  Phone,
  Mail,
  Car,
  Wrench,
  Calendar,
  FileText
} from 'lucide-react';

// --- PURE HELPER: LEADERBOARD COMPUTATION ---
function getAgentLeaderboard(leads = []) {
  const agentMap = {};

  leads.forEach((lead) => {
    const agent = lead.assignedAgent?.trim();
    if (!agent) return;

    if (!agentMap[agent]) {
      agentMap[agent] = {
        name: agent,
        totalAssigned: 0,
        dealsWon: 0,
        dealsLost: 0,
        totalWinHours: 0,
      };
    }

    const stats = agentMap[agent];
    stats.totalAssigned += 1;

    const status = lead.status?.toLowerCase();
    if (status === 'won') {
      stats.dealsWon += 1;
      if (lead.createdAt && (lead.closedAt || lead.wonAt)) {
        const diffHours = (new Date(lead.closedAt || lead.wonAt) - new Date(lead.createdAt)) / (1000 * 60 * 60);
        if (diffHours > 0) stats.totalWinHours += diffHours;
      }
    } else if (status === 'lost') {
      stats.dealsLost += 1;
    }
  });

  return Object.values(agentMap)
    .map((agent) => {
      const winRate = agent.totalAssigned > 0
        ? Math.round((agent.dealsWon / agent.totalAssigned) * 100)
        : 0;

      const avgHours = agent.dealsWon > 0 ? (agent.totalWinHours / agent.dealsWon) : 0;

      return {
        ...agent,
        winRate,
        avgHours,
        avgSpeed: avgHours > 0
          ? (avgHours < 24 ? `${Math.round(avgHours)}h` : `${(avgHours / 24).toFixed(1)}d`)
          : 'N/A'
      };
    })
    .sort((a, b) => {
      if (b.dealsWon !== a.dealsWon) return b.dealsWon - a.dealsWon;
      if (b.winRate !== a.winRate) return b.winRate - a.winRate;
      return a.avgHours - b.avgHours;
    });
}

// --- MAIN COMPONENT ---
export function DashboardAnalytics({ leads = [] }) {
  const [timeRange, setTimeRange] = useState('thisMonth');
  const [selectedStage, setSelectedStage] = useState(null); // 'new' | 'followup' | 'won' | null

  // Fallback sample dataset with rich customer & vehicle details
  const sampleLeads = [
    {
      id: 101,
      customerName: 'Mohammed Al Mansoori',
      phone: '+971 50 123 4567',
      email: 'm.almansoori@example.ae',
      vehicleMake: 'Toyota',
      vehicleModel: 'Land Cruiser 2023',
      plateNumber: 'A-89421',
      serviceType: 'Windshield Replacement',
      status: 'won',
      createdAt: '2026-09-10T09:00:00',
      closedAt: '2026-09-11T15:00:00',
      assignedAgent: 'Omar Al Hashemi',
      notes: 'Customer requested original OEM glass with rain sensor calibration.',
      source: 'Google Ads'
    },
    {
      id: 102,
      customerName: 'Sarah Jenkins',
      phone: '+971 55 987 6543',
      email: 'sarah.j@example.com',
      vehicleMake: 'Nissan',
      vehicleModel: 'Patrol 2022',
      plateNumber: 'K-12049',
      serviceType: 'Ceramic Window Tinting (30%)',
      status: 'won',
      createdAt: '2026-09-12T10:00:00',
      closedAt: '2026-09-14T10:00:00',
      assignedAgent: 'Sultan Mansoor',
      notes: 'Completed in garage bay 2. Standard 3-year warranty card issued.',
      source: 'Instagram / Meta'
    },
    {
      id: 103,
      customerName: 'Tariq Al Hammadi',
      phone: '+971 52 444 1122',
      email: 'tariq.h@example.ae',
      vehicleMake: 'Lexus',
      vehicleModel: 'LX600 2024',
      plateNumber: 'O-77112',
      serviceType: 'Panoramic Sunroof Crack Fix',
      status: 'lost',
      createdAt: '2026-09-08T08:00:00',
      closedAt: '2026-09-11T08:00:00',
      assignedAgent: 'Aisha Al Qasimi',
      notes: 'Quoted AED 3,200. Customer felt price was high and opted for local insurance agency repair.',
      source: 'Direct Calls'
    },
    {
      id: 104,
      customerName: 'David Miller',
      phone: '+971 58 333 9988',
      email: 'dmiller@company.com',
      vehicleMake: 'Ford',
      vehicleModel: 'F-150 Raptor',
      plateNumber: 'M-55310',
      serviceType: 'Side Mirror Glass Replacement',
      status: 'won',
      createdAt: '2026-09-13T11:00:00',
      closedAt: '2026-09-13T18:00:00',
      assignedAgent: 'Omar Al Hashemi',
      notes: 'Express same-day service. Mirror glass installed and heated wire reconnected.',
      source: 'Google Ads'
    },
    {
      id: 105,
      customerName: 'Fatima Al Zaabi',
      phone: '+971 56 777 3344',
      email: 'fatima.z@example.ae',
      vehicleMake: 'Mercedes-Benz',
      vehicleModel: 'G63 AMG 2023',
      plateNumber: 'V-10001',
      serviceType: 'Full Glass Coating & UV Tinting',
      status: 'followup',
      createdAt: '2026-09-15T11:00:00',
      closedAt: null,
      assignedAgent: 'Omar Al Hashemi',
      notes: 'Sent revised quotation via WhatsApp. Awaiting approval from owner.',
      source: 'Google Ads'
    },
    {
      id: 106,
      customerName: 'Johnathan Wick',
      phone: '+971 50 888 2211',
      email: 'j.wick@continental.com',
      vehicleMake: 'Porsche',
      vehicleModel: 'Cayenne GTS',
      plateNumber: 'C-00007',
      serviceType: 'Rear Heated Glass Fix',
      status: 'won',
      createdAt: '2026-09-16T10:00:00',
      closedAt: '2026-09-18T12:00:00',
      assignedAgent: 'Aisha Al Qasimi',
      notes: 'Replaced rear windshield unit with genuine Porsche glass.',
      source: 'Referral / Word'
    },
    {
      id: 107,
      customerName: 'Rashid Al Nuaimi',
      phone: '+971 54 654 3210',
      email: 'r.nuaimi@example.ae',
      vehicleMake: 'BMW',
      vehicleModel: 'X7 2025',
      plateNumber: 'H-90901',
      serviceType: 'Front Windshield Chip Repair',
      status: 'new',
      createdAt: '2026-09-17T14:00:00',
      closedAt: null,
      assignedAgent: '',
      notes: 'Inquired via website form regarding minor glass chip repair cost.',
      source: 'Referral / Word'
    }
  ];

  const activeLeads = leads.length > 0 ? leads : sampleLeads;
  const totalLeads = activeLeads.length;

  // --- KPI CALCULATIONS ---
  const wonLeads = activeLeads.filter(l => l.status?.toLowerCase() === 'won');
  const lostLeads = activeLeads.filter(l => l.status?.toLowerCase() === 'lost');
  const touchedLeads = activeLeads.filter(l => l.assignedAgent || l.notes?.trim());

  const conversionRate = Math.round((wonLeads.length / totalLeads) * 100) || 0;
  const staffActionRate = Math.round((touchedLeads.length / totalLeads) * 100) || 0;

  // --- DURATION CALCULATION ---
  const calculateAvgDuration = (filteredLeads) => {
    const validLeads = filteredLeads.filter(l => l.createdAt && (l.closedAt || l.wonAt || l.lostAt));

    if (validLeads.length === 0) return 'N/A';

    const totalHours = validLeads.reduce((acc, lead) => {
      const created = new Date(lead.createdAt);
      const closed = new Date(lead.closedAt || lead.wonAt || lead.lostAt);
      const diffHours = (closed - created) / (1000 * 60 * 60);
      return acc + (diffHours > 0 ? diffHours : 0);
    }, 0);

    const avgHours = totalHours / validLeads.length;

    if (avgHours < 24) {
      return `${Math.round(avgHours)} Hours`;
    }
    return `${(avgHours / 24).toFixed(1)} Days`;
  };

  const avgWinSpeed = calculateAvgDuration(wonLeads);
  const avgDropSpeed = calculateAvgDuration(lostLeads);

  // Leaderboard data calculation
  const leaderboard = getAgentLeaderboard(activeLeads);

  const teamAvgWinRate = leaderboard.length > 0
    ? Math.round(leaderboard.reduce((acc, curr) => acc + (curr.winRate || 0), 0) / leaderboard.length)
    : 0;

  const sourceBreakdown = [
    { name: 'Google Ads', count: 52, percentage: 35, color: 'bg-emerald-500' },
    { name: 'Instagram / Meta', count: 41, percentage: 28, color: 'bg-blue-500' },
    { name: 'Referral / Word', count: 30, percentage: 20, color: 'bg-purple-500' },
    { name: 'Direct Calls', count: 25, percentage: 17, color: 'bg-amber-500' }
  ];

  // Dynamic funnel calculation from active leads
  const inFollowupCount = activeLeads.filter(l => l.status?.toLowerCase() === 'followup' || l.status?.toLowerCase() === 'in progress').length;
  const funnel = {
    total: totalLeads,
    inFollowup: inFollowupCount,
    won: wonLeads.length,
    lost: lostLeads.length
  };

  // Helper to retrieve list based on selected funnel stage
  const getDrawerLeads = () => {
    if (!selectedStage) return [];
    if (selectedStage === 'new') {
      return activeLeads.filter(l => l.status?.toLowerCase() === 'new');
    }
    if (selectedStage === 'followup') {
      return activeLeads.filter(l => l.status?.toLowerCase() === 'followup' || l.status?.toLowerCase() === 'in progress');
    }
    if (selectedStage === 'won') {
      return activeLeads.filter(l => l.status?.toLowerCase() === 'won');
    }
    return [];
  };

  const drawerLeadsList = getDrawerLeads();

  return (
    <div className="space-y-6 relative">

      {/* --- HEADER & FILTERS --- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            Executive Performance & Lead Analytics
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time monthly metrics across lead status flow: <span className="font-bold text-slate-700">New, Followup, Won, Lost</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="text-xs font-bold text-slate-700 bg-slate-100 border-none rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500"
          >
            <option value="thisMonth">This Month (Sep 2026)</option>
            <option value="lastMonth">Last Month</option>
            <option value="quarter">This Quarter</option>
          </select>
        </div>
      </div>

      {/* --- KPI SUMMARY CARDS --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

        {/* KPI 1: Conversion Rate */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Conversion Rate</span>
            <span className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle2 className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">{conversionRate}%</div>
          <p className="text-[11px] text-slate-500 mt-1">{wonLeads.length} of {totalLeads} total leads won</p>
        </div>

        {/* KPI 2: Staff Activity */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Staff Activity</span>
            <span className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <UserCheck className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">{staffActionRate}%</div>
          <p className="text-[11px] text-slate-500 mt-1">{touchedLeads.length} assigned or updated with notes</p>
        </div>

        {/* KPI 3: Avg Win Speed */}
        <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-200 shadow-sm">
          <div className="flex items-center justify-between text-emerald-700 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">Avg. Win Speed</span>
            <span className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
              <Clock className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-black text-emerald-950">{avgWinSpeed}</div>
          <p className="text-[11px] text-emerald-700 mt-1">Time from <span className="font-semibold">New → Won</span></p>
        </div>

        {/* KPI 4: Avg Drop Speed */}
        <div className="bg-rose-50/50 p-5 rounded-xl border border-rose-200 shadow-sm">
          <div className="flex items-center justify-between text-rose-700 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-800">Avg. Drop Speed</span>
            <span className="p-2 bg-rose-100 text-rose-700 rounded-lg">
              <XCircle className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-black text-rose-950">{avgDropSpeed}</div>
          <p className="text-[11px] text-rose-700 mt-1">Time from <span className="font-semibold">New → Lost</span></p>
        </div>

      </div>

      {/* --- HORIZONTAL COMBINED SECTION: LOST BREAKDOWN & FUNNEL --- */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* LEFT COLUMN: LOST REASON & DROP-OFF BREAKDOWN */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Lost Deal Breakdown</h3>
                <p className="text-xs text-slate-500">Primary loss reasons & drop-off volume</p>
              </div>
              <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-100">
                {activeLeads.filter(l => l.status?.toLowerCase() === 'lost').length} Lost Deals
              </span>
            </div>

            <div className="space-y-3.5">
              {[
                { reason: 'Price / High Quote', count: 12, percentage: 48, color: 'bg-rose-500' },
                { reason: 'No Response / Unreachable', count: 7, percentage: 28, color: 'bg-amber-500' },
                { reason: 'Chose Competitor', count: 4, percentage: 16, color: 'bg-blue-500' },
                { reason: 'Service Out of Scope', count: 2, percentage: 8, color: 'bg-slate-400' }
              ].map((item) => (
                <div key={item.reason} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-800">{item.reason}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 font-medium text-[11px]">{item.count} Leads</span>
                      <span className="font-black text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded text-[10px]">
                        {item.percentage}%
                      </span>
                    </div>
                  </div>

                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${item.color} rounded-full transition-all duration-500`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT COLUMN: PIPELINE CONVERSION FUNNEL */}
          <div className="border-t lg:border-t-0 lg:border-l border-slate-100 pt-5 lg:pt-0 lg:pl-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Pipeline Conversion Funnel</h3>
                <p className="text-xs text-slate-500">Click any stage to slide open details</p>
              </div>
              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                {funnel.total} Total Inquiries
              </span>
            </div>

            <div className="flex flex-col items-center space-y-2 relative">
              {[
                {
                  id: 'new',
                  stage: 'New Inquiries',
                  count: funnel.total,
                  pct: 100,
                  drop: `${funnel.total > 0 ? Math.round(((funnel.total - funnel.inFollowup) / funnel.total) * 100) : 0}% Drop`,
                  color: 'bg-blue-600',
                  bgLight: 'bg-blue-50/80 hover:bg-blue-100/80',
                  borderColor: 'border-blue-200',
                  textColor: 'text-blue-900',
                  width: 'w-full',
                },
                {
                  id: 'followup',
                  stage: 'In Followup',
                  count: funnel.inFollowup,
                  pct: funnel.total > 0 ? Math.round((funnel.inFollowup / funnel.total) * 100) : 0,
                  drop: `${funnel.inFollowup > 0 ? Math.round(((funnel.inFollowup - funnel.won) / funnel.inFollowup) * 100) : 0}% Drop`,
                  color: 'bg-amber-500',
                  bgLight: 'bg-amber-50/80 hover:bg-amber-100/80',
                  borderColor: 'border-amber-200',
                  textColor: 'text-amber-900',
                  width: 'w-[85%]',
                },
                {
                  id: 'won',
                  stage: 'Deals Won',
                  count: funnel.won,
                  pct: funnel.total > 0 ? Math.round((funnel.won / funnel.total) * 100) : 0,
                  drop: null,
                  color: 'bg-emerald-500',
                  bgLight: 'bg-emerald-50/80 hover:bg-emerald-100/80',
                  borderColor: 'border-emerald-200',
                  textColor: 'text-emerald-900',
                  width: 'w-[70%]',
                },
              ].map((item, idx) => (
                <React.Fragment key={item.stage}>
                  <button
                    type="button"
                    onClick={() => setSelectedStage(item.id)}
                    className={`${item.width} ${item.bgLight} border ${item.borderColor} rounded-lg p-2.5 flex items-center justify-between transition-all duration-200 shadow-sm relative z-10 cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-emerald-500`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-6 h-6 rounded-md ${item.color} text-white font-black text-[10px] flex items-center justify-center`}
                      >
                        0{idx + 1}
                      </span>
                      <div>
                        <span className={`text-xs font-bold ${item.textColor} block`}>
                          {item.stage}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {item.pct}% Retention Rate
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className={`text-sm font-black ${item.textColor}`}>
                        {item.count}
                      </span>
                      <span className="text-[10px] text-slate-400 block font-medium">
                        Leads (Click)
                      </span>
                    </div>
                  </button>

                  {item.drop && (
                    <div className="flex items-center justify-center gap-2 my-[-3px] z-0">
                      <div className="w-0.5 h-3 bg-slate-300"></div>
                      <span className="text-[9px] font-extrabold text-rose-500 bg-rose-50 border border-rose-100 px-1.5 py-0.2 rounded-full">
                        ↓ {item.drop}
                      </span>
                      <div className="w-0.5 h-3 bg-slate-300"></div>
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* --- ENHANCED SLIDE-OVER SIDE DRAWER WITH FULL CUSTOMER & VEHICLE DETAILS --- */}
      {selectedStage && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Dark Backdrop Overlay */}
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setSelectedStage(null)}
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-lg bg-slate-50 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out">

              {/* Drawer Header */}
              <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-white sticky top-0 z-10">
                <div>
                  <h3 className="text-base font-black text-slate-900 capitalize">
                    {selectedStage === 'new' && 'New Inquiries'}
                    {selectedStage === 'followup' && 'In Followup Inquiries'}
                    {selectedStage === 'won' && 'Won Deals'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Showing <span className="font-bold text-slate-800">{drawerLeadsList.length}</span> detailed customer records
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedStage(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Scrollable Content Area */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {drawerLeadsList.length === 0 ? (
                  <div className="py-16 text-center text-xs text-slate-500 font-medium bg-white rounded-xl border border-slate-200">
                    No inquiries found for this stage.
                  </div>
                ) : (
                  drawerLeadsList.map((lead) => (
                    <div
                      key={lead.id}
                      className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all space-y-3"
                    >
                      {/* Top Bar: Lead ID & Source Badge */}
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded-md">
                            #LEAD-{lead.id}
                          </span>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded uppercase border border-emerald-100">
                            {lead.status}
                          </span>
                        </div>
                        <span className="text-[10px] font-semibold text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                          {lead.source || 'Direct Channel'}
                        </span>
                      </div>

                      {/* Customer Details Block */}
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                          <User className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{lead.customerName || 'Walk-in Customer'}</span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 pl-5">
                          {lead.phone && (
                            <div className="flex items-center gap-1.5">
                              <Phone className="w-3 h-3 text-slate-400" />
                              <span className="font-medium text-slate-700">{lead.phone}</span>
                            </div>
                          )}
                          {lead.email && (
                            <div className="flex items-center gap-1.5 truncate">
                              <Mail className="w-3 h-3 text-slate-400" />
                              <span className="font-medium text-slate-700 truncate">{lead.email}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Vehicle & Service Block */}
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-1.5 text-xs">
                        {(lead.vehicleMake || lead.vehicleModel) && (
                          <div className="flex items-center justify-between text-slate-800 font-bold">
                            <span className="flex items-center gap-1.5">
                              <Car className="w-3.5 h-3.5 text-blue-600" />
                              {lead.vehicleMake} {lead.vehicleModel}
                            </span>
                            {lead.plateNumber && (
                              <span className="text-[10px] font-extrabold text-slate-600 bg-white px-1.5 py-0.5 rounded border border-slate-200 uppercase">
                                {lead.plateNumber}
                              </span>
                            )}
                          </div>
                        )}

                        {lead.serviceType && (
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
                            <Wrench className="w-3 h-3 text-amber-500" />
                            <span className="font-medium">Service: </span>
                            <span className="font-semibold text-slate-800">{lead.serviceType}</span>
                          </div>
                        )}
                      </div>

                      {/* Agent & Notes Block */}
                      <div className="space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] text-slate-500 font-medium">Assigned Sales Representative:</span>
                          {lead.assignedAgent ? (
                            <span className="font-bold text-slate-800 bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded text-[11px]">
                              {lead.assignedAgent}
                            </span>
                          ) : (
                            <span className="text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded font-bold border border-amber-200">
                              Unassigned
                            </span>
                          )}
                        </div>

                        {lead.notes && (
                          <div className="flex gap-1.5 bg-amber-50/50 p-2.5 rounded-lg border border-amber-100 text-slate-700 text-[11px]">
                            <FileText className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                            <p className="leading-relaxed">{lead.notes}</p>
                          </div>
                        )}
                      </div>

                      {/* Date Timestamps */}
                      <div className="text-[10px] text-slate-400 flex items-center justify-between pt-2 border-t border-slate-100">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-300" />
                          Created: {lead.createdAt ? new Date(lead.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : 'N/A'}
                        </span>
                        {(lead.closedAt || lead.wonAt) && (
                          <span className="font-medium text-emerald-600">
                            Closed: {new Date(lead.closedAt || lead.wonAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                    </div>
                  ))
                )}
              </div>

              {/* Drawer Footer */}
              <div className="p-4 border-t border-slate-200 bg-white sticky bottom-0 z-10">
                <button
                  type="button"
                  onClick={() => setSelectedStage(null)}
                  className="w-full py-2.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg shadow-sm transition-colors"
                >
                  Close Drawer Panel
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* --- HORIZONTAL LEAD CHANNEL INFLOW DISTRIBUTION --- */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Lead Channel Inflow</h3>
            <p className="text-xs text-slate-500">Source distribution & conversion breakdown for current month</p>
          </div>
          <span className="text-xs font-bold text-slate-500 mt-1 sm:mt-0">
            {sourceBreakdown.reduce((acc, curr) => acc + curr.count, 0)} Total Leads
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { name: 'Google Ads', count: 52, won: 22, percentage: 35, color: 'bg-emerald-500' },
            { name: 'Instagram / Meta', count: 41, won: 9, percentage: 28, color: 'bg-blue-500' },
            { name: 'Referral / Word', count: 30, won: 15, percentage: 20, color: 'bg-purple-500' },
            { name: 'Direct Calls', count: 25, won: 8, percentage: 17, color: 'bg-amber-500' }
          ].map((src) => {
            const winRate = Math.round((src.won / src.count) * 100);

            return (
              <div key={src.name} className="p-3 bg-slate-50/70 rounded-lg border border-slate-100 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span className="truncate">{src.name}</span>
                  <span className="text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200 text-[11px]">
                    {src.percentage}%
                  </span>
                </div>

                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-lg font-black text-slate-900 leading-none">
                      {src.count} <span className="text-xs font-normal text-slate-500">leads</span>
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500 block mt-1">
                      {src.won} / {src.count} Won
                    </span>
                  </div>

                  <span className="font-black text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded text-[10px]">
                    {winRate}% Win
                  </span>
                </div>

                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${src.color} rounded-full transition-all duration-500`}
                    style={{ width: `${src.percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* --- STAFF LEADERBOARD WITH ORANGE-TO-GREEN GRADIENT --- */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Staff Productivity & Deal Leaderboard</h3>
            <p className="text-xs text-slate-500">Track individual sales agent output and conversion efficiency</p>
          </div>
          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full flex items-center gap-1">
            <Award className="w-3.5 h-3.5" />Team Performance
          </span>
        </div>

        {leaderboard.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            No assigned agent data available for this period.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {leaderboard.map((agent, index) => (
              <div key={agent.name} className="px-6 py-3.5 flex items-center justify-between text-xs">

                <div className="flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-full font-bold flex items-center justify-center text-[11px] ${index === 0
                    ? 'bg-amber-100 text-amber-700'
                    : index === 1
                      ? 'bg-slate-200 text-slate-700'
                      : index === 2
                        ? 'bg-amber-50 text-amber-800'
                        : 'bg-slate-100 text-slate-500'
                    }`}>
                    #{index + 1}
                  </span>
                  <div>
                    <p className="font-bold text-slate-800">{agent.name}</p>
                    <p className="text-slate-400 text-[11px]">{agent.totalAssigned} Total Leads Assigned</p>
                  </div>
                </div>

                <div className="flex items-center gap-6 text-right">

                  <div>
                    <span className="text-xs font-black text-slate-900 block">{agent.dealsWon} Won</span>
                    <span className="text-[10px] text-slate-400 font-medium">Out of {agent.totalAssigned}</span>
                  </div>

                  <div className="w-28">
                    <div className="flex justify-between items-center text-[10px] font-bold mb-1">
                      <span className="text-slate-500">Win Rate</span>
                      <span className="text-emerald-600">{agent.winRate}%</span>
                    </div>

                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${agent.winRate >= teamAvgWinRate ? 'bg-emerald-500' : 'bg-orange-500'
                          }`}
                        style={{ width: `${Math.min(agent.winRate, 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="min-w-[60px]">
                    <span className="text-xs font-bold text-slate-700 block">{agent.avgSpeed}</span>
                    <span className="text-[10px] text-slate-400 font-medium flex items-center gap-0.5 justify-end">
                      <Clock className="w-3 h-3" /> Avg Speed
                    </span>
                  </div>

                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}