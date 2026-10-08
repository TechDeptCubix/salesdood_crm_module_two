import React, { useState } from "react";
import {
  Button,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Typography,
  IconButton,
} from "@mui/material";
import { Print, Save, FileDownload } from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";

const ProfitAndLoss = () => {
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  return (
    <div className="p-4 space-y-4 bg-white rounded shadow">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-2 sm:space-y-0">
        <Typography variant="h6" className="font-semibold text-gray-800">
          Profit and Loss
        </Typography>

        <div className="space-x-2">
          <Button variant="contained" color="success" startIcon={<Print />}>
            Print Preview
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<FileDownload />}
          >
            Export (XLSX)
          </Button>
          <Button variant="contained" color="info" startIcon={<Save />}>
            Save
          </Button>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap gap-4 items-center text-sm">
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <div className="flex flex-wrap gap-4 items-center text-sm">
            {/* Start Date Picker */}
            <DatePicker
              label="Start Date"
              value={startDate}
              onChange={(newValue) => setStartDate(newValue)}
              slotProps={{
                textField: { size: "small", className: "min-w-[160px]" },
              }}
            />

            {/* End Date Picker */}
            <DatePicker
              label="End Date"
              value={endDate}
              onChange={(newValue) => setEndDate(newValue)}
              slotProps={{
                textField: { size: "small", className: "min-w-[160px]" },
              }}
            />
          </div>
        </LocalizationProvider>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border rounded">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-100 text-gray-700 border-b">
            <tr>
              <th className="px-3 py-2"> </th>
              <th className="px-3 py-2 text-right">2021</th>
              <th className="px-3 py-2 text-right">2020</th>
              <th className="px-3 py-2 text-right">%</th>
            </tr>
          </thead>
          <tbody>
            {/* Income Section */}
            <tr className="font-semibold bg-gray-50">
              <td className="px-3 py-2">Income</td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
            <tr>
              <td className="px-6 py-2">Gross Profit</td>
              <td className="px-3 py-2 text-right text-red-500">- $5,255.06</td>
              <td className="px-3 py-2 text-right">$0.00</td>
              <td className="px-3 py-2 text-right">n/a</td>
            </tr>
            <tr>
              <td className="px-6 py-2">Operating Income</td>
              <td className="px-3 py-2 text-right text-red-500">- $5,255.06</td>
              <td className="px-3 py-2 text-right">$0.00</td>
              <td className="px-3 py-2 text-right">n/a</td>
            </tr>

            {/* Expenses Section */}
            <tr className="font-semibold bg-gray-50">
              <td className="px-3 py-2">Expenses</td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
            <tr>
              <td className="px-6 py-2">Gastos Operativos</td>
              <td className="px-3 py-2 text-right">$135,616.70</td>
              <td className="px-3 py-2 text-right">$0.00</td>
              <td className="px-3 py-2 text-right">n/a</td>
            </tr>
            <tr>
              <td className="px-8 py-2">Costo de Mercadería Vendida</td>
              <td className="px-3 py-2 text-right">$135,616.70</td>
              <td className="px-3 py-2 text-right">$0.00</td>
              <td className="px-3 py-2 text-right">n/a</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProfitAndLoss;
