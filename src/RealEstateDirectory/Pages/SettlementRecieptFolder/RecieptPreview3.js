import React, { useEffect, useState } from "react";
import { PDFViewer, PDFDownloadLink } from "@react-pdf/renderer";
import { useLocation, useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import axios from "axios";
import RecieptDocument from "./RecieptDocument";

const RecieptPreview3 = () => {
  // const COMPANY_CODE = localStorage.getItem("companyCode");
  const navigate = useNavigate();
  const location = useLocation();

  const [receiptData, setReceiptData] = useState([]);
  const DEPARTMENT =
    localStorage.getItem("currentSelectedDepartment") || "MAIN";
  const COMPANY_CODE = localStorage.getItem("companyCode") || "-";
  useEffect(() => {
    fetchRecieptReport();
  }, []);

  const fetchRecieptReport = async () => {
    try {
      const apiPaths = JSON.parse(localStorage.getItem("apiPaths")) || [];
      if (!apiPaths[0]) return;

      const apiUrl = `${apiPaths[0].API_CONFIG}/api/CRMReportGenerator/${COMPANY_CODE}/RCPT_PRINT/2/${DEPARTMENT}/RV-C/-/-/-/-`;
      const res = await axios.get(apiUrl);

      setReceiptData(res.data || []);
    } catch (err) {
      console.error("Receipt fetch failed", err);
      setReceiptData([]);
    }
  };

  return (
    <div className="mx-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl my-4">Receipt Print Preview</h2>

        <button
          onClick={() => navigate("/reciept")}
          className="bg-gray-600 text-white px-4 py-1 rounded flex items-center gap-2"
        >
          <FaArrowLeft /> Back
        </button>
      </div>

      <div className="w-full h-[85vh] border">
        <PDFViewer width="100%" height="100%">
          <RecieptDocument receipt={receiptData} />
        </PDFViewer>
      </div>

      <div className="mt-4">
        <PDFDownloadLink
          document={<RecieptDocument receipt={receiptData} />}
          fileName="receipt.pdf"
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          {({ loading }) => (loading ? "Preparing..." : "Download Receipt")}
        </PDFDownloadLink>
      </div>
    </div>
  );
};

export default RecieptPreview3;
