import React, { useEffect, useState } from "react";
import { TextField, Button } from "@mui/material";
import Box from "@mui/material/Box";
import { Switch, FormControlLabel } from "@mui/material";
import {
  FormControl,
  FormLabel,
  RadioGroup,
  Radio,
  InputLabel,
  MenuItem,
  Select,
} from "@mui/material";
import QuotationCommentContainer from "../modals/QuotationCommentContainer";
import axios from "axios";
import { format } from "date-fns";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert";
<<<<<<< HEAD
=======
import {
  API_PATHS,
  CURRENT_SELECTED_DEPARTMENT,
  CURRENT_USER,
} from "../utils/constants";
>>>>>>> 3d76b0e69237a4ff5976a2de0a71be5b6e86e67a

const SalesTab = ({
  mode = "quotation", // "quotation" or "salesOrder"
  selectedLead,
  customerType,
  onCustomerTypeChange,
  productsInQuotationState,
  vat,
  setVat,
  callApisAgainInQuoteLead,
  giveNextActionArrayToParent,
  // Quotation mode  props
  setTypedAccountFromChild,
  typedAccountFromChild,
  setTypedCustomerNameFromChild,
  typedCustomerNameFromChild,
  setTypedProjectNameFromChild,
  typedProjectNameFromChild,
  // Sales Order mode  props
  lpoNoState,
  setLpoNoState,
  projectname,
  setprojectname,
  setSelectedCustomerObject,
  salespersonList,
  setTypedSalesPersonId,
  typedSalesPersonId,
  coordinatorList,
  setTypedCoordinatorId,
  typedCoordinatorId,
}) => {
<<<<<<< HEAD
  const COMPANY_CODE = localStorage.getItem("companyCode") || "-";
  const API_PATHS = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : [];
  const CURRENT_SELECTED_DEPARTMENT =
    localStorage.getItem("currentSelectedDepartment") || "MAIN";
  const CURRENT_USER = localStorage.getItem("currentUser")
    ? JSON.parse(localStorage.getItem("currentUser"))
    : null;

=======
  const COMPANY_CODE = localStorage.getItem("companyCode");
>>>>>>> 3d76b0e69237a4ff5976a2de0a71be5b6e86e67a
  const [searchTerm, setSearchTerm] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [userDepartment, setUserDepartment] = useState(null);
  const [organizationList, setOrganizationList] = useState([]);
  const [customerAccount, setCustomerAccount] = useState("");
  const [currentUserAccessGroup, setCurrentUserGroupAccess] = useState(null);
  const [commentState, setCommentState] = useState("");
  const [openSubmitSnackbar, setOpenSubmitSnackbar] = useState(false);
  const [openSubmitSnackbarFailure, setOpenSubmitSnackbarFailure] =
    useState(false);
  const [fullHistoryOfStatusChange, setFullHistoryOfStatusChange] =
    useState(null);
  const [nextActionArray, setNextActionArray] = useState(null);
  const [nextActionSelectedByUser, setNextActionSelectedByUser] =
    useState(null);

  // Only initialize for quotation mode
  useEffect(() => {
    if (mode === "quotation") {
      const currentDepartmentFromLocalStorage = CURRENT_SELECTED_DEPARTMENT;
      setUserDepartment(currentDepartmentFromLocalStorage);
    }
  }, [mode]);

  console.log(
    `productsInQuotationState in ${mode} mode selectedLead`,
    productsInQuotationState,
    selectedLead,
  );

  if (mode === "salesOrder") {
    console.log(
      "project name > sale tab customer_name_from_sales_order_details ",
      projectname,
      productsInQuotationState,
    );
  }

  const fetchOrganizationList = async (value) => {
    if (!value || value.length < 1 || mode !== "quotation") {
      return;
    }

    try {
      const response = await axios.get(
        `${API_PATHS[0].API_CONFIG}/api/Search_Customer/${COMPANY_CODE}/Cust/${value}/${userDepartment}`,
      );
      setOrganizationList(response.data);
    } catch (error) {
      console.log("Error fetching organization details:", error);
    }
  };

  const handleChangeCustomerName = (event) => {
    if (mode === "quotation") {
      setTypedCustomerNameFromChild(event.target.value);
      setTypedAccountFromChild("00000000");

      setSearchTerm(event.target.value); // This makes the input responsive
    }
  };

  useEffect(() => {
    // If the search term is too short, don't call the API
    if (searchTerm.length == 0) return;

    const delayDebounceFn = setTimeout(() => {
      console.log("Calling Search API for:", searchTerm);
      fetchOrganizationList(searchTerm);
    }, 500); // 500ms delay

    return () => clearTimeout(delayDebounceFn); // Cleanup the timer on every keystroke
  }, [searchTerm]);

  const handleChangeProjectName = (event) => {
    if (mode === "quotation") {
      setTypedProjectNameFromChild(event.target.value);
    }
  };

  const handleChange = (event) => {
    const newCustomerType = event.target.value;
    console.log("newCustomerType ", newCustomerType);

    onCustomerTypeChange(newCustomerType);

    if (mode === "quotation") {
      setTypedCustomerNameFromChild("");
      setTypedAccountFromChild("00000000");
    }
  };

  const handleChangeSalesPerson = (event) => {
    const newSalesPerson = event.target.value;
    console.log("newSalesPerson ", newSalesPerson);

    setTypedSalesPersonId(newSalesPerson);
  };

  const handleChangeCoordinator = (event) => {
    const newCoordinator = event.target.value;
    console.log("newCoordinator ", newCoordinator);

    setTypedCoordinatorId(newCoordinator);
  };

  const handleNextActionSelection = (event) => {
    setNextActionSelectedByUser(event.target.value);
  };

  const handleVATChange = (event) => {
    console.log(
      `event.target.value handleVATChange ${mode}`,
      event.target.value,
    );
    setVat(event.target.value);
  };

  const handleComment = (e) => {
    setCommentState(e.target.value);
  };

  const handleCustomerAccountChange = (event) => {
    setCustomerAccount(event.target.value);
  };

  const initialdefaultVatApplied = () => {
    setVat(vat);
  };

  useEffect(() => {
    console.log(`vat ${mode}`, vat);
  }, [vat, mode]);

  useEffect(() => {
    if (nextActionArray) {
      giveNextActionArrayToParent(nextActionArray);
    }
  }, [nextActionArray]);

  useEffect(() => {
    initialdefaultVatApplied();
  }, []);

  const callApiToGetNextActionList = (receivedProductInQuotationState) => {
    console.log(
      "receivedProductInQuotationState ",
      receivedProductInQuotationState,
    );

    let compcode = COMPANY_CODE;
    let apiMode =
      mode === "quotation" ? "PROPOSALSTATUSOPTIONS" : "SOSTATUSOPTIONS";
    let task_owner_id = receivedProductInQuotationState
      ? receivedProductInQuotationState[0].area_code != ""
        ? receivedProductInQuotationState[0].area_code
        : "Draft"
      : "-";
    let task_id = "-";

    const apiUrl = `${API_PATHS[0].API_CONFIG}/api/CRMTaskHistoryList/${compcode}/${apiMode}/${task_owner_id}/${task_id}`;
    axios
      .get(apiUrl)
      .then((res) => {
        setNextActionArray(res.data);
      })
      .catch((err) => {});
  };

  const callApiToGetFullHistoryOfStatusChange = (
    receivedProductInQuotationState,
  ) => {
    console.log(
      `callApiToGetFullHistoryOfStatusChange ${mode} `,
      receivedProductInQuotationState,
      selectedLead,
    );

    // Add null check for selectedLead
    if (!selectedLead) {
      console.log("selectedLead is undefined, skipping API call");
      return;
    }

    const currentUserfromLocalStorage = localStorage.getItem("currentUser");
    let currentUserEMPID = "-";

    if (currentUserfromLocalStorage) {
      console.log(
        "currentUserfromLocalStorage[0] ",
        currentUserfromLocalStorage[0],
      );
      currentUserEMPID = currentUserfromLocalStorage[0]?.EMPID;
    }

    const currentUserObject = localStorage.getItem("currentUser");
    const userAccessGroupNow = currentUserObject[0].accessgrp;

    let compcode = COMPANY_CODE;
    let apiMode = mode === "quotation" ? "PROPOSALTIMELINE" : "SOTIMELINE";
    let task_owner_id =
      mode === "quotation"
        ? selectedLead?.deptno || userDepartment || "-" // Use fallback values
        : selectedLead?.deptno ||
          productsInQuotationState?.[0]?.dept_from_so_details ||
          userDepartment ||
          "-";
    let task_id = productsInQuotationState
      ? productsInQuotationState[0]?.quotation_number + ""
      : "NEW";

    const apiUrl = `${API_PATHS[0].API_CONFIG}/api/CRMTaskHistoryList/${compcode}/${apiMode}/${task_owner_id}/${task_id}`;

    console.log("apiurl >> status change", apiUrl);
    axios
      .get(apiUrl)
      .then((res) => {
        setFullHistoryOfStatusChange(res.data);
      })
      .catch((err) => {
        console.error("Error fetching status change history:", err);
      });
  };

  const callAPIToChangeStatus = (comment) => {
    console.log(
      `productsInQuotationState >> selectedLead>> callAPIToChangeStatus ${mode}`,
      productsInQuotationState,
      selectedLead,
    );

    // Add null check for selectedLead
    if (!selectedLead && mode === "quotation") {
      console.log(
        "selectedLead is undefined for quotation mode, cannot change status",
      );
      alert("Cannot change status: Lead information is missing");
      return;
    }

    const currentUserfromLocalStorage = CURRENT_USER;
    let currentUserEMPID = "-";

    if (currentUserfromLocalStorage) {
      currentUserEMPID = currentUserfromLocalStorage[0]?.EMPID;
    }

    const currentUserObject = CURRENT_USER;
    const userAccessGroupNow = currentUserObject[0].accessgrp;

    const jsonObject = [
      {
        CmpCode: COMPANY_CODE,
        mode: mode === "quotation" ? "PROPOSAL" : "SALESORDER",
        DocNo: productsInQuotationState
          ? productsInQuotationState[0]?.quotation_number + ""
          : "NEW",
        deptno:
          mode === "quotation"
            ? selectedLead?.deptno || userDepartment || "-" // Use fallback values
            : selectedLead?.deptno ||
              productsInQuotationState?.[0]?.dept_from_so_details ||
              userDepartment ||
              "-",
        Status: nextActionSelectedByUser?.trim
          ? nextActionSelectedByUser?.trim()
          : nextActionSelectedByUser,
        Comments: comment,
        UserID: currentUserEMPID?.trim(),
        created_on: format(new Date(), "yyyy-MM-dd"),
      },
    ];

    const jsonToSend = JSON.stringify(jsonObject);
    const apiUrl = `${API_PATHS[0].API_CONFIG}/api/ProposalStatus`;

    axios
      .post(apiUrl, jsonToSend, {
        headers: {
          "Content-Type": "application/json",
        },
      })
      .then((res) => {
        if (res.data.result == "Saved") {
          setOpenSubmitSnackbar(true);
          setCommentState("");
          // Only call this if selectedLead exists
          // because of this checking no refresh happened in futture check this conditon needed or not
          // if (selectedLead?.Prop_No) {
          callApisAgainInQuoteLead(selectedLead.Prop_No);
          // }
        } else {
          setOpenSubmitSnackbarFailure(true);
        }
      })
      .catch((err) => {
        console.error("Error changing status:", err);
        setOpenSubmitSnackbarFailure(true);
      });
  };

  const handleCloseSubmitSnackbar = () => {
    setOpenSubmitSnackbar(false);
    setOpenSubmitSnackbarFailure(false);
  };

  useEffect(() => {
    if (productsInQuotationState) {
      if (productsInQuotationState[0]) {
        if (mode === "salesOrder") {
          console.log(
            "productsInQuotationState[0].so_ref",
            productsInQuotationState[0].so_ref,
          );
          setLpoNoState(
            productsInQuotationState[0].so_ref
              ? productsInQuotationState[0].so_ref
              : "",
          );
        }

        callApiToGetNextActionList(productsInQuotationState);
        callApiToGetFullHistoryOfStatusChange(productsInQuotationState);
      }

      if (mode === "quotation") {
        console.log(
          "customer type after productsInQuotationState ",
          productsInQuotationState[0],
          typeof productsInQuotationState[0]?.customer_account_from_details,
        );

        // Set customer type
        if (productsInQuotationState[0]?.customer_account_from_details) {
          if (
            productsInQuotationState[0]?.customer_account_from_details ==
            "00000000"
          ) {
            onCustomerTypeChange("walkin");
          } else {
            onCustomerTypeChange("registered");
          }
        }

        if (productsInQuotationState[0]?.customer_name_from_details) {
          setTypedCustomerNameFromChild(
            productsInQuotationState[0]?.customer_name_from_details,
          );
        }

        if (productsInQuotationState[0]?.customer_account_from_details) {
          setTypedAccountFromChild(
            productsInQuotationState[0]?.customer_account_from_details,
          );
        }

        if (productsInQuotationState[0]?.project_name_from_details) {
          setTypedProjectNameFromChild(
            productsInQuotationState[0]?.project_name_from_details,
          );
        }
      }
    }
  }, [productsInQuotationState, mode]);

  const handleInputLPO = (e) => {
    if (mode === "salesOrder") {
      setLpoNoState(e.target.value);
    }
  };

  useEffect(() => {
    const currentUserObject = CURRENT_USER;
    const userAccessGroup = currentUserObject[0].accessgrp;
    setCurrentUserGroupAccess(userAccessGroup);
  }, []);

  const selectCustomerOrganization = (customer) => {
    if (mode === "quotation") {
      setTypedAccountFromChild(customer.account?.trim());
      setTypedCustomerNameFromChild(customer.Custname?.trim());
      setSelectedCustomerObject(customer);
    }
  };

  const renderQuotationFields = () => (
    <div className="flex gap-4 ">
      <div>
        <div className="flex lg:flex-row flex-col gap-2">
          {console.log(
            "typedCustomerNameFromChild >>>",
            typedCustomerNameFromChild,
          )}
          <div className="lg:mb-0 mb-2   relative">
            <TextField
              // sx={{ minWidth: "350px" }}
              label="Customer/Organization"
              value={
                typedCustomerNameFromChild ? typedCustomerNameFromChild : ""
              }
              size="small"
              variant="standard"
              onChange={(e) => {
                handleChangeCustomerName(e);
                setShowDropdown(true);
              }}
              autoComplete="off"
            />
            {organizationList &&
              customerType == "registered" &&
              showDropdown &&
              typedCustomerNameFromChild?.length > 0 && (
                <div className="absolute top-15 left-0 w-64 bg-gray-100 max-h-[300px] overflow-y-auto scrollbar-thin shadow-lg z-50 border border-gray-300">
                  {console.log("organizationList:", organizationList)}
                  {organizationList.map((organization, index) => (
                    <div
                      onClick={() => {
                        selectCustomerOrganization(organization);
                        setShowDropdown(false);
                      }}
                      key={index}
                      className="px-1 py-0.5 border bg-white hover:bg-gray-200"
                    >
                      <p className="font-normal">{organization.Custname}</p>
                    </div>
                  ))}
                </div>
              )}
          </div>
          <div>
            <p className="font-light text-[#00000099] text-xs">
              Customer Account
            </p>
            <span>{typedAccountFromChild}</span>
          </div>
        </div>

        <div className="mt-2 mb-2 flex">
          <TextField
            // sx={{ minWidth: "350px" }}
            label="Project"
            value={typedProjectNameFromChild}
            variant="standard"
            onChange={(e) => {
              handleChangeProjectName(e);
            }}
            autoComplete="off"
          />

          <TextField
            select
            label="Coordinator"
            name="coordinator"
            value={typedCoordinatorId}
            style={{ marginLeft: 10 }}
            onChange={handleChangeCoordinator}
            fullWidth
            variant="standard"
            id="coordinator"
            sx={{
              "& .MuiInputLabel-root": {
                fontFamily: "Figtree, sans-serif",
              },
              "& .MuiInputBase-input:focus": {
                boxShadow: "none !important",
              },
            }}
            slotProps={{
              inputLabel: {
                shrink: true,
              },
            }}
          >
            <MenuItem value="" disabled>
              Select Coordinator
            </MenuItem>

            {coordinatorList?.map((item) => {
              return (
                <MenuItem value={item.EMP_ID?.trim()}>{item.NAME}</MenuItem>
              );
            })}
          </TextField>

          <TextField
            select
            label="Sales Person"
            name="salesperson"
            value={typedSalesPersonId}
            style={{ marginLeft: 10 }}
            onChange={handleChangeSalesPerson}
            fullWidth
            required
            variant="standard"
            id="salesperson"
            sx={{
              "& .MuiInputLabel-root": {
                fontFamily: "Figtree, sans-serif",
              },
              "& .MuiInputBase-input:focus": {
                boxShadow: "none !important",
              },
            }}
            slotProps={{
              inputLabel: {
                shrink: true,
              },
            }}
          >
            <MenuItem value="" disabled>
              Select Sales Person
            </MenuItem>

            {salespersonList?.map((item) => {
              return (
                <MenuItem value={item.EMP_ID?.trim()}>{item.NAME}</MenuItem>
              );
            })}
          </TextField>
        </div>
      </div>
    </div>
  );

  const renderSalesOrderFields = () => (
    <>
      <div className="flex gap-4">
        <div>
          <p className="font-light text-[#00000099] text-xs">
            Customer/Organization
          </p>
          <span>
            {productsInQuotationState &&
              productsInQuotationState[0]
                ?.customer_name_from_sales_order_details}
          </span>
        </div>

        <div>
          <p className="font-light text-[#00000099] text-xs">
            Customer Account
          </p>
          <span>
            {productsInQuotationState &&
              productsInQuotationState[0]
                ?.customer_account_from_sales_order_details}
          </span>
        </div>
      </div>

      <div>
        <TextField
          label="Enter LPO No"
          value={lpoNoState}
          size="small"
          variant="standard"
          onChange={(e) => handleInputLPO(e)}
        />
      </div>

      <div>
        <TextField
          label="Enter project name"
          value={projectname}
          size="small"
          variant="standard"
          onChange={(e) => setprojectname(e.target.value)}
        />
      </div>
    </>
  );

  const renderTopInfoRow = () => {
    if (mode === "quotation") {
      return (
        <div className="flex flex-wrap gap-4" style={{ width: "100%" }}>
          <p style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#a7a7a7" }}>Lead ID</span>
            <span>{selectedLead?.lead_id || "NEW"}</span>
          </p>
          <p style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#a7a7a7" }}>Stage</span>
            <span>
              {productsInQuotationState
                ? productsInQuotationState[0]?.area_code != ""
                  ? productsInQuotationState[0]?.area_code
                  : "Draft"
                : "Draft"}
            </span>
          </p>

          <div>
            <FormControl sx={{ minWidth: "140px" }} variant="standard">
              <InputLabel>Next Action</InputLabel>
              <Select
                value={nextActionSelectedByUser}
                onChange={handleNextActionSelection}
              >
                {nextActionArray?.map((item) => (
                  <MenuItem key={item.new_status} value={item.new_status}>
                    {item.new_status}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>

          <p style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#a7a7a7" }}>QO No</span>
            <span>
              {productsInQuotationState
                ? productsInQuotationState[0]?.quotation_number
                : "NEW"}
            </span>
          </p>

          <p style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#a7a7a7" }}>Rev No</span>
            <span>
              {productsInQuotationState
                ? productsInQuotationState[0]?.revision_number
                : "0"}
            </span>
          </p>
        </div>
      );
    } else {
      return (
        <div className="flex flex-wrap gap-4" style={{ width: "100%" }}>
          <p style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#a7a7a7" }}>Stage</span>
            <span>
              {productsInQuotationState
                ? productsInQuotationState[0]?.area_code != ""
                  ? productsInQuotationState[0]?.area_code
                  : "Draft"
                : "Draft"}
            </span>
          </p>

          <div>
            <FormControl sx={{ minWidth: "140px" }} variant="standard">
              <InputLabel>Next Action</InputLabel>
              <Select
                value={nextActionSelectedByUser}
                onChange={handleNextActionSelection}
              >
                {nextActionArray?.map((item) => (
                  <MenuItem key={item.new_status} value={item.new_status}>
                    {item.new_status}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>

          <p style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#a7a7a7" }}>Sales Order No</span>
            <span>
              {selectedLead?.so_no || selectedLead?.Salesorder_No || "NEW"}
            </span>
          </p>

          <p style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#a7a7a7" }}>Qtn No</span>
            <span>
              {selectedLead?.qtn_no ||
                selectedLead?.Prop_No ||
                selectedLead?.Proposal_No ||
                "NEW"}
            </span>
          </p>

          <p style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#a7a7a7" }}>Lead ID</span>
            <span>{selectedLead?.Lead_ID || "NEW"}</span>
          </p>
        </div>
      );
    }
  };

  return (
    <div className=" flex lg:flex-row flex-col justify-end">
      <div className="lg:w-[60%] w-fullflex flex-col justify-between items-left gap-4 lg:mb-0 mb-3">
        {renderTopInfoRow()}

        <div className="flex justify-left items-center lg:gap-8 gap-3">
          {mode === "quotation" && (
            <div>
              <FormControl component="fieldset">
                <FormLabel component="legend">Customer Type</FormLabel>
                <RadioGroup row value={customerType} onChange={handleChange}>
                  <FormControlLabel
                    value="registered"
                    control={<Radio />}
                    label="Registered Customer"
                  />
                  <FormControlLabel
                    value="walkin"
                    control={<Radio />}
                    label="Walk-in"
                  />
                </RadioGroup>
              </FormControl>
            </div>
          )}

          <div className="lg:w-40 w-full">
            <FormControl fullWidth variant="standard">
              <InputLabel>VAT Category</InputLabel>
              <Select value={vat} onChange={handleVATChange}>
                <MenuItem value="noVat">0% (No VAT)</MenuItem>
                <MenuItem value="vatApplied">VAT Applied</MenuItem>
                <MenuItem value="vatExempted">VAT Exempted</MenuItem>
                <MenuItem value="outOfScope">Out of Scope</MenuItem>
              </Select>
            </FormControl>
          </div>
        </div>

        {mode === "quotation"
          ? renderQuotationFields()
          : renderSalesOrderFields()}
      </div>

      <div className=" lg:w-[40%] w-full">
        {productsInQuotationState &&
          productsInQuotationState[0]?.quotation_number != "" && (
            <QuotationCommentContainer
              callAPIToChangeStatus={callAPIToChangeStatus}
              fullHistoryOfStatusChange={fullHistoryOfStatusChange}
              productsInQuotationState={productsInQuotationState}
              nextActionSelectedByUser={nextActionSelectedByUser}
              handleComment={handleComment}
              commentState={commentState}
              setCommentState={setCommentState}
              setNextActionSelectedByUser={setNextActionSelectedByUser}
            />
          )}
      </div>

      <Snackbar
        open={openSubmitSnackbar}
        autoHideDuration={3000}
        onClose={handleCloseSubmitSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <MuiAlert severity="success" sx={{ width: "100%" }}>
          Successfully Saved!
        </MuiAlert>
      </Snackbar>

      <Snackbar
        open={openSubmitSnackbarFailure}
        autoHideDuration={3000}
        onClose={handleCloseSubmitSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <MuiAlert severity="error" sx={{ width: "100%" }}>
          Something went wrong, Please try later
        </MuiAlert>
      </Snackbar>
    </div>
  );
};

export default SalesTab;
