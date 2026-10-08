import React, { useMemo, useState } from "react";
import dayjs from "dayjs";
import {
  FaUserTie,
  FaCar,
  FaMoneyBillWave,
  FaChartLine,
} from "react-icons/fa";

export default function SalespersonCommissionReport() {
  const [selectedMonth, setSelectedMonth] = useState(
    dayjs().format("YYYY-MM")
  );

  const [data] = useState([
    {
      id: 1,
      advisor: "Ahmed",
      carsBroughtIn: 24,
      totalRevenue: 28500,
      totalProfit: 8200,
      commissionRate: 5,
    },
    {
      id: 2,
      advisor: "Ali",
      carsBroughtIn: 18,
      totalRevenue: 21500,
      totalProfit: 6500,
      commissionRate: 5,
    },
    {
      id: 3,
      advisor: "Faisal",
      carsBroughtIn: 32,
      totalRevenue: 41800,
      totalProfit: 12100,
      commissionRate: 5,
    },
  ]);

  const processedData = useMemo(() => {
    return data.map((item) => ({
      ...item,
      commissionEarned:
        (item.totalProfit * item.commissionRate) / 100,
      avgInvoice:
        item.totalRevenue / item.carsBroughtIn,
    }));
  }, [data]);

  const totals = useMemo(() => {
    return processedData.reduce(
      (acc, item) => {
        acc.cars += item.carsBroughtIn;
        acc.revenue += item.totalRevenue;
        acc.profit += item.totalProfit;
        acc.commission += item.commissionEarned;
        return acc;
      },
      {
        cars: 0,
        revenue: 0,
        profit: 0,
        commission: 0,
      }
    );
  }, [processedData]);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl p-6">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Salesperson Commission Report
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Revenue, profitability and commission tracking.
            </p>
          </div>

          <input
            type="month"
            value={selectedMonth}
            onChange={(e) =>
              setSelectedMonth(e.target.value)
            }
            className="rounded-lg border border-slate-300 px-3 py-2"
          />
        </div>

        {/* KPI Cards */}
        <div className="mb-6 grid gap-4 md:grid-cols-4">
          <StatCard
            title="Cars Brought In"
            value={totals.cars}
            icon={<FaCar />}
          />

          <StatCard
            title="Revenue"
            value={`AED ${totals.revenue.toLocaleString()}`}
            icon={<FaMoneyBillWave />}
          />

          <StatCard
            title="Net Profit"
            value={`AED ${totals.profit.toLocaleString()}`}
            icon={<FaChartLine />}
          />

          <StatCard
            title="Commission"
            value={`AED ${totals.commission.toFixed(0)}`}
            icon={<FaUserTie />}
          />
        </div>

        {/* Top Performer */}
        <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-sm font-medium text-emerald-600">
            Top Performing Advisor
          </p>

          <h3 className="mt-2 text-xl font-semibold">
            {
              processedData.sort(
                (a, b) =>
                  b.totalRevenue - a.totalRevenue
              )[0]?.advisor
            }
          </h3>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-medium text-slate-900">
              Commission Breakdown
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs uppercase text-slate-500">
                    Advisor
                  </th>

                  <th className="px-5 py-3 text-left text-xs uppercase text-slate-500">
                    Cars
                  </th>

                  <th className="px-5 py-3 text-left text-xs uppercase text-slate-500">
                    Revenue
                  </th>

                  <th className="px-5 py-3 text-left text-xs uppercase text-slate-500">
                    Profit
                  </th>

                  <th className="px-5 py-3 text-left text-xs uppercase text-slate-500">
                    Avg Invoice
                  </th>

                  <th className="px-5 py-3 text-left text-xs uppercase text-slate-500">
                    Commission %
                  </th>

                  <th className="px-5 py-3 text-left text-xs uppercase text-slate-500">
                    Commission Earned
                  </th>
                </tr>
              </thead>

              <tbody>
                {processedData.map((item) => (
                  <tr
                    key={item.id}
                    className="border-t hover:bg-slate-50"
                  >
                    <td className="px-5 py-4 font-medium">
                      {item.advisor}
                    </td>

                    <td className="px-5 py-4">
                      {item.carsBroughtIn}
                    </td>

                    <td className="px-5 py-4">
                      AED{" "}
                      {item.totalRevenue.toLocaleString()}
                    </td>

                    <td className="px-5 py-4 text-emerald-600 font-medium">
                      AED{" "}
                      {item.totalProfit.toLocaleString()}
                    </td>

                    <td className="px-5 py-4">
                      AED {item.avgInvoice.toFixed(0)}
                    </td>

                    <td className="px-5 py-4">
                      {item.commissionRate}%
                    </td>

                    <td className="px-5 py-4 font-semibold text-blue-600">
                      AED{" "}
                      {item.commissionEarned.toFixed(0)}
                    </td>
                  </tr>
                ))}
              </tbody>

              <tfoot className="bg-slate-50">
                <tr>
                  <td className="px-5 py-4 font-semibold">
                    Total
                  </td>

                  <td className="px-5 py-4 font-semibold">
                    {totals.cars}
                  </td>

                  <td className="px-5 py-4 font-semibold">
                    AED {totals.revenue.toLocaleString()}
                  </td>

                  <td className="px-5 py-4 font-semibold">
                    AED {totals.profit.toLocaleString()}
                  </td>

                  <td></td>
                  <td></td>

                  <td className="px-5 py-4 font-semibold text-blue-600">
                    AED {totals.commission.toFixed(0)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

const StatCard = ({ title, value, icon }) => (
  <div className="rounded-xl border border-slate-200 bg-white p-5">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-slate-500">
          {title}
        </p>

        <h3 className="mt-2 text-2xl font-semibold">
          {value}
        </h3>
      </div>

      <div className="rounded-lg bg-slate-100 p-3">
        {icon}
      </div>
    </div>
  </div>
);