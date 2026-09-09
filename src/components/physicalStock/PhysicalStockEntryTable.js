import React, { useState, useMemo, useEffect } from "react";
import { Search, ChevronLeft, ChevronRight, Trash2 } from "lucide-react";

const PhysicalStockEntryTable = ({
  data = [],
  loading,
  error,
  onCellChange,
  onDeleteRow,
  onOpenF2Popup,
  qtyInputRefsFromParent,
  codeInputRefsFromParent,
  entryMode,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");

  // Reset to page 1 if search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const filteredData = useMemo(() => {
    return data.filter((row) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        row.code?.toLowerCase().includes(searchLower) ||
        row.desc?.toLowerCase().includes(searchLower) ||
        row.grp?.toLowerCase().includes(searchLower)
      );
    });
  }, [data, searchTerm]);

  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;

  // Ensure current page stays within valid range when itemsPerPage or data changes
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentData = filteredData.slice(startIndex, startIndex + itemsPerPage);

  const totalVariationValue = useMemo(() => {
    return data
      .reduce((sum, row) => sum + (Number(row.total) || 0), 0)
      .toFixed(2);
  }, [data]);

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage((prev) => prev - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
  };

  return (
    <div className="w-full">
      {/* Pagination & Total Variation Toolbar */}
      <div className="px-6 py-2.5 flex items-center justify-between gap-4 text-xs font-medium text-gray-600 flex-wrap">
        <div className="relative w-56">
          <Search className="w-4 h-4 absolute left-2.5 top-2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by Code, Descr"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1 border border-gray-300 rounded text-xs focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span>Items per page:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-2 py-1 border border-gray-300 rounded bg-white focus:outline-none"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          <div>
            Showing {totalItems === 0 ? 0 : startIndex + 1} to{" "}
            {Math.min(startIndex + itemsPerPage, totalItems)} of {totalItems}{" "}
            entries
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1 || totalItems === 0}
              className="p-1 rounded border border-gray-300 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
              title="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 font-semibold text-gray-700">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={handleNextPage}
              disabled={currentPage >= totalPages || totalItems === 0}
              className="p-1 rounded border border-gray-300 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
              title="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-[#e6f7fa] px-3 py-1 rounded-md text-[#0e6175] font-semibold flex items-center gap-1 border border-cyan-100">
            <span>Total Variation Value:</span>
            <span className="font-bold text-sm">{totalVariationValue}</span>
          </div>
        </div>
      </div>

      {loading && (
        <p className="text-cyan-700 font-semibold px-6 pb-2 text-xs">
          Loading data...
        </p>
      )}
      {error && (
        <p className="text-red-600 font-semibold px-6 pb-2 text-xs">{error}</p>
      )}

      {/* Table View */}
      <div className="bg-white overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-[#1fc5e6] text-white">
            <tr>
              <th className="p-2.5 font-bold">S.No</th>
              <th className="p-2.5 font-bold">CODE</th>
              <th className="p-2.5 font-bold">Description</th>
              <th className="p-2.5 font-bold">Unit</th>
              <th className="p-2.5 font-bold text-right">System Qty</th>
              <th className="p-2.5 font-bold text-right">Physical Qty</th>
              <th className="p-2.5 font-bold text-right">Variation</th>
              <th className="p-2.5 font-bold text-right">Unit Cost</th>
              <th className="p-2.5 font-bold text-right">Value</th>
              <th className="p-2.5 font-bold">Bin</th>
              <th className="p-2.5 font-bold">Group</th>
              <th className="p-2.5 font-bold">SubGroup</th>
              <th className="p-2.5 font-bold">Category</th>
              {/* {entryMode === "manual" && (
                <>
                  <th className="p-2.5 font-bold">SubCategory</th>
                  <th className="p-2.5 font-bold">Lot No</th>
                  <th className="p-2.5 font-bold">Source</th>
                </>
              )} */}
              <th className="p-2.5 font-bold">Action</th>
            </tr>
          </thead>
          <tbody>
            {currentData.length > 0 ? (
              currentData.map((row, index) => (
                <tr key={row.id} className="border-b hover:bg-cyan-50/40">
                  <td className="p-2.5">{startIndex + index + 1}</td>

                  {/* Code Field - Read Only */}
                  <td className="p-2.5">
                    <input
                      ref={(el) => {
                        if (codeInputRefsFromParent?.current) {
                          codeInputRefsFromParent.current[row.id] = el;
                        }
                      }}
                      type="text"
                      value={row.code}
                      readOnly
                      onKeyDown={(e) => {
                        if (e.key === "F2") {
                          e.preventDefault();
                          onOpenF2Popup(row.id);
                        }
                      }}
                      placeholder="F2 Search"
                      title={row.code}
                      className="w-full px-1.5 py-0.5 border border-gray-300 rounded bg-gray-50 font-medium cursor-default"
                    />
                  </td>

                  <td className="p-2.5">{row.desc}</td>
                  <td className="p-2.5">{row.unit}</td>
                  <td className="p-2.5 text-right">
                    {Number(row.sys_qty).toFixed(2)}
                  </td>

                  {/* Physical Qty Input */}
                  <td className="p-2.5 text-right">
                    <input
                      ref={(el) => {
                        if (qtyInputRefsFromParent?.current) {
                          qtyInputRefsFromParent.current[row.id] = el;
                        }
                      }}
                      type="number"
                      value={row.phy_qty}
                      onChange={(e) =>
                        onCellChange(row.id, "phy_qty", Number(e.target.value))
                      }
                      className="w-16 px-1.5 py-0.5 border border-gray-300 rounded text-right focus:outline-none"
                    />
                  </td>

                  <td className="p-2.5 text-right font-medium">
                    {row.variation}
                  </td>

                  {/* Editable Unit Cost */}
                  <td className="p-2.5 text-right">
                    <input
                      type="number"
                      value={row.unitcost}
                      onChange={(e) =>
                        onCellChange(row.id, "unitcost", Number(e.target.value))
                      }
                      className="w-20 px-1.5 py-0.5 border border-gray-300 rounded text-right focus:outline-none"
                    />
                  </td>

                  <td className="p-2.5 text-right font-semibold">
                    {row.total?.toFixed(2)}
                  </td>
                  <td className="p-2.5">
                    <input
                      type="text"
                      value={row.bin || ""}
                      onChange={(e) =>
                        onCellChange(row.id, "bin", e.target.value)
                      }
                      className="w-20 px-1.5 py-0.5 border border-gray-300 rounded focus:outline-none"
                    />
                  </td>
                  <td className="p-2.5">{row.grp || "-"}</td>
                  <td className="p-2.5">{row.SUBGROUP || "-"}</td>
                  <td className="p-2.5">{row.CATEGORY || "-"}</td>
                  {/* {entryMode === "manual" && (
                    <>
                      <td className="p-2.5">{row.SCATEGORY || "-"}</td>
                      <td className="p-2.5">{row.LOTNO || "-"}</td>
                      <td className="p-2.5">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            row.SOURCE === "manual"
                              ? "bg-purple-100 text-purple-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {row.SOURCE === "manual" ? "MANUAL" : "COUNTING"}
                        </span>
                      </td>
                    </>
                  )} */}
                  <td className="p-2.5">
                    <button
                      onClick={() => onDeleteRow(row.id)}
                      className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition"
                      title="Delete Row"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={entryMode === "manual" ? 17 : 14}
                  className="py-12 text-center text-gray-500 font-medium"
                >
                  No data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PhysicalStockEntryTable;
