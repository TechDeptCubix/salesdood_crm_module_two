import React, { useEffect, useState } from "react";
import { PDFViewer, PDFDownloadLink } from "@react-pdf/renderer";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useMediaQuery } from "@mui/material";
import { createTheme } from "@mui/material/styles";
import { BASE_URL, companyCode } from "../../databaseName";
import InvoiceDocument from "./JobCardDocument";
import JobCardDocument from "./JobCardDocument";
import axios from "axios";

const JobCardPreview = () => {
  const theme = createTheme({
    typography: {
      fontFamily: `"Manrope", sans-serif`,
    },
  });

  const { jno } = useParams();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [jobData, setJobData] = useState(null);
  const [jobDataItems, setJobDataItems] = useState(null);
  const [userName, setUserName] = useState("");
  const [userType, setUserType] = useState("");
  const [jobCardStatus, setJobCardStatus] = useState("");

  useEffect(() => {
    const currentUser = localStorage.getItem("currentUser");
    const userData = JSON.parse(currentUser);
    console.log("userData:", userData);
    const userTypeData = userData?.userDataLogin?.[0]?.accessgrp;
    setUserType(userTypeData);
    const userNameFromLocal = JSON.parse(currentUser)?.userName || "User Name";
    setUserName(userNameFromLocal);
    fetchCustomerAccount();
  }, []);

  const location = useLocation()

  useEffect(()=>{
    if(location){
      // console.log("Location in job print:",location.state?.item)
      console.log("Location in job print:",location?.state)
      setJobCardStatus(location.state?.item)
    }
  },[location])

  // const onBackClick = () => {
  //   navigate(`/dashboard`);
  // };

  // const jobStatus = formData?.STATUS;

  const onBackClick = () => {
    console.log("jobCardStatus in onbackclick:",jobCardStatus)
    let path = "";
    switch (jobData?.STATUS) {
      case "NEW":
        path = "open-jobcard-detail";
        break;

      case "In Progress":
        path = "wip-jobcard-detail";
        break;

      case "Ready":
        path = "vehicle-ready-detail";
        break;
    }

    navigate(`/${path}/${jno}`);
  };

  const fetchCustomerAccount = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}/EDIT_CALL?deptno=HO&JobNo=${jno}`,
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
  console.log("jobData.STATUS:", jobData?.STATUS);

  const invTotal = jobData?.inv_total ?? 0;
  const vatAmount = invTotal * 0.05;
  const totalInclVat = invTotal + vatAmount;

  // const formattedInvDate = new Date(jobData?.inv_ddate).toLocaleDateString("en-GB", {
  const formattedInvDate = new Date(jobData?.JOB_DATE).toLocaleDateString(
    "en-GB",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
    },
  );

  const invoiceData = {
    // number: "1010",
    customerName: jobData?.accdesc || "",
    customerNumber: jobData?.CustomerContactNumber || "",
    jobCardDate: formattedInvDate || "",
    Address: jobData?.Address || "",
    // vehicle: "Rox 1 hybrid 1010",
    vehicle: `${jobData?.MAKE || ""}  ${jobData?.MODEL || ""}`,
    regNo: `${jobData?.REGNO || ""}`,
    jobCard: jno || "",
    date: "10 April 2025--",
    trn: jobData?.trn || "",

    items:
      jobDataItems?.map((item, index) => ({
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
        <h2 className="text-xl font-semibold my-4">Job Card Print</h2>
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

      <div style={{ width: "100%", height: "830px", border: "1px solid #ccc" }}>
        <PDFViewer width="100%" height="100%">
          <JobCardDocument invoice={invoiceData} />
        </PDFViewer>
      </div>

      <div className="mt-4">
        <PDFDownloadLink
          document={<JobCardDocument invoice={invoiceData} />}
          fileName="invoice1010.pdf"
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          {({ loading }) => (loading ? "Loading..." : "Download Job Card")}
        </PDFDownloadLink>
      </div>
    </div>
  );
};

export default JobCardPreview;
