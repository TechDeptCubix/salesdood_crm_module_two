import React, { useEffect, useState } from "react";
import ClearIcon from "@mui/icons-material/Clear";
import { Search } from "lucide-react";

const AgeingTable = ({ tableData }) => {
  const [searchAccountTerm, setSearchAccountTerm] = useState("");
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [viewMore, setViewMore] = useState(false);
  const [filteredTableData, setFilteredTableData] = useState(tableData);

  useEffect(() => {
    if (!searchAccountTerm) {
      setFilteredTableData(tableData || []);
      return;
    }
    const term = searchAccountTerm.toLowerCase();
    const searchedTableData = tableData?.filter((row) =>
      Object.values(row).some(
        (val) =>
          val != null &&
          String(val).toLowerCase().includes(term),
      ),
    );
    setFilteredTableData(searchedTableData);
  }, [searchAccountTerm, tableData]);

  const clearSearch = () => {
    setSearchAccountTerm("");
  };

  return (
    <div className="pr-2">
      {/* Search Bar */}
      <div className="flex justify-between items-center sticky top-0 mb-6 z-10 py-2">
        <div className="relative ml-4 flex items-center shadow pr-1 rounded w-[50%] bg-white">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            className="pl-10 pr-4 py-2 w-full rounded-lg outline-none border-none focus:ring-0"
            type="text"
            placeholder="Search here ..."
            value={searchAccountTerm}
            onChange={(e) => setSearchAccountTerm(e.target.value)}
          />
          {searchAccountTerm !== "" && (
            <button
              className="absolute right-3 rounded text-gray-800"
              onClick={clearSearch}
            >
              <ClearIcon fontSize="small" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Table */}
      <div className="overflow-y-auto max-h-[70vh] border rounded">
        <table className="min-w-full table-auto border-collapse">
          <thead className="bg-gray-100 sticky top-0 z-10">
            <tr>
              <th className="border pl-1 text-sm text-left  font-normal">
                ACCOUNT
              </th>
              <th className="border pl-1 text-sm text-left font-normal">
                AMOUNT
              </th>
              <th className="border pl-1 text-sm text-left w-[245px] font-normal">
                NAME
              </th>
              <th className="border pl-1 text-sm text-left font-normal">0-30</th>
              <th className="border pl-1 text-sm text-left font-normal">31-60</th>
              <th className="border pl-1 text-sm text-left font-normal">61-90</th>
              <th className="border pl-1 text-sm text-left font-normal">91-120</th>
              <th className="border pl-1 text-sm text-left font-normal">121-150</th>
              <th className="border pl-1 text-sm text-left font-normal">{'150>'}</th>
            </tr>
          </thead>
          <tbody className="bg-white">
            {filteredTableData?.length > 0 ? (
              filteredTableData?.map((row, i) => (
                <tr
                  key={i}
                  className={
                    selectedLeads.includes(row.Job_id) ? "bg-blue-100" : ""
                  }
                >
                  <td className="text-sm border px-3 py-2">{row.ACCOUNT}</td>
                  <td className="text-sm border px-3 py-2">{row.AMOUNT}</td>
                  <td className="text-sm border px-3 py-2">{row.NAME}</td>
                  <td className="text-sm border px-3 py-2">{row.P1}</td>
                  <td className="text-sm border px-3 py-2">{row.P2}</td>
                  <td className="text-sm border px-3 py-2">{row.P3}</td>
                  <td className="text-sm border px-3 py-2">{row.P4}</td>
                  <td className="text-sm border px-3 py-2">{row.P5}</td>
                  <td className="text-sm border px-3 py-2">{row.P6}</td>
                </tr>
              ))
            ) : (
              <tr className="h-16">
                <td
                  colSpan={9}
                  className="text-center text-gray-400 border"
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

export default AgeingTable;
