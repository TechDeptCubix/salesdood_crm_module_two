import { Chip, MenuItem, TextField, Grid } from "@mui/material";
import React, { useEffect, useState } from "react";
import useApi from "../../hooks/useApi";
import { workOrderData } from "../salesInvoice/data";

const SampleIssueGeneral = ({
  WorkOrderData,
  setWorkOrderData,
  drAccount,
  setDrAccount,
  drDesc,
  setDrDesc,
  crAccount,
  setCrAccount,
  crDesc,
  setCrDesc,
  BASE_URL,
  COMPANY_CODE,
  DEPARTMENT_NO,
}) => {
  const { request, loading } = useApi();
  const [salesmanList, setSalesmanList] = useState([]);
  const [coordinatorList, setCoordinatorList] = useState([]);

  const fetchList = async (url, setter) => {
    try {
      const response = await request({
        url,
        method: "GET",
        timeout: 10000,
      });
      setter(response || []);
    } catch (err) {
      console.error("Fetch error:", err);
      setter([]);
    }
  };

  useEffect(() => {
    fetchList(
      `${BASE_URL}/api/MasterCount/${COMPANY_CODE}/SALESPERSONLIST/-/${DEPARTMENT_NO}`,
      setSalesmanList
    );

    fetchList(
      `${BASE_URL}/api/CpaysCount/${COMPANY_CODE}/CORDMASTERLIST/-/-`,
      setCoordinatorList
    );
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-3">
      <div className="lg:col-span-4 col-span-1 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Dm Iss:</span>
            <span className="text-red-600 font-bold text-base leading-tight">
              {WorkOrderData?.documentNo || "-"}
            </span>
          </div>
          <TextField
            label="Date"
            type="date"
            variant="outlined"
            size="small"
            value={
              WorkOrderData?.date || new Date().toISOString().split("T")[0]
            }
            onChange={(e) =>
              setWorkOrderData({
                ...WorkOrderData,
                date: e.target.value,
              })
            }
            InputLabelProps={{ shrink: true }}
            sx={{
              minWidth: "140px",
              "& .MuiInputBase-root": { height: "36px" },
            }}
          />
        </div>

        <Grid container spacing={1}>
          {/* DR Account */}
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              label="Dr Account"
              value={drAccount}
              onChange={(e) => setDrAccount(e.target.value)}
            />
            <TextField
              fullWidth
              size="small"
              label="DR Description"
              value={drDesc}
              onChange={(e) => setDrDesc(e.target.value)}
              sx={{ mt: 1 }}
            />
          </Grid>

          {/* CR Account */}
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              label="Cr Account"
              value={crAccount}
              onChange={(e) => setCrAccount(e.target.value)}
            />
            <TextField
              fullWidth
              size="small"
              label="CR Description"
              value={crDesc}
              onChange={(e) => setCrDesc(e.target.value)}
              sx={{ mt: 1 }}
            />
          </Grid>
        </Grid>
      </div>

      <div className="lg:col-span-4 col-span-1">
        <div className="grid grid-cols-2 gap-2">
          <TextField
            select
            label="Sales Person"
            variant="outlined"
            size="small"
            fullWidth
            value={WorkOrderData?.salespersonId || ""}
            onChange={(e) =>
              setWorkOrderData({
                ...WorkOrderData,
                salespersonId: e.target.value,
              })
            }
          >
            {salesmanList?.map((person) => (
              <MenuItem key={person.EMP_ID} value={person.EMP_ID}>
                {person.NAME}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Coordinator"
            variant="outlined"
            size="small"
            fullWidth
            value={WorkOrderData?.cordinatorid || ""}
            onChange={(e) =>
              setWorkOrderData({
                ...WorkOrderData,
                cordinatorid: e.target.value,
              })
            }
          >
            {coordinatorList?.map((coord, index) => (
              <MenuItem key={coord.code} value={coord.code}>
                {coord.Salesperson_Name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Proposal Number"
            variant="outlined"
            size="small"
            fullWidth
            value={WorkOrderData?.proposalNo || ""}
            InputProps={{ readOnly: true }}
          />

          {/* <TextField
            label="Lead Ref"
            variant="outlined"
            size="small"
            fullWidth
            value={WorkOrderData?.leadRef || ""}
            InputProps={{ readOnly: true }}
          /> */}
        </div>
      </div>

      {/* Customer Section as MUI Fields */}
      <div className="lg:col-span-4 col-span-2">
        <Grid container spacing={1}>
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              label="Customer Name"
              value={WorkOrderData?.customer || ""}
              InputProps={{ readOnly: true }}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              label="Customer Acc"
              value={WorkOrderData?.customerAcc || ""}
              InputProps={{ readOnly: true }}
            />
          </Grid>
        </Grid>
      </div>
    </div>
  );
};

export default SampleIssueGeneral;
