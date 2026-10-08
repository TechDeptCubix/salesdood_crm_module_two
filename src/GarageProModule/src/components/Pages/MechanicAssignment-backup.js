import React, { useEffect, useState } from "react";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";
import { Typography } from "@mui/material";
import WorkScheduling from "./MechanicAssignmentItems/WorkScheduling";
import TimeLoggingMechanicList from "./MechanicAssignmentItems/TimeLoggingMechanicList";
import axios from "axios";
import { BASE_URL, companyCode } from "../databaseName";

const MechanicAssignmentBackup = () => {
  const [value, setValue] = useState("1");

  const handleTabChange = (event, newValue) => {
    setValue(newValue);
  };

  useEffect(() => {
    fetchMechanicList();
  }, []);

  const [mechanicList, setMechanicList] = useState([]);

  const fetchMechanicList = async () => {
    try {
      const response = await axios(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=SERVICE_OPEN&deptno=HO&JobNo=NA&searchKey=NA`
      );
      if (response.status === 200) {
        const data = response.data;
        console.log("Mechanic Data:", data);
        setMechanicList(data);
      } else {
        console.error("Error fetching mechanic data:", response.statusText);
      }
    } catch (error) {
      console.error("Error fetching mechanic data:", error);
    }
  };

  return (
    <div className="p-6 w-full  mx-auto">
      {/* Tabs */}
      <div className="tabContainer">
        <Box sx={{ width: "100%", typography: "body1" }}>
          <WorkScheduling mechanicList={mechanicList} />
        </Box>
      </div>
    </div>
  );
};

export default MechanicAssignmentBackup;
