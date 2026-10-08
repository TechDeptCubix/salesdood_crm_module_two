import * as XLSX from "xlsx";

/**
 * Utility function to export Trial Balance and financial data to Excel
 *
 * @param {Array} data - Array of row data objects from the API
 * @param {Array} columns - Table column configurations
 * @param {Array|null} groupKeys - Array of keys to group by (pass null or [] to disable subtotal groups)
 * @param {Array} valueKeys - Keys to sum up for subtotals / grand total
 * @param {boolean} deriveFromBalance - Optional toggle for balance logic
 * @param {string} fileName - Name of the downloaded file
 * @param {string} sheetName - Excel sheet name
 * @param {number} decimals - Number of decimal places for totals (default: 2)
 */
export const exportTrialBalanceToExcel = ({
  data = [],
  columns = [],
  groupKeys = null,
  valueKeys = ["OPENBAL", "DEBIT", "CREDIT", "BALANCE"],
  deriveFromBalance = false,
  fileName = "TrialBalanceReport",
  sheetName = "Trial Balance",
  decimals = 2,
}) => {
  if (!data || data.length === 0) {
    alert("No data available to export.");
    return;
  }

  // Safe check for groupKeys to avoid length check errors
  const hasGrouping = Array.isArray(groupKeys) && groupKeys.length > 0;

  // Helpers to resolve column keys and display headers
  const getColKey = (col) => col.column_key_from_api || col.key || col.accessor;
  const getColHeader = (col) =>
    col.column_name || col.header_name || col.label || getColKey(col);

  // Filter columns to export
  const activeColumns = (columns || []).filter((col) => Boolean(getColKey(col)));

  const exportRows = [];

  // Helper to generate total/subtotal object with proper decimal rounding
  const createTotalRow = (label, rowsToCalculate, isGrandTotal = false) => {
    const totalRow = {};

    // First calculate raw sums for all valueKeys
    const totalsMap = {};
    valueKeys.forEach((key) => {
      const rawSum = rowsToCalculate.reduce(
        (sum, r) => sum + (Number(r[key]) || 0),
        0
      );
      totalsMap[key] = Number(rawSum.toFixed(decimals));
    });

    // Apply net position calculation only for Grand Total if DEBIT and CREDIT both exist
    if (isGrandTotal && valueKeys.includes("DEBIT") && valueKeys.includes("CREDIT")) {
      const rawDebitSum = totalsMap["DEBIT"] || 0;
      const rawCreditSum = totalsMap["CREDIT"] || 0;
      const netBalance = rawDebitSum - rawCreditSum;

      if (netBalance > 0) {
        // Positive net balance -> Show in DEBIT
        totalsMap["DEBIT"] = Number(netBalance.toFixed(decimals));
        totalsMap["CREDIT"] = "";
      } else if (netBalance < 0) {
        // Negative net balance -> Show in CREDIT
        totalsMap["DEBIT"] = "";
        totalsMap["CREDIT"] = Number(Math.abs(netBalance).toFixed(decimals));
      } else {
        totalsMap["DEBIT"] = "";
        totalsMap["CREDIT"] = "";
      }
    }

    // Build row output according to column key positions
    activeColumns.forEach((col, index) => {
      const key = getColKey(col);
      if (index === 0) {
        totalRow[key] = label;
      } else if (valueKeys.includes(key)) {
        totalRow[key] = totalsMap[key] ?? "";
      } else {
        totalRow[key] = "";
      }
    });

    return totalRow;
  };

  if (hasGrouping) {
    // --- GROUPED WITH SUB-TOTALS ---
    const primaryGroupKey = groupKeys[0];
    const groupedData = data.reduce((acc, row) => {
      const groupVal = row[primaryGroupKey] || "Other";
      if (!acc[groupVal]) acc[groupVal] = [];
      acc[groupVal].push(row);
      return acc;
    }, {});

    Object.keys(groupedData).forEach((groupName) => {
      const groupRows = groupedData[groupName];

      // Add data rows for group
      groupRows.forEach((row) => {
        const rowData = {};
        activeColumns.forEach((col) => {
          const key = getColKey(col);
          const val = row[key];
          // Format numeric data cells to 2 decimals if they are numbers
          rowData[key] =
            typeof val === "number" ? Number(val.toFixed(decimals)) : (val ?? "");
        });
        exportRows.push(rowData);
      });

      // Add Subtotal row for group
      exportRows.push(createTotalRow(`Subtotal (${groupName})`, groupRows, false));
    });
  } else {
    // --- NO GROUPING (DIRECT DATA ROWS) ---
    data.forEach((row) => {
      const rowData = {};
      activeColumns.forEach((col) => {
        const key = getColKey(col);
        const val = row[key];
        // Format numeric data cells to 2 decimals if they are numbers
        rowData[key] =
          typeof val === "number" ? Number(val.toFixed(decimals)) : (val ?? "");
      });
      exportRows.push(rowData);
    });
  }

  // --- GRAND TOTAL AT THE BOTTOM ---
  const grandTotalRow = createTotalRow("Grand Total", data, true);
  exportRows.push(grandTotalRow);

  // Map rows to final key-value pairs using column header labels
  const formattedData = exportRows.map((row) => {
    const rowObj = {};
    activeColumns.forEach((col) => {
      const key = getColKey(col);
      const headerLabel = getColHeader(col);
      rowObj[headerLabel] = row[key];
    });
    return rowObj;
  });

  // Create sheet and workbook
  const worksheet = XLSX.utils.json_to_sheet(formattedData);

  // Auto-adjust column widths
  const headers = activeColumns.map((col) => getColHeader(col));
  worksheet["!cols"] = headers.map((header) => {
    const maxLen = Math.max(
      header.toString().length,
      ...formattedData.map((r) => (r[header] !== undefined ? String(r[header]).length : 0))
    );
    return { wch: Math.min(Math.max(maxLen + 3, 12), 50) };
  });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

  // Trigger download
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
};

export default exportTrialBalanceToExcel;