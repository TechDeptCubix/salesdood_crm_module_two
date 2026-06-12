import React, { useEffect, useState } from "react";

function TrialBalanceYTD(props) {
  const { datagetTrialBalanceReport, parentDetails, selected_mode_table_structure } = props;
  const [expandedNodes, setExpandedNodes] = useState({});
  const [expandedGroups, setExpandedGroups] = useState({});

  // ✅ Expand all nodes and groups by default
  useEffect(() => {
    if (datagetTrialBalanceReport && datagetTrialBalanceReport.length > 0) {
      const allExpandedNodes = {};
      const allExpandedGroups = {};

      datagetTrialBalanceReport.forEach((row) => {
        allExpandedNodes[row.NODE] = true;
        const groupKey = `${row.NODE}_${row["GROUP CODE"]}`;
        allExpandedGroups[groupKey] = true;
      });

      setExpandedNodes(allExpandedNodes);
      setExpandedGroups(allExpandedGroups);
    }
  }, [datagetTrialBalanceReport]);

  return (
    <div className="bg-white shadow rounded-lg p-6 mt-6 overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            {selected_mode_table_structure
              .filter(
                (item) =>
                  item.mode_table_name ===
                  parentDetails.mode_list_array.filter((item) => item.is_selected)[0].mode_name
              )[0]
              .mode_table_columns
              .filter(
                (col) =>
                  col.column_key_from_api !== "NODE" &&
                  col.column_key_from_api !== "GROUP CODE" // 🔥 don't show group code as a column
              )
              .map((item, i) => (
                <th
                  key={i}
                  className={`px-4 py-2 font-medium text-gray-700 ${
                    ["OPENDr","OPENCr", "DEBIT", "CREDIT", "BALANCE"].includes(item.column_key_from_api)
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
            // ✅ Grand Total
            const grandTotal = datagetTrialBalanceReport.reduce(
              (acc, r) => ({
                OPENDr: acc.OPENDr + (r.OPENDr || 0),
                OPENCr: acc.OPENCr + (r.OPENCr || 0),
                DEBIT: acc.DEBIT + (r.DEBIT || 0),
                CREDIT: acc.CREDIT + (r.CREDIT || 0),
                BALANCE: acc.BALANCE + (r.BALANCE || 0),
              }),
              { OPENDr: 0, OPENCr: 0, DEBIT: 0, CREDIT: 0, BALANCE: 0 }
            );

            // ✅ Group data by NODE → GROUP CODE
            const groupedData = datagetTrialBalanceReport.reduce((acc, row) => {
              if (!acc[row.NODE]) acc[row.NODE] = {};
              if (!acc[row.NODE][row["GROUP CODE"]]) acc[row.NODE][row["GROUP CODE"]] = [];
              acc[row.NODE][row["GROUP CODE"]].push(row);
              return acc;
            }, {});

            return (
              <>
                {Object.entries(groupedData).map(([node, groups], nodeIndex) => {
                  const nodeSubtotal = Object.values(groups)
                    .flat()
                    .reduce(
                      (acc, r) => ({
                        OPENDr: acc.OPENDr + (r.OPENDr || 0),
                        OPENCr: acc.OPENCr + (r.OPENCr || 0),
                        DEBIT: acc.DEBIT + (r.DEBIT || 0),
                        CREDIT: acc.CREDIT + (r.CREDIT || 0),
                        BALANCE: acc.BALANCE + (r.BALANCE || 0),
                      }),
                      {OPENDr: 0, OPENCr: 0,  DEBIT: 0, CREDIT: 0, BALANCE: 0 }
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
                                (col) =>
                                  col.column_key_from_api !== "NODE" &&
                                  col.column_key_from_api !== "GROUP CODE"
                              ).length
                          }
                          className="px-4 py-2 font-bold text-gray-900 flex items-center gap-2"
                        >
                          <span
                            className={`transition-transform ${
                              expandedNodes[node] ? "rotate-90" : ""
                            }`}
                          >
                            ▶
                          </span>
                          {node}
                        </td>
                      </tr>

                      {/* GROUPS UNDER NODE */}
                      {expandedNodes[node] &&
                        Object.entries(groups).map(([groupCode, rows], groupIndex) => {
                          const groupKey = `${node}_${groupCode}`;

                          const groupSubtotal = rows.reduce(
                            (acc, r) => ({
                              OPENDr: acc.OPENDr + (r.OPENDr || 0),
                              OPENCr: acc.OPENCr + (r.OPENCr || 0),
                              DEBIT: acc.DEBIT + (r.DEBIT || 0),
                              CREDIT: acc.CREDIT + (r.CREDIT || 0),
                              BALANCE: acc.BALANCE + (r.BALANCE || 0),
                            }),
                            {OPENDr: 0, OPENCr: 0,  DEBIT: 0, CREDIT: 0, BALANCE: 0 }
                          );

                          return (
                            <React.Fragment key={groupIndex}>
                              {/* GROUP HEADER */}
                              <tr
                                className="bg-blue-100 cursor-pointer hover:bg-blue-200"
                                onClick={() =>
                                  setExpandedGroups((prev) => ({
                                    ...prev,
                                    [groupKey]: !prev[groupKey],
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
                                        (col) =>
                                          col.column_key_from_api !== "NODE" &&
                                          col.column_key_from_api !== "GROUP CODE"
                                      ).length
                                  }
                                  className="px-4 py-2 font-semibold text-gray-800 flex items-center gap-2"
                                >
                                  <span
                                    className={`transition-transform ${
                                      expandedGroups[groupKey] ? "rotate-90" : ""
                                    }`}
                                  >
                                    ▶
                                  </span>
                                  {groupCode}
                                </td>
                              </tr>

                              {/* ROWS UNDER GROUP */}
                              {expandedGroups[groupKey] &&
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
                                      .filter(
                                        (col) =>
                                          col.column_key_from_api !== "NODE" &&
                                          col.column_key_from_api !== "GROUP CODE"
                                      )
                                      .map((col, ci) => (
                                        <td
                                          key={ci}
                                          className={`px-4 py-2 ${
                                            ["OPENDr","OPENCr", "DEBIT", "CREDIT", "BALANCE"].includes(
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
                              {expandedGroups[groupKey] && (
                                <tr className="bg-gray-100 font-medium">
                                  <td colSpan="2" className="px-4 py-2 italic">
                                    Subtotal:
                                  </td>
                                  <td className="px-4 py-2 text-right text-blue-700">{groupSubtotal.OPENDr.toFixed(2)}</td>
                                  <td className="px-4 py-2 text-right text-blue-700">{groupSubtotal.OPENCr.toFixed(2)}</td>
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
                            Node Total:
                          </td>
                          <td className="px-4 py-2 text-right text-indigo-700">{nodeSubtotal.OPENDr.toFixed(2)}</td>
                          <td className="px-4 py-2 text-right text-indigo-700">{nodeSubtotal.OPENCr.toFixed(2)}</td>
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
                  <td className="px-4 py-2 text-right text-red-700">{grandTotal.OPENDr.toFixed(2)}</td>
                  <td className="px-4 py-2 text-right text-red-700">{grandTotal.OPENCr.toFixed(2)}</td>
                  <td className="px-4 py-2 text-right text-red-700">
                    {grandTotal.DEBIT.toFixed(2)}
                  </td>
                  <td className="px-4 py-2 text-right text-red-700">
                    {grandTotal.CREDIT.toFixed(2)}
                  </td>
                  <td className="px-4 py-2 text-right text-red-700">
                    {grandTotal.BALANCE.toFixed(2)}
                  </td>
                </tr>
              </>
            );
          })()}
        </tbody>
      </table>
    </div>
  );
}

export default TrialBalanceYTD;
