import { useState } from "react";
import {
  PlusCircle,
  Package,
  Calendar,
  Barcode,
  Tag,
  User,
  Truck,
  DollarSign,
  FileText,
  XCircle,
  Save,
} from "lucide-react"; // npm i lucide-react
import AssetValuationTabs from "./AssetValuationTabs";

export default function RegisterAsset() {
  const [formData, setFormData] = useState({
    assetNo: "",
    regDate: "",
    barcode: "",
    category: "",
    assetName: "",
    shortName: "",
    custodian: "",
    purchasedOn: "",
    supplier: "",
    purchaseValue: "",
    voucherNo: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    // ... logic remains same
    setTimeout(() => setLoading(false), 1500); // Mock delay
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Register New Asset
            </h1>
            <p className="text-slate-500 mt-1">
              Fill in the details to add a new item to the inventory system.
            </p>
          </div>
          
          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
           

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-8 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 rounded-xl shadow-lg shadow-indigo-200 transition-all disabled:opacity-70 disabled:pointer-events-none"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {loading ? "Processing..." : "Register Asset"}
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Section 1: Basic Information */}
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">
                General Information
              </h2>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
              <Input
                icon={<Package size={16} />}
                label="Asset No"
                name="assetNo"
                value={formData.assetNo}
                onChange={handleChange}
                placeholder="AST-001"
                required
              />

              <Input
                icon={<Barcode size={16} />}
                label="Barcode"
                name="barcode"
                value={formData.barcode}
                onChange={handleChange}
                placeholder="Scan or enter code"
              />

              <Input
                icon={<Tag size={16} />}
                label="Asset Name"
                name="assetName"
                value={formData.assetName}
                onChange={handleChange}
                placeholder=""
                required
              />
              <Input
                icon={<Tag size={16} />}
                label="Short Name"
                name="shortname"
                value={formData.assetName}
                onChange={handleChange}
                placeholder=""
              />

              <div>
              <Input
                icon={<User size={16} />}
                label="Custodian"
                name="custodian"
                value={formData.custodian}
                onChange={handleChange}
                placeholder="Employee Name"
              />
              <span style={{fontSize:"12px"}}>ID :123</span>
              </div>

              <Input
                label="Category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                placeholder="Select Category"
              />
              <Input
                label="Condition"
                name="condition"
                value={formData.condition}
                onChange={handleChange}
                placeholder="Condtion"
              />
              <Input
                icon={<Truck size={16} />}
                label="Supplier"
                name="supplier"
                value={formData.supplier}
                onChange={handleChange}
              />
              <Input
                icon={<FileText size={16} />}
                label="Voucher No"
                name="voucherNo"
                value={formData.voucherNo}
                onChange={handleChange}
              />
              <Input
                label="Notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
              />
            </div>
          </section>

          <AssetValuationTabs />
        </form>
      </div>
    </div>
  );
}

function Input({
  label,
  type = "text",
  name,
  value,
  onChange,
  required,
  icon,
  placeholder,
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-slate-500 uppercase ml-1">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <div className="relative group">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
            {icon}
          </div>
        )}
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
          className={`
            w-full bg-white border border-slate-200 text-slate-900 text-sm rounded-xl block p-2.5 transition-all outline-none
            ${icon ? "pl-10" : "pl-4"}
            focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 hover:border-slate-300
          `}
        />
      </div>
    </div>
  );
}
