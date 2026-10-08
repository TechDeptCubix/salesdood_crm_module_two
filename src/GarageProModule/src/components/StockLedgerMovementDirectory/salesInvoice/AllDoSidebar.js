import React, { useEffect, useRef, useState, useMemo } from "react";
import DataGridSidebar from "./DataGridSidebar";
import {
  CURRENT_SELECTED_DEPARTMENT,
  generateColumnsFromData,
  generateRowsWithIds,
} from "../../utilsReports/constants";

// Transaction type mapping and color configuration
const TRANSACTION_TYPES = {
  S: {
    label: "Sales",
    color: "#3b82f6",
    qtyColor: "#dc2626",
    isInbound: false,
  }, // Blue badge, Red qty (OUT)
  R: {
    label: "Purchase",
    color: "#3b82f6",
    qtyColor: "#16a34a",
    isInbound: true,
  }, // Blue badge, Dark green qty (IN)
  C: {
    label: "Sales Return",
    color: "#f59e0b",
    qtyColor: "#16a34a",
    isInbound: true,
  }, // Orange badge, Dark green qty (IN)
  D: {
    label: "Purchase Return",
    color: "#8b5cf6",
    qtyColor: "#dc2626",
    isInbound: false,
  }, // Purple badge, Red qty (OUT)
  I: {
    label: "Stock Transfer In",
    color: "#06b6d4",
    qtyColor: "#16a34a",
    isInbound: true,
  }, // Cyan badge, Dark green qty (IN)
  O: {
    label: "Stock Transfer Out",
    color: "#ec4899",
    qtyColor: "#dc2626",
    isInbound: false,
  }, // Pink badge, Red qty (OUT)
  L: {
    label: "Location Transfer",
    color: "#6366f1",
    qtyColor: "#dc2626",
    isInbound: false,
  }, // Indigo badge, Red qty (OUT)
  P: {
    label: "Project Issue",
    color: "#ef4444",
    qtyColor: "#dc2626",
    isInbound: false,
  }, // Red badge, Red qty (OUT)
  Op: {
    label: "Opening",
    color: "#64748b",
    qtyColor: "#64748b",
    isInbound: null,
  }, // Gray badge, Gray qty (NEUTRAL)
};

const AllDoSidebar = ({ selectedProduct, mode, exportFileName }) => {
  const [isToggleOn, setIsToggleOn] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(
    CURRENT_SELECTED_DEPARTMENT
  );
  const [departmentList, setDepartmentList] = useState([]);
  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [trYear, setTrYear] = useState("-");
  const isResettingTrYear = useRef(false);

  const COMPANY_CODE = localStorage.getItem("companyCode") || "-";
  const API_PATHS = JSON.parse(localStorage.getItem("apiPaths")) || "-";
  const API_BASE_URL = `${API_PATHS[0].API_CONFIG}/api/CRMItemTransHistory/${COMPANY_CODE}`;

  // Custom column configuration function
  const configureColumns = (generatedColumns, isAllTransactions = false) => {
    return generatedColumns
      .filter((col) => col.field !== "Actqty") // Skip Actqty field
      .map((col) => {
        // Configure Type column
        if (col.field === "Type") {
          return {
            ...col,
            headerName: "Transaction Type",
            width: 160,
            valueFormatter: (params) => {
              const typeCode = params.value;
              return TRANSACTION_TYPES[typeCode]?.label || typeCode;
            },
            renderCell: (params) => {
              const typeCode = params.value;
              const typeInfo = TRANSACTION_TYPES[typeCode];
              const displayText = typeInfo?.label || typeCode;
              const bgColor = typeInfo?.color || "#64748b";

              return (
                <div
                  style={{
                    backgroundColor: bgColor,
                    color: "white",
                    padding: "4px 8px",
                    borderRadius: "4px",
                    fontWeight: "500",
                    fontSize: "0.875rem",
                    textAlign: "center",
                    width: "100%",
                  }}
                >
                  {displayText}
                </div>
              );
            },
          };
        }

        // Configure Qty column with color coding (text color only)
        if (col.field === "Qty") {
          return {
            ...col,
            width: 100,
            renderCell: (params) => {
              const typeCode = params.row.Type;
              const typeInfo = TRANSACTION_TYPES[typeCode];
              const textColor = typeInfo?.qtyColor || "#64748b"; // Use qtyColor instead of color
              const value = params.value;

              return (
                <div
                  style={{
                    color: textColor,
                    fontWeight: "700",
                    textAlign: "right",
                    width: "100%",
                    fontSize: "0.9rem",
                  }}
                >
                  {value != null ? Number(value).toFixed(3) : "0.000"}
                </div>
              );
            },
          };
        }

        return col;
      });
  };

  useEffect(() => {
    // Get user access string
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    let userAccessString = "";
    if (currentUser && currentUser[0] && currentUser[0].useraccess) {
      userAccessString = currentUser[0].useraccess;
    }
    // Get all departments from user array
    let allDepartments = currentUser || [];
    // Get current selected department from localStorage
    const currentSelectedDepartment = localStorage.getItem("currentSelectedDepartment") || "-";

    // If -CD is present, only show currentSelectedDepartment
    if (userAccessString.includes("-CD")) {
      setDepartmentList([{ DEPTNO: currentSelectedDepartment }]);
      setSelectedDepartment(currentSelectedDepartment);
      return;
    }
    // If -RP is present, show department list as is (no All option, no '-')
    if (userAccessString.includes("-RP")) {
      setDepartmentList(allDepartments);
      if (!selectedDepartment) {
        setSelectedDepartment(currentSelectedDepartment);
      }
      return;
    }
    // If neither -CD nor -RP, show all departments plus an 'All' option (value '-')
    const allOption = { DEPTNO: "-" };
    setDepartmentList([allOption, ...allDepartments]);
    if (!selectedDepartment) {
      setSelectedDepartment("-");
    }
  }, []);

  useEffect(() => {
    if (trYear !== "-") {
      isResettingTrYear.current = true;
      setTrYear("-");
    }
  }, [mode]);

  useEffect(() => {
    if (!selectedProduct?.id || !mode) return;
    if (isResettingTrYear.current) {
      isResettingTrYear.current = false;
      return;
    }

    const safeProductId = String(selectedProduct?.id || "").replace(
      /\//g,
      "%2F"
    );

    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `${API_BASE_URL}/${mode}/${safeProductId}/${selectedDepartment}/${trYear}/-`
        );
        const data = await response.json();

        // Check if this is AllTransactions mode (F9)
        const isAllTransactions = mode === "All_Transactions";

        if (isAllTransactions && data && data.length > 0) {
          // Add running total calculation
          let runningTotal = 0;

          const dataWithRunningTotal = data.map((item, index) => {
            const actQty = Number(item.Actqty) || 0;

            if (index === 0) {
              runningTotal = actQty;
            } else {
              runningTotal += actQty;
            }

            return {
              ...item,
              RunningQty: parseFloat(runningTotal.toFixed(3)),
            };
          });

          const rowsWithIds = generateRowsWithIds(dataWithRunningTotal);
          setRows(rowsWithIds);

          // Generate columns first
          const generatedColumns =
            generateColumnsFromData(dataWithRunningTotal);

          // Apply custom column configuration
          const configuredColumns = configureColumns(
            generatedColumns,
            isAllTransactions
          );

          // Remove RunningQty if it already exists (to re-add it in the correct position)
          const filteredColumns = configuredColumns.filter(
            (col) => col.field !== "RunningQty"
          );

          // Find the index of Qty column (changed from Actqty)
          const qtyIndex = filteredColumns.findIndex(
            (col) => col.field === "Qty"
          );

          // Create the Running Qty column with proper configuration
          const runningQtyColumn = {
            field: "RunningQty",
            headerName: "Running Qty",
            width: 120,
            type: "string",
            editable: false,
            sortable: true,
            filterable: true,
            hideable: true,
            valueFormatter: (params) => {
              const value = params.value;
              if (value != null && !isNaN(value)) {
                return Number(value).toFixed(3);
              }
              return "0.000";
            },
            renderCell: (params) => {
              const value = params.value;
              const displayValue =
                value != null && !isNaN(value) ? String(value) : "0.000";

              return (
                <div
                  style={{
                    textAlign: "right",
                    width: "100%",
                  }}
                >
                  {displayValue}
                </div>
              );
            },
          };

          // Create new columns array with Running Qty inserted after Qty
          let finalColumns = [...filteredColumns];

          if (qtyIndex !== -1) {
            // Insert Running Qty column immediately after Qty
            finalColumns.splice(qtyIndex + 1, 0, runningQtyColumn);
          } else {
            // If Qty not found, add at the end
            finalColumns.push(runningQtyColumn);
          }

          setColumns(finalColumns);
        } else {
          // For other modes, use standard processing with custom configuration
          const rowsWithIds = generateRowsWithIds(data);
          setRows(rowsWithIds);
          const generatedColumns = generateColumnsFromData(data);
          const configuredColumns = configureColumns(generatedColumns, false);
          setColumns(configuredColumns);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        setRows([]);
        setColumns([]);
      }
      setLoading(false);
    };

    fetchData();
  }, [selectedProduct, mode, trYear, selectedDepartment, API_BASE_URL]);

  const toggleTrYear = () => {
    setTrYear((prev) => (prev === "Prior" ? "-" : "Prior"));
  };

  const handleToggle = () => {
    setIsToggleOn(!isToggleOn);
  };

  const handleDepartmentChange = (e) => {
    const department = e.target.value;
    setSelectedDepartment(department);
  };

  // Memoize columns to prevent unnecessary re-renders
  const memoizedColumns = useMemo(() => columns, [columns]);
  const memoizedRows = useMemo(() => rows, [rows]);

  return (
    <DataGridSidebar
      selectedProduct={selectedProduct}
      columns={memoizedColumns}
      rows={memoizedRows}
      exportFileName={exportFileName}
      handleDepartmentChange={handleDepartmentChange}
      onToggleChange={handleToggle}
      departmentList={departmentList}
      selectedDepartment={selectedDepartment}
      pageSize={50}
      pageSizeOptions={[10, 25, 50]}
      height={500}
      onToggleTrYear={toggleTrYear}
      currentTrYear={trYear}
      title={exportFileName}
    />
  );
};

export default AllDoSidebar;
