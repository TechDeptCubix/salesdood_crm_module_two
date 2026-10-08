import React, { useEffect, useState } from "react";
import { PDFViewer, PDFDownloadLink } from "@react-pdf/renderer";
import InvoiceDocument from "./InvoiceDocument";
import { useNavigate, useParams } from "react-router-dom";
import { useMediaQuery } from "@mui/material";
import { createTheme } from "@mui/material/styles";
import axios from "axios";
import { BASE_URL, companyCode } from "../../databaseName";

const InvoicePreview = () => {
  const theme = createTheme({
    typography: {
      fontFamily: `"Manrope", sans-serif`,
    },
  });

  const { jno, invoiceNumber } = useParams();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const onBackClick = () => navigate(`/vehicle-ready-detail/${jno}`);
  const [jobData, setJobData] = useState(null);
  const [jobDataItems, setJobDataItems] = useState(null);

  useEffect(() => {
    fetchCustomerAccount();
  }, []);

  const fetchCustomerAccount = async () => {
    try {
      const response = await axios.get(
        // `${BASE_URL}/api/JobCard/${companyCode}/EDIT_CALL?deptno=HO&JobNo=${jno}`
        `${BASE_URL}/api/JobCard/${companyCode}/EDIT_INVOICE?deptno=HO&JobNo=${invoiceNumber}`,
      );

      const data = response.data;
      console.log("dataa:", data.jobs[0]);
      setJobData(data.jobs[0]);
      setJobDataItems(data.jobs[0]?.transactions);
    } catch (error) {
      console.error("Error fetching job card in edit data:", error);
    }
  };

  console.log("jobData:", jobData);

  // const vatAmount = invTotal * 0.05;
  // const formattedInvDate = new Date("2025-06-20T16:46:00").toLocaleDateString("en-GB", {
  const formattedInvDate = new Date(jobData?.inv_ddate).toLocaleDateString(
    "en-GB",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
    },
  );

  // Calculate total excluding VAT from jobDataItems first
  const discountAmount = jobData?.disamt ?? 0;

  const totalExclVat =
    jobDataItems
      ?.filter((item) => item.status !== "1")
      .reduce((sum, item) => sum + (item.qty * item.price || 0), 0) || 0;
  const discountedAmount = totalExclVat - discountAmount;

  const vatAmount = discountedAmount * 0.05;
  // const invTotal = jobData?.inv_total ?? 0;
  const taxableAmount = totalExclVat - discountAmount;
  const invTotal = totalExclVat - discountAmount + vatAmount;
  const totalInclVat = invTotal;

  // Calculate VAT amount (5%)
  // const vatAmount = totalExclVat * 0.05;

  // Calculate total including VAT
  // const totalInclVat = totalExclVat + vatAmount;

const invoiceData = {
  invoiceNumber: jobData?.INV_NO || "",
  invoiceDate: formattedInvDate || "",
  customerName: jobData?.BIN || jobData?.accdesc ,
  customerNumber: jobData?.CustomerContactNumber || "",
  trn: jobData?.trn || "",
  vehicle: `${jobData?.MAKE || ""}  ${jobData?.MODEL || ""}`,
  regNo: `${jobData?.REGNO || ""}`,
  jobCard: jno || "",
  date: "10 April 2025--",
  trn: jobData?.trn || "",

    items:
      jobDataItems
        ?.filter((item) => item.status !== "1")
        .map((item) => ({
          desc: item.descr || "",
          qty: item.qty || 0,
          rate: item.price,
          ldiscAmt: item.ldiscAmt,
          vatamt: item.vatamt,
          netamt: item.netamt,
          vat:
            item.qty && item.price
              ? (item.qty * item.price * 0.05).toFixed(2)
              : "0.00",
          total:
            item.qty && item.price
              ? (item.qty * item.price + item.qty * item.price * 0.05).toFixed(
                  2,
                )
              : "0.00",
        })) || [],

    discountAmount: discountAmount.toFixed(2),

    totalExclVat: totalExclVat.toFixed(2),
    taxableAmount: taxableAmount.toFixed(2),
    vat: vatAmount.toFixed(2),
    totalInclVat: totalInclVat.toFixed(2),
  };

  return (
    <div className="flex flex-col items-center h-screen">
      <div className="flex justify-between items-center   w-full px-4">
        <h2 className="text-xl font-semibold my-4">Invoice Preview</h2>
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
          {!isMobile && <span className="font-medium tracking-wide">Back</span>}
        </button>
      </div>
      {jobData && jobDataItems ? (
        <div className="w-full h-screen border border-gray-300 mb-4">
          <PDFViewer width="100%" height="100%">
            <InvoiceDocument invoice={invoiceData} />
          </PDFViewer>
        </div>
      ) : (
        <p>Loading Invoice...</p>
      )}
      <div className="mt-4 mb-6">
        <PDFDownloadLink
          document={<InvoiceDocument invoice={invoiceData} />}
          fileName="invoice1010.pdf"
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          {({ loading }) => (loading ? "Loading..." : "Download Invoice")}
        </PDFDownloadLink>
      </div>
    </div>
  );
};

export default InvoicePreview;
