import React, { useState } from "react";
import { Box, Tabs, Tab, Typography, Paper } from "@mui/material";
import Collision from "./ExternalInspection";
import Accessories from "./Accessories/Accessories";
import { useParams } from "react-router-dom";
import EditExternalInspection from "./EditExternalInspection";
import EditAccessories from "./Accessories/EditAccessories";
import EditCameraComponent from "../EditCamera/EditCamera";
import InspectionForm from "./InspectionForm";

const TabPanel = ({ children, value, index }) => {
  return (
    <div hidden={value !== index} role="tabpanel" className="focus:outline-none">
      {value === index && <div className="pt-6">{children}</div>}
    </div>
  );
};

const EditExternalInspectionDashboard = () => {
  const [tabIndex, setTabIndex] = useState(0);

  const { jno } = useParams();

  const handleChange = (event, newValue) => {
    setTabIndex(newValue);
  };

  const tabs = [
    { label: "Inspection Form", count: null },
    { label: "External Inspection", count: null },
    { label: "Accessories", count: null },
    { label: "Damage Inspection Camera", count: null },
  ];

  return (
    <div className="mx-auto max-w-7xl overflow-hidden font-sans text-slate-800">
      <div className="px-6 py-6 text-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">
            Inspection Form Edit
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Update the vehicle inspection checklist.
          </p>
        </div>
      </div>

      <div className="px-6 mb-6">
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-200">
            <Tabs
              value={tabIndex}
              onChange={handleChange}
              indicatorColor="primary"
              textColor="primary"
              variant="fullWidth"
              sx={{
                minHeight: 48,
                "& .MuiTab-root": {
                  minHeight: 48,
                  textTransform: "none",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  color: "#64748b",
                  "&.Mui-selected": { color: "#4F46E5" },
                },
                "& .MuiTabs-indicator": { backgroundColor: "#4F46E5" },
              }}
            >
              {tabs.map((tab) => (
                <Tab key={tab.label} label={tab.label} sx={{ flex: 1 }} />
              ))}
            </Tabs>
          </div>

          <div className="p-6">
            <TabPanel value={tabIndex} index={0}>
              <InspectionForm jno={jno} />
            </TabPanel>
            <TabPanel value={tabIndex} index={1}>
              <EditExternalInspection />
            </TabPanel>
            <TabPanel value={tabIndex} index={2}>
              <EditAccessories jno={jno} />
            </TabPanel>
            <TabPanel value={tabIndex} index={3}>
              <EditCameraComponent jno={jno} />
            </TabPanel>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditExternalInspectionDashboard;
