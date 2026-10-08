import {
  Search,
  DollarSign,
  Building2,
  CreditCard,
  Users,
  Package,
  TrendingUp,
  TrendingDown,
  Briefcase,
  Home,
  Menu,
  X,
  TicketCheck,
  Landmark,
  HandCoins,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import useApi from "../../hooks/useApi";

const StatementPopup = ({ showSidebar = true, handleCustomerSelect }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [sidebarVisible, setSidebarVisible] = useState(showSidebar);
  const [customers, setCustomers] = useState([]);

  const COMPANY_CODE = localStorage?.getItem("companyCode") || "DOODDEMO";
  const DEPARTMENT_NO = localStorage.getItem(
    "currentSelectedDepartment" || "MAIN",
  );
  const { request, loading } = useApi();

  const types = [
    { name: "All", icon: Home },
    { name: "Cash", icon: DollarSign },
    { name: "Bank", icon: Landmark },
    { name: "PDC", icon: TicketCheck },
    { name: "Customers", icon: Users },
    { name: "Suppliers", icon: Package },
    { name: "Assets", icon: Briefcase },
    { name: "Liabilities", icon: CreditCard },
    { name: "Income", icon: TrendingUp },
    { name: "Expenses", icon: TrendingDown },
    { name: "InExpenses", icon: HandCoins },
    { name: "InterCompany", icon: Building2, disable: false },
  ];

  const fetchCustomerList = async (
    type = "All",
    salesperson = "-",
    freetext = "-",
  ) => {
    let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
      ? JSON.parse(localStorage.getItem("apiPaths"))
      : "-";

    // const url = `https://cubixweberp.com:213/api/CRMAccountList/${COMPANY_CODE}/ACCOUNTLIST/${DEPARTMENT_NO}/${type}/${salesperson}/${freetext}`;
    const url = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMAccountList/${COMPANY_CODE}/ACCOUNTLIST/${DEPARTMENT_NO}/${type}/${salesperson}/${freetext}`;
    try {
      const response = await request({
        url: url,
        method: "GET",
        timeout: 10000,
      });
      console.log("Response", response);
      setCustomers(response || []);
    } catch (err) {
      console.error("Error loading data:", err);
      setCustomers([]);
    }
  };
  // Debounce
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      const freetext = searchTerm.trim() === "" ? "-" : searchTerm.trim();
      fetchCustomerList(selectedType, "-", freetext);
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [selectedType, searchTerm]);

  useEffect(() => {
    const handleResize = () => {
      setSidebarVisible(window.innerWidth >= 768 ? showSidebar : false);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [showSidebar]);

  const formatBalance = (balance) =>
    new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(balance);

  return (
    <div className="bg-gray-50 relative">
      <div className="flex">
        {sidebarVisible && (
          <div
            className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setSidebarVisible(false)}
          ></div>
        )}

        {/* Sidebar */}
        {sidebarVisible && (
          <div
            className={`${
              sidebarVisible ? "translate-x-0" : "-translate-x-full"
            } fixed md:static top-0 left-0 z-50 md:z-auto w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out h-full md:h-auto`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Account Types
                </h3>
                <button
                  onClick={() => setSidebarVisible(false)}
                  className="p-1 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="space-y-1">
                {types.map(({ name, icon: Icon, disable = false }) => {
                  const isSelected = selectedType === name;
                  return (
                    <button
                      key={name}
                      onClick={() => {
                        if (!disable) {
                          setSelectedType(name);
                          setSearchTerm("");
                          if (window.innerWidth < 768) {
                            setSidebarVisible(false);
                          }
                        }
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors
                      ${disable ? "opacity-60 cursor-not-allowed" : ""}
                      ${
                        isSelected
                          ? "bg-blue-100 text-blue-700 border border-blue-200"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                      disabled={disable}
                    >
                      <div className="flex items-center">
                        <Icon className="w-4 h-4 mr-3" />
                        {name}
                      </div>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1">
          <div className="lg:p-6 p-2">
            <div className="mb-6 flex items-center lg:space-x-4">
              {!sidebarVisible && (
                <button
                  onClick={() => setSidebarVisible(true)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  <Menu className="w-5 h-5" />
                </button>
              )}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search accounts..."
                  value={searchTerm}
                  autoFocus
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white shadow-sm"
                />
              </div>
            </div>

            <div className="mb-4 flex items-center justify-between">
              {loading ? (
                <p className="text-sm text-gray-600">Loading...</p>
              ) : (
                <p className="text-sm text-gray-600">
                  Showing {customers?.length} accounts{" "}
                  {selectedType !== "All" && `in ${selectedType}`}
                </p>
              )}
              {!sidebarVisible && selectedType !== "All" && (
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">Filter:</span>
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                    {selectedType}
                  </span>
                  <button
                    onClick={() => setSelectedType("All")}
                    className="text-xs text-blue-600 hover:text-blue-800"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-200 border-b border-gray-200 sticky top-0 z-10">
                    <tr>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Account
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Description
                      </th>{" "}
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Phone
                      </th>
                      <th className="px-5 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                        Balance
                      </th>
                    </tr>
                  </thead>
                </table>
              </div>

              <div className=" max-h-96 overflow-y-auto ">
                <table className="w-full">
                  <tbody className="divide-y divide-gray-200">
                    {loading ? (
                      <tr>
                        <td colSpan="3" className="py-12 text-center">
                          <div className="flex flex-col items-center justify-center">
                            <svg
                              className="animate-spin h-8 w-8 text-blue-500 mb-3"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                            >
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                              ></circle>
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8v8z"
                              ></path>
                            </svg>
                            <p className="text-sm text-gray-500">
                              Loading accounts...
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : customers?.length === 0 ? (
                      <tr>
                        <td colSpan="3" className="py-12 text-center">
                          <Search className="w-12 h-12 text-gray-300 mb-3 mx-auto" />
                          <p className="text-lg font-medium text-gray-900 mb-1">
                            No accounts found
                          </p>
                          <p className="text-sm text-gray-500">
                            Try a different filter or search
                          </p>
                        </td>
                      </tr>
                    ) : (
                      customers?.map((item, index) => (
                        <tr
                          key={index}
                          className="hover:bg-gray-50 cursor-pointer"
                          onClick={() => handleCustomerSelect(item)}
                        >
                          <td className="px-5 py-3 text-sm font-medium text-gray-900">
                            {item.ACCOUNT}
                          </td>
                          <td className="px-5 py-3 text-sm text-gray-700">
                            {item.DESCRIPTION}
                          </td>
                          <td className="px-5 py-3 text-sm text-gray-700 text-left">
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
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatementPopup;
