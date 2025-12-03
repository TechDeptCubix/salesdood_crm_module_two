import React, { useState } from "react";
import {
  Clock,
  Layout,
  CheckCircle2,
  Circle,
  Truck,
  Package,
  MapPin,
} from "lucide-react";

const InvoiceGenerationTab = () => {
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  console.log("Selected Delivery:", selectedDelivery);
  const [showTimeline, setShowTimeline] = useState(false);

  const pending = [
    {
      doNo: "39544",
      doDate: "10/10/2025",
      customer: "Test User x x x",
      account: "w",
      lpo: "1",
      amount: 105.0,
      custAcc: "w",
      status: "CUSTOMER",
    },
    {
      doNo: "39542",
      doDate: "20/03/2025",
      customer: "H Faris",
      account: "12050038",
      lpo: "-",
      amount: 176.4,
      custAcc: "12050038",
      status: "DELIVERED",
    },
    {
      doNo: "39540",
      doDate: "20/03/2025",
      customer: "Adam Space Llc Oman",
      account: "12010026",
      lpo: "-",
      amount: 509.25,
      custAcc: "12010026",
      status: "DELIVERED",
    },
    {
      doNo: "39539",
      doDate: "20/03/2025",
      customer: "Acolite Trading L.l.c",
      account: "12050015",
      lpo: "-",
      amount: 52.5,
      custAcc: "12050015",
      status: "DELIVERED",
    },
    {
      doNo: "39534",
      doDate: "15/03/2025",
      customer: "FUNON ALEBDAA LIGHTING",
      account: "12010001",
      lpo: "-",
      amount: 1197.0,
      custAcc: "12010001",
      status: "DELIVERED",
    },
    {
      doNo: "39524",
      doDate: "05/03/2025",
      customer: "ABBAS ROSTOM TRDG",
      account: "12050005",
      lpo: "QTN-451696-R3",
      amount: 0.0,
      custAcc: "12050005",
      status: "PENDING",
    },
  ];

  const timelineEvents = [
    {
      date: "10/10/2025 09:30 AM",
      event: "Order Created",
      sub: "Order #39544 generated",
      user: "John Doe",
      status: "completed",
      icon: <Package className="w-4 h-4" />,
    },
    {
      date: "10/10/2025 10:15 AM",
      event: "Order Packed",
      sub: "Warehouse A",
      user: "Warehouse Team",
      status: "completed",
      icon: <CheckCircle2 className="w-4 h-4" />,
    },
    {
      date: "10/10/2025 11:00 AM",
      event: "Out for Delivery",
      sub: "Dispatched via Van 3",
      user: "Driver - Ahmed",
      status: "completed",
      icon: <Truck className="w-4 h-4" />,
    },
    {
      date: "10/10/2025 02:30 PM",
      event: "In Transit",
      sub: "Near Business Bay",
      user: "Driver - Ahmed",
      status: "in-progress",
      icon: <MapPin className="w-4 h-4" />,
    },
    {
      date: "Expected: 5:00 PM",
      event: "Delivered",
      sub: "Awaiting signature",
      user: "-",
      status: "pending",
      icon: <Circle className="w-4 h-4" />,
    },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case "DELIVERED":
        return "bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/20";
      case "CUSTOMER":
        return "bg-blue-50 text-blue-700 border-blue-200 ring-blue-500/20";
      case "PENDING":
        return "bg-amber-50 text-amber-700 border-amber-200 ring-amber-500/20";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200 ring-gray-500/20";
    }
  };

  return (
    <div className="flex flex-col  bg-gray-50/50 p-2 gap-4 font-sans text-slate-800">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white px-4 py-2 rounded-lg border border-gray-100 shadow-sm">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Pending Delivery List
            <span className="text-blue-600">({pending?.length ?? 0})</span>
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowTimeline(!showTimeline)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold border rounded-xl transition-all ${
              showTimeline
                ? "bg-blue-50 text-blue-600 border-blue-200 "
                : "bg-white text-slate-600 border-gray-200 hover:bg-gray-50"
            }`}
          >
            <Layout className="w-4 h-4" />
            {showTimeline ? "Hide Timeline" : "Show Timeline"}
          </button>
          <button
            disabled={!selectedDelivery}
            className={`
    px-6 py-2.5 rounded-xl text-sm font-semibold transition-all active:scale-95
    ${
      selectedDelivery
        ? "bg-blue-600 hover:bg-blue-700 text-white "
        : "bg-gray-300 text-gray-500 cursor-not-allowed "
    }
  `}
          >
            Generate Invoice
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6 h-full overflow-hidden">
        <div
          className={`flex flex-col gap-4 transition-all duration-300 ease-in-out ${
            showTimeline
              ? "col-span-12 lg:col-span-8 xl:col-span-9"
              : "col-span-12"
          }`}
        >
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="grid grid-cols-12 gap-3 px-4 py-3 bg-gradient-to-r from-slate-100 to-gray-100 border-b border-gray-200 text-sm font-semibold text-gray-600 uppercase tracking-wider">
              <div className="col-span-1">DO NO</div>
              <div className="col-span-2">Date</div>
              <div className="col-span-3">Customer</div>
              <div className="col-span-2">Account</div>
              <div className="col-span-1">LPO</div>
              <div className="col-span-2 text-right">Amount</div>
              <div className="col-span-1 text-center">Status</div>
            </div>

            <div className="divide-y divide-gray-100">
              {pending?.length > 0 ? (
                pending?.map((row, index) => (
                  <div
                    key={index}
                    onClick={() => setSelectedDelivery(row.doNo)}
                    className={`grid grid-cols-12 gap-3 px-4 py-2.5 items-center cursor-pointer transition-all duration-200 border-l-2 ${
                      selectedDelivery === row.doNo
                        ? "bg-blue-50 border-l-blue-500"
                        : "hover:bg-slate-50/50 border-l-transparent"
                    }`}
                  >
                    <div
                      className={`col-span-1 font-semibold text-sm ${
                        selectedDelivery === row.doNo
                          ? "text-blue-600"
                          : "text-slate-700"
                      }`}
                    >
                      {row.doNo}
                    </div>
                    <div className="col-span-2 text-sm text-slate-500 whitespace-nowrap">
                      {row.doDate}
                    </div>
                    <div
                      className="col-span-3 text-sm font-medium text-slate-700 truncate"
                      title={row.customer}
                    >
                      {row.customer}
                    </div>
                    <div className="col-span-2 text-sm text-slate-500">
                      {row.account}
                    </div>
                    <div className="col-span-1 text-sm text-slate-400">
                      {row.lpo || "—"}
                    </div>
                    <div className="col-span-2 text-sm text-right text-slate-800 font-semibold">
                      {row.amount.toFixed(2)}
                    </div>
                    <div className="col-span-1 flex justify-center">
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(
                          row.status
                        )}`}
                      >
                        {row.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-400 text-sm">
                  No pending deliveries found
                </div>
              )}
            </div>
          </div>
        </div>

        {showTimeline && (
          <div className="col-span-12 lg:col-span-4 xl:col-span-3 flex flex-col h-full animate-in slide-in-from-right-4 fade-in duration-300">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 h-full flex flex-col overflow-hidden">
              <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                <h3 className="font-semibold text-slate-700 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-500" />
                  Timeline
                </h3>
                {selectedDelivery && (
                  <span className="text-xs font-mono bg-slate-200 px-2 py-0.5 rounded text-slate-600">
                    #{selectedDelivery}
                  </span>
                )}
              </div>

              <div className="p-5 overflow-auto custom-scrollbar flex-1">
                {/* Vertical Timeline Styling */}
                <div className="relative pl-4 border-l-2 border-gray-100 space-y-8">
                  {timelineEvents.map((item, idx) => (
                    <div key={idx} className="relative pl-2 group">
                      {/* Dot/Icon on the line */}
                      <div
                        className={`absolute -left-[25px] top-1 w-8 h-8 rounded-full border-4 border-white flex items-center justify-center transition-colors ${
                          item.status === "completed"
                            ? "bg-emerald-500 text-white shadow-emerald-100"
                            : item.status === "in-progress"
                            ? "bg-blue-500 text-white shadow-blue-100 animate-pulse"
                            : "bg-gray-200 text-gray-400"
                        } shadow-lg`}
                      >
                        {item.icon}
                      </div>

                      {/* Content */}
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                          {item.date}
                        </span>
                        <h4
                          className={`font-bold text-sm ${
                            item.status === "pending"
                              ? "text-slate-400"
                              : "text-slate-800"
                          }`}
                        >
                          {item.event}
                        </h4>
                        <p className="text-xs text-slate-500">{item.sub}</p>
                        {item.user !== "-" && (
                          <div className="mt-1 flex items-center gap-1 text-xs text-slate-400 bg-slate-50 w-fit px-2 py-1 rounded border border-slate-100">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                            {item.user}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvoiceGenerationTab;
