import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Briefcase,
  ExternalLink,
  Wrench,
  Search,
  FileCheck,
  CheckCircle2,
  Truck,
  PackageCheck,
  Edit3,
  Plus,
  Filter,
  RefreshCw,
  X,
  Save,
  Clock,
  User,
  ShieldAlert,
  Calendar,
  DollarSign,
  ChevronRight,
  Eye,
  FileText,
  AlertCircle,
  MoreVertical,
} from "lucide-react";

// Comprehensive mock dataset covering all tabs and categories
const initialJobsData = [
  {
    id: "JOB-2026-001",
    customer: "Apex Logistics Ltd",
    asset: "Volvo FH16 Truck (Dubai - 49302)",
    category: "IN_HOUSE",
    tabKey: "new_job",
    date: "2026-09-28",
    status: "New",
    priority: "High",
    technician: "Ahmed Al-Mansoor",
    estimatedCost: 3450,
    partsRequired: "Engine Belt, Oil Filter v4",
    notes:
      "Engine sputtering on high acceleration. Priority diagnostic required.",
  },
  {
    id: "JOB-2026-002",
    customer: "Emirates Delivery Fleet",
    asset: "Mercedes Sprinter Van (RAK - 1109)",
    category: "IN_HOUSE",
    tabKey: "parts_req_ws",
    date: "2026-09-29",
    status: "Parts Required (WS)",
    priority: "Medium",
    technician: "Suresh Kumar",
    estimatedCost: 1200,
    partsRequired: "Front Brake Pads, Rotor Discs x2",
    notes: "Brake pad wear detected during maintenance scan.",
  },
  {
    id: "JOB-2026-003",
    customer: "Desert Safari Tours",
    asset: "Toyota Land Cruiser (DXB - 98112)",
    category: "IN_HOUSE",
    tabKey: "parts_req_athn",
    date: "2026-09-25",
    status: "Parts Required (ATHN)",
    priority: "Critical",
    technician: "Johnathan Ray",
    estimatedCost: 8900,
    partsRequired: "Heavy Duty Suspension Kit, Shocks",
    notes: "Awaiting specialized suspension approval from regional warehouse.",
  },
  {
    id: "JOB-2026-004",
    customer: "Gulf Crane Services",
    asset: "Liebherr LTM 1050 (SHJ - 0041)",
    category: "IN_HOUSE",
    tabKey: "inspection",
    date: "2026-09-30",
    status: "Under Inspection",
    priority: "High",
    technician: "Tariq Mahmoud",
    estimatedCost: 5600,
    partsRequired: "Hydraulic Seals, Pressure Valves",
    notes: "Hydraulic pressure drop test under process.",
  },
  {
    id: "JOB-2026-005",
    customer: "National Transport Corp",
    asset: "Scania R-Series (AD - 77210)",
    category: "IN_HOUSE",
    tabKey: "quotation",
    date: "2026-09-27",
    status: "Quotation Pending",
    priority: "Medium",
    technician: "Karthik Raja",
    estimatedCost: 14200,
    partsRequired: "Turbine Assembly, Intercooler Hose",
    notes: "Quotation draft prepared. Reviewing markup with service head.",
  },
  {
    id: "JOB-2026-006",
    customer: "Red Sands Contracting",
    asset: "CAT 320 Excavator (DXB - 5519)",
    category: "IN_HOUSE",
    tabKey: "approved_jobs",
    date: "2026-09-24",
    status: "Approved",
    priority: "High",
    technician: "Mark Benson",
    estimatedCost: 9800,
    partsRequired: "Track Links, Bucket Teeth Set",
    notes: "Customer signed quotation. Work order released to workshop.",
  },
  {
    id: "JOB-2026-007",
    customer: "FastTrack Courier",
    asset: "Isuzu NPR Truck (AJM - 8812)",
    category: "IN_HOUSE",
    tabKey: "do_apvl",
    date: "2026-09-29",
    status: "DO Pending Approval",
    priority: "Low",
    technician: "Suresh Kumar",
    estimatedCost: 2100,
    partsRequired: "Alternator, Battery 12V 100Ah",
    notes: "Work completed. Delivery Order sent for manager signature.",
  },
  {
    id: "JOB-2026-008",
    customer: "Al Bayan Water Corp",
    asset: "Volvo FM Tanker (DXB - 3001)",
    category: "IN_HOUSE",
    tabKey: "make_do",
    date: "2026-09-29",
    status: "Generating DO",
    priority: "Medium",
    technician: "Ahmed Al-Mansoor",
    estimatedCost: 4300,
    partsRequired: "Pump Gaskets, Valve Seals",
    notes: "Approved DO creation step. Ready for dispatch clerk.",
  },
  {
    id: "JOB-2026-009",
    customer: "Global Freight Systems",
    asset: "MAN TGX Trailer (FUJ - 1204)",
    category: "IN_HOUSE",
    tabKey: "do_dispatch",
    date: "2026-09-30",
    status: "Ready for Dispatch",
    priority: "High",
    technician: "Johnathan Ray",
    estimatedCost: 6750,
    partsRequired: "Fifth Wheel Coupling, Air Hoses",
    notes: "DO generated. Truck dispatched for final delivery gatepass.",
  },
  {
    id: "JOB-2026-010",
    customer: "Al Maha Heavy Equipment",
    asset: "JCB 3CX Backhoe (DXB - 9941)",
    category: "IN_HOUSE",
    tabKey: "make_inv_bd",
    date: "2026-09-22",
    status: "Billing / Invoice Pending",
    priority: "Medium",
    technician: "Tariq Mahmoud",
    estimatedCost: 11500,
    partsRequired: "Hydraulic Cylinder Seals, Transmission Oil",
    notes: "Job completed & delivered. Invoice draft generated for accounts.",
  },
  // Outsourced Sample Data
  {
    id: "JOB-2026-OUT-101",
    customer: "Orient Fleet Solutions",
    asset: "Nissan Urvan Commercial (DXB - 2289)",
    category: "OUTSOURCED",
    tabKey: "new_job",
    date: "2026-09-28",
    status: "Outsourced New",
    priority: "High",
    vendor: "Precision Auto Works Specialists",
    estimatedCost: 2800,
    partsRequired: "ECU Remapping & Sensor Tuning",
    notes: "Outsourced to Precision Auto due to specialized ECU programming.",
  },
  {
    id: "JOB-2026-OUT-102",
    customer: "Middle East Cold Chain",
    asset: "ThermoKing Reefer Unit (SHJ - 4410)",
    category: "OUTSOURCED",
    tabKey: "inspection",
    date: "2026-09-29",
    status: "Vendor Inspection",
    priority: "Critical",
    vendor: "ThermoCool Ref Services",
    estimatedCost: 7200,
    partsRequired: "Compressor Unit, R404a Gas",
    notes: "Refrigeration unit diagnosis underway at specialized vendor site.",
  },
  {
    id: "JOB-2026-OUT-103",
    customer: "Dubai Metro Sub-contractor",
    asset: "Perkins 250kVA Generator (DXB - G88)",
    category: "OUTSOURCED",
    tabKey: "approved_jobs",
    date: "2026-09-20",
    status: "Outsourced Approved",
    priority: "Low",
    vendor: "PowerEngine Technical LLC",
    estimatedCost: 18500,
    partsRequired: "Stator Rewinding, AVR Board",
    notes: "Vendor repair approved. Delivery scheduled in 2 days.",
  },
];

const TAB_CONFIG = [
  {
    id: "new_job",
    label: "New Job Listing",
    badgeColor: "bg-blue-100 text-blue-800",
  },
  {
    id: "parts_req_ws",
    label: "Parts Req (W.S)",
    badgeColor: "bg-amber-100 text-amber-800",
  },
  {
    id: "parts_req_athn",
    label: "Parts Req (ATHN)",
    badgeColor: "bg-orange-100 text-orange-800",
  },
  {
    id: "inspection",
    label: "Inspection",
    badgeColor: "bg-purple-100 text-purple-800",
  },
  {
    id: "quotation",
    label: "Quotation",
    badgeColor: "bg-indigo-100 text-indigo-800",
  },
  {
    id: "approved_jobs",
    label: "Approved Jobs",
    badgeColor: "bg-emerald-100 text-emerald-800",
  },
  { id: "do_apvl", label: "DO Apvl", badgeColor: "bg-cyan-100 text-cyan-800" },
  { id: "make_do", label: "Make DO", badgeColor: "bg-teal-100 text-teal-800" },
  {
    id: "do_dispatch",
    label: "DO (Dispatch)",
    badgeColor: "bg-sky-100 text-sky-800",
  },
  {
    id: "make_inv_bd",
    label: "Make Inv/BD",
    badgeColor: "bg-violet-100 text-violet-800",
  },
];

const TAB_COLUMNS = {
  new_job: [
    { key: "id", label: "Job No", type: "text" },
    { key: "name", label: "Name", type: "text" },
    { key: "jobType", label: "Job Type", type: "text" },
    { key: "orderDate", label: "Order Date", type: "date" },
    { key: "brand", label: "Brand", type: "text" },
    { key: "productNo", label: "Product No", type: "text" },
    { key: "serviceType", label: "Service Type", type: "text" },
    { key: "outsourceDept", label: "Outsource Dept", type: "text" },
    { key: "quotNo", label: "Quot No", type: "text" },
    { key: "action", label: "Action", type: "action", sortable: false },
  ],
  parts_req_ws: [
    { key: "id", label: "Job No", type: "text" },
    { key: "customer", label: "Customer", type: "text" },
    { key: "asset", label: "Product / Vehicle", type: "text" },
    { key: "date", label: "Date", type: "date" },
    { key: "partsRequired", label: "Parts Required", type: "text" },
    { key: "priority", label: "Priority", type: "text" },
    { key: "status", label: "Status", type: "text" },
    { key: "action", label: "Action", type: "action", sortable: false },
  ],
  parts_req_athn: [
    { key: "id", label: "Job No", type: "text" },
    { key: "customer", label: "Customer", type: "text" },
    { key: "asset", label: "Product / Vehicle", type: "text" },
    { key: "date", label: "Date", type: "date" },
    { key: "partsRequired", label: "Parts Required", type: "text" },
    { key: "priority", label: "Priority", type: "text" },
    { key: "status", label: "Status", type: "text" },
    { key: "action", label: "Action", type: "action", sortable: false },
  ],
  inspection: [
    { key: "id", label: "Job No", type: "text" },
    { key: "customer", label: "Customer", type: "text" },
    { key: "asset", label: "Product / Vehicle", type: "text" },
    { key: "date", label: "Inspection Date", type: "date" },
    { key: "technician", label: "Technician", type: "text" },
    { key: "priority", label: "Priority", type: "text" },
    { key: "status", label: "Status", type: "text" },
    { key: "action", label: "Action", type: "action", sortable: false },
  ],
  quotation: [
    { key: "id", label: "Job No", type: "text" },
    { key: "customer", label: "Customer", type: "text" },
    { key: "asset", label: "Product / Vehicle", type: "text" },
    { key: "date", label: "Order Date", type: "date" },
    { key: "quotNo", label: "Quot No", type: "text" },
    { key: "estimatedCost", label: "Amount", type: "number" },
    { key: "status", label: "Status", type: "text" },
    { key: "action", label: "Action", type: "action", sortable: false },
  ],
  approved_jobs: [
    { key: "id", label: "Job No", type: "text" },
    { key: "customer", label: "Customer", type: "text" },
    { key: "asset", label: "Product / Vehicle", type: "text" },
    { key: "date", label: "Order Date", type: "date" },
    { key: "technician", label: "Technician", type: "text" },
    { key: "estimatedCost", label: "Amount", type: "number" },
    { key: "status", label: "Status", type: "text" },
    { key: "action", label: "Action", type: "action", sortable: false },
  ],
  do_apvl: [
    { key: "id", label: "Job No", type: "text" },
    { key: "customer", label: "Customer", type: "text" },
    { key: "asset", label: "Product / Vehicle", type: "text" },
    { key: "date", label: "Order Date", type: "date" },
    { key: "technician", label: "Technician", type: "text" },
    { key: "estimatedCost", label: "Amount", type: "number" },
    { key: "status", label: "Status", type: "text" },
    { key: "action", label: "Action", type: "action", sortable: false },
  ],
  make_do: [
    { key: "id", label: "Job No", type: "text" },
    { key: "customer", label: "Customer", type: "text" },
    { key: "asset", label: "Product / Vehicle", type: "text" },
    { key: "date", label: "Order Date", type: "date" },
    { key: "technician", label: "Technician", type: "text" },
    { key: "status", label: "Status", type: "text" },
    { key: "action", label: "Action", type: "action", sortable: false },
  ],
  do_dispatch: [
    { key: "id", label: "Job No", type: "text" },
    { key: "customer", label: "Customer", type: "text" },
    { key: "asset", label: "Product / Vehicle", type: "text" },
    { key: "date", label: "Order Date", type: "date" },
    { key: "technician", label: "Technician", type: "text" },
    { key: "status", label: "Status", type: "text" },
    { key: "action", label: "Action", type: "action", sortable: false },
  ],
  make_inv_bd: [
    { key: "id", label: "Job No", type: "text" },
    { key: "customer", label: "Customer", type: "text" },
    { key: "asset", label: "Product / Vehicle", type: "text" },
    { key: "date", label: "Order Date", type: "date" },
    { key: "estimatedCost", label: "Amount", type: "number" },
    { key: "status", label: "Status", type: "text" },
    { key: "action", label: "Action", type: "action", sortable: false },
  ],
};

export default function JobDashboard() {
  const [jobs, setJobs] = useState(initialJobsData);
  const [mainCategory, setMainCategory] = useState("IN_HOUSE"); // IN_HOUSE or OUTSOURCED
  const [activeTab, setActiveTab] = useState("new_job");
  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [cancelledJobs, setCancelledJobs] = useState({});
  const [actionMenu, setActionMenu] = useState(null);

  // Modal & Editing state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);

  const kpiStats = useMemo(() => {
    return {
      newJobs: jobs.filter((j) => j.tabKey === "new_job").length,
      outsourcedJobs: jobs.filter((j) => j.category === "OUTSOURCED").length,
      partsReq: jobs.filter(
        (j) => j.tabKey === "parts_req_ws" || j.tabKey === "parts_req_athn",
      ).length,
      inspection: jobs.filter((j) => j.tabKey === "inspection").length,
      quotForApproval: jobs.filter((j) => j.tabKey === "quotation").length,
      approvedJobs: jobs.filter((j) => j.tabKey === "approved_jobs").length,
      approvalForDelivery: jobs.filter((j) => j.tabKey === "do_apvl").length,
      waitingForDelivery: jobs.filter(
        (j) => j.tabKey === "make_do" || j.tabKey === "do_dispatch",
      ).length,
    };
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchCategory = job.category === mainCategory;
      const matchTab = job.tabKey === activeTab;
      const matchSearch =
        job.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.asset.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (job.technician &&
          job.technician.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (job.vendor &&
          job.vendor.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchPriority =
        priorityFilter === "ALL" || job.priority === priorityFilter;

      return matchCategory && matchTab && matchSearch && matchPriority;
    });
  }, [jobs, mainCategory, activeTab, searchTerm, priorityFilter]);

  const getColumnValue = (job, key) => {
    switch (key) {
      case "name":
        return job.name || job.customer || "";
      case "jobType":
        return (
          job.jobType ||
          (job.category === "OUTSOURCED" ? "Outsourced" : "In House")
        );
      case "orderDate":
        return job.orderDate || job.date || "";
      case "brand":
        return job.brand || "";
      case "productNo":
        return job.productNo || job.asset || "";
      case "serviceType":
        return job.serviceType || "";
      case "outsourceDept":
        return job.outsourceDept || "";
      case "quotNo":
        return job.quotNo || "";
      case "technician":
        return job.technician || "";
      default:
        return job[key] ?? "";
    }
  };

  const sortedJobs = useMemo(() => {
    const data = [...filteredJobs];
    if (!sortConfig.key) return data;

    const column = (TAB_COLUMNS[activeTab] || []).find(
      (item) => item.key === sortConfig.key,
    );

    if (!column || column.sortable === false) return data;

    return data.sort((a, b) => {
      let valueA = getColumnValue(a, sortConfig.key);
      let valueB = getColumnValue(b, sortConfig.key);

      if (column.type === "number") {
        valueA = Number(valueA || 0);
        valueB = Number(valueB || 0);
      } else if (column.type === "date") {
        valueA = new Date(valueA || 0).getTime();
        valueB = new Date(valueB || 0).getTime();
      } else {
        valueA = String(valueA).toLowerCase();
        valueB = String(valueB).toLowerCase();
      }

      if (valueA < valueB) return sortConfig.direction === "asc" ? -1 : 1;
      if (valueA > valueB) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredJobs, activeTab, sortConfig]);

  const handleSort = (key) => {
    const column = (TAB_COLUMNS[activeTab] || []).find(
      (item) => item.key === key,
    );

    if (!column || column.sortable === false) return;

    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <span className="text-slate-300 ml-1">↕</span>;
    }

    return (
      <span className="text-indigo-600 ml-1">
        {sortConfig.direction === "asc" ? "↑" : "↓"}
      </span>
    );
  };

  const handleNewJob = () => {
    // Connect your actual New Job modal/navigation here.
    console.log("New Job");
  };

  const handlePrintCustomerAcknowledge = (job) => {
    // Connect your actual customer acknowledgement print here.
    console.log("Print Customer Acknowledge", job);
  };

  const handleMoveToQuotation = (job) => {
    setJobs((prevJobs) =>
      prevJobs.map((item) =>
        item.id === job.id
          ? { ...item, tabKey: "quotation", status: "Quotation Pending" }
          : item,
      ),
    );
  };

  const handleMoveToDOApproval = (job) => {
    setJobs((prevJobs) =>
      prevJobs.map((item) =>
        item.id === job.id
          ? { ...item, tabKey: "do_apvl", status: "DO Pending Approval" }
          : item,
      ),
    );
  };

  const handleCancelJob = (job) => {
    setCancelledJobs((prev) => ({
      ...prev,
      [job.id]: !prev[job.id],
    }));
  };

  const handleOpenEditModal = (job) => {
    setEditingJob({ ...job });
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    setJobs((prevJobs) =>
      prevJobs.map((j) => (j.id === editingJob.id ? editingJob : j)),
    );
    setIsEditModalOpen(false);
    setEditingJob(null);
  };

  const handleKpiClick = (targetCategory, targetTab) => {
    if (targetCategory) setMainCategory(targetCategory);
    if (targetTab) setActiveTab(targetTab);
  };

  useEffect(() => {
    const closeMenu = () => setActionMenu(null);
    window.addEventListener("resize", closeMenu);
    window.addEventListener("scroll", closeMenu, true);
    return () => {
      window.removeEventListener("resize", closeMenu);
      window.removeEventListener("scroll", closeMenu, true);
    };
  }, []);

  // Quick priority styling
  const getPriorityBadge = (priority) => {
    switch (priority) {
      case "Critical":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
            Critical
          </span>
        );
      case "High":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-800 border border-orange-200">
            High
          </span>
        );
      case "Medium":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            Medium
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            Low
          </span>
        );
    }
  };

  return (
    <div className="p-4 md:p-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Job Dashboard</h1>
          <div>
            
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="border-b border-slate-200 overflow-x-auto bg-slate-50/50 no-scrollbar">
            <div className="flex min-w-max px-4 py-2 gap-1.5">
              {TAB_CONFIG.map((tab) => {
                const count = jobs.filter(
                  (j) => j.category === mainCategory && j.tabKey === tab.id,
                ).length;

                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setSortConfig({ key: null, direction: "asc" });
                    }}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 border ${
                      isActive
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                        isActive ? "bg-indigo-700 text-white" : tab.badgeColor
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {}
          <div className="relative">
            <div className="sticky top-0 z-10 bg-white border-b border-slate-200 p-4 shadow-xs flex flex-col md:flex-row items-center justify-end gap-3">
              <div className="flex items-center gap-3 w-full justify-between ">
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search Job ID, Customer, Vehicle..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className=" flex items-center gap-2">
                  <button
                    onClick={handleNewJob}
                    className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                  >
                    <Plus className="w-4 h-4" /> New Job
                  </button>
                  <div className="flex items-center gap-2">
                    <select
                      value={priorityFilter}
                      onChange={(e) => setPriorityFilter(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 py-1.5 px-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    >
                      <option value="ALL">All Priorities</option>
                      <option value="Critical">Critical</option>
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Scrollable List / Table Section */}
            <div className="overflow-y-auto max-h-[520px] bg-slate-50/30">
              {filteredJobs.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="inline-flex p-3 bg-slate-100 rounded-full text-slate-400 mb-3">
                    <AlertCircle className="w-8 h-8" />
                  </div>
                  <h3 className="text-slate-700 font-semibold text-base">
                    No Jobs Found
                  </h3>
                  <p className="text-slate-500 text-xs mt-1 max-w-sm mx-auto">
                    There are no job cards matching your current filter criteria
                    in this section.
                  </p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse min-w-max">
                  <thead className="bg-slate-100 sticky top-0 z-10 text-slate-600 text-[11px] font-bold uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      {(TAB_COLUMNS[activeTab] || []).map((column) => {
                        const sortable = column.sortable !== false;
                        return (
                          <th
                            key={column.key}
                            onClick={() => sortable && handleSort(column.key)}
                            className={`py-3 px-4 whitespace-nowrap ${
                              sortable
                                ? "cursor-pointer hover:bg-slate-200 select-none"
                                : ""
                            } ${column.key === "action" ? "text-right" : ""}`}
                          >
                            <div
                              className={`flex items-center gap-1 ${
                                column.key === "action" ? "justify-end" : ""
                              }`}
                            >
                              <span>{column.label}</span>
                              {sortable && getSortIcon(column.key)}
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200/80 bg-white text-sm">
                    {sortedJobs.map((job) => {
                      const isCancelled = !!cancelledJobs[job.id];

                      return (
                        <tr
                          key={job.id}
                          className={`hover:bg-slate-50/80 transition-colors ${
                            isCancelled ? "opacity-50 bg-rose-50/30" : ""
                          }`}
                        >
                          {(TAB_COLUMNS[activeTab] || []).map((column) => {
                            if (column.key === "action") {
                              return (
                                <td
                                  key={column.key}
                                  className="py-3 px-4 text-right"
                                >
                                  <div className="flex items-center justify-end gap-1.5">
                                    <button
                                      onClick={() => handleOpenEditModal(job)}
                                      className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold"
                                      title="Edit Job"
                                    >
                                      <Edit3 className="w-3.5 h-3.5 inline mr-1" />{" "}
                                      Edit
                                    </button>
                                    {activeTab === "new_job" && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          const rect =
                                            e.currentTarget.getBoundingClientRect();
                                          const menuHeight = 190;
                                          const gap = 6;
                                          const spaceBelow =
                                            window.innerHeight - rect.bottom;
                                          const openUp =
                                            spaceBelow < menuHeight + gap &&
                                            rect.top > menuHeight + gap;

                                          setActionMenu({
                                            jobId: job.id,
                                            top: openUp
                                              ? Math.max(
                                                  8,
                                                  rect.top - menuHeight - gap,
                                                )
                                              : Math.min(
                                                  window.innerHeight -
                                                    menuHeight -
                                                    8,
                                                  rect.bottom + gap,
                                                ),
                                            right: Math.max(
                                              8,
                                              window.innerWidth - rect.right,
                                            ),
                                          });
                                        }}
                                        className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 transition-colors"
                                        title="More Actions"
                                        aria-label="More Actions"
                                      >
                                        <MoreVertical className="w-4 h-4" />
                                      </button>
                                    )}
                                  </div>
                                </td>
                              );
                            }

                            const value = getColumnValue(job, column.key);

                            if (column.key === "estimatedCost") {
                              return (
                                <td
                                  key={column.key}
                                  className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap"
                                >
                                  AED {Number(value || 0).toLocaleString()}
                                </td>
                              );
                            }

                            if (column.key === "priority") {
                              return (
                                <td key={column.key} className="py-3 px-4">
                                  {getPriorityBadge(value)}
                                </td>
                              );
                            }

                            if (column.key === "status") {
                              return (
                                <td key={column.key} className="py-3 px-4">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                                    <Clock className="w-3 h-3 text-slate-500" />
                                    {value || "-"}
                                  </span>
                                </td>
                              );
                            }

                            if (column.key === "id") {
                              return (
                                <td
                                  key={column.key}
                                  className="py-3 px-4 font-bold text-indigo-600 whitespace-nowrap"
                                >
                                  {value || "-"}
                                </td>
                              );
                            }

                            return (
                              <td
                                key={column.key}
                                className="py-3 px-4 text-slate-700 whitespace-nowrap"
                              >
                                {value || "-"}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>

      {actionMenu &&
        createPortal(
          <>
            <button
              type="button"
              aria-label="Close actions menu"
              className="fixed inset-0 z-[90] cursor-default"
              onClick={() => setActionMenu(null)}
            />
            <div
              className="fixed z-[100] w-52 rounded-xl border border-slate-200 bg-white shadow-xl py-1 text-left"
              style={{ top: actionMenu.top, right: actionMenu.right }}
            >
              {(() => {
                const menuJob = jobs.find(
                  (item) => item.id === actionMenu.jobId,
                );
                if (!menuJob) return null;
                const menuJobCancelled = !!cancelledJobs[menuJob.id];

                return (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        handlePrintCustomerAcknowledge(menuJob);
                        setActionMenu(null);
                      }}
                      className="w-full px-3 py-2.5 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <FileText className="w-4 h-4 text-slate-500 shrink-0" />
                      <span>Print Cust. Acknowledge</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleMoveToQuotation(menuJob);
                        setActionMenu(null);
                      }}
                      className="w-full px-3 py-2.5 text-left text-xs font-medium text-indigo-700 hover:bg-indigo-50 flex items-center gap-2"
                    >
                      <ChevronRight className="w-4 h-4 shrink-0" />
                      <span>Move to Quot</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleMoveToDOApproval(menuJob);
                        setActionMenu(null);
                      }}
                      className="w-full px-3 py-2.5 text-left text-xs font-medium text-cyan-700 hover:bg-cyan-50 flex items-center gap-2"
                    >
                      <ChevronRight className="w-4 h-4 shrink-0" />
                      <span>Move to DO Approval</span>
                    </button>
                    <div className="my-1 border-t border-slate-100" />
                    <button
                      type="button"
                      onClick={() => {
                        handleCancelJob(menuJob);
                        setActionMenu(null);
                      }}
                      className={`w-full px-3 py-2.5 text-left text-xs font-medium flex items-center gap-2 ${
                        menuJobCancelled
                          ? "text-emerald-700 hover:bg-emerald-50"
                          : "text-rose-700 hover:bg-rose-50"
                      }`}
                    >
                      <X className="w-4 h-4 shrink-0" />
                      <span>
                        {menuJobCancelled ? "Uncancel Job" : "Cancel Job"}
                      </span>
                    </button>
                  </>
                );
              })()}
            </div>
          </>,
          document.body,
        )}

      {isEditModalOpen && editingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div>
                <div className="text-xs text-indigo-300 font-semibold uppercase tracking-wider">
                  Edit Job Record
                </div>
                <h3 className="text-lg font-bold flex items-center gap-2 mt-0.5">
                  <FileText className="w-5 h-5 text-indigo-400" />
                  {editingJob.id}
                </h3>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Content */}
            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Customer */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    value={editingJob.customer || ""}
                    onChange={(e) =>
                      setEditingJob({ ...editingJob, customer: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    required
                  />
                </div>

                {/* Asset / Vehicle */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Asset / Vehicle Ref
                  </label>
                  <input
                    type="text"
                    value={editingJob.asset || ""}
                    onChange={(e) =>
                      setEditingJob({ ...editingJob, asset: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    required
                  />
                </div>

                {/* Priority */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Priority Level
                  </label>
                  <select
                    value={editingJob.priority || "Low"}
                    onChange={(e) =>
                      setEditingJob({ ...editingJob, priority: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                {/* Status Stage */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Workflow Tab Stage
                  </label>
                  <select
                    value={editingJob.tabKey}
                    onChange={(e) => {
                      const selectedTab = TAB_CONFIG.find(
                        (t) => t.id === e.target.value,
                      );
                      setEditingJob({
                        ...editingJob,
                        tabKey: e.target.value,
                        status: selectedTab
                          ? selectedTab.label
                          : editingJob.status,
                      });
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  >
                    {TAB_CONFIG.map((tab) => (
                      <option key={tab.id} value={tab.id}>
                        {tab.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Technician or Vendor */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {editingJob.category === "OUTSOURCED"
                      ? "Assigned Vendor"
                      : "Assigned Technician"}
                  </label>
                  <input
                    type="text"
                    value={
                      editingJob.category === "OUTSOURCED"
                        ? editingJob.vendor || ""
                        : editingJob.technician || ""
                    }
                    onChange={(e) => {
                      if (editingJob.category === "OUTSOURCED") {
                        setEditingJob({
                          ...editingJob,
                          vendor: e.target.value,
                        });
                      } else {
                        setEditingJob({
                          ...editingJob,
                          technician: e.target.value,
                        });
                      }
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>

                {/* Estimated Cost */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Estimated Cost (AED)
                  </label>
                  <input
                    type="number"
                    value={editingJob.estimatedCost || 0}
                    onChange={(e) =>
                      setEditingJob({
                        ...editingJob,
                        estimatedCost: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Required Parts */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Required Parts & Hardware
                </label>
                <input
                  type="text"
                  value={editingJob.partsRequired || ""}
                  onChange={(e) =>
                    setEditingJob({
                      ...editingJob,
                      partsRequired: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Inspection Notes & Remarks
                </label>
                <textarea
                  rows="3"
                  value={editingJob.notes || ""}
                  onChange={(e) =>
                    setEditingJob({ ...editingJob, notes: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
                ></textarea>
              </div>

              {/* Modal Footer Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center gap-2 transition-all shadow-md shadow-indigo-200"
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
