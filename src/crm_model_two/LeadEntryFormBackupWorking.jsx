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
  UserCheck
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

export function LeadEntryForm({ onSubmitLead }) {

  // Track custom make selection
  const [selectedMakeOption, setSelectedMakeOption] = useState(MAKES_LIST[0]);
  const [customMake, setCustomMake] = useState('');

  const [formData, setFormData] = useState({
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
    emirate: 'Dubai',
    assignedAgent: SALES_AGENTS?.[0] || 'Omar Al Hashemi',
    notes: ''
  });

  // Product Search state inside entry form - supports multiple products
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [successMsg, setSuccessMsg] = useState(false);

  const handleAutoSetBudgetAndModel = (updatedProducts) => {
    const totalBudget = updatedProducts.reduce((sum, item) => sum + (item.price * (item.selectedQty || 1)), 0);
    const combinedModels = updatedProducts.map(item => `${item.itemName}${item.selectedQty > 1 ? ` (x${item.selectedQty})` : ''}`).join(', ');

    let selectedSubcat = formData.subCategory;
    let selectedMainCat = formData.mainCategory;

    if (updatedProducts.length > 0) {
      const prodCat = updatedProducts[0].category;
      const parentGroup = CATEGORIES_WITH_SERVICES.find(group => group.items.includes(prodCat));

      if (parentGroup) {
        selectedSubcat = prodCat;
        selectedMainCat = parentGroup.category;
      } else if (CATEGORIES_LIST.includes(prodCat)) {
        selectedSubcat = prodCat;
      }
    }

    setFormData(prev => ({
      ...prev,
      model: combinedModels || prev.model,
      budgetAed: totalBudget > 0 ? totalBudget : prev.budgetAed,
      subCategory: selectedSubcat,
      mainCategory: selectedMainCat
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (
      !formData.customerName.trim() ||
      !formData.phone.trim() ||
      !formData.contactPerson.trim() ||
      !formData.source ||
      !formData.make ||
      !formData.model.trim() ||
      !formData.year
    ) {
      alert('Please fill in all mandatory fields (*)');
      return;
    }

    const newLead = {
      ...formData,
      vehicleInterest: `${formData.year} ${formData.make} ${formData.model}`,
      budgetAed: Number(formData.budgetAed) || 0,
      selectedProducts: selectedProducts.map(p => ({ ...p })),
      selectedProduct: selectedProducts.length > 0 ? { ...selectedProducts[0] } : null
    };

    onSubmitLead(newLead);

    // Show success notice
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 4000);

    // Reset Form
    setSelectedProducts([]);
    setSelectedMakeOption(MAKES_LIST[0]);
    setCustomMake('');
    setFormData({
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
      emirate: 'Dubai',
      assignedAgent: SALES_AGENTS?.[0] || 'Omar Al Hashemi',
      notes: ''
    });
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-md overflow-hidden">

      {/* Form Card Header */}
      <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
        <div>
          <h3 className="text-base font-bold flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-emerald-400" />
            Enter New Lead & Product Inquiry
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Search catalog products or enter customer caller details directly</p>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-full">
          * Mandatory Fields Required
        </span>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border-b border-emerald-200 text-emerald-800 text-xs px-6 py-3 flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2 font-bold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Lead registered successfully! It is now listed in active leads below.</span>
          </div>
        </div>
      )}

      {/* Entry Form */}
      <form onSubmit={handleSubmit} className="p-6 space-y-6">

        {/* --- SECTION 1: CUSTOMER & LEAD DETAILS --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">

          {/* 1. Customer Name (Mandatory) */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Customer / Company Name <span className="text-rose-500 font-black">*</span>
            </label>
            <div className="relative">
              <Building className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                id="form-customerName"
                type="text"
                required
                placeholder="e.g. Al Habtoor Motors / Emirates Glass LLC"
                value={formData.customerName}
                onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-slate-900 font-medium bg-white"
              />
            </div>
          </div>

          {/* 2. Contact Person (Mandatory) */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Contact Person <span className="text-rose-500 font-black">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                id="form-contactPerson"
                type="text"
                required
                placeholder="e.g. Sultan Al Qasimi"
                value={formData.contactPerson}
                onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-slate-900 font-medium bg-white"
              />
            </div>
          </div>

          {/* 3. Phone (Mandatory) */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Phone Number <span className="text-rose-500 font-black">*</span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                id="form-phone"
                type="text"
                required
                placeholder="+971 50 000 0000"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-slate-900 font-medium bg-white"
              />
            </div>
          </div>

          {/* 4. Email */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                id="form-email"
                type="email"
                placeholder="client@company.ae"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-slate-900 font-medium bg-white"
              />
            </div>
          </div>

          {/* 5. Lead Source (Mandatory) */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Lead Source <span className="text-rose-500 font-black">*</span>
            </label>
            <div className="relative">
              <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <select
                id="form-leadSource"
                required
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-slate-900 font-medium bg-white"
              >
                {LEAD_SOURCES_LIST.map((src) => (
                  <option key={src} value={src}>{src}</option>
                ))}
              </select>
            </div>
          </div>

          {/* 6. Make / Brand (Mandatory) */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Make / Brand <span className="text-rose-500 font-black">*</span>
            </label>
            <div className="space-y-2">
              <div className="relative">
                <Car className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <select
                  id="form-make-select"
                  required
                  value={selectedMakeOption}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedMakeOption(val);
                    if (val !== 'Other') {
                      setFormData({ ...formData, make: val });
                    } else {
                      setFormData({ ...formData, make: customMake });
                    }
                  }}
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-slate-900 font-medium bg-white"
                >
                  {MAKES_LIST.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              {/* Dynamic Input: Appears only when "Other" is selected */}
              {selectedMakeOption === 'Other' && (
                <input
                  id="form-custom-make"
                  type="text"
                  required
                  placeholder="Enter custom make/brand..."
                  value={customMake}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCustomMake(val);
                    setFormData({ ...formData, make: val });
                  }}
                  className="w-full px-3 py-2 border border-amber-300 bg-amber-50/50 rounded-lg focus:ring-2 focus:ring-emerald-500 text-slate-900 font-medium animate-in fade-in duration-200"
                />
              )}
            </div>
          </div>

          {/* 7. Product / Model Interest (Mandatory) */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Model / Product Description <span className="text-rose-500 font-black">*</span>
            </label>
            <input
              id="form-model"
              type="text"
              required
              placeholder="e.g. Land Cruiser / Glass Shield 300"
              value={formData.model}
              onChange={(e) => setFormData({ ...formData, model: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-slate-900 font-medium bg-white"
            />
          </div>

          {/* 8. Year (Mandatory) */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Year <span className="text-rose-500 font-black">*</span>
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <select
                id="form-year"
                required
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-slate-900 font-medium bg-white"
              >
                {VEHICLE_YEARS_LIST.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          {/* 9. Category Dropdown */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Category & Service
            </label>
            <select
              id="form-category"
              value={formData.subCategory}
              onChange={(e) => {
                const selectedSubcat = e.target.value;
                const parentGroup = CATEGORIES_WITH_SERVICES.find(group =>
                  group.items.includes(selectedSubcat)
                );

                setFormData({
                  ...formData,
                  subCategory: selectedSubcat,
                  mainCategory: parentGroup ? parentGroup.category : ''
                });
              }}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-slate-900 font-medium bg-white"
            >
              <option value="" disabled>Select a service...</option>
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
          </div>

          {/* 10. Booked Amount / Budget (AED) */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Booked Amount / Budget (AED)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-[11px] font-bold text-slate-500 select-none">AED</span>
              <input
                id="form-bookedAmount"
                type="number"
                min="0"
                placeholder="e.g. 15000"
                value={formData.budgetAed}
                onChange={(e) => setFormData({ ...formData, budgetAed: e.target.value })}
                className="w-full pl-12 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-slate-900 font-medium bg-white"
              />
            </div>
          </div>

          {/* 11. Assigned Sales Person */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Assigned Sales Person
            </label>
            <div className="relative">
              <UserCheck className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <select
                id="form-assignedAgent"
                value={formData.assignedAgent}
                onChange={(e) => setFormData({ ...formData, assignedAgent: e.target.value })}
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-slate-900 font-medium bg-white"
              >
                {SALES_AGENTS.map((agent) => (
                  <option key={agent} value={agent}>
                    {agent}
                  </option>
                ))}
              </select>
            </div>
          </div>

        </div>

        {/* Reusable Product Selector Section */}
        <ProductSelectorSection
          selectedProducts={selectedProducts}
          onProductsChange={setSelectedProducts}
          onAutoSetBudgetAndModel={handleAutoSetBudgetAndModel}
        />

        {/* Form Action CTAs */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button
            type="submit"
            id="submit-inline-lead-btn"
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-lg shadow-md hover:shadow-emerald-900/30 transition-all active:scale-95 flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Save & Create Lead</span>
          </button>
        </div>

      </form>

    </div>
  );
}