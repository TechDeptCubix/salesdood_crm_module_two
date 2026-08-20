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
  const createTotalRow = (label, rowsToCalculate) => {
    const totalRow = {};
    activeColumns.forEach((col, index) => {
      const key = getColKey(col);
      if (index === 0) {
        totalRow[key] = label;
      } else if (valueKeys.includes(key)) {
        const rawSum = rowsToCalculate.reduce(
          (sum, r) => sum + (Number(r[key]) || 0),
          0
        );
        // Round to fix floating point precision issues (e.g., 0.03000003 -> 0.03)
        totalRow[key] = Number(rawSum.toFixed(decimals));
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
      exportRows.push(createTotalRow(`Subtotal (${groupName})`, groupRows));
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
  const grandTotalRow = createTotalRow("Grand Total", data);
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