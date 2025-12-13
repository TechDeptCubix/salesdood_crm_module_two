import React, { useEffect, useState } from "react";
import {
  DOCUMENT_TYPES,
  getDocumentConfig,
  MODIFICATION_TYPES,
  theme,
  tooltipContent,
} from "../config/DocumentConfig";
import { useLocation, useNavigate } from "react-router-dom";
import useApi from "../../hooks/useApi";
import { getTodayDate } from "../../utils/constants";
import { Box, IconButton, Tab, ThemeProvider, Tooltip } from "@mui/material";
import { HelpOutline } from "@mui/icons-material";
import { purchaseData, workOrderData } from "../salesInvoice/data";
import { TabContext, TabList, TabPanel } from "@mui/lab";
import TimelineTab from "../salesInvoice/TimelineTab";
import { Loader, Printer, Save } from "lucide-react";
import WorkOrderGeneral from "./WorkOrderGeneral";
import PurchaseOrderTable from "../purchaseOrder/PurchaseOrderTable";
import {
  calculateRowValues,
  getVatPercent,
} from "../config/PurchaseOrderTableConfig";
import SummaryTotalCard from "../salesInvoice/SummaryTotalCard";
import ConfigCard from "../salesInvoice/ConfigCard";
import WorkOrderTable from "./WorkOrdertable";

const WorkOrder = ({ documentType = DOCUMENT_TYPES.WORK_ORDER }) => {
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
  const [items, setItems] = useState(workOrderData);
  const [currentLocation, setCurrentLocation] = useState("MAIN SHOP");
  const [showSidebar, setShowSidebar] = useState(false);
  const [initialRowUnitOptions, setInitialRowUnitOptions] = useState({});

  const [discountAmount, setDiscountAmount] = useState("");
  const [roundOff, setRoundOff] = useState("");

  const [autoVatIsOn, setAutoVatIsOn] = useState(true);
  const [vatAmountManual, setVatAmountManual] = useState(null);
  const [transferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isModificationModalOpen, setIsModificationModalOpen] = useState(false);

  const transferredData = location?.state?.transferredData || null;
  console.log("Transferred Data:", transferredData);
  const [fetchedSalesOrderData, setFetchedSalesOrderData] = useState(null);

  const handleParentTabChange = (event, newValue) => {
    setParentTabValue(newValue);
  };

  const [documentData, setDocumentData] = useState({
    documentNo: "",
    purchaseDate: new Date().toISOString().split("T")[0],
    soNo: "",
    soDate: "",
    quotationNo: "",
    leadNo: "",
    customerAccount: "",
    customerRef: "",
    customerName: "",
    tel: "",
    trn: "",
    creditLimit: 0,
    availableLimit: 0,
    paymentTerms: "",
    terms: "",
    delivery: "",
    lpo: "",
    remarks: "",
    areaCode: "",
    shipment: "",
    origin: "",
    currency: "AED",
    currencyRate: 1,
    discountAmount: 0,
    roundOff: 0,
    taxableAmount: 0,
    vatAmount: 0,
    grossAmount: 0,
    netAmount: 0,
    bcAmt: 0,
    vatStatus: "VAT Applied",
    vatPercent: 5,
    approval: "Pending",
    currentStatus: "Normal",
    salesPerson: "",
    salesPersonId: "",
  });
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

  const handleSave = () => {};
  const handlePrint = () => {};

  useEffect(() => {
    if (transferredData?.master) {
      const masterData = transferredData.master;

      // Use a function to avoid stale closure
      setDocumentData((prev) => ({
        ...prev,
        customerAccount: masterData.cust_acc,
        customerRef: masterData.accdesc,
        customerName: masterData.accdesc,
        paymentTerms: masterData.payment,
        salesPerson: masterData.sale_man,
        soNo: masterData.so_no,
        quotationNo: masterData.qtn_no,
        soDate: masterData.so_date,
        currency: masterData.fc,
        currencyRate: Number(masterData.rate) || 1,
        discountAmount: Number(masterData.disc_amt) || 0,
        areaCode: masterData.area_code,
        shipment: masterData.shipment,
      }));

      // Auto-fill items from transferred data with unique IDs for DataGrid
      if (transferredData.items && transferredData.items.length > 0) {
        const mappedItems = transferredData.items.map((item, index) => ({
          id: Date.now() + index,
          sino: index + 1,
          code: item.so_icode,
          description: item.idesc,
          qty: Number(item.qty) || 0,
          unit: item.unit || "PCS",
          unitPrice: Number(item.so_fccost) || 0,
          lineTotal: Number(item.Amount) || 0,
          vatPercent: Number(item["vat%"]) || 5,
          location: item.locn || "",
          discount: Number(item.discount) || 0,
          fraction: item.fraction || "1",
        }));
        setItems(mappedItems);
      }

      setFetchedSalesOrderData(masterData);
    }
  }, [transferredData]);

  // Populate supplier data when fetchedSalesOrderData changes
  useEffect(() => {
    if (fetchedSalesOrderData?.cust_acc) {
      setSupplierData({
        account: fetchedSalesOrderData.cust_acc,
        name: fetchedSalesOrderData.custref,
        tel: fetchedSalesOrderData.tel,
      });
    }
  }, [fetchedSalesOrderData]);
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
                    {/* <Tab label="Shipping" value="2" sx={{ padding: 0 }} /> */}
                    <Tab label="Timeline" value="2" sx={{ padding: 0 }} />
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
                  <WorkOrderGeneral
                    WorkOrderData={documentData}
                    setWorkOrderData={setDocumentData}
                  />
                </TabPanel>
                {/* <TabPanel value="2" sx={{ p: 0, paddingX: 0 }}>
                  Tab 2
                </TabPanel> */}
                <TabPanel value="2" sx={{ p: 1 }}>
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
          <WorkOrderTable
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
              // fetchDocumentDetail={fetchDocumentDetail}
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
    </div>
  );
};

export default WorkOrder;
