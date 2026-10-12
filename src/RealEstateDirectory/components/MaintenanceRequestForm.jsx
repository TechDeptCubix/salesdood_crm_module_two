import React, { useState } from "react";
import {
  Save,
  X,
  Camera,
  Upload,
  Trash2,
  FileText,
  User,
  Phone,
  Clock,
  Shield,
  Truck,
  Repeat,
  ClipboardList,
  MessageSquare,
  ArrowLeft,
  Search,
  Plus
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const ASSIGNMENT_STATUSES = [
  "UNASSIGNED",
  "ASSIGNED",
  "ESCALATED",
  "REASSIGNED",
  "CANCELLED",
];

const resolveAssignmentStatus = (value) => {
  const raw = String(value || "").trim().toUpperCase().replace(/\s+/g, "_");
  if (raw === "ESCALATE") return "ESCALATED";
  if (raw === "REASSIGN") return "REASSIGNED";
  if (ASSIGNMENT_STATUSES.includes(raw)) return raw;
  if (["IN_PROGRESS", "COMPLETED", "FINISHED"].includes(raw)) return "ASSIGNED";
  return "UNASSIGNED";
};

const DEFAULT_CATEGORIES = [
  "Plumbing",
  "Electrical",
  "HVAC",
  "Painting",
  "General",
  "Appliance",
  "Structural",
  "Pest Control",
  "Elevator",
  "Fire Safety",
  "Landscaping",
  "Cleaning",
  "Security",
  "IT/Network",
];

const DEFAULT_SUBCATEGORIES = {
  Plumbing: ["Leak Repair", "Drainage", "Water Heater", "Pipe Burst", "Tap/Faucet", "Toilet", "Other"],
  Electrical: ["Wiring", "Switch/Socket", "Lighting", "Circuit Breaker", "Power Outage", "Generator", "Other"],
  HVAC: ["AC Not Cooling", "AC Noise", "Thermostat", "Duct Cleaning", "Refrigerant Leak", "Ventilation", "Other"],
  Painting: ["Interior", "Exterior", "Touch Up", "Water Damage", "Cracks", "Other"],
  Appliance: ["Washing Machine", "Dishwasher", "Oven/Stove", "Refrigerator", "Microwave", "Other"],
  Structural: ["Cracks", "Ceiling", "Wall", "Foundation", "Waterproofing", "Other"],
  "Pest Control": ["Cockroach", "Ants", "Termites", "Rodents", "Mosquitoes", "Other"],
  Elevator: ["Breakdown", "Odd Noise", "Door Issue", "Emergency Stop", "Scheduled Maintenance", "Other"],
  "Fire Safety": ["Alarm", "Extinguisher", "Sprinkler", "Emergency Light", "Other"],
  Landscaping: ["Garden", "Irrigation", "Tree Trimming", "Lawn", "Other"],
  Cleaning: ["Deep Clean", "Carpet", "Window", "Common Area", "Other"],
  Security: ["CCTV", "Access Control", "Guard", "Alarm System", "Other"],
  "IT/Network": ["Internet", "Cabling", "Server Room", "Wi-Fi", "Other"],
  General: ["Miscellaneous", "Complaint", "Suggestion", "Other"],
};

const DEFAULT_REQUEST_SOURCES = [
  "Admin",
  "Staff",
  "Walk-in",
  "Portal",
  "Phone",
  "Email",
];

const CUSTOM_LISTS_STORAGE_KEY = "maintenance_custom_master_lists";

const mergeUnique = (base, extra) => {
  const seen = new Set();
  return [...(Array.isArray(base) ? base : []), ...(Array.isArray(extra) ? extra : [])].filter(
    (item) => {
      const value = String(item || "").trim();
      if (!value) return false;
      const key = value.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }
  );
};

const isDuplicateOption = (options, value) =>
  options.some((option) => option.toLowerCase() === value.trim().toLowerCase());

const loadCustomLists = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(CUSTOM_LISTS_STORAGE_KEY) || "{}");
    return {
      requestSources: Array.isArray(stored.requestSources) ? stored.requestSources : [],
      categories: Array.isArray(stored.categories) ? stored.categories : [],
      subCategories:
        stored.subCategories && typeof stored.subCategories === "object"
          ? stored.subCategories
          : {},
    };
  } catch {
    return { requestSources: [], categories: [], subCategories: {} };
  }
};

const MaintenanceRequestForm = ({
  request = null,
  onSave,
  onCancel,
  buildings = [],
  units = [],
  staff = [],
  vendors = [],
  contractData = [],
  fetchingContracts = false,
  onBuildingChange,
  onContractSearch,
  selectedBuildingForContract = "",
  assignmentStatus = "",
}) => {
  const isEditing = !!request;
  const currentAssignmentStatus = resolveAssignmentStatus(
    assignmentStatus || request?.AssignmentStatus || request?.Status
  );

  const [formData, setFormData] = useState({
    Title: request?.Title || "",
    Description: request?.Description || "",
    BuildingID: request?.BuildingID || "",
    UnitID: request?.UnitID || "",
    Floor: request?.Floor || "",
    RoomArea: request?.RoomArea || "",
    Priority: request?.Priority || "Medium",
    Category: request?.Category || "General",
    SubCategory: request?.SubCategory || "",
    RequestedBy: request?.RequestedBy || "",
    RequesterContact: request?.RequesterContact || "",
    RequesterContractNo: request?.RequesterContractNo || "",
    RequestSource: request?.RequestSource || "",
    AssignedTo: request?.AssignedTo || "",
    VendorID: request?.VendorID || "",
    EstimatedCost: request?.EstimatedCost || "",
    ActualCost: request?.ActualCost || "",
    DueDate: request?.DueDate || "",
    PreferredTimeSlot: request?.PreferredTimeSlot || "",
    CompletionDate: request?.CompletionDate || "",
    Status: request?.Status || "PENDING",
    AccessInstructions: request?.AccessInstructions || "",
    IsRecurring: request?.IsRecurring || false,
    RecurrenceFrequency: request?.RecurrenceFrequency || "",
    WarrantyStatus: request?.WarrantyStatus || "",
    InternalNotes: request?.InternalNotes || "",
    Remarks: request?.Remarks || "",
  });

  const [photos, setPhotos] = useState(request?.Photos || []);
  const [contractSearchQuery, setContractSearchQuery] = useState("");
  const [showContractResults, setShowContractResults] = useState(false);
  const [customLists, setCustomLists] = useState(loadCustomLists);
  const [masterModal, setMasterModal] = useState(null);

  const navigate = useNavigate();

  const setField = (key) => (e) =>
    setFormData((prev) => ({ ...prev, [key]: e.target.value }));

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files || []);
    const newPhotos = files.map((file) => ({
      id: Date.now() + Math.random(),
      name: file.name,
      url: URL.createObjectURL(file),
      type: file.type.includes("video") ? "video" : "image",
    }));
    setPhotos((prev) => [...prev, ...newPhotos]);
  };

  const removePhoto = (photoId) => {
    setPhotos((prev) => prev.filter((p) => p.id !== photoId));
  };

  const buildPayload = () => {
    const now = new Date().toISOString();
    const currentUser = localStorage.getItem("currentUserName") || "ADMIN";
    return {
      CmpCode: localStorage.getItem("companyCode") || "SUNRISEWEB",
      mode: isEditing ? "EDIT" : "ENTRY",
      TicketNo: request?.TicketNo || 0,
      BuildingID: formData.BuildingID || "",
      RequesterContractNo: formData.RequesterContractNo || "",
      RequesterContact: formData.RequesterContact || "",
      RequestedBy: formData.RequestedBy || "",
      UnitID: formData.UnitID || "",
      RequestSource: formData.RequestSource || "Admin",
      RoomFloor: formData.Floor || "",
      Priority: formData.Priority || "Medium",
      Category: formData.Category || "General",
      SubCategory: formData.SubCategory || "",
      WarrantyStatus: formData.WarrantyStatus || "",
      IssueTitle: formData.Title || "",
      IssueDescription: formData.Description || "",
      Remarks: formData.Remarks || "",
      Photopath: photos[0]?.name || "",
      DeptNo: localStorage.getItem("currentSelectedDepartment") || "10",
      EntryDate: request?.EntryDate || now,
      EntryBy: request?.EntryBy || currentUser,
      EditDate:  null,
      EditBy: "UNASSIGNED",
      // EditBy: currentAssignmentStatus,
    };
  };

  const handleSubmit = () => {
    if (!formData.Title.trim()) return alert("Title is required");
    if (!formData.Description.trim()) return alert("Description is required");
    if (!formData.RequestedBy.trim()) return alert("Requested By is required");
    onSave(buildPayload());
  };

  const requestSourceOptions = mergeUnique(DEFAULT_REQUEST_SOURCES, [
    formData.RequestSource,
    ...customLists.requestSources,
  ]);

  const categoryOptions = mergeUnique(DEFAULT_CATEGORIES, [
    formData.Category,
    ...customLists.categories,
  ]);

  const subCategoryOptions = (category) =>
    mergeUnique(DEFAULT_SUBCATEGORIES[category] || [], [
      category === formData.Category ? formData.SubCategory : "",
      ...(customLists.subCategories[category] || []),
    ]);

  const persistCustomLists = (next) => {
    localStorage.setItem(CUSTOM_LISTS_STORAGE_KEY, JSON.stringify(next));
    return next;
  };

  const openMasterModal = (config) => setMasterModal({ ...config, value: "" });

  const handleAddMasterValue = () => {
    if (!masterModal) return;
    const name = masterModal.value.trim();
    if (!name) return;

    if (masterModal.type === "subCategory") {
      const category = formData.Category;
      if (!category) return alert("Select Category first");
      if (isDuplicateOption(subCategoryOptions(category), name)) {
        return alert("Sub-Category already exists.");
      }
      setCustomLists((prev) =>
        persistCustomLists({
          ...prev,
          subCategories: {
            ...prev.subCategories,
            [category]: [...(prev.subCategories[category] || []), name],
          },
        })
      );
      setFormData((prev) => ({ ...prev, SubCategory: name }));
    } else if (masterModal.type === "category") {
      if (isDuplicateOption(categoryOptions, name)) {
        return alert("Category already exists.");
      }
      setCustomLists((prev) =>
        persistCustomLists({ ...prev, categories: [...prev.categories, name] })
      );
      setFormData((prev) => ({ ...prev, Category: name, SubCategory: "" }));
    } else {
      if (isDuplicateOption(requestSourceOptions, name)) {
        return alert("Request Source already exists.");
      }
      setCustomLists((prev) =>
        persistCustomLists({ ...prev, requestSources: [...prev.requestSources, name] })
      );
      setFormData((prev) => ({ ...prev, RequestSource: name }));
    }

    setMasterModal(null);
  };

  const priorities = ["Low", "Medium", "High", "Urgent"];

  const priorityColors = {
    Low: "bg-slate-100 text-slate-600 border-slate-200",
    Medium: "bg-blue-100 text-blue-700 border-blue-200",
    High: "bg-orange-100 text-orange-700 border-orange-200",
    Urgent: "bg-red-100 text-red-700 border-red-200",
  };

  const timeSlots = [
    "Morning (8AM - 12PM)",
    "Afternoon (12PM - 4PM)",
    "Evening (4PM - 8PM)",
    "Any Time",
  ];

  const warrantyOptions = ["Under Contract", "Out of Contract", "Unknown"];

  const recurrenceOptions = ["Weekly", "Bi-Weekly", "Monthly", "Quarterly", "Semi-Annual", "Annual"];

  const handleCancel = () => {
    navigate("/maintenanceRegister");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
            <FileText size={20} className="text-indigo-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {isEditing ? "Edit Maintenance Request" : "New Maintenance Request"}
            </h2>
            <p className="text-xs text-slate-500">
              {isEditing ? "Update request details" : "Submit a new maintenance request"}
            </p>
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">
            Building
          </label>
          <select
            value={formData.BuildingID}
            onChange={(e) => {
              const val = e.target.value;
              setFormData((prev) => ({
                ...prev,
                BuildingID: val,
                UnitID: "",
                RequestedBy: "",
                RequesterContact: "",
                RequesterContractNo: "",
              }));
              if (onBuildingChange) onBuildingChange(val);
            }}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Select Building</option>
            {buildings.map((b) => (
              <option key={b.BuildingID || b.id} value={b.BuildingID || b.id}>
                {/* {b.BuildingCode} ({b.BuildingName || b.name}) */}
                {b.BuildingID}{"  "} ({b.BuildingName || b.name} - {b.BuildingCode} )
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={handleCancel}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600 mb-6 transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Maintenance Register
        </button>
      </div>

      {formData.BuildingID && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Search size={16} className="text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Search Tenant / Contract
            </h3>
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={contractSearchQuery}
              onChange={(e) => {
                const val = e.target.value;
                setContractSearchQuery(val);
                if (onContractSearch) {
                  onContractSearch(formData.BuildingID, val.trim() || "-");
                  setShowContractResults(val.trim().length > 0);
                }
              }}
              onFocus={() => {
                if (contractData.length > 0) setShowContractResults(true);
              }}
              placeholder="Search by tenant name, unit, contract no..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
            />
            {fetchingContracts && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-indigo-600" />
              </div>
            )}
          </div>

          {showContractResults && contractData.length > 0 && (
            <div className="max-h-64 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100">
              {contractData.map((c, idx) => (
                <button
                  key={`${c.Unit_id}-${c.contractNo}-${idx}`}
                  type="button"
                  onClick={() => {
                    setFormData((prev) => ({
                      ...prev,
                      UnitID: c.Unit_id || "",
                      RequestedBy: c.Tenant?.trim() || "",
                      RequesterContact: (c.Primary_Phone || c.Alternate_Phone || "").trim(),
                      RequesterContractNo: c.contractNo || "",
                    }));
                    setShowContractResults(false);
                    setContractSearchQuery(c.Tenant?.trim() || c.Unit_name || "");
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-indigo-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        {c.Unit_name || c.Unit_id}
                        <span className="ml-2 text-xs font-normal text-slate-500">
                          ({c.Type})
                        </span>
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {c.Tenant?.trim()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-indigo-600">
                        {c.contractNo}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {c.status}
                      </p>
                    </div>
                  </div>
                  {(c.Primary_Phone || c.Alternate_Phone) && (
                    <p className="text-[11px] text-slate-500 mt-1">
                      {c.Primary_Phone?.trim() || c.Alternate_Phone?.trim()}
                    </p>
                  )}
                </button>
              ))}
            </div>
          )}

          {showContractResults && contractData.length === 0 && !fetchingContracts && (
            <p className="text-xs text-slate-400 text-center py-2">
              No contracts found. Try a different search term.
            </p>
          )}
        </div>
      )}



      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">



        <div className="xl:col-span-2 space-y-6">


          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">

            <div className=" flex items-center gap-2 pb-3 border-b border-slate-100">
              <User size={16} className="text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Requester Information
              </h3>
            </div>



            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Contact Number
                </label>
                <div className="relative">
                  <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={formData.RequesterContact}
                    readOnly
                    placeholder="+971 XX XXX XXXX"
                    className="w-full pl-9 pr-3 py-2 bg-gray-200 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 cursor-not-allowed"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Contract Number
                </label>
                <div className="relative">
                  <ClipboardList size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                  <input
                    type="text"
                    value={formData.RequesterContractNo}
                    readOnly
                    className="w-full pl-9 pr-3 py-2 bg-gray-200 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 cursor-not-allowed"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Requested By *
                </label>
                <div className="relative">
                  <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={formData.RequestedBy}
                    readOnly
                    placeholder="Tenant / Staff name"
                    className="w-full pl-9 pr-3 py-2 bg-gray-200 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Unit {fetchingContracts && (
                    <span className="text-indigo-500">(Loading...)</span>
                  )}
                </label>

                <input
                  type="text"
                  value={
                    contractData.find(
                      (c) => String(c.Unit_id) === String(formData.UnitID)
                    )?.Unit_name ||
                    units.find(
                      (u) =>
                        String(u.UnitID || u.id) === String(formData.UnitID)
                    )?.UnitNo ||
                    formData.UnitID ||
                    ""
                  }
                  readOnly
                  placeholder="Unit"
                  className="w-full px-3 py-2 bg-gray-200 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 cursor-not-allowed focus:outline-none"
                />
              </div>



            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <FileText size={16} className="text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Request Details
              </h3>
            </div>




            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">




              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Request Source
                </label>
                <div className="relative flex gap-2">
                  <ClipboardList size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <select
                    value={formData.RequestSource}
                    onChange={setField("RequestSource")}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
                  >
                    {requestSourceOptions.map((rs) => (
                      <option key={rs} value={rs}>
                        {rs}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    title="Add New Request Source"
                    onClick={() =>
                      openMasterModal({
                        type: "requestSource",
                        title: "Add New Request Source",
                        label: "Request Source Name",
                        placeholder: "e.g. WhatsApp",
                      })
                    }
                    className="shrink-0 px-2.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Floor / Room
                </label>
                <input
                  type="text"
                  value={formData.Floor}
                  onChange={setField("Floor")}
                  placeholder="e.g. 3rd Floor, Room 301"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Priority *
              </label>
              <div className="flex gap-2">
                {priorities.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, Priority: p }))
                    }
                    className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all ${formData.Priority === p
                      ? priorityColors[p] + " ring-2 ring-offset-1 ring-current"
                      : "bg-white text-slate-400 border-slate-200 hover:border-slate-300"
                      }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Category *
                </label>
                <div className="flex gap-2">
                  <select
                    value={formData.Category}
                    onChange={(e) => {
                      setFormData((prev) => ({
                        ...prev,
                        Category: e.target.value,
                        SubCategory: "",
                      }));
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
                  >
                    {categoryOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    title="Add New Category"
                    onClick={() =>
                      openMasterModal({
                        type: "category",
                        title: "Add New Category",
                        label: "Category Name",
                        placeholder: "e.g. Carpentry",
                      })
                    }
                    className="shrink-0 px-2.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Sub-Category
                </label>
                <div className="flex gap-2">
                  <select
                    value={formData.SubCategory}
                    onChange={setField("SubCategory")}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Select Sub-Category</option>
                    {subCategoryOptions(formData.Category).map((sc) => (
                      <option key={sc} value={sc}>
                        {sc}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    title="Add New Sub-Category"
                    onClick={() =>
                      openMasterModal({
                        type: "subCategory",
                        title: `Add New Sub-Category${formData.Category ? ` (${formData.Category})` : ""}`,
                        label: "Sub-Category Name",
                        placeholder: "e.g. Door Lock",
                      })
                    }
                    className="shrink-0 px-2.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Contract Status
                </label>
                <div className="relative">
                  <Shield size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <select
                    value={formData.WarrantyStatus}
                    onChange={setField("WarrantyStatus")}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Select Status</option>
                    {warrantyOptions.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>
              </div>



            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Issue Title *
              </label>
              <input
                type="text"
                value={formData.Title}
                onChange={setField("Title")}
                placeholder="Brief description of the issue"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Issue Description *
              </label>
              <textarea
                rows={4}
                value={formData.Description}
                onChange={setField("Description")}
                placeholder="Detailed description of the maintenance issue..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>


        </div>



        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Camera size={16} className="text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Photos & Attachments
              </h3>
            </div>

            <label className="flex items-center justify-center gap-2 w-full py-3 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:bg-slate-50 hover:border-indigo-400 transition-all">
              <Upload size={16} className="text-slate-400" />
              <span className="text-sm font-medium text-slate-500">
                Upload Photos
              </span>
              <input
                type="file"
                accept="image/*,video/*"
                multiple
                className="hidden"
                onChange={handlePhotoUpload}
              />
            </label>

            {photos.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="relative w-20 h-20 rounded-lg overflow-hidden border border-slate-200 bg-slate-900 group shadow-sm"
                  >
                    {photo.type === "video" ? (
                      <div className="w-full h-full flex items-center justify-center bg-slate-800 text-white">
                        <Camera size={16} className="text-slate-400" />
                      </div>
                    ) : (
                      <img
                        src={photo.url}
                        alt={photo.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => removePhoto(photo.id)}
                      className="absolute top-1 right-1 p-0.5 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={10} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <MessageSquare size={16} className="text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Notes
              </h3>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Remarks
              </label>
              <textarea
                rows={3}
                value={formData.Remarks}
                onChange={setField("Remarks")}
                placeholder="Additional notes..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>


        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
        <button
          onClick={onCancel}
          className="inline-flex items-center gap-2 px-5 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-semibold shadow-2xs transition-all"
        >
          <X size={16} /> Cancel
        </button>
        <button
          onClick={handleSubmit}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all"
        >
          <Save size={16} /> {isEditing ? "Update Request" : "Submit Request"}
        </button>
      </div>

      {masterModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-slate-200 bg-slate-50">
              <h2 className="text-sm font-bold text-slate-800">{masterModal.title}</h2>
              <button
                type="button"
                onClick={() => setMasterModal(null)}
                className="text-slate-400 hover:text-slate-600 transition"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {masterModal.label} *
                </label>
                <input
                  type="text"
                  autoFocus
                  placeholder={masterModal.placeholder}
                  value={masterModal.value}
                  onChange={(e) =>
                    setMasterModal((prev) => ({ ...prev, value: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddMasterValue();
                  }}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setMasterModal(null)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddMasterValue}
                  disabled={!masterModal.value.trim()}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MaintenanceRequestForm;
