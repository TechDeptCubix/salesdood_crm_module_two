import React, { useState, useEffect, useCallback } from "react";
import { Save, Printer, Loader, View } from "lucide-react";
import { Box, IconButton, Tab, ThemeProvider, Tooltip } from "@mui/material";
import { TabContext, TabList, TabPanel } from "@mui/lab";
import { HelpOutline } from "@mui/icons-material";
import { useLocation, useNavigate } from "react-router-dom";
import useApi from "../../hooks/useApi";
import ConfigCard from "../salesInvoice/ConfigCard";
import SummaryTotalCard from "../salesInvoice/SummaryTotalCard";
import TimelineTab from "../salesInvoice/TimelineTab";
import ModeIndicator from "../salesInvoice/ModeIndicator";
import {
  DOCUMENT_TYPES,
  getDocumentConfig,
  fetchDocumentNumber,
  MODIFICATION_TYPES,
  tooltipContent,
  theme,
} from "../config/DocumentConfig";
import { purchaseData } from "../salesInvoice/data";
import { getTodayDate } from "../../utils/constants";
import { calculateRowValues } from "../config/PurchaseInvoiceTableConfig";
import Modal from "../common/CommonModal";
import ModificationCommentModal from "../salesInvoice/ModificationCommentModal";
import OtherCostSection from "../purchaseInvoice/OtherCostModal";
import PurchaseTable from "../purchaseInvoice/PurchaseInvoiceTable";
import ProductionGeneral from "./ProductionGeneral";

const Production = ({ documentType = DOCUMENT_TYPES.PRODUCTION }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { request } = useApi();
  const config = getDocumentConfig(documentType);

  const DEPARTMENT =
    localStorage.getItem("currentSelectedDepartment") || "MAIN";
  const COMPANY_CODE = localStorage?.getItem("companyCode") || "-";
  const CURRENT_USER = localStorage?.getItem("currentUserName") || "admin";
  let API_PATHS = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : "-";
  const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";
  const todayDate = getTodayDate();

  const documentNoFromState = location?.state?.docNo || null;
  const modeFromState = location?.state?.mode || "new";
  const [isSaving, setIsSaving] = useState(false);
  const [mode, setMode] = useState(modeFromState);

  const [parentTabValue, setParentTabValue] = useState("1");

  const [autoVatIsOn, setAutoVatIsOn] = useState(true);
  const [vatAmountManual, setVatAmountManual] = useState(null);
  const [discountAmount, setDiscountAmount] = useState("");
  const [roundOff, setRoundOff] = useState("");

  const [items, setItems] = useState(purchaseData);
  const [initialRowUnitOptions, setInitialRowUnitOptions] = useState({});
  const [showSidebar, setShowSidebar] = useState(false);
  const [currentLocation, setCurrentLocation] = useState("MAIN SHOP");
  const [itemInfo, setItemInfo] = useState({
    qtyInhand: 0,
    costAvg: 0,
    lSalesprice: 0,
    lpCost: 0,
    lCSalesprice: 0,
    pSoQty: 36,
    pPoQty: "RRD",
  });

  const [otherCosts, setOtherCosts] = useState([]);
  const [isOtherCostEnabled, setIsOtherCostEnabled] = useState(false);
  const [supplierData, setSupplierData] = useState(null);
  const [transferModalOpen, setIsTransferModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [isModificationModalOpen, setIsModificationModalOpen] = useState(false);
  const [bomLoading, setBomLoading] = useState(false);
  const [unitCostManual, setUnitCostManual] = useState(false);

  // Document data
  const [documentData, setDocumentData] = useState({
    documentNo: "",
    date: todayDate,
    paymentMode: "cash",
    invNo: "",
    supplier: "",
    unregSuppl: "",
    trn: "",
    dueDays: "",
    dueDate: todayDate,
    cfAgent: "",
    shipRef: "",
    docDate: todayDate,
    jobCode: "",
    remarks: "",
    currency: "AED",
    currencyRate: "1",
    voucherType: "",
    creditAcc: "",
    debitAcc: "",
    invNumber: "",
    vatAcc: "",
    crAccount: "",
    drAccount: "",
  });
  const CURRENT_USER_OBJECT = localStorage.getItem("currentUser")
    ? JSON.parse(localStorage.getItem("currentUser"))
    : "";
  const VATPERCENTAGE = CURRENT_USER_OBJECT[0]?.vatp;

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
        const rows = response;
        const header = rows[0] || {};

        setDocumentData((prev) => ({
          ...prev,
          documentNo: String(header.inv_no ?? prev.documentNo ?? ""),
          supplier: (header.account || prev.supplier || "").toString().trim(),
          invNo: header.ref || header.inv || prev.invNo || "",
          invNumber: header.inv || prev.invNumber || "",
          trn: header.trn || prev.trn || "",
          currency: header.fc || prev.currency || "AED",
          currencyRate:
            header.rate != null ? String(header.rate) : prev.currencyRate,
          remarks: header.remarks || prev.remarks || "",
          jobCode: header.jobCode || prev.jobCode || "",
          paymentMode: header.cashcred === "credit" ? "credit" : "cash",
          date: header.date ? header.date.slice(0, 10) : prev.date,
          dueDate: header.duedate ? header.duedate.slice(0, 10) : prev.dueDate,
          docDate: header.shipDate
            ? header.shipDate.slice(0, 10)
            : prev.docDate,

          purchaseType:
            header.local === "L" ||
            header.local === "Local" ||
            header.local === "l"
              ? "Local"
              : "Import",
          shipRef: header.shipref,
          debitAcc: header.purchAccount || prev.debitAcc || "",
          creditAcc: header.account || prev.creditAcc || "",

          vatAcc: header.vatacc || prev.vatAcc || "",
          vatAccImp: header.vataccImp || prev.vatAccImp || "",

          voucherType: header.vouchertype || prev.voucherType || "",
        }));
        const supplierObj = {
          ACCOUNT: (header.account || "").toString().trim(),
          DESCRIPTION: (header.accdesc || "").toString().trim(),
          TRN: (header.trn || "").toString().trim(),
        };

        setSupplierData(supplierObj);
        setSelectedSupplier(supplierObj);

        setDocumentData((prev) => ({
          ...prev,
          supplier: supplierObj,
          creditAcc:
            documentData.paymentMode === "cash" ? "" : supplierObj.ACCOUNT,
          trn: supplierObj.TRN,
        }));

        setDiscountAmount(
          header.discount ?? header.disc_amt ?? header.discount_amt ?? 0
        );
        setRoundOff(header.rdoff ?? header.rdoff ?? 0);

        const mappedItems = rows.map((r, idx) => {
          const qty =
            Number(r.tr_qty2 ?? r.qty ?? r.pur_qty ?? r.tr_qty ?? 0) || 0;

          const unitCost =
            Number(r.unit_price ?? r.funit_pric ?? r.unit_price ?? 0) || 0;

          const amount =
            Number(r.fline_tota ?? r.amount ?? r.fline_total ?? 0) || 0;

          const othCostPerUnit = Number(r.POTHERCOST ?? r.pothercost ?? 0) || 0;

          return {
            id: idx + 1,
            sino: idx + 1,
            code: (r.code || "").toString().trim(),
            description: r.idesc || r.description || "",
            location: r.locn || r.location || "",
            unit: r.unit || "",
            qty: qty,
            unitCost: unitCost,
            unitBCCost: r.unitBCCost ?? unitCost,
            amount: amount,
            othCost: othCostPerUnit,
            x: r.x || "",
            cntrl: r.cntrl || "",
            fraction: r.FRACTION ?? r.fraction2 ?? r.fraction ?? 1,
            vatEnabled: r.vatEnabled !== false,
            vatPercent:
              r.vatPercent ??
              (documentData.vatStatus === "VAT Applied" ? VATPERCENTAGE : 0),
            vatAmount: Number(r.vatamt ?? 0),
            total: amount + (Number(r.vatamt ?? 0) || 0),
            mastInfo: r.mastInfo || "",
            pono: r.PO_NO ?? r.pono ?? 0,
            oem: r.oem || "",
            group: r.group || "",
            "Discount%": Number(r.trans_fdiscount ?? 0),
            git: r.git || "",
            salesperson: r.cf,
            bin: r.BATCH || r.bin || "",
            remarks: r.RemarksLine || r.remarks || "",
            dcp: r.DCP || "",
          };
        });

        setItems(mappedItems);
      }
    } catch (err) {
      console.error(`Failed to fetch ${config.title} detail:`, err);
    }
  };

  const initializeDocument = useCallback(async () => {
    try {
      const { voucherType, documentNo } = await fetchDocumentNumber(
        documentType,
        documentData.paymentMode,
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
      console.log("Voucher Type:", voucherType, documentNo);
    } catch (err) {
      console.error("Error initializing document:", err);
    }
  }, [
    documentType,
    documentData?.paymentMode,
    BASE_URL,
    COMPANY_CODE,
    DEPARTMENT,
  ]);

  useEffect(() => {
    if (documentNoFromState && request) {
      fetchDocumentDetail(documentNoFromState);
    }
  }, [documentNoFromState, documentType]);

  useEffect(() => {
    const workOrder = location?.state?.workOrder;
    console.log("Work Order from location.state:", workOrder);
    if (!workOrder) return;

    setDocumentData((prev) => ({
      ...prev,
      productCode:
        workOrder.productCode || workOrder.Product_Code || workOrder.code || "",
      productDescription:
        workOrder.description ||
        workOrder.Description ||
        workOrder.productDescription ||
        "",
      productionQty: Number(
        workOrder.pendingQty ?? workOrder.prodQty ?? workOrder.qty ?? 0
      ),
      woNo: workOrder.woNo || workOrder.Wo_No || prev.woNo || "",
      shipRef: workOrder.soUid || "",
    }));
  }, [location?.state?.workOrder]);

  // Fetch BOM items when productCode is present
  useEffect(() => {
    const productCode = location?.state?.workOrder?.productCode || "";
    if (!productCode || !request) return;

    const fetchBomItems = async () => {
      try {
        setBomLoading(true);
        const url = `${BASE_URL}/api/CpaysCount/${COMPANY_CODE}/BOMITEMS/${productCode}/-`;
        // const url = `${BASE_URL}/api/CpaysCount/${COMPANY_CODE}/BOMITEMS/1001/-`;

        const resp = await request({ url, method: "GET" });

        const qtyMultiplier =
          Number(documentData.productionQty) ||
          Number(location?.state?.workOrder?.pendingQty) ||
          1;

        if (resp && resp.length > 0) {
          const mapped = resp.map((r, idx) => {
            const perUnitQty = Number(r.QTY || 0) || 0;
            const qty = perUnitQty * qtyMultiplier;
            const unitCost = Number(r.Cost || 0) || 0;
            const amount = Number((qty * unitCost).toFixed(2));
            return {
              id: idx + 1,
              sino: idx + 1,
              code: (r.CODE || "").toString().trim(),
              description: r.DESCRIPTION || "",
              location:
                r.locn ||
                localStorage.getItem("departmentdepartmentLocation") ||
                "A",
              unit: r.unit || "PCS",
              qty: r.QTY || 0,
              unitCost: r.Cost || 0,
              unitBCCost: r.Cost,
              amount,
              othCost: 0,
              x: r.x || "",
              cntrl: r.cntrl || "",
              fraction: 1,
              vatEnabled: true,
              vatPercent: VATPERCENTAGE || 0,
              vatAmount: 0,
              total: amount,
              mastInfo: "",
              pono: 0,
              oem: "",
              group: "",
              "Discount%": 0,
              git: "",
              salesperson:
                location?.state?.workOrder?.salesPerson || CURRENT_USER,
              bin: "",
              remarks: r.Remarks || r.remark || "",
              dcp: "",
            };
          });

          setItems(mapped);
        }
      } catch (err) {
        console.error("Failed to fetch BOM items:", err);
      } finally {
        setBomLoading(false);
      }
    };

    fetchBomItems();
  }, [location?.state?.workOrder]);

  useEffect(() => {
    if (mode === "new") {
      // ensure paymentMode exists
      initializeDocument();
    }
  }, [mode, initializeDocument]);

  // VAT calculation
  const getVatPercent = (documentData) =>
    documentData.vatStatus === "VAT Applied" ? VATPERCENTAGE : 0;

  const calculateTotals = () => {
    const round = (val) => Math.round(Number(val) * 100) / 100;

    const processedItems = items.map((item) =>
      calculateRowValues(item, documentData, {
        items,
        otherCosts,
      })
    );

    const rowTaxableSum = round(
      processedItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
    );

    const rowVatSum = round(
      processedItems.reduce(
        (sum, item) => sum + (Number(item.vatAmount) || 0),
        0
      )
    );
    const grossAmount = round(
      processedItems.reduce((sum, item) => sum + (Number(item.total) || 0), 0)
    );

    const globalDiscount = Number(discountAmount) || 0;
    const roundOffValue = Number(roundOff) || 0;

    const taxableAmount = round(rowTaxableSum - globalDiscount - roundOffValue);

    const totalVat =
      !autoVatIsOn && vatAmountManual !== null
        ? round(vatAmountManual)
        : rowVatSum;

    const totalAmount = round(taxableAmount + totalVat);

    const netAmount = round(totalAmount);

    const currencyRate = Number(documentData.currencyRate) || 1;
    const bcAmt = round(netAmount * currencyRate);

    return {
      grossAmount: grossAmount.toFixed(2),
      taxableAmount: taxableAmount.toFixed(2),
      vatAmount: totalVat.toFixed(2),
      discountAmount: globalDiscount.toFixed(2),
      roundOff: roundOffValue.toFixed(2),
      netAmount: netAmount.toFixed(2),
      // advanceAmount: advance.toFixed(2),
      bcAmt: bcAmt.toFixed(2),
    };
  };

  const totals = calculateTotals();

  // Auto-calc unit cost from net amount / productionQty unless user manually edited unit cost
  useEffect(() => {
    const qty = Number(documentData?.productionQty) || 0;
    const net = Number(totals?.netAmount) || 0;

    if (!unitCostManual) {
      if (qty > 0) {
        const unit = Math.round((net / qty) * 100) / 100; // 2 decimals
        setDocumentData((prev) => {
          const prevUnit = Number(prev.unitCost) || 0;
          if (prevUnit !== unit) return { ...prev, unitCost: unit };
          return prev;
        });
      } else {
        setDocumentData((prev) => {
          if ((Number(prev.unitCost) || 0) !== 0)
            return { ...prev, unitCost: 0 };
          return prev;
        });
      }
    }
  }, [totals?.netAmount, documentData?.productionQty, unitCostManual]);

  const handleSave = async () => {
    const productCode = documentData.productCode?.toString()?.trim();
    const productDesc = documentData.productDescription?.toString()?.trim();
    const productionQty = Number(documentData.productionQty || 0);

    if (!productCode) {
      alert("Product code is required to save production.");
      return;
    }
    if (!productionQty || productionQty <= 0) {
      alert("Production quantity must be greater than zero.");
      return;
    }
    if (
      items.filter((item) => item.code && item.code.toString().trim() !== "")
        .length === 0
    ) {
      alert("Please add at least one item before saving.");
      return;
    }

    setIsSaving(true);

    try {
      const calculatedItems = items.map((item) =>
        calculateRowValues(item, documentData, { items, otherCosts })
      );

      // Header values per your mapping requirements
      const headerProductCode = productCode;
      const headerProductDesc =
        productDesc || calculatedItems[0]?.description || "";
      const headerRemarks = String(productionQty);

      // map each line into the single payload object structure (header repeated per line)
      const payload = calculatedItems
        .filter((item) => item.code && item.code.toString().trim() !== "")
        .map((item, idx) => {
          // ensure numeric string formatting where backend expects it
          const qty = item.qty?.toString() || "0";
          const unitCost = (Number(item.unitCost) || 0).toString();
          const unitBCCost = (item.unitBCCost ?? item.unitCost ?? 0).toString();
          const amountLine = (Number(item.amount) || 0).toFixed(2);
          const vatAmtLine = (Number(item.vatAmount) || 0).toFixed(2);
          const totalLine = (Number(item.total) || 0).toFixed(2);

          return {
            // Header section
            cmpcode: COMPANY_CODE,
            modeop: documentNoFromState ? "EDIT" : "SAVE",
            inv_no: documentData.documentNo || "0000",
            ref: documentData.invNo || "",
            fc: documentData.currency || "AED",
            amount: totals.netAmount || "0",
            fcamount: totals.grossAmount || "0",
            account: documentData.crAccount || "",
            // ACCDESC = PRODUCT CODE (your request)
            accdesc: headerProductCode,
            status: "0",
            // REMARKS = PRODUCTION QTY (your request)
            remarks: headerRemarks,
            deptno: DEPARTMENT,
            date: documentData.date || todayDate,
            // INV = PRODUCT DESCRIPTION (your request)
            inv: headerProductDesc || documentData.invNumber || "",
            shipDate: documentData.docDate || todayDate,
            shipref: documentData.shipRef || "",
            duedate: documentData.dueDate || todayDate,
            mawb: "",
            hwab: "",
            lcno: "",
            docref: "",
            cfagent: documentData.cfAgent || "",
            purchAccount: documentData.drAccount || "",
            purchAccDesc: CURRENT_USER,
            rate: documentData.currencyRate || "1",
            local: documentData.purchaseType === "Local" ? "0" : "1",
            othercost: totals.otherCharges || "0",
            jobCode: documentData.jobCode || "",
            discount: Number(discountAmount) || "0",
            fdiscount: "0",
            CCNO: "",
            SERIALNO: "0",
            vatamt: totals.vatAmount || "0",
            rdoff: roundOff?.toString() || "0",
            costUpd: "NEW",
            docinfo: "",
            mrv_no: "0",
            p1: "0",
            p2: "0",
            vatacc: documentData.vatAcc || "",
            vataccImp: documentData.vatAccImp || "",
            method: documentData.paymentMode || "cash",
            cashcred: documentData.paymentMode === "cash" ? "CASH_PAID" : "",
            cashAcc: documentData.creditAcc || supplierData?.ACCOUNT || "",
            vatType: documentData.vatStatus || "VAT Applied",

            // Line item section (as in your sample)
            Slno: idx + 1,
            code: item.code || "",
            description: item.description || "",
            locn: item.location || "",
            unit: item.unit || "",
            qty: qty,
            "Unit Cost": unitCost,
            "Unit BCCost": unitBCCost,
            AmountLine: amountLine,
            "Oth.Cost": (Number(item.othCost) || 0).toFixed(2),
            x: item.x || "",
            cntrl: item.cntrl || "",
            frac: item.fraction ?? 1,
            "vat%": (item.vatPercent || 0).toString(),
            VatamtLine: vatAmtLine,
            Mastinfo: item.mastInfo || "",
            pono: item.pono || "0",
            total: totalLine,
            oem: item.oem || "",
            group: item.group || "",
            "disc%": (Number(item["Discount%"]) || 0).toString(),
            git: item.git || "0",
            Salesperson: item.salesperson || "SUN001",
            bin: item.bin || "",
            RemarksLine: item.remarks || "",
            DCP: item.dcp || "0",
          };
        });

      console.log("Payload to save:", payload);

      const response = await fetch(`${BASE_URL}${config.apiEndpoints.save}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      console.log("Save response:", result);

      if (response?.status === 200) {
        const invoiceNumber = result?.invoiceNo;
        alert(`${config.title} no: ${invoiceNumber} saved successfully.`);
        navigate("/production_dashboard");
        initializeDocument();
      } else {
        console.error("Save failed:", result);
        alert(`Failed to save ${config.title}.`);
      }
    } catch (err) {
      console.error("Error saving:", err);
      alert(`Error saving ${config.title}.`);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrint = () => {
    navigate("/production_dashboard");
  };

  const handleParentTabChange = (event, newValue) => {
    setParentTabValue(newValue);
  };

  return (
    <div className="w-full relative">
      <div className="flex items-center justify-between lg:px-10 px-2 mb-2 gap-2">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold">{config.title}</h1>
        </div>

        <Tooltip title={tooltipContent} sx={{ margin: 0, padding: 0 }}>
          <IconButton>
            <HelpOutline
              className="text-blue-600 bg-white rounded-full"
              fontSize="medium"
            />
          </IconButton>
        </Tooltip>
      </div>

      <ModeIndicator mode={mode} documentType={documentType} />

      <div className="w-full rounded-lg">
        <div className="lg:px-10">
          <div className="bg-gray-50 border lg:p-3 rounded-lg shadow pb-6">
            <ThemeProvider theme={theme}>
              <TabContext value={parentTabValue}>
                <Box
                  sx={{
                    borderBottom: 1,
                    borderColor: "divider",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <TabList onChange={handleParentTabChange}>
                    <Tab label="General" value="1" sx={{ padding: 0 }} />
                    <Tab label="Timeline" value="3" sx={{ padding: 0 }} />
                  </TabList>
                  <div className="lg:flex hidden items-center gap-3">
                    <button
                      onClick={handlePrint}
                      className="flex items-center gap-2 px-5 py-2.5 border border-indigo-600 text-indigo-600 text-sm font-medium rounded-lg shadow hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <View className="w-4 h-4" />
                      View
                    </button>
                    <button
                      onClick={() => {
                        if (mode === "edit") {
                          setIsModificationModalOpen(true);
                        } else {
                          handleSave();
                        }
                      }}
                      disabled={mode === "view" || isSaving}
                      className="flex items-center gap-2 px-5 py-2.5 bg-green-500 text-white text-sm font-medium rounded-lg shadow hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-400 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSaving ? (
                        <>
                          <Loader className="w-4 h-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          {mode === "edit" ? "Update" : "Save"}
                        </>
                      )}
                    </button>
                  </div>
                </Box>
                <TabPanel value="1" sx={{ p: 0, paddingX: 0 }}>
                  <ProductionGeneral
                    productionData={documentData}
                    setPurchaseInvoiceData={setDocumentData}
                    COMPANY_CODE={COMPANY_CODE}
                    DEPARTMENT={DEPARTMENT}
                    BASE_URL={BASE_URL}
                    setSupplierData={setSupplierData}
                    selectedSupplier={selectedSupplier}
                    setSelectedSupplier={setSelectedSupplier}
                    supplierData={supplierData}
                    documentType="PRODUCTION"
                    unitCostManual={unitCostManual}
                    setUnitCostManual={setUnitCostManual}
                  />
                </TabPanel>
                <TabPanel value="3" sx={{ p: 1 }}>
                  <TimelineTab
                    BASE_URL={BASE_URL}
                    DEPARTMENT={DEPARTMENT}
                    modificationType={MODIFICATION_TYPES[documentType] || null}
                    invoiceId={documentNoFromState}
                    COMPANY_CODE={COMPANY_CODE}
                  />
                </TabPanel>
              </TabContext>
            </ThemeProvider>
          </div>
        </div>

        <main className="w-full mt-4 relative">
          <PurchaseTable
            items={items}
            onItemsChange={setItems}
            setShowSidebar={setShowSidebar}
            setItemInfo={setItemInfo}
            setCurrentLocation={setCurrentLocation}
            extraFields={[]}
            purchaseData={documentData}
            initialRowUnitOptions={initialRowUnitOptions}
            setInitialRowUnitOptions={setInitialRowUnitOptions}
            isOtherCostEnabled={isOtherCostEnabled}
            setIsOtherCostEnabled={setIsOtherCostEnabled}
            otherCosts={otherCosts}
            setOtherCosts={setOtherCosts}
            calculateRowValues={calculateRowValues}
            invoiceData={documentData}
            getVatPercent={getVatPercent}
            BASE_URL={BASE_URL}
            COMPANY_CODE={COMPANY_CODE}
            DEPARTMENT_NO={DEPARTMENT}
            hideAddButton={false}
          />

          {isOtherCostEnabled && (
            <div className="lg:w-[calc(100vw-7vw)] w-dvw overflow-x-auto lg:px-10 mt-2">
              <OtherCostSection
                otherCosts={otherCosts}
                setOtherCosts={setOtherCosts}
                purchaseItems={items}
                BASE_URL={BASE_URL}
                COMPANY_CODE={COMPANY_CODE}
                invoiceNoFromState={documentNoFromState}
              />
            </div>
          )}
        </main>

        <div className="w-full lg:px-10 p-1 mt-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
            {/* <ConfigCard
              invoiceData={documentData}
              setAutoVatIsOn={setAutoVatIsOn}
              setInvoiceData={setDocumentData}
              autoVatIsOn={autoVatIsOn}
              documentType={documentType}
              config={config}
              setIsModalOpen={setIsTransferModalOpen}
              isModalOpen={transferModalOpen}
              fetchDocumentDetail={fetchDocumentDetail}
              invoiceNoFromState={documentNoFromState}
              accountData={supplierData}
              //   onTransfer={handleTransfer}
            />

            <SummaryTotalCard
              totals={totals}
              setInvoiceData={setDocumentData}
              invoiceData={documentData}
              handlePrint={handlePrint}
              handleSave={handleSave}
              roundOff={roundOff}
              setRoundOff={setRoundOff}
              discountAmount={discountAmount}
              setDiscountAmount={setDiscountAmount}
              mode={mode}
              autoVatIsOn={autoVatIsOn}
              setVatAmountManual={setVatAmountManual}
              config={config}
              setIsModificationModalOpen={setIsModificationModalOpen}
            /> */}

          
          </div>

          <div>
              <div className="p-4 bg-white shadow border border-purple-200 rounded-lg text-center">
                <div className="text-sm text-gray-600 mb-1">Net Amount</div>
                <div className="text-2xl font-bold text-blue-600">
                  {totals.netAmount}
                </div>
              </div>
            </div>
        </div>
      </div>
      <Modal
        isOpen={isModificationModalOpen}
        onClose={() => setIsModificationModalOpen(false)}
        size="md"
        header={true}
        title="Update Confirmation"
        showFullScreen={false}
      >
        <ModificationCommentModal
          isOpen={isModificationModalOpen}
          onClose={() => setIsModificationModalOpen(false)}
          handleSave={handleSave}
          documentData={documentData}
          documentType={documentType}
          COMPANY_CODE={COMPANY_CODE}
          DEPARTMENT={DEPARTMENT}
          CURRENT_USER={CURRENT_USER}
          BASE_URL={BASE_URL}
          setIsModificationModalOpen={setIsModificationModalOpen}
        />
      </Modal>
    </div>
  );
};

export default Production;
