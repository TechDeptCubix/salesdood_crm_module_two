import React, { useState } from 'react';
import { X, User, Building, Phone, Mail, MapPin, Car, DollarSign, UserCheck, Tag } from 'lucide-react';
import { 
  UAE_EMIRATES, 
  MAKES_LIST, 
  CATEGORIES_LIST, 
  LEAD_SOURCES_LIST, 
  SALES_AGENTS 
} from '../constants';
import { ProductSelectorSection } from './ProductSelectorSection';

export function LeadFormModal({ isOpen, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    customerName: '',
    contactPerson: '',
    phone: '',
    email: '',
    emirate: 'Dubai',
    vehicleCategory: 'Luxury SUV',
    vehicleInterest: '',
    make: 'Toyota',
    source: 'Website',
    assignedAgent: SALES_AGENTS[0],
    budgetAed: 350000,
    notes: ''
  });

  // Product Selection state
  const [selectedProducts, setSelectedProducts] = useState([]);

  if (!isOpen) return null;

  const handleAutoSetBudgetAndModel = (updatedProducts) => {
    const totalBudget = updatedProducts.reduce((sum, item) => sum + (item.price * (item.selectedQty || 1)), 0);
    const combinedInterest = updatedProducts.map(item => `${item.itemName}${item.selectedQty > 1 ? ` (x${item.selectedQty})` : ''}`).join(', ');
    const firstCategory = updatedProducts.length > 0 && CATEGORIES_LIST.includes(updatedProducts[0].category) ? updatedProducts[0].category : formData.vehicleCategory;

    setFormData(prev => ({
      ...prev,
      vehicleInterest: combinedInterest || prev.vehicleInterest,
      budgetAed: totalBudget > 0 ? totalBudget : prev.budgetAed,
      vehicleCategory: firstCategory
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.customerName.trim()) return;

    onSubmit({
      ...formData,
      budgetAed: Number(formData.budgetAed) || 0,
      selectedProducts: selectedProducts.map(p => ({ ...p })),
      selectedProduct: selectedProducts.length > 0 ? { ...selectedProducts[0] } : null
    });

    setSelectedProducts([]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4">
      <div 
        id="lead-form-modal"
        className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-200"
      >
        {/* Modal Header (Fixed at top) */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div>
            <h3 className="text-lg font-bold">Register New Customer Lead</h3>
            <p className="text-xs text-slate-400">Enter buyer details and UAE vehicle preferences</p>
          </div>
          <button 
            id="close-lead-modal-btn"
            onClick={onClose} 
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form (Scrollable Body with Sticky Footer) */}
        <form onSubmit={handleSubmit} className="flex flex-col min-h-0 flex-1 overflow-hidden">
          <div className="p-6 space-y-5 overflow-y-auto flex-1">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Customer / Company Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Customer / Company Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Building className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  id="lead-input-customerName"
                  type="text"
                  required
                  placeholder="e.g. Al Hamra Logistics LLC"
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-800"
                />
              </div>
            </div>

            {/* Contact Person */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contact Person Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  id="lead-input-contactPerson"
                  type="text"
                  placeholder="e.g. Sultan Al Qasimi"
                  value={formData.contactPerson}
                  onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-800"
                />
              </div>
            </div>

            {/* UAE Mobile Phone */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                UAE Mobile Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  id="lead-input-phone"
                  type="text"
                  placeholder="+971 50 000 0000"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-800"
                />
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  id="lead-input-email"
                  type="email"
                  placeholder="name@domain.ae"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-800"
                />
              </div>
            </div>

            {/* Emirate Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Emirate / Location
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <select
                  id="lead-select-emirate"
                  value={formData.emirate}
                  onChange={(e) => setFormData({ ...formData, emirate: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-800 bg-white"
                >
                  {UAE_EMIRATES.map(e => (
                    <option key={e} value={e}>{e}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Assigned Sales Agent */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Assigned Sales Representative
              </label>
              <div className="relative">
                <UserCheck className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <select
                  id="lead-select-assignedAgent"
                  value={formData.assignedAgent}
                  onChange={(e) => setFormData({ ...formData, assignedAgent: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-800 bg-white"
                >
                  {SALES_AGENTS.map(agent => (
                    <option key={agent} value={agent}>{agent}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Vehicle Category */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Vehicle Category
              </label>
              <div className="relative">
                <Car className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <select
                  id="lead-select-vehicleCategory"
                  value={formData.vehicleCategory}
                  onChange={(e) => setFormData({ ...formData, vehicleCategory: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-800 bg-white"
                >
                  {CATEGORIES_LIST.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Vehicle Make / Brand */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Preferred Brand / Make
              </label>
              <select
                id="lead-select-make"
                value={formData.make}
                onChange={(e) => setFormData({ ...formData, make: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-800 bg-white"
              >
                {MAKES_LIST.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            {/* Vehicle Model & Specific Requirement */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Vehicle Model & Requirements
              </label>
              <input
                id="lead-input-vehicleInterest"
                type="text"
                placeholder="e.g. 2026 Lexus LX 600 VIP Armor / Caterpillar 336 Excavator"
                value={formData.vehicleInterest}
                onChange={(e) => setFormData({ ...formData, vehicleInterest: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-800"
              />
            </div>

            {/* Estimated Budget AED */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Estimated Budget (AED)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-500 select-none">AED</span>
                <input
                  id="lead-input-budgetAed"
                  type="number"
                  min="0"
                  step="5000"
                  placeholder="350000"
                  value={formData.budgetAed}
                  onChange={(e) => setFormData({ ...formData, budgetAed: e.target.value })}
                  className="w-full pl-12 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-800"
                />
              </div>
            </div>

            {/* Lead Channel Source */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Lead Channel Source
              </label>
              <div className="relative">
                <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <select
                  id="lead-select-source"
                  value={formData.source}
                  onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-800 bg-white"
                >
                  {LEAD_SOURCES_LIST.map(src => (
                    <option key={src} value={src}>{src}</option>
                  ))}
                </select>
              </div>
            </div>

          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Internal Inquiry Notes
            </label>
            <textarea
              id="lead-textarea-notes"
              rows={3}
              placeholder="Add key preferences, delivery timelines, trade-in details, etc."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full p-3 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-800"
            />
          </div>

          {/* Reusable Product Selector Section with Catalog Modal & Quantity controls */}
          <ProductSelectorSection
            selectedProducts={selectedProducts}
            onProductsChange={setSelectedProducts}
            onAutoSetBudgetAndModel={handleAutoSetBudgetAndModel}
          />
        </div>

          {/* Sticky Modal Footer - Always visible at bottom right */}
          <div className="bg-slate-50 px-6 py-3.5 border-t border-slate-200 flex items-center justify-between shrink-0 mt-auto">
            <span className="text-[11px] text-slate-500 font-medium">
              {selectedProducts.length > 0 ? `${selectedProducts.length} product(s) attached` : 'Ready to submit lead'}
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                id="cancel-lead-modal-btn"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="submit-lead-modal-btn"
                className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg shadow-md transition-all active:scale-95"
              >
                Save Lead Record
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
}
