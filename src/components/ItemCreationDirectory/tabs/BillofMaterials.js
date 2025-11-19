import React, { useState } from "react";
import { Tabs, Tab, Box } from "@mui/material";
import { TabContext, TabPanel } from "@mui/lab";
import BillOfMaterialsTable from "./BillOfMaterialsTable";

const BillofMaterials = ({ formData, setFormData }) => {
  return (
    <div>
     
      <BillOfMaterialsTable />
    </div>
  );
};

export default BillofMaterials;
