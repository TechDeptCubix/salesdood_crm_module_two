import { HelpOutline } from "@mui/icons-material";
import { Box, IconButton, Tab, ThemeProvider, Tooltip } from "@mui/material";
import React, { useCallback, useEffect, useState } from "react";
import ModeIndicator from "../salesInvoice/ModeIndicator";
import { TabContext, TabList, TabPanel } from "@mui/lab";
import { Loader, Printer, Save } from "lucide-react";
import TimelineTab from "../salesInvoice/TimelineTab";
import ConfigCard from "../salesInvoice/ConfigCard";
import SummaryTotalCard from "../salesInvoice/SummaryTotalCard";
import ModificationCommentModal from "../salesInvoice/ModificationCommentModal";
import Modal from "../common/CommonModal";
import { getTodayDate } from "../../utils/constants";
import {
  DOCUMENT_TYPES,
  fetchDocumentNumber,
  getDocumentConfig,
  MODIFICATION_TYPES,
  theme,
  tooltipContent,
} from "../config/DocumentConfig";
import { useLocation, useNavigate } from "react-router-dom";
import useApi from "../../hooks/useApi";
import { purchaseData } from "../salesInvoice/data";
import PurchaseOrderGeneral from "./PurchaseOrderGeneral";
import PurchaseOrderTermsAndDelivery from "./PurchaseOrderTerms";
import { calculateRowValues } from "../config/PurchaseOrderTableConfig";
import PurchaseOrderTable from "./PurchaseOrderTable";

const PurchaseOrder = ({ documentType = DOCUMENT_TYPES.PURCHASE_ORDER }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { request } = useApi();
  const config = getDocumentConfig(documentType);

  const DEPARTMENT =
    localStorage.getItem("currentSelectedDepartment") || "MAIN";
  const COMPANY_CODE = localStorage?.getItem("companyCode") || "DOODDEMO";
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
  const [currentTime, setCurrentTime] = useState(
    new Date().toLocaleTimeString()
  );
  const [parentTabValue, setParentTabValue] = useState("1");
  const [supplierData, setSupplierData] = useState(null);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [items, setItems] = useState(purchaseData);
  const [currentLocation, setCurrentLocation] = useState("MAIN SHOP");
  const [showSidebar, setShowSidebar] = useState(false);
  const [initialRowUnitOptions, setInitialRowUnitOptions] = useState({});

  const [discountAmount, setDiscountAmount] = useState("");
  const [roundOff, setRoundOff] = useState("");

  const [autoVatIsOn, setAutoVatIsOn] = useState(true);
  const [vatAmountManual, setVatAmountManual] = useState(null);
  const [transferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isModificationModalOpen, setIsModificationModalOpen] = useState(false);

  const handleParentTabChange = (event, newValue) => {
    setParentTabValue(newValue);
  };

  const [documentData, setDocumentData] = useState({
    purchaseType: config.defaultValues.purchaseType || "Local",
    vatStatus: "VAT Applied",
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
  });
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
              (documentData.vatStatus === "VAT Applied" ? 5 : 0),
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
    if (mode === "new" && documentData.paymentMode) {
      // ensure paymentMode exists
      initializeDocument();
    }
  }, [mode, initializeDocument, documentData.paymentMode]);

  const getVatPercent = (documentData) =>
    documentData.vatStatus === "VAT Applied" ? 5 : 0;

  const calculateTotals = () => {
    const round = (val) => Math.round(Number(val) * 100) / 100;

    const processedItems = items.map((item) =>
      calculateRowValues(item, documentData, {
        items,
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

  const handleSave = async () => {};
  const handlePrint = async () => {
    console.log("Print Logged");
    alert("Document Printed Successfully");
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
                    <Tab
                      label="Terms & Delivery"
                      value="2"
                      sx={{ padding: 0 }}
                    />
                    <Tab label="Timeline" value="3" sx={{ padding: 0 }} />
                  </TabList>
                  <div className="lg:flex hidden items-center gap-3">
                    <button
                      //   onClick={handlePrint}
                      disabled={mode === "view"}
                      className="flex items-center gap-2 px-5 py-2.5 border border-indigo-600 text-indigo-600 text-sm font-medium rounded-lg shadow hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Printer className="w-4 h-4" />
                      Print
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
                  <PurchaseOrderGeneral
                    purchaseOrderData={documentData}
                    setPurchaseOrderData={setDocumentData}
                    COMPANY_CODE={COMPANY_CODE}
                    DEPARTMENT_NO={DEPARTMENT}
                    BASE_URL={BASE_URL}
                    setSupplierData={setSupplierData}
                    selectedSupplier={selectedSupplier}
                    setSelectedSupplier={setSelectedSupplier}
                    supplierData={supplierData}
                    documentType="PURCHASEORDER"
                  />
                </TabPanel>
                <TabPanel value="2" sx={{ p: 0, paddingX: 0 }}>
                  <PurchaseOrderTermsAndDelivery
                    purchaseOthersData={documentData}
                    setPurchaseOthersData={setDocumentData}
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
          <PurchaseOrderTable
            items={items}
            onItemsChange={setItems}
            setShowSidebar={setShowSidebar}
            // setItemInfo={setItemInfo}
            setCurrentLocation={setCurrentLocation}
            extraFields={[]}
            purchaseData={documentData}
            initialRowUnitOptions={initialRowUnitOptions}
            setInitialRowUnitOptions={setInitialRowUnitOptions}
            // isOtherCostEnabled={false}
            // setIsOtherCostEnabled={setIsOtherCostEnabled}
            // otherCosts={otherCosts}
            // setOtherCosts={setOtherCosts}
            calculateRowValues={calculateRowValues}
            invoiceData={documentData}
            getVatPercent={getVatPercent}
            BASE_URL={BASE_URL}
            COMPANY_CODE={COMPANY_CODE}
            DEPARTMENT_NO={DEPARTMENT}
          />
        </main>
        <div className="w-full lg:px-10 p-1 mt-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
            <ConfigCard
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
              // onTransfer={handltr}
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
            />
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

export default PurchaseOrder;
