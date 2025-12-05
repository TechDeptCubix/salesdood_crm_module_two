import React, { useState, useEffect, useCallback } from "react";
import { RefreshCw, CheckCircle, XCircle } from "lucide-react";

// Helper function to format the date from the API response
const formatDate = (isoDateString) => {
  if (!isoDateString) return "";
  try {
    const date = new Date(isoDateString);
    // Format to DD/MM/YYYY
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch (e) {
    console.error("Error formatting date:", e);
    return "";
  }
};

const SampleIssueTab = ({
  BASE_URL,
  COMPANYCODE,
  DEPARTMENT,
}) => {
  const [approvedRequests, setApprovedRequests] = useState([]);
  const [selectedRequests, setSelectedRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Function to fetch data from the API
  const fetchApprovedRequests = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const apiEndpoint = `${BASE_URL}/api/CRMTaskMainListFilter/${COMPANYCODE}/SAMPLEISSUELIST/-/-/-/-/${DEPARTMENT}/1900-01-01/1900-01-01/-/-/-`;

    try {
      const response = await fetch(apiEndpoint);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();

      // Map the API response fields to the structure used in the component
      const formattedData = data.map((item) => ({
        proposalNo: item.Proposal_No
          ? String(Math.floor(item.Proposal_No))
          : "",
        date: formatDate(item.Date),
        code: item.Code ? item.Code.trim() : "",
        description: item.Description ? item.Description.trim() : "",
        sampleQty: Math.floor(item.Sample_Qty ?? 0),
        customer: item.Customer ? item.Customer.trim() : "",
        salespersonId: item.SalesPersonID || "",
        salesperson: item.Salesperson || "",
        salespersonAcc: item.Salesperson_Acc || "",
        quotSlNo: item.quot_slNo ? String(Math.floor(item.quot_slNo)) : "",
      }));

      setApprovedRequests(formattedData);
    } catch (e) {
      console.error("Could not fetch approved requests:", e);
      setError("Failed to load data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []); // Dependencies are empty since constants are assumed to be stable

  // Fetch data on component mount
  useEffect(() => {
    fetchApprovedRequests();
  }, [fetchApprovedRequests]);

  const toggleSelection = (proposalNo) => {
    setSelectedRequests((prev) =>
      prev.includes(proposalNo)
        ? prev.filter((id) => id !== proposalNo)
        : [...prev, proposalNo]
    );
  };

  const handleRefresh = () => {
    setSelectedRequests([]); // Clear selections on refresh
    fetchApprovedRequests();
  };

  return (
    <div className=" rounded-xl overflow-hidden flex flex-col p-3 ">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white px-4 py-2 rounded-lg border border-gray-100 shadow-sm">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-slate-800">
            Sample Issue - Approved Requests
            <span className="text-blue-600 ml-1">
              ({approvedRequests?.length ?? 0})
            </span>
          </h2>
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className={`p-2 rounded-full transition-colors ${
              isLoading
                ? "text-gray-400 cursor-not-allowed"
                : "text-slate-600 hover:bg-slate-100"
            }`}
            title="Refresh Data"
          >
            <RefreshCw
              className={`w-5 h-5 ${isLoading ? "animate-spin" : ""}`}
            />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            disabled={selectedRequests.length === 0}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
              selectedRequests.length > 0
                ? "bg-cyan-600 hover:bg-cyan-700 text-white shadow-sm"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            <CheckCircle className="w-4 h-4" />
            Sample Issue
          </button>
        </div>
      </div>

      {/* --- */}

      <div className="flex-1 overflow-x-auto overflow-y-auto border border-gray-200 rounded-lg mt-4 bg-white">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <RefreshCw className="w-6 h-6 text-blue-500 animate-spin mr-2" />
            <p className="text-blue-500 text-sm">
              Loading approved requests...
            </p>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-16">
            <XCircle className="w-6 h-6 text-red-500 mr-2" />
            <p className="text-red-500 text-sm">{error}</p>
          </div>
        ) : (
          <div className="min-w-max">
            <div className="grid grid-cols-[60px_100px_100px_120px_0.5fr_80px_200px_100px_100px_120px_100px] gap-3 px-4 py-3 bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
              <div className="text-[12px] font-semibold text-slate-600 uppercase tracking-wider">
                Select
              </div>
              <div className="text-[12px] font-semibold text-slate-600 uppercase tracking-wider">
                Proposal No
              </div>
              <div className="text-[12px] font-semibold text-slate-600 uppercase tracking-wider">
                Date
              </div>
              <div className="text-[12px] font-semibold text-slate-600 uppercase tracking-wider">
                Code
              </div>
              <div className="text-[12px] font-semibold text-slate-600 uppercase tracking-wider">
                Description
              </div>
              <div className="text-[12px] font-semibold text-slate-600 uppercase tracking-wider text-center">
                Sample Qty
              </div>
              <div className="text-[12px] font-semibold text-slate-600 uppercase tracking-wider">
                Customer
              </div>
              <div className="text-[12px] font-semibold text-slate-600 uppercase tracking-wider">
                Salesperson ID
              </div>
              <div className="text-[12px] font-semibold text-slate-600 uppercase tracking-wider">
                Salesperson
              </div>
              <div className="text-[12px] font-semibold text-slate-600 uppercase tracking-wider">
                Salesperson Acc
              </div>
              <div className="text-[12px] font-semibold text-slate-600 uppercase tracking-wider">
                Quot SlNo
              </div>
            </div>

            {/* Table Body */}
            <div className="divide-y divide-gray-100">
              {approvedRequests.length > 0 ? (
                approvedRequests.map((row, index) => (
                  <div
                    key={`${row.proposalNo}-${index}`}
                    className={`grid grid-cols-[60px_100px_100px_120px_0.5fr_80px_200px_100px_100px_120px_100px] gap-3 px-4 py-3 items-center hover:bg-slate-50/50 transition-colors border-l-2 ${
                      selectedRequests.includes(row.proposalNo)
                        ? "bg-blue-50 border-l-blue-500"
                        : "border-l-transparent"
                    }`}
                  >
                    {/* Select Checkbox */}
                    <div className="flex justify-center">
                      <button
                        onClick={() => toggleSelection(row.proposalNo)}
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                          selectedRequests.includes(row.proposalNo)
                            ? "bg-red-500 border-red-500"
                            : "bg-white border-gray-300 hover:border-red-400"
                        }`}
                      >
                        {selectedRequests.includes(row.proposalNo) && (
                          <XCircle className="w-4 h-4 text-white" />
                        )}
                      </button>
                    </div>

                    {/* Proposal No */}
                    <div className="text-sm font-bold text-slate-700">
                      {row.proposalNo}
                    </div>

                    {/* Date */}
                    <div className="text-sm text-slate-500 whitespace-nowrap">
                      {row.date}
                    </div>

                    {/* Code */}
                    <div className="text-sm text-slate-600 font-medium">
                      {row.code}
                    </div>

                    {/* Description */}
                    <div
                      className="text-sm text-slate-700 whitespace-normal break-words"
                      title={row.description}
                    >
                      {row.description}
                    </div>

                    {/* Sample Qty */}
                    <div className="text-sm text-slate-800 font-semibold text-center">
                      {row.sampleQty}
                    </div>

                    {/* Customer */}
                    <div
                      className="text-sm text-slate-700 font-medium truncate"
                      title={row.customer}
                    >
                      {row.customer}
                    </div>

                    {/* Salesperson ID */}
                    <div className="text-sm text-slate-600 ">
                      {row.salespersonId}
                    </div>

                    {/* Salesperson */}
                    <div className="text-sm text-slate-600 ">
                      {row.salesperson}
                    </div>

                    {/* Salesperson Acc */}
                    <div className="text-sm text-slate-600 ">
                      {row.salespersonAcc}
                    </div>

                    {/* Quot SlNo */}
                    <div className="text-sm text-slate-600 ">
                      {row.quotSlNo}
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex items-center justify-center py-16">
                  <p className="text-gray-400 text-sm">
                    No approved requests found
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SampleIssueTab;
