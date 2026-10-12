import React, { useState } from 'react';
import {
  Checkbox,
  FormControlLabel,
  Button,
  Select,
  MenuItem,
  Chip,
  IconButton,
} from '@mui/material';
import { FilterList, CloudDownload } from '@mui/icons-material';

const reports = [
  { time: '25 Mar 2025 02:45 PM' },
  { time: '04 Mar 2025 11:03 AM' },
  { time: '04 Mar 2025 11:02 AM' },
];

const IncomeReport = () => {
  const [income, setIncome] = useState(true);
  const [expense, setExpense] = useState(false);
  const [includePending, setIncludePending] = useState(false);
  const [selectedDate, setSelectedDate] = useState('Today');

  return (
    <div className="p-6 bg-white rounded-lg shadow overflow-y-scroll h-screen scrollbar-none">
      {/* Header */}
      <h2 className="text-xl font-semibold mb-4 text-gray-800">Income Report</h2>

      {/* Checkbox Section */}
      <div className="border p-4 rounded-md mb-6">
        <div className="flex space-x-6 mb-4">
          <FormControlLabel
            control={<Checkbox checked={income} onChange={() => setIncome(!income)} />}
            label="Income"
          />
          <FormControlLabel
            control={<Checkbox checked={expense} onChange={() => setExpense(!expense)} />}
            label="Expense"
          />
        </div>

        <FormControlLabel
          control={
            <Checkbox
              checked={includePending}
              onChange={() => setIncludePending(!includePending)}
            />
          }
          label="Include pending payments"
        />

        {/* Date and Generate Button */}
        <div className="flex items-center justify-between mt-4">
          <div>
            <span className="text-gray-600 mr-2">Select Date (Invoice Date wise Report)</span>
            <Select
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              size="small"
              className="w-32"
            >
              <MenuItem value="Today">Today</MenuItem>
              <MenuItem value="This Week">This Week</MenuItem>
              <MenuItem value="This Month">This Month</MenuItem>
            </Select>
          </div>
        </div>
          <Button fullWidth variant="contained" color="primary" className="px-10" sx={{marginTop:'8px'}}>
            GENERATE
          </Button>
      </div>

      {/* Reports Section */}
      <div>
        <Chip
          label="THIS_MONTH"
          size="small"
          className="mb-3 !text-xs !bg-teal-100 !text-teal-700"
        />

        {reports.map((report, index) => (
          <div key={index} className="flex justify-between items-center mb-3 border-b pb-2">
            <div className="text-gray-700">{report.time}</div>
            <div className="flex space-x-2">
              <Button
                variant="outlined"
                size="small"
                startIcon={<CloudDownload fontSize="small" />}
              >
                CSV
              </Button>
              <Button variant="outlined" size="small">
                OPEN IN DRIVE
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Filter Icon */}
      <div className="absolute top-6 right-6">
        <IconButton>
          <FilterList />
        </IconButton>
      </div>
    </div>
  );
};

export default IncomeReport;
