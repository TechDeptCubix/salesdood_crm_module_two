import React, { useEffect, useState } from "react";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import emptyListImage from "../../../../src/assets/emptyList.png";
import { BASE_URL, companyCode } from "../../databaseName";
import EstimationMenu from "./EstimationMenu";

const OpenEstimationList = ({ onJobListCountChange }) => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchQueryResult, setSearchQueryResult] = useState("");
  const [jobCardStatus, setJobCardStatus] = useState("");
  const [inspectionData, setInspectionData] = useState(null);
  const [spinner, setSpinner] = useState(true);
  const [emptyList, setEmptyList] = useState(false);
  const [noJobs, setNoJobs] = useState(false);
  const [selectedJobCard, setSelectedJobCard] = useState(null);
  const [customerApproved, setCustomerApproved] = useState({});

  const onOpenDetails = (jno) => {
    navigate(`/open-jobcard-detail/${jno}`);
  };

  const onCLickfetchInspectionData = (e, jno) => {
    e.stopPropagation();
    fetchInspectionData(jno);
  };

  const onChooseInspection = (e, jno) => {
    e.stopPropagation();
    navigate(`${jno}/choose-inspection`);
  };

  const onMakeJobCard = (e, jno) => {
    e.stopPropagation();
    navigate(`/setJobcard/${jno}`);
  };

  const onEditEstimation = (e, jno) => {
    e.stopPropagation();
    navigate(`${jno}/download-estimation`);
  };

  const onPrintEstimation = (e, jno) => {
    e.stopPropagation();
    navigate(`${jno}/download-estimation`);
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
      console.error("Error While fetching vehicle brands!", error);
    }
  };

  const onExternalInspection = (e) => {
    e.stopPropagation();
    navigate(`/job-card`);
  };

  const onToggleApproval = (e, jno) => {
    e.stopPropagation();
    setCustomerApproved((prev) => ({ ...prev, [jno]: !prev[jno] }));
  };

  useEffect(() => {
    onSearchJobListAll();
  }, [onJobListCountChange]);

  const onSearchJobListAll = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST_EST_NEW&deptno=HO&JobNo=NA&searchKey=NA`
      );
      const listData = response.data;
      const sortedData = listData?.sort(
        (a, b) => new Date(b.DATE) - new Date(a.DATE)
      );
      setSearchQueryResult(sortedData);
      console.log("job list data:", response.data);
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
      <div className="px-6 py-6 text-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">
            Open Estimations
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            View and manage all open vehicle service estimations.
          </p>
        </div>
      </div>

      <div className="px-6 mb-6">
        <div className="rounded-xl p-2 relative overflow-hidden">
          <div className="relative w-full">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <SearchIcon className="h-5 w-5" />
            </span>
            <input
              type="text"
              placeholder="Search estimations..."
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

      {emptyList && !spinner && (
        <div className="flex flex-col items-center justify-center p-8">
          <img src={emptyListImage} alt="No estimations found" className="w-48 mb-4" />
          <p className="text-sm font-semibold text-slate-500">
            No estimations found. Estimations are created automatically from approved enquiries.
          </p>
        </div>
      )}

      {noJobs && !spinner && (
        <div className="flex flex-col items-center justify-center p-8">
          <img src={emptyListImage} alt="No jobs" className="w-48 mb-4" />
          <p className="text-sm font-semibold text-slate-500">No jobs created yet</p>
        </div>
      )}

      {!spinner && !emptyList && !noJobs && (
        <div className="px-6 mb-6">
          <p className="mb-4 text-xs font-semibold text-slate-500">
            No of Open Estimations: {searchQueryResult?.length}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {(searchQueryResult || []).map((card, index) => (
              <div key={card.index || index} className="rounded-xl border border-slate-200 bg-white p-5 relative overflow-hidden hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-3">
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
                  <EstimationMenu jno={card.Jno} />
                </div>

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

                {card.delayed && (
                  <div className="flex items-center gap-1 mb-2">
                    <svg className="h-3 w-3 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <span className="text-[10px] font-semibold text-red-500">Delayed</span>
                  </div>
                )}

                <div className="flex justify-between pt-2 border-t border-slate-200">
                  <button
                    onClick={(e) => onToggleApproval(e, card.Jno)}
                    className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg transition-colors ${
                      customerApproved[card.Jno]
                        ? "bg-emerald-100 text-emerald-700 border border-emerald-300"
                        : "bg-amber-100 text-amber-700 border border-amber-300"
                    }`}
                  >
                    {customerApproved[card.Jno] ? "Customer Approved" : "Waiting for Customer Approval"}
                  </button>
                  <button
                    onClick={(e) => onMakeJobCard(e, card.Jno)}
                    disabled={!customerApproved[card.Jno]}
                    className={`px-4 py-1.5 text-[11px] font-semibold rounded-lg shadow-sm transition-all ${
                      customerApproved[card.Jno]
                        ? "text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 hover:shadow-indigo-500/20"
                        : "text-slate-400 bg-slate-200 cursor-not-allowed"
                    }`}
                  >
                    Job Card
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default OpenEstimationList;
