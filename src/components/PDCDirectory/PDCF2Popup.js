import React, { useEffect,useRef, useState } from "react";
import ClearIcon from "@mui/icons-material/Clear";
import {
  FileText,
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
import axios from "axios";


const PDCF2Popup = ({ setPdcDrModalOpen }) => {
<<<<<<< HEAD
  const COMPANY_CODE = localStorage?.getItem("companyCode") || "-";
=======
   const COMPANY_CODE = localStorage.getItem("companyCode");
>>>>>>> 3d76b0e69237a4ff5976a2de0a71be5b6e86e67a
    const [filteredAccounts, setFilteredAccounts] = useState([]);
    const [searchVoucherAccountTerm, setSearchVoucherAccountTerm] = useState("");
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [value, setValue] = useState("ALL");
      const [selectedVoucherAccount, setSelectedVoucherAccount] = useState(null);
      const invRefs = useRef([]);
        const [selectedRowIndex, setSelectedRowIndex] = useState(null);
     const [selectedAccountsState, setSelectedAccountsState] = useState([]); 
      const [dropdownOpenIndex, setDropdownOpenIndex] = useState(null); 
        const [highlightedIndex, setHighlightedIndex] = useState(-1);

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

  useEffect(()=>{
fetchAccountList('ALL')
  },[])

  useEffect(() => {
    
    setFilteredAccounts(
      searchVoucherAccountTerm
        ? accounts.filter(
            (acc) =>
              acc.ACCOUNT.toLowerCase().includes(
                searchVoucherAccountTerm.toLowerCase()
              ) ||
              acc.DESCRIPTION.toLowerCase().includes(
                searchVoucherAccountTerm.toLowerCase()
              )
          )
        : accounts
    );
  }, [accounts, searchVoucherAccountTerm]);

   const handleSelectAccount = (rowIndex, acc) => {
    // Update selected account in state
    setSelectedVoucherAccount(acc);

    // Update the row fields
    // handleChange(rowIndex, "account", acc.ACCOUNT);
    // handleChange(rowIndex, "description", acc.DESCRIPTION);

    // Mark this row's account as selected (remove red background)
    setSelectedAccountsState((prev) => {
      const updated = [...prev];
      updated[rowIndex] = true;
      return updated;
    });

    // Close modal
    setPdcDrModalOpen(false);

    // Reset dropdown highlight states
    setDropdownOpenIndex(null);
    setHighlightedIndex(-1);

    // Focus the next input (INV field or whichever comes next)
    invRefs.current[rowIndex]?.focus();
  };


   const fetchAccountList = async (valueToAPI) => {
    setLoading(true);
    let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
    let companyCode = localStorage.getItem("companyCode") || "-";
    let department = localStorage.getItem("currentSelectedDepartment") || "-";
    // let apiUrl = `${apiPaths[0]?.API_CONFIG}/api/CRMAccountList/${companyCode}/ACCOUNTLIST/${department}/${valueToAPI}/-/-`;
    let apiUrl = `${apiPaths[0]?.API_CONFIG}/api/CRMAccountList/${COMPANY_CODE}/ACCOUNTLIST/${department}/${valueToAPI}/-/-`;

    try {
      const response = await axios.get(apiUrl);
      setAccounts(response.data || []);
    } catch (err) {
      console.error("Error while fetching voucher accounts", err);
    } 
    finally {
      setLoading(false);
    }
  };

    const formatBalance = (balance) =>
      new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(balance);
  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
      <div className="bg-white rounded shadow-lg h-[68vh] flex flex-col max-w-4xl w-full mx-6 px-6">
        <div className="flex justify-between items-center py-4 border-b bg-white rounded-t sticky top-0 z-20">
          <h2 className="text-lg font-semibold">Select Dr PDC Account</h2>
          <button
            className="p-1 rounded hover:bg-[#E4E7EB] ml-4"
            onClick={() => {
              setPdcDrModalOpen(false);
              setSearchVoucherAccountTerm("");
            }}
          >
            <ClearIcon fontSize="small" />
          </button>
        </div>
        <div className="flex justify-left gap-8 overflow-y-auto mt-4">
          <div className="sticky top-0 z-20">
            <nav className="space-y-1 mt-2 mr-4">
              {types?.map(({ name, icon: Icon }) => (
                <button
                  key={name}
                  onClick={() => setValue(name.toUpperCase())}
                  className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    value === name.toUpperCase()
                      ? "bg-blue-100 text-blue-700 border border-blue-200"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <div className="flex items-center">
                    <Icon className="w-4 h-4 mr-3" />
                    {name}
                  </div>
                </button>
              ))}
            </nav>
          </div>
          <div className="mt-2">
            <div className="relative flex-1 mr-2 mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white shadow-sm"
                type="text"
                placeholder="Search Account"
                value={searchVoucherAccountTerm}
                onChange={(e) => setSearchVoucherAccountTerm(e.target.value)}
              />
              {searchVoucherAccountTerm && (
                <button
                  type="button"
                  onClick={() => setSearchVoucherAccountTerm("")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <ClearIcon fontSize="small" />
                </button>
              )}
            </div>
            {loading ? (
              <p className="text-sm text-gray-600">Loading...</p>
            ) : (
              <p className="text-sm text-gray-600">
                Showing {(filteredAccounts || accounts)?.length} accounts{" "}
                {value !== "ALL" && `in ${value}`}
              </p>
            )}
            <div className="bg-white mt-2 rounded-lg shadow-sm border border-gray-200 max-h-[70%] pb-2 overflow-y-auto w-[100%]">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-200 border-b border-gray-200 sticky top-0 z-10">
                    <tr>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Account
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Description
                      </th>
                      <th className="px-5 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                        Balance
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {loading ? (
                      <tr>
                        <td colSpan="4" className="py-12 text-center">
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
                    ) : (filteredAccounts || accounts)?.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="py-12 text-center">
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
                      (filteredAccounts || accounts)?.map((acc, i) => (
                        <tr
                          key={i}
                          onClick={() =>
                            // handleDropdownSelectAccount(i, acc)
                            // handleSelectAccount(i, acc)
                            handleSelectAccount(selectedRowIndex, acc)
                          }
                          className="hover:bg-gray-50 cursor-pointer"
                        >
                          <td className="px-5 py-3 text-sm font-medium text-gray-900">
                            {acc.ACCOUNT}
                          </td>
                          <td className="px-5 py-3 text-sm text-gray-700">
                            {acc.DESCRIPTION}
                          </td>
                          <td
                            className={`px-5 py-3 text-sm text-right font-medium ${
                              acc.BALANCE > 0
                                ? "text-green-600"
                                : acc.BALANCE < 0
                                ? "text-red-600"
                                : "text-gray-700"
                            }`}
                          >
                            {formatBalance(acc.BALANCE)}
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

export default PDCF2Popup;
