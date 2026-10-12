import React, { useEffect, useMemo, useState } from "react";
import {
  FaGauge,
  FaWrench,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaTrafficLight,
  FaUsers,
  FaSearch,
  FaCalendarAlt,
  FaDollyFlatbed,
  FaLightbulb,
} from "react-icons/fa";
import axios from "axios";
import { BASE_URL, companyCode } from "../../databaseName";
import { useNavigate } from "react-router-dom";

const DEFAULT_MAX_BAYS = 3;
const SHIFT_HOURS = 8;

const BAY_NAMES = [
  "Lift Bay 1 (Heavy Engine)",
  "Lift Bay 2 (Lube & Oil)",
  "Lift Bay 3 (AC & Electric)",
  "Lift Bay 4 (General Service)",
  "Alignment Pit & Balancer",
  "Wash & Detailing Bay",
];

const SPECIALTY_KEYWORDS = [
  { keyword: "Engine", label: "Engine & Suspension Specialist", task: "ENGINE" },
  { keyword: "AC", label: "AC & Climate Control Specialist", task: "AC" },
  { keyword: "Euro", label: "Euro Brand Specialist", task: "EURO" },
  { keyword: "Diagnostic", label: "Diagnostic Technician", task: "ENGINE" },
  { keyword: "Electric", label: "Electrical Specialist", task: "ENGINE" },
  { keyword: "Body", label: "Body Shop Technician", task: "ENGINE" },
  { keyword: "Quality", label: "Quality Control Inspector", task: "ENGINE" },
];

export default function CapacityPlanning() {
  const [selectedTaskType, setSelectedTaskType] = useState("");
  const [technicianData, setTechnicianData] = useState([]);
  const [allJobs, setAllJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchTechnicians(), fetchJobs()]).finally(() =>
      setLoading(false)
    );
  }, []);

  const fetchTechnicians = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=PICK_TECHNICIAN&deptno=HO&SEARCH=NA`
      );
      setTechnicianData(response.data || []);
    } catch (err) {
      console.error("Error fetching technicians:", err);
    }
  };

  const fetchJobs = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST&deptno=HO&JobNo=NA&searchKey=NA`
      );
      setAllJobs(response.data || []);
    } catch (err) {
      console.error("Error fetching jobs:", err);
    }
  };

  const getSpecialty = (name) => {
    const upper = name?.toUpperCase() || "";
    for (const s of SPECIALTY_KEYWORDS) {
      if (upper.includes(s.keyword.toUpperCase())) return s.label;
    }
    return "General Service Technician";
  };

  const getTaskType = (name) => {
    const upper = name?.toUpperCase() || "";
    for (const s of SPECIALTY_KEYWORDS) {
      if (upper.includes(s.keyword.toUpperCase())) return s.task;
    }
    return "ENGINE";
  };

  const techRoster = useMemo(() => {
    return (technicianData || []).map((tech, idx) => {
      const techName = tech?.Uname?.trim() || "Unknown";
      const pendingHours = Number(tech?.PendingHrs) || 0;

      const techJobs = (allJobs || []).filter((job) => {
        const assignedTech = job.Technician?.trim()?.toLowerCase() || "";
        return assignedTech === techName.toLowerCase();
      });

      const activeJobs = techJobs.map((job) => ({
        id: job.Jno || `JOB-${idx}`,
        vehicle: `${job.Model || job.Make || "N/A"} (${job.Regno || ""})`,
        task: job.STATUS || "In Progress",
        remainingHours: pendingHours > 0 ? pendingHours / techJobs.length || 0.5 : 0.5,
      }));

      const totalHours = pendingHours || activeJobs.reduce((sum, j) => sum + j.remainingHours, 0);

      let status = "Optimal";
      if (totalHours === 0) status = "Underloaded";
      else if (totalHours > 6) status = "Overloaded";

      const availabilityTime =
        totalHours === 0
          ? "Available Immediately"
          : `In ${totalHours} hrs`;

      return {
        id: tech.Uname || `TECH-${idx}`,
        name: techName,
        specialty: getSpecialty(techName),
        avatar: techName.charAt(0).toUpperCase(),
        maxBays: DEFAULT_MAX_BAYS,
        activeJobs,
        totalHoursAssigned: totalHours,
        status,
        availabilityTime,
        taskType: getTaskType(techName),
      };
    });
  }, [technicianData, allJobs]);

  const bays = useMemo(() => {
    const assignedTechs = [...techRoster]
      .filter((t) => t.activeJobs.length > 0)
      .sort((a, b) => b.activeJobs.length - a.activeJobs.length);

    return BAY_NAMES.map((name, idx) => {
      const tech = assignedTechs[idx];
      const occupied = !!tech;
      return {
        id: `BAY-${idx + 1}`,
        name,
        occupied,
        vehicle: occupied ? tech.activeJobs[0]?.vehicle || "" : "",
        tech: occupied ? tech.name : "",
      };
    });
  }, [techRoster]);

  const metrics = useMemo(() => {
    const totalTechs = techRoster.length;
    const busyTechs = techRoster.filter((t) => t.activeJobs.length > 0).length;
    const freeTechsCount = totalTechs - busyTechs;
    const totalWorkHours = techRoster.reduce((sum, t) => sum + t.totalHoursAssigned, 0);
    const capacityPercentage =
      totalTechs > 0
        ? Math.round((totalWorkHours / (totalTechs * SHIFT_HOURS)) * 100)
        : 0;
    const occupiedBaysCount = bays.filter((b) => b.occupied).length;

    return {
      busyTechs,
      freeTechsCount,
      overallLoad: capacityPercentage,
      occupiedBays: `${occupiedBaysCount}/${bays.length} occupied`,
    };
  }, [techRoster, bays]);

  const smartRecommendation = useMemo(() => {
    if (!selectedTaskType) return null;
    const sortedTechs = [...techRoster].sort(
      (a, b) => a.totalHoursAssigned - b.totalHoursAssigned
    );
    const candidate = sortedTechs.find(
      (t) => t.taskType === selectedTaskType && t.status !== "Overloaded"
    );
    return candidate || sortedTechs[0];
  }, [selectedTaskType, techRoster]);

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "Underloaded":
        return "bg-green-100 text-green-800 border-green-200";
      case "Optimal":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Overloaded":
        return "bg-rose-100 text-rose-800 border-rose-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const getLoadBarColor = (hours) => {
    if (hours === 0) return "bg-slate-200";
    if (hours < 3.0) return "bg-green-500";
    if (hours <= 5.0) return "bg-amber-500";
    return "bg-red-500";
  };

  const navigate = useNavigate()

  const onBackClick = () => {
    navigate(`/StoreManagerDashboard`);
  }

  return (
    <div className="mx-auto max-w-[90vw] overflow-hidden font-sans text-slate-800">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 px-6 py-5 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">



        {/* <div className="bg-slate-850 border border-slate-700 rounded-xl px-4 py-2 flex items-center gap-3">
          <div className="relative w-10 h-10 flex items-center justify-center">
            <svg className="w-10 h-10 transform -rotate-90">
              <circle
                cx="20" cy="20" r="16"
                stroke="#374151" strokeWidth="3.5" fill="transparent"
              />
              <circle
                cx="20" cy="20" r="16"
                stroke={
                  metrics.overallLoad > 70
                    ? "#EF4444"
                    : metrics.overallLoad > 40
                      ? "#F59E0B"
                      : "#10B981"
                }
                strokeWidth="3.5"
                fill="transparent"
                strokeDasharray={100}
                strokeDashoffset={100 - metrics.overallLoad}
              />
            </svg>
            <span className="absolute text-[10px] font-bold text-white">
              {metrics.overallLoad}%
            </span>
          </div>
          <div className="text-xs">
            <span className="text-slate-400 block font-semibold uppercase text-[9px]">
              Workshop Load
            </span>
            <span className="font-bold text-white">
              {techRoster.length * SHIFT_HOURS}h Shift Cap
            </span>
          </div>
        </div> */}

        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <FaTrafficLight className="text-indigo-400" />
            Workshop Capacity Planning & Optimizer
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {loading
              ? "Loading..."
              : `${techRoster.length} technicians · ${allJobs.length} jobs in system`}
          </p>
        </div>

        <button onClick={onBackClick} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg bg-white hover:bg-slate-50 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back
        </button>
      </div>

      {loading ? (
        <div className="p-10 text-center text-slate-400">Loading capacity data...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
          {/* Left Hand: Analytics & Bay Status (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">
                  Free Staff
                </span>
                <span className="text-lg font-bold text-green-600 block mt-1">
                  {metrics.freeTechsCount} Techs
                </span>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">
                  Busy Staff
                </span>
                <span className="text-lg font-bold text-indigo-600 block mt-1">
                  {metrics.busyTechs} Techs
                </span>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">
                  Bays Occupied
                </span>
                <span className="text-xs font-bold text-slate-900 block mt-2.5 truncate">
                  {metrics.occupiedBays}
                </span>
              </div>
            </div>

            {/* Smart Allocation Suggester */}
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 shadow-sm">
              <h4 className="text-xs font-bold text-indigo-900 flex items-center gap-1.5 mb-2.5">
                <FaLightbulb className="text-indigo-600" />
                Smart Job Allocator Optimizer
              </h4>
              <p className="text-[11px] text-indigo-800 mb-3.5">
                Select the upcoming repair category to find the lowest-workload
                specialist immediately:
              </p>

              <div className="grid grid-cols-3 gap-2">
                {["ENGINE", "AC", "EURO"].map((type) => (
                  <button
                    key={type}
                    onClick={() => setSelectedTaskType(type)}
                    className={`py-1.5 rounded-lg border text-center text-xs font-semibold transition-all ${selectedTaskType === type
                        ? "bg-indigo-600 border-indigo-600 text-white shadow"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-indigo-100"
                      }`}
                  >
                    {type === "ENGINE"
                      ? "Engine"
                      : type === "AC"
                        ? "AC Leak"
                        : "Euro / German"}
                  </button>
                ))}
              </div>

              {smartRecommendation && (
                <div className="mt-4 p-3 bg-white border border-indigo-200 rounded-lg flex items-center justify-between">
                  <div>
                    <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded">
                      RECOMMENDED MATCH
                    </span>
                    <h5 className="font-bold text-xs text-slate-900 mt-1">
                      {smartRecommendation.name}
                    </h5>
                    <p className="text-[10px] text-indigo-700 font-semibold">
                      {smartRecommendation.specialty}
                    </p>
                  </div>
                  <div className="text-right text-[10px]">
                    <span className="text-slate-500 block">
                      Load: {smartRecommendation.totalHoursAssigned} hrs
                    </span>
                    <span className="text-emerald-600 font-semibold">
                      {smartRecommendation.availabilityTime}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Service Bays */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
              <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-3 uppercase tracking-wider">
                <FaDollyFlatbed className="text-slate-400" />
                Physical Service Lift / Bay Status
              </h4>
              <div className="grid grid-cols-1 gap-2.5">
                {bays.map((bay) => (
                  <div
                    key={bay.id}
                    className="p-2.5 rounded-lg border border-slate-150 flex items-center justify-between text-xs bg-slate-50/50"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${bay.occupied ? "bg-amber-500" : "bg-green-500"
                          }`}
                      ></span>
                      <div>
                        <span className="font-bold text-slate-800 block text-[11px]">
                          {bay.name}
                        </span>
                        {bay.occupied ? (
                          <span className="text-[10px] text-slate-500">
                            {bay.vehicle} • {bay.tech}
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">
                            Lift is empty
                          </span>
                        )}
                      </div>
                    </div>
                    {bay.occupied ? (
                      <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
                        Occupied
                      </span>
                    ) : (
                      <span className="text-[9px] bg-green-100 text-green-800 font-bold px-2 py-0.5 rounded-full">
                        Free
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Hand: Workload Grid (7 cols) */}
          <div className="lg:col-span-7 space-y-4 border-l border-slate-100 lg:pl-6">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-semibold text-slate-700">
                Technician Load & Roster Matrix
              </h3>
              <span className="text-xs text-slate-400">
                Shift Availability: {SHIFT_HOURS} hrs/day
              </span>
            </div>

            <div className="space-y-3.5 max-h-[640px] overflow-y-auto pr-1">
              {techRoster.map((tech, idx) => {
                const capacityPercent = Math.min(
                  100,
                  Math.round((tech.totalHoursAssigned / SHIFT_HOURS) * 100)
                );

                return (
                  <div
                    key={tech.id || idx}
                    className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3.5 hover:border-slate-300 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs border border-slate-250">
                          {tech.avatar}
                        </div>
                        <div>
                          <h4 className="font-bold text-xs text-slate-900">
                            {tech.name}
                          </h4>
                          <span className="text-[10px] text-slate-500 block">
                            {tech.specialty}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span
                          className={`inline-block text-[9px] font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadgeClass(
                            tech.status
                          )}`}
                        >
                          {tech.status} ({tech.totalHoursAssigned} hrs)
                        </span>
                        <span className="text-[10px] text-slate-400 block mt-1">
                          Avail: {tech.availabilityTime}
                        </span>
                      </div>
                    </div>

                    {/* Workload Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase">
                        <span>Shift Capacity Load</span>
                        <span>{capacityPercent}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${getLoadBarColor(
                            tech.totalHoursAssigned
                          )}`}
                          style={{ width: `${capacityPercent}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Active Jobs */}
                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                        Assigned Active Jobs ({tech.activeJobs.length})
                      </span>
                      {tech.activeJobs.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {tech.activeJobs.map((job) => (
                            <div
                              key={job.id}
                              className="p-2 border border-slate-150 rounded-lg bg-slate-50/50 flex flex-col justify-between"
                            >
                              <div>
                                <div className="flex items-center justify-between text-[10px] font-bold text-slate-900">
                                  <span>#{job.id}</span>
                                  <span className="text-indigo-600 font-semibold">
                                    {job.remainingHours}h left
                                  </span>
                                </div>
                                <p className="text-[10px] text-slate-600 font-medium truncate mt-0.5">
                                  {job.vehicle}
                                </p>
                              </div>
                              <span className="text-[9px] text-slate-400 mt-1.5 block italic border-t border-slate-100/60 pt-1">
                                {job.task}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 p-2 bg-green-50/50 border border-green-100 text-[10px] text-green-700 rounded-lg font-medium">
                          <FaCheckCircle className="flex-shrink-0" />
                          <span>Ready to accept new job cards.</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
