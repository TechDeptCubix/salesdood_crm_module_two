import React, { useEffect, useState } from "react";
import ReceiptIcon from "@mui/icons-material/Receipt";
import PrintIcon from "@mui/icons-material/Print";

import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";

import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { BASE_URL, companyCode } from "../../../components/databaseName";

const steps = ["CREATED", "IN PROGRESS", "VEHICLE READY", "PAYMENT DUE", "PAYMENT DONE"];

const PartsOpenJobCardDetail = () => {
  const { jno } = useParams();
  const navigate = useNavigate();

  const [jobList, setJobList] = useState([]);
  const [toWIP, setToWIP] = useState(false);
  const [wipStatus, setWipStatus] = useState(false);
  const [openSuccess, setOpenSuccess] = useState(false);
  const [openError, setOpenError] = useState(false);
  const [eUserName, setEUserName] = useState(null);

  const jobData = jobList.find((job) => job.Jno === jno);

  const onBackClick = () => navigate("/partsIssueDashboard");
  const onEditClick = () => navigate("edit-jobcard-detail");
  const onChooseInspection = () => navigate("choose-inspection");
  const onRecieptPayment = () => navigate("reciept");
  const onDownloadJobCard = () => navigate("download-jobcard");
  const onPartsIssue = () => navigate("parts-issue",{state:{item:jobData}});

  useEffect(() => {
    fetchJobData();
    const euserData = localStorage.getItem("currentUser");
    if (euserData) {
      const parsedData = JSON.parse(euserData);
      setEUserName(parsedData?.userDataLogin?.[0]?.sales_man);
    }
  }, []);

  const fetchJobData = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST&deptno=HO&JobNo=${jno}&searchKey=NA`
      );
      setJobList(response.data || []);
    } catch (err) {
      console.error("Error fetching job details:", err);
    }
  };

  const onChangeToWIP = async () => {
    setToWIP(false);
    const payload = {
      jno: jno,
      deptno: "HO",
      status: "In Progress",
      euser: eUserName?.trim(),
    };

    try {
      await axios.put(
        `${BASE_URL}/update-status?compcode=${companyCode}&Opmode=STATUS_UPD`,
        payload
      );
      setOpenSuccess(true);
      setWipStatus(true);
    } catch (error) {
      console.error("Update failed:", error);
      setOpenError(true);
    }
  };

  return (
    <div className="mx-auto max-w-7xl font-sans text-slate-800">
      <div className="px-6 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">#{jno}</h1>
          <p className="text-xs text-slate-500">Parts Issue Job Card</p>
        </div>
        <button onClick={onBackClick} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back
        </button>
      </div>

      <div className="px-6 space-y-6 pb-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div>
                <p className="text-[11px] font-semibold text-slate-500 mb-0.5">Customer</p>
                <p className="text-sm font-semibold text-slate-800">{jobData?.Customer || "N/A"}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500 mb-0.5">Phone</p>
                <p className="text-sm font-semibold text-slate-800">{jobData?.Mobile || "N/A"}</p>
              </div>
            </div>
            <div className="space-y-3 text-left md:text-right">
              <div>
                <p className="text-[11px] font-semibold text-slate-500 mb-0.5">Vehicle Model</p>
                <p className="text-sm font-semibold text-slate-800">{jobData?.Model || "N/A"}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500 mb-0.5">Plate Number</p>
                <p className="text-sm font-semibold text-slate-800">{jobData?.Regno || "N/A"}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap gap-3 justify-center">
            <button onClick={onDownloadJobCard} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-rose-500 hover:bg-rose-600 rounded-lg shadow-sm transition-all">
              <PrintIcon sx={{ fontSize: 14 }} />
              Print Job Sheet
            </button>
            <button onClick={onPartsIssue} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-500 hover:bg-teal-600 rounded-lg shadow-sm transition-all">
              <ReceiptIcon sx={{ fontSize: 14 }} />
              Parts Issue
            </button>
          </div>
        </div>

        {/* <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-center">
          <p className="text-xs font-semibold text-indigo-700 mb-3">Job Status</p>
          <button onClick={() => setToWIP(true)} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-all">
            Move to Work In Progress
          </button>
        </div> */}
      </div>

      {toWIP && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-lg">
            <h3 className="text-sm font-semibold text-slate-800 mb-2">Change Job Status?</h3>
            <p className="text-xs text-slate-500 mb-4">Are you sure you want to move this job to Work In Progress?</p>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setToWIP(false)} className="px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50">Cancel</button>
              <button onClick={onChangeToWIP} className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">Confirm</button>
            </div>
          </div>
        </div>
      )}

      <Snackbar
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        open={openSuccess}
        autoHideDuration={5000}
        onClose={() => setOpenSuccess(false)}
      >
        <Alert severity="success" variant="filled">
          Job Card Status Updated Successfully!
        </Alert>
      </Snackbar>

      <Snackbar
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        open={openError}
        autoHideDuration={5000}
        onClose={() => setOpenError(false)}
      >
        <Alert severity="error" variant="filled">
          Failed to update job status!
        </Alert>
      </Snackbar>
    </div>
  );
};

export default PartsOpenJobCardDetail;
