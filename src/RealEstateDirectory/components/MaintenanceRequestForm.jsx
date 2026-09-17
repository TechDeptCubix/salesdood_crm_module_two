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
  Search
} from "lucide-react";
import { useNavigate } from "react-router-dom";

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
}) => {
  const isEditing = !!request;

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
    RequestSource: request?.RequestSource || "Admin",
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

  const handleSubmit = () => {
    if (!formData.Title.trim()) return alert("Title is required");
    if (!formData.Description.trim()) return alert("Description is required");
    if (!formData.RequestedBy.trim()) return alert("Requested By is required");
    onSave({ ...formData, Photos: photos, mode: isEditing ? "EDIT" : "ENTRY" });
  };

  const categories = [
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

  const subCategories = {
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

  const priorities = ["Low", "Medium", "High", "Urgent"];

  const priorityColors = {
    Low: "bg-slate-100 text-slate-600 border-slate-200",
    Medium: "bg-blue-100 text-blue-700 border-blue-200",
    High: "bg-orange-100 text-orange-700 border-orange-200",
    Urgent: "bg-red-100 text-red-700 border-red-200",
  };

  const requestSources = ["Admin", "Tenant", "Staff", "Walk-in", "Portal", "Phone", "Email"];

  const timeSlots = [
    "Morning (8AM - 12PM)",
    "Afternoon (12PM - 4PM)",
    "Evening (4PM - 8PM)",
    "Any Time",
  ];

  const warrantyOptions = ["Under Warranty", "Out of Warranty", "Unknown", "N/A"];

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
                {b.BuildingCode} ({b.BuildingName || b.name})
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

              {/* <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Unit {fetchingContracts && <span className="text-indigo-500">(Loading...)</span>}
                </label>
                <select
                  value={formData.UnitID}
                  onChange={(e) => {
                    const val = e.target.value;
                    const selected = contractData.find(
                      (c) => String(c.Unit_id) === String(val)
                    );
                    setFormData((prev) => ({
                      ...prev,
                      UnitID: val,
                      RequestedBy: selected?.Tenant?.trim() || prev.RequestedBy,
                      RequesterContact: (selected?.Primary_Phone || selected?.Alternate_Phone || "").trim() || prev.RequesterContact,
                      RequesterContractNo: selected?.contractNo || prev.RequesterContractNo,
                    }));
                  }}
                  className="w-full px-3 py-2 bg-gray-200 border border-slate-200  rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Select Unit</option>
                  {contractData.length > 0 ? (
                    contractData
                      .filter((c) => c.Unit_id)
                      .map((c) => (
                        <option key={c.Unit_id} value={c.Unit_id}>
                          {c.Unit_name || c.Unit_id}
                          {c.Tenant ? ` - ${c.Tenant.trim()}` : ""}
                        </option>
                      ))
                  ) : (
                    units
                      .filter(
                        (u) =>
                          !formData.BuildingID ||
                          String(u.BuildingID || u.buildingId) ===
                          String(formData.BuildingID)
                      )
                      .map((u) => (
                        <option key={u.UnitID || u.id} value={u.UnitID || u.id}>
                          {u.UnitNo || u.unitNo || u.UnitName || u.name}
                        </option>
                      ))
                  )}
                </select>
              </div> */}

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
                <div className="relative">
                  <ClipboardList size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <select
                    value={formData.RequestSource}
                    onChange={setField("RequestSource")}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
                  >
                    {requestSources.map((rs) => (
                      <option key={rs} value={rs}>
                        {rs}
                      </option>
                    ))}
                  </select>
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
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Sub-Category
                </label>
                <select
                  value={formData.SubCategory}
                  onChange={setField("SubCategory")}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Select Sub-Category</option>
                  {(subCategories[formData.Category] || []).map((sc) => (
                    <option key={sc} value={sc}>
                      {sc}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Warranty Status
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

          {/* <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <FileText size={16} className="text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Assignment & Schedule
              </h3>
            </div>

           <div>
  <label className="block text-xs font-semibold text-slate-500 mb-1">
    Assigned To (Staff)
  </label>

  <input
    type="text"
    value={formData.AssignedTo}
    onChange={setField("AssignedTo")}
    placeholder="Enter staff name"
    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
  />
</div>

<div>
  <label className="block text-xs font-semibold text-slate-500 mb-1">
    Vendor / Contractor
  </label>

  <div className="relative">
    <Truck
      size={14}
      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
    />

    <input
      type="text"
      value={formData.VendorID}
      onChange={setField("VendorID")}
      placeholder="Enter vendor / contractor"
      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
    />
  </div>
</div>

            <div className="grid grid-cols-2 justify-center items-center gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Due Date *
                </label>
                <input
                  type="date"
                  value={formData.DueDate}
                  onChange={setField("DueDate")}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Preferred Time Slot
                </label>
                <div className="relative">
                  <Clock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <select
                    value={formData.PreferredTimeSlot}
                    onChange={setField("PreferredTimeSlot")}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Any Time</option>
                    {timeSlots.map((ts) => (
                      <option key={ts} value={ts}>
                        {ts}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Estimated Cost (AED)
              </label>
              <input
                type="number"
                value={formData.EstimatedCost}
                onChange={setField("EstimatedCost")}
                placeholder="0.00"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {isEditing && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    Actual Cost (AED)
                  </label>
                  <input
                    type="number"
                    value={formData.ActualCost}
                    onChange={setField("ActualCost")}
                    placeholder="0.00"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    Completion Date
                  </label>
                  <input
                    type="date"
                    value={formData.CompletionDate}
                    onChange={setField("CompletionDate")}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    Status
                  </label>
                  <select
                    value={formData.Status}
                    onChange={setField("Status")}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="PENDING">Pending</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>
              </>
            )}
          </div> */}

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
    </div>
  );
};

export default MaintenanceRequestForm;
