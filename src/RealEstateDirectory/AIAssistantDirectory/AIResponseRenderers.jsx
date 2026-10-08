import React from "react";
import {
  CONTRACT_EXPIRY_DATA,
  OVERDUE_RENT_DATA,
  MAINTENANCE_COST_DATA,
  MAINTENANCE_INCREASE_DATA,
  PORTFOLIO_SUMMARY,
} from "./dummyData";
import AISummaryCards from "./AISummaryCards";
import AISourceReference from "./AISourceReference";

const ResponseContracts = () => {
  const displayed = CONTRACT_EXPIRY_DATA.slice(0, 4);
  const remaining = CONTRACT_EXPIRY_DATA.length - displayed.length;
  const totalRent = CONTRACT_EXPIRY_DATA.reduce((s, c) => s + c.monthlyRent, 0);

  return (
    <div className="space-y-4">
      <p className="text-sm font-medium text-slate-700">
        I found <span className="font-bold text-indigo-600">{CONTRACT_EXPIRY_DATA.length} contracts</span> expiring within the next 60 days.
      </p>

      <AISummaryCards
        cards={[
          { value: CONTRACT_EXPIRY_DATA.length, label: "Contracts Expiring" },
          { value: `AED ${(totalRent / 1000).toFixed(0)}K`, label: "Monthly Rental Value" },
        ]}
      />

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="px-3 py-2 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Contract
              </th>
              <th className="px-3 py-2 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Tenant
              </th>
              <th className="px-3 py-2 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Property
              </th>
              <th className="px-3 py-2 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Expiry
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {displayed.map((row, idx) => (
              <tr key={idx}>
                <td className="px-3 py-2 text-sm font-bold text-indigo-600">
                  {row.contract}
                </td>
                <td className="px-3 py-2 text-sm text-slate-700">
                  {row.tenant}
                </td>
                <td className="px-3 py-2 text-sm text-slate-600">
                  {row.property}
                </td>
                <td className="px-3 py-2 text-xs text-slate-500">
                  {row.expiry}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {remaining > 0 && (
        <p className="text-xs font-semibold text-slate-400">
          + {remaining} more contracts
        </p>
      )}

      <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-sm transition-all">
        View Contracts
      </button>

      <AISourceReference />
    </div>
  );
};

const ResponseOverdue = () => {
  const displayed = OVERDUE_RENT_DATA.slice(0, 4);
  const total = OVERDUE_RENT_DATA.reduce((s, r) => s + r.outstanding, 0);

  return (
    <div className="space-y-4">
      <p className="text-sm font-medium text-slate-700">
        I found <span className="font-bold text-indigo-600">{OVERDUE_RENT_DATA.length} tenants</span> with outstanding rent above AED 10,000.
      </p>

      <AISummaryCards
        cards={[
          { value: OVERDUE_RENT_DATA.length, label: "Tenants" },
          { value: `AED ${(total / 1000).toFixed(0)}K`, label: "Total Outstanding" },
        ]}
      />

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="px-3 py-2 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Tenant
              </th>
              <th className="px-3 py-2 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Property
              </th>
              <th className="px-3 py-2 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Outstanding
              </th>
              <th className="px-3 py-2 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Days
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {displayed.map((row, idx) => (
              <tr key={idx}>
                <td className="px-3 py-2 text-sm text-slate-700">
                  {row.tenant}
                </td>
                <td className="px-3 py-2 text-sm text-slate-600">
                  {row.property}
                </td>
                <td className="px-3 py-2 text-sm font-semibold text-red-600">
                  AED {row.outstanding.toLocaleString()}
                </td>
                <td className="px-3 py-2">
                  <span className="text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                    {row.days} days
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-sm transition-all">
        View Receivables
      </button>

      <AISourceReference />
    </div>
  );
};

const ResponseMaintenanceCost = () => {
  const maxCost = MAINTENANCE_COST_DATA[0]?.cost || 1;

  return (
    <div className="space-y-4">
      <p className="text-sm font-medium text-slate-700">
        The highest maintenance costs are concentrated in three buildings.
      </p>

      <div className="space-y-3">
        {MAINTENANCE_COST_DATA.map((item, idx) => (
          <div key={idx} className="bg-slate-50 border border-slate-100 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-slate-700">
                {item.building}
              </span>
              <span className="text-sm font-bold text-slate-800">
                AED {item.cost.toLocaleString()}
              </span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2">
              <div
                className="bg-indigo-500 h-2 rounded-full transition-all"
                style={{ width: `${(item.cost / maxCost) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-sm transition-all">
        View Maintenance
      </button>

      <AISourceReference />
    </div>
  );
};

const ResponseMaintenanceIncrease = () => {
  const d = MAINTENANCE_INCREASE_DATA;
  const maxCat = Math.max(...d.categories.map((c) => c.amount), 1);

  return (
    <div className="space-y-4">
      <p className="text-sm font-medium text-slate-700">
        Maintenance costs increased by{" "}
        <span className="font-bold text-amber-600">{d.percentage}%</span>{" "}
        compared with the previous month.
      </p>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 text-center">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Current Month
          </p>
          <p className="text-lg font-bold text-slate-800 mt-1">
            AED {d.currentMonth.toLocaleString()}
          </p>
        </div>
        <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 text-center">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Previous Month
          </p>
          <p className="text-lg font-bold text-slate-800 mt-1">
            AED {d.previousMonth.toLocaleString()}
          </p>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-center">
          <p className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">
            Increase
          </p>
          <p className="text-lg font-bold text-amber-700 mt-1">
            AED {d.increase.toLocaleString()}
          </p>
        </div>
      </div>

      <div>
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
          Contributing Categories
        </h4>
        <div className="space-y-2">
          {d.categories.map((cat, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <span className="text-xs font-medium text-slate-600 w-24">
                {cat.name}
              </span>
              <div className="flex-1 bg-slate-100 rounded-full h-2">
                <div
                  className="bg-indigo-400 h-2 rounded-full"
                  style={{ width: `${(cat.amount / maxCat) * 100}%` }}
                />
              </div>
              <span className="text-xs font-semibold text-slate-600 w-20 text-right">
                AED {cat.amount.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>

      <AISourceReference />
    </div>
  );
};

const ResponsePortfolio = () => {
  const p = PORTFOLIO_SUMMARY;

  return (
    <div className="space-y-4">
      <p className="text-sm font-medium text-slate-700">
        Here is a summary of your property portfolio.
      </p>

      <AISummaryCards
        cards={[
          { value: p.properties, label: "Properties" },
          { value: p.units, label: "Rental Units" },
          { value: `${p.occupancy}%`, label: "Occupancy" },
          { value: `AED ${p.monthlyRent}`, label: "Monthly Rent" },
        ]}
      />

      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-100 rounded-lg">
          <div className="w-2 h-2 rounded-full bg-amber-400" />
          <div>
            <p className="text-xs font-semibold text-slate-700">
              Contracts Expiring Soon
            </p>
            <p className="text-lg font-bold text-slate-800">
              {p.contractsExpiring}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-100 rounded-lg">
          <div className="w-2 h-2 rounded-full bg-red-400" />
          <div>
            <p className="text-xs font-semibold text-slate-700">
              Receivables Overdue
            </p>
            <p className="text-lg font-bold text-red-600">
              AED {p.receivablesOverdue.toLocaleString()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-100 rounded-lg">
          <div className="w-2 h-2 rounded-full bg-blue-400" />
          <div>
            <p className="text-xs font-semibold text-slate-700">
              Open Maintenance Requests
            </p>
            <p className="text-lg font-bold text-slate-800">
              {p.maintenanceOpen}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-100 rounded-lg">
          <div className="w-2 h-2 rounded-full bg-orange-400" />
          <div>
            <p className="text-xs font-semibold text-slate-700">
              PM Schedules Overdue
            </p>
            <p className="text-lg font-bold text-orange-600">{p.pmOverdue}</p>
          </div>
        </div>
      </div>

      <AISourceReference />
    </div>
  );
};

const ResponseGeneral = () => (
  <div className="space-y-3">
    <p className="text-sm font-medium text-slate-700">
      I can help you with questions about your property portfolio. Try asking
      about:
    </p>
    <ul className="space-y-1.5 text-sm text-slate-600">
      <li className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
        Contract expirations
      </li>
      <li className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
        Overdue rent and receivables
      </li>
      <li className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
        Maintenance costs by building
      </li>
      <li className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
        Portfolio summary
      </li>
    </ul>
    <AISourceReference />
  </div>
);

export const renderAIResponse = (type) => {
  switch (type) {
    case "contracts":
      return <ResponseContracts />;
    case "overdue":
      return <ResponseOverdue />;
    case "maintenance_cost":
      return <ResponseMaintenanceCost />;
    case "maintenance_increase":
      return <ResponseMaintenanceIncrease />;
    case "portfolio":
      return <ResponsePortfolio />;
    default:
      return <ResponseGeneral />;
  }
};
