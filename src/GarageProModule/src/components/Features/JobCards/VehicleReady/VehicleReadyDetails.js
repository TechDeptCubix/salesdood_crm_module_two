import React, { useEffect, useState } from "react";
import EditIcon from "@mui/icons-material/Edit";
import { CarRepair as InspectionsIcon } from "@mui/icons-material";
import DownloadIcon from "@mui/icons-material/Download";
import ReceiptIcon from "@mui/icons-material/Receipt";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import DescriptionIcon from "@mui/icons-material/Description";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import PrintIcon from "@mui/icons-material/Print";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
  IconButton,
  Stepper,
  Step,
  StepLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import {
  Phone,
  DirectionsCar,
  WhatsApp,
  Person,
  ArrowBack,
} from "@mui/icons-material";
import { useNavigate, useParams } from "react-router-dom";
import LongMenu from "../../Menu";
import useJobList from "../../../Hooks/useJobList";
import axios, { Axios } from "axios";
import { BASE_URL, companyCode } from "../../../databaseName";

const steps = [
  "CREATED",
  "IN PROGRESS",
  "VEHICLE READY",
  // "PAYMENT DUE",
  // "PAYMENT DONE",
];

const VehicleReadyDetails = () => {
  const { jno } = useParams();
  const { jobList } = useJobList();
  const jobData = jobList?.find((job) => job.Jno === jno);
  console.log("jobData", jobData);
  console.log("jobData.inv_no", jobData?.inv_no);
  const invNumber = jobData?.inv_no;
  const [invoiceNumberFromAPI, setInvoiceNumberFromAPI] = useState("");
  const [openSuccess, setOpenSuccess] = useState(false);
  const [openError, setOpenError] = useState(false);

  const handleCloseSuccess = () => {
    setOpenSuccess(false);
  };
  const handleCloseError = () => {
    setOpenError(false);
  };

  useEffect(() => {
    setInvoiceNumberFromAPI(invNumber);
  }, [invNumber]);
  console.log("invoiceNumberFromAPI", invoiceNumberFromAPI);

  const [toPaymentDue, setToPaymentDue] = useState(false);
  const [toWorkInProgress, setToWorkInProgress] = useState(false);
  const [paymentDueStatus, setPaymentDueStatus] = useState(false);
  const [workInProgressStatus, setWorkInProgressStatus] = useState(false);
  const navigate = useNavigate();

  const onMoveToPaymentDue = () => setToPaymentDue(true);
  const onMoveToWorkInProgress = () => setToWorkInProgress(true);

  const [eUserName, setEUserName] = useState(null);
  const [estNo, setEstNo] = useState("");

  useEffect(() => {
    fetchJobData();
    // Handle euserData
    // const euserData = localStorage.getItem("currentUser");
    // if (euserData) {
    //   try {
    //     const parsedData = JSON.parse(euserData);
    //     setEUserName(parsedData.userDataLogin[0]?.sales_man);
    //   } catch (error) {
    //     console.error("Error parsing euserData:", error);
    //   }
    // } else {
    //   console.log("No euserData found in localStorage.");
    // }
    const euserData = localStorage.getItem("currentUserName")
    if (euserData) {
      setEUserName(euserData)
    } else {
       console.log("No euserData found in localStorage.");
    }
  }, []);

  const fetchJobData = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST_SINGLE&deptno=HO&JobNo=${jno}&searchKey=NA`
      );
      console.log("response.data in job card detail:", response.data);
      // setJobList(response.data);
      setEstNo(response?.data[0].ESTNO);
      console.log("response.data", response.data);
      console.log("response.data.ESTNO", response.data[0].ESTNO);
    } catch (err) {
      console.log("error while fetchin jobcards", err);
    }
  };

  const onChangeToPaymentDue = async () => {
    setPaymentDueStatus(!paymentDueStatus);
    setToPaymentDue(false);

    const userToSend = eUserName.trim();

    const payload = {
      jno: jno,
      deptno: "HO",
      status: "Payment Due",
      euser: userToSend,
    };

    try {
      const response = await axios.put(
        `${BASE_URL}/update-status?compcode=${companyCode}&Opmode=STATUS_UPD`,
        payload,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      console.log("Update success:", response.data);
      setOpenSuccess(true);
    } catch (error) {
      console.error("Update failed:", error.response?.data || error.message);
      setOpenError(true);
    }
  };

  const onChangeToWorkInProgress = async () => {
    setWorkInProgressStatus(!workInProgressStatus);
    setToWorkInProgress(false);

    const userToSend = eUserName.trim();

    const payload = {
      jno: jno,
      deptno: "HO",
      status: "In Progress",
      euser: userToSend,
    };

    try {
      const response = await axios.put(
        `${BASE_URL}/update-status?compcode=${companyCode}&Opmode=STATUS_UPD`,
        payload,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      console.log("Update success:", response.data);
      setOpenSuccess(true);
            setTimeout(() => {
        navigate('/dashboard',{state:{defaultTab:'2'}})
      }, 800);
    } catch (error) {
      console.error("Update failed:", error.response?.data || error.message);
      setOpenError(true);
    }
  };

  const onCloseToPaymentDue = () => setToPaymentDue(false);
  const onCloseToWorkInProgress = () => setToWorkInProgress(false);
  const onBackClick = () => navigate("/dashboard",{state:{defaultTab:'3'}});
  const onEditClick = () => navigate("edit-jobcard-detail");
  const onChooseInspection = () => navigate("choose-inspection");
  const onCLickfetchInspectionData = (e, estimationNumber) => {
    console.log("1", estimationNumber);
    e.stopPropagation();
    fetchInspectionData(estimationNumber);
  };

  const fetchInspectionData = async (estimationNumber) => {
    console.log("2", estimationNumber);
    try {
      const response = await axios.get(
        `${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=PICK_INSP&deptno=HO&SEARCH=${estimationNumber}`
      );
      const data = response.data;
      // setInspectionData(data);
      console.log("Inspection Data : ", data[0]?.externalinsp);
      const externalInspectionCode = data[0]?.externalinsp;
      navigate(
        `/open-jobcard-detail/${estimationNumber}/choose-inspection/edit-external-inspection`,
        // open-jobcard-detail/1046/choose-inspection/edit-external-inspection
        { state: { externalInspectionCode } }
      );
    } catch (error) {
      console.error("Error While fetching vehicle brands!", error);
    }
  };
  const onRecieptPayment = () => navigate("reciept");
  const onCreateInvoice = () => navigate("invoice");
  const onEditInvoice = () => navigate(`edit-invoice/${invoiceNumberFromAPI}`);
  const onDownloadInvoice = () => navigate(`download-invoice/${invoiceNumberFromAPI}`);
  //  navigate(`/vehicle-ready-detail/${jno}/download-invoice/${invoiceNumber}`
  const onDownloadJobCard = () => navigate("download-jobcard");

  const onPrintEstimation = (e, estno) => {
    console.log("estno in print estimation", estno);
    e.stopPropagation();
    navigate(`download-estimation/${estno}`);
  };

  return (
    <div className="mx-auto max-w-7xl font-sans text-slate-800">
      {/* Page Header */}
      <div className="px-6 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">#{jno}</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-100 text-purple-700">VEHICLE READY</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex flex-col items-center gap-1">
            <button onClick={onDownloadJobCard} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-rose-500 hover:bg-rose-600 rounded-lg shadow-sm transition-all">
              <PrintIcon sx={{ fontSize: 18 }} /> 
            </button>
              <span className="text-[0.6em] text-gray-600">Job Sheet</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <button onClick={(e) => onPrintEstimation(e, estNo)} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-rose-500 hover:bg-rose-600 rounded-lg shadow-sm transition-all">
                <PrintIcon sx={{ fontSize: 18 }} />
              </button>
              <span className="text-[0.6em] text-gray-600">Estimation</span>
            </div>

            <button onClick={onRecieptPayment} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-teal-500 hover:bg-teal-600 rounded-lg shadow-sm transition-all">
              <ReceiptIcon sx={{ fontSize: 14 }} /> Make Receipt Payment
            </button>
          <LongMenu onMoveToWorkInProgress={onMoveToWorkInProgress} actionLabel="onMoveToWorkInProgress" />
          <button onClick={onBackClick} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 space-y-6 pb-6">
        {/* Info Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Customer</p>
              <p className="text-sm font-semibold text-slate-800">{jobData?.Customer}</p>
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Phone</p>
              <p className="text-sm font-semibold text-slate-800">{jobData?.Mobile}</p>
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Date</p>
              <p className="text-sm font-semibold text-slate-800">{jobData?.Date}</p>
            </div>
            <div className="space-y-2 sm:text-right">
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Vehicle Model</p>
              <p className="text-sm font-semibold text-slate-800">{jobData?.Model}</p>
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Plate No</p>
              <p className="text-sm font-semibold text-slate-800">{jobData?.Regno}</p>
            </div>
          </div>
        </div>

        {/* Stepper Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <Stepper
            activeStep={paymentDueStatus ? 3 : 2}
            alternativeLabel
          >
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </div>

        {/* Payment Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-lg bg-slate-50 p-3 text-center">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">Total</p>
              <p className="text-sm font-bold text-slate-800 mt-0.5">AED {jobData?.Job_Total}</p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 text-center">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">Received</p>
              <p className="text-sm font-bold text-slate-800 mt-0.5">AED {jobData?.Rvamount}</p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 text-center">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">Due</p>
              <p className="text-sm font-bold text-red-600 mt-0.5">AED {jobData?.Job_Total - jobData?.Rvamount}</p>
            </div>
          </div>
        </div>

        {/* Actions Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              onClick={onEditClick}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg shadow-sm transition-all bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              <EditIcon className="w-3.5 h-3.5" />
              Edit
            </button>

            <button
              onClick={(e) => onCLickfetchInspectionData(e, estNo)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg shadow-sm transition-all bg-amber-500 hover:bg-amber-600 text-white"
            >
              <InspectionsIcon className="w-3.5 h-3.5" />
              View Inspection
            </button>

           

            {invoiceNumberFromAPI !== 0 ? (
              <div className="flex gap-2">
                <button
                  onClick={onEditInvoice}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg shadow-sm transition-all bg-emerald-500 hover:bg-emerald-600 text-white"
                >
                  <EditIcon className="w-3.5 h-3.5" />
                  Edit Invoice
                </button>
                <button
                  onClick={onDownloadInvoice}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg shadow-sm transition-all bg-emerald-500 hover:bg-emerald-600 text-white"
                >
                  <DownloadIcon className="w-3.5 h-3.5" />
                  Download Invoice
                </button>
              </div>
            ) : (
              <button
                onClick={onCreateInvoice}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg shadow-sm transition-all bg-emerald-500 hover:bg-emerald-600 text-white"
              >
                <DescriptionIcon className="w-3.5 h-3.5" />
                Create Invoice
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Dialogs */}
      {toPaymentDue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-lg">
            <h3 className="text-sm font-semibold text-slate-800 mb-2">Change Order Status?</h3>
            <p className="text-xs text-slate-500 mb-4">Are you sure you want to change the order status?</p>
            <div className="flex gap-2 justify-end">
              <button onClick={onCloseToPaymentDue} className="px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50">Cancel</button>
              <button onClick={onChangeToPaymentDue} className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">Confirm</button>
            </div>
          </div>
        </div>
      )}

      {toWorkInProgress && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-lg">
            <h3 className="text-sm font-semibold text-slate-800 mb-2">Change Order Status?</h3>
            <p className="text-xs text-slate-500 mb-4">Are you sure you want to change the order status?</p>
            <div className="flex gap-2 justify-end">
              <button onClick={onCloseToWorkInProgress} className="px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50">Cancel</button>
              <button onClick={onChangeToWorkInProgress} className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">Confirm</button>
            </div>
          </div>
        </div>
      )}

      {/* Snackbars */}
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
          Status Updated of Job Card Successfully!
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
          Error While Status Change of Job Card!
        </Alert>
      </Snackbar>
    </div>
  );
};

export default VehicleReadyDetails;
