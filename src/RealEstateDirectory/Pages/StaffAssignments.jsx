import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import Tooltip from "@mui/material/Tooltip";
import Modal from "../../components/common/CommonModal.js";
import ProductListing from "../../components/salesInvoice/ProductsModal.js";


import {
  ArrowLeft,
  Search,
  Filter,
  X,
  Eye,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Briefcase,
  Play,
  Pause,
  Square,
  Timer,
  Wrench,
  FileText,
  Camera,
  Upload,
  Package,
  ImagePlus,
  Calendar,
  RefreshCw,
  User,
} from "lucide-react";
import StatusBadge from "../components/StatusBadge.jsx";
import MetricCard from "../components/MetricCard.jsx";
import axios from "axios";

const STORAGE_KEY = "maintenanceActiveWork";
const ITEM_REQUEST_STORAGE_KEY = "maintenanceItemRequests";

const getActiveWorkFromStorage = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const saveActiveWorkToStorage = (data) => {
  try {
    if (data) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // silently fail
  }
};

const getItemRequestsFromStorage = () => {
  try {
    const raw = localStorage.getItem(ITEM_REQUEST_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
};

const saveItemRequestsToStorage = (data) => {
  try {
    localStorage.setItem(ITEM_REQUEST_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // silently fail
  }
};

const formatDuration = (totalSeconds) => {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
};

const formatDurationShort = (totalSeconds) => {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
};

const formatTimeShort = (isoStr) => {
  if (!isoStr) return "-";
  return new Date(isoStr).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
};

const toTime24 = (value) => {
  const raw = String(value || "").trim().toLowerCase();
  if (!raw) return "";
  const match = raw.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(am|pm)?/);
  if (!match) return "";
  let hours = parseInt(match[1], 10);
  if (match[3] === "pm" && hours < 12) hours += 12;
  if (match[3] === "am" && hours === 12) hours = 0;
  return `${String(hours).padStart(2, "0")}:${match[2]}`;
};

const formatTime12 = (value) => {
  const time24 = toTime24(value);
  if (!time24) return value ? String(value) : "-";
  const [rawHours, minutes] = time24.split(":");
  const hours24 = Number(rawHours);
  const suffix = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${minutes} ${suffix}`;
};

const getTodayDateValue = () => {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
};

const API_STATUS_TO_WORK_STATUS = {
  ASSIGNED: "ASSIGNED",
  UNASSIGNED: "ASSIGNED",
  IN_PROGRESS: "IN_PROGRESS",
  ESCALATED: "ASSIGNED",
  REASSIGNED: "ASSIGNED",
  COMPLETED_FOR_APPROVAL: "COMPLETED",
  COMPLETE_VERIFIED: "COMPLETED",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
};

const mapRequestDetail = (row) => ({
  Title: row?.IssueTitle || "",
  Description: row?.IssueDescription || "",
  BuildingID: row?.BuildingID || "",
  UnitID: row?.UnitID || "",
  Floor: row?.RoomFloor || "",
  Priority: row?.Priority || "Medium",
  Category: row?.Category || "",
  SubCategory: row?.SubCategory || "",
  RequestedBy: row?.RequestedBy || "",
  RequesterContractNo: row?.RequesterContractNo || "",
  RequesterContact: row?.RequesterContact || "",
  RequestSource: row?.RequestSource || "",
  WarrantyStatus: row?.WarrantyStatus || "",
  Remarks: row?.Remarks || "",
});

const mapAssignmentRow = (row, detail, deptNo = "") => {
  const apiStatus = String(row?.main_Status || row?.ModeofOperation || "ASSIGNED")
    .trim()
    .toUpperCase();
  const rawMode = String(row?.ModeofOperation || "").trim().toUpperCase();
  const workStatus =
    rawMode === "IN_PROGRESS"
      ? "IN_PROGRESS"
      : rawMode === "COMPLETED" || rawMode === "COMPLETED_FOR_APPROVAL" || rawMode === "COMPLETE_VERIFIED"
        ? "COMPLETED"
        : API_STATUS_TO_WORK_STATUS[apiStatus] || "ASSIGNED";
  return {
    MaintenanceID: row?.TicketNo,
    TicketNo: row?.TicketNo ?? "",
    MainStatus: String(row?.main_Status || "").trim().toUpperCase(),
    AssignID: row?.AssignID ?? row?.assignid ?? 0,
    EmployeeID: row?.EmployeeID || "",
    DeptNo: row?.DeptNo || deptNo,
    Title: detail?.Title || `Ticket #${row?.TicketNo ?? "-"}`,
    Description: detail?.Description || "",
    BuildingID: detail?.BuildingID || "",
    UnitID: detail?.UnitID || "",
    Floor: detail?.Floor || "",
    Priority: detail?.Priority || "Medium",
    Category: detail?.Category || "",
    SubCategory: detail?.SubCategory || "",
    RequestedBy: detail?.RequestedBy || "",
    RequesterContractNo: detail?.RequesterContractNo || "",
    RequesterContact: detail?.RequesterContact || "",
    RequestSource: detail?.RequestSource || "",
    WarrantyStatus: detail?.WarrantyStatus || "",
    Remarks: detail?.Remarks || "",
    VendorID: "",
    Supervisor: "",
    AssignedTo: row?.EmployeeID || "",
    AssignedDate: row?.EntryDate || "",
    AssignedBy: row?.EntryBy || "",
    DueDate: String(row?.DueDate || "").split("T")[0],
    PreferredTimeSlot: row?.PreferredTime || "",
    EstimatedCost: row?.EstimatedCost ?? "",
    Status: apiStatus,
    WorkStatus: workStatus,
    AcceptanceStatus:
      rawMode === "ACCEPTED"
        ? "ACCEPTED"
        : workStatus === "CANCELLED"
          ? "REJECTED"
          : "PENDING",
    AcceptanceDate: null,
    AcceptanceNotes: "",
    StartedAt: null,
    PausedAt: null,
    AccumulatedSeconds: 0,
    CompletedAt: null,
    WorkSummary: "",
    TechnicianNotes: "",
    ProblemResolved: null,
  };
};

const StaffAssignments = () => {
  const navigate = useNavigate();
  const currentUser = localStorage.getItem("currentUserName") || "";
  const companyCode = localStorage.getItem("companyCode") || "";
  const department = localStorage.getItem("currentSelectedDepartment") || "MAIN";
  let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
  const BASE_URL = apiPaths[0]?.API_CONFIG || "";

  const [assignments, setAssignments] = useState([]);
  const [employeeIdInput, setEmployeeIdInput] = useState("EMP1122");
  const [employeeId, setEmployeeId] = useState("");
  const [assignmentDate, setAssignmentDate] = useState(getTodayDateValue);
  const [loadingAssignments, setLoadingAssignments] = useState(false);
  const [assignmentsLoaded, setAssignmentsLoaded] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("-");
  const [filterAcceptance, setFilterAcceptance] = useState("-");
  const [filterPriority, setFilterPriority] = useState("-");
  const [activeTab, setActiveTab] = useState("Requests");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [acceptNote, setAcceptNote] = useState("");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [reasonViewAssignment, setReasonViewAssignment] = useState(null);

  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completingAssignment, setCompletingAssignment] = useState(null);
  const [workSummary, setWorkSummary] = useState("");
  const [technicianNotes, setTechnicianNotes] = useState("");
  const [problemResolved, setProblemResolved] = useState(true);
  const [revisitRequired, setRevisitRequired] = useState(true);
  const [revisitReason, setRevisitReason] = useState("");
  const [afterPhotos, setAfterPhotos] = useState([]);

  const [showStartWorkModal, setShowStartWorkModal] = useState(false);
  const [startingAssignment, setStartingAssignment] = useState(null);
  const [beforePhotos, setBeforePhotos] = useState([]);

  const [showItemRequestModal, setShowItemRequestModal] = useState(false);
  const [itemRequestAssignment, setItemRequestAssignment] = useState(null);
  const [itemRequestRows, setItemRequestRows] = useState([
    { ItemCode: "", ItemName: "", Description: "", Quantity: 1, StockQty: 0, Unit: "pieces", Urgency: "Medium", Notes: "", ItemImage: null },
  ]);
  const [currentRowIndex, setCurrentRowIndex] = useState(0);
  const [allItemRequests, setAllItemRequests] = useState([]);

  const [activeWork, setActiveWork] = useState(null);
  const [elapsedDisplay, setElapsedDisplay] = useState("00:00:00");
  const tickRef = useRef(null);

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const calculateElapsed = useCallback((workState) => {
    if (!workState || !workState.startedAt) return 0;
    if (workState.status === "PAUSED") {
      return (workState.accumulatedSeconds || 0);
    }
    const now = Date.now();
    const start = new Date(workState.startedAt).getTime();
    const activeSeconds = Math.floor((now - start) / 1000);
    return (workState.accumulatedSeconds || 0) + Math.max(0, activeSeconds);
  }, []);

  const fetchTicketDetails = useCallback(
    async (ticketNo) => {
      try {
        const url = `${BASE_URL}/api/CRMTaskMainListFilter/${companyCode}/SERVICEREQUESTEDIT/-/-/-/${ticketNo}/${department}/1900-01-01/1900-01-01/-/-/-`;
        const res = await axios.get(url);
        const rawData = Array.isArray(res.data) ? res.data : res.data?.data || [];
        return mapRequestDetail(rawData[0]);
      } catch (err) {
        console.error("Failed to fetch ticket details:", err);
        return null;
      }
    },
    [BASE_URL, companyCode, department]
  );

  const fetchEmployeeAssignments = useCallback(
    async (empId, date) => {
      const id = String(empId || "").trim();
      const day = String(date || "").trim();
      if (!id || !day) return [];
      // const url = `${BASE_URL}/api/CRMTaskMainListFilter/${companyCode}/SERVICEASSIGNLIST/${encodeURIComponent(
      //   id
      // )}/-/-/-/${encodeURIComponent(department)}/${encodeURIComponent(day)}/1900-01-01/-/-/-`;
      const url = `${BASE_URL}/api/CRMTaskMainListFilter/${companyCode}/SERVICEASSIGNLIST/${encodeURIComponent(
        id
      )}/-/-/-/${encodeURIComponent(department)}/${encodeURIComponent(day)}/1900-01-01/-/-/-`;
      const res = await axios.get(url);
      const rawData = Array.isArray(res.data) ? res.data : res.data?.data || [];
      const details = await Promise.all(
        rawData.map((row) => fetchTicketDetails(row?.TicketNo))
      );
      return rawData.map((row, index) => mapAssignmentRow(row, details[index], department));
    },
    [BASE_URL, companyCode, department, fetchTicketDetails]
  );

  const loadAssignments = useCallback(
    async (options = {}) => {
      const { silent = false } = options;
      const id = String(employeeId || "").trim();
      const day = String(assignmentDate || "").trim();
      if (!id || !day) {
        if (!silent) {
          setAssignments([]);
          setAssignmentsLoaded(true);
          showSnackbar("Enter an employee ID and a date to load assignments.", "warning");
        }
        return;
      }
      try {
        if (!silent) setLoadingAssignments(true);
        const data = await fetchEmployeeAssignments(id, day);
        setAssignments(data);
        setAssignmentsLoaded(true);
      } catch (err) {
        console.error("Failed to fetch employee assignments:", err);
        setAssignments([]);
        setAssignmentsLoaded(true);
        if (!silent) {
          showSnackbar("Unable to load assignments. Please try again.", "error");
        }
      } finally {
        if (!silent) setLoadingAssignments(false);
      }
    },
    [employeeId, assignmentDate, fetchEmployeeAssignments]
  );

  useEffect(() => {
    const stored = getActiveWorkFromStorage();
    if (stored && stored.technicianId === currentUser) {
      setActiveWork(stored);
    } else if (stored && stored.technicianId !== currentUser) {
      saveActiveWorkToStorage(null);
    }

    setAllItemRequests(getItemRequestsFromStorage());
  }, [currentUser]);

  useEffect(() => {
    if (activeWork && assignments.length > 0) {
      const found = assignments.find((a) => a.MaintenanceID === activeWork.assignmentId);
      if (!found) {
        setActiveWork(null);
        saveActiveWorkToStorage(null);
      }
    }
  }, [assignments, activeWork]);

  useEffect(() => {
    if (employeeId && assignmentDate) {
      loadAssignments();
    }
  }, [employeeId, assignmentDate]);

  useEffect(() => {
    if (activeWork && activeWork.status === "IN_PROGRESS") {
      tickRef.current = setInterval(() => {
        const elapsed = calculateElapsed(activeWork);
        setElapsedDisplay(formatDuration(elapsed));
      }, 1000);
    } else if (activeWork && activeWork.status === "PAUSED") {
      const elapsed = calculateElapsed(activeWork);
      setElapsedDisplay(formatDuration(elapsed));
    } else {
      setElapsedDisplay("00:00:00");
    }
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [activeWork, calculateElapsed]);

  const getEffectiveStatus = (assignment) => {
    if (assignment.AcceptanceStatus === "REJECTED") {
      return "REJECTED";
    }
    if (assignment.WorkStatus && assignment.WorkStatus !== "ASSIGNED") {
      return assignment.WorkStatus;
    }
    if (assignment.AcceptanceStatus === "ACCEPTED" && assignment.Status !== "COMPLETED") {
      return "ASSIGNED";
    }
    return assignment.Status;
  };

  const todayMetrics = useMemo(() => {
    const day = String(assignmentDate || "").trim();
    const dayAssignments = day
      ? assignments.filter((a) => {
        const assigned = a.AssignedDate || a.AcceptanceDate;
        return assigned && String(assigned).slice(0, 10) === day;
      })
      : assignments;
    const assigned = dayAssignments.filter((a) => getEffectiveStatus(a) === "ASSIGNED").length;
    const inProgress = dayAssignments.filter((a) => getEffectiveStatus(a) === "IN_PROGRESS").length;
    const paused = dayAssignments.filter((a) => getEffectiveStatus(a) === "PAUSED").length;
    const completed = dayAssignments.filter((a) => getEffectiveStatus(a) === "COMPLETED").length;

    let totalWorkSeconds = 0;
    dayAssignments.forEach((a) => {
      if (a.WorkStatus === "COMPLETED" && a.StartedAt && a.CompletedAt) {
        const start = new Date(a.StartedAt).getTime();
        const end = new Date(a.CompletedAt).getTime();
        totalWorkSeconds += Math.floor((end - start) / 1000);
      } else if (a.WorkStatus === "IN_PROGRESS" && a.StartedAt) {
        const start = new Date(a.StartedAt).getTime();
        totalWorkSeconds += Math.floor((Date.now() - start) / 1000);
      } else if (a.WorkStatus === "PAUSED") {
        totalWorkSeconds += a.AccumulatedSeconds || 0;
      }
    });

    return {
      total: dayAssignments.length,
      assigned,
      inProgress,
      paused,
      completed,
      totalWorkSeconds,
    };
  }, [assignments, assignmentDate]);

  const tabCounts = useMemo(() => {
    const counts = { "In Progress": 0, Completed: 0, Requests: 0 };
    assignments.forEach((a) => {
      const status = getEffectiveStatus(a);
      if (status === "COMPLETED" || status === "REQUIRES_FOLLOW_UP") {
        counts.Completed++;
      } else if (status === "IN_PROGRESS" || status === "PAUSED") {
        counts["In Progress"]++;
      } else {
        counts.Requests++;
      }
    });
    return counts;
  }, [assignments]);

  const filteredAssignments = useMemo(() => {
    let result = assignments;
    if (activeTab === "In Progress") {
      result = result.filter((a) => {
        const s = getEffectiveStatus(a);
        return s === "IN_PROGRESS" || s === "PAUSED";
      });
    } else if (activeTab === "Completed") {
      result = result.filter((a) => {
        const s = getEffectiveStatus(a);
        return s === "COMPLETED" || s === "REQUIRES_FOLLOW_UP";
      });
    } else if (activeTab === "Requests") {
      result = result.filter((a) => {
        const s = getEffectiveStatus(a);
        return s !== "IN_PROGRESS" && s !== "PAUSED" && s !== "COMPLETED" && s !== "REQUIRES_FOLLOW_UP";
      });
    }
    if (filterStatus !== "-") {
      result = result.filter((a) => {
        const effective = getEffectiveStatus(a);
        return effective.toUpperCase() === filterStatus.toUpperCase();
      });
    }
    if (filterAcceptance !== "-") {
      result = result.filter((a) => a.AcceptanceStatus === filterAcceptance);
    }
    if (filterPriority !== "-") {
      result = result.filter((a) => (a.Priority || "").toLowerCase() === filterPriority.toLowerCase());
    }
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter((a) => {
        const fields = [a.Title, a.BuildingID, a.UnitID, a.Category, a.RequestedBy, a.VendorID, a.AssignedTo, a.Supervisor];
        return fields.some((val) => String(val || "").toLowerCase().includes(term));
      });
    }
    return result;
  }, [assignments, activeTab, searchTerm, filterStatus, filterAcceptance, filterPriority]);

  const activeAssignment = useMemo(() => {
    if (!activeWork) return null;
    return assignments.find((a) => a.MaintenanceID === activeWork.assignmentId) || null;
  }, [activeWork, assignments]);

  const openStartWorkModal = (assignment) => {
    if (activeWork) {
      showSnackbar("Please pause or complete your current maintenance assignment before starting another.", "warning");
      return;
    }
    if (assignment.WorkStatus === "COMPLETED" || assignment.Status === "COMPLETED") {
      showSnackbar("This assignment is already completed.", "error");
      return;
    }
    if (assignment.AcceptanceStatus !== "ACCEPTED") {
      showSnackbar("Please accept the assignment before starting work.", "error");
      return;
    }
    setStartingAssignment(assignment);
    setBeforePhotos([]);
    setShowStartWorkModal(true);
  };

  const confirmStartWork = () => {
    if (!startingAssignment) return;
    const now = new Date().toISOString();
    const workState = {
      assignmentId: startingAssignment.MaintenanceID,
      technicianId: currentUser,
      status: "IN_PROGRESS",
      startedAt: now,
      pausedAt: null,
      accumulatedSeconds: startingAssignment.AccumulatedSeconds || 0,
    };

    setAssignments((prev) =>
      prev.map((a) =>
        a.MaintenanceID === startingAssignment.MaintenanceID
          ? { ...a, WorkStatus: "IN_PROGRESS", StartedAt: now, PausedAt: null, BeforePhotos: beforePhotos }
          : a
      )
    );

    setActiveWork(workState);
    saveActiveWorkToStorage(workState);
    setShowStartWorkModal(false);
    setStartingAssignment(null);
    setBeforePhotos([]);
    showSnackbar("Work started! Timer is now running.");
  };

  const handleStartWork = async () => {
    if (!startingAssignment) return;
    try {
      const payload = buildAcceptRejectPayload(startingAssignment, "IN_PROGRESS");
      const res = await axios.post(
        `${BASE_URL}/api/ServiceRequestAssignmentCRM`,
        payload,
        { headers: { "Content-Type": "application/json" } }
      );
      if (res.status >= 400) throw new Error(`Server responded ${res.status}`);
      confirmStartWork();
    } catch (err) {
      console.error("Failed to start work:", err);
      showSnackbar("Failed to start work. Please try again.", "error");
    }
  };

  const handleComplete = async () => {
    if (!workSummary.trim()) {
      showSnackbar("Please provide a work summary.", "error");
      return;
    }
    if (!problemResolved && revisitRequired && !revisitReason) {
      showSnackbar("Please select a reason for revisit.", "error");
      return;
    }
    if (!completingAssignment) return;
    try {
      const payload = buildAcceptRejectPayload(completingAssignment, "COMPLETED");
      const res = await axios.post(
        `${BASE_URL}/api/ServiceRequestAssignmentCRM`,
        payload,
        { headers: { "Content-Type": "application/json" } }
      );
      if (res.status >= 400) throw new Error(`Server responded ${res.status}`);
      confirmComplete();
    } catch (err) {
      console.error("Failed to complete work:", err);
      showSnackbar("Failed to complete work. Please try again.", "error");
    }
  };

  const startWork = (assignment) => {
    openStartWorkModal(assignment);
  };
  // console.log("itemRequestForm:", itemRequestForm)
  const openItemRequestModal = (assignment) => {
    setItemRequestAssignment(assignment);
    setItemRequestRows([
      { ItemCode: "", ItemName: "", Description: "", Quantity: 1, StockQty: 0, Unit: "pieces", Urgency: "Medium", Notes: "", ItemImage: null },
    ]);
    setCurrentRowIndex(0);
    setShowItemRequestModal(true);
  };

  const handleItemRequestSubmit = () => {
    const validRows = itemRequestRows.filter((row) => row.ItemName.trim());
    if (validRows.length === 0) {
      showSnackbar("Please add at least one item with a name.", "error");
      return;
    }
    for (let i = 0; i < validRows.length; i++) {
      if (!validRows[i].Quantity || validRows[i].Quantity < 1) {
        showSnackbar(`Quantity must be at least 1 for item "${validRows[i].ItemName}".`, "error");
        return;
      }
    }
    const newRequests = validRows.map((row) => ({
      ItemRequestID: Date.now() + Math.random(),
      ItemCode: row.ItemCode,
      ItemName: row.ItemName,
      Description: row.Description,
      Quantity: row.Quantity,
      PurchaseQuantity: 0,
      Unit: row.Unit,
      Urgency: row.Urgency,
      Notes: row.Notes,
      ItemImage: row.ItemImage,
      LinkedMaintenanceID: itemRequestAssignment.MaintenanceID,
      LinkedMaintenanceTitle: itemRequestAssignment.Title,
      ContractNo: itemRequestAssignment.ContractNo || "",
      UnitID: itemRequestAssignment.UnitID || "",
      Status: "PENDING",
      StockQty: row.StockQty || 0,
      RequestedBy: currentUser || "Technician",
      RequestedDate: new Date().toISOString(),
      ApprovedBy: null,
      ApprovedDate: null,
      DeliveredDate: null,
      IssuedDate: null,
      IssuedBy: null,
      RejectionReason: "",
    }));
    const updated = [...newRequests, ...allItemRequests];
    setAllItemRequests(updated);
    saveItemRequestsToStorage(updated);
    setShowItemRequestModal(false);
    setItemRequestAssignment(null);
    setItemRequestRows([
      { ItemCode: "", ItemName: "", Description: "", Quantity: 1, StockQty: 0, Unit: "pieces", Urgency: "Medium", Notes: "", ItemImage: null },
    ]);
    setCurrentRowIndex(0);
    showSnackbar(`${newRequests.length} item request${newRequests.length > 1 ? "s" : ""} submitted successfully!`);
  };

  const getItemRequestCount = (maintenanceId) => {
    return allItemRequests.filter((r) => r.LinkedMaintenanceID === maintenanceId).length;
  };

  const handleItemImageUpload = (e, rowIndex) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showSnackbar("Please select a valid image file.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setItemRequestRows((prev) =>
        prev.map((row, i) => (i === rowIndex ? { ...row, ItemImage: reader.result } : row))
      );
    };
    reader.readAsDataURL(file);
  };

  const addItemRow = () => {
    setItemRequestRows((prev) => [
      ...prev,
      { ItemCode: "", ItemName: "", Description: "", Quantity: 1, StockQty: 0, Unit: "pieces", Urgency: "Medium", Notes: "", ItemImage: null },
    ]);
  };

  const removeItemRow = (index) => {
    if (itemRequestRows.length <= 1) return;
    setItemRequestRows((prev) => prev.filter((_, i) => i !== index));
    if (currentRowIndex >= itemRequestRows.length - 1) {
      setCurrentRowIndex(Math.max(0, itemRequestRows.length - 2));
    }
  };

  const updateItemRow = (index, field, value) => {
    setItemRequestRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const pauseWork = (assignment) => {
    if (!activeWork || activeWork.assignmentId !== assignment.MaintenanceID) return;

    const now = new Date().toISOString();
    const elapsed = calculateElapsed(activeWork);

    const workState = {
      ...activeWork,
      status: "PAUSED",
      pausedAt: now,
      accumulatedSeconds: elapsed,
    };

    setAssignments((prev) =>
      prev.map((a) =>
        a.MaintenanceID === assignment.MaintenanceID
          ? { ...a, WorkStatus: "PAUSED", PausedAt: now, AccumulatedSeconds: elapsed }
          : a
      )
    );

    setActiveWork(workState);
    saveActiveWorkToStorage(workState);
    showSnackbar("Work paused. Timer stopped.", "warning");
  };

  const resumeWork = (assignment) => {
    if (!activeWork || activeWork.assignmentId !== assignment.MaintenanceID) return;

    const now = new Date().toISOString();
    const workState = {
      ...activeWork,
      status: "IN_PROGRESS",
      startedAt: now,
      pausedAt: null,
    };

    setAssignments((prev) =>
      prev.map((a) =>
        a.MaintenanceID === assignment.MaintenanceID
          ? { ...a, WorkStatus: "IN_PROGRESS", StartedAt: now, PausedAt: null }
          : a
      )
    );

    setActiveWork(workState);
    saveActiveWorkToStorage(workState);
    showSnackbar("Work resumed! Timer is running again.");
  };

  const openCompleteModal = (assignment) => {
    setCompletingAssignment(assignment);
    setWorkSummary("");
    setTechnicianNotes("");
    setProblemResolved(true);
    setRevisitRequired(true);
    setRevisitReason("");
    setAfterPhotos([]);
    setShowCompleteModal(true);
  };

  const confirmComplete = () => {
    if (!workSummary.trim()) {
      showSnackbar("Please provide a work summary.", "error");
      return;
    }
    if (!problemResolved && revisitRequired && !revisitReason) {
      showSnackbar("Please select a reason for revisit.", "error");
      return;
    }
    if (!completingAssignment) return;

    const now = new Date().toISOString();
    const elapsed = calculateElapsed(activeWork);
    const finalStatus = problemResolved ? "COMPLETED" : "REQUIRES_FOLLOW_UP";

    setAssignments((prev) =>
      prev.map((a) =>
        a.MaintenanceID === completingAssignment.MaintenanceID
          ? {
            ...a,
            WorkStatus: finalStatus,
            Status: finalStatus === "COMPLETED" ? "COMPLETED" : a.Status,
            CompletedAt: now,
            WorkSummary: workSummary.trim(),
            TechnicianNotes: technicianNotes.trim(),
            ProblemResolved: problemResolved,
            RevisitRequired: revisitRequired,
            RevisitReason: revisitRequired ? revisitReason : "",
            AfterPhotos: afterPhotos,
            AccumulatedSeconds: elapsed,
          }
          : a
      )
    );

    if (activeWork && activeWork.assignmentId === completingAssignment.MaintenanceID) {
      setActiveWork(null);
      saveActiveWorkToStorage(null);
    }

    setShowCompleteModal(false);
    setCompletingAssignment(null);
    setWorkSummary("");
    setTechnicianNotes("");
    setRevisitRequired(true);
    setRevisitReason("");
    setAfterPhotos([]);
    showSnackbar(problemResolved ? "Work completed successfully!" : "Marked as requiring follow-up.", problemResolved ? "success" : "warning");
  };

  const openDetail = (assignment) => {
    setSelectedAssignment(assignment);
    setAcceptNote(assignment.AcceptanceNotes || "");
    setShowDetailModal(true);
  };

  const buildAcceptRejectPayload = (assignment, action) => {
    const now = new Date().toISOString();
    return [{
      CmpCode: companyCode,
      mode: "STATUS",
      AssignID: assignment?.AssignID ?? 0,
      TicketNo: assignment?.TicketNo ?? assignment?.MaintenanceID ?? 0,
      DeptNo: assignment?.DeptNo || department,
      ModeofOperation: action,
      EmployeeID: assignment?.EmployeeID || employeeId || "",

      DueDate: assignment?.DueDate
        ? String(assignment.DueDate).split("T")[0]
        : getTodayDateValue(),
      PreferredTime: assignment?.PreferredTimeSlot || assignment?.PreferredTime || "",
      EstimatedCost:
        assignment?.EstimatedCost !== "" && assignment?.EstimatedCost != null
          ? Number(assignment.EstimatedCost)
          : 0,
      EntryDate: assignment?.AssignedDate || now,
      EntryBy: assignment?.AssignedBy || currentUser || "admin",
      EditDate: null,
      // EditBy: action,
      EditBy: null,
    }];
  };

  const handleAccept = async (assignment) => {
    try {
      const payload = buildAcceptRejectPayload(assignment, "ACCEPTED");
      const res = await axios.post(
        `${BASE_URL}/api/ServiceRequestAssignmentCRM`,
        payload,
        { headers: { "Content-Type": "application/json" } }
      );
      if (res.status >= 400) throw new Error(`Server responded ${res.status}`);
      setAssignments((prev) =>
        prev.map((a) =>
          a.MaintenanceID === assignment.MaintenanceID
            ? { ...a, AcceptanceStatus: "ACCEPTED", AcceptanceDate: new Date().toISOString(), AcceptanceNotes: acceptNote, WorkStatus: "ASSIGNED" }
            : a
        )
      );
      showSnackbar("Assignment accepted successfully!");
      setShowDetailModal(false);
      setAcceptNote("");
    } catch (err) {
      console.error("Failed to accept assignment:", err);
      showSnackbar("Failed to accept assignment. Please try again.", "error");
    }
  };

  const handleReject = (assignment) => {
    setSelectedAssignment(assignment);
    setRejectReason("");
    setShowRejectModal(true);
  };




  const confirmReject = async () => {
    if (!rejectReason.trim()) {
      showSnackbar("Please provide a reason for rejection.", "error");
      return;
    }
    try {
      const payload = buildAcceptRejectPayload(selectedAssignment, "REJECTED");
      const res = await axios.post(
        `${BASE_URL}/api/ServiceRequestAssignmentCRM`,
        payload,
        { headers: { "Content-Type": "application/json" } }
      );
      if (res.status >= 400) throw new Error(`Server responded ${res.status}`);
      setAssignments((prev) =>
        prev.map((a) =>
          a.MaintenanceID === selectedAssignment.MaintenanceID
            ? { ...a, AcceptanceStatus: "REJECTED", AcceptanceDate: new Date().toISOString(), AcceptanceNotes: rejectReason.trim() }
            : a
        )
      );
      showSnackbar("Assignment rejected.", "warning");
      setShowRejectModal(false);
      setShowDetailModal(false);
      setRejectReason("");
    } catch (err) {
      console.error("Failed to reject assignment:", err);
      showSnackbar("Failed to reject assignment. Please try again.", "error");
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) + " " +
      d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  };

  const formatCurrency = (val) =>
    `AED ${Number(val || 0).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

  const priorityConfig = {
    Low: { bg: "bg-slate-100", text: "text-slate-600" },
    Medium: { bg: "bg-blue-100", text: "text-blue-700" },
    High: { bg: "bg-orange-100", text: "text-orange-700" },
    Urgent: { bg: "bg-red-100", text: "text-red-700" },
  };

  const workStatusConfig = {
    ASSIGNED: { bg: "bg-violet-100", text: "text-violet-700" },
    IN_PROGRESS: { bg: "bg-blue-100", text: "text-blue-700" },
    PAUSED: { bg: "bg-amber-100", text: "text-amber-700" },
    COMPLETED: { bg: "bg-emerald-100", text: "text-emerald-700" },
    REQUIRES_FOLLOW_UP: { bg: "bg-orange-100", text: "text-orange-700" },
    REJECTED: { bg: "bg-red-100", text: "text-red-700" },
  };

  const apiStatusConfig = {
    ASSIGNED: { bg: "bg-violet-100", text: "text-violet-700" },
    ESCALATED: { bg: "bg-red-100", text: "text-red-700" },
    REASSIGNED: { bg: "bg-cyan-100", text: "text-cyan-700" },
    COMPLETED_FOR_APPROVAL: { bg: "bg-blue-100", text: "text-blue-700" },
    COMPLETE_VERIFIED: { bg: "bg-emerald-100", text: "text-emerald-700" },
    CANCELLED: { bg: "bg-slate-100", text: "text-slate-600" },
  };

  const getApiStatusLabel = (status) => {
    const raw = String(status || "").trim().toUpperCase();
    if (raw === "COMPLETED_FOR_APPROVAL") return "Complete (For Approval)";
    if (raw === "COMPLETE_VERIFIED") return "Complete (Verified)";
    return raw.replace(/_/g, " ") || "-";
  };

  const handleLoadClick = () => {
    setEmployeeId(String(employeeIdInput || "").trim());
  };

  const hasActiveFilters = filterStatus !== "-" || filterAcceptance !== "-" || filterPriority !== "-";

  const clearAllFilters = () => {
    setFilterStatus("-");
    setFilterAcceptance("-");
    setFilterPriority("-");
    setSearchTerm("");
  };

  // productlisting 
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalSource, setModalSource] = useState(null);
  const [modalSuggestions, setModalSuggestions] = useState([]);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [duplicateCode, setDuplicateCode] = useState("");
  const [modalSearchQuery, setModalSearchQuery] = useState("-");
  const [modalPageNumber, setModalPageNumber] = useState(1);
  const [modalPageSize] = useState(500);
  const departmentLocation = localStorage.getItem("departmentLocation") || "A";
  const [modalTotalRows, setModalTotalRows] = useState(0);
  const [loadingModalData, setLoadingModalData] = useState(false);
  const [searchBy, setSearchBy] = useState("UNIVERSAL");

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.defaultPrevented) return;
      // Check if not in a particular input field where F2 might mean something else, though F2 is usually free
      if (e.key === "F2" && !isModalOpen) {
        e.preventDefault();
        setModalSource(showItemRequestModal ? "itemRequest" : null);
        setModalSearchQuery("-");
        setModalPageNumber(1);
        fetchProductDataForModal(
          "-",
          searchBy,
          departmentLocation,
          1,
          modalPageSize,
        );
        fetchModalTotalCount("-", searchBy);
        setIsModalOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen, searchBy, modalPageSize, modalPageNumber, showItemRequestModal]);

  const handleProductSelectFromModal = (product) => {
    console.log("Product selected from modal:", product);
    setIsModalOpen(false);
    if (modalSource === "itemRequest") {
      setItemRequestRows((prev) =>
        prev.map((row, i) =>
          i === currentRowIndex
            ? { ...row, ItemCode: product.Code || "", ItemName: product.Description || "", StockQty: product.StockQty || product.OpeningStock || product.ClosingStock || 0 }
            : row
        )
      );
      setModalSource(null);
      return;
    }
    setDuplicateCode(product.Code || "");
    setShowCodeModal(true);
  };


  const handleModalSearchQueryChange = async (query = "-") => {
    setModalSearchQuery(query);
    setModalPageNumber(1);
    await fetchProductDataForModal(
      query,
      searchBy,
      departmentLocation,
      1,
      modalPageSize,
    );
    await fetchModalTotalCount(query, searchBy);
  };


  const fetchProductDataForModal = async (
    query = "-",
    searchByValue = searchBy,
    location = departmentLocation,
    page = modalPageNumber,
    limit = modalPageSize,
  ) => {
    try {
      setLoadingModalData(true);
      let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
      const BASE_URL = apiPaths[0]?.API_CONFIG;
      const COMPANY_CODE = localStorage.getItem("companyCode");

      const effectiveQuery = query?.trim() === "" ? "-" : query?.trim() || "-";
      const formattedQuery = effectiveQuery.replace(/\//g, "%2F");

      const url = `${BASE_URL}/api/CRMStockListPage/${COMPANY_CODE}/${searchByValue}/${formattedQuery}/${departmentLocation}/-/${page}/${limit}`;
      const response = await axios.get(url);
      if (response.data) {
        setModalSuggestions(response.data);
      } else {
        setModalSuggestions([]);
      }
    } catch (err) {
      console.error("Failed to fetch product data", err);
      setModalSuggestions([]);
    } finally {
      setLoadingModalData(false);
    }
  };


  const fetchModalTotalCount = async (
    query = "-",
    searchByValue = searchBy,
  ) => {
    try {
      let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
      const BASE_URL = apiPaths[0]?.API_CONFIG;
      const COMPANY_CODE = localStorage.getItem("companyCode");
      const effectiveQuery = query?.trim() === "" ? "-" : query?.trim() || "-";
      const formattedQuery = effectiveQuery.replace(/\//g, "%2F");
      const url = `${BASE_URL}/api/cpayscount/${COMPANY_CODE}/ITEMCOUNT/${searchByValue}/${formattedQuery}`;
      const response = await axios.get(url);
      if (Array.isArray(response.data) && response.data[0]?.CNT) {
        setModalTotalRows(Number(response.data[0].CNT));
      } else {
        setModalTotalRows(0);
      }
    } catch (err) {
      console.error("Failed to fetch total count", err);
      setModalTotalRows(0);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50 text-slate-800">
      {/* Header */}
      <div className="mt-6 text-gray-700 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {/* <button onClick={() => navigate("/maintenanceStaffRegister")} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <ArrowLeft size={18} className="text-slate-500" />
          </button> */}
          <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
            <Briefcase size={20} className="text-violet-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">My Assignments</h2>
            <p className="text-xs text-slate-500">Execute and track your maintenance work</p>
          </div>
        </div>
        <button onClick={() => navigate("/itemRequest")} className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold shadow-sm transition-all">
          <Package size={16} /> Item Requests
        </button>
      </div>

      {/* Employee / Date Loader */}
      <section className="px-4 sm:px-6 lg:px-8 pb-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div className="lg:col-span-2">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Employee ID</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><User className="w-4 h-4" /></span>
                <input
                  type="text"
                  value={employeeIdInput}
                  onChange={(e) => setEmployeeIdInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") handleLoadClick(); }}
                  placeholder="e.g. EMP1122"
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all uppercase"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Assignment Date</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><Calendar className="w-4 h-4" /></span>
                <input
                  type="date"
                  value={assignmentDate}
                  onChange={(e) => setAssignmentDate(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleLoadClick}
                disabled={loadingAssignments}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-bold shadow-sm transition-all disabled:opacity-60"
              >
                <Search size={15} /> {loadingAssignments ? "Loading..." : "Load Assignments"}
              </button>
              <button
                onClick={() => loadAssignments({ silent: false })}
                disabled={loadingAssignments}
                title="Refresh"
                className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-all disabled:opacity-60"
              >
                <RefreshCw size={16} className={loadingAssignments ? "animate-spin" : ""} />
              </button>
            </div>
          </div>
          {assignmentsLoaded && !loadingAssignments && (
            <p className="text-[11px] text-slate-400 mt-3">
              Showing {assignments.length} assignment{assignments.length === 1 ? "" : "s"} for{" "}
              <span className="font-semibold text-slate-600">{employeeId || "-"}</span> on{" "}
              <span className="font-semibold text-slate-600">{formatDate(assignmentDate)}</span>
            </p>
          )}
        </div>
      </section>

      {/* Today's Summary */}
      <section className="py-4">
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            <MetricCard title="Today's Jobs" value={todayMetrics.total} color="slate" />
            <MetricCard title="Assigned" value={todayMetrics.assigned} color="violet" />
            <MetricCard title="In Progress" value={todayMetrics.inProgress} color="blue" />
            <MetricCard title="Paused" value={todayMetrics.paused} color="amber" />
            <MetricCard title="Completed" value={todayMetrics.completed} color="emerald" />
            <MetricCard title="Total Work" value={formatDurationShort(todayMetrics.totalWorkSeconds)} color="slate" />
          </div>
        </div>
      </section>

      {/* Active Work Banner */}
      {activeAssignment && activeWork && (
        <section className="px-4 sm:px-6 lg:px-8 pb-4">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-4 text-white shadow-lg shadow-blue-500/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                  <Timer size={20} className="text-white" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-blue-200">Active Maintenance</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs font-bold bg-white/20 px-2 py-0.5 rounded">{activeAssignment.MaintenanceID}</span>
                    <h3 className="text-sm font-bold">{activeAssignment.Title}</h3>
                  </div>
                  <p className="text-xs text-blue-200">{activeAssignment.BuildingID} &middot; {activeAssignment.UnitID}</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${activeWork.status === "IN_PROGRESS" ? "bg-blue-400 text-blue-900" : "bg-amber-400 text-amber-900"}`}>
                      {activeWork.status?.replace(/_/g, " ")}
                    </span>
                  </div>
                  <p className="text-2xl font-bold font-mono mt-1">{elapsedDisplay}</p>
                  <p className="text-[10px] text-blue-200">Started {formatTimeShort(activeWork.startedAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  {activeWork.status === "IN_PROGRESS" ? (
                    <button onClick={() => pauseWork(activeAssignment)} className="inline-flex items-center gap-1.5 px-3 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-bold transition-colors">
                      <Pause size={14} /> Pause
                    </button>
                  ) : (
                    <button onClick={() => resumeWork(activeAssignment)} className="inline-flex items-center gap-1.5 px-3 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-bold transition-colors">
                      <Play size={14} /> Resume
                    </button>
                  )}
                  <button onClick={() => openItemRequestModal(activeAssignment)} className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-500 hover:bg-emerald-400 rounded-lg text-xs font-bold transition-colors">
                    <Package size={14} /> Request Item
                  </button>
                  <button onClick={() => openCompleteModal(activeAssignment)} className="inline-flex items-center gap-1.5 px-3 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-bold transition-colors">
                    <Square size={14} /> Complete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Filters */}
      <main className="flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="lg:col-span-2 relative">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Search</label>
              <span className="absolute inset-y-0 top-5 left-0 pl-3 flex items-center text-slate-400"><Search className="w-4 h-4" /></span>
              <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search assignments..." className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Work Status</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><Filter className="w-3.5 h-3.5" /></span>
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all cursor-pointer">
                  <option value="-">All Statuses</option>
                  <option value="ASSIGNED">Assigned</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="PAUSED">Paused</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="REQUIRES_FOLLOW_UP">Requires Follow-up</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Priority</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><Filter className="w-3.5 h-3.5" /></span>
                <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all cursor-pointer">
                  <option value="-">All Priorities</option>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
            </div>
          </div>
          {hasActiveFilters && (
            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Filters:</span>
              {filterStatus !== "-" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-semibold border border-indigo-200">
                  Status: {filterStatus.replace(/_/g, " ")}
                  <button onClick={() => setFilterStatus("-")} className="hover:text-indigo-900"><X size={12} /></button>
                </span>
              )}
              {filterPriority !== "-" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-semibold border border-indigo-200">
                  Priority: {filterPriority}
                  <button onClick={() => setFilterPriority("-")} className="hover:text-indigo-900"><X size={12} /></button>
                </span>
              )}
              <button onClick={clearAllFilters} className="ml-auto text-xs font-bold text-red-500 hover:text-red-700 transition-colors">Clear All</button>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 mb-4 bg-white rounded-xl border border-slate-200/80 shadow-sm p-1.5">
          {["Requests", "In Progress", "Completed"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 relative px-4 py-2.5 text-sm font-semibold rounded-lg transition-all ${activeTab === tab
                  ? tab === "In Progress"
                    ? "text-blue-700 bg-blue-50 border border-blue-200 shadow-sm"
                    : tab === "Completed"
                      ? "text-emerald-700 bg-emerald-50 border border-emerald-200 shadow-sm"
                      : "text-violet-700 bg-violet-50 border border-violet-200 shadow-sm"
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-50 border border-transparent"
                }`}
            >
              <span className="flex items-center justify-center gap-2">
                {tab}
                <span className={`inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-full text-[10px] font-bold ${activeTab === tab
                    ? tab === "In Progress"
                      ? "bg-blue-600 text-white"
                      : tab === "Completed"
                        ? "bg-emerald-600 text-white"
                        : "bg-violet-600 text-white"
                    : "bg-slate-200 text-slate-600"
                  }`}>
                  {tabCounts[tab]}
                </span>
              </span>
            </button>
          ))}
        </div>

        {/* Assignment Cards */}
        <div className="space-y-3">
          {loadingAssignments ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-12 text-center">
              <RefreshCw size={32} className="text-violet-400 mx-auto mb-3 animate-spin" />
              <p className="text-sm text-slate-400 font-medium">Loading assignments...</p>
            </div>
          ) : filteredAssignments.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-12 text-center">
              <Briefcase size={40} className="text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-400 font-medium">No assignments found.</p>
              {assignmentsLoaded && (
                <p className="text-xs text-slate-400 mt-1">
                  Try a different employee ID or assignment date.
                </p>
              )}
            </div>
          ) : (
            filteredAssignments.map((a) => {
              const effectiveStatus = getEffectiveStatus(a);
              const pri = priorityConfig[a.Priority] || priorityConfig.Medium;
              const wsc = workStatusConfig[effectiveStatus] || workStatusConfig.ASSIGNED;
              const apiStatusRaw = String(a.Status || "").trim().toUpperCase();
              const asc = apiStatusConfig[apiStatusRaw];
              const isActive = activeWork && activeWork.assignmentId === a.MaintenanceID;
              const isCompleted = effectiveStatus === "COMPLETED" || effectiveStatus === "REQUIRES_FOLLOW_UP";
              const isCancelled = apiStatusRaw === "CANCELLED";
              const isScheduled = a.MainStatus === "SCHEDULED";
              const canStart = a.AcceptanceStatus === "ACCEPTED" && !isCompleted && !isCancelled && !isActive;
              const canPause = isActive && activeWork.status === "IN_PROGRESS";
              const canResume = isActive && activeWork.status === "PAUSED";
              const today = new Date().toISOString().split("T")[0];
              const isOverdue = a.DueDate && !isCompleted && a.DueDate < today;

              let cardElapsed = "";
              if (isActive) {
                cardElapsed = elapsedDisplay;
              } else if (a.WorkStatus === "PAUSED") {
                cardElapsed = formatDuration(a.AccumulatedSeconds || 0);
              } else if (a.CompletedAt && a.StartedAt) {
                const s = new Date(a.StartedAt).getTime();
                const e = new Date(a.CompletedAt).getTime();
                cardElapsed = formatDuration(Math.floor((e - s) / 1000));
              }

              return (
                <div
                  key={`${a.MaintenanceID}-${a.AssignID}-${a.EmployeeID}-${a.Status}`}
                  onClick={() => openDetail(a)}
                  className={`bg-white rounded-2xl border shadow-sm transition-all cursor-pointer hover:shadow-md ${isActive ? "border-blue-300 shadow-md shadow-blue-500/10" : "border-slate-200/80"} ${isOverdue ? "border-l-4 border-l-red-400" : ""}`}
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      {/* Left: Assignment Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">Ticket #{a.TicketNo || a.MaintenanceID}</span>
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${pri.bg} ${pri.text}`}>{a.Priority}</span>
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${wsc.bg} ${wsc.text}`}>{effectiveStatus?.replace(/_/g, " ")}</span>
                          {asc && apiStatusRaw !== effectiveStatus && (
                            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${asc.bg} ${asc.text}`}>{getApiStatusLabel(apiStatusRaw)}</span>
                          )}
                          {/* {a.AcceptanceStatus === "PENDING" && (
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">Awaiting Acceptance</span>
                          )} */}
                          {a.AcceptanceStatus === "ACCEPTED" && (
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">Accepted</span>
                          )}
                          {a.AcceptanceStatus === "REJECTED" && (
                            <button
                              onClick={(e) => { e.stopPropagation(); setReasonViewAssignment(a); }}
                              title="Click to see rejection reason"
                              className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full inline-flex items-center gap-1 bg-red-100 text-red-700 hover:bg-red-200 transition-colors cursor-pointer"
                            >
                              <XCircle size={10} /> Rejected
                            </button>
                          )}
                          {isOverdue && <span className="text-[10px] font-bold text-red-600 flex items-center gap-0.5"><AlertTriangle size={10} /> Overdue</span>}
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 mb-0.5">{a.Title}</h3>
                        <div className="flex items-center gap-3 text-xs text-slate-500">
                          <span>Building ID: {a.BuildingID}</span>
                          <span className="text-slate-300">/</span>
                          <span>Unit ID:{a.UnitID}</span>
                          {a.Category && <><span className="text-slate-300">/</span><span>Category: {a.Category}</span></>}
                        </div>
                        <div className="flex items-center gap-3 mt-1.5 text-[11px] text-slate-400">
                          <span>Assigned: {formatDate(a.AssignedDate || a.AcceptanceDate)}</span>
                          {a.PreferredTimeSlot && <><span className="text-slate-300">/</span><span>Slot: {formatTime12(a.PreferredTimeSlot)}</span></>}
                          <span className="text-slate-300">/</span>
                          <span>Due: {formatDate(a.DueDate)}</span>
                          {Number(a.EstimatedCost) > 0 && <><span className="text-slate-300">/</span><span>Est: {a.EstimatedCost}h</span></>}
                          {getItemRequestCount(a.MaintenanceID) > 0 && (
                            <span className="inline-flex items-center gap-1 text-emerald-600 font-bold">
                              <Package size={10} /> {getItemRequestCount(a.MaintenanceID)} item request{getItemRequestCount(a.MaintenanceID) > 1 ? "s" : ""}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Right: Timer & Actions */}
                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        {/* Timer Display for active/paused/completed jobs */}
                        {effectiveStatus !== "ASSIGNED" && (
                          <div className="text-right">
                            {isActive && activeWork.status === "IN_PROGRESS" && (
                              <div className="flex items-center gap-1.5 text-blue-600">
                                <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                                <span className="text-[10px] font-bold uppercase tracking-wider">Working</span>
                              </div>
                            )}
                            {isActive && activeWork.status === "PAUSED" && (
                              <div className="flex items-center gap-1.5 text-amber-600">
                                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                                <span className="text-[10px] font-bold uppercase tracking-wider">Paused</span>
                              </div>
                            )}
                            {!isActive && effectiveStatus === "PAUSED" && (
                              <div className="flex items-center gap-1.5 text-amber-600">
                                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                                <span className="text-[10px] font-bold uppercase tracking-wider">Paused</span>
                              </div>
                            )}
                            {effectiveStatus === "COMPLETED" && (
                              <div className="flex items-center gap-1.5 text-emerald-600">
                                <CheckCircle size={12} />
                                <span className="text-[10px] font-bold uppercase tracking-wider">Completed</span>
                              </div>
                            )}
                            {effectiveStatus === "REQUIRES_FOLLOW_UP" && (
                              <div className="flex items-center gap-1.5 text-orange-600">
                                <AlertTriangle size={12} />
                                <span className="text-[10px] font-bold uppercase tracking-wider">Follow-up</span>
                              </div>
                            )}
                            {effectiveStatus === "REJECTED" && (
                              <div className="flex items-center gap-1.5 text-red-600">
                                <XCircle size={12} />
                                <span className="text-[10px] font-bold uppercase tracking-wider">Rejected</span>
                              </div>
                            )}
                            <p className="text-lg font-bold font-mono text-slate-800 mt-0.5">{cardElapsed}</p>
                            {isCompleted && a.CompletedAt && (
                              <p className="text-[10px] text-slate-400">{formatDateTime(a.CompletedAt)}</p>
                            )}
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                          {a.AcceptanceStatus === "PENDING" && activeTab !== "In Progress" && activeTab !== "Completed" && (
                            <>
                              <button onClick={() => handleReject(a)} className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs font-bold shadow-sm transition-all">
                                <XCircle size={12} /> Reject
                              </button>
                              <button onClick={() => handleAccept(a)} className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm transition-all">
                                <CheckCircle size={12} /> Accept
                              </button>
                            </>
                          )}
                          {canStart && (
                            isScheduled ? (
                              <button onClick={() => startWork(a)} className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm transition-all">
                                <Play size={12} /> Start Work
                              </button>
                            ) : (
                              <Tooltip title="Your task hasn't scheduled yet" arrow>
                                <span className="inline-flex">
                                  <button
                                    disabled
                                    onClick={() => startWork(a)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600/40 text-white/70 rounded-lg text-xs font-bold cursor-not-allowed"
                                  >
                                    <Play size={12} /> Start Work
                                  </button>
                                </span>
                              </Tooltip>
                            )
                          )}
                          {canPause && (
                            <button onClick={() => pauseWork(a)} className="inline-flex items-center gap-1 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold shadow-sm transition-all">
                              <Pause size={12} /> Pause
                            </button>
                          )}
                          {canResume && (
                            <button onClick={() => resumeWork(a)} className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-sm transition-all">
                              <Play size={12} /> Resume
                            </button>
                          )}
                          {isActive && (
                            <>
                              <button onClick={() => openItemRequestModal(a)} className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold shadow-sm transition-all">
                                <Package size={12} /> Request Item
                              </button>
                              <button onClick={() => openCompleteModal(a)} className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-700 hover:bg-slate-800 text-white rounded-lg text-xs font-bold shadow-sm transition-all">
                                <Square size={12} /> Complete
                              </button>
                            </>
                          )}
                          {!isActive && !isCompleted && a.AcceptanceStatus === "ACCEPTED" && effectiveStatus !== "ASSIGNED" && (
                            <button onClick={() => openCompleteModal(a)} className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-700 hover:bg-slate-800 text-white rounded-lg text-xs font-bold shadow-sm transition-all">
                              <Square size={12} /> Complete
                            </button>
                          )}
                          {isCompleted && (
                            <button onClick={() => openDetail(a)} className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-all">
                              <Eye size={12} /> View Details
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Work Summary for completed */}
                    {isCompleted && a.WorkSummary && (
                      <div className="mt-3 pt-3 border-t border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Work Summary</p>
                        <p className="text-xs text-slate-600 bg-slate-50 rounded-lg p-2">{a.WorkSummary}</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>

      {/* Detail Modal */}
      {showDetailModal && selectedAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-100 p-5 flex items-center justify-between rounded-t-2xl z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
                  <Wrench size={18} className="text-violet-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">Ticket #{selectedAssignment.TicketNo || selectedAssignment.MaintenanceID}</span>
                    <h3 className="text-lg font-bold text-slate-900">{selectedAssignment.Title}</h3>
                  </div>
                  <p className="text-xs text-slate-500">{selectedAssignment.BuildingID} - {selectedAssignment.UnitID}</p>
                </div>
              </div>
              <button onClick={() => setShowDetailModal(false)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                <X size={18} className="text-slate-400" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Priority</p>
                  <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mt-1 inline-block ${priorityConfig[selectedAssignment.Priority]?.bg || "bg-slate-100"} ${priorityConfig[selectedAssignment.Priority]?.text || "text-slate-600"}`}>{selectedAssignment.Priority}</span>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Work Status</p>
                  <div className="mt-1"><StatusBadge status={getEffectiveStatus(selectedAssignment)} /></div>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Acceptance</p>
                  <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mt-1 inline-block ${selectedAssignment.AcceptanceStatus === "ACCEPTED" ? "bg-emerald-100 text-emerald-700" : selectedAssignment.AcceptanceStatus === "REJECTED" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>
                    {selectedAssignment.AcceptanceStatus || "PENDING"}
                  </span>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Due Date</p>
                  <p className="text-sm font-semibold text-slate-700 mt-1">{formatDate(selectedAssignment.DueDate)}</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Est. Cost</p>
                  <p className="text-sm font-bold text-slate-700 mt-1">{formatCurrency(selectedAssignment.EstimatedCost)}</p>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Description</span>
                <p className="text-sm text-slate-700 mt-1 bg-slate-50 border border-slate-200 rounded-lg p-3 whitespace-pre-wrap">{selectedAssignment.Description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div><span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Requested By</span><p className="text-sm text-slate-700 mt-1">{selectedAssignment.RequestedBy}</p></div>
                <div><span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Vendor</span><p className="text-sm text-slate-700 mt-1">{selectedAssignment.VendorID || "N/A"}</p></div>
                <div><span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Supervisor</span><p className="text-sm text-slate-700 mt-1">{selectedAssignment.Supervisor || "N/A"}</p></div>
                <div><span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Time Slot</span><p className="text-sm text-slate-700 mt-1">{selectedAssignment.PreferredTimeSlot ? formatTime12(selectedAssignment.PreferredTimeSlot) : "Any Time"}</p></div>
                <div><span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Assigned To</span><p className="text-sm text-slate-700 mt-1">{selectedAssignment.EmployeeID || selectedAssignment.AssignedTo || "N/A"}</p></div>
                <div><span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Assignment Status</span><p className="text-sm font-semibold text-slate-700 mt-1">{getApiStatusLabel(selectedAssignment.Status)}</p></div>
              </div>

              {getEffectiveStatus(selectedAssignment) !== "ASSIGNED" && (
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1"><Timer size={12} /> Work Time</span>
                  <div className="grid grid-cols-3 gap-3 mt-1">
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-center">
                      <p className="text-[10px] text-slate-400">Started</p>
                      <p className="text-sm font-bold text-slate-700">{formatTimeShort(selectedAssignment.StartedAt)}</p>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-center">
                      <p className="text-[10px] text-slate-400">Duration</p>
                      <p className="text-sm font-bold text-slate-700 font-mono">{formatDuration(selectedAssignment.AccumulatedSeconds || 0)}</p>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-center">
                      <p className="text-[10px] text-slate-400">Completed</p>
                      <p className="text-sm font-bold text-slate-700">{selectedAssignment.CompletedAt ? formatTimeShort(selectedAssignment.CompletedAt) : "-"}</p>
                    </div>
                  </div>
                </div>
              )}

              {selectedAssignment.WorkSummary && (
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1"><FileText size={12} /> Work Summary</span>
                  <p className="text-sm text-slate-700 mt-1 bg-emerald-50 border border-emerald-200 rounded-lg p-3 whitespace-pre-wrap">{selectedAssignment.WorkSummary}</p>
                </div>
              )}

              {selectedAssignment.TechnicianNotes && (
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Technician Notes</span>
                  <p className="text-sm text-slate-700 mt-1 bg-indigo-50 border border-indigo-200 rounded-lg p-3 whitespace-pre-wrap">{selectedAssignment.TechnicianNotes}</p>
                </div>
              )}

              {selectedAssignment.AcceptanceNotes && (
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Acceptance Notes</span>
                  <p className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3 whitespace-pre-wrap">{selectedAssignment.AcceptanceNotes}</p>
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 p-5 flex items-center justify-end gap-3">
              <button onClick={() => setShowDetailModal(false)} className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-semibold transition-all">Close</button>
              {selectedAssignment.AcceptanceStatus === "PENDING" && activeTab !== "In Progress" && activeTab !== "Completed" && (
                <>
                  <button onClick={() => handleReject(selectedAssignment)} className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all">
                    <XCircle size={14} /> Reject
                  </button>
                  <button onClick={() => handleAccept(selectedAssignment)} className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all">
                    <CheckCircle size={14} /> Accept
                  </button>
                </>
              )}
              {selectedAssignment.AcceptanceStatus === "ACCEPTED" && !(activeWork && activeWork.assignmentId === selectedAssignment.MaintenanceID) && getEffectiveStatus(selectedAssignment) !== "COMPLETED" && getEffectiveStatus(selectedAssignment) !== "REQUIRES_FOLLOW_UP" && String(selectedAssignment.Status || "").toUpperCase() !== "CANCELLED" && (
                String(selectedAssignment.MainStatus || "").toUpperCase() === "SCHEDULED" ? (
                  <button onClick={() => startWork(selectedAssignment)} className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all">
                    <Play size={14} /> Start Work
                  </button>
                ) : (
                  <Tooltip title="Your task hasn't scheduled yet" arrow>
                    <span className="inline-flex">
                      <button
                        disabled
                        onClick={() => startWork(selectedAssignment)}
                        className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-600/40 text-white/70 rounded-lg text-sm font-bold cursor-not-allowed"
                      >
                        <Play size={14} /> Start Work
                      </button>
                    </span>
                  </Tooltip>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && selectedAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
            <div className="p-5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                  <XCircle size={18} className="text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Reject Assignment</h3>
                  <p className="text-xs text-slate-500 truncate max-w-[250px]">{selectedAssignment.Title}</p>
                </div>
              </div>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Reason for Rejection <span className="text-red-500">*</span></label>
                <textarea rows={4} value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Please provide a reason..." className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none" />
                {!rejectReason.trim() && <p className="text-[10px] text-red-400 mt-1">Reason is required</p>}
              </div>
            </div>
            <div className="border-t border-slate-100 p-5 flex items-center justify-end gap-3">
              <button onClick={() => { setShowRejectModal(false); setRejectReason(""); }} className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-semibold transition-all">Cancel</button>
              <button onClick={confirmReject} className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all">
                <XCircle size={14} /> Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {reasonViewAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
            <div className="p-5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                  <XCircle size={18} className="text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Rejected Assignment</h3>
                  <p className="text-xs text-slate-500 truncate max-w-[250px]">Ticket #{reasonViewAssignment.TicketNo || reasonViewAssignment.MaintenanceID} &middot; {reasonViewAssignment.Title}</p>
                </div>
              </div>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Rejection Reason</span>
                <p className="text-sm text-slate-700 mt-1 bg-red-50 border border-red-200 rounded-lg p-3 whitespace-pre-wrap">{reasonViewAssignment.AcceptanceNotes || "No reason provided."}</p>
              </div>
              {reasonViewAssignment.AcceptanceDate && (
                <p className="text-[11px] text-slate-400">Rejected on {formatDateTime(reasonViewAssignment.AcceptanceDate)}</p>
              )}
            </div>
            <div className="border-t border-slate-100 p-5 flex items-center justify-end gap-3">
              <button onClick={() => setReasonViewAssignment(null)} className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-semibold transition-all">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Start Work Modal */}
      {showStartWorkModal && startingAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
            <div className="p-5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                  <Play size={18} className="text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Start Work</h3>
                  <p className="text-xs text-slate-500">Ticket #{startingAssignment.TicketNo || startingAssignment.MaintenanceID} &middot; {startingAssignment.Title}</p>
                </div>
              </div>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-slate-600">
                Upload before photos to document the current state before starting work.
              </p>

              {/* Before Photo Upload */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  <Camera size={12} className="inline mr-1" /> Before Photos (Optional)
                </label>
                <div className="flex items-center gap-3">
                  <label className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white border-2 border-dashed border-blue-300 rounded-lg cursor-pointer hover:bg-blue-50 transition-colors">
                    <Upload size={16} className="text-blue-500" />
                    <span className="text-xs font-semibold text-blue-600">Choose Photos</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        setBeforePhotos((prev) => [...prev, ...files]);
                      }}
                    />
                  </label>
                </div>
                {beforePhotos.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {beforePhotos.map((file, idx) => (
                      <div key={idx} className="relative flex items-center gap-1.5 px-2.5 py-1 bg-white border border-blue-200 rounded-lg">
                        <Camera size={12} className="text-blue-500" />
                        <span className="text-[10px] font-medium text-slate-600 truncate max-w-[120px]">{file.name}</span>
                        <button
                          type="button"
                          onClick={() => setBeforePhotos((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-red-400 hover:text-red-600"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="border-t border-slate-100 p-5 flex items-center justify-end gap-3">
              <button onClick={() => { setShowStartWorkModal(false); setStartingAssignment(null); setBeforePhotos([]); }} className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-semibold transition-all">Cancel</button>
              <button onClick={handleStartWork} className="inline-flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all">
                <Play size={14} /> Start Work
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Item Request Modal */}
      {showItemRequestModal && itemRequestAssignment && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-100 p-5 flex items-center justify-between rounded-t-2xl z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <Package size={18} className="text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Request Items</h3>
                  <p className="text-xs text-slate-500">Ticket #{itemRequestAssignment.TicketNo || itemRequestAssignment.MaintenanceID} &middot; {itemRequestAssignment.Title}</p>
                </div>
              </div>
              <button onClick={() => { setShowItemRequestModal(false); setItemRequestAssignment(null); setItemRequestRows([{ ItemCode: "", ItemName: "", Description: "", Quantity: 1, StockQty: 0, Unit: "pieces", Urgency: "Medium", Notes: "", ItemImage: null }]); setCurrentRowIndex(0); }} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                <X size={18} className="text-slate-400" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {itemRequestRows.map((row, idx) => (
                <div key={idx} className={`border rounded-xl p-4 space-y-3 ${idx === currentRowIndex ? "border-emerald-300 bg-emerald-50/30" : "border-slate-200 bg-white"}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Item {idx + 1}</span>
                    {itemRequestRows.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItemRow(idx)}
                        className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Remove item"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Item Name <span className="text-red-500">*</span></label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                          <Search size={14} />
                        </span>
                        <input
                          type="text"
                          value={
                            row.ItemCode && row.ItemName
                              ? `${row.ItemCode} - ${row.ItemName}`
                              : row.ItemCode || row.ItemName || ""
                          }
                          readOnly
                          placeholder="Press F2 or click Search to select item..."
                          className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 cursor-default"
                          onFocus={() => setCurrentRowIndex(idx)}
                          onClick={() => setCurrentRowIndex(idx)}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentRowIndex(idx);
                          setModalSource("itemRequest");
                          setModalSearchQuery("-");
                          setModalPageNumber(1);
                          fetchProductDataForModal("-", searchBy, departmentLocation, 1, modalPageSize);
                          fetchModalTotalCount("-", searchBy);
                          setIsModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm transition-all"
                      >
                        <Search size={13} /> Search
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentRowIndex(idx);
                          setItemRequestRows((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? { ...row, ItemCode: "UNIDENTIFIED", ItemName: "Unidentified item for real estate maintenance." }
                                : row
                            )
                          );
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold shadow-sm transition-all"
                        title="Add unidentified item"
                      >
                        <AlertTriangle size={13} /> Unidentified
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">Press <kbd className="px-1 py-0.5 bg-slate-100 border border-slate-200 rounded text-[9px] font-mono">F2</kbd> to open item search</p>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Quantity <span className="text-red-500">*</span></label>
                      <input type="number" min="1" value={row.Quantity} onChange={(e) => updateItemRow(idx, "Quantity", Number(e.target.value))} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Unit</label>
                      <select value={row.Unit} onChange={(e) => updateItemRow(idx, "Unit", e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 cursor-pointer">
                        <option value="pieces">pieces</option>
                        <option value="kg">kg</option>
                        <option value="liters">liters</option>
                        <option value="meters">meters</option>
                        <option value="boxes">boxes</option>
                        <option value="sets">sets</option>
                        <option value="rolls">rolls</option>
                        <option value="bags">bags</option>
                        <option value="tubes">tubes</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Urgency</label>
                      <select value={row.Urgency} onChange={(e) => updateItemRow(idx, "Urgency", e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 cursor-pointer">
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Critical">Critical</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Description</label>
                    <textarea rows={2} value={row.Description} onChange={(e) => updateItemRow(idx, "Description", e.target.value)} placeholder="Describe the item needed..." className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none" />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Item Image</label>
                    {row.ItemImage ? (
                      <div className="relative inline-block">
                        <img src={row.ItemImage} alt="Item preview" className="w-24 h-24 object-cover rounded-xl border border-slate-200" />
                        <button
                          type="button"
                          onClick={() => updateItemRow(idx, "ItemImage", null)}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors shadow-sm"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ) : (
                      <label className="flex items-center justify-center gap-2 w-full h-20 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/30 transition-all">
                        <ImagePlus size={18} className="text-slate-400" />
                        <span className="text-xs font-medium text-slate-400">Upload image</span>
                        <input type="file" accept="image/*" onChange={(e) => handleItemImageUpload(e, idx)} className="hidden" />
                      </label>
                    )}
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={addItemRow}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-emerald-300 rounded-xl text-emerald-600 hover:bg-emerald-50 hover:border-emerald-400 transition-all text-sm font-semibold"
              >
                <Package size={16} /> Add Another Item
              </button>
            </div>

            <div className="border-t border-slate-100 p-5 flex items-center justify-between">
              <p className="text-xs text-slate-400">{itemRequestRows.filter((r) => r.ItemName.trim()).length} item(s) ready to submit</p>
              <div className="flex items-center gap-3">
                <button onClick={() => { setShowItemRequestModal(false); setItemRequestAssignment(null); setItemRequestRows([{ ItemCode: "", ItemName: "", Description: "", Quantity: 1, StockQty: 0, Unit: "pieces", Urgency: "Medium", Notes: "", ItemImage: null }]); setCurrentRowIndex(0); }} className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-semibold transition-all">Cancel</button>
                <button onClick={handleItemRequestSubmit} className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all">
                  <Package size={14} /> Submit Request{itemRequestRows.filter((r) => r.ItemName.trim()).length > 1 ? "s" : ""}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Complete Work Modal */}
      {showCompleteModal && completingAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full">
            <div className="p-5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <Square size={18} className="text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Complete Maintenance</h3>
                  <p className="text-xs text-slate-500">Ticket #{completingAssignment.TicketNo || completingAssignment.MaintenanceID} &middot; {completingAssignment.Title}</p>
                </div>
              </div>
            </div>
            <div className="p-5 space-y-4">
              {/* Work Time Summary */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Work Time</p>
                    <p className="text-lg font-bold font-mono text-slate-800">{activeWork ? elapsedDisplay : formatDuration(completingAssignment.AccumulatedSeconds || 0)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status</p>
                    <StatusBadge status={getEffectiveStatus(completingAssignment)} />
                  </div>
                </div>
              </div>


              {/* After Photo Upload */}
              <div>
                <label className="block text-xs font-semibold text-orange-700 mb-2">
                  <Camera size={12} className="inline mr-1" /> After Photo (Optional)
                </label>
                <div className="flex items-center gap-3">
                  <label className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white border-2 border-dashed border-orange-300 rounded-lg cursor-pointer hover:bg-orange-50 transition-colors">
                    <Upload size={16} className="text-orange-500" />
                    <span className="text-xs font-semibold text-orange-600">Choose Photos</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        setAfterPhotos((prev) => [...prev, ...files]);
                      }}
                    />
                  </label>
                </div>
                {afterPhotos.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {afterPhotos.map((file, idx) => (
                      <div key={idx} className="relative flex items-center gap-1.5 px-2.5 py-1 bg-white border border-orange-200 rounded-lg">
                        <Camera size={12} className="text-orange-500" />
                        <span className="text-[10px] font-medium text-slate-600 truncate max-w-[120px]">{file.name}</span>
                        <button
                          type="button"
                          onClick={() => setAfterPhotos((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-red-400 hover:text-red-600"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Work Summary */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Work Summary <span className="text-red-500">*</span></label>
                <textarea rows={3} value={workSummary} onChange={(e) => setWorkSummary(e.target.value)} placeholder="Describe what was done to resolve the issue..." className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none" />
                {!workSummary.trim() && <p className="text-[10px] text-red-400 mt-1">Work summary is required</p>}
              </div>

              {/* Problem Resolved */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">Problem Resolved?</label>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setProblemResolved(true)} className={`flex-1 py-2.5 rounded-lg text-sm font-bold border-2 transition-all ${problemResolved ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"}`}>
                    <CheckCircle size={16} className="inline mr-1.5" /> Yes
                  </button>
                  <button type="button" onClick={() => setProblemResolved(false)} className={`flex-1 py-2.5 rounded-lg text-sm font-bold border-2 transition-all ${!problemResolved ? "border-orange-500 bg-orange-50 text-orange-700" : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"}`}>
                    <AlertTriangle size={16} className="inline mr-1.5" /> No
                  </button>
                </div>
              </div>

              {/* Revisit Section (shown when problem not resolved) */}
              {!problemResolved && (
                <div className="space-y-4 p-4 bg-orange-50 border border-orange-200 rounded-xl">
                  <div>
                    <label className="block text-xs font-semibold text-orange-700 mb-2">Would you like to have a revisit?</label>
                    <div className="flex gap-3">
                      <button type="button" onClick={() => setRevisitRequired(true)} className={`flex-1 py-2.5 rounded-lg text-sm font-bold border-2 transition-all ${revisitRequired ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"}`}>
                        <CheckCircle size={16} className="inline mr-1.5" /> Yes
                      </button>
                      <button type="button" onClick={() => setRevisitRequired(false)} className={`flex-1 py-2.5 rounded-lg text-sm font-bold border-2 transition-all ${!revisitRequired ? "border-orange-500 bg-orange-50 text-orange-700" : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"}`}>
                        <AlertTriangle size={16} className="inline mr-1.5" /> No
                      </button>
                    </div>
                    {revisitRequired && (
                      <div className="mt-3">
                        <label className="block text-xs font-semibold text-orange-700 mb-1.5">Select Reason</label>
                        <select
                          value={revisitReason}
                          onChange={(e) => setRevisitReason(e.target.value)}
                          className="w-full px-3 py-2.5 bg-white border border-orange-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        >
                          <option value="">Select reason...</option>
                          <option value="Materials Required">Materials Required</option>
                          <option value="Incomplete Job">Incomplete Job</option>
                        </select>
                        {!revisitReason && (
                          <p className="text-[10px] text-orange-500 mt-1">Please select a reason for revisit</p>
                        )}
                      </div>
                    )}
                  </div>


                </div>
              )}

              {/* Technician Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Technician Notes (Optional)</label>
                <textarea rows={2} value={technicianNotes} onChange={(e) => setTechnicianNotes(e.target.value)} placeholder="Any additional notes..." className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none" />
              </div>
            </div>
            <div className="border-t border-slate-100 p-5 flex items-center justify-end gap-3">
              <button onClick={() => { setShowCompleteModal(false); setCompletingAssignment(null); }} className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-semibold transition-all">Cancel</button>
              <button onClick={handleComplete} className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all">
                <Square size={14} /> Complete Work
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Snackbar */}
      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar((s) => ({ ...s, open: false }))} anchorOrigin={{ vertical: "top", horizontal: "center" }}>
        <Alert onClose={() => setSnackbar((s) => ({ ...s, open: false }))} severity={snackbar.severity} variant="filled" sx={{ width: "100%" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>


      {/* Auto-fill from Products Modal using F2 */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={"Select Item"}
        size="xxl"
        header={true}
      >
        <div className="product-modal-container">
          <ProductListing
            modalSuggestions={modalSuggestions}
            handleProductSelect={handleProductSelectFromModal}
            onSearchQueryChange={handleModalSearchQueryChange}
            loading={loadingModalData}
            setSearchBy={setSearchBy}
            searchBy={searchBy}
            pageNumber={modalPageNumber}
            pageSize={modalPageSize}
            totalRows={modalTotalRows}
            onPageChange={setModalPageNumber}
            searchQuery={modalSearchQuery}
            onRefresh={() =>
              fetchProductDataForModal(
                modalSearchQuery,
                searchBy,
                "A",
                modalPageNumber,
                modalPageSize,
              )
            }
          />
        </div>
      </Modal>
    </div>
  );
};

export default StaffAssignments;
