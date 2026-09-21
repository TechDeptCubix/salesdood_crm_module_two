import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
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
} from "lucide-react";
import StatusBadge from "../components/StatusBadge.jsx";
import MetricCard from "../components/MetricCard.jsx";
import MaintenanceCalendar from "../components/MaintenanceCalendar.jsx";
import MaintenanceCostSummary from "../components/MaintenanceCostSummary.jsx";
import SearchableSelect from "./SearchableSelect.jsx";

const dummyRequests = [
  {
    MaintenanceID: 1,
    Title: "AC Not Cooling in Unit 1205",
    Description: "The air conditioning unit in apartment 1205 has stopped cooling effectively. Tenant reports warm air blowing since yesterday. Needs urgent inspection.",
    BuildingID: "Marina Tower",
    UnitID: "1205",
    Floor: "12th Floor",
    Priority: "Urgent",
    Category: "HVAC",
    SubCategory: "AC Not Cooling",
    Status: "IN_PROGRESS",
    AssignedTo: "",
    VendorID: "CoolTech AC Services",
    RequestedBy: "Sarah Johnson",
    RequesterContact: "+971 50 123 4567",
    RequestSource: "Tenant",
    EstimatedCost: 1500,
    ActualCost: 800,
    DueDate: "2026-09-10",
    CompletionDate: null,
    CreatedBy: "Admin",
    CreatedDate: "2026-09-01T09:00:00Z",
    ModifiedBy: "Ahmed Khan",
    ModifiedDate: "2026-09-02T14:30:00Z",
    AccessInstructions: "Use main entrance, apartment on left side. Tenant will be home.",
    InternalNotes: "Recurring issue - check refrigerant levels.",
    Remarks: "Tenant very concerned about the heat.",
    WarrantyStatus: "Under Warranty",
    IsRecurring: true,
    RecurrenceFrequency: "Monthly",
    PreferredTimeSlot: "Morning (8AM - 12PM)",
    IsActive: true,
  },
  {
    MaintenanceID: 2,
    Title: "Leaking Kitchen Faucet",
    Description: "Kitchen faucet dripping continuously. Water pooling under sink. May need washer replacement or full faucet swap.",
    BuildingID: "Marina Tower",
    UnitID: "803",
    Floor: "8th Floor",
    Priority: "High",
    Category: "Plumbing",
    SubCategory: "Leak Repair",
    Status: "PENDING",
    AssignedTo: "",
    VendorID: "FixIt Plumbing Co.",
    RequestedBy: "David Lee",
    RequesterContact: "+971 55 987 6543",
    RequestSource: "Phone",
    EstimatedCost: 500,
    ActualCost: 0,
    DueDate: "2026-09-15",
    CompletionDate: null,
    CreatedBy: "Admin",
    CreatedDate: "2026-09-05T11:00:00Z",
    ModifiedBy: "Admin",
    ModifiedDate: "2026-09-05T11:00:00Z",
    AccessInstructions: "Contact tenant before arrival. Use service elevator.",
    InternalNotes: "Parts need to be ordered - check inventory first.",
    Remarks: "",
    WarrantyStatus: "Out of Warranty",
    IsRecurring: false,
    RecurrenceFrequency: "",
    PreferredTimeSlot: "Afternoon (12PM - 4PM)",
    IsActive: true,
  },
  {
    MaintenanceID: 3,
    Title: "Lobby Light Fixture Replacement",
    Description: "Main lobby decorative light fixture has 3 broken bulbs and the dimmer switch is faulty. Needs complete fixture inspection.",
    BuildingID: "Business Bay Tower",
    UnitID: "LOBBY",
    Floor: "Ground Floor",
    Priority: "Medium",
    Category: "Electrical",
    SubCategory: "Lighting",
    Status: "COMPLETED",
    AssignedTo: "Omar Hassan",
    VendorID: "Bright Electric LLC",
    RequestedBy: "Building Manager",
    RequesterContact: "+971 56 456 7890",
    RequestSource: "Admin",
    EstimatedCost: 2000,
    ActualCost: 1750,
    DueDate: "2026-09-08",
    CompletionDate: "2026-09-07",
    CreatedBy: "Admin",
    CreatedDate: "2026-09-02T08:00:00Z",
    ModifiedBy: "Omar Hassan",
    ModifiedDate: "2026-09-07T16:00:00Z",
    AccessInstructions: "Access through back service door. Security will let you in.",
    InternalNotes: "Completed ahead of schedule. Client satisfied.",
    Remarks: "Looks great now! Thank you.",
    WarrantyStatus: "N/A",
    IsRecurring: false,
    RecurrenceFrequency: "",
    PreferredTimeSlot: "Any Time",
    IsActive: true,
  },
  {
    MaintenanceID: 4,
    Title: "Cockroach Pest Control - Unit 502",
    Description: "Tenant reported cockroach sightings in kitchen area. Need full pest control treatment for the unit and surrounding areas.",
    BuildingID: "Palm Residences",
    UnitID: "502",
    Floor: "5th Floor",
    Priority: "High",
    Category: "Pest Control",
    SubCategory: "Cockroach",
    Status: "PENDING",
    AssignedTo: "",
    VendorID: "GreenPest Solutions",
    RequestedBy: "Fatima Al-Rashid",
    RequesterContact: "+971 52 111 2233",
    RequestSource: "Portal",
    EstimatedCost: 800,
    ActualCost: 0,
    DueDate: "2026-09-12",
    CompletionDate: null,
    CreatedBy: "Tenant Portal",
    CreatedDate: "2026-09-08T15:00:00Z",
    ModifiedBy: "Admin",
    ModifiedDate: "2026-09-08T15:30:00Z",
    AccessInstructions: "Tenant will be home. Ring doorbell twice.",
    InternalNotes: "Schedule around tenant's work hours - prefers evenings.",
    Remarks: "This has been going on for a week now.",
    WarrantyStatus: "N/A",
    IsRecurring: false,
    RecurrenceFrequency: "",
    PreferredTimeSlot: "Evening (4PM - 8PM)",
    IsActive: true,
  },
  {
    MaintenanceID: 5,
    Title: "Elevator Emergency Stop Malfunction",
    Description: "Elevator B2 emergency stop button is unresponsive. Safety inspection required immediately. Building management notified.",
    BuildingID: "Business Bay Tower",
    UnitID: "ELEV-B2",
    Floor: "All Floors",
    Priority: "Urgent",
    Category: "Elevator",
    SubCategory: "Emergency Stop",
    Status: "IN_PROGRESS",
    AssignedTo: "Maintenance Team",
    VendorID: "Otis Elevator Co.",
    RequestedBy: "Security Team",
    RequesterContact: "+971 50 999 8877",
    RequestSource: "Staff",
    EstimatedCost: 5000,
    ActualCost: 2500,
    DueDate: "2026-09-09",
    CompletionDate: null,
    CreatedBy: "Admin",
    CreatedDate: "2026-09-06T07:30:00Z",
    ModifiedBy: "Maintenance Team",
    ModifiedDate: "2026-09-07T10:00:00Z",
    AccessInstructions: "Use service access panel on top floor. Key with security.",
    InternalNotes: "OTIS technician on-site. Parts ordered. ETA 2 days.",
    Remarks: "Safety hazard - building residents notified.",
    WarrantyStatus: "Under Warranty",
    IsRecurring: false,
    RecurrenceFrequency: "",
    PreferredTimeSlot: "Morning (8AM - 12PM)",
    IsActive: true,
  },
  {
    MaintenanceID: 6,
    Title: "Parking Lot Garden Maintenance",
    Description: "Regular trimming of hedges and lawn maintenance needed for the parking lot garden area. Monthly contract service.",
    BuildingID: "Marina Tower",
    UnitID: "EXT-GARDEN",
    Floor: "Outdoor",
    Priority: "Low",
    Category: "Landscaping",
    SubCategory: "Lawn",
    Status: "COMPLETED",
    AssignedTo: "External Vendor",
    VendorID: "GreenScape Dubai",
    RequestedBy: "Facilities Manager",
    RequesterContact: "+971 54 333 4455",
    RequestSource: "Admin",
    EstimatedCost: 600,
    ActualCost: 550,
    DueDate: "2026-09-05",
    CompletionDate: "2026-09-05",
    CreatedBy: "Admin",
    CreatedDate: "2026-09-01T10:00:00Z",
    ModifiedBy: "External Vendor",
    ModifiedDate: "2026-09-05T15:00:00Z",
    AccessInstructions: "Gate code 4567. Park in visitor section.",
    InternalNotes: "Monthly recurring service. Invoice attached.",
    Remarks: "Everything looks neat and tidy.",
    WarrantyStatus: "N/A",
    IsRecurring: true,
    RecurrenceFrequency: "Monthly",
    PreferredTimeSlot: "Morning (8AM - 12PM)",
    IsActive: true,
  },
  {
    MaintenanceID: 7,
    Title: "Water Heater Replacement Unit 1501",
    Description: "Water heater in unit 1501 is completely dead. No hot water for 3 days. Need full replacement with new unit.",
    BuildingID: "Marina Tower",
    UnitID: "1501",
    Floor: "15th Floor",
    Priority: "High",
    Category: "Plumbing",
    SubCategory: "Water Heater",
    Status: "IN_PROGRESS",
    AssignedTo: "Ahmed Khan",
    VendorID: "AquaFlow Plumbing",
    RequestedBy: "James Wilson",
    RequesterContact: "+971 56 777 8899",
    RequestSource: "Walk-in",
    EstimatedCost: 3500,
    ActualCost: 1200,
    DueDate: "2026-09-14",
    CompletionDate: null,
    CreatedBy: "Admin",
    CreatedDate: "2026-09-04T13:00:00Z",
    ModifiedBy: "Ahmed Khan",
    ModifiedDate: "2026-09-08T09:00:00Z",
    AccessInstructions: "Building access card provided. Unit 1501 on 15th floor.",
    InternalNotes: "Old unit removed. New unit arriving tomorrow. Plumbing team standby.",
    Remarks: "Please hurry, 3 kids at home with no hot water.",
    WarrantyStatus: "Unknown",
    IsRecurring: false,
    RecurrenceFrequency: "",
    PreferredTimeSlot: "Morning (8AM - 12PM)",
    IsActive: true,
  },
  {
    MaintenanceID: 8,
    Title: "CCTV Camera Not Working - Parking Level B1",
    Description: "CCTV camera at parking level B1 entrance is showing black screen. Security footage gap created. Urgent repair needed.",
    BuildingID: "Business Bay Tower",
    UnitID: "SEC-B1",
    Floor: "Basement 1",
    Priority: "Urgent",
    Category: "Security",
    SubCategory: "CCTV",
    Status: "PENDING",
    AssignedTo: "",
    VendorID: "SecureVision Systems",
    RequestedBy: "Security Head",
    RequesterContact: "+971 50 444 5566",
    RequestSource: "Staff",
    EstimatedCost: 2500,
    ActualCost: 0,
    DueDate: "2026-09-11",
    CompletionDate: null,
    CreatedBy: "Admin",
    CreatedDate: "2026-09-09T06:00:00Z",
    ModifiedBy: "Admin",
    ModifiedDate: "2026-09-09T06:30:00Z",
    AccessInstructions: "Security room access code: 9999. Camera on east wall.",
    InternalNotes: "Backup camera deployed. Monitor gap until repair.",
    Remarks: "This is a security risk. Need it fixed ASAP.",
    WarrantyStatus: "Under Warranty",
    IsRecurring: false,
    RecurrenceFrequency: "",
    PreferredTimeSlot: "Any Time",
    IsActive: true,
  },
  {
    MaintenanceID: 9,
    Title: "Common Area Deep Cleaning",
    Description: "Scheduled deep cleaning of all common areas including hallways, elevators, and reception. Monthly contract.",
    BuildingID: "Palm Residences",
    UnitID: "COMMON",
    Floor: "All Floors",
    Priority: "Low",
    Category: "Cleaning",
    SubCategory: "Common Area",
    Status: "COMPLETED",
    AssignedTo: "Cleaning Crew Alpha",
    VendorID: "SparkleClean Services",
    RequestedBy: "Building Manager",
    RequesterContact: "+971 52 666 7788",
    RequestSource: "Admin",
    EstimatedCost: 1200,
    ActualCost: 1100,
    DueDate: "2026-09-06",
    CompletionDate: "2026-09-06",
    CreatedBy: "Admin",
    CreatedDate: "2026-09-01T08:00:00Z",
    ModifiedBy: "Cleaning Crew Alpha",
    ModifiedDate: "2026-09-06T18:00:00Z",
    AccessInstructions: "Master key with security. Start from top floor.",
    InternalNotes: "Monthly contract - always schedule first Saturday.",
    Remarks: "Common areas look spotless. Good job!",
    WarrantyStatus: "N/A",
    IsRecurring: true,
    RecurrenceFrequency: "Monthly",
    PreferredTimeSlot: "Morning (8AM - 12PM)",
    IsActive: true,
  },
  {
    MaintenanceID: 10,
    Title: "Fire Alarm False Trigger Investigation",
    Description: "Fire alarm in Zone 3 has been triggered 3 times this week without any actual fire. Need to inspect sensors and wiring.",
    BuildingID: "Business Bay Tower",
    UnitID: "ZONE-3",
    Floor: "3rd Floor",
    Priority: "Urgent",
    Category: "Fire Safety",
    SubCategory: "Alarm",
    Status: "CANCELLED",
    AssignedTo: "Safety Inspector",
    VendorID: "FireGuard Systems",
    RequestedBy: "Building Manager",
    RequesterContact: "+971 50 222 3344",
    RequestSource: "Admin",
    EstimatedCost: 3000,
    ActualCost: 500,
    DueDate: "2026-09-10",
    CompletionDate: null,
    CreatedBy: "Admin",
    CreatedDate: "2026-09-03T09:00:00Z",
    ModifiedBy: "Admin",
    ModifiedDate: "2026-09-08T14:00:00Z",
    AccessInstructions: "Fire panel in basement utility room.",
    InternalNotes: "Cancelled - issue was caused by construction dust. Problem resolved by cleaning sensors.",
    Remarks: "False alarm resolved.",
    WarrantyStatus: "Under Warranty",
    IsRecurring: false,
    RecurrenceFrequency: "",
    PreferredTimeSlot: "Morning (8AM - 12PM)",
    IsActive: true,
  },
  {
    MaintenanceID: 11,
    Title: "Internet Outage - Floor 6-10",
    Description: "Multiple units on floors 6-10 reporting internet connectivity issues. Router in server room may need restart or replacement.",
    BuildingID: "Marina Tower",
    UnitID: "SERVER",
    Floor: "Server Room",
    Priority: "High",
    Category: "IT/Network",
    SubCategory: "Internet",
    Status: "PENDING",
    AssignedTo: "",
    VendorID: "NetConnect Solutions",
    RequestedBy: "Multiple Tenants",
    RequesterContact: "+971 55 123 4567",
    RequestSource: "Email",
    EstimatedCost: 800,
    ActualCost: 0,
    DueDate: "2026-09-13",
    CompletionDate: null,
    CreatedBy: "Admin",
    CreatedDate: "2026-09-10T10:00:00Z",
    ModifiedBy: "Admin",
    ModifiedDate: "2026-09-10T10:00:00Z",
    AccessInstructions: "Server room on 2nd floor. Key with IT department.",
    InternalNotes: "Check with ISP first before dispatching technician.",
    Remarks: "Affecting 15+ units. High priority for tenants.",
    WarrantyStatus: "Unknown",
    IsRecurring: false,
    RecurrenceFrequency: "",
    PreferredTimeSlot: "Afternoon (12PM - 4PM)",
    IsActive: true,
  },
  {
    MaintenanceID: 12,
    Title: "Window Cleaning - Tower A",
    Description: "Scheduled quarterly exterior window cleaning for Tower A. Includes all floors from 1-20.",
    BuildingID: "Palm Residences",
    UnitID: "EXT-TOWER-A",
    Floor: "All Floors",
    Priority: "Low",
    Category: "Cleaning",
    SubCategory: "Window",
    Status: "PENDING",
    AssignedTo: "",
    VendorID: "CrystalClear Windows",
    RequestedBy: "Facilities Manager",
    RequesterContact: "+971 56 888 9900",
    RequestSource: "Admin",
    EstimatedCost: 4500,
    ActualCost: 0,
    DueDate: "2026-09-30",
    CompletionDate: null,
    CreatedBy: "Admin",
    CreatedDate: "2026-09-10T08:00:00Z",
    ModifiedBy: "Admin",
    ModifiedDate: "2026-09-10T08:00:00Z",
    AccessInstructions: "Rooftop access required. Coordinate with building security.",
    InternalNotes: "Quarterly service - book 1 week in advance. Weather dependent.",
    Remarks: "Scheduled for end of month.",
    WarrantyStatus: "N/A",
    IsRecurring: true,
    RecurrenceFrequency: "Quarterly",
    PreferredTimeSlot: "Morning (8AM - 12PM)",
    IsActive: true,
  },
];

const MaintenanceRegister = () => {
  const navigate = useNavigate();
  const companyCode = localStorage.getItem("companyCode") || "";
  const department = localStorage.getItem("currentSelectedDepartment") || "";
  const currentUser = localStorage.getItem("currentUserName") || "";
  let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
  const BASE_URL = apiPaths[0]?.API_CONFIG || "";

  const storedLoginUserData = JSON.parse(localStorage.getItem("currentUser")) || [];
  const loginUser = storedLoginUserData[0]|| {};
  // console.log("storedLoginUserData:",storedLoginUserData)
  console.log("loginUser:",loginUser)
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
    EstimatedCost: "",
  });
  const [isEscalating, setIsEscalating] = useState(false);
  const [actionDropdownOpen, setActionDropdownOpen] = useState(null);
  const [activeTab, setActiveTab] = useState("Unassigned");

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };
  console.log("technicianEmployees:",technicianEmployees)
  const fetchRequests = useCallback(async () => {
    try {
      // setLoading(true);
      // setError(null);
      // const res = await axios.get(
      //   `${BASE_URL}/api/MaintenanceRequest/${companyCode}`
      // );
      // const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
      // setRequests(data.length > 0 ? data : dummyRequests);
      setRequests(dummyRequests);
    } catch (err) {
      console.error("Failed to fetch maintenance requests, using dummy data:", err);
      setRequests(dummyRequests);
      setLoading(false);
    } finally {
      setLoading(false);
    }
  }, [BASE_URL, companyCode]);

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
      console.log("employeesRes:",employeesRes)

      if (employeesRes.status === "fulfilled") {
        const empData = Array.isArray(employeesRes.value.data)
          ? employeesRes.value.data
          : employeesRes.value.data?.data || [];
        setEmployees(empData);
        const technicianEmployees = empData.filter(
          (employee) => employee.JobTitle?.trim().toLowerCase() === "technician"
        );
        console.log("technicianEmployees1:",technicianEmployees)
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

  const metrics = useMemo(() => {
    const total = requests.length;
    const pending = requests.filter((r) => r.Status === "PENDING").length;
    const inProgress = requests.filter(
      (r) => r.Status === "IN_PROGRESS"
    ).length;
    const completed = requests.filter(
      (r) => r.Status === "COMPLETED"
    ).length;
    const cancelled = requests.filter(
      (r) => r.Status === "CANCELLED"
    ).length;
    const totalCost = requests.reduce(
      (sum, r) => sum + parseFloat(r.ActualCost || r.EstimatedCost || 0),
      0
    );
    const today = new Date().toISOString().split("T")[0];
    const overdue = requests.filter(
      (r) =>
        r.DueDate &&
        r.Status !== "COMPLETED" &&
        r.Status !== "CANCELLED" &&
        r.DueDate < today
    ).length;
    return { total, pending, inProgress, completed, cancelled, totalCost, overdue };
  }, [requests]);

  const filteredRequests = useMemo(() => {
    let result = requests;

    if (filterStatus !== "-") {
      result = result.filter(
        (r) =>
          (r.Status || "").toUpperCase() === filterStatus.toUpperCase()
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
    return {
      Unassigned: filteredRequests.filter((r) => !r.AssignedTo || r.AssignedTo.trim() === "").length,
      Assigned: filteredRequests.filter((r) => r.AssignedTo && r.AssignedTo.trim() !== "").length,
      Escalated: filteredRequests.filter((r) => r.Status === "ESCALATED").length,
      Reassigned: filteredRequests.filter((r) => r.Status === "REASSIGNED").length,
    };
  }, [filteredRequests]);

  const tabFilteredRequests = useMemo(() => {
    if (activeTab === "Unassigned") {
      return filteredRequests.filter((r) => !r.AssignedTo || r.AssignedTo.trim() === "");
    }
    if (activeTab === "Assigned") {
      return filteredRequests.filter((r) => r.AssignedTo && r.AssignedTo.trim() !== "" && r.Status !== "ESCALATED" && r.Status !== "REASSIGNED");
    }
    if (activeTab === "Escalated") {
      return filteredRequests.filter((r) => r.Status === "ESCALATED");
    }
    if (activeTab === "Reassigned") {
      return filteredRequests.filter((r) => r.Status === "REASSIGNED");
    }
    return filteredRequests;
  }, [filteredRequests, activeTab]);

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

  const openEditForm = (request) => {
    navigate("/maintenanceRequestForm", { state: { request } });
  };

  const openAssignModal = (request) => {
    setAssignRequest(request);
    const existing = request.AssignedTo || "";
    const assignedArray = existing
      ? existing.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
    setAssignData({
      AssignedTo: assignedArray,
      VendorID: request.VendorID || "",
      DueDate: request.DueDate || "",
      PreferredTimeSlot: request.PreferredTimeSlot || "",
      EstimatedCost: request.EstimatedCost || "",
    });
    setShowAssignModal(true);
  };

  const openEscalateModal = (request) => {
    setIsEscalating(true);
    openAssignModal(request);
  };

  const closeAssignModal = () => {
    setShowAssignModal(false);
    setAssignRequest(null);
    setIsEscalating(false);
    setAssignData({ AssignedTo: [], VendorID: "", DueDate: "", PreferredTimeSlot: "", EstimatedCost: "" });
  };

  const handleAssignSubmit = async () => {
    if (!assignRequest) return;
    try {
      const assignedTo = Array.isArray(assignData.AssignedTo)
        ? assignData.AssignedTo.join(", ")
        : assignData.AssignedTo;
      const newStatus = isEscalating ? "ESCALATED" : "ASSIGNED";
      setRequests((prev) =>
        prev.map((r) =>
          r.MaintenanceID === assignRequest.MaintenanceID
            ? {
                ...r,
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
      showSnackbar(isEscalating ? "Request escalated successfully" : "Assignment updated successfully");
      closeAssignModal();
    } catch (err) {
      console.error("Failed to update assignment:", err);
      showSnackbar("Failed to update assignment. Please try again.", "error");
    }
  };

  const handleReassign = async (request) => {
    if (!window.confirm(`Reassign "${request.Title}"? Status will change to REASSIGNED.`)) return;
    await handleStatusChange(request, "REASSIGNED");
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

  const openDetail = (request) => {
    setSelectedRequest(request);
    setShowDetailModal(true);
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
    const rows = filteredRequests.map((req, idx) => [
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
    requests.forEach((r) => {
      if (activeStatuses.includes(r.Status) && r.AssignedTo) {
        const names = r.AssignedTo.split(",").map((s) => s.trim()).filter(Boolean);
        names.forEach((name) => busy.add(name));
      }
    });
    return busy;
  }, [requests]);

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

  // if (loading) {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center bg-slate-50/50">
  //       <div className="text-center">
  //         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4" />
  //         <p className="text-slate-600 font-medium">
  //           Loading maintenance requests...
  //         </p>
  //       </div>
  //     </div>
  //   );
  // }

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
          <MaintenanceCostSummary requests={requests} />
        </section>
      )}

      {showCalendar && (
        <section className="px-4 sm:px-6 lg:px-8 pb-4">
          <MaintenanceCalendar
            requests={requests}
            onRequestClick={(req) => openDetail(req)}
          />
        </section>
      )}

      <main className="flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            <div className="lg:col-span-2 relative">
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
            <div>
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
                  <option value="PENDING">Pending</option>
                  <option value="ASSIGNED">Assigned</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="ESCALATED">Escalated</option>
                  <option value="REASSIGNED">Reassigned</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="FINISHED">Finished</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
            </div>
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
                  Status: {filterStatus.replace("_", " ")}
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

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col overflow-hidden">
          <div className="flex items-center gap-1 border-b border-slate-200 px-4 pt-3">
            {["Unassigned", "Assigned", "Escalated", "Reassigned"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-all ${
                  activeTab === tab
                    ? "text-indigo-700 bg-indigo-50 border-b-2 border-indigo-600"
                    : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                }`}
              >
                {tab}
                <span className={`ml-1.5 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold ${
                  activeTab === tab
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-200 text-slate-600"
                }`}>
                  {tabCounts[tab]}
                </span>
              </button>
            ))}
          </div>
          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-200/60">
                <tr className="bg-slate-50/50 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-4 px-6 text-center w-12">Sl No</th>
                  <th className="py-4 px-4 cursor-pointer hover:text-indigo-600 transition-colors select-none" onClick={() => handleSort("Title")}>
                    <span className="inline-flex items-center gap-1">Title <ArrowUpDown size={12} /></span>
                  </th>
                  <th className="py-4 px-4 cursor-pointer hover:text-indigo-600 transition-colors select-none" onClick={() => handleSort("RequestedBy")}>
                    <span className="inline-flex items-center gap-1">Requested By <ArrowUpDown size={12} /></span>
                  </th>

                  <th className="py-4 px-4 cursor-pointer hover:text-indigo-600 transition-colors select-none" onClick={() => handleSort("UnitID")}>
                    <span className="inline-flex items-center gap-1">Unit <ArrowUpDown size={12} /></span>
                  </th>
                  <th className="py-4 px-4 cursor-pointer hover:text-indigo-600 transition-colors select-none" onClick={() => handleSort("Priority")}>
                    <span className="inline-flex items-center gap-1">Priority <ArrowUpDown size={12} /></span>
                  </th>
                  <th className="py-4 px-4 cursor-pointer hover:text-indigo-600 transition-colors select-none" onClick={() => handleSort("Category")}>
                    <span className="inline-flex items-center gap-1">Category <ArrowUpDown size={12} /></span>
                  </th>
                  
                  <th className="py-4 px-4 cursor-pointer hover:text-indigo-600 transition-colors select-none" onClick={() => handleSort("AssignedTo")}>
                    <span className="inline-flex items-center gap-1">Assigned To <ArrowUpDown size={12} /></span>
                  </th>

                  <th className="py-4 px-4 text-right cursor-pointer hover:text-indigo-600 transition-colors select-none" onClick={() => handleSort("EstimatedCost")}>
                    <span className="inline-flex items-center gap-1">Est. Cost <ArrowUpDown size={12} /></span>
                  </th>
                  <th className="py-4 px-4 cursor-pointer hover:text-indigo-600 transition-colors select-none" onClick={() => handleSort("DueDate")}>
                    <span className="inline-flex items-center gap-1">Due Date <ArrowUpDown size={12} /></span>
                  </th>
                  <th className="py-4 px-4 cursor-pointer hover:text-indigo-600 transition-colors select-none" onClick={() => handleSort("Status")}>
                    <span className="inline-flex items-center gap-1">Status <ArrowUpDown size={12} /></span>
                  </th>
                  <th className="py-4 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tabFilteredRequests.length === 0 ? (
                  <tr>
                    <td
                      colSpan="13"
                      className="py-12 text-center text-sm text-slate-400 font-medium"
                    >
                      No maintenance requests found in this tab.
                    </td>
                  </tr>
                ) : (
                  tabFilteredRequests.map((req, idx) => {
                    const pri =
                      priorityConfig[req.Priority] || priorityConfig.Medium;
                    const today = new Date().toISOString().split("T")[0];
                    const isOverdue =
                      req.DueDate &&
                      req.Status !== "COMPLETED" &&
                      req.Status !== "CANCELLED" &&
                      req.DueDate < today;
                    return (
                      <tr
                        key={req.MaintenanceID || req.id || idx}
                        className={`group hover:bg-indigo-50/20 transition-all cursor-pointer ${isOverdue ? "bg-red-50/30" : ""}`}
                        onClick={() => openDetail(req)}
                      >
                        <td className="py-4 px-6 text-center text-xs text-slate-400">
                          <span className="text-indigo-600 font-semibold">
                            {idx + 1}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-sm font-semibold text-slate-800">
                            {req.Title || "-"}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-xs font-medium text-slate-600">
                            {req.RequestedBy || "-"}
                          </span>
                        </td>
          
                        <td className="py-4 px-4">
                          <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-1 rounded">
                            {req.UnitID || "-"}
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
                          {req.AssignedTo ? (
                            <div className="flex flex-col gap-1">
                              <span className="text-xs font-medium text-slate-600">{req.AssignedTo}</span>
                              {req.Status === "ASSIGNED" && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-600 w-fit">
                                  <span className="w-1.5 h-1.5 rounded-full bg-violet-500"></span>Assigned
                                </span>
                              )}
                              {req.Status === "ESCALATED" && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-red-500/10 text-red-600 w-fit">
                                  <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>Escalated
                                </span>
                              )}
                              {req.Status === "REASSIGNED" && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 w-fit">
                                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>Reassigned
                                </span>
                              )}
                              {req.Status === "IN_PROGRESS" && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 w-fit">
                                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>In Progress
                                </span>
                              )}
                              {req.Status === "COMPLETED" && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 w-fit">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>Completed
                                </span>
                              )}
                              {req.Status === "FINISHED" && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-600 w-fit">
                                  <span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span>Finished
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-500/10 text-slate-500">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>Unassigned
                            </span>
                          )}
                        </td>
               
                        <td className="py-4 px-4 text-right">
                          <span className="text-xs font-bold text-slate-700">
                            {formatCurrency(
                              req.ActualCost || req.EstimatedCost
                            )}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`text-xs font-medium flex items-center gap-1 ${isOverdue ? "text-red-600 font-bold" : "text-slate-500"}`}>
                            {isOverdue && <AlertTriangle size={12} />}
                            {formatDate(req.DueDate)}
                          </span>
                        </td>
                         <td className="py-4 px-4">
                          <StatusBadge status={req.Status || "PENDING"} />
                        </td>
                        <td className="py-4 px-4" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => openDetail(req)}
                              className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                              title="View Details"
                            >
                              <Eye size={14} />
                            </button>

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
                                <div className="absolute right-0 top-full mt-1 w-40 bg-white border border-slate-200 rounded-xl shadow-lg z-50 py-1" onClick={(e) => e.stopPropagation()}>
                                  {activeTab === "Unassigned" && (
                                    <button
                                      onClick={() => { setActionDropdownOpen(null); openAssignModal(req); }}
                                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-700 transition-colors"
                                    >
                                      <UserPlus size={13} /> Assign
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
                                  <button
                                    onClick={() => { setActionDropdownOpen(null); openEscalateModal(req); }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-red-50 hover:text-red-700 transition-colors"
                                  >
                                    <ArrowUpCircle size={13} /> Escalate
                                  </button>
                                  <button
                                    onClick={() => { setActionDropdownOpen(null); handleReassign(req); }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-cyan-50 hover:text-cyan-700 transition-colors"
                                  >
                                    <Repeat size={13} /> Reassign
                                  </button>
                                </div>
                              )}
                            </div>
                            <button
                              onClick={() => openEditForm(req)}
                              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                              title="Edit"
                            >
                              <PenSquare size={14} />
                            </button>
                            <button
                              onClick={() => handleDelete(req)}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                              title="Delete"
                            >
                              <Trash2 size={14} />
                            </button>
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
      </main>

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
                    {selectedRequest.PreferredTimeSlot || "Any Time"}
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
                  Description
                </span>
                <p className="text-sm text-slate-700 mt-1 whitespace-pre-wrap">
                  {selectedRequest.Description || "-"}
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
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
            <div className="sticky top-0 bg-white border-b border-slate-100 p-5 flex items-center justify-between rounded-t-2xl z-10">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isEscalating ? "bg-red-50" : "bg-violet-50"}`}>
                  {isEscalating ? <ArrowUpCircle size={18} className="text-red-600" /> : <UserPlus size={18} className="text-violet-600" />}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {isEscalating ? "Escalate Request" : "Assign Request"}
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
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isAdmin ? "Assigned To (Technicians)" : "Assigned To (Teams)"}
                </label>
                <SearchableSelect
                  multiple
                  options={
                    isAdmin
                      ? technicianEmployees.map((emp) => {
                          const isBusy = busyEmployeeNames.has(emp.Name);
                          const activeCount = requests.filter((r) => {
                            if (!["PENDING", "IN_PROGRESS"].includes(r.Status) || !r.AssignedTo) return false;
                            const names = r.AssignedTo.split(",").map((s) => s.trim());
                            return names.includes(emp.Name);
                          }).length;
                          return {
                            label: emp.Name,
                            value: emp.Name,
                            secondaryLabel: emp.EmpId,
                            disabled: isBusy,
                            badge: isBusy
                              ? { label: `${activeCount} active`, className: "bg-amber-100 text-amber-700" }
                              : { label: "Available", className: "bg-emerald-100 text-emerald-700" },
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
                          };
                        })
                  }
                  value={assignData.AssignedTo}
                  onChange={(val) => setAssignData((prev) => ({ ...prev, AssignedTo: val }))}
                  placeholder={isAdmin ? "Search technicians..." : "Search teams..."}
                />
                {!isAdmin && teams.length === 0 && (
                  <p className="text-xs text-slate-400 mt-1">No teams found</p>
                )}
                {isAdmin && technicianEmployees.length === 0 && (
                  <p className="text-xs text-slate-400 mt-1">No technicians found</p>
                )}
                {isAdmin && (
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" /> Available
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                      <span className="w-2 h-2 rounded-full bg-amber-400" /> Busy (has active tasks)
                    </span>
                  </div>
                )}
              </div>

              {/* <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Vendor / Contractor
                </label>
                <div className="relative">
                  <Truck size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={assignData.VendorID}
                    onChange={(e) => setAssignData((prev) => ({ ...prev, VendorID: e.target.value }))}
                    placeholder="Enter vendor / contractor"
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div> */}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={assignData.DueDate}
                    onChange={(e) => setAssignData((prev) => ({ ...prev, DueDate: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    Preferred Time
                  </label>
                  <div className="relative">
                    <Clock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="time"
                      value={assignData.PreferredTimeSlot}
                      onChange={(e) => setAssignData((prev) => ({ ...prev, PreferredTimeSlot: e.target.value }))}
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">Leave empty for Any Time</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Estimated Cost (AED)
                </label>
                <input
                  type="number"
                  value={assignData.EstimatedCost}
                  onChange={(e) => setAssignData((prev) => ({ ...prev, EstimatedCost: e.target.value }))}
                  placeholder="0.00"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
                />
              </div>


            </div>

            <div className="border-t border-slate-100 p-5 flex items-center justify-end gap-3">
              <button
                onClick={closeAssignModal}
                className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-semibold transition-all"
              >
                <X size={14} /> Cancel
              </button>
              <button
                onClick={handleAssignSubmit}
                className={`inline-flex items-center gap-2 px-5 py-2 text-white rounded-lg text-sm font-bold shadow-sm transition-all ${isEscalating ? "bg-red-600 hover:bg-red-700" : "bg-indigo-600 hover:bg-indigo-700"}`}
              >
                {isEscalating ? <><ArrowUpCircle size={14} /> Escalate</> : <><Save size={14} /> Save Assignment</>}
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
