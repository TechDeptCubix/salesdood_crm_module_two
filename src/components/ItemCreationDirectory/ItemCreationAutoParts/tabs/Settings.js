import React, { useState } from "react";
import { Tabs, Tab, Box } from "@mui/material";
import { TabContext, TabPanel } from "@mui/lab";
const Settings = ({formData,setFormData}) => {
//   const [theme, setTheme] = useState("light");
  return (
    <Box p={2}>
      <h2>Settings</h2>
      <select value={formData.theme} onChange={(e) => setFormData({...formData , theme: e.target.value})}>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </Box>
  );
};

export default Settings;
