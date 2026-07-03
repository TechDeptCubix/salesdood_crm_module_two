import {
  FormControl,
  FormControlLabel,
  IconButton,
  InputAdornment,
  MenuItem,
  Radio,
  RadioGroup,
  TextField,
} from "@mui/material";
import React, { useCallback, useEffect, useRef, useState } from "react";
import Modal from "../common/CommonModal";
import CreditLimitCard from "./CreditLimitCard";
import CustomerSearchInput from "./CustomerSearchInput";
import useApi from "../../hooks/useApi";
import CreditCustomerList from "../common/CreditCustomerList";
import CashCustomerList from "./CashCustomerList";
import RegisterWalkinCustomerForm from "./RegisterWalkinCustomer";
import { DOCUMENT_TYPES, getDocumentConfig } from "../config/DocumentConfig";
import { Search, History } from "lucide-react";
import JobCodeList from "../common/JobCodeList";
import checkIfUserHasAccess from "../common/UserCheckAccess";

const SectionTab1 = ({
  invoiceData,
  setInvoiceData,
  todayDate,
  setTodayDate,
  currentTime,
  totals,
  setRecieptSection,
  onAccountSelect,
  accountData,
  setAccountData,
  setAccountNumber,
  areaCodes,
  invoiceNoFromState,
  documentType,
  onRestoreDraft,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [modalState, setModalState] = useState({
    isOpen: false,
    type: "", // 'add', 'edit', 'list', 'cr-list','cash-list'
    customer: null,
  });
  const [salesmanList, setSalesmanList] = useState([]);
  // Helper to get salesman name from code
  const getSalesmanName = (code) => {
    const found = salesmanList.find((s) => s.EMP_ID === code);
    return found ? found.NAME : code;
  };
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [lastSearchQuery, setLastSearchQuery] = useState("");

  const searchInputRef = useRef(null);
  const COMPANY_CODE = localStorage?.getItem("companyCode") || "-";
  const DEPARTMENT_NO =
    localStorage.getItem("currentSelectedDepartment") || "MAIN";
  const API_PATHS = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : "-";
  const BASE_URL = API_PATHS[0].API_CONFIG || "https://cubixweberp.com:213";
  const CURRENT_USER_OBJECT =
    localStorage.getItem("currentUser")
      ? JSON.parse(localStorage.getItem("currentUser"))
      : null;
  const DEFAULT_SALESMAN = CURRENT_USER_OBJECT[0]?.sales_man || "-";
  // console.log("DEFAULT_SALESMAN", DEFAULT_SALESMAN);

  const { request: requestCreditCustomers, loading: loadingCreditCustomers } =
    useApi();

  useEffect(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [invoiceData.paymentType]);

  const fetchCreditCustomers = async (query = "-") => {
    const url = `${BASE_URL}/api/CRMAccountList/${COMPANY_CODE}/ACCOUNTLIST/${DEPARTMENT_NO}/CUSTOMERS/-/${query}`;

    try {
      const response = await requestCreditCustomers({
        url: url,
        method: "GET",
        timeout: 1000,
      });
      return response || [];
    } catch (err) {
      console.error("Failed to fetch credit customers", err);
      return [];
    }
  };

  const { request: requestCashCustomers, loading: loadingCashCustomers } =
    useApi();
  const fetchCashCustomers = async (query = "-") => {
    const url = `${BASE_URL}/api/CRMAccountList/${COMPANY_CODE}/WALKINLIST/${DEPARTMENT_NO}/ALL/-/${query}`;
    try {
      const response = await requestCashCustomers({
        url: url,
        method: "GET",
        timeout: 1000,
      });
      return response || [];
    } catch (err) {
      console.error("Failed to fetch cash customers", err);
      return [];
    }
  };

  const { request: requestSalesmanList, loading: loadingSalesmanList } =
    useApi();

  const fetchSalesmanList = async () => {
    const url = `${BASE_URL}/api/MasterCount/${COMPANY_CODE}/SALESPERSONLIST/-/${DEPARTMENT_NO}`;
    try {
      const response = await requestSalesmanList({
        url: url,
        method: "GET",
        timeout: 10000,
      });
      console.log("Response", response);
      setSalesmanList(response || []);
    } catch (err) {
      console.error("Error loading data:", err);
      setSalesmanList([]);
    }
  };
  useEffect(() => {
    fetchSalesmanList();
  }, []);

  // useEffect(() => {
  //   if (
  //     salesmanList.length > 0 &&
  //     !invoiceNoFromState &&
  //     !invoiceData.salesman
  //   ) {
  //     const matched = salesmanList.find((s) => s.EMP_ID === DEFAULT_SALESMAN);
  //     setInvoiceData((prev) => ({
  //       ...prev,
  //       salesman: matched ? matched.EMP_ID : salesmanList[0].EMP_ID,
  //     }));
  //   }
  // }, [salesmanList, invoiceNoFromState]);
  useEffect(() => {
    if (
      salesmanList.length > 0 &&
      !invoiceNoFromState &&
      !invoiceData.salesman
    ) {
      // Only auto-select if a valid default salesman is provided
      if (DEFAULT_SALESMAN && DEFAULT_SALESMAN !== "-") {
        const matched = salesmanList.find((s) => s.EMP_ID === DEFAULT_SALESMAN);
        if (matched) {
          setInvoiceData((prev) => ({
            ...prev,
            salesman: matched.EMP_ID,
          }));
        }
      }
      // If DEFAULT_SALESMAN is "-" or missing, it will bypass this 
      // and remain blank (""), displaying "Select Salesman..."
    }
  }, [salesmanList, invoiceNoFromState, DEFAULT_SALESMAN, invoiceData.salesman, setInvoiceData]);

  const fetchSuggestions = useCallback(async () => {
    const freetext = searchQuery.trim() || "-";

    if (invoiceData.paymentType === "cash" && searchQuery) {
      setSuggestions([]);

      const result = await fetchCashCustomers(freetext);
      console.log("Suggestion from API Response", result);
      setSuggestions(result || []);
      setShowSuggestions(true);
    } else if (invoiceData.paymentType === "credit" && searchQuery) {
      setSuggestions([]);
      const result = await fetchCreditCustomers(freetext);
      setSuggestions(result || []);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchQuery, invoiceData.paymentType]);

  useEffect(() => {
    const debounceTimeout = setTimeout(() => {
      fetchSuggestions();
    }, 300);

    return () => clearTimeout(debounceTimeout);
  }, [fetchSuggestions]);

  useEffect(() => {
    setSuggestions([]);
    setShowSuggestions(false);
    setSearchQuery("");
  }, [invoiceData.paymentType]);

  //  F2 key press to open new add customer modal(cash) or registered customer list(credit)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "F2") {
        // Only open modal if search input is focused
        if (
          searchInputRef.current &&
          document.activeElement === searchInputRef.current
        ) {
          e.preventDefault();
          if (invoiceData.paymentType === "credit") {
            setModalState({
              isOpen: true,
              type: "cr-list",
              customer: null,
            });
          } else if (invoiceData.paymentType === "cash") {
            setModalState({
              isOpen: true,
              type: "cash-list",
              customer: null,
            });
          }
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [invoiceData.paymentType]);

  const handleCustomerList = () => {
    if (invoiceData.paymentType === "credit") {
      setModalState({
        isOpen: true,
        type: "cr-list",
        customer: null,
      });
    } else if (invoiceData.paymentType === "cash") {
      setModalState({
        isOpen: true,
        type: "cash-list",
        customer: null,
      });
    }
  };
  const handleCustomerSelect = (customer) => {
    const isCashCustomer = invoiceData.paymentType === "cash";
    const accountIdentifier = isCashCustomer
      ? customer.AutoId
      : customer.ACCOUNT || customer.accountNumber || customer.account;

    if (!accountIdentifier) {
      console.warn("Missing account identifier for customer", customer);
      return;
    }

    onAccountSelect?.(accountIdentifier, invoiceData.paymentType);

    setSearchQuery("");
    setLastSearchQuery("");
    setSuggestions([]);
    setShowSuggestions(false);
    closeModal();

    // Focus on the code field of the first row in the invoice table
    setTimeout(() => {
      requestAnimationFrame(() => {
        const firstRowCodeInput = document.querySelector(
          '[data-field="code"] input',
        );
        if (firstRowCodeInput) {
          firstRowCodeInput.focus();
        }
      });
    }, 100);
  };

  useEffect(() => {
    // Default VAT status based on company code
    const defaultVatStatus =
      COMPANY_CODE === "SHENGEE" ? "0% VAT" : invoiceData.vatStatus;

    setInvoiceData((prev) => ({
      ...prev,
      vatStatus: defaultVatStatus,
    }));
  }, [invoiceData.paymentType, COMPANY_CODE]);

  const handleAddCustomer = () => {
    setLastSearchQuery(searchQuery);
    setModalState({
      isOpen: true,
      type: "add",
      customer: { contactName: searchQuery },
    });
  };

  const { request: requestSaveCustomer } = useApi();

  const handleSaveCustomer = async (customerData) => {
    console.log("OnSave", customerData);
    try {
      const url = `${BASE_URL}/api/CRMAcmastCRM`;
      const response = await requestSaveCustomer({
        url: url,
        method: "POST",
        data: customerData,
        config: {
          headers: {
            "Content-Type": "application/json",
          },
        },
        timeout: 5000,
      });

      console.log("Customer Saved Sucessfully", response);
      closeModal();
    } catch (error) {
      console.error(
        "Upload Error:",
        error.response ? error.response.data : error.message,
      );
    }
  };

  const closeModal = () => {
    setModalState({
      isOpen: false,
      type: "",
      customer: null,
    });
    setSearchQuery(lastSearchQuery);
    setTimeout(() => {
      if (lastSearchQuery) {
        fetchSuggestions();
      }
    }, 0);
  };
  const config = getDocumentConfig(documentType);

  const fieldMap = config.fieldMappings;

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-4">
        <div className="lg:col-span-4  col-span-1 ">
          <div className="flex lg:flex-row flex-col items-center  lg:justify-between lg:gap-2">
            <FormControl
              sx={{ display: "flex", alignItems: "center", gap: "0" }}
            >
              <RadioGroup
                row
                name="paymentType"
                value={invoiceData.paymentType}
                onChange={(e) => {
                  const newPaymentType = e.target.value;
                  setInvoiceData({
                    ...invoiceData,
                    paymentType: newPaymentType,
                    cashMode: false,
                    selectedCustomer: null,
                  });
                  setSearchQuery("");
                  setHighlightedIndex(-1);
                  setAccountData(null);
                  setRecieptSection(newPaymentType === "cash");
                }}
              >
                <FormControlLabel
                  value="cash"
                  control={<Radio size="small" />}
                  label="Walk-In "
                  checked={invoiceData.paymentType === "cash"}
                />
                <FormControlLabel
                  value="credit"
                  control={<Radio size="small" />}
                  label="Registered"
                  checked={invoiceData.paymentType === "credit"}
                />
              </RadioGroup>
            </FormControl>
            <div className="flex items-center justify-between lg:gap-3 gap-2 flex-nowrap">
              {config.features.showCashCheckBox && (
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={
                      invoiceData.paymentType === "cash" || invoiceData.cashMode
                    }
                    onChange={(e) =>
                      setInvoiceData({
                        ...invoiceData,
                        cashMode: e.target.checked,
                      })
                    }
                    disabled={invoiceData.paymentType === "cash"}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700 font-semibold">
                    CASH
                  </span>
                </label>
              )}
              <div className="flex items-center lg:gap-1 flex-shrink-0">
                <span className="text-sm">
                  {documentType === DOCUMENT_TYPES.SALES_INVOICE
                    ? "Inv no"
                    : documentType === DOCUMENT_TYPES.SALES_ORDER
                      ? "SO no"
                      : documentType === DOCUMENT_TYPES.QUOTATION
                        ? "QUOT no"
                        : documentType === DOCUMENT_TYPES.SALES_RETURN
                          ? "SR no"
                          : "Do no"}
                  :
                </span>
                <span className="text-red-500 font-bold truncate max-w-[120px] lg:max-w-[200px]">
                  {invoiceData[fieldMap.documentNo] || invoiceData.documentNo}
                </span>
              </div>
            </div>
          </div>
          <CustomerSearchInput
            searchInputRef={searchInputRef}
            invoiceData={invoiceData}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            suggestions={suggestions}
            setHighlightedIndex={setHighlightedIndex}
            highlightedIndex={highlightedIndex}
            handleAddCustomer={handleAddCustomer}
            handleCustomerSelect={handleCustomerSelect}
            showSuggestions={showSuggestions}
            setInvoiceData={setInvoiceData}
            accountData={accountData}
            setAccountData={setAccountData}
            loadingCashCustomers={loadingCashCustomers}
            loadingCreditCustomers={loadingCreditCustomers}
            setAccountNumber={setAccountNumber}
            handleCustomerList={handleCustomerList}
          />

          <div className=" space-y-3 mt-1">
            <div className="grid grid-cols-2 items-center gap-3">
              <TextField
                label="LPO No"
                name="Lpono"
                // required
                value={invoiceData.lpo_no}
                onChange={(e) =>
                  setInvoiceData({ ...invoiceData, lpo_no: e.target.value })
                }
                placeholder="LPO No"
                fullWidth
                variant="standard"
                // id="filled"
                autoComplete="off"
                size="small"
              />
              <TextField
                label="TRN"
                name="trn"
                value={invoiceData?.governor || ""}
                onChange={(e) => {
                  const value = e.target.value;
                  setInvoiceData((prev) => ({
                    ...prev,
                    governor: value,
                    governorModified: true,
                  }));
                }}
                placeholder="TRN"
                fullWidth
                variant="standard"
                // id="filled"
                autoComplete="off"
                size="small"
                inputProps={{ maxLength: 15 }}
                error={
                  invoiceData?.governor && invoiceData.governor.length !== 15
                }
                helperText={
                  invoiceData?.governor && invoiceData.governor.length !== 15
                    ? "TRN must be exactly 15 characters"
                    : ""
                }
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 col-span-1 lg:px-3">
          <div className="flex flex-col gap-3 ">
            {/* Date & Time */}
            <div className="grid  grid-cols-2 gap-5 items-center text-sm">
              <div className="flex flex-col">
                <label className="mb-1 font-medium text-gray-700">Date</label>
                <input
                  type="date"
                  value={invoiceData.date || ""}
                  onChange={(e) => {
                    setInvoiceData((prev) => ({
                      ...prev,
                      date: e.target.value,
                    }));
                  }}
                  className="px-3 py-2  border border-gray-300  border-b-gray-500 bg-gray-100 rounded-b-none rounded-t-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* <div className="flex flex-col">
                <label className="mb-1 font-medium text-gray-700">Time</label>
                <div className="px-3 py-2 border border-gray-300 border-b-gray-500 rounded-t-md rounded-b-none bg-gray-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  {currentTime}
                </div>
              </div> */}
              <div className="flex flex-col">
                <label className="mb-1 font-medium text-gray-700">
                  Due Date
                </label>
                <input
                  type="date"
                  value={todayDate}
                  onChange={(e) =>
                    setInvoiceData({ ...invoiceData, duedate: e.target.value })
                  }
                  className="px-3 py-2  border border-gray-300  border-b-gray-500 bg-gray-100 rounded-b-none rounded-t-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className=" grid grid-cols-2 items-center gap-5 text-sm">
              <TextField
                label="Job"
                name="job"
                value={invoiceData.job}
                onChange={(e) =>
                  setInvoiceData({
                    ...invoiceData,
                    job: e.target.value,
                  })
                }
                onKeyDown={(e) => {
                  if (e.key === "F2") {
                    e.preventDefault();
                    setModalState({
                      isOpen: true,
                      type: "job-list",
                    });
                  }
                }}
                fullWidth
                variant="filled"
                size="small"
                autoComplete="off"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() =>
                          setModalState({
                            isOpen: true,
                            type: "job-list",
                          })
                        }
                        size="small"
                        sx={{
                          padding: 0.3,
                        }}
                      >
                        <Search className=" text-gray-500" size={16} />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                label="Project"
                name="project"
                value={invoiceData.project}
                onChange={(e) =>
                  setInvoiceData({
                    ...invoiceData,
                    project: e.target.value,
                  })
                }
                fullWidth
                variant="filled"
                size="small"
                autoComplete="off"
              />
              {/* <div className="flex flex-col">
                <label className="mb-1 font-medium text-gray-700">
                  Due Date
                </label>
                <input
                  type="date"
                  value={todayDate}
                  onChange={(e) =>
                    setInvoiceData({ ...invoiceData, duedate: e.target.value })
                  }
                  className="px-3 py-2  border border-gray-300  border-b-gray-500 bg-gray-100 rounded-b-none rounded-t-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div> */}
            </div>

            <div className=" grid grid-cols-2 gap-5 items-center">
              <TextField
                select
                fullWidth
                variant="filled"
                label="VAT Status"
                value={invoiceData.vatStatus}
                onChange={(e) =>
                  setInvoiceData({ ...invoiceData, vatStatus: e.target.value })
                }
                size="small"
                InputLabelProps={{ shrink: true }}
              >
                <MenuItem value="VAT Applied">VAT Applied</MenuItem>
                <MenuItem value="0% VAT">0% VAT</MenuItem>
                <MenuItem value="VAT Exempted">VAT Exempted</MenuItem>
                <MenuItem value="Out of Scope">Out of Scope</MenuItem>
              </TextField>

              <TextField
                select
                fullWidth
                label="Salesman"
                variant="filled"
                size="small"
                value={invoiceData.salesman || ""} // Ensure it defaults safely to an empty string if null/undefined
                onChange={(e) =>
                  setInvoiceData({ ...invoiceData, salesman: e.target.value })
                }
              >
                <MenuItem value="">
                  <em>Select Salesman...</em>
                </MenuItem>

                {salesmanList?.map((salesman) => (
                  <MenuItem key={salesman.EMP_ID} value={salesman.EMP_ID}>
                    {salesman.NAME}
                  </MenuItem>
                ))}

                {/* If current salesman code is not in the list, show it as disabled */}
                {invoiceData.salesman &&
                  !salesmanList.some(
                    (s) => s.EMP_ID === invoiceData.salesman,
                  ) && (
                    <MenuItem value={invoiceData.salesman} disabled>
                      {getSalesmanName(invoiceData.salesman)} (Unknown)
                    </MenuItem>
                  )}
              </TextField>
            </div>
          </div>
        </div>
        {/* {accountData && ( */}
        <div className="lg:col-span-4 col-span-1">
          <CreditLimitCard
            totals={totals}
            accountData={accountData}
            documentData={invoiceData}
          />
        </div>
        {/* )} */}
      </div>

      {/*Common Modal */}
      <Modal
        isOpen={modalState.isOpen}
        onClose={closeModal}
        title={
          modalState.type === "add"
            ? "Add New Customer"
            : modalState.type === "edit"
              ? "Edit Customer"
              : modalState.type === "job-list"
                ? "Select Job Code"
                : "Select Customer"
        }
        size={
          modalState.type === "cr-list"
            ? "xxl"
            : modalState.type === "cash-list"
              ? "xxl"
              : modalState.type === "add"
                ? "xxl"
                : modalState.type === "job-list"
                  ? "xxl"
                  : "md"
        }
        header={modalState.type === "add" ? false : true}
      >
        {modalState.type === "add" && (
          <RegisterWalkinCustomerForm
            onSave={handleSaveCustomer}
            onCancel={closeModal}
            areaCodes={areaCodes}
            customer={modalState.customer}
          />
        )}

        {modalState.type === "cash-list" && (
          <CashCustomerList handleCustomerSelect={handleCustomerSelect} />
        )}
        {modalState.type === "cr-list" && (
          <CreditCustomerList
            handleCustomerSelect={handleCustomerSelect}
            defaultType="Customers"
          />
        )}
        {modalState.type === "job-list" && (
          <JobCodeList
            open={modalState.isOpen}
            onClose={closeModal}
            BASE_URL={BASE_URL}
            COMPANY_CODE={COMPANY_CODE}
            onSelect={(job) => {
              setInvoiceData({
                ...invoiceData,
                job: job.JobCode,
              });
              closeModal();
            }}
          />
        )}
      </Modal>
    </>
  );
};

export default SectionTab1;
