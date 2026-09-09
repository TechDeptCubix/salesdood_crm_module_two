import React, { useState } from "react";
import * as XLSX from "xlsx";

const ReportExcelButton = ({ filteredRows, reportTitle }) => {
  console.log("Filtered Rows coming>>>>>>>>>", filteredRows);
  const [loading, setLoading] = useState(false);

  const exportToExcel = () => {
    try {
      setLoading(true);

      if (!filteredRows || filteredRows.length === 0) return;

      // Dynamically detect all unique keys from the data
      const allKeys = [];
      const keysSet = new Set();
      filteredRows.forEach((row) => {
        Object.keys(row).forEach((key) => {
          if (!keysSet.has(key)) {
            keysSet.add(key);
            allKeys.push(key);
          }
        });
      });

      // Build data rows directly using detected keys
      const dataRows = filteredRows.map((row) => {
        const rowObj = {};
        allKeys.forEach((key) => {
          let value = row[key];
          // Clean up ISO date strings
          if (String(value).includes("T") && !isNaN(Date.parse(value))) {
            value = String(value).split("T")[0];
          }
          rowObj[key] = value ?? "";
        });
        return rowObj;
      });

      // Calculate grand totals for numeric columns
      const numericTotals = {};
      allKeys.forEach((key) => {
        const total = filteredRows.reduce(
          (sum, row) => sum + (Number(row[key]) || 0),
          0,
        );
        numericTotals[key] = total;
      });

      // Build the Grand Total row
      const totalsRow = {};
      allKeys.forEach((key, index) => {
        if (index === 0) {
          totalsRow[key] = "GRAND TOTAL";
        } else if (numericTotals[key] !== 0) {
          totalsRow[key] = numericTotals[key];
        } else {
          totalsRow[key] = "";
        }
      });

      // Append grand total row to the bottom
      dataRows.push(totalsRow);

      const worksheet = XLSX.utils.json_to_sheet(dataRows, { header: allKeys });
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Report");

      XLSX.writeFile(workbook, `${reportTitle}.xlsx`);
    } catch (err) {
      console.error("Excel export failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={exportToExcel}
      disabled={loading}
      className="flex items-center px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md text-sm font-medium transition duration-200"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth="1.8"
        stroke="currentColor"
        className="w-5 h-5 mr-1"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2m-4-4-4 4m0 0-4-4m4 4V4"
        />
      </svg>
      {loading ? "Exporting..." : "Export Excel"}
    </button>
  );
};

export default ReportExcelButton;
