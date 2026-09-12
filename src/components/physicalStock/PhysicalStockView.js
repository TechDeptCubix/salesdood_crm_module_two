import { useState, useEffect, useCallback } from "react";
import {
  RefreshCw,
  Download,
  FileDown,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import * as XLSX from "xlsx";
import { pdf } from "@react-pdf/renderer";
import PhysicalStockPDF from "./PhysicalStockPDF";

export default function PhysicalStockView() {
  const COMPANY_CODE = localStorage.getItem("companyCode") || "MAIN";
  const DEPARTMENT =
    localStorage.getItem("currentSelectedDepartment") || "MAIN";

  // Data & API states
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Download states
  const [downloadingId, setDownloadingId] = useState(null);
  const [pdfDownloadingId, setPdfDownloadingId] = useState(null);
  const [reportHeaderImage, setReportHeaderImage] = useState(null);
  const [reportFooterImage, setReportFooterImage] = useState(null);

  // Search & Pagination States
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  // Debounce Search Input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1); // Reset to page 1 on new search query
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    fetchReportImages();
  }, []);

  // Re-fetch when page, pageSize, or debounced search query changes
  useEffect(() => {
    fetchPhysicalStockViewList();
  }, [page, pageSize, debouncedSearch]);

  const fetchReportImages = () => {
    try {
      const API_PATHS = localStorage.getItem("apiPaths")
        ? JSON.parse(localStorage.getItem("apiPaths"))
        : [];
      setReportHeaderImage(API_PATHS[0]?.REP_HEADER || null);
      setReportFooterImage(API_PATHS[0]?.REP_FOOTER || null);
    } catch (err) {
      console.error("Error fetching report images:", err);
    }
  };

  const fetchPhysicalStockViewList = async () => {
    setLoading(true);
    setError(null);

    try {
      const API_PATHS = localStorage.getItem("apiPaths")
        ? JSON.parse(localStorage.getItem("apiPaths"))
        : [];
      const BASE_URL =
        API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";

      const formattedSearch =
        debouncedSearch.trim() !== "" ? debouncedSearch.trim() : "-";

      const response = await fetch(
        `${BASE_URL}/api/CRMDocListView/${COMPANY_CODE}/PHYSICALSTOCK/-/-/-/${formattedSearch}/-/${DEPARTMENT}/${page}/${pageSize}`,
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      const listData = Array.isArray(result) ? result : [result];

      setData(listData);

      // If the backend returns a custom header/property for total count, extract it here.
      // Defaults to array length or estimated calculation if backend count isn't present.
      if (result && result[0]?.TotalCount) {
        setTotalRecords(result[0].TotalCount);
      } else {
        setTotalRecords(listData.length);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const fetchPhysicalStockDetail = async (phyNo, deptNo) => {
    try {
      const API_PATHS = localStorage.getItem("apiPaths")
        ? JSON.parse(localStorage.getItem("apiPaths"))
        : [];
      const BASE_URL =
        API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";

      const response = await fetch(
        `${BASE_URL}/api/CRMREPORTGENERATOR/${COMPANY_CODE}/PHYVARIATION/${phyNo}/${deptNo}/-/-/-/-/-`,
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return Array.isArray(result) ? result : [result];
    } catch (err) {
      console.error("Error fetching detail:", err);
      throw err;
    }
  };

  const downloadExcel = useCallback(async (transfer) => {
    try {
      setDownloadingId(transfer.phy_no);

      const detailData = await fetchPhysicalStockDetail(
        transfer.phy_no,
        transfer.deptno,
      );

      let totalSysValue = 0;
      let totalPhyValue = 0;
      let totalDiffValue = 0;

      const tableData = detailData.map((item, index) => {
        const sysVal = Number(item.sys_qty || 0) * Number(item.cost || 0);
        const phyVal = Number(item.phy_qty || 0) * Number(item.cost || 0);
        const diffVal = Number(item.variation || 0) * Number(item.cost || 0);

        totalSysValue += sysVal;
        totalPhyValue += phyVal;
        totalDiffValue += diffVal;

        return {
          "S.No": index + 1,
          "Item Code": item.code || "",
          Description: item.idesc || "",
          "System Qty": Number(item.sys_qty || 0),
          "Physical Qty": Number(item.phy_qty || 0),
          Variation: Number(item.variation || 0),
          Cost: Number(item.cost || 0).toFixed(2),
          "Phy Value": phyVal.toFixed(2),
          "Sys Value": sysVal.toFixed(2),
          "Diff. Value": diffVal.toFixed(2),
        };
      });

      const worksheet = XLSX.utils.json_to_sheet([]);

      const headerInfo = [
        ["PHYSICAL STOCK VARIATION REPORT"],
        ["Doc Number:", transfer.phy_no, "", "Department:", transfer.deptno],
        [
          "Doc Date:",
          formatDate(transfer.Column1),
          "",
          "Location:",
          transfer.Location,
          "",
          "Location Desc",
          transfer.Locn_Desc,
        ],
        [],
        ["SUMMARY TOTALS"],
        [
          "Total Sys Value:",
          totalSysValue.toFixed(2),
          "",
          "Total Phy Value:",
          totalPhyValue.toFixed(2),
        ],
        ["Total Difference:", totalDiffValue.toFixed(2)],
        [],
      ];

      XLSX.utils.sheet_add_aoa(worksheet, headerInfo, { origin: "A1" });
      XLSX.utils.sheet_add_json(worksheet, tableData, {
        origin: "A10",
        skipHeader: false,
      });

      worksheet["!cols"] = [
        { wch: 15 },
        { wch: 15 },
        { wch: 40 },
        { wch: 12 },
        { wch: 12 },
        { wch: 12 },
        { wch: 12 },
        { wch: 12 },
        { wch: 12 },
        { wch: 12 },
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Variation Report");

      const fileName = `Variation_${transfer.phy_no}_${transfer.deptno}.xlsx`;
      XLSX.writeFile(workbook, fileName);
    } catch (err) {
      console.error(err);
      alert("Error generating Excel: " + err.message);
    } finally {
      setDownloadingId(null);
    }
  }, []);

  const downloadPDF = useCallback(
    async (transfer) => {
      try {
        setPdfDownloadingId(transfer.phy_no);

        const detailData = await fetchPhysicalStockDetail(
          transfer.phy_no,
          transfer.deptno,
        );

        const blob = await pdf(
          <PhysicalStockPDF
            transfer={transfer}
            detailData={detailData}
            REPORT_HEADER_IMAGE={reportHeaderImage}
            REPORT_FOOTER_IMAGE={reportFooterImage}
          />,
        ).toBlob();

        const url = URL.createObjectURL(blob);
        window.open(url, "_blank");
      } catch (err) {
        console.error(err);
        alert("Error generating PDF: " + err.message);
      } finally {
        setPdfDownloadingId(null);
      }
    },
    [reportHeaderImage, reportFooterImage],
  );

  return (
    <div className="">
      {/* Header & Controls Section */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Physical Stock View
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Showing page {page} ({data.length} records retrieved)
            </p>
          </div>

          {/* Search Input Box */}
          <div className="flex items-center gap-3">
            <div className="relative w-full md:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search doc, location..."
                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Page Size Selector */}
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="py-2 px-3 border border-gray-300 bg-white rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={10}>10 per page</option>
              <option value={25}>25 per page</option>
              <option value={50}>50 per page</option>
              <option value={100}>100 per page</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-16">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600 mx-auto mb-3"></div>
            <p className="text-gray-600">Loading data...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-4 shadow-md mb-6">
          <p className="text-red-800 font-medium">Error loading data</p>
          <p className="text-red-600 text-sm mt-1">{error}</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && data.length === 0 && (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-gray-500">No data found matching your query</p>
        </div>
      )}

      {/* Data Table */}
      {!loading && !error && data.length > 0 && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    PHY NO
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Department
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Entered By
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data.map((transfer, index) => (
                  <tr
                    key={transfer.phy_no || index}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-semibold text-blue-600">
                        {transfer.phy_no}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {formatDate(transfer.Column1)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        {transfer.deptno}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {transfer.Locn_Desc || transfer.Location}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {transfer.user_id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => downloadExcel(transfer)}
                          disabled={downloadingId === transfer.phy_no}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm font-medium"
                        >
                          {downloadingId === transfer.phy_no ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              Downloading...
                            </>
                          ) : (
                            <>
                              <Download className="w-4 h-4" />
                              Excel
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => downloadPDF(transfer)}
                          disabled={pdfDownloadingId === transfer.phy_no}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm font-medium"
                        >
                          {pdfDownloadingId === transfer.phy_no ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              Generating...
                            </>
                          ) : (
                            <>
                              <FileDown className="w-4 h-4" />
                              View PDF
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Dynamic Pagination Footer Bar */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Page <span className="font-semibold text-gray-800">{page}</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                disabled={page === 1}
                className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-600 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
              <button
                onClick={() => setPage((prev) => prev + 1)}
                disabled={data.length < pageSize}
                className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-600 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
