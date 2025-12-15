import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  Building,
  Calendar,
  FileText,
  Printer,
  Download,
  Receipt,
  CheckCircle,
  RefreshCw,
  ArrowRightLeft,
} from "lucide-react";
import {
  FaPhoneAlt,
  FaEnvelope,
  FaWhatsapp,
  FaExchangeAlt,
  FaStickyNote,
  FaGlobe,
  FaCity,
  FaMapMarkerAlt,
  FaBuilding,
  FaLocationArrow,
  FaTruck,
  FaUserTie,
} from "react-icons/fa";
import axios from "axios";
import {
  Tooltip,
  TextField,
  Button,
  Snackbar,
  Alert,
  Radio,
  RadioGroup,
  FormControl,
  FormControlLabel,
  FormLabel,
} from "@mui/material";
// import PDCOpenPopup from "./PDCOpenPopup";
// import PDCF2Popup from "./PDCF2Popup";
// import PDCIssuedPrint from "./PDCIssuedPrint";

const StockMovement = ({ issueStoreAccounts }) => {
  const COMPANY_CODE = localStorage?.getItem("companyCode") || "-";

  const newDate = new Date();
  const today = newDate.toISOString().split("T")[0];
  const [selectedToggle, setSelectedToggle] = useState([]);
  //   const [transferDate, setTransferDate] = useState(today);
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);
  const [openPDC, setOpenPDC] = useState(false);
  const [pdcDrModalOpen, setPdcDrModalOpen] = useState(false);
  const [salesmanList, setSalesmanList] = useState([]);
  const [crAccount, setCrAccount] = useState("");
  const [crAccountDesc, setCrAccountDesc] = useState("");
  const [drAccount, setDrAccount] = useState("");
  const [drAccountDesc, setDrAccountDesc] = useState("");
  const [pdcIssuedList, setPDCIssuedList] = useState([]);
  const [sumOfAmounts, setSumOfAmounts] = useState(0);
  const [totalAmounts, setTotalAmounts] = useState(0);
  const [isApplyFilter, setIsApplyFilter] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState(today);
  const [selectedEntries, setSelectedEntries] = useState([]);
  const [banks, setBanks] = useState([]);
  const [bankName, setBankName] = useState("");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMsg, setSnackbarMsg] = useState("");
  const [snackbarType, setSnackbarType] = useState("success");
  const [accountsF2, setAccountsF2] = useState("success");
  const [loading, setLoading] = useState(false);
  const [isPDCIssuedPrint, setIsPDCIssuedPrint] = useState(false);
  const [includeChecked, setIncludeChecked] = useState(false);
  useEffect(() => {
    if (issueStoreAccounts?.length > 0) {
      // Find Credit and Debit accounts based on Scrn_code
      const creditAcc = issueStoreAccounts.find(
        (item) => item.Scrn_code === "PDC-ISS-C"
      );
      const debitAcc = issueStoreAccounts.find(
        (item) => item.Scrn_code === "PDC-ISS-D"
      );
      console.log("creditAcc::", creditAcc);
      setCrAccount(creditAcc?.ACCOUNT || "");
      setCrAccountDesc(creditAcc?.accdesc || "");
      setDrAccount(debitAcc?.ACCOUNT || "");
      setDrAccountDesc(debitAcc?.accdesc || "");
      fetchIssuedPendingList(debitAcc?.ACCOUNT);
    }
  }, [issueStoreAccounts]);

  // console.log("issueStoreAccounts:", issueStoreAccounts);
  // console.log("Credit Account:", crAccount);
  // console.log("Debit Account:", drAccount);

    const [selectedItemType, setSelectedItemType] = useState("inventory");
  
    const handleTypeChange = (event) => {
      setSelectedItemType(event.target.value);
    };

  useEffect(() => {
    fetchCompanyInfo();
    fetchBanks();
  }, []);

  const fetchIssuedPendingList = async (drAcc) => {
    let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
    let company_code_from_local_storage = localStorage.getItem("companyCode")
      ? localStorage.getItem("companyCode")
      : "-";

    let url = `${
      apiPaths[0]?.API_CONFIG
    }/api/CRMDocTransfer/${COMPANY_CODE}/PDCPENDLIST/I/${
      bankName ? bankName : "-"
    }/${drAcc}/-/-/-`;
    try {
      const response = await axios.get(url);
      const data = response.data;

      console.log("response data in issued:", data);
      setPDCIssuedList(data || []);

      const totalSumAmounts = (data || []).reduce((sum, item) => {
        return sum + Number(item.AMOUNT || 0);
      }, 0);
      // console.log('totalSumAmounts:',totalSumAmounts)
      setTotalAmounts(totalSumAmounts);
    } catch (err) {
      console.error("Error while loading Voucher Type List:", err);
    }
  };

  const roles = [
    { id: "value-1", label: "PDC Received" },
    { id: "value-2", label: "PDC Issued" },
    { id: "value-3", label: "PDC Received As On Date" },
    { id: "value-4", label: "PDC Issued As On Date" },
  ];

  const fetchCompanyInfo = async () => {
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

    // let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CpaysCount/${company_code_from_local_storage}/COMPANYINFO/-/-`;
    let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CpaysCount/${COMPANY_CODE}/COMPANYINFO/-/-`;

    try {
      const response = await axios.get(apiUrl);
      const data = response.data;
      const companyInfoData = data[0];
      console.log("companyInfoData :", companyInfoData);
      setStartDate(dayjs(companyInfoData.fystart).format("YYYY-MM-DD"));
      // setToDate(dayjs(companyInfoData.ftend).format("YYYY-MM-DD"))
    } catch (err) {
      console.error("Error while fetching companny Info", err);
    }
  };

  const fetchBanks = async () => {
    let company_code_from_local_storage = localStorage.getItem("companyCode")
      ? localStorage.getItem("companyCode")
      : "-";

    let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
      ? JSON.parse(localStorage.getItem("apiPaths"))
      : "-";
    // let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CpaysCount/${company_code_from_local_storage}/BANK/-/-`;
    let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CpaysCount/${COMPANY_CODE}/BANK/-/-`;

    try {
      const res = await axios.get(apiUrl);
      setBanks(res.data || []);
    } catch (error) {
      console.error("Error fetching bank list:", error);
    }
  };

  const handleSelectToggle = (index, checked) => {
    console.log("index:", index);
    console.log("checked:", checked);

    setSelectedToggle((prev) => {
      const updated = [...prev];
      updated[index] = checked;

      // selectedEntries

      const total = pdcIssuedList.reduce((sum, item, i) => {
        if (updated[i]) {
          return sum + Number(item.AMOUNT || 0);
        }
        return sum;
      }, 0);

      setSumOfAmounts(total);

      const selectedItems = pdcIssuedList.filter((_, i) => updated[i]);
      setSelectedEntries(selectedItems);
      console.log("selectedItems:", selectedItems);

      return updated;
    });
  };

  const onTransfer = async () => {
    if (selectedEntries.length === 0) {
      alert("Please Select Atleast one account to transfer");
      return;
    }
    let company_code_from_local_storage = localStorage.getItem("companyCode")
      ? localStorage.getItem("companyCode")
      : "-";

    let currentSelectedDepartment = localStorage.getItem(
      "currentSelectedDepartment"
    )
      ? localStorage.getItem("currentSelectedDepartment")
      : "-";

    let currentUser_from_local_storage = localStorage.getItem("currentUser")
      ? JSON.parse(localStorage.getItem("currentUser"))
      : [];

    const currentUser = currentUser_from_local_storage?.[0].accessgrp || {};
    let user_id = currentUser || "-";

    // console.log(
    //   "currentUser_from_local_storage:",
    //   currentUser_from_local_storage
    // );
    // console.log("user_id:", user_id);

    const transferPayload = selectedEntries.map((item) => ({
      // cmpcode: company_code_from_local_storage,
      cmpcode: COMPANY_CODE,
      operation: "ENTRY",
      JVTYPE: "CB",
      TYPE_NO: item.TYPE_NO || "",
      //   JVDATE: transferDate || "",
      CUST_ACC: drAccount || "",
      ACCDESC: drAccountDesc || "",
      AMOUNT: item.AMOUNT || "",
      DESCRIPT: item.CNAME || "",
      DEPTNO: currentSelectedDepartment || "",
      COMMENTS: "",
      USERID: user_id || "",
      job_code: item.COSTCODE || "",
      sman_code: "",
      costc: item.JVTYPE || "",
      chqno: item.CHQNO || "",
      chqdate: item.CHQDATE ? item.CHQDATE.split("T")[0] : "",
      rate: "1",
      pdcstatus: "",
      pdc_acc: item.PDC_ACC || "",
      reason: "",
      account: crAccount || "",
      jvnum: item.DEPTNO || "",
      ref: item.TYPE_NO || "",
      entry_ref: item.CNAME || "",
      type: "D",
      curno: "",
      curamount: "0",
      user_id: user_id || "",
      accountype: "0",
      depn_p: "0",
      status1: "",
      status: "",
      appl_amt1: "0",
      appl_amt: "0",
      bank: item.BANK || "",
      due_date: null,
      doc_date: null,
      month: "1",
      lpono: "",
      chqprn: "",
      inv_amt: "0",
      inv_fcamt: "0",
      inv_fc: "",
      ccno: "",
      ttref: item.TR_SLNO || "",
      appl_cramt: "0",
      appl_crop: "0",
      appl_dramt: "0",
      pgroup: "",
      upd: "",
      v_amt: "0",
      COSTCODE: item.COSTCODE || "",
    }));
    let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
      ? JSON.parse(localStorage.getItem("apiPaths"))
      : "-";
    const config = {
      headers: {
        "Content-Type": "application/json",
      },
    };
    let apiURL = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMPDCReg`;

    try {
      const response = await axios.post(apiURL, transferPayload, config);
      const data = response.data;
      console.log("transfer data:", data);
      if (data?.result === "Saved") {
        setSnackbarMsg(`Transfer Saved Successfully (VNo: ${data.vno})`);
        setSnackbarType("success");
      } else {
        setSnackbarMsg("Transfer failed — please try again.");
        setSnackbarType("error");
      }
      setSnackbarOpen(true);
      setTimeout(() => {
        window.location.reload();
      }, 300);
    } catch (error) {
      console.error("Error while Selected Accounts Transfer", error);
      setSnackbarMsg("Error while transferring accounts!");
      setSnackbarType("error");
      setSnackbarOpen(true);
    }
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
      setAccountsF2(response.data || []);
      console.log("response.data:", response.data);
    } catch (err) {
      console.error("Error while fetching voucher accounts", err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    // Define columns with field (data key) and headerName (CSV header)
    const columns = [
      { field: "AMOUNT", headerName: "Amount" },
      { field: "CHQNO", headerName: "Chq No" },
      { field: "CHQDATE", headerName: "Chq Date" },
      { field: "BANK", headerName: "Bank" },
      { field: "PDC_ACC", headerName: "Account" },
      { field: "CNAME", headerName: "Name" },
      { field: "JVTYPE", headerName: "JVType" },
      { field: "DEPTNO", headerName: "Dept No" },
      { field: "duedays", headerName: "Due Days" },
      { field: "TR_SLNO", headerName: "TR Sl No" },
      { field: "TYPE_NO", headerName: "Type No" },
      { field: "COSTCODE", headerName: "Cost Code" },
    ];

    exportToCSV(columns, pdcIssuedList, "PDC_Issued_List");
  };

  const exportToCSV = (columns, exportData, exportFileName = "export") => {
    if (!columns || !exportData || exportData.length === 0) return;

    // Create header row
    const headerRow = columns.map((col) => col.headerName);

    // Create data rows
    const dataRows = exportData?.map((row) =>
      columns.map((col) => {
        let value = row[col.field] ?? "";

        // Special formatting for date
        if (col.field === "CHQDATE" && value) {
          value = dayjs(value).format("DD/MM/YYYY");
        }

        return `"${String(value).replace(/"/g, '""')}"`;
      })
    );

    // Combine header + data
    const csvContent = [headerRow, ...dataRows]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${exportFileName}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleIncludeChange = (e) => {
    const checked = e.target.checked;
    setIncludeChecked(checked);

    // Call API when checked
    // if (checked) {
    //   fetchPDCReportList(selectedMod, startDate, endDate);
    // }
  };

  return (
    <div className="flex justify-center items-start">
      <div className="w-[25vw] h-[77vh]  bg-white shadow-md border-r border-gray-200 p-3 space-y-5">
        <div className="space-y-4">
          {/* Dr A/C */}

          <div className="flex">

          <FormControl className="flex items-center justify-between">
            {/* <FormLabel id="demo-row-radio-buttons-group-label">Gender</FormLabel> */}
            <RadioGroup
              row
              aria-labelledby="demo-row-radio-buttons-group-label"
              name="row-radio-buttons-group"
              value={selectedItemType}
              onChange={handleTypeChange}
            >
               <FormControlLabel
                              value="inventory"
                              control={
                                <Radio
                                  sx={{
                                    color: "#BD1528",
                                    "&.Mui-checked": {
                                      color: "#BD1528",
                                    },
                                  }}
                                />
                              }
                              label={`Quantity Movement`}
                            />
                            <FormControlLabel
                              value="service"
                              control={
                                <Radio
                                  sx={{
                                    color: "#BD1528",
                                    "&.Mui-checked": {
                                      color: "#BD1528",
                                    },
                                  }}
                                />
                              }
                              label={`Fast Moving`}
                            />
                            <FormControlLabel
                              value="service"
                              control={
                                <Radio
                                  sx={{
                                    color: "#BD1528",
                                    "&.Mui-checked": {
                                      color: "#BD1528",
                                    },
                                  }}
                                />
                              }
                              label={`Groupwise`}
                            />

                            </RadioGroup>
                            </FormControl>

                                    <FormControl className="flex items-center justify-between">
            {/* <FormLabel id="demo-row-radio-buttons-group-label">Gender</FormLabel> */}
            <RadioGroup
              row
              aria-labelledby="demo-row-radio-buttons-group-label"
              name="row-radio-buttons-group"
              value={selectedItemType}
              onChange={handleTypeChange}
            >
                            <FormControlLabel
                              value="service"
                              control={
                                <Radio
                                  sx={{
                                    color: "#BD1528",
                                    fontSize:12,
                                    "&.Mui-checked": {
                                      color: "#BD1528",

                                    },
                                  }}
                                />
                              }
                              label={`Slow Moving`}
                            />
                            <FormControlLabel
                              value="service"
                              control={
                                <Radio
                                  sx={{
                                    color: "#BD1528",
                                    "&.Mui-checked": {
                                      color: "#BD1528",
                                    },
                                  }}
                                />
                              }
                              label={`Itemwise Analysis`}
                            />
                            <FormControlLabel
                              value="service"
                              control={
                                <Radio
                                  sx={{
                                    color: "#BD1528",
                                    "&.Mui-checked": {
                                      color: "#BD1528",
                                    },
                                  }}
                                />
                              }
                              label={`Non Moving`}
                            />
            </RadioGroup>
          </FormControl>
            
          </div>

          <div className="flex justify-left items-center gap-1 ">
            <div className="flex-1">
              <label className="flex items-center text-xs font-semibold text-gray-700 mb-1.5">
                {/* <ArrowDownLeft className="w-4 h-4 mr-2 text-gray-600" /> */}
                Code From
              </label>
              <input
                value={drAccount}
                onChange={(e) => setDrAccount(e.target.value)}
                placeholder="Code From"
                className="w-full px-3 py-2.5 text-sm bg-gray-100  border-none  rounded-lg 
                   focus:ring-2 focus:ring-purple-500 focus:border-purple-500 
                   placeholder-gray-400 transition-all duration-200 bg-gray-100"
                onKeyDown={(e) => {
                  if (e.key === "F2") {
                    fetchAccountList("ALL");
                    // setSelectedRowIndex(index);
                    setPdcDrModalOpen(true);
                    // setDropdownOpenIndex(null);
                  }
                }}
              />
            </div>
            {/* PDC Account */}
            <Tooltip title={drAccountDesc} arrow>
              <div className="flex-1">
                <label className="flex items-center text-xs font-semibold text-gray-700 mb-1.5">
                  Code To
                </label>
                <input
                  value={drAccountDesc}
                  placeholder="Code To"
                  className="w-full px-3 py-2.5 text-sm bg-gray-100  border-none  rounded-lg 
                   focus:ring-2 focus:ring-purple-500 focus:border-purple-500 
                   placeholder-gray-400 transition-all duration-200"
                />
              </div>
            </Tooltip>
          </div>

          {/* Cr A/C */}
          <div className="flex justify-center items-center gap-1 ">
            {/* <div className="">
              <label className="flex items-center text-xs font-semibold text-gray-700 mb-1.5">
                <ArrowUpRight className="w-4 h-4 mr-2 text-gray-600" />
                Bank
              </label>
              <input
                value={crAccount}
                onChange={(e) => setCrAccount(e.target.value)}
                placeholder="Enter Cr A/C..."
                className="w-full px-3 py-2.5 text-sm bg-gray-100  border-none  rounded-lg 
                   focus:ring-2 focus:ring-purple-500 focus:border-purple-500 
                   placeholder-gray-400 transition-all duration-200"
              />
            </div> */}
            <div className=" w-full">
              <label className="flex items-center text-xs font-semibold text-gray-700 mb-1.5">
                <Calendar className="w-4 h-4 mr-2 text-gray-600" />
                From Date
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-gray-100  border-none  rounded-lg 
                   focus:ring-2 focus:ring-purple-500 focus:border-blue-500 
                   transition-all duration-200"
              />
            </div>

            <div className="w-full">
              <label className="flex items-center text-xs font-semibold text-gray-700 mb-1.5">
                <Calendar className="w-4 h-4 mr-2 text-gray-600" />
                To Date
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-gray-100  border-none  rounded-lg 
                   focus:ring-2 focus:ring-purple-500 focus:border-blue-500 
                   transition-all duration-200"
              />
            </div>
          </div>

          {/* Manage Opening PDC Button */}
          {/* <div className="py-2">
            <button
              onClick={() => setOpenPDC(true)}
              className="w-full flex items-center justify-center gap-2 
               bg-purple-500 
               text-white font-semibold py-2.5 px-4 
               rounded-xl shadow-md hover:shadow-lg 
               hover:from-purple-600 hover:to-purple-700
               active:scale-95 transition-all duration-200
               focus:outline-none focus:ring-2 focus:ring-purple-300 text-sm"
            >
              <CheckCircle className="w-5 h-5 text-white" />
              Manage Opening PDC
            </button>
          </div> */}

          <div className="flex-1">
            <label className="flex items-center text-xs font-semibold text-gray-700 mb-1.5">
              {/* <Building className="w-4 h-4 mr-2 text-gray-600" /> */}
              Location
            </label>
            <select
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              className="w-full px-3 py-2.5 text-[0.75em] bg-gray-100 border-none rounded-lg 
                   focus:ring-2 focus:ring-blue-500 focus:border-blue-500 
                   placeholder-gray-400 transition-all duration-200"
            >
              <option value="">Select Location...</option>
              {banks.map((bank) => (
                <option key={bank.Bank_ID} value={bank.Bank_ID}>
                  {bank.Bank_Name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center ">
            <div className="flex items-center justify-center w-full">
              <label className="text-xs font-semibold mr-2">
                Qty Without Zero Qty
              </label>

              <input
                type="checkbox"
                className={`w-6 h-6 rounded-md border-gray-400 shadow-sm transition-all duration-300 ease-in-out
        focus:ring-blue-500 focus:border-blue-500 opacity-100 cursor-pointer transition-opacity duration-300`}
                //   checked={includeChecked}
                //   onChange={handleIncludeChange}
              />
            </div>

            
          </div>

          <div className="flex justify-left items-center gap-1 ">
            <div className="flex-1">
              <label className="flex items-center text-xs font-semibold text-gray-700 mb-1.5">
                <Building className="w-4 h-4 mr-2 text-gray-600" />
                Group
              </label>
              <select
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full px-3 py-2.5 text-[0.75em] bg-gray-100 border-none rounded-lg 
                   focus:ring-2 focus:ring-blue-500 focus:border-blue-500 
                   placeholder-gray-400 transition-all duration-200"
              >
                <option value="">Select Group...</option>
                {banks.map((bank) => (
                  <option key={bank.Bank_ID} value={bank.Bank_ID}>
                    {bank.Bank_Name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="flex items-center text-xs font-semibold text-gray-700 mb-1.5">
                <Building className="w-4 h-4 mr-2 text-gray-600" />
                Sub Group
              </label>
              <select
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full px-3 py-2.5 text-[0.75em] bg-gray-100 border-none rounded-lg 
                   focus:ring-2 focus:ring-blue-500 focus:border-blue-500 
                   placeholder-gray-400 transition-all duration-200"
              >
                <option value="">Select Sub Group...</option>
                {banks.map((bank) => (
                  <option key={bank.Bank_ID} value={bank.Bank_ID}>
                    {bank.Bank_Name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-left items-center gap-1 ">
            <div className="flex-1">
              <label className="flex items-center text-xs font-semibold text-gray-700 mb-1.5">
                <Building className="w-4 h-4 mr-2 text-gray-600" />
                Category
              </label>
              <select
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full px-3 py-2.5 text-[0.75em] bg-gray-100 border-none rounded-lg 
                   focus:ring-2 focus:ring-blue-500 focus:border-blue-500 
                   placeholder-gray-400 transition-all duration-200"
              >
                <option value="">Select Category...</option>
                {banks.map((bank) => (
                  <option key={bank.Bank_ID} value={bank.Bank_ID}>
                    {bank.Bank_Name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="flex items-center text-xs font-semibold text-gray-700 mb-1.5">
                <Building className="w-4 h-4 mr-2 text-gray-600" />
                Sub Category
              </label>
              <select
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full px-3 py-2.5 text-[0.75em] bg-gray-100 border-none rounded-lg 
                   focus:ring-2 focus:ring-blue-500 focus:border-blue-500 
                   placeholder-gray-400 transition-all duration-200"
              >
                <option value="">Select Sub Category...</option>
                {banks.map((bank) => (
                  <option key={bank.Bank_ID} value={bank.Bank_ID}>
                    {bank.Bank_Name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Action Buttons: Print & Export */}
          <div className="flex gap-3 py-2">
            <button
              onClick={() => fetchIssuedPendingList(drAccount)}
              className="flex-1 flex items-center justify-center gap-2 
               bg-indigo-500 text-white 
               font-medium px-4 py-2.5 rounded-lg shadow hover:shadow-md 
               transform hover:scale-[1.02] active:scale-100 
               transition-all duration-200 text-sm"
            >
              <RefreshCw className="w-4 h-4" />
              Apply
            </button>

            <button
              onClick={() => setIsPDCIssuedPrint(true)}
              className="flex-1 flex items-center justify-center gap-2 
                         bg-teal-500 text-white 
                         font-medium px-4 py-2.5 rounded-lg shadow hover:shadow-md 
                         transform hover:scale-[1.02] active:scale-100 
                         transition-all duration-200 text-sm"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
          </div>
        </div>
      </div>
      <div className="w-[1200px] overflow-auto h-[77vh] shadow-md  scrollbar-auto-hide">
        <div className="overflow-auto w-[70vw] scrollbar-auto-hide">
          <table className="relative  text-xs border-collapse">
            <thead>
              <tr>
                <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1 z-10">
                  Select
                </th>
                <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                  Amount
                </th>
                <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                  Chq No
                </th>
                <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                  Chq Date
                </th>
                <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                  Bank
                </th>
                <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                  Account
                </th>
                {/* <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                  Inv Date
                </th> */}
                <th className="bg-gray-100 w-60 font-normal sticky top-0 border px-2 py-1">
                  Name
                </th>
                <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                  JVType
                </th>
                <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                  Dept No
                </th>
                <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                  Due Days
                </th>

                <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                  TR Sl No
                </th>
                {/* <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                  TT Ref
                </th> */}
                <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                  Type No
                </th>
                <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                  Cost Code
                </th>
              </tr>
            </thead>
            <tbody>
              {pdcIssuedList?.length > 0 ? (
                pdcIssuedList.map((acc, index) => (
                  <tr key={acc?.INV || index} className="text-xs">
                    <td className="border w-[100] text-center bg-white">
                      <label className="relative inline-block w-[3.5em] h-[2.1em]">
                        <input
                          type="checkbox"
                          className="peer sr-only"
                          checked={!!selectedToggle[index]}
                          onChange={(e) =>
                            handleSelectToggle(index, e.target.checked)
                          }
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
                    </td>

                    {/* <td className="border w-24 bg-white">
                    <input
                      type="number"
                      value={acc.AMOUNT || ""}
                      //   onChange={(e) =>
                      //     handleAmountChange(index, e.target.value)
                      //   }
                      className="w-full border-none text-right rounded text-sm"
                    />
                  </td>
                  <td className="border w-24 bg-white">
                    <input
                      type="number"
                      value={acc.CHQNO || ""}
                      //   onChange={(e) =>
                      //     handleAmountChange(index, e.target.value)
                      //   }
                      className="w-full border-none text-right rounded text-sm"
                    />
                  </td> */}

                    <td className="border bg-white px-2 py-1 text-right">
                      {acc?.AMOUNT ?? "-"}
                    </td>
                    <td className="border bg-white px-2 py-1 text-right">
                      {acc?.CHQNO ?? "-"}
                    </td>

                    <td className="border bg-white px-2 py-1 text-center">
                      {acc?.CHQDATE
                        ? dayjs(acc.CHQDATE).format("DD/MM/YYYY")
                        : "-"}
                    </td>

                    <td className="border bg-white px-2 py-1 text-left">
                      {acc?.BANK ?? "-"}
                    </td>
                    <td className="border bg-white px-2 py-1 text-center">
                      {acc?.PDC_ACC ?? "-"}
                    </td>
                    {/* <td className="border bg-white px-2 py-1 text-center">
                      {acc?.INVDATE
                        ? dayjs(acc.INVDATE).format("DD/MM/YYYY")
                        : "-"}
                    </td> */}
                    <td className="border w-60 bg-white px-2 py-1 text-left">
                      {acc?.CNAME ?? "-"}
                    </td>
                    <td className="border bg-white px-2 py-1 text-center">
                      {acc?.JVTYPE ?? "-"}
                    </td>
                    <td className="border bg-white px-2 py-1 text-center">
                      {acc?.DEPTNO ?? "-"}
                    </td>
                    <td className="border bg-white px-2 py-1 text-center">
                      {acc?.duedays ?? "-"}
                    </td>

                    <td className="border bg-white px-2 py-1 text-center">
                      {acc?.TR_SLNO ?? "-"}
                    </td>
                    {/* <td className="border bg-white px-2 py-1 text-center">
                      {acc?.TTREF ?? "-"}
                    </td> */}
                    <td className="border bg-white px-2 py-1 text-center">
                      {acc?.TYPE_NO ?? "-"}
                    </td>
                    <td className="border bg-white px-2 py-1 text-center">
                      {acc?.COSTCODE ? acc?.COSTCODE : "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="text-center py-4 text-gray-500">
                    No outstanding data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* {openPDC && <PDCOpenPopup setOpenPDC={setOpenPDC} data={"12040036"} />}
      {pdcDrModalOpen && <PDCF2Popup setPdcDrModalOpen={setPdcDrModalOpen}  accounts={accountsF2}/>} */}

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarType}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {snackbarMsg}
        </Alert>
      </Snackbar>

      {/* {isPDCIssuedPrint && (
        <div className="m-6">
          <PDCIssuedPrint
            pdcIssuedPrintDataFromAPI={pdcIssuedList}
            setIsPDCIssuedPrint={setIsPDCIssuedPrint}
            isPDCIssuedPrint={isPDCIssuedPrint}
          />
        </div>
      )} */}
    </div>
  );
};

export default StockMovement;
