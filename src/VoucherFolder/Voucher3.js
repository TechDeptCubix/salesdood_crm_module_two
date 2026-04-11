import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import dayjs from "dayjs";
import { FaPen } from "react-icons/fa";
import ClearIcon from "@mui/icons-material/Clear";
import { FaCalendarAlt } from "react-icons/fa";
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
import VoucherSetupBill from "./VoucherSetupBill";

const Voucher3 = () => {
  const COMPANY_CODE = localStorage.getItem("companyCode");
  const [selectedVoucherType, setSelectedVoucherType] = useState("");
  const [pvnoFromAPI, setPVnoFromAPI] = useState("");
  const [voucherTypeList, setVoucherTypeList] = useState([]);
  const [jvDate, setJvDate] = useState(new Date().toISOString().split("T")[0]);
  const [accounts, setAccounts] = useState([]);
  const [voucherModalOpen, setVoucherModalOpen] = useState(false);
  const [searchVoucherAccountTerm, setSearchVoucherAccountTerm] = useState("");
  const [value, setValue] = useState("ALL");
  const [inputVoucherValue, setInputVoucherValue] = useState("");
  const [inputVoucherValueAccount, setInputVoucherValueAccount] = useState("");
  const [inputVoucherValueDescription, setInputVoucherValueDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [filteredAccounts, setFilteredAccounts] = useState([]);
  const [ty, setTY] = useState([]);
  const [selectedVoucherAccount, setSelectedVoucherAccount] = useState(null);
  const [isChecked, setIsChecked] = useState(false);
  const [docDate, setDocDate] = useState(new Date().toISOString().split("T")[0]);
  const [activeRowIndex, setActiveRowIndex] = useState(null);
  const [dropdownOpenIndex, setDropdownOpenIndex] = useState(null); // Track which row's dropdown is open

  const [entries, setEntries] = useState([
    {
      account: "",
      description: "",
      INV: "",
      DESCR: "",
      ty: "D",
      AMOUNT: 0,
      CUR: "",
      RATE: 0,
      FCBalAmt: 0,
      credit: 0,
      JOBCODE: "",
      INVDATE: "",
      chqNo: "",
      chqDate: "",
      Bank: "",
      pdcAcc: "",
      x: "",
      vatAmt: "",
      total: "",
      trn: "",
    },
  ]);

  const [isCheckedRepeatAmount, setIsCheckedRepeatAmount] = useState(false);
  const [isCheckedRepeatDesc, setIsCheckedRepeatDesc] = useState(false);
  const [isVatOn, setIsVatOn] = useState(false);
  const [sumOfDebit, setSumOfDebit] = useState(0);
  const [sumOfCredit, setSumOfCredit] = useState(0);
  const accountRefs = useRef([]);
  const voucherDropdownRefs = useRef([]); // Array to store dropdown refs for each row

  useEffect(() => {
    if (value) {
      fetchAccountList(value);
    }
  }, [value]);

  useEffect(() => {
    fetchVoucherTypeList();
    fetchAccountList("ALL");
  }, []);

  useEffect(() => {
    if (selectedVoucherType) {
      fetchVoucherNo();
    }
  }, [selectedVoucherType]);

  useEffect(() => {
    // Update filteredAccounts when accounts change or user types in account field
    if (searchVoucherAccountTerm) {
      const filtered = accounts.filter(
        (acc) =>
          acc.ACCOUNT.toString()
            .toLowerCase()
            .includes(searchVoucherAccountTerm.toLowerCase()) ||
          acc.DESCRIPTION.toLowerCase().includes(
            searchVoucherAccountTerm.toLowerCase()
          )
      );
      setFilteredAccounts(filtered);
    } else {
      setFilteredAccounts(accounts);
    }
  }, [accounts, searchVoucherAccountTerm]);

  useEffect(() => {
    // Calculate total debit and credit
    if (Array.isArray(entries)) {
      const debitSum = entries
        .filter((item) => item.ty === "D")
        .reduce((acc, item) => acc + (parseFloat(item.AMOUNT) || 0), 0);
      const creditSum = entries
        .filter((item) => item.ty === "C")
        .reduce((acc, item) => acc + (parseFloat(item.AMOUNT) || 0), 0);
      setSumOfDebit(Number(debitSum.toFixed(2)));
      setSumOfCredit(Number(creditSum.toFixed(2)));
    }
  }, [entries]);

  const fetchVoucherNo = async () => {
    let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
    let apiUrl = `${apiPaths[0]?.API_CONFIG}/api/CRMVoucherSettings/${COMPANY_CODE}/VOUCHERNUMBERS/MAIN/GET/${selectedVoucherType}/-`;

    try {
      const response = await axios.get(apiUrl);
      setPVnoFromAPI(response.data?.NEXT_NO || "");
    } catch (err) {
      console.error("Error while fetching Voucher No:", err);
    }
  };

  const fetchVoucherTypeList = async () => {
    let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
    let url = `${apiPaths[0]?.API_CONFIG}/api/CRMVoucherSettings/${COMPANY_CODE}/VOUCHERNUMBERS/MAIN/VOUCHER/-/-`;

    try {
      const response = await axios.get(url);
      setVoucherTypeList(response.data || []);
    } catch (err) {
      console.error("Error while loading Voucher Type List:", err);
    }
  };

  const fetchAccountList = async (valueToAPI) => {
    setLoading(true);
    let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
    let companyCode = localStorage.getItem("companyCode") || "-";
    let department = localStorage.getItem("currentSelectedDepartment") || "-";
    let apiUrl = `${apiPaths[0]?.API_CONFIG}/api/CRMAccountList/${COMPANY_CODE}/ACCOUNTLIST/${department}/${valueToAPI}/-/-`;

    try {
      const response = await axios.get(apiUrl);
      setAccounts(response.data || []);
    } catch (err) {
      console.error("Error while fetching voucher accounts", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddRow = () => {
    const lastRow = entries.length > 0 ? entries[entries.length - 1] : null;
    setEntries([
      ...entries,
      {
        account: "",
        description: "",
        INV: "",
        DESCR: isCheckedRepeatDesc && lastRow ? lastRow.DESCR : "",
        ty: lastRow?.ty === "D" ? "C" : "D",
        AMOUNT: isCheckedRepeatAmount && lastRow ? lastRow.AMOUNT : 0,
        CUR: "AED",
        RATE: 0,
        FCBalAmt: 0,
        chqNo: "",
        chqDate: "",
        Bank: "",
        pdcAcc: "",
        x: "",
        JOBCODE: "",
        vatAmt: "",
        total: "",
        trn: "",
      },
    ]);
    setTY([...ty, lastRow?.ty === "D" ? "C" : "D"]);
  };

  const handleChange = (index, field, value) => {
    const newEntries = [...entries];
    newEntries[index][field] = value;
    setEntries(newEntries);

    // Update search term for filtering when typing in account field
    if (field === "account") {
      setSearchVoucherAccountTerm(value);
    }
  };

  const handleSelectAccount = (index, selectedAccount) => {
    const newEntries = [...entries];
    newEntries[index] = {
      ...newEntries[index],
      account: selectedAccount.ACCOUNT,
      description: selectedAccount.DESCRIPTION,
    };
    setEntries(newEntries);
    setDropdownOpenIndex(null); // Close dropdown
    setSearchVoucherAccountTerm(""); // Clear search term
  };

  const handleTyData = (index) => {
    setTY((prev) =>
      prev.map((value, i) => (i === index ? (value === "D" ? "C" : "D") : value))
    );
    setEntries((prevEntries) => {
      const newEntries = [...prevEntries];
      newEntries[index] = {
        ...newEntries[index],
        ty: newEntries[index].ty === "C" ? "D" : "C",
      };
      return newEntries;
    });
  };

  // Handle clicks outside dropdown to close it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        voucherDropdownRefs.current.every(
          (ref) => ref && !ref.contains(event.target)
        ) &&
        accountRefs.current.every((ref) => ref && !ref.contains(event.target))
      ) {
        setDropdownOpenIndex(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
    { name: "InterCompany", icon: Building2 },
  ];

  const formatBalance = (balance) =>
    new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(balance);


    const onDataToRecieve = (data) => {
    console.log("Received data in Voucher:", data);

    // Map received data to entries, setting account and description
    const newEntries = data.map((item, index) => ({
      account: selectedVoucherAccount?.ACCOUNT || "", // Use last selected account or empty
      description: selectedVoucherAccount?.DESCRIPTION || "", // Use last selected description or empty
      INV: item.INV || "",
      DESCR: item.DESCR || "",
      // ty: item.ty || "C", // Default to Credit if not provided
      ty: ty, // Default to Credit if not provided
      AMOUNT: item.AMOUNT || 0,
      CUR: item.CUR || "",
      RATE: item.RATE || 0,
      FCBalAmt: item.BALAMT || 0,

      chqNo: "",
      chqDate: "",
      Bank: "",
      pdcAcc: "",
      x: "",
      JOBCODE: item.JOBCODE || "",
      vatAmt: "",
      total: "",
      trn: "",
    }));

    setEntries(newEntries);
    setIsChecked(false); // Close the VoucherSetupBill modal
  };

  return (
    <div className="p-6">
      {/* Header and Form Section (unchanged) */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl text-gray-800">Voucher</h2>
      </div>

      <div className="grid grid-cols-2 gap-6 shadow-sm border border-gray-200 rounded-md p-8 bg-white max-w-7xl mx-auto">
        {/* Voucher Type, Template, Voucher No, Company, Date, etc. (unchanged) */}
        <div>
          <label className="block text-sm font-medium mb-1">Voucher Type</label>
          <select
            value={selectedVoucherType}
            onChange={(e) => setSelectedVoucherType(e.target.value)}
            className="w-full px-3 py-2 text-sm border-none bg-gray-100 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Voucher Type</option>
            {voucherTypeList?.map((voucher) => (
              <option key={voucher.VTYPE} value={voucher.VTYPE}>
                {voucher.VDESCRIPTION}
              </option>
            ))}
          </select>
        </div>
        {/* ... Other form fields (unchanged) ... */}
      </div>

      {/* Accounting Entries Table */}
      <div className="max-w-7xl mx-auto mb-4">
        <div className="mt-6 border rounded bg-white overflow-auto max-h-[40vh]">
          <table className="min-w-[1600px] border-collapse text-sm">
            <thead className="bg-gray-100 sticky top-0 z-20">
              <tr>
                <th className="border px-2 py-1 font-normal w-[5%] text-center">SL No.</th>
                <th className="border px-2 py-1 font-normal w-[12%] text-center">Account</th>
                <th className="border px-2 py-1 font-normal w-[25%] text-center">Account Name</th>
                <th className="border px-2 py-1 font-normal w-[10%] text-center">Reference</th>
                <th className="border px-2 py-1 font-normal w-[15%] text-center">Description</th>
                <th className="border px-2 py-1 font-normal w-[6%] text-center">TY</th>
                <th className="border px-4 py-1 font-normal w-[12%] text-center">Amount</th>
                <th className="border px-2 py-1 font-normal w-[8%] text-center">Cur</th>
                <th className="border px-2 py-1 font-normal w-[8%] text-center">Rate</th>
                <th className="border px-4 py-1 font-normal w-[12%] text-center">FC Amount</th>
                <th className="border px-2 py-1 font-normal w-[10%] text-center">Chq No</th>
                <th className="border px-2 py-1 font-normal w-[10%] text-center">Chq Date</th>
                <th className="border px-2 py-1 font-normal w-[12%] text-center">Bank</th>
                <th className="border px-2 py-1 font-normal w-[12%] text-center">PDC acc</th>
                <th className="border px-2 py-1 font-normal w-[4%] text-center">X</th>
                <th className="border px-2 py-1 font-normal w-[10%] text-center">JobCode</th>
                <th className="border px-2 py-1 font-normal w-[8%] text-center">VatAmt</th>
                <th className="border px-2 py-1 font-normal w-[8%] text-center">Total</th>
                <th className="border px-2 py-1 font-normal w-[10%] text-center">TRN</th>
                <th className="border px-2 py-1 font-normal w-[8%] text-center">VAT %</th>
              </tr>
            </thead>
            <tbody>
              {entries?.map((row, index) => (
                <tr key={index}>
                  <td className="border px-2 py-1 text-sm font-normal">{index + 1}</td>
                  <td className="border px-2 py-1 text-sm font-normal relative">
                    <input
                      ref={(el) => (accountRefs.current[index] = el)}
                      value={row.account}
                      onFocus={() => {
                        setActiveRowIndex(index);
                        setDropdownOpenIndex(index); // Open dropdown for this row
                        setSearchVoucherAccountTerm(row.account); // Initialize with current value
                      }}
                      onChange={(e) => handleChange(index, "account", e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "F2") {
                          fetchAccountList("ALL");
                          setVoucherModalOpen(true);
                          setDropdownOpenIndex(null);
                        }
                      }}
                      className="w-full px-2 py-1 text-sm border-none rounded"
                      placeholder="Type to filter..."
                    />
                    {/* Dropdown for this specific row */}
                    {dropdownOpenIndex === index && filteredAccounts?.length > 0 && (
                      <ul
                        ref={(el) => (voucherDropdownRefs.current[index] = el)}
                        className="absolute bg-white border border-gray-300 w-full mt-1 max-h-44 shadow-lg overflow-y-auto z-50"
                      >
                        {filteredAccounts.map((acc, i) => (
                          <li
                            key={i}
                            onClick={() => handleSelectAccount(index, acc)}
                            className="px-3 py-2 text-sm flex items-center gap-6 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                          >
                            <div className="text-sm text-white px-2 py-0.5 rounded-xl bg-blue-500">
                              {acc.ACCOUNT}
                            </div>
                            <div className="font-medium text-gray-900 text-sm truncate">
                              {acc.DESCRIPTION}
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>
                  <td className="border px-2 py-1 text-sm font-normal">
                    <input
                      value={row.description}
                      onChange={(e) => handleChange(index, "description", e.target.value)}
                      className="w-full px-2 py-1 text-sm border-none rounded"
                    />
                  </td>
                  <td className="border px-2 py-1 text-sm font-normal text-right">
                    <input
                      value={row.INV}
                      onChange={(e) => handleChange(index, "INV", e.target.value)}
                      className="w-full text-right px-2 py-1 text-sm border-none rounded"
                    />
                  </td>
                  <td className="border px-2 py-1 text-sm font-normal text-right">
                    <input
                      value={row.DESCR}
                      onChange={(e) => handleChange(index, "DESCR", e.target.value)}
                      className="w-full text-right px-2 py-1 text-sm border-none rounded"
                    />
                  </td>
                  <td className="border text-sm font-normal text-right">
                    <button
                      onClick={() => handleTyData(index)}
                      className={`w-full text-center px-2 py-1 text-sm rounded ${
                        (ty[index] || "D") === "D" ? "bg-green-400" : "bg-red-400"
                      }`}
                    >
                      {ty[index] || "D"}
                    </button>
                  </td>
                  <td className="border px-2 py-1 text-sm font-normal text-right">
                    <input
                      value={row.AMOUNT}
                      onChange={(e) => handleChange(index, "AMOUNT", e.target.value)}
                      className="w-full text-right px-2 py-1 text-sm border-none rounded"
                    />
                  </td>
                  <td className="border px-2 py-1 text-sm font-normal text-right">
                    <input
                      value={row.CUR}
                      onChange={(e) => handleChange(index, "CUR", e.target.value)}
                      className="w-full text-right px-2 py-1 text-sm border-none rounded"
                    />
                  </td>
                  <td className="border px-2 py-1 text-sm font-normal text-right">
                    <input
                      value={row.RATE}
                      onChange={(e) => handleChange(index, "RATE", e.target.value)}
                      className="w-full text-right px-2 py-1 text-sm border-none rounded"
                    />
                  </td>
                  <td className="border px-2 py-1 text-sm font-normal text-right">
                    <input
                      value={row.FCBalAmt}
                      onChange={(e) => handleChange(index, "FCBalAmt", e.target.value)}
                      className="w-full text-right px-2 py-1 text-sm border-none rounded"
                    />
                  </td>
                  <td className="border px-2 py-1 text-sm font-normal text-right">
                    <input
                      value={row.chqNo}
                      onChange={(e) => handleChange(index, "chqNo", e.target.value)}
                      className="w-full text-right px-2 py-1 text-sm border-none rounded"
                    />
                  </td>
                  <td className="border px-2 py-1 text-sm font-normal text-right">
                    <input
                      value={row.chqDate}
                      onChange={(e) => handleChange(index, "chqDate", e.target.value)}
                      className="w-full text-right px-2 py-1 text-sm border-none rounded"
                    />
                  </td>
                  <td className="border px-2 py-1 text-sm font-normal text-right">
                    <input
                      value={row.Bank}
                      onChange={(e) => handleChange(index, "Bank", e.target.value)}
                      className="w-full text-right px-2 py-1 text-sm border-none rounded"
                    />
                  </td>
                  <td className="border px-2 py-1 text-sm font-normal text-right">
                    <input
                      value={row.pdcAcc}
                      onChange={(e) => handleChange(index, "pdcAcc", e.target.value)}
                      className="w-full text-right px-2 py-1 text-sm border-none rounded"
                    />
                  </td>
                  <td className="border px-2 py-1 text-sm font-normal text-right">
                    <input
                      value={row.x}
                      onChange={(e) => handleChange(index, "x", e.target.value)}
                      className="w-full text-right px-2 py-1 text-sm border-none rounded"
                    />
                  </td>
                  <td className="border px-2 py-1 text-sm font-normal text-right">
                    <input
                      value={row.JOBCODE}
                      onChange={(e) => handleChange(index, "JOBCODE", e.target.value)}
                      className="w-full text-right px-2 py-1 text-sm border-none rounded"
                    />
                  </td>
                  <td className="border px-2 py-1 text-sm font-normal text-right">
                    <input
                      value={row.vatAmt}
                      onChange={(e) => handleChange(index, "vatAmt", e.target.value)}
                      className="w-full text-right px-2 py-1 text-sm border-none rounded"
                    />
                  </td>
                  <td className="border px-2 py-1 text-sm font-normal text-right">
                    <input
                      value={row.total}
                      onChange={(e) => handleChange(index, "total", e.target.value)}
                      className="w-full text-right px-2 py-1 text-sm border-none rounded"
                    />
                  </td>
                  <td className="border px-2 py-1 text-sm font-normal text-right">
                    <input
                      value={row.trn}
                      onChange={(e) => handleChange(index, "trn", e.target.value)}
                      className="w-full text-right px-2 py-1 text-sm border-none rounded"
                    />
                  </td>
                  <td className="border px-2 py-1 text-sm text-right">
                    <div className="flex justify-between items-center">
                      <label className="text-md font-semibold mr-2">
                        {isVatOn ? "5" : "0"}
                      </label>
                      <div className="flex items-center gap-2">
                        <label className="relative inline-block w-[3.5em] h-[2em]">
                          <input
                            type="checkbox"
                            className="peer sr-only"
                            checked={isVatOn}
                            onChange={(e) => setIsVatOn(e.target.checked)}
                          />
                          <span
                            className="
                              absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition-all duration-300 ease-in-out
                              after:content-[''] after:absolute after:top-[4px] after:left-[4px] 
                              after:w-[1.5em] after:h-[1.5em] after:bg-white after:rounded-full
                              after:transition-all after:duration-300 after:ease-in-out
                              after:shadow-[10px_0_40px_rgba(0,0,0,0.1)]
                              peer-checked:bg-blue-500
                              peer-checked:after:translate-x-[1.5em]
                              peer-checked:after:shadow-[-10px_0_40px_rgba(0,0,0,0.1)]
                              peer-active:after:w-[3em]
                              peer-checked:peer-active:after:translate-x-[0.5em]
                            "
                          ></span>
                        </label>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex border justify-between p-3 border-t sticky bottom-0 bg-gray-100 w-full overflow-auto">
          <div className="flex items-center justify-between gap-16 text-sm font-medium">
            <div className="flex gap-6">
              <span className="font-normal">
                Total Debit: <span className="font-semibold">{sumOfDebit?.toFixed(2)}</span>
              </span>
              <span className="font-normal">
                Total Credit: <span className="font-semibold">{sumOfCredit?.toFixed(2)}</span>
              </span>
              <span className="font-normal">
                Diff: <span className="font-semibold">{(sumOfCredit - sumOfDebit)?.toFixed(2)}</span>
              </span>
            </div>
            <div className="flex gap-6">
              <label className="text-md font-medium">
                Setup Bill
                <input
                  className="shadow-sm ml-2 border-gray-400 focus:ring-blue-500 focus:border-blue-500 rounded-md transition-all duration-500 ease-in-out w-6 h-6"
                  type="checkbox"
                  checked={isChecked}
                  onChange={(e) => setIsChecked(e.target.checked)}
                />
              </label>
              <label className="text-md font-medium">
                Repeat Amount
                <input
                  className="shadow-sm ml-2 border-gray-400 focus:ring-blue-500 focus:border-blue-500 rounded-md transition-all duration-500 ease-in-out w-6 h-6"
                  type="checkbox"
                  checked={isCheckedRepeatAmount}
                  onChange={(e) => setIsCheckedRepeatAmount(e.target.checked)}
                />
              </label>
              <label className="text-md font-medium">
                Repeat Desc
                <input
                  className="shadow-sm ml-2 border-gray-400 focus:ring-blue-500 focus:border-blue-500 rounded-md transition-all duration-500 ease-in-out w-6 h-6"
                  type="checkbox"
                  checked={isCheckedRepeatDesc}
                  onChange={(e) => setIsCheckedRepeatDesc(e.target.checked)}
                />
              </label>
            </div>
          </div>
          <div className="flex items-center justify-between w-30">
            <label className="text-sm font-medium flex justify-center items-center gap-6">
              <span>Doc Dt</span>
            </label>
            <input
              type="date"
              value={docDate}
              onChange={(e) => setDocDate(e.target.value)}
              className="bg-white ml-4 text-gray-700 border-gray-300 focus:ring-blue-500 focus:border-blue-500 px-2 py-1 rounded mt-1"
            />
          </div>
          <button
            onClick={handleAddRow}
            className="px-3 py-1 text-sm border rounded bg-gray-50 hover:bg-gray-100"
          >
            Add Row
          </button>
        </div>
      </div>

      {/* Voucher Modal (unchanged) */}
      {voucherModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white rounded shadow-lg h-[68vh] flex flex-col max-w-4xl w-full mx-6 px-6">
            <div className="flex justify-between items-center py-4 border-b bg-white rounded-t sticky top-0 z-20">
              <h2 className="text-lg font-semibold">Select Voucher Account</h2>
              <button
                className="p-1 rounded hover:bg-[#E4E7EB] ml-4"
                onClick={() => {
                  setVoucherModalOpen(false);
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
                                <p className="text-sm text-gray-500">Loading accounts...</p>
                              </div>
                            </td>
                          </tr>
                        ) : (filteredAccounts || accounts)?.length === 0 ? (
                          <tr>
                            <td colSpan="3" className="py-12 text-center">
                              <Search className="w-12 h-12 text-gray-300 mb-3 mx-auto" />
                              <p className="text-lg font-medium text-gray-900 mb-1">
                                No accounts found
                              </p>
                              <p className="text-sm text-gray-500">Try a different filter or search</p>
                            </td>
                          </tr>
                        ) : (
                          (filteredAccounts || accounts)?.map((acc, i) => (
                            <tr
                              key={i}
                              onClick={() => {
                                setInputVoucherValue(`${acc.ACCOUNT} - ${acc.DESCRIPTION}`);
                                setInputVoucherValueAccount(acc.ACCOUNT);
                                setInputVoucherValueDescription(acc.DESCRIPTION);
                                handleSelectAccount(activeRowIndex, acc);
                                setVoucherModalOpen(false);
                              }}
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
      )}
      {isChecked && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-white max-w-4xl rounded p-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold">Voucher Setup Bill</h2>
              <button
                type="button"
                className="ml-2 text-gray-700 hover:text-gray-900"
                onClick={() => setIsChecked(false)}
              >
                <ClearIcon fontSize="small" />
              </button>
            </div>
            <VoucherSetupBill onDataToSend={onDataToRecieve} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Voucher3;