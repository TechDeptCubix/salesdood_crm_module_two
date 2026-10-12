import React from "react";
import {
  CalendarCheck,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Wrench,
} from "lucide-react";
import PMStatCard from "./PMStatCard";
import PMStatusBadge from "./PMStatusBadge";

const formatDisplayDate = (dateStr) => {
  if (!dateStr) return "-";
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
};

const getScheduleStatus = (nextServiceDate) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const next = new Date(nextServiceDate);
  next.setHours(0, 0, 0, 0);
  const diff = Math.ceil((next - today) / (1000 * 60 * 60 * 24));
  if (diff < 0) return { status: "OVERDUE", days: Math.abs(diff) };
  if (diff === 0) return { status: "DUE", days: 0 };
  return { status: "UPCOMING", days: diff };
};

const PreventiveMaintenanceDashboard = ({
  plans,
  onNavigateToList,
  onNavigateToNewPlan,
  onStartMaintenance,
  onEditPlan,
}) => {
  const activePlans = plans.filter((p) => p.status === "ACTIVE");

  const upcoming = [];
  const due = [];
  const overdue = [];

  activePlans.forEach((plan) => {
    const { status, days } = getScheduleStatus(plan.nextServiceDate);
    const entry = { ...plan, scheduleStatus: status, daysUntilDue: days };
    if (status === "UPCOMING") upcoming.push(entry);
    else if (status === "DUE") due.push(entry);
    else if (status === "OVERDUE") overdue.push(entry);
  });

  upcoming.sort((a, b) => a.daysUntilDue - b.daysUntilDue);
  overdue.sort((a, b) => b.daysUntilDue - a.daysUntilDue);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Preventive Maintenance
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor scheduled maintenance, upcoming services and overdue
            maintenance.
          </p>
        </div>
        <button
          onClick={onNavigateToNewPlan}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all"
        >
          + New Plan
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <PMStatCard
          title="Active Plans"
          value={activePlans.length}
          icon={CalendarCheck}
          color="blue"
        />
        <PMStatCard
          title="Upcoming"
          value={upcoming.length}
          icon={Clock}
          color="emerald"
        />
        <PMStatCard
          title="Due Today"
          value={due.length}
          icon={AlertTriangle}
          color="amber"
        />
        <PMStatCard
          title="Overdue"
          value={overdue.length}
          icon={CheckCircle2}
          color="red"
        />
      </div>

         {overdue.length > 0 && (
        <div className="bg-white rounded-xl border border-red-200/80 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-red-100 bg-red-50/50">
            <h2 className="text-sm font-bold text-red-900 uppercase tracking-wider">
              Due & Overdue Maintenance
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="px-4 py-2.5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Asset
                  </th>
                  <th className="px-4 py-2.5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Building
                  </th>
                  <th className="px-4 py-2.5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Unit
                  </th>
                  <th className="px-4 py-2.5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Service
                  </th>
                  <th className="px-4 py-2.5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Due Date
                  </th>
                  <th className="px-4 py-2.5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Days
                  </th>
                  <th className="px-4 py-2.5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-2.5 text-right text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[...due, ...overdue].map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-red-50/30 transition-colors"
                  >
                    <td className="px-4 py-3 text-sm font-bold text-indigo-600">
                      {item.asset}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {item.building}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {item.unit}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {item.service}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDisplayDate(item.nextServiceDate)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-bold ${
                          item.scheduleStatus === "OVERDUE"
                            ? "text-red-600"
                            : "text-amber-600"
                        }`}
                      >
                        {item.scheduleStatus === "OVERDUE"
                          ? `${item.daysUntilDue} days overdue`
                          : "Due today"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <PMStatusBadge status={item.scheduleStatus} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => onStartMaintenance(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-sm transition-all"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        Start Maintenance
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {upcoming.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Upcoming Maintenance
            </h2>
            <button
              onClick={onNavigateToList}
              className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="px-4 py-2.5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Asset
                  </th>
                  <th className="px-4 py-2.5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Building
                  </th>
                  <th className="px-4 py-2.5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Unit
                  </th>
                  <th className="px-4 py-2.5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Service
                  </th>
                  <th className="px-4 py-2.5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Frequency
                  </th>
                  <th className="px-4 py-2.5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Last Service
                  </th>
                  <th className="px-4 py-2.5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Next Due
                  </th>
                  <th className="px-4 py-2.5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {upcoming.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-indigo-50/20 transition-colors cursor-pointer"
                    onClick={() => onEditPlan(item)}
                  >
                    <td className="px-4 py-3 text-sm font-bold text-indigo-600">
                      {item.asset}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {item.building}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {item.unit}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {item.service}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-500">
                      Every {item.frequencyValue} {item.frequencyUnit}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDisplayDate(item.lastServiceDate)}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDisplayDate(item.nextServiceDate)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-semibold text-blue-600">
                        Due in {item.daysUntilDue} days
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

   

      {due.length === 0 && overdue.length === 0 && upcoming.length === 0 && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-12 text-center">
          <CalendarCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-500">
            All maintenance is on track. No upcoming, due, or overdue items.
          </p>
        </div>
      )}
    </div>
  );
};

export default PreventiveMaintenanceDashboard;
