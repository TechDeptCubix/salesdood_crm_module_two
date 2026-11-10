import React, { useMemo } from 'react';
import { 
  BarChart3, 
  Users, 
  Trophy, 
  Clock, 
  TrendingUp, 
  MapPin, 
  Car, 
  Tag, 
  AlertCircle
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

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

export function ReportsViewBackup({
  leads
}) {
  const activeLeads = useMemo(() => leads.filter(l => l.status === 'active'), [leads]);
  const wonLeads = useMemo(() => leads.filter(l => l.status === 'won'), [leads]);
  const lostLeads = useMemo(() => leads.filter(l => l.status === 'lost'), [leads]);

  // Financial Metrics
  const activePipelineAed = useMemo(() => {
    return activeLeads.reduce((acc, l) => acc + (l.budgetAed || 0), 0);
  }, [activeLeads]);

  const wonPipelineAed = useMemo(() => {
    return wonLeads.reduce((acc, l) => acc + (l.budgetAed || 0), 0);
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
    leads.forEach(lead => {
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
  }, [leads, todayStr]);

  // 1. Leads & Pipeline Volume by Emirate
  const emirateData = useMemo(() => {
    return UAE_EMIRATES.map(emirate => {
      const emLeads = leads.filter(l => l.emirate === emirate);
      const activeCount = emLeads.filter(l => l.status === 'active').length;
      const wonCount = emLeads.filter(l => l.status === 'won').length;
      const totalBudget = emLeads.reduce((acc, l) => acc + (l.budgetAed || 0), 0);

      return {
        name: emirate,
        Active: activeCount,
        Won: wonCount,
        Total: emLeads.length,
        VolumeAED: totalBudget
      };
    }).filter(item => item.Total > 0);
  }, [leads]);

  // 2. Leads by Vehicle / Glass Category
  const categoryData = useMemo(() => {
    return CATEGORIES_LIST.map(cat => {
      const catLeads = leads.filter(l => l.vehicleCategory === cat);
      const activeCount = catLeads.filter(l => l.status === 'active').length;
      const wonCount = catLeads.filter(l => l.status === 'won').length;
      const volume = catLeads.reduce((acc, l) => acc + (l.budgetAed || 0), 0);
      return {
        name: cat,
        Active: activeCount,
        Won: wonCount,
        count: catLeads.length,
        volume
      };
    }).filter(c => c.count > 0);
  }, [leads]);

  // 3. Lead Source Breakdown
  const sourceData = useMemo(() => {
    const counts = {};
    leads.forEach(l => {
      if (l.source) {
        counts[l.source] = (counts[l.source] || 0) + 1;
      }
    });

    return Object.entries(counts).map(([source, count]) => ({
      name: source,
      value: count
    }));
  }, [leads]);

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

    leads.forEach(lead => {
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
      map[agent].VolumeAED += (lead.budgetAed || 0);
    });

    return Object.values(map).sort((a, b) => b.Total - a.Total);
  }, [leads]);

  return (
    <div className="space-y-6">
      
      {/* Analytics Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-1">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="w-6 h-6 text-emerald-600" />
            <h2 className="text-xl font-bold text-slate-900">Mr Glass - Analytics & Executive Dashboard</h2>
          </div>
          <p className="text-xs text-slate-500">Comprehensive overview of active inquiries, revenue pipeline, follow-ups due, and sales channel performance across all 7 Emirates.</p>
        </div>
      </div>

      {/* Executive Metric KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* KPI 1: Active Inquiries */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Inquiries</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{activeLeads.length}</div>
          <div className="text-xs font-semibold text-slate-500 mt-1">
            Pipeline: <span className="text-emerald-700 font-bold">{activePipelineAed.toLocaleString()} AED</span>
          </div>
        </div>

        {/* KPI 2: Won Deals */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Won Closed Deals</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <Trophy className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{wonLeads.length}</div>
          <div className="text-xs font-semibold text-slate-500 mt-1">
            Closed Revenue: <span className="text-emerald-700 font-bold">{wonPipelineAed.toLocaleString()} AED</span>
          </div>
        </div>

        {/* KPI 3: Lost Leads */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:border-rose-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Lost Leads</span>
            <div className="p-2 rounded-lg bg-rose-50 text-rose-600">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{lostLeads.length}</div>
          <div className="text-xs font-semibold text-rose-600 mt-1">
            Closed Lost Inquiries
          </div>
        </div>

        {/* KPI 4: Due Follow-ups Today */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Follow-ups Due Today</span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{dueFollowUpsList.length}</div>
          <div className="text-xs font-semibold text-amber-600 mt-1">
            {dueFollowUpsList.length > 0 ? 'Urgent client tasks waiting' : 'All follow-ups complete'}
          </div>
        </div>

        {/* KPI 5: Win Conversion Rate */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Win Conversion</span>
            <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{conversionRate}%</div>
          <div className="text-xs font-semibold text-slate-500 mt-1">
            {lostLeads.length} lost leads logged
          </div>
        </div>

      </div>

      {/* Grid of Analytical Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
        
        {/* Chart 1: Leads by Category Bar Chart */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Car className="w-4 h-4 text-emerald-600" />
              Lead Distribution by Category
            </h3>
            <span className="text-xs text-slate-500">Active vs Won</span>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', fontSize: '12px', borderRadius: '8px' }}
                />
                <Bar dataKey="Active" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Won" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Lead Channel Sources Pie Chart */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Tag className="w-4 h-4 text-emerald-600" />
              Lead Acquisition Channels
            </h3>
            <span className="text-xs text-slate-500">Source Mix</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sourceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {sourceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', fontSize: '12px', borderRadius: '8px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Vehicle & Glass Category Pipeline Breakdown */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Car className="w-4 h-4 text-emerald-600" />
              Demand by Category (Volume AED)
            </h3>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={120} />
                <Tooltip 
                  formatter={(value) => `${Number(value).toLocaleString()} AED`}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', fontSize: '12px', borderRadius: '8px' }}
                />
                <Bar dataKey="volume" fill="#059669" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Lost Reason Breakdown */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600" />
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
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span>{item.name}</span>
                      <span>{item.count} ({percentage}%)</span>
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
            <p className="text-xs text-slate-500 py-12 text-center">No lost leads recorded in database yet.</p>
          )}
        </div>

      </div>

      {/* NEW CHART 5: Leads Generated per Salesperson */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-600" />
              Leads Generated per Salesperson
            </h3>
            <p className="text-xs text-slate-500">Distribution of active inquiries, won deals, and total deal value per assigned sales representative.</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold">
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
        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={salespersonData} margin={{ top: 15, right: 20, left: 0, bottom: 25 }}>
              <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 600 }} interval={0} angle={-15} textAnchor="end" />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', fontSize: '12px', borderRadius: '8px' }}
                formatter={(value, name) => [`${value} leads`, name]}
              />
              <Bar dataKey="Won" name="Won Deals" fill="#10b981" stackId="a" radius={[0, 0, 0, 0]} />
              <Bar dataKey="Active" name="Active Leads" fill="#3b82f6" stackId="a" radius={[0, 0, 0, 0]} />
              <Bar dataKey="Lost" name="Lost Leads" fill="#f43f5e" stackId="a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Salesperson Performance Breakdown Table */}
        <div className="overflow-x-auto border border-slate-200 rounded-xl overflow-hidden mt-4">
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
                  <td className="py-3 px-4 font-bold text-slate-900 flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-extrabold text-xs">
                      {agent.name.charAt(0)}
                    </div>
                    <span>{agent.name}</span>
                  </td>
                  <td className="py-3 px-4 text-center font-extrabold text-slate-900">
                    <span className="bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
                      {agent.Total}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center font-bold text-blue-700">{agent.Active}</td>
                  <td className="py-3 px-4 text-center font-bold text-emerald-700">{agent.Won}</td>
                  <td className="py-3 px-4 text-center font-bold text-rose-600">{agent.Lost}</td>
                  <td className="py-3 px-4 text-right font-extrabold text-slate-900">
                    {agent.VolumeAED.toLocaleString()} AED
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
