import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import ClearIcon from "@mui/icons-material/Clear";
import { Search, Sheet } from "lucide-react";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { encryptParams } from "../utils/urlCrypto";
import { ArrowUpRight } from "lucide-react";

const StatementTable = ({ tableData, initialAccountData }) => {
  const navigate = useNavigate();

  const [searchAccountTerm, setSearchAccountTerm] = useState("");
  const [viewMore, setViewMore] = useState(false);
  const [filteredTableData, setFilteredTableData] = useState(tableData);
  // State to track expanded row descriptions
  const [expandedRows, setExpandedRows] = useState({});

  useEffect(() => {
    setFilteredTableData(tableData || []);
  }, [tableData]);

  useEffect(() => {
    if (!searchAccountTerm) {
      setFilteredTableData(tableData || []);
      return;
    }
    const searchedTableData = tableData?.filter((row) =>
      Object.values(row).some(
        (val) =>
          val != null &&
          String(val).toLowerCase().includes(searchAccountTerm.toLowerCase()),
      ),
    );
    setFilteredTableData(searchedTableData);
  }, [searchAccountTerm, tableData]);

  const clearSearch = () => setSearchAccountTerm("");

  const BASE_COLUMNS = [
    { header: "Date", key: "DATE", width: 12 },
    { header: "Type", key: "TYPE", width: 12 },
    { header: "Ref", key: "REF", width: 14 },
    { header: "Description", key: "DESCRIPTION", width: 45 },
    { header: "Debit", key: "DEBIT", width: 14 },
    { header: "Credit", key: "CREDIT", width: 14 },
    { header: "Balance", key: "BALANCE", width: 14 },
  ];

  const EXTRA_COLUMNS = [
    { header: "Bank", key: "BANK", width: 16 },
    { header: "Cheque No", key: "CHQNO", width: 14 },
    { header: "Cheque Date", key: "CHQDATE", width: 14 },
    { header: "Job Code", key: "JOBCODE", width: 14 },
    { header: "Cost Center", key: "COSTCENTER", width: 14 },
    { header: "JV Type", key: "JVTYPE", width: 12 },
    { header: "VR No", key: "VRNO", width: 14 },
    { header: "LPO", key: "LPO", width: 14 },
    { header: "TRN", key: "TRN", width: 14 },
  ];

  const exportToExcel = () => {
    if (!filteredTableData?.length) {
      alert("No transactions available to export.");
      return;
    }

    const columns = viewMore
      ? [...BASE_COLUMNS, ...EXTRA_COLUMNS]
      : BASE_COLUMNS;

    const exportRows = filteredTableData.map((row) => {
      const mapped = {};
      columns.forEach(({ header, key }) => {
        const value = row[key];
        if (["DEBIT", "CREDIT", "BALANCE"].includes(key)) {
          mapped[header] = value == null || value === "" ? "" : Number(value);
        } else if (key === "DATE") {
          mapped[header] = value ? dayjs(value).format("DD-MMM-YYYY") : "";
        } else {
          mapped[header] = value == null || value === "" ? "" : value;
        }
      });
      return mapped;
    });

    const worksheet = XLSX.utils.json_to_sheet(exportRows, {
      header: columns.map((c) => c.header),
    });

    worksheet["!cols"] = columns.map((c) => ({ wch: c.width }));

    const totalRow = {
      Date: "",
      Type: "",
      Ref: "",
      Description: "Total",
      Debit: Number(debitTotal.toFixed(2)),
      Credit: Number(creditTotal.toFixed(2)),
      Balance: Number((debitTotal - creditTotal).toFixed(2)),
    };
    XLSX.utils.sheet_add_aoa(worksheet, [
      columns.map((c) => totalRow[c.header] ?? ""),
    ]);

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Statement");

    const account = initialAccountData?.ACCOUNT;
    XLSX.writeFile(
      workbook,
      `statement_export${account ? `_${account}` : ""}.xlsx`,
    );
  };

  const toggleExpandDescription = (idx) => {
    setExpandedRows((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const debitTotal = filteredTableData?.reduce(
    (sum, row) => sum + Number(row.DEBIT || 0),
    0,
  );

  const creditTotal = filteredTableData?.reduce(
    (sum, row) => sum + Number(row.CREDIT || 0),
    0,
  );

  // Helper function to handle variable hyphens
  // const typebadgeClicked = (text, row) => {

  //   console.log("row initialAccountData", row, initialAccountData)

  //   if (!text) return { type: "", department: "", number: "" };

  //   const parts = text.split("-");

  //   // Case 1: IS-MAIN (Only 2 parts)
  //   if (parts.length === 2) {
  //     // navigate("/sales_invoice", {
  //     //   state: {docNo:text.REF, mode: "edit" },
  //     // });

  //     const token = encryptParams({ docNo:row.REF, mode: "view" });

  //     const url = `/sales_invoice?t=${token}`;

  //     // Open in a new tab
  //     window.open(url, "_blank", "noopener,noreferrer");

  //     return;
  //     // return {
  //     //   type: 'N/A',
  //     //   department: parts[0], // IS
  //     //   number: parts[1]      // MAIN
  //     // };
  //   }

  //   // const modifyVoucherData = {
  //   //   modifyVNO: parts[parts.length - 1],
  //   //   modifyVType: parts.slice(0, -2).join('-'),
  //   //   modifyVDate: dayjs(rec.RV_DATE).format("YYYY-MM-DD"),
  //   //   customer: text.CUSTOMER,
  //   //   amount: text.BALANCE,
  //   //   description: rec.DESCRIPTION,
  //   // };

  //   // navigate("/voucher", { state: { modifyVoucherData } });

  //   const token = encryptParams( {
  //     modifyVNO: parts[parts.length - 1],
  //     modifyVType: parts.slice(0, -2).join('-'),
  //     modifyVDate: dayjs(row.RV_DATE).format("YYYY-MM-DD"),
  //     customer:  initialAccountData ? initialAccountData.ACCOUNT :"-",
  //     amount: text.DEBIT != 0 ? text.DEBIT : text.CREDIT,
  //     description: row.DESCRIPTION,
  //     mode: "view"
  //   });

  //   const url = `/voucher?t=${token}`;

  //   // Open in a new tab
  //   window.open(url, "_blank", "noopener,noreferrer");

  //   return

  //   // Case 2: RV-B-MAIN-20893 or RV-MAIN-20893 (3+ parts)
  //   // return {
  //   //   type: parts.slice(0, -2).join("-"), // Everything up to the last 2 items (e.g., "RV-B")
  //   //   department: parts[parts.length - 2], // Second to last item (e.g., "MAIN")
  //   //   number: parts[parts.length - 1], // Last item (e.g., "20893")
  //   // };
  // };

  const typebadgeClicked = (text, row) => {
    if (!text) return;

    const parts = text.split("-");

    // Case 1: IS-MAIN (Only 2 parts)
    if (parts.length === 2) {
      const token = encryptParams({ docNo: row.REF, mode: "view" });
      const url = `/sales_invoice?t=${token}`;
      window.open(url, "_blank", "noopener,noreferrer");
      return;
    }

    // Case 2: 3+ parts (e.g. RV-B-MAIN-20893, PV-MAIN-1029)
    const voucherType = parts.slice(0, -2).join("-"); // Extract prefix (e.g., "RV-B", "PV", etc.)

    const modifyVoucherData = {
      modifyVNO: parts[parts.length - 1],
      modifyVType: voucherType,
      modifyVDate: dayjs(row.RV_DATE).format("YYYY-MM-DD"),
      customer: initialAccountData ? initialAccountData.ACCOUNT : "-",
      amount: text.DEBIT != 0 ? text.DEBIT : text.CREDIT,
      description: row.DESCRIPTION,
      mode: "view",
    };

    const token = encryptParams(modifyVoucherData);
    let routePath = "";

    // Dynamic Routing Logic based on Prefix
    if (voucherType.includes("RV")) {
      routePath = "/voucher";
      const url = `${routePath}?t=${token}`;
      window.open(url, "_blank", "noopener,noreferrer");
    } else if (voucherType.includes("PV")) {
      routePath = "/voucher";
      const url = `${routePath}?t=${token}`;
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div>
      {/* Header Controls */}
      <div className="flex items-center justify-between gap-4 bg-gray-200  p-3 rounded-t-xl shadow-md">
        <h2 className="text-lg font-bold uppercase tracking-wide gray-700 whitespace-nowrap">
          Account Statement
        </h2>

        {/* Search Bar */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" />
          <input
            className="w-full pl-9 pr-8 py-1.5 text-sm rounded-lg border border-slate-700  text-gray-900 placeholder-slate-400 outline-none transition-all "
            type="text"
            placeholder="Search transactions..."
            value={searchAccountTerm}
            onChange={(e) => setSearchAccountTerm(e.target.value)}
          />
          {searchAccountTerm !== "" && (
            <button
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
              onClick={clearSearch}
            >
              <ClearIcon style={{ fontSize: "16px" }} />
            </button>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-800 border border-slate-700">
            <span className="text-xs uppercase font-medium text-slate-400">
              Balance:
            </span>
            <span className="text-sm font-bold font-mono text-emerald-400">
              {(debitTotal - creditTotal).toFixed(2)}
            </span>
          </div>

          <button
            onClick={exportToExcel}
            disabled={!filteredTableData?.length}
            title="Export filtered transactions to Excel"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg text-xs tracking-wide uppercase shadow-sm transition-all active:scale-95 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Sheet className="w-3.5 h-3.5" />
            Excel
          </button>

          <button
            onClick={() => setViewMore(!viewMore)}
            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg text-xs tracking-wide uppercase shadow-sm transition-all active:scale-95 whitespace-nowrap"
          >
            {viewMore ? "View Less" : "View More"}
          </button>
        </div>
      </div>

      {/* Scrollable Table */}
      <div className="overflow-y-auto max-h-[72vh] border border-slate-200 rounded-lg shadow-sm bg-white">
        <table className="min-w-full border-separate border-spacing-0 text-slate-700">
          <thead className="bg-slate-200  sticky top-0 z-0 border-b border-slate-200 [&_th]:whitespace-nowrap">
            <tr className="text-xs uppercase font-semibold tracking-wider text-slate-600">
              <th className="px-3 py-2.5 text-left border-b border-r border-slate-200 w-[125px]">
                Date
              </th>
              <th className="px-3 py-2.5 text-center border-b border-r border-slate-200 w-[90px]">
                Type
              </th>
              <th className="px-3 py-2.5 text-left border-b border-r border-slate-200 w-[70px]">
                Ref
              </th>
              <th className="px-3 py-2.5 text-left border-b border-r border-slate-200">
                Description
              </th>
              <th className="px-3 py-2.5 text-right border-b border-r border-slate-200 w-[120px] bg-sky-50/50 text-sky-900">
                Debit
              </th>
              <th className="px-3 py-2.5 text-right border-b border-r border-slate-200 w-[120px] bg-emerald-50/50 text-emerald-900">
                Credit
              </th>
              <th className="px-3 py-2.5 text-right border-b border-slate-200 w-[130px] bg-slate-200/40">
                Balance
              </th>

              {viewMore && (
                <>
                  <th className="px-3 py-2.5 text-left border-b border-r border-slate-200">
                    Bank
                  </th>
                  <th className="px-3 py-2.5 text-left border-b border-r border-slate-200">
                    Cheque No
                  </th>
                  <th className="px-3 py-2.5 text-left border-b border-r border-slate-200">
                    Cheque Date
                  </th>
                  <th className="px-3 py-2.5 text-left border-b border-r border-slate-200">
                    Job Code
                  </th>
                  <th className="px-3 py-2.5 text-left border-b border-r border-slate-200">
                    Cost Center
                  </th>
                  <th className="px-3 py-2.5 text-left border-b border-r border-slate-200">
                    JV Type
                  </th>
                  <th className="px-3 py-2.5 text-left border-b border-r border-slate-200">
                    VR No
                  </th>
                  <th className="px-3 py-2.5 text-left border-b border-r border-slate-200">
                    LPO
                  </th>
                  <th className="px-3 py-2.5 text-left border-b border-slate-200">
                    TRN
                  </th>
                </>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredTableData?.length > 0 ? (
              filteredTableData.map((row, idx) => {
                const debit = Number(row.DEBIT || 0);
                const credit = Number(row.CREDIT || 0);
                const bal = Number(row.BALANCE || 0);
                const isExpanded = !!expandedRows[idx];

                return (
                  <tr
                    key={idx}
                    className="hover:bg-slate-100/70 transition-colors even:bg-slate-50/50"
                  >
                    {/* Date */}
                    <td className="px-3 py-2 whitespace-nowrap text-xs text-slate-600 border-r border-slate-100 font-medium">
                      {dayjs(row.DATE).format("DD-MMM-YYYY")}
                    </td>

                    {/* Type Badge */}
                    <td className="px-3 py-2 text-center border-r border-slate-100 whitespace-nowrap">
                      <span
                        onClick={() => typebadgeClicked(row.TYPE, row)}
                        className="relative inline-flex items-center px-2.5 py-0.5 text-[11px] font-semibold rounded bg-slate-200/60 text-slate-700 tracking-wide cursor-pointer hover:bg-blue-100 hover:text-blue-700 transition-colors [&>svg]:hover:text-blue-600"
                      >
                        {row.TYPE || "-"}
                        <ArrowUpRight className="w-2.5 h-2.5 ml-0.5 -mt-1 text-slate-400 transition-colors stroke-[2.5]" />
                      </span>
                    </td>

                    {/* Ref */}
                    <td
                      className="px-3 py-2 text-xs font-mono text-slate-600 border-r border-slate-100 whitespace-nowrap"
                      title={row.REF}
                    >
                      {row.REF || "-"}
                    </td>

                    {/* Interactive Description Field */}
                    <td
                      onClick={() => toggleExpandDescription(idx)}
                      className="px-3 py-2 text-slate-800 border-r border-slate-100 cursor-pointer select-none group"
                      title={`Click to view : ${row.DESCRIPTION}`}
                    >
                      <div
                        className={`transition-all ${
                          isExpanded
                            ? "whitespace-normal break-words max-w-[160px]"
                            : "max-w-[160px] truncate"
                        } group-hover:text-blue-600`}
                      >
                        {row.DESCRIPTION}
                      </div>
                    </td>

                    {/* Pastel Debit Column */}
                    <td className="px-3 py-2 text-right font-mono tabular-nums border-r border-slate-100 bg-sky-50/30 text-sky-800 font-medium">
                      {debit > 0 ? debit.toFixed(2) : ""}
                    </td>

                    {/* Pastel Credit Column */}
                    <td className="px-3 py-2 text-right font-mono tabular-nums border-r border-slate-100 bg-emerald-50/30 text-emerald-800 font-medium">
                      {credit > 0 ? credit.toFixed(2) : ""}
                    </td>

                    {/* Balance */}
                    <td className="px-3 py-2 text-right font-mono tabular-nums font-semibold border-slate-100 text-slate-800 bg-slate-50/60">
                      {bal.toFixed(2)}
                    </td>

                    {/* Expanded Columns */}
                    {viewMore && (
                      <>
                        <td className="px-3 py-2 border-r border-slate-100 text-xs text-slate-600">
                          {row.BANK || "-"}
                        </td>
                        <td className="px-3 py-2 border-r border-slate-100 text-xs font-mono text-slate-600">
                          {row.CHQNO || "-"}
                        </td>
                        <td className="px-3 py-2 border-r border-slate-100 text-xs text-slate-600">
                          {row.CHQDATE || "-"}
                        </td>
                        <td className="px-3 py-2 border-r border-slate-100 text-xs font-mono text-slate-600">
                          {row.JOBCODE || "-"}
                        </td>
                        <td className="px-3 py-2 border-r border-slate-100 text-xs text-slate-600">
                          {row.COSTCENTER || "-"}
                        </td>
                        <td className="px-3 py-2 border-r border-slate-100 text-xs text-slate-600">
                          {row.JVTYPE || "-"}
                        </td>
                        <td className="px-3 py-2 border-r border-slate-100 text-xs font-mono text-slate-600">
                          {row.VRNO || "-"}
                        </td>
                        <td className="px-3 py-2 border-r border-slate-100 text-xs text-slate-600">
                          {row.LPO || "-"}
                        </td>
                        <td className="px-3 py-2 text-xs text-slate-600">
                          {row.TRN || "-"}
                        </td>
                      </>
                    )}
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={viewMore ? 16 : 7}
                  className="text-center py-12 text-slate-400"
                >
                  <Search className="w-10 h-10 text-slate-300 mb-2 mx-auto" />
                  <p className="text-base font-medium text-slate-700 mb-0.5">
                    No transactions found
                  </p>
                  <p className="text-xs text-slate-400">
                    Try adjusting your search criteria.
                  </p>
                </td>
              </tr>
            )}
          </tbody>

          {/* Sticky Footer */}
          <tfoot className="bg-gray-200 sticky bottom-0 z-20 shadow-lg border-t-2 border-slate-700">
            <tr>
              <td
                colSpan={4}
                className="px-4 py-3 font-semibold text-xs uppercase tracking-wider text-slate-300 border-r border-slate-800 text-right"
              ></td>
              <td className="px-3 py-3 text-right whitespace-nowrap font-mono border-r border-slate-800">
                <span className="block text-[10px] uppercase font-sans tracking-wide text-slate-600">
                  Total Debit
                </span>
                <span className="text-sm font-bold gray-700">
                  {debitTotal?.toFixed(2)}
                </span>
              </td>
              <td className="px-3 py-3 text-right whitespace-nowrap font-mono border-r border-slate-800">
                <span className="block text-[10px] uppercase font-sans tracking-wide text-slate-600">
                  Total Credit
                </span>
                <span className="text-sm font-bold gray-700">
                  {creditTotal?.toFixed(2)}
                </span>
              </td>
              <td className="px-3 py-3 text-right whitespace-nowrap font-mono ">
                <span className="block text-[10px] uppercase font-sans tracking-wide text-slate-600">
                  Total Balance
                </span>
                <span
                  className={`text-sm font-bold ${
                    debitTotal - creditTotal >= 0
                      ? "text-gray-700"
                      : "text-rose-400"
                  }`}
                >
                  {(debitTotal - creditTotal).toFixed(2)}
                </span>
              </td>
              {viewMore && (
                <td
                  className="bg-slate-900 border-l border-slate-800"
                  colSpan={9}
                ></td>
              )}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};

export default StatementTable;
