import { Search, Edit, Trash2, CreditCard } from "lucide-react";
import React, { useEffect, useState } from "react";

// Mock hook for demonstration
const useApi = () => ({
  request: async () => [],
  loading: false
});

const useKeyboardNavigation = () => ({
  selectedIndex: -1,
  rowRefs: { current: [] }
});

const countries = [
  { code: "+971", label: "UAE", flag: "🇦🇪" },
  { code: "+1", label: "USA", flag: "🇺🇸" }
];

const countriesList = [
  { code: "ae", label: "UAE", value: "UAE" },
  { code: "us", label: "USA", value: "USA" }
];

const EditCashCustomerList = ({
  handleCancel,
  handleSave,
  loading,
  formData,
  updateFormData,
  errors,
  isCreditRequest
}) => {
  return (
    <div className="lg:p-3 p-2">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-5 py-4">
          <div className="flex lg:flex-row flex-col items-center justify-between mb-3">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {isCreditRequest ? "Credit Request" : "Edit Customer Details"}
              </h2>
              {isCreditRequest && (
                <p className="text-sm text-blue-600 mt-1">
                  Request to convert this cash customer to credit customer
                </p>
              )}
            </div>
            <div className="flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                onClick={handleSave}
                disabled={loading}
                className={`px-4 py-2 text-sm rounded-lg text-white focus:outline-none focus:ring-2 flex items-center ${
                  isCreditRequest
                    ? "bg-green-600 hover:bg-green-700 focus:ring-green-500"
                    : "bg-blue-600 hover:bg-blue-700 focus:ring-blue-500"
                }`}
              >
                {isCreditRequest ? (
                  <>
                    <CreditCard className="w-4 h-4 mr-2" />
                    {loading ? "Requesting..." : "Save & Request Credit"}
                  </>
                ) : (
                  <>
                    <Edit className="w-4 h-4 mr-2" />
                    {loading ? "Saving..." : "Save Changes"}
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3">
                  <h3 className="text-sm font-medium text-gray-900 flex items-center mb-2">
                    Personal Information
                  </h3>

                  <input
                    type="text"
                    placeholder="Contact Name *"
                    value={formData.contactName}
                    onChange={(e) => updateFormData("contactName", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />

                  <input
                    type="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={(e) => updateFormData("email", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />

                  <select
                    value={formData.patronType}
                    onChange={(e) => updateFormData("patronType", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  >
                    <option value="Individual">Individual</option>
                    <option value="Corporate">Corporate</option>
                    <option value="Patron">Patron</option>
                    <option value="vehicle Owner">Vehicle Owner</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-gray-900 flex items-center mb-2">
                    Contact Information
                  </h3>

                  <div className="grid grid-cols-3 gap-2">
                    <select
                      value={formData.primaryCountryCode}
                      onChange={(e) => updateFormData("primaryCountryCode", e.target.value)}
                      className="px-2 py-2 border border-gray-300 rounded-md text-sm"
                    >
                      {countries.map((option) => (
                        <option key={option.code} value={option.code}>
                          {option.flag} {option.code}
                        </option>
                      ))}
                    </select>

                    <input
                      type="tel"
                      placeholder="Primary Phone *"
                      value={formData.primaryPhone}
                      onChange={(e) => updateFormData("primaryPhone", e.target.value)}
                      className="col-span-2 px-3 py-2 border border-gray-300 rounded-md text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <select
                      value={formData.altCountryCode}
                      onChange={(e) => updateFormData("altCountryCode", e.target.value)}
                      className="px-2 py-2 border border-gray-300 rounded-md text-sm"
                    >
                      {countries.map((option) => (
                        <option key={option.code} value={option.code}>
                          {option.flag} {option.code}
                        </option>
                      ))}
                    </select>

                    <input
                      type="tel"
                      placeholder="Alternate Phone"
                      value={formData.alternatePhone}
                      onChange={(e) => updateFormData("alternatePhone", e.target.value)}
                      className="col-span-2 px-3 py-2 border border-gray-300 rounded-md text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-gray-900 flex items-center mb-2">
                    Address Information
                  </h3>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="City"
                      value={formData.city}
                      onChange={(e) => updateFormData("city", e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                    />

                    <select
                      value={formData.country}
                      onChange={(e) => updateFormData("country", e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                    >
                      {countriesList.map((country) => (
                        <option key={country.value} value={country.value}>
                          {country.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <input
                    type="text"
                    placeholder="Street Address"
                    value={formData.streetAddress}
                    onChange={(e) => updateFormData("streetAddress", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-gray-900 flex items-center mb-2">
                    Business Information
                  </h3>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      placeholder="Credit Limit"
                      value={formData.creditLimit}
                      onChange={(e) => updateFormData("creditLimit", e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                    />

                    <input
                      type="number"
                      placeholder="Credit Expiry (Days)"
                      value={formData.creditExpiry}
                      onChange={(e) => updateFormData("creditExpiry", e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                    />
                  </div>

                  <input
                    type="text"
                    placeholder="TRN"
                    value={formData.trn}
                    onChange={(e) => updateFormData("trn", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                </div>

                <textarea
                  placeholder="Flash comment..."
                  value={formData.comment}
                  onChange={(e) => updateFormData("comment", e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CashCustomerList = ({
  handleCustomerSelect = () => {},
  customer = {},
  type = "customer",
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [customers, setCustomers] = useState([
    {
      AutoId: "1001",
      DESCRIPTION: "John Doe",
      Contact_No: "+971 50 123 4567",
      BALANCE: 1500.50,
      ACCOUNT: "ACC001"
    },
    {
      AutoId: "1002",
      DESCRIPTION: "Jane Smith",
      Contact_No: "+971 55 987 6543",
      BALANCE: -500.75,
      ACCOUNT: "ACC002"
    }
  ]);
  const [activeTab, setActiveTab] = useState("list");
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [isCreditRequest, setIsCreditRequest] = useState(false);

  const isSupplier = type === "supplier";
  const entityLabel = isSupplier ? "Supplier" : "Customer";

  const [formData, setFormData] = useState({
    primaryPhone: "",
    primaryCountryCode: "+971",
    altCountryCode: "+971",
    alternatePhone: "",
    whatsappPrimary: false,
    whatsappAlternate: false,
    title: "",
    contactName: "",
    email: "",
    comment: "",
    patronType: "Patron",
    areaCode: "Area 1",
    creditExpiry: "",
    creditLimit: "",
    trn: "",
    invoice: false,
    city: "",
    country: "UAE",
    territory: "Dubai",
    location: "",
    streetAddress: "",
  });
  const [errors, setErrors] = useState({});

  const { request, loading } = useApi();
  const { selectedIndex, rowRefs } = useKeyboardNavigation();

  const formatBalance = (balance) =>
    new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(balance);

  const handleEdit = (customer, isRequest = false) => {
    setEditingCustomer(customer);
    setIsCreditRequest(isRequest);
    
    // Populate form with customer data
    setFormData({
      primaryPhone: "50 123 4567",
      primaryCountryCode: "+971",
      altCountryCode: "+971",
      alternatePhone: "",
      whatsappPrimary: false,
      whatsappAlternate: false,
      title: "",
      contactName: customer.DESCRIPTION,
      email: "",
      comment: "",
      patronType: "Individual",
      areaCode: "Area 1",
      creditExpiry: "",
      creditLimit: "",
      trn: "",
      invoice: false,
      city: "",
      country: "UAE",
      territory: "Dubai",
      location: "",
      streetAddress: "",
    });

    setActiveTab("edit");
    setErrors({});
  };

  const handleSave = async (e) => {
    e.preventDefault();
    
    const mappedData = {
      // ... all your existing fields
      custtype: isSupplier ? "s" : "c",
      autoid: editingCustomer?.AutoId,
      // IMPORTANT: Set dumpfield based on whether it's a credit request
      dumpfield: isCreditRequest ? "requested" : "normal",
    };

    console.log("Saving with data:", mappedData);
    console.log("Is Credit Request:", isCreditRequest);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setActiveTab("list");
    setEditingCustomer(null);
    setIsCreditRequest(false);
  };

  const handleCancel = () => {
    setActiveTab("list");
    setEditingCustomer(null);
    setIsCreditRequest(false);
    setFormData({
      primaryPhone: "",
      primaryCountryCode: "+971",
      altCountryCode: "+971",
      alternatePhone: "",
      whatsappPrimary: false,
      whatsappAlternate: false,
      title: "",
      contactName: "",
      email: "",
      comment: "",
      patronType: "Patron",
      areaCode: "Area 1",
      creditExpiry: "",
      creditLimit: "",
      trn: "",
      invoice: false,
      city: "",
      country: "UAE",
      territory: "Dubai",
      location: "",
      streetAddress: "",
    });
    setErrors({});
  };

  const updateFormData = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200">
        <nav className="flex lg:flex-row flex-col items-center justify-between px-6">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab("list")}
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === "list"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Cash {entityLabel}s List
            </button>
            {activeTab === "edit" && (
              <button
                onClick={() => setActiveTab("edit")}
                className="py-3 px-1 border-b-2 border-blue-500 text-blue-600 font-medium text-sm"
              >
                {isCreditRequest ? "Credit Request: " : "Edit "}{entityLabel}: {editingCustomer?.DESCRIPTION}
              </button>
            )}
          </div>

          {activeTab === "list" && (
            <div className="flex items-center">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder={`Search cash ${entityLabel.toLowerCase()}s...`}
                  value={searchTerm}
                  autoFocus
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-64 pl-9 pr-4 py-2 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white shadow-sm transition-all placeholder:text-gray-400"
                />
              </div>
            </div>
          )}
        </nav>
      </div>

      {/* List Tab Content */}
      {activeTab === "list" && (
        <div className="lg:p-6 p-2">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-200 border-b border-gray-200">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      AutoId
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Description
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Phone
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Balance
                    </th>
                    <th className="px-5 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {customers.map((item, index) => (
                    <tr
                      key={index}
                      onClick={() => handleCustomerSelect(item)}
                      className="hover:bg-blue-50 cursor-pointer"
                    >
                      <td className="px-5 py-3 text-sm font-medium text-gray-900">
                        {item.AutoId}
                      </td>
                      <td className="px-5 py-3 text-sm text-gray-700">
                        {item.DESCRIPTION}
                      </td>
                      <td className="px-5 py-3 text-sm text-gray-700">
                        {item.Contact_No}
                      </td>
                      <td
                        className={`px-5 py-3 text-sm text-right font-medium ${
                          item.BALANCE > 0
                            ? "text-green-600"
                            : item.BALANCE < 0
                            ? "text-red-600"
                            : "text-gray-700"
                        }`}
                      >
                        {formatBalance(item.BALANCE)}
                      </td>
                      <td className="px-5 py-3 text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEdit(item, false);
                            }}
                            className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
                            title={`Edit ${entityLabel}`}
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEdit(item, true);
                            }}
                            className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-lg transition-colors"
                            title="Request Credit"
                          >
                            <CreditCard className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Edit Tab Content */}
      {activeTab === "edit" && (
        <EditCashCustomerList
          handleCancel={handleCancel}
          handleSave={handleSave}
          loading={loading}
          formData={formData}
          updateFormData={updateFormData}
          errors={errors}
          isCreditRequest={isCreditRequest}
        />
      )}
    </div>
  );
};

export default CashCustomerList;