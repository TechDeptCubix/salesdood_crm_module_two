import React, { useEffect, useState } from "react";
import { exportTrialBalanceToExcel } from "./excelExportUtils";
import ExportExcelButton from "./ExportExcelButton";

function TrialDetailedGroup(props) {

    let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
        ? JSON.parse(localStorage.getItem("apiPaths"))
        : "-";

    const { datagetTrialBalanceReport, parentDetails, selected_mode_table_structure } = props
    const [expandedNodes, setExpandedNodes] = useState({});
    const [expandedGroups, setExpandedGroups] = useState({});

    useEffect(() => {
        if (datagetTrialBalanceReport) {
            const allNodes = {};
            const allGroups = {};

            datagetTrialBalanceReport.forEach((row) => {
                allNodes[row.NODE] = true;
                const groupKey = `${row.NODE}_${row["GROUP CODE"]}`;
                allGroups[groupKey] = true;
            });

            setExpandedNodes(allNodes);
            setExpandedGroups(allGroups);
        }
    }, [datagetTrialBalanceReport]);

    const handleExportExcel = () => {
        const selectedModeMeta = selected_mode_table_structure.find(
            (item) => item.mode_table_name === parentDetails.mode_list_array.find((m) => m.is_selected)?.mode_name
        );
        const visibleColumns = selectedModeMeta?.mode_table_columns.filter(
            (col) => col.column_key_from_api !== "NODE" && col.column_key_from_api !== "GROUP CODE" && col.column_key_from_api !== "BALANCE"
        ) || [];

        exportTrialBalanceToExcel({
            data: datagetTrialBalanceReport,
            columns: visibleColumns,
            groupKeys: ["NODE", "GROUP CODE"],
            valueKeys: ["DEBIT", "CREDIT"],
            deriveFromBalance: true,
            fileName: selectedModeMeta?.mode_table_name || "TrialDetailedGroup",
            sheetName: "Trial Balance",
        });
    };

    return (
        <div className="min-h-screen bg-gray-200 py-10 px-4">
            <div className="max-w-4xl mx-auto bg-white shadow-xl rounded-none border border-gray-300 px-4 pt-4 pb-6 overflow-x-auto">


                <div>

                    <div>


                        {apiPaths_from_local_storage[0]?.REP_HEADER?.includes("data:image/") && (
                            <img
                                src={apiPaths_from_local_storage[0].REP_HEADER}
                            />
                        )}

                    </div>

                    <div style={{
                        fontSize: '18px',
                        fontWeight: '500',
                        color: '#0f172a',
                        textAlign: 'center',
                        textTransform: 'uppercase',
                        margin: '20px 0',
                        padding: '10px 16px',
                        backgroundColor: '#f8fafc',
                        borderRadius: '6px'
                    }}>
                        {
                            selected_mode_table_structure.find(
                                (item) => item.mode_table_code === parentDetails.mode_list_array.find((m) => m.is_selected)?.mode_code
                            )?.mode_table_name
                        }
                    </div>

                </div>

                {/* <ExportExcelButton onClick={handleExportExcel} /> */}

                <table className="min-w-full divide-y divide-gray-200 text-sm mt-3">
                    <thead className="border-b-2 border-gray-900">
                        <tr>
                            {selected_mode_table_structure
                                .filter((item) => item.mode_table_name === parentDetails.mode_list_array.filter((item) => item.is_selected)[0].mode_name)[0]
                                .mode_table_columns
                                .filter((col) => col.column_key_from_api !== "NODE" && col.column_key_from_api !== "GROUP CODE" && col.column_key_from_api !== "BALANCE")
                                .map((item, i) => (
                                    <th
                                        key={i}
                                        className={`px-4 py-2 text-xs font-bold text-gray-900 uppercase tracking-wider ${["DEBIT", "CREDIT"].includes(item.column_key_from_api) ? "text-right" : "text-left"
                                            }`}
                                    >
                                        {item.column_name}
                                    </th>
                                ))}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                        {(() => {
                            const selectedMode = parentDetails.mode_list_array.find((m) => m.is_selected)?.mode_code;

                            // Visible columns (no NODE, no GROUP CODE, no BALANCE)
                            const visibleColumns = selected_mode_table_structure
                                .find((item) => item.mode_table_name === parentDetails.mode_list_array.find((m) => m.is_selected)?.mode_name)
                                ?.mode_table_columns.filter((col) => col.column_key_from_api !== "NODE" && col.column_key_from_api !== "GROUP CODE" && col.column_key_from_api !== "BALANCE") || [];

                            // colSpan for label = index of DEBIT column
                            const debitIndex = visibleColumns.findIndex((col) => col.column_key_from_api === "DEBIT");
                            const labelColSpan = debitIndex > 0 ? debitIndex : 1;

                            // Helper: sum using balance logic
                            const calcTotal = (rowArr) => rowArr.reduce(
                                (acc, r) => {
                                    const bal = r.BALANCE || 0;
                                    return {
                                        DEBIT: acc.DEBIT + (bal > 0 ? bal : 0),
                                        CREDIT: acc.CREDIT + (bal < 0 ? Math.abs(bal) : 0),
                                    };
                                },
                                { DEBIT: 0, CREDIT: 0 }
                            );

                            const grandTotal = calcTotal(datagetTrialBalanceReport);

                            return (
                                <>
                                    {Object.entries(
                                        datagetTrialBalanceReport.reduce((acc, row) => {
                                            if (!acc[row.NODE]) acc[row.NODE] = {};
                                            if (!acc[row.NODE][row["GROUP CODE"]])
                                                acc[row.NODE][row["GROUP CODE"]] = [];
                                            acc[row.NODE][row["GROUP CODE"]].push(row);
                                            return acc;
                                        }, {})
                                    ).map(([node, groups], nodeIndex) => {
                                        const nodeSubtotal = calcTotal(Object.values(groups).flat());

                                        return (
                                            <React.Fragment key={nodeIndex}>
                                                {/* NODE HEADER */}
                                                <tr
                                                    className="border-t border-gray-200 cursor-pointer hover:bg-gray-50"
                                                    onClick={() =>
                                                        setExpandedNodes((prev) => ({ ...prev, [node]: !prev[node] }))
                                                    }
                                                >
                                                    <td
                                                        colSpan={visibleColumns.length}
                                                        className="px-4 py-2 font-bold text-gray-900 text-sm flex items-center gap-2 uppercase tracking-wide"
                                                    >
                                                        <span className={`transition-transform ${expandedNodes[node] ? "rotate-90" : ""}`}>
                                                            ▶
                                                        </span>
                                                        {node}
                                                    </td>
                                                </tr>

                                                {/* GROUPS UNDER NODE */}
                                                {expandedNodes[node] &&
                                                    Object.entries(groups).map(([groupCode, rows], groupIndex) => {
                                                        const groupSubtotal = calcTotal(rows);

                                                        return (
                                                            <React.Fragment key={groupIndex}>
                                                                {/* GROUP HEADER */}
                                                                <tr
                                                                    className="bg-gray-50 cursor-pointer hover:bg-gray-100"
                                                                    onClick={() =>
                                                                        setExpandedGroups((prev) => ({
                                                                            ...prev,
                                                                            [`${node}_${groupCode}`]: !prev[`${node}_${groupCode}`],
                                                                        }))
                                                                    }
                                                                >
                                                                    <td
                                                                        colSpan={visibleColumns.length}
                                                                        className="px-4 py-2 font-semibold text-gray-700 text-xs flex items-center gap-2 uppercase tracking-wide pl-8"
                                                                    >
                                                                        <span className={`transition-transform ${expandedGroups[`${node}_${groupCode}`] ? "rotate-90" : ""}`}>
                                                                            ▶
                                                                        </span>
                                                                        GROUP CODE: {groupCode}
                                                                    </td>
                                                                </tr>

                                                                {/* ACCOUNTS UNDER GROUP */}
                                                                {expandedGroups[`${node}_${groupCode}`] &&
                                                                    rows.map((row, i) => (
                                                                        <tr key={i} className="hover:bg-gray-50">
                                                                            {visibleColumns.map((col, ci) => {
                                                                                const key = col.column_key_from_api;
                                                                                const bal = row["BALANCE"] || 0;
                                                                                let displayValue = row[key];
                                                                                if (key === "DEBIT") {
                                                                                    displayValue = bal > 0 ? bal : "";
                                                                                } else if (key === "CREDIT") {
                                                                                    displayValue = bal < 0 ? Math.abs(bal) : "";
                                                                                }
                                                                                return (
                                                                                    <td
                                                                                        key={ci}
                                                                                        className={`px-4 py-2 text-sm ${["DEBIT", "CREDIT"].includes(key)
                                                                                            ? "text-right tabular-nums font-mono"
                                                                                            : "text-left text-gray-700"
                                                                                            } ${key === "DEBIT" ? "text-blue-700"
                                                                                                : key === "CREDIT" ? "text-emerald-700"
                                                                                                    : ""
                                                                                            }`}
                                                                                    >
                                                                                        {displayValue}
                                                                                    </td>
                                                                                );
                                                                            })}
                                                                        </tr>
                                                                    ))}

                                                                {/* GROUP SUBTOTAL */}
                                                                {expandedGroups[`${node}_${groupCode}`] && (
                                                                    <tr className="border-t border-dashed border-gray-300 font-medium text-sm">
                                                                        <td colSpan={labelColSpan} className="px-4 py-1.5 italic text-gray-500 text-xs pl-8">
                                                                            Subtotal — {groupCode}
                                                                        </td>
                                                                        <td className="px-4 py-1.5 text-right tabular-nums font-mono text-blue-700 text-xs">
                                                                            {groupSubtotal.DEBIT.toFixed(2)}
                                                                        </td>
                                                                        <td className="px-4 py-1.5 text-right tabular-nums font-mono text-emerald-700 text-xs">
                                                                            {groupSubtotal.CREDIT.toFixed(2)}
                                                                        </td>
                                                                    </tr>
                                                                )}
                                                            </React.Fragment>
                                                        );
                                                    })}

                                                {/* NODE SUBTOTAL */}
                                                {expandedNodes[node] && (
                                                    <tr className="border-t border-dashed border-gray-300 font-medium text-sm">
                                                        <td colSpan={labelColSpan} className="px-4 py-1.5 italic text-gray-500 text-xs">
                                                            Subtotal — {node}
                                                        </td>
                                                        <td className="px-4 py-1.5 text-right tabular-nums font-mono text-blue-700 text-xs">
                                                            {nodeSubtotal.DEBIT.toFixed(2)}
                                                        </td>
                                                        <td className="px-4 py-1.5 text-right tabular-nums font-mono text-emerald-700 text-xs">
                                                            {nodeSubtotal.CREDIT.toFixed(2)}
                                                        </td>
                                                    </tr>
                                                )}
                                            </React.Fragment>
                                        );
                                    })}

                                    {/* GRAND TOTAL */}
                                    <tr className="font-bold text-sm" style={{ borderTop: "3px double #111827" }}>
                                        <td colSpan={labelColSpan} className="px-4 py-3 text-gray-900 uppercase tracking-wide text-xs">
                                            Grand Total
                                        </td>
                                        <td className="px-4 py-3 text-right tabular-nums font-mono text-blue-800">{grandTotal.DEBIT.toFixed(2)}</td>
                                        <td className="px-4 py-3 text-right tabular-nums font-mono text-emerald-800">{grandTotal.CREDIT.toFixed(2)}</td>
                                    </tr>
                                </>
                            );
                        })()}
                    </tbody>
                </table>

                {/* ── Report Footer ── */}
                <div className="mt-8">
                    <div className="border-t-2 border-gray-900" />
                    <div className="mt-0.5 border-t border-gray-300" />
                    <div className="mt-4 flex justify-between items-center">

                        <p className="text-xs text-gray-400">
                            Generated: {new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                        </p>
                    </div>
                </div>

            </div>
        </div>
    )
}

export default TrialDetailedGroup