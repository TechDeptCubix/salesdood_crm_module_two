import React, { useState, useEffect } from "react";
import { Box, Tabs, Tab, Typography, Paper } from "@mui/material";
import Collision from "./ExternalInspection";
import Accessories from "./Accessories/Accessories";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import CameraComponent from "../Camera/Camera";
import CapturedImages from "./CapturedImages";
import InspectionForm from "./InspectionForm";

const TabPanel = ({ children, value, index }) => {
  return (
    <div hidden={value !== index} role="tabpanel" className="focus:outline-none">
      {value === index && <div className="">{children}</div>}
    </div>
  );
};

const ExternalInspectionDashboard = () => {
  const [tabIndex, setTabIndex] = useState(0);

  const { jno } = useParams();
  const location = useLocation();

  const [cardData, setCardData] = useState(() => {
    if (location.state?.cardData) {
      sessionStorage.setItem(`cardData_${jno}`, JSON.stringify(location.state.cardData));
      return location.state.cardData;
    }
    const cached = sessionStorage.getItem(`cardData_${jno}`);
    return cached ? JSON.parse(cached) : null;
  });

  useEffect(() => {
    return () => {
      sessionStorage.removeItem(`cardData_${jno}`);
    };
  }, [jno]);

  console.log('jno in external inspection dashboard:',jno)
  const handleChange = (event, newValue) => {
    setTabIndex(newValue);
  };

  const tabs = [
    { label: "Inspection Form" },
    { label: "External Inspection" },
    { label: "Personal Belongings" },
    { label: "Damage Images / Videos " },
  ];

  const navigate = useNavigate()
    const onBackClick = () => {
    navigate(`/enquiryDashboard`);
  };

  return (
    <div className="mx-auto max-w-7xl overflow-hidden font-sans text-slate-800">
      <div className="px-6 py-6 text-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">
            Inspection
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            View and manage vehicle inspection details.
          </p>
        </div>
         <button
              onClick={onBackClick}
              className="flex items-center justify-center border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 px-3 py-1.5 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md active:scale-95 group text-xs font-semibold"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 mr-1 group-hover:-translate-x-0.5 transition-transform duration-200"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              <span className="font-medium tracking-wide">Back</span>
            </button>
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
              <InspectionForm jno={jno} cardData={cardData} />
            </TabPanel>
            <TabPanel value={tabIndex} index={1}>
                <Collision />
            </TabPanel>
            <TabPanel value={tabIndex} index={2}>
              <Accessories jno={jno} />
            </TabPanel>
            <TabPanel value={tabIndex} index={3}>
              <CapturedImages jno={jno} />
            </TabPanel>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExternalInspectionDashboard;
