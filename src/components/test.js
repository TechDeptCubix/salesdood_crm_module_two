import React, { useState, useEffect, useCallback } from "react";
import { Save, Printer, View } from "lucide-react";
import {
  Box,
  createTheme,
  IconButton,
  Tab,
  ThemeProvider,
  Tooltip,
} from "@mui/material";
import { TabContext, TabList, TabPanel } from "@mui/lab";
import FloatingItemInformation from "./FloatingItemInformation";
import SectionTab1 from "./SectionTab1";
import SectionTab2 from "./SectionTab2";
import SectionTab3 from "./SectionTab3";
import ConfigCard from "./ConfigCard";
import SummaryTotalCard from "./SummaryTotalCard";
import TimelineTab from "./TimelineTab";
import { HelpOutline } from "@mui/icons-material";
import { stockData } from "./data";
import useApi from "../../hooks/useApi";
import Modal from "../common/CommonModal";
import MasterModal from "./MasterModal";
import ItemRequestModal from "./ItemRequestModal";
import { getTodayDate } from "../../utils/constants";
import { useLocation, useNavigate } from "react-router-dom";
import ModeIndicator from "./ModeIndicator";
import {
  DOCUMENT_TYPES,
  fetchDocumentNumber,
  fetchUnitOptionsForItems,
  getDocumentConfig,
  MODIFICATION_TYPES,
  theme,
  tooltipContent,
} from "../config/DocumentConfig";
import ModificationCommentModal from "./ModificationCommentModal";
import SalesInvoiceTable from "./SalesInvoiceTable";
import { calculateRowValues } from "../config/SalesInvoiceTableConfig";

const UnifiedDocument = ({ documentType = DOCUMENT_TYPES.SALES_INVOICE }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { request } = useApi();

  const config = getDocumentConfig(documentType);

  const documentNoFromState = location?.state?.docNo || null;
  const modeFromState = location?.state?.mode || "new";

  const [adwanceIsOn, setAdwanceIsOn] = useState(false);
  const [autoVatIsOn, setAutoVatIsOn] = useState(true);
  const [recieptSection, setRecieptSection] = useState(false);
  const [receiptToggleManual, setReceiptToggleManual] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [mode, setMode] = useState(modeFromState);
  const [vatAmountManual, setVatAmountManual] = useState(null);
  const [transferInvNo, setTransferInvNo] = useState("");
  const [focusedProductCode, setFocusedProductCode] = useState(null);
  const [isItemRequestModalOpen, setIsItemRequestModalOpen] = useState(false);
  const [qItemsForRequest, setQItemsForRequest] = useState([]);

  const DEPARTMENT =
    localStorage.getItem("currentSelectedDepartment") || "MAIN";
  const COMPANY_CODE = localStorage?.getItem("companyCode") || "-";
  let API_PATHS = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : "-";
  const CURRENT_USER = localStorage?.getItem("currentUserName") || "admin";
  const CURRENT_USER_OBJECT = localStorage.getItem("currentUser")
    ? JSON.parse(localStorage.getItem("currentUser"))
    : "";
  const VATPERCENTAGE = CURRENT_USER_OBJECT[0]?.vatp;
  const USER_ACCESS = CURRENT_USER_OBJECT[0]?.useraccess;

  const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";
  const [todayDate, setTodayDate] = useState(getTodayDate);

  const [documentData, setDocumentData] = useState({
    paymentType: config.defaultValues.paymentType,
    documentNo: "",
    date: todayDate,
    isRegistered: false,
    customer: "",
    contactNo: "",
    fax: "",
    trn: "",
    do_no: "",
    lpo_no: "",
    accountDr: "",
    accountCr: "",
    creditLimit: "",
    availLimit: "",
    pdcInhand: "",
    curBal: "",
    areacode: "",
    sale_man: "",
    job: "",
    terms: "",
    duedays: "",
    duedate: "",
    deliveryType: config.defaultValues.deliveryType,
    promDt: "",
    taxableAmt: 0,
    vatAmt: 0,
    bcAmt: 0,
    vatAutoCalc: true,
    appendDO: false,
    partialDO: false,
    directToPrint: false,
    cashMode: documentType === DOCUMENT_TYPES.SALES_INVOICE,
    salesman: "",
    notes: "",
    currencyRate: "",
    currency: "",
    remarks: "",
    drivername: "",
    governor: "",
    governorModified: false,
    modificationComment: "",
    vatStatus: "VAT Applied",
    inv_no: "",
    vehicleNo: "",
    primaryErrorField: "",
    nextAction: "",
    voucherType: "",
    jv_num: "",
  });

  const [receiptData, setReceiptData] = useState({
    paymentMethods: [{ id: 1, type: "CASH", accountNo: "", amount: "" }],
    commissionExpense: "",
    commissionPayable: "",
    commissionAmount: "",
    commissionAmountChecked: false,
    advanceRvNo: "",
    advanceRvAmount: "",
    totalAmount: "",
  });

  const [masterModalData, setMasterModalData] = useState({
    shipping_type: "Shipping Charges",
    shipping_amt: 0,
  });
  const [commissionAccounts, setCommissionAccounts] = useState({
    expense: "",
    payable: "",
  });
  const [paymentModes, setPaymentModes] = useState([]);
  const [initialRowUnitOptions, setInitialRowUnitOptions] = useState({});
  const [items, setItems] = useState(stockData);
  const [areaCodes, setAreaCodes] = useState([]);
  const [currentLocation, setCurrentLocation] = useState("MAIN SHOP");
  const [deliveryTabValue, setDeliveryTabValue] = useState("1");
  const [parentTabValue, setParentTabValue] = useState("1");
  const [advancePercentage, setAdvancePercentage] = useState("");
  const [advanceAmount, setAdvanceAmount] = useState("");
  const [discountAmount, setDiscountAmount] = useState("");
  const [roundOff, setRoundOff] = useState("");
  const [isOtherFieldModalOpen, setIsOtherFieldOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("shipping");
  const [transferModalOpen, setIsTransferModalOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(
    new Date().toLocaleTimeString()
  );
  const [isModificationModalOpen, setIsModificationModalOpen] = useState(false);

  const [itemInfo, setItemInfo] = useState({
    qtyInhand: 0,
    costAvg: 0,
    lSalesprice: 0,
    lpCost: 0,
    lCSalesprice: 0,
    pSoQty: 36,
    pPoQty: "RRD",
  });

  const [accountNumber, setAccountNumber] = useState(null);
  const [accountData, setAccountData] = useState(null);
  const [accountType, setAccountType] = useState("cash");

  const { request: requestAccountData } = useApi();

  const transferredData = location?.state?.transferredData || null;

  // Transfer from DO when coming from InvoiceGenerationTab
  useEffect(() => {
    const transferData = location?.state?.transferData;
    const shouldFetchTransfer = location?.state?.shouldFetchTransfer;
    const transferredFromDO = location?.state?.transferredFromDO;

    if (
      shouldFetchTransfer &&
      transferredFromDO &&
      transferData &&
      transferData.length > 0
    ) {
      const doNumbers = transferData.map((item) => item.do_no).join(",");

      handleTransfer("DORD", transferData);
      navigate(location.pathname, {
        replace: true,
        state: {
          ...location.state,
          shouldFetchTransfer: false,
        },
      });
    }
  }, [location?.state?.transferData, location?.state?.shouldFetchTransfer]);

  const fetchDocumentDetail = async (documentNo) => {
    try {
      const url = config.apiEndpoints.detail(
        COMPANY_CODE,
        documentNo,
        DEPARTMENT
      );
      const fullUrl = `${BASE_URL}${url}`;
      const response = await request({ url: fullUrl, method: "GET" });

      if (response && response.length > 0) {
        const main = response[0];
        const fieldMap = config.fieldMappings;

        setDocumentData((prev) => ({
          ...prev,
          documentNo: String(main[fieldMap.documentNo]),
          customer: main[fieldMap.customerRef] || main[fieldMap.customerAcc],
          salesman: main.sale_man,
          lpo_no: main.lpo_no || main.so_ref || main.jv_num,
          do_no: main.do_no,
          areacode: main.area_code,
          duedate: main.due_date,
          terms: main.terms,
          vatStatus: main.deliv_site,
          date: main[fieldMap.documentDate]?.slice(0, 10),
          paymentType: main.cashcred === "C" ? "cash" : "credit",
          currency: main.fc,
          currencyRate: main.rate || 1,
          remarks: main.comments || "",
          governor: main.governor,
          inv_no: main.sr_inv_no,
          vehicleNo: main[fieldMap.documentVehicleNo] || main?.vehicleno,
          drivername: main[fieldMap.documentDriverName] || main?.drivername,
          primaryErrorField: main?.Primary_error,
          nextAction: main.NextAction || "",
          voucherType: main.cap || "",
          deliveryType: main.delivType || "",
          jv_num: main.jv_num || "0",
        }));
        setDiscountAmount(main.disc_amt || 0);
        setRoundOff(main.e || 0);
        setTransferInvNo(main?.sr_inv_no);
        setAccountType(main.cashcred === "C" ? "cash" : "credit");
        handleAccountSelect(
          main.cashcred === "C" ? main.type_no : main.cust_acc,
          main.cashcred === "C" ? "cash" : "credit"
        );

        if (config.features.showReceipt) {
          setReceiptData((prev) => ({
            ...prev,
            rcvd_mode1: main.rcvd_mode1 || "",
            rcvd_mode1_acc: main.rcvd_mode1_acc || "",
            rcvd_mode1_amt: main.rcvd_mode1_amt || 0.0,
            rcvd_mode2: main.rcvd_mode2 || "",
            rcvd_mode2_acc: main.rcvd_mode2_acc || "",
            rcvd_mode2_amt: main.rcvd_mode2_amt || 0.0,
            commissionExpense: main.commi_acc_Dr || "",
            commissionPayable: main.commi_acc_Cr || "",
            commissionAmount: main.commi_amt || 0,
          }));
        }

        if (config.features.showAdvance) {
          setAdwanceIsOn(main.awb === "ADVANCE");
          setAdvancePercentage(main.inv_qty || 0);
        }

        setMasterModalData((prev) => ({
          ...prev,
          shipping_type: main.shipping_type || "Shipping Charges",
          shipping_amt: main.shipping_amt || 0,
        }));

        const items = response.map((row, idx) => ({
          id: idx + 1,
          sino: idx + 1,
          code: row.code || row.do_icode || row.so_icode,
          description: row.idesc,
          location: row.locn || "A",
          unit: row.unit,
          qty: row.tr_qty2 || row.do_qty || row.so_qty,
          unitPrice: row.funit_pric || row.do_fprice || row.so_fccost || 0,
          discount: row.discount,
          fraction: row.fraction != null ? String(row.fraction) : "1",
          "vat%": row.bcdisc,
          cntrl: row.soGuid || "",
          dono: row.do_no1 || "",
        }));

        const initialRowUnitOptions = await fetchUnitOptionsForItems(
          items,
          BASE_URL,
          COMPANY_CODE
        );
        setItems(items);
        setInitialRowUnitOptions(initialRowUnitOptions);
      }
    } catch (err) {
      console.error(`Failed to fetch ${config.title} detail:`, err);
    }
  };

  useEffect(() => {
    if (documentNoFromState && request) {
      fetchDocumentDetail(documentNoFromState);
    } else {
      setDocumentData((prev) => ({
        ...prev,
        date: todayDate,
      }));
    }
  }, [documentNoFromState, documentType]);

  const onPickItems = async (invNo, selectedItemRows = []) => {
    if (!invNo) return;

    const inv = String(invNo).trim();
    if (!inv) return;

    try {
      const url = config.apiEndpoints.invoiceDetail(
        COMPANY_CODE,
        inv,
        DEPARTMENT
      );
      const fullUrl = `${BASE_URL}${url}`;
      const response = await request({ url: fullUrl, method: "GET" });

      if (response && response.length > 0) {
        const main = response[0];
        const fieldMap = config.fieldMappings;

        setDocumentData((prev) => ({
          ...prev,
          customer: main[fieldMap.customerRef] || main[fieldMap.customerAcc],
          salesman: main.sale_man,
          lpo_no: main.lpo_no || main.so_ref,
          do_no: main.do_no,
          areacode: main.area_code,
          duedate: main.due_date,
          terms: main.terms,
          vatStatus: main.deliv_site,
          date: main[fieldMap.documentDate]?.slice(0, 10),
          paymentType: main.cashcred === "C" ? "cash" : "credit",
          currency: main.fc,
          currencyRate: main.rate || 1,
          remarks: main.comments || "",
          governor: main.governor,
        }));
        handleAccountSelect(
          main.cashcred === "C" ? main.type_no : main.cust_acc,
          main.cashcred === "C" ? "cash" : "credit"
        );

        if (config.features.showReceipt) {
          setReceiptData((prev) => ({
            ...prev,
            rcvd_mode1: main.rcvd_mode1 || "",
            rcvd_mode1_acc: main.rcvd_mode1_acc || "",
            rcvd_mode1_amt: main.rcvd_mode1_amt || 0.0,
            rcvd_mode2: main.rcvd_mode2 || "",
            rcvd_mode2_acc: main.rcvd_mode2_acc || "",
            rcvd_mode2_amt: main.rcvd_mode2_amt || 0.0,
            commissionExpense: main.commi_acc_Dr || "",
            commissionPayable: main.commi_acc_Cr || "",
            commissionAmount: main.commi_amt || 0,
          }));
        }

        if (config.features.showAdvance) {
          setAdwanceIsOn(main.awb === "ADVANCE");
          setAdvancePercentage(main.inv_qty || 0);
        }

        setMasterModalData((prev) => ({
          ...prev,
          shipping_type: main.shipping_type || "Shipping Charges",
          shipping_amt: main.shipping_amt || 0,
        }));
      }
      const mappedItems = (selectedItemRows || []).map((row, idx) => ({
        id: Date.now() + idx,
        sino: idx + 1,
        code: row.code || row.so_icode || row.do_icode || "",
        description: row.idesc || row.description || "",
        location: row.locn || row.location || "A",
        unit: (row.unit || row.Unit || "").trim() || "",
        qty: row.so_qty || row.tr_qty || row.qty || 0,
        unitPrice:
          row.so_cost ||
          row.funit_pric ||
          row.unitPrice ||
          Number(row.unitPrice) ||
          0,
        discount: row.so_disc || row.discount || 0,
        fraction:
          row.fraction != null
            ? String(row.fraction)
            : row.frac != null
            ? String(row.frac)
            : "1",
        quotno:
          row.quot_slNo != null ? String(row.quot_slNo) : row.quotno || "",
      }));

      const unitOptions = await fetchUnitOptionsForItems(
        mappedItems,
        BASE_URL,
        COMPANY_CODE
      );

      setItems(mappedItems);
      setInitialRowUnitOptions(unitOptions);
      setTransferInvNo(inv);
      setIsTransferModalOpen(false);
    } catch (err) {
      console.error("Error during onPickItems:", err);
      alert("Failed to fetch invoice header or apply selected items.");
    }
  };

  // Fetch payment modes
  useEffect(() => {
    if (!config.features.showPaymentModes) return;

    const fetchPaymentModes = async () => {
      try {
        const endpoint = `${BASE_URL}/api/CpaysCount/${COMPANY_CODE}/RECEIPTMODES/${DEPARTMENT}/-`;
        const response = await fetch(endpoint);
        const data = await response.json();
        setPaymentModes(data.sort((a, b) => a.Order - b.Order));
      } catch (error) {
        setPaymentModes([]);
        console.error("Failed to fetch payment modes:", error);
      }
    };
    fetchPaymentModes();
  }, [config.features.showPaymentModes]);

  // Handle transfer based on document type
  const handleTransfer = async (docType, selectedRows) => {
    setIsTransferModalOpen(false);
    const docNos = selectedRows
      .map((row) => {
        return (
          row.QUOTNO ||
          row.inv_no ||
          row.ORDNO ||
          row.do_no ||
          row.DONO ||
          row.lead_id
        );
      })
      .join(",");
    const masterUrl = `${BASE_URL}${config.apiEndpoints.transfer.master(
      COMPANY_CODE,
      DEPARTMENT,
      docNos,
      docType
    )}`;
    const detailUrl = `${BASE_URL}${config.apiEndpoints.transfer.detail(
      COMPANY_CODE,
      DEPARTMENT,
      docNos,
      docType
    )}`;

    try {
      const masterRes = await fetch(masterUrl);
      const masterData = await masterRes.json();

      if (masterData && masterData.length > 0) {
        const totalDiscount = masterData?.reduce(
          (acc, row) => acc + (row.so_disc || 0),
          0
        );
        const main = masterData[0];

        setDocumentData((prev) => ({
          ...prev,
          customer: main.cust_acc || main.lead_account,
          salesman: main.sale_man?.trim() || main.lead_salesperson,
          so_ref: main.so_ref,
          areacode: main.area_code || main.lead_area,
          duedate: main.due_date?.slice(0, 10),
          terms: "0",
          date: main.so_date?.slice(0, 10),
          paymentType: main.cashcred === "C" ? "cash" : "credit",
          currency: main.fc || main.lead_currencycode,
          currencyRate: main.so_fcrate || main.lead_currencyrate || 1,
          remarks: main.comments || "",
          jv_num: docType,
        }));

        setDiscountAmount(totalDiscount);
        setAccountType(main.cashcred === "C" ? "cash" : "credit");
        handleAccountSelect(
          main.cashcred === "C"
            ? main.type_no
            : main.cust_acc || main.lead_account,
          main.cashcred === "C" ? "cash" : "credit"
        );
      }

      const detailRes = await fetch(detailUrl);
      const detailData = await detailRes.json();

      if (detailData && detailData.length > 0) {
        const items = detailData.map((row, idx) => {
          let sono = "0";
          let quotno = "0";

          if (docType === "SORD") {
            sono = row.so_no || "0";
            quotno = "0";
          } else if (docType === "QUOT") {
            quotno = row.quot_no || row.quot_slNo || "0";
            sono = "0";
          } else if (docType === "DORD") {
            sono = "0";
            quotno = "0";
          }

          return {
            id: idx + 1,
            sino: idx + 1,
            code: row.so_icode || row.do_icode || row.prod_code,
            description: row.idesc || row.prod_Description,
            location: row.locn || "A",
            unit: row.unit?.trim() || row.prod_Unit,
            qty: row.so_qty || row.Do_qty || row.prod_Qty,
            unitPrice: row.so_cost || row.do_fprice || row.prod_Price || 0,
            discount: row.so_disc,
            fraction: row.frac != null ? String(row.frac) : "1",
            cntrl: row.doguid || row.soUid || row.uid || "",
            dono: row.do_no || "0",
            sono,
            quotno,
          };
        });

        const initialRowUnitOptions = await fetchUnitOptionsForItems(
          items,
          BASE_URL,
          COMPANY_CODE
        );
        setItems(items);
        setInitialRowUnitOptions(initialRowUnitOptions);
      }
    } catch (err) {
      console.error("Error fetching transfer data:", err);
    }
  };

  // Account selection handler
  const handleAccountSelect = (accountNumber, type) => {
    setAccountNumber(accountNumber);
    setAccountType(type);
  };

  // Fetch account information
  useEffect(() => {
    if (!accountNumber || !accountType) return;

    const fetchData = async () => {
      try {
        const endpoint =
          accountType === "cash"
            ? `${BASE_URL}/api/CRMAccountInfo/${COMPANY_CODE}/Single_BillInfoWalkin/-/${accountNumber}`
            : `${BASE_URL}/api/CRMAccountInfo/${COMPANY_CODE}/Single_BillInfo/-/${accountNumber}`;

        const response = await requestAccountData({
          url: endpoint,
          method: "GET",
          timeout: 10000,
        });

        const account = response[0];
        setAccountData(account);

        const createMode = mode === "new";
        const isTransfer = Boolean(transferInvNo);

        if (createMode && isTransfer) {
          setDocumentData((prev) => ({
            ...prev,
            governor: account?.TRN || "",
          }));
        }
      } catch (error) {
        console.error("Error fetching account data:", error);
      }
    };

    fetchData();
  }, [accountNumber, accountType]);

  // Fetch area codes
  useEffect(() => {
    const fetchData = async () => {
      try {
        const endpoint = `${BASE_URL}/api/CpaysCount/${COMPANY_CODE}/AREALIST/-/-`;
        const response = await requestAccountData({
          url: endpoint,
          method: "GET",
          timeout: 10000,
        });
        setAreaCodes(response);
      } catch (error) {
        console.error("Error fetching Area codes:", error);
      }
    };
    fetchData();
  }, []);

  const initializeDocument = useCallback(async () => {
    try {
      const { voucherType, documentNo } = await fetchDocumentNumber(
        documentType,
        documentData?.paymentType,
        BASE_URL,
        COMPANY_CODE,
        DEPARTMENT
      );

      if (documentNo) {
        setDocumentData((prev) => ({
          ...prev,
          documentNo: documentNo,
          voucherType,
        }));
      }
    } catch (err) {
      console.error("Failed to fetch document number:", err);
    }
  }, [
    documentType,
    documentData?.paymentType,
    BASE_URL,
    COMPANY_CODE,
    DEPARTMENT,
  ]);

  useEffect(() => {
    if (mode !== "new") return;
    initializeDocument();
  }, [mode, initializeDocument]);

  // Auto-show receipt section for cash transactions
  useEffect(() => {
    if (!config.features.showReceipt) {
      setRecieptSection(false);
      return;
    }

    if (!receiptToggleManual) {
      const isCash =
        documentData.paymentType === "cash" || documentData.cashMode;
      setRecieptSection(isCash);
    }
  }, [
    documentData.paymentType,
    documentData.cashMode,
    receiptToggleManual,
    config.features.showReceipt,
  ]);

  useEffect(() => {
    setReceiptToggleManual(false);
  }, [documentData.paymentType, documentData.cashMode]);

  // Initialize default rows
  useEffect(() => {
    if (items.length === 0) {
      const defaultRows = Array.from({ length: 3 }, (_, index) => ({
        id: Date.now() + index,
        sino: index + 1,
        code: "",
        description: "",
        location: "",
        unit: "PCS",
        qty: 0,
        unitPrice: 0,
        discount: 0,
      }));
      setItems(defaultRows);
    }
  }, []);

  // Update time
  useEffect(() => {
    const intervalId = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(intervalId);
  }, []);

  // Update date
  useEffect(() => {
    setDocumentData((prev) => ({
      ...prev,
      date: todayDate,
    }));
  }, [todayDate]);

  // Tab handlers
  const handleChange = (event, newValue) => {
    setDeliveryTabValue(newValue);
  };

  const handleParentTabChange = (event, newValue) => {
    setParentTabValue(newValue);
  };

  // VAT calculation
  const getVatPercent = (documentData) =>
    documentData.vatStatus === "VAT Applied" ? VATPERCENTAGE : 0;

  const calculateTotals = () => {
    const round = (v) => Math.round(Number(v) * 100) / 100;

    const rows = items.map((item) =>
      calculateRowValues(item, documentData, { items, otherCosts: [] })
    );

    const rowSubTotal = round(
      rows.reduce((s, r) => s + Number(r.amount || 0), 0)
    );
    const rowVatSum = round(
      rows.reduce((s, r) => s + Number(r.vatAmount || 0), 0)
    );

    const grossRow = rowSubTotal + rowVatSum;

    const globalDiscount = Number(discountAmount) || 0;
    const roundOffValue = Number(roundOff) || 0;

    const taxableBeforeVat = round(
      rowSubTotal - globalDiscount - roundOffValue
    );

    let vatCalc;
    const vatRate = (Number(VATPERCENTAGE) || 0) / 100;

    if (autoVatIsOn) {
      vatCalc =
        documentData.vatStatus === "VAT Exempted" ||
        documentData.vatStatus === "0% VAT"
          ? 0
          : round(taxableBeforeVat * vatRate);
    } else {
      vatCalc = round(rowVatSum);
    }

    const totalBeforeAdvance = round(taxableBeforeVat + vatCalc);

    const advPerc = Number(advancePercentage) || 0;

    const advance = round((totalBeforeAdvance * advPerc) / 100);

    const advVat = autoVatIsOn ? round((vatCalc * advPerc) / 100) : 0;

    const finalVat = advance !== 0 ? advVat : vatCalc;

    const net = round(totalBeforeAdvance - advance);

    const currencyRate = Number(documentData.currencyRate) || 1;
    const bcNet = round(net * currencyRate);

    return {
      taxableAmount: taxableBeforeVat.toFixed(2),
      vatAmount: finalVat.toFixed(2),
      grossAmount: grossRow.toFixed(2),

      totalAmount: totalBeforeAdvance.toFixed(2),
      netAmount: net.toFixed(2),

      advanceAmount: advance.toFixed(2),
      bcAmt: bcNet.toFixed(2),
    };
  };

  const totals = calculateTotals();

  // Update advance amount
  useEffect(() => {
    if (!config.features.showAdvance) return;

    if (advancePercentage !== "" && !isNaN(advancePercentage)) {
      const advAmt = (
        (Number(totals.totalAmount) * Number(advancePercentage)) /
        100
      ).toFixed(2);
      setAdvanceAmount(advAmt);
    } else {
      setAdvanceAmount("");
    }
  }, [advancePercentage, totals.totalAmount, config.features.showAdvance]);

  // Credit limit check helper functions
  async function fetchRefCount(accountId) {
    try {
      const res = await fetch(
        `${BASE