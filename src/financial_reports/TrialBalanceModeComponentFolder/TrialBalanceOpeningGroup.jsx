import React, { useEffect, useState } from "react";

function TrialBalanceOpeningGroup(props) {
    
    const {datagetTrialBalanceReport, parentDetails,selected_mode_table_structure} = props
    const [expandedNodes, setExpandedNodes] = useState({});
    const [expandedGroups, setExpandedGroups] = useState({});

    
    useEffect(() => {
        if (datagetTrialBalanceReport && datagetTrialBalanceReport.length > 0) {
            // Expand all unique NODEs by default
            const allExpandedNodes = Object.fromEntries(
                [...new Set(datagetTrialBalanceReport.map((d) => d.NODE))].map((node) => [node, true])
            );
    
            setExpandedNodes(allExpandedNodes);
        }
    }, [datagetTrialBalanceReport]);

    return (
        < div className="bg-white shadow rounded-lg p-6 mt-6 overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                    <tr>


                        {
                            selected_mode_table_structure.filter((item) => item.mode_table_name === parentDetails.mode_list_array.filter((item) => item.is_selected)[0].mode_name)[0].mode_table_columns.filter((col) => col.column_key_from_api !== "NODE").map((item,i) => {
                                return (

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

                        // Calculate grand total for all rows
                        const grandTotal = datagetTrialBalanceReport.reduce(
                            (acc, r) => ({
                                DEBIT: acc.DEBIT + (r.DEBIT || 0),
                                CREDIT: acc.CREDIT + (r.CREDIT || 0),
                                BALANCE: acc.BALANCE + (r.BALANCE || 0),
                            }),
                            { DEBIT: 0, CREDIT: 0, BALANCE: 0 }
                        );

                        return (
                            <>
                                {Object.entries(
                                    datagetTrialBalanceReport.reduce((acc, row) => {
                                        if (!acc[row.NODE]) acc[row.NODE] = [];
                                        acc[row.NODE].push(row);
                                        return acc;
                                    }, {})
                                ).map(([node, rows], nodeIndex) => {
                                    const nodeSubtotal = rows.reduce(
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
                                                        selected_mode_table_structure
                                                            .find(
                                                                (item) =>
                                                                    item.mode_table_name ===
                                                                    parentDetails.mode_list_array.find((m) => m.is_selected)
                                                                        ?.mode_name
                                                            )
                                                            ?.mode_table_columns.filter(
                                                                (col) => col.column_key_from_api !== "NODE"
                                                            ).length
                                                    }
                                                    className="px-4 py-2 font-bold text-gray-900 flex items-center gap-2"
                                                >
                                                    <span
                                                        className={`transition-transform ${expandedNodes[node] ? "rotate-90" : ""
                                                            }`}
                                                    >
                                                        ▶
                                                    </span>
                                                    {node}
                                                </td>
                                            </tr>

                                            {/* ROWS UNDER NODE */}
                                            {expandedNodes[node] &&
                                                rows.map((row, i) => (
                                                    <tr key={i} className="hover:bg-gray-50">
                                                        {selected_mode_table_structure
                                                            .find(
                                                                (item) =>
                                                                    item.mode_table_name ===
                                                                    parentDetails.mode_list_array.find((m) => m.is_selected)
                                                                        ?.mode_name
                                                            )
                                                            ?.mode_table_columns
                                                            .filter((col) => col.column_key_from_api !== "NODE")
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

                                            {/* NODE SUBTOTAL */}
                                            {expandedNodes[node] && (
                                                <tr className="bg-gray-200 font-semibold border-t">
                                                    <td colSpan="2" className="px-4 py-2 italic">
                                                        Node Total:
                                                    </td>
                                                    <td className="px-4 py-2 text-right text-indigo-700">
                                                        {nodeSubtotal.DEBIT.toFixed(2)}
                                                    </td>
                                                    <td className="px-4 py-2 text-right text-indigo-700">
                                                        {nodeSubtotal.CREDIT.toFixed(2)}
                                                    </td>
                                                    <td className="px-4 py-2 text-right text-indigo-700">
                                                        {nodeSubtotal.BALANCE.toFixed(2)}
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    );
                                })}

                                {/* GRAND TOTAL */}
                                <tr className="bg-gray-300 font-bold border-t-2">
                                    <td colSpan="2" className="px-4 py-2">
                                        Grand Total:
                                    </td>
                                    <td className="px-4 py-2 text-right text-red-700">{grandTotal.DEBIT.toFixed(2)}</td>
                                    <td className="px-4 py-2 text-right text-red-700">{grandTotal.CREDIT.toFixed(2)}</td>
                                    <td className="px-4 py-2 text-right text-red-700">{grandTotal.BALANCE.toFixed(2)}</td>
                                </tr>
                            </>
                        );

                    })()}
                </tbody>






            </table>
        </div>
    )
}

export default TrialBalanceOpeningGroup