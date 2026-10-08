import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Tab from "@mui/material/Tab";
import Badge from "@mui/material/Badge";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { Chip, Tabs } from "@mui/material";
import axios from "axios";
import { BASE_URL, companyCode } from "../databaseName";

import OpenEstimationList from "./EstimationItems/OpenEstimationList";
import CloseEstimationList from "./EstimationItems/ClosedEstimationList";

const EstimationDashboard = () => {
  const [value, setValue] = useState(0);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [openEstimationCount, setOpenEstimationCount] = useState(null);
  const [closeEstimationCount, setCloseEstimationCount] = useState(null);
  const [totalEstimationCount, setTotalEstimationCount] = useState(null);

  const handleChange = (_, newValue) => {
    setValue(newValue);
  };

  const getTabLabel = (label, count, badgeColor) => {
    const badgeStyle = {
      "& .MuiBadge-badge": {
        backgroundColor: badgeColor,
        color: "#fff",
        fontSize: "0.7rem",
        padding: "0 6px",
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

  useEffect(() => {
    onFetchOpenEstimationCount();
    onFetchCloseEstimationCount();
  }, []);

  useEffect(() => {
    const total =
      Number(openEstimationCount || 0) +
      Number(closeEstimationCount || 0);

    setTotalEstimationCount(total);
  }, [openEstimationCount, closeEstimationCount]);

  const onFetchOpenEstimationCount = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST_EST_NEW&deptno=HO&JobNo=NA&searchKey=NA`
      );

      const data = response.data[0].TotalCount;

      console.log("Open Estimation Count:", data);

      setOpenEstimationCount(data);
    } catch (err) {
      console.error(
        "Error While fetching estimation count ... ",
        err
      );
    }
  };

  const onFetchCloseEstimationCount = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST_EST_JOB&deptno=HO&JobNo=NA&searchKey=NA`
      );

      const data = response.data[0].TotalCount;

      console.log("Close Estimation Count:", data);

      setCloseEstimationCount(data);
    } catch (err) {
      console.error(
        "Error While fetching estimation count ... ",
        err
      );
    }
  };

  return (
    <div className="dashboardContainer px-3 sm:px-4 py-2">
      {/* Header */}
      {/* <div className="flex items-center gap-3 px-2 py-3 mb-2">
             <h1 className="pl-2 pt-2 text-2xl font-bold tracking-tight text-slate-900">
       
          Estimation Dashboard
        </h1>

        <Chip
          label={totalEstimationCount || 0}
          color="primary"
          size="small"
        />
      </div> */}

        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <h1 className="pl-4 pt-4 text-2xl font-bold tracking-tight text-slate-900">
              Estimation Dashboard
            </h1>
      
            <Chip
              label={totalEstimationCount || 0}
              color="primary"
              size="small"
            />
          </div>
        </div>

      <Box sx={{ width: "100%" }}>
        {/* Tabs */}
        <Tabs
          value={value}
          onChange={handleChange}
          aria-label="estimation tabs"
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
              "Open Estimations",
              openEstimationCount,
              "#1976E6"
            )}
          />

          <Tab
            sx={{
              flex: 1,
            }}
            label={getTabLabel(
              "Closed Estimations",
              closeEstimationCount,
              "#1976E6"
            )}
          />
        </Tabs>

        {/* Content */}
        <Box sx={{ mt: 0 }}>
          {value === 0 && <OpenEstimationList />}
          {value === 1 && <CloseEstimationList />}
        </Box>
      </Box>
    </div>
  );
};

export default EstimationDashboard;