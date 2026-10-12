import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Tab from "@mui/material/Tab";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";
import Badge from "@mui/material/Badge";
import OpenJobCard from "../Features/JobCards/Open/OpenJobCard";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import BuildIcon from "@mui/icons-material/Build";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import EditJob from "../Features/JobCards/Open/EditJob";
import WorkInProgress from "../Features/JobCards/WIP/WorkInProgress";
import VehicleReady from "../Features/JobCards/VehicleReady/VehicleReady";
import PaymentDue from "../Features/JobCards/PaymentDue/PaymentDue";
import Completed from "../Features/JobCards/Completed/Completed";
import OpenEnquiryList from "./EnquiryItems/OpenEnquiryList";
import { Chip, Tabs } from "@mui/material";
import CloseEnquiryList from "./EnquiryItems/CloseEnquiryList";
import axios from "axios";
import { BASE_URL, companyCode } from "../databaseName";
import LostEnquiryList from "./EnquiryItems/LostEnquiryList";
import { useLocation } from "react-router-dom";

const EnquiryDashboard = () => {
    const location = useLocation()
  const initialTab = location.state?.tabIndex ?? 0;

  const [value, setValue] = useState(initialTab);


  useEffect(() => {
  if (location.state?.tabIndex !== undefined) {
    setValue(location.state.tabIndex);
    window.history.replaceState({}, document.title);
  }
}, [location.state]);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [joblistCountOpen, setJobListCountOpen] = useState(null);
  const [joblistCountWIP, setJobListCountWIP] = useState(null);
  const [joblistCountREADY, setJobListCountREADY] = useState(null);
  const [openEnquiryCount, setOpenEnquiryCount] = useState(null);
  const [closeEnquiryCount, setCloseEnquiryCount] = useState(null);
  const [totalEnquiryCount, setTotalEnquiryCount] = useState(null);





  

  // const handleTabChange = (event, newValue) => {
  //   setValue(newValue);
  // };

  const handleChange = (_, newValue) => {
    setValue(newValue);
  };

const getTabLabel = (label, count, badgeColor) => {
  const badgeStyle = {
    "& .MuiBadge-badge": {
      backgroundColor: badgeColor,
      color: "#fff",
      fontSize: "0.7rem",
      minWidth: "30px",
    },
  };

  return (
    <Badge
      badgeContent={count || 0}
      max={99999}
      sx={badgeStyle}
    >
      <span className="flex items-center gap-1 text-xs sm:text-sm">
        {label}
      </span>
    </Badge>
  );
};

  const handleJobListCountOpen = (count) => {
    setJobListCountOpen(count);
  };

  const handleJobListCountWIP = (count) => {
    setJobListCountWIP(count);
  };

  const handleJobListCountREADY = (count) => {
    setJobListCountREADY(count);
  };

  const tabIndicatorColors = {
    1: "#1976E6", // Open
    2: "#ED6C02", // WIP
    3: "#6A0DAD", // Ready
    4: "#e83cdf", // Payment Due
    5: "#32CD32", // Completed
  };

  useEffect(() => {
    onFetchOpenEnquiryCount();
    onFetchCloseEnquiryCount();
  }, []);

  const onFetchCloseEnquiryCount = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST_ENQ_EST&deptno=HO&JobNo=NA&searchKey=NA`
      );

      const data = response.data[0].TotalCount;
      console.log("Close Enquiry Count:", data);
      setCloseEnquiryCount(data);
    } catch (err) {
      console.error("Error While fetching Enquiry count ... ", err);
    }

    return;
  };

  useEffect(() => {
    const sumOfCountEnquiry = Number(openEnquiryCount) + Number(closeEnquiryCount);
    setTotalEnquiryCount(sumOfCountEnquiry);
  }, [openEnquiryCount, closeEnquiryCount]);

  const onFetchOpenEnquiryCount = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST_ENQ_NEW&deptno=HO&JobNo=NA&searchKey=NA`
      );

      const data = response.data[0].TotalCount;
      console.log("Open Enquiry Count:", data);
      setOpenEnquiryCount(data);
    } catch (err) {
      console.error("Error While fetching Enquiry count ... ", err);
    }

    return;
  };

  return (
<div className="dashboardContainer px-3 sm:px-4 py-2">
  <div className="flex items-center justify-between mb-3">
    <div className="flex items-center gap-3">
      <h1 className="pl-4 pt-4 text-2xl font-bold tracking-tight text-slate-900">
        Enquiry Dashboard
      </h1>

      <Chip
        label={totalEnquiryCount || 0}
        color="primary"
        size="small"
      />
    </div>
  </div>

  <Box sx={{ width: "100%", typography: "body1" }}>
    <Box sx={{ width: "100%" }}>
      <Tabs
        value={value}
        onChange={handleChange}
        aria-label="enquiry tabs"
        textColor="primary"
        indicatorColor="primary"
        sx={{
          mb: 1,
          minHeight: 48,
          "& .MuiTab-root": {
            minHeight: 48,
            textTransform: "none",
          },
        }}
      >
        <Tab
          sx={{
            flex: 1,
          }}
          label={getTabLabel(
            "Open Enquiries",
            openEnquiryCount,
            "#1976E6"
          )}
        />

        <Tab
          sx={{
            flex: 1,
          }}
          label={getTabLabel(
            "Closed Enquiries",
            closeEnquiryCount,
            "#1976E6"
          )}
        />

        <Tab
          sx={{
            flex: 1,
          }}
          label={getTabLabel(
            "Lost Enquiries",
            closeEnquiryCount,
            "#1976E6"
          )}
        />
      </Tabs>

      <Box sx={{ mt: 0 }}>
        {value === 0 && <OpenEnquiryList />}
        {value === 1 && <CloseEnquiryList />}
        {value === 2 && <LostEnquiryList />}
      </Box>
    </Box>
  </Box>
</div>
  );
};

export default EnquiryDashboard;
