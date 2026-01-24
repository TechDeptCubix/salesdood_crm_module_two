import { useState } from "react";
import { COMPANY_CODE } from "../../utils/constants";

export default function AssetValuationTabs(props) {
  const { generateDepreciationSchedule, depreciationList } = props;
  const [activeTab, setActiveTab] = useState("valuation");

  return (
    <div className="mt-8">
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <Tab
            label="Asset Valuation"
            active={activeTab === "valuation"}
            onClick={() => setActiveTab("valuation")}
          />
          <Tab
            label="Depreciation Schedule"
            active={activeTab === "depreciation"}
            onClick={() => setActiveTab("depreciation")}
          />
        </nav>
      </div>

      <div className="mt-6">
        {/* Valuation Tab - Always in DOM, hidden if not active */}
        <div className={activeTab === "valuation" ? "block" : "hidden"}>
          <ValuationTab
            generateDepreciationSchedule={generateDepreciationSchedule}
          />
        </div>

        {/* Depreciation Tab - Always in DOM, hidden if not active */}
        <div className={activeTab === "depreciation" ? "block" : "hidden"}>
          <DepreciationTab depreciationList={depreciationList} />
        </div>
      </div>
    </div>
  );
}

/* ---------- TAB BUTTON ---------- */
function Tab({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border-b-2 px-1 pb-3 text-sm font-medium
        ${
          active
            ? "border-indigo-600 text-indigo-600"
            : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
        }`}
    >
      {label}
    </button>
  );
}

/* ---------- REUSABLE INPUT ---------- */
function Input({ label, type = "text", name, value, onChange }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <input
        name={name}
        onChange={onChange}
        value={value}
        type={type}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-indigo-500"
      />
    </div>
  );
}

/* ---------- TAB 1 : ASSET VALUATION ---------- */
function ValuationTab(props) {
  const { generateDepreciationSchedule } = props;

  const initialDepreciationObject = {
    purchase_date: "",
    start_date: "",
    purchase_value: "",
    estimated_salvage_value: "",
    opening_book_value: "",
    depreciation_months: "",
    periodic_depreciation_amount: "",
  };

  const [depreciationObject, setDepreciationObject] = useState(
    initialDepreciationObject
  );

  const handleInputChange = (e) => {
    console.log("e", e.target.name, e.target.value);
    setDepreciationObject((prev) => ({
      ...prev, // keep all previous fields
      [e.target.name]: e.target.value,
    }));
  };

  const checkIfValidObject = () => {
    if(depreciationObject.opening_book_value?.trim() == "" || depreciationObject.opening_book_value == "0" ){
      alert("Enter valid opening book value")
      return
    }
    if(depreciationObject.start_date?.trim() == ""  ){
      alert("Enter valid start date")
      return
    }
    if(depreciationObject.depreciation_months?.trim() == ""  ){
      alert("Enter valid depreciation months")
      return
    }
    generateDepreciationSchedule(depreciationObject);
  };
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6">
      <button
      type="button"
        onClick={() => checkIfValidObject(depreciationObject)}
        className="flex items-center gap-2 px-8 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 rounded-xl shadow-lg shadow-indigo-200 transition-all disabled:opacity-70 disabled:pointer-events-none"
      >
        Generate Schedule
      </button>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
        <Input
          type="date"
          label="Purchase Date"
          name="purchase_date"
          value={depreciationObject.purchase_date}
          onChange={handleInputChange}
        />
        <Input
          type="date"
          label="Start Date"
          name="start_date"
          value={depreciationObject.start_date}
          onChange={handleInputChange}
        />
        <Input
          type="number"
          label="Purchase Value"
          name="purchase_value"
          value={depreciationObject.purchase_value}
          onChange={handleInputChange}
        />
        <Input
          type="number"
          label="Estimated Salvage Value"
          name="estimated_salvage_value"
          value={depreciationObject.estimated_salvage_value}
          onChange={handleInputChange}
        />

        <Input
          type="number"
          label="Opening Book Value"
          name="opening_book_value"
          value={depreciationObject.opening_book_value}
          onChange={handleInputChange}
        />
        <Input
          type="number"
          label="Depreciation Months"
          name="depreciation_months"
          value={depreciationObject.depreciation_months}
          onChange={handleInputChange}
        />
        <Input
          type="number"
          label="Periodic Depreciation Amount"
          name="periodic_depreciation_amount"
          value={depreciationObject.periodic_depreciation_amount}
          onChange={handleInputChange}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Input label="Depreciation A/C" />
        <Input label="Accumulated Depreciation A/C" />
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
function DepreciationTab(props) {
  const { depreciationList } = props;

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
                "PeriodNo",
                "Description",
                "FromDate",
                "ToDate",
                "DepAmount",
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
            {depreciationList?.map((asset, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="px-4 py-2">{asset.PeriodNo}</td>
                <td className="px-4 py-2">{asset.Description}</td>
                <td className="px-4 py-2">{asset.FromDate}</td>
                <td className="px-4 py-2">{asset.ToDate}</td>
                <td className="px-4 py-2">{asset.DepAmount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
