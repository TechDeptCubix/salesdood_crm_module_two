import React, { useState, useEffect } from "react";
import ClearIcon from "@mui/icons-material/Clear";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormControl from "@mui/material/FormControl";
import FormLabel from "@mui/material/FormLabel";
import axios from "axios";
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
import { API_PATHS, COMPANY_CODE } from "../utils/constants";
import Modal from "../components/common/CommonModal";
import CreditCustomerList from "../components/common/CreditCustomerList";

const AccountSelector = ({
  accounts,
  searchAccountTerm,
  setSearchAccountTerm,
  value,
  setValue,
  onSelectedAccountParent,
  setSelectedAccountToAPI,
}) => {
  const [inputValue, setInputValue] = useState("-");
  const [filteredAccounts, setFilteredAccounts] = useState(accounts);
  const [filteredSearchedAccounts, setFilteredSearchedAccounts] =
    useState(null);
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [accountListFromAPI, setAccountListFromAPI] = useState(null);
  // const [searchAccountTerm, setSearchAccountTerm] = useState(null);
  const [loading, setLoading] = useState(false);

  // const [value, setValue] = useState("ALL");

  useEffect(() => {
    fetchAccountList();
  }, []);

  useEffect(() => {
    if (!searchAccountTerm?.trim()) {
      setFilteredSearchedAccounts(filteredAccounts);
    } else {
      const term = searchAccountTerm.toLowerCase();
      setFilteredSearchedAccounts(
        filteredAccounts?.filter(
          (acc) =>
            acc.ACCOUNT?.toLowerCase().includes(term) ||
            acc.DESCRIPTION?.toLowerCase().includes(term)
        )
      );
    }
  }, [searchAccountTerm, filteredAccounts]);

  const fetchAccountList = async () => {
    let company_code_from_local_storage = localStorage.getItem("companyCode")
      ? localStorage.getItem("companyCode")
      : "-";

    let currentSelectedDepartment = localStorage.getItem(
      "currentSelectedDepartment"
    )
      ? localStorage.getItem("currentSelectedDepartment")
      : "-";

    let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
      ? JSON.parse(localStorage.getItem("apiPaths"))
      : "-";
    let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMAccountList/${COMPANY_CODE}/ACCOUNTLIST/${currentSelectedDepartment}/${value}/-/${inputValue}`;

    try {
      const response = await axios.get(apiUrl);
      const data = response.data;
      // console.log("fetched Account List :", data);
      setAccountListFromAPI(data);
    } catch (err) {
      console.error("Error while fetching jobist", err);
    }
  };

  const handleChange = (event) => {
    setValue(event.target.value);
  };

  useEffect(() => {
    setFilteredAccounts(accounts);
    // console.log("accounts::", accounts);
  }, [accounts]);

  // Filter accounts when typing
  useEffect(() => {
    if (!inputValue.trim()) {
      setFilteredAccounts(accounts);
    } else {
      setFilteredAccounts(
        accounts?.filter(
          (acc) =>
            acc.DESCRIPTION?.toLowerCase().includes(inputValue.toLowerCase()) ||
            acc.ACCOUNT?.toLowerCase().includes(inputValue.toLowerCase())
        )
      );
    }
  }, [inputValue, accounts]);

  // console.log("filteredAccounts:", filteredAccounts);
  // console.log("selectedAccount:", selectedAccount);

  // Open modal on F2 press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "F2") {
        e.preventDefault();
        setModalOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const clearAccounts = () => {
    setInputValue("-");
    setSelectedAccount(null);
    onSelectedAccountParent("-");
  };

  // const sendAccountToParent = (acc) => {
  //   console.log("sendAccountToParent acc", acc);
  //   onSelectedAccountParent(acc);
  // };

  const formatBalance = (balance) =>
    new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(balance);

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

  const handleCustomerSelect = (data) => {
    console.log("data:", data);
    setSelectedAccount(data);
    onSelectedAccountParent(data.ACCOUNT);
    setModalOpen(false);
  };

  return (
    <div className="relative w-[380px]">
      {/* Input Field */}
      <div className="flex justify-between items-center bg-white  w-full border border-gray-300 rounded px-3 py-1">
        {selectedAccount ? (
          <div
            onClick={() => setDropdownOpen(true)}
            className="flex flex-col w-full cursor-text"
          >
            <div className="flex justify-between items-center">
              <span className=" text-gray-900 text-sm">
                {selectedAccount.ACCOUNT}
              </span>
              <span
                className={`bg-[#FEFCE8] px-1 py-[0.25] border border-yellow-300 rounded-md text-[0.65rem]  font-semibold mr-2 mb-2 ${
                  Number(selectedAccount.BALANCE) > 0
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {selectedAccount.BALANCE}
              </span>
            </div>
            <span className="text-gray-500 text-xs truncate">
              {selectedAccount.DESCRIPTION}
            </span>
          </div>
        ) : (
          <input
            type="text"
            value={inputValue === "-" ? "" : inputValue}
            placeholder="Select or type Account"
            onChange={(e) => setInputValue(e.target.value)}
            onFocus={() => setDropdownOpen(true)}
            onBlur={() => setTimeout(() => setDropdownOpen(false), 200)}
            className="outline-none focus:outline-none focus:ring-0 border-none w-full bg-white"
          />
        )}

        {inputValue !== "" && inputValue !== "-" && (
          <button className="rounded text-gray-800" onClick={clearAccounts}>
            <ClearIcon fontSize="small" />
          </button>
        )}
      </div>

      {/* Dropdown */}
      {isDropdownOpen && filteredAccounts?.length > 0 && (
        <ul
          className="absolute bg-white border border-gray-300 w-full mt-1 max-h-44 shadow-lg overflow-y-auto z-10"
          onMouseDown={(e) => e.preventDefault()}
        >
          {filteredAccounts?.map((acc, i) => (
            <li
              key={i}
              onClick={() => {
                setInputValue(`${acc.ACCOUNT} - ${acc.DESCRIPTION}`);
                setSelectedAccount(acc);
                setDropdownOpen(false);
                onSelectedAccountParent(acc.ACCOUNT);
                // setSelectedAccountToAPI(acc.ACCOUNT);
                // sendAccountToParent(acc.ACCOUNT);
              }}
              className="px-3 py-2 text-sm hover:bg-blue-100 cursor-pointer"
            >
              <div className="flex flex-col border-b pb-1">
                <div className="flex justify-between items-center">
                  <span className=" text-gray-900 text-sm">{acc.ACCOUNT}</span>
                  <span
                    className={`bg-[#FEFCE8] px-1 py-[0.25] border border-yellow-300 rounded-md text-[0.65rem]  font-semibold mr-2 mb-2 ${
                      Number(acc.BALANCE) > 0
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {acc.BALANCE}
                  </span>
                </div>
                <span className="text-gray-500 text-xs  truncate">
                  {acc.DESCRIPTION}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Modal */}
      {isModalOpen && (
        // <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
        //   <div className="bg-white rounded shadow-lg h-[68vh] flex flex-col max-w-4xl w-full mx-6 px-6">
        //     {/* Fixed Modal Header */}
        //     <div className="flex justify-between items-center py-4 border-b bg-white rounded-t sticky top-0 z-20">
        //       <h2 className="text-lg font-semibold">Select Account</h2>

        //       <button
        //         className="p-1 rounded hover:bg-[#E4E7EB] ml-4"
        //         onClick={() => setModalOpen(false)}
        //       >
        //         <ClearIcon fontSize="small" />
        //       </button>
        //     </div>

        //     {/* Scrollable Content Container */}
        //     <div className="flex justify-left gap-8 overflow-y-auto mt-4">
        //       <div className=" sticky top-0 z-20">
        //         <nav className="space-y-1 mt-2 mr-4">
        //           {types.map(({ name, icon: Icon, disable = false }) => {
        //             const isSelected = value === name;
        //             return (
        //               <button
        //                 key={name}
        //                 onClick={() => {
        //                   if (!disable) {
        //                     setValue(name);
        //                     // setSearchTerm("");
        //                     // if (window.innerWidth < 768) {
        //                     //   setSidebarVisible(false);
        //                     // }
        //                   }
        //                 }}
        //                 className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors
        //               ${disable ? "opacity-60 cursor-not-allowed" : ""}
        //               ${
        //                 isSelected
        //                   ? "bg-blue-100 text-blue-700 border border-blue-200"
        //                   : "text-gray-700 hover:bg-gray-100"
        //               }`}
        //                 disabled={disable}
        //               >
        //                 <div className="flex items-center">
        //                   <Icon className="w-4 h-4 mr-3" />
        //                   {name}
        //                 </div>
        //               </button>
        //             );
        //           })}
        //         </nav>
        //       </div>
        //       {/* <table className="min-w-full table-auto border-collapse">
        //         <thead className="bg-gray-100 sticky top-0 z-10">
        //           <tr>
        //             <th className="border pl-1 text-sm text-left font-normal py-2">
        //               Account
        //             </th>
        //             <th className="border pl-1 text-sm text-left font-normal py-2">
        //               Description
        //             </th>
        //             <th className="border pl-1 text-sm text-left font-normal py-2">
        //               Balance
        //             </th>
        //           </tr>
        //         </thead>
        //         <tbody>
        //           {(filteredSearchedAccounts || filteredAccounts)?.map(
        //             (acc, i) => (
        //               <tr
        //                 key={i}
        //                 onClick={() => {
        //                   setInputValue(`${acc.ACCOUNT} - ${acc.DESCRIPTION}`);
        //                   setSelectedAccount(acc);
        //                   setModalOpen(false);
        //                 }}
        //                 className="hover:bg-blue-100 cursor-pointer"
        //               >
        //                 <td className="text-sm border px-3 py-2">
        //                   {acc.ACCOUNT}
        //                 </td>
        //                 <td className="text-sm border px-3 py-2">
        //                   {acc.DESCRIPTION}
        //                 </td>
        //                 <td className="text-sm border px-3 py-2">
        //                   {acc.BALANCE}
        //                 </td>
        //               </tr>
        //             )
        //           )}
        //         </tbody>
        //       </table> */}

        //       {/* Table */}

        //       <div className="mt-2">
        //         <div className="relative flex-1 mr-2 mb-4">
        //           <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        //           <input
        //             className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white shadow-sm"
        //             // className="w-[50%] pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white shadow-sm"
        //             type="text"
        //             placeholder="Search Account"
        //             value={searchAccountTerm}
        //             onChange={(e) => setSearchAccountTerm(e.target.value)}
        //           />
        //           {searchAccountTerm && (
        //             <button
        //               type="button"
        //               onClick={() => setSearchAccountTerm("")}
        //               className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
        //             >
        //               <ClearIcon fontSize="small" />
        //             </button>
        //           )}
        //         </div>
        //         {loading ? (
        //           <p className="text-sm text-gray-600">Loading...</p>
        //         ) : (
        //           <p className="text-sm text-gray-600">
        //             Showing{" "}
        //             {(filteredSearchedAccounts || filteredAccounts).length}{" "}
        //             accounts {value !== "All" && `in ${value}`}
        //           </p>
        //         )}
        //         <div className="bg-white mt-2  rounded-lg shadow-sm border border-gray-200 max-h-[70%] pb-2 overflow-y-auto w-[100%]">
        //           <div className="overflow-x-auto">
        //             <table className="w-full ">
        //               <thead className="bg-gray-200 border-b border-gray-200 sticky top-0 z-10">
        //                 <tr>
        //                   <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">
        //                     Account
        //                   </th>
        //                   <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">
        //                     Description
        //                   </th>{" "}
        //                   <th className="px-5 py-3 text-right text-xs font-medium text-gray-500 uppercase">
        //                     Balance
        //                   </th>
        //                 </tr>
        //               </thead>
        //             </table>
        //           </div>

        //           <div className="  overflow-y-auto  ">
        //             <table className="w-full">
        //               <tbody className="divide-y divide-gray-200">
        //                 {loading ? (
        //                   <tr>
        //                     <td colSpan="4" className="py-12 text-center">
        //                       <div className="flex flex-col items-center justify-center">
        //                         <svg
        //                           className="animate-spin h-8 w-8 text-blue-500 mb-3"
        //                           xmlns="http://www.w3.org/2000/svg"
        //                           fill="none"
        //                           viewBox="0 0 24 24"
        //                         >
        //                           <circle
        //                             className="opacity-25"
        //                             cx="12"
        //                             cy="12"
        //                             r="10"
        //                             stroke="currentColor"
        //                             strokeWidth="4"
        //                           ></circle>
        //                           <path
        //                             className="opacity-75"
        //                             fill="currentColor"
        //                             d="M4 12a8 8 0 018-8v8z"
        //                           ></path>
        //                         </svg>
        //                         <p className="text-sm text-gray-500">
        //                           Loading accounts...
        //                         </p>
        //                       </div>
        //                     </td>
        //                   </tr>
        //                 ) : (filteredSearchedAccounts || filteredAccounts)
        //                     ?.length === 0 ? (
        //                   <tr>
        //                     <td colSpan="4" className="py-12 text-center">
        //                       <Search className="w-12 h-12 text-gray-300 mb-3 mx-auto" />
        //                       <p className="text-lg font-medium text-gray-900 mb-1">
        //                         No accounts found
        //                       </p>
        //                       <p className="text-sm text-gray-500">
        //                         Try a different filter or search
        //                       </p>
        //                     </td>
        //                   </tr>
        //                 ) : (
        //                   (filteredSearchedAccounts || filteredAccounts)?.map(
        //                     (acc, i) => (
        //                       <tr
        //                         key={i}
        //                         onClick={() => {
        //                           setInputValue(
        //                             `${acc.ACCOUNT} - ${acc.DESCRIPTION}`
        //                           );
        //                           onSelectedAccountParent(acc.ACCOUNT);
        //                           setSelectedAccount(acc);
        //                           setModalOpen(false);
        //                         }}
        //                         className="hover:bg-gray-50 cursor-pointer"
        //                       >
        //                         <td className="px-5 py-3 text-sm font-medium text-gray-900">
        //                           {acc.ACCOUNT}
        //                         </td>
        //                         <td className="px-5 py-3 text-sm text-gray-700">
        //                           {acc.DESCRIPTION}
        //                         </td>
        //                         <td
        //                           className={`px-5 py-3 text-sm text-right font-medium ${
        //                             acc.BALANCE > 0
        //                               ? "text-green-600"
        //                               : acc.BALANCE < 0
        //                               ? "text-red-600"
        //                               : "text-gray-700"
        //                           }`}
        //                         >
        //                           {formatBalance(acc.BALANCE)}
        //                         </td>
        //                       </tr>
        //                     )
        //                   )
        //                 )}
        //               </tbody>
        //             </table>
        //           </div>
        //         </div>
        //       </div>
        //     </div>
        //   </div>
        // </div>

        <Modal
          isOpen={isModalOpen}
          onClose={() => setModalOpen(false)}
          title={"Statement Account"}
          size="xxl"
          header={true}
        >
          <CreditCustomerList
            defaultType="All"
            handleCustomerSelect={handleCustomerSelect}
          />
          {/* <ProductListing/> */}
        </Modal>
      )}
    </div>
  );
};

export default AccountSelector;
