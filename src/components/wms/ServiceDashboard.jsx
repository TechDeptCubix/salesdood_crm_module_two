import React, { useState, useRef, useEffect, useCallback } from "react";
import { PDFViewer } from "@react-pdf/renderer";
import {
  Search,
  Plus,
  X,
  Calendar,
  Phone,
  Check,
  ChevronDown,
  Edit,
  Printer,
  ClipboardList,
  CalendarClock,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import useApi from "../../hooks/useApi";
import ServiceVoucherPDF from "./ServiceVoucherPDF";
import Modal from "../common/CommonModal";

const ServiceDashboard = () => {
  const navigate = useNavigate();
  const COMPANY_CODE = localStorage.getItem("companyCode") || "-";
  const DEPARTMENT =
    localStorage.getItem("currentSelectedDepartment") || "MAIN";

  const API_PATHS = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : [];
  const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";
  const currentDate = new Date().toISOString().split("T")[0];
  // API hook
  const { request } = useApi();

  // Report header/footer images from localStorage
  const API_PATHS_DATA = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : [];
  const REPORT_HEADER_IMAGE = API_PATHS_DATA[0]?.REP_HEADER || "";
  const REPORT_FOOTER_IMAGE = API_PATHS_DATA[0]?.REP_FOOTER || "";

  // Fetched data
  const [clientsList, setClientsList] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [serviceTypes, setServiceTypes] = useState([]);
  const [loadingClients, setLoadingClients] = useState(false);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [loadingEdit, setLoadingEdit] = useState(false);

  // Add New Service Type states
  const [isAddServiceTypeOpen, setIsAddServiceTypeOpen] = useState(false);
  const [newServiceTypeName, setNewServiceTypeName] = useState("");
  const [savingServiceType, setSavingServiceType] = useState(false);

  // Initial Services Data
  const [services, setServices] = useState([]);

  // Modal & Search / Filter States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [printRecord, setPrintRecord] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterAmc, setFilterAmc] = useState("All");
  const [filterServiceType, setFilterServiceType] = useState("All");
  const [filterFollowUp, setFilterFollowUp] = useState("All");
  const [empPopupRowId, setEmpPopupRowId] = useState(null);
  const empPopupRef = useRef(null);

  // Custom Searchable Client Select States
  const [isCustomClient, setIsCustomClient] = useState(false);
  const [clientSearchQuery, setClientSearchQuery] = useState("");
  const [isClientDropdownOpen, setIsClientDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Import from Salesperson Requirement States
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importSearchTerm, setImportSearchTerm] = useState("");
  const [selectedReqIds, setSelectedReqIds] = useState([]);
  const [transferredRequirements, setTransferredRequirements] = useState([]);

  // Fetch customers from API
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
            balance: item.BALANCE || 0,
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

  // Fetch employees from API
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
  }, [BASE_URL, COMPANY_CODE]);

  // Fetch service types from MASTERLIST API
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
  }, [BASE_URL, COMPANY_CODE]);

  // Fetch services list from API
  const fetchServices = useCallback(async () => {
    try {
      const url = `${BASE_URL}/api/CRMTaskMainListFilter/${COMPANY_CODE}/SERVICEREQUEST/-/-/-/-/MAIN/2025-07-31/${currentDate}/-/-/-`;
      const response = await request({ url, method: "GET" });
      if (Array.isArray(response) && response.length > 0) {
        const mapped = response.map((item) => ({
          id: String(item.ID || item.Id || ""),
          clientName: item.ClientName || "",
          contactPerson: item.ContactPerson || "",
          contactPhone: item.ContactPhone || "",
          assignedEmployees: (() => {
            if (Array.isArray(item.Employees)) {
              return item.Employees.map((e) => e.EmpName || "").filter(Boolean);
            }
            if (item.EmpName && typeof item.EmpName === "string") {
              return item.EmpName.split(",")
                .map((n) => n.trim())
                .filter(Boolean);
            }
            return [];
          })(),
          serviceType: item.ServiceType || "",
          amcStatus: item.AMCStatus || "",
          amcScope: item.AMCScope || "",
          outOfScopeDescription: item.OutOfScopeDescription || "",
          price: item.Price || "",
          totalAmount: item.TotalAmount || "",
          receivedAmount: item.ReceivedAmount || "",
          paymentStatus: item.PaymentStatus || "",
          description: item.Description || "",
          requiresFollowUp: item.RequiresFollowUp || false,
          followUpDate: item.FollowUpDate || "",
          followUpType: item.FollowUpType || "",
          followUpDescription: item.FollowUpDescription || "",
          serviceDate: item.ServiceDate || "",
        }));
        setServices(mapped);
      }
    } catch (err) {
      console.error("Failed to fetch services", err);
    }
  }, [BASE_URL, COMPANY_CODE]);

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

  // Read requirements from localStorage
  const getStoredRequirements = () => {
    try {
      const saved = localStorage.getItem("salesperson_requirements");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  };

  // Filter requirements for import modal
  const filteredImportRequirements = getStoredRequirements().filter((req) => {
    const matchesSearch = req.clientName
      ?.toLowerCase()
      .includes(importSearchTerm.toLowerCase());
    return matchesSearch;
  });

  // Toggle requirement selection for import
  const handleToggleReqSelection = (reqId) => {
    setSelectedReqIds((prev) =>
      prev.includes(reqId)
        ? prev.filter((id) => id !== reqId)
        : [...prev, reqId],
    );
  };

  // Select/deselect all visible requirements
  const handleToggleAllReqs = () => {
    const allIds = filteredImportRequirements.map((r) => r.id);
    setSelectedReqIds((prev) => (prev.length === allIds.length ? [] : allIds));
  };

  // Transfer selected requirements into form and open modal
  const handleTransferRequirements = () => {
    const allReqs = getStoredRequirements();
    const selected = allReqs.filter((r) => selectedReqIds.includes(r.id));

    if (selected.length === 0) {
      alert("Please select at least one requirement to transfer.");
      return;
    }

    const firstReq = selected[0];
    const clientName = firstReq.clientName || "";

    // Build per-requirement items with editable comments
    const reqItems = selected.flatMap((r) =>
      (r.requirements || []).map((req) => ({
        reqId: r.id,
        module: req.module || "",
        description: req.description || "",
        comment: "",
      })),
    );

    // Merge assigned employees
    const allEmps = [ 
      ...new Set(selected.flatMap((r) => r.assignedEmployees || [])),
    ];

    // Build initial description from requirements
    const reqDescriptions = reqItems
      .filter((r) => r.module || r.description)
      .map((r) => `${r.module ? r.module + ": " : ""}${r.description}`)
      .join("\n");

    setFormData((prev) => ({
      ...prev,
      clientName: clientName,
      contactPerson: firstReq.contactPerson || prev.contactPerson,
      contactPhone: firstReq.contactPhone || prev.contactPhone,
      serviceType: firstReq.serviceType || prev.serviceType,
      assignedEmployees: allEmps.length > 0 ? allEmps : prev.assignedEmployees,
      description: reqDescriptions || prev.description,
    }));

    setTransferredRequirements(reqItems);
    setIsImportModalOpen(false);
    setSelectedReqIds([]);
    setImportSearchTerm("");
    setIsModalOpen(true);
  };

  // Update a comment on a transferred requirement
  const handleTransferredReqCommentChange = (index, comment) => {
    setTransferredRequirements((prev) => {
      const updated = prev.map((item, i) =>
        i === index ? { ...item, comment } : item,
      );
      // Rebuild description from all requirements + comments
      const desc = updated
        .filter((r) => r.module || r.description || r.comment)
        .map((r) => {
          const base = `${r.module ? r.module + ": " : ""}${r.description}`;
          return r.comment ? `${base} — ${r.comment}` : base;
        })
        .join("\n");
      setFormData((f) => ({ ...f, description: desc }));
      return updated;
    });
  };

  useEffect(() => {
    fetchCustomers();
    fetchEmployees();
    fetchServiceTypes();
    fetchServices();
  }, []);

  // Form State
  const initialFormState = {
    clientName: "",
    customClientName: "",
    contactPerson: "",
    contactPhone: "",
    assignedEmployees: [],
    serviceType: "",
    amcStatus: "AMC",
    amcScope: "In Scope",
    outOfScopeDescription: "",
    price: "",
    totalAmount: "",
    receivedAmount: "",
    paymentStatus: "",
    description: "",
    requiresFollowUp: false,
    followUpDate: "",
    followUpType: "",
    followUpDescription: "",
    serviceDate: "",
  };

  const [formData, setFormData] = useState(initialFormState);

  // Close client select popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsClientDropdownOpen(false);
      }
      if (empPopupRef.current && !empPopupRef.current.contains(event.target)) {
        setEmpPopupRowId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle Standard Input Changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Handle Multi-Select Employee Toggles
  const handleEmployeeToggle = (empName) => {
    setFormData((prev) => {
      const exists = prev.assignedEmployees.includes(empName);
      return {
        ...prev,
        assignedEmployees: exists
          ? prev.assignedEmployees.filter((e) => e !== empName)
          : [...prev.assignedEmployees, empName],
      };
    });
  };

  // Open Form Modal for Creating New Entry
  const handleOpenCreateModal = () => {
    setEditingId(null);
    setFormData(initialFormState);
    setIsCustomClient(false);
    setTransferredRequirements([]);
    setIsModalOpen(true);
  };

  // Open Form Modal and Autofill for Editing (fetches fresh data from API)
  const handleEdit = async (record) => {
    setEditingId(record.id);
    setIsModalOpen(true);
    setLoadingEdit(true);
    setFormData(initialFormState);

    try {
      const editUrl = `${BASE_URL}/api/CRMTaskMainListFilter/${COMPANY_CODE}/SERVICEREQUESTEDIT/-/-/-/${record.id}/${DEPARTMENT}/${currentDate}/${currentDate}/-/-/-`;
      const teamUrl = `${BASE_URL}/api/CRMTaskMainListFilter/${COMPANY_CODE}/SERVICEREQUESTTEAMEDIT/-/-/-/${record.id}/${DEPARTMENT}/${currentDate}/${currentDate}/-/-/-`;

      const [editRes, teamRes] = await Promise.all([
        request({ url: editUrl, method: "GET" }),
        request({ url: teamUrl, method: "GET" }),
      ]);

      if (Array.isArray(editRes) && editRes.length > 0) {
        const data = editRes[0];
        const assignedEmps = Array.isArray(teamRes)
          ? teamRes.map((e) => e.EmpName || "")
          : [];

        const mapped = {
          clientName: data.ClientName || "",
          customClientName: data.CustomClientName || "",
          contactPerson: data.ContactPerson || "",
          contactPhone: data.ContactPhone || "",
          assignedEmployees: assignedEmps,
          serviceType: data.ServiceType || "",
          amcStatus: data.AMCStatus || "AMC",
          amcScope: data.AMCScope || "In Scope",
          outOfScopeDescription: data.OutOfScopeDescription || "",
          price: data.Price || "",
          totalAmount: data.TotalAmount || "",
          receivedAmount: data.ReceivedAmount || "",
          paymentStatus: data.PaymentStatus || "Pending",
          description: data.Description || "",
          requiresFollowUp: data.RequiresFollowUp || false,
          followUpDate: data.FollowUpDate
            ? data.FollowUpDate.split("T")[0]
            : "",
          followUpType: data.FollowUpType || "Call",
          followUpDescription: data.FollowUpDescription || "",
          serviceDate: data.ServiceDate ? data.ServiceDate.split("T")[0] : "",
        };

        if (data.CustomClientName) {
          setIsCustomClient(true);
        } else {
          setIsCustomClient(false);
        }

        setFormData(mapped);
      }
    } catch (err) {
      console.error("Failed to fetch edit data", err);
      alert("Failed to load record for editing. Please try again.");
      setIsModalOpen(false);
    } finally {
      setLoadingEdit(false);
    }
  };

  // Create or Update Entry
  const handleSubmit = async (e) => {
    e.preventDefault();

    const finalClientName = isCustomClient
      ? formData.customClientName
      : formData.clientName;

    if (!finalClientName) {
      alert("Please select or enter a client name.");
      return;
    }

    if (formData.assignedEmployees.length === 0) {
      alert("Please select at least one assigned technician.");
      return;
    }

    // Map employee name strings to { EmpID, EmpName } objects
    const mappedEmployees = formData.assignedEmployees.map((name) => {
      const emp = employees.find((e) => e.name === name);
      return { EmpID: emp?.id || "", EmpName: name };
    });

    const payload = {
      CmpCode: COMPANY_CODE,
      mode: editingId ? "EDIT" : "ENTRY",
      ID: editingId || "0",
      ClientName: formData.clientName,
      CustomClientName: formData.customClientName,
      ContactPerson: formData.contactPerson,
      ContactPhone: formData.contactPhone,
      ServiceType: formData.serviceType,
      AMCStatus: formData.amcStatus,
      AMCScope: formData.amcScope,
      OutOfScopeDescription: formData.outOfScopeDescription,
      Price: formData.price,
      TotalAmount: formData.totalAmount,
      ReceivedAmount: formData.receivedAmount,
      PaymentStatus: formData.paymentStatus,
      Description: formData.description,
      RequiresFollowUp: formData.requiresFollowUp,
      FollowUpDate: formData.followUpDate,
      FollowUpType: formData.followUpType,
      FollowUpDescription: formData.followUpDescription,
      ServiceDate:
        formData.serviceDate || new Date().toISOString().split("T")[0],
      Employees: mappedEmployees,
    };

    try {
      const response = await request({
        url: `${BASE_URL}/api/ServiceRequest`,
        method: "POST",
        data: payload,
      });

      if (response) {
        alert(
          editingId
            ? "Service updated successfully!"
            : "Service created successfully!",
        );
        fetchServices(); // refresh the list
        setIsModalOpen(false);
        setEditingId(null);
        setFormData(initialFormState);
        setIsCustomClient(false);
        setClientSearchQuery("");
        setTransferredRequirements([]);
      }
    } catch (err) {
      console.error("Save failed:", err);
      alert("Failed to save service. Please try again.");
    }
  };

  // Filter Services Logic
  const filteredServices = services.filter((item) => {
    const matchesSearch = item.clientName
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesAmc = filterAmc === "All" || item.amcStatus === filterAmc;
    const matchesType =
      filterServiceType === "All" || item.serviceType === filterServiceType;
    const matchesFollowUp =
      filterFollowUp === "All" ||
      (filterFollowUp === "Required" && item.requiresFollowUp) ||
      (filterFollowUp === "Not Required" && !item.requiresFollowUp);

    return matchesSearch && matchesAmc && matchesType && matchesFollowUp;
  });

  // Client list is already fetched/filtered from API
  const filteredClients = clientsList;

  return (
    <div className="p-4 relative">
      {/* Main Dashboard Layout (Hidden during print) */}
      <div className="">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Field Service Dashboard
            </h1>
            <p className="text-sm text-gray-500">
              Manage client site visits, AMC status, and service logs.
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => navigate("/service_scheduler")}
              className="flex items-center justify-center gap-2 bg-white border border-indigo-300 text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-lg font-medium transition"
            >
              <CalendarClock size={18} />
              Open Scheduler
            </button>
            <button
              onClick={() => setIsImportModalOpen(true)}
              className="flex items-center justify-center gap-2 bg-white border border-blue-300 text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg font-medium transition"
            >
              <ClipboardList size={18} />
              Import from Salesperson Request
            </button>
            <button
              onClick={handleOpenCreateModal}
              className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition shadow"
            >
              <Plus size={18} />
              Log New Service Visit
            </button>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search by Client Name or Account Code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <select
              value={filterAmc}
              onChange={(e) => setFilterAmc(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-gray-700"
            >
              <option value="All">All AMC Status</option>
              <option value="AMC">AMC</option>
              <option value="Non-AMC">Non-AMC</option>
            </select>

            <select
              value={filterServiceType}
              onChange={(e) => setFilterServiceType(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-gray-700"
            >
              <option value="All">All Service Types</option>
              {serviceTypes.map((st, i) => (
                <option key={i} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              value={filterFollowUp}
              onChange={(e) => setFilterFollowUp(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-gray-700"
            >
              <option value="All">All Follow-Ups</option>
              <option value="Required">Follow-Up Needed</option>
              <option value="Not Required">No Follow-Up</option>
            </select>
          </div>
        </div>

        {/* Service Records Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-gray-100 text-gray-700 text-xs font-semibold border-b border-gray-200">
                  <th className="px-3 py-2.5 whitespace-nowrap">Ticket ID</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Client</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Contact</th>
                  <th className="px-3 py-2.5 whitespace-nowrap max-w-[180px]">
                    Assigned Tech(s)
                  </th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Type</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">AMC</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Price</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Payment</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Follow-Up</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Description</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Date</th>
                  <th className="px-3 py-2.5 text-center whitespace-nowrap sticky right-0 bg-gray-100 z-10">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-xs text-gray-600">
                {filteredServices.length > 0 ? (
                  filteredServices.map((record) => (
                    <tr key={record.id} className="hover:bg-gray-50 transition">
                      <td className="px-3 py-2.5 font-semibold text-blue-600 whitespace-nowrap">
                        {record.id}
                      </td>
                      <td
                        className="px-3 py-2.5 font-medium text-gray-800 max-w-[160px] truncate"
                        title={record.clientName}
                      >
                        {record.clientName}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <div
                          className="truncate max-w-[120px]"
                          title={record.contactPerson}
                        >
                          {record.contactPerson}
                        </div>
                        <div className="text-[10px] text-gray-400 flex items-center gap-1">
                          <Phone size={10} />{" "}
                          <span
                            className="truncate max-w-[110px]"
                            title={record.contactPhone}
                          >
                            {record.contactPhone || "N/A"}
                          </span>
                        </div>
                      </td>
                      <td
                        className="px-3 py-2.5 max-w-[180px] relative"
                        ref={empPopupRowId === record.id ? empPopupRef : null}
                      >
                        <div className="flex gap-1 overflow-hidden">
                          {record.assignedEmployees &&
                          record.assignedEmployees.length > 0 ? (
                            <>
                              {record.assignedEmployees
                                .slice(0, 2)
                                .map((emp, i) => (
                                  <span
                                    key={i}
                                    className="bg-gray-100 border border-gray-200 text-gray-700 text-[10px] px-1.5 py-0.5 rounded-full whitespace-nowrap shrink-0"
                                  >
                                    {emp}
                                  </span>
                                ))}
                              {record.assignedEmployees.length > 2 && (
                                <span
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEmpPopupRowId(
                                      empPopupRowId === record.id
                                        ? null
                                        : record.id,
                                    );
                                  }}
                                  className="text-blue-600 hover:text-blue-800 text-[10px] whitespace-nowrap shrink-0 cursor-pointer font-medium"
                                >
                                  +{record.assignedEmployees.length - 2} more
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="text-gray-400 text-[10px]">
                              Unassigned
                            </span>
                          )}
                        </div>
                        {empPopupRowId === record.id && (
                          <div className="absolute left-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 p-2 min-w-[180px]">
                            <div className="text-[10px] font-semibold text-gray-500 px-2 pb-1 border-b border-gray-100 mb-1">
                              Assigned Technicians
                            </div>
                            {record.assignedEmployees.map((emp, i) => (
                              <div
                                key={i}
                                className="flex items-center gap-1.5 px-2 py-1 text-[11px] text-gray-700 hover:bg-gray-50 rounded"
                              >
                                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full shrink-0"></span>
                                {emp}
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {record.serviceType || "-"}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap ${
                            record.amcStatus === "AMC"
                              ? "bg-green-100 text-green-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {record.amcStatus}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 font-medium text-gray-800 whitespace-nowrap">
                        {record.price
                          ? `${Number(record.price).toLocaleString()}`
                          : "-"}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap ${
                            record.paymentStatus === "Received"
                              ? "bg-green-100 text-green-700"
                              : record.paymentStatus === "Partial"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {record.paymentStatus || "-"}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {record.requiresFollowUp ? (
                          <div className="flex items-center gap-1 text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md w-max">
                            <Calendar size={10} />
                            <span>
                              {record.followUpType}: {record.followUpDate}
                            </span>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-[10px]">
                            None
                          </span>
                        )}
                      </td>
                      <td
                        className="px-3 py-2.5 max-w-[140px] truncate"
                        title={record.description}
                      >
                        {record.description}
                      </td>
                      <td className="px-3 py-2.5 text-gray-500 whitespace-nowrap">
                        {record.date}
                      </td>
                      <td className="px-3 py-2.5 sticky right-0 bg-white z-10">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleEdit(record)}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded transition"
                            title="Edit Service Entry"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            onClick={() => setPrintRecord(record)}
                            className="p-1 text-gray-600 hover:bg-gray-100 rounded transition"
                            title="Print Preview"
                          >
                            <Printer size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="12" className="p-6 text-center text-gray-400">
                      No matching service records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <Modal
          isOpen={isModalOpen}
          title={editingId ? "Edit Entry" : "Add Service Entry"}
          size="xxl"
          onClose={() => {
            setIsModalOpen(false);
            setTransferredRequirements([]);
          }}
          className=""
        >
          <form
            onSubmit={handleSubmit}
            className="p-6 space-y-4 overflow-y-auto relative"
          >
            {loadingEdit && (
              <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-20 rounded-xl">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-sm text-gray-500 font-medium">
                    Loading record...
                  </span>
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                          ) : filteredClients.length > 0 ? (
                            filteredClients.map((client, index) => {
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
                      onChange={handleInputChange}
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
                  Contact Person *
                </label>
                <input
                  type="text"
                  name="contactPerson"
                  required
                  placeholder="e.g. Jane Doe"
                  value={formData.contactPerson}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="contactPhone"
                  required
                  placeholder="e.g. +1 (555) 000-0000"
                  value={formData.contactPhone}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Service Type
                </label>
                <div className="flex gap-2">
                  <select
                    name="serviceType"
                    value={formData.serviceType}
                    onChange={handleInputChange}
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
                  AMC Status
                </label>
                <select
                  name="amcStatus"
                  value={formData.amcStatus}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="AMC">AMC</option>
                  <option value="Non-AMC">Non-AMC</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price
                </label>
                <input
                  type="number"
                  name="price"
                  placeholder="e.g. 5000"
                  value={formData.price}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg space-y-3">
              <label className="block text-sm font-semibold text-gray-800">
                AMC Scope
              </label>
              <div className="flex gap-6">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="radio"
                    name="amcScope"
                    value="In Scope"
                    checked={formData.amcScope === "In Scope"}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">In Scope</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="radio"
                    name="amcScope"
                    value="Out of Scope"
                    checked={formData.amcScope === "Out of Scope"}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">Out of Scope</span>
                </label>
              </div>
              {formData.amcScope === "Out of Scope" && (
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Out of Scope Description
                  </label>
                  <textarea
                    name="outOfScopeDescription"
                    rows="2"
                    placeholder="Describe why this is out of scope..."
                    value={formData.outOfScopeDescription}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Assigned Employees / Technicians *
              </label>
              <div className="flex flex-wrap gap-2 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                {employees.map((emp, index) => {
                  const isSelected = formData.assignedEmployees.includes(
                    emp.name,
                  );
                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleEmployeeToggle(emp.name)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                        isSelected
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                      }`}
                    >
                      {isSelected && <Check size={12} />}
                      {emp.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {transferredRequirements.length > 0 && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg space-y-3">
                <div className="flex items-center gap-2 mb-2">
                  <ClipboardList size={16} className="text-emerald-600" />
                  <label className="text-sm font-semibold text-emerald-800">
                    Transferred Requirements — Add Comments
                  </label>
                </div>
                {transferredRequirements.map((req, index) => (
                  <div
                    key={index}
                    className="bg-white p-3 rounded-lg border border-emerald-200 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                        {req.module || "General"}
                      </span>
                      <span className="text-xs text-gray-600 truncate flex-1">
                        {req.description}
                      </span>
                    </div>
                    <input
                      type="text"
                      placeholder="Add comment for this requirement..."
                      value={req.comment}
                      onChange={(e) =>
                        handleTransferredReqCommentChange(index, e.target.value)
                      }
                      className="w-full border border-emerald-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Work Description *
              </label>
              <textarea
                name="description"
                required
                rows="2"
                placeholder="Details of work completed at the site..."
                value={formData.description}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              ></textarea>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div>
                <label className="block text-xs font-medium text-blue-900 mb-1">
                  Total Amount
                </label>
                <input
                  type="number"
                  name="totalAmount"
                  placeholder="0.00"
                  value={formData.totalAmount}
                  onChange={handleInputChange}
                  className="w-full border border-blue-300 rounded-lg p-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-blue-900 mb-1">
                  Received Amount
                </label>
                <input
                  type="number"
                  name="receivedAmount"
                  placeholder="0.00"
                  value={formData.receivedAmount}
                  onChange={handleInputChange}
                  className="w-full border border-blue-300 rounded-lg p-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-blue-900 mb-1">
                  Balance
                </label>
                <div className="w-full border border-blue-300 rounded-lg p-2.5 text-sm bg-white font-semibold text-gray-800">
                  {(
                    (Number(formData.totalAmount) || 0) -
                    (Number(formData.receivedAmount) || 0)
                  ).toFixed(2)}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-blue-900 mb-1">
                  Payment Status
                </label>
                <select
                  name="paymentStatus"
                  value={formData.paymentStatus}
                  onChange={handleInputChange}
                  className="w-full border border-blue-300 rounded-lg p-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="">--Select--</option>
                  <option value="Pending">Pending</option>
                  <option value="Received">Received</option>
                  <option value="Partial">Partial</option>
                </select>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-200">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  name="requiresFollowUp"
                  checked={formData.requiresFollowUp}
                  onChange={handleInputChange}
                  className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                />
                <span className="text-sm font-semibold text-gray-800">
                  Follow-up Needed?
                </span>
              </label>
            </div>

            {formData.requiresFollowUp && (
              <div className="p-4 bg-amber-50/60 rounded-lg border border-amber-200 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-amber-900 mb-1">
                    Follow-Up Date *
                  </label>
                  <input
                    type="date"
                    name="followUpDate"
                    required={formData.requiresFollowUp}
                    value={formData.followUpDate}
                    onChange={handleInputChange}
                    className="w-full border border-amber-300 rounded-lg p-2 text-sm bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-amber-900 mb-1">
                    Follow-Up Type
                  </label>
                  <select
                    name="followUpType"
                    value={formData.followUpType}
                    onChange={handleInputChange}
                    className="w-full border border-amber-300 rounded-lg p-2 text-sm bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    <option value="Call">Call</option>
                    <option value="Site Visit">Site Visit</option>
                    <option value="Email">Email</option>
                    <option value="Remote Check">Remote Check</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-amber-900 mb-1">
                    Details / Objective
                  </label>
                  <input
                    type="text"
                    name="followUpDescription"
                    placeholder="Reason or pending items..."
                    value={formData.followUpDescription}
                    onChange={handleInputChange}
                    className="w-full border border-amber-300 rounded-lg p-2 text-sm bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition"
              >
                {editingId ? "Update Entry" : "Save Entry"}
              </button>
            </div>
          </form>
        </Modal>

        {/* Modal: Add New Service Type */}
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

      {/* Import from Salesperson Requirement Modal */}
      <Modal
        isOpen={isImportModalOpen}
        title="Import from Salesperson Requirement"
        size="lg"
        onClose={() => {
          setIsImportModalOpen(false);
          setSelectedReqIds([]);
          setImportSearchTerm("");
        }}
      >
        <div className="p-5 space-y-4">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={16}
            />
            <input
              type="text"
              placeholder="Search by client name..."
              value={importSearchTerm}
              onChange={(e) => setImportSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          {filteredImportRequirements.length > 0 && (
            <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={
                  selectedReqIds.length === filteredImportRequirements.length &&
                  filteredImportRequirements.length > 0
                }
                onChange={handleToggleAllReqs}
                className="w-3.5 h-3.5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
              />
              Select all ({filteredImportRequirements.length})
            </label>
          )}

          <div className="max-h-80 overflow-y-auto space-y-2">
            {filteredImportRequirements.length > 0 ? (
              filteredImportRequirements.map((req) => (
                <div
                  key={req.id}
                  onClick={() => handleToggleReqSelection(req.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition ${
                    selectedReqIds.includes(req.id)
                      ? "bg-blue-50 border-blue-400"
                      : "bg-white border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={selectedReqIds.includes(req.id)}
                      onChange={() => handleToggleReqSelection(req.id)}
                      className="mt-0.5 w-3.5 h-3.5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-blue-600">
                          {req.id}
                        </span>
                        <span className="text-xs font-medium text-gray-800 truncate">
                          {req.clientName}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
                            req.status === "Completed"
                              ? "bg-green-100 text-green-700"
                              : req.status === "In Progress"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-500 mt-1 truncate">
                        {req.serviceType && <span>{req.serviceType}</span>}
                        {req.requirements?.length > 0 && (
                          <span>
                            {" "}
                            | {req.requirements.length} requirement(s)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-400 text-sm py-8">
                No salesperson requirements found.
              </div>
            )}
          </div>

          <div className="flex justify-between items-center pt-3 border-t border-gray-200">
            <span className="text-xs text-gray-500">
              {selectedReqIds.length} requirement(s) selected
            </span>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsImportModalOpen(false);
                  setSelectedReqIds([]);
                  setImportSearchTerm("");
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleTransferRequirements}
                disabled={selectedReqIds.length === 0}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Transfer to Service Form
              </button>
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={printRecord}
        onClose={() => setPrintRecord(null)}
        title={`Service Voucher - ${printRecord?.id || ""}`}
        size="xl"
      >
        <div style={{ height: "75vh", minHeight: "500px" }}>
          <PDFViewer width="100%" height="100%" showToolbar>
            <ServiceVoucherPDF
              record={printRecord}
              REPORT_HEADER_IMAGE={REPORT_HEADER_IMAGE}
              REPORT_FOOTER_IMAGE={REPORT_FOOTER_IMAGE}
            />
          </PDFViewer>
        </div>
      </Modal>
    </div>
  );
};

export default ServiceDashboard;
