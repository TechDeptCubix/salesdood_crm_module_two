import React, { useState } from "react";
import { Tabs, Tab, Box } from "@mui/material";
import { TabContext, TabPanel } from "@mui/lab";

const Details = ({formData , setFormData}) => {
    // const [name, setName] = useState("");
  return (
    <Box p={2}>
      <h2>Details</h2>
      <input
        type="text"
        placeholder="Enter Name"
        value={formData.name}
        onChange={(e) => setFormData({...formData , name : e.target.value})}
      />
    </Box>
  );
};

export default Details;
