import React, { useEffect, useState } from "react";
import {
  TextField,
  MenuItem,
  FormControl,
  Button,
  InputLabel,
  Select,
  useMediaQuery,
} from "@mui/material";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { BASE_URL, companyCode } from "../databaseName";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import { useTheme } from "@emotion/react";

const RegisterPayment = () => {
  const [journal, setJournal] = useState("");
  const [userId, setUserId] = useState("");
  const [jobStatus, setJobStatus] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerAccount, setCustomerAccount] = useState("");
  const [customerAmount, setCustomerAmount] = useState("");
  const [customerInvoiceTotal, setCustomerInvoiceTotal] = useState("");
  const [recieptAccount, setRecieptAccount] = useState("");
  const [amount, setAmount] = useState("0");
  const [memo, setMemo] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [showPDCFields, setShowPDCFields] = useState(false);
  const [ChequeNumber, setChequeNumber] = useState("");
  const [ChequeDate, setChequeDate] = useState("");
  const [bank, setBank] = useState("");
  const [recieptData, setRecieptData] = useState([]);
  const { jno } = useParams();
  const [date, setDate] = React.useState(() => {
    return new Date().toISOString().split("T")[0]; // 'YYYY-MM-DD'
  });

  useEffect(() => {
    console.log("Form state:", {
      recieptAccount,
      journal,
      amount,
      date,
      memo,
      ChequeNumber,
      ChequeDate,
      bank,
    });
  }, [
    recieptAccount,
    journal,
    amount,
    date,
    memo,
    ChequeNumber,
    ChequeDate,
    bank,
  ]);

  // console.log('customerAccount:',customerAccount)

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("currentUser"));
    setUserId(userData.userName);
    // console.log('userData:',userData)
    // console.log('userName:',userData.userName)
    fetchRecieptData();
    fetchCustomerAccount();
  }, []);

  const fetchCustomerAccount = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}/EDIT_CALL?deptno=HO&JobNo=${jno}`
      );

      const data = response.data;
      console.log("dataa:", data.jobs[0]);
      setJobStatus(data.jobs[0]?.STATUS);
      setCustomerName(data.jobs[0]?.accdesc);
      setCustomerAmount(data.jobs[0]?.adv_amount);
      setCustomerInvoiceTotal(data.jobs[0]?.inv_total);
      setCustomerAccount(data.jobs[0]?.account);
    } catch (error) {
      console.error("Error fetching job card in edit data:", error);
    }
  };

  const fetchRecieptData = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=RECEIPT_DR&deptno=NA&SEARCH=NA`
      );
      const data = response.data;
      // console.log("fetchRecieptData:", data);
      setRecieptData(data);
    } catch (error) {
      // console.log("Error:", error);
    }
  };
  // console.log('recieptData:',recieptData)
  const handleJournalChange = (e) => {
    const selected = e.target.value;
    const selectedRecieptData = recieptData.find(
      (item, index) => item.Accdesc == selected
    );
    console.log("selectedRecieptData:", selectedRecieptData);
    if (selectedRecieptData) {
      setJournal(selectedRecieptData.Accdesc);
      setRecieptAccount(selectedRecieptData.Account);
    }
    setShowPDCFields(e.target.value === "PDC RCVD");
  };

  // console.log('recieptAccount:',recieptAccount)

  const createPayment = async () => {
    const payload = {
      mode: "SAVE",
      jvtype: "RV",
      jnum: "",
      typE_NO: "121",
      // jvdate: "2025-05-07",
      jvdate: date,
      cusT_ACC: "",
      accdesc: customerName,
      amount: amount,
      descript: "",
      deptno: "HO",
      commen: memo,
      userid: userId,
      reason: "",
      transactions: [
        {
          account: recieptAccount,
          reference: "",
          entry_ref: "Recieved From: " + customerName + " against job #" + jno,
          type: "D",
          amount: amount,
          curno: "AED",
          rate: 0,
          curamount: 0,
          accounty: "1",
          job_code: jno,
          sman_cod: "",
          costc: "",
          chqno: ChequeNumber,
          bank: bank,
          pdcacc: "",
          chqdate: ChequeDate ? ChequeDate : "1999-01-01",
          costcode: "",
        },
        {
          account: customerAccount,
          reference: "",
          // entry_ref: journal,
          entry_ref: "Job card #" + jno,
          type: "C",
          amount: amount,
          curno: "AED",
          rate: 0,
          curamount: 0,
          accounty: "2",
          job_code: jno,
          sman_cod: "",
          costc: "",
          chqno: ChequeNumber,
          bank: bank,
          pdcacc: "",
          chqdate: ChequeDate ? ChequeDate : "1999-01-01",
          costcode: "",
        },
      ],
    };

    try {
      const response = await axios.post(
        `${BASE_URL}/api/Receipt?CmpCode=${companyCode}`,
        payload,
        { headers: { "Content-Type": "application/json" } }
      );
      const data = response.data;
      console.log("Success while making payment", data);
      setOpenSuccessMessage(data.message);
      setOpenSuccess(true);
      setCustomerAmount("");
      setAmount("");
      setChequeNumber("");
      setChequeDate("");
      setBank("");
      setMemo("");
      setDate("");
      setRecieptAccount("");
      setJournal("");
      setShowPDCFields(false);
      setCustomerName("");
      setCustomerAccount("");
      setCustomerInvoiceTotal("");
      setJobStatus("");
      setRecieptData([]);
      setUserId("");
      setBankAccount("");
    } catch (error) {
      console.error("Error while making payment", error);
      setOpenError(true);
    }
  };

  // snackbar
  const [openSuccess, setOpenSuccess] = useState(false);
  const [openSuccessMessage, setOpenSuccessMessage] = useState("");
  const [openError, setOpenError] = useState(false);

  const handleCloseSuccess = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setOpenSuccess(false);
  };

  const handleCloseError = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }

    setOpenError(false);
  };

  // snackbar

  const theme = useTheme();
  // const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const navigate = useNavigate();
  console.log("jobStatus:", jobStatus);
  const onBackClick = () => {
    let path = "";

    switch (jobStatus) {
      case "NEW":
        path = "open-jobcard-detail";
        break;

      case "In Progress":
        path = "wip-jobcard-detail";
        break;

      case "Ready":
        path = "vehicle-ready-detail";
        break;
    }

    navigate(`/${path}/${jno}`);
  };

  return (
    <div className="mx-auto p-6  rounded-xl shadow-sm min-h-screen w-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-gray-800">Register Payment</h2>
          <p className="text-sm text-gray-500">
            Complete the payment registration process
          </p>
        </div>

        <div className="flex  sm:flex-row gap-4 sm:gap-6 w-full sm:w-auto">
        <div className="bg-blue-50 px-4 py-3 rounded-lg border border-blue-100">
          <p className="text-xs font-medium text-blue-600">Job Number</p>
          <p className="text-lg font-semibold text-blue-800">{jno}</p>
        </div>

          <div className="bg-gray-50 px-4 py-3 rounded-lg border border-gray-100">
            <p className="text-xs font-medium text-gray-500">Recieved Amount</p>
            <p className="text-lg font-semibold text-gray-800">
              {customerAmount}
            </p>
          </div>

          <div className="bg-gray-50 px-4 py-3 rounded-lg border border-gray-100">
            <p className="text-xs font-medium text-gray-500">Invoice Total</p>
            <p className="text-lg font-semibold text-gray-800">
              {customerInvoiceTotal}
            </p>
          </div>

          <div className="bg-gray-50 px-4 py-3 rounded-lg border border-gray-100">
            <p className="text-xs font-medium text-gray-500">Balance Amount</p>
            <p className="text-lg font-semibold text-gray-800">
              {customerInvoiceTotal - customerAmount}
            </p>
          </div>
        </div>
        {/* </div> */}
        <button
          onClick={onBackClick}
          className={`
    flex items-center justify-center ml-2 mb-6
    border border-gray-200 dark:border-gray-600
    bg-white dark:bg-gray-800
    text-gray-700 dark:text-gray-200
    hover:bg-gray-50 dark:hover:bg-gray-700
    px-3 py-1.5 rounded-lg
    transition-all duration-200 ease-in-out
    shadow-sm hover:shadow-md
    active:scale-95
    group
    `}
    // ${isMobile ? "text-sm" : "text-base"}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 mr-1.5 group-hover:-translate-x-0.5 transition-transform duration-200"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          {/* {!isMobile &&  */}
          <span className="font-medium tracking-wide">Back</span>
          {/* } */}
        </button>
      </div>
      {/* </div>
      </div> */}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormControl fullWidth>
          <InputLabel id="journal-label">Journal</InputLabel>
          <Select
            labelId="journal-label"
            variant="standard"
            value={journal}
            // value={JSON.stringify({ accdesc: journal, account: recieptAccount })}
            label="Journal"
            onChange={handleJournalChange}
          >
            {recieptData &&
              recieptData?.map((item, index) => (
                <MenuItem key={index} value={item.Accdesc}>
                  <div className="flex justify-between items-center w-full ">
                    <span className=" text-gray-600">{item.Accdesc}</span>
                    <span className="text-sm text-gray-600">
                      {item.Account}
                    </span>
                  </div>
                </MenuItem>
              ))}
          </Select>
        </FormControl>

        <TextField
          label="RV Date"
          type="date"
          fullWidth
          value={date}
          variant="standard"
          onChange={(e) => setDate(e.target.value)}
          InputLabelProps={{
            shrink: true,
          }}
        />

        <TextField
          label="Amount"
          type="number"
          variant="standard"
          fullWidth
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          InputProps={{
            startAdornment: <span className="mr-1"></span>,
          }}
        />

        <TextField
          label="Remarks"
          fullWidth
          value={memo}
          variant="standard"
          onChange={(e) => setMemo(e.target.value)}
        />
      </div>

      {showPDCFields && (
        <div className="grid grid-cols-3 my-6  gap-6">
          <TextField
            label="Cheque Number"
            variant="standard"
            fullWidth
            value={ChequeNumber}
            onChange={(e) => setChequeNumber(e.target.value)}
          />
          <TextField
            label="Cheque Date"
            type="date"
            variant="standard"
            fullWidth
            value={ChequeDate}
            onChange={(e) => setChequeDate(e.target.value)}
            InputLabelProps={{
              shrink: true,
            }}
          />
          <TextField
            label="Bank"
            variant="standard"
            fullWidth
            value={bank}
            onChange={(e) => setBank(e.target.value)}
          />
        </div>
      )}

      <div className="flex justify-end mt-8 space-x-4">
        <button
          onClick={createPayment}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg shadow transition-all duration-200"
        >
          Create Payment
        </button>
        <button className="text-gray-700 hover:text-red-600 font-medium py-2 px-4 rounded-lg border border-gray-300 hover:border-red-500 transition-all duration-200">
          Cancel
        </button>
      </div>

      <Snackbar
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        open={openSuccess}
        autoHideDuration={6000}
        onClose={handleCloseSuccess}
      >
        <Alert
          onClose={handleCloseSuccess}
          severity="success"
          variant="filled"
          sx={{ width: "100%" }}
        >
          {/* Registered Payment Submitted Succesfully! */}
          {openSuccessMessage}
        </Alert>
      </Snackbar>

      <Snackbar
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        open={openError}
        autoHideDuration={6000}
        onClose={handleCloseError}
      >
        <Alert
          onClose={handleCloseError}
          severity="error"
          variant="filled"
          sx={{ width: "100%" }}
        >
          Error While Submitting Registered Payment!
          {/* Something went wrong while submitting the form */}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default RegisterPayment;
