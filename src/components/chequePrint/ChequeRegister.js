import React, { useState } from "react";
import {
  Search,
  Plus,
  Download,
  Save,
  Settings,
  Image as ImageIcon,
  Trash2,
  ChevronRight,
  Database,
  Edit,
} from "lucide-react";

const ChequeRegister = () => {
  const [selectedBank, setSelectedBank] = useState({
    account: "1000664662",
    name: "CBD",
  });

  const banks = [
    { account: "0016028704", name: "ADIB" },
    { account: "003209405001", name: "RAK" },
    { account: "1000664662", name: "CBD" },
  ];
  const chequedata = [
    {
      status: "Issued",
      color: "bg-emerald-50 text-emerald-600 border-emerald-100",
    },
    {
      status: "Pending",
      color: "bg-amber-50 text-amber-600 border-amber-100",
    },
    {
      status: "Cancelled",
      color: "bg-red-50 text-red-600 border-red-100",
    },
    {
      status: "Available",
      color: "bg-blue-50 text-blue-600 border-blue-100",
    },
    {
      status: "Issued",
      color: "bg-emerald-50 text-emerald-600 border-emerald-100",
    },
    {
      status: "Available",
      color: "bg-blue-50 text-blue-600 border-blue-100",
    },
    {
      status: "Pending",
      color: "bg-amber-50 text-amber-600 border-amber-100",
    },
    {
      status: "Cancelled",
      color: "bg-red-50 text-red-600 border-red-100",
    },
  ];

  return (
    <div className="flex flex-col px-6 py-4 bg-slate-50/50 text-slate-700">
      {/* 1. Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800 flex items-center gap-2">
            Cheque Register
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6 flex-1 overflow-hidden">
        {/* MAIN AREA (Left - 8 Columns) */}
        <div className="col-span-8 flex flex-col gap-6 overflow-y-auto pr-2">
          {/* 2. Configuration Section */}
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-blue-600"></div>
            <div className="grid grid-cols-4 gap-4 mb-6">
              {/* 1. Bank Account */}
              <div className="space-y-1.5">
                <label className="text-[12px] font-semibold text-slate-400 capitalize tracking-tight">
                  Bank Account
                </label>
                {/* Using h-10 to match standard input height */}
                <div className="flex items-center h-10 w-full bg-slate-50 border border-slate-200 rounded-xl px-4 text-sm font-semibold text-slate-700">
                  {selectedBank.account}
                </div>
              </div>

              {/* 2. Bank Code */}
              <div className="space-y-1.5">
                <label className="text-[12px] font-semibold text-slate-400 capitalize tracking-tight">
                  Bank Code
                </label>
                <div className="flex items-center h-10 w-full bg-slate-50 border border-slate-200 rounded-xl px-4 text-sm font-semibold text-slate-700">
                  {selectedBank.name}
                </div>
              </div>

              {/* 3. Chq Book Issued On */}
              <div className="space-y-1.5">
                <label className="text-[12px] font-semibold text-slate-400 capitalize tracking-tight">
                  Cheque Book Issued On
                </label>
                <input
                  type="date"
                  className="h-10 w-full bg-white border border-slate-200 rounded-xl px-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                />
              </div>

              {/* 4. Cheque No Pattern */}
              <div className="space-y-1.5">
                <label className="text-[12px] font-semibold text-slate-400 capitalize tracking-tight">
                  Cheque No Pattern
                </label>
                <input
                  type="text"
                  placeholder="e.g. 000000"
                  className="h-10 w-full bg-white border border-slate-200 rounded-xl px-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            <div className="flex items-end gap-4 p-4 bg-slate-900 rounded-2xl shadow-xl shadow-slate-200">
              <div className="flex-1 grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[12px] font-semibold text-blue-400 capitilize">
                    Series Start
                  </label>
                  <input
                    type="text"
                    placeholder="000001"
                    className="w-full bg-slate-800 border-slate-700 text-white rounded-lg px-4 py-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[12px] font-semibold text-blue-400 capitilize">
                    Series End
                  </label>
                  <input
                    type="text"
                    placeholder="000100"
                    className="w-full bg-slate-800 border-slate-700 text-white rounded-lg px-4 py-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>
              <button className="bg-blue-600 text-white px-8 py-2.5 rounded-xl font-semibold text-xs capitilize hover:bg-blue-500 transition-all active:scale-95 shadow-lg shadow-blue-900/20">
                Generate
              </button>
            </div>
          </section>

          {/* 3. Cheque Ledger Table */}
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex-1">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
              <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                Cheque Ledger Records
              </h3>

              <div className="flex items-center gap-3">
                <div className="relative group">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                  <input
                    type="text"
                    placeholder="Search ledger..."
                    className="pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all w-48 focus:w-64"
                  />
                </div>
                <button
                  className="p-2 hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-500 transition-colors shadow-sm"
                  title="Download Excel"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="overflow-auto h-[400px]">
              <table className="w-full text-[12px] text-left">
                <thead className="sticky top-0 bg-slate-50/80 backdrop-blur-md text-slate-500 font-semibold capitalize">
                  <tr>
                    <th className="p-4 border-b">Cheque No</th>
                    <th className="p-4 border-b">Status</th>
                    <th className="p-4 border-b">Issued To</th>
                    <th className="p-4 border-b text-right">Amount</th>
                    <th className="p-4 border-b">Voucher No</th>
                    <th className="p-4 border-b">Voucher Date</th>
                    <th className="p-4 border-b">Cheque Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {chequedata.map((item, i) => (
                    <tr
                      key={i}
                      className="hover:bg-blue-50/30 transition-colors group"
                    >
                      <td className="p-4 font-mono font-semibold text-slate-700">
                        01346{i + 1}
                      </td>
                      <td className="p-4">
                        <span
                          className={`${item.color} px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize border inline-block min-w-[75px] text-center`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="p-4 text-slate-600 font-medium capitalize">
                        {item.status === "Available"
                          ? "—"
                          : "General Trading Co. LLC"}
                      </td>
                      <td className="p-4 text-right font-semibold text-slate-900">
                        {item.status === "Available" ? "0.00" : "12,450.00"}
                      </td>
                      <td className="p-4 text-slate-400">
                        {item.status === "Available" ? "—" : `V-370${i}`}
                      </td>
                      <td className="p-4 text-slate-400">1{i}/10/2025</td>
                      <td className="p-4 text-slate-400">1{i}/10/2025</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="col-span-4 flex flex-col gap-6">
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            <div className="py-3 px-4 border-b border-slate-200 bg-slate-50 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Bank Accounts
                </span>
                <button
                  className="p-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                  title="Add New Bank"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-2 space-y-1 max-h-[280px] overflow-y-auto custom-scrollbar">
              {banks?.map((bank, i) => (
                <div
                  key={i}
                  onClick={() => setSelectedBank(bank)}
                  className={`group relative flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all border ${
                    selectedBank.account === bank.account
                      ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200"
                      : "bg-white border-transparent hover:border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="z-10">
                    <p
                      className={`text-[10px] font-bold uppercase opacity-70 ${
                        selectedBank.account === bank.account
                          ? "text-blue-100"
                          : "text-slate-400"
                      }`}
                    >
                      {bank.name}
                    </p>
                    <p className="text-sm font-bold tracking-tight">
                      {bank.account}
                    </p>
                  </div>

                  <div className="flex gap-1 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                      className={`p-1.5 rounded-lg transition-colors ${
                        selectedBank.account === bank.account
                          ? "bg-white/20 hover:bg-white/40 text-white"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-500"
                      }`}
                    >
                      <Edit className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                      className={`p-1.5 rounded-lg transition-colors ${
                        selectedBank.account === bank.account
                          ? "bg-red-400/30 hover:bg-red-500 text-white"
                          : "bg-red-50 hover:bg-red-100 text-red-500"
                      }`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>

                  <ChevronRight
                    className={`w-4 h-4 group-hover:hidden ${
                      selectedBank.account === bank.account
                        ? "text-white"
                        : "text-slate-300"
                    }`}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* 5. Image Management Section */}
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4">
            <h4 className="text-[12px] font-semibold capitilize text-slate-400 mb-3 ">
              Cheque Preview
            </h4>
            <div className=" bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 mb-4 transition-colors hover:border-blue-300 group">
              <div className="p-3  group-hover:scale-110 transition-transform">
                <ImageIcon className="w-6 h-6 text-slate-300" />
              </div>
              <span className="text-[12px] font-semibold capitilize tracking-tighter mb-1">
                No Image Attached
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button className="flex flex-col items-center justify-center gap-1 bg-slate-50 border border-slate-200 p-3 rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-all group">
                <Plus className="w-4 h-4 text-blue-600" />
                <span className="text-[12px] font-semibold capitilize text-slate-600">
                  Upload
                </span>
              </button>
              <button className="flex flex-col items-center justify-center gap-1 bg-slate-50 border border-slate-200 p-3 rounded-xl hover:bg-red-50 hover:border-red-200 transition-all group">
                <Trash2 className="w-4 h-4 text-red-500" />
                <span className="text-[12px] font-semibold capitilize text-slate-600">
                  Remove
                </span>
              </button>
            </div>
          </section>

          {/* Master Actions Footer */}
          <div className=" grid grid-cols-1 gap-3">
            <button className="flex items-center justify-center gap-2 w-full bg-slate-800 text-white py-4 rounded-2xl font-semibold text-sm hover:bg-slate-900 transition-all shadow-xl shadow-slate-200">
              <Save className="w-4 h-4" /> Save Master Record
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChequeRegister;
