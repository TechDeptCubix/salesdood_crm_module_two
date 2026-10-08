import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import Tooltip from "@mui/material/Tooltip";

import {
  Plus,
  Search,
  PenSquare,
  Trash2,
  Eye,
  Filter,
  Building2,
  Wrench,
  AlertCircle,
  Calendar,
  ArrowLeft,
  X,
  User,
  UserPlus,
  Phone,
  Clock,
  Shield,
  ShieldCheck,
  Truck,
  Repeat,
  ArrowUpCircle,
  ArrowUpDown,
  Download,
  AlertTriangle,
  XCircle,
  Save,
  ChevronDown,
  CheckCircle,
  Info,
  UserCheck,
  Ban,
} from "lucide-react";
import StatusBadge from "../components/StatusBadge.jsx";
import MetricCard from "../components/MetricCard.jsx";
import MaintenanceCalendar from "../components/MaintenanceCalendar.jsx";
import MaintenanceCostSummary from "../components/MaintenanceCostSummary.jsx";
import SearchableSelect from "./SearchableSelect.jsx";
import Modal from "../../components/common/CommonModal";
import ic_timeline_circle_indicator from "../../utils/ic_timeline_icon.svg";
import ic_no_data from "../../utils/ic_no_data_to_show.svg";
import { format } from "date-fns";



const ASSIGNMENT_TABS = [
  "UNASSIGNED",
  "ASSIGNED",
  "SCHEDULED",
  "IN_PROGRESS",
  "ESCALATED",
  "REASSIGNED",
  "COMPLETE",
  "CANCELLED",
];

const OVERDUE_TAB = "OVERDUE";
const SCHEDULED_TAB = "SCHEDULED";

const REGISTER_TABS = [
  ...ASSIGNMENT_TABS.slice(0, 3),
  OVERDUE_TAB,
  ...ASSIGNMENT_TABS.slice(3),
];

const isOverdueRequest = (request) => {
  const dueDate = String(request?.DueDate || "").trim().split("T")[0];
  if (!dueDate) return false;
  const status = String(request?.Status || "").trim().toUpperCase();
  if (["COMPLETED", "CANCELLED", "FINISHED"].includes(status)) return false;
  const assignmentStatus = String(request?.AssignmentStatus || "").trim().toUpperCase();
  if (["COMPLETE", "CANCELLED"].includes(assignmentStatus)) return false;
  return dueDate < new Date().toISOString().split("T")[0];
};

const TAB_LABELS = {
  UNASSIGNED: "Unassigned",
  ASSIGNED: "Assigned",
  [SCHEDULED_TAB]: "Scheduled",
  IN_PROGRESS: "In Progress",
  ESCALATED: "Escalated",
  REASSIGNED: "Reassigned",
  COMPLETE: "Complete",
  [OVERDUE_TAB]: "Overdue",
  CANCELLED: "Cancelled",
};

const ASSIGNMENT_STATUS_BY_ACTION = {
  ASSIGN: "ASSIGNED",
  ESCALATE: "ESCALATED",
  REASSIGN: "REASSIGNED",
  COMPLETE: "COMPLETED_FOR_APPROVAL",
  COMPLETE_VERIFIED: "COMPLETE_VERIFIED",
  CANCEL: "CANCELLED",
};

const TAB_API_STATUSES = {
  COMPLETE: ["COMPLETED_FOR_APPROVAL", "COMPLETE_VERIFIED", "COMPLETED"],
};

const COMPLETE_INDICATOR = {
  [ASSIGNMENT_STATUS_BY_ACTION.COMPLETE]: {
    label: "Complete (For Approval)",
    className: "bg-red-50 border-red-200 text-red-700",
  },
  [ASSIGNMENT_STATUS_BY_ACTION.COMPLETE_VERIFIED]: {
    label: "Complete (Verified)",
    className: "bg-green-50 border-green-200 text-green-700",
  },
};

const ASSIGNMENT_STATUS_RANK = {
  UNASSIGNED: 0,
  ASSIGNED: 1,
  SCHEDULED: 2,
  IN_PROGRESS: 3,
  ESCALATED: 4,
  REASSIGNED: 5,
  COMPLETE: 6,
  CANCELLED: 7,
};

const SCHEDULE_STATUS_CLASS = {
  ASSIGNED: "bg-amber-100 text-amber-700",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  ESCALATED: "bg-red-100 text-red-700",
  REASSIGNED: "bg-cyan-100 text-cyan-700",
  COMPLETED_FOR_APPROVAL: "bg-blue-100 text-blue-700",
  COMPLETE_VERIFIED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-slate-100 text-slate-600",
};

const DISPLAY_STATUS_BY_TAB = {
  UNASSIGNED: "PENDING",
  ASSIGNED: "ASSIGNED",
  [SCHEDULED_TAB]: "SCHEDULED",
  IN_PROGRESS: "IN_PROGRESS",
  ESCALATED: "ESCALATED",
  REASSIGNED: "REASSIGNED",
  COMPLETE: "COMPLETED",
  CANCELLED: "CANCELLED",
};

const MaintenanceRegister = () => {
  const navigate = useNavigate();
  const companyCode = localStorage.getItem("companyCode") || "";
  const department = localStorage.getItem("currentSelectedDepartment") || "";
  const currentUser = localStorage.getItem("currentUserName") || "";
  let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
  const BASE_URL = apiPaths[0]?.API_CONFIG || "";

  const storedLoginUserData = JSON.parse(localStorage.getItem("currentUser")) || [];
  const loginUser = storedLoginUserData[0] || {};
  // console.log("storedLoginUserData:",storedLoginUserData)
  console.log("loginUser:", loginUser)
  const isAdmin = (loginUser.user).trim().toLowerCase() === "admin";
  const loginUserEmpId = (loginUser.EMPID).trim() || "-";

  const [requests, setRequests] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [units, setUnits] = useState([]);
  const [staff, setStaff] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [technicianEmployees, setTechnicianEmployees] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("-");
  const [filterPriority, setFilterPriority] = useState("-");
  const [filterCategory, setFilterCategory] = useState("-");
  const [filterBuilding, setFilterBuilding] = useState("-");
  const [filterRequestSource, setFilterRequestSource] = useState("-");
  const [showCalendar, setShowCalendar] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showCostSummary, setShowCostSummary] = useState(false);
  const [sortField, setSortField] = useState("");
  const [sortDirection, setSortDirection] = useState("asc");
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignRequest, setAssignRequest] = useState(null);
  const [assignData, setAssignData] = useState({
    AssignedTo: [],
    VendorID: "",
    DueDate: "",
    PreferredTimeSlot: "",
    ScheduledDateTime: "",
    EstimatedCost: "",
  });
  const [isEscalating, setIsEscalating] = useState(false);
  const [assignAction, setAssignAction] = useState("ASSIGN");
  const [assignLockFields, setAssignLockFields] = useState(false);
  const [assignPrefillLoading, setAssignPrefillLoading] = useState(false);
  const assignPrefillRef = useRef([]);
  const [actionDropdownOpen, setActionDropdownOpen] = useState(null);
  const [activeTab, setActiveTab] = useState("UNASSIGNED");
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [assignmentRequest, setAssignmentRequest] = useState(null);
  const [assignmentList, setAssignmentList] = useState([]);
  const [assignmentLoading, setAssignmentLoading] = useState(false);
  const [assignmentDetails, setAssignmentDetails] = useState({});
  const [assignmentDetailsLoading, setAssignmentDetailsLoading] = useState(false);
  const assignmentCacheRef = useRef({});
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [pendingAssignee, setPendingAssignee] = useState(null);
  const [pendingAssigneeKind, setPendingAssigneeKind] = useState("");
  const [scheduleRows, setScheduleRows] = useState([]);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [scheduleEmployeeIds, setScheduleEmployeeIds] = useState([]);
  const [scheduleDate, setScheduleDate] = useState("");
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelRequest, setCancelRequest] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelSubmitting, setCancelSubmitting] = useState(false);
  const [showReassignModal, setShowReassignModal] = useState(false);
  const [reassignRequest, setReassignRequest] = useState(null);
  const [reassignReason, setReassignReason] = useState("");
  const [showEscalateModal, setShowEscalateModal] = useState(false);
  const [escalateRequest, setEscalateRequest] = useState(null);
  const [escalateReason, setEscalateReason] = useState("");
  const [assignReason, setAssignReason] = useState("");
  const [showCompleteFAModal, setShowCompleteFAModal] = useState(false);
  const [completeFARequest, setCompleteFARequest] = useState(null);
  const [completeFARemarks, setCompleteFARemarks] = useState("");
  const [completeFASubmitting, setCompleteFASubmitting] = useState(false);
  const [showVerifyConfirmModal, setShowVerifyConfirmModal] = useState(false);
  const [verifyConfirmRequest, setVerifyConfirmRequest] = useState(null);
  const [verifyConfirmSubmitting, setVerifyConfirmSubmitting] = useState(false);
  const [ticketTimeLineList, setTicketTimeLineList] = useState([]);
  const [timelineTicket, setTimelineTicket] = useState(null);
  const [timelineLoading, setTimelineLoading] = useState(false);
  const [showTimelineModal, setShowTimelineModal] = useState(false);
  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };
  console.log("technicianEmployees:", technicianEmployees)
  const mapRequest = (r) => ({
    MaintenanceID: r.TicketNo,
    TicketNo: r.TicketNo ?? "",
    Title: r.IssueTitle || "",
    Description: r.IssueDescription || "",
    BuildingID: r.BuildingID || "",
    UnitID: r.UnitID || "",
    Floor: r.RoomFloor || "",
    Priority: r.Priority || "Medium",
    Category: r.Category || "",
    SubCategory: r.SubCategory || "",
    Status: r.Status || "PENDING",
    AssignedTo: r.AssignedTo || "",
    VendorID: r.VendorID || "",
    RequestedBy: r.RequestedBy || "",
    RequesterContact: r.RequesterContact || "",
    RequesterContractNo: r.RequesterContractNo || "",
    RequestSource: r.RequestSource || "",
    EstimatedCost: r.EstimatedCost ?? "",
    ActualCost: r.ActualCost ?? "",
    DueDate: r.DueDate || "",
    PreferredTimeSlot: r.PreferredTimeSlot || r.PreferredTime || "",
    CompletionDate: r.CompletionDate || "",
    CreatedBy: r.EntryBy || "",
    CreatedDate: r.EntryDate || "",
    ModifiedBy: r.EditBy || "",
    ModifiedDate: r.EditDate || "",
    AccessInstructions: r.AccessInstructions || "",
    InternalNotes: r.InternalNotes || "",
    Remarks: r.Remarks || "",
    WarrantyStatus: r.WarrantyStatus || "",
    Photopath: r.Photopath || "",
    IsActive: true,
  });

  const fetchRequests = useCallback(async (options = {}) => {
    const { silent = false } = options;
    try {
      if (!silent) {
        setLoading(true);
        setError(null);
      }
      const statusRequests = ASSIGNMENT_TABS.flatMap((tab) =>
        (TAB_API_STATUSES[tab] || [tab]).map((apiStatus) => ({ tab, apiStatus }))
      );
      const results = await Promise.allSettled(
        statusRequests.map(({ apiStatus }) =>
          axios.get(
            `${BASE_URL}/api/CRMTaskMainListFilter/${companyCode}/SERVICEREQUEST/-/-/-/-/MAIN/1900-01-01/1900-01-01/-/-/${apiStatus}`
          )
        )
      );
      const merged = [];
      results.forEach((res, idx) => {
        if (res.status !== "fulfilled") return;
        const rawData = Array.isArray(res.value.data)
          ? res.value.data
          : res.value.data?.data || [];
        const status = statusRequests[idx].tab;
        rawData.forEach((row) => {
          merged.push({ ...mapRequest(row), AssignmentStatus: status });
        });
      });
      setRequests(merged);
    } catch (err) {
      console.error("Failed to fetch maintenance requests:", err);
      if (!silent) setRequests([]);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [BASE_URL, companyCode]);

  const fetchRequestDetail = useCallback(
    async (ticketNo) => {
      try {
        const url = `${BASE_URL}/api/CRMTaskMainListFilter/${companyCode}/SERVICEREQUESTEDIT/-/-/-/${ticketNo}/MAIN/1900-01-01/1900-01-01/-/-/-`;
        const res = await axios.get(url);
        const rawData = Array.isArray(res.data) ? res.data : res.data?.data || [];
        return (rawData[0] && mapRequest(rawData[0])) || null;
      } catch (err) {
        console.error("Failed to fetch request detail:", err);
        return null;
      }
    },
    [BASE_URL, companyCode]
  );

  const fetchAssignmentDetail = useCallback(
    async (ticketNo) => {
      try {
        const url = `${BASE_URL}/api/CRMTaskMainListFilter/${companyCode}/SERVICEASSIGNEDIT/-/-/-/${ticketNo}/MAIN/1900-01-01/1900-01-01/-/-/-`;
        const res = await axios.get(url);
        return Array.isArray(res.data) ? res.data : res.data?.data || [];
      } catch (err) {
        console.error("Failed to fetch assignment detail:", err);
        return [];
      }
    },
    [BASE_URL, companyCode]
  );

  const fetchEmployeeSchedule = useCallback(
    async (employeeId, date) => {
      const empId = String(employeeId || "").trim();
      const day = String(date || "").trim();
      if (!empId || !day) return [];
      try {
        const url = `${BASE_URL}/api/CRMTaskMainListFilter/${companyCode}/SERVICEASSIGNLIST/${encodeURIComponent(
          empId
        )}/-/-/-/${department || "MAIN"}/${day}/1900-01-01/-/-/-`;
        const res = await axios.get(url);
        return Array.isArray(res.data) ? res.data : res.data?.data || [];
      } catch (err) {
        console.error("Failed to fetch employee schedule:", err);
        return [];
      }
    },
    [BASE_URL, companyCode, department]
  );

  const fetchDropdownData = useCallback(async () => {
    try {
      const promises = [
        // axios.get(`${BASE_URL}/api/BuildingRegister/${companyCode}`),
        // axios.get(`${BASE_URL}/api/UnitRegister/${companyCode}`),
        // axios.get(`${BASE_URL}/api/VendorRegister/${companyCode}`),
        axios.get(`${BASE_URL}/api/PersonalInfoList/${companyCode}/ALL/YES/ALL/ALL/ALL/-`),
      ];

      if (!isAdmin) {
        promises.push(
          axios.get(
            `${BASE_URL}/api/CRMTaskMainListFilter/${companyCode}/TEAMMASTFILTER/${loginUserEmpId}/-/-/-/-/1900-01-01/1900-01-01/-/-/Y`
          )
        );
      }

      const results = await Promise.allSettled(promises);
      const [employeesRes, teamsRes] = results;
      console.log("employeesRes:", employeesRes)

      if (employeesRes.status === "fulfilled") {
        const empData = Array.isArray(employeesRes.value.data)
          ? employeesRes.value.data
          : employeesRes.value.data?.data || [];
        setEmployees(empData);
        const technicianEmployees = empData.filter(
          (employee) => employee.JobTitle?.trim().toLowerCase() === "technician"
        );
        console.log("technicianEmployees1:", technicianEmployees)
        setTechnicianEmployees(technicianEmployees);
      }
      if (!isAdmin && teamsRes?.status === "fulfilled") {
        const teamData = Array.isArray(teamsRes.value.data)
          ? teamsRes.value.data
          : teamsRes.value.data?.data || [];
        setTeams(teamData);
      }
    } catch (err) {
      console.error("Failed to fetch dropdown data:", err);
    }
  }, [BASE_URL, companyCode, isAdmin, loginUserEmpId]);

  useEffect(() => {
    fetchRequests();
    fetchDropdownData();
  }, [fetchRequests, fetchDropdownData]);

  useEffect(() => {
    if (actionDropdownOpen === null) return;
    const handleClickOutside = () => setActionDropdownOpen(null);
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [actionDropdownOpen]);

  const resolveRequestStatus = (r) => {
    if (r?.AssignmentStatus) return r.AssignmentStatus;
    const raw = (r?.Status || "").trim().toUpperCase().replace(/\s+/g, "_");
    if (raw === "ESCALATED") return "ESCALATED";
    if (raw === "REASSIGNED") return "REASSIGNED";
    if (raw === "CANCELLED") return "CANCELLED";
    if (["ASSIGNED", "IN_PROGRESS", "COMPLETED", "FINISHED"].includes(raw))
      return "ASSIGNED";
    if (!String(r?.AssignedTo || "").trim()) return "UNASSIGNED";
    return raw || "UNASSIGNED";
  };

  const uniqueRequests = useMemo(() => {
    const byTicket = new Map();
    requests.forEach((r) => {
      const key = r.MaintenanceID || r.TicketNo;
      const existing = byTicket.get(key);
      if (!existing) {
        byTicket.set(key, r);
        return;
      }
      const nextRank = ASSIGNMENT_STATUS_RANK[r.AssignmentStatus] ?? 0;
      const existingRank = ASSIGNMENT_STATUS_RANK[existing.AssignmentStatus] ?? 0;
      if (nextRank > existingRank) byTicket.set(key, r);
    });
    return Array.from(byTicket.values());
  }, [requests]);

  const metrics = useMemo(() => {
    const total = uniqueRequests.length;
    const pending = uniqueRequests.filter((r) => r.Status === "PENDING").length;
    const inProgress = uniqueRequests.filter(
      (r) => r.Status === "IN_PROGRESS"
    ).length;
    const completed = uniqueRequests.filter(
      (r) => r.Status === "COMPLETED"
    ).length;
    const cancelled = uniqueRequests.filter(
      (r) => r.Status === "CANCELLED"
    ).length;
    const totalCost = uniqueRequests.reduce(
      (sum, r) => sum + parseFloat(r.ActualCost || r.EstimatedCost || 0),
      0
    );
    const overdue = uniqueRequests.filter(isOverdueRequest).length;
    return { total, pending, inProgress, completed, cancelled, totalCost, overdue };
  }, [uniqueRequests]);

  const filteredRequests = useMemo(() => {
    let result = requests;

    if (filterStatus !== "-") {
      result = result.filter(
        (r) => resolveRequestStatus(r) === filterStatus.toUpperCase()
      );
    }
    if (filterPriority !== "-") {
      result = result.filter(
        (r) =>
          (r.Priority || "").toLowerCase() === filterPriority.toLowerCase()
      );
    }
    if (filterCategory !== "-") {
      result = result.filter(
        (r) =>
          (r.Category || "").toLowerCase() === filterCategory.toLowerCase()
      );
    }
    if (filterBuilding !== "-") {
      result = result.filter(
        (r) => String(r.BuildingID || "") === String(filterBuilding)
      );
    }
    if (filterRequestSource !== "-") {
      result = result.filter(
        (r) =>
          (r.RequestSource || "").toLowerCase() === filterRequestSource.toLowerCase()
      );
    }
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter((r) => {
        const fields = [
          r.Title,
          r.Description,
          r.UnitID,
          r.BuildingID,
          r.AssignedTo,
          r.Category,
          r.RequestedBy,
          r.RequestSource,
          r.VendorID,
          r.Remarks,
        ];
        return fields.some((val) =>
          String(val || "").toLowerCase().includes(term)
        );
      });
    }
    if (sortField) {
      result = [...result].sort((a, b) => {
        let aVal = a[sortField] || "";
        let bVal = b[sortField] || "";
        if (sortField === "MaintenanceID") {
          aVal = Number(aVal) || 0;
          bVal = Number(bVal) || 0;
        } else if (sortField === "EstimatedCost" || sortField === "ActualCost") {
          aVal = parseFloat(aVal) || 0;
          bVal = parseFloat(bVal) || 0;
        } else {
          aVal = String(aVal).toLowerCase();
          bVal = String(bVal).toLowerCase();
        }
        if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
        if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
        return 0;
      });
    }
    return result;
  }, [
    requests,
    searchTerm,
    filterStatus,
    filterPriority,
    filterCategory,
    filterBuilding,
    filterRequestSource,
    sortField,
    sortDirection,
  ]);

  const tabCounts = useMemo(() => {
    const counts = {
      UNASSIGNED: 0,
      ASSIGNED: 0,
      [SCHEDULED_TAB]: 0,
      IN_PROGRESS: 0,
      ESCALATED: 0,
      REASSIGNED: 0,
      COMPLETE: 0,
      [OVERDUE_TAB]: 0,
      CANCELLED: 0,
    };
    filteredRequests.forEach((r) => {
      const status = resolveRequestStatus(r);
      if (counts[status] === undefined) counts[status] = 0;
      counts[status] += 1;
      if (isOverdueRequest(r)) counts[OVERDUE_TAB] += 1;
    });
    return counts;
  }, [filteredRequests]);

  const tabFilteredRequests = useMemo(() => {
    if (activeTab === OVERDUE_TAB) {
      return filteredRequests.filter(isOverdueRequest);
    }
    return filteredRequests.filter((r) => resolveRequestStatus(r) === activeTab);
  }, [filteredRequests, activeTab]);

  const isAssignmentTab = activeTab !== "UNASSIGNED";

  useEffect(() => {
    const ticketNos = Array.from(
      new Set(
        tabFilteredRequests
          .map((r) => String(r.MaintenanceID || r.TicketNo || "").trim())
          .filter(Boolean)
      )
    );

    if (!isAssignmentTab || ticketNos.length === 0) {
      setAssignmentDetails({});
      setAssignmentDetailsLoading(false);
      return;
    }

    const cache = assignmentCacheRef.current[activeTab] || {};
    assignmentCacheRef.current[activeTab] = cache;
    const missing = ticketNos.filter((ticketNo) => !(ticketNo in cache));

    if (missing.length === 0) {
      setAssignmentDetails({ ...cache });
      setAssignmentDetailsLoading(false);
      return;
    }

    let cancelled = false;
    setAssignmentDetailsLoading(true);

    (async () => {
      const results = await Promise.allSettled(
        missing.map((ticketNo) => fetchAssignmentDetail(ticketNo))
      );
      if (cancelled) return;
      missing.forEach((ticketNo, idx) => {
        cache[ticketNo] =
          results[idx].status === "fulfilled" && Array.isArray(results[idx].value)
            ? results[idx].value
            : [];
      });
      setAssignmentDetails({ ...cache });
      setAssignmentDetailsLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [activeTab, isAssignmentTab, tabFilteredRequests, fetchAssignmentDetail]);

  const clearAssignmentCache = () => {
    assignmentCacheRef.current = {};
    setAssignmentDetails({});
  };

  const getTicketAssignmentRows = (request) => {
    const ticketNo = String(request?.MaintenanceID || request?.TicketNo || "").trim();
    if (!ticketNo) return [];
    const rows = assignmentDetails[ticketNo];
    return Array.isArray(rows) ? rows : [];
  };

  const getAssignedEmployeeLabels = (request) => {
    if (!isAssignmentTab) return "-";
    const rows = getTicketAssignmentRows(request);
    if (rows.length === 0) return assignmentDetailsLoading ? "Loading..." : "-";
    const labels = Array.from(
      new Set(
        rows
          .map((row) => String(row?.EmployeeID || "").trim())
          .filter(Boolean)
          .map((empId) => `${getEmployeeName(empId)} (${empId})`)
      )
    );
    return labels.length > 0 ? labels.join(", ") : "-";
  };

  const getAssignmentModeOfOperation = (request) => {
    if (!isAssignmentTab) return "-";
    const rows = getTicketAssignmentRows(request);
    if (rows.length === 0) return assignmentDetailsLoading ? "Loading..." : "-";
    const modes = Array.from(
      new Set(
        rows
          .map((row) => String(row?.ModeofOperation || "").trim())
          .filter(Boolean)
      )
    );
    return modes.length > 0 ? modes.join(", ") : "-";
  };

  const getAssignmentDueDate = (request) => {
    if (!isAssignmentTab) return request?.DueDate || request?.PreferredTimeSlot || "";
    const rows = getTicketAssignmentRows(request);
    const due = rows
      .map((row) => String(row?.DueDate || "").trim())
      .filter(Boolean)[0];
    const preferred = rows
      .map((row) => String(row?.PreferredTime || row?.PreferredTimeSlot || "").trim())
      .filter(Boolean)[0];
    return (
      due ||
      preferred ||
      request?.DueDate ||
      request?.PreferredTimeSlot ||
      ""
    );
  };

  const renderModeBadges = (request) => {
    const modes = getAssignmentModeOfOperation(request);
    if (modes === "-" || modes === "Loading...") return modes;
    const modeList = modes
      .split(",")
      .map((m) => m.trim())
      .filter(Boolean);
    if (modeList.length === 0) return "-";
    return modeList.map((mode, idx) => {
      const upper = mode.toUpperCase();
      const cls =
        upper === "ASSIGNED"
          ? "bg-red-50 border-red-200 text-red-700"
          : upper === "ACCEPTED"
            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
            : "text-indigo-600 bg-indigo-50 border-indigo-200";
      return (
        <span
          key={idx}
          className={`inline-block text-[11px] font-bold uppercase tracking-wider border px-2 py-0.5 rounded mr-1 break-words ${cls}`}
        >
          {mode}
        </span>
      );
    });
  };

  const getCompletionIndicator = (request) => {
    if (!isAssignmentTab) return null;
    if (resolveRequestStatus(request) !== "COMPLETE") return null;
    const rows = getTicketAssignmentRows(request);
    if (rows.length === 0) return null;
    const modes = new Set(
      rows
        .map((row) => String(row?.ModeofOperation || "").trim().toUpperCase())
        .filter(Boolean)
    );
    if (modes.has(ASSIGNMENT_STATUS_BY_ACTION.COMPLETE_VERIFIED)) {
      return COMPLETE_INDICATOR[ASSIGNMENT_STATUS_BY_ACTION.COMPLETE_VERIFIED];
    }
    if (modes.has(ASSIGNMENT_STATUS_BY_ACTION.COMPLETE)) {
      return COMPLETE_INDICATOR[ASSIGNMENT_STATUS_BY_ACTION.COMPLETE];
    }
    return null;
  };

  const isCompletionVerified = (request) => {
    const rows = getTicketAssignmentRows(request);
    return rows.some(
      (row) =>
        String(row?.ModeofOperation || "").trim().toUpperCase() ===
        ASSIGNMENT_STATUS_BY_ACTION.COMPLETE_VERIFIED
    );
  };

  const handleDelete = async (request) => {
    if (!window.confirm("Are you sure you want to delete this request?"))
      return;
    try {
      const now = new Date().toISOString();
      await axios.post(
        `${BASE_URL}/api/MaintenanceRequest`,
        [
          {
            ...request,
            mode: "DELETE",
            CompanyCode: companyCode,
            ModifiedBy: currentUser,
            ModifiedDate: now,
            IsActive: false,
          },
        ],
        { headers: { "Content-Type": "application/json" } }
      );
      showSnackbar("Request deleted successfully");
      fetchRequests();
    } catch (err) {
      console.error("Failed to delete request:", err);
      showSnackbar("Failed to delete request. Please try again.", "error");
    }
  };

  const handleStatusChange = async (request, newStatus) => {
    try {
      setRequests((prev) =>
        prev.map((r) =>
          r.MaintenanceID === request.MaintenanceID
            ? {
              ...r,
              Status: newStatus,
              ...(newStatus === "COMPLETED" && { CompletionDate: new Date().toISOString().split("T")[0] }),
            }
            : r
        )
      );
      showSnackbar(`Status changed to ${newStatus.replace("_", " ")}`);
    } catch (err) {
      console.error("Failed to update status:", err);
      showSnackbar("Failed to update status.", "error");
    }
  };

  const openEditForm = async (request) => {
    const ticketNo = request.MaintenanceID || request.TicketNo;
    const detail = ticketNo ? await fetchRequestDetail(ticketNo) : null;
    navigate("/maintenanceRequestForm", {
      state: {
        request: {
          ...(detail || request),
          AssignmentStatus: request.AssignmentStatus,
        },
      },
    });
  };

  const buildDateTimeValue = (date, time) => {
    if (!date) return "";
    const d = String(date).trim();
    if (d.includes("T")) return d.slice(0, 16);
    const t = /^\d{2}:\d{2}$/.test(String(time || "").trim()) ? String(time).trim() : "09:00";
    return `${d}T${t}`;
  };

  const getCurrentDateTimeValue = () => {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  };

  const splitDateTimeValue = (value) => {
    const [date, time] = String(value || "").split("T");
    return { date: date || "", time: time ? time.slice(0, 5) : "" };
  };

  const openAssignModal = async (request, action = "ASSIGN", lockFields = false, reason = "") => {
    setAssignRequest(request);
    setAssignAction(action);
    setAssignLockFields(lockFields);
    setAssignReason(reason);
    setIsEscalating(action === "ESCALATE");
    setAssignPrefillLoading(true);
    setShowAssignModal(true);

    const ticketNo = request.MaintenanceID || request.TicketNo;
    let assignmentRows = [];
    if (ticketNo) {
      assignmentRows = await fetchAssignmentDetail(ticketNo);
    }

    const existing = request.AssignedTo || "";
    const assignedArray = existing
      ? existing.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
    const technicianNames = Array.from(
      new Set(
        (Array.isArray(assignmentRows) ? assignmentRows : [])
          .map((row) => String(row?.EmployeeID || "").trim())
          .filter(Boolean)
          .map((empId) => getEmployeeName(empId))
          .filter(Boolean)
      )
    );
    assignPrefillRef.current = (Array.isArray(assignmentRows) ? assignmentRows : [])
      .map((row) => String(row?.EmployeeID || "").trim())
      .filter(Boolean)
      .map((empId) => ({ name: getEmployeeName(empId), empId }));
    const apiEstimatedHours = (Array.isArray(assignmentRows) ? assignmentRows : [])
      .map((row) => row?.EstimatedCost)
      .find((hours) => Number(hours) > 0);

    const scheduledDateTime =
      buildDateTimeValue(request.DueDate, request.PreferredTimeSlot) || getCurrentDateTimeValue();
    const { date: dueDate, time: preferredTime } = splitDateTimeValue(scheduledDateTime);
    setAssignData({
      AssignedTo: technicianNames.length > 0 ? technicianNames : assignedArray,
      VendorID: request.VendorID || "",
      DueDate: dueDate,
      PreferredTimeSlot: preferredTime,
      ScheduledDateTime: scheduledDateTime,
      EstimatedCost:
        apiEstimatedHours !== undefined ? apiEstimatedHours : request.EstimatedCost || "",
    });
    setAssignPrefillLoading(false);
  };

  const openEscalateModal = (request) => {
    setEscalateRequest(request);
    setEscalateReason("");
    setShowEscalateModal(true);
  };

  const closeEscalateModal = () => {
    setShowEscalateModal(false);
    setEscalateRequest(null);
    setEscalateReason("");
  };

  const closeAssignModal = () => {
    setShowAssignModal(false);
    setShowScheduleModal(false);
    setPendingAssignee(null);
    setPendingAssigneeKind("");
    setAssignRequest(null);
    setIsEscalating(false);
    setAssignAction("ASSIGN");
    setAssignLockFields(false);
    setAssignReason("");
    setAssignPrefillLoading(false);
    assignPrefillRef.current = [];
    setAssignData({ AssignedTo: [], VendorID: "", DueDate: "", PreferredTimeSlot: "", ScheduledDateTime: "", EstimatedCost: "" });
  };

  const getEmployeeName = (empId) => {
    if (!empId) return "-";
    const emp = employees.find(
      (e) =>
        String(e.EmpId || e.EMPID || e.EmployeeID || e.EmpID) === String(empId)
    );
    return emp ? (emp.Name || emp.EmployeeName || emp.EmpName || empId) : empId;
  };

  const getEmployeeId = (name) => {
    if (!name) return "";
    const emp = employees.find(
      (e) => (e.Name || e.EmployeeName || e.EmpName) === name
    );
    return emp ? emp.EmpId || emp.EMPID || emp.EmployeeID || emp.EmpID || "" : "";
  };

  const buildEmpImageUrl = (imagePath) => {
    if (!imagePath) return "";
    let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
    const imageViewUrl = apiPaths[0]?.IMG_API_PATH;
    if (!imageViewUrl) return "";
    const filePath = String(imagePath).replace(/\\/g, "/");
    const fileName = filePath.split("/").pop();
    return `${imageViewUrl}/BONDTIME_EMP_IMG/${fileName}`;
  };

  const openAssignmentModal = async (request) => {
    setAssignmentRequest(request);
    setAssignmentList([]);
    setShowAssignmentModal(true);
    setAssignmentLoading(true);
    const ticketNo = request.MaintenanceID || request.TicketNo;
    const data = ticketNo ? await fetchAssignmentDetail(ticketNo) : [];
    setAssignmentList(data);
    setAssignmentLoading(false);
  };

  const toTime24 = (val) => {
    if (!val) return "";
    const m = String(val)
      .trim()
      .toLowerCase()
      .match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(am|pm)?/);
    if (!m) return String(val).trim();
    let h = parseInt(m[1], 10);
    const ap = m[3];
    if (ap === "pm" && h < 12) h += 12;
    if (ap === "am" && h === 12) h = 0;
    return `${String(h).padStart(2, "0")}:${m[2]}`;
  };

  const formatTime12 = (value) => {
    const raw = String(value || "").trim();
    if (!raw) return "";
    const match = toTime24(raw).match(/^(\d{1,2}):(\d{2})$/);
    if (!match) return raw;
    const hours24 = parseInt(match[1], 10);
    const suffix = hours24 >= 12 ? "PM" : "AM";
    const hours12 = hours24 % 12 || 12;
    return `${hours12}:${match[2]} ${suffix}`;
  };

  const formatDateTime12 = (value) => {
    const raw = String(value || "").trim();
    if (!raw) return "";
    const [date, time] = raw.split("T");
    const time12 = formatTime12(time || "");
    return time12 ? `${date} · ${time12}` : date;
  };

  const openEditAssignment = (assignment) => {
    setAssignRequest(assignmentRequest);
    const empName = getEmployeeName(assignment.EmployeeID);
    const dueDate = assignment.DueDate ? assignment.DueDate.split("T")[0] : "";
    const preferredTime = toTime24(assignment.PreferredTime);
    const scheduledDateTime =
      buildDateTimeValue(dueDate, preferredTime) || getCurrentDateTimeValue();
    const split = splitDateTimeValue(scheduledDateTime);
    setAssignData({
      AssignedTo: empName && empName !== "-" ? [empName] : [],
      VendorID: assignmentRequest.VendorID || "",
      DueDate: split.date,
      PreferredTimeSlot: split.time,
      ScheduledDateTime: scheduledDateTime,
      EstimatedCost: assignment.EstimatedCost || "",
    });
    setAssignAction("REASSIGN");
    setAssignLockFields(false);
    setIsEscalating(false);
    setShowAssignmentModal(false);
    setShowAssignModal(true);
  };

  const handleScheduledDateTimeChange = (value) => {
    const { date, time } = splitDateTimeValue(value);
    setAssignData((prev) => ({
      ...prev,
      ScheduledDateTime: value || "",
      DueDate: date,
      PreferredTimeSlot: time,
    }));
  };

  const availableDateTime = useMemo(() => {
    const scheduled = assignData.ScheduledDateTime;
    if (!scheduled) return "";
    const hours = parseFloat(assignData.EstimatedCost);
    if (!hours || Number.isNaN(hours) || hours <= 0) return scheduled;
    const [datePart, timePart] = scheduled.split("T");
    const [y, m, d] = (datePart || "").split("-").map(Number);
    const [hh, mm] = (timePart || "00:00").split(":").map(Number);
    if (!y || !m || !d) return scheduled;
    const end = new Date(y, m - 1, d, hh || 0, mm || 0, 0, 0);
    end.setMinutes(end.getMinutes() + Math.round(hours * 60));
    const pad = (n) => String(n).padStart(2, "0");
    return `${end.getFullYear()}-${pad(end.getMonth() + 1)}-${pad(end.getDate())}T${pad(end.getHours())}:${pad(end.getMinutes())}`;
  }, [assignData.ScheduledDateTime, assignData.EstimatedCost]);

  const estimatedHoursValue = parseFloat(assignData.EstimatedCost);
  const hasEstimatedHours = !Number.isNaN(estimatedHoursValue) && estimatedHoursValue > 0;
  const hasAssignees =
    Array.isArray(assignData.AssignedTo) && assignData.AssignedTo.length > 0;
  const isClosingAction = assignAction === "CANCEL";
  const isRescheduleAction = assignAction === "REASSIGN" && assignLockFields;
  const isFieldsLocked = isClosingAction || isRescheduleAction;
  const assigneeSelectDisabled = isFieldsLocked || !hasEstimatedHours;
  const isSubmitDisabled = assignPrefillLoading
    ? true
    : isFieldsLocked
      ? false
      : !hasEstimatedHours || !hasAssignees;
  const assigneeTooltipText = isClosingAction
    ? ""
    : isRescheduleAction
      ? "Assignee cannot be changed while rescheduling"
      : hasEstimatedHours
        ? ""
        : "Enter estimated hours first, then select the assignee";
  const submitTooltipText = isFieldsLocked
    ? ""
    : !hasEstimatedHours
      ? "Enter estimated hours first"
      : !hasAssignees
        ? `Select at least one ${isAdmin ? "technician" : "team"} first`
        : "";

  const getScheduleDate = () => (assignData.ScheduledDateTime || "").split("T")[0] || "";

  const resolveScheduleEmployeeIds = (name) => {
    const pickEmpId = (row) =>
      row?.EmpId || row?.EMPID || row?.EmployeeID || row?.EmpID || "";
    if (!isAdmin) {
      const teamMembers = teams
        .filter((row) => (row.TeamName || row.Name || row.teamName) === name)
        .map((member) => pickEmpId(member))
        .filter(Boolean);
      if (teamMembers.length > 0) return Array.from(new Set(teamMembers));
    }
    const empId = getEmployeeId(name);
    return empId ? [empId] : [];
  };

  useEffect(() => {
    if (!showScheduleModal) return;
    if (scheduleDate === "" || scheduleEmployeeIds.length === 0) {
      setScheduleRows([]);
      setScheduleLoading(false);
      return;
    }
    let cancelled = false;
    setScheduleLoading(true);
    (async () => {
      const results = await Promise.allSettled(
        scheduleEmployeeIds.map((empId) => fetchEmployeeSchedule(empId, scheduleDate))
      );
      if (cancelled) return;
      const merged = [];
      const seen = new Set();
      results.forEach((res) => {
        if (res.status !== "fulfilled" || !Array.isArray(res.value)) return;
        res.value.forEach((row) => {
          const key = `${row?.TicketNo}|${row?.EmployeeID}|${row?.PreferredTime}|${row?.DueDate}`;
          if (seen.has(key)) return;
          seen.add(key);
          merged.push(row);
        });
      });
      setScheduleRows(merged);
      setScheduleLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [showScheduleModal, scheduleDate, scheduleEmployeeIds, fetchEmployeeSchedule]);

  const schedule = useMemo(() => {
    const now = new Date();
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const schedTimePart = (assignData.ScheduledDateTime || "").split("T")[1] || "";
    const schedStart = schedTimePart
      ? new Date(
        dayStart.getFullYear(),
        dayStart.getMonth(),
        dayStart.getDate(),
        Number(schedTimePart.split(":")[0]) || 9,
        Number(schedTimePart.split(":")[1]) || 0
      )
      : new Date(dayStart.getTime() + 9 * 60 * 60 * 1000);

    const jobs = (scheduleRows || []).map((row, idx) => {
      const hours = Number(row?.EstimatedCost) > 0 ? Number(row.EstimatedCost) : 0;
      const dueDate = String(row?.DueDate || "").split("T")[0];
      const [y, m, d] = (dueDate || "").split("-").map(Number);
      const [hh, mm] = (toTime24(row?.PreferredTime) || "").split(":").map(Number);
      const start = new Date(
        y || now.getFullYear(),
        (m || now.getMonth() + 1) - 1,
        d || now.getDate(),
        hh || 0,
        mm || 0,
        0,
        0
      );
      const end = new Date(start.getTime() + hours * 60 * 60 * 1000);
      const status = String(row?.ModeofOperation || "").trim().toUpperCase();
      return {
        id: `${row?.TicketNo}-${row?.EmployeeID}-${row?.PreferredTime}-${idx}`,
        ticketLabel: row?.TicketNo != null && row?.TicketNo !== "" ? `Ticket #${row.TicketNo}` : "Ticket",
        employeeLabel: String(row?.EmployeeID || "-").trim(),
        deptLabel: String(row?.DeptNo || "").trim(),
        status,
        statusLabel: status.replace(/_/g, " ") || "-",
        start,
        end,
        startLabel: start.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }),
        endLabel: end.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }),
        hours,
      };
    }).sort((a, b) => a.start - b.start);

    const winEnd = new Date(schedStart);
    winEnd.setMinutes(
      winEnd.getMinutes() + Math.round((hasEstimatedHours ? estimatedHoursValue : 1) * 60)
    );
    const conflict =
      !!schedTimePart && jobs.some((j) => j.start < winEnd && schedStart < j.end);

    const parsedDate = scheduleDate ? new Date(scheduleDate) : null;
    const labelDate =
      parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : now;

    return {
      dayLabel: labelDate.toLocaleDateString("en-GB", {
        weekday: "long",
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      jobs,
      conflict,
      windowStart: schedStart,
      windowEnd: winEnd,
      bookedHours: jobs.reduce((sum, j) => sum + j.hours, 0).toFixed(1),
    };
  }, [
    scheduleRows,
    scheduleDate,
    assignData.ScheduledDateTime,
    hasEstimatedHours,
    estimatedHoursValue,
  ]);

  const handleAssigneesChange = (val) => {
    const nextValues = Array.isArray(val) ? val : [];
    const current = Array.isArray(assignData.AssignedTo) ? assignData.AssignedTo : [];
    const newlyAdded = nextValues.filter((v) => !current.includes(v));
    if (newlyAdded.length > 0) {
      const assignee = newlyAdded[0];
      setPendingAssignee(assignee);
      setPendingAssigneeKind(isAdmin ? "Technician" : "Team");
      setScheduleEmployeeIds(resolveScheduleEmployeeIds(assignee));
      setScheduleDate(getScheduleDate());
      setScheduleRows([]);
      setShowScheduleModal(true);
    }
    setAssignData((prev) => ({
      ...prev,
      AssignedTo: prev.AssignedTo.filter((v) => nextValues.includes(v)),
    }));
  };

  const closeScheduleModal = () => {
    setShowScheduleModal(false);
    setPendingAssignee(null);
    setPendingAssigneeKind("");
    setScheduleRows([]);
    setScheduleEmployeeIds([]);
    setScheduleDate("");
    setScheduleLoading(false);
  };

  const proceedWithAssignee = () => {
    if (!pendingAssignee) return;
    setAssignData((prev) => ({
      ...prev,
      AssignedTo: prev.AssignedTo.includes(pendingAssignee)
        ? prev.AssignedTo
        : [...prev.AssignedTo, pendingAssignee],
    }));
    closeScheduleModal();
  };

  const closeAssignmentModal = () => {
    setShowAssignmentModal(false);
    setAssignmentRequest(null);
    setAssignmentList([]);
  };

  const logTicketTimeline = async ({ ticketNo, status, comments }) => {
    const docNo = String(ticketNo || "").trim();
    if (!docNo) return false;
    try {
      await axios.post(
        `${BASE_URL}/api/CRMDocLogReg`,
        [
          {
            cmpcode: companyCode,
            doc_no: docNo,
            status: status || "modified",
            evaluationcomments: comments || "",
            userid: currentUser,
            deptno: department || "MAIN",
            doctype: "SERVICEREQUEST",
          },
        ],
        { headers: { "Content-Type": "application/json" } }
      );
      return true;
    } catch (err) {
      console.error("Failed to log ticket timeline:", err);
      showSnackbar(
        "Ticket updated, but the timeline entry could not be saved.",
        "warning"
      );
      return false;
    }
  };

  const buildTimelineComment = () => {
    const names = (Array.isArray(assignData.AssignedTo) ? assignData.AssignedTo : [])
      .filter(Boolean)
      .join(", ");
    const scheduled = (assignData.ScheduledDateTime || "").replace("T", " ");
    const hours = assignData.EstimatedCost || "-";
    if (assignAction === "ASSIGN") {
      return `Assigned to ${names || "-"} | Scheduled: ${scheduled || "-"} | Estimated hours: ${hours}`;
    }
    if (assignAction === "ESCALATE") {
      const reasonPart = (assignReason || "").trim()
        ? `Reason: ${assignReason.trim()} | `
        : "";
      return `${reasonPart}Request escalated | Assigned to ${names || "-"} | Scheduled: ${scheduled || "-"}`;
    }
    if (assignAction === "REASSIGN") {
      const reasonPart = (assignReason || "").trim()
        ? `Reason: ${assignReason.trim()} | `
        : "";
      return assignLockFields
        ? `${reasonPart}Reassigned - schedule updated to ${scheduled || "-"} | Estimated hours: ${hours}`
        : `${reasonPart}Assignment updated for ${names || "-"} | Scheduled: ${scheduled || "-"} | Estimated hours: ${hours}`;
    }
    return "";
  };

  const buildAssignmentPayload = ({ request, status, assignees, data }) => {
    const now = new Date().toISOString();
    return assignees.map((assignee) => ({
      CmpCode: companyCode,
      mode: "ENTRY",
      AssignID: 0,
      TicketNo: request.MaintenanceID,
      DeptNo: department,
      ModeofOperation: status,
      EmployeeID: assignee.empId || assignee.name,
      DueDate: data.DueDate || "",
      PreferredTime: data.PreferredTimeSlot || "",
      EstimatedCost: data.EstimatedCost ? Number(data.EstimatedCost) : 0,
      EntryDate: now,
      EntryBy: currentUser,
      EditDate: null,
      EditBy: status,
    }));
  };

  const resolveAssigneesFromRequest = (request) => {
    const currentNames = String(request?.AssignedTo || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const assignees = currentNames.map((name) => ({
      name,
      empId: getEmployeeId(name) || name,
    }));
    return assignees.length > 0 ? assignees : [{ name: "", empId: "" }];
  };

  const handleAssignSubmit = async () => {
    if (!assignRequest) return;
    if (!isFieldsLocked) {
      if (!hasEstimatedHours) {
        showSnackbar("Please enter estimated hours.", "error");
        return;
      }
      if (!hasAssignees) {
        showSnackbar(`Please select at least one ${isAdmin ? "technician" : "team"}.`, "error");
        return;
      }
    }
    try {
      const selected = Array.isArray(assignData.AssignedTo)
        ? assignData.AssignedTo
        : [assignData.AssignedTo].filter(Boolean);
      const selectedNames = selected.filter((s) => s && String(s).trim());

      const pickEmpId = (row) =>
        row?.EmpId || row?.EMPID || row?.EmployeeID || row?.EmpID || "";
      const pickName = (row) =>
        row?.Name || row?.EmployeeName || row?.EmpName || "";

      let assignees = [];
      if (isFieldsLocked) {
        assignees =
          assignPrefillRef.current.length > 0
            ? assignPrefillRef.current
            : resolveAssigneesFromRequest(assignRequest);
      } else if (isAdmin) {
        selectedNames.forEach((name) => {
          const emp = technicianEmployees.find((e) => pickName(e) === name) || {};
          assignees.push({ name, empId: pickEmpId(emp) || name });
        });
      } else {
        selectedNames.forEach((teamName) => {
          teams
            .filter((row) => (row.TeamName || row.Name || row.teamName) === teamName)
            .forEach((member) => {
              const memberName = pickName(member);
              if (memberName) assignees.push({ name: memberName.trim(), empId: pickEmpId(member) });
            });
        });
        const deduped = [];
        assignees.forEach((a) => {
          if (!deduped.some((d) => d.empId && d.empId === a.empId)) deduped.push(a);
        });
        assignees = deduped;
        if (assignees.length === 0) {
          assignees = selectedNames.map((name) => ({ name, empId: "" }));
        }
      }

      if (assignees.length === 0) {
        showSnackbar("Please select at least one assignee.", "error");
        return;
      }

      const assignmentStatus =
        ASSIGNMENT_STATUS_BY_ACTION[assignAction] || "ASSIGNED";
      const newStatus = DISPLAY_STATUS_BY_TAB[assignmentStatus] || "ASSIGNED";
      const payload = buildAssignmentPayload({
        request: assignRequest,
        status: assignmentStatus,
        assignees,
        data: assignData,
      });

      console.log("Payload assignee:", payload)
      await axios.post(
        `${BASE_URL}/api/ServiceRequestAssignmentCRM`,
        payload,
        { headers: { "Content-Type": "application/json" } }
      );

      await logTicketTimeline({
        ticketNo: assignRequest.MaintenanceID || assignRequest.TicketNo,
        status:
          {
            ASSIGN: "assigned",
            ESCALATE: "escalated",
            REASSIGN: assignLockFields ? "reassigned" : "modified",
            CANCEL: "cancelled",
          }[assignAction] || "modified",
        comments: buildTimelineComment(),
      });

      const assignedTo = isClosingAction
        ? ""
        : assignees.map((a) => a.name).join(", ");
      setRequests((prev) =>
        prev.map((r) =>
          r.MaintenanceID === assignRequest.MaintenanceID
            ? {
              ...r,
              AssignmentStatus: assignmentStatus,
              AssignedTo: assignedTo,
              VendorID: assignData.VendorID || r.VendorID,
              DueDate: assignData.DueDate || r.DueDate,
              PreferredTimeSlot: assignData.PreferredTimeSlot || r.PreferredTimeSlot,
              EstimatedCost: assignData.EstimatedCost ? Number(assignData.EstimatedCost) : r.EstimatedCost,
              Status: newStatus,
            }
            : r
        )
      );
      showSnackbar(
        {
          ASSIGN: "Assignment saved successfully",
          ESCALATE: "Request escalated successfully",
          REASSIGN: "Request rescheduled successfully",
          CANCEL: "Request cancelled successfully",
        }[assignAction] || "Assignment updated successfully"
      );
      closeAssignModal();
      clearAssignmentCache();
      fetchRequests({ silent: true });
      if (String(timelineTicket?.TicketNo || "") === String(assignRequest.MaintenanceID || "")) {
        fetchTicketTimeLine(timelineTicket.TicketNo);
      }
    } catch (err) {
      console.error("Failed to update assignment:", err);
      showSnackbar("Failed to update assignment. Please try again.", "error");
    }
  };

  const submitDirectStatusUpdate = async (request, status, timelineComments = "") => {
    try {
      let assignees = resolveAssigneesFromRequest(request);
      if (!assignees.some((a) => a.empId || a.name)) {
        const ticketNo = request.MaintenanceID || request.TicketNo;
        const rows = ticketNo ? await fetchAssignmentDetail(ticketNo) : [];
        const rowAssignees = (Array.isArray(rows) ? rows : [])
          .map((row) => String(row?.EmployeeID || "").trim())
          .filter(Boolean)
          .map((empId) => ({ name: getEmployeeName(empId), empId }));
        if (rowAssignees.length > 0) assignees = rowAssignees;
      }
      const payload = buildAssignmentPayload({
        request,
        status,
        assignees,
        data: {
          DueDate: request.DueDate ? String(request.DueDate).split("T")[0] : "",
          PreferredTimeSlot: request.PreferredTimeSlot || request.PreferredTime || "",
          EstimatedCost: request.EstimatedCost || 0,
        },
      });

      await axios.post(
        `${BASE_URL}/api/ServiceRequestAssignmentCRM`,
        payload,
        { headers: { "Content-Type": "application/json" } }
      );

      await logTicketTimeline({
        ticketNo: request.MaintenanceID || request.TicketNo,
        status:
          status === ASSIGNMENT_STATUS_BY_ACTION.CANCEL ? "cancelled" : "reassigned",
        comments: timelineComments,
      });

      const newStatus = DISPLAY_STATUS_BY_TAB[status] || status;
      const assignedTo =
        status === ASSIGNMENT_STATUS_BY_ACTION.CANCEL
          ? ""
          : assignees.map((a) => a.name).filter(Boolean).join(", ");

      setRequests((prev) =>
        prev.map((r) =>
          r.MaintenanceID === request.MaintenanceID
            ? {
              ...r,
              AssignmentStatus: status,
              AssignedTo: assignedTo,
              Status: newStatus,
            }
            : r
        )
      );

      showSnackbar(
        {
          [ASSIGNMENT_STATUS_BY_ACTION.REASSIGN]: "Request reassigned successfully",
          [ASSIGNMENT_STATUS_BY_ACTION.CANCEL]: "Request cancelled successfully",
        }[status] || "Request updated successfully"
      );
      if (String(timelineTicket?.TicketNo || "") === String(request.MaintenanceID || "")) {
        fetchTicketTimeLine(timelineTicket.TicketNo);
      }
      clearAssignmentCache();
      fetchRequests({ silent: true });
    } catch (err) {
      console.error("Failed to update assignment:", err);
      showSnackbar("Failed to update assignment. Please try again.", "error");
    }
  };

  const handleReassign = (request, reason = "") => {
    openAssignModal(request, "REASSIGN", true, reason);
  };

  const openReassignModal = (request) => {
    setReassignRequest(request);
    setReassignReason("");
    setShowReassignModal(true);
  };

  const closeReassignModal = () => {
    setShowReassignModal(false);
    setReassignRequest(null);
    setReassignReason("");
  };

  const handleReassignConfirm = () => {
    if (!reassignRequest) return;
    if (!reassignReason.trim()) {
      showSnackbar("Please enter a reason for reassignment.", "error");
      return;
    }
    const target = reassignRequest;
    const reason = reassignReason.trim();
    closeReassignModal();
    handleReassign(target, reason);
  };

  const handleEscalateConfirm = () => {
    if (!escalateRequest) return;
    if (!escalateReason.trim()) {
      showSnackbar("Please enter a reason for escalation.", "error");
      return;
    }
    const target = escalateRequest;
    const reason = escalateReason.trim();
    closeEscalateModal();
    openAssignModal(target, "ESCALATE", false, reason);
  };

  const openCompleteFAModal = (request) => {
    setCompleteFARequest(request);
    setCompleteFARemarks("");
    setShowCompleteFAModal(true);
  };

  const closeCompleteFAModal = () => {
    setShowCompleteFAModal(false);
    setCompleteFARequest(null);
    setCompleteFARemarks("");
  };

  const postTicketCompletion = async (request, status, timelineStatus, timelineComments) => {
    const ticketNo = request.MaintenanceID || request.TicketNo;
    const rows = ticketNo ? await fetchAssignmentDetail(ticketNo) : [];
    const apiAssignees = (Array.isArray(rows) ? rows : [])
      .map((row) => String(row?.EmployeeID || "").trim())
      .filter(Boolean)
      .map((empId) => ({ name: getEmployeeName(empId), empId }));
    const assignees =
      apiAssignees.length > 0 ? apiAssignees : resolveAssigneesFromRequest(request);
    const sourceRow = (Array.isArray(rows) ? rows : [])[0] || {};
    const payload = buildAssignmentPayload({
      request,
      status,
      assignees,
      data: {
        DueDate: sourceRow.DueDate
          ? splitDateTimeValue(sourceRow.DueDate).date
          : request.DueDate
            ? String(request.DueDate).split("T")[0]
            : "",
        PreferredTimeSlot: toTime24(sourceRow.PreferredTime) || request.PreferredTimeSlot || "",
        EstimatedCost: sourceRow.EstimatedCost || request.EstimatedCost || 0,
      },
    });

    await axios.post(
      `${BASE_URL}/api/ServiceRequestAssignmentCRM`,
      payload,
      { headers: { "Content-Type": "application/json" } }
    );

    await logTicketTimeline({
      ticketNo,
      status: timelineStatus,
      comments: timelineComments,
    });

    return ticketNo;
  };

  const handleCompleteVerified = (request) => {
    setVerifyConfirmRequest(request);
    setShowVerifyConfirmModal(true);
  };

  const closeVerifyConfirmModal = () => {
    setShowVerifyConfirmModal(false);
    setVerifyConfirmRequest(null);
    setVerifyConfirmSubmitting(false);
  };

  const confirmCompleteVerified = async () => {
    if (!verifyConfirmRequest) return;
    try {
      setVerifyConfirmSubmitting(true);
      const ticketNo = await postTicketCompletion(
        verifyConfirmRequest,
        ASSIGNMENT_STATUS_BY_ACTION.COMPLETE_VERIFIED,
        "verified",
        "Complete (verified)"
      );

      showSnackbar("Ticket completion verified successfully");
      clearAssignmentCache();
      fetchRequests({ silent: true });
      if (String(timelineTicket?.TicketNo || "") === String(ticketNo || "")) {
        fetchTicketTimeLine(ticketNo);
      }
      closeVerifyConfirmModal();
    } catch (err) {
      console.error("Failed to verify ticket completion:", err);
      showSnackbar("Failed to verify completion. Please try again.", "error");
    } finally {
      setVerifyConfirmSubmitting(false);
    }
  };

  const handleCompleteFA = async () => {
    if (!completeFARequest) return;
    try {
      setCompleteFASubmitting(true);
      const ticketNo = await postTicketCompletion(
        completeFARequest,
        ASSIGNMENT_STATUS_BY_ACTION.COMPLETE,
        "completed",
        completeFARemarks.trim()
          ? `Completed for approval | ${completeFARemarks.trim()}`
          : "Completed for approval"
      );

      setRequests((prev) =>
        prev.map((r) =>
          r.MaintenanceID === completeFARequest.MaintenanceID
            ? {
              ...r,
              AssignmentStatus: "COMPLETE",
              Status: DISPLAY_STATUS_BY_TAB.COMPLETE,
              CompletionDate: r.CompletionDate || new Date().toISOString().split("T")[0],
            }
            : r
        )
      );

      showSnackbar("Ticket completed and sent for approval");
      closeCompleteFAModal();
      clearAssignmentCache();
      fetchRequests({ silent: true });
      if (String(timelineTicket?.TicketNo || "") === String(ticketNo || "")) {
        fetchTicketTimeLine(ticketNo);
      }
    } catch (err) {
      console.error("Failed to complete ticket:", err);
      showSnackbar("Failed to complete ticket. Please try again.", "error");
    } finally {
      setCompleteFASubmitting(false);
    }
  };

  const openCancelModal = (request) => {
    setCancelRequest(request);
    setCancelReason("");
    setShowCancelModal(true);
  };

  const closeCancelModal = () => {
    setShowCancelModal(false);
    setCancelRequest(null);
    setCancelReason("");
  };

  const handleCancelAssignment = async () => {
    if (!cancelRequest) return;
    if (!cancelReason.trim()) {
      showSnackbar("Please enter a reason for cancellation.", "error");
      return;
    }
    try {
      setCancelSubmitting(true);
      await submitDirectStatusUpdate(
        cancelRequest,
        ASSIGNMENT_STATUS_BY_ACTION.CANCEL,
        `Cancelled | Reason: ${cancelReason.trim()}`
      );
      closeCancelModal();
    } finally {
      setCancelSubmitting(false);
    }
  };

  const handleFinish = async (request) => {
    if (!window.confirm(`Finish "${request.Title}"? This will mark the assignment as fully closed.`)) return;
    try {
      const now = new Date().toISOString();
      setRequests((prev) =>
        prev.map((r) =>
          r.MaintenanceID === request.MaintenanceID
            ? {
              ...r,
              Status: "FINISHED",
              CompletionDate: r.CompletionDate || new Date().toISOString().split("T")[0],
              ModifiedBy: currentUser,
              ModifiedDate: now,
            }
            : r
        )
      );
      showSnackbar("Assignment finished successfully");
    } catch (err) {
      console.error("Failed to finish assignment:", err);
      showSnackbar("Failed to finish assignment.", "error");
    }
  };

  const openNewForm = () => {
    navigate("/maintenanceRequestForm");
  };

  const openDetail = async (request) => {
    setSelectedRequest(request);
    setShowDetailModal(true);
    const ticketNo = request.MaintenanceID || request.TicketNo;
    const detail = ticketNo ? await fetchRequestDetail(ticketNo) : null;
    if (detail) setSelectedRequest(detail);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleExport = () => {
    const headers = [
      "Sl No",
      "Title",
      "Requested By",
      "Source",
      "Building",
      "Unit",
      "Priority",
      "Category",
      "Status",
      "Assigned To",
      "Vendor",
      "Estimated Cost",
      "Actual Cost",
      "Due Date",
      "Created Date",
      "Description",
    ];
    const rows = uniqueRequests.map((req, idx) => [
      idx + 1,
      req.Title || "",
      req.RequestedBy || "",
      req.RequestSource || "",
      req.BuildingID || "",
      req.UnitID || "",
      req.Priority || "Medium",
      req.Category || "",
      req.Status || "PENDING",
      req.AssignedTo || "Unassigned",
      req.VendorID || "",
      req.EstimatedCost || "0",
      req.ActualCost || "0",
      req.DueDate || "",
      req.CreatedDate || "",
      req.Description || "",
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.map((c) => `"${c}"`).join(","))].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `maintenance_requests_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showSnackbar("Exported successfully");
  };

  const busyEmployeeNames = useMemo(() => {
    const activeStatuses = ["PENDING", "IN_PROGRESS"];
    const busy = new Set();
    uniqueRequests.forEach((r) => {
      if (activeStatuses.includes(r.Status) && r.AssignedTo) {
        const names = r.AssignedTo.split(",").map((s) => s.trim()).filter(Boolean);
        names.forEach((name) => busy.add(name));
      }
    });
    return busy;
  }, [uniqueRequests]);

  const hasActiveFilters = filterStatus !== "-" || filterPriority !== "-" || filterCategory !== "-" || filterBuilding !== "-" || filterRequestSource !== "-";

  const clearAllFilters = () => {
    setFilterStatus("-");
    setFilterPriority("-");
    setFilterCategory("-");
    setFilterBuilding("-");
    setFilterRequestSource("-");
    setSearchTerm("");
  };

  const priorityConfig = {
    Low: { bg: "bg-slate-100", text: "text-slate-600" },
    Medium: { bg: "bg-blue-100", text: "text-blue-700" },
    High: { bg: "bg-orange-100", text: "text-orange-700" },
    Urgent: { bg: "bg-red-100", text: "text-red-700" },
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatCurrency = (val) =>
    `AED ${Number(val || 0).toLocaleString("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })}`;




  const formatTimelineStamp = (value, pattern) => {
    if (!value) return "";
    try {
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return String(value);
      return format(date, pattern);
    } catch {
      return String(value);
    }
  };

  const fetchTicketTimeLine = async (ticketNo) => {
    if (!ticketNo || !String(ticketNo).trim()) return;
    try {
      const url = `${BASE_URL}/api/CRMTaskHistoryList/${companyCode}/SERVICEREQUEST/${department || "MAIN"}/${String(ticketNo).trim()}`;
      const res = await axios.get(url);
      setTicketTimeLineList(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching maintenance timeline:", err);
      setTicketTimeLineList([]);
    }
  };

  const openTimeline = async (request) => {
    const ticketNo = request?.MaintenanceID || request?.TicketNo;
    if (!ticketNo) {
      showSnackbar("Ticket number is required to load the timeline.", "error");
      return;
    }
    setTimelineTicket({ TicketNo: ticketNo, Title: request?.Title || "" });
    setTicketTimeLineList([]);
    setShowTimelineModal(true);
    setTimelineLoading(true);
    try {
      await fetchTicketTimeLine(ticketNo);
    } finally {
      setTimelineLoading(false);
    }
  };

  const closeTimelineModal = () => {
    setShowTimelineModal(false);
    setTimelineTicket(null);
    setTicketTimeLineList([]);
  };


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50/50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4" />
          <p className="text-slate-600 font-medium">
            Loading maintenance requests...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50/50">
        <div className="text-center max-w-md mx-auto p-8 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-800 mb-2">
            Failed to Load
          </h3>
          <p className="text-slate-600 mb-4">{error}</p>
          <button
            onClick={() => { setError(null); setLoading(true); fetchRequests(); fetchDropdownData(); }}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl transition-all"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }




  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50 text-slate-800">
      <div className="mt-6 text-gray-700 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
            <Wrench size={20} className="text-indigo-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Maintenance Management
            </h2>
            <p className="text-xs text-slate-500">
              Track and manage maintenance requests
            </p>
          </div>
        </div>
        <div className="flex gap-2.5 items-center">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold shadow-2xs transition-all bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
          >
            <Download size={16} />
            Export
          </button>
          <button
            onClick={() => setShowCostSummary(!showCostSummary)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold shadow-2xs transition-all ${showCostSummary
              ? "bg-indigo-100 text-indigo-700 border border-indigo-200"
              : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
              }`}
          >
            Cost Summary
          </button>
          <button
            onClick={() => setShowCalendar(!showCalendar)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold shadow-2xs transition-all ${showCalendar
              ? "bg-indigo-100 text-indigo-700 border border-indigo-200"
              : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
              }`}
          >
            <Calendar size={16} />
            Calendar
          </button>
          <button
            onClick={openNewForm}
            className="inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all"
          >
            <Plus size={16} /> New Request
          </button>
        </div>
      </div>

      <section className="py-4">
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-7 gap-4">
            <MetricCard title="Total Requests" value={metrics.total} color="slate" />
            <MetricCard title="Pending" value={metrics.pending} color="amber" />
            <MetricCard
              title="In Progress"
              value={metrics.inProgress}
              color="blue"
            />
            <MetricCard
              title="Completed"
              value={metrics.completed}
              color="emerald"
            />
            <MetricCard
              title="Cancelled"
              value={metrics.cancelled}
              color="slate"
            />
            <MetricCard
              title="Overdue"
              value={metrics.overdue}
              color={metrics.overdue > 0 ? "red" : "emerald"}
            />
            <MetricCard
              title="Total Cost"
              value={formatCurrency(metrics.totalCost)}
              color="slate"
              gradient
            />
          </div>
        </div>
      </section>

      {showCostSummary && (
        <section className="px-4 sm:px-6 lg:px-8 pb-4">
          <MaintenanceCostSummary requests={uniqueRequests} />
        </section>
      )}

      {showCalendar && (
        <section className="px-4 sm:px-6 lg:px-8 pb-4">
          <MaintenanceCalendar
            requests={uniqueRequests}
            onRequestClick={(req) => openDetail(req)}
          />
        </section>
      )}

      <main className="flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col">

        {/* <div className="flex items-center "> */}
        <div >


          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm mb-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
              <div className="lg:col-span-3 relative">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  Search
                </label>
                <span className="absolute inset-y-0 top-5 left-0 pl-3 flex items-center text-slate-400">
                  <Search className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search requests..."
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                />
              </div>
              {/* <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                Status
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Filter className="w-3.5 h-3.5" />
                </span>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all cursor-pointer"
                >
                  <option value="-">All Statuses</option>
                  {ASSIGNMENT_TABS.map((t) => (
                    <option key={t} value={t}>{TAB_LABELS[t]}</option>
                  ))}
                </select>
              </div>
            </div> */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  Priority
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Filter className="w-3.5 h-3.5" />
                  </span>
                  <select
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all cursor-pointer"
                  >
                    <option value="-">All Priorities</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  Category
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Building2 className="w-3.5 h-3.5" />
                  </span>
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all cursor-pointer"
                  >
                    <option value="-">All Categories</option>
                    <option value="Plumbing">Plumbing</option>
                    <option value="Electrical">Electrical</option>
                    <option value="HVAC">HVAC</option>
                    <option value="Painting">Painting</option>
                    <option value="General">General</option>
                    <option value="Appliance">Appliance</option>
                    <option value="Structural">Structural</option>
                    <option value="Pest Control">Pest Control</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  Source
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <User className="w-3.5 h-3.5" />
                  </span>
                  <select
                    value={filterRequestSource}
                    onChange={(e) => setFilterRequestSource(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all cursor-pointer"
                  >
                    <option value="-">All Sources</option>
                    <option value="Admin">Admin</option>
                    <option value="Tenant">Tenant</option>
                    <option value="Staff">Staff</option>
                    <option value="Walk-in">Walk-in</option>
                    <option value="Portal">Portal</option>
                    <option value="Phone">Phone</option>
                    <option value="Email">Email</option>
                  </select>
                </div>
              </div>
            </div>
            {hasActiveFilters && (
              <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Filters:</span>
                {filterStatus !== "-" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-semibold border border-indigo-200">
                    Status: {TAB_LABELS[filterStatus] || filterStatus.replace("_", " ")}
                    <button onClick={() => setFilterStatus("-")} className="hover:text-indigo-900"><X size={12} /></button>
                  </span>
                )}
                {filterPriority !== "-" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-semibold border border-indigo-200">
                    Priority: {filterPriority}
                    <button onClick={() => setFilterPriority("-")} className="hover:text-indigo-900"><X size={12} /></button>
                  </span>
                )}
                {filterCategory !== "-" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-semibold border border-indigo-200">
                    Category: {filterCategory}
                    <button onClick={() => setFilterCategory("-")} className="hover:text-indigo-900"><X size={12} /></button>
                  </span>
                )}
                {filterBuilding !== "-" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-semibold border border-indigo-200">
                    Building: {filterBuilding}
                    <button onClick={() => setFilterBuilding("-")} className="hover:text-indigo-900"><X size={12} /></button>
                  </span>
                )}
                {filterRequestSource !== "-" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-semibold border border-indigo-200">
                    Source: {filterRequestSource}
                    <button onClick={() => setFilterRequestSource("-")} className="hover:text-indigo-900"><X size={12} /></button>
                  </span>
                )}
                <button
                  onClick={clearAllFilters}
                  className="ml-auto text-xs font-bold text-red-500 hover:text-red-700 transition-colors"
                >
                  Clear All
                </button>
              </div>
            )}
          </div>



        </div>

        <div className="flex">

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col overflow-hidden">
            <div className="flex items-center gap-1 border-b border-slate-200 px-4 pt-3 overflow-x-auto">
              {REGISTER_TABS.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`relative px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-all ${activeTab === tab
                    ? "text-indigo-700 bg-indigo-50 border-b-2 border-indigo-600"
                    : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                    }`}
                >
                  {TAB_LABELS[tab] || tab}
                  <span className={`ml-1.5 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold ${activeTab === tab
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-200 text-slate-600"
                    }`}>
                    {tabCounts[tab]}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-x-auto min-h-60">
              <table className="w-full text-left border-separate border-spacing-0">
                <thead className="bg-slate-200/60">
                  <tr className="bg-slate-50/50 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <th
                      className="py-4 px-4 w-[130px] min-w-[130px] sticky left-0 z-30 bg-slate-50 border-r border-slate-200 cursor-pointer hover:text-indigo-600 transition-colors select-none"
                      onClick={() => handleSort("TicketNo")}
                    >
                      <span className="inline-flex items-center gap-1">Ticket No <ArrowUpDown size={12} /></span>
                    </th>
                    {isAssignmentTab && (
                      <>
                        <th
                          className="py-4 px-4 w-[340px] min-w-[340px] sticky left-[130px] z-20 bg-slate-50 border-r border-slate-200 cursor-pointer hover:text-indigo-600 transition-colors select-none"
                          onClick={() => handleSort("AssignedTo")}
                        >
                          <span className="inline-flex items-center gap-1">Assigned To <ArrowUpDown size={12} /></span>
                        </th>
                        <th className="py-4 px-4 w-[260px] sticky left-[470px] z-20 bg-slate-50 border-r border-slate-200">
                          <span className="inline-flex items-center gap-1">Mode Of Operation</span>
                        </th>
<th className="py-4 px-4 w-[170px] min-w-[170px] cursor-pointer hover:text-indigo-600 transition-colors select-none" onClick={() => handleSort("DueDate")}>
  <span className="inline-flex items-center gap-1">Due Date <ArrowUpDown size={12} /></span>
</th>
                      </>
                    )}
                    <th
                      className="py-4 px-4 cursor-pointer hover:text-indigo-600 transition-colors select-none"
                      onClick={() => handleSort("Title")}
                    >
                      <span className="inline-flex items-center gap-1">Title <ArrowUpDown size={12} /></span>
                    </th>
                    <th
                      className="py-4 px-4 cursor-pointer hover:text-indigo-600 transition-colors select-none"
                      onClick={() => handleSort("RequestedBy")}
                    >
                      <span className="inline-flex items-center gap-1">Requested By <ArrowUpDown size={12} /></span>
                    </th>
                    <th className="py-4 px-4 cursor-pointer hover:text-indigo-600 transition-colors select-none" onClick={() => handleSort("RequesterContractNo")}>
                      <span className="inline-flex items-center gap-1">Contract No <ArrowUpDown size={12} /></span>
                    </th>
                    <th className="py-4 px-4 cursor-pointer hover:text-indigo-600 transition-colors select-none" onClick={() => handleSort("RequesterContact")}>
                      <span className="inline-flex items-center gap-1">Contact <ArrowUpDown size={12} /></span>
                    </th>
                    <th className="py-4 px-4 cursor-pointer hover:text-indigo-600 transition-colors select-none" onClick={() => handleSort("BuildingID")}>
                      <span className="inline-flex items-center gap-1">Building <ArrowUpDown size={12} /></span>
                    </th>
                    <th className="py-4 px-4 cursor-pointer hover:text-indigo-600 transition-colors select-none" onClick={() => handleSort("UnitID")}>
                      <span className="inline-flex items-center gap-1">Unit <ArrowUpDown size={12} /></span>
                    </th>
                    <th className="py-4 px-4 cursor-pointer hover:text-indigo-600 transition-colors select-none" onClick={() => handleSort("Floor")}>
                      <span className="inline-flex items-center gap-1">Floor / Room <ArrowUpDown size={12} /></span>
                    </th>
                    <th className="py-4 px-4 cursor-pointer hover:text-indigo-600 transition-colors select-none" onClick={() => handleSort("RequestSource")}>
                      <span className="inline-flex items-center gap-1">Request Source <ArrowUpDown size={12} /></span>
                    </th>
                    <th className="py-4 px-4 cursor-pointer hover:text-indigo-600 transition-colors select-none" onClick={() => handleSort("Priority")}>
                      <span className="inline-flex items-center gap-1">Priority <ArrowUpDown size={12} /></span>
                    </th>
                    <th className="py-4 px-4 cursor-pointer hover:text-indigo-600 transition-colors select-none" onClick={() => handleSort("Category")}>
                      <span className="inline-flex items-center gap-1">Category <ArrowUpDown size={12} /></span>
                    </th>
                    <th className="py-4 px-4 cursor-pointer hover:text-indigo-600 transition-colors select-none" onClick={() => handleSort("SubCategory")}>
                      <span className="inline-flex items-center gap-1">Sub-Category <ArrowUpDown size={12} /></span>
                    </th>
                    <th className="py-4 px-4 cursor-pointer hover:text-indigo-600 transition-colors select-none" onClick={() => handleSort("WarrantyStatus")}>
                      <span className="inline-flex items-center gap-1">Warranty <ArrowUpDown size={12} /></span>
                    </th>
                    <th className="py-4 px-4 text-center w-[120px] min-w-[120px] sticky right-0 z-30 bg-slate-50 border-l border-slate-200">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tabFilteredRequests.length === 0 ? (
                    <tr>
                      <td
                        colSpan={isAssignmentTab ? 17 : 15}
                        className="py-12 text-center text-sm text-slate-400 font-medium"
                      >
                        No maintenance requests found in this tab.
                      </td>
                    </tr>
                  ) : (
                    tabFilteredRequests.map((req, idx) => {
                      const pri =
                        priorityConfig[req.Priority] || priorityConfig.Medium;
                      const rowTab = resolveRequestStatus(req);
                      const isOverdue = isOverdueRequest(req);
                      const completionIndicator = getCompletionIndicator(req);
                      return (
                        <tr
                          key={req.MaintenanceID || req.id || idx}
                          className={`group hover:bg-indigo-50 transition-all cursor-pointer ${isOverdue ? "bg-red-50/30" : ""}`}
                          onClick={() => openTimeline(req)}
                        >
                          {/* <td className="py-4 px-6 text-center text-xs text-slate-400">
                          <span className="text-indigo-600 font-semibold">
                            {idx + 1}
                          </span>
                        </td> */}
                          <td
                            className={`py-4 px-4 sticky left-0 z-30 border-r border-slate-200 group-hover:bg-indigo-50 ${isOverdue ? "bg-red-50" : "bg-white"}`}
                          >
                            <span className="text-[11px] font-bold text-indigo-600">
                              {req.TicketNo || req.MaintenanceID || "-"}
                            </span>
                          </td>
                          {isAssignmentTab && (
                            <>
                              <td
                                className={`py-4 px-4 sticky left-[130px] z-20 border-r border-slate-200 group-hover:bg-indigo-50 ${isOverdue ? "bg-red-50" : "bg-white"}`}
                              >
                                <span className="text-xs font-medium text-slate-600 break-words">
                                  {getAssignedEmployeeLabels(req)}
                                </span>
                              </td>
                              <td
                                className={`py-4 px-4 sticky left-[470px] z-20 border-r border-slate-200 group-hover:bg-indigo-50 ${isOverdue ? "bg-red-50" : "bg-white"}`}
                              >
                                {completionIndicator ? (
                                  <span
                                    className={`inline-block text-[11px] font-bold uppercase tracking-wider border px-2 py-0.5 rounded ${completionIndicator.className}`}
                                  >
                                    {completionIndicator.label}
                                  </span>
                                ) : (
                                  <span className="inline-flex flex-wrap gap-1">
                                    {renderModeBadges(req)}
                                  </span>
                                )}
                              </td>
                              <td className="py-4 px-4">
                                <span className="text-xs font-medium text-slate-600">
                                  {assignmentDetailsLoading && getTicketAssignmentRows(req).length === 0
                                    ? "Loading..."
                                    : formatDateTime12(getAssignmentDueDate(req)) || "-"}
                                </span>
                              </td>
                            </>
                          )}
                          <td className="py-4 px-4">
                            <span className="text-sm font-semibold text-slate-800">
                              {req.Title || "-"}
                            </span>
                          </td>
                          {/* <td className="py-4 px-4">
                          <span className="text-xs font-medium text-slate-600">
                            {req.Description || "-"}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-xs font-medium text-slate-600">
                            {req.Remarks || "-"}
                          </span>
                        </td> */}
                          <td className="py-4 px-4">
                            <span className="text-xs font-medium text-slate-600">
                              {req.RequestedBy || "-"}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-xs font-medium text-slate-600">
                              {req.RequesterContractNo || "-"}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-xs font-medium text-slate-600">
                              {req.RequesterContact || "-"}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-xs font-medium text-slate-600">
                              {req.BuildingID || "-"}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-1 rounded">
                              {req.UnitID || "-"}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-xs font-medium text-slate-600">
                              {req.Floor || "-"}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-xs font-medium text-slate-600">
                              {req.RequestSource || "-"}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span
                              className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${pri.bg} ${pri.text}`}
                            >
                              {req.Priority || "Medium"}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-xs font-medium text-slate-600">
                              {req.Category || "-"}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-xs font-medium text-slate-600">
                              {req.SubCategory || "-"}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            {req.WarrantyStatus ? (
                              <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-1 rounded inline-block">
                                {req.WarrantyStatus}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-400">-</span>
                            )}
                          </td>
                          <td
                            className={`py-4 px-4 sticky right-0 border-l border-slate-200 group-hover:bg-indigo-50 ${isOverdue ? "bg-red-50" : "bg-white"} ${actionDropdownOpen === req.MaintenanceID ? "z-40" : "z-20"
                              }`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="relative">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActionDropdownOpen(actionDropdownOpen === req.MaintenanceID ? null : req.MaintenanceID);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-all"
                              >
                                Actions <ChevronDown size={12} />
                              </button>
                              {actionDropdownOpen === req.MaintenanceID && (
                                <div className="absolute right-0 top-full mt-1 w-40 bg-white border border-slate-200 rounded-xl shadow-lg z-[60] py-1" onClick={(e) => e.stopPropagation()}>
                                  <button
                                    onClick={() => { setActionDropdownOpen(null); openDetail(req); }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                                  >
                                    <Eye size={13} /> View Request
                                  </button>
                                  <button
                                    onClick={() => { setActionDropdownOpen(null); openTimeline(req); }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-700 transition-colors"
                                  >
                                    <Clock size={13} /> View Timeline
                                  </button>

                                  {rowTab === "UNASSIGNED" && (
                                    <button
                                      onClick={() => { setActionDropdownOpen(null); openAssignModal(req, "ASSIGN"); }}
                                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-700 transition-colors"
                                    >
                                      <UserPlus size={13} /> Assign
                                    </button>
                                  )}
                                  {rowTab !== "UNASSIGNED" && rowTab !== "CANCELLED" && rowTab !== "COMPLETE" && (
<>
                                        {rowTab === "ASSIGNED" && (
                                          <button
                                            onClick={() => { setActionDropdownOpen(null); openEscalateModal(req); }}
                                            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-red-50 hover:text-red-700 transition-colors"
                                          >
                                            <ArrowUpCircle size={13} /> Escalate
                                          </button>
                                        )}
                                        {rowTab !== "SCHEDULED" && (
                                          <button
                                            onClick={() => { setActionDropdownOpen(null); openReassignModal(req); }}
                                            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-cyan-50 hover:text-cyan-700 transition-colors"
                                          >
                                            <Repeat size={13} /> Reassign
                                          </button>
                                        )}
                                      <button
                                        onClick={() => { setActionDropdownOpen(null); openCompleteFAModal(req); }}
                                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                                      >
                                        <CheckCircle size={13} /> Complete (For Approval)
                                      </button>
                                      <button
                                        onClick={() => { setActionDropdownOpen(null); openCancelModal(req); }}
                                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-red-50 hover:text-red-700 transition-colors"
                                      >
                                        <Ban size={13} /> Cancel Ticket
                                      </button>
                                    </>
                                  )}
                                  {rowTab === "COMPLETE" && !isCompletionVerified(req) && (
                                    <button
                                      onClick={() => { setActionDropdownOpen(null); handleCompleteVerified(req); }}
                                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-green-50 hover:text-green-700 transition-colors"
                                    >
                                      <ShieldCheck size={13} /> Complete (Verified)
                                    </button>
                                  )}
                                  {rowTab === "ASSIGNED" && (
                                    <button
                                      onClick={() => { setActionDropdownOpen(null); openAssignmentModal(req); }}
                                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                                    >
                                      <Wrench size={13} /> Edit Ticket Assignment
                                    </button>
                                  )}
                                  {req.Status === "COMPLETED" && (
                                    <button
                                      onClick={() => { setActionDropdownOpen(null); handleFinish(req); }}
                                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-700 transition-colors"
                                    >
                                      <CheckCircle size={13} /> Finish
                                    </button>
                                  )}
                                  {rowTab !== "SCHEDULED" && (
                                    <button
                                      onClick={() => { setActionDropdownOpen(null); openEditForm(req); }}
                                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                                    >
                                      <PenSquare size={13} /> Edit Request
                                    </button>
                                  )}
                                  <button
                                    onClick={() => { setActionDropdownOpen(null); handleDelete(req); }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-red-50 hover:text-red-700 transition-colors"
                                  >
                                    <Trash2 size={13} /> Delete Request
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>



          </div>

        </div>

      </main>




      <Modal
        isOpen={showTimelineModal}
        onClose={closeTimelineModal}
        title={
          timelineTicket
            ? `Maintenance Timeline - ${timelineTicket.TicketNo}`
            : "Maintenance Timeline"
        }
        size="xl"
        zIndex={50}
      >
        <div className="p-4">
          {timelineTicket?.Title && (
            <p className="text-xs text-slate-500 truncate mb-2">
              {timelineTicket.Title}
            </p>
          )}
          <div
            className="bg-[#F3F4F6] rounded border"
            style={{
              height: "35vh",
              overflowY: "scroll",
              padding: "6px",
            }}
          >
            {timelineLoading ? (
              <div className="h-full flex flex-col items-center justify-center gap-2 text-slate-500">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600" />
                <p className="text-sm font-medium">Loading timeline...</p>
              </div>
            ) : !timelineTicket ? (
              <div style={{ display: "flex", alignItems: "center" }}>
                <img style={{ width: "90px" }} alt="" src={ic_no_data} />
                <p className="p-2 text-slate-500">
                  Click any ticket row to load its history timeline
                </p>
              </div>
            ) : ticketTimeLineList.length > 0 ? (
              ticketTimeLineList?.map((item, idx) => {
                return (
                  <div className=" bg-white border rounded shadow p-1 m-2" key={item?.id ?? idx}>
                    <p className="flex">
                      <div>
                        <img src={ic_timeline_circle_indicator} alt="timeline" />
                      </div>
                      <div className="ms-2  w-full">
                        <div className="flex justify-between items-center">
                          <span
                            className="text-xs font-semibold"
                            style={{ marginLeft: "5px" }}
                          >
                            {formatTimelineStamp(item.create_date, "hh:mm a")}{" "}
                          </span>
                          <span
                            className="text-xs font-semibold"
                          >{item.Comments}</span>

                          <span
                            className="text-xs font-semibold"
                            style={{ marginLeft: "5px" }}
                          >
                            User: {item.userid}
                          </span>
                          <div className="px-1">
                            <span className="bg-gray-100 text-gray-400 text-xs font-medium me-2 px-1.5 py-0.5 rounded dark:bg-gray-700 dark:text-white">
                              {" "}
                              {item.status}{" "}
                            </span>
                          </div>
                        </div>
                        <div>

                          <span className="text-xs font-semibold">
                            {formatTimelineStamp(item.create_date, "dd-MM-yyyy")}{" "}
                          </span>

                        </div>
                      </div>
                    </p>
                  </div>
                );
              })
            ) : (
              <div style={{ display: "flex", alignItems: "center" }}>
                <img style={{ width: "90px" }} alt="" src={ic_no_data} />
                <p className="p-2 text-slate-500">
                  {" "}
                  No data in timeline
                </p>
              </div>
            )}
          </div>
        </div>
      </Modal>

      {showDetailModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-100 p-5 flex items-center justify-between rounded-t-2xl z-10">
              <div className="flex items-center gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {selectedRequest.Title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Request #{selectedRequest.MaintenanceID || selectedRequest.id}
                  </p>
                </div>
                {(() => {
                  const today = new Date().toISOString().split("T")[0];
                  const isOD =
                    selectedRequest.DueDate &&
                    selectedRequest.Status !== "COMPLETED" &&
                    selectedRequest.Status !== "CANCELLED" &&
                    selectedRequest.DueDate < today;
                  return isOD ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold border border-red-200">
                      <AlertTriangle size={12} />
                      OVERDUE
                    </span>
                  ) : null;
                })()}
              </div>
              <button
                onClick={() => {
                  setShowDetailModal(false);
                  setSelectedRequest(null);
                }}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={18} className="text-slate-500" />
              </button>
            </div>
            <div className="p-5 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Ticket No
                  </span>
                  <p className="text-sm font-semibold text-slate-700 mt-1">
                    {selectedRequest.TicketNo || selectedRequest.MaintenanceID || "-"}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Status
                  </span>
                  <div className="mt-1">
                    <StatusBadge
                      status={selectedRequest.Status || "PENDING"}
                    />
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Priority
                  </span>
                  <div className="mt-1">
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${(priorityConfig[selectedRequest.Priority] || priorityConfig.Medium).bg
                        } ${(priorityConfig[selectedRequest.Priority] || priorityConfig.Medium).text
                        }`}
                    >
                      {selectedRequest.Priority || "Medium"}
                    </span>
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Category
                  </span>
                  <p className="text-sm font-semibold text-slate-700 mt-1">
                    {selectedRequest.Category || "-"}
                    {selectedRequest.SubCategory && (
                      <span className="text-slate-400 ml-1">/ {selectedRequest.SubCategory}</span>
                    )}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Requested By
                  </span>
                  <p className="text-sm font-semibold text-slate-700 mt-1 flex items-center gap-1">
                    <User size={12} className="text-slate-400" />
                    {selectedRequest.RequestedBy || "-"}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Contact
                  </span>
                  <p className="text-sm font-semibold text-slate-700 mt-1 flex items-center gap-1">
                    <Phone size={12} className="text-slate-400" />
                    {selectedRequest.RequesterContact || "-"}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Contract No
                  </span>
                  <p className="text-sm font-semibold text-slate-700 mt-1">
                    {selectedRequest.RequesterContractNo || "-"}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Source
                  </span>
                  <p className="text-sm font-semibold text-slate-700 mt-1">
                    {selectedRequest.RequestSource || "Admin"}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Building
                  </span>
                  <p className="text-sm font-semibold text-slate-700 mt-1">
                    {selectedRequest.BuildingID || "-"}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Unit
                  </span>
                  <p className="text-sm font-semibold text-slate-700 mt-1">
                    {selectedRequest.UnitID || "-"}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Floor / Room
                  </span>
                  <p className="text-sm font-semibold text-slate-700 mt-1">
                    {selectedRequest.Floor || "-"}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Assigned To
                  </span>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {selectedRequest.AssignedTo
                      ? selectedRequest.AssignedTo.split(",").map((name, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1 px-2 py-0.5 bg-violet-50 text-violet-700 rounded-full text-xs font-semibold border border-violet-200"
                        >
                          {name.trim()}
                        </span>
                      ))
                      : <span className="text-sm font-semibold text-slate-400">Unassigned</span>
                    }
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Vendor / Contractor
                  </span>
                  <p className="text-sm font-semibold text-slate-700 mt-1 flex items-center gap-1">
                    <Truck size={12} className="text-slate-400" />
                    {selectedRequest.VendorID || "None"}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Warranty
                  </span>
                  <p className="text-sm font-semibold text-slate-700 mt-1 flex items-center gap-1">
                    <Shield size={12} className="text-slate-400" />
                    {selectedRequest.WarrantyStatus || "Unknown"}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Due Date
                  </span>
                  <p className="text-sm font-semibold text-slate-700 mt-1 flex items-center gap-1">
                    <Calendar size={12} className="text-slate-400" />
                    {formatDate(selectedRequest.DueDate)}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Preferred Time
                  </span>
                  <p className="text-sm font-semibold text-slate-700 mt-1 flex items-center gap-1">
                    <Clock size={12} className="text-slate-400" />
                    {formatTime12(selectedRequest.PreferredTimeSlot) || "Any Time"}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Completion Date
                  </span>
                  <p className="text-sm font-semibold text-slate-700 mt-1">
                    {formatDate(selectedRequest.CompletionDate)}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Created By
                  </span>
                  <p className="text-sm font-semibold text-slate-700 mt-1">
                    {selectedRequest.CreatedBy || "-"}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Created Date
                  </span>
                  <p className="text-sm font-semibold text-slate-700 mt-1">
                    {formatDate(selectedRequest.CreatedDate)}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Modified By
                  </span>
                  <p className="text-sm font-semibold text-slate-700 mt-1">
                    {selectedRequest.ModifiedBy || "-"}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Modified Date
                  </span>
                  <p className="text-sm font-semibold text-slate-700 mt-1">
                    {formatDate(selectedRequest.ModifiedDate)}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Recurring
                  </span>
                  <p className="text-sm font-semibold text-slate-700 mt-1 flex items-center gap-1">
                    <Repeat size={12} className="text-slate-400" />
                    {selectedRequest.IsRecurring
                      ? selectedRequest.RecurrenceFrequency || "Yes"
                      : "No"}
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Issue Description
                </span>
                <p className="text-sm text-slate-700 mt-1 whitespace-pre-wrap">
                  {selectedRequest.Description || "-"}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Remarks
                </span>
                <p className="text-sm text-slate-700 mt-1 whitespace-pre-wrap">
                  {selectedRequest.Remarks || "-"}
                </p>
              </div>

              {selectedRequest.AccessInstructions && (
                <div className="border-t border-slate-100 pt-4">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Access Instructions
                  </span>
                  <p className="text-sm text-slate-700 mt-1 bg-amber-50 border border-amber-200 rounded-lg p-2">
                    {selectedRequest.AccessInstructions}
                  </p>
                </div>
              )}

              <div className="border-t border-slate-100 pt-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Cost Breakdown
                </span>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div className="bg-slate-50 rounded-lg p-3">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">
                      Estimated
                    </p>
                    <p className="text-lg font-bold text-slate-700">
                      {formatCurrency(selectedRequest.EstimatedCost)}
                    </p>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-3">
                    <p className="text-[10px] font-bold text-blue-400 uppercase">
                      Actual
                    </p>
                    <p className="text-lg font-bold text-blue-700">
                      {formatCurrency(selectedRequest.ActualCost)}
                    </p>
                  </div>
                </div>
              </div>

              {selectedRequest.Photos &&
                selectedRequest.Photos.length > 0 && (
                  <div className="border-t border-slate-100 pt-4">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Photos
                    </span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedRequest.Photos.map((photo, i) => (
                        <div
                          key={photo.id || i}
                          className="w-20 h-20 rounded-lg overflow-hidden border border-slate-200"
                        >
                          <img
                            src={photo.url}
                            alt={photo.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {selectedRequest.InternalNotes && (
                <div className="border-t border-slate-100 pt-4">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Internal Notes (Admin Only)
                  </span>
                  <p className="text-sm text-slate-700 mt-1 bg-indigo-50 border border-indigo-200 rounded-lg p-2 whitespace-pre-wrap">
                    {selectedRequest.InternalNotes}
                  </p>
                </div>
              )}

              {selectedRequest.Remarks && (
                <div className="border-t border-slate-100 pt-4">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Remarks
                  </span>
                  <p className="text-sm text-slate-700 mt-1 whitespace-pre-wrap">
                    {selectedRequest.Remarks}
                  </p>
                </div>
              )}

              <div className="border-t border-slate-100 pt-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Quick Status Update
                </span>
                <div className="flex gap-2 flex-wrap">
                  {["PENDING", "IN_PROGRESS", "COMPLETED", "FINISHED", "CANCELLED"].map(
                    (s) => (
                      <button
                        key={s}
                        onClick={() => {
                          handleStatusChange(selectedRequest, s);
                          setSelectedRequest({
                            ...selectedRequest,
                            Status: s,
                          });
                        }}
                        disabled={selectedRequest.Status === s}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all ${selectedRequest.Status === s
                          ? "bg-indigo-100 text-indigo-700 border-indigo-300 cursor-default"
                          : "bg-white text-slate-500 border-slate-200 hover:border-indigo-300 hover:text-indigo-600"
                          }`}
                      >
                        {s.replace("_", " ")}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAssignModal && assignRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full">
            <div className="sticky top-0 bg-white border-b border-slate-100 p-5 flex items-center justify-between rounded-t-2xl z-10">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isEscalating ? "bg-red-50" : assignAction === "REASSIGN" ? "bg-amber-50" : assignAction === "CANCEL" ? "bg-red-50" : "bg-violet-50"}`}>
                  {isEscalating || assignAction === "CANCEL" ? <ArrowUpCircle size={18} className="text-red-600" /> : <UserPlus size={18} className={`${assignAction === "REASSIGN" ? "text-amber-600" : "text-violet-600"}`} />}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {assignAction === "ESCALATE"
                      ? "Escalate Request"
                      : assignAction === "REASSIGN"
                        ? "Reassign Request"
                        : assignAction === "CANCEL"
                          ? "Cancel Request"
                          : "Assign Request"}
                  </h3>
                  <p className="text-xs text-slate-500 truncate max-w-[250px]">
                    {assignRequest.Title}
                  </p>
                </div>
              </div>
              <button
                onClick={closeAssignModal}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={18} className="text-slate-400" />
              </button>
            </div>

            <div className="p-5 space-y-4">

              {assignPrefillLoading ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-500">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600" />
                  <p className="text-sm font-medium">Loading assignment details...</p>
                </div>
              ) : (
                <>
                  {isRescheduleAction && (
                    <div className="flex items-start gap-2 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl">
                      <Info size={15} className="text-amber-600 mt-0.5 flex-shrink-0" />
                      <p className="text-xs text-amber-800 font-medium">
                        Only the scheduled date &amp; time can be changed. Technician and estimated hours are locked.
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">
                        Scheduled Date &amp; Time
                      </label>
                      <div className="relative">
                        <Clock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="datetime-local"
                          value={assignData.ScheduledDateTime}
                          onChange={(e) => handleScheduledDateTimeChange(e.target.value)}
                          className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">
                        Available Date &amp; Time
                      </label>
                      <div className="relative">
                        <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500" />
                        <input
                          type="datetime-local"
                          value={availableDateTime}
                          readOnly
                          tabIndex={-1}
                          onFocus={(e) => e.target.blur()}
                          onClick={(e) => e.preventDefault()}
                          className="w-full pl-9 pr-3 py-2 bg-emerald-50/60 border border-emerald-200 rounded-lg text-sm font-semibold text-emerald-700 cursor-not-allowed focus:ring-0 focus:outline-none"
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Calculated from estimated hours
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      Estimated Hours
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={assignData.EstimatedCost}
                      onChange={(e) => setAssignData((prev) => ({ ...prev, EstimatedCost: e.target.value }))}
                      disabled={isFieldsLocked}
                      placeholder="0.0"
                      className={`w-full px-3 py-2 border rounded-lg text-sm font-semibold focus:ring-2 focus:ring-indigo-500 ${isFieldsLocked
                        ? "bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed focus:ring-0"
                        : "bg-slate-50 border-slate-200 text-slate-700"
                        }`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1.5">
                      {isAdmin ? "Assigned To (Technicians)" : "Assigned To (Teams)"}
                      {assigneeSelectDisabled && (
                        <Tooltip title={assigneeTooltipText} arrow>
                          <span className="inline-flex text-amber-500">
                            <Info size={13} />
                          </span>
                        </Tooltip>
                      )}
                    </label>
                    <Tooltip title={assigneeTooltipText} arrow>
                      <div className={assigneeSelectDisabled ? "cursor-not-allowed" : ""}>
                        <SearchableSelect
                          multiple
                          disabled={assigneeSelectDisabled}
                          options={
                            isAdmin
                              ? technicianEmployees.map((emp) => {
                                const isBusy = busyEmployeeNames.has(emp.Name);
                                const activeCount = uniqueRequests.filter((r) => {
                                  if (!["PENDING", "IN_PROGRESS"].includes(r.Status) || !r.AssignedTo) return false;
                                  const names = r.AssignedTo.split(",").map((s) => s.trim());
                                  return names.includes(emp.Name);
                                }).length;
                                return {
                                  label: `${emp.Name}`,
                                  value: emp.Name,
                                  secondaryLabel: emp.EmpId,
                                  disabled: isBusy,
                                  image: buildEmpImageUrl(emp.imagepath || emp.ImagePath || emp.Photopath),
                                  badge: {
                                    label: emp.EmpId,
                                    className: "bg-blue-100 text-blue-700",
                                  },
                                  // badge: isBusy
                                  //   ? { label: `${activeCount} active`, className: "bg-amber-100 text-amber-700" }
                                  //   : "",
                                  // : { label: "Available", className: "bg-emerald-100 text-emerald-700" },
                                };
                              })
                              : teams.map((team) => {
                                const teamName = team.TeamName || team.Name || team.teamName || "";
                                const teamId = team.TeamId || team.ID || team.id || teamName;
                                const memberCount = team.MemberCount || team.NoOfMembers || "";
                                return {
                                  label: teamName,
                                  value: teamName,
                                  secondaryLabel: memberCount ? `${memberCount} members` : teamId,
                                  image: buildEmpImageUrl(team.imagepath || team.ImagePath || team.Photopath),
                                };
                              })
                          }
                          value={assignData.AssignedTo}
                          onChange={handleAssigneesChange}
                          placeholder={
                            isClosingAction
                              ? "Not applicable"
                              : isRescheduleAction
                                ? "Assignee locked while rescheduling"
                                : assigneeSelectDisabled
                                  ? "Enter estimated hours first..."
                                  : isAdmin
                                    ? "Search technicians..."
                                    : "Search teams..."
                          }
                        />
                      </div>
                    </Tooltip>
                    {!isAdmin && teams.length === 0 && (
                      <p className="text-xs text-slate-400 mt-1">No teams found</p>
                    )}
                    {isAdmin && technicianEmployees.length === 0 && (
                      <p className="text-xs text-slate-400 mt-1">No technicians found</p>
                    )}
                    {isRescheduleAction && (
                      <p className="text-[10px] text-amber-600 mt-1 font-medium">
                        Current assignee stays the same, only timing is updated
                      </p>
                    )}
                    {assigneeSelectDisabled && !isFieldsLocked && (
                      <p className="text-[10px] text-amber-600 mt-1 font-medium">
                        Add estimated hours to unlock assignee selection
                      </p>
                    )}
                  </div>
                </>
              )}

            </div>

            <div className="border-t border-slate-100 p-5 flex items-center justify-end gap-3">
              <button
                onClick={closeAssignModal}
                className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-semibold transition-all"
              >
                <X size={14} /> Cancel
              </button>
              <Tooltip title={submitTooltipText} arrow>
                <span className="inline-flex">
                  <button
                    onClick={handleAssignSubmit}
                    disabled={isSubmitDisabled}
                    className={`inline-flex items-center gap-2 px-5 py-2 text-white rounded-lg text-sm font-bold shadow-sm transition-all disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none ${isEscalating || assignAction === "CANCEL" ? "bg-red-600 hover:bg-red-700" : assignAction === "REASSIGN" ? "bg-amber-600 hover:bg-amber-700" : "bg-indigo-600 hover:bg-indigo-700"}`}
                  >
                    {assignAction === "ESCALATE" ? <><ArrowUpCircle size={14} /> Escalate</> : assignAction === "REASSIGN" ? <><Repeat size={14} /> Reassign</> : assignAction === "CANCEL" ? <><Ban size={14} /> Cancel Ticket</> : <><Save size={14} /> Save Assignment</>}
                  </button>
                </span>
              </Tooltip>
            </div>
          </div>
        </div>
      )}

      {showCancelModal && cancelRequest && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full">
            <div className="bg-white border-b border-slate-100 p-5 flex items-center justify-between rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                  <Ban size={18} className="text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Cancel Ticket
                  </h3>
                  <p className="text-xs text-slate-500 truncate max-w-[250px]">
                    {cancelRequest.Title}
                  </p>
                </div>
              </div>
              <button
                onClick={closeCancelModal}
                disabled={cancelSubmitting}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X size={18} className="text-slate-400" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-start gap-2 px-4 py-3 bg-red-50 border border-red-200 rounded-xl">
                <AlertTriangle size={15} className="text-red-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-red-800 font-medium">
                  This will mark ticket #{cancelRequest.TicketNo || cancelRequest.MaintenanceID} as cancelled.
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Reason for Cancellation <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  rows={4}
                  maxLength={500}
                  autoFocus
                  placeholder="e.g. Resolved by tenant, duplicate request, no longer required..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all resize-none"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  {cancelReason.trim().length}/500
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 p-5 flex items-center justify-end gap-3">
              <button
                onClick={closeCancelModal}
                disabled={cancelSubmitting}
                className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X size={14} /> Back
              </button>
              <button
                onClick={handleCancelAssignment}
                disabled={cancelSubmitting || !cancelReason.trim()}
                className="inline-flex items-center gap-2 px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none"
              >
                {cancelSubmitting ? (
                  <>
                    <span className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" />
                    Cancelling...
                  </>
                ) : (
                  <>
                    <Ban size={14} /> Cancel Ticket
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {showReassignModal && reassignRequest && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full">
            <div className="bg-white border-b border-slate-100 p-5 flex items-center justify-between rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-50 flex items-center justify-center">
                  <Repeat size={18} className="text-cyan-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Reassign Ticket
                  </h3>
                  <p className="text-xs text-slate-500 truncate max-w-[250px]">
                    {reassignRequest.Title}
                  </p>
                </div>
              </div>
              <button
                onClick={closeReassignModal}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={18} className="text-slate-400" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-start gap-2 px-4 py-3 bg-cyan-50 border border-cyan-200 rounded-xl">
                <Info size={15} className="text-cyan-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-cyan-800 font-medium">
                  The reason will be recorded in the timeline of ticket #{reassignRequest.TicketNo || reassignRequest.MaintenanceID}.
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Reason for Reassignment <span className="text-cyan-600">*</span>
                </label>
                <textarea
                  value={reassignReason}
                  onChange={(e) => setReassignReason(e.target.value)}
                  rows={4}
                  maxLength={500}
                  autoFocus
                  placeholder="e.g. Technician unavailable, wrong skill set, workload balance..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-400 transition-all resize-none"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  {reassignReason.trim().length}/500
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 p-5 flex items-center justify-end gap-3">
              <button
                onClick={closeReassignModal}
                className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-semibold transition-all"
              >
                <X size={14} /> Back
              </button>
              <button
                onClick={handleReassignConfirm}
                disabled={!reassignReason.trim()}
                className="inline-flex items-center gap-2 px-5 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none"
              >
                <Repeat size={14} /> Continue to Reassign
              </button>
            </div>
          </div>
        </div>
      )}

      {showEscalateModal && escalateRequest && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full">
            <div className="bg-white border-b border-slate-100 p-5 flex items-center justify-between rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                  <ArrowUpCircle size={18} className="text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Escalate Ticket
                  </h3>
                  <p className="text-xs text-slate-500 truncate max-w-[250px]">
                    {escalateRequest.Title}
                  </p>
                </div>
              </div>
              <button
                onClick={closeEscalateModal}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={18} className="text-slate-400" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-start gap-2 px-4 py-3 bg-red-50 border border-red-200 rounded-xl">
                <Info size={15} className="text-red-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-red-800 font-medium">
                  The reason will be recorded in the timeline of ticket #{escalateRequest.TicketNo || escalateRequest.MaintenanceID}.
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Reason for Escalation <span className="text-red-600">*</span>
                </label>
                <textarea
                  value={escalateReason}
                  onChange={(e) => setEscalateReason(e.target.value)}
                  rows={4}
                  maxLength={500}
                  autoFocus
                  placeholder="e.g. Urgent safety issue, cannot be resolved by current team, repeated failure..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all resize-none"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  {escalateReason.trim().length}/500
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 p-5 flex items-center justify-end gap-3">
              <button
                onClick={closeEscalateModal}
                className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-semibold transition-all"
              >
                <X size={14} /> Back
              </button>
              <button
                onClick={handleEscalateConfirm}
                disabled={!escalateReason.trim()}
                className="inline-flex items-center gap-2 px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none"
              >
                <ArrowUpCircle size={14} /> Continue to Escalate
              </button>
            </div>
          </div>
        </div>
      )}

      {showCompleteFAModal && completeFARequest && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full">
            <div className="bg-white border-b border-slate-100 p-5 flex items-center justify-between rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                  <CheckCircle size={18} className="text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Complete (For Approval)
                  </h3>
                  <p className="text-xs text-slate-500 truncate max-w-[250px]">
                    {completeFARequest.Title}
                  </p>
                </div>
              </div>
              <button
                onClick={closeCompleteFAModal}
                disabled={completeFASubmitting}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X size={18} className="text-slate-400" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-start gap-2 px-4 py-3 bg-blue-50 border border-blue-200 rounded-xl">
                <Info size={15} className="text-blue-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-blue-800 font-medium">
                  Ticket #{completeFARequest.TicketNo || completeFARequest.MaintenanceID} will move to the
                  Complete tab and wait for approval.
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Completion Remarks
                </label>
                <textarea
                  value={completeFARemarks}
                  onChange={(e) => setCompleteFARemarks(e.target.value)}
                  rows={4}
                  maxLength={500}
                  autoFocus
                  placeholder="e.g. AC filter replaced, unit tested and handed back to tenant..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all resize-none"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  {completeFARemarks.trim().length}/500
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 p-5 flex items-center justify-end gap-3">
              <button
                onClick={closeCompleteFAModal}
                disabled={completeFASubmitting}
                className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X size={14} /> Back
              </button>
              <button
                onClick={handleCompleteFA}
                disabled={completeFASubmitting}
                className="inline-flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none"
              >
                {completeFASubmitting ? (
                  <>
                    <span className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" />
                    Completing...
                  </>
                ) : (
                  <>
                    <CheckCircle size={14} /> Complete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {showVerifyConfirmModal && verifyConfirmRequest && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full">
            <div className="bg-white border-b border-slate-100 p-5 flex items-center justify-between rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <ShieldCheck size={18} className="text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Verify Completion
                  </h3>
                  <p className="text-xs text-slate-500 truncate max-w-[250px]">
                    {verifyConfirmRequest.Title}
                  </p>
                </div>
              </div>
              <button
                onClick={closeVerifyConfirmModal}
                disabled={verifyConfirmSubmitting}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X size={18} className="text-slate-400" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-start gap-2 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                <ShieldCheck size={15} className="text-emerald-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-emerald-800 font-medium">
                  Verify completion of ticket #{verifyConfirmRequest.TicketNo || verifyConfirmRequest.MaintenanceID}? This records the work as verified.
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 p-5 flex items-center justify-end gap-3">
              <button
                onClick={closeVerifyConfirmModal}
                disabled={verifyConfirmSubmitting}
                className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X size={14} /> Back
              </button>
              <button
                onClick={confirmCompleteVerified}
                disabled={verifyConfirmSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none"
              >
                {verifyConfirmSubmitting ? (
                  <>
                    <span className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <ShieldCheck size={14} /> Verify Completion
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {showScheduleModal && pendingAssignee && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-100 p-5 flex items-center justify-between rounded-t-2xl z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                  <UserCheck size={18} className="text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Assignee Schedule
                  </h3>
                  <p className="text-xs text-slate-500">
                    Review the schedule before assigning {pendingAssigneeKind || "assignee"}
                  </p>
                </div>
              </div>
              <button
                onClick={closeScheduleModal}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={18} className="text-slate-400" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-center gap-3 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center text-indigo-600 font-bold text-xs flex-shrink-0">
                  {pendingAssignee
                    .split(" ")
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-800 truncate">
                    {pendingAssignee}
                  </p>
                  <p className="text-xs text-slate-500">{schedule.dayLabel}</p>
                </div>
                <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-bold">
                  {schedule.bookedHours} hrs booked
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="px-4 py-3 bg-indigo-50/60 border border-indigo-200 rounded-xl">
                  <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <Clock size={12} /> Scheduled Time
                  </p>
                  <p className="text-sm font-bold text-indigo-800">
                    {assignData.ScheduledDateTime
                      ? formatDateTime12(assignData.ScheduledDateTime)
                      : "Not scheduled"}
                  </p>
                </div>
                <div className="px-4 py-3 bg-emerald-50/60 border border-emerald-200 rounded-xl">
                  <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <CheckCircle size={12} /> Available Time
                  </p>
                  <p className="text-sm font-bold text-emerald-800">
                    {availableDateTime
                      ? formatDateTime12(availableDateTime)
                      : "Enter scheduled date &amp; time"}
                  </p>
                </div>
              </div>

              {schedule.conflict && (
                <div className="flex items-start gap-2 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl">
                  <AlertTriangle size={15} className="text-amber-600 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-amber-800 font-medium">
                    The selected window overlaps an existing job on {schedule.dayLabel}. Proceed only if the overlap is acceptable.
                  </p>
                </div>
              )}

              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Jobs scheduled on {schedule.dayLabel}
                </p>
                {scheduleLoading ? (
                  <div className="py-8 flex flex-col items-center justify-center gap-2 text-slate-500">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600" />
                    <p className="text-xs font-medium">Loading schedule...</p>
                  </div>
                ) : schedule.jobs.length === 0 ? (
                  <div className="py-8 flex flex-col items-center justify-center gap-2 text-slate-400">
                    <Calendar size={22} className="text-slate-300" />
                    <p className="text-xs font-medium">
                      No jobs scheduled for this assignee on {schedule.dayLabel}.
                    </p>
                  </div>
                ) : (
                  (() => {
                    const inProgressJobs = schedule.jobs.filter(
                      (job) => job.status === "IN_PROGRESS"
                    );
                    const scheduledJobs = schedule.jobs.filter(
                      (job) => job.status !== "IN_PROGRESS"
                    );
                    return (
                      <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                        {inProgressJobs.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-[10px] font-bold text-blue-500 uppercase tracking-wider">
                              In Progress
                            </p>
                            {inProgressJobs.map((job) => {
                              const isConflict =
                                schedule.conflict &&
                                job.start < schedule.windowEnd &&
                                schedule.windowStart < job.end;
                              return (
                                <div
                                  key={job.id}
                                  className={`flex items-center gap-3 px-4 py-3 border rounded-xl ${isConflict
                                    ? "border-amber-200 bg-amber-50/60"
                                    : "border-slate-200 bg-white"
                                    }`}
                                >
                                  <div className="w-24 flex-shrink-0">
                                    <p className="text-xs font-bold text-slate-700">
                                      {job.startLabel} - {job.endLabel}
                                    </p>
                                    <p className="text-[10px] text-slate-400">{job.hours} hrs</p>
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-slate-700 truncate">
                                      {job.ticketLabel}
                                    </p>
                                    <p className="text-[11px] text-slate-400">
                                      {job.deptLabel ? `${job.employeeLabel} · ${job.deptLabel}` : job.employeeLabel}
                                    </p>
                                  </div>
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${SCHEDULE_STATUS_CLASS[job.status] || "bg-slate-100 text-slate-600"
                                      }`}
                                  >
                                    {job.statusLabel}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                        {scheduledJobs.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              Scheduled
                            </p>
                            {scheduledJobs.map((job) => {
                              const isConflict =
                                schedule.conflict &&
                                job.start < schedule.windowEnd &&
                                schedule.windowStart < job.end;
                              return (
                                <div
                                  key={job.id}
                                  className={`flex items-center gap-3 px-4 py-3 border rounded-xl ${isConflict
                                    ? "border-amber-200 bg-amber-50/60"
                                    : "border-slate-200 bg-white"
                                    }`}
                                >
                                  <div className="w-24 flex-shrink-0">
                                    <p className="text-xs font-bold text-slate-700">
                                      {job.startLabel} - {job.endLabel}
                                    </p>
                                    <p className="text-[10px] text-slate-400">{job.hours} hrs</p>
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-slate-700 truncate">
                                      {job.ticketLabel}
                                    </p>
                                    <p className="text-[11px] text-slate-400">
                                      {job.deptLabel ? `${job.employeeLabel} · ${job.deptLabel}` : job.employeeLabel}
                                    </p>
                                  </div>
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${SCHEDULE_STATUS_CLASS[job.status] || "bg-slate-100 text-slate-600"
                                      }`}
                                  >
                                    {job.statusLabel}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })()
                )}
              </div>
            </div>

            <div className="border-t border-slate-100 p-5 flex items-center justify-end gap-3">
              <button
                onClick={closeScheduleModal}
                className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-semibold transition-all"
              >
                <X size={14} /> Cancel
              </button>
              <button
                onClick={proceedWithAssignee}
                className="inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all"
              >
                <CheckCircle size={14} /> Proceed
              </button>
            </div>
          </div>
        </div>
      )}

      {showAssignmentModal && assignmentRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[85vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-100 p-5 flex items-center justify-between rounded-t-2xl z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                  <Wrench size={18} className="text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Ticket Assignment
                  </h3>
                  <p className="text-xs text-slate-500 truncate max-w-[250px]">
                    {assignmentRequest.Title} &middot; Ticket #{assignmentRequest.TicketNo || assignmentRequest.MaintenanceID}
                  </p>
                </div>
              </div>
              <button
                onClick={closeAssignmentModal}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={18} className="text-slate-400" />
              </button>
            </div>

            <div className="p-5">
              {assignmentLoading ? (
                <div className="py-12 flex flex-col items-center justify-center text-slate-500">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mb-3" />
                  <span className="text-sm font-medium">Loading assignments...</span>
                </div>
              ) : assignmentList.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400 font-medium">
                  No assignments found for this ticket.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-200/60">
                      <tr className="bg-slate-50/50 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="py-3 px-4 text-center w-12">Sl No</th>
                        <th className="py-3 px-4">Employee</th>
                        <th className="py-3 px-4">Scheduled Date</th>
                        <th className="py-3 px-4">Preferred Time</th>
                        <th className="py-3 px-4">Estimated Hours</th>
                        <th className="py-3 px-4">Entry By</th>
                        <th className="py-3 px-4">Entry Date</th>
                        <th className="py-3 px-4 text-center w-20">Edit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {assignmentList.map((a, idx) => (
                        <tr key={idx} className="hover:bg-indigo-50/20 transition-all">
                          <td className="py-3 px-4 text-center text-xs text-slate-500">
                            {idx + 1}
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-sm font-semibold text-slate-700">
                              {getEmployeeName(a.EmployeeID)}
                            </span>
                            <span className="ml-2 text-[11px] text-slate-400">
                              {a.EmployeeID}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-xs font-medium text-slate-600">
                              {formatDate(a.DueDate)}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-xs font-medium text-slate-600">
                              {formatTime12(a.PreferredTime) || "-"}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-xs font-medium text-slate-600">
                              {a.EstimatedCost !== null && a.EstimatedCost !== undefined && a.EstimatedCost !== ""
                                ? `${a.EstimatedCost} hrs`
                                : "-"}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-xs font-medium text-slate-600">
                              {a.EntryBy || "-"}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-xs font-medium text-slate-600">
                              {formatDate(a.EntryDate)}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() => openEditAssignment(a)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
                              title="Edit assignment"
                            >
                              <PenSquare size={13} /> Edit
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 p-5 flex items-center justify-end">
              <button
                onClick={closeAssignmentModal}
                className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-semibold transition-all"
              >
                <X size={14} /> Close
              </button>
            </div>
          </div>
        </div>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default MaintenanceRegister;
