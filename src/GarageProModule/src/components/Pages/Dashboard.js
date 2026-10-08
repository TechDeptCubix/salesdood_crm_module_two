import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";
import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Tab from "@mui/material/Tab";
import Badge from "@mui/material/Badge";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import BuildIcon from "@mui/icons-material/Build";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { BASE_URL, companyCode } from "../databaseName";
import { Chip } from "@mui/material";

import OpenJobCard from "../Features/JobCards/Open/OpenJobCard";
import WorkInProgress from "../Features/JobCards/WIP/WorkInProgress";
import VehicleReady from "../Features/JobCards/VehicleReady/VehicleReady";
import PaymentDue from "../Features/JobCards/PaymentDue/PaymentDue"; // Import PaymentDue component
import Completed from "../Features/JobCards/Completed/Completed"; // Import Completed component

const Dashboard = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [value, setValue] = useState("1");

  const [openJobCount, setOpenJobCount] = useState(null);
  const [progressJobCount, setProgressJobCount] = useState(null);
  const [readyJobCount, setReadyJobCount] = useState(null);
  const [paymentDueCount, setPaymentDueCount] = useState(null);
  const [completedCount, setCompletedCount] = useState(null);
  const [totalJobCount, setTotalJobCount] = useState(null);

  const location = useLocation();

  useEffect(() => {
    if (location.state?.defaultTab) {
      setValue(location.state.defaultTab);
    }
  }, [location.state]);

  const handleTabChange = (event, newValue) => {
    setValue(newValue);
  };

  const getTabLabel = (label, count, badgeColor, icon) => {
    return (
      <Badge
        badgeContent={count || 0}
        max={99999}
        sx={{
          "& .MuiBadge-badge": {
            backgroundColor: badgeColor,
            color: "#fff",
            fontSize: "0.7rem",
            minWidth: "30px",
            padding: "0 6px",
          },
        }}
      >
        <span className="flex items-center gap-1 text-xs sm:text-sm">
          {icon}
          {!isMobile && label}
        </span>
      </Badge>
    );
  };

  useEffect(() => {
    onFetchOpenJobCount();
    onFetchProgressJobCount();
    onFetchReadyJobCount();
    // onFetchPaymentDueCount(); // Fetch payment due count
    // onFetchCompletedCount(); // Fetch completed count
  }, []);

  useEffect(() => {
    setTotalJobCount(
      Number(openJobCount || 0) +
      Number(progressJobCount || 0) +
      Number(readyJobCount || 0) +
      Number(paymentDueCount || 0) +
      Number(completedCount || 0)
    );
  }, [openJobCount, progressJobCount, readyJobCount, paymentDueCount, completedCount]);

  const onFetchOpenJobCount = async () => {
    try {
      const res = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST_OPEN&deptno=HO&JobNo=NA&searchKey=NA`
      );
      setOpenJobCount(res.data[0].TotalCount || 0);
    } catch {
      setOpenJobCount(0);
    }
  };

  const onFetchProgressJobCount = async () => {
    try {
      const res = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST_PROGRESS&deptno=HO&JobNo=NA&searchKey=NA`
      );
      setProgressJobCount(res.data[0].TotalCount || 0);
    } catch {
      setProgressJobCount(0);
    }
  };

  const onFetchReadyJobCount = async () => {
    try {
      const res = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST_READY&deptno=HO&JobNo=NA&searchKey=NA`
      );
      setReadyJobCount(res.data[0].TotalCount || 0);
    } catch {
      setReadyJobCount(0);
    }
  };

  // const onFetchPaymentDueCount = async () => {
  //   try {
  //     const res = await axios.get(
  //       `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST_PAYMENT_DUE&deptno=HO&JobNo=NA&searchKey=NA`
  //     );
  //     setPaymentDueCount(res.data[0].TotalCount || 0);
  //   } catch {
  //     setPaymentDueCount(0);
  //   }
  // };

  // const onFetchCompletedCount = async () => {
  //   try {
  //     const res = await axios.get(
  //       `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST_COMPLETED&deptno=HO&JobNo=NA&searchKey=NA`
  //     );
  //     setCompletedCount(res.data[0].TotalCount || 0);
  //   } catch {
  //     setCompletedCount(0);
  //   }
  // };

  const [joblistCountOpen, setJobListCountOpen] = useState(null); 
  const [joblistCountWIP, setJobListCountWIP] = useState(null); 
  const [joblistCountREADY, setJobListCountREADY] = useState(null);
  const [joblistCountPaymentDue, setJobListCountPaymentDue] = useState(null);
  const [joblistCountCompleted, setJobListCountCompleted] = useState(null);

  const handleJobListCountOpen = (count) => { setJobListCountOpen(count); };
  const handleJobListCountWIP = (count) => { setJobListCountWIP(count); };
  const handleJobListCountREADY = (count) => { setJobListCountREADY(count); };
  const handleJobListCountPaymentDue = (count) => { setJobListCountPaymentDue(count); };
  const handleJobListCountCompleted = (count) => { setJobListCountCompleted(count); };

  const tabIndicatorColors = {
    1: "#1976E6",
    2: "#ED6C02",
    3: "#6A0DAD",
    4: "#e83cdf",
    5: "#32CD32"
  };

  return (
    <div className="dashboardContainer px-3 sm:px-4 py-2">

      {/* HEADER */}
      <div className="flex items-center gap-3 px-2 py-3 mb-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Job Card Dashboard
        </h1>

        <Chip
          label={totalJobCount || 0}
          color="primary"
          size="small"
        />
      </div>

      <div>
        <TabContext value={value}>
          <Box
            sx={{
              borderBottom: 1,
              borderColor: "divider",
              overflowX: isMobile ? "auto" : "visible",
            }}
          >
            <TabList
              onChange={handleTabChange}
              aria-label="job status tabs"
              variant={isMobile ? "scrollable" : "fullWidth"}
              scrollButtons={isMobile ? "auto" : false}
              allowScrollButtonsMobile
              TabIndicatorProps={{
                style: {
                  backgroundColor: tabIndicatorColors[value] || "#1976d2",
                },
              }}
              sx={{
                minWidth: isMobile ? "600px" : "auto",
                "& .MuiTabScrollButton-root": {
                  width: "auto",
                  padding: "0 4px",
                },
                "&.Mui-selected": {
                  color: "inherit",
                },
                "&.MuiTabs-indicator": {
                  backgroundColor: "inherit",
                },
              }}
            >
              <Tab
                label={getTabLabel("Open", openJobCount, "#1976E6", <DirectionsCarIcon fontSize="small" />)}
                value="1"
                sx={{
                  textTransform: "none",
                  minWidth: isMobile ? 84 : "auto",
                  fontSize: isMobile ? "0.75rem" : "0.875rem",
                  px: isMobile ? 1 : 2,
                  color: "#1976E6",
                  "&.Mui-selected": {
                    color: "#1976E6",
                  },
                }}
              />
              <Tab
                label={getTabLabel("WIP", progressJobCount, "#ED6C02", <BuildIcon fontSize="small" />)}
                value="2"
                sx={{
                  textTransform: "none",
                  minWidth: isMobile ? 84 : "auto",
                  fontSize: isMobile ? "0.75rem" : "0.875rem",
                  px: isMobile ? 1 : 2,
                  color: "#ED6C02",
                  "&.Mui-selected": {
                    color: "#ED6C02",
                  },
                }}
              />
              <Tab
                label={getTabLabel("Ready", readyJobCount, "#9C27B0", <LocalShippingIcon fontSize="small" />)}
                value="3"
                sx={{
                  textTransform: "none",
                  minWidth: isMobile ? 84 : "auto",
                  fontSize: isMobile ? "0.75rem" : "0.875rem",
                  px: isMobile ? 1 : 2,
                  color: "#9C27B0",
                  "&.Mui-selected": {
                    color: "#9C27B0",
                  },
                }}
              />
              {/* <Tab
                label={getTabLabel("Payment Due", paymentDueCount, "#e83cdf", <MonetizationOnIcon fontSize="small" />)}
                value="4"
                sx={{
                  textTransform: "none",
                  minWidth: isMobile ? 84 : "auto",
                  fontSize: isMobile ? "0.75rem" : "0.875rem",
                  px: isMobile ? 1 : 2,
                  color: "#e83cdf",
                  "&.Mui-selected": {
                    color: "#e83cdf",
                  },
                }}
              />
              <Tab
                label={getTabLabel("Completed", completedCount, "#32CD32", <CheckCircleIcon fontSize="small" />)}
                value="5"
                sx={{
                  textTransform: "none",
                  minWidth: isMobile ? 84 : "auto",
                  fontSize: isMobile ? "0.75rem" : "0.875rem",
                  px: isMobile ? 1 : 2,
                  color: "#32CD32",
                  "&.Mui-selected": {
                    color: "#32CD32",
                  },
                }}
              /> */}
            </TabList>
          </Box>

          <TabPanel value="1" sx={{ p: isMobile ? 1 : 2 }}>
            <OpenJobCard onJobListCountChange={handleJobListCountOpen} />
          </TabPanel>
          <TabPanel value="2" sx={{ p: isMobile ? 1 : 2 }}>
            <WorkInProgress onJobListCountChange={handleJobListCountWIP} />
          </TabPanel>
          <TabPanel value="3" sx={{ p: isMobile ? 1 : 2 }}>
            <VehicleReady onJobListCountChange={handleJobListCountREADY} />
          </TabPanel>
          {/* <TabPanel value="4" sx={{ p: isMobile ? 1 : 2 }}>
            <PaymentDue onJobListCountChange={handleJobListCountPaymentDue} />
          </TabPanel>
          <TabPanel value="5" sx={{ p: isMobile ? 1 : 2 }}>
            <Completed onJobListCountChange={handleJobListCountCompleted} />
          </TabPanel> */}
        </TabContext>
      </div>
    </div>
  );
};

export default Dashboard;