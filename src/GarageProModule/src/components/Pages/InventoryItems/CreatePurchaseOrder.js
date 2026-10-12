import React from "react";
import {
  TextField,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Button,
} from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";

const CreatePurchaseOrder = () => {
  return (
    <div className="p-6 bg-white rounded-lg shadow-md min-h-screen">
      <h2 className="text-2xl font-semibold mb-6">Create Purchase Order</h2>

      {/* Select Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <TextField
          select
          fullWidth
          label="Vendor Name"
          variant="outlined"
          size="small"
        >
          <MenuItem value="">Select Vendor</MenuItem>
          <MenuItem value="Vendor A">Vendor A</MenuItem>
          <MenuItem value="Vendor B">Vendor B</MenuItem>
        </TextField>

        <TextField
          select
          fullWidth
          label="Repair Order Number"
          variant="outlined"
          size="small"
        >
          <MenuItem value="">Select Repair Order</MenuItem>
          <MenuItem value="RO123">RO123</MenuItem>
          <MenuItem value="RO456">RO456</MenuItem>
        </TextField>
      </div>

      {/* Checkboxes */}
      <div className="mb-6">
        <FormControlLabel
          control={<Checkbox color="primary" />}
          label="Tax Applicable"
        />
        <FormControlLabel
          control={<Checkbox color="primary" />}
          label="Show Purchase Prediction Qty in the Base Unit (based on last 3 months)"
        />
      </div>

      {/* Add Part Button */}
      <div className="flex justify-end mb-4">
        <Button
          variant="contained"
          color="success"
          startIcon={<AddCircleOutlineIcon />}
          className="capitalize"
        >
          Part
        </Button>
      </div>

      {/* Table */}
      <div className="overflow-auto">
        <table className="min-w-full border-t border-gray-200 text-sm text-left">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="px-4 py-3">PART NO – PART NAME</th>
              <th className="px-4 py-3">RACK ID</th>
              <th className="px-4 py-3">ORDER QTY (UNIT)</th>
              <th className="px-4 py-3">PURCHASE PRICE</th>
            </tr>
          </thead>
          <tbody>
            {/* Empty row example */}
            <tr className="border-t">
              <td className="px-4 py-2 text-gray-400 italic" colSpan={4}>
                No parts added yet.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CreatePurchaseOrder;

