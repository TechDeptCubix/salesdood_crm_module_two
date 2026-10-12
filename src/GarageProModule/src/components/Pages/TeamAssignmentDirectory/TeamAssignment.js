import React, { useState, useMemo, useEffect } from "react";
import {
  FaUsers,
  FaWrench,
  FaCheck,
  FaClock,
  FaTimes,
  FaUserCog,
  FaBriefcase,
  FaUserShield,
  FaLayerGroup,
} from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { BASE_URL, companyCode } from "../../databaseName";

const ROLE_PRIORITY = [
  "Service Manager",
  "Workshop Supervisor",
  "Supervisor",
  "Quality Controller",
  "Senior Technician",
  "Diagnostic Technician",
  "Bodyshop Technician",
  "Technician",
  "Mechanic",
  "Helper",
  "Assistant",
  "Parts Coordinator",
  "Store Keeper",
  "Receptionist",
  "Service Advisor",
];

const DUMMY_EMPLOYEES = [
  { id: "EMP001", name: "Raghu", designation: "Mechanic", status: "Available" },
  { id: "EMP002", name: "Suresh", designation: "Supervisor", status: "Available" },
  { id: "EMP003", name: "Maria", designation: "Diagnostic Technician", status: "Available" },
  { id: "EMP004", name: "Ahmed Khan", designation: "Service Manager", status: "Available" },
  { id: "EMP005", name: "Fatima Alavi", designation: "Parts Coordinator", status: "Available" },
  { id: "EMP006", name: "John", designation: "Store Keeper", status: "Available" },
  { id: "EMP007", name: "Priya", designation: "Assistant", status: "Available" },
  { id: "EMP008", name: "Omar Hassan", designation: "Senior Technician", status: "Available" },
  { id: "EMP009", name: "Lakshmi", designation: "Receptionist", status: "Available" },
  { id: "EMP010", name: "Carlos", designation: "Bodyshop Technician", status: "Available" },
  { id: "EMP011", name: "David Smith", designation: "Mechanic", status: "Available" },
  { id: "EMP012", name: "Aisha Begum", designation: "Quality Controller", status: "Available" },
];

export default function TeamAssignment({ onAssignmentSave }) {
  const navigate = useNavigate();
  const location = useLocation();
  const jobState = location.state || {};

  // const [employees, setEmployees] = useState([]);
  const [employees, setEmployees] = useState(DUMMY_EMPLOYEES);
  const [teams, setTeams] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTeamId, setSelectedTeamId] = useState(null);

  useEffect(() => {
    const storedTeams = localStorage.getItem("garageTeams");
    if (storedTeams) {
      try {
        setTeams(JSON.parse(storedTeams));
      } catch {}
    }
    // TODO: temporarily showing dummy employees. Fetch logic kept intact below.
    // fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    // these are returning unknown employees 
    try {
      const response = await axios.get(
        `${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=PICK_TECHNICIAN&deptno=HO&SEARCH=NA`
      );
      const data = response.data;
      if (data && data.length > 0) {
        const mapped = data.map((emp, idx) => ({
          id: emp.EmpId || `EMP-${idx}`,
          name: emp.Name || emp.name || "Unknown",
          designation: emp.JobTitle || emp.designation || "Technician",
          status: "Available",
        }));
        // setEmployees(mapped);
      } else {
        loadFallbackEmployees();
      }
    } catch {
      loadFallbackEmployees();
    }
  };

  useEffect(()=>{
    console.log("employees:",employees)
  },[employees])

  const loadFallbackEmployees = () => {
    const stored = localStorage.getItem("garageEmployees");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        const mapped = parsed.map((emp, idx) => ({
          id: emp.EmpId || `EMP-${idx}`,
          name: emp.Name || emp.name || "Unknown",
          designation: emp.JobTitle || emp.designation || emp.Role || "Technician",
          status: "Available",
        }));
        // setEmployees(mapped);
        return;
      } catch {}
    }
    const DUMMY_EMPLOYEES = [
      { id: "EMP001", name: "Raghu", designation: "Mechanic", status: "Available" },
      { id: "EMP002", name: "Suresh", designation: "Supervisor", status: "Available" },
      { id: "EMP003", name: "Maria", designation: "Diagnostic Technician", status: "Available" },
      { id: "EMP004", name: "Ahmed Khan", designation: "Service Manager", status: "Available" },
      { id: "EMP005", name: "Fatima Alavi", designation: "Parts Coordinator", status: "Available" },
      { id: "EMP006", name: "John", designation: "Store Keeper", status: "Available" },
      { id: "EMP007", name: "Priya", designation: "Assistant", status: "Available" },
      { id: "EMP008", name: "Omar Hassan", designation: "Senior Technician", status: "Available" },
      { id: "EMP009", name: "Lakshmi", designation: "Receptionist", status: "Available" },
      { id: "EMP010", name: "Carlos", designation: "Bodyshop Technician", status: "Available" },
      { id: "EMP011", name: "David Smith", designation: "Mechanic", status: "Available" },
      { id: "EMP012", name: "Aisha Begum", designation: "Quality Controller", status: "Available" },
    ];
    setEmployees(DUMMY_EMPLOYEES);
  };

  const activeJob = useMemo(() => ({
    id: jobState.jobId || "JC-1052",
    vehicle: `${jobState.vehicle || "Vehicle"} (${jobState.regNo || "Reg"})`,
    advisor: jobState.advisor || "Advisor",
    customer: jobState.customer || "",
    phone: jobState.phone || "",
    complaints: (jobState.tasks && jobState.tasks.length > 0
      ? jobState.tasks
      : [
          { id: 1, text: "Brake noise while braking at high speed", type: "Suspension & Brakes" },
          { id: 2, text: "AC air blower is weak and blowing warm air", type: "AC & Electrical" },
          { id: 3, text: "Perform 120,000 km general service", type: "Routine Lube Service" },
        ]
    ),
    standardLaborHours: 6.5,
  }), [jobState]);

  const [assignedTeam, setAssignedTeam] = useState({
    leadId: "",
    supportIds: [],
    apprenticeId: "",
    inspectorId: "",
  });

  const [taskAssignments, setTaskAssignments] = useState({});

  const filteredTechs = useMemo(() => {
    return employees.filter((t) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.designation.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, employees]);

  const assignmentStats = useMemo(() => {
    const totalStaff = [
      assignedTeam.leadId,
      ...assignedTeam.supportIds,
      assignedTeam.apprenticeId,
      assignedTeam.inspectorId,
    ].filter(Boolean).length;

    let estimatedHours = activeJob.standardLaborHours;
    if (assignedTeam.leadId) estimatedHours *= 0.85;
    if (assignedTeam.supportIds.length > 0) {
      estimatedHours *= Math.max(0.6, 1 - (assignedTeam.supportIds.length * 0.15));
    }
    if (assignedTeam.apprenticeId) estimatedHours *= 0.95;

    return {
      staffCount: totalStaff,
      estimatedCompletionTime: estimatedHours.toFixed(1) + " hours",
      timeSavings: (activeJob.standardLaborHours - estimatedHours).toFixed(1) + " hours saved",
    };
  }, [assignedTeam, activeJob]);

  const setRole = (techId, role) => {
    setAssignedTeam((prev) => {
      let updated = { ...prev };
      if (updated.leadId === techId) updated.leadId = "";
      updated.supportIds = updated.supportIds.filter(id => id !== techId);
      if (updated.apprenticeId === techId) updated.apprenticeId = "";
      if (updated.inspectorId === techId) updated.inspectorId = "";

      if (role === "lead") updated.leadId = techId;
      else if (role === "support") updated.supportIds.push(techId);
      else if (role === "apprentice") updated.apprenticeId = techId;
      else if (role === "inspector") updated.inspectorId = techId;

      return updated;
    });
  };

  const removeTechFromTeam = (techId) => {
    setAssignedTeam((prev) => ({
      ...prev,
      leadId: prev.leadId === techId ? "" : prev.leadId,
      supportIds: prev.supportIds.filter(id => id !== techId),
      apprenticeId: prev.apprenticeId === techId ? "" : prev.apprenticeId,
      inspectorId: prev.inspectorId === techId ? "" : prev.inspectorId,
    }));
    setTaskAssignments((prev) => {
      let next = { ...prev };
      Object.keys(next).forEach((key) => {
        if (next[key] === techId) next[key] = "";
      });
      return next;
    });
  };

  const assignTeamMembers = (team) => {
    const sorted = [...team.members].sort((a, b) => {
      const ia = ROLE_PRIORITY.indexOf(a.role);
      const ib = ROLE_PRIORITY.indexOf(b.role);
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    });

    const lead = sorted.find(m =>
      ["Service Manager", "Workshop Supervisor", "Supervisor", "Senior Technician", "Diagnostic Technician"].includes(m.role)
    );
    const qc = sorted.find(m => m.role === "Quality Controller");
    const helpers = sorted.filter(m => ["Helper", "Assistant"].includes(m.role));
    const supports = sorted.filter(m =>
      !["Service Manager", "Workshop Supervisor", "Supervisor", "Quality Controller", "Helper", "Assistant"].includes(m.role) &&
      m !== lead && m !== qc
    );

    setAssignedTeam({
      leadId: lead?.employeeId || supports[0]?.employeeId || "",
      supportIds: supports.map(s => s.employeeId),
      apprenticeId: helpers[0]?.employeeId || "",
      inspectorId: qc?.employeeId || "",
    });
  };

  const handleTaskDelegate = (complaintId, techId) => {
    setTaskAssignments((prev) => ({
      ...prev,
      [complaintId]: techId,
    }));
  };

  const getTechName = (id) => {
    const emp = employees.find(t => t.id === id);
    if (emp) return emp.name;
    const teamMember = teams.flatMap(t => t.members || []).find(m => m.employeeId === id);
    return teamMember?.name || "Unassigned";
  };

  const handleSubmitAssignment = () => {
    if (!assignedTeam.leadId) {
      alert("Please assign a Lead Mechanic before dispatching the Job Card to the workshop floor.");
      return;
    }

    const payload = {
      jobId: activeJob.id,
      assignedTeam,
      taskAssignments,
      estimatedCompletion: assignmentStats.estimatedCompletionTime,
    };

    if (onAssignmentSave) {
      onAssignmentSave(payload);
    } else {
      localStorage.setItem("technicianAssigned_" + activeJob.id, "true");
      alert(`Job Card ${activeJob.id} has been dispatched! Assigned Lead: ${getTechName(assignedTeam.leadId)}. Est. Time: ${assignmentStats.estimatedCompletionTime}`);
    }
    navigate(-1);
  };

  const activeTeamList = useMemo(() => {
    return [
      assignedTeam.leadId,
      ...assignedTeam.supportIds,
      assignedTeam.apprenticeId,
    ].filter(Boolean);
  }, [assignedTeam]);

  return (
    <div className="mx-auto max-w-[90vw] bg-white overflow-hidden font-sans text-slate-800">

      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-5 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <FaUsers className="text-indigo-400" />
            {/* Workshop Scheduling & Team Assignment */}
            Technician / Team Assignment
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Dispatch jobs by assigning primary mechanics or assembling collaborative teams for multi-point repairs.
          </p>
        </div>
        {/* <div className="bg-indigo-900/50 border border-indigo-500/30 rounded-xl px-4 py-2 flex items-center gap-3">
          <FaClock className="text-indigo-300" />
          <div className="text-xs">
            <span className="text-slate-300 block">Est. Working Time</span>
            <span className="font-bold text-white text-sm">{assignmentStats.estimatedCompletionTime}</span>
            <span className="text-[10px] text-emerald-400 font-semibold block mt-0.5">{assignmentStats.timeSavings}</span>
          </div>
        </div> */}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">

        {/* Left Side: Technician Pool + Teams (5 cols) */}
        <div className="lg:col-span-5 space-y-6">

          {/* Technician Pool */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-700">Technician Pool</h3>
              <span className="text-xs text-slate-400">{employees.length} techs</span>
            </div>

            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <FaBriefcase size={12} />
              </span>
              <input
                type="text"
                placeholder="Search by name or designation..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-350 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500/20"
              />
            </div>

            <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
              {filteredTechs.map((tech) => {
                const isLead = assignedTeam.leadId === tech.id;
                const isSupport = assignedTeam.supportIds.includes(tech.id);
                const isApprentice = assignedTeam.apprenticeId === tech.id;
                const isInspector = assignedTeam.inspectorId === tech.id;
                const isAssigned = isLead || isSupport || isApprentice || isInspector;

                return (
                  <div
                    key={tech.id}
                    className={`p-3.5 rounded-xl border transition-all ${
                      isAssigned
                        ? "bg-indigo-50/40 border-indigo-200"
                        : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-600 border border-slate-200">
                          {tech.name?.charAt(0)?.toUpperCase() || "?"}
                        </div>
                        <div>
                          <h4 className="font-bold text-xs text-slate-900">{tech.name}</h4>
                          <p className="text-[10px] text-indigo-700 font-semibold mt-0.5">{tech.designation}</p>
                        </div>
                      </div>
                      <span className="inline-block font-bold px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800">
                        Available
                      </span>
                    </div>

                    <div className="mt-3.5 pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                      <button
                        onClick={() => setRole(tech.id, "lead")}
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-md flex items-center gap-1 transition-all ${
                          isLead
                            ? "bg-slate-900 text-white"
                            : "bg-slate-50 text-slate-600 hover:bg-slate-200 border border-slate-200"
                        }`}
                      >
                        <FaUserCog size={10} /> Lead
                      </button>
                      <button
                        onClick={() => setRole(tech.id, "support")}
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-md flex items-center gap-1 transition-all ${
                          isSupport
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-50 text-slate-600 hover:bg-slate-200 border border-slate-200"
                        }`}
                      >
                        <FaWrench size={10} /> Support
                      </button>
                      <button
                        onClick={() => setRole(tech.id, "apprentice")}
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-md flex items-center gap-1 transition-all ${
                          isApprentice
                            ? "bg-blue-600 text-white"
                            : "bg-slate-50 text-slate-600 hover:bg-slate-200 border border-slate-200"
                        }`}
                      >
                        Helper
                      </button>
                      <button
                        onClick={() => setRole(tech.id, "inspector")}
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-md flex items-center gap-1 transition-all ${
                          isInspector
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-50 text-slate-600 hover:bg-slate-200 border border-slate-200"
                        }`}
                      >
                        <FaUserShield size={10} /> Inspector
                      </button>
                    </div>
                  </div>
                );
              })}
              {filteredTechs.length === 0 && (
                <p className="text-xs text-slate-400 text-center py-4">No technicians found.</p>
              )}
            </div>
          </div>

          {/* Teams Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <FaLayerGroup className="text-indigo-600" />
                Saved Teams
              </h3>
              <span className="text-xs text-slate-400">{teams.length} teams</span>
            </div>

            <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
              {teams.map((team) => (
                <div
                  key={team.id}
                  onClick={() => {
                    setSelectedTeamId(team.id);
                    assignTeamMembers(team);
                  }}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    selectedTeamId === team.id
                      ? "bg-indigo-50 border-indigo-300 ring-1 ring-indigo-300"
                      : "bg-white border-slate-200 hover:border-indigo-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold">
                        {team.name?.charAt(0)?.toUpperCase() || "T"}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">{team.name}</p>
                        <p className="text-[10px] text-slate-500">{team.members?.length || 0} members</p>
                      </div>
                    </div>
                    {selectedTeamId === team.id && (
                      <FaCheck className="text-indigo-600" size={14} />
                    )}
                  </div>

                  {selectedTeamId === team.id && team.members && (
                    <div className="mt-2 pt-2 border-t border-indigo-200">
                      <div className="flex flex-wrap gap-1">
                        {team.members.map((m) => (
                          <span
                            key={m.employeeId}
                            className="text-[9px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded"
                          >
                            {m.name} ({m.role})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {teams.length === 0 && (
                <p className="text-xs text-slate-400 text-center py-4 italic">
                  No teams found. Create teams in Team Management.
                </p>
              )}
            </div>
          </div>

        </div>

        {/* Right Side: Active Job & Assign Details (7 cols) */}
        <div className="lg:col-span-7 space-y-6 border-l border-slate-100 lg:pl-6">

          {/* Active Job Specs */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 shadow-inner">
            <span className="text-[10px] bg-slate-200 text-slate-700 font-bold px-2 py-0.5 rounded">
              Active Job card: {activeJob.id}
            </span>
            <h4 className="font-bold text-sm text-slate-900 mt-2">{activeJob.vehicle}</h4>
            <p className="text-xs text-slate-500">
              Customer: {activeJob.customer || "—"} | Phone: {activeJob.phone || "—"} | Advisor: {activeJob.advisor} | Std Hours: {activeJob.standardLaborHours} hrs
            </p>
          </div>

          {/* Assigned Team Grid */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <FaUsers className="text-indigo-600" />
              Assigned Collaborative Team
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              {/* Lead Role Card */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-slate-950 text-white flex items-center justify-center text-xs font-bold">
                    L
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Lead Mechanic *</span>
                    <span className="font-bold text-xs text-slate-900">{getTechName(assignedTeam.leadId)}</span>
                  </div>
                </div>
                {assignedTeam.leadId && (
                  <button
                    onClick={() => removeTechFromTeam(assignedTeam.leadId)}
                    className="text-slate-400 hover:text-red-500 p-1"
                  >
                    <FaTimes size={12} />
                  </button>
                )}
              </div>

              {/* Inspector Role Card */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">
                    Q
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">QC & Road Inspector</span>
                    <span className="font-bold text-xs text-slate-900">{getTechName(assignedTeam.inspectorId)}</span>
                  </div>
                </div>
                {assignedTeam.inspectorId && (
                  <button
                    onClick={() => removeTechFromTeam(assignedTeam.inspectorId)}
                    className="text-slate-400 hover:text-red-500 p-1"
                  >
                    <FaTimes size={12} />
                  </button>
                )}
              </div>

              {/* Support Mechanics */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 sm:col-span-2 space-y-2">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Support Mechanics</span>
                {assignedTeam.supportIds.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {assignedTeam.supportIds.map((id) => (
                      <span
                        key={id}
                        className="bg-indigo-50 border border-indigo-100 text-indigo-800 text-xs px-2.5 py-1 rounded-lg flex items-center gap-1.5"
                      >
                        {getTechName(id)}
                        <button onClick={() => removeTechFromTeam(id)} className="text-indigo-400 hover:text-red-500">
                          <FaTimes size={10} />
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-slate-400 block italic">No auxiliary support technicians assigned yet.</span>
                )}
              </div>

              {/* Apprentice helper */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 sm:col-span-2 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center text-xs font-bold">
                    H
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Apprentice / Assistant</span>
                    <span className="font-bold text-xs text-slate-900">{getTechName(assignedTeam.apprenticeId)}</span>
                  </div>
                </div>
                {assignedTeam.apprenticeId && (
                  <button
                    onClick={() => removeTechFromTeam(assignedTeam.apprenticeId)}
                    className="text-slate-400 hover:text-red-500 p-1"
                  >
                    <FaTimes size={12} />
                  </button>
                )}
              </div>

            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Task Delegation section */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <FaWrench className="text-indigo-600" />
              Task Checklist
            </h3>

            <div className="space-y-3">
              {activeJob.complaints.map((comp) => (
                <div key={comp.id} className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[9px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded">
                      {comp.type}
                    </span>
                    <p className="text-xs font-semibold text-slate-900 mt-1">{comp.text}</p>
                  </div>
                  <div>
                    <select
                      value={taskAssignments[comp.id] || ""}
                      onChange={(e) => handleTaskDelegate(comp.id, e.target.value)}
                      className="text-xs bg-slate-50 border border-slate-350 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500/20"
                    >
                      <option value="">Choose technician...</option>
                      {activeTeamList.map((id) => (
                        <option key={id} value={id}>
                          {getTechName(id)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Action buttons */}
          <div className="flex justify-end gap-3">
            <button
              onClick={() => {
                setAssignedTeam({ leadId: "", supportIds: [], apprenticeId: "", inspectorId: "" });
                setTaskAssignments(activeJob.complaints.reduce((a, c) => ({ ...a, [c.id]: "" }), {}));
                setSelectedTeamId(null);
              }}
              className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-50"
            >
              Reset Assignment
            </button>
            <button
              onClick={handleSubmitAssignment}
              className="px-5 py-2 text-xs font-bold text-white bg-slate-950 hover:bg-slate-900 rounded-lg shadow-md flex items-center gap-1.5"
            >
              <FaCheck size={10} /> Dispatch Job Card
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
