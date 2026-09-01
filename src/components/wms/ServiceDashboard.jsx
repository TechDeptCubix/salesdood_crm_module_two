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
} from "lucide-react";
import useApi from "../../hooks/useApi";
import ServiceVoucherPDF from "./ServiceVoucherPDF";
import Modal from "../common/CommonModal";

const ServiceDashboard = () => {
  const COMPANY_CODE = localStorage.getItem("companyCode") || "-";
  const DEPARTMENT =
    localStorage.getItem("currentSelectedDepartment") || "MAIN";

  const API_PATHS = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : [];
  const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";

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

  // Add New Service Type states
  const [isAddServiceTypeOpen, setIsAddServiceTypeOpen] = useState(false);
  const [newServiceTypeName, setNewServiceTypeName] = useState("");
  const [savingServiceType, setSavingServiceType] = useState(false);

  // Initial Services Data
  const [services, setServices] = useState([
    {
      id: "SRV-001",
      clientName: "Acme Corp (12051111)",
      contactPerson: "John Doe",
      contactPhone: "+1 (555) 019-2834",
      assignedEmployees: ["Sarah Jenkins", "Alex Rivera"],
      serviceType: "",
      amcStatus: "AMC",
      amcScope: "In Scope",
      outOfScopeDescription: "",
      price: "2500",
      totalAmount: "2500",
      receivedAmount: "2500",
      paymentStatus: "Received",
      description:
        "Installed new server racks and configured network settings.",
      requiresFollowUp: true,
      followUpDate: "2026-04-05",
      followUpType: "Call",
      followUpDescription: "Call client to check server stability post-setup.",
      date: "2026-03-28",
    },
    {
      id: "SRV-002",
      clientName: "Global Tech Solutions (12051112)",
      contactPerson: "Alice Smith",
      contactPhone: "+1 (555) 014-9921",
      assignedEmployees: ["Mike Johnson"],
      serviceType: "Training",
      amcStatus: "Non-AMC",
      amcScope: "Out of Scope",
      outOfScopeDescription:
        "Additional hardware configuration required beyond standard AMC coverage",
      price: "1500",
      totalAmount: "1500",
      receivedAmount: "500",
      paymentStatus: "Partial",
      description: "Conducted a 2-hour software training session for staff.",
      requiresFollowUp: false,
      followUpDate: "",
      followUpType: "",
      followUpDescription: "",
      date: "2026-03-29",
    },
  ]);

  // Modal & Search / Filter States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null); // ID of record being edited
  const [printRecord, setPrintRecord] = useState(null); // Record for Print Preview

  const [searchTerm, setSearchTerm] = useState("");
  const [filterAmc, setFilterAmc] = useState("All");
  const [filterServiceType, setFilterServiceType] = useState("All");
  const [filterFollowUp, setFilterFollowUp] = useState("All");

  // Custom Searchable Client Select States
  const [isCustomClient, setIsCustomClient] = useState(false);
  const [clientSearchQuery, setClientSearchQuery] = useState("");
  const [isClientDropdownOpen, setIsClientDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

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
        const names = response
          .map((emp) => emp.Name || emp.EmpId || "")
          .filter((n) => n.trim() !== "");
        setEmployees(names);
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
    fetchCustomers();
    fetchEmployees();
    fetchServiceTypes();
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
    paymentStatus: "Pending",
    description: "",
    requiresFollowUp: false,
    followUpDate: "",
    followUpType: "Call",
    followUpDescription: "",
  };

  const [formData, setFormData] = useState(initialFormState);

  // Close client select popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsClientDropdownOpen(false);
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
    setIsModalOpen(true);
  };

  // Open Form Modal and Autofill for Editing
  const handleEdit = (record) => {
    setEditingId(record.id);

    // Check if client is in standard list
    const matchedClient = clientsList.find(
      (c) => `${c.name} (${c.accountCode})` === record.clientName,
    );

    if (matchedClient) {
      setIsCustomClient(false);
      setFormData({ ...record, customClientName: "" });
    } else {
      setIsCustomClient(true);
      setFormData({ ...record, customClientName: record.clientName });
    }

    setIsModalOpen(true);
  };

  // Create or Update Entry
  const handleSubmit = (e) => {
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

    if (editingId) {
      // Update Existing Entry
      setServices((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? { ...formData, clientName: finalClientName }
            : item,
        ),
      );
    } else {
      // Create New Entry
      const newEntry = {
        ...formData,
        clientName: finalClientName,
        id: `SRV-${String(services.length + 1).padStart(3, "0")}`,
        date: new Date().toISOString().split("T")[0],
      };
      setServices([newEntry, ...services]);
    }

    setIsModalOpen(false);
    setEditingId(null);
    setFormData(initialFormState);
    setIsCustomClient(false);
    setClientSearchQuery("");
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
          <button
            onClick={handleOpenCreateModal}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition shadow"
          >
            <Plus size={18} />
            Log New Service Visit
          </button>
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
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 text-gray-700 text-sm font-semibold border-b border-gray-200">
                  <th className="p-4">Ticket ID</th>
                  <th className="p-4">Client</th>
                  <th className="p-4">Contact Person</th>
                  <th className="p-4">Assigned Tech(s)</th>
                  <th className="p-4">Service Type</th>
                  <th className="p-4">AMC Status</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Payment Status</th>
                  <th className="p-4">Follow-Up</th>
                  <th className="p-4">Description</th>
                  <th className="p-4">Date</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm text-gray-600">
                {filteredServices.length > 0 ? (
                  filteredServices.map((record) => (
                    <tr key={record.id} className="hover:bg-gray-50 transition">
                      <td className="p-4 font-semibold text-blue-600">
                        {record.id}
                      </td>
                      <td className="p-4 font-medium text-gray-800">
                        {record.clientName}
                      </td>
                      <td className="p-4">
                        <div>{record.contactPerson}</div>
                        <div className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                          <Phone size={12} /> {record.contactPhone || "N/A"}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1">
                          {record.assignedEmployees &&
                          record.assignedEmployees.length > 0 ? (
                            record.assignedEmployees.map((emp, i) => (
                              <span
                                key={i}
                                className="bg-gray-100 border border-gray-200 text-gray-700 text-xs px-2 py-0.5 rounded-full"
                              >
                                {emp}
                              </span>
                            ))
                          ) : (
                            <span className="text-gray-400 text-xs">
                              Unassigned
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4">{record.serviceType}</td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                            record.amcStatus === "AMC"
                              ? "bg-green-100 text-green-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {record.amcStatus}
                        </span>
                      </td>
                      <td className="p-4 font-medium text-gray-800">
                        {record.price
                          ? `${Number(record.price).toLocaleString()}`
                          : "-"}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                            record.paymentStatus === "Received"
                              ? "bg-green-100 text-green-700"
                              : record.paymentStatus === "Partial"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {record.paymentStatus || "Pending"}
                        </span>
                      </td>
                      <td className="p-4">
                        {record.requiresFollowUp ? (
                          <div className="flex items-center gap-1.5 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-md w-max">
                            <Calendar size={12} />
                            <span>
                              {record.followUpType}: {record.followUpDate}
                            </span>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs">None</span>
                        )}
                      </td>
                      <td
                        className="p-4 max-w-xs truncate"
                        title={record.description}
                      >
                        {record.description}
                      </td>
                      <td className="p-4 text-gray-500">{record.date}</td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEdit(record)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                            title="Edit Service Entry"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => setPrintRecord(record)}
                            className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-lg transition"
                            title="Print Preview"
                          >
                            <Printer size={16} />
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
          onClose={() => setIsModalOpen(false)}
          className=""
        >
          <form
            onSubmit={handleSubmit}
            className="p-6 space-y-4 overflow-y-auto"
          >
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
            </div>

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
