import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  Chip,
  Box,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import PhoneIcon from "@mui/icons-material/Phone";
import WarningIcon from "@mui/icons-material/Warning";
import { Link, useNavigate } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import { FilterList, SwapVert } from "@mui/icons-material";
// import useJobList from "../../../Hooks/useJobList";
// import { jobCards } from "../../../Data/DummyData";
import axios from "axios";
// import { companyCode } from "../../../databaseName";

import emptyListImage from "../../../../src/assets/emptyList.png";
import Modal from "../../../../src/components/common/CommonModal.js";
import { BASE_URL, companyCode } from "../../databaseName";
import useJobList from "../../Hooks/useJobList";

const OpenEnquiryList = ({ onJobListCountChange }) => {
  // const { jobList, error, loading } = useJobList(onJobListCountChange);

  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [searchQuery, setSearchQuery] = useState("");
  const [searchQueryResult, setSearchQueryResult] = useState("");
  const [jobCardStatus, setJobCardStatus] = useState("");
  const [inspectionData, setInspectionData] = useState(null);
  const [spinner, setSpinner] = useState(true);
  const [emptyList, setEmptyList] = useState(false);
  const [noJobs, setNoJobs] = useState(false);
  const [selectedJobCard, setSelectedJobCard] = useState(null);
  const [lostModal, setLostModal] = useState(false);
  const [status, setStatus] = useState("");
  const [reasonText, setReasonText] = useState("");
  const [onLostSelect, setOnLostSelect] = useState(false);
  const [inspectedJobs, setInspectedJobs] = useState(new Set());

  const onOpenDetails = (jno) => {
    navigate(`/open-jobcard-detail/${jno}`);
  };

  const isInspected = (card) => {
    const stored = JSON.parse(localStorage.getItem("inspectedJobs") || "[]");
    return stored.includes(card.Jno) || card?.externalinsp;
  };

  const onInspect = (e, jno) => {
    e.stopPropagation();
    navigate(`${jno}/choose-inspection/external-inspection`, {
      state: { cardData: searchQueryResult.find((c) => c.Jno === jno) },
    });
  };

  // PICK_INSP

  const onCLickfetchInspectionData = (e, jno) => {
    e.stopPropagation();
    fetchInspectionData(jno);
  };

  const onMakeEstimation = (e, jno) => {
    e.stopPropagation();
    navigate(`/setEstimation/${jno}`);
  };

  const onLostEnquiry = (e, jno) => {
    e.stopPropagation();
    console.log("Lost Enquiry  Clicked! :", jno);
    setLostModal(true);
  };

  const fetchInspectionData = async (jno) => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=PICK_INSP&deptno=HO&SEARCH=${jno}`
      );
      const data = response.data;
      setInspectionData(data);
      console.log("Inspection Data : ", data[0]?.externalinsp);
      const externalInspectionCode = data[0]?.externalinsp;
      navigate(
        `/open-jobcard-detail/${jno}/choose-inspection/edit-external-inspection`,
        { state: { externalInspectionCode } }
      );
    } catch (error) {
      console.error("Error !", error);
    }
  };

  // console.log("inspectionData:", inspectionData);

  const onExternalInspection = (e) => {
    e.stopPropagation();
    navigate(`/job-card`);
    // navigate(`/open-jobcard-detail/${jno}/choose-inspection/edit-external-inspection`,{state: {externalInspectionCode}});
  };

  useEffect(() => {
    onSearchJobListAll();
  }, [onJobListCountChange]);

  const onSearchJobListAll = async () => {
    try {
      const response = await axios.get(
        // `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST_OPEN&deptno=HO&JobNo=NA&searchKey=NA`

        // `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST_ENQ&deptno=HO&JobNo=NA&searchKey=NA`
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST_ENQ_NEW&deptno=HO&JobNo=NA&searchKey=NA`
      );
      // setSearchQueryResult(response.data);
      const listData = response.data;
      const sortedData = listData?.sort(
        (a, b) => new Date(b.DATE) - new Date(a.DATE)
      );
      setSearchQueryResult(sortedData);
      console.log("job list data:", response.data);
      console.log(
        "job list data item.DATE:",
        response.data.map((item) => item.DATE)
      );
      console.log("job list data count:", response.data.length);
      const jobCount = response.data.length;

      if (onJobListCountChange) {
        onJobListCountChange(jobCount);
      }
      setSpinner(false);
      if (response.data.length === 0) {
        setNoJobs(true);
      } else {
        setEmptyList(false);
        setNoJobs(false);
      }
    } catch (err) {
      console.error("Error While Searching ... ", err);
      setTimeout(() => {
        setSpinner(false);
        setEmptyList(true);
      }, 2000);
    }

    return { searchQueryResult };
  };

  const onSearchJobList = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=SEARCH_ALL&deptno=HO&JobNo=NA&searchKey=${searchQuery}`
      );
      setSearchQueryResult(response.data);
      console.log("Search data:", response.data);
      // console.log("Search data Status:", response.data?.map((item)=>item.Status));
      // setJobCardStatus(response.data?.map((item)=>item.Status));
      const matchedJob = response.data.find((item) => item.Jno === searchQuery);
      setSelectedJobCard(matchedJob || null);
      console.log("Matched Job Card:", matchedJob);
    } catch (err) {
      console.error("Error While Searching ... ", err);
    }

    return { searchQueryResult };
  };

  useEffect(() => {
    searchQuery.length == 0 ? onSearchJobListAll() : onSearchJobList();
  }, [searchQuery]);

  // console.log('jobCardStatus while searching:',jobCardStatus)
  let jobStatusName = "";
  switch (jobCardStatus) {
    case "NEW":
      jobStatusName = "CREATED";
      break;

    case "In Progress":
      jobStatusName = "IN PROGRESS";
      break;

    case "Ready":
      jobStatusName = "VEHICLE READY";
      break;
  }

  const confirmLostEnquiry = () => {
    navigate("/enquiryDashboard", { state: { tabIndex: 2 } });
    // API to send to lost enquiries pending 
    setLostModal(false);
  };

  const statusColor = (status) => {
    if (status === "NEW") return "bg-blue-100 text-blue-700";
    if (status === "In Progress") return "bg-amber-100 text-amber-700";
    if (status === "Ready") return "bg-emerald-100 text-emerald-700";
    return "bg-slate-100 text-slate-700";
  };
  const statusLabel = (status) => {
    if (status === "NEW") return "CREATED";
    if (status === "In Progress") return "IN PROGRESS";
    if (status === "Ready") return "VEHICLE READY";
    return status;
  };

  return (
    <div className="mx-auto max-w-7xl overflow-hidden font-sans text-slate-800">

      {/* Top Banner */}
      <div className="px-6 py-6 text-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">
            Open Enquiries
          </h1>
          {/* <h1 className="text-md font-bold flex items-center gap-2">
            <SearchIcon className="text-indigo-600 h-4 w-4" />
            New Enquiries Desk
          </h1> */}
          <p className="text-xs text-slate-500 mt-1">
            View and manage all new vehicle service enquiries.
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-6 mb-6">
        <div className="rounded-xl  p-2 relative overflow-hidden">
          <div className="relative w-full">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <SearchIcon className="h-5 w-5" />
            </span>
            <input
              type="text"
              placeholder="Search enquiries..."
              className="w-full pl-10 pr-10 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                onClick={() => setSearchQuery("")}
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Loading State */}
      {spinner && (
        <div className="flex justify-center items-center h-64 w-full">
          <svg
            aria-hidden="true"
            className="w-8 h-8 text-slate-200 animate-spin fill-indigo-600"
            viewBox="0 0 100 101"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
          </svg>
          <span className="sr-only">Loading...</span>
        </div>
      )}

      {/* Empty States */}
      {emptyList && !spinner && (
        <div className="flex flex-col items-center justify-center p-8">
          <img src={emptyListImage} alt="No jobs found" className="w-48 mb-4" />
          <p className="text-sm font-semibold text-slate-500">
            Enquiry list is currently empty. Please add a new enquiry or try reloading the page.
          </p>
        </div>
      )}
      {noJobs && !spinner && (
        <div className="flex flex-col items-center justify-center p-8">
          <img src={emptyListImage} alt="No jobs" className="w-48 mb-4" />
          <p className="text-sm font-semibold text-slate-500">No jobs created yet</p>
        </div>
      )}

      {/* Job Tiles Grid */}
      {!spinner && !emptyList && !noJobs && (
        <div className="px-6 mb-6 ">
          <p className="mb-4 text-xs font-semibold text-slate-500">
            No of New Enquiries: {searchQueryResult?.length}
          </p>
          <div className=" grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {searchQueryResult.map((card) => (
              <div key={card.index} className="rounded-xl border border-slate-200 bg-white p-5 relative overflow-hidden hover:shadow-lg transition-shadow">
                {/* Header */}
                <div className="flex justify-between items-start mb-3 ">
                  <div className="flex flex-wrap gap-1">
                    <span className="inline-block text-[11px] font-bold px-2.5 py-1 rounded-lg border border-indigo-300 text-indigo-700 bg-white shadow-sm">
                      #{card.Jno}
                    </span>
                    {card.Status && (
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${statusColor(card.Status)}`}>
                        {statusLabel(card.Status)}
                      </span>
                    )}
                  </div>
                  <span
                    onClick={(e) => onLostEnquiry(e, card.Jno)}
                    className="text-[11px] underline cursor-pointer hover:text-indigo-600 text-slate-500"
                  >
                    Update Status
                  </span>
                </div>

                {/* Customer & Vehicle Info */}
                <div className="mb-3 flex justify-between items-center">
                  <div>
                    <p className="text-sm font-semibold text-slate-800 truncate">{card.Customer || "Customer Name"}</p>
                    <p className="text-[11px] text-slate-500">{card.Mobile || "Phone Number"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-800">{card.Model || "Vehicle Model"}</p>
                    <p className="text-[11px] text-slate-500">{card.Regno || "Registration"}</p>
                  </div>
                </div>

                {/* Delayed Warning */}
                {card.delayed && (
                  <div className="flex items-center gap-1 mb-2">
                    <WarningIcon className="h-3 w-3 text-red-500" />
                    <span className="text-[10px] font-semibold text-red-500">Delayed</span>
                  </div>
                )}

                {/* Action */}
                <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                  {!isInspected(card) && (
                    <button
                      onClick={(e) => onInspect(e, card.Jno)}
                      className="px-4 py-1.5 text-[11px] font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-lg shadow-sm hover:shadow-emerald-500/20 transition-all"
                    >
                      Inspect
                    </button>
                  )}
                  {isInspected(card) && (
                    <button
                      onClick={(e) => onCLickfetchInspectionData(e, card.Jno)}
                      className="px-4 py-1.5 text-[11px] font-semibold text-white bg-cyan-600 hover:bg-cyan-700 active:bg-cyan-800 rounded-lg shadow-sm hover:shadow-cyan-500/20 transition-all"
                    >
                      View Inspection
                    </button>
                  )}
                  <button
                    disabled={!isInspected(card)}
                    onClick={(e) => onMakeEstimation(e, card.Jno)}
                    className={`px-4 py-1.5 text-[11px] font-semibold rounded-lg shadow-sm transition-all ${
                      isInspected(card)
                        ? "text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 hover:shadow-indigo-500/20"
                        : "text-slate-400 bg-slate-200 cursor-not-allowed"
                    }`}
                  >
                    Estimate
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lost Modal */}
      {lostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Update Enquiry Status</h2>
            <div className="mb-4">
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Select Status</label>
              <select
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setOnLostSelect(e.target.value === "lost");
                }}
              >
                <option value="">Select status</option>
                <option value="lost">Lost</option>
              </select>
            </div>

            {onLostSelect && (
              <>
                <div className="mb-4">
                  <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Reason for marking as Lost</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                    placeholder="Enter reason"
                    value={reasonText}
                    onChange={(e) => setReasonText(e.target.value)}
                  />
                </div>
                <div className="text-center mb-4">
                  <svg fill="currentColor" viewBox="0 0 20 20" className="w-12 h-12 text-red-500 mx-auto mb-2">
                    <path clipRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" fillRule="evenodd" />
                  </svg>
                  <p className="text-sm font-semibold text-slate-700">Are you sure?</p>
                  <p className="text-xs text-slate-500">Do you really want to move this enquiry to Lost? This process cannot be undone.</p>
                </div>
              </>
            )}

            <div className="flex justify-end gap-2">
              <button onClick={() => setLostModal(false)} className="px-4 py-2 text-xs font-semibold text-slate-500 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">
                Cancel
              </button>
              <button
                onClick={confirmLostEnquiry}
                disabled={onLostSelect && reasonText.trim() === ""}
                className={`px-5 py-2 text-xs font-semibold rounded-lg shadow-md transition-all ${
                  onLostSelect && reasonText.trim() === ""
                    ? "bg-red-300 text-white cursor-not-allowed"
                    : "bg-red-600 text-white hover:bg-red-700 active:bg-red-800"
                }`}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OpenEnquiryList;
