import React, { useEffect, useRef, useState } from "react";
import { Switch, FormControlLabel, RadioGroup, Radio } from "@mui/material";
import dayjs from "dayjs";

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
import ClearIcon from "@mui/icons-material/Clear";
import axios from "axios";
import { FaExpand, FaSave, FaPrint, FaTimes, FaEye } from "react-icons/fa";
import { TbLayoutSidebarRightExpand } from "react-icons/tb";
import { TbLayoutSidebarLeftExpand } from "react-icons/tb";
import { useNavigate } from "react-router-dom";

const Payment2 = () => {
  const [selectedRows, setSelectedRows] = useState([]);
  const [isFilterByDate, setIsFilterByDate] = useState(false);
  const [isOnAc, setIsOnAc] = useState(false);
  const [debitModalOpen, setDebitModalOpen] = useState(false);
  const [differenceModalOpen, setDifferenceModalOpen] = useState(false);
  const [creditModalOpen, setCreditModalOpen] = useState(false);
  const [isExtendTable, setIsExtendTable] = useState(false);
  // const [filteredAccounts, setFilteredAccounts] = useState(accounts);
  const [filteredAccounts, setFilteredAccounts] = useState(null);
  const [filteredCreditAccounts, setFilteredCreditAccounts] = useState(null);
  // const [filteredSearchedAccounts, setFilteredSearchedAccounts] =
  //   useState(null);
  const [selectedDebitAccount, setselectedDebitAccount] = useState(null);
  const [selectedDifferenceAccount, setselectedDifferenceAccount] =
    useState(null);
  const [selectedCreditAccount, setselectedCreditAccount] = useState(null);
  const [inputDebitValue, setinputDebitValue] = useState("-");
  const [inputDebitValueAccount, setinputDebitValueAccount] = useState("");
  const [inputDebitValueDescription, setinputDebitValueDescription] =
    useState("");
  const [inputDifferenceValue, setinputDifferenceValue] = useState("");
  const [inputDifferenceValueAccount, setinputDifferenceValueAccount] =
    useState("");
  const [inputDifferenceValueDescription, setinputDifferenceValueDescription] =
    useState("");
  const [inputCreditValue, setinputCreditValue] = useState("-");
  const [inputCreditValueAccount, setinputCreditValueAccount] = useState("");
  const [inputCreditValueDescription, setinputCreditValueDescription] =
    useState("");
  const [searchCreditAccountTerm, setSearchCreaditAccountTerm] = useState(null);
  const [searchDebitAccountTerm, setSearchDebitAccountTerm] = useState(null);
  const [searchDifferenceAccountTerm, setSearchDifferenceAccountTerm] =
    useState(null);
  const [accounts, setAccounts] = useState(null);
  const [outstandingPV, setOutstandingPV] = useState(null);
  const [creditAccounts, setCreditAccounts] = useState(null);
  const [initialDrList, setInitialDrList] = useState(null);
  const [pvnoFromAPI, setPVnoFromAPI] = useState(null);
  const [value, setValue] = useState("ALL");
  const [valueToDebit, setValueToDebit] = useState("SUPPLIERS");
  const [valueToDifference, setValueToDifference] = useState("EXPENSES");
  const [pvType, setPvType] = useState("PV-C");
  const [pvApiUrl, setPVApiUrl] = useState("");
  const [selectedCr, setselectedCr] = useState("");
  const [selectedCrDesc, setselectedCrDesc] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(true);
  const [creditDropdownOpen, setCreditDropdownOpen] = useState(false);
  const [debitDropdownOpen, setDebitDropdownOpen] = useState(false);
  const [differenceDropdownOpen, setDifferenceDropdownOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  //   const [amounts, setAmounts] = useState(
  //   outstandingPV?.map((row) => row.AMOUNT || 0) // initialize with existing amounts
  // );
  const [amounts, setAmounts] = useState([]);
  const [sumOfAmounts, setSumOfAmounts] = useState(null);
  const [drWrapperFocus, setDrWrapperFocus] = useState(false);

  const drInputWrapperRef = useRef(null);
  const drInputRef = useRef(null);
  const searchInputRef = useRef(null);
  const onACdebitRef = useRef(null);

  const today = new Date().toISOString().split("T")[0];
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);
  const [selectedToggle, setSelectedToggle] = useState([]);
  // const [fcType, setFcType] = useState(1);
  // const [amtPaid, setAmtPaid] = useState('');
  const [fcType, setFcType] = useState("AED"); // store selected currency
  const [amtPaid, setAmtPaid] = useState(null);
  const [isTableVisible, setIsTableVisible] = useState(false);
  const [currencies, setCurrencies] = useState([]);
  const [selectedCurrency, setSelectedCurrency] = useState(null);
  const [paymentSavedPopup, setPaymentSavedPopup] = useState(false);
  const [jvDate, setJvDate] = useState(new Date().toISOString().split("T")[0]);
  const [descriptionInput, setDescriptionInput] = useState("");
  const [vNO, setVNO] = useState(null);
  const [commentsInput, setCommentsInput] = useState("");
  const [jobCodeInput, setJobCodeInput] = useState("");
  const [cCenterInput, setcCenterInput] = useState("");

  const [salesmanList, setSalesmanList] = useState([]);
  const [selectedSalesman, setSelectedSalesman] = useState(null);

  const [creditCardNo, setCreditCardNo] = useState(null);
  const [chequeNO, setChequeNO] = useState(null);
  const [chequeDate, setChequeDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [chequeBank, setChequeBank] = useState(null);
  const [transferAccountBlock, setTransferAccountBlock] = useState(false);
  const [transferAccountPopup, setTransferAccountPopup] = useState(false);
  const [differenceAmount, setDifferenceAmount] = useState(null);

  const currentDate = dayjs().format("YYYY-MM-DD");
  const handleClear = () => {
    setFromDate(today);
    setToDate(today);
  };

  useEffect(() => {
    if (creditModalOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [creditModalOpen]);

  useEffect(() => {
    setDifferenceAmount(amtPaid - sumOfAmounts);
  }, [amtPaid, sumOfAmounts]);

  useEffect(() => {
    console.log("valueToDebit:", valueToDebit);

    if (valueToDebit) {
      fetchAccountList(valueToDebit);
    }
  }, [valueToDebit]);

  useEffect(() => {
    if (valueToDifference) {
      fetchAccountList(valueToDifference);
    }
  }, [valueToDifference]);

  useEffect(() => {
    // fetchOutstandingPV();
    fetchCurrencyList();
    fetchAccountList();
    fetchAccountCreditList("ALL");
    fetchPVList();
    fetchInitialDrList();
    drInputRef.current.focus();
    setDrWrapperFocus(true);
    fetchSalesmanList();
    fetchSalesmanFromLocal();
    // // console.log("inputDebitValue initial:", inputDebitValue);
  }, []);

  useEffect(() => {
    // // console.log("inputDebitValue", inputDebitValue);
    // // console.log("inputDebitValue?.length ", inputDebitValue?.length);
    if (inputDebitValue?.length > 1) {
      setIsTableVisible(true);
      fetchOutstandingPV();
      setDrWrapperFocus(false);
    } else {
      setIsTableVisible(false);
      drInputRef.current.focus();
      setDrWrapperFocus(true);
    }
  }, [inputDebitValue]);

  useEffect(() => {
    if (isOnAc && onACdebitRef.current) {
      onACdebitRef.current.focus();
    }
  }, [isOnAc]);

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

  useEffect(() => {
    setFilteredAccounts(accounts);
    // console.log("setFilteredAccounts is::", accounts);
  }, [accounts]);

  useEffect(() => {
    setFilteredCreditAccounts(creditAccounts);
    // console.log("setFilteredCreditAccounts is ::", accounts);
  }, [creditAccounts]);

  // const handleChange = (event) => {
  //   setValue(event.target.value);
  // };

  useEffect(() => {
    let valueToAPI = "";

    if (paymentMethod === "cash") {
      valueToAPI = "cash";
    } else if (paymentMethod === "cheque") {
      valueToAPI = "pdc";
    } else if (paymentMethod === "bank") {
      valueToAPI = "bank";
    } else if (paymentMethod === "creditcard") {
      valueToAPI = "bank";
    }

    if (valueToAPI) {
      // setinputCreditValue(`${selectedCr || ""} | ${selectedCrDesc || ""}`)
      fetchAccountList(valueToAPI);
      const allowedType = typeMapping[paymentMethod?.toLowerCase()] || null;
      if (allowedType) {
        setValue(allowedType.toUpperCase());
      }
    }
  }, [paymentMethod]);

  const fetchSalesmanFromLocal = () => {
    let currentUser_from_local_storage = localStorage.getItem("currentUser")
      ? localStorage.getItem("currentUser")
      : "-";

    const salesman_from_local_storage =
      currentUser_from_local_storage?.sales_man;
    setSelectedSalesman(salesman_from_local_storage);
  };

  const fetchSalesmanList = async () => {
    let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
      ? JSON.parse(localStorage.getItem("apiPaths"))
      : "-";

    let company_code_from_local_storage = localStorage.getItem("companyCode")
      ? localStorage.getItem("companyCode")
      : "-";

    let currentSelectedDepartment = localStorage.getItem(
      "currentSelectedDepartment"
    )
      ? localStorage.getItem("currentSelectedDepartment")
      : "-";
    // const url = ${BASE_URL}/api/MasterCount/${COMPANY_CODE}/SALESPERSONLIST/-/${DEPARTMENT_NO};
    const url = `${apiPaths_from_local_storage[0].API_CONFIG}/api/MasterCount/${company_code_from_local_storage}/SALESPERSONLIST/-/${currentSelectedDepartment}`;
    try {
      const response = await axios.get(url);
      // console.log("salesmanList Response data:", response.data);
      setSalesmanList(response.data || []);
    } catch (err) {
      console.error("Error while loading salesman List data:", err);
      setSalesmanList([]);
    }
  };

  const fetchOutstandingPV = async () => {
    let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMOutstandingRVPV/DOODDEMO/PAYMENTS/${fromDate}/${toDate}/${selectedDebitAccount?.ACCOUNT}/-/-/-`;

    try {
      const response = await axios.get(apiUrl);
      const data = response.data;
      // // console.log("fetchOutstandingPV List :", data);
      setOutstandingPV(data);
    } catch (err) {
      console.error("Error while fetchOutstandingPV", err);
    }
  };

  const fetchAccountList = async (valueToAPI) => {
    let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMAccountList/DOODDEMO/ACCOUNTLIST/${currentSelectedDepartment}/${valueToAPI}/-/-`;

    try {
      const response = await axios.get(apiUrl);
      const data = response.data;
      // console.log("fetched Account List :", data);
      setAccounts(data);
    } catch (err) {
      console.error("Error while fetching jobist", err);
    }
  };

  const fetchAccountCreditList = async (valueToAPI) => {
    let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMAccountList/DOODDEMO/ACCOUNTLIST/${currentSelectedDepartment}/${valueToAPI}/-/-`;
    // let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMAccountList/DOODDEMO/ACCOUNTLIST/${currentSelectedDepartment}/CASH/-/-`;
    // let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMAccountList/DOODDEMO/ACCOUNTLIST/${currentSelectedDepartment}/ALL/-/-`;

    try {
      const response = await axios.get(apiUrl);
      const data = response.data;
      // console.log("fetchAccountCreditList :", data);
      setCreditAccounts(data);
    } catch (err) {
      console.error("Error while fetching jobist", err);
    }
  };

  useEffect(() => {
    fetchPVList();
    fetchInitialDrList();
  }, [pvType]);

  const fetchPVList = async () => {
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

    // let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMVoucherSettings/DOODDEMO/VOUCHERNUMBERS/${currentSelectedDepartment}/GET/${pvType}/-`;

    const apiUrlPV = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMVoucherSettings/DOODDEMO/VOUCHERNUMBERS/MAIN/GET/PV/-`;
    try {
      const response = await axios.get(apiUrlPV);
      const data = response.data;
      // // console.log("fetched PV List when > 0 :", data);
      const pvNumberFromAPI = data[0].NEXT_NO;

      if (pvNumberFromAPI > 0) {
        setPVnoFromAPI(pvNumberFromAPI);
      } else {
        // let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMVoucherSettings/DOODDEMO/VOUCHERNUMBERS/${currentSelectedDepartment}/GET/${pvType}/-`;
        let apiUrl2 = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMVoucherSettings/DOODDEMO/VOUCHERNUMBERS/MAIN/GET/${pvType}/-`;
        try {
          const response = await axios.get(apiUrl2);
          const data = response.data;
          // // console.log("fetched PV List when < 0 :", data);
          const pvNumberFromAPI2 = data[0].NEXT_NO;
          setPVnoFromAPI(pvNumberFromAPI2);
        } catch (err) {
          console.error("Error while fetching PV List", err);
        }
      }
    } catch (err) {
      console.error("Error while fetching PV List", err);
    }
  };

  const fetchInitialDrList = async () => {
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

    let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMGLSettings/DOODDEMO/Scrn_code/PV/-/MAIN/-`;

    try {
      const response = await axios.get(apiUrl);
      const data = response.data;
      // // console.log("setInitialDrList :", data);
      setInitialDrList(data);

      setAccountByPaymentMethod(paymentMethod, data);
    } catch (err) {
      console.error("Error while fetching PV List", err);
    }
  };

  // // console.log("paymentMethod changed", paymentMethod);
  // // console.log("input debit value", inputDebitValue);

  const setAccountByPaymentMethod = (paymentMethod, data) => {
    let scrnCode = "";

    switch (paymentMethod.toLowerCase()) {
      case "cash":
        scrnCode = "PV-CA-C";
        break;
      case "bank":
        scrnCode = "PV-BA-C";
        break;
      case "cheque":
        scrnCode = "PV-CQ-C";
        break;
      case "creditcard":
        scrnCode = "PV-BA-C";
        // scrnCode = "PV-CC-D";
        break;
      default:
        // // console.log("Unknown payment method");
        return;
    }

    // // console.log("data::", data);
    const account = data.find((item) => item.Scrn_code === scrnCode);
    if (account && account.ACCOUNT) {
      setselectedCr(account.ACCOUNT);
      setselectedCrDesc(account.accdesc);
      // // console.log(`${paymentMethod} account selected:`, account.ACCOUNT);
    } else {
      // console.log(`${paymentMethod} account not found or no account number available` );
    }
  };

  const toggleRow = (voucherNo) => {
    setSelectedRows((prev) =>
      prev.includes(voucherNo)
        ? prev.filter((id) => id !== voucherNo)
        : [...prev, voucherNo]
    );
  };

  const handleChangePayment = (e) => {
    // console.log("value changed to:", e.target.value);
    setPaymentMethod(e.target.value);
  };

  const clearDebitAccounts = () => {
    setinputDebitValue("-");
    setselectedDebitAccount(null);
  };
  const clearDifferenceAccounts = () => {
    setinputDifferenceValue("-");
    setselectedDifferenceAccount(null);
  };
  const clearCreditAccounts = () => {
    // setinputCreditValue("-");
    setinputCreditValue("");
    setselectedCreditAccount(null);
  };

  const handleChangePVType = (e) => {
    const newValue = e.target.value;
    // console.log("newValue:", newValue);
    if (newValue === "bank") {
      setPvType("PV-B");
    } else if (newValue === "creditcard") {
      setPvType("PV-B");
    } else if (newValue === "cheque") {
      setPvType("PV-Q");
    } else if (newValue === "cash") {
      setPvType("PV-C");
    }
  };
  useEffect(() => {
    // console.log("pvType:", pvType);
  }, [pvType]);

  const formatBalance = (balance) =>
    new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(balance);

  // useEffect(() => {
  //   setinputCreditValue(
  //     selectedCreditAccount
  //       ? `${selectedCreditAccount?.ACCOUNT} | ${
  //           selectedCreditAccount?.DESCRIPTION || ""
  //         }`
  //       : `${selectedCr || ""} | ${selectedCrDesc || ""}`
  //   );
  // }, [selectedCreditAccount, selectedCr, selectedCrDesc]);

  useEffect(() => {
    if (selectedCr || selectedCrDesc) {
      // Priority: if user changes selectedDr/Desc, always update
      setinputCreditValue(`${selectedCr || ""} | ${selectedCrDesc || ""}`);
    } else if (selectedCreditAccount) {
      // Otherwise, fallback to the selected account object
      setinputCreditValue(
        `${selectedCreditAccount.ACCOUNT} | ${
          selectedCreditAccount.DESCRIPTION || ""
        }`
      );
    } else {
      setinputCreditValue("");
    }
  }, [selectedCreditAccount, selectedCr, selectedCrDesc]);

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

  const typeMapping = {
    cash: "Cash",
    cheque: "PDC",
    bank: "Bank",
    creditcard: "Bank",
  };

  const dropdowndebitRef = useRef(null);
  const dropdowncreditRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        dropdowndebitRef.current &&
        !dropdowndebitRef.current.contains(event.target)
      ) {
        setCreditDropdownOpen(false);
      }
      if (
        dropdowncreditRef.current &&
        !dropdowncreditRef.current.contains(event.target)
      ) {
        setDebitDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const [selected, setSelected] = useState("cash");

  const handleChange = (e) => {
    setValue(e.target.value);
    setSelected(e.target.value);
    handleChangePayment(e);
    handleChangePVType(e);
  };

  const handleAmountChange = (index, value) => {
    const updated = [...amounts];
    updated[index] = Number(value) || 0; // ensure number
    setAmounts(updated);
  };

  const handleSelectToggle = (index, checked, balAmt) => {
    setSelectedToggle((prev) => {
      const updated = [...prev];
      updated[index] = checked;
      return updated;
    });

    setAmounts((prev) => {
      const updated = [...prev];
      updated[index] = checked ? balAmt : "";
      return updated;
    });
  };

  useEffect(() => {
    const totalAmount = amounts?.reduce((acc, val) => acc + Number(val), 0);

    setSumOfAmounts(totalAmount);
  }, [amounts]);

  useEffect(() => {
    if (Array.isArray(outstandingPV)) {
      setAmounts(outstandingPV.map((row) => row?.AMOUNT || ""));
    }
  }, [outstandingPV]);

  const onSavePayment = () => {
    if (sumOfAmounts - amtPaid === 0) {
      // alert("Payment saved!");
      paymentSaveAPI();
    } else if (transferAccountBlock && inputDifferenceValue.length > 0) {
      paymentSaveAPI();
    } else {
      setTransferAccountPopup(true);
    }
  };

  const onConfirmPaymentTransferPopup = () => {
    // API to save payment
    setTransferAccountBlock(true);
    setTransferAccountPopup(false);
  };

  useEffect(() => {
    console.log("selectedCr:", selectedCr);
    console.log("inputDebitValueAccount:", inputDebitValueAccount);
    console.log("inputCreditValueAccount:", inputCreditValueAccount);
  }, [selectedCr, inputDebitValueAccount, inputCreditValueAccount]);

  const paymentSaveAPI = async () => {
    let company_code_from_local_storage = localStorage.getItem("companyCode")
      ? localStorage.getItem("companyCode")
      : "-";

    let currentSelectedDepartment_from_local_storage = localStorage.getItem(
      "currentSelectedDepartment"
    )
      ? localStorage.getItem("currentSelectedDepartment")
      : "-";

    let currentUser_from_local_storage = localStorage.getItem("currentUser")
      ? localStorage.getItem("currentUser")
      : "-";

    const user_from_local_storage = currentUser_from_local_storage?.user;
    // const salesman_from_local_storage =  currentUser_from_local_storage?.sales_man

    const buildReceiptPayload = () => {
      console.log("SelectedCr", selectedCr);
      console.log("inputCreditValueAccount:", inputCreditValueAccount);
      let currentUser_from_local_storage = localStorage.getItem("currentUser")
        ? localStorage.getItem("currentUser")
        : "-";

      const user_from_local_storage = JSON.parse(
        localStorage.getItem("currentUser") || "[]"
      )[0]?.user;
      console.log(user_from_local_storage); // "ADMIN"

      const commonFields = {
        cmpcode: "DOODDEMO", // or from local storage
        operation: "ENTRY",
        JVTYPE: pvType || "",
        TYPE_NO: pvnoFromAPI || "",
        JVDATE: jvDate || "",
        CUST_ACC: inputDebitValueAccount || "",
        ACCDESC: "", // will be overridden per entry
        AMOUNT: "0", // will be overridden per entry
        DESCRIPT: descriptionInput || "",
        DEPTNO: "MAIN",
        COMMENTS: commentsInput || "",
        USERID: user_from_local_storage?.trim() || "",
        job_code: jobCodeInput || "",
        sman_code: selectedSalesman?.EMP_ID || "",
        costc: cCenterInput || "",
        chqno: chequeNO || "",
        chqdate: chequeDate || "",
        rate: selectedCurrency?.rate?.toFixed(6) || "",
        pdcstatus: "",
        pdc_acc: "", // will be overridden
        reason: commentsInput || "",
        account: "", // will be overridden
        jvnum: pvnoFromAPI || "",
        // ref: "",
        entry_ref: "entry_ref",
        type: "", // will be overridden
        curno: selectedCurrency?.curno || "",
        curamount: (amtPaid * (selectedCurrency?.rate ?? 1)).toFixed(3) || "",
        user_id: user_from_local_storage?.trim() || "",
        accountype: "", // will be overridden
        depn_p: "0",
        status1: "",
        status: "",
        appl_amt1: "0",
        appl_amt: "0",
        bank: chequeBank || "",
        due_date: currentDate || "",
        doc_date: currentDate || "",
        month: "0",
        lpono: "",
        chqprn: "",
        inv_amt: "0",
        inv_fcamt: "0",
        inv_fc: "",
        ccno: cCenterInput || "",
        ttref: "",
        appl_cramt: "0",
        appl_crop: "0",
        appl_dramt: "0",
        pgroup: "",
        upd: "",
        v_amt: "0",
        COSTCODE: cCenterInput || "",
      };

      // Debit entry
      const creditEntry = {
        ...commonFields,
        ACCDESC: inputDebitValueDescription,
        AMOUNT: Number(amtPaid).toFixed(3) || "",
        pdc_acc: inputCreditValueAccount || "",
        account: inputDebitValueAccount,
        ref: "",
        type: "C",
        curno: selectedCurrency?.curno || "",
        accountype: "1",
      };

      // Credit entries
      const debitEntries = outstandingPV
        .map((outRV, index) => {
          const amount = Number(amounts[index]);

          // Skip if no amount or zero
          if (!amount || amount === 0) return null;

          return {
            ...commonFields,
            ACCDESC: outRV?.DESCR || "",
            AMOUNT: amount.toFixed(3),
            pdc_acc: inputDebitValueAccount || "",
            account: selectedCr || inputCreditValueAccount || "",
            ref: outRV?.INV || "",
            type: "D",
            curno: outRV?.CUR || "",
            accountype: "2",
          };
        })
        .filter(Boolean);

      let differenceEntry = null;
      if (transferAccountBlock && inputDifferenceValue.length > 0) {
        differenceEntry = {
          ...commonFields,
          ACCDESC: inputDifferenceValueDescription || "",
          // AMOUNT: Math.abs(amtPaid - sumOfAmounts) || "",
          AMOUNT: Math.abs(differenceAmount) || "",
          pdc_acc: inputDebitValueAccount || "",
          account: inputDifferenceValueAccount || "",
          ref: "ON / AC",
          type: differenceAmount < 0 ? "D" : "C",
          curno: "AED",
          accountype: "3",
        };
      }
      // -50 - D == 50 , 50 - C == 50

      // Final Payload
      return differenceEntry
        ? [creditEntry, ...debitEntries, differenceEntry] // add as single object
        : [creditEntry, ...debitEntries];
    };

    const finalReceiptpayload = buildReceiptPayload();

    const config = {
      headers: {
        "Content-Type": "application/json",
      },
    };

    let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
      ? JSON.parse(localStorage.getItem("apiPaths"))
      : "-";

    let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMRVPVReg`;
    try {
      const response = await axios.post(apiUrl, finalReceiptpayload, config);

      console.log("payment data Saved:", response.data);
      const data = response?.data;
      setVNO(data?.vno);
      setPaymentSavedPopup(true);
    } catch (error) {
      console.log("error while saving reciept", error);
    }
  };

  const onCloseTransferPopup = () => {
    setTransferAccountPopup(false);
  };

  const onCloseSavePVPopup = () => {
    setPaymentSavedPopup(false);
  };

  const requestCurrencyList = async ({ url, method, timeout }) => {
    return axios({
      url,
      method,
      timeout,
    }).then((res) => res.data);
  };

  const fetchCurrencyList = async () => {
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

    // let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMGLSettings/DOODDEMO/Scrn_code/RV/-/MAIN/-`;

    // const url = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CpaysCount/${company_code_from_local_storage}/CURRENCY/-/-`;
    const url = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CpaysCount/DOODDEMO/CURRENCY/-/-`;
    // const url = `${BASE_URL}/api/CpaysCount/${COMPANY_CODE}/CURRENCY/-/-`;
    try {
      const response = await requestCurrencyList({
        url: url,
        method: "GET",
        timeout: 10000,
      });

      // console.log("Response", response);
      setCurrencies(response || []);

      // Default currency from the fetched data
      if (response && response.length > 0) {
        const defaultCurrency = response[0];
        setSelectedCurrency(defaultCurrency);
      }
    } catch (err) {
      console.error("Error loading data:", err);
      setCurrencies([]);
    }
  };



  const filteredSearchedAccounts = searchDebitAccountTerm
    ? filteredCreditAccounts.filter(
        (acc) =>
          acc.ACCOUNT.toString()
            .toLowerCase()
            .includes(searchDebitAccountTerm.toLowerCase()) ||
          acc.DESCRIPTION.toLowerCase().includes(
            searchDebitAccountTerm.toLowerCase()
          )
      )
    : filteredAccounts;

  const filteredSearchedDifferenceAccounts = searchDifferenceAccountTerm
    ? filteredCreditAccounts.filter(
        (acc) =>
          acc.ACCOUNT.toString()
            .toLowerCase()
            .includes(searchDifferenceAccountTerm.toLowerCase()) ||
          acc.DESCRIPTION.toLowerCase().includes(
            searchDifferenceAccountTerm.toLowerCase()
          )
      )
    : filteredAccounts;

  const navigate = useNavigate();

  const onPaymentPrint = async () => {
    navigate("/paymentView");
  };

  return (
    <div className="p-4   rounded-lg  mx-auto">
      {/* <h2 className="text-xl font-normal">Payment Voucher</h2> */}
                <div className="justify-between flex items-center mx-4">
      <h2 className="text-xl  text-gray-800">Payment</h2>
          <button
            onClick={onPaymentPrint}
            className="mr-14 relative bg-yellow-500 text-white font-medium text-[17px] px-4 py-[0.35em] pl-5 h-[2.8em] rounded-[0.9em] flex items-center overflow-hidden cursor-pointer   group"
          >
            <span className="mr-10">View</span>
            <div className="absolute right-[0.3em] bg-white h-[2.2em] w-[2.2em] rounded-[0.7em] flex items-center justify-center transition-all duration-300 group-hover:w-[calc(100%-0.6em)]  active:scale-95">
              <FaEye className=" text-yellow-500 " />
            </div>
          </button>
        </div>

      <div className="flex flex-col max-w-7xl  mx-auto items-start justify-left gap-6 mt-4">
        <div className="flex justify-between items-center">

        <div className="flex justify-center items-center  select-none space-x-6 ">
          {/* Cash */}
          <label className="relative cursor-pointer">
            <input
              type="radio"
              name="payment"
              value="cash"
              checked={selected === "cash"}
              onChange={handleChange}
              className="peer absolute opacity-0 w-0 h-0"
            />
            <span className="flex flex-col items-center justify-center w-20 min-h-20 rounded-lg border-2 border-gray-300 bg-white border border-gray-300 transition duration-150 ease-in-out peer-checked:border-green-500 peer-checked:bg-green-500 peer-checked:text-white    ">
              <DollarSign className="w-5 h-5 peer-checked:text-white" />
              <span className="text-[16px]  peer-checked:text-white">Cash</span>
            </span>
          </label>

          {/* Bank */}
          <label className="relative cursor-pointer">
            <input
              type="radio"
              name="payment"
              value="bank"
              checked={selected === "bank"}
              onChange={handleChange}
              className="peer absolute opacity-0 w-0 h-0"
            />
            <span className="flex flex-col items-center justify-center w-20 min-h-20 rounded-lg border-2 border-gray-300 bg-white border border-gray-300 transition duration-150 ease-in-out peer-checked:border-green-500 peer-checked:bg-green-500 peer-checked:text-white    ">
              <Landmark className="w-5 h-5 peer-checked:text-white" />
              <span className="text-[16px]  peer-checked:text-white">Bank</span>
            </span>
          </label>

          {/* Cheque */}
          <label className="relative cursor-pointer">
            <input
              type="radio"
              name="payment"
              value="cheque"
              checked={selected === "cheque"}
              onChange={handleChange}
              className="peer absolute opacity-0 w-0 h-0"
            />
            <span className="flex flex-col items-center justify-center w-20 min-h-20 rounded-lg border-2 border-gray-300 bg-white border border-gray-300 transition duration-150 ease-in-out peer-checked:border-green-500 peer-checked:bg-green-500 peer-checked:text-white    ">
              <FileText className="w-5 h-5 peer-checked:text-white" />
              <span className="text-[16px]  peer-checked:text-white">
                Cheque
              </span>
            </span>
          </label>

          {/* Credit Card */}
          <label className="relative cursor-pointer">
            <input
              type="radio"
              name="payment"
              value="creditcard"
              checked={selected === "creditcard"}
              onChange={handleChange}
              className="peer absolute opacity-0 w-0 h-0"
            />
            <span className="flex flex-col items-center justify-center w-20 min-h-20 rounded-lg border-2 border-gray-300 bg-white border border-gray-300 transition duration-150 ease-in-out peer-checked:border-green-500 peer-checked:bg-green-500 peer-checked:text-white    ">
              <CreditCard className="w-5 h-5 peer-checked:text-white" />
              <span className="text-[14.5px]  peer-checked:text-white">
                Credit Card
              </span>
            </span>
          </label>

          </div>

        </div>

      </div>

      <div className="bg-[#F0F5E2]  border border-green-400 px-4 rounded-lg flex justify-center items-center grid grid-cols-2 gap-4 divide-x-2 divide-white max-w-7xl  mx-auto mt-4">
        <div className="grid grid-cols-1 gap-2 my-6 ">
          {/* <div className="">
            <label className="text-sm font-medium">PV No</label>
            <p className="mt-1 bg-white shadow-sm rounded-md px-2 py-1 text-gray-900">
              {pvnoFromAPI}
            </p>
          </div> */}

          <div className=" flex justify-left items-center border border-gray-300 rounded mt-7 mb-1">
            <label className="px-4 text-sm font-medium">PV No : </label>
            <p className=" bg-transparent rounded px-2 py-1 text-gray-900">
              {pvnoFromAPI}
            </p>
          </div>

          <div>
            <label className="text-sm font-medium">Date</label>
            <input
              type="date"
              value={jvDate}
              onChange={(e) => setJvDate(e.target.value)} // update state
              className="w-full text-gray-700 border-gray-300 focus:ring-blue-500 focus:border-blue-500 px-2 py-1 rounded mt-1"
            />
          </div>

          <div className="ml-4 w-40  flex justify-center items-end mb-2 gap-2">
            <input
              className="shadow-sm border-gray-400 focus:ring-blue-500 focus:border-blue-500 dark:scale-100 rounded-md transition-all duration-500 ease-in-out dark:hover:scale-110 dark:checked:scale-100 w-6 h-6"
              type="checkbox"
            />
            <label className=" text-md font-medium">More Credit</label>
          </div>

          <div ref={dropdowndebitRef} className=" col-span-4 relative">
            <label className="text-sm font-medium">Cr</label>
            <div className="flex items-center bg-white w-full border border-gray-300 rounded px-3 py-2">
              <input
                type="text"
                value={inputCreditValue === "-" ? "" : inputCreditValue}
                // onClick={(e) => {
                //   // setCreditDropdownOpen(true);
                // }}
                onChange={(e) => {
                  setCreditDropdownOpen(true);
                  setinputCreditValue(e.target.value);
                  setselectedCreditAccount(null);
                }}
                placeholder="Enter Credit Account"
                className="w-full px-2 py-1 rounded outline-none border-none focus:ring-0 text-gray-900"
                onKeyDown={(e) => {
                  if (e.key === "F2") {
                    e.preventDefault();
                    setCreditModalOpen(true);
                    setCreditDropdownOpen(false);
                  }
                }}
              />

              {(selectedCreditAccount ||
                (inputCreditValue && inputCreditValue !== "-")) && (
                <button
                  type="button"
                  className="ml-2 text-gray-700 hover:text-gray-900"
                  onClick={clearCreditAccounts}
                >
                  <ClearIcon fontSize="small" />
                </button>
              )}
            </div>

            {/* Dropdown */}
            {creditDropdownOpen &&
              inputCreditValue?.length > 0 &&
              filteredAccounts?.length > 0 && (
                <ul
                  className="absolute bg-white border border-gray-300 w-full mt-1 max-h-44 shadow-lg overflow-y-auto z-10"
                  onMouseDown={(e) => e.preventDefault()}
                >
                  {filteredAccounts?.map((acc, i) => (
                    <li
                      key={i}
                      onClick={() => {
                        setselectedCr("");
                        setselectedCrDesc("");
                        setCreditDropdownOpen(false);

                        setinputCreditValue(
                          `${acc.ACCOUNT} | ${acc.DESCRIPTION}`
                        );
                        setinputCreditValueAccount(acc.ACCOUNT);
                        setinputCreditValueDescription(acc.DESCRIPTION);
                        setselectedCreditAccount(acc);
                        // sendAccountToParent(acc.ACCOUNT);
                      }}
                      className="px-3 py-2 text-sm flex items-center justify-left gap-6 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0 "
                    >
                      <div className="text-sm text-white px-2 py-0.5 rounded-xl bg-blue-500">
                        {acc.ACCOUNT}
                      </div>
                      <div className="font-medium text-gray-900 text-sm line-clamp-2">
                        {acc.DESCRIPTION}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
          </div>

          <div ref={dropdowncreditRef} className="col-span-4 relative">
            {/* <div ref={dropdowndebitRef} className="col-span-4 relative"> */}
            <label className="text-sm font-medium">Dr</label>
            <div
              ref={drInputWrapperRef}
              className={`flex items-center bg-white  w-full border border-gray-300 rounded px-3 py-2 focus:ring-blue-500 ${
                drWrapperFocus ? "ring-2 ring-blue-500 border-blue-500" : ""
              }`}
            >
              <input
                ref={drInputRef}
                type="text"
                value={inputDebitValue === "-" ? "" : inputDebitValue}
                // onClick={(e) => {
                //   setDebitDropdownOpen(true);
                // }}

                onChange={(e) => {
                  // allow user typing -> overrides initialDr display
                  setDebitDropdownOpen(true);
                  setinputDebitValue(e.target.value);
                  setselectedDebitAccount(null); // reset selection if user types manually
                }}
                placeholder="Enter Debit Account"
                className="w-full px-2 py-1 rounded  border-none focus:ring-0 text-gray-900"
                onKeyDown={(e) => {
                  if (e.key === "F2") {
                    e.preventDefault();
                    setDebitModalOpen(true);
                    setDebitDropdownOpen(false);
                  }
                }}
              />

              {(selectedDebitAccount ||
                (inputDebitValue && inputDebitValue !== "-")) && (
                <button
                  type="button"
                  className="ml-2 text-gray-700 hover:text-gray-900"
                  onClick={clearDebitAccounts}
                >
                  <ClearIcon fontSize="small" />
                </button>
              )}
            </div>
            {/* Dropdown */}
            {debitDropdownOpen &&
              inputDebitValue?.length > 0 &&
              filteredCreditAccounts?.length > 0 && (
                <ul
                  className="absolute bg-white border border-gray-300 mt-1 max-h-44 shadow-lg overflow-y-auto z-10"
                  onMouseDown={(e) => e.preventDefault()}
                >
                  {filteredCreditAccounts?.map((acc, i) => (
                    <li
                      key={i}
                      onClick={() => {
                        setDebitDropdownOpen(false);
                        setinputDebitValue(
                          `${acc.ACCOUNT} | ${acc.DESCRIPTION}`
                        );
                        setinputDebitValueAccount(acc.ACCOUNT);
                        setinputDebitValueDescription(acc.DESCRIPTION);

                        setselectedDebitAccount(acc);
                      }}
                      className="px-3 py-2 text-sm flex items-center justify-left gap-6 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0 "
                    >
                      <div className="text-sm text-white px-2 py-0.5 rounded-xl bg-blue-500">
                        {acc.ACCOUNT}
                      </div>
                      <div className="font-medium text-gray-900 text-sm line-clamp-2">
                        {acc.DESCRIPTION}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
          </div>

          <div className="col-span-4 row-span-3">
            <label className="text-sm font-medium ">Description</label>
            <textarea
              className="w-full text-gray-700  border border-gray-300  px-2 py-1 rounded mt-1"
              value={descriptionInput}
              onChange={(e) => setDescriptionInput(e.target.value)}
            />
          </div>

          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Salesman
            </label>
            <select
              name="salesman"
              value={selectedSalesman?.EMP_ID || ""}
              onChange={(e) => {
                const selected = salesmanList.find(
                  (s) => s.EMP_ID === e.target.value
                );
                setSelectedSalesman(selected);
              }}
              className="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option className="" value="">
                {" "}
                Select Salesman{" "}
              </option>
              {Array.isArray(salesmanList) &&
                salesmanList.map((salesMan) => (
                  <option key={salesMan.EMP_ID} value={salesMan.EMP_ID}>
                    {salesMan.NAME}
                  </option>
                ))}
            </select>
          </div>

          {paymentMethod === "cash" ? (
            ""
          ) : paymentMethod === "creditcard" ? (
            <div className="col-span-[1.5]">
              <label className="text-sm font-medium">Credit Card No.</label>
              <input
                className="w-full border border-gray-300   px-2 py-1 rounded mt-1"
                onChange={(e) => setCreditCardNo(e.target.value)}
                value={creditCardNo}
              />
            </div>
          ) : (
            <div className="col-span-4">
              <div className="flex items-center gap-4">
                <div>
                  <label className="text-sm font-medium">Cheque</label>
                  <input
                    onChange={(e) => setChequeNO(e.target.value)}
                    value={chequeNO}
                    className="w-full text-gray-700  border border-gray-300  px-2 py-1 rounded mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Cheque Date</label>
                  <input
                    type="date"
                    onChange={(e) => setChequeDate(e.target.value)}
                    value={chequeDate}
                    // defaultValue={new Date().toISOString().split("T")[0]}
                    className="w-full text-gray-700  border border-gray-300  px-2 py-1 rounded mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Bank</label>
                  <input
                    type="text"
                    onChange={(e) => setChequeBank(e.target.value)}
                    value={chequeBank}
                    className="w-full text-gray-700  border border-gray-300  px-2 py-1 rounded mt-1"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* <div className="border-r-4 border-indigo-500 ..."></div> */}

        <div className="grid grid-cols-2 gap-4 my-6 pl-4">
          {/* <h2>Credit Details</h2> */}
          <div>
            <label className="text-sm font-medium">Amt. Paid</label>
            <input
              ref={onACdebitRef}
              type="number"
              className="w-full border border-gray-300 text-right  px-2 py-1 rounded mt-1"
              value={amtPaid}
              onChange={(e) => setAmtPaid(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 mb-1">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Foreign Currency
              </label>
              <select
                name="fc"
                value={selectedCurrency?.curno || ""}
                onChange={(e) => {
                  const selected = currencies.find(
                    (c) => c.curno === e.target.value
                  );
                  setSelectedCurrency(selected);
                  // setInvoiceData((prev) => ({
                  //   ...prev,
                  //   currency: selected?.curno || "",
                  //   currencyRate: selected?.rate || 1,
                  // }));
                }}
                className="w-full px-3 py-2 text-sm bg-transparent border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {currencies.map((currency) => (
                  <option key={currency.curno} value={currency.curno}>
                    {currency.curno} - {currency.cur.trim()}
                  </option>
                ))}
              </select>
            </div>
            <div className="px-3 py-2 bg-orange-50 border border-orange-300 rounded-md mt-6">
              <span className="text-sm font-bold text-orange-600">
                {selectedCurrency?.rate?.toFixed(6)}
              </span>
            </div>
          </div>
          <div>
            {/* <label className="text-sm font-medium">Ref No</label>
          <input type="text" className="w-full border px-2 py-1 rounded mt-1" /> */}
          </div>
          <div className="flex items-center gap-2 mt-1">
            {/* <div>
              <label className="text-sm font-medium">BCur Amt.</label>
              <input
                // value={(amtPaid * conversionRates[fcType]).toFixed(2)}
                value={amtPaid * selectedCurrency?.rate?.toFixed(6)}
                readOnly
                type="number"
                className="w-full border border-gray-300   px-2 py-1 rounded mt-1"
              />
            </div> */}

            <div className="border border-gray-300  rounded   flex justify-center items-center mt-6">
              <label className="text-sm font-medium">BCur Amt.</label>
              <input
                readOnly
                value={amtPaid * selectedCurrency?.rate?.toFixed(6)}
                className="cursor-not-allowed w-[55%] border-none text-right bg-transparent  px-2 py-1 rounded  "
              />
            </div>

            <label className="text-xs font-medium mt-6 ml-4">On A/C</label>
            <div className="flex items-center gap-2 mt-6">
              <label className="relative inline-block w-[3.5em] h-[2em]">
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={isOnAc}
                  onChange={(e) => setIsOnAc(e.target.checked)}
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

          <div className="flex items-center gap-2 mt-1">
            <div>
              <label className="text-sm font-medium">Job Code</label>
              <input
                value={jobCodeInput}
                onChange={(e) => {
                  setJobCodeInput(e.target.value);
                }}
                className="w-full text-gray-700   border border-gray-300  px-2 py-1 rounded mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium">C.Center</label>
              <input
                value={cCenterInput}
                onChange={(e) => {
                  setcCenterInput(e.target.value);
                }}
                className="w-full text-gray-700  border border-gray-300  px-2 py-1 rounded mt-1"
              />
            </div>
          </div>
          <div>
            {/* <label className="text-sm font-medium">Amount (INR)</label>
          <input type="number" className="w-full border px-2 py-1 rounded mt-1" /> */}
          </div>
          <div className="col-span-3">
            {/* <div className="col-span-3 row-span-3"> */}

            <div>
              <label className="text-sm font-medium ">Comments</label>
              <textarea
                className="w-full text-gray-700  border border-gray-300  px-2 py-1 rounded mt-1"
                value={commentsInput}
                onChange={(e) => setCommentsInput(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-4">
              {!isOnAc ? (
                // <div>
                //   <label className="text-sm font-medium">Debit</label>
                //   <input
                //     readOnly
                //     value={sumOfAmounts}
                //     className="w-full cursor-not-allowed border border-gray-300   px-2 py-1 rounded mt-1"
                //   />
                // </div>

                <div className="border border-gray-300  rounded   flex justify-center items-center mt-2">
                  <label className="text-sm font-medium">Debit :</label>
                  <input
                    readOnly
                    value={
                      transferAccountBlock
                        ? sumOfAmounts + Number(differenceAmount || 0)
                        : sumOfAmounts
                    }
                    // value={sumOfAmounts}
                    className="cursor-not-allowed w-[55%] border-none text-right bg-transparent  px-2 py-1 rounded  "
                  />
                </div>
              ) : (
                // <div>
                //   <label className="text-sm font-medium">Debit</label>
                //   <input
                //     readOnly
                //     // value={sumOfAmounts}
                //     // value={amtPaid * conversionRates[fcType]}
                //     value={amtPaid * selectedCurrency?.rate?.toFixed(6)}
                //     className="w-full cursor-not-allowed border border-gray-300   px-2 py-1 rounded mt-1"
                //   />
                // </div>

                <div className="border border-gray-300  rounded   flex justify-center items-center mt-2">
                  <label className="text-sm font-medium">Debit :</label>
                  <input
                    readOnly
                    value={amtPaid * selectedCurrency?.rate?.toFixed(6)}
                    className="cursor-not-allowed w-[55%] border-none text-right bg-transparent  px-2 py-1 rounded  "
                  />
                </div>
              )}

              {/* <div>
                <label className="text-sm font-medium">Credit</label>
                <input
                  readOnly
                  // value={amtPaid}
                  // value={amtPaid * conversionRates[fcType]}
                  value={amtPaid * selectedCurrency?.rate?.toFixed(6)}
                  className="cursor-not-allowed w-full border border-gray-300   px-2 py-1 rounded mt-1"
                />
              </div> */}

              <div className="border border-gray-300  rounded   flex justify-center items-center mt-2">
                <label className="text-sm font-medium">Credit : </label>
                <input
                  readOnly
                  value={amtPaid * selectedCurrency?.rate?.toFixed(6)}
                  className="cursor-not-allowed w-[55%] border-none text-right bg-transparent  px-2 py-1 rounded  "
                />
              </div>

              {!isOnAc ? (
                // <div className="mt-6">
                //   <label className="text-sm font-medium"> </label>
                //   <input
                //     readOnly
                //     value={sumOfAmounts - amtPaid}
                //     className="w-full cursor-not-allowed border border-gray-300   px-2 py-1 rounded mt-1"
                //   />
                // </div>

                <div className="border border-gray-300  rounded   flex justify-center items-center mt-2">
                  <label className="text-sm font-medium"> Difference : </label>
                  <input
                    readOnly
                    // value={Math.abs(sumOfAmounts - amtPaid)}
                    // value={(amtPaid  - sumOfAmounts)}

                    //                     value={
                    //   transferAccountBlock
                    //     ? sumOfAmounts + (amtPaid - sumOfAmounts)
                    //     : sumOfAmounts
                    // }

                    value={
                      transferAccountBlock
                        ? // (amtPaid - sumOfAmounts) - (amtPaid - sumOfAmounts )
                          sumOfAmounts - differenceAmount
                        : (amtPaid - sumOfAmounts < 0
                            ? Math.abs(amtPaid - sumOfAmounts) // convert negative → positive
                            : -(amtPaid - sumOfAmounts)
                          ).toFixed(2) // flip positive → negative
                    }
                    className="cursor-not-allowed w-[55%] border-none text-right bg-transparent  px-2 py-1 rounded  "
                  />
                </div>
              ) : (
                <div className="border border-gray-300  rounded   flex justify-center items-center mt-2">
                  <label className="text-sm font-medium"> Difference : </label>
                  <input
                    readOnly
                    value={0}
                    className="cursor-not-allowed w-[55%] border-none text-right bg-transparent  px-2 py-1 rounded  "
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {transferAccountBlock && !isOnAc && (
        <div className="flex justify-center ">
          <div className="border border-blue-400 bg-blue-100 rounded-md p-3 my-8 w-[50%]">
            <h3 className="text-md font-semibold text-gray-700 mb-2">
              Difference in Entries
            </h3>

            <div className="grid grid-cols-12 gap-2 items-center text-sm">
              {/* Account Row */}
              <p className="col-span-2 font-medium">Account</p>
              <div className="col-span-10 relative">
                {/* Input + Clear Icon */}
                <div className="relative">
                  <input
                    type="text"
                    value={
                      inputDifferenceValue === "-" ? "" : inputDifferenceValue
                    }
                    onChange={(e) => {
                      setDifferenceDropdownOpen(true);
                      setinputDifferenceValue(e.target.value);
                      setselectedDifferenceAccount(null);
                    }}
                    placeholder="Enter Difference Account"
                    className="w-full px-2 pr-8 py-1 rounded outline-none border border-gray-300 focus:ring-0 text-gray-900"
                    onKeyDown={(e) => {
                      if (e.key === "F2") {
                        // e.preventDefault();
                        fetchAccountList("EXPENSES");
                        setDifferenceModalOpen(true);
                        setDifferenceDropdownOpen(false);
                      }
                    }}
                  />
                  {(selectedDifferenceAccount ||
                    (inputDifferenceValue && inputDifferenceValue !== "-")) && (
                    <button
                      type="button"
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      onClick={clearDifferenceAccounts}
                    >
                      <ClearIcon fontSize="small" />
                    </button>
                  )}
                </div>

                {/* Dropdown */}
                {differenceDropdownOpen &&
                  filteredCreditAccounts?.length > 0 && (
                    <ul
                      className="absolute left-0 right-0 bg-white border border-gray-300 mt-1 max-h-44 shadow-lg overflow-y-auto z-10"
                      onMouseDown={(e) => e.preventDefault()}
                    >
                      {filteredCreditAccounts?.map((acc, i) => (
                        <li
                          key={i}
                          onClick={() => {
                            setDifferenceDropdownOpen(false);
                            setinputDifferenceValue(
                              `${acc.ACCOUNT} | ${acc.DESCRIPTION}`
                            );
                            setinputDifferenceValueAccount(acc.ACCOUNT);
                            setinputDifferenceValueDescription(acc.DESCRIPTION);
                            setselectedDifferenceAccount(acc);
                          }}
                          className="px-3 py-2 text-sm flex items-center gap-4 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                        >
                          <div className="text-sm text-white px-2 py-0.5 rounded-xl bg-blue-500">
                            {acc.ACCOUNT}
                          </div>
                          <div className="font-medium text-gray-900 text-sm line-clamp-2">
                            {acc.DESCRIPTION}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
              </div>

              {/* REF + Amount Row */}
              <div className="col-span-2 font-medium">REF</div>
              <div className="col-span-4 bg-white px-2 py-1 rounded">
                {/* {refValue} */} ON / AC
              </div>
              <div className="col-span-2 font-medium text-right">Amount</div>
              <div className="col-span-4 bg-white px-2 py-1 rounded focus-within:ring-2 focus-within:ring-blue-500">
                <input
                  className="w-40 focus:outline-none border-none"
                  // value={amtPaid - sumOfAmounts}
                  value={differenceAmount}
                  onChange={(e) => setDifferenceAmount(e.target.value)}
                />
                {/* Credit - Debit in Payment */}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Totals */}
      <div className="flex items-center justify-between gap-6  text-sm my-8   max-w-7xl  mx-auto">
        {isTableVisible && !isOnAc ? (
          <div className={`flex items-center gap-2 mt-2 `}>
            <label className="relative inline-block w-[3.5em] h-[2em]">
              <input
                type="checkbox"
                className="peer sr-only"
                checked={isFilterByDate}
                onChange={(e) => setIsFilterByDate(e.target.checked)}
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
            <span className="text-sm font-medium">Filter By Date</span>
          </div>
        ) : (
          <div></div>
        )}

        {isTableVisible && isFilterByDate && (
          <div className="flex items-end justify-center gap-4">
            {/* From Date */}
            <div className="flex flex-col">
              <label className="text-sm font-medium">From Date</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full border border-gray-300 px-2 py-1 rounded mt-1 focus:ring-2 focus:ring-blue-400"
              />
            </div>

            {/* To Date */}
            <div className="flex flex-col">
              <label className="text-sm font-medium">To Date</label>
              <input
                type="date"
                value={toDate}
                min={fromDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full  border border-gray-300 px-2 py-1 rounded mt-1 focus:ring-2 focus:ring-blue-400"
              />
            </div>

            {/* Buttons */}
            <div className="mb-1  flex justify-between gap-2">
              <button
                type="button"
                // onClick={() => // console.log("Filter:", fromDate, "to", toDate)}
                onClick={fetchOutstandingPV}
                className="px-4 py-2 rounded bg-blue-600 text-white shadow hover:bg-blue-700 transition"
              >
                Apply
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="px-4 py-1 rounded bg-gray-500 text-white  hover:bg-gray-700 transition"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-end     gap-4 mt-4">
          {isTableVisible && (
            <div className="flex justify-between gap-4 ">
              <button
                onClick={onSavePayment}
                disabled={
                  !isOnAc &&
                  transferAccountBlock &&
                  inputDifferenceValue?.length < 1
                }
                className={`relative text-white font-medium text-[17px] px-4 py-[0.35em] pl-5 h-[2.8em] rounded-[0.9em] flex items-center overflow-hidden cursor-pointer  group
                  ${
                    !isOnAc &&
                    transferAccountBlock &&
                    inputDifferenceValue?.length < 1
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-blue-500 text-white hover:bg-blue-600 "
                  } 
                  `}
              >
                <span className="mr-10">Save</span>
                <div
                  className={`absolute right-[0.3em] bg-white h-[2.2em] w-[2.2em] rounded-[0.7em] flex items-center justify-center transition-all duration-300 group-hover:w-[calc(100%-0.6em)]  active:scale-95`}
                >
                  <FaSave
                    className={`${
                      !isOnAc &&
                      transferAccountBlock &&
                      inputDifferenceValue?.length < 1
                        ? "text-gray-300 cursor-not-allowed"
                        : "text-blue-500 "
                    } `}
                  />
                </div>
              </button>
            </div>
          )}

          {isTableVisible && !isOnAc && (
            <div>
              <button
                // className="group group-hover:before:duration-500 group-hover:after:duration-500 after:duration-500 hover:border-rose-300 hover:before:[box-shadow:_20px_20px_20px_30px_#a21caf] duration-500 before:duration-500 hover:duration-500 underline underline-offset-2 hover:after:-right-8 hover:before:right-12 hover:before:-bottom-8 hover:before:blur hover:underline hover:underline-offset-4  origin-left hover:decoration-2 hover:text-rose-300 relative bg-neutral-800 h-16 w-64 border text-left p-3 text-gray-50 text-base font-bold rounded-lg  overflow-hidden  before:absolute before:w-12 before:h-12 before:content[''] before:right-1 before:top-1 before:z-10 before:bg-violet-500 before:rounded-full before:blur-lg  after:absolute after:z-10 after:w-20 after:h-20 after:content['']  after:bg-rose-300 after:right-8 after:top-3 after:rounded-full after:blur-lg"
                className="p-1 bg-white text-black rounded border border-gray-300"
                onClick={() => setIsExtendTable(!isExtendTable)}
              >
                {isExtendTable ? (
                  <TbLayoutSidebarRightExpand className="text-2xl" />
                ) : (
                  <TbLayoutSidebarLeftExpand className="text-2xl" />
                )}
                {/* Extend */}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* <table className="w-full text-sm border-collapse mb-8 shadow-md">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-2 py-1 font-normal">Gross Amount</th>
            <th className="border px-2 py-1 font-normal">Disc %</th>
            <th className="border px-2 py-1 font-normal">Discount</th>
            <th className="border px-2 py-1 font-normal">Net Amount</th>
            <th className="border px-2 py-1 font-normal">Return Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border px-2 py-1 text-right bg-white ">0</td>
            <td className="border px-2 py-1 text-right bg-white">0</td>
            <td className="border px-2 py-1 text-right bg-white">0</td>
            <td className="border px-2 py-1 text-right bg-white">0</td>
            <td className="border px-2 py-1 text-right bg-white">0</td>
          </tr>
        </tbody>
      </table> */}

      {/* Outstanding Table */}
      {isTableVisible && !isOnAc && (
        <div className="max-h-[800px] overflow-y-auto border rounded mb-4 bg-white">
          <table className="relative w-full text-sm ">
            <thead className="">
              <tr>
                {/* <th className="border px-2 py-1">Select</th> */}
                <th className="bg-gray-100 sticky top-0 border px-2 py-1    font-semibold">
                  Amount
                </th>
                <th className="bg-gray-100 z-50 sticky top-0 border px-2 py-1   font-semibold">
                  Select
                </th>
                <th className="bg-gray-100 sticky top-0 border px-2 py-1   font-semibold">
                  Bal Amount
                </th>
                <th className="bg-gray-100 sticky top-0 border px-2 py-1   font-semibold">
                  Inv No
                </th>
                <th className="bg-gray-100 sticky top-0 border px-2 py-1   font-semibold">
                  Inv Date
                </th>
                <th className="bg-gray-100 sticky top-0 border px-2 py-1   font-semibold">
                  Description
                </th>
                {isExtendTable && (
                  <>
                    <th className="bg-gray-100 sticky top-0 border px-2 py-1   font-semibold">
                      Job Code
                    </th>
                    <th className="bg-gray-100 sticky top-0 border px-2 py-1   font-semibold">
                      Cost Center
                    </th>
                    <th className="bg-gray-100 sticky top-0 border px-2 py-1   font-semibold">
                      Cur
                    </th>
                    <th className="bg-gray-100 sticky top-0 border px-2 py-1   font-semibold">
                      Rate
                    </th>
                    <th className="bg-gray-100 sticky top-0 border px-2 py-1   font-semibold">
                      FC Amount
                    </th>
                    {/* <th className="bg-gray-100 sticky top-0 border px-2 py-1   font-semibold">INV Amt</th>
                  <th className="bg-gray-100 sticky top-0 border px-2 py-1   font-semibold">RET Amt</th>
                  <th className="bg-gray-100 sticky top-0 border px-2 py-1   font-semibold">RET Dt</th>
                  <th className="bg-gray-100 sticky top-0 border px-2 py-1   font-semibold">Salesman</th> */}
                    <th className="bg-gray-100 sticky top-0 border px-2 py-1   font-semibold">
                      Dept No
                    </th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {outstandingPV?.length > 0 ? (
                outstandingPV.map((outPV, index) => (
                  <tr key={index}>
                    <td className="border bg-white">
                      <input
                        type="number"
                        value={amounts[index] ?? ""}
                        onChange={(e) =>
                          handleAmountChange(index, e.target.value)
                        }
                        className="w-24 border-none text-right rounded"
                      />
                    </td>
                    <td className="border bg-white px-2 py-1 text-right">
                      <label className="relative inline-block w-[3.5em] h-[2em]">
                        <input
                          type="checkbox"
                          className="peer sr-only"
                          checked={!!selectedToggle[index]}
                          onChange={(e) =>
                            handleSelectToggle(
                              index,
                              e.target.checked,
                              outPV?.BalAmt
                            )
                          }
                        />
                        <span
                          className="absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition-all duration-300 ease-in-out
                after:content-[''] after:absolute after:top-[4px] after:left-[4px] 
                after:w-[1.5em] after:h-[1.5em] after:bg-white after:rounded-full
                after:transition-all after:duration-300 after:ease-in-out
                after:shadow-[10px_0_40px_rgba(0,0,0,0.1)]
                peer-checked:bg-blue-500
                peer-checked:after:translate-x-[1.5em]
                peer-checked:after:shadow-[-10px_0_40px_rgba(0,0,0,0.1)]
                peer-active:after:w-[3em]
                peer-checked:peer-active:after:translate-x-[0.5em]"
                        ></span>
                      </label>
                    </td>
                    <td className="border bg-white px-2 py-1 text-right">
                      {outPV?.BalAmt}
                    </td>
                    <td className="border bg-white px-2 py-1 text-right">
                      {outPV?.INV}
                    </td>
                    <td className="border bg-white px-2 py-1 text-right">
                      {dayjs(outPV?.INVDATE).format("DD/MM/YYYY")}
                    </td>
                    <td className="border bg-white px-2 py-1 text-left">
                      {outPV?.DESCR}
                    </td>

                    {isExtendTable && (
                      <>
                        <td className="border bg-white px-2 py-1 text-right">
                          {outPV?.JOBCODE}
                        </td>
                        <td className="border bg-white px-2 py-1 text-right">
                          {outPV?.COSTC}
                        </td>
                        <td className="border bg-white px-2 py-1 text-right">
                          {outPV?.CUR}
                        </td>
                        <td className="border bg-white px-2 py-1 text-right">
                          {outPV?.RATE}
                        </td>
                        <td className="border bg-white px-2 py-1 text-right">
                          {outPV?.FCBalAmt}
                        </td>
                        <td className="border bg-white px-2 py-1 text-right">
                          {outPV?.deptno}
                        </td>
                      </>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={isExtendTable ? 11 : 6}
                    className="text-center py-4 text-gray-500"
                  >
                    No outstanding data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {debitModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white rounded shadow-lg h-[68vh] flex flex-col max-w-4xl w-full mx-6 px-6">
            {/* Fixed Modal Header */}
            <div className="flex justify-between items-center py-4 border-b bg-white rounded-t sticky top-0 z-20">
              <h2 className="text-lg font-semibold">Select Debit Account</h2>

              <button
                className="p-1 rounded hover:bg-[#E4E7EB] ml-4"
                onClick={() => {
                  setDebitModalOpen(false);
                  setValueToDebit("SUPPLIERS");
                }}
              >
                <ClearIcon fontSize="small" />
              </button>
            </div>

            {/* Scrollable Content Container */}
            <div className="flex justify-left gap-8 overflow-y-auto mt-8">
              <div className=" sticky top-0 z-20">
                <nav className="space-y-1 mt-4 mr-4">
                  {types.map(({ name, icon: Icon, disable = false }) => {
                    const isSelected = valueToDebit === name.toUpperCase();
                    return (
                      <button
                        key={name}
                        onClick={() => {
                          if (!disable) {
                            // console.log("set the value in credit,",name.toUpperCase());
                            // setValue(name);
                            // setValue(name.toUpperCase());
                            setValueToDebit(name.toUpperCase());
                            // handleChange()
                            // setSearchTerm("");
                            // if (window.innerWidth < 768) {
                            //   setSidebarVisible(false);
                            // }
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

              {/* Table */}

              <div className="mt-2">
                <div className="relative flex-1 mr-2 mb-4">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white shadow-sm"
                    // className="w-[50%] pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white shadow-sm"
                    type="text"
                    placeholder="Search Account"
                    value={searchDebitAccountTerm}
                    onChange={(e) => setSearchDebitAccountTerm(e.target.value)}
                  />
                  {searchDebitAccountTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchDebitAccountTerm("")}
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
                    Showing{" "}
                    {(filteredSearchedAccounts || filteredAccounts).length}{" "}
                    accounts {value !== "All" && `in ${valueToDebit}`}
                  </p>
                )}
                <div className="bg-white mt-2  rounded-lg shadow-sm border border-gray-200 max-h-[70%] pb-2 overflow-y-auto w-[100%]">
                  <div className="overflow-x-auto">
                    <table className="w-full ">
                      <thead className="bg-gray-200 border-b border-gray-200 sticky top-0 z-10">
                        <tr>
                          <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            Account
                          </th>
                          <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            Description
                          </th>{" "}
                          <th className="px-5 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                            Balance
                          </th>
                        </tr>
                      </thead>
                    </table>
                  </div>

                  <div className="  overflow-y-auto  ">
                    <table className="w-full">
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
                        ) : (filteredSearchedAccounts || filteredAccounts)
                            ?.length === 0 ? (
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
                          (filteredSearchedAccounts || filteredAccounts)?.map(
                            (acc, i) => (
                              <tr
                                key={i}
                                onClick={() => {
                                  setinputDebitValue(
                                    `${acc.ACCOUNT} - ${acc.DESCRIPTION}`
                                  );
                                  setselectedDebitAccount(acc);
                                  setinputDebitValueAccount(acc.ACCOUNT);
                                  setinputDebitValueDescription(
                                    acc.DESCRIPTION
                                  );
                                  setDebitModalOpen(false);
                                  setCreditDropdownOpen(false);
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
                            )
                          )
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
      {creditModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white rounded shadow-lg h-[68vh] flex flex-col max-w-4xl w-full mx-6 px-6">
            {/* Fixed Modal Header */}
            <div className="flex justify-between items-center py-4 border-b bg-white rounded-t sticky top-0 z-20">
              <h2 className="text-lg font-semibold">Select Credit Account</h2>

              <button
                className="p-1 rounded hover:bg-[#E4E7EB] ml-4"
                onClick={() => setCreditModalOpen(false)}
              >
                <ClearIcon fontSize="small" />
              </button>
            </div>

            {/* Scrollable Content Container */}
            <div className="flex justify-left gap-8 overflow-y-auto mt-4">
              <div className=" sticky top-0 z-20">
                <nav className="space-y-1 mt-2 mr-4">
                  {types.map(({ name, icon: Icon }) => {
                    const isSelected = value === name.toUpperCase();
                    const allowedType =
                      typeMapping[paymentMethod?.toLowerCase()] || null;
                    const disable = allowedType ? name !== allowedType : true;
                    return (
                      <button
                        key={name}
                        onClick={() => {
                          if (!disable) {
                            // setValue(name);
                            // console.log("set the value,", name.toUpperCase());
                            setValue(name.toUpperCase());
                            // fetchAccountList(name.toUpperCase())

                            // setSearchTerm("");
                            // if (window.innerWidth < 768) {
                            //   setSidebarVisible(false);
                            // }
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

              {/* Table */}

              <div className="mt-2">
                <div className="relative flex-1 mr-2 mb-4">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white shadow-sm"
                    // className="w-[50%] pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white shadow-sm"
                    type="text"
                    ref={searchInputRef}
                    placeholder="Search Account"
                    value={searchCreditAccountTerm}
                    onChange={(e) =>
                      setSearchCreaditAccountTerm(e.target.value)
                    }
                  />
                  {searchCreditAccountTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchCreaditAccountTerm("")}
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
                    Showing{" "}
                    {(filteredSearchedAccounts || filteredAccounts).length}{" "}
                    accounts {value !== "All" && `in ${value}`}
                  </p>
                )}
                <div className="bg-white mt-2  rounded-lg shadow-sm border border-gray-200 max-h-[70%] pb-2 overflow-y-auto w-[100%]">
                  <div className="overflow-x-auto">
                    <table className="w-full ">
                      <thead className="bg-gray-200 border-b border-gray-200 sticky top-0 z-10">
                        <tr>
                          <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            Account
                          </th>
                          <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            Description
                          </th>{" "}
                          <th className="px-5 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                            Balance
                          </th>
                        </tr>
                      </thead>
                    </table>
                  </div>

                  <div className="  overflow-y-auto  ">
                    <table className="w-full">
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
                        ) : (filteredSearchedAccounts || filteredAccounts)
                            ?.length === 0 ? (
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
                          (filteredSearchedAccounts || filteredAccounts)?.map(
                            (acc, i) => (
                              <tr
                                key={i}
                                onClick={() => {
                                  setselectedCr("");
                                  setselectedCrDesc("");
                                  setinputCreditValue(
                                    `${acc.ACCOUNT} - ${acc.DESCRIPTION}`
                                  );
                                  setselectedCreditAccount(acc);
                                  setinputCreditValueAccount(acc.ACCOUNT);
                                  setinputCreditValueDescription(
                                    acc.DESCRIPTION
                                  );
                                  setCreditModalOpen(false);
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
                            )
                          )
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

      {transferAccountPopup && !isOnAc && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-sm overflow-hidden animate-fadeIn">
            <div className="px-4 py-3 bg-yellow-50 border-b border-yellow-200">
              <h2 className="text-yellow-700 font-semibold text-base flex items-center gap-2">
                ⚠️ Warning
              </h2>
            </div>

            <div className="px-5 py-4">
              <p className="text-gray-700 text-sm leading-relaxed">
                Voucher not tallied. Do you want to continue with adjustment?
              </p>
            </div>

            <div className="px-5 py-3 flex justify-end gap-3 border-t bg-gray-50">
              <button
                onClick={onCloseTransferPopup}
                className="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm rounded-md transition"
              >
                No
              </button>
              <button
                onClick={onConfirmPaymentTransferPopup}
                className="px-4 py-1.5 bg-red-500 hover:bg-red-600 text-white text-sm rounded-md shadow-sm transition"
              >
                Yes, Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {differenceModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white rounded shadow-lg h-[68vh] flex flex-col max-w-4xl w-full mx-6 px-6">
            {/* Fixed Modal Header */}
            <div className="flex justify-between items-center py-4 border-b bg-white rounded-t sticky top-0 z-20">
              <h2 className="text-lg font-semibold">
                Select Difference Account
              </h2>

              <button
                className="p-1 rounded hover:bg-[#E4E7EB] ml-4"
                onClick={() => {
                  setDifferenceModalOpen(false);
                  setValueToDifference("EXPENSES");
                }}
              >
                <ClearIcon fontSize="small" />
              </button>
            </div>

            {/* Scrollable Content Container */}
            <div className="flex justify-left gap-8 overflow-y-auto mt-4">
              <div className=" sticky top-0 z-20">
                <nav className="space-y-1 mt-2 mr-4">
                  {types.map(({ name, icon: Icon }) => {
                    const isSelected = valueToDifference === name.toUpperCase();
                    return (
                      <button
                        key={name}
                        onClick={() => {
                          // if (!disable) {
                          // setValue(name);
                          console.log(
                            "set the difference value,",
                            name.toUpperCase()
                          );
                          setValueToDifference(name.toUpperCase());
                          // fetchAccountList(name.toUpperCase())

                          // setSearchTerm("");
                          // if (window.innerWidth < 768) {
                          //   setSidebarVisible(false);
                          // }
                          // }
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors
                      
                      ${
                        isSelected
                          ? "bg-blue-100 text-blue-700 border border-blue-200"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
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

              {/* Table */}

              <div className="mt-2">
                <div className="relative flex-1 mr-2 mb-4">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white shadow-sm"
                    // className="w-[50%] pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white shadow-sm"
                    type="text"
                    ref={searchInputRef}
                    placeholder="Search Difference Account"
                    value={searchDifferenceAccountTerm}
                    onChange={(e) =>
                      setSearchDifferenceAccountTerm(e.target.value)
                    }
                  />
                  {searchDifferenceAccountTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchDifferenceAccountTerm("")}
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
                    Showing {filteredSearchedDifferenceAccounts.length} accounts{" "}
                    {value !== "All" && `in ${valueToDifference}`}
                  </p>
                )}
                <div className="bg-white mt-2  rounded-lg shadow-sm border border-gray-200 max-h-[70%] pb-2 overflow-y-auto w-[100%]">
                  <div className="overflow-x-auto">
                    <table className="w-full ">
                      <thead className="bg-gray-200 border-b border-gray-200 sticky top-0 z-10">
                        <tr>
                          <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            Account
                          </th>
                          <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            Description
                          </th>{" "}
                          <th className="px-5 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                            Balance
                          </th>
                        </tr>
                      </thead>
                    </table>
                  </div>

                  <div className="  overflow-y-auto  ">
                    <table className="w-full">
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
                        ) : filteredSearchedDifferenceAccounts?.length === 0 ? (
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
                          filteredSearchedDifferenceAccounts?.map((acc, i) => (
                            <tr
                              key={i}
                              onClick={() => {
                                // setSelectedDr("");
                                // setSelectedDrDesc("");
                                setinputDifferenceValue(
                                  `${acc.ACCOUNT} - ${acc.DESCRIPTION}`
                                );
                                setinputDifferenceValueAccount(acc.ACCOUNT);
                                setinputDifferenceValueDescription(
                                  acc.DESCRIPTION
                                );
                                setDifferenceModalOpen(false);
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

      {paymentSavedPopup && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-sm overflow-hidden animate-fadeIn">
            {/* Header */}
            <div className="px-4 py-3 bg-green-200 border-b border-green-200">
              <h2 className="text-green-700 font-semibold text-base flex items-center gap-2">
                Save Payment
              </h2>
            </div>

            {/* Body */}
            <div className="px-5 py-4">
              <p className="text-gray-700 text-sm leading-relaxed">
                Payment Voucher #{vNO} Saved Succesfully!
              </p>
            </div>

            {/* Footer */}
            <div className="px-5 py-3 flex justify-end gap-3 border-t bg-gray-50">
              <button
                onClick={onCloseSavePVPopup}
                className="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm rounded-md transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payment2;
