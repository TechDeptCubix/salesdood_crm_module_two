import React from "react";
import { TextField } from "@mui/material";
import RelatedDocs from "../modals/RelatedDocs";
import QuotationDocs from "../modals/QuotationDocs";

const CustomerDetailsTab = ({ selectedLead , subject ,setCustomerSubject , customerTRN , setCustomerTRN }) => {
  console.log("selectedLead from customer Details:", selectedLead);


  const handleTRNChange = (event) => {
    setCustomerTRN(event.target.value);
  };
  const handleSubjectChange = (event) => {
    setCustomerSubject(event.target.value); // Update the TRN value based on user input
  };

  return (
    <div>
    <div className="grid grid-cols-5 gap-4 mb-4">
      {/* <TextField
        label="Lead ID"
        size="small"
        variant="standard"
        value={selectedLead?.lead_id}
      /> */}
      {/* <p> Lead {selectedLead?.lead_id}</p> */}
      <TextField
        label="Attention Person Info"
        size="small"
        variant="standard"
        value={selectedLead?.lead_primarycontact}
      />
      <TextField
        label="Customer Reference Number"
        value="32053"
        size="small"
        variant="standard"
      />
      <TextField
        label="Subject"
        size="small"
        variant="standard"
        value={subject}
        onChange={handleSubjectChange}
      />
      <TextField
        label="TRN"
        value={customerTRN}
        size="small"
        variant="standard"
        onChange={handleTRNChange}
      />
    </div>

<div className="flex justify-between items-center gap-4">

      <TextField
        label="Organization Address"
        value={
          [
            selectedLead?.lead_streetaddress,
            selectedLead?.lead_territory,
            selectedLead?.lead_country,
            selectedLead?.lead_city,
            selectedLead?.lead_appartment,
            selectedLead?.lead_area,
            selectedLead?.lead_location,
          ]
            .filter((field) => field && field.trim() !== "")
            .join(", ") || "New Address"
        }
        size="x-large"
        fullWidth
        multiline
        variant="standard"
        InputProps={{
          style: { fontSize: "1rem" },
        }}
        />

      <div className="flex justify-center items-center gap-6">
        <RelatedDocs />
        <QuotationDocs />
      </div>
    </div>
    </div>
  );
};

export default CustomerDetailsTab;
