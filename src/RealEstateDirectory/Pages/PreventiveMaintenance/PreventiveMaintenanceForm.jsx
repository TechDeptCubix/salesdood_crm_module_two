import React, { useState, useEffect } from "react";
import { ArrowLeft, Save, X } from "lucide-react";
import {
  BUILDINGS,
  UNITS,
  ASSETS,
  SERVICES,
  FREQUENCY_UNITS,
} from "./mockData";

const PreventiveMaintenanceForm = ({
  plan,
  onSave,
  onBack,
}) => {
  const isEdit = !!plan;

  const [formData, setFormData] = useState({
    building: "",
    unit: "",
    asset: "",
    service: "",
    startDate: "",
    lastServiceDate: "",
    frequencyValue: 6,
    frequencyUnit: "Months",
    status: "ACTIVE",
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (plan) {
      setFormData({
        building: plan.building || "",
        unit: plan.unit || "",
        asset: plan.asset || "",
        service: plan.service || "",
        startDate: plan.startDate || "",
        lastServiceDate: plan.lastServiceDate || "",
        frequencyValue: plan.frequencyValue || 6,
        frequencyUnit: plan.frequencyUnit || "Months",
        status: plan.status || "ACTIVE",
      });
    }
  }, [plan]);

  const calculateNextServiceDate = (lastDate, freqValue, freqUnit) => {
    if (!lastDate) return "";
    const d = new Date(lastDate);
    switch (freqUnit) {
      case "Days":
        d.setDate(d.getDate() + Number(freqValue));
        break;
      case "Weeks":
        d.setDate(d.getDate() + Number(freqValue) * 7);
        break;
      case "Months":
        d.setMonth(d.getMonth() + Number(freqValue));
        break;
      case "Years":
        d.setFullYear(d.getFullYear() + Number(freqValue));
        break;
      default:
        break;
    }
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const nextServiceDate = calculateNextServiceDate(
    formData.lastServiceDate,
    formData.frequencyValue,
    formData.frequencyUnit
  );

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.building) newErrors.building = "Building is required";
    if (!formData.asset) newErrors.asset = "Asset is required";
    if (!formData.service) newErrors.service = "Service is required";
    if (!formData.startDate) newErrors.startDate = "Start date is required";
    if (!formData.lastServiceDate)
      newErrors.lastServiceDate = "Last service date is required";
    if (!formData.frequencyValue || formData.frequencyValue < 1)
      newErrors.frequencyValue = "Frequency must be at least 1";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...formData,
      nextServiceDate,
      frequencyValue: Number(formData.frequencyValue),
    };

    onSave(payload, isEdit);
  };

  const inputClass =
    "w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-800 transition-all focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/10";
  const inputNormal = `${inputClass} border-slate-200`;
  const inputError = `${inputClass} border-red-300`;
  const labelClass =
    "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5";

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={onBack}
          className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {isEdit ? "Edit PM Plan" : "Create Preventive Maintenance Plan"}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {isEdit
              ? `Editing ${plan.pmNo}`
              : "Schedule a new preventive maintenance plan."}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Asset Information
            </h2>
          </div>
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Building *</label>
              <select
                value={formData.building}
                onChange={(e) => handleChange("building", e.target.value)}
                className={
                  errors.building
                    ? `${inputError} cursor-not-allowed`
                    : inputNormal
                }
              >
                <option value="">Select Building</option>
                {BUILDINGS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              {errors.building && (
                <p className="text-xs text-red-500 mt-1">{errors.building}</p>
              )}
            </div>

            <div>
              <label className={labelClass}>Unit</label>
              <select
                value={formData.unit}
                onChange={(e) => handleChange("unit", e.target.value)}
                className={inputNormal}
              >
                <option value="">Select Unit</option>
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Asset *</label>
              <select
                value={formData.asset}
                onChange={(e) => handleChange("asset", e.target.value)}
                className={
                  errors.asset
                    ? `${inputError} cursor-not-allowed`
                    : inputNormal
                }
              >
                <option value="">Select Asset</option>
                {ASSETS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
              {errors.asset && (
                <p className="text-xs text-red-500 mt-1">{errors.asset}</p>
              )}
            </div>

            <div>
              <label className={labelClass}>Maintenance Service *</label>
              <select
                value={formData.service}
                onChange={(e) => handleChange("service", e.target.value)}
                className={
                  errors.service
                    ? `${inputError} cursor-not-allowed`
                    : inputNormal
                }
              >
                <option value="">Select Service</option>
                {SERVICES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {errors.service && (
                <p className="text-xs text-red-500 mt-1">{errors.service}</p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Schedule
            </h2>
          </div>
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Start Date *</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => handleChange("startDate", e.target.value)}
                className={
                  errors.startDate
                    ? `${inputError} cursor-not-allowed`
                    : inputNormal
                }
              />
              {errors.startDate && (
                <p className="text-xs text-red-500 mt-1">{errors.startDate}</p>
              )}
            </div>

            <div>
              <label className={labelClass}>Last Service Date *</label>
              <input
                type="date"
                value={formData.lastServiceDate}
                onChange={(e) =>
                  handleChange("lastServiceDate", e.target.value)
                }
                className={
                  errors.lastServiceDate
                    ? `${inputError} cursor-not-allowed`
                    : inputNormal
                }
              />
              {errors.lastServiceDate && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.lastServiceDate}
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Frequency</label>
              <div className="flex items-center gap-3">
                <span className="text-sm text-slate-600">Every</span>
                <input
                  type="number"
                  min="1"
                  value={formData.frequencyValue}
                  onChange={(e) =>
                    handleChange("frequencyValue", e.target.value)
                  }
                  className={`w-24 ${inputNormal}`}
                />
                <select
                  value={formData.frequencyUnit}
                  onChange={(e) =>
                    handleChange("frequencyUnit", e.target.value)
                  }
                  className={`w-36 ${inputNormal}`}
                >
                  {FREQUENCY_UNITS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              {errors.frequencyValue && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.frequencyValue}
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>Next Service Date (Calculated)</label>
              <input
                type="date"
                value={nextServiceDate}
                readOnly
                className={`${inputNormal} bg-slate-50 cursor-not-allowed`}
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Auto-calculated from last service date and frequency.
              </p>
            </div>

            {isEdit && (
              <div>
                <label className={labelClass}>Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => handleChange("status", e.target.value)}
                  className={inputNormal}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="PAUSED">Paused</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2.5 bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg text-sm font-semibold shadow-2xs transition-all"
          >
            <X className="w-4 h-4" />
            Cancel
          </button>
          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all"
          >
            <Save className="w-4 h-4" />
            {isEdit ? "Update Plan" : "Create Plan"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PreventiveMaintenanceForm;
