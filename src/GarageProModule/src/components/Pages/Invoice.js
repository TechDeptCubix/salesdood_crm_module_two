import React, { useEffect, useRef, useState } from "react";
import MenuItem from "@mui/material/MenuItem";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert";
import {
  Grid,
  Typography,
  Box,
  Divider,
  useMediaQuery,
  InputAdornment,
} from "@mui/material";
import { Add } from "@mui/icons-material";
import { Tooltip } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import InvoicePartsGrid from "./InvoicePartsGrid";
///////
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { TextField, IconButton, Tabs, Tab } from "@mui/material";
import axios from "axios";
import { BASE_URL, companyCode } from "../databaseName";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";

const Invoice = () => {
  const billToNameInputRef = useRef();

  const initialInvoiceData = {
    invoiceNumber: "003",
    customerName: "",
    customerContact: "",
    address: "",
    trn: "",
  };

  const [invoiceData, setInvoiceData] = useState(initialInvoiceData);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setInvoiceData((prev) => ({ ...prev, [name]: value }));
  };

  const [parts, setParts] = useState([
    { isHide: false, item: "", quantity: 1, discount: 0, price: "" },
  ]);
  const [partsTotal, setPartsTotal] = useState(0);
  const [jobData, setJobData] = useState(null);
  const [finalInvoiceNumber, setFinalInvoiceNumber] = useState("");
  const [vatAmount, setVatAmount] = useState("");
  const [billToName, setBillToName] = useState("");

  ///////////////////////////////////

  useEffect(() => {
    fetchCustomerAccount();
  }, []);

  const handleVatChange = (value) => {
    console.log("vat from child:", value);
    setVatAmount(value);
  };

  // useEffect(() => {
  //   const saved = localStorage.getItem("invoiceMap");
  //   if (saved) {
  //     const parsed = JSON.parse(saved);
  //     setInvoiceMap(parsed);

  //     const invoiceNumber = parsed?.[jno];
  //     console.log("invoiceNumber:", invoiceNumber);

  //     if (invoiceNumber) {
  //       console.log("Invoice number in edit invoice:", invoiceNumber);
  //       setFinalInvoiceNumber(invoiceNumber);
  //     }

  //     fetchCustomerAccount(invoiceNumber);
  //   } else {
  //     console.log("invoiceMap not found in localStorage");
  //     fetchCustomerAccount();
  //   }
  // }, []);

  // useEffect(() => {
  //   localStorage.setItem("invoiceMap", JSON.stringify(invoiceMap));
  // }, [invoiceMap]);

  useEffect(() => {
    if (jobData?.transactions) {
      const initialParts = jobData?.transactions.map((transaction) => ({
        isHidden: transaction.status == "1" ? true : false,
        item: transaction.matcode,
        description: transaction.remarks || "",
        category: transaction.categ || "",
        quantity: transaction.qty,
        price: transaction.price,
      }));
      setParts(initialParts);
    }
  }, [jobData]);

  const { jno } = useParams();

  const fetchCustomerAccount = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}/EDIT_CALL?deptno=HO&JobNo=${jno}`
      );

      const data = response.data;
      console.log("dataa:", data.jobs[0]);
      setJobData(data.jobs[0]);
      // setCustomerName(data.jobs[0]?.accdesc);
      // setCustomerAmount(data.jobs[0]?.adv_amount);
      // setCustomerInvoiceTotal(data.jobs[0]?.inv_total);
      // setCustomerAccount(data.jobs[0]?.account);
    } catch (error) {
      console.error("Error fetching job card in edit data:", error);
    }
  };

  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [invoiceResponseData, setInvoiceResponseData] = useState("");

  const [invoiceNumber, setInvoiceNumber] = useState(null);

  // Assuming this is your response message:
  // const invoiceResponseData = "Job invoice #1084 processed successfully";

  // Extract the number using RegExp

  const [tabData, setTabData] = useState({
    0: "Delivery details: Delivered within 7 business days.",
    1: "Payment terms: 50% advance, 50% upon delivery.",
    2: "Validity: Quotation valid for 30 days from issuance.",
    3: "Remarks: Please ensure all details are accurate before confirming.",
    4: "Terms: Standard terms and conditions apply.",
  });

  const handleTabChange = (e, tabIndex) => {
    setTabData((prev) => ({
      ...prev,
      [tabIndex]: e.target.value,
    }));
  };

  const theme = createTheme({
    typography: {
      fontFamily: `"Manrope", sans-serif`,
    },
  });

  const [showPDFDialogBox, setShowPDFDialogBox] = useState(false);
  const [invoiceMap, setInvoiceMap] = useState(null);
  const [selectedTab1, setSelectedTab1] = useState(0);
  const [selectedTab2, setSelectedTab2] = useState(0);
  const [vatValue, setVatValue] = useState("");
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [purchaseDate, setPurchaseDate] = useState(null);


  const handleTab1Change = (event, newValue) => {
    setSelectedTab1(newValue);
  };

  const handleTab2Change = (event, newValue) => {
    setSelectedTab2(newValue);
  };

  const navigate = useNavigate();
  const onBackClick = () => navigate(`/vehicle-ready-detail/${jno}`);

  const totalVatAmt = parts.reduce((sum, part) => {
    const qty = Number(part.quantity) || 0;
    const price = Number(part.price) || 0;
    return sum + qty * price * 0.05;
  }, 0);

  const totalNetAmt = parts.reduce((sum, part) => {
    const qty = Number(part.quantity) || 0;
    const price = Number(part.price) || 0;
    return sum + qty * price * 1.05;
  }, 0);

  const [amounts, setAmounts] = useState({
    totalPartsAmount: 0,
    discountAmount: 0,
    taxableAmount: 0,
    totalVATAmount: 0,
    totalNetAmount: 0,
  });

  // useEffect(()=>{
  //   handleAmountsChange()
  // },[amounts])

  const handleAmountsChange = ({
    totalPartsAmount,
    discountAmount,
    taxableAmount,
    totalVATAmount,
    totalNetAmount,
  }) => {
    console.log("Received from child:", {
      totalPartsAmount,
      discountAmount,
      taxableAmount,
      totalVATAmount,
      totalNetAmount,
    });

    setAmounts({
      totalPartsAmount,
      discountAmount,
      taxableAmount,
      totalVATAmount,
      totalNetAmount,
    });

    // You can now store these in state or pass to API
  };
  console.log("amounts while saving", amounts);

  const handleSaveInvoice = async () => {
    console.log("Saving invoice...");
    if (!jobData) return;
    const payload = {
      mode: "NEW",
      account: jobData.account || "",
      address1: "",
      address2: jobData.Address || "",
      address3: jobData.Street || "",
      phone: jobData.CustomerContactNumber || "",
      hasWhatsapp: "",
      hasAdditionalWhatsapp: "",
      fax: "",
      address4: "",
      msg: billToName || "",
      // ref: jobData.reference || "",
      Ref: jobData.reference || "",
      sub: "",
      // trDate: purchaseDate || "",
      // trDate: purchaseDate ? purchaseDate.format("YYYY-MM-DD") : "",
      trDate: purchaseDate ? dayjs(purchaseDate).format("YYYY-MM-DD") : "",
      date: "2025-05-14",
      remark: "",
      email: jobData.Email || "",
      country: jobData.CountryCode || "",
      salesman: "",
      deptCode: "HO",
      areaCode: jobData.PostalCode || "",
      street: jobData.Street || "",
      additionalStreet: jobData.AdditionalStreet || "",
      buildingNo: jobData.BuildingNo || "",
      additionalNo: jobData.AdditionalNo || "",
      city: jobData.City || "",
      state: jobData.Province_State || "",
      countryCode: jobData.CountryCode || "",
      district: jobData.District_Neighbourhood || "",
      occupation: jobData.Occupation || "",
      organisation: jobData.Organisation || "",
      message1: "",
      customerGrp: "",
      customerTag: "",
      additionalInfo: "",
      b2B: jobData.B2B || "",
      custConsent: jobData.CustomerConsent || "",
      accDesc: jobData.accdesc || "",
      accType: "",
      currency: "",
      trn: jobData.trn || "",
      terms: "",
      crLimit: 0,
      dueDays: 0,
      crMethod: "",
      grade: "",
      active: "",
      plateNo: jobData.REGNO || "",
      vinNo: jobData.Vin_NO || "",
      chassisNo: jobData.CHASSIS || "",
      model: jobData.MODEL || "",
      make: jobData.MAKE || "",
      year: jobData.YEAR || "",
      noCylinder: jobData.No_Cylinder || "",
      engCapacity: jobData.Eng_Capacity || "",
      color: jobData.VehicleColor || "",
      engineNumber: jobData.Engine_Number || "",
      insuranceProvider: jobData.InsuranceProvider || "",
      taxNo: jobData.InsurerTaxNo || "",
      insuranceAddr: jobData.InsurerAddress || "",
      // purchaseDate: jobData.Purchase_Date
      //   ? new Date(jobData.Purchase_Date).toISOString().slice(0, 10)
      //   : "",
      purchaseDate: jobData.Purchase_Date
        ? new Date(jobData.Purchase_Date).toISOString().slice(0, 10)
        : null,
      registrationCertificate: "",
      policyNumber: jobData.PolicyNumber || "",
      // insuranceExpiryDate: jobData.InsuranceExpiryDate
      //   ? new Date(jobData.InsuranceExpiryDate).toISOString().slice(0, 10)
      //   : "",
      insuranceExpiryDate: jobData.InsuranceExpiryDate
        ? new Date(jobData.InsuranceExpiryDate).toISOString().slice(0, 10)
        : null,
      insuranceDocument: "",
      // jno: jobData.LPO_NO || "",
      jno: jobData.jno || "",
      // invTotal: totalNetAmt || 0,
      invTotal: amounts.totalNetAmount || 0,
      advAmount: 0,
      disc_amt: amounts.discountAmount || 0,
      odometer: jobData.Odometer || "",
      fuelLevel: jobData.FuelLevel || "",
      // openBal: totalVatAmt || 0,
      openBal: vatAmount || 0,

      jobDetails: parts.map((part) => ({
        slno: "",
        matCode: part.item || "",
        matName: part.description || "",
        categ: part.category || "",
        qty: Number(part.quantity) || 0,
        price: Number(part.price) || 0,
        amt:
          Number(part.quantity) * Number(part.price) - Number(part.discount) ||
          0,
        vatAmt:
          (Number(part.quantity) * Number(part.price) - Number(part.discount)) *
            0.05 || 0,
        // netAmt: (Number(part.quantity) * Number(part.price))+((Number(part.quantity) * Number(part.price) - Number(part.discount)  )* 0.05 ) || 0,
        netAmt:
          Number(part.quantity) * Number(part.price) -
            Number(part.discount) +
            (Number(part.quantity) * Number(part.price) -
              Number(part.discount)) *
              0.05 || 0,
        remarks: part.description || "",
        isHide: (part.isHidden && "1") || "0",
        ldiscAmt: Number(part.discount) || 0,
        ldiscperc: 0,
      })),
    };

    const payloadString = JSON.stringify(payload);

    try {
      const response = await axios.post(
        `${BASE_URL}/save-invoice?CmpCode=${companyCode}`,
        payloadString,
        { headers: { "Content-Type": "application/json" } }
      );
      console.log("Invoice saved successfully", response.data);
      setInvoiceResponseData(response.data);

      const saveInvoiceResponse = response.data.message;
      const match = saveInvoiceResponse.match(/#(\d+)/);

      if (match && match[1]) {
        setInvoiceNumber(match[1]);
      }

      // const jobNumber = jobData.LPO_NO;
      // const extractedInvoiceNum =
      //   response.data.message.match(/#(\d+)/)?.[1] || "Not found";

      // Persist to localStorage
      // Get current map from localStorage (or initialize an empty object)
      //   if (jobNumber && extractedInvoiceNum) {
      //   const storedMap = JSON.parse(localStorage.getItem("invoiceMap")) || {};
      //   // Update the map with the new jobNumber: invoiceNum pair
      //   const updatedMap = {
      //     ...storedMap,
      //     [jobNumber]: extractedInvoiceNum,
      //   };
      //   // Update state
      //   setInvoiceMap(updatedMap);
      //   localStorage.setItem("invoiceMap", JSON.stringify(updatedMap));
      //   console.log("Updated invoiceMap:", updatedMap);
      // }

      // localStorage.setItem((prev)=>{

      // })

      setShowPDFDialogBox(true);
    } catch (error) {
      console.error("Error saving invoice", error);
      alert("Failed to save invoice. Please try again.");
    }
  };

  useEffect(() => {
    if (jobData?.inv_ddate && !jobData.inv_ddate.startsWith("1900")) {
      setPurchaseDate(dayjs(jobData.inv_ddate));
    } else {
      setPurchaseDate(dayjs()); // default today
    }
  }, [jobData?.inv_ddate]);

  const invoiceDateString = purchaseDate
    ? purchaseDate?.format("YYYY-MM-DD")
    : "";

  const invoiceDateError =
    !invoiceDateString || invoiceDateString.startsWith("1900")
      ? "Please select a valid invoice date"
      : "";

  const billToError = !billToName ? "Please enter Bill To name" : "";

  const tooltipMessage = invoiceDateError || billToError;

  const isValidInvoiceDate = billToName !== "";

  const navigateToInvoice = () => {
    navigate(`/vehicle-ready-detail/${jno}/download-invoice/${invoiceNumber}`);
    // navigate(`${jno}/download-invoice/${invoiceNumber}`);
  };

  const [invoiceDateTouched, setinvoiceDateTouched] = useState(false);

  useEffect(() => {
    if (jobData?.accdesc) {
      setBillToName(jobData?.accdesc);
    }
  }, [jobData?.accdesc]);

  return (
    <>
      <ThemeProvider theme={theme}>
        <div
          id="quotation-content"
          className=" quotation-container    px-4 mb-4 rounded-md  max-h-[100vh] overflow-y-auto scrollbar-thin"
        >
          {showPDFDialogBox && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
              <div className="bg-white p-4 rounded-lg shadow-lg max-w-md w-full mx-4">
                <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
                  {invoiceResponseData.message}
                </h2>
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={navigateToInvoice}
                    className="px-4 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    View Invoice
                  </button>
                  <button
                    onClick={() => setShowPDFDialogBox(false)}
                    className="px-4 py-2 rounded-lg bg-gray-500 text-white hover:bg-gray-600 transition duration-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between items-center">
            <h2 className="text-3xl font-bold text-gray-800 my-3 py-2 ">
              {/* <span className="relative"> */}
              Invoice
              {/* <span className="absolute bottom-0 left-0 w-full h-1 bg-blue-500 rounded-full"></span> */}
              {/* </span> */}
            </h2>

            <div className="flex justify-center items-center">
              <button
                onClick={onBackClick}
                className={`
    flex items-center justify-center ml-2 
    border border-gray-200 dark:border-gray-600
    bg-white dark:bg-gray-800
    text-gray-700 dark:text-gray-200
    hover:bg-gray-50 dark:hover:bg-gray-700
    px-3 py-1.5 rounded-lg
    transition-all duration-200 ease-in-out
    shadow-sm hover:shadow-md
    active:scale-95
    group
    ${isMobile ? "text-sm" : "text-base"}
  `}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-1.5 group-hover:-translate-x-0.5 transition-transform duration-200"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
                {!isMobile && (
                  <span className="font-medium tracking-wide">Back</span>
                )}
              </button>
            </div>
          </div>

          <div className="space-y-6">
            {/* Tab Header */}
            <div className="flex justify-between items-center ">
              <div className="w-full flex justify-between items-center">
                <Tabs
                  value={selectedTab1}
                  onChange={handleTab1Change}
                  className="min-h-[48px]"
                  classes={{
                    indicator: "bg-blue-500 h-[3px]",
                  }}
                >
                  <Tab
                    label={
                      <span
                        className={`text-sm font-medium px-4 py-2 ${
                          selectedTab1 === 0 ? "text-blue-600" : "text-gray-500"
                        }`}
                      >
                        Customer Details
                      </span>
                    }
                    className="min-h-[48px] min-w-0"
                  />
                  <Tab
                    label={
                      <span
                        className={`text-sm font-medium px-4 py-2 ${
                          selectedTab1 === 1 ? "text-blue-600" : "text-gray-500"
                        }`}
                      >
                        Vehicle Details
                      </span>
                    }
                    className="min-h-[48px] min-w-0"
                  />
                </Tabs>
                <h2 className="text-md font-normal text-gray-800 ">
                  {/* Job No:{jobData?.LPO_NO} */}
                  Job No:{jobData?.jno}
                </h2>
              </div>
            </div>

            {/* Tab Content */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              {selectedTab1 === 0 && (
                <div className="p-3 space-y-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    Customer Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-gray-500">
                        Customer Name
                      </p>
                      <p className="text-base font-medium text-gray-800">
                        {jobData?.accdesc}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-gray-500">
                        Phone Number
                      </p>
                      <p className="text-base font-medium text-gray-800">
                        {jobData?.CustomerContactNumber}
                      </p>
                    </div>
                    <div className="space-y-1">
                      {/* <p className="text-xs font-medium text-gray-500">
                        Bill To
                      </p> */}
                      <TextField
                        ref={billToNameInputRef}
                        label="Bill To Name"
                        name="billToName"
                        required
                        error={!billToName}
                        variant="standard"
                        value={billToName}
                        onChange={(e) => {
                          setBillToName(e.target.value);
                        }}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <PersonIcon
                                style={{
                                  color: !billToName ? "red" : "inherit",
                                }}
                              />
                            </InputAdornment>
                          ),
                        }}
                      />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-gray-500">
                        Account Number
                      </p>
                      <p className="text-base font-medium text-gray-800">
                        {jobData?.account}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-gray-500">
                        TRN Number
                      </p>
                      <p className="text-base font-medium text-gray-800">
                        {jobData?.trn}
                      </p>
                    </div>

                    <div className="flex flex-col w-full max-w-[200px]">
                      <label className="text-sm text-gray-600 mb-1">
                        Invoice Date
                      </label>
                      <input
                        type="date"
                        name="purchaseDate"
                        value={
                          purchaseDate
                            ? dayjs(purchaseDate).format("YYYY-MM-DD")
                            : ""
                        }
                        onChange={(e) => {
                          setinvoiceDateTouched(true);
                          setPurchaseDate(e.target.value || "");
                        }}
                        className={`w-full border-b bg-transparent outline-none py-2 text-sm ${
                          invoiceDateTouched &&
                          (!purchaseDate ||
                            (typeof purchaseDate === "string" &&
                              purchaseDate.startsWith("1900")))
                            ? "border-red-500 focus:border-red-500"
                            : "border-gray-400 focus:border-blue-500"
                        }`}
                      />
                      {invoiceDateTouched &&
                        (!purchaseDate ||
                          (typeof purchaseDate === "string" &&
                            purchaseDate.startsWith("1900"))) && (
                          <span className="text-red-500 text-xs mt-1">
                            Invoice date is required
                          </span>
                        )}
                    </div>
                  </div>
                </div>
              )}

              {selectedTab1 === 1 && (
                <div className="p-3 space-y-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    Vehicle Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-gray-500">
                        Plate Number
                      </p>
                      <p className="text-base font-medium text-gray-800">
                        {jobData?.REGNO}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-gray-500">Make</p>
                      <p className="text-base font-medium text-gray-800">
                        {jobData?.MAKE}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-gray-500">Model</p>
                      <p className="text-base font-medium text-gray-800">
                        {jobData?.MODEL}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="py-2 my-2">
            <InvoicePartsGrid
              parts={parts}
              setParts={setParts}
              setPartsTotal={setPartsTotal}
              onAmountsChange={handleAmountsChange}
              onVatChange={handleVatChange}
            />
          </div>

          <Box className="flex justify-between items-center gap-4">
            <div>
              <Tabs
                value={selectedTab2}
                onChange={handleTab2Change}
                textColor="primary"
                indicatorColor="primary"
              >
                <Tab label="Delivery" />
                <Tab label="Payment" />
                <Tab label="Validity" />
                <Tab label="Remarks" />
                <Tab label="Terms" />
              </Tabs>
            </div>
          </Box>
          <Box
            sx={{
              p: 2,
              mt: 2,
              border: "1px solid #ccc",
              borderRadius: "4px",
              backgroundColor: "#fff",
            }}
          >
            {selectedTab2 === 0 && (
              <div>Delivery details: Delivered within 7 business days.</div>
            )}
            {selectedTab2 === 1 && (
              <div>Payment terms: 50% advance, 50% upon delivery.</div>
            )}
            {selectedTab2 === 2 && (
              <div>Validity: Quotation valid for 30 days from issuance.</div>
            )}
            {selectedTab2 === 3 && (
              <div>
                Remarks: Please ensure all details are accurate before
                confirming.
              </div>
            )}
            {selectedTab2 === 4 && (
              <div>Terms: Standard terms and conditions apply.</div>
            )}
          </Box>

          <div className="p-6 my-6 flex justify-center items-center ">
            <Tooltip
              title={tooltipMessage}
              disableHoverListener={isValidInvoiceDate}
              arrow
            >
              <span>
                <button
                  disabled={!isValidInvoiceDate}
                  onClick={handleSaveInvoice}
                  className={`px-4 py-2 rounded-md w-[200px] text-white bg-black hover:bg-gray-800 transition ${
                    !isValidInvoiceDate
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-black hover:bg-gray-800"
                  }`}
                >
                  Save Invoice
                </button>
              </span>
            </Tooltip>
          </div>
        </div>
      </ThemeProvider>
    </>
  );
};

export default Invoice;
