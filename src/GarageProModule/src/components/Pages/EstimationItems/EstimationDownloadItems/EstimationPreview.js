import React, { useEffect, useState } from "react";
import { PDFViewer, PDFDownloadLink } from "@react-pdf/renderer";
import { useNavigate, useParams } from "react-router-dom";
import { useMediaQuery } from "@mui/material";
import { createTheme } from "@mui/material/styles";
import axios from "axios";
import EstimationDocument from "./EstimationDocument";
import { BASE_URL, companyCode } from "../../../databaseName";

const EstimationPreview = () => {
  const theme = createTheme({
    typography: {
      fontFamily: `"Manrope", sans-serif`,
    },
  });

  const { jno, estno } = useParams();
  console.log("jno:", jno);
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const onBackClick = () => navigate(`/estimationDashboard`);
  const [jobData, setJobData] = useState(null);
  const [jobDataItems, setJobDataItems] = useState(null);
  const jobNumber = estno || jno;

  useEffect(() => {
    if (jobNumber) {
      fetchCustomerAccount();
    }
  }, [jobNumber]);

  const fetchCustomerAccount = async () => {
    try {
      const response = await axios.get(
        // `${BASE_URL}/api/JobCard/${companyCode}/EDIT_CALL_ENQ?deptno=HO&JobNo=${jno}`
        `${BASE_URL}/api/JobCard/${companyCode}/EDIT_CALL_EST?deptno=HO&JobNo=${jobNumber}`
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

  const invTotal = jobData?.inv_total ?? 0;
  const vatAmount = invTotal * 0.05;
  const totalInclVat = invTotal + vatAmount;
  // const formattedInvDate = new Date(jobData?.inv_ddate).toLocaleDateString("en-GB", {
  const formattedInvDate = new Date(jobData?.Purchase_Date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const invoiceData = {
    customerName: jobData?.accdesc || "",
    customerNumber: jobData?.CustomerContactNumber || "",
    Address: jobData?.Address || "",
    vehicle: `${jobData?.MAKE || ""}  ${jobData?.MODEL || ""}`,
    regNo: `${jobData?.REGNO || ""}`,
    jobCard: jobNumber || "",
    estimationDate: formattedInvDate || "",
    date: "10 April 2025--",
    trn: jobData?.trn || "",

    items:
      jobDataItems
        ?.filter((item) => item.status !== "1")
        .map((item, index) => ({
          desc: item.remarks || "",
          qty: item.qty || 0,
          vat: item.qty && item.price ? item.qty * item.price * 0.05 : "",
          total: item.qty && item.price ? item.qty * item.price : "",
          // rate: "10200.00 --",
          rate: item.price,
          // discount: "2581.00 --",
        })) || [],
    discount: "2581.00--",
    totalExclVat: invTotal.toFixed(2),
    vat: vatAmount.toFixed(2),
    totalInclVat: totalInclVat.toFixed(2),
  };

  return (
    <div className="flex flex-col items-center min-h-screen">
      <div className="flex justify-between items-center  w-full px-4">
        <h2 className="text-xl font-semibold my-4">Estimation Print</h2>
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

      <div style={{ width: "100%", height: "810px", border: "1px solid #ccc" }}>
        <PDFViewer width="100%" height="100%">
          <EstimationDocument invoice={invoiceData} />
        </PDFViewer>
      </div>

      <div className="mt-4">
        <PDFDownloadLink
          document={<EstimationDocument invoice={invoiceData} />}
          fileName="invoice1010.pdf"
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          {({ loading }) => (loading ? "Loading..." : "Download Estimation")}
        </PDFDownloadLink>
      </div>
    </div>
  );
};

export default EstimationPreview;
