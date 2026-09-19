import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import {
  Plus,
  Search,
  Eye,
  Filter,
  X,
  Package,
  ArrowLeft,
  CheckCircle,
  XCircle,
  Truck,
  FileText,
  Hash,
  Save,
  Calendar,
  PenSquare,
  ImagePlus,
  Camera,
} from "lucide-react";
import StatusBadge from "../components/StatusBadge.jsx";
import MetricCard from "../components/MetricCard.jsx";

const dummyItemRequests = [
  {
    ItemRequestID: 1,
    ItemName: "HVAC Compressor Valve",
    Description: "Replacement compressor valve for Daikin AC unit in unit 1205. OEM part only.",
    Quantity: 2,
    Unit: "pieces",
    Urgency: "High",
    LinkedMaintenanceID: 1,
    LinkedMaintenanceTitle: "AC Not Cooling in Unit 1205",
    Status: "PENDING",
    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-15T09:00:00Z",
    ApprovedBy: null,
    ApprovedDate: null,
    DeliveredDate: null,
    Notes: "Tenant urgently needs AC fixed before weekend. Check with vendor for same-day delivery.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 2,
    ItemName: "PVC Pipe Elbows (1/2 inch)",
    Description: "Standard PVC elbow connectors for water heater replacement.",
    Quantity: 6,
    Unit: "pieces",
    Urgency: "Medium",
    LinkedMaintenanceID: 7,
    LinkedMaintenanceTitle: "Water Heater Replacement Unit 1501",
    Status: "APPROVED",
    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-14T10:30:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-14T14:00:00Z",
    DeliveredDate: null,
    Notes: "",
    RejectionReason: "",
  },
  {
    ItemRequestID: 3,
    ItemName: "LED Light Bulbs (Warm White)",
    Description: "12W warm white LED bulbs for lobby fixture replacement. Must match existing color temperature.",
    Quantity: 10,
    Unit: "pieces",
    Urgency: "Low",
    LinkedMaintenanceID: 3,
    LinkedMaintenanceTitle: "Lobby Light Fixture Replacement",
    Status: "DELIVERED",
    RequestedBy: "Omar Hassan",
    RequestedDate: "2026-09-10T08:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-10T10:00:00Z",
    DeliveredDate: "2026-09-11T09:00:00Z",
    Notes: "Warm white only, no cool white. Verify with building manager before installation.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 4,
    ItemName: "Network Switch (24-port)",
    Description: "Managed 24-port gigabit switch for server room floor 6-10 network issue. Must support VLAN.",
    Quantity: 1,
    Unit: "pieces",
    Urgency: "Critical",
    LinkedMaintenanceID: 11,
    LinkedMaintenanceTitle: "Internet Outage - Floor 6-10",
    Status: "ORDERED",
    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-15T07:30:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-15T08:00:00Z",
    DeliveredDate: null,
    Notes: "Urgent - affecting 15+ units. Existing switch completely dead.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 5,
    ItemName: "Window Cleaning Solution",
    Description: "Eco-friendly glass cleaning solution for exterior window cleaning.",
    Quantity: 5,
    Unit: "liters",
    Urgency: "Low",
    LinkedMaintenanceID: 12,
    LinkedMaintenanceTitle: "Window Cleaning - Tower A",
    Status: "REJECTED",
    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-12T09:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-12T11:00:00Z",
    DeliveredDate: null,
    Notes: "",
    RejectionReason: "Already in stock at building supplies room. Check inventory before requesting.",
  },
  {
    ItemRequestID: 6,
    ItemName: "Silicone Sealant (Clear)",
    Description: "Waterproof silicone sealant for bathroom and kitchen waterproofing repairs.",
    Quantity: 4,
    Unit: "tubes",
    Urgency: "Medium",
    LinkedMaintenanceID: 2,
    LinkedMaintenanceTitle: "Leaking Kitchen Faucet",
    Status: "PENDING",
    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-15T11:00:00Z",
    ApprovedBy: null,
    ApprovedDate: null,
    DeliveredDate: null,
    Notes: "Also need for unit 803 bathroom resealing.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 7,
    ItemName: "Circuit Breaker (20A)",
    Description: "Miniature circuit breaker 20A single pole for distribution board replacement.",
    Quantity: 8,
    Unit: "pieces",
    Urgency: "High",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    Status: "APPROVED",
    RequestedBy: "Omar Hassan",
    RequestedDate: "2026-09-14T08:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-14T09:30:00Z",
    DeliveredDate: null,
    Notes: "For floor 5 panel upgrade. Current breakers are tripping frequently.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 8,
    ItemName: "Drain Cleaning Powder",
    Description: "Heavy-duty drain cleaning powder for clearing blocked drainage pipes in parking area.",
    Quantity: 10,
    Unit: "kg",
    Urgency: "Medium",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    Status: "DELIVERED",
    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-11T14:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-11T15:00:00Z",
    DeliveredDate: "2026-09-12T10:00:00Z",
    Notes: "Parking level B2 drainage backup issue.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 9,
    ItemName: "Fire Extinguisher (ABC Dry Chemical)",
    Description: "6kg ABC dry chemical fire extinguisher for lobby emergency cabinet replacement.",
    Quantity: 3,
    Unit: "pieces",
    Urgency: "Critical",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    Status: "ORDERED",
    RequestedBy: "Omar Hassan",
    RequestedDate: "2026-09-15T06:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-15T06:30:00Z",
    DeliveredDate: null,
    Notes: "Fire safety compliance - current units expired. Must be delivered by end of day.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 10,
    ItemName: "Elevator Guide Rail Lubricant",
    Description: "Synthetic lubricant for elevator guide rails. Must be food-grade safe for residential use.",
    Quantity: 20,
    Unit: "liters",
    Urgency: "High",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    Status: "PENDING",
    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-15T08:30:00Z",
    ApprovedBy: null,
    ApprovedDate: null,
    DeliveredDate: null,
    Notes: "Quarterly elevator maintenance due next week. Need before Tuesday.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 11,
    ItemName: "Marble Floor Polish Powder",
    Description: "Professional marble polishing compound for lobby floor restoration.",
    Quantity: 3,
    Unit: "kg",
    Urgency: "Low",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    Status: "REJECTED",
    RequestedBy: "Omar Hassan",
    RequestedDate: "2026-09-13T10:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-13T14:00:00Z",
    DeliveredDate: null,
    Notes: "",
    RejectionReason: "Budget approval pending. Resubmit with cost estimate from vendor.",
  },
  {
    ItemRequestID: 12,
    ItemName: "Waterproofing Membrane Roll",
    Description: "Self-adhesive waterproofing membrane for roof terrace leak repair.",
    Quantity: 2,
    Unit: "rolls",
    Urgency: "High",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    Status: "APPROVED",
    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-14T16:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-15T08:00:00Z",
    DeliveredDate: null,
    Notes: "Roof leak affecting penthouse unit. Schedule delivery to loading dock.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 13,
    ItemName: "LED Flood Light (100W)",
    Description: "100W LED flood light for parking area B1. IP65 rated for outdoor use.",
    Quantity: 6,
    Unit: "pieces",
    Urgency: "Medium",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    Status: "DELIVERED",
    RequestedBy: "Omar Hassan",
    RequestedDate: "2026-09-09T11:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-09T14:00:00Z",
    DeliveredDate: "2026-09-10T15:00:00Z",
    Notes: "Parking area B1 has 4 dead lights causing safety concerns.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 14,
    ItemName: "Stainless Steel Screws (M6 x 50mm)",
    Description: "Self-drilling stainless steel screws for exterior fixture mounting.",
    Quantity: 50,
    Unit: "pieces",
    Urgency: "Low",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    Status: "PENDING",
    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-15T12:00:00Z",
    ApprovedBy: null,
    ApprovedDate: null,
    DeliveredDate: null,
    Notes: "For balcony railing bracket replacements on floors 8-12.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 15,
    ItemName: "HVAC Filter (MERV-13)",
    Description: "MERV-13 rated air filter for main AHU unit. Size 24x24x2 inches.",
    Quantity: 12,
    Unit: "pieces",
    Urgency: "High",
    LinkedMaintenanceID: 1,
    LinkedMaintenanceTitle: "AC Not Cooling in Unit 1205",
    Status: "APPROVED",
    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-15T07:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-15T07:45:00Z",
    DeliveredDate: null,
    Notes: "Filters overdue for replacement. Affecting air quality across multiple units.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 16,
    ItemName: "Copper Wire (2.5mm)",
    Description: "2.5mm single core copper wire for electrical rewiring in unit 902.",
    Quantity: 100,
    Unit: "meters",
    Urgency: "Medium",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    Status: "DELIVERED",
    RequestedBy: "Omar Hassan",
    RequestedDate: "2026-09-08T09:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-08T11:00:00Z",
    DeliveredDate: "2026-09-09T14:00:00Z",
    Notes: "Unit 902 rewiring project. Green wire also needed - check stock first.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 17,
    ItemName: "Gypsum Board (4x8 ft)",
    Description: "12.5mm thick gypsum board for ceiling repair in unit 1103.",
    Quantity: 6,
    Unit: "pieces",
    Urgency: "High",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    Status: "ORDERED",
    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-14T13:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-14T14:30:00Z",
    DeliveredDate: null,
    Notes: "Water damage ceiling repair. Need delivery to loading bay B.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 18,
    ItemName: "Toilet Flapper Valve",
    Description: "Universal toilet flapper valve for dual flush systems. Fits most standard tanks.",
    Quantity: 10,
    Unit: "pieces",
    Urgency: "Low",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    Status: "PENDING",
    RequestedBy: "Omar Hassan",
    RequestedDate: "2026-09-15T14:00:00Z",
    ApprovedBy: null,
    ApprovedDate: null,
    DeliveredDate: null,
    Notes: "Multiple units reporting running toilets. Preventive stock replenishment.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 19,
    ItemName: "Wall Paint (White - 20L)",
    Description: "Premium white emulsion paint for common area touch-ups. Low VOC, washable.",
    Quantity: 3,
    Unit: "boxes",
    Urgency: "Low",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    Status: "APPROVED",
    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-13T16:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-14T08:00:00Z",
    DeliveredDate: null,
    Notes: "Quarterly common area repaint. Floors 1-5 priority.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 20,
    ItemName: "Motion Sensor Light (Battery)",
    Description: "Battery-powered motion sensor LED light for dark corridors. Easy stick-on mount.",
    Quantity: 15,
    Unit: "pieces",
    Urgency: "Medium",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    Status: "REJECTED",
    RequestedBy: "Omar Hassan",
    RequestedDate: "2026-09-12T15:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-13T09:00:00Z",
    DeliveredDate: null,
    Notes: "Dark corridors on floors 3, 7, 11 causing tenant complaints.",
    RejectionReason: "Hardwired solution preferred. Resubmit with wired sensor light option.",
  },
];

const STATUS_OPTIONS = ["PENDING", "APPROVED", "ORDERED", "DELIVERED", "REJECTED"];
const URGENCY_OPTIONS = ["Low", "Medium", "High", "Critical"];
const UNIT_OPTIONS = ["pieces", "kg", "liters", "meters", "boxes", "sets", "rolls", "bags"];

const statusConfig = {
  PENDING: { bg: "bg-amber-100", text: "text-amber-700" },
  APPROVED: { bg: "bg-blue-100", text: "text-blue-700" },
  ORDERED: { bg: "bg-violet-100", text: "text-violet-700" },
  DELIVERED: { bg: "bg-emerald-100", text: "text-emerald-700" },
  REJECTED: { bg: "bg-red-100", text: "text-red-700" },
};

const urgencyConfig = {
  Low: { bg: "bg-slate-100", text: "text-slate-600" },
  Medium: { bg: "bg-blue-100", text: "text-blue-700" },
  High: { bg: "bg-orange-100", text: "text-orange-700" },
  Critical: { bg: "bg-red-100", text: "text-red-700" },
};

const emptyFormData = {
  ItemCode: "",
  ItemName: "",
  Description: "",
  Quantity: 1,
  PurchaseQuantity: 0,
  Unit: "pieces",
  Urgency: "Medium",
  LinkedMaintenanceID: "",
  ContractNo: "",
  UnitID: "",
  StockQty: 0,
  Notes: "",
  ItemImage: null,
};

const ITEM_REQUEST_STORAGE_KEY = "maintenanceItemRequests";

const getItemRequestsFromStorage = () => {
  try {
    const raw = localStorage.getItem(ITEM_REQUEST_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
};

const ItemRequestPage = () => {
  const navigate = useNavigate();
  const currentUser = localStorage.getItem("currentUserName") || "";

  const [requests, setRequests] = useState(() => {
    const stored = getItemRequestsFromStorage();
    const storedIds = new Set(stored.map((r) => r.ItemRequestID));
    const merged = [...stored, ...dummyItemRequests.filter((d) => !storedIds.has(d.ItemRequestID))];
    return merged;
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("-");
  const [filterUrgency, setFilterUrgency] = useState("-");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const [showFormModal, setShowFormModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [formData, setFormData] = useState({ ...emptyFormData });

  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);


  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const myRequests = useMemo(() => {
    return requests;
  }, [requests]);

  const metrics = useMemo(() => {
    const total = myRequests.length;
    const pending = myRequests.filter((r) => r.Status === "PENDING").length;
    const approved = myRequests.filter((r) => r.Status === "APPROVED").length;
    const ordered = myRequests.filter((r) => r.Status === "ORDERED").length;
    const delivered = myRequests.filter((r) => r.Status === "DELIVERED").length;
    const rejected = myRequests.filter((r) => r.Status === "REJECTED").length;
    return { total, pending, approved, ordered, delivered, rejected };
  }, [myRequests]);

  const filteredRequests = useMemo(() => {
    let result = myRequests;
    if (filterStatus !== "-") {
      result = result.filter((r) => r.Status === filterStatus);
    }
    if (filterUrgency !== "-") {
      result = result.filter((r) => r.Urgency === filterUrgency);
    }
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter((r) => {
        const fields = [
          r.ItemName,
          r.Description,
          r.LinkedMaintenanceTitle,
          r.Notes,
          String(r.LinkedMaintenanceID),
        ];
        return fields.some((val) => String(val || "").toLowerCase().includes(term));
      });
    }
    return result;
  }, [myRequests, searchTerm, filterStatus, filterUrgency]);

  const hasActiveFilters = filterStatus !== "-" || filterUrgency !== "-";

  const clearAllFilters = () => {
    setFilterStatus("-");
    setFilterUrgency("-");
    setSearchTerm("");
  };

  const openCreateModal = () => {
    setEditItem(null);
    setFormData({ ...emptyFormData });
    setShowFormModal(true);
  };

  const openEditModal = (item) => {
    setEditItem(item);
    setFormData({
      ItemName: item.ItemName,
      Description: item.Description,
      Quantity: item.Quantity,
      Unit: item.Unit,
      Urgency: item.Urgency,
      LinkedMaintenanceID: item.LinkedMaintenanceID,
      Notes: item.Notes,
      ItemImage: item.ItemImage || null,
    });
    setShowFormModal(true);
  };

  const closeFormModal = () => {
    setShowFormModal(false);
    setEditItem(null);
    setFormData({ ...emptyFormData });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showSnackbar("Please select a valid image file.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, ItemImage: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setFormData((prev) => ({ ...prev, ItemImage: null }));
  };

  const handleSave = () => {
    if (!formData.ItemName.trim()) {
      showSnackbar("Please enter an item name.", "error");
      return;
    }
    if (!formData.Quantity || formData.Quantity < 1) {
      showSnackbar("Quantity must be at least 1.", "error");
      return;
    }

    if (editItem) {
      setRequests((prev) =>
        prev.map((r) =>
          r.ItemRequestID === editItem.ItemRequestID
            ? { ...r, ...formData, LinkedMaintenanceID: Number(formData.LinkedMaintenanceID) || r.LinkedMaintenanceID }
            : r
        )
      );
      showSnackbar("Item request updated successfully!");
    } else {
      const newRequest = {
        ItemRequestID: Math.max(...requests.map((r) => r.ItemRequestID), 0) + 1,
        ...formData,
        LinkedMaintenanceID: Number(formData.LinkedMaintenanceID) || null,
        LinkedMaintenanceTitle: "",
        Status: "PENDING",
        StockQty: formData.StockQty || 0,
        PurchaseQuantity: 0,
        RequestedBy: currentUser,
        RequestedDate: new Date().toISOString(),
        ApprovedBy: null,
        ApprovedDate: null,
        DeliveredDate: null,
        IssuedDate: null,
        IssuedBy: null,
        RejectionReason: "",
      };
      const linked = requests.find((r) => r.LinkedMaintenanceID === newRequest.LinkedMaintenanceID);
      if (linked) newRequest.LinkedMaintenanceTitle = linked.LinkedMaintenanceTitle;
      setRequests((prev) => [newRequest, ...prev]);
      showSnackbar("Item request created successfully!");
    }
    closeFormModal();
  };

  const openDetail = (item) => {
    setSelectedItem(item);
    setShowDetailModal(true);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  };


  

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50 text-slate-800">
      {/* Header */}
      <div className="mt-6 text-gray-700 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/staffAssignments")} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <ArrowLeft size={18} className="text-slate-500" />
          </button>
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
            <Package size={20} className="text-emerald-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Item Requests</h2>
            <p className="text-xs text-slate-500">Request materials and items for maintenance tasks</p>
          </div>
        </div>
        {/* <button onClick={openCreateModal} className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold shadow-sm transition-all">
          <Plus size={16} /> New Request
        </button> */}
      </div>

      {/* Metrics */}
      <section className="py-4">
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            <MetricCard title="Total Requests" value={metrics.total} color="slate" />
            <MetricCard title="Pending" value={metrics.pending} color="amber" />
            <MetricCard title="Approved" value={metrics.approved} color="blue" />
            <MetricCard title="Ordered" value={metrics.ordered} color="violet" />
            <MetricCard title="Delivered" value={metrics.delivered} color="emerald" />
            <MetricCard title="Rejected" value={metrics.rejected} color="slate" />
          </div>
        </div>
      </section>

      {/* Filters */}
      <main className="flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="lg:col-span-2 relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><Search className="w-4 h-4" /></span>
              <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search items, work orders..." className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Status</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><Filter className="w-3.5 h-3.5" /></span>
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all cursor-pointer">
                  <option value="-">All Statuses</option>
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Urgency</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><Filter className="w-3.5 h-3.5" /></span>
                <select value={filterUrgency} onChange={(e) => setFilterUrgency(e.target.value)} className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all cursor-pointer">
                  <option value="-">All Urgencies</option>
                  {URGENCY_OPTIONS.map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          {hasActiveFilters && (
            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Filters:</span>
              {filterStatus !== "-" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-semibold border border-emerald-200">
                  Status: {filterStatus.replace(/_/g, " ")}
                  <button onClick={() => setFilterStatus("-")} className="hover:text-emerald-900"><X size={12} /></button>
                </span>
              )}
              {filterUrgency !== "-" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-semibold border border-emerald-200">
                  Urgency: {filterUrgency}
                  <button onClick={() => setFilterUrgency("-")} className="hover:text-emerald-900"><X size={12} /></button>
                </span>
              )}
              <button onClick={clearAllFilters} className="ml-auto text-xs font-bold text-red-500 hover:text-red-700 transition-colors">Clear All</button>
            </div>
          )}
        </div>

        {/* Item Request Cards */}
        <div className="space-y-3">
          {filteredRequests.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-12 text-center">
              <Package size={40} className="text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-400 font-medium">No item requests found.</p>
            </div>
          ) : (
            filteredRequests.map((r) => {
              const sc = statusConfig[r.Status] || statusConfig.PENDING;
              const uc = urgencyConfig[r.Urgency] || urgencyConfig.Medium;

              return (
                <div
                  key={r.ItemRequestID}
                  onClick={() => openDetail(r)}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-sm transition-all cursor-pointer hover:shadow-md"
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">IR-{r.ItemRequestID}</span>
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${sc.bg} ${sc.text}`}>{r.Status.replace(/_/g, " ")}</span>
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${uc.bg} ${uc.text}`}>{r.Urgency}</span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 mb-0.5">{r.ItemName}</h3>
                        <p className="text-xs text-slate-500 line-clamp-1">{r.Description}</p>
                        <div className="flex items-center gap-3 mt-1.5 text-[11px] text-slate-400">
                          <span className="flex items-center gap-1"><Hash size={10} /> {r.Quantity} {r.Unit}</span>
                          <span className="text-slate-300">/</span>
                          <span className="flex items-center gap-1"><Calendar size={10} /> {formatDate(r.RequestedDate)}</span>
                          {r.LinkedMaintenanceID && (
                            <>
                              <span className="text-slate-300">/</span>
                              <span className="flex items-center gap-1 text-indigo-500 font-medium">WO-{r.LinkedMaintenanceID}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        {r.DeliveredDate && (
                          <div className="flex items-center gap-1.5 text-emerald-600">
                            <Truck size={12} />
                            <span className="text-[10px] font-bold uppercase tracking-wider">Delivered</span>
                          </div>
                        )}
                        {r.ApprovedDate && !r.DeliveredDate && (
                          <div className="flex items-center gap-1.5 text-blue-600">
                            <CheckCircle size={12} />
                            <span className="text-[10px] font-bold uppercase tracking-wider">Approved</span>
                          </div>
                        )}
                        {r.Status === "REJECTED" && (
                          <div className="flex items-center gap-1.5 text-red-600">
                            <XCircle size={12} />
                            <span className="text-[10px] font-bold uppercase tracking-wider">Rejected</span>
                          </div>
                        )}
                        <button onClick={(e) => { e.stopPropagation(); openDetail(r); }} className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-all">
                          <Eye size={12} /> View
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>

      {/* Detail Modal */}
      {showDetailModal && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-100 p-5 flex items-center justify-between rounded-t-2xl z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <Package size={18} className="text-emerald-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">IR-{selectedItem.ItemRequestID}</span>
                    <h3 className="text-lg font-bold text-slate-900">{selectedItem.ItemName}</h3>
                  </div>
                  <p className="text-xs text-slate-500">{selectedItem.Status.replace(/_/g, " ")}</p>
                </div>
              </div>
              {/* <button onClick={() => setShowDetailModal(false)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                <X size={18} className="text-slate-400" />
              </button> */}
            </div>

            <div className="p-5 space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status</p>
                  <div className="mt-1"><StatusBadge status={selectedItem.Status} /></div>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Urgency</p>
                  <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mt-1 inline-block ${urgencyConfig[selectedItem.Urgency]?.bg || "bg-slate-100"} ${urgencyConfig[selectedItem.Urgency]?.text || "text-slate-600"}`}>{selectedItem.Urgency}</span>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Quantity</p>
                  <p className="text-sm font-bold text-slate-700 mt-1">{selectedItem.Quantity} {selectedItem.Unit}</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Requested</p>
                  <p className="text-sm font-semibold text-slate-700 mt-1">{formatDate(selectedItem.RequestedDate)}</p>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Description</span>
                <p className="text-sm text-slate-700 mt-1 bg-slate-50 border border-slate-200 rounded-lg p-3 whitespace-pre-wrap">{selectedItem.Description || "No description provided."}</p>
              </div>

              {selectedItem.ItemImage && (
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1"><Camera size={12} /> Item Image</span>
                  <div className="mt-2">
                    <img src={selectedItem.ItemImage} alt={selectedItem.ItemName} className="w-40 h-40 object-cover rounded-xl border border-slate-200" />
                  </div>
                </div>
              )}

              {selectedItem.LinkedMaintenanceID && (
                <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3">
                  <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Linked Work Order</p>
                  <p className="text-sm font-bold text-indigo-700 mt-1">WO-{selectedItem.LinkedMaintenanceID} &middot; {selectedItem.LinkedMaintenanceTitle}</p>
                </div>
              )}

              {selectedItem.Notes && (
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1"><FileText size={12} /> Notes</span>
                  <p className="text-sm text-slate-700 mt-1 bg-slate-50 border border-slate-200 rounded-lg p-3 whitespace-pre-wrap">{selectedItem.Notes}</p>
                </div>
              )}

              {selectedItem.ApprovedBy && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
                    <p className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Approved By</p>
                    <p className="text-sm font-bold text-blue-700 mt-1">{selectedItem.ApprovedBy}</p>
                    <p className="text-[10px] text-blue-500">{formatDate(selectedItem.ApprovedDate)}</p>
                  </div>
                  {selectedItem.DeliveredDate && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                      <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Delivered</p>
                      <p className="text-sm font-bold text-emerald-700 mt-1">{formatDate(selectedItem.DeliveredDate)}</p>
                    </div>
                  )}
                </div>
              )}

              {selectedItem.Status === "REJECTED" && selectedItem.RejectionReason && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3">
                  <p className="text-[10px] font-bold text-red-400 uppercase tracking-wider flex items-center gap-1"><XCircle size={12} /> Rejection Reason</p>
                  <p className="text-sm text-red-700 mt-1 whitespace-pre-wrap">{selectedItem.RejectionReason}</p>
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 p-5 flex items-center justify-end gap-3">
              {/* {selectedItem.Status === "PENDING" && (
                <button onClick={() => { setShowDetailModal(false); openEditModal(selectedItem); }} className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all">
                  <PenSquare size={14} /> Edit
                </button>
              )} */}
              <button onClick={() => setShowDetailModal(false)} className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-semibold transition-all">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Form Modal */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-100 p-5 flex items-center justify-between rounded-t-2xl z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <Package size={18} className="text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{editItem ? "Edit Item Request" : "New Item Request"}</h3>
                  <p className="text-xs text-slate-500">{editItem ? `IR-${editItem.ItemRequestID}` : "Request items for maintenance work"}</p>
                </div>
              </div>
              <button onClick={closeFormModal} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                <X size={18} className="text-slate-400" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Item Name <span className="text-red-500">*</span></label>
                <input type="text" value={formData.ItemName} onChange={(e) => setFormData({ ...formData, ItemName: e.target.value })} placeholder="e.g. HVAC Compressor Valve" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" />
              </div>



              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Quantity <span className="text-red-500">*</span></label>
                  <input type="number" min="1" value={formData.Quantity} onChange={(e) => setFormData({ ...formData, Quantity: Number(e.target.value) })} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Unit</label>
                  <select value={formData.Unit} onChange={(e) => setFormData({ ...formData, Unit: e.target.value })} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 cursor-pointer">
                    {UNIT_OPTIONS.map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Description</label>
                <textarea rows={3} value={formData.Description} onChange={(e) => setFormData({ ...formData, Description: e.target.value })} placeholder="Describe the item needed..." className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Item Image</label>
                {formData.ItemImage ? (
                  <div className="relative inline-block">
                    <img src={formData.ItemImage} alt="Item preview" className="w-32 h-32 object-cover rounded-xl border border-slate-200" />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors shadow-sm"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/30 transition-all">
                    <div className="flex flex-col items-center gap-1.5">
                      <ImagePlus size={24} className="text-slate-400" />
                      <span className="text-xs font-medium text-slate-400">Click to upload image</span>
                      <span className="text-[10px] text-slate-300">JPG, PNG up to 5MB</span>
                    </div>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                )}
              </div>

            </div>

            <div className="border-t border-slate-100 p-5 flex items-center justify-end gap-3">
              <button onClick={closeFormModal} className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-semibold transition-all">Cancel</button>
              <button onClick={handleSave} className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all">
                <Save size={14} /> {editItem ? "Update Request" : "Submit Request"}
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


     
    </div>
  );
};

export default ItemRequestPage;
