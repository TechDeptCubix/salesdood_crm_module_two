import { Chip, MenuItem, TextField } from "@mui/material";
import { ArrowRight, CheckCircle, Clock, X } from "lucide-react";
import React from "react";

const SampleIssueGeneral = ({
  WorkOrderData,
  setWorkOrderData,
  dummyCustomer,
}) => {
  const status = {
    approval: "Approved",
    currentStatus: "Normal",
  };

  const salesPersons = [
    { id: 1, name: "John Doe" },
    { id: 2, name: "Jane Smith" },
    { id: 3, name: "Michael Brown" },
  ];

  const coordinators = [
    { id: 1, name: "Alice Johnson" },
    { id: 2, name: "Bob Williams" },
    { id: 3, name: "Emma Davis" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-3">
      {/* Top Section: DM Iss & Date */}
      <div className="lg:col-span-4 col-span-1 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Dm Iss:</span>
            <span className="text-red-600 font-bold text-base leading-tight">
              {WorkOrderData?.documentNo || "123465"}
            </span>
          </div>
          <TextField
            label="Date"
            type="date"
            variant="outlined"
            size="small"
            value={
              WorkOrderData?.purchaseDate ||
              new Date().toISOString().split("T")[0]
            }
            onChange={(e) =>
              setWorkOrderData({
                ...WorkOrderData,
                purchaseDate: e.target.value,
              })
            }
            InputLabelProps={{ shrink: true }}
            sx={{
              minWidth: "140px",
              "& .MuiInputBase-root": { height: "36px" },
            }}
          />
        </div>

        {/* DR/CR Cards */}
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-1 bg-emerald-50 border border-emerald-200 rounded-lg p-2">
            <div className="flex items-center gap-1">
              <span className="text-xs font-semibold text-emerald-100 bg-emerald-700 rounded-full px-2 py-0.5">
                Dr:
              </span>
              <span className="text-sm font-bold text-emerald-900">
                12600026
              </span>
            </div>
            <span className="text-xs text-emerald-700 font-medium">
              SAMPLE STOCK STORE
            </span>
          </div>

          <div className="flex flex-col gap-1 bg-blue-50 border border-blue-200 rounded-lg p-2">
            <div className="flex items-center gap-1">
              <span className="text-xs font-semibold text-blue-100 bg-blue-700 rounded-full px-2 py-0.5">
                Cr:
              </span>
              <span className="text-sm font-bold text-blue-900">12500001</span>
            </div>
            <span className="text-xs text-blue-700 font-medium">STOCK</span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 col-span-1">
        <div className="grid grid-cols-2 gap-2">
          <TextField
            select
            label="Sales Person"
            variant="outlined"
            size="small"
            fullWidth
            value={WorkOrderData?.salesPersonId || ""}
            onChange={(e) =>
              setWorkOrderData({
                ...WorkOrderData,
                salesPersonId: e.target.value,
              })
            }
          >
            {salesPersons.map((person) => (
              <MenuItem key={person.id} value={person.id}>
                {person.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Coordinator"
            variant="outlined"
            size="small"
            fullWidth
            value={WorkOrderData?.coordinatorId || ""}
            onChange={(e) =>
              setWorkOrderData({
                ...WorkOrderData,
                coordinatorId: e.target.value,
              })
            }
          >
            {coordinators.map((coord) => (
              <MenuItem key={coord.id} value={coord.id}>
                {coord.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Proposal Number"
            variant="outlined"
            size="small"
            fullWidth
            value={WorkOrderData?.proposalNumber || ""}
            InputProps={{ readOnly: true }}
          />

          <TextField
            label="Lead Ref"
            variant="outlined"
            size="small"
            fullWidth
            value={WorkOrderData?.leadRef || ""}
            InputProps={{ readOnly: true }}
          />
        </div>
      </div>

      <div className="lg:col-span-4 col-span-1">
        <div className="bg-gradient-to-r from-slate-100 to-gray-100 border border-gray-200 rounded-lg p-2.5 shadow-sm relative">
          <div className="flex flex-col gap-2">
            <h4
              title={dummyCustomer?.name}
              className="font-semibold text-sm text-teal-700 truncate"
            >
              {dummyCustomer?.name}
            </h4>
            <div className="flex justify-end">
              <div className="flex items-center gap-1 px-2 py-1 bg-blue-600 rounded-full font-medium">
                <span className="text-white text-xs">Acc:</span>
                <span className="text-blue-600 bg-white px-2 py-0.5 rounded-full text-xs font-semibold">
                  {dummyCustomer?.account || 0}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={() => {}}
            className="absolute -top-1.5 -right-1.5 text-gray-400 hover:text-gray-500 bg-white hover:bg-gray-50 p-1 rounded-full transition-all duration-200"
            title="Remove Selected customer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SampleIssueGeneral;
