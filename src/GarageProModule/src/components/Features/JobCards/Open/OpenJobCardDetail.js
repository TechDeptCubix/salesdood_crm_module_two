import React, { useEffect, useState } from "react";
import EditIcon from "@mui/icons-material/Edit";
import { CarRepair as InspectionsIcon } from "@mui/icons-material";
import ReceiptIcon from "@mui/icons-material/Receipt";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import Tooltip from "@mui/material/Tooltip";
import PrintIcon from "@mui/icons-material/Print";
import HandymanIcon from "@mui/icons-material/Handyman";
import BuildIcon from "@mui/icons-material/Build";

import {
  Stepper,
  Step,
  StepLabel,
} from "@mui/material";
import {
  ArrowBack,
} from "@mui/icons-material";
import { useNavigate, useParams } from "react-router-dom";
import LongMenu from "../../Menu";
import useJobList from "../../../Hooks/useJobList";
import axios from "axios";
import { BASE_URL, companyCode } from "../../../databaseName";
// import { format } from 'date-fns';

const steps = [
  "CREATED",
  "IN PROGRESS",
  "VEHICLE READY",
  // "PAYMENT DUE",
  // "PAYMENT DONE",
];

const OpenJobCardDetail = () => {
  const { jno } = useParams();
  // const { jobList } = useJobList();

  const [jobList, setJobList] = useState(null);
  const jobData = jobList?.find((job) => job.Jno === jno);

  const [toWIP, setToWIP] = useState(false);
  const [wipStatus, setWipStatus] = useState(false);
  const navigate = useNavigate();
  const [openSuccess, setOpenSuccess] = useState(false);
  const [openError, setOpenError] = useState(false);
  const onMoveToWIP = () => setToWIP(true);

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

  const [eUserName, setEUserName] = useState(null);
  const [estNo, setEstNo] = useState("");
  const [jobItems, setJobItems] = useState([]);
  const [partsRequested, setPartsRequested] = useState(
    localStorage.getItem("partsRequested_" + jno) === "true"
  );
  const [technicianAssigned, setTechnicianAssigned] = useState(
    localStorage.getItem("technicianAssigned_" + jno) === "true"
  );

  useEffect(() => {
    fetchJobData();
    fetchJobItems();
    // const euserData = localStorage.getItem("currentUser");
    // console.log("euserData:", JSON.parse(euserData));
    // if (euserData) {
    //   const parsedData = JSON.parse(euserData);
    //   const sales_man = parsedData?.userDataLogin?.[0]?.sales_man;
    //   // console.log(" sales_man:",  sales_man);
    //   setEUserName(sales_man);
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
        // `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST&deptno=HO&JobNo=${jno}&searchKey=NA`
        // changed to single for choose inspection 
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST_SINGLE&deptno=HO&JobNo=${jno}&searchKey=NA`
      );
      console.log("response.data in job card detail:", response.data);
      setJobList(response.data);
      setEstNo(response?.data[0].ESTNO);
      // const jobCount = response.data.length;
      console.log("response.data", response.data);
      console.log("response.data.ESTNO", response.data[0].ESTNO);
      // if (onJobListCountChange) {
      //   onJobListCountChange(jobCount);
      // }
    } catch (err) {
      // setError(err);
      console.log("error while fetchin jobcards", err);
    }
    //  finally {
    //   setLoading(false);
    // }
  };

  const fetchJobItems = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOB_ITEMS&deptno=HO&JobNo=${jno}&searchKey=NA`
      );
      if (response.status === 200 && response.data) {
        setJobItems(response.data);
      }
    } catch (err) {
      console.log("error while fetching job items", err);
    }
  };

  const partsItems = jobItems.filter((item) => item.Categ === "PARTS");
  const hasParts = partsItems.length > 0;

  console.log("eUserName:", eUserName);

  const onChangeToWIP = async () => {
    setWipStatus(!wipStatus);
    setToWIP(false);

    const payload = {
      jno: jno,
      deptno: "HO",
      status: "In Progress",
      euser: eUserName?.trim(),
      // euser: "Aaa",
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
        navigate('/dashboard', { state: { defaultTab: '2' } })
      }, 800);
    } catch (error) {
      console.error("Update failed:", error.response?.data || error.message);
      setOpenError(true);
    }
  };

  const onCloseToWIP = () => setToWIP(false);
  const onBackClick = () => navigate("/dashboard");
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

  const   onDownloadJobCard = (jno) => navigate(`download-jobcard/${jno}`);

  const onPrintEstimation = (e, estno) => {
    console.log('estno in print estimation', estno)
    e.stopPropagation();
    navigate(`download-estimation/${estno}`);
  };

  const onAssignTechnician = () => {
    let savedTasks = [];
    try {
      const raw = localStorage.getItem("tasks_" + jno);
      if (raw) savedTasks = JSON.parse(raw);
    } catch { }
    navigate(`/teamAssignment`, {
      state: {
        jobId: jno,
        customer: jobData?.Customer,
        phone: jobData?.Mobile,
        vehicle: jobData?.Model,
        regNo: jobData?.Regno,
        advisor: eUserName,
        tasks: savedTasks,
      },
    });
  };



  const onRequestParts = async () => {
    if (partsItems.length === 0) return;

    const today = new Date().toISOString().split("T")[0];
    const payload = {
      modeOp: "SAVE",
      invNo: 0, custAcc: "", invTotal: 0, invCost: 0,
      jvNum: "", comments: "", discAmt: 0, saleMan: "",
      lpoNo: "", doNo: 0, dueDate: today, areaCode: "",
      type: "P", doData: "", qNo: 0, invType: "",
      userId: "", fdiscAmt: 0, costc: "", jobCode: jno,
      invFcTota: 0, fc: "AED", awb: "", blno: "", pkg: "",
      rate2: 0, rate: 1, invCurr: "", suplCode: "", status: "",
      trRefno: "", payment: "", manuf: "", origin: "",
      shipment: "", delivery: "", packing: "", netwt: "",
      grosswt: "", insurance: "", custom: "", validity: "",
      foot1: "", frdet: "", fruPrice: 0, framt: 0,
      fob: "", repeat: "", comm: 0, datePaid: today,
      commDue: 0, commPaid: 0, commP: 0, typeNo: "",
      paidAmt: 0, clientPd: "", tel: "", custref: "",
      terms: "", deptno: "HO", month: "", cashcred: "",
      invDate: today, soNo: 0, sysDate: today,
      commPdDt: today, pump: "", slno: "", governor: "",
      feedpump: "", injector: "", starter: "", enginetype: "",
      dateProm: today, dateDelvd: today, invQty: 0,
      rcvdAmt: 0, time: "", labCharge: 0, othCharge: 0,
      s: "", m: 0, d: 0, e: 0, w: 0, wa: 0,
      pgroup: "", upd: "", doDate: today, lpoDate: today,
      vehicleno: "", drivername: "", delivSite: "",
      head1: "", cap: "",
      pissItems: partsItems.map((p) => ({
        slno: "", code: p.MatCode || "", description: p.Remarks || "",
        locn: "", unit: "", qty: p.Qty || 0, billedAmt: 0,
        unitCost: 0, amount: 0, x: "", cntrl: "",
        fraction: 1, confirm: "", avlQty: p.Qty || 0,
        reqDep: "", reqNO: "",
      })),
      salesAccDesc: "", salesacc: "",
    };

    try {
      // API to request parts 
      // const res = await axios.post(
      //   `${BASE_URL}/api/PissueSingle?cmpCode=${companyCode}`,
      //   payload,
      //   { headers: { "Content-Type": "application/json" } }
      // );

      // if (res.status === 200) {
      localStorage.setItem("partsRequested_" + jno, "true");
      setPartsRequested(true);
      const notif = {
        jobId: jno,
        customer: jobData?.Customer,
        vehicle: jobData?.Model,
        regNo: jobData?.Regno,
        partsCount: partsItems.length,
        date: new Date().toISOString(),
        // refNo: res.data?.identity || "",
        refNo: "",
      };
      try {
        const existing = JSON.parse(localStorage.getItem("partsRequestNotifications") || "[]");
        existing.unshift(notif);
        localStorage.setItem("partsRequestNotifications", JSON.stringify(existing));
      } catch { }
      setOpenSuccess(true);
      // }
    } catch (err) {
      console.error("Parts request failed:", err);
      setOpenError(true);
    }
  };

  return (
    <div className="mx-auto max-w-7xl font-sans text-slate-800">
      {/* Page Header */}
      <div className="px-6 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">Job No: {jno}</h1>
          <div className="flex items-center gap-2 mt-1">
            {jobData?.STATUS === "NEW" && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 text-blue-700">CREATED</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">

          <div className="flex flex-col items-center gap-1">
            <button
              onClick={() => onDownloadJobCard(jno)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg shadow-sm transition-all hover:shadow-md active:scale-95 bg-rose-500 hover:bg-rose-600 text-white"
            >
              <PrintIcon sx={{ fontSize: 18 }} />
            </button>
            <span className="text-[0.6em] text-gray-600">Job Sheet</span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <button
              onClick={(e) => onPrintEstimation(e, estNo)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg shadow-sm transition-all hover:shadow-md active:scale-95 bg-rose-500 hover:bg-rose-600 text-white"
            >
              <PrintIcon sx={{ fontSize: 18 }} />
            </button>
            <span className="text-[0.6em] text-gray-600">Estimation</span>
          </div>
          <button onClick={onRecieptPayment} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg shadow-sm transition-all hover:shadow-md active:scale-95 bg-teal-500 hover:bg-teal-600 text-white">
            <ReceiptIcon sx={{ fontSize: 16 }} />
            Make Receipt Payment
          </button>
          {/* <LongMenu /> */}
          <button onClick={onBackClick} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </button>
        </div>
      </div>

      {/* Customer / Vehicle Info */}
      <div className="px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-[11px] font-semibold text-slate-500 mb-1">Customer</p>
              <p className="text-sm font-semibold text-slate-800">{jobData?.Customer}</p>
              <p className="text-[11px] font-semibold text-slate-500 mb-1 mt-3">Phone</p>
              <p className="text-sm font-semibold text-slate-800">{jobData?.Mobile}</p>
              <p className="text-[11px] font-semibold text-slate-500 mb-1 mt-3">Date</p>
              <p className="text-sm font-semibold text-slate-800">{jobData?.Date}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-500 mb-1">Vehicle Model</p>
              <p className="text-sm font-semibold text-slate-800">{jobData?.Model}</p>
              <p className="text-[11px] font-semibold text-slate-500 mb-1 mt-3">Plate No</p>
              <p className="text-sm font-semibold text-slate-800">{jobData?.Regno}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stepper */}
      <div className="px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 mb-6">
          <div className="overflow-x-auto py-2">
            <Stepper activeStep={wipStatus ? 1 : 0} alternativeLabel>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </div>
        </div>
      </div>

      {/* Payment Summary */}
      <div className="px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 mb-6">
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
      </div>

      {/* Job Items */}
      {jobItems.length > 0 && (
        <div className="px-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-700">Job Items</h3>
              <span className="text-xs text-slate-400">{jobItems.length} items ({partsItems.length} parts)</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left font-semibold text-slate-500 pb-2 pr-3">Code</th>
                    <th className="text-left font-semibold text-slate-500 pb-2 pr-3">Description</th>
                    <th className="text-left font-semibold text-slate-500 pb-2 pr-3">Category</th>
                    <th className="text-right font-semibold text-slate-500 pb-2 pr-3">Qty</th>
                    <th className="text-right font-semibold text-slate-500 pb-2">Requested</th>
                  </tr>
                </thead>
                <tbody>
                  {jobItems.map((item, idx) => (
                    <tr key={idx} className="border-b border-slate-100 last:border-0">
                      <td className="py-2 pr-3 text-slate-800 font-medium">{item.MatCode || "—"}</td>
                      <td className="py-2 pr-3 text-slate-600">{item.Remarks || item.Description || "—"}</td>
                      <td className="py-2 pr-3">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${item.Categ === "PARTS"
                            ? "bg-cyan-100 text-cyan-700"
                            : "bg-indigo-100 text-indigo-700"
                          }`}>
                          {item.Categ || "—"}
                        </span>
                      </td>
                      <td className="py-2 pr-3 text-right text-slate-800">{item.Qty || 0}</td>
                      <td className="py-2 text-right text-slate-800">{item.REQ_QTY || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 mb-6">
          <div className="flex flex-wrap gap-2 justify-center">
            <button onClick={onAssignTechnician} className="relative flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg shadow-sm transition-all hover:shadow-md active:scale-95 bg-emerald-600 hover:bg-emerald-700 text-white">
              <HandymanIcon sx={{ fontSize: 16 }} />
              Assign Technician
              {technicianAssigned && (
                <span className="absolute -top-3 -right-2 bg-amber-400 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full shadow-md">
                  Technicians Assigned
                </span>
              )}
            </button>
            {hasParts && (
              <button onClick={onRequestParts} className="relative flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg shadow-sm transition-all hover:shadow-md active:scale-95 bg-cyan-600 hover:bg-cyan-700 text-white">
                <BuildIcon sx={{ fontSize: 16 }} />
                Request Parts
                {partsRequested && (
                  <span className="absolute -top-3 -right-2 bg-amber-400 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full shadow-md">
                    Parts Requested
                  </span>
                )}
              </button>
            )}
            <button onClick={onEditClick} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg shadow-sm transition-all hover:shadow-md active:scale-95 bg-indigo-600 hover:bg-indigo-700 text-white">
              <EditIcon sx={{ fontSize: 16 }} />
              Edit
            </button>
            <button onClick={(e) => onCLickfetchInspectionData(e, estNo)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg shadow-sm transition-all hover:shadow-md active:scale-95 bg-amber-500 hover:bg-amber-600 text-white">
              <InspectionsIcon sx={{ fontSize: 16 }} />
              View Inspection
            </button>

          </div>
        </div>
      </div>

      {/* Status Change Card */}
      <div className="px-6">
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-center mb-6">
          <p className="text-xs font-semibold text-indigo-700 mb-3">Change Job Status</p>
          {technicianAssigned && (!hasParts || partsRequested) ? (
            <button onClick={onMoveToWIP} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-all">
              <DirectionsCarIcon sx={{ fontSize: 16 }} />
              Move to Work In Progress
            </button>
          ) : (
            <Tooltip
              title={
                !technicianAssigned && hasParts
                  ? "Assign a technician and request parts first"
                  : !technicianAssigned
                    ? "Assign a technician first"
                    : "Request parts first"
              }
              arrow
            >
              <span className="inline-flex">
                <button
                  disabled
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-400 bg-slate-200 rounded-lg shadow-sm cursor-not-allowed"
                >
                  <DirectionsCarIcon sx={{ fontSize: 16 }} />
                  Move to Work In Progress
                </button>
              </span>
            </Tooltip>
          )}
        </div>
      </div>

      {/* Dialog */}
      {toWIP && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-lg">
            <h3 className="text-sm font-semibold text-slate-800 mb-2">Change Order Status?</h3>
            <p className="text-xs text-slate-500 mb-4">Are you sure you want to change the order status?</p>
            <div className="flex gap-2 justify-end">
              <button onClick={onCloseToWIP} className="px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50">Cancel</button>
              <button onClick={onChangeToWIP} className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">Confirm</button>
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

export default OpenJobCardDetail;
