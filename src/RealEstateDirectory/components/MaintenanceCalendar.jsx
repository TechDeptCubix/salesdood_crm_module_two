import React, { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";

const MaintenanceCalendar = ({ requests = [], onRequestClick }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthName = currentDate.toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  const today = new Date();
  const isToday = (day) =>
    day === today.getDate() &&
    month === today.getMonth() &&
    year === today.getFullYear();

  const requestsByDate = useMemo(() => {
    const map = {};
    requests.forEach((r) => {
      const dateStr = r.DueDate || r.CreatedDate;
      if (!dateStr) return;
      const d = new Date(dateStr);
      if (d.getMonth() === month && d.getFullYear() === year) {
        const day = d.getDate();
        if (!map[day]) map[day] = [];
        map[day].push(r);
      }
    });
    return map;
  }, [requests, month, year]);

  const statusColor = (status) => {
    const colors = {
      PENDING: "bg-amber-400",
      IN_PROGRESS: "bg-blue-400",
      COMPLETED: "bg-emerald-400",
      CANCELLED: "bg-slate-400",
    };
    return colors[status] || "bg-slate-400";
  };

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center">
            <Calendar size={18} className="text-indigo-600" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Maintenance Calendar
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={goToToday}
            className="px-3 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
          >
            Today
          </button>
          <button
            onClick={prevMonth}
            className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <ChevronLeft size={16} className="text-slate-600" />
          </button>
          <span className="text-sm font-bold text-slate-800 min-w-[140px] text-center">
            {monthName}
          </span>
          <button
            onClick={nextMonth}
            className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <ChevronRight size={16} className="text-slate-600" />
          </button>
        </div>
        <div></div>
      </div>

      <div className="p-4">
        <div className="grid grid-cols-7 gap-1 mb-2">
          {dayLabels.map((day) => (
            <div
              key={day}
              className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider py-1"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDayOfMonth }).map((_, i) => (
            <div key={`empty-${i}`} className="h-24 sm:h-28" />
          ))}

          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dayRequests = requestsByDate[day] || [];
            const todayFlag = isToday(day);
            const maxShow = 2;
            const overflow = dayRequests.length - maxShow;

            return (
              <div
                key={day}
                className={`h-24 sm:h-28 p-1.5 rounded-lg border transition-all cursor-default ${
                  todayFlag
                    ? "border-indigo-300 bg-indigo-50/50 ring-1 ring-indigo-200"
                    : "border-slate-100 hover:border-slate-200 hover:bg-slate-50/50"
                }`}
              >
                <div
                  className={`text-xs font-bold mb-1 ${
                    todayFlag
                      ? "text-indigo-600"
                      : "text-slate-600"
                  }`}
                >
                  {todayFlag && (
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] mr-1">
                      {day}
                    </span>
                  )}
                  {!todayFlag && day}
                </div>
                <div className="space-y-0.5 overflow-hidden">
                  {dayRequests.slice(0, maxShow).map((req) => (
                    <button
                      key={req.MaintenanceID || req.id}
                      onClick={() => onRequestClick?.(req)}
                      className="w-full text-left flex items-center gap-1 px-1 py-0.5 rounded text-[9px] font-semibold truncate hover:opacity-80 transition-opacity bg-white border border-slate-100 shadow-xs"
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${statusColor(
                          req.Status
                        )}`}
                      />
                      <span className="truncate text-slate-700">
                        {req.Title || "Untitled"}
                      </span>
                    </button>
                  ))}
                  {overflow > 0 && (
                    <div className="text-[9px] font-bold text-slate-400 pl-1">
                      +{overflow} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-4 mt-4 pt-3 border-t border-slate-100">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Legend:
          </span>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span className="text-[10px] font-semibold text-slate-500">
              Pending
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-400" />
            <span className="text-[10px] font-semibold text-slate-500">
              In Progress
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-[10px] font-semibold text-slate-500">
              Completed
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-slate-400" />
            <span className="text-[10px] font-semibold text-slate-500">
              Cancelled
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MaintenanceCalendar;
