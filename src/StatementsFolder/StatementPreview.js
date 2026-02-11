import React from "react";
import { PDFViewer, PDFDownloadLink } from "@react-pdf/renderer";
import StatementDocument from "./StatementDocument";
import { useLocation, useNavigate } from "react-router-dom";
import * as XLSX from "xlsx"; // 1. Import XLSX

const StatementPreview = ({ statementDataFromAPI, handleCloseStatement }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const apiData = statementDataFromAPI?.apiData || [];
  console.log("Statement data", apiData);

  // 2. Define the Excel Export Function
  const exportToExcel = () => {
    if (apiData.length === 0) {
      alert("No data available to export");
      return;
    }

    // Create a new workbook and worksheet
    const worksheet = XLSX.utils.json_to_sheet(apiData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Statement");

    // Generate buffer and trigger download
    XLSX.writeFile(workbook, "statement_export.xlsx");
  };

  return (
    <div className="mx-4">
      <div className="flex justify-between items-center my-4">
        <h2 className="text-xl font-semibold">Statement Preview</h2>

        {/* Button Container */}
        <div className="flex gap-2">
          {/* 3. The Excel Button */}
          <button
            onClick={exportToExcel}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-1 rounded transition-colors"
          >
            Export to Excel
          </button>

          <button
            className="text-white px-4 py-1 rounded bg-gray-800 hover:bg-black transition-colors"
            onClick={handleCloseStatement}
          >
            Back
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center h-screen">
        <div className="w-full h-full border border-gray-300 mb-4">
          <PDFViewer width="100%" height="100%">
            <StatementDocument
              statementDataFromAPI={statementDataFromAPI}
              accountData={statementDataFromAPI}
            />
          </PDFViewer>
        </div>

        <div className="mt-4 mb-12">
          <PDFDownloadLink
            document={
              <StatementDocument statementDataFromAPI={statementDataFromAPI} />
            }
            fileName="statement.pdf"
            className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600"
          >
            {({ loading }) =>
              loading ? "Generating PDF..." : "Download PDF Statement"
            }
          </PDFDownloadLink>
        </div>
      </div>
    </div>
  );
};

export default StatementPreview;
