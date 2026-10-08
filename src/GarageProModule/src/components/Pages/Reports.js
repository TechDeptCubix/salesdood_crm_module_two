import React from "react";
import { Link } from "react-router-dom";
import AssessmentIcon from "@mui/icons-material/Assessment";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import BuildIcon from "@mui/icons-material/Build";
import ReceiptIcon from "@mui/icons-material/Receipt";
import InventoryIcon from "@mui/icons-material/Inventory";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import DescriptionIcon from "@mui/icons-material/Description";
import BarChartIcon from "@mui/icons-material/BarChart";

const reports = [
  {
    icon: <AccountBalanceIcon fontSize="large" />,
    label: "Balance Sheet",
    route: "/balanceSheetReport",
    description: "View complete balance sheet with assets, liabilities & equity",
    color: "text-indigo-600",
    bgColor: "bg-indigo-50",
    hoverBorder: "hover:border-indigo-200",
  },
  {
    icon: <TrendingUpIcon fontSize="large" />,
    label: "Profit & Loss",
    route: "/profitLossReport",
    description: "Revenue, costs and profitability analysis",
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
    hoverBorder: "hover:border-emerald-200",
  },
  {
    icon: <BuildIcon fontSize="large" />,
    label: "Trial Balance",
    route: "/trialBalanceReport",
    description: "Debit and credit balances for all accounts",
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    hoverBorder: "hover:border-amber-200",
  },
  {
    icon: <ReceiptIcon fontSize="large" />,
    label: "Invoice Profit Analysis",
    route: "/invoiceProfitAnalysisReport",
    description: "Profit margins and analysis per invoice",
    color: "text-rose-600",
    bgColor: "bg-rose-50",
    hoverBorder: "hover:border-rose-200",
  },
  {
    icon: <InventoryIcon fontSize="large" />,
    label: "Stock Report",
    route: "/stockReport",
    description: "Current inventory levels and stock valuation",
    color: "text-cyan-600",
    bgColor: "bg-cyan-50",
    hoverBorder: "hover:border-cyan-200",
  },
  {
    icon: <SwapHorizIcon fontSize="large" />,
    label: "Stock Ledger & Movement",
    route: "/stockLedger",
    description: "Detailed stock transactions and movement history",
    color: "text-violet-600",
    bgColor: "bg-violet-50",
    hoverBorder: "hover:border-violet-200",
  },
  {
    icon: <BarChartIcon fontSize="large" />,
    label: "Financial Analysis Report",
    route: "/financialAnalysisReport",
    description: "Comprehensive financial ratios and trend analysis",
    color: "text-sky-600",
    bgColor: "bg-sky-50",
    hoverBorder: "hover:border-sky-200",
  },
  {
    icon: <DescriptionIcon fontSize="large" />,
    label: "Voucher Analysis",
    route: "/voucherAnalysis",
    description: "Review and analyze all voucher entries",
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    hoverBorder: "hover:border-orange-200",
  },
];

const Reports = () => {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
              <AssessmentIcon />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Reports
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Financial, inventory and operational reports at a glance
              </p>
            </div>
          </div>
        </div>

        {/* Report Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {reports.map((item, index) => (
            <Link
              key={index}
              to={item.route}
              className={`group relative flex flex-col items-center rounded-xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${item.hoverBorder}`}
            >
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-xl ${item.bgColor} ${item.color} mb-4 transition-transform duration-200 group-hover:scale-110`}
              >
                {item.icon}
              </div>
              <h3 className="text-center text-sm font-semibold text-slate-800 mb-1.5">
                {item.label}
              </h3>
              <p className="text-center text-[11px] text-slate-400 leading-relaxed">
                {item.description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Reports;
