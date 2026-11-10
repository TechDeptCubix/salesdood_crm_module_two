import React, { useState } from 'react';
import {
  Building,
  User,
  Phone,
  Mail,
  Tag,
  Car,
  Calendar,
  CheckCircle2,
  PlusCircle,
  MapPin,
  UserCheck,
  AlertCircle,
  Loader2,
  ChevronDown
} from 'lucide-react';
import {
  MAKES_LIST,
  CATEGORIES_LIST,
  CATEGORIES_WITH_SERVICES,
  SALES_AGENTS,
  LEAD_SOURCES_LIST,
  VEHICLE_YEARS_LIST
} from '../constants';
import { ProductSelectorSection } from './ProductSelectorSection';

const departments_list = ['WM-DXB', 'WM-AUH', 'ASG', 'WM-SAJAA'];

/* ----------------------------- Validation ----------------------------- */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Allows +971 / 00971 / 05x, spaces and dashes, 9-15 digits total
const PHONE_REGEX = /^(\+|00)?[0-9\s-]{9,15}$/;

const validateForm = (data) => {
  const errors = {};

  // ---- Mandatory fields ----
  if (!data.contactPerson.trim()) {
    errors.contactPerson = 'Contact person is required';
  } else if (data.contactPerson.trim().length < 2) {
    errors.contactPerson = 'Enter a valid name';
  }

  if (!data.phone.trim()) {
    errors.phone = 'Phone number is required';
  } else if (!PHONE_REGEX.test(data.phone.trim())) {
    errors.phone = 'Enter a valid phone number (e.g. +971 50 000 0000)';
  }

  if (!data.source) errors.source = 'Lead source is required';
  if (!data.make || !data.make.trim()) errors.make = 'Make / brand is required';
  if (!data.model.trim()) errors.model = 'Model / product description is required';
  if (!data.year) errors.year = 'Year is required';

  // ---- Optional fields (validated only when filled) ----
  if (data.email.trim() && !EMAIL_REGEX.test(data.email.trim())) {
    errors.email = 'Enter a valid email address (e.g. client@company.ae)';
  }

  if (data.budgetAed !== '' && (isNaN(Number(data.budgetAed)) || Number(data.budgetAed) < 0)) {
    errors.budgetAed = 'Enter a valid amount (0 or more)';
  }

  return errors;
};

// Field -> element id (used to focus the first invalid field)
const FIELD_IDS = {
  contactPerson: 'form-contactPerson',
  phone: 'form-phone',
  source: 'form-leadSource',
  make: 'form-make-select',
  model: 'form-model',
  year: 'form-year',
  customerName: 'form-customerName',
  email: 'form-email',
  subCategory: 'form-category',
  budgetAed: 'form-bookedAmount',
  department: 'form-department',
  assignedAgent: 'form-assignedAgent'
};

// Order used to decide which invalid field gets focus first
const FIELD_ORDER = Object.keys(FIELD_IDS);

/* --------------------------- Modern UI Helpers -------------------------- */

const inputClass = (hasError, hasIcon = true) =>
  `w-full ${hasIcon ? 'pl-9' : 'px-3.5'} pr-3.5 py-2.5 text-xs font-medium rounded-lg border appearance-none transition-all duration-150 ease-in-out
   bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none ${
     hasError
       ? 'border-rose-400 bg-rose-50/20 text-rose-900 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
       : 'border-slate-200 hover:border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
   }`;

function Field({ label, required, error, children }) {
  return (
    <div className="min-w-0 space-y-1.5">
      <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
        {label} {required && <span className="text-rose-500 font-bold ml-0.5">*</span>}
      </label>
      {children}
      {error && (
        <p className="flex items-center gap-1.5 text-rose-600 text-[11px] font-medium mt-1.5" role="alert">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

function SectionTitle({ title, hint }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
      <div className="flex items-center gap-2">
        <h4 className="text-sm font-semibold text-slate-900 tracking-tight">{title}</h4>
      </div>
      {hint && <span className="text-xs text-slate-400 font-normal">{hint}</span>}
    </div>
  );
}

/* ------------------------------ Component ------------------------------ */

const getInitialForm = () => ({
  customerName: '',
  email: '',
  phone: '',
  contactPerson: '',
  source: LEAD_SOURCES_LIST[0],
  make: MAKES_LIST[0],
  model: '',
  year: VEHICLE_YEARS_LIST[0],
  mainCategory: '',
  subCategory: '',
  budgetAed: '',
  department: 'WM-DXB',
  assignedAgent: SALES_AGENTS?.[0] || 'Omar Al Hashemi',
  notes: ''
});

export function LeadEntryForm({ onSubmitLead }) {
  const [selectedMakeOption, setSelectedMakeOption] = useState(MAKES_LIST[0]);
  const [customMake, setCustomMake] = useState('');

  const [formData, setFormData] = useState(getInitialForm());
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const [selectedProducts, setSelectedProducts] = useState([]);
  const [successMsg, setSuccessMsg] = useState(false);

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleAutoSetBudgetAndModel = (updatedProducts) => {
    const totalBudget = updatedProducts.reduce(
      (sum, item) => sum + item.price * (item.selectedQty || 1),
      0
    );
    const combinedModels = updatedProducts
      .map((item) => `${item.itemName}${item.selectedQty > 1 ? ` (x${item.selectedQty})` : ''}`)
      .join(', ');

    let selectedSubcat = formData.subCategory;
    let selectedMainCat = formData.mainCategory;

    if (updatedProducts.length > 0) {
      const prodCat = updatedProducts[0].category;
      const parentGroup = CATEGORIES_WITH_SERVICES.find((group) => group.items.includes(prodCat));

      if (parentGroup) {
        selectedSubcat = prodCat;
        selectedMainCat = parentGroup.category;
      } else if (CATEGORIES_LIST.includes(prodCat)) {
        selectedSubcat = prodCat;
      }
    }

    setFormData((prev) => ({
      ...prev,
      model: combinedModels || prev.model,
      budgetAed: totalBudget > 0 ? totalBudget : prev.budgetAed,
      subCategory: selectedSubcat,
      mainCategory: selectedMainCat
    }));
  };

  const resetForm = () => {
    setErrors({});
    setServerError('');
    setSelectedProducts([]);
    setSelectedMakeOption(MAKES_LIST[0]);
    setCustomMake('');
    setFormData(getInitialForm());
  };

  const focusField = (field) => {
    const id =
      field === 'make' && selectedMakeOption === 'Other' && !customMake.trim()
        ? 'form-custom-make'
        : FIELD_IDS[field];
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.focus({ preventScroll: true });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const validationErrors = validateForm(formData);
    setErrors(validationErrors);

    const firstInvalid = FIELD_ORDER.find((f) => validationErrors[f]);
    if (firstInvalid) {
      focusField(firstInvalid);
      return;
    }

    const newLead = {
      ...formData,
      email: formData.email.trim() || null,
      customerName: formData.customerName.trim(),
      contactPerson: formData.contactPerson.trim(),
      phone: formData.phone.trim(),
      vehicleInterest: `${formData.year} ${formData.make} ${formData.model}`,
      budgetAed: Number(formData.budgetAed) || 0,
      selectedProducts: selectedProducts.map((p) => ({ ...p })),
      selectedProduct: selectedProducts.length > 0 ? { ...selectedProducts[0] } : null
    };

    try {
      setSubmitting(true);
      await onSubmitLead(newLead);

      setSuccessMsg(true);
      setTimeout(() => setSuccessMsg(false), 4000);
      resetForm();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const serverErrors = err?.errors || err?.response?.data?.errors || err?.data?.errors;
      if (serverErrors && typeof serverErrors === 'object') {
        const mapped = {};
        Object.keys(serverErrors).forEach((key) => {
          const camel = key.charAt(0).toLowerCase() + key.slice(1);
          const msg = Array.isArray(serverErrors[key]) ? serverErrors[key][0] : serverErrors[key];
          if (FIELD_IDS[camel]) mapped[camel] = msg;
        });
        if (Object.keys(mapped).length > 0) {
          setErrors(mapped);
          focusField(FIELD_ORDER.find((f) => mapped[f]));
        } else {
          setServerError('Could not save the lead. Please check the details and try again.');
        }
      } else {
        setServerError(err?.message || 'Could not save the lead. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
      {successMsg && (
        <div className="bg-emerald-50/80 border-b border-emerald-100 text-emerald-900 text-xs px-5 py-3.5 flex items-center gap-2.5 font-medium transition-all">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Lead registered successfully! It is now listed in active leads.</span>
        </div>
      )}

      {(hasErrors || serverError) && (
        <div className="bg-rose-50/80 border-b border-rose-100 text-rose-900 text-xs px-5 py-3.5 flex items-start gap-2.5 font-medium" role="alert">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>
            {serverError || 'Please correct the highlighted fields before saving.'}
          </span>
        </div>
      )}

      {/* Entry Form */}
      <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-7 space-y-8">
        {/* ============ SECTION 1: MANDATORY FIELDS ============ */}
        <section>
          <SectionTitle title="Required Details" hint="All fields marked * are required" />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Contact Person */}
            <Field label="Contact Person" required error={errors.contactPerson}>
              <div className="relative flex items-center">
                <User className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  id="form-contactPerson"
                  type="text"
                  autoComplete="name"
                  placeholder="e.g. Raj"
                  value={formData.contactPerson}
                  onChange={(e) => updateField('contactPerson', e.target.value)}
                  aria-invalid={!!errors.contactPerson}
                  className={inputClass(errors.contactPerson)}
                />
              </div>
            </Field>

            {/* Phone */}
            <Field label="Phone Number" required error={errors.phone}>
              <div className="relative flex items-center">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  id="form-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+971 50 000 0000"
                  value={formData.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  aria-invalid={!!errors.phone}
                  className={inputClass(errors.phone)}
                />
              </div>
            </Field>

            {/* Lead Source */}
            <Field label="Lead Source" required error={errors.source}>
              <div className="relative flex items-center">
                <Tag className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <select
                  id="form-leadSource"
                  value={formData.source}
                  onChange={(e) => updateField('source', e.target.value)}
                  aria-invalid={!!errors.source}
                  className={inputClass(errors.source)}
                >
                  {LEAD_SOURCES_LIST.map((src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
              </div>
            </Field>

            {/* Make / Brand */}
            <Field label="Make / Brand" required error={errors.make}>
              <div className="space-y-2">
                <div className="relative flex items-center">
                  <Car className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <select
                    id="form-make-select"
                    value={selectedMakeOption}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedMakeOption(val);
                      updateField('make', val !== 'Other' ? val : customMake);
                    }}
                    aria-invalid={!!errors.make}
                    className={inputClass(errors.make)}
                  >
                    {MAKES_LIST.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
                </div>

                {selectedMakeOption === 'Other' && (
                  <input
                    id="form-custom-make"
                    type="text"
                    placeholder="Enter custom make/brand..."
                    value={customMake}
                    onChange={(e) => {
                      setCustomMake(e.target.value);
                      updateField('make', e.target.value);
                    }}
                    className={`${inputClass(errors.make, false)} ${
                      errors.make ? '' : 'border-amber-200 bg-amber-50/30'
                    }`}
                  />
                )}
              </div>
            </Field>

            {/* Model / Product */}
            <Field label="Model / Product Description" required error={errors.model}>
              <input
                id="form-model"
                type="text"
                placeholder="e.g. Land Cruiser / Glass Shield 300"
                value={formData.model}
                onChange={(e) => updateField('model', e.target.value)}
                aria-invalid={!!errors.model}
                className={inputClass(errors.model, false)}
              />
            </Field>

            {/* Year */}
            <Field label="Year" required error={errors.year}>
              <div className="relative flex items-center">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <select
                  id="form-year"
                  value={formData.year}
                  onChange={(e) => updateField('year', e.target.value)}
                  aria-invalid={!!errors.year}
                  className={inputClass(errors.year)}
                >
                  {VEHICLE_YEARS_LIST.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
              </div>
            </Field>
          </div>
        </section>

        {/* ============ SECTION 2: OPTIONAL FIELDS ============ */}
        <section>
          <SectionTitle title="Additional Details" hint="Optional details" />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Customer / Company Name */}
            <Field label="Customer / Company Name" error={errors.customerName}>
              <div className="relative flex items-center">
                <Building className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  id="form-customerName"
                  type="text"
                  autoComplete="organization"
                  placeholder="e.g. Abc motors"
                  value={formData.customerName}
                  onChange={(e) => updateField('customerName', e.target.value)}
                  className={inputClass(errors.customerName)}
                />
              </div>
            </Field>

            {/* Email */}
            <Field label="Email Address" error={errors.email}>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  id="form-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="client@company.ae"
                  value={formData.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  aria-invalid={!!errors.email}
                  className={inputClass(errors.email)}
                />
              </div>
            </Field>

            {/* Category */}
            <Field label="Category & Service" error={errors.subCategory}>
              <div className="relative flex items-center">
                <select
                  id="form-category"
                  value={formData.subCategory}
                  onChange={(e) => {
                    const selectedSubcat = e.target.value;
                    const parentGroup = CATEGORIES_WITH_SERVICES.find((group) =>
                      group.items.includes(selectedSubcat)
                    );
                    setFormData((prev) => ({
                      ...prev,
                      subCategory: selectedSubcat,
                      mainCategory: parentGroup ? parentGroup.category : ''
                    }));
                  }}
                  className={inputClass(errors.subCategory, false)}
                >
                  <option value="" disabled>
                    Select a service...
                  </option>
                  {CATEGORIES_WITH_SERVICES.map((group) => (
                    <optgroup key={group.category} label={group.category}>
                      {group.items.map((service) => (
                        <option key={service} value={service}>
                          {service}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
              </div>
            </Field>

            {/* Budget */}
            <Field label="Booked Amount / Budget (AED)" error={errors.budgetAed}>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 text-[11px] font-bold text-slate-400 pointer-events-none">
                  AED
                </span>
                <input
                  id="form-bookedAmount"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  placeholder="e.g. 15000"
                  value={formData.budgetAed}
                  onChange={(e) => updateField('budgetAed', e.target.value)}
                  aria-invalid={!!errors.budgetAed}
                  className={`${inputClass(errors.budgetAed, false)} !pl-12`}
                />
              </div>
            </Field>

            {/* Department */}
            <Field label="Department / Location" error={errors.department}>
              <div className="relative flex items-center">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <select
                  id="form-department"
                  value={formData.department}
                  onChange={(e) => updateField('department', e.target.value)}
                  className={inputClass(errors.department)}
                >
                  {departments_list.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
              </div>
            </Field>

            {/* Assigned Sales Person */}
            <Field label="Assigned Sales Person" error={errors.assignedAgent}>
              <div className="relative flex items-center">
                <UserCheck className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <select
                  id="form-assignedAgent"
                  value={formData.assignedAgent}
                  onChange={(e) => updateField('assignedAgent', e.target.value)}
                  className={inputClass(errors.assignedAgent)}
                >
                  {SALES_AGENTS.map((agent) => (
                    <option key={agent} value={agent}>
                      {agent}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
              </div>
            </Field>
          </div>
        </section>

        {/* Form Action CTAs */}
        <div className="flex items-center justify-end pt-4 border-t border-slate-100">
          <button
            type="submit"
            id="submit-inline-lead-btn"
            disabled={submitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-xs px-5 py-2.5 rounded-lg shadow-xs transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <PlusCircle className="w-4 h-4" />
            )}
            <span>{submitting ? 'Saving...' : 'Save & Create Lead'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}