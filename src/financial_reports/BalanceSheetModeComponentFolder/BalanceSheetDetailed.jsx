import React, { useEffect, useState, useMemo } from "react";

function BalanceSheetDetailed({ datagetTrialBalanceReport, parentDetails, selected_mode_table_structure }) {
    const [expandedNodes, setExpandedNodes] = useState({});
    const [expandedGroups, setExpandedGroups] = useState({});

    useEffect(() => {
        if (datagetTrialBalanceReport) {
            const allNodes = {};
            const allGroups = {};
            datagetTrialBalanceReport.forEach(row => {
                allNodes[row.NODE] = true;
                allGroups[`${row.NODE}_${row["GROUP CODE"]}`] = true;
            });
            setExpandedNodes(allNodes);
            setExpandedGroups(allGroups);
        }
    }, [datagetTrialBalanceReport]);

    // Columns excluding NODE, GROUP CODE, BALANCE
    const selectedModeColumns = useMemo(() => {
        const selectedModeName = parentDetails.mode_list_array.find(m => m.is_selected)?.mode_name;
        return selected_mode_table_structure
            .find(item => item.mode_table_name === selectedModeName)
            ?.mode_table_columns.filter(
                col => !["NODE", "GROUP CODE", "BALANCE"].includes(col.column_key_from_api)
            );
    }, [parentDetails, selected_mode_table_structure]);

    // Group data by NODE -> GROUP CODE
    const groupedData = useMemo(() => {
        return datagetTrialBalanceReport.reduce((acc, row) => {
            if (!acc[row.NODE]) acc[row.NODE] = {};
            if (!acc[row.NODE][row["GROUP CODE"]]) acc[row.NODE][row["GROUP CODE"]] = [];
            acc[row.NODE][row["GROUP CODE"]].push(row);
            return acc;
        }, {});
    }, [datagetTrialBalanceReport]);

    // Compute DEBIT or CREDIT based on BALANCE
    const formatRow = row => {
        const balance = row.BALANCE || 0;
        return {
            ...row,
            DEBIT: balance > 0 ? balance : null,
            CREDIT: balance < 0 ? Math.abs(balance) : null,
        };
    };

    const computeSubtotal = rows => {
        return rows.reduce(
            (acc, r) => {
                const formatted = formatRow(r);
                return {
                    DEBIT: acc.DEBIT + (formatted.DEBIT || 0),
                    CREDIT: acc.CREDIT + (formatted.CREDIT || 0),
                };
            },
            { DEBIT: 0, CREDIT: 0 }
        );
    };

    const grandTotal = useMemo(() => {
        return datagetTrialBalanceReport.reduce(
            (acc, r) => {
                const formatted = formatRow(r);
                return {
                    DEBIT: acc.DEBIT + (formatted.DEBIT || 0),
                    CREDIT: acc.CREDIT + (formatted.CREDIT || 0),
                };
            },
            { DEBIT: 0, CREDIT: 0 }
        );
    }, [datagetTrialBalanceReport]);

    return (
        <div className="bg-white shadow rounded-lg p-6 mt-6 overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                    <tr>
                        {selectedModeColumns.map((col, i) => (
                            <th
                                key={i}
                                className={`px-4 py-2 font-medium text-gray-700 ${["DEBIT", "CREDIT"].includes(col.column_key_from_api) ? "text-right" : "text-left"
                                    }`}
                            >
                                {col.column_name}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                    {Object.entries(groupedData).map(([node, groups]) => {
                        const nodeSubtotal = computeSubtotal(Object.values(groups).flat());

                        return (
                            <React.Fragment key={node}>
                                {/* NODE HEADER */}
                                <tr
                                    className="bg-blue-200 cursor-pointer hover:bg-blue-300"
                                    onClick={() => setExpandedNodes(prev => ({ ...prev, [node]: !prev[node] }))}
                                >
                                    <td colSpan={selectedModeColumns.length} className="px-4 py-2 font-bold text-gray-900 flex items-center gap-2">
                                        <span
                                            className={`inline-block transform transition-transform duration-300 ${expandedNodes[node] ? "rotate-90" : "rotate-0"
                                                }`}
                                        >
                                            ▸
                                        </span>
                                        {node}
                                    </td>
                                </tr>

                                {/* GROUPS */}
                                {expandedNodes[node] &&
                                    Object.entries(groups).map(([groupCode, rows]) => {
                                        const groupSubtotal = computeSubtotal(rows);
                                        const groupKey = `${node}_${groupCode}`;

                                        return (
                                            <React.Fragment key={groupKey}>
                                                {/* GROUP HEADER */}
                                                <tr
                                                    className="bg-blue-100 cursor-pointer hover:bg-blue-200"
                                                    onClick={() => setExpandedGroups(prev => ({ ...prev, [groupKey]: !prev[groupKey] }))}
                                                >
                                                    <td colSpan={selectedModeColumns.length} className="px-4 py-2 font-semibold text-gray-800 flex items-center gap-2">
                                                        <span
                                                            className={`inline-block transform transition-transform duration-300 ${expandedGroups[groupKey] ? "rotate-90" : "rotate-0"
                                                                }`}
                                                        >
                                                            ▸
                                                        </span>
                                                        GROUP CODE: {groupCode}
                                                    </td>
                                                </tr>

                                                {/* ACCOUNTS */}
                                                {expandedGroups[groupKey] &&
                                                    rows.map((row, i) => {
                                                        const formatted = formatRow(row);
                                                        return (
                                                            <tr key={i} className="hover:bg-gray-50">
                                                                {selectedModeColumns.map((col, ci) => (
                                                                    <td
                                                                        key={ci}
                                                                        className={`px-4 py-2 ${["DEBIT", "CREDIT"].includes(col.column_key_from_api) ? "text-right" : "text-left"
                                                                            }`}
                                                                    >
                                                                        {col.column_key_from_api === "DEBIT" ? (formatted.DEBIT !== null ? formatted.DEBIT.toFixed(2) : "") :
                                                                            col.column_key_from_api === "CREDIT" ? (formatted.CREDIT !== null ? formatted.CREDIT.toFixed(2) : "") :
                                                                                row[col.column_key_from_api]}
                                                                    </td>
                                                                ))}
                                                            </tr>
                                                        );
                                                    })}

                                                {/* GROUP SUBTOTAL */}
                                                {expandedGroups[groupKey] && (
                                                    <tr className="bg-gray-100 font-medium">
                                                        <td colSpan={selectedModeColumns.length - 2} className="px-4 py-2 italic">
                                                            Subtotal:
                                                        </td>
                                                        <td className="px-4 py-2 text-right text-blue-700">{groupSubtotal.DEBIT ? groupSubtotal.DEBIT.toFixed(2) : ""}</td>
                                                        <td className="px-4 py-2 text-right text-blue-700">{groupSubtotal.CREDIT ? groupSubtotal.CREDIT.toFixed(2) : ""}</td>
                                                    </tr>
                                                )}
                                            </React.Fragment>
                                        );
                                    })}

                                {/* NODE SUBTOTAL */}
                                {expandedNodes[node] && (
                                    <tr className="bg-gray-200 font-semibold border-t">
                                        <td colSpan={selectedModeColumns.length - 2} className="px-4 py-2 italic">
                                            Node Total:
                                        </td>
                                        <td className="text-right text-indigo-700">{nodeSubtotal.DEBIT ? nodeSubtotal.DEBIT.toFixed(2) : ""}</td>
                                        <td className="text-right text-indigo-700">{nodeSubtotal.CREDIT ? nodeSubtotal.CREDIT.toFixed(2) : ""}</td>
                                    </tr>
                                )}
                            </React.Fragment>
                        );
                    })}

                    {/* GRAND TOTAL */}
                    <tr className="bg-gray-300 font-bold border-t-2">
                        <td colSpan={selectedModeColumns.length - 2} className="px-4 py-2">
                            Grand Total:
                        </td>
                        <td className="px-4 py-2 text-right text-red-700">{grandTotal.DEBIT ? grandTotal.DEBIT.toFixed(2) : ""}</td>
                        <td className="px-4 py-2 text-right text-red-700">{grandTotal.CREDIT ? grandTotal.CREDIT.toFixed(2) : ""}</td>
                    </tr>

                    {/* DIFFERENCE ROW */}
                    {grandTotal.DEBIT !== grandTotal.CREDIT && (
                        <tr className="bg-red-100 font-bold">
                            <td colSpan="1" className="px-4 py-2">
                                Difference:
                            </td>
                            <td  colSpan="3"  className="px-4 py-2 text-right text-red-700">
                                {(grandTotal.DEBIT - grandTotal.CREDIT).toFixed(2)}
                            </td>
                        </tr>
                    )}

                </tbody>
            </table>
        </div>
    );
}

export default BalanceSheetDetailed;
