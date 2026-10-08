import React, { useState, useEffect } from "react";
import {
  MenuItem,
  TextField,
  Grid,
  InputAdornment,
  IconButton,
} from "@mui/material";
import dayjs from "dayjs";

const PartsIssueGeneral = ({ jobData }) => {
  const [barcodeLinks, setBarcodeLinks] = useState({});

  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem("barcodeLinkingData") || "{}");
      setBarcodeLinks(data);
    } catch (e) {
      console.error("Error reading barcode linking data:", e);
    }
  }, []);

  return (
    <div className="p-3 mt-3 space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <TextField
        fullWidth
        size="small"
        label="Job No"
        value={jobData?.Jno || ""}
        InputProps={{ readOnly: true }}
      />

      {/* <TextField
        fullWidth
        size="small"
        label="Customer"
        value={jobData?.Customer || ""}
        InputProps={{ readOnly: true }}
      />

      <TextField
        fullWidth
        size="small"
        label="Mobile"
        value={jobData?.Mobile || ""}
        InputProps={{ readOnly: true }}
      />

      <TextField
        fullWidth
        size="small"
        label="Reg No"
        value={jobData?.Regno || ""}
        InputProps={{ readOnly: true }}
      />

      <TextField
        fullWidth
        size="small"
        label="Status"
        value={jobData?.STATUS || ""}
        InputProps={{ readOnly: true }}
      /> */}

      {/* <Grid item xs={6}>
          <TextField
            fullWidth
            size="small"
            label="Invoice No"
            value={jobData?.inv_no || ""}
            InputProps={{ readOnly: true }}
          />
        </Grid> */}

      {/* <Grid item xs={6}>
          <TextField
            fullWidth
            size="small"
            label="Job Total"
            value={jobData?.Job_Total || ""}
            InputProps={{ readOnly: true }}
          />
        </Grid> */}

      {/* <Grid item xs={6}>
          <TextField
            fullWidth
            size="small"
            label="RV Amount"
            value={jobData?.Rvamount || ""}
            InputProps={{ readOnly: true }}
          />
        </Grid> */}

      {/* <TextField
        fullWidth
        size="small"
        label="Date"
        value={jobData?.DATE ? dayjs(jobData.DATE).format("DD/MM/YYYY") : ""}
        InputProps={{ readOnly: true }}
      /> */}

      {/* <Grid item xs={6}>
          <TextField
            fullWidth
            size="small"
            label="Delivery Date"
            value={
              jobData?.DELIV_DATE
                ? dayjs(jobData.DELIV_DATE).format("DD/MM/YYYY")
                : ""
            }
            InputProps={{ readOnly: true }}
          />
        </Grid> */}
    </div>

      {/* Barcode Linking Table */}
      {Object.keys(barcodeLinks).length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <h3 className="text-sm font-semibold text-slate-700">Linked Barcodes</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left text-xs font-bold text-slate-600 uppercase tracking-widest px-4 py-2.5">Item Code</th>
                  <th className="text-left text-xs font-bold text-slate-600 uppercase tracking-widest px-4 py-2.5">Linked Barcodes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {Object.entries(barcodeLinks).map(([itemCode, entry]) => (
                  <tr key={itemCode} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-mono font-semibold text-slate-800">{itemCode}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        {entry.barcodes.map((bc) => (
                          <span key={bc} className="text-xs font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                            {bc}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
  </div>
  );
};

export default PartsIssueGeneral;
