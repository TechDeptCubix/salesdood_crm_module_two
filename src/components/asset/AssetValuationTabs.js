import { useState } from "react";

export default function AssetValuationTabs() {
  const [activeTab, setActiveTab] = useState("valuation");
  

  return (
    <div className="mt-8">
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <Tab label="Asset Valuation" active={activeTab === "valuation"} onClick={() => setActiveTab("valuation")} />
          <Tab label="Depreciation Schedule" active={activeTab === "depreciation"} onClick={() => setActiveTab("depreciation")} />
        </nav>
      </div>

      {/* Content */}
      <div className="mt-6">
        {activeTab === "valuation" && <ValuationTab />}
        {activeTab === "depreciation" && <DepreciationTab />}
      </div>
    </div>
  );
}

/* ---------- TAB BUTTON ---------- */
function Tab({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`border-b-2 px-1 pb-3 text-sm font-medium
        ${active
          ? "border-indigo-600 text-indigo-600"
          : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
        }`}
    >
      {label}
    </button>
  );
}

/* ---------- TAB 1 : ASSET VALUATION ---------- */
function ValuationTab() {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6">
      <h3 className="text-sm font-semibold text-gray-900 mb-4">
        Asset Valuation
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Input type="date" label="Purchase Date" />
        <Input type="number" label="Purchase Value" />
        <Input type="number" label="Estimated Salvage Value" />

        <Input type="number" label="Opening Book Value" />
        <Input type="number" label="Depreciation Months" />
        <Input type="number" label="Periodic Depreciation Amount" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Input label="Depreciation A/C" />
        <Input label="Accumulated Depreciation A/C"  />
        <Input label="Asset A/C" />

        <Input type="date" label="Sold Date" />
        <Input type="number" label="Sold Value" />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Notes
        </label>
        <textarea
          rows="3"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-indigo-500"
        />
      </div>
    </div>
  );
}

/* ---------- TAB 2 : DEPRECIATION & DISPOSAL ---------- */
function DepreciationTab() {

  const [depreciationList, setDepreciationList] = useState([]);

  const [loading, setLoading] = useState(true);

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6">
      <h3 className="text-sm font-semibold text-gray-900 mb-4">
        Depreciation & Disposal
      </h3>

  {/* Table */}
  <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              {[
                "VDATE",
                "DESCRIPTION",
                "AMOUNT",
              ].map((head) => (
                <th
                  key={head}
                  className="px-4 py-3 text-left font-medium text-gray-500 uppercase tracking-wide"
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 bg-white">
            {loading ? (
              <tr>
                <td colSpan="12" className="text-center py-6 text-gray-500">
                  Loading...
                </td>
              </tr>
            ) : (
              depreciationList.map((asset, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-4 py-2">{asset.assetNo}</td>
                  <td className="px-4 py-2">{asset.regDate}</td>
                  <td className="px-4 py-2">{asset.barcode}</td>
                 
                 
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
     
    </div>
  );
}

/* ---------- REUSABLE INPUT ---------- */
function Input({ label, type = "text" }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <input
        type={type}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-indigo-500"
      />
    </div>
  );
}
