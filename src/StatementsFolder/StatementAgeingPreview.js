import React from "react";
import { PDFViewer, PDFDownloadLink } from "@react-pdf/renderer";
import StatementDocument from "./StatementDocument";
import { useLocation, useNavigate } from "react-router-dom";
import StatementAgeingDocument from "./StatementAgeingDocument";
import * as XLSX from "xlsx";
import { getAgeingLabels } from "./ageingLabels";

const StatementAgeingPreview = ({
  statementDataFromAPI,
  handleCloseStatement,
}) => {
  const location = useLocation();
  // const statementDataFromAPI = location.state?.statementData || [];
  console.log(
    "statementDataFromAPI in Ageing preview print:",
    statementDataFromAPI,
  );
  const limitedData = statementDataFromAPI?.apiData?.slice(0, 1000) || [];
  console.log("limitedData in ageing preview:", limitedData);

  const data = Array.isArray(limitedData) ? limitedData : [];
  console.log("data in ageing document:", data);
  const totalP1 = data.reduce((sum, item) => {
    return sum + Number(item?.P1 || 0);
  }, 0);
  const totalP2 = data.reduce((sum, item) => {
    return sum + Number(item?.P2 || 0);
  }, 0);
  const totalP3 = data.reduce((sum, item) => {
    return sum + Number(item?.P3 || 0);
  }, 0);
  const totalP4 = data.reduce((sum, item) => {
    return sum + Number(item?.P4 || 0);
  }, 0);
  const totalP5 = data.reduce((sum, item) => {
    return sum + Number(item?.P5 || 0);
  }, 0);
  const totalP6 = data.reduce((sum, item) => {
    return sum + Number(item?.P6 || 0);
  }, 0);
  const totalAmount = data.reduce((sum, item) => {
    return sum + Number(item?.AMOUNT || 0);
  }, 0);

  console.log("totalAmount::", totalAmount);
  console.log("P1::", totalP1);
  console.log("P2::", totalP2);
  console.log("P3::", totalP3);
  console.log("P4::", totalP4);
  console.log("P5::", totalP5);
  console.log("P6::", totalP6);

  const today = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

 

  const navigate = useNavigate();

  const onBack = () => {
    navigate("/statements");
  };


    const apiData = statementDataFromAPI?.apiData || [];
  console.log("Ageing Statement data from preview", apiData);

    const exportToExcel = () => {
      if (apiData.length === 0) {
        alert("No data available to export");
        return;
      }
  
      const intervals = statementDataFromAPI?.intervals;
      const labels = getAgeingLabels(intervals);
      // Map API keys to PDF display headers
      const columnMapping = [
        { key: "ACCOUNT", label: "Account" },
        { key: "NAME", label: "Name" },
        { key: "Contact_Info", label: "Contact" },
        { key: "P1", label: labels[0] },
        { key: "P2", label: labels[1] },
        { key: "P3", label: labels[2] },
        { key: "P4", label: labels[3] },
        { key: "P5", label: labels[4] },
        { key: "P6", label: labels[5] },
        { key: "AMOUNT", label: "Amount" },
      ];

      const headers = columnMapping.map((col) => col.label);

      // Build data rows with display headers
      const dataRows = apiData.map((row) =>
        columnMapping.reduce((acc, col) => {
          acc[col.label] = row[col.key] ?? "";
          return acc;
        }, {}),
      );

      // Build grand total row
      const totalsRow = columnMapping.reduce((acc, col, index) => {
        if (index === 0) {
          acc[col.label] = "Total";
        } else if (["P1", "P2", "P3", "P4", "P5", "P6", "AMOUNT"].includes(col.key)) {
          acc[col.label] = Number(
            apiData.reduce((sum, item) => sum + (Number(item[col.key]) || 0), 0),
          ).toFixed(2);
        } else {
          acc[col.label] = "";
        }
        return acc;
      }, {});

      dataRows.push(totalsRow);

      // Create a new workbook and worksheet
      const worksheet = XLSX.utils.json_to_sheet(dataRows, { header: headers });
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Statement");
  
      // Generate buffer and trigger download
      XLSX.writeFile(workbook, "statement_export.xlsx");
    };

  return (
    <div className="mx-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold my-4">Statement Ageing Preview</h2>
        <div className="flex gap-2">

        <button
            onClick={exportToExcel}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-1 rounded transition-colors"
          >
            Export to Excel
          </button>
        <button
          className="text-white px-2 py-1 rounded  bg-gray-800 hover:bg-black "
          // onClick={onBack}
          onClick={handleCloseStatement}
        >
          Back
        </button>
        </div>
 
      </div>

      <div className="flex flex-col items-center h-screen">
        {/* PDF Viewer */}
        <div className="w-full h-screen border border-gray-300 mb-4">
          <PDFViewer width="100%" height="100%">
            <StatementAgeingDocument
              statementDataFromAPI={data}
              todayDate={today}
              totalAmount={totalAmount}
              totalP1={totalP1}
              totalP2={totalP2}
              totalP3={totalP3}
              totalP4={totalP4}
              totalP5={totalP5}
              totalP6={totalP6}
              intervals={statementDataFromAPI?.intervals}
              // statement={statementData}
              // accountData={statementDataFromAPI}
            />
          </PDFViewer>
        </div>

        {/* Download Button */}
        <div className="mt-4 mb-6">
          <PDFDownloadLink
            document={
              <StatementAgeingDocument
                statementDataFromAPI={data}
                todayDate={today}
                totalAmount={totalAmount}
                totalP1={totalP1}
                totalP2={totalP2}
                totalP3={totalP3}
                totalP4={totalP4}
                totalP5={totalP5}
                totalP6={totalP6}
                intervals={statementDataFromAPI?.intervals}

                // statement={statementData}
              />
            }
            fileName="statement.pdf"
            className="bg-blue-500 text-white px-4 py-2 rounded"
          >
            {({ loading }) => (loading ? "Loading..." : "Download Statement")}
          </PDFDownloadLink>
        </div>
      </div>
    </div>
  );
};

export default StatementAgeingPreview;
