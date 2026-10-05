import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { PDFViewer } from "@react-pdf/renderer";
import {
  Search,
  Plus,
  X,
  Edit,
  Printer,
  Check,
  ChevronDown,
  Users,
  Upload,
  ClipboardList,
  Trash2,
  Receipt,
  Grid3X3,
  List,
  Building2,
  MapPin,
  UserCheck,
  Database,
  CalendarClock,
  Loader2,
} from "lucide-react";
import useApi from "../../hooks/useApi";
import SalesPersonRequirementPDF from "./SalesPersonRequirementPDF";
import Modal from "../common/CommonModal";

const DEFAULT_MODULE_OPTIONS = [
  "Sales Invoice",
  "Quotation",
  "Sales Order",
  "Purchase Invoice",
  "Purchase Order",
  "Inventory",
  "Accounting",
  "Payroll",
  "CRM",
  "POS",
  "Warehouse",
  "Fixed Assets",
];

const PRODUCT_OPTIONS = [
  { key: "mobileApp", label: "Mobile App" },
  { key: "bondtime", label: "Bondtime" },
  { key: "topline", label: "Topline" },
  { key: "salesdoodWeb", label: "Salesdood Web" },
];

const SERVICE_CATEGORIES = ["Software", "Hardware"];

const STATUSES = ["Pending", "In Progress", "Completed", "On Hold"];

const STATUS_COLORS = {
  Pending: "bg-amber-100 text-amber-800 border-amber-300",
  "In Progress": "bg-blue-100 text-blue-800 border-blue-300",
  Completed: "bg-green-100 text-green-800 border-green-300",
  "On Hold": "bg-gray-100 text-gray-700 border-gray-300",
};

const KANBAN_COLUMNS = [
  { status: "Pending", accent: "border-t-amber-500" },
  { status: "In Progress", accent: "border-t-blue-500" },
  { status: "Completed", accent: "border-t-green-500" },
  { status: "On Hold", accent: "border-t-gray-400" },
];

const EINVOICE_RATE_CURRENCIES = ["Fils", "Dirhams"];

const getServiceEndpoint = (category) =>
  category === "Software"
    ? "SOFTWARESERVICES"
    : category === "Hardware"
      ? "HARDWARESERVICES"
      : "SERVICES";

const PRODUCT_KEYS = PRODUCT_OPTIONS.map((p) => p.key);

const toDateInput = (value) => (value ? String(value).split("T")[0] : "");

const mapApiRecord = (item) => {
  const sr = item?.SalesRequest || item || {};
  const requirements = (item?.Requirements || []).map((r) => ({
    module: r.Module || "",
    description: r.Description || "",
  }));
  const assignedEmployees = (item?.Employees || [])
    .map((e) => (e.EmployeeName || "").trim())
    .filter(Boolean);
  const modulesAgreed = (item?.Modules || [])
    .map((m) => (m.ModuleName || "").trim())
    .filter(Boolean);
  const productsCommitted = PRODUCT_KEYS.reduce((acc, key) => {
    acc[key] = { committed: false, description: "" };
    return acc;
  }, {});
  (item?.Products || []).forEach((p) => {
    const key = (p.ProductName || "").trim();
    if (key) {
      productsCommitted[key] = {
        committed: !!p.Committed,
        description: p.Description || "",
      };
    }
  });

  return {
    id: sr.ID ?? "",
    requestId: sr.RequestID ?? "",
    clientName: sr.ClientName || "",
    customClientName: sr.CustomClientName || "",
    contactPerson: sr.ContactPerson || "",
    contactPhone: sr.ContactPhone || "",
    serviceType: sr.ServiceType || "",
    serviceCategory: sr.ServiceCategory || "",
    branchCount: sr.BranchCount ?? "",
    locationCount: sr.LocationCount ?? "",
    usersCount: sr.UsersCount ?? "",
    hasNewRequirements: !!sr.HasNewRequirements,
    dataTransfer: sr.DataTransfer || "No",
    dataTransferOldSoftware: sr.DataTransferOldSoftware || "",
    dataTransferVolume: sr.DataTransferVolume || "",
    eInvoiceAgreedRate: sr.EInvoiceAgreedRate ?? "",
    eInvoiceRateCurrency: sr.EInvoiceRateCurrency || "Fils",
    eInvoiceCount: sr.EInvoiceCount ?? "",
    eInvoiceDescription: sr.EInvoiceDescription || "",
    estimatedLiveDate: toDateInput(sr.EstimatedLiveDate),
    details: sr.Details || "",
    nextScheduleDate: toDateInput(sr.NextScheduleDate),
    status: sr.Status || "Pending",
    createdDate: sr.CreatedDate || "",
    requirements,
    assignedEmployees,
    modulesAgreed,
    productsCommitted,
  };
};

const initialFormState = {
  clientName: "",
  customClientName: "",
  contactPerson: "",
  contactPhone: "",
  serviceType: "",
  serviceCategory: "",
  branchCount: "",
  locationCount: "",
  usersCount: "",
  requirements: [{ module: "", description: "" }],
  hasNewRequirements: false,
  dataTransfer: "No",
  dataTransferOldSoftware: "",
  dataTransferVolume: "",
  eInvoiceAgreedRate: "",
  eInvoiceRateCurrency: "Fils",
  eInvoiceCount: "",
  eInvoiceDescription: "",
  estimatedLiveDate: "",
  assignedEmployees: [],
  details: "",
  nextScheduleDate: "",
  status: "Pending",
  modulesAgreed: [],
  productsCommitted: {
    mobileApp: { committed: false, description: "" },
    bondtime: { committed: false, description: "" },
    topline: { committed: false, description: "" },
    salesdoodWeb: { committed: false, description: "" },
  },
};

const SalesPersonRequirement = () => {
  const COMPANY_CODE = localStorage.getItem("companyCode") || "-";
  const DEPARTMENT =
    localStorage.getItem("currentSelectedDepartment") || "MAIN";

  const API_PATHS = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : [];
  const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";

  const API_PATHS_DATA = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : [];
  const REPORT_HEADER_IMAGE = API_PATHS_DATA[0]?.REP_HEADER || "";

  const { request } = useApi();

  // --- Data states ---
  const [requirements, setRequirements] = useState([]);
  const [loadingRequirements, setLoadingRequirements] = useState(false);
  const [loadingEdit, setLoadingEdit] = useState(false);

  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);

  const [serviceTypes, setServiceTypes] = useState([]);
  const [loadingServiceTypes, setLoadingServiceTypes] = useState(false);

  const [moduleOptions, setModuleOptions] = useState([]);
  const [loadingModules, setLoadingModules] = useState(false);
  const [customModules, setCustomModules] = useState([]);
  const [isAddModuleOpen, setIsAddModuleOpen] = useState(false);
  const [newModuleName, setNewModuleName] = useState("");
  const [addModuleTarget, setAddModuleTarget] = useState(null);

  const [clientsList, setClientsList] = useState([]);
  const [loadingClients, setLoadingClients] = useState(false);

  // --- UI states ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [savingRequirement, setSavingRequirement] = useState(false);
  const [printRecord, setPrintRecord] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [view, setView] = useState("kanban");
  const [statusUpdatingId, setStatusUpdatingId] = useState(null);

  const [newEmpName, setNewEmpName] = useState("");
  const [showAddEmp, setShowAddEmp] = useState(false);

  const [isAddServiceTypeOpen, setIsAddServiceTypeOpen] = useState(false);
  const [newServiceTypeName, setNewServiceTypeName] = useState("");
  const [savingServiceType, setSavingServiceType] = useState(false);

  const [isCustomClient, setIsCustomClient] = useState(false);
  const [clientSearchQuery, setClientSearchQuery] = useState("");
  const [isClientDropdownOpen, setIsClientDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const [formData, setFormData] = useState(initialFormState);

  // --- Fetch Customers from API ---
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
    [BASE_URL, COMPANY_CODE, DEPARTMENT],
  );

  // --- Fetch Employees from API ---
  const fetchEmployees = useCallback(async () => {
    setLoadingEmployees(true);
    try {
      const url = `${BASE_URL}/api/PersonalInfoList/${COMPANY_CODE}/ALL/YES/ALL/ALL/ALL/ALL`;
      const response = await request({ url, method: "GET" });
      if (Array.isArray(response)) {
        const empList = response
          .map((emp) => (emp.Name || "").trim())
          .filter((n) => n !== "");
        setEmployees(empList);
      }
    } catch (err) {
      console.error("Failed to fetch employees", err);
      setEmployees([]);
    } finally {
      setLoadingEmployees(false);
    }
  }, [BASE_URL, COMPANY_CODE]);

  // --- Fetch Service Types from API ---
  const fetchServiceTypes = useCallback(
    async (category = "") => {
      setLoadingServiceTypes(true);
      try {
        const endpoint = getServiceEndpoint(category);
        const url = `${BASE_URL}/api/MASTERLIST/${COMPANY_CODE}/${endpoint}/-`;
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
      } finally {
        setLoadingServiceTypes(false);
      }
    },
    [BASE_URL, COMPANY_CODE],
  );

  // --- Fetch Modules (master list) ---
  const fetchModules = useCallback(async () => {
    setLoadingModules(true);
    try {
      const url = `${BASE_URL}/api/MASTERLIST/${COMPANY_CODE}/MODULES/-`;
      const response = await request({ url, method: "GET" });
      if (Array.isArray(response)) {
        const names = response
          .map((item) =>
            (item.Description || item.Name || item.MODULEID || "").trim(),
          )
          .filter((n) => n !== "");
        setModuleOptions(Array.from(new Set(names)));
      }
    } catch (err) {
      console.error("Failed to fetch modules", err);
      setModuleOptions([]);
    } finally {
      setLoadingModules(false);
    }
  }, [BASE_URL, COMPANY_CODE]);

  const fetchRequirements = useCallback(
    async (search = "-", status = "All") => {
      setLoadingRequirements(true);
      try {
        const year = new Date().getFullYear();
        const freeText = search.trim() ? encodeURIComponent(search.trim()) : "-";
        const statusParam =
          status && status !== "All"
            ? encodeURIComponent(status.toUpperCase())
            : "-";
        const url = `${BASE_URL}/api/CRMTaskMainListFilter/${COMPANY_CODE}/SALESREQUESTLIST/-/-/-/-/${DEPARTMENT}/${year}-01-01/${year}-12-31/${freeText}/-/${statusParam}`;
        const response = await request({ url, method: "GET" });
        const items = Array.isArray(response)
          ? response
          : response
            ? [response]
            : [];
        setRequirements(items.map(mapApiRecord));
      } catch (err) {
        console.error("Failed to fetch sales requests", err);
      } finally {
        setLoadingRequirements(false);
      }
    },
    [BASE_URL, COMPANY_CODE, DEPARTMENT],
  );

  // --- Fetch single Sales Request (for edit / print) ---
  const fetchRequirementById = useCallback(
    async (id) => {
      const url = `${BASE_URL}/api/CRMTaskMainListFilter/${COMPANY_CODE}/SALESREQUEST/-/-/-/${id}/${DEPARTMENT}/1900-01-01/1900-01-01/-/-/-`;
      const response = await request({ url, method: "GET" });
      const item = Array.isArray(response) ? response[0] : response;
      return item ? mapApiRecord(item) : null;
    },
    [BASE_URL, COMPANY_CODE, DEPARTMENT],
  );

  // --- Fetch employee schedule conflicts from API ---
  // URL: .../EMPLOYEESCHEDULE/{empName}/-/-/-/{dept}/{date}/1900-01-01/-/-/-
  const fetchEmployeeSchedule = useCallback(
    async (empName, date) => {
      if (!empName || !date) return [];
      const url = `${BASE_URL}/api/CRMTaskMainListFilter/${COMPANY_CODE}/EMPLOYEESCHEDULE/${encodeURIComponent(
        empName,
      )}/-/-/-/${DEPARTMENT}/${date}/1900-01-01/-/-/-`;
      const response = await request({ url, method: "GET" });
      const items = Array.isArray(response)
        ? response
        : response
          ? [response]
          : [];
      return items.filter((item) => {
        if (!item) return false;
        // Ignore the record currently being edited
        if (
          editingId &&
          String(item.TaskID || "") === String(editingId)
        ) {
          return false;
        }
        // Keep only entries scheduled on the checked date
        return (
          !item.NextScheduleDate ||
          toDateInput(item.NextScheduleDate) === date
        );
      });
    },
    [BASE_URL, COMPANY_CODE, DEPARTMENT, editingId],
  );

  // --- Effects ---
  useEffect(() => {
    fetchCustomers();
    fetchEmployees();
    fetchServiceTypes(formData.serviceCategory);
    fetchModules();
  }, []);

  // Refetch list whenever status filter or free-text search changes (debounced)
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRequirements(searchTerm, filterStatus);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm, filterStatus, fetchRequirements]);

  useEffect(() => {
    if (formData.serviceCategory) {
      fetchServiceTypes(formData.serviceCategory);
    }
  }, [formData.serviceCategory]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsClientDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "salesperson_custom_modules",
      JSON.stringify(customModules),
    );
  }, [customModules]);

  // Master list of modules (API-driven with fallback), merged with user-added ones
  const baseModules =
    moduleOptions.length > 0 ? moduleOptions : DEFAULT_MODULE_OPTIONS;
  const allModuleOptions = Array.from(
    new Set([...baseModules, ...customModules].filter(Boolean)),
  );

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => {
      const updated = {
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      };
      if (name === "serviceCategory") {
        updated.serviceType = "";
      }
      return updated;
    });
    if (name === "nextScheduleDate" && value) {
      checkSchedulesForEmployees(formData.assignedEmployees, value);
    }
  };

  // Check selected employees against the EMPLOYEESCHEDULE API
  const checkSchedulesForEmployees = async (empNames, scheduleDate) => {
    if (!scheduleDate || !empNames?.length) return;
    try {
      const conflicts = [];
      for (const emp of empNames) {
        const items = await fetchEmployeeSchedule(emp, scheduleDate);
        if (items.length > 0) {
          const first = items[0];
          conflicts.push(
            `${emp} (Client: ${first.ClientName || "-"}, ID: ${first.TaskID || first.RequestID || "-"})`,
          );
        }
      }
      if (conflicts.length > 0) {
        alert(
          `The following employees already have a schedule on ${scheduleDate}:\n${conflicts.join("\n")}`,
        );
      }
    } catch (err) {
      console.error("Failed to check employee schedules", err);
    }
  };

  const checkEmployeeScheduleConflict = async (empName, scheduleDate) => {
    if (!scheduleDate) return null;
    try {
      const items = await fetchEmployeeSchedule(empName, scheduleDate);
      return items.length > 0 ? items[0] : null;
    } catch (err) {
      console.error("Failed to check employee schedule", err);
      return null;
    }
  };

  const handleEmployeeToggle = async (empName) => {
    const exists = formData.assignedEmployees.includes(empName);
    const nextAssigned = exists
      ? formData.assignedEmployees.filter((e) => e !== empName)
      : [...formData.assignedEmployees, empName];
    setFormData((prev) => ({ ...prev, assignedEmployees: nextAssigned }));

    if (!exists && formData.nextScheduleDate) {
      const conflict = await checkEmployeeScheduleConflict(
        empName,
        formData.nextScheduleDate,
      );
      if (conflict) {
        alert(
          `${empName} already has a schedule on ${formData.nextScheduleDate} (Client: ${conflict.ClientName || "-"}, ID: ${conflict.TaskID || conflict.RequestID || "-"}).`,
        );
      }
    }
  };

  const handleAddRequirement = () => {
    setFormData((prev) => ({
      ...prev,
      requirements: [...prev.requirements, { module: "", description: "" }],
    }));
  };

  const handleModuleAgreedToggle = (module) => {
    setFormData((prev) => {
      const exists = prev.modulesAgreed.includes(module);
      return {
        ...prev,
        modulesAgreed: exists
          ? prev.modulesAgreed.filter((m) => m !== module)
          : [...prev.modulesAgreed, module],
      };
    });
  };

  const handleProductCommittedChange = (productKey, field, value) => {
    setFormData((prev) => ({
      ...prev,
      productsCommitted: {
        ...prev.productsCommitted,
        [productKey]: {
          ...prev.productsCommitted[productKey],
          [field]: value,
        },
      },
    }));
  };

  const handleRemoveRequirement = (index) => {
    setFormData((prev) => ({
      ...prev,
      requirements: prev.requirements.filter((_, i) => i !== index),
    }));
  };

  const handleRequirementChange = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      requirements: prev.requirements.map((r, i) =>
        i === index ? { ...r, [field]: value } : r,
      ),
    }));
  };

  const getServiceEndpoint = (category = formData.serviceCategory) =>
    category === "Software"
      ? "SOFTWARESERVICES"
      : category === "Hardware"
        ? "HARDWARESERVICES"
        : "SERVICES";

  const handleAddServiceType = async () => {
    const name = newServiceTypeName.trim();
    if (!name) return;
    if (!formData.serviceCategory) {
      alert("Please select a service category first.");
      return;
    }
    if (serviceTypes.some((st) => st.toLowerCase() === name.toLowerCase())) {
      alert("Service type already exists.");
      return;
    }
    setSavingServiceType(true);
    try {
      const randomId = crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).substring(2);
      const endpoint = getServiceEndpoint(formData.serviceCategory);
      const url = `${BASE_URL}/api/MasterReg/ENTRY/${COMPANY_CODE}/${endpoint}/${encodeURIComponent(
        name,
      )}/${randomId}`;
      await request({ url, method: "POST" });
      setNewServiceTypeName("");
      setIsAddServiceTypeOpen(false);
      await fetchServiceTypes(formData.serviceCategory);
      setFormData((prev) => ({ ...prev, serviceType: name }));
    } catch (err) {
      console.error("Failed to add service type", err);
      alert("Failed to add service type. Please try again.");
    } finally {
      setSavingServiceType(false);
    }
  };

  const handleAddEmployee = () => {
    if (!newEmpName.trim()) return;
    if (employees.includes(newEmpName.trim())) {
      alert("Employee already exists.");
      return;
    }
    setEmployees((prev) => [...prev, newEmpName.trim()]);
    setNewEmpName("");
    setShowAddEmp(false);
  };

  const handleOpenAddModule = (target) => {
    setAddModuleTarget(target);
    setNewModuleName("");
    setIsAddModuleOpen(true);
  };

  const handleAddModule = () => {
    const name = newModuleName.trim();
    if (!name) return;
    const exists = allModuleOptions.some(
      (m) => m.toLowerCase() === name.toLowerCase(),
    );
    if (exists) {
      alert("Module already exists in the list.");
      return;
    }
    setCustomModules((prev) => [...prev, name]);
    if (typeof addModuleTarget === "number") {
      handleRequirementChange(addModuleTarget, "module", name);
    } else if (addModuleTarget === "agreed") {
      setFormData((prev) => ({
        ...prev,
        modulesAgreed: prev.modulesAgreed.includes(name)
          ? prev.modulesAgreed
          : [...prev.modulesAgreed, name],
      }));
    }
    setNewModuleName("");
    setIsAddModuleOpen(false);
    setAddModuleTarget(null);
  };

  const handleRemoveEmployee = (name) => {
    setEmployees((prev) => prev.filter((e) => e !== name));
  };

  const handleOpenCreateModal = () => {
    setEditingId(null);
    setFormData(initialFormState);
    setIsCustomClient(false);
    setIsModalOpen(true);
  };

  const handleEdit = async (record) => {
    setEditingId(record.id);
    setLoadingEdit(true);
    setIsModalOpen(true);
    setFormData(initialFormState);
    try {
      const fresh = await fetchRequirementById(record.id);
      const data = fresh || record;
      const recordModules = [
        ...(data.requirements || []).map((r) => r.module),
        ...(data.modulesAgreed || []),
      ].filter(Boolean);
      const missingModules = recordModules.filter(
        (m) => !allModuleOptions.some((o) => o.toLowerCase() === m.toLowerCase()),
      );
      if (missingModules.length > 0) {
        setModuleOptions((prev) => [
          ...(prev.length > 0 ? prev : DEFAULT_MODULE_OPTIONS),
          ...missingModules,
        ]);
      }
      setFormData({
        ...data,
        assignedEmployees: data.assignedEmployees || [],
        requirements:
          data.requirements && data.requirements.length > 0
            ? data.requirements
            : [{ module: "", description: "" }],
        hasNewRequirements: data.hasNewRequirements || false,
        serviceCategory: data.serviceCategory || "",
        eInvoiceAgreedRate: data.eInvoiceAgreedRate ?? "",
        eInvoiceRateCurrency: data.eInvoiceRateCurrency || "Fils",
        eInvoiceCount: data.eInvoiceCount ?? "",
        eInvoiceDescription: data.eInvoiceDescription ?? "",
        modulesAgreed: data.modulesAgreed || [],
        productsCommitted: data.productsCommitted || {
          mobileApp: { committed: false, description: "" },
          bondtime: { committed: false, description: "" },
          topline: { committed: false, description: "" },
          salesdoodWeb: { committed: false, description: "" },
        },
      });
    } catch (err) {
      console.error("Failed to fetch sales request for edit", err);
      alert("Failed to load record for editing. Please try again.");
      setIsModalOpen(false);
    } finally {
      setLoadingEdit(false);
    }
  };

  const handlePrint = async (record) => {
    setPrintRecord(record);
    try {
      const fresh = await fetchRequirementById(record.id);
      if (fresh) setPrintRecord(fresh);
    } catch (err) {
      console.error("Failed to fetch sales request for print", err);
    }
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this requirement?")) {
      setRequirements((prev) => prev.filter((r) => r.id !== id));
    }
  };

  const allowDrop = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const onDragStart = (e, recordId) => {
    e.dataTransfer.setData("recordId", recordId);
    e.dataTransfer.effectAllowed = "move";
  };

  // Drag a card into another status column -> persist the new status via API
  const handleStatusDrop = async (e, newStatus) => {
    e.preventDefault();
    const recordId = e.dataTransfer.getData("recordId");
    if (!recordId) return;

    const existing = requirements.find(
      (r) => String(r.id) === String(recordId),
    );
    if (!existing || existing.status === newStatus) return;

    setStatusUpdatingId(recordId);
    try {
      const fresh = await fetchRequirementById(recordId);
      const record = { ...(fresh || existing), status: newStatus };
      const response = await request({
        url: `${BASE_URL}/api/SalesRequest`,
        method: "POST",
        data: buildRequirementPayload(record, record.id),
        headers: { "Content-Type": "application/json" },
      });

      if (response?.result !== "Saved") {
        throw new Error(response?.result || "Status update failed");
      }

      setRequirements((prev) =>
        prev.map((r) =>
          String(r.id) === String(recordId) ? { ...r, status: newStatus } : r,
        ),
      );
      await fetchRequirements(searchTerm, filterStatus);
    } catch (err) {
      console.error("Failed to update requirement status", err);
      alert(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to update status. Please try again.",
      );
      await fetchRequirements(searchTerm, filterStatus);
    } finally {
      setStatusUpdatingId(null);
    }
  };

  const buildRequirementPayload = (record, recordId = editingId) => ({
    cmpcode: COMPANY_CODE,
    mode: "SAVE",
    clientName: record.clientName,
    customClientName: record.customClientName,
    contactPerson: record.contactPerson,
    contactPhone: record.contactPhone,
    serviceType: record.serviceType,
    serviceCategory: record.serviceCategory,
    branchCount: record.branchCount,
    locationCount: record.locationCount,
    usersCount: record.usersCount,
    requirements: (record.requirements || [])
      .filter((r) => r.module || r.description)
      .map((r) => ({ module: r.module, description: r.description })),
    hasNewRequirements: record.hasNewRequirements,
    dataTransfer: record.dataTransfer,
    dataTransferOldSoftware: record.dataTransferOldSoftware,
    dataTransferVolume: record.dataTransferVolume,
    eInvoiceAgreedRate: record.eInvoiceAgreedRate,
    eInvoiceRateCurrency: record.eInvoiceRateCurrency || "Fils",
    eInvoiceCount: record.eInvoiceCount,
    eInvoiceDescription: record.eInvoiceDescription,
    estimatedLiveDate: record.estimatedLiveDate,
    assignedEmployees: record.assignedEmployees,
    details: record.details,
    nextScheduleDate: record.nextScheduleDate,
    status: record.status,
    modulesAgreed: record.modulesAgreed,
    productsCommitted: record.productsCommitted,
    id: recordId || "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const finalClientName = isCustomClient
      ? formData.customClientName
      : formData.clientName;

    if (!finalClientName.trim()) {
      alert("Please select or enter a client name.");
      return;
    }

    if (formData.assignedEmployees.length === 0) {
      alert("Please select at least one assigned person.");
      return;
    }

    const record = {
      ...formData,
      clientName: finalClientName,
    };

    setSavingRequirement(true);
    try {
      const url = `${BASE_URL}/api/SalesRequest`;
      const response = await request({
        url,
        method: "POST",
        data: buildRequirementPayload(record),
        headers: { "Content-Type": "application/json" },
      });

      if (response?.result !== "Saved") {
        throw new Error(response?.result || "Save failed");
      }

      const savedId = response?.id || editingId;

      console.log("SalesRequest saved:", response);
      alert(`Requirement saved successfully! (${savedId})`);

      setIsModalOpen(false);
      setEditingId(null);
      setFormData(initialFormState);
      setIsCustomClient(false);
      setClientSearchQuery("");
      await fetchRequirements(searchTerm, filterStatus);
    } catch (err) {
      console.error("Failed to save requirement:", err);
      alert(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to save requirement. Please try again.",
      );
    } finally {
      setSavingRequirement(false);
    }
  };

  // --- Filtered clients from API ---
  const filteredClients = clientsList.filter(
    (c) =>
      c.name.toLowerCase().includes(clientSearchQuery.toLowerCase()) ||
      c.accountCode.toLowerCase().includes(clientSearchQuery.toLowerCase()),
  );

  // Server-side filtering (status + free text) applied in fetchRequirements
  const filteredRequirements = requirements;

  // Records grouped by status for the kanban columns
  const requirementsByStatus = useMemo(() => {
    const grouped = {};
    KANBAN_COLUMNS.forEach((col) => {
      grouped[col.status] = [];
    });
    filteredRequirements.forEach((record) => {
      const key = STATUSES.includes(record.status)
        ? record.status
        : "Pending";
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(record);
    });
    return grouped;
  }, [filteredRequirements]);

  return (
    <div className="p-4 relative">
      <div className="">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Salesperson Requirements
            </h1>
            <p className="text-sm text-gray-500">
              Track client requirements, customizations, data transfer, and
              implementation details.
            </p>
          </div>
          <div className="flex gap-2 flex-wrap items-center">
            <div className="flex bg-white border border-gray-300 rounded-lg overflow-hidden">
              <button
                onClick={() => setView("list")}
                className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition ${
                  view === "list"
                    ? "bg-blue-600 text-white"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
                title="List View"
              >
                <List size={16} />
                List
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
              onClick={handleOpenCreateModal}
              className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition shadow"
            >
              <Plus size={18} />
              Log New Requirement
            </button>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search by Client Name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-3 items-center">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-gray-700"
            >
              <option value="All">All Status</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              onClick={() => setShowAddEmp(true)}
              className="flex items-center gap-1 px-3 py-2 text-sm text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50 transition"
            >
              <Users size={14} />
              Manage Team
            </button>
          </div>
        </div>

        {/* Kanban Board View */}
        {view === "kanban" && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {KANBAN_COLUMNS.map((col) => {
              const colRecords = requirementsByStatus[col.status] || [];
              return (
                <div
                  key={col.status}
                  onDragOver={allowDrop}
                  onDrop={(e) => handleStatusDrop(e, col.status)}
                  className={`bg-gray-50 rounded-xl border border-gray-200 border-t-4 ${col.accent} flex flex-col min-h-[320px] max-h-[calc(100vh-300px)]`}
                >
                  <div className="px-3 py-2.5 border-b border-gray-200 flex items-center justify-between bg-white rounded-t-lg">
                    <span
                      className={`text-sm font-semibold px-2 py-0.5 rounded-full border ${
                        STATUS_COLORS[col.status] || STATUS_COLORS.Pending
                      }`}
                    >
                      {col.status}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {colRecords.length} record{colRecords.length === 1 ? "" : "s"}
                    </span>
                  </div>
                  <div className="p-2 space-y-2 flex-1 overflow-y-auto">
                    {colRecords.length > 0 ? (
                      colRecords.map((record) => (
                        <div
                          key={record.id}
                          draggable={statusUpdatingId !== record.id}
                          onDragStart={(e) => onDragStart(e, record.id)}
                          className={`bg-white border border-gray-200 rounded-lg p-2.5 shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition ${
                            statusUpdatingId === record.id
                              ? "opacity-60 cursor-wait"
                              : ""
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1 mb-1">
                            <span className="text-[10px] font-semibold text-blue-600">
                              {record.id}
                            </span>
                            {statusUpdatingId === record.id ? (
                              <span className="flex items-center gap-1 text-[9px] text-blue-600 font-medium">
                                <Loader2 size={10} className="animate-spin" />
                                Updating
                              </span>
                            ) : (
                              <span
                                className={`px-1.5 py-0.5 rounded-full text-[9px] font-medium border whitespace-nowrap ${
                                  STATUS_COLORS[record.status] ||
                                  STATUS_COLORS.Pending
                                }`}
                              >
                                {record.status}
                              </span>
                            )}
                          </div>

                          <div
                            className="text-xs font-medium text-gray-800 mb-1 line-clamp-2"
                            title={record.clientName}
                          >
                            {record.clientName}
                          </div>
                          <div
                            className="text-[10px] text-gray-500 truncate mb-1.5"
                            title={record.serviceType || ""}
                          >
                            {record.serviceType || "-"}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-[10px] text-gray-600 mb-1.5">
                            <span className="flex items-center gap-0.5">
                              <Building2 size={10} />
                              {record.branchCount || 0} Br
                            </span>
                            <span className="flex items-center gap-0.5">
                              <MapPin size={10} />
                              {record.locationCount || 0} Loc
                            </span>
                            <span className="flex items-center gap-0.5">
                              <UserCheck size={10} />
                              {record.usersCount || 0} Users
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-[10px] mb-1.5">
                            <span
                              className={`px-1.5 py-0.5 rounded-full font-medium ${
                                record.dataTransfer === "Yes"
                                  ? "bg-purple-100 text-purple-700"
                                  : "bg-gray-100 text-gray-600"
                              }`}
                              title="Data Transfer"
                            >
                              <Database size={9} className="inline mr-0.5" />
                              {record.dataTransfer || "No"}
                            </span>
                            <span className="flex items-center gap-0.5 text-gray-500">
                              <CalendarClock size={10} />
                              {record.estimatedLiveDate || "-"}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1">
                            {record.assignedEmployees &&
                            record.assignedEmployees.length > 0 ? (
                              <>
                                {record.assignedEmployees
                                  .slice(0, 3)
                                  .map((emp, i) => (
                                    <span
                                      key={`${emp}-${i}`}
                                      className="bg-gray-100 border border-gray-200 text-gray-700 text-[9px] px-1.5 py-0.5 rounded-full"
                                    >
                                      {emp}
                                    </span>
                                  ))}
                                {record.assignedEmployees.length > 3 && (
                                  <span className="text-blue-600 text-[9px] font-medium">
                                    +{record.assignedEmployees.length - 3} more
                                  </span>
                                )}
                              </>
                            ) : (
                              <span className="text-gray-400 text-[9px]">
                                Unassigned
                              </span>
                            )}
                          </div>

                          <div className="flex justify-end gap-1 mt-2 pt-1.5 border-t border-gray-100">
                            <button
                              onClick={() => handleEdit(record)}
                              className="p-1 text-blue-600 hover:bg-blue-50 rounded transition"
                              title="Edit Entry"
                            >
                              <Edit size={12} />
                            </button>
                            <button
                              onClick={() => handlePrint(record)}
                              className="p-1 text-gray-600 hover:bg-gray-100 rounded transition"
                              title="Print Preview"
                            >
                              <Printer size={12} />
                            </button>
                            <button
                              onClick={() => handleDelete(record.id)}
                              className="p-1 text-red-500 hover:bg-red-50 rounded transition"
                              title="Delete Entry"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : loadingRequirements ? (
                      <div className="text-center text-[11px] text-gray-400 py-6">
                        Loading requirements...
                      </div>
                    ) : (
                      <div className="text-center text-[11px] text-gray-400 py-6">
                        Drop requirements here
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Table List View */}
        {view === "list" && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="bg-gray-100 text-gray-700 text-xs font-semibold border-b border-gray-200">
                  <th className="px-3 py-2.5 whitespace-nowrap">ID</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Client</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">
                    Service Type
                  </th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Branches</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Locations</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Users</th>
                  <th className="px-3 py-2.5 whitespace-nowrap max-w-[180px]">
                    Assigned To
                  </th>
                  <th className="px-3 py-2.5 whitespace-nowrap">
                    Data Transfer
                  </th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Est. Live</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Status</th>
                  <th className="px-3 py-2.5 text-center whitespace-nowrap sticky right-0 bg-gray-100 z-10">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-xs text-gray-600">
                {loadingRequirements ? (
                  <tr>
                    <td colSpan="11" className="p-6 text-center text-gray-400">
                      Loading requirements...
                    </td>
                  </tr>
                ) : filteredRequirements.length > 0 ? (
                  filteredRequirements.map((record) => (
                    <tr key={record.id} className="hover:bg-gray-50 transition">
                      <td className="px-3 py-2.5 font-semibold text-blue-600 whitespace-nowrap">
                        {record.id}
                      </td>
                      <td
                        className="px-3 py-2.5 font-medium text-gray-800 max-w-[150px] truncate"
                        title={record.clientName}
                      >
                        {record.clientName}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {record.serviceType || "-"}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {record.branchCount || "-"}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {record.locationCount || "-"}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {record.usersCount || "-"}
                      </td>
                      <td className="px-3 py-2.5 max-w-[180px]">
                        <div className="flex gap-1 overflow-hidden flex-wrap">
                          {record.assignedEmployees &&
                          record.assignedEmployees.length > 0 ? (
                            record.assignedEmployees
                              .slice(0, 2)
                              .map((emp, i) => (
                                <span
                                  key={i}
                                  className="bg-gray-100 border border-gray-200 text-gray-700 text-[10px] px-1.5 py-0.5 rounded-full whitespace-nowrap shrink-0"
                                >
                                  {emp}
                                </span>
                              ))
                          ) : (
                            <span className="text-gray-400 text-[10px]">
                              Unassigned
                            </span>
                          )}
                          {record.assignedEmployees &&
                            record.assignedEmployees.length > 2 && (
                              <span className="text-blue-600 text-[10px] whitespace-nowrap shrink-0 font-medium">
                                +{record.assignedEmployees.length - 2} more
                              </span>
                            )}
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap ${
                            record.dataTransfer === "Yes"
                              ? "bg-purple-100 text-purple-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {record.dataTransfer || "No"}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-gray-500 whitespace-nowrap">
                        {record.estimatedLiveDate || "-"}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap ${
                            record.status === "Completed"
                              ? "bg-green-100 text-green-700"
                              : record.status === "In Progress"
                                ? "bg-blue-100 text-blue-700"
                                : record.status === "On Hold"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {record.status}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 sticky right-0 bg-white z-10">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleEdit(record)}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded transition"
                            title="Edit Entry"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            onClick={() => handlePrint(record)}
                            className="p-1 text-gray-600 hover:bg-gray-100 rounded transition"
                            title="Print Preview"
                          >
                            <Printer size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(record.id)}
                            className="p-1 text-red-500 hover:bg-red-50 rounded transition"
                            title="Delete Entry"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="11" className="p-6 text-center text-gray-400">
                      No matching requirement records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          </div>
        )}

        {/* Add/Edit Modal */}
        <Modal
          isOpen={isModalOpen}
          title={editingId ? "Edit Requirement" : "Add New Requirement"}
          size="xxl"
          onClose={() => setIsModalOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            className="p-6 space-y-4 overflow-y-auto"
          >
            {/* Client, Contact, Service Type */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative" ref={dropdownRef}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Client Name *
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
                          ) : filteredClients.length > 0 ? (
                            filteredClients.map((client, index) => (
                              <div
                                key={index}
                                onClick={() => {
                                  setFormData((prev) => ({
                                    ...prev,
                                    clientName: `${client.name} (${client.accountCode})`,
                                    customClientName: client.accountCode,
                                    contactPerson:
                                      prev.contactPerson ||
                                      client.contactNo ||
                                      "",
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
                            ))
                          ) : (
                            <div className="p-3 text-xs text-gray-400 text-center">
                              No clients match.
                            </div>
                          )}
                          <div
                            onClick={() => {
                              setIsCustomClient(true);
                              setIsClientDropdownOpen(false);
                              setClientSearchQuery("");
                            }}
                            className="p-2.5 text-xs text-blue-600 hover:bg-blue-50 cursor-pointer font-medium border-t border-gray-100"
                          >
                            + Add New Customer Name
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
                      placeholder="Enter new customer name"
                      value={formData.customClientName}
                      onChange={handleInputChange}
                      className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomClient(false);
                        setFormData((prev) => ({
                          ...prev,
                          customClientName: "",
                        }));
                      }}
                      className="px-2 py-1 text-xs text-gray-500 hover:text-gray-700 underline shrink-0"
                    >
                      Search List
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Person
                </label>
                <input
                  type="text"
                  name="contactPerson"
                  placeholder="e.g. Jane Doe"
                  value={formData.contactPerson}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="contactPhone"
                  placeholder="e.g. +1 (555) 000-0000"
                  value={formData.contactPhone}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Service Category & Type */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Service Category *
                </label>
                <select
                  name="serviceCategory"
                  value={formData.serviceCategory}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="">Select Category</option>
                  {SERVICE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Service Type
                </label>
                <div className="flex gap-2">
                  <select
                    name="serviceType"
                    value={formData.serviceType}
                    onChange={handleInputChange}
                    disabled={!formData.serviceCategory}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:bg-gray-100"
                  >
                    <option value="">
                      {loadingServiceTypes
                        ? "Loading..."
                        : formData.serviceCategory
                          ? "Select Service Type"
                          : "Select Category first"}
                    </option>
                    {serviceTypes.map((st, i) => (
                      <option key={i} value={st}>
                        {st}
                      </option>
                    ))}
                    {formData.serviceType &&
                      !serviceTypes.includes(formData.serviceType) && (
                        <option value={formData.serviceType}>
                          {formData.serviceType}
                        </option>
                      )}
                  </select>
                  <button
                    type="button"
                    onClick={() => setIsAddServiceTypeOpen(true)}
                    disabled={!formData.serviceCategory}
                    className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition flex items-center gap-1 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Add New Service Type"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <div></div>
            </div>

            {/* Users Count, Branch, Location */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Branch Count
                </label>
                <input
                  type="number"
                  name="branchCount"
                  min="0"
                  placeholder="e.g. 3"
                  value={formData.branchCount}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location Count
                </label>
                <input
                  type="number"
                  name="locationCount"
                  min="0"
                  placeholder="e.g. 5"
                  value={formData.locationCount}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Users Count
                </label>
                <input
                  type="number"
                  name="usersCount"
                  min="0"
                  placeholder="e.g. 15"
                  value={formData.usersCount}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estimated Live Date
                </label>
                <input
                  type="date"
                  name="estimatedLiveDate"
                  value={formData.estimatedLiveDate}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Next Schedule Date
                </label>
                <input
                  type="date"
                  name="nextScheduleDate"
                  value={formData.nextScheduleDate}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Has New Requirements Toggle */}
            <div className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.hasNewRequirements}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      hasNewRequirements: e.target.checked,
                      requirements: e.target.checked
                        ? prev.requirements.length > 0
                          ? prev.requirements
                          : [{ module: "", description: "" }]
                        : [{ module: "", description: "" }],
                    }))
                  }
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
                <span className="text-sm font-medium text-gray-700">
                  Has New Requirements?
                </span>
              </label>
              <span className="text-xs text-gray-400">
                Check if there are new module requirements to add
              </span>
            </div>

            {/* Requirements & Customizations (Dynamic List) - only if hasNewRequirements */}
            {formData.hasNewRequirements && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg space-y-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <ClipboardList size={16} className="text-emerald-600" />
                    <label className="text-sm font-semibold text-emerald-800">
                      Requirements & Customizations
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddRequirement}
                    className="flex items-center gap-1 px-2 py-1 text-xs text-emerald-700 bg-emerald-100 hover:bg-emerald-200 rounded-md transition font-medium"
                  >
                    <Plus size={12} />
                    Add Module
                  </button>
                </div>
                {formData.requirements.map((req, index) => (
                  <div
                    key={index}
                    className="flex gap-2 items-start bg-white p-2 rounded-lg border border-emerald-200"
                  >
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-2">
                      <div className="flex gap-1">
                        <select
                          value={req.module}
                          onChange={(e) =>
                            handleRequirementChange(
                              index,
                              "module",
                              e.target.value,
                            )
                          }
                          className="w-full border border-emerald-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                        >
                          <option value="">
                            {loadingModules ? "Loading..." : "Select Module"}
                          </option>
                          {allModuleOptions.map((m, i) => (
                            <option key={i} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleOpenAddModule(index)}
                          className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium transition shrink-0"
                          title="Add New Module to Master List"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <input
                        type="text"
                        placeholder="Small description..."
                        value={req.description}
                        onChange={(e) =>
                          handleRequirementChange(
                            index,
                            "description",
                            e.target.value,
                          )
                        }
                        className="md:col-span-2 border border-emerald-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    {formData.requirements.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveRequirement(index)}
                        className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition shrink-0"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Data Transfer (Compact) */}
            <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <Upload size={16} className="text-purple-600" />
                <label className="text-sm font-semibold text-purple-800">
                  Data Transfer
                </label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="block text-xs font-medium text-purple-700 mb-1">
                    Required?
                  </label>
                  <select
                    name="dataTransfer"
                    value={formData.dataTransfer}
                    onChange={handleInputChange}
                    className="w-full border border-purple-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
                {formData.dataTransfer === "Yes" && (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-purple-700 mb-1">
                        Old Software
                      </label>
                      <input
                        type="text"
                        name="dataTransferOldSoftware"
                        placeholder="Software name"
                        value={formData.dataTransferOldSoftware}
                        onChange={handleInputChange}
                        className="w-full border border-purple-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-purple-700 mb-1">
                        Volume / Details
                      </label>
                      <input
                        type="text"
                        name="dataTransferVolume"
                        placeholder="e.g. 5000 records, SQL Server"
                        value={formData.dataTransferVolume}
                        onChange={handleInputChange}
                        className="w-full border border-purple-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* E-Invoicing (single row - keeps the form compact) */}
            <div className="p-4 bg-cyan-50 border border-cyan-200 rounded-lg">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-3">
                <Receipt size={16} className="text-cyan-600 shrink-0" />
                <label className="text-sm font-semibold text-cyan-800">
                  E-Invoicing
                </label>
                <span className="text-xs text-cyan-700/70">
                  Agreed rate per invoice (choose Fils or Dirhams), expected
                  invoice count and a short note for this scope.
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-cyan-700 mb-1">
                    Agreed Rate / Invoice
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      name="eInvoiceAgreedRate"
                      min="0"
                      step="0.01"
                      placeholder="e.g. 6"
                      value={formData.eInvoiceAgreedRate}
                      onChange={handleInputChange}
                      className="w-full border border-cyan-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                    />
                    <select
                      name="eInvoiceRateCurrency"
                      value={formData.eInvoiceRateCurrency || "Fils"}
                      onChange={handleInputChange}
                      title="Rate currency"
                      className="border border-cyan-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white shrink-0"
                    >
                      {EINVOICE_RATE_CURRENCIES.map((cur) => (
                        <option key={cur} value={cur}>
                          {cur}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-cyan-700 mb-1">
                    Invoice Count
                  </label>
                  <input
                    type="number"
                    name="eInvoiceCount"
                    min="0"
                    placeholder="e.g. 500"
                    value={formData.eInvoiceCount}
                    onChange={handleInputChange}
                    className="w-full border border-cyan-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-cyan-700 mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    name="eInvoiceDescription"
                    placeholder="e.g. ZATCA Phase 2, monthly bulk upload"
                    value={formData.eInvoiceDescription}
                    onChange={handleInputChange}
                    className="w-full border border-cyan-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Modules Agreed */}
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <ClipboardList size={16} className="text-blue-600" />
                  <label className="text-sm font-semibold text-blue-800">
                    Modules Agreed
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenAddModule("agreed")}
                  className="flex items-center gap-1 px-2 py-1 text-xs text-blue-700 bg-blue-100 hover:bg-blue-200 rounded-md transition font-medium"
                >
                  <Plus size={12} />
                  Add Module
                </button>
              </div>
              {loadingModules && allModuleOptions.length === 0 ? (
                <p className="text-xs text-gray-400 py-2">Loading modules...</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {allModuleOptions.map((module) => {
                    const isSelected = formData.modulesAgreed.includes(module);
                    return (
                      <button
                        key={module}
                        type="button"
                        onClick={() => handleModuleAgreedToggle(module)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                          isSelected
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                        }`}
                      >
                        {isSelected && <Check size={12} />}
                        {module}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Products Committed */}
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <ClipboardList size={16} className="text-amber-600" />
                <label className="text-sm font-semibold text-amber-800">
                  Add on Committed
                </label>
              </div>
              <div className="space-y-3">
                {PRODUCT_OPTIONS.map(({ key, label }) => {
                  const product = formData.productsCommitted[key] || {
                    committed: false,
                    description: "",
                  };
                  return (
                    <div
                      key={key}
                      className="flex flex-col md:flex-row md:items-center gap-2 bg-white p-3 rounded-lg border border-amber-200"
                    >
                      <label className="flex items-center gap-2 min-w-[160px]">
                        <input
                          type="checkbox"
                          checked={product.committed}
                          onChange={(e) =>
                            handleProductCommittedChange(
                              key,
                              "committed",
                              e.target.checked,
                            )
                          }
                          className="w-4 h-4 accent-amber-600 rounded"
                        />
                        <span className="text-sm font-medium text-gray-700">
                          {label}
                        </span>
                      </label>
                      <input
                        type="text"
                        placeholder="Committed description..."
                        value={product.description}
                        onChange={(e) =>
                          handleProductCommittedChange(
                            key,
                            "description",
                            e.target.value,
                          )
                        }
                        className="flex-1 border border-amber-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Assigned Employees (Multi-Select Checkboxes) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Assigned Person(s) *
              </label>
              {loadingEmployees ? (
                <div className="text-xs text-gray-400 py-2">
                  Loading employees...
                </div>
              ) : (
                <div className="flex flex-wrap gap-2 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                  {employees.map((emp, index) => {
                    const isSelected = formData.assignedEmployees.includes(emp);
                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => handleEmployeeToggle(emp)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                          isSelected
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                        }`}
                      >
                        {isSelected && <Check size={12} />}
                        {emp}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Details & Status */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Details / Notes
                </label>
                <textarea
                  name="details"
                  rows="3"
                  placeholder="Additional details, observations, or notes..."
                  value={formData.details}
                  onChange={handleInputChange}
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
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="On Hold">On Hold</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                disabled={savingRequirement}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingRequirement || loadingEdit}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {savingRequirement
                  ? "Saving..."
                  : editingId
                    ? "Update Entry"
                    : "Save Entry"}
              </button>
            </div>
          </form>
        </Modal>

        {/* Add Service Type Modal */}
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
                    disabled={savingServiceType}
                    placeholder="e.g. Installation"
                    value={newServiceTypeName}
                    onChange={(e) => setNewServiceTypeName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !savingServiceType)
                        handleAddServiceType();
                    }}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Will be saved under{" "}
                    <span className="font-medium text-gray-600">
                      {getServiceEndpoint(formData.serviceCategory)}
                    </span>{" "}
                    for {formData.serviceCategory || "-"} category.
                  </p>
                </div>
                <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddServiceTypeOpen(false);
                      setNewServiceTypeName("");
                    }}
                    disabled={savingServiceType}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition disabled:opacity-50"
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

        {/* Add Module Modal */}
        {isAddModuleOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden">
              <div className="flex justify-between items-center p-4 border-b border-gray-200 bg-gray-50">
                <h2 className="text-base font-bold text-gray-800">
                  Add New Module
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModuleOpen(false);
                    setNewModuleName("");
                    setAddModuleTarget(null);
                  }}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Module Name *
                  </label>
                  <input
                    type="text"
                    autoFocus
                    placeholder="e.g. Production"
                    value={newModuleName}
                    onChange={(e) => setNewModuleName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleAddModule();
                    }}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    New modules are added to the module master list and shared
                    across both sections.
                  </p>
                </div>
                <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddModuleOpen(false);
                      setNewModuleName("");
                      setAddModuleTarget(null);
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleAddModule}
                    disabled={!newModuleName.trim()}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Add Module
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Manage Employees Modal */}
        <Modal
          isOpen={showAddEmp}
          title="Manage Team Members"
          size="md"
          onClose={() => setShowAddEmp(false)}
        >
          <div className="p-5 space-y-4">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter employee name"
                value={newEmpName}
                onChange={(e) => setNewEmpName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddEmployee()}
                className="flex-1 border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <button
                onClick={handleAddEmployee}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition"
              >
                Add
              </button>
            </div>
            <div className="space-y-1 max-h-60 overflow-y-auto">
              {employees.map((emp, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-gray-50 group"
                >
                  <span className="text-sm text-gray-700">{emp}</span>
                  <button
                    onClick={() => handleRemoveEmployee(emp)}
                    className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              {employees.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-4">
                  No team members added yet.
                </p>
              )}
            </div>
          </div>
        </Modal>

        {/* Print Modal */}
        <Modal
          isOpen={printRecord}
          onClose={() => setPrintRecord(null)}
          title={`Requirement Voucher - ${printRecord?.id || ""}`}
          size="xl"
        >
          <div style={{ height: "75vh", minHeight: "500px" }}>
            <PDFViewer width="100%" height="100%" showToolbar>
              <SalesPersonRequirementPDF
                record={printRecord}
                REPORT_HEADER_IMAGE={REPORT_HEADER_IMAGE}
              />
            </PDFViewer>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default SalesPersonRequirement;
