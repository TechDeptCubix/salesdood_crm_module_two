import React, { useEffect, useRef, useState } from "react";
import EditIcon from "@mui/icons-material/Edit";
import { CarRepair as InspectionsIcon } from "@mui/icons-material";
import DownloadIcon from "@mui/icons-material/Download";
import ReceiptIcon from "@mui/icons-material/Receipt";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import PrintIcon from "@mui/icons-material/Print";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import StopIcon from "@mui/icons-material/Stop";
import PauseIcon from "@mui/icons-material/Pause";
import TimerIcon from "@mui/icons-material/Timer";

import {
  Stepper,
  Step,
  StepLabel,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import LongMenu from "../../Menu";
import useJobList from "../../../Hooks/useJobList";
import axios from "axios";
import { BASE_URL, companyCode } from "../../../databaseName";

const steps = [
  "CREATED",
  "IN PROGRESS",
  "VEHICLE READY",
];

const PAUSE_REASONS = [
  "Break",
  "Lunch",
  "Waiting for Parts",
  "Customer Approval Needed",
  "Equipment Issue",
  "Other",
];

const WorkInProgressDetails = () => {
  const { jno } = useParams();
  const { jobList } = useJobList();
  const jobData = jobList?.find((job) => job.Jno === jno);

  const [toReady, setToReady] = useState(false);
  const [toOpen, setToOpen] = useState(false);
  const [readyStatus, setReadyStatus] = useState(false);
  const [openStatus, setOpenStatus] = useState(false);
  const navigate = useNavigate();

  const [openSuccess, setOpenSuccess] = useState(false);
  const [openError, setOpenError] = useState(false);

  const [eUserName, setEUserName] = useState(null);
  const [estNo, setEstNo] = useState("");

  const [timerStatus, setTimerStatus] = useState("idle");
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [pauseReason, setPauseReason] = useState("");
  const [customPauseReason, setCustomPauseReason] = useState("");
  const [showPauseDialog, setShowPauseDialog] = useState(false);
  const [showStopDialog, setShowStopDialog] = useState(false);
  const [timeLogs, setTimeLogs] = useState([]);
  const timerRef = useRef(null);

  const isTimeTrackingComplete = timerStatus === "stopped";

  const formatTime = (seconds) => {
    const hrs = String(Math.floor(seconds / 3600)).padStart(2, "0");
    const mins = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    const secs = String(seconds % 60).padStart(2, "0");
    return `${hrs}:${mins}:${secs}`;
  };

  const addLog = (action, reason = "") => {
    const timestamp = new Date().toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
    setTimeLogs((prev) => [...prev, { action, timestamp, reason }]);
  };

  const handleStartWork = () => {
    setTimerStatus("running");
    addLog("Work Started");
  };

  const handlePauseClick = () => {
    setPauseReason("");
    setCustomPauseReason("");
    setShowPauseDialog(true);
  };

  const handlePauseConfirm = () => {
    const reason = pauseReason === "Other" ? customPauseReason : pauseReason;
    if (!reason) return;
    setTimerStatus("paused");
    addLog("Paused", reason);
    setShowPauseDialog(false);
  };

  const handleResume = () => {
    setTimerStatus("running");
    addLog("Resumed");
  };

  const handleStopClick = () => {
    setShowStopDialog(true);
  };

  const handleStopConfirm = () => {
    setTimerStatus("stopped");
    addLog("Work Stopped");
    setShowStopDialog(false);
  };

  useEffect(() => {
    if (timerStatus === "running") {
      timerRef.current = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerStatus]);

  useEffect(() => {
    fetchJobData();
    // const euserData = localStorage.getItem("currentUser");
    // const eUser = JSON.parse(euserData);
    // setEUserName(eUser.userDataLogin?.[0]?.sales_man);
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
      setEstNo(response?.data[0].ESTNO);
    } catch (err) {
      console.log("error while fetchin jobcards", err);
    }
  };

  const handleCloseSuccess = (event, reason) => {
    if (reason === "clickaway") return;
    setOpenSuccess(false);
  };

  const handleCloseError = (event, reason) => {
    if (reason === "clickaway") return;
    setOpenError(false);
  };

  const onMoveToReady = () => setToReady(true);
  const onMoveToOpen = () => setToOpen(true);

  const onChangeToReady = async () => {
    setReadyStatus(!readyStatus);
    setToReady(false);

    const eUserNameToAPI = eUserName?.trim();

    const payload = {
      jno: jno,
      deptno: "HO",
      status: "Ready",
      euser: eUserNameToAPI,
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

      setOpenSuccess(true);
      setTimeout(() => {
        navigate('/dashboard', { state: { defaultTab: '3' } })
      }, 800);
    } catch (error) {
      console.error("Update failed:", error.response?.data || error.message);
    }
  };

  const onChangeToOpen = async () => {
    setOpenStatus(!openStatus);
    setToOpen(false);

    const eUserNameToAPI = eUserName.trim();

    const payload = {
      jno: jno,
      deptno: "HO",
      status: "NEW",
      euser: eUserNameToAPI,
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

      setOpenSuccess(true);
      setTimeout(() => {
        navigate('/dashboard', { state: { defaultTab: '1' } })
      }, 800);
    } catch (error) {
      console.error("Update failed:", error.response?.data || error.message);
      setOpenError(true);
    }
  };

  const onCloseToReady = () => setToReady(false);
  const onCloseToOpen = () => setToOpen(false);
  const onBackClick = () => navigate("/dashboard", { state: { defaultTab: '2' } });
  const onEditClick = () => navigate("edit-jobcard-detail");

  const onChooseInspection = () => navigate("choose-inspection");

  const onCLickfetchInspectionData = (e, estimationNumber) => {
    e.stopPropagation();
    fetchInspectionData(estimationNumber);
  };

  const fetchInspectionData = async (estimationNumber) => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=PICK_INSP&deptno=HO&SEARCH=${estimationNumber}`
      );
      const data = response.data;
      const externalInspectionCode = data[0]?.externalinsp;
      navigate(
        `/open-jobcard-detail/${estimationNumber}/choose-inspection/edit-external-inspection`,
        { state: { externalInspectionCode } }
      );
    } catch (error) {
      console.error("Error While fetching vehicle brands!", error);
    }
  };

  const onRecieptPayment = () => navigate("reciept");
  const onDownloadJobCard = () => navigate("download-jobcard");

  const onPrintEstimation = (e, estno) => {
    e.stopPropagation();
    navigate(`download-estimation/${estno}`);
  };

  const timerColor = timerStatus === "running"
    ? "text-emerald-600"
    : timerStatus === "paused"
      ? "text-amber-600"
      : timerStatus === "stopped"
        ? "text-blue-600"
        : "text-slate-400";

  const timerBg = timerStatus === "running"
    ? "bg-emerald-50 border-emerald-200"
    : timerStatus === "paused"
      ? "bg-amber-50 border-amber-200"
      : timerStatus === "stopped"
        ? "bg-blue-50 border-blue-200"
        : "bg-slate-50 border-slate-200";

  return (
    <div className="mx-auto max-w-7xl font-sans text-slate-800">
      {/* Page Header */}
      <div className="px-6 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">Job No: {jno}</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-700">{jobData?.STATUS}</span>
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
          <LongMenu onMoveToOpen={onMoveToOpen} actionLabel="onMoveToOpen" />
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div>
                <p className="text-[11px] font-semibold text-slate-500 mb-0.5">Customer</p>
                <p className="text-sm font-semibold text-slate-800">{jobData?.Customer}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500 mb-0.5">Phone</p>
                <p className="text-sm font-semibold text-slate-800">{jobData?.Mobile}</p>
              </div>
              <p className="text-[10px] text-slate-400">{jobData?.Date}</p>
            </div>
            <div className="space-y-2 text-left md:text-right">
              <div>
                <p className="text-[11px] font-semibold text-slate-500 mb-0.5">Vehicle Model</p>
                <p className="text-sm font-semibold text-slate-800">{jobData?.Model}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500 mb-0.5">Plate No</p>
                <p className="text-sm font-semibold text-slate-800">{jobData?.Regno}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stepper Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="overflow-x-auto py-2">
            <Stepper activeStep={readyStatus ? 2 : 1} alternativeLabel>
              {steps.map((label) => (
                <Step key={label}><StepLabel>{label}</StepLabel></Step>
              ))}
            </Stepper>
          </div>
        </div>

        {/* Time Tracking Card */}
        <div className={`rounded-xl border ${timerBg} bg-white p-5`}>
          <div className="flex items-center gap-2 mb-4">
            <TimerIcon className="text-slate-500" sx={{ fontSize: 20 }} />
            <h3 className="text-sm font-bold text-slate-700">Time Tracking</h3>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-4">
            <div className="flex-1">
              <div className="text-3xl font-mono font-bold tracking-widest text-center sm:text-left">
                <span className={timerColor}>{formatTime(timerSeconds)}</span>
              </div>
              <p className="text-[10px] text-slate-400 text-center sm:text-left mt-1">
                {timerStatus === "idle" && "Not started"}
                {timerStatus === "running" && "Work in progress"}
                {timerStatus === "paused" && "Paused"}
                {timerStatus === "stopped" && "Work completed"}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {timerStatus === "idle" && (
                <button
                  onClick={handleStartWork}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-all"
                >
                  <PlayArrowIcon sx={{ fontSize: 16 }} /> Start Work
                </button>
              )}

              {timerStatus === "running" && (
                <>
                  <button
                    onClick={handlePauseClick}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-amber-500 hover:bg-amber-600 rounded-lg shadow-sm transition-all"
                  >
                    <PauseIcon sx={{ fontSize: 16 }} /> Pause
                  </button>
                  <button
                    onClick={handleStopClick}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-red-500 hover:bg-red-600 rounded-lg shadow-sm transition-all"
                  >
                    <StopIcon sx={{ fontSize: 16 }} /> Stop
                  </button>
                </>
              )}

              {timerStatus === "paused" && (
                <button
                  onClick={handleResume}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-all"
                >
                  <PlayArrowIcon sx={{ fontSize: 16 }} /> Resume
                </button>
              )}

              {timerStatus === "stopped" && (
                <span className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-100 rounded-lg">
                  <TimerIcon sx={{ fontSize: 16 }} /> Time Logged
                </span>
              )}
            </div>
          </div>

          {timerStatus !== "idle" && timeLogs.length > 0 && (
            <div className="border-t border-slate-200 pt-3 mt-2">
              <p className="text-[10px] font-semibold text-slate-500 uppercase mb-2">Activity Log</p>
              <div className="max-h-32 overflow-y-auto space-y-1">
                {timeLogs.map((log, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-[11px]">
                    <span className="text-slate-400 whitespace-nowrap">{log.timestamp}</span>
                    <span className="font-medium text-slate-700">{log.action}</span>
                    {log.reason && (
                      <span className="text-slate-500 italic">- {log.reason}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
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
          <div className="flex flex-wrap gap-2 justify-center mb-4">
            <button onClick={onEditClick} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-all">
              <EditIcon sx={{ fontSize: 14 }} /> Edit
            </button>
            <button onClick={(e) => onCLickfetchInspectionData(e, estNo)} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-amber-500 hover:bg-amber-600 rounded-lg shadow-sm transition-all">
              <InspectionsIcon sx={{ fontSize: 14 }} /> View Inspection
            </button>

          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-center">
            <p className="text-xs font-semibold text-amber-700 mb-3">Change Job Status</p>
            <button
              onClick={onMoveToReady}
              disabled={!isTimeTrackingComplete}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg shadow-sm transition-all ${isTimeTrackingComplete
                ? "text-white bg-amber-600 hover:bg-amber-700"
                : "text-slate-400 bg-slate-200 cursor-not-allowed"
                }`}
            >
              <DirectionsCarIcon sx={{ fontSize: 16 }} /> Vehicle Ready
            </button>
            {!isTimeTrackingComplete && (
              <p className="text-[10px] text-amber-500 mt-2">
                Complete time tracking (Stop Work) to enable status change
              </p>
            )}
          </div>
        </div>
      </div>

      {/* toReady Dialog */}
      {toReady && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-lg">
            <h3 className="text-sm font-semibold text-slate-800 mb-2">Change Order Status?</h3>
            <p className="text-xs text-slate-500 mb-4">Are you sure you want to change the order status?</p>
            <div className="flex gap-2 justify-end">
              <button onClick={onCloseToReady} className="px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50">Cancel</button>
              <button onClick={onChangeToReady} className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">Confirm</button>
            </div>
          </div>
        </div>
      )}

      {/* toOpen Dialog */}
      {toOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-lg">
            <h3 className="text-sm font-semibold text-slate-800 mb-2">Change Order Status?</h3>
            <p className="text-xs text-slate-500 mb-4">Are you sure you want to change the order status back to Created Status?</p>
            <div className="flex gap-2 justify-end">
              <button onClick={onCloseToOpen} className="px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50">Cancel</button>
              <button onClick={onChangeToOpen} className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">Confirm</button>
            </div>
          </div>
        </div>
      )}

      {/* Pause Reason Dialog */}
      {showPauseDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-lg">
            <h3 className="text-sm font-semibold text-slate-800 mb-2">Pause Work</h3>
            <p className="text-xs text-slate-500 mb-4">Select or enter a reason for pausing:</p>

            <select
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg mb-3"
              value={pauseReason}
              onChange={(e) => setPauseReason(e.target.value)}
            >
              <option value="">Select a reason</option>
              {PAUSE_REASONS.map((reason) => (
                <option key={reason} value={reason}>{reason}</option>
              ))}
            </select>

            {pauseReason === "Other" && (
              <input
                type="text"
                placeholder="Enter reason..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg mb-3"
                value={customPauseReason}
                onChange={(e) => setCustomPauseReason(e.target.value)}
              />
            )}

            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowPauseDialog(false)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handlePauseConfirm}
                disabled={!pauseReason}
                className={`px-3 py-1.5 text-xs font-semibold text-white rounded-lg ${pauseReason
                  ? "bg-amber-600 hover:bg-amber-700"
                  : "bg-slate-300 cursor-not-allowed"
                  }`}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stop Confirm Dialog */}
      {showStopDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-lg">
            <h3 className="text-sm font-semibold text-slate-800 mb-2">Stop Work?</h3>
            <p className="text-xs text-slate-500 mb-4">
              Total time logged: <span className="font-bold text-slate-700">{formatTime(timerSeconds)}</span>
            </p>
            <p className="text-xs text-slate-500 mb-4">Are you sure you want to stop work? This will complete the time tracking.</p>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowStopDialog(false)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleStopConfirm}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
              >
                Stop
              </button>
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
          Job Card Status Updated Succesfully!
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

export default WorkInProgressDetails;
