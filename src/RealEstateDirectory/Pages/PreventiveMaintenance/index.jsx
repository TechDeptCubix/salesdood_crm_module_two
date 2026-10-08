import React, { useState, useCallback } from "react";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import { initialPmPlans, generateNewPmNo } from "./mockData";
import PreventiveMaintenanceDashboard from "./PreventiveMaintenanceDashboard";
import PreventiveMaintenanceList from "./PreventiveMaintenanceList";
import PreventiveMaintenanceForm from "./PreventiveMaintenanceForm";
import PreventiveMaintenanceDetails from "./PreventiveMaintenanceDetails";

const PreventiveMaintenance = () => {
  const [pmPlans, setPmPlans] = useState(initialPmPlans);
  const [view, setView] = useState("dashboard");
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const handleNavigateToList = useCallback(() => {
    setView("list");
    setSelectedPlan(null);
  }, []);

  const handleNavigateToNewPlan = useCallback(() => {
    setSelectedPlan(null);
    setView("form");
  }, []);

  const handleNavigateToDashboard = useCallback(() => {
    setView("dashboard");
    setSelectedPlan(null);
  }, []);

  const handleViewPlan = useCallback((plan) => {
    setSelectedPlan(plan);
    setView("details");
  }, []);

  const handleEditPlan = useCallback((plan) => {
    setSelectedPlan(plan);
    setView("form");
  }, []);

  const handleTogglePause = useCallback(
    (planId) => {
      setPmPlans((prev) =>
        prev.map((p) => {
          if (p.id === planId) {
            const newStatus = p.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
            showSnackbar(
              `Plan ${p.pmNo} ${newStatus === "PAUSED" ? "paused" : "resumed"} successfully.`
            );
            return { ...p, status: newStatus };
          }
          return p;
        })
      );
    },
    []
  );

  const handleSavePlan = useCallback(
    (formData, isEdit) => {
      if (isEdit && selectedPlan) {
        setPmPlans((prev) =>
          prev.map((p) =>
            p.id === selectedPlan.id ? { ...p, ...formData } : p
          )
        );
        showSnackbar(
          `Preventive maintenance plan ${selectedPlan.pmNo} updated successfully.`
        );
        setView("details");
        setSelectedPlan((prev) => ({ ...prev, ...formData }));
      } else {
        const newPlan = {
          id: Date.now(),
          pmNo: generateNewPmNo(pmPlans),
          ...formData,
          history: [],
        };
        setPmPlans((prev) => [newPlan, ...prev]);
        showSnackbar(
          `Preventive maintenance plan ${newPlan.pmNo} created successfully.`
        );
        setView("list");
        setSelectedPlan(null);
      }
    },
    [selectedPlan, pmPlans]
  );

  const handleStartMaintenance = useCallback(
    (plan) => {
      showSnackbar(
        `Preventive maintenance is due for ${plan.asset} (${plan.service}). This action will connect to the existing Maintenance workflow.`,
        "info"
      );
    },
    []
  );

  const renderView = () => {
    switch (view) {
      case "dashboard":
        return (
          <PreventiveMaintenanceDashboard
            plans={pmPlans}
            onNavigateToList={handleNavigateToList}
            onNavigateToNewPlan={handleNavigateToNewPlan}
            onStartMaintenance={handleStartMaintenance}
            onEditPlan={handleEditPlan}
          />
        );
      case "list":
        return (
          <PreventiveMaintenanceList
            plans={pmPlans}
            onNewPlan={handleNavigateToNewPlan}
            onViewPlan={handleViewPlan}
            onEditPlan={handleEditPlan}
            onTogglePause={handleTogglePause}
          />
        );
      case "form":
        return (
          <PreventiveMaintenanceForm
            plan={selectedPlan}
            onSave={handleSavePlan}
            onBack={
              selectedPlan
                ? () => setView("details")
                : handleNavigateToList
            }
          />
        );
      case "details":
        return (
          <PreventiveMaintenanceDetails
            plan={selectedPlan}
            onBack={handleNavigateToList}
            onEdit={handleEditPlan}
            onTogglePause={handleTogglePause}
            onStartMaintenance={handleStartMaintenance}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-6">
      {view !== "dashboard" && (
        <div className="flex items-center gap-1 mb-4 text-xs font-semibold text-slate-400">
          <button
            onClick={handleNavigateToDashboard}
            className="hover:text-indigo-600 transition-colors"
          >
            Dashboard
          </button>
          <span>/</span>
          {view === "list" && <span className="text-slate-600">PM Plans</span>}
          {view === "form" && (
            <>
              <button
                onClick={handleNavigateToList}
                className="hover:text-indigo-600 transition-colors"
              >
                PM Plans
              </button>
              <span>/</span>
              <span className="text-slate-600">
                {selectedPlan ? "Edit Plan" : "New Plan"}
              </span>
            </>
          )}
          {view === "details" && selectedPlan && (
            <>
              <button
                onClick={handleNavigateToList}
                className="hover:text-indigo-600 transition-colors"
              >
                PM Plans
              </button>
              <span>/</span>
              <span className="text-slate-600">{selectedPlan.pmNo}</span>
            </>
          )}
        </div>
      )}

      {renderView()}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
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

export default PreventiveMaintenance;
