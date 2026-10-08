import React, { useState, useEffect } from "react";
import { Snackbar, Alert } from "@mui/material";
import { useNavigate } from "react-router-dom";
import {
  FaCar,
  FaTools,
  FaOilCan,
  FaBolt,
  FaSave,
  FaUser,
  FaPhone,
  FaPlus,
  FaTrash,
  FaWrench,
  FaChevronDown,
} from "react-icons/fa";
import axios from "axios";
import { BASE_URL, companyCode } from "../../../databaseName";

const TASK_TYPES = [
  "Suspension & Brakes",
  "AC & Electrical",
  "Routine Lube Service",
  "Engine & Diagnostics",
  "Body & Paint",
  "General Inspection",
  "Other",
];

export default function InspectionForm({ jno, cardData }) {
  const navigate = useNavigate();
  const [jobData, setJobData] = useState(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  useEffect(() => {
    if (cardData) {
      setJobData(cardData);
    } else if (jno) {
      fetchJobData();
    } else {
      prefillFromUser();
    }
  }, [jno, cardData]);

  const fetchJobData = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST&deptno=HO&JobNo=${jno}&searchKey=NA`
      );
      const data = response.data;
      // console.log("data in inspection form:",data)
      // find job by jno
      const matchedJob = Array.isArray(data)
      ? data.find((job) => String(job.jno) === String(jno))
      : null;
      
      console.log("matchedJob in inspection form:",matchedJob)
    if (matchedJob) {
      setJobData(matchedJob);
    } else {
      console.warn("No job found for jno:", jno);
    }
    } catch (err) {
      console.error("Error fetching job data:", err);
      // prefillFromUser();
    }
  };

  const prefillFromUser = () => {
    try {
      const stored = localStorage.getItem("currentUser");
      if (stored) {
        const parsed = JSON.parse(stored);
        const name = parsed?.userDataLogin?.[0]?.sales_man || parsed?.userName || "";
        setJobData({ serviceAdvisor: name });
      }
    } catch {}
  };

  const getEUserName = () => {
    try {
      const stored = localStorage.getItem("currentUser");
      if (stored) {
        const parsed = JSON.parse(stored);
        return parsed?.userDataLogin?.[0]?.sales_man || parsed?.userName || "Workshop User";
      }
    } catch {}
    return "Workshop User";
  };

  const [formData, setFormData] = useState({
    mileage: "",
    customerComplaint: "",
    odometer: "00000",
    fuelLevel: 0,

    exterior: {
      frontBumper: "Good",
      rearBumper: "Good",
      windshield: "Good",
      headlights: "Good",
    },

    tyres: {
      frontLeft: "Good",
      frontRight: "Good",
      rearLeft: "Good",
      rearRight: "Good",
    },

    fluids: {
      engineOil: "Good",
      coolant: "Good",
      brakeFluid: "Good",
    },

    electrical: {
      battery: "Good",
      alternator: "Good",
      horn: "Good",
      lights: "Good",
    },

    recommendations: "",
    tasks: [],
  });

  useEffect(() => {
    if (jno) {
      try {
        const fullSaved = localStorage.getItem("inspectionFormData_" + jno);
        if (fullSaved) {
          const parsed = JSON.parse(fullSaved);
          if (parsed && typeof parsed === "object") {
            const { _vehicleInfo, ...rest } = parsed;
            setFormData(rest);
            if (_vehicleInfo) {
              setJobData(_vehicleInfo);
            }
            return;
          }
        }
      } catch {}
      try {
        const saved = localStorage.getItem("tasks_" + jno);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setFormData((prev) => ({ ...prev, tasks: parsed }));
          }
        }
      } catch {}
    }
  }, [jno]);

  const addTask = () => {
    setFormData((prev) => ({
      ...prev,
      tasks: [
        ...prev.tasks,
        { id: Date.now(), type: TASK_TYPES[0], text: "" },
      ],
    }));
  };

  const removeTask = (id) => {
    setFormData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  };

  const updateTask = (id, field, value) => {
    setFormData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id ? { ...t, [field]: value } : t
      ),
    }));
  };

  const handleChange = (section, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const handleOdometerChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 8);
    setFormData((prev) => ({ ...prev, odometer: value }));
  };

  const handleFuelChange = (e) => {
    setFormData((prev) => ({ ...prev, fuelLevel: parseInt(e.target.value) }));
  };

  const saveInspection = () => {
    const payload = {
      jno,
      customer: jobData?.Customer || jobData?.accdesc || "",
      phone: jobData?.Mobile || jobData?.mobile || "",
      vehicleNumber: jobData?.Regno || jobData?.REGNO || "",
      vehicleModel: jobData?.Model || jobData?.MODEL || "",
      serviceAdvisor: getEUserName(),
      ...formData,
    };
    console.log("Inspection saved:", payload);
    const stored = JSON.parse(localStorage.getItem("inspectedJobs") || "[]");
    if (jno && !stored.includes(jno)) {
      stored.push(jno);
      localStorage.setItem("inspectedJobs", JSON.stringify(stored));
    }
    if (jno) {
      const dataToSave = {
        ...formData,
        _vehicleInfo: {
          Customer: jobData?.Customer || jobData?.accdesc || "",
          Mobile: jobData?.Mobile || jobData?.mobile || "",
          Regno: jobData?.Regno || jobData?.REGNO || "",
          Model: jobData?.Model || jobData?.MODEL || "",
          serviceAdvisor: getEUserName(),
        },
      };
      localStorage.setItem("inspectionFormData_" + jno, JSON.stringify(dataToSave));
      localStorage.setItem("tasks_" + jno, JSON.stringify(formData.tasks));
    }
    setSnackbarOpen(true);
    setTimeout(() => navigate("/enquiryDashboard"), 500);
  };

  const statusOptions = ["Good", "Attention Required", "Replace"];

  return (
    <div className="space-y-6">
      {/* Vehicle Information */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
        <div className="flex items-center gap-2 mb-4">
          <FaCar className="text-indigo-600 h-4 w-4" />
          <h2 className="text-sm font-semibold text-slate-700">
            Vehicle Information
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-500">
              <FaUser className="inline h-3 w-3 mr-1 text-indigo-500" />
              Customer
            </label>
            <input
              value={jobData?.Customer || jobData?.accdesc || ""}
              readOnly
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-slate-100 text-slate-500"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-500">
              <FaPhone className="inline h-3 w-3 mr-1 text-indigo-500" />
              Phone
            </label>
            <input
              value={jobData?.Mobile || jobData?.mobile || ""}
              readOnly
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-slate-100 text-slate-500"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-500">
              Vehicle Number
            </label>
            <input
              value={jobData?.Regno || jobData?.REGNO || ""}
              readOnly
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-slate-100 text-slate-500"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-500">
              Vehicle Model
            </label>
            <input
              value={jobData?.Model || jobData?.MODEL || ""}
              readOnly
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-slate-100 text-slate-500"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-500">
              Mileage (km)
            </label>
            <input
              value={formData.mileage}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, mileage: e.target.value }))
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-500">
              Service Advisor
            </label>
            <input
              value={getEUserName()}
              readOnly
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-slate-100 text-slate-500"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-500">
              Odometer In*
            </label>
            <input
              type="text"
              value={formData.odometer}
              onChange={handleOdometerChange}
              inputMode="numeric"
              pattern="[0-9]*"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-500">
              Fuel Level
            </label>
            <div className="flex items-center gap-3 pt-2">
              <span className="text-[10px] text-slate-400 font-medium">0%</span>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={formData.fuelLevel}
                onChange={handleFuelChange}
                className="flex-1 accent-indigo-600 h-1.5"
              />
              <span className="text-[10px] text-slate-400 font-medium">100%</span>
              <span className="text-xs font-semibold text-slate-700 min-w-[3rem] text-right">
                {formData.fuelLevel}%
              </span>
            </div>
          </div>
        </div>
      </div>

      <CollapsibleSection icon={<FaCar className="text-indigo-600 h-4 w-4" />} title="Exterior Inspection">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InspectionSelect
            label="Front Bumper"
            value={formData.exterior.frontBumper}
            options={statusOptions}
            onChange={(value) => handleChange("exterior", "frontBumper", value)}
          />
          <InspectionSelect
            label="Rear Bumper"
            value={formData.exterior.rearBumper}
            options={statusOptions}
            onChange={(value) => handleChange("exterior", "rearBumper", value)}
          />
          <InspectionSelect
            label="Windshield"
            value={formData.exterior.windshield}
            options={statusOptions}
            onChange={(value) => handleChange("exterior", "windshield", value)}
          />
          <InspectionSelect
            label="Headlights"
            value={formData.exterior.headlights}
            options={statusOptions}
            onChange={(value) => handleChange("exterior", "headlights", value)}
          />
        </div>
      </CollapsibleSection>

      <CollapsibleSection icon={<FaTools className="text-indigo-600 h-4 w-4" />} title="Tyre Inspection">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Object.keys(formData.tyres).map((key) => (
            <InspectionSelect
              key={key}
              label={key
                .replace(/([A-Z])/g, " $1")
                .replace(/^./, (s) => s.toUpperCase())}
              value={formData.tyres[key]}
              options={["Good", "Replace Soon", "Replace Immediately"]}
              onChange={(value) => handleChange("tyres", key, value)}
            />
          ))}
        </div>
      </CollapsibleSection>

      <CollapsibleSection icon={<FaOilCan className="text-indigo-600 h-4 w-4" />} title="Fluid Inspection">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Object.keys(formData.fluids).map((key) => (
            <InspectionSelect
              key={key}
              label={key
                .replace(/([A-Z])/g, " $1")
                .replace(/^./, (s) => s.toUpperCase())}
              value={formData.fluids[key]}
              options={["Good", "Low", "Leak Found"]}
              onChange={(value) => handleChange("fluids", key, value)}
            />
          ))}
        </div>
      </CollapsibleSection>

      <CollapsibleSection icon={<FaBolt className="text-indigo-600 h-4 w-4" />} title="Electrical Inspection">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Object.keys(formData.electrical).map((key) => (
            <InspectionSelect
              key={key}
              label={key
                .replace(/([A-Z])/g, " $1")
                .replace(/^./, (s) => s.toUpperCase())}
              value={formData.electrical[key]}
              options={["Good", "Weak", "Repair Required"]}
              onChange={(value) => handleChange("electrical", key, value)}
            />
          ))}
        </div>
      </CollapsibleSection>

      <CollapsibleSection title="Customer Complaint">
        <textarea
          rows={3}
          value={formData.customerComplaint}
          onChange={(e) =>
            setFormData((prev) => ({
              ...prev,
              customerComplaint: e.target.value,
            }))
          }
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
          placeholder="Enter customer complaints..."
        />
      </CollapsibleSection>

      <CollapsibleSection title="Advisor Recommendations">
        <textarea
          rows={3}
          value={formData.recommendations}
          onChange={(e) =>
            setFormData((prev) => ({
              ...prev,
              recommendations: e.target.value,
            }))
          }
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
          placeholder="Recommended services..."
        />
      </CollapsibleSection>

      <CollapsibleSection
        icon={<FaWrench className="text-indigo-600 h-4 w-4" />}
        title="Task Checklist"
        headerRight={
          <button
            onClick={addTask}
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-all"
          >
            <FaPlus size={10} />
            Add Task
          </button>
        }
      >
        <p className="text-[10px] text-slate-400 mb-3">
          Define tasks that will appear in the team assignment screen when dispatching this job.
        </p>

        {formData.tasks.length === 0 && (
          <p className="text-xs text-slate-400 italic text-center py-4">
            No tasks defined. Click "Add Task" to create a checklist.
          </p>
        )}

        <div className="space-y-3">
          {formData.tasks.map((task, idx) => (
            <div
              key={task.id}
              className="bg-white border border-slate-200 rounded-lg p-3 flex flex-col sm:flex-row gap-3 items-start sm:items-center"
            >
              <span className="text-[10px] font-bold text-slate-400 min-w-[1.5rem]">
                #{idx + 1}
              </span>
              <select
                value={task.type}
                onChange={(e) => updateTask(task.id, "type", e.target.value)}
                className="w-full sm:w-auto text-xs bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                {TASK_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <input
                value={task.text}
                onChange={(e) => updateTask(task.id, "text", e.target.value)}
                placeholder="Describe the task..."
                className="flex-1 w-full text-xs border border-slate-300 rounded-lg px-3 py-1.5 focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
              <button
                onClick={() => removeTask(task.id)}
                className="text-slate-400 hover:text-red-500 p-1 transition-colors"
              >
                <FaTrash size={12} />
              </button>
            </div>
          ))}
        </div>
      </CollapsibleSection>

      {/* Footer */}
      <div className="flex justify-end pt-2">
        <button
          onClick={saveInspection}
          className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg shadow-md hover:shadow-indigo-500/20 transition-all flex items-center gap-2"
        >
          <FaSave />
          Save Inspection
        </button>
      </div>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={2500}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity="success"
          variant="filled"
          sx={{ fontSize: "0.85rem" }}
        >
          Inspection saved successfully!
        </Alert>
      </Snackbar>
    </div>
  );
}

function CollapsibleSection({ icon, title, headerRight, defaultExpanded = true, children }) {
  // const [expanded, setExpanded] = useState(defaultExpanded);
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50">
      <div
        className="flex items-center justify-between p-5 cursor-pointer select-none"
        onClick={() => setExpanded((prev) => !prev)}
      >
        <div className="flex items-center gap-2">
          {icon}
          <h2 className="text-sm font-semibold text-slate-700">{title}</h2>
        </div>
        <div className="flex items-center gap-2">
          {headerRight}
          <FaChevronDown
            size={12}
            className={`text-slate-400 transition-transform duration-200 ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </div>
      </div>
      {expanded && <div className="px-5 pb-5">{children}</div>}
    </div>
  );
}

function InspectionSelect({ label, value, onChange, options }) {
  return (
    <div className="space-y-1">
      <label className="text-[11px] font-semibold text-slate-500">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}
