import React, { useState, useMemo, useCallback, useEffect, useRef } from "react";
import {
  Search,
  Plus,
  Calendar,
  Clock,
  Users,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Grid3X3,
  Edit,
  Trash2,
  X,
} from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
} from "date-fns";
import useApi from "../../hooks/useApi";
import Modal from "../common/CommonModal";

const STATUSES = ["Pending", "In Progress", "Completed", "On Hold"];
const PRIORITIES = ["Low", "Medium", "High"];

const STATUS_COLORS = {
  Pending: "bg-amber-100 text-amber-800 border-amber-300",
  "In Progress": "bg-blue-100 text-blue-800 border-blue-300",
  Completed: "bg-green-100 text-green-800 border-green-300",
  "On Hold": "bg-gray-100 text-gray-700 border-gray-300",
};

const PRIORITY_DOT = {
  Low: "bg-green-500",
  Medium: "bg-amber-500",
  High: "bg-red-500",
};

const KANBAN_COLUMNS = [
  { status: "Pending", accent: "border-t-amber-500" },
  { status: "In Progress", accent: "border-t-blue-500" },
  { status: "Completed", accent: "border-t-green-500" },
  { status: "On Hold", accent: "border-t-gray-400" },
];

const iso = (d) => format(d, "yyyy-MM-dd");
const today = new Date();
const dayOffset = (n) => iso(
  new Date(today.getFullYear(), today.getMonth(), today.getDate() + n),
);

const DUMMY_TASKS = [
  {
    id: "SCH-1001",
    title: "AMC quarterly service visit",
    clientName: "Acme Traders (1001)",
    serviceType: "AMC Visit",
    assignedEmployees: ["Rahul Sharma", "Priya Nair"],
    date: dayOffset(1),
    estimatedHours: 4,
    status: "Pending",
    priority: "High",
    notes: "Server room + 2 workstations.",
  },
  {
    id: "SCH-1002",
    title: "POS terminal installation",
    clientName: "City Mart (1024)",
    serviceType: "Installation",
    assignedEmployees: ["Amit Kumar"],
    date: dayOffset(0),
    estimatedHours: 6,
    status: "In Progress",
    priority: "High",
    notes: "3 counters, network setup included.",
  },
  {
    id: "SCH-1003",
    title: "Staff training session",
    clientName: "Green Leaf Stores (1088)",
    serviceType: "Training",
    assignedEmployees: ["Sneha Joseph"],
    date: dayOffset(2),
    estimatedHours: 3,
    status: "Pending",
    priority: "Medium",
    notes: "Inventory module for 8 users.",
  },
  {
    id: "SCH-1004",
    title: "Bug fix: invoice print layout",
    clientName: "Acme Traders (1001)",
    serviceType: "Bug Fix",
    assignedEmployees: ["Vikram Rao"],
    date: dayOffset(-2),
    estimatedHours: 2,
    status: "Completed",
    priority: "Medium",
    notes: "",
  },
  {
    id: "SCH-1005",
    title: "Data migration from legacy ERP",
    clientName: "Nova Industries (1102)",
    serviceType: "Data Migration",
    assignedEmployees: ["Rahul Sharma", "Vikram Rao"],
    date: dayOffset(5),
    estimatedHours: 8,
    status: "Pending",
    priority: "High",
    notes: "SQL dump provided by client.",
  },
  {
    id: "SCH-1006",
    title: "Monthly maintenance check",
    clientName: "City Mart (1024)",
    serviceType: "Maintenance",
    assignedEmployees: ["Priya Nair"],
    date: dayOffset(3),
    estimatedHours: 2,
    status: "Pending",
    priority: "Low",
    notes: "",
  },
  {
    id: "SCH-1007",
    title: "Custom report configuration",
    clientName: "Nova Industries (1102)",
    serviceType: "Customization",
    assignedEmployees: ["Amit Kumar", "Sneha Joseph"],
    date: dayOffset(4),
    estimatedHours: 5,
    status: "In Progress",
    priority: "Medium",
    notes: "Sales dashboards for management.",
  },
  {
    id: "SCH-1008",
    title: "Hardware replacement (scanner)",
    clientName: "Green Leaf Stores (1088)",
    serviceType: "Maintenance",
    assignedEmployees: ["Vikram Rao"],
    date: dayOffset(6),
    estimatedHours: 1,
    status: "Pending",
    priority: "High",
    notes: "Part already in stock.",
  },
  {
    id: "SCH-1009",
    title: "AMC renewal discussion",
    clientName: "Bright Media (1150)",
    serviceType: "AMC Visit",
    assignedEmployees: ["Rahul Sharma"],
    date: dayOffset(7),
    estimatedHours: 2,
    status: "Pending",
    priority: "Medium",
    notes: "",
  },
  {
    id: "SCH-1010",
    title: "Payroll module go-live support",
    clientName: "Nova Industries (1102)",
    serviceType: "Training",
    assignedEmployees: ["Priya Nair", "Amit Kumar"],
    date: dayOffset(-1),
    estimatedHours: 4,
    status: "Completed",
    priority: "High",
    notes: "",
  },
  {
    id: "SCH-1011",
    title: "Site survey for new branch",
    clientName: "City Mart (1024)",
    serviceType: "Installation",
    assignedEmployees: ["Sneha Joseph"],
    date: dayOffset(8),
    estimatedHours: 3,
    status: "On Hold",
    priority: "Low",
    notes: "Waiting for client confirmation.",
  },
  {
    id: "SCH-1012",
    title: "Invoice template update",
    clientName: "Bright Media (1150)",
    serviceType: "Bug Fix",
    assignedEmployees: ["Vikram Rao"],
    date: dayOffset(1),
    estimatedHours: 2,
    status: "In Progress",
    priority: "Medium",
    notes: "Add VAT breakdown row.",
  },
  {
    id: "SCH-1013",
    title: "Year-end stock reconciliation",
    clientName: "Acme Traders (1001)",
    serviceType: "Maintenance",
    assignedEmployees: ["Rahul Sharma", "Amit Kumar"],
    date: dayOffset(10),
    estimatedHours: 6,
    status: "Pending",
    priority: "High",
    notes: "",
  },
  {
    id: "SCH-1014",
    title: "Mobile app device setup",
    clientName: "Green Leaf Stores (1088)",
    serviceType: "Installation",
    assignedEmployees: ["Priya Nair"],
    date: dayOffset(9),
    estimatedHours: 3,
    status: "Pending",
    priority: "Medium",
    notes: "12 Android handhelds.",
  },
];

const emptyForm = {
  title: "",
  clientName: "",
  customClientName: "",
  serviceType: "",
  assignedEmployees: [],
  date: iso(today),
  estimatedHours: 2,
  status: "Pending",
  priority: "Medium",
  notes: "",
};

const ServiceScheduler = () => {
  const COMPANY_CODE = localStorage.getItem("companyCode") || "-";
  const DEPARTMENT =
    localStorage.getItem("currentSelectedDepartment") || "MAIN";
  const API_PATHS = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : [];
  const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";
  const { request } = useApi();

  const [tasks, setTasks] = useState(DUMMY_TASKS);
  const [currentDate, setCurrentDate] = useState(today);
  const [view, setView] = useState("calendar");
  const [employeeFilter, setEmployeeFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [prefillDate, setPrefillDate] = useState(null);

  // API data
  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [serviceTypes, setServiceTypes] = useState([]);
  const [clientsList, setClientsList] = useState([]);
  const [loadingClients, setLoadingClients] = useState(false);

  // Searchable client select
  const [isCustomClient, setIsCustomClient] = useState(false);
  const [clientSearchQuery, setClientSearchQuery] = useState("");
  const [isClientDropdownOpen, setIsClientDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Add service type modal
  const [isAddServiceTypeOpen, setIsAddServiceTypeOpen] = useState(false);
  const [newServiceTypeName, setNewServiceTypeName] = useState("");
  const [savingServiceType, setSavingServiceType] = useState(false);

  // Fetch employees from API (same as ServiceDashboard)
  const fetchEmployees = useCallback(async () => {
    setLoadingEmployees(true);
    try {
      const url = `${BASE_URL}/api/PersonalInfoList/${COMPANY_CODE}/ALL/YES/ALL/ALL/ALL/ALL`;
      const response = await request({ url, method: "GET" });
      if (Array.isArray(response)) {
        const empList = response
          .map((emp) => ({
            id: emp.EmpId || emp.EmpID || "",
            name: (emp.Name || "").trim(),
          }))
          .filter((e) => e.name !== "");
        setEmployees(empList);
      }
    } catch (err) {
      console.error("Failed to fetch employees", err);
      setEmployees([]);
    } finally {
      setLoadingEmployees(false);
    }
  }, [BASE_URL, COMPANY_CODE, ]);

  // Fetch service types from MASTERLIST (same as ServiceDashboard)
  const fetchServiceTypes = useCallback(async () => {
    try {
      const url = `${BASE_URL}/api/MASTERLIST/${COMPANY_CODE}/SERVICES/-`;
      const response = await request({ url, method: "GET" });
      if (Array.isArray(response)) {
        const names = response
          .map((item) => item.Description || item.Name || "")
          .filter((n) => n.trim() !== "");
        setServiceTypes(names);
      }
    } catch (err) {
      console.error("Failed to fetch service types", err);
      setServiceTypes([]);
    }
  }, [BASE_URL, COMPANY_CODE, ]);

  // Fetch customers from API (same as ServiceDashboard)
  const fetchCustomers = useCallback(
    async (query = "-") => {
      setLoadingClients(true);
      try {
        const url = `${BASE_URL}/api/CRMAccountList/${COMPANY_CODE}/ACCOUNTLIST/${DEPARTMENT}/Customers/-/${query}`;
        const response = await request({ url, method: "GET" });
        if (Array.isArray(response)) {
          const mapped = response.map((item) => ({
            name: (item.DESCRIPTION || "").trim(),
            accountCode: item.ACCOUNT || "",
            contactNo: item.Contact_No || "",
          }));
          setClientsList(mapped);
        }
      } catch (err) {
        console.error("Failed to fetch customers", err);
        setClientsList([]);
      } finally {
        setLoadingClients(false);
      }
    },
    [BASE_URL, COMPANY_CODE, DEPARTMENT, ],
  );

  // Add new service type via MasterReg ENTRY API
  const handleAddServiceType = async () => {
    if (!newServiceTypeName.trim()) return;
    setSavingServiceType(true);
    try {
      const randomId = crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).substring(2);
      const url = `${BASE_URL}/api/MasterReg/ENTRY/${COMPANY_CODE}/SERVICES/${encodeURIComponent(newServiceTypeName.trim())}/${randomId}`;
      await request({ url, method: "POST" });
      setNewServiceTypeName("");
      setIsAddServiceTypeOpen(false);
      await fetchServiceTypes();
    } catch (err) {
      console.error("Failed to add service type", err);
      alert("Failed to add service type. Please try again.");
    } finally {
      setSavingServiceType(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchServiceTypes();
    fetchCustomers();
  }, [fetchEmployees, fetchServiceTypes, fetchCustomers]);

  // Close client dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsClientDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);

  const filteredTasks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return tasks.filter((t) => {
      const inMonth =
        t.date >= iso(monthStart) && t.date <= iso(monthEnd);
      const matchesEmp =
        employeeFilter === "All" ||
        t.assignedEmployees.includes(employeeFilter);
      const matchesStatus =
        statusFilter === "All" || t.status === statusFilter;
      const matchesSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.clientName.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q);
      return inMonth && matchesEmp && matchesStatus && matchesSearch;
    });
  }, [
    tasks,
    employeeFilter,
    statusFilter,
    searchTerm,
    monthStart,
    monthEnd,
  ]);

  const calendarDays = useMemo(
    () =>
      eachDayOfInterval({
        start: startOfWeek(monthStart, { weekStartsOn: 1 }),
        end: endOfWeek(monthEnd, { weekStartsOn: 1 }),
      }),
    [monthStart, monthEnd],
  );

  const tasksByDay = useMemo(() => {
    const map = {};
    filteredTasks.forEach((t) => {
      if (!map[t.date]) map[t.date] = [];
      map[t.date].push(t);
    });
    return map;
  }, [filteredTasks]);

  const workload = useMemo(() => {
    return employees.map((emp) => {
      const empTasks = tasks.filter(
        (t) =>
          t.date >= iso(monthStart) &&
          t.date <= iso(monthEnd) &&
          t.assignedEmployees.includes(emp.name),
      );
      return {
        ...emp,
        taskCount: empTasks.length,
        totalHours: empTasks.reduce(
          (s, t) => s + (Number(t.estimatedHours) || 0),
          0,
        ),
        pending: empTasks.filter((t) => t.status === "Pending").length,
        inProgress: empTasks.filter((t) => t.status === "In Progress")
          .length,
        completed: empTasks.filter((t) => t.status === "Completed")
          .length,
      };
    });
  }, [employees, tasks, monthStart, monthEnd]);

  const monthStats = useMemo(() => {
    const total = filteredTasks.length;
    const hours = filteredTasks.reduce(
      (s, t) => s + (Number(t.estimatedHours) || 0),
      0,
    );
    const completed = filteredTasks.filter(
      (t) => t.status === "Completed",
    ).length;
    return { total, hours, completed };
  }, [filteredTasks]);

  const openCreate = useCallback((dateStr) => {
    setEditingId(null);
    setPrefillDate(dateStr || null);
    setIsCustomClient(false);
    setClientSearchQuery("");
    setFormData({
      ...emptyForm,
      date: dateStr || iso(today),
    });
    setIsModalOpen(true);
  }, []);

  const openEdit = useCallback((task) => {
    setEditingId(task.id);
    setPrefillDate(null);
    setIsCustomClient(false);
    setFormData({
      ...task,
      customClientName: task.customClientName || "",
      estimatedHours: Number(task.estimatedHours) || 0,
    });
    setIsModalOpen(true);
  }, []);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "estimatedHours" ? Number(value) : value,
    }));
  };

  const toggleAssignee = (name) => {
    setFormData((prev) => {
      const exists = prev.assignedEmployees.includes(name);
      return {
        ...prev,
        assignedEmployees: exists
          ? prev.assignedEmployees.filter((n) => n !== name)
          : [...prev.assignedEmployees, name],
      };
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    const finalClientName = isCustomClient
      ? formData.customClientName
      : formData.clientName;
    if (!formData.title.trim()) {
      alert("Please enter a task title.");
      return;
    }
    if (!finalClientName.trim()) {
      alert("Please select or enter a client name.");
      return;
    }
    if (formData.assignedEmployees.length === 0) {
      alert("Please assign at least one person.");
      return;
    }
    if (!formData.date) {
      alert("Please select a schedule date.");
      return;
    }

    const payload = { ...formData, clientName: finalClientName };

    if (editingId) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === editingId
            ? {
                ...payload,
                id: editingId,
                estimatedHours: Number(payload.estimatedHours) || 0,
              }
            : t,
        ),
      );
      alert("Task updated successfully!");
    } else {
      const newId = `SCH-${Date.now().toString().slice(-6)}`;
      setTasks((prev) => [
        ...prev,
        {
          ...payload,
          id: newId,
          estimatedHours: Number(payload.estimatedHours) || 0,
        },
      ]);
      alert("Task scheduled successfully!");
    }

    setIsModalOpen(false);
    setEditingId(null);
    setFormData(emptyForm);
    setPrefillDate(null);
    setIsCustomClient(false);
    setClientSearchQuery("");
  };

  const handleDelete = (id) => {
    if (window.confirm("Delete this scheduled task?")) {
      setTasks((prev) => prev.filter((t) => t.id !== id));
    }
  };

  const handleStatusDrop = (e, newStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("taskId");
    if (!taskId) return;
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)),
    );
  };

  const allowDrop = (e) => e.preventDefault();

  const onDragStart = (e, taskId) => {
    e.dataTransfer.setData("taskId", taskId);
  };

  const selectedPersonTasks =
    employeeFilter !== "All"
      ? filteredTasks
          .filter((t) => t.assignedEmployees.includes(employeeFilter))
          .sort((a, b) => a.date.localeCompare(b.date))
      : [];

  return (
    <div className="p-1 relative">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Service Scheduler
          </h1>
          <p className="text-sm text-gray-500">
            Schedule tasks, assign technicians, and track estimated hours by
            month.
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <div className="flex bg-white border border-gray-300 rounded-lg overflow-hidden">
            <button
              onClick={() => setView("calendar")}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition ${
                view === "calendar"
                  ? "bg-blue-600 text-white"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
              title="Calendar View"
            >
              <Calendar size={16} />
              Calendar
            </button>
            <button
              onClick={() => setView("kanban")}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition ${
                view === "kanban"
                  ? "bg-blue-600 text-white"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
              title="Kanban View"
            >
              <Grid3X3 size={16} />
              Kanban
            </button>
          </div>
          <button
            onClick={() => openCreate(null)}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition shadow"
          >
            <Plus size={18} />
            Schedule Task
          </button>
        </div>
      </div>

      {/* Month nav + filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentDate((d) => subMonths(d, 1))}
            className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600"
            title="Previous month"
          >
            <ChevronLeft size={16} />
          </button>
          <div className="px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-lg text-sm font-semibold text-blue-800 min-w-[160px] text-center">
            {format(currentDate, "MMMM yyyy")}
          </div>
          <button
            onClick={() => setCurrentDate((d) => addMonths(d, 1))}
            className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600"
            title="Next month"
          >
            <ChevronRight size={16} />
          </button>
          <button
            onClick={() => setCurrentDate(today)}
            className="ml-1 px-3 py-2 text-xs font-medium text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50"
          >
            Today
          </button>
        </div>

        <div className="relative flex-1 max-w-md">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search task, client, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={employeeFilter}
            onChange={(e) => setEmployeeFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-gray-700"
          >
            <option value="All">All Persons</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.name}>
                {emp.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-gray-700"
          >
            <option value="All">All Status</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Month stats */}
      {/* <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm">
          <div className="text-xs text-gray-500 flex items-center gap-1">
            <ListChecks size={12} /> Tasks this month
          </div>
          <div className="text-xl font-bold text-gray-800 mt-1">
            {monthStats.total}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm">
          <div className="text-xs text-gray-500 flex items-center gap-1">
            <Clock size={12} /> Est. hours
          </div>
          <div className="text-xl font-bold text-gray-800 mt-1">
            {monthStats.hours}h
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm">
          <div className="text-xs text-gray-500 flex items-center gap-1">
            <Users size={12} /> Persons
          </div>
          <div className="text-xl font-bold text-gray-800 mt-1">
            {employeeFilter === "All"
              ? employees.length
              : 1}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm">
          <div className="text-xs text-gray-500 flex items-center gap-1">
            <AlertCircle size={12} /> Completed
          </div>
          <div className="text-xl font-bold text-green-600 mt-1">
            {monthStats.completed}
            <span className="text-sm font-normal text-gray-400">
              /{monthStats.total}
            </span>
          </div>
        </div>
      </div> */}

      {/* Workload by person */}
      {/* <div className="mb-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-2">
          Person Workload — {format(currentDate, "MMMM yyyy")}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {workload.map((w) => (
            <button
              key={w.id}
              onClick={() =>
                setEmployeeFilter((prev) =>
                  prev === w.name ? "All" : w.name,
                )
              }
              className={`text-left bg-white border rounded-xl p-3 shadow-sm transition hover:shadow ${
                employeeFilter === w.name
                  ? "border-blue-500 ring-1 ring-blue-400"
                  : "border-gray-200"
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center shrink-0">
                  {w.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)}
                </span>
                <span className="text-xs font-semibold text-gray-800 truncate">
                  {w.name}
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-gray-500">
                <span>{w.taskCount} tasks</span>
                <span className="font-semibold text-gray-700">
                  {w.totalHours}h
                </span>
              </div>
              <div className="flex gap-1 mt-1.5">
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-700">
                  {w.pending} pend
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-700">
                  {w.inProgress} wip
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-green-50 text-green-700">
                  {w.completed} done
                </span>
              </div>
            </button>
          ))}
        </div>
      </div> */}

      {/* Person month task list (when filtered) */}
      {employeeFilter !== "All" && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6 overflow-hidden">
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-800">
              {employeeFilter} — Tasks in {format(currentDate, "MMMM yyyy")}
            </h2>
            <span className="text-xs text-gray-500">
              {selectedPersonTasks.length} tasks ·{" "}
              {selectedPersonTasks.reduce(
                (s, t) => s + (Number(t.estimatedHours) || 0),
                0,
              )}
              h total
            </span>
          </div>
          {selectedPersonTasks.length > 0 ? (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gray-100 text-gray-600">
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Task</th>
                  <th className="px-3 py-2">Client</th>
                  <th className="px-3 py-2">Type</th>
                  <th className="px-3 py-2">Est.</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-600">
                {selectedPersonTasks.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="px-3 py-2 whitespace-nowrap font-medium text-gray-800">
                      {t.date}
                    </td>
                    <td className="px-3 py-2 max-w-[200px] truncate" title={t.title}>
                      {t.title}
                    </td>
                    <td className="px-3 py-2 max-w-[140px] truncate" title={t.clientName}>
                      {t.clientName}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      {t.serviceType || "-"}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap font-medium">
                      {t.estimatedHours}h
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                          STATUS_COLORS[t.status] || STATUS_COLORS.Pending
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex justify-center gap-1">
                        <button
                          onClick={() => openEdit(t)}
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                          title="Edit"
                        >
                          <Edit size={13} />
                        </button>
                        <button
                          onClick={() => handleDelete(t.id)}
                          className="p-1 text-red-500 hover:bg-red-50 rounded"
                          title="Delete"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-6 text-center text-sm text-gray-400">
              No tasks scheduled for this person this month.
            </div>
          )}
        </div>
      )}

      {/* Calendar View */}
      {view === "calendar" && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
          <div className="grid grid-cols-7 bg-gray-100 text-xs font-semibold text-gray-600">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div key={d} className="px-2 py-2.5 text-center border-r border-gray-200 last:border-r-0">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {calendarDays.map((day) => {
              const key = iso(day);
              const dayTasks = tasksByDay[key] || [];
              const inMonth = isSameMonth(day, currentDate);
              const isToday = isSameDay(day, today);
              return (
                <div
                  key={key}
                  onClick={() => openCreate(key)}
                  className={`min-h-[110px] border-r border-b border-gray-200 p-1.5 cursor-pointer transition hover:bg-blue-50/40 last:border-r-0 ${
                    !inMonth ? "bg-gray-50/70" : "bg-white"
                  }`}
                  title="Click to schedule a task on this day"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-[11px] font-semibold w-6 h-6 flex items-center justify-center rounded-full ${
                        isToday
                          ? "bg-blue-600 text-white"
                          : inMonth
                            ? "text-gray-700"
                            : "text-gray-400"
                      }`}
                    >
                      {format(day, "d")}
                    </span>
                    {dayTasks.length > 0 && (
                      <span className="text-[9px] text-gray-400 font-medium">
                        {dayTasks.length}
                      </span>
                    )}
                  </div>
                  <div className="space-y-1 overflow-hidden max-h-[80px]">
                    {dayTasks.slice(0, 3).map((t) => (
                      <div
                        key={t.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          openEdit(t);
                        }}
                        className={`text-[9px] leading-tight px-1.5 py-1 rounded border truncate ${
                          STATUS_COLORS[t.status] || STATUS_COLORS.Pending
                        }`}
                        title={`${t.title} (${t.estimatedHours}h)`}
                      >
                        <span className="font-semibold">{t.estimatedHours}h</span>{" "}
                        {t.title}
                      </div>
                    ))}
                    {dayTasks.length > 3 && (
                      <div className="text-[9px] text-blue-600 font-medium px-1">
                        +{dayTasks.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Kanban View */}
      {view === "kanban" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          {KANBAN_COLUMNS.map((col) => {
            const colTasks = filteredTasks.filter(
              (t) => t.status === col.status,
            );
            const colHours = colTasks.reduce(
              (s, t) => s + (Number(t.estimatedHours) || 0),
              0,
            );
            return (
              <div
                key={col.status}
                onDragOver={allowDrop}
                onDrop={(e) => handleStatusDrop(e, col.status)}
                className={`bg-gray-50 rounded-xl border border-gray-200 border-t-4 ${col.accent} flex flex-col min-h-[280px]`}
              >
                <div className="px-3 py-2.5 border-b border-gray-200 flex items-center justify-between bg-white rounded-t-lg">
                  <div>
                    <span className="text-sm font-semibold text-gray-800">
                      {col.status}
                    </span>
                    <span className="ml-2 text-[10px] text-gray-400">
                      {colTasks.length} · {colHours}h
                    </span>
                  </div>
                </div>
                <div className="p-2 space-y-2 flex-1 overflow-y-auto">
                  {colTasks.length > 0 ? (
                    colTasks.map((t) => (
                      <div
                        key={t.id}
                        draggable
                        onDragStart={(e) => onDragStart(e, t.id)}
                        className="bg-white border border-gray-200 rounded-lg p-2.5 shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition"
                      >
                        <div className="flex items-start justify-between gap-1 mb-1">
                          <span className="text-[10px] font-semibold text-blue-600">
                            {t.id}
                          </span>
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 mt-1 ${
                              PRIORITY_DOT[t.priority] || PRIORITY_DOT.Low
                            }`}
                            title={`${t.priority} priority`}
                          />
                        </div>
                        <div
                          className="text-xs font-medium text-gray-800 mb-1 line-clamp-2"
                          title={t.title}
                        >
                          {t.title}
                        </div>
                        <div className="text-[10px] text-gray-500 truncate mb-1.5" title={t.clientName}>
                          {t.clientName}
                        </div>
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="flex items-center gap-1 text-gray-600">
                            <Calendar size={10} />
                            {t.date}
                          </span>
                          <span className="flex items-center gap-1 font-semibold text-gray-700">
                            <Clock size={10} />
                            {t.estimatedHours}h
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {t.assignedEmployees.map((name) => (
                            <span
                              key={name}
                              className="bg-gray-100 border border-gray-200 text-[9px] px-1.5 py-0.5 rounded-full text-gray-600"
                            >
                              {name}
                            </span>
                          ))}
                        </div>
                        <div className="flex justify-end gap-1 mt-2 pt-1.5 border-t border-gray-100">
                          <button
                            onClick={() => openEdit(t)}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                            title="Edit"
                          >
                            <Edit size={12} />
                          </button>
                          <button
                            onClick={() => handleDelete(t.id)}
                            className="p-1 text-red-500 hover:bg-red-50 rounded"
                            title="Delete"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-[11px] text-gray-400 py-6">
                      Drop tasks here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Schedule / Assign Modal */}
      <Modal
        isOpen={isModalOpen}
        title={editingId ? "Edit Scheduled Task" : "Schedule & Assign Task"}
        size="xxl"
        onClose={() => {
          setIsModalOpen(false);
          setEditingId(null);
          setPrefillDate(null);
        }}
      >
        <form onSubmit={handleSave} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Task Title *
              </label>
              <input
                type="text"
                name="title"
                required
                placeholder="e.g. AMC quarterly service visit"
                value={formData.title}
                onChange={handleFormChange}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="relative" ref={dropdownRef}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Client Name / Account Code *
              </label>
              {!isCustomClient ? (
                <div>
                  <div
                    onClick={() =>
                      setIsClientDropdownOpen(!isClientDropdownOpen)
                    }
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm bg-white cursor-pointer flex justify-between items-center focus:ring-2 focus:ring-blue-500"
                  >
                    <span
                      className={
                        formData.clientName
                          ? "text-gray-800 font-medium"
                          : "text-gray-400"
                      }
                    >
                      {formData.clientName || "Select Client..."}
                    </span>
                    <ChevronDown size={16} className="text-gray-400" />
                  </div>

                  {isClientDropdownOpen && (
                    <div className="absolute left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-60 overflow-hidden flex flex-col">
                      <div className="p-2 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
                        <Search size={14} className="text-gray-400" />
                        <input
                          type="text"
                          autoFocus
                          placeholder="Search Name or Code..."
                          value={clientSearchQuery}
                          onChange={(e) => {
                            const val = e.target.value;
                            setClientSearchQuery(val);
                            fetchCustomers(val || "-");
                          }}
                          className="w-full bg-transparent text-xs focus:outline-none"
                        />
                      </div>
                      <div className="overflow-y-auto max-h-48">
                        {loadingClients ? (
                          <div className="p-3 text-xs text-gray-400 text-center">
                            Loading clients...
                          </div>
                        ) : clientsList.length > 0 ? (
                          clientsList.map((client, index) => {
                            const fullLabel = `${client.name} (${client.accountCode})`;
                            return (
                              <div
                                key={index}
                                onClick={() => {
                                  setFormData((prev) => ({
                                    ...prev,
                                    clientName: fullLabel,
                                    customClientName: client.accountCode,
                                  }));
                                  setIsClientDropdownOpen(false);
                                  setClientSearchQuery("");
                                }}
                                className="p-2.5 text-xs hover:bg-blue-50 cursor-pointer flex justify-between items-center border-b border-gray-50 last:border-0"
                              >
                                <span className="font-medium text-gray-800">
                                  {client.name}
                                </span>
                                <span className="text-gray-400 font-mono text-[11px] bg-gray-100 px-1.5 py-0.5 rounded">
                                  {client.accountCode}
                                </span>
                              </div>
                            );
                          })
                        ) : (
                          <div className="p-3 text-xs text-gray-400 text-center">
                            No clients match your search.
                          </div>
                        )}
                        <div
                          onClick={() => {
                            setIsCustomClient(true);
                            setIsClientDropdownOpen(false);
                            setClientSearchQuery("");
                            setFormData((prev) => ({
                              ...prev,
                              clientName: "",
                              customClientName: "",
                            }));
                          }}
                          className="p-2.5 text-xs text-blue-600 hover:bg-blue-50 cursor-pointer font-medium border-t border-gray-100"
                        >
                          + Add Custom / Unlisted Client
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    name="customClientName"
                    required
                    placeholder="Enter Name & Code"
                    value={formData.customClientName}
                    onChange={handleFormChange}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setIsCustomClient(false)}
                    className="px-2 py-1 text-xs text-gray-500 hover:text-gray-700 underline shrink-0"
                  >
                    Search List
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Service Type
              </label>
              <div className="flex gap-2">
                <select
                  name="serviceType"
                  value={formData.serviceType}
                  onChange={handleFormChange}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="">Select Service Type</option>
                  {serviceTypes.map((st, i) => (
                    <option key={i} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setIsAddServiceTypeOpen(true)}
                  className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition flex items-center gap-1 shrink-0"
                  title="Add New Service Type"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Schedule Date *
              </label>
              <input
                type="date"
                name="date"
                required
                value={formData.date}
                onChange={handleFormChange}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {prefillDate && (
                <p className="text-[11px] text-blue-600 mt-1">
                  Prefilled from calendar day {prefillDate}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estimated Time (hours) *
              </label>
              <input
                type="number"
                name="estimatedHours"
                min="0.5"
                step="0.5"
                required
                value={formData.estimatedHours}
                onChange={handleFormChange}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleFormChange}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Priority
              </label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleFormChange}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Assign Person(s) *
            </label>
            <div className="flex flex-wrap gap-2 p-3 bg-gray-50 border border-gray-200 rounded-lg">
              {loadingEmployees ? (
                <span className="text-xs text-gray-400">
                  Loading employees...
                </span>
              ) : employees.length > 0 ? (
                employees.map((emp) => {
                  const isSelected = formData.assignedEmployees.includes(
                    emp.name,
                  );
                  return (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() => toggleAssignee(emp.name)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                        isSelected
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                      }`}
                    >
                      {isSelected && <Users size={12} />}
                      {emp.name}
                    </button>
                  );
                })
              ) : (
                <span className="text-xs text-gray-400">
                  No employees found.
                </span>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              name="notes"
              rows="2"
              placeholder="Additional notes for the assignees..."
              value={formData.notes}
              onChange={handleFormChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                setEditingId(null);
                setPrefillDate(null);
                setIsCustomClient(false);
                setClientSearchQuery("");
              }}
              className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition shadow"
            >
              {editingId ? "Update Task" : "Schedule Task"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add New Service Type Modal */}
      {isAddServiceTypeOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-gray-200 bg-gray-50">
              <h2 className="text-base font-bold text-gray-800">
                Add New Service Type
              </h2>
              <button
                onClick={() => {
                  setIsAddServiceTypeOpen(false);
                  setNewServiceTypeName("");
                }}
                className="text-gray-400 hover:text-gray-600 transition"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Service Type Name *
                </label>
                <input
                  type="text"
                  autoFocus
                  placeholder="e.g. Installation"
                  value={newServiceTypeName}
                  onChange={(e) => setNewServiceTypeName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddServiceType();
                  }}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddServiceTypeOpen(false);
                    setNewServiceTypeName("");
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddServiceType}
                  disabled={savingServiceType || !newServiceTypeName.trim()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {savingServiceType ? "Saving..." : "Add Service Type"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServiceScheduler;
