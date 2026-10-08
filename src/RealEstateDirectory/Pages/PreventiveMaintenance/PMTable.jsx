import React, { useState, useRef, useEffect } from "react";
import {
  Eye,
  Edit3,
  Pause,
  Play,
  MoreVertical,
  Calendar,
} from "lucide-react";
import PMStatusBadge from "./PMStatusBadge";

const formatDisplayDate = (dateStr) => {
  if (!dateStr) return "-";
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
};

const PMTable = ({ plans, onView, onEdit, onTogglePause }) => {
  const [openDropdown, setOpenDropdown] = useState(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm max-h-[66vh] overflow-auto">
      <div className="overflow-y-auto">
        <table className="w-full">
          <thead className="sticky top-0 z-10">
            <tr className="bg-slate-50/50 border-b border-slate-100">
              <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                PM No
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Asset
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Building
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Unit
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Service
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Frequency
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Last Service
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Next Due
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Status
              </th>
              <th className="px-4 py-3 text-right text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {plans.length === 0 ? (
              <tr>
                <td
                  colSpan={10}
                  className="px-4 py-12 text-center text-sm text-slate-400"
                >
                  No preventive maintenance plans found.
                </td>
              </tr>
            ) : (
              plans.map((plan) => (
                <tr
                  key={plan.id}
                  className="hover:bg-indigo-50/20 transition-colors"
                >
                  <td className="px-4 py-3">
                    <span className="text-sm font-bold text-indigo-600">
                      {plan.pmNo}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-semibold text-slate-700">
                      {plan.asset}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-slate-600">
                      {plan.building}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-slate-600">{plan.unit}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-slate-600">
                      {plan.service}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-medium text-slate-500">
                      Every {plan.frequencyValue} {plan.frequencyUnit}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-slate-500">
                      {formatDisplayDate(plan.lastServiceDate)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-slate-500">
                      {formatDisplayDate(plan.nextServiceDate)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <PMStatusBadge status={plan.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="relative inline-block" ref={dropdownRef}>
                      <button
                        onClick={() =>
                          setOpenDropdown(
                            openDropdown === plan.id ? null : plan.id
                          )
                        }
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {openDropdown === plan.id && (
                        <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl border border-slate-200 shadow-xl z-20 py-1">
                          <button
                            onClick={() => {
                              onView(plan);
                              setOpenDropdown(null);
                            }}
                            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                          >
                            <Eye className="w-4 h-4 text-slate-400" />
                            View Details
                          </button>
                          <button
                            onClick={() => {
                              onEdit(plan);
                              setOpenDropdown(null);
                            }}
                            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                          >
                            <Edit3 className="w-4 h-4 text-slate-400" />
                            Edit Plan
                          </button>
                          {plan.status !== "CANCELLED" && (
                            <button
                              onClick={() => {
                                onTogglePause(plan.id);
                                setOpenDropdown(null);
                              }}
                              className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                            >
                              {plan.status === "ACTIVE" ? (
                                <>
                                  <Pause className="w-4 h-4 text-amber-500" />
                                  Pause Plan
                                </>
                              ) : (
                                <>
                                  <Play className="w-4 h-4 text-emerald-500" />
                                  Resume Plan
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PMTable;
