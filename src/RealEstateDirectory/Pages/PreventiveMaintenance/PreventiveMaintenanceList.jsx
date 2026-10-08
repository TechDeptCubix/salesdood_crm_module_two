import React, { useState, useMemo } from "react";
import { Plus } from "lucide-react";
import PMFilters from "./PMFilters";
import PMTable from "./PMTable";

const PreventiveMaintenanceList = ({
  plans,
  onNewPlan,
  onViewPlan,
  onEditPlan,
  onTogglePause,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    building: "",
    status: "",
    frequency: "",
    service: "",
    scheduleStatus: "",
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const getScheduleStatus = (nextServiceDate) => {
    const next = new Date(nextServiceDate);
    next.setHours(0, 0, 0, 0);
    const diff = Math.ceil((next - today) / (1000 * 60 * 60 * 24));
    if (diff < 0) return "OVERDUE";
    if (diff === 0) return "DUE";
    return "UPCOMING";
  };

  const filteredPlans = useMemo(() => {
    let result = [...plans];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.pmNo.toLowerCase().includes(q) ||
          p.asset.toLowerCase().includes(q) ||
          p.building.toLowerCase().includes(q) ||
          p.unit.toLowerCase().includes(q) ||
          p.service.toLowerCase().includes(q)
      );
    }

    if (filters.building) {
      result = result.filter((p) => p.building === filters.building);
    }
    if (filters.status) {
      result = result.filter((p) => p.status === filters.status);
    }
    if (filters.service) {
      result = result.filter((p) => p.service === filters.service);
    }
    if (filters.frequency) {
      result = result.filter((p) => p.frequencyUnit === filters.frequency);
    }
    if (filters.scheduleStatus) {
      result = result.filter(
        (p) => p.status === "ACTIVE" && getScheduleStatus(p.nextServiceDate) === filters.scheduleStatus
      );
    }

    return result;
  }, [plans, searchQuery, filters]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Preventive Maintenance
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage preventive maintenance plans and schedules.
          </p>
        </div>
        <button
          onClick={onNewPlan}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          New Plan
        </button>
      </div>

      <div className="flex justify-between items-end">

        <PMFilters
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          filters={filters}
          setFilters={setFilters}
        />

        <div className="text-xs font-semibold text-slate-400">
          Showing {filteredPlans.length} of {plans.length} plans
        </div>
      </div>

      <PMTable
        plans={filteredPlans}
        onView={onViewPlan}
        onEdit={onEditPlan}
        onTogglePause={onTogglePause}
      />
    </div>
  );
};

export default PreventiveMaintenanceList;
