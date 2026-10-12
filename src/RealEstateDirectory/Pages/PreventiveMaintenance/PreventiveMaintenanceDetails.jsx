import React from "react";
import {
  ArrowLeft,
  Edit3,
  Pause,
  Play,
  Wrench,
  Calendar,
  Building2,
  MapPin,
  Cog,
} from "lucide-react";
import PMStatusBadge from "./PMStatusBadge";
import PMHistory from "./PMHistory";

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
  if (diff < 0) return { status: "OVERDUE", text: `${Math.abs(diff)} days overdue` };
  if (diff === 0) return { status: "DUE", text: "Due today" };
  return { status: "UPCOMING", text: `Due in ${diff} days` };
};

const PreventiveMaintenanceDetails = ({
  plan,
  onBack,
  onEdit,
  onTogglePause,
  onStartMaintenance,
}) => {
  if (!plan) return null;

  const schedule = getScheduleStatus(plan.nextServiceDate);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                {plan.pmNo}
              </h1>
              <PMStatusBadge status={plan.status} />
            </div>
            <p className="text-sm text-slate-500 mt-0.5">{plan.service}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {plan.status !== "CANCELLED" && (
            <button
              onClick={() => onTogglePause(plan.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold border transition-all ${
                plan.status === "ACTIVE"
                  ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
              }`}
            >
              {plan.status === "ACTIVE" ? (
                <>
                  <Pause className="w-4 h-4" /> Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" /> Resume
                </>
              )}
            </button>
          )}
          <button
            onClick={() => onEdit(plan)}
            className="flex items-center gap-2 px-3 py-2 bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg text-sm font-semibold shadow-2xs transition-all"
          >
            <Edit3 className="w-4 h-4" />
            Edit
          </button>
          {plan.status === "ACTIVE" && schedule.status !== "UPCOMING" && (
            <button
              onClick={() => onStartMaintenance(plan)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all"
            >
              <Wrench className="w-4 h-4" />
              Start Maintenance
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Overview
              </h2>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-2 gap-5">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <Cog className="w-4 h-4 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Asset
                    </p>
                    <p className="text-sm font-semibold text-slate-700 mt-0.5">
                      {plan.asset}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 bg-indigo-50 rounded-lg">
                    <Building2 className="w-4 h-4 text-indigo-500" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Building
                    </p>
                    <p className="text-sm font-semibold text-slate-700 mt-0.5">
                      {plan.building}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 bg-emerald-50 rounded-lg">
                    <MapPin className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Unit
                    </p>
                    <p className="text-sm font-semibold text-slate-700 mt-0.5">
                      {plan.unit}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 bg-amber-50 rounded-lg">
                    <Calendar className="w-4 h-4 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Service
                    </p>
                    <p className="text-sm font-semibold text-slate-700 mt-0.5">
                      {plan.service}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Maintenance History
              </h2>
            </div>
            <div className="p-5">
              <PMHistory history={plan.history || []} />
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Schedule
              </h2>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Frequency
                </p>
                <p className="text-sm font-semibold text-slate-700 mt-1">
                  Every {plan.frequencyValue} {plan.frequencyUnit}
                </p>
              </div>
              <div className="border-t border-slate-100 pt-3">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Last Service
                </p>
                <p className="text-sm font-semibold text-slate-700 mt-1">
                  {formatDisplayDate(plan.lastServiceDate)}
                </p>
              </div>
              <div className="border-t border-slate-100 pt-3">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Next Service
                </p>
                <p className="text-sm font-semibold text-slate-700 mt-1">
                  {formatDisplayDate(plan.nextServiceDate)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Status
              </h2>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Plan Status
                </span>
                <PMStatusBadge status={plan.status} />
              </div>
              <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Schedule
                </span>
                <PMStatusBadge status={schedule.status} />
              </div>
              <div className="border-t border-slate-100 pt-3">
                <span className="text-xs font-semibold text-slate-500">
                  {schedule.text}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreventiveMaintenanceDetails;
