import React from "react";

function ProfitLossMonthGroup({ datagetTrialBalanceReport }) {
  // Make sure data is always an array
  const data = Array.isArray(datagetTrialBalanceReport)
    ? datagetTrialBalanceReport
    : datagetTrialBalanceReport
    ? [datagetTrialBalanceReport]
    : [];

  // If still empty, show message
  if (!data.length) {
    return (
      <div className="p-6 text-center text-gray-500 bg-white rounded-lg shadow">
        No data available
      </div>
    );
  }

  // Extract columns dynamically
  const columns = Object.keys(data[0] || {});

  return (
    <div className="bg-white shadow rounded-lg p-6 mt-6 overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((col, index) => (
              <th
                key={index}
                className={`px-4 py-2 font-medium text-gray-700 ${
                  typeof data[0][col] === "number"
                    ? "text-right"
                    : "text-left"
                }`}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {data.map((row, i) => (
            <tr key={i} className="hover:bg-gray-50">
              {columns.map((col, j) => (
                <td
                  key={j}
                  className={`px-4 py-2 ${
                    typeof row[col] === "number"
                      ? "text-right"
                      : "text-left"
                  }`}
                >
                  {row[col] !== null && row[col] !== undefined
                    ? row[col]
                    : "-"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ProfitLossMonthGroup;
