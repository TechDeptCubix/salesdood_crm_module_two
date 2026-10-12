import React from "react";
import { Button, Chip } from "@mui/material";
import { ArrowUpward } from "@mui/icons-material";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";
// import Tabs from "@mui/material/Tabs";

const transactions = [
  {
    title: "Driver commission",
    tag: "BM Pvt Ltd",
    date: "25 Mar 2025 03:39 PM",
    amount: "AED 50.00",
    type: "credit",
  },
  {
    title: "Outside labour",
    tag: "Contribute",
    date: "24 Mar 2025 12:26 PM",
    amount: "AED 100.00",
    type: "debit",
  },
  {
    title: "Abdul",
    date: "18 Mar 2025 08:59 AM",
    amount: "AED 100.00",
    type: "debit",
  },
  {
    title: "Clearance expense",
    tag: "Ahmed M Khan",
    date: "13 Mar 2025 11:51 AM",
    amount: "AED 50.00",
    type: "credit",
  },
  {
    title: "Petrol",
    tag: "Ahmed M Khan",
    date: "01 Mar 2025 12:59 PM",
    amount: "AED 10.50",
    type: "debit",
  },
];

const Accounts = () => {
  const [value, setValue] = React.useState("1");

  const handleTabChange = (event, newValue) => {
    setValue(newValue);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      {/* Tabs */}
      <div className="flex justify-between mb-4">
        <h2 className="text-lg font-medium text-gray-800">Accounts</h2>
      </div>

      <div className="tabContainer">
        <Box sx={{ width: "100%", typography: "body1" }}>
          <TabContext value={value}>
            <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
              <TabList
                onChange={handleTabChange}
                aria-label="lab API tabs example"
                variant="fullWidth"
              >
                <Tab
                  label="Expense"
                  value="1"
                  sx={{
                    textTransform: "none",
                  }}
                />
                <Tab
                  label="Part Purchase"
                  value="2"
                  sx={{ textTransform: "none" }}
                />
                <Tab label="Income" value="3" sx={{ textTransform: "none" }} />
              </TabList>
            </Box>
            <TabPanel value="1" >
              <div  className="h-[70%] overflow-y-scroll">

              {/* Add Expense Button */}
              <div className="mb-4">
                <Button variant="contained" color="primary" size="small">
                  + Add Expense
                </Button>
              </div>
              {/* Transactions */}
              <div className="space-y-4">
                {transactions.map((tx, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center border-b pb-2"
                  >
                    <div>
                      <div className="text-gray-800 font-medium">
                        {tx.title}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center space-x-2">
                        {tx.tag && (
                          <Chip
                            label={tx.tag}
                            size="small"
                            className="!text-xs !bg-gray-100"
                          />
                        )}
                        <span>{tx.date}</span>
                      </div>
                    </div>
                    <div
                      className={`text-sm font-semibold ${
                        tx.type === "credit" ? "text-red-500" : "text-green-600"
                      }`}
                    >
                      {tx.type === "credit" && (
                        <Chip
                          label="Credit"
                          color="error"
                          size="small"
                          className="mr-2 !text-xs"
                        />
                      )}
                      {tx.amount}
                    </div>
                  </div>
                ))}
              </div>
              {/* Summary */}
              <div className="mt-6 p-4 bg-gray-50 rounded-md text-sm">
                <div className="flex justify-between mb-1">
                  <span className="text-gray-600">Income</span>
                  <span className="font-semibold">AED 279,379.15</span>
                </div>
                <div className="flex justify-between mb-1">
                  <span className="text-gray-600">Expense</span>
                  <span className="font-semibold">AED 16,958.98</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Payable</span>
                  <span className="text-red-500 font-semibold">
                    AED 22,835.91 (Credit)
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t mt-2">
                  <span className="text-gray-800 font-semibold">Net</span>
                  <div className="flex items-center text-teal-600 font-bold">
                    <ArrowUpward fontSize="small" />
                    AED 262,420.17
                  </div>
                </div>
              </div>
              </div>

            </TabPanel>
            <TabPanel value="2">Item Two</TabPanel>
            <TabPanel value="3">Item Three</TabPanel>
          </TabContext>
        </Box>
      </div>
    </div>
  );
};

export default Accounts;
