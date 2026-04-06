import {
  MenuItem,
  TextField,
  Grid,
  InputAdornment,
  IconButton,
} from "@mui/material";
import React, { useEffect, useState, useCallback } from "react";
import useApi from "../../hooks/useApi";
import { Search } from "lucide-react";
import Modal from "../common/CommonModal";
import CreditCustomerList from "../common/CreditCustomerList";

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
  type = "SAMPLEISSUE",
  isDirectEntry = true,
  mode = "new",
}) => {
  const { request } = useApi();
  const [salesmanList, setSalesmanList] = useState([]);
  const [coordinatorList, setCoordinatorList] = useState([]);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [activeAccountType, setActiveAccountType] = useState(null); // 'dr' or 'cr'
  const isSampleReturn = type === "SAMPLERETURN";

  const displayDrAccount = isSampleReturn ? crAccount : drAccount;
  const displayDrDesc = isSampleReturn ? crDesc : drDesc;

  const displayCrAccount = isSampleReturn ? drAccount : crAccount;
  const displayCrDesc = isSampleReturn ? drDesc : crDesc;

  useEffect(() => {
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

    fetchList(
      `${BASE_URL}/api/MasterCount/${COMPANY_CODE}/SALESPERSONLIST/-/${DEPARTMENT_NO}`,
      setSalesmanList,
    );

    fetchList(
      `${BASE_URL}/api/CpaysCount/${COMPANY_CODE}/CORDMASTERLIST/-/-`,
      setCoordinatorList,
    );
  }, [BASE_URL, COMPANY_CODE, DEPARTMENT_NO]);

  const handleAccountSelect = (account) => {
    if (activeAccountType === "dr") {
      setDrAccount(account.ACCOUNT || "");
      console.log("drAccount", account.ACCOUNT);
      setDrDesc(account.DESCRIPTION || "");
    } else if (activeAccountType === "cr") {
      setCrAccount(account.ACCOUNT || "");
      setCrDesc(account.DESCRIPTION || "");
      console.log("crAccount", account.ACCOUNT);
    } else if (activeAccountType === "customer") {
      setWorkOrderData({
        ...WorkOrderData,
        customer: account.DESCRIPTION || "",
        customerAcc: account.ACCOUNT || "",
      });
    }
    setIsAccountModalOpen(false);
    setActiveAccountType(null);
  };

  const handleKeyDown = useCallback(
    (e, type) => {
      if (e.key === "F2" && isDirectEntry && mode !== "view") {
        setActiveAccountType(type);
        setIsAccountModalOpen(true);
      }
    },
    [isDirectEntry, mode],
  );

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
              value={displayDrAccount}
              onKeyDown={(e) => handleKeyDown(e, isSampleReturn ? "cr" : "dr")}
              slotProps={{
                input: {
                  readOnly: true,
                  endAdornment: isDirectEntry && mode !== "view" && (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setActiveAccountType(isSampleReturn ? "cr" : "dr");
                          setIsAccountModalOpen(true);
                        }}
                      >
                        <Search size={16} />
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            <TextField
              fullWidth
              size="small"
              label="DR Description"
              value={displayDrDesc}
              sx={{ mt: 1 }}
              slotProps={{
                input: { readOnly: true },
              }}
            />
          </Grid>

          {/* CR Account */}
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              label="Cr Account"
              value={displayCrAccount}
              onKeyDown={(e) => handleKeyDown(e, isSampleReturn ? "dr" : "cr")}
              slotProps={{
                input: {
                  readOnly: !isDirectEntry || mode === "view",
                  endAdornment: isDirectEntry && mode !== "view" && (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setActiveAccountType(isSampleReturn ? "dr" : "cr");
                          setIsAccountModalOpen(true);
                        }}
                      >
                        <Search size={16} />
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
              onChange={(e) =>
                isDirectEntry &&
                (isSampleReturn
                  ? setDrAccount(e.target.value)
                  : setCrAccount(e.target.value))
              }
            />

            <TextField
              fullWidth
              size="small"
              label="CR Description"
              value={displayCrDesc}
              sx={{ mt: 1 }}
              slotProps={{
                input: { readOnly: true },
              }}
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
            onChange={(e) => {
              const selectedSalesman = salesmanList.find(
                (s) => s.EMP_ID === e.target.value,
              );
              setWorkOrderData({
                ...WorkOrderData,
                salespersonId: e.target.value,
                salesperson: selectedSalesman?.NAME || "",
              });
            }}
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
            onChange={(e) => {
              const selectedCoord = coordinatorList.find(
                (c) => c.code === e.target.value,
              );
              setWorkOrderData({
                ...WorkOrderData,
                cordinatorid: e.target.value,
                cordinatorName: selectedCoord?.Salesperson_Name || "",
              });
            }}
          >
            {coordinatorList?.map((coord, index) => (
              <MenuItem key={coord.code} value={coord.code}>
                {coord.Salesperson_Name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label={isDirectEntry ? "Ref No" : "Proposal No"}
            variant="outlined"
            size="small"
            fullWidth
            value={WorkOrderData?.proposalNo || ""}
            onChange={(e) =>
              setWorkOrderData({
                ...WorkOrderData,
                proposalNo: e.target.value,
              })
            }
            slotProps={{
              input: { readOnly: !isDirectEntry || mode === "view" },
            }}
          />
        </div>
      </div>

      <div className="lg:col-span-4 col-span-2">
        <Grid container spacing={1}>
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              label="Customer Name"
              value={WorkOrderData?.customer || ""}
              onKeyDown={(e) => handleKeyDown(e, "customer")}
              slotProps={{
                input: {
                  readOnly: true,
                  endAdornment: isDirectEntry && mode !== "view" && (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setActiveAccountType("customer");
                          setIsAccountModalOpen(true);
                        }}
                      >
                        <Search size={16} />
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              label="Customer Acc"
              value={WorkOrderData?.customerAcc || ""}
              onKeyDown={(e) => handleKeyDown(e, "customer")}
              slotProps={{
                input: {
                  readOnly: true,
                  endAdornment: isDirectEntry && mode !== "view" && (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setActiveAccountType("customer");
                          setIsAccountModalOpen(true);
                        }}
                      >
                        <Search size={16} />
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Grid>
        </Grid>
      </div>

      {/* Account Selection Modal */}
      <Modal
        isOpen={isAccountModalOpen}
        onClose={() => {
          setIsAccountModalOpen(false);
          setActiveAccountType(null);
        }}
        title={`Select ${
          activeAccountType === "dr"
            ? "Debit Account"
            : activeAccountType === "cr"
              ? "Credit Account"
              : "Customer"
        }`}
        size="xxl"
      >
        <CreditCustomerList
          handleCustomerSelect={handleAccountSelect}
          showSidebar={true}
          defaultType={activeAccountType === "customer" ? "Customers" : "All"}
        />
      </Modal>
    </div>
  );
};

export default SampleIssueGeneral;
