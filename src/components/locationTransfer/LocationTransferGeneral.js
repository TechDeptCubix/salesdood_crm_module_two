import { Chip, MenuItem, TextField, Grid } from "@mui/material";
import React, { useEffect, useState } from "react";
import useApi from "../../hooks/useApi";
import { workOrderData } from "../salesInvoice/data";

const LocationTransferGeneral = ({
  WorkOrderData,
  setWorkOrderData, setCurrentLocation,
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
  type = "SAMPLEISSUE",
}) => {
  const { request, loading } = useApi();
  const [salesmanList, setSalesmanList] = useState([]);
  const [coordinatorList, setCoordinatorList] = useState([]);
  const isSampleIssue = type === "SAMPLERETURN";

  const displayDrAccount = isSampleIssue ? crAccount : drAccount;
  const displayDrDesc = isSampleIssue ? crDesc : drDesc;

  const displayCrAccount = isSampleIssue ? drAccount : crAccount;
  const displayCrDesc = isSampleIssue ? drDesc : crDesc;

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
      `${BASE_URL}/api/CpaysCount/${COMPANY_CODE}/LOCATONLIST_ALL/-/-`,
      setSalesmanList
    );


  }, []);
  console.log("salesmanList", salesmanList)
  useEffect(() => {
    const defaultLocation =
      localStorage.getItem("departmentLocation") || "";

    if (defaultLocation) {
      setWorkOrderData(prev => ({
        ...prev,
        salespersonId: defaultLocation,
      }));

      setCurrentLocation(defaultLocation);
    }
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-3">
      <div className="lg:col-span-4 col-span-1 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Loc No</span>
            <span className="text-red-600 font-bold text-base leading-tight">
              {WorkOrderData?.documentNo || "-"}
            </span>
          </div>
          <TextField
            label="Trfr Date"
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

      </div>

      <div className="lg:col-span-4 col-span-1">
        <div className="grid grid-cols-2 gap-2">
          <TextField
            select
            label="From"
            variant="outlined"
            size="small"
            fullWidth
            // slotProps={{
            //   input: {
            //     readOnly: true,
            //   },
            // }}
            value={WorkOrderData?.salespersonId || ""}
            onChange={(e) => {
              const selectedLocation = e.target.value;

              setWorkOrderData({
                ...WorkOrderData,
                salespersonId: selectedLocation,
                from_location_name:
                  salesmanList?.find(
                    item => item.loc_code === selectedLocation
                  )?.DESC || "",
              });

              setCurrentLocation(selectedLocation);
            }}
          >

            {salesmanList?.map((person) => (
              <MenuItem key={person.loc_code} value={person.loc_code}>
                {person.loc_code} - {person.DESC}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="To"
            variant="outlined"
            size="small"
            fullWidth
            value={WorkOrderData?.cordinatorid || ""}
            onChange={(e) =>
              setWorkOrderData({
                ...WorkOrderData,
                cordinatorid: e.target.value,
                to_location_name: salesmanList?.filter(itemForFilter => itemForFilter.loc_code === e.target.value)[0]?.DESC
              })
            }
          >
            {salesmanList?.map((coord, index) => (
              <MenuItem key={coord.loc_code} value={coord.loc_code}>
                {coord.DESC}
              </MenuItem>
            ))}
          </TextField>
        </div>
      </div>

    </div>
  );
};

export default LocationTransferGeneral;
