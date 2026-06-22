import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import ClearIcon from "@mui/icons-material/Clear";
import { Search } from "lucide-react";

const OutstandingTable = ({ tableData }) => {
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

    const debitTotal = filteredTableData?.reduce(
    (sum, row) => sum + Number(row.DEBIT || 0),
    0
  );

  const creditTotal = filteredTableData?.reduce(
    (sum, row) => sum + Number(row.CREDIT || 0),
    0
  );

  const balance = debitTotal - creditTotal;

  return (
    <div className="pr-2">
      {/* Search & Toggle */}
      <div className="flex justify-between items-center sticky top-0  mb-6 z-10 py-2">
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

         <p>
          <span className="text-sm">Total Balance : </span>
          <span className="text-lg font-semibold w-40 px-2 py-1 text-right">
            {/* {filteredTableData
              ?.reduce((acc, row) => acc + Number(row.BALANCE || 0), 0)
              .toFixed(2)} */}
                 {(debitTotal - creditTotal).toFixed(2)}
          </span>
        </p>

        <button
          onClick={() => setViewMore(!viewMore)}
          className="ml-4 px-3 py-1 bg-blue-500 text-white rounded-md text-sm"
        >
          {viewMore ? "View Less" : "View More"}
        </button>
      </div>

      {/* Scrollable Table */}
      <div className="overflow-y-auto max-h-[68vh] border rounded">
        <table className="min-w-full table-auto border-collapse">
          <thead className="bg-gray-100 sticky top-0 z-10">
            <tr>
              <th className="border pl-1 w-[240px] text-sm text-left font-normal">
                Name
              </th>
              <th className="border pl-1 text-sm text-left font-normal">
                Account
              </th>
              <th className="border pl-1 text-sm text-left font-normal">
                Invoice Date
              </th>
              <th className="border pl-1 text-sm text-left font-normal">
                Invoice
              </th>
              <th className="border pl-1 text-sm text-left font-normal">
                Description
              </th>
              <th className="border pl-1 text-sm text-left font-normal">
                Salesperson
              </th>
              <th className="border pl-1 text-sm text-left font-normal">
                Debit
              </th>
              <th className="border pl-1 text-sm text-left font-normal">
                Credit
              </th>
              <th className="border pl-1 text-sm text-left font-normal">
                Balance
              </th>
              <th
                className={`border pl-1 text-sm text-left w-[425px] font-normal ${
                  !viewMore && "hidden"
                }`}
              >
                Address
              </th>
              <th
                className={`border pl-1 text-sm text-left font-normal ${
                  !viewMore && "hidden"
                }`}
              >
                CRLIMIT
              </th>
              <th
                className={`border pl-1 text-sm text-left font-normal ${
                  !viewMore && "hidden"
                }`}
              >
                LPO
              </th>
              <th
                className={`border pl-1 text-sm text-left font-normal ${
                  !viewMore && "hidden"
                }`}
              >
                TRN
              </th>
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
                  <td className="text-sm border px-3 w-[240px] py-2">
                    {row.NAME}
                  </td>
                  <td className="text-sm border px-3 py-2">{row.ACCOUNT}</td>
                  <td className="text-sm w-[160px] border px-3 py-2">
                    {dayjs(row.INVDATE).format("DD-MMM-YYYY")}
                  </td>
                  <td className="text-sm border px-3 py-2">{row.INV}</td>
                  <td className="text-sm border px-3 py-2">
                    {row.DESCRIPTION}
                  </td>
                  <td className="text-sm border px-3 py-2">{row.SALESPERSON}</td>
                  <td className="text-sm border px-3 py-2">{row.DEBIT}</td>
                  <td className="text-sm border px-3 py-2">{row.CREDIT}</td>
                  <td className="text-sm border px-3 py-2">{row.BALANCE}</td>
                  <td
                    className={`text-sm border w-[425px] px-3 py-2 ${
                      !viewMore && "hidden"
                    }`}
                  >
                    {row.ADDRESS}
                  </td>
                  <td
                    className={`text-sm border px-3 py-2 ${
                      !viewMore && "hidden"
                    }`}
                  >
                    {row.CRLIMIT}
                  </td>
                  <td
                    className={`text-sm border px-3 py-2 ${
                      !viewMore && "hidden"
                    }`}
                  >
                    {row.LPO}
                  </td>
                  <td
                    className={`text-sm border px-3 py-2 ${
                      !viewMore && "hidden"
                    }`}
                  >
                    {row.TRN}
                  </td>
                </tr>
              ))
            ) : (
              <tr className="h-16">
                <td
                  colSpan={viewMore ? 13 : 9}
                  className="text-center text-gray-400 border"
                >
                  No data available
                </td>
              </tr>
            )}
            {/* Totals Row */}
            <tr className="bg-gray-100 sticky bottom-0 z-10">
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td className="text-sm w-40 px-1 py-1 text-right">
                <span className="text-xs">Total Debit : </span>
                <span className="font-semibold">
                  {/* {filteredTableData
                    ?.reduce((acc, row) => acc + Number(row.DEBIT || 0), 0)
                    .toFixed(2)} */}
                    {debitTotal.toFixed(2)}
                </span>
              </td>
              <td className="text-sm w-40 px-2 py-1 text-right">
                <span className="text-xs">Total Credit : </span>
                <span className="font-semibold">
                  {/* {filteredTableData
                    ?.reduce((acc, row) => acc + Number(row.CREDIT || 0), 0)
                    .toFixed(2)} */}
                    {creditTotal.toFixed(2)}
                </span>
              </td>
              <td className="text-sm w-40 px-2 py-1 text-right">
                <span className="text-xs">Total Balance : </span>
                <span className="font-semibold">
                  {/* {filteredTableData
                    ?.reduce((acc, row) => acc + Number(row.BALANCE || 0), 0)
                    .toFixed(2)} */}
                    {(debitTotal - creditTotal).toFixed(2)}
                </span>
              </td>
              {viewMore && (
                <>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </>
              )}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OutstandingTable;
