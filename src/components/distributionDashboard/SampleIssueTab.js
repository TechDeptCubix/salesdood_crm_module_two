import React, { useState } from "react";
import { RefreshCw, CheckCircle, XCircle } from "lucide-react";

const SampleIssueTab = ({ selectedOrder }) => {
  const [selectedRequests, setSelectedRequests] = useState([]);

  // Sample data - replace with actual data
  const approvedRequests = [
    {
      proposalNo: "452711",
      date: "21/05/2025",
      code: "LRS-200-48V",
      description: "MEANWELL LRS 200W 48V CONSTANT VOLTAGE LED DRIVER",
      sampleQty: 195,
      customer: "Maklad Design",
      salespersonId: "SUN0043",
      salesperson: "S.MAN126",
      salespersonAcc: "12600026",
      quotSlNo: "216415",
    },
    {
      proposalNo: "452361",
      date: "29/03/2025",
      code: "935603518414-P1",
      description: "TECNOLIGHT SLEEK 35W 4000K 45° BEAM ANGLE LED DOWNLIGHT",
      sampleQty: 1,
      customer: "Al Fation",
      salespersonId: "SUN0060",
      salesperson: "S.MAN127",
      salespersonAcc: "12060017",
      quotSlNo: "208791",
    },
    {
      proposalNo: "452346",
      date: "23/03/2025",
      code: "1502R",
      description: "BELDEN 1502R MEDIA COAX CABLE REEL 1 PAIR",
      sampleQty: 5,
      customer: "Bin Kamal Trading Est.",
      salespersonId: "SUN0018",
      salesperson: "S.MAN111",
      salespersonAcc: "12600028",
      quotSlNo: "198666",
    },
    {
      proposalNo: "452346",
      date: "23/03/2025",
      code: "1GA-50-CS",
      description: "DELTA HDGAF CABLE TRAY WRAP OVER",
      sampleQty: 5,
      customer: "Bin Kamal Trading Est.",
      salespersonId: "SUN0018",
      salesperson: "S.MAN111",
      salespersonAcc: "12600028",
      quotSlNo: "198667",
    },
    {
      proposalNo: "452340",
      date: "20/03/2025",
      code: "TESTITEMXXX",
      description: "TEST DESCRIPTION XXXXX",
      sampleQty: 4,
      customer: "Acolite Trading L.l.c",
      salespersonId: "SUN0060",
      salesperson: "S.MAN127",
      salespersonAcc: "12060017",
      quotSlNo: "198579",
    },
  ];

  const toggleSelection = (proposalNo) => {
    setSelectedRequests((prev) =>
      prev.includes(proposalNo)
        ? prev.filter((id) => id !== proposalNo)
        : [...prev, proposalNo]
    );
  };

  const handleRefresh = () => {
    console.log("Refreshing data...");
  };

  return (
    <div className=" rounded-xl overflow-hidden flex flex-col p-3 ">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white px-4 py-2 rounded-lg border border-gray-100 shadow-sm">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Sample Issue - Approved Requests
            <span className="text-blue-600 ml-1">
              ({approvedRequests?.length ?? 0})
            </span>
          </h2>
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

      <div className="flex-1 overflow-x-auto overflow-y-auto border border-gray-200 rounded-lg mt-4 bg-white">
        <div className="min-w-max">
          <div className="grid grid-cols-[60px_100px_100px_120px_minmax(250px,1fr)_80px_minmax(180px,200px)_100px_100px_120px_100px] gap-3 px-4 py-3 bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
            <div className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
              Select
            </div>
            <div className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
              Proposal No
            </div>
            <div className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
              Date
            </div>
            <div className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
              Code
            </div>
            <div className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
              Description
            </div>
            <div className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider text-center">
              Sample Qty
            </div>
            <div className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
              Customer
            </div>
            <div className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
              Salesperson ID
            </div>
            <div className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
              Salesperson
            </div>
            <div className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
              Salesperson Acc
            </div>
            <div className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
              Quot SlNo
            </div>
          </div>

          {/* Table Body */}
          <div className="divide-y divide-gray-100">
            {approvedRequests.length > 0 ? (
              approvedRequests.map((row, index) => (
                <div
                  key={index}
                  className={`grid grid-cols-[60px_100px_100px_120px_minmax(250px,1fr)_80px_minmax(180px,200px)_100px_100px_120px_100px] gap-3 px-4 py-3 items-center hover:bg-slate-50/50 transition-colors border-l-2 ${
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
                  <div className="text-xs font-bold text-slate-700">
                    {row.proposalNo}
                  </div>

                  {/* Date */}
                  <div className="text-xs text-slate-500 whitespace-nowrap">
                    {row.date}
                  </div>

                  {/* Code */}
                  <div className="text-xs text-slate-600 font-medium">
                    {row.code}
                  </div>

                  {/* Description */}
                  <div
                    className="text-xs text-slate-700 truncate"
                    title={row.description}
                  >
                    {row.description}
                  </div>

                  {/* Sample Qty */}
                  <div className="text-xs text-slate-800 font-semibold text-center">
                    {row.sampleQty}
                  </div>

                  {/* Customer */}
                  <div
                    className="text-xs text-slate-700 font-medium truncate"
                    title={row.customer}
                  >
                    {row.customer}
                  </div>

                  {/* Salesperson ID */}
                  <div className="text-xs text-slate-600 font-mono">
                    {row.salespersonId}
                  </div>

                  {/* Salesperson */}
                  <div className="text-xs text-slate-600 font-mono">
                    {row.salesperson}
                  </div>

                  {/* Salesperson Acc */}
                  <div className="text-xs text-slate-600 font-mono">
                    {row.salespersonAcc}
                  </div>

                  {/* Quot SlNo */}
                  <div className="text-xs text-slate-600 font-mono">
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
      </div>
    </div>
  );
};

export default SampleIssueTab;
