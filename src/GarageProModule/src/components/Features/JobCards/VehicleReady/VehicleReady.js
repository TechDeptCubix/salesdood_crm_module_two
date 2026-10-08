import React from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import WarningIcon from "@mui/icons-material/Warning";
import axios from "axios";
import { useEffect } from "react";
import { BASE_URL, companyCode } from "../../../databaseName";
import emptyListImage from "../../../../assets/emptyList.png";

const VehicleReady = ({ onJobListCountChange }) => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchQueryResult, setSearchQueryResult] = useState("");
  const [selectedJobCard, setSelectedJobCard] = useState(null);
  const [spinner, setSpinner] = useState(true);
  const [emptyList, setEmptyList] = useState(false);
  const [noJobs, setNoJobs] = useState(false);
  const [inspectionData, setInspectionData] = useState(null);
  const [invoiceFilter, setInvoiceFilter] = useState("all");
  const [sortBy, setSortBy] = useState("Jno");
  const [sortOrder, setSortOrder] = useState("desc");
  const [vehicleReadyJobsList, setVehicleReadyJobsList] = useState(null);

  const onVehicleReadyDetails = (jno) => {
    navigate(`/vehicle-ready-detail/${jno}`);
  };

  useEffect(() => {
    fetchVehicleReadyJobList();
  }, [onJobListCountChange]);

  const fetchVehicleReadyJobList = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST_READY&deptno=HO&JobNo=NA&searchKey=NA`
      );
      const listData = response.data;
      const sortedData = listData?.sort(
        (a, b) => new Date(b.DATE) - new Date(a.DATE)
      );
      setSearchQueryResult(sortedData);
      console.log("job list data:", response.data);
      setVehicleReadyJobsList(response?.data);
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
    searchQuery.length == 0 ? fetchVehicleReadyJobList() : onSearchJobList();
  }, [searchQuery]);

  const onCLickfetchInspectionData = (e, jno) => {
    e.stopPropagation();
    fetchInspectionData(jno);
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

  const filteredCards = (searchQueryResult || [])
    .filter((card) => {
      if (invoiceFilter === "pending") return card.inv_no == 0;
      if (invoiceFilter === "invoiced") return card.inv_no != 0;
      return true;
    })
    .sort((a, b) => {
      const valA = a[sortBy] || "";
      const valB = b[sortBy] || "";

      if (typeof valA === "number" && typeof valB === "number") {
        return sortOrder === "asc" ? valA - valB : valB - valA;
      }

      return sortOrder === "asc"
        ? valA.toString().localeCompare(valB.toString())
        : valB.toString().localeCompare(valA.toString());
    });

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

      {/* Header */}
      <div className="px-6 py-6 text-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">Vehicle Ready</h1>
          <p className="text-xs text-slate-500 mt-1">View and manage all vehicles ready for delivery.</p>
        </div>
      </div>

      {/* Search */}
      <div className="px-6 mb-6">
        <div className="rounded-xl p-2 relative overflow-hidden">
          <div className="relative w-full">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <SearchIcon className="h-5 w-5" />
            </span>
            <input
              type="text"
              placeholder="Search jobs..."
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

      {/* Filter & Sort Bar */}
      <div className="px-6 mb-6">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Invoice Filter */}
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-semibold text-slate-500">Filter by Invoice:</span>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="radio" name="invoiceFilter" value="all" checked={invoiceFilter === "all"} onChange={(e) => setInvoiceFilter(e.target.value)} className="accent-indigo-600" />
                  <span className="text-xs text-slate-600">All</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="radio" name="invoiceFilter" value="pending" checked={invoiceFilter === "pending"} onChange={(e) => setInvoiceFilter(e.target.value)} className="accent-indigo-600" />
                  <span className="text-xs text-slate-600">Invoice Pending</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="radio" name="invoiceFilter" value="invoiced" checked={invoiceFilter === "invoiced"} onChange={(e) => setInvoiceFilter(e.target.value)} className="accent-indigo-600" />
                  <span className="text-xs text-slate-600">Invoiced</span>
                </label>
              </div>
            </div>

            {/* Sort Controls */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-500">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="Jno">Job No</option>
                <option value="Customer">Customer</option>
                <option value="inv_no">Invoice No</option>
              </select>
              <button
                onClick={() => setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))}
                className="px-2.5 py-1.5 text-xs font-semibold text-slate-500 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors"
              >
                {sortOrder === "asc" ? "↑ Asc" : "↓ Desc"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Loading */}
      {spinner && (
        <div className="flex justify-center items-center h-64 w-full">
          <svg aria-hidden="true" className="w-8 h-8 text-slate-200 animate-spin fill-indigo-600" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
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
          <p className="text-sm font-semibold text-slate-500">Error While Loading Jobs!</p>
        </div>
      )}
      {noJobs && !spinner && (
        <div className="flex flex-col items-center justify-center p-8">
          <img src={emptyListImage} alt="No jobs" className="w-48 mb-4" />
          <p className="text-sm font-semibold text-slate-500">No Jobs Created Yet.</p>
        </div>
      )}

      {/* Job Cards */}
      {!spinner && !emptyList && !noJobs && (
        <div className="px-6 mb-6">
          <p className="mb-4 text-xs font-semibold text-slate-500">No of Vehicle Ready Jobs: {filteredCards?.length}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {(filteredCards || []).map((card, index) => (
              <div
                key={card.index || index}
                onClick={() => onVehicleReadyDetails(card.Jno)}
                className="rounded-xl border border-slate-200 bg-white p-5 relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
              >
                {/* Header */}
                <div className="flex justify-between items-start mb-3">
                  <div className="flex flex-wrap gap-1">
                    <span className="inline-block text-[11px] font-bold px-2.5 py-1 rounded-lg border border-indigo-300 text-indigo-700 bg-white shadow-sm">JOB: #{card.Jno}</span>
                    {card.inv_no == 0 ? (
                      <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700">INVOICE PENDING</span>
                    ) : (
                      <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">INVOICE: #{card.inv_no}</span>
                    )}
                  </div>
                </div>

                {/* Customer & Vehicle */}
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

                {/* View Inspection */}
                <div className="flex justify-end pt-2 border-t border-slate-200">
                  <button
                    onClick={(e) => onCLickfetchInspectionData(e, card.ESTNO)}
                    className="px-3 py-1.5 text-[11px] font-semibold text-indigo-600 border border-indigo-300 rounded-lg hover:bg-indigo-50 transition-colors"
                  >
                    View Inspection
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

export default VehicleReady;
