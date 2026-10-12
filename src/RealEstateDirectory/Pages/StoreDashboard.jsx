import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import {
  Search,
  Filter,
  X,
  Package,
  ArrowLeft,
  Truck,
} from "lucide-react";
import StatusBadge from "../components/StatusBadge.jsx";
import MetricCard from "../components/MetricCard.jsx";

const dummyItemRequests = [
  {
    ItemRequestID: 1,
    ItemCode: "HVAC-001",
    ItemName: "HVAC Compressor Valve",
    Description: "Replacement compressor valve for Daikin AC unit in unit 1205. OEM part only.",
    Quantity: 2,
    PurchaseQuantity: 2,
    Unit: "pieces",
    Urgency: "High",
    LinkedMaintenanceID: 1,
    LinkedMaintenanceTitle: "AC Not Cooling in Unit 1205",
    ContractNo: "CTR-2026-001",
    UnitID: "1205",
    Status: "PENDING",
    StockQty: 2,
    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-15T09:00:00Z",
    ApprovedBy: null,
    ApprovedDate: null,
    DeliveredDate: null,
    IssuedDate: null,
    IssuedBy: null,
    Notes: "Tenant urgently needs AC fixed before weekend.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 2,
    ItemCode: "PLB-001",
    ItemName: "PVC Pipe Elbows (1/2 inch)",
    Description: "Standard PVC elbow connectors for water heater replacement.",
    Quantity: 6,
    PurchaseQuantity: 6,
    Unit: "pieces",
    Urgency: "Medium",
    LinkedMaintenanceID: 7,
    LinkedMaintenanceTitle: "Water Heater Replacement Unit 1501",
    ContractNo: "CTR-2026-002",
    UnitID: "1501",
    Status: "APPROVED",
    StockQty: 3,
    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-14T10:30:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-14T14:00:00Z",
    DeliveredDate: null,
    IssuedDate: null,
    IssuedBy: null,
    Notes: "",
    RejectionReason: "",
  },
  {
    ItemRequestID: 3,
    ItemCode: "ELC-001",
    ItemName: "LED Light Bulbs (Warm White)",
    Description: "12W warm white LED bulbs for lobby fixture replacement.",
    Quantity: 10,
    PurchaseQuantity: 10,
    Unit: "pieces",
    Urgency: "Low",
    LinkedMaintenanceID: 3,
    LinkedMaintenanceTitle: "Lobby Light Fixture Replacement",
    ContractNo: "CTR-2026-003",
    UnitID: "LOBBY",
    Status: "ISSUED",
    StockQty: 8,
    RequestedBy: "Omar Hassan",
    RequestedDate: "2026-09-10T08:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-10T10:00:00Z",
    DeliveredDate: null,
    IssuedDate: "2026-09-11T09:30:00Z",
    IssuedBy: "Store Manager",
    Notes: "Warm white only, no cool white.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 4,
    ItemCode: "NET-001",
    ItemName: "Network Switch (24-port)",
    Description: "Managed 24-port gigabit switch for server room.",
    Quantity: 1,
    PurchaseQuantity: 1,
    Unit: "pieces",
    Urgency: "Critical",
    LinkedMaintenanceID: 11,
    LinkedMaintenanceTitle: "Internet Outage - Floor 6-10",
    ContractNo: "CTR-2026-004",
    UnitID: "SERVER",
    Status: "ORDERED",
    StockQty: 5,

    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-15T07:30:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-15T08:00:00Z",
    DeliveredDate: null,
    IssuedDate: null,
    IssuedBy: null,
    Notes: "Urgent - affecting 15+ units.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 5,
    ItemCode: "PLB-002",
    ItemName: "Silicone Sealant (Clear)",
    Description: "Waterproof silicone sealant for bathroom and kitchen repairs.",
    Quantity: 4,
    PurchaseQuantity: 2,
    Unit: "tubes",
    Urgency: "Medium",
    LinkedMaintenanceID: 2,
    LinkedMaintenanceTitle: "Leaking Kitchen Faucet",
    ContractNo: "CTR-2026-005",
    UnitID: "803",
    Status: "PENDING",
    StockQty: 0,

    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-15T11:00:00Z",
    ApprovedBy: null,
    ApprovedDate: null,
    DeliveredDate: null,
    IssuedDate: null,
    IssuedBy: null,
    Notes: "Also need for unit 803 bathroom resealing.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 6,
    ItemCode: "ELC-002",
    ItemName: "Circuit Breaker (20A)",
    Description: "Miniature circuit breaker 20A single pole.",
    Quantity: 8,
    PurchaseQuantity: 5,
    Unit: "pieces",
    Urgency: "High",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    ContractNo: "CTR-2026-006",
    UnitID: "FLOOR-5",
    Status: "APPROVED",
    StockQty: 4,

    RequestedBy: "Omar Hassan",
    RequestedDate: "2026-09-14T08:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-14T09:30:00Z",
    DeliveredDate: null,
    IssuedDate: null,
    IssuedBy: null,
    Notes: "For floor 5 panel upgrade.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 7,
    ItemCode: "PLB-003",
    ItemName: "Drain Cleaning Powder",
    Description: "Heavy-duty drain cleaning powder for blocked pipes.",
    Quantity: 10,
    PurchaseQuantity: 10,
    Unit: "kg",
    Urgency: "Medium",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    ContractNo: "CTR-2026-007",
    UnitID: "B2",
    Status: "ISSUED",
    StockQty: 8,

    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-11T14:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-11T15:00:00Z",
    DeliveredDate: null,
    IssuedDate: "2026-09-12T10:15:00Z",
    IssuedBy: "Store Manager",
    Notes: "Parking level B2 drainage issue.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 8,
    ItemCode: "ELV-001",
    ItemName: "Elevator Guide Rail Lubricant",
    Description: "Synthetic lubricant for elevator guide rails.",
    Quantity: 20,
    PurchaseQuantity: 0,
    Unit: "liters",
    Urgency: "High",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    ContractNo: "CTR-2026-008",
    UnitID: "ELEVATOR",
    Status: "PENDING",
    StockQty: 7,

    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-15T08:30:00Z",
    ApprovedBy: null,
    ApprovedDate: null,
    DeliveredDate: null,
    IssuedDate: null,
    IssuedBy: null,
    Notes: "Quarterly elevator maintenance due next week.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 9,
    ItemCode: "WPR-001",
    ItemName: "Waterproofing Membrane Roll",
    Description: "Self-adhesive waterproofing membrane for roof terrace.",
    Quantity: 2,
    PurchaseQuantity: 2,
    Unit: "rolls",
    Urgency: "High",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    ContractNo: "CTR-2026-009",
    UnitID: "ROOF",
    Status: "APPROVED",
    StockQty: 5,

    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-14T16:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-15T08:00:00Z",
    DeliveredDate: null,
    IssuedDate: null,
    IssuedBy: null,
    Notes: "Roof leak affecting penthouse unit.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 10,
    ItemCode: "HVAC-002",
    ItemName: "HVAC Filter (MERV-13)",
    Description: "MERV-13 rated air filter for main AHU unit.",
    Quantity: 12,
    PurchaseQuantity: 12,
    Unit: "pieces",
    Urgency: "High",
    LinkedMaintenanceID: 1,
    LinkedMaintenanceTitle: "AC Not Cooling in Unit 1205",
    ContractNo: "CTR-2026-001",
    UnitID: "1205",
    Status: "ISSUED",
    StockQty: 5,

    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-15T07:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-15T07:45:00Z",
    DeliveredDate: null,
    IssuedDate: "2026-09-15T11:00:00Z",
    IssuedBy: "Store Manager",
    Notes: "Filters overdue for replacement.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 11,
    ItemCode: "FAS-001",
    ItemName: "Stainless Steel Screws (M6 x 50mm)",
    Description: "Self-drilling stainless steel screws for exterior fixtures.",
    Quantity: 50,
    PurchaseQuantity: 30,
    Unit: "pieces",
    Urgency: "Low",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    ContractNo: "CTR-2026-010",
    UnitID: "BALCONY",
    Status: "PENDING",
    StockQty: 10,

    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-15T12:00:00Z",
    ApprovedBy: null,
    ApprovedDate: null,
    DeliveredDate: null,
    IssuedDate: null,
    IssuedBy: null,
    Notes: "For balcony railing bracket replacements.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 12,
    ItemCode: "GYP-001",
    ItemName: "Gypsum Board (4x8 ft)",
    Description: "12.5mm thick gypsum board for ceiling repair.",
    Quantity: 6,
    PurchaseQuantity: 6,
    Unit: "pieces",
    Urgency: "High",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    ContractNo: "CTR-2026-011",
    UnitID: "904",
    Status: "ORDERED",
    StockQty: 15,

    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-14T13:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-14T14:30:00Z",
    DeliveredDate: null,
    IssuedDate: null,
    IssuedBy: null,
    Notes: "Water damage ceiling repair.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 13,
    ItemCode: "PLB-004",
    ItemName: "Toilet Flapper Valve",
    Description: "Universal toilet flapper valve for dual flush systems.",
    Quantity: 10,
    PurchaseQuantity: 0,
    Unit: "pieces",
    Urgency: "Low",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    ContractNo: "CTR-2026-012",
    UnitID: "MULTI",
    Status: "PENDING",
    StockQty: 3,

    RequestedBy: "Omar Hassan",
    RequestedDate: "2026-09-15T14:00:00Z",
    ApprovedBy: null,
    ApprovedDate: null,
    DeliveredDate: null,
    IssuedDate: null,
    IssuedBy: null,
    Notes: "Multiple units reporting running toilets.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 14,
    ItemCode: "PNT-001",
    ItemName: "Wall Paint (White - 20L)",
    Description: "Premium white emulsion paint for common area touch-ups.",
    Quantity: 3,
    PurchaseQuantity: 3,
    Unit: "boxes",
    Urgency: "Low",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    ContractNo: "CTR-2026-013",
    UnitID: "COMMON",
    Status: "ISSUED",
    StockQty: 20,

    RequestedBy: "Ahmed Khan",
    RequestedDate: "2026-09-13T16:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-14T08:00:00Z",
    DeliveredDate: null,
    IssuedDate: "2026-09-14T14:00:00Z",
    IssuedBy: "Store Manager",
    Notes: "Quarterly common area repaint.",
    RejectionReason: "",
  },
  {
    ItemRequestID: 15,
    ItemCode: "FSE-001",
    ItemName: "Fire Extinguisher (ABC Dry Chemical)",
    Description: "6kg ABC dry chemical fire extinguisher for lobby.",
    Quantity: 3,
    PurchaseQuantity: 3,
    Unit: "pieces",
    Urgency: "Critical",
    LinkedMaintenanceID: null,
    LinkedMaintenanceTitle: "",
    ContractNo: "CTR-2026-014",
    UnitID: "LOBBY",
    Status: "APPROVED",
    StockQty: 12,
    RequestedBy: "Omar Hassan",
    RequestedDate: "2026-09-15T06:00:00Z",
    ApprovedBy: "Mohan Kumar",
    ApprovedDate: "2026-09-15T06:30:00Z",
    DeliveredDate: null,
    IssuedDate: null,
    IssuedBy: null,
    Notes: "Fire safety compliance - current units expired.",
    RejectionReason: "",
  },
];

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

const StoreDashboard = () => {
  const navigate = useNavigate();
  const currentUser = localStorage.getItem("currentUserName") || "";

  const [requests, setRequests] = useState(() => {
    const stored = getItemRequestsFromStorage();
    const storedIds = new Set(stored.map((r) => r.ItemRequestID));
    const merged = [...stored, ...dummyItemRequests.filter((d) => !storedIds.has(d.ItemRequestID))];
    return merged;
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [filterUrgency, setFilterUrgency] = useState("-");
  const [activeTab, setActiveTab] = useState("Pending");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [selectedItemIds, setSelectedItemIds] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const metrics = useMemo(() => {
    const total = requests.length;
    const pending = requests.filter((r) => r.Status === "PENDING").length;
    const approved = requests.filter((r) => r.Status === "APPROVED").length;
    const ordered = requests.filter((r) => r.Status === "ORDERED").length;
    const issued = requests.filter((r) => r.Status === "ISSUED").length;
    const rejected = requests.filter((r) => r.Status === "REJECTED").length;
    return { total, pending, approved, ordered, issued, rejected };
  }, [requests]);

  const tabCounts = useMemo(() => ({
    Pending: requests.filter((r) => ["PENDING", "APPROVED", "ORDERED"].includes(r.Status)).length,
    Issued: requests.filter((r) => r.Status === "ISSUED").length,
    Rejected: requests.filter((r) => r.Status === "REJECTED").length,
  }), [requests]);

  const filteredRequests = useMemo(() => {
    let result = requests;
    if (activeTab === "Pending") {
      result = result.filter((r) => ["PENDING", "APPROVED", "ORDERED"].includes(r.Status));
    } else if (activeTab === "Issued") {
      result = result.filter((r) => r.Status === "ISSUED");
    } else if (activeTab === "Rejected") {
      result = result.filter((r) => r.Status === "REJECTED");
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
          r.RequestedBy,
          r.LinkedMaintenanceTitle,
          r.Notes,
          String(r.LinkedMaintenanceID),
          r.ContractNo,
          r.UnitID,
          r.ItemCode,
        ];
        return fields.some((val) => String(val || "").toLowerCase().includes(term));
      });
    }
    return result;
  }, [requests, activeTab, searchTerm, filterUrgency]);

  const handleSelectRequest = (item) => {
    if (selectedRequest?.ContractNo !== item.ContractNo) {
      setSelectedItemIds([]);
    }
    setSelectedRequest(item);
  };

  const relatedItems = useMemo(() => {
    if (!selectedRequest) return [];
    return requests.filter(
      (r) => r.ContractNo === selectedRequest.ContractNo && r.ItemRequestID !== selectedRequest.ItemRequestID
    );
  }, [requests, selectedRequest]);

  const toggleItemSelection = (e, itemId) => {
    e.stopPropagation();
    setSelectedItemIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const toggleAllPanelItems = (e) => {
    e.stopPropagation();
    const allPanelIds = [selectedRequest.ItemRequestID, ...relatedItems.map((r) => r.ItemRequestID)];
    const actionableIds = allPanelIds.filter((id) => {
      const item = requests.find((r) => r.ItemRequestID === id);
      return item && ["PENDING", "APPROVED", "ORDERED"].includes(item.Status);
    });
    setSelectedItemIds((prev) =>
      prev.length === actionableIds.length ? [] : [...actionableIds]
    );
  };

  const allPanelItems = useMemo(() => {
    if (!selectedRequest) return [];
    return [selectedRequest, ...relatedItems];
  }, [selectedRequest, relatedItems]);

  const actionablePanelItems = useMemo(() => {
    return allPanelItems.filter((item) => ["PENDING", "APPROVED", "ORDERED"].includes(item.Status));
  }, [allPanelItems]);

  const handleBulkMaterialIssue = () => {
    const itemsToIssue = selectedItemIds.length > 0
      ? requests.filter((r) => selectedItemIds.includes(r.ItemRequestID) && ["PENDING", "APPROVED", "ORDERED"].includes(r.Status))
      : actionablePanelItems;
    if (itemsToIssue.length === 0) {
      showSnackbar("No actionable items to issue.", "warning");
      return;
    }
    const defaultLocation = localStorage.getItem("departmentLocation") || "A";
    const mappedItems = itemsToIssue.map((item, idx) => ({
      id: Date.now() + idx,
      sino: idx + 1,
      code: item.ItemCode || "",
      description: item.ItemName || "",
      location: defaultLocation,
      unit: item.Unit || "",
      qty: item.Quantity || 0,
      unitCost: 0,
      amount: 0,
      margin: 0,
      billedPrice: 0,
      billedAmount: 0,
      fraction: 1,
      avlQty: item.StockQty || 0,
      reqDep: "",
      reqNo: "",
      isIncluded: true,
    }));
    navigate("/material_issue", { state: { items: mappedItems } });
  };

  const handleBulkPurchaseEnquiry = () => {
    const itemsToEnquire = selectedItemIds.length > 0
      ? requests.filter((r) => selectedItemIds.includes(r.ItemRequestID) && ["PENDING", "APPROVED", "ORDERED"].includes(r.Status))
      : actionablePanelItems;
    if (itemsToEnquire.length === 0) {
      showSnackbar("No actionable items for purchase enquiry.", "warning");
      return;
    }
    const mappedItems = itemsToEnquire.map((item, idx) => ({
      id: idx + 1,
      sino: idx + 1,
      code: item.ItemCode || "",
      description: item.ItemName || "",
      location: "",
      unit: item.Unit || "",
      qty: item.Quantity || 0,
      unitCost: 0,
      unitBCCost: 0,
      amount: 0,
      othCost: 0,
      x: 0,
      cntrl: 0,
      fraction: 1,
      vatEnabled: true,
      vatPercent: 0,
      vatAmount: 0,
      mastInfo: "",
      pono: "",
      total: 0,
      oem: "",
      group: "",
      "Discount%": 0,
      git: "",
      salesperson: "",
      bin: "",
      remarks: item.Notes || "",
      dcp: "",
      isIncluded: true,
      soUid: "",
      isActive: "Yes",
    }));
    navigate("/purchase_enquiry", { state: { items: mappedItems } });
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
          <button onClick={() => navigate("/maintenanceRegister")} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <ArrowLeft size={18} className="text-slate-500" />
          </button>
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
            <Package size={20} className="text-amber-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Store Dashboard</h2>
            <p className="text-xs text-slate-500">Material issue management for technician item requests</p>
          </div>
        </div>
      </div>

      {/* Metrics */}
      <section className="py-4">
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            <MetricCard title="Total Requests" value={metrics.total} color="slate" />
            <MetricCard title="Pending" value={metrics.pending} color="amber" />
            <MetricCard title="Approved" value={metrics.approved} color="blue" />
            <MetricCard title="Ordered" value={metrics.ordered} color="violet" />
            <MetricCard title="Issued" value={metrics.issued} color="emerald" />
            <MetricCard title="Rejected" value={metrics.rejected} color="slate" />
          </div>
        </div>
      </section>

      {/* Filters */}
      <main className="flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 relative ">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Search</label>
              <span className=" absolute inset-y-0 top-5 left-0 pl-3 flex items-center text-slate-400"><Search className="w-4 h-4" /></span>
              <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search items, technician, contract, unit..." className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500/10 focus:border-amber-500 transition-all" />
            </div>
            <div className="">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Urgency</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><Filter className="w-3.5 h-3.5" /></span>
                <select value={filterUrgency} onChange={(e) => setFilterUrgency(e.target.value)} className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500/10 focus:border-amber-500 transition-all cursor-pointer">
                  <option value="-">All Urgencies</option>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Content: Table + Side Panel */}
        <div className="flex gap-6">
          {/* Table */}
          <div className={`bg-white max-h-[calc(100vh-300px)] overflow-auto rounded-2xl border border-slate-200/80 shadow-sm flex flex-col  transition-all ${selectedRequest ? "flex-1" : "w-full"}`}>
            {/* Tabs */}
            <div className="sticky top-0 z-20 bg-white  flex items-center gap-1 border-b border-slate-200 px-4 pt-3">
              {["Pending", "Issued", "Rejected"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`relative px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-all ${activeTab === tab
                    ? "text-amber-700 bg-amber-50 border-b-2 border-amber-600"
                    : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                    }`}
                >
                  {tab}
                  <span className={`ml-1.5 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold ${activeTab === tab ? "bg-amber-600 text-white" : "bg-slate-200 text-slate-600"
                    }`}>
                    {tabCounts[tab]}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex-1 ">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-200/60  sticky top-[48px] z-10">
                  <tr className="bg-slate-50/50 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-4 px-6 text-center w-12">Sl No</th>
                    <th className="py-4 px-4">Item Request No</th>
                    <th className="py-4 px-4">Contract No</th>
                    <th className="py-4 px-4">Unit</th>
                    <th className="py-4 px-4">Request Date</th>
                    <th className="py-4 px-4">Technician</th>
                    <th className="py-4 px-4">Status</th>
                    <th className="py-4 px-4">Stock Qty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRequests.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="py-12 text-center text-sm text-slate-400 font-medium">
                        No item requests found.
                      </td>
                    </tr>
                  ) : (
                    filteredRequests.map((r, idx) => (
                      <tr
                        key={r.ItemRequestID}
                        onClick={() => handleSelectRequest(r)}
                        className={`group hover:bg-amber-50/20 transition-all cursor-pointer ${selectedRequest?.ItemRequestID === r.ItemRequestID ? "bg-amber-50/40 border-l-4 border-l-amber-500" : ""
                          }`}
                      >
                        <td className="py-4 px-6 text-center text-xs text-slate-400">
                          <span className="text-amber-600 font-semibold">{idx + 1}</span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">IR-{r.ItemRequestID}</span>
                        </td>
                        <td className="py-4 px-4">
                          {r.ContractNo ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                              {r.ContractNo}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">-</span>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-xs font-semibold text-slate-700">{r.UnitID}</span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-xs text-slate-500">{formatDate(r.RequestedDate)}</span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-xs font-medium text-slate-700">{r.RequestedBy}</span>
                        </td>
                        <td className="py-4 px-4">
                          <StatusBadge status={r.Status} />
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-xs font-medium text-slate-700">{r.StockQty ?? 0}</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Side Panel */}
          {selectedRequest && (
            <div className="w-[520px] flex-shrink-0 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden max-h-[calc(100vh-300px)] flex flex-col">
              {/* Panel Header */}
              <div className="sticky top-0 bg-white border-b border-slate-100 p-4 flex items-center justify-between z-10">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center">
                    <Package size={16} className="text-amber-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">IR-{selectedRequest.ItemRequestID}</span>
                      <span className="text-sm font-bold text-slate-900">{selectedRequest.ContractNo || "No contract"}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{selectedRequest.UnitID} &middot; {selectedRequest.RequestedBy}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedRequest(null)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors" title="Close panel">
                  <X size={16} className="text-slate-400" />
                </button>
              </div>

              {/* Panel Content - Items Table */}
              <div className="flex-1 overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
                    <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {actionablePanelItems.length > 0 && (
                        <th className="py-3 px-4 w-10">
                          <input
                            type="checkbox"
                            checked={selectedItemIds.length === actionablePanelItems.length && actionablePanelItems.length > 0}
                            onChange={toggleAllPanelItems}
                            className="w-3.5 h-3.5 rounded border-slate-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                          />
                        </th>
                      )}
                      <th className="py-3 px-4">Item Code</th>
                      <th className="py-3 px-4 text-center">Required Qty</th>
                      <th className="py-3 px-4 text-center">Stock Qty</th>
                      <th className="py-3 px-4 text-center">Balance Qty</th>
                      <th className="py-3 px-4">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {/* Selected item first */}
                    {(() => {
                      const isActionable = ["PENDING", "APPROVED", "ORDERED"].includes(selectedRequest.Status);
                      return (
                        <tr className="bg-amber-50/40">
                          {actionablePanelItems.length > 0 && (
                            <td className="py-3 px-4">
                              {isActionable && (
                                <input
                                  type="checkbox"
                                  checked={selectedItemIds.includes(selectedRequest.ItemRequestID)}
                                  onChange={(e) => toggleItemSelection(e, selectedRequest.ItemRequestID)}
                                  className="w-3.5 h-3.5 rounded border-slate-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                                />
                              )}
                            </td>
                          )}
                          <td className="py-3 px-4">
                            <span className="text-xs font-mono font-bold text-slate-700">{selectedRequest.ItemCode}</span>
                            <p className="text-[10px] text-slate-500 mt-0.5">{selectedRequest.ItemName}</p>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className="text-sm font-bold text-slate-700">{selectedRequest.Quantity}</span>
                            <span className="text-[10px] text-slate-400 ml-0.5">{selectedRequest.Unit}</span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className="text-sm font-semibold text-slate-600">{selectedRequest.StockQty ?? 0}</span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            {(() => {
                              const balance = (selectedRequest.Quantity || 0) - (selectedRequest.PurchaseQuantity || 0);
                              return (
                                <span className={`text-sm font-bold ${balance > 0 ? "text-red-600" : "text-emerald-600"}`}>
                                  {balance}
                                </span>
                              );
                            })()}
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-[10px] text-slate-500 line-clamp-2">{selectedRequest.Notes || "-"}</span>
                          </td>
                        </tr>
                      );
                    })()}
                    {/* Related items */}
                    {relatedItems.map((item) => {
                      const isActionable = ["PENDING", "APPROVED", "ORDERED"].includes(item.Status);
                      return (
                        <tr key={item.ItemRequestID} onClick={() => handleSelectRequest(item)} className="hover:bg-amber-50/20 cursor-pointer transition-all">
                          {actionablePanelItems.length > 0 && (
                            <td className="py-3 px-4">
                              {isActionable && (
                                <input
                                  type="checkbox"
                                  checked={selectedItemIds.includes(item.ItemRequestID)}
                                  onChange={(e) => toggleItemSelection(e, item.ItemRequestID)}
                                  className="w-3.5 h-3.5 rounded border-slate-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                                />
                              )}
                            </td>
                          )}
                          <td className="py-3 px-4">
                            <span className="text-xs font-mono font-bold text-slate-700">{item.ItemCode}</span>
                            <p className="text-[10px] text-slate-500 mt-0.5">{item.ItemName}</p>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className="text-sm font-bold text-slate-700">{item.Quantity}</span>
                            <span className="text-[10px] text-slate-400 ml-0.5">{item.Unit}</span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className="text-sm font-semibold text-slate-600">{item.StockQty ?? 0}</span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            {(() => {
                              const balance = (item.Quantity || 0) - (item.PurchaseQuantity || 0);
                              return (
                                <span className={`text-sm font-bold ${balance > 0 ? "text-red-600" : "text-emerald-600"}`}>
                                  {balance}
                                </span>
                              );
                            })()}
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-[10px] text-slate-500 line-clamp-2">{item.Notes || "-"}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Panel Footer */}
              <div className="border-t border-slate-100 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-400">
                    {1 + relatedItems.length} item(s) in this contract
                    {selectedItemIds.length > 0 && (
                      <span className="ml-2 text-amber-600 font-semibold">&middot; {selectedItemIds.length} selected</span>
                    )}
                  </p>
                </div>
                {actionablePanelItems.length > 0 && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleBulkMaterialIssue}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all"
                    >
                      <Truck size={14} /> Material Issue
                    </button>
                    <button
                      onClick={handleBulkPurchaseEnquiry}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all"
                    >
                      <Truck size={14} /> Purchase Enquiry
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Snackbar */}
      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar((s) => ({ ...s, open: false }))} anchorOrigin={{ vertical: "top", horizontal: "center" }}>
        <Alert onClose={() => setSnackbar((s) => ({ ...s, open: false }))} severity={snackbar.severity} variant="filled" sx={{ width: "100%" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default StoreDashboard;
