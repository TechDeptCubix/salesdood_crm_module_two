import React, { useEffect, useRef, useState, useMemo } from "react";
import DataGridSidebar from "./DataGridSidebar";
import {
  CURRENT_SELECTED_DEPARTMENT,
  generateColumnsFromData,
  generateRowsWithIds,
} from "../../utils/constants";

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

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (currentUser) {
      setDepartmentList(currentUser);
      if (!selectedDepartment) {
        setSelectedDepartment(CURRENT_SELECTED_DEPARTMENT);
      }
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

          // Remove RunningQty if it already exists (to re-add it in the correct position)
          const filteredColumns = generatedColumns.filter(
            (col) => col.field !== "RunningQty"
          );

          // Find the index of Actqty column
          const actqtyIndex = filteredColumns.findIndex(
            (col) => col.field === "Actqty"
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
              if (value != null && !isNaN(value)) {
                return (
                  <div style={{ textAlign: "right", width: "100%" }}>
                    {String(value)}
                  </div>
                );
              }
              return (
                <div style={{ textAlign: "right", width: "100%" }}>0.000</div>
              );
            },
          };

          // Create new columns array with Running Qty inserted after Actqty
          let finalColumns = [...filteredColumns];

          if (actqtyIndex !== -1) {
            // Insert Running Qty column immediately after Actqty
            finalColumns.splice(actqtyIndex + 1, 0, runningQtyColumn);
          } else {
            // If Actqty not found, add after Qty column as fallback
            const qtyIndex = finalColumns.findIndex(
              (col) => col.field === "Qty"
            );
            if (qtyIndex !== -1) {
              finalColumns.splice(qtyIndex + 1, 0, runningQtyColumn);
            } else {
              // If neither found, add at the end
              finalColumns.push(runningQtyColumn);
            }
          }

          setColumns(finalColumns);
        } else {
          // For other modes, use standard processing
          const rowsWithIds = generateRowsWithIds(data);
          setRows(rowsWithIds);
          const generatedColumns = generateColumnsFromData(data);
          setColumns(generatedColumns);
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
