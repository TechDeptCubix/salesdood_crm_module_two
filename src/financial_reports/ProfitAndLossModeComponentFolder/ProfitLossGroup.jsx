import React, { useEffect, useState, useMemo } from "react";

function ProfitLossGroup(props) {

    let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
        ? JSON.parse(localStorage.getItem("apiPaths"))
        : "-";

    const {
        datagetTrialBalanceReport,
        parentDetails,
        selected_mode_table_structure,
    } = props;

    const [expandedNodes, setExpandedNodes] = useState({});

    useEffect(() => {
        if (datagetTrialBalanceReport) {
            const allExpanded = Object.fromEntries(
                datagetTrialBalanceReport.map((d) => [d.NODE, true]),
            );
            setExpandedNodes(allExpanded);
        }
    }, [datagetTrialBalanceReport]);

    // Filter visible columns (exclude NODE)
    const visibleColumns = useMemo(() => {
        const selectedModeName = parentDetails?.mode_list_array?.find((item) => item.is_selected)?.mode_name;
        return selected_mode_table_structure?.find(
            (item) => item.mode_table_name === selectedModeName
        )?.mode_table_columns?.filter((col) => col.column_key_from_api !== "NODE") || [];
    }, [parentDetails, selected_mode_table_structure]);

    // colSpan calculation for label placement
    const labelColSpan = useMemo(() => {
        const debitIndex = visibleColumns.findIndex((col) => col.column_key_from_api === "DEBIT");
        return debitIndex > 0 ? debitIndex : 1;
    }, [visibleColumns]);

    // Column just before DEBIT — used for the Gross / Net label cells
    const labelColIndex = useMemo(() => {
        const debitIndex = visibleColumns.findIndex((col) => col.column_key_from_api === "DEBIT");
        return debitIndex > 0 ? debitIndex - 1 : 0;
    }, [visibleColumns]);

    // Net position of a row: positive = debit, negative = credit
    const netOf = (r) => (r.DEBIT || 0) - (r.CREDIT || 0);

    return (
        <div className="min-h-screen bg-gray-200 py-10 px-4">
            <div className="max-w-4xl mx-auto bg-white shadow-xl rounded-none border border-gray-300 px-4 pt-4 pb-6  overflow-x-auto">

                {/* Header Title Banner */}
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

                <table className="min-w-full divide-y divide-gray-200 text-sm mt-3">
                    <thead className="border-b-2 border-gray-900">
                        <tr>
                            {visibleColumns.map((item, i) => (
                                <th
                                    key={i}
                                    className={`px-4 py-2 text-xs font-bold text-gray-900 uppercase tracking-wider ${["DEBIT", "CREDIT"].includes(item.column_key_from_api)
                                            ? "text-right"
                                            : "text-left"
                                        }`}
                                >
                                    {item.column_name}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                        {(() => {
                            if (!datagetTrialBalanceReport) return null;

                            // Grand total (net: positive = debit / loss, negative = credit / profit)
                            const grandTotal = datagetTrialBalanceReport.reduce(
                                (acc, r) => ({
                                    DEBIT: acc.DEBIT + (r.DEBIT || 0),
                                    CREDIT: acc.CREDIT + (r.CREDIT || 0),
                                    NET: acc.NET + netOf(r),
                                }),
                                { DEBIT: 0, CREDIT: 0, NET: 0 }
                            );

                            // Precompute node subtotals for Gross Profit
                            const nodeTotals = datagetTrialBalanceReport.reduce((acc, row) => {
                                if (!acc[row.NODE]) {
                                    acc[row.NODE] = { DEBIT: 0, CREDIT: 0, NET: 0 };
                                }
                                acc[row.NODE].DEBIT += (row.DEBIT || 0);
                                acc[row.NODE].CREDIT += (row.CREDIT || 0);
                                acc[row.NODE].NET += netOf(row);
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

                            // Negative = profit (credit side), positive = loss (debit side)
                            const grossNet =
                                (incomeNodeKey ? nodeTotals[incomeNodeKey].NET : 0) +
                                (cogsNodeKey ? nodeTotals[cogsNodeKey].NET : 0);
                            const isGrossProfit = grossNet < 0;

                            const isNetProfit = grandTotal.NET < 0;

                            return (
                                <>
                                    {Object.entries(
                                        datagetTrialBalanceReport.reduce((acc, row) => {
                                            if (!acc[row.NODE]) acc[row.NODE] = [];
                                            acc[row.NODE].push(row);
                                            return acc;
                                        }, {}),
                                    ).map(([node, rows], nodeIndex) => {
                                        const nodeSubtotal = rows.reduce(
                                            (acc, r) => ({
                                                DEBIT: acc.DEBIT + (r.DEBIT || 0),
                                                CREDIT: acc.CREDIT + (r.CREDIT || 0),
                                            }),
                                            { DEBIT: 0, CREDIT: 0 },
                                        );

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
                                                        <span className={`transition-transform duration-200 ${expandedNodes[node] ? "rotate-90" : ""}`}>
                                                            ▶
                                                        </span>
                                                        {node.replace(/^[0-9.]+\s*/, '')}
                                                    </td>
                                                </tr>

                                                {/* ROWS UNDER NODE */}
                                                {expandedNodes[node] &&
                                                    rows.map((row, i) => (
                                                        <tr key={i} className="hover:bg-gray-50">
                                                            {visibleColumns.map((col, ci) => {
                                                                const key = col.column_key_from_api;
                                                                return (
                                                                    <td
                                                                        key={ci}
                                                                        className={`px-4 py-1.5 text-sm ${["DEBIT", "CREDIT"].includes(key)
                                                                                ? "text-right tabular-nums font-mono"
                                                                                : "text-left text-gray-700"
                                                                            }`}
                                                                    >
                                                                        {row[key]}
                                                                    </td>
                                                                );
                                                            })}
                                                        </tr>
                                                    ))}

                                                {/* NODE SUBTOTAL */}
                                                {expandedNodes[node] && (
                                                    <tr className="border-t border-dashed border-gray-300 font-medium text-xs">
                                                        <td colSpan={labelColSpan} className="px-4 py-1.5 italic text-gray-500">
                                                            {node.replace(/^[0-9.]+\s*/, '')} Total:
                                                        </td>
                                                        <td className="px-4 py-1.5 text-right tabular-nums font-mono text-blue-700">
                                                            {nodeSubtotal.DEBIT.toFixed(2)}
                                                        </td>
                                                        <td className="px-4 py-1.5 text-right tabular-nums font-mono text-blue-700">
                                                            {nodeSubtotal.CREDIT.toFixed(2)}
                                                        </td>
                                                    </tr>
                                                )}

                                                {/* GROSS PROFIT / LOSS ROW */}
                                                {/* {(node === (cogsNodeKey || incomeNodeKey)) && (
                                                    <tr className={`${isGrossProfit ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'} font-bold border-t border-b`}>
                                                        {visibleColumns.map((col, ci) => {
                                                            const key = col.column_key_from_api;
                                                            const colorClass = isGrossProfit ? 'text-green-900' : 'text-red-900';

                                                            if (ci === labelColIndex) {
                                                                return (
                                                                    <td key={ci} className={`px-4 py-2 font-bold text-right text-xs uppercase tracking-wide ${colorClass}`}>
                                                                        {isGrossProfit ? 'Gross Profit' : 'Gross Loss'}
                                                                    </td>
                                                                );
                                                            }
                                                            // Loss sits in the DEBIT column, profit in the CREDIT column
                                                            if ((key === "DEBIT" && !isGrossProfit) || (key === "CREDIT" && isGrossProfit)) {
                                                                return (
                                                                    <td key={ci} className={`px-4 py-2 font-bold tabular-nums font-mono text-right text-xs ${colorClass}`}>
                                                                        {Math.abs(grossNet).toFixed(2)}
                                                                    </td>
                                                                );
                                                            }
                                                            return <td key={ci} className="px-4 py-2"></td>;
                                                        })}
                                                    </tr>
                                                )} */}
                                            </React.Fragment>
                                        );
                                    })}

                                    {/* GRAND TOTAL / NET PROFIT OR LOSS */}
                                    <tr className="font-bold text-sm" style={{ borderTop: "3px double #111827" }}>
                                        {visibleColumns.map((col, ci) => {
                                            const key = col.column_key_from_api;

                                            if (ci === labelColIndex) {
                                                return (
                                                    <td key={ci} className="px-4 py-3 text-right text-gray-900 uppercase tracking-wide text-xs">
                                                        {isNetProfit ? 'Net Profit' : 'Net Loss'}
                                                    </td>
                                                );
                                            }
                                            // Loss sits in the DEBIT column, profit in the CREDIT column
                                            if ((key === "DEBIT" && !isNetProfit) || (key === "CREDIT" && isNetProfit)) {
                                                return (
                                                    <td key={ci} className={`px-4 py-3 text-right tabular-nums font-mono ${isNetProfit ? 'text-blue-700' : 'text-blue-700'}`}>
                                                        {Math.abs(grandTotal.NET).toFixed(2)}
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

                {/* Report Footer */}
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
    );
}

export default ProfitLossGroup;