import React, { useEffect, useRef, useState } from "react";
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
  console.log("Selected Product id", selectedProduct?.id);
  const [departmentList, setDepartmentList] = useState([]);
  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [trYear, setTrYear] = useState("-");
  const isResettingTrYear = useRef(false);

  const COMPANY_CODE = localStorage.getItem("companyCode") || "DOODDEMO";
  const API_PATHS =
    JSON.parse(localStorage.getItem("apiPaths")) ||
    "https://cubixweberp.com:213";
  const API_BASE_URL = `${API_PATHS[0].API_CONFIG}/api/CRMItemTransHistory/${COMPANY_CODE}`;

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (currentUser) {
      setDepartmentList(currentUser);
      // Set default selected department if not already set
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
        const rowsWithIds = generateRowsWithIds(data);
        setRows(rowsWithIds);
        setColumns(generateColumnsFromData(data));
      } catch {
        setRows([]);
      }
      setLoading(false);
    };
    fetchData();
  }, [selectedProduct, mode, trYear, selectedDepartment]);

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

  return (
    <DataGridSidebar
      selectedProduct={selectedProduct}
      columns={columns}
      rows={rows}
      exportFileName={exportFileName}
      handleDepartmentChange={handleDepartmentChange}
      onToggleChange={handleToggle}
      departmentList={departmentList}
      selectedDepartment={selectedDepartment}
      pageSize={10}
      pageSizeOptions={[10, 25, 50]}
      height={500}
      onToggleTrYear={toggleTrYear}
      currentTrYear={trYear}
      title={exportFileName}
    />
  );
};

export default AllDoSidebar;
