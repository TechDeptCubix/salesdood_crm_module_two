import React, { useEffect, useState } from "react";

function ProfitLossDetailedNew(props) {

    const { datagetTrialBalanceReport, parentDetails, selected_mode_table_structure } = props
    const [expandedNodes, setExpandedNodes] = useState({});
    const [expandedGroups, setExpandedGroups] = useState({});



    // useEffect(() => {
    //     if (datagetTrialBalanceReport) {
    //         const allExpanded = Object.fromEntries(
    //             datagetTrialBalanceReport.map((d) => [d.NODE, true])
    //         );
    //         setExpandedGroups(allExpanded);
    //     }
    // }, [datagetTrialBalanceReport]);

    useEffect(() => {
        if (datagetTrialBalanceReport) {
            const allNodes = {};
            const allGroups = {};

            datagetTrialBalanceReport.forEach((row) => {
                // Expand all nodes
                allNodes[row.NODE] = true;

                // Expand all groups, using node + groupCode as key to avoid conflicts
                const groupKey = `${row.NODE}_${row["GROUP CODE"]}`;
                allGroups[groupKey] = true;
            });

            setExpandedNodes(allNodes);
            setExpandedGroups(allGroups);
        }
    }, [datagetTrialBalanceReport]);

    return (
        < div className="bg-white shadow rounded-lg p-6 mt-6 overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                    <tr>


                        {
                            selected_mode_table_structure.filter((item) => item.mode_table_name === parentDetails.mode_list_array.filter((item) => item.is_selected)[0].mode_name)[0].mode_table_columns.filter((col) => col.column_key_from_api !== "NODE" && col.column_key_from_api !== "GROUP CODE").map((item, i) => {
                                return (

                                    // <th className="px-4 py-2 text-left font-medium text-gray-700">{item.column_name}</th>
                                    <th
                                        key={i}
                                        className={`px-4 py-2 font-medium text-gray-700 ${["DEBIT", "CREDIT", "BALANCE"].includes(item.column_key_from_api)
                                            ? "text-right"
                                            : "text-left"
                                            }`}
                                    >{item.column_name}</th>
                                )
                            })
                        }
                    </tr>
                </thead>


                <tbody className="divide-y divide-gray-100">
                    {(() => {
                        const selectedMode =
                            parentDetails.mode_list_array.find((m) => m.is_selected)?.mode_code;

                        // Calculate grand total for all rows
                        const grandTotal = datagetTrialBalanceReport.reduce(
                            (acc, r) => ({
                                DEBIT: acc.DEBIT + (r.DEBIT || 0),
                                CREDIT: acc.CREDIT + (r.CREDIT || 0),
                                BALANCE: acc.BALANCE + (r.BALANCE || 0),
                            }),
                            { DEBIT: 0, CREDIT: 0, BALANCE: 0 }
                        );

                        // Precompute node subtotals for Gross Profit
                        const nodeTotals = datagetTrialBalanceReport.reduce((acc, row) => {
                            if (!acc[row.NODE]) {
                                acc[row.NODE] = { DEBIT: 0, CREDIT: 0, BALANCE: 0 };
                            }
                            acc[row.NODE].DEBIT += (row.DEBIT || 0);
                            acc[row.NODE].CREDIT += (row.CREDIT || 0);
                            acc[row.NODE].BALANCE += (row.BALANCE || 0);
                            return acc;
                        }, {});

                        const incomeNodeKey = Object.keys(nodeTotals).find(n => {
                            if (!n) return false;
                            const lower = n.toLowerCase();
                            return lower.includes('income') || lower.includes('sales') || lower.includes('revenue') || lower === 'turnover';
                        });
                        const cogsNodeKey = Object.keys(nodeTotals).find(n => {
                            if (!n) return false;
                            const lower = n.toLowerCase();
                            return lower === 'cogs' || lower.includes('cogs') || lower.includes('cost of') || lower.includes('direct cost') || lower.includes('direct exp') || lower.includes('purchases');
                        });

                        const grossProfit = {
                            BALANCE: (incomeNodeKey ? nodeTotals[incomeNodeKey].BALANCE : 0) + (cogsNodeKey ? nodeTotals[cogsNodeKey].BALANCE : 0),
                        };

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
                                    const nodeSubtotal = Object.values(groups)
                                        .flat()
                                        .reduce(
                                            (acc, r) => ({
                                                DEBIT: acc.DEBIT + (r.DEBIT || 0),
                                                CREDIT: acc.CREDIT + (r.CREDIT || 0),
                                                BALANCE: acc.BALANCE + (r.BALANCE || 0),
                                            }),
                                            { DEBIT: 0, CREDIT: 0, BALANCE: 0 }
                                        );

                                    return (
                                        <React.Fragment key={nodeIndex}>
                                            {/* NODE HEADER */}
                                            <tr
                                                className="bg-blue-200 cursor-pointer hover:bg-blue-300"
                                                onClick={() =>
                                                    setExpandedNodes((prev) => ({ ...prev, [node]: !prev[node] }))
                                                }
                                            >
                                                <td
                                                    colSpan={
                                                        selected_mode_table_structure?.find(
                                                            (item) =>
                                                                item.mode_table_name ===
                                                                parentDetails.mode_list_array.find((m) => m.is_selected)
                                                                    ?.mode_name
                                                        )?.mode_table_columns.filter((col) => col.column_key_from_api !== "NODE" && col.column_key_from_api !== "GROUP CODE").length
                                                    }
                                                    className="px-4 py-2 font-bold text-gray-900"
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <span
                                                            className={`transition-transform ${expandedNodes[node] ? "rotate-90" : ""}`}
                                                        >
                                                            ▶
                                                        </span>
                                                        {node.replace(/^[0-9.]+\s*/, '')}
                                                    </div>
                                                </td>
                                            </tr>

                                            {/* GROUPS UNDER NODE */}
                                            {expandedNodes[node] &&
                                                Object.entries(groups).map(([groupCode, rows], groupIndex) => {
                                                    const groupSubtotal = rows.reduce(
                                                        (acc, r) => ({
                                                            DEBIT: acc.DEBIT + (r.DEBIT || 0),
                                                            CREDIT: acc.CREDIT + (r.CREDIT || 0),
                                                            BALANCE: acc.BALANCE + (r.BALANCE || 0),
                                                        }),
                                                        { DEBIT: 0, CREDIT: 0, BALANCE: 0 }
                                                    );

                                                    return (
                                                        <React.Fragment key={groupIndex}>
                                                            {/* GROUP HEADER */}
                                                            <tr
                                                                className="bg-blue-100 cursor-pointer hover:bg-blue-200"
                                                                onClick={() =>
                                                                    setExpandedGroups((prev) => ({
                                                                        ...prev,
                                                                        [`${node}_${groupCode}`]: !prev[`${node}_${groupCode}`],
                                                                    }))
                                                                }
                                                            >
                                                                <td
                                                                    colSpan={
                                                                        selected_mode_table_structure
                                                                            .find(
                                                                                (item) =>
                                                                                    item.mode_table_name ===
                                                                                    parentDetails.mode_list_array.find(
                                                                                        (m) => m.is_selected
                                                                                    )?.mode_name
                                                                            )
                                                                            ?.mode_table_columns.filter(
                                                                                (col) => col.column_key_from_api !== "NODE"
                                                                            ).length
                                                                    }
                                                                    className="px-4 py-2 font-semibold text-gray-800 flex items-center gap-2"
                                                                >
                                                                    <span
                                                                        className={`transition-transform ${expandedGroups[`${node}_${groupCode}`] ? "rotate-90" : ""
                                                                            }`}
                                                                    >
                                                                        ▶
                                                                    </span>
                                                                    GROUP CODE: {groupCode}
                                                                </td>
                                                            </tr>

                                                            {/* ACCOUNTS UNDER GROUP */}
                                                            {expandedGroups[`${node}_${groupCode}`] &&
                                                                rows.map((row, i) => (
                                                                    <tr key={i} className="hover:bg-gray-50">
                                                                        {selected_mode_table_structure
                                                                            .find(
                                                                                (item) =>
                                                                                    item.mode_table_name ===
                                                                                    parentDetails.mode_list_array.find(
                                                                                        (m) => m.is_selected
                                                                                    )?.mode_name
                                                                            )
                                                                            ?.mode_table_columns
                                                                            .filter((col) => col.column_key_from_api !== "NODE" && col.column_key_from_api !== "GROUP CODE")
                                                                            .map((col, ci) => (
                                                                                <td
                                                                                    key={ci}
                                                                                    className={`px-4 py-2 ${["DEBIT", "CREDIT", "BALANCE"].includes(
                                                                                        col.column_key_from_api
                                                                                    )
                                                                                        ? "text-right"
                                                                                        : "text-left"
                                                                                        }`}
                                                                                >
                                                                                    {row[col.column_key_from_api]}
                                                                                </td>
                                                                            ))}
                                                                    </tr>
                                                                ))}

                                                            {/* GROUP SUBTOTAL */}
                                                            {expandedGroups[groupCode] && (
                                                                <tr className="bg-gray-100 font-medium">
                                                                    <td colSpan="2" className="px-4 py-2 italic">
                                                                        Subtotal:
                                                                    </td>
                                                                    <td className="px-4 py-2 text-right text-blue-700">
                                                                        {groupSubtotal.DEBIT.toFixed(2)}
                                                                    </td>
                                                                    <td className="px-4 py-2 text-right text-blue-700">
                                                                        {groupSubtotal.CREDIT.toFixed(2)}
                                                                    </td>
                                                                    <td className="px-4 py-2 text-right text-blue-700">
                                                                        {groupSubtotal.BALANCE.toFixed(2)}
                                                                    </td>
                                                                </tr>
                                                            )}
                                                        </React.Fragment>
                                                    );
                                                })}

                                            {/* NODE SUBTOTAL */}
                                            {expandedNodes[node] && (
                                                <tr className="bg-gray-200 font-semibold border-t">
                                                    <td colSpan="2" className="px-4 py-2 italic">
                                                        {node.replace(/^[0-9.]+\s*/, '')} Total:
                                                    </td>
                                                    <td className="text-right text-indigo-700">
                                                        {nodeSubtotal.DEBIT.toFixed(2)}
                                                    </td>
                                                    <td className="text-right text-indigo-700">
                                                        {nodeSubtotal.CREDIT.toFixed(2)}
                                                    </td>
                                                    <td className="text-right text-indigo-700">
                                                        {nodeSubtotal.BALANCE.toFixed(2)}
                                                    </td>
                                                </tr>
                                            )}

                                            {/* GROSS PROFIT / LOSS ROW */}
                                            {(node === (cogsNodeKey || incomeNodeKey)) && (
                                                <tr className={`${grossProfit.BALANCE < 0 ? 'bg-green-100 border-green-300' : 'bg-red-100 border-red-300'} font-bold border-t border-b`}>
                                                    {selected_mode_table_structure
                                                        ?.find(
                                                            (item) =>
                                                                item.mode_table_name ===
                                                                parentDetails.mode_list_array.find((m) => m.is_selected)
                                                                    ?.mode_name
                                                        )
                                                        ?.mode_table_columns.filter((col) => col.column_key_from_api !== "NODE" && col.column_key_from_api !== "GROUP CODE")
                                                        .map((col, ci, arr) => {
                                                            const isBalance = col.column_key_from_api === "BALANCE";
                                                            const balanceIndex = arr.findIndex(c => c.column_key_from_api === "BALANCE");
                                                            const textIndex = balanceIndex > 0 ? balanceIndex - 1 : 0;

                                                            if (ci === textIndex) {
                                                                return (
                                                                    <td key={ci} className={`px-4 py-3 font-bold text-right ${grossProfit.BALANCE < 0 ? 'text-green-900 border-green-300' : 'text-red-900 border-red-300'} border-t`}>
                                                                        {grossProfit.BALANCE < 0 ? 'Gross Profit' : 'Gross Loss'}
                                                                    </td>
                                                                );
                                                            }
                                                            if (isBalance) {
                                                                return (
                                                                    <td key={ci} className={`px-4 py-3 font-bold ${grossProfit.BALANCE < 0 ? 'text-green-900 border-green-300' : 'text-red-900 border-red-300'} text-right border-t`}>
                                                                        {Math.abs(grossProfit.BALANCE).toFixed(2)}
                                                                    </td>
                                                                );
                                                            }
                                                            return <td key={ci} className={`px-4 py-3 border-t ${grossProfit.BALANCE < 0 ? 'border-green-300' : 'border-red-300'}`}></td>;
                                                        })}
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    );
                                })}

                                {/* DEBUG INFO IF NOT FOUND */}
                                {/* {!cogsNodeKey && (
                                    <tr className="bg-red-50">
                                        <td colSpan="10" className="px-4 py-2 text-red-600 text-xs font-mono">
                                            Debug: COGS node not identified. Available nodes: {Object.keys(nodeTotals).map(k => `"${k}"`).join(", ")}
                                        </td>
                                    </tr>
                                )} */}

                                {/* GRAND TOTAL */}
                                <tr className={`font-bold border-t-2 ${grandTotal.BALANCE < 0 ? 'bg-green-200' : 'bg-red-200'}`}>
                                    {selected_mode_table_structure
                                        ?.find(
                                            (item) =>
                                                item.mode_table_name ===
                                                parentDetails.mode_list_array.find((m) => m.is_selected)
                                                    ?.mode_name
                                        )
                                        ?.mode_table_columns.filter((col) => col.column_key_from_api !== "NODE" && col.column_key_from_api !== "GROUP CODE")
                                        .map((col, ci, arr) => {
                                            const isBalance = col.column_key_from_api === "BALANCE";
                                            const balanceIndex = arr.findIndex(c => c.column_key_from_api === "BALANCE");
                                            const textIndex = balanceIndex > 0 ? balanceIndex - 1 : 0;

                                            if (ci === textIndex) {
                                                return (
                                                    <td key={ci} className="px-4 py-3 text-right">
                                                        {grandTotal.BALANCE < 0 ? 'Net Profit' : 'Net Loss'}
                                                    </td>
                                                );
                                            }
                                            if (isBalance) {
                                                return (
                                                    <td key={ci} className={`px-4 py-3 text-right ${grandTotal.BALANCE < 0 ? 'text-green-800' : 'text-red-800'}`}>
                                                        {Math.abs(grandTotal.BALANCE).toFixed(2)}
                                                    </td>
                                                );
                                            }
                                            return <td key={ci} className="px-4 py-3"></td>;
                                        })}
                                </tr>
                            </>
                        );

                    })()}
                </tbody>






            </table>
        </div>
    )
}

export default ProfitLossDetailedNew