import React, { useState, useMemo } from "react";
import { Search } from "lucide-react";

const PhysicalStockEntryTable = ({
  data = [],
  loading,
  error,
  onCellChange,
  onOpenF2Popup,
  qtyInputRefsFromParent,
  codeInputRefsFromParent,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");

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
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentData = filteredData.slice(startIndex, startIndex + itemsPerPage);

  const totalVariationValue = useMemo(() => {
    return data.reduce((sum, row) => sum + (Number(row.total) || 0), 0).toFixed(2);
  }, [data]);

  return (
    <div className="w-full">
      {/* Pagination & Total Variation Pill */}
      <div className="px-6 py-2 flex items-center gap-4 text-xs font-medium text-gray-600">
        <div className="flex items-center gap-2">
          <span>Items per page:</span>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="px-2 py-1 border border-gray-300 rounded bg-white"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>

        <div>
          Showing {totalItems === 0 ? 0 : startIndex + 1} to {Math.min(startIndex + itemsPerPage, totalItems)} of {totalItems} entries
        </div>

        <div className="bg-[#e6f7fa] px-3 py-1 rounded-md text-[#0e6175] font-semibold flex items-center gap-1 border border-cyan-100">
          <span>Total Variation Value:</span>
          <span className="font-bold text-sm">{totalVariationValue}</span>
        </div>
      </div>

      {/* Table Search Input Bar */}
      <div className="px-6 pb-3 pt-1">
        <div className="relative w-56">
          <Search className="w-4 h-4 absolute left-2.5 top-2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by Code, Descr"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1 border border-gray-300 rounded text-xs focus:outline-none"
          />
        </div>
      </div>

      {loading && <p className="text-cyan-700 font-semibold px-6 pb-2 text-xs">Loading data...</p>}
      {error && <p className="text-red-600 font-semibold px-6 pb-2 text-xs">{error}</p>}

      {/* Table View Matching Design */}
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
            </tr>
          </thead>
          <tbody>
            {currentData.length > 0 ? (
              currentData.map((row, index) => (
                <tr key={row.id} className="border-b hover:bg-cyan-50/40">
                  <td className="p-2.5">{startIndex + index + 1}</td>
                  
                  {/* Code Field with F2 Listener */}
                  <td className="p-2.5">
                    <input
                      ref={(el) => {
                        if (codeInputRefsFromParent?.current) {
                          codeInputRefsFromParent.current[row.id] = el;
                        }
                      }}
                      type="text"
                      value={row.code}
                      onKeyDown={(e) => {
                        if (e.key === "F2") {
                          e.preventDefault();
                          onOpenF2Popup(row.id);
                        }
                      }}
                      onChange={(e) => onCellChange(row.id, "code", e.target.value)}
                      placeholder="F2 Search"
                      className="w-full px-1.5 py-0.5 border border-gray-300 rounded focus:outline-none font-medium"
                    />
                  </td>

                  <td className="p-2.5">{row.desc}</td>
                  <td className="p-2.5">{row.unit}</td>
                  <td className="p-2.5 text-right">{Number(row.sys_qty).toFixed(2)}</td>

                  {/* Physical Qty Input with focus ref */}
                  <td className="p-2.5 text-right">
                    <input
                      ref={(el) => {
                        if (qtyInputRefsFromParent?.current) {
                          qtyInputRefsFromParent.current[row.id] = el;
                        }
                      }}
                      type="number"
                      value={row.phy_qty}
                      onChange={(e) => onCellChange(row.id, "phy_qty", Number(e.target.value))}
                      className="w-16 px-1.5 py-0.5 border border-gray-300 rounded text-right focus:outline-none"
                    />
                  </td>

                  <td className="p-2.5 text-right font-medium">{row.variation}</td>

                  {/* Editable Unit Cost */}
                  <td className="p-2.5 text-right">
                    <input
                      type="number"
                      value={row.unitcost}
                      onChange={(e) => onCellChange(row.id, "unitcost", Number(e.target.value))}
                      className="w-20 px-1.5 py-0.5 border border-gray-300 rounded text-right focus:outline-none"
                    />
                  </td>

                  <td className="p-2.5 text-right font-semibold">{row.total?.toFixed(2)}</td>
                  <td className="p-2.5">{row.bin || "-"}</td>
                  <td className="p-2.5">{row.grp || "-"}</td>
                  <td className="p-2.5">{row.SUBGROUP || "-"}</td>
                  <td className="p-2.5">{row.CATEGORY || "-"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={13} className="py-12 text-center text-gray-500 font-medium">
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