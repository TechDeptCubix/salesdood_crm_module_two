import React, { useState, useEffect, useCallback } from "react";
import { Box, IconButton, Tab, Tooltip } from "@mui/material";
import { HelpOutline } from "@mui/icons-material";
import { TabContext, TabList, TabPanel } from "@mui/lab";
import { Loader, Printer, Save, View } from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import PartsIssueGeneral from "./PartsIssueGeneral";
import PartsIssueTable from "./PartsIssueTable";
import PartsIssueScan from "./PartsIssueScan";

const PartsIssue = () => {
  const [isSaving, setIsSaving] = useState(false);
  let API_PATHS = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : "-";
  const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";
  const DEPARTMENT = localStorage.getItem("currentSelectedDepartment") || "MAIN";
  const COMPANY_CODE = localStorage?.getItem("companyCode") || "DOODDEMO";
  const { jno } = useParams();
  const jobNumber = jno;
  const documentNoFromState = jno || null;
  const [parentTabValue, setParentTabValue] = useState("1");
  const [jobDetails, setJobDetails] = useState({});
  const [activeTab, setActiveTab] = useState("scan");

  const handleParentTabChange = (event, newValue) => {
    setParentTabValue(newValue);
  };

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state) {
      console.log("location state:", location.state);
      setJobDetails(location.state.item);
    }
  }, [location.state]);


  const onBackClick=()=>{
    navigate(`/StoreManagerDashboard`);
  }

  return (
    <div className="p-4">
      <div className="w-full relative">
        <div className="flex items-center justify-between lg:px-10 px-2 mb-2 gap-2">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold">Parts Issue - Garage</h1>
          </div>
          <button onClick={onBackClick} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </button>
        </div>

        <div className="w-full rounded-lg">
          <div className="lg:px-10">
            <div className="bg-gray-50 border lg:p-3 rounded-lg shadow pb-4">
              {/* REMOVED the problematic ThemeProvider wrapper */}
              <TabContext value={parentTabValue}>
                <Box
                  sx={{
                    borderBottom: 1,
                    borderColor: "divider",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <TabList onChange={handleParentTabChange}>
                    <Tab label="General" value="1" sx={{ padding: 0 }} />
                    <Tab label="Timeline" value="2" sx={{ padding: 0 }} />
                  </TabList>

                  <div className="lg:flex hidden items-center gap-3">
                    {/* <button
                      onClick={() => {
                        navigate("/partsIssueDashboard");
                      }}
                      className="flex items-center gap-2 px-5 py-2.5 border border-indigo-600 text-indigo-600 text-sm font-medium rounded-lg shadow hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <View className="w-4 h-4" />
                      View
                    </button> */}

                    <button
                      className="flex items-center gap-2 px-5 py-2.5 bg-green-500 text-white text-sm font-medium rounded-lg shadow hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-400 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSaving ? (
                        <>
                          <Loader className="w-4 h-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          Save
                        </>
                      )}
                    </button>
                  </div>
                </Box>

                <TabPanel value="1" sx={{ p: 0, paddingX: 0 }}>
                  <PartsIssueGeneral jobData={jobDetails} />
                </TabPanel>

                <TabPanel value="2" sx={{ p: 1, mr: 4 }}>
                  <div className="mr-14">
                    {/* TimelineTab component goes here */}
                  </div>
                </TabPanel>
              </TabContext>
            </div>
          </div>
        </div>

        <main className="w-full mt-4 relative">
          <div className="overflow-hidden">
            <div className="flex border-b border-gray-200">
              <button
                onClick={() => setActiveTab("scan")}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === "scan"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-600 hover:text-gray-800"
                }`}
              >
                Scan Parts Issue
              </button>
              <button
                onClick={() => setActiveTab("issue")}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === "issue"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-600 hover:text-gray-800"
                }`}
              >
                Manual Parts Issue
              </button>
            </div>

            <div className="p-4">
              {activeTab === "scan" && <PartsIssueScan />}
              {activeTab === "issue" && <PartsIssueTable />}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default PartsIssue;