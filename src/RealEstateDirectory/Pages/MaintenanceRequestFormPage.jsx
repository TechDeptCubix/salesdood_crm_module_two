import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import MaintenanceRequestForm from "../components/MaintenanceRequestForm.jsx";

const MaintenanceRequestFormPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const companyCode = localStorage.getItem("companyCode") || "";
  const department = localStorage.getItem("currentSelectedDepartment") || "";
  const currentUser = localStorage.getItem("currentUserName") || "";
  let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
  const BASE_URL = apiPaths[0]?.API_CONFIG || "";

  const editingRequest = location.state?.request || null;
  const isEditing = !!editingRequest;

  const [buildings, setBuildings] = useState([]);
  const [units, setUnits] = useState([]);
  const [staff, setStaff] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [contractData, setContractData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchingContracts, setFetchingContracts] = useState(false);
  const [selectedBuildingForContract, setSelectedBuildingForContract] = useState("");
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const fetchDropdownData = useCallback(async () => {
    try {
      setLoading(true);
      const [buildingsRes, unitsRes, vendorsRes] = await Promise.allSettled([
        axios.get(`${BASE_URL}/api/CRMTaskMainListFilter/${companyCode}/BUILDING/-/-/-/-/-/1900-01-01/1900-01-01/-/-/-`),
        // axios.get(`${BASE_URL}/api/UnitRegister/${companyCode}`),
        // axios.get(`${BASE_URL}/api/VendorRegister/${companyCode}`),
      ]);
      if (buildingsRes.status === "fulfilled") {
        setBuildings(
          Array.isArray(buildingsRes.value.data)
            ? buildingsRes.value.data
            : buildingsRes.value.data?.data || []
        );
      }
      if (unitsRes.status === "fulfilled") {
        setUnits(
          Array.isArray(unitsRes.value.data)
            ? unitsRes.value.data
            : unitsRes.value.data?.data || []
        );
      }
      if (vendorsRes.status === "fulfilled") {
        setVendors(
          Array.isArray(vendorsRes.value.data)
            ? vendorsRes.value.data
            : vendorsRes.value.data?.data || []
        );
      }
    } catch (err) {
      console.error("Failed to fetch dropdown data:", err);
    } finally {
      setLoading(false);
    }
  }, [BASE_URL, companyCode]);

  const fetchContractsByBuilding = useCallback(async (buildingId , searchdata) => {
    if (!buildingId || !BASE_URL || !companyCode) return;
    setFetchingContracts(true);
    try {
      const today = new Date().toISOString().split("T")[0];
      const url = `${BASE_URL}/api/CRMTaskMainListFilter/${companyCode}/CONTRACTFILTER/${buildingId}/-/-/-/MAIN/${today}/${today}/${searchdata}/-/-`;
      const res = await axios.get(url);
      const data = Array.isArray(res.data) ? res.data : [];
      setContractData(data);
    } catch (err) {
      console.error("Failed to fetch contract data:", err);
      setContractData([]);
    } finally {
      setFetchingContracts(false);
    }
  }, [BASE_URL, companyCode]);

  useEffect(() => {
    fetchDropdownData();
  }, [fetchDropdownData]);

  const handleBuildingChange = (buildingId) => {
    setSelectedBuildingForContract(buildingId);
    setContractData([]);
    if (buildingId) {
      fetchContractsByBuilding(buildingId, "-");
    }
  };

  const handleContractSearch = (buildingId, searchQuery) => {
    if (buildingId && searchQuery) {
      fetchContractsByBuilding(buildingId, searchQuery);
    }
  };

  const handleSave = async (payload) => {
    try {
      const now = new Date().toISOString();
      const requestBody = [
        {
          ...payload,
          MaintenanceID:
            payload.mode === "EDIT"
              ? editingRequest?.MaintenanceID || editingRequest?.id
              : 0,
          CompanyCode: companyCode,
          deptno: department,
          CreatedBy:
            payload.mode === "EDIT"
              ? editingRequest?.CreatedBy || currentUser
              : currentUser,
          CreatedDate:
            payload.mode === "EDIT"
              ? editingRequest?.CreatedDate || now
              : now,
          ModifiedBy: currentUser,
          ModifiedDate: now,
          IsActive: true,
        },
      ];

      await axios.post(`${BASE_URL}/api/MaintenanceRequest`, requestBody, {
        headers: { "Content-Type": "application/json" },
      });

      showSnackbar(
        payload.mode === "EDIT"
          ? "Request updated successfully"
          : "Request created successfully"
      );
      setTimeout(() => navigate("/maintenanceRegister", { replace: true }), 1200);
    } catch (err) {
      console.error("Failed to save request:", err);
      showSnackbar("Failed to save request. Please try again.", "error");
    }
  };

  const handleCancel = () => {
    navigate("/maintenanceRegister");
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800">
      <div className=" mx-auto px-4 sm:px-6 lg:px-8 py-6">
      

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
          <MaintenanceRequestForm
            request={editingRequest}
            onSave={handleSave}
            onCancel={handleCancel}
            buildings={buildings}
            units={units}
            staff={staff}
            vendors={vendors}
            contractData={contractData}
            fetchingContracts={fetchingContracts}
            onBuildingChange={handleBuildingChange}
            onContractSearch={handleContractSearch}
            selectedBuildingForContract={selectedBuildingForContract}
          />
        </div>
      </div>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default MaintenanceRequestFormPage;
