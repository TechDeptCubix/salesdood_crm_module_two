import React, { useMemo } from "react";
import { DollarSign, TrendingDown, TrendingUp, BarChart3 } from "lucide-react";

const MaintenanceCostSummary = ({ requests = [] }) => {
  const costData = useMemo(() => {
    const totalEstimated = requests.reduce(
      (sum, r) => sum + parseFloat(r.EstimatedCost || 0),
      0
    );
    const totalActual = requests.reduce(
      (sum, r) => sum + parseFloat(r.ActualCost || 0),
      0
    );
    const variance = totalEstimated - totalActual;
    const variancePercent =
      totalEstimated > 0 ? ((variance / totalEstimated) * 100).toFixed(1) : 0;

    const byCategory = {};
    requests.forEach((r) => {
      const cat = r.Category || "General";
      if (!byCategory[cat]) byCategory[cat] = { estimated: 0, actual: 0, count: 0 };
      byCategory[cat].estimated += parseFloat(r.EstimatedCost || 0);
      byCategory[cat].actual += parseFloat(r.ActualCost || 0);
      byCategory[cat].count += 1;
    });

    const sortedCategories = Object.entries(byCategory)
      .sort(([, a], [, b]) => b.actual - a.actual)
      .slice(0, 5);

    return {
      totalEstimated,
      totalActual,
      variance,
      variancePercent,
      sortedCategories,
      maxActual: sortedCategories.length > 0 ? sortedCategories[0][1].actual : 1,
    };
  }, [requests]);

  const formatCurrency = (val) =>
    `AED ${Number(val || 0).toLocaleString("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })}`;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-5">
      <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
        <BarChart3 size={16} className="text-indigo-600" />
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
          Cost Summary
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-4 border border-slate-200">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign size={14} className="text-slate-500" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Estimated
            </span>
          </div>
          <p className="text-xl font-bold text-slate-800">
            {formatCurrency(costData.totalEstimated)}
          </p>
        </div>
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign size={14} className="text-blue-500" />
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              Actual
            </span>
          </div>
          <p className="text-xl font-bold text-blue-700">
            {formatCurrency(costData.totalActual)}
          </p>
        </div>
        <div
          className={`rounded-xl p-4 border ${
            costData.variance >= 0
              ? "bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-200"
              : "bg-gradient-to-br from-red-50 to-rose-50 border-red-200"
          }`}
        >
          <div className="flex items-center gap-2 mb-2">
            {costData.variance >= 0 ? (
              <TrendingDown size={14} className="text-emerald-500" />
            ) : (
              <TrendingUp size={14} className="text-red-500" />
            )}
            <span
              className={`text-xs font-bold uppercase tracking-wider ${
                costData.variance >= 0 ? "text-emerald-600" : "text-red-600"
              }`}
            >
              Variance
            </span>
          </div>
          <p
            className={`text-xl font-bold ${
              costData.variance >= 0 ? "text-emerald-700" : "text-red-700"
            }`}
          >
            {costData.variance >= 0 ? "-" : "+"}
            {formatCurrency(Math.abs(costData.variance))}
          </p>
          <p
            className={`text-xs mt-1 font-semibold ${
              costData.variance >= 0 ? "text-emerald-600" : "text-red-600"
            }`}
          >
            {costData.variance >= 0 ? "Under" : "Over"} budget by{" "}
            {Math.abs(costData.variancePercent)}%
          </p>
        </div>
      </div>

      {costData.sortedCategories.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Top Categories by Cost
          </h4>
          {costData.sortedCategories.map(([category, data]) => {
            const widthPercent =
              costData.maxActual > 0
                ? (data.actual / costData.maxActual) * 100
                : 0;
            return (
              <div key={category} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    {category}
                    <span className="text-slate-400 ml-1.5">
                      ({data.count})
                    </span>
                  </span>
                  <span className="text-xs font-bold text-slate-600">
                    {formatCurrency(data.actual)}
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-blue-500 rounded-full transition-all duration-500"
                    style={{ width: `${widthPercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MaintenanceCostSummary;
