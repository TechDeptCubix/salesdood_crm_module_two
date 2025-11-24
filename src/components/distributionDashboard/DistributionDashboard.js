import React, { useState } from "react";
import {
  Truck,
  RefreshCw,
  Search,
  FileText,
  Package,
  ClipboardList,
  Plus,
} from "lucide-react";

const DistributionDashboard = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [salesFilter, setSalesFilter] = useState("All");
  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const tabs = [
    { icon: Truck, label: "Delivery Schedule" },
    { icon: FileText, label: "Invoice Generation" },
    { icon: Package, label: "Sample Issue" },
    { icon: ClipboardList, label: "Item Creation" },
  ];

  const pendingOrders = [
    {
      customer: "Acolite Trading L.l.c",
      sun: "SUN0068",
      amount: 8.4,
      soNo: "200021",
      quoteNo: "121345",
      age: 219,
    },
    {
      customer: "Future Image Electro",
      sun: "SUN0060",
      amount: 6.3,
      soNo: "200020",
      quoteNo: "121345",
      age: 219,
    },
    {
      customer: "Bayan Sanitary Works",
      sun: "SUN0019",
      amount: 22.05,
      soNo: "200019",
      quoteNo: "121345",
      age: 219,
    },
    {
      customer: "Spacewell Interiors",
      sun: "SUN0014",
      amount: 61.95,
      soNo: "200017",
      quoteNo: "121345",
      age: 219,
    },
    {
      customer: "Kite Interiors",
      sun: "SUN0024",
      amount: 130.0,
      soNo: "200013",
      quoteNo: "121345",
      age: 220,
    },
    {
      customer: "Abensal Lighting",
      sun: "SUN0064",
      amount: 273.0,
      soNo: "200006",
      quoteNo: "121345",
      age: 231,
    },
    {
      customer: "Adam Space Oman",
      sun: "SUN0060",
      amount: 1440.0,
      soNo: "200004",
      quoteNo: "121345",
      age: 240,
    },
    {
      customer: "Al Faris",
      sun: "SUN0060",
      amount: 168.0,
      soNo: "200001",
      quoteNo: "121345",
      age: 243,
    },
    {
      customer: "Acolite Trading",
      sun: "SUN0060",
      amount: 50.0,
      soNo: "199999",
      quoteNo: "121345",
      age: 249,
    },
    {
      customer: "Adam Space Oman",
      sun: "",
      amount: 485.0,
      soNo: "199997",
      quoteNo: "121345",
      age: 250,
    },
  ];

  const deliveryOrders = [{ doNo: "39563", invNo: 0, age: 24, amount: 8.4 }];

  const workOrders = [
    { woNo: "21505", status: "PRODUCTION IN PROGRESS", age: 4, amount: 8.4 },
  ];

  const getAgeColorClass = (age) => {
    if (age >= 240) return "text-red-600";
    if (age >= 220) return "text-orange-600";
    return "text-blue-600";
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">
      {/* Compact Header */}
      <div className="bg-gradient-to-r from-cyan-600 to-cyan-700 text-white shadow-md">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Truck size={24} />
            <h1 className="text-lg font-semibold">
              Order Distribution Management
            </h1>
          </div>
          <div className="flex gap-2">
            <select
              className="px-3 py-1.5 text-sm bg-white text-gray-700 rounded-md border-0 focus:outline-none focus:ring-2 focus:ring-cyan-300"
              value={salesFilter}
              onChange={(e) => setSalesFilter(e.target.value)}
            >
              <option value="All">All Sales</option>
              <option value="SUN0068">SUN0068</option>
              <option value="SUN0060">SUN0060</option>
            </select>

            <div className="relative">
              <Search
                className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={14}
              />
              <input
                type="text"
                placeholder="Customer..."
                className="pl-7 pr-3 py-1.5 text-sm w-48 rounded-md border-0 focus:outline-none focus:ring-2 focus:ring-cyan-300"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Compact Tabs */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-4 flex">
          {tabs.map((tab, index) => {
            const Icon = tab.icon;
            return (
              <button
                key={index}
                onClick={() => setActiveTab(index)}
                className={`flex items-center gap-1.5 px-4 py-2.5 text-xs transition-all border-b-2 ${
                  activeTab === index
                    ? "text-cyan-600 border-cyan-600 font-semibold"
                    : "text-gray-600 border-transparent hover:text-cyan-600 hover:bg-gray-50"
                }`}
              >
                <Icon size={14} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content - REVISED 2-Column (8/4) Layout */}
      <div className="flex-1 overflow-hidden p-3 gap-3 grid grid-cols-12">
        {/* Left/Master: Pending Orders - WIDER (col-span-8) */}
        <div className="col-span-8 bg-white rounded-lg shadow-md overflow-hidden flex flex-col">
          <div className="px-3 py-2 bg-cyan-50 border-b border-cyan-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-cyan-700">
                Sales Orders - Pending
              </h2>
              <span className="bg-cyan-600 text-white px-2 py-0.5 rounded-full text-xs font-medium">
                {pendingOrders.length}
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            <div className="grid grid-cols-3 gap-2">
              {pendingOrders.map((order, index) => (
                <div
                  key={index}
                  onClick={() => setSelectedOrder(order)}
                  className={`relative rounded-lg p-2.5 cursor-pointer transition-all border ${
                    selectedOrder?.soNo === order.soNo
                      ? "border-cyan-600 bg-cyan-50 shadow-md"
                      : "border-gray-200 hover:border-cyan-300 hover:shadow-sm"
                  }`}
                >
                  {/* Age Chip */}
                  <span
                    className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-semibold ${getAgeColorClass(
                      order.age
                    )}`}
                  >
                    {order.age} Days
                  </span>

                  {/* Customer */}
                  <h3
                    className="text-xs font-semibold text-cyan-600 mb-1 pr-10 truncate"
                    title={order.customer}
                  >
                    {order.customer}
                  </h3>

                  {/* SUN */}
                  <p className="text-[11px] text-gray-500 mb-1">{order.sun}</p>

                  {/* Amount */}
                  <p className="text-base font-bold text-gray-800 mb-2">
                    {order.amount.toFixed(2)}
                  </p>

                  {/* Footer: SO + QTN */}
                  <div className="border-t pt-1 mt-1 flex items-center justify-between text-[11px] gap-1">
                    <div className="flex items-center gap-4">
                      <span className="text-gray-600">SO:</span>
                      <span className="font-semibold text-gray-800">
                        {order.soNo}
                      </span>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-gray-600">QuotNo:</span>
                      <span className="font-semibold text-gray-800">
                        {order.quoteNo}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right/Detail: Consolidated Selected Order Details, DOs, WOs - col-span-4 */}
        <div className="col-span-4 flex flex-col gap-3">
          {selectedOrder ? (
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg shadow-md p-3 border border-cyan-200">
              {/* Customer Name as Header */}
              <div className="mb-2 pb-1 border-b border-cyan-200">
                <h3 className="text-sm font-semibold text-cyan-700 leading-tight truncate">
                  {selectedOrder.customer}
                </h3>
              </div>

              {/* Details */}
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-600">SO No:</span>
                  <span className="font-semibold text-gray-800">
                    {selectedOrder.soNo}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-600">Date:</span>
                  <span className="font-semibold text-gray-800">
                    19/04/2025
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-600">Sales:</span>
                  <span className="font-semibold text-gray-800">
                    {selectedOrder.sun}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-600">Amount:</span>
                  <span className="font-bold text-cyan-700 text-sm">
                    {selectedOrder.amount.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gray-100 rounded-lg shadow-md p-4 flex items-center justify-center border-2 border-dashed border-gray-300">
              <p className="text-gray-500 text-sm">
                Select an order to view details
              </p>
            </div>
          )}

          {/* Combined Delivery Orders & Work Orders */}
          <div className="flex-1 bg-white rounded-lg shadow-md overflow-hidden flex flex-col">
            {/* Delivery Orders - Takes 50% of remaining vertical space */}
            <div className="flex-1 overflow-y-auto flex flex-col">
              <div className="px-3 py-2 bg-green-50 border-b border-green-100 flex items-center justify-between sticky top-0 z-10">
                <h2 className="text-xs font-semibold text-green-700">
                  Delivery Orders
                </h2>
                <button className="flex items-center gap-1 px-2 py-1 bg-green-600 text-white rounded text-xs font-medium hover:bg-green-700 transition-all">
                  <Plus size={12} />
                  New
                </button>
              </div>

              <div className="p-2 flex-1">
                {selectedOrder ? (
                  <div className="space-y-2">
                    {deliveryOrders.map((order, index) => (
                      <div
                        key={index}
                        className="bg-green-50 rounded-lg p-2.5 border border-green-200"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="text-xs font-semibold text-green-700 mb-0.5">
                              {selectedOrder.customer}
                            </p>
                            <p className="text-xs text-gray-500">
                              {selectedOrder.sun}
                            </p>
                          </div>
                          <p className="text-base font-bold text-gray-800">
                            {order.amount.toFixed(2)}
                          </p>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div>
                            <p className="text-gray-600">DO No:</p>
                            <p className="font-semibold text-gray-800">
                              {order.doNo}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-600">Inv:</p>
                            <p className="font-semibold text-gray-800">
                              {order.invNo}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-600">Age:</p>
                            <p
                              className={`font-bold ${getAgeColorClass(
                                order.age
                              )}`}
                            >
                              {order.age} Days
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center">
                    <p className="text-gray-400 text-xs">No order selected</p>
                  </div>
                )}
              </div>
            </div>

            {/* Work Orders - Takes 50% of remaining vertical space */}
            <div className="flex-1 overflow-y-auto border-t border-gray-200 flex flex-col">
              <div className="px-3 py-2 bg-orange-50 border-b border-orange-100 flex items-center justify-between sticky top-0 z-10">
                <h2 className="text-xs font-semibold text-orange-700">
                  Work Orders
                </h2>
                <button className="flex items-center gap-1 px-2 py-1 bg-orange-600 text-white rounded text-xs font-medium hover:bg-orange-700 transition-all">
                  <Plus size={12} />
                  New
                </button>
              </div>

              <div className="p-2 flex-1">
                {selectedOrder ? (
                  <div className="space-y-2">
                    {workOrders.map((order, index) => (
                      <div
                        key={index}
                        className="bg-orange-50 rounded-lg p-3 border border-orange-200"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <p className="text-xs font-semibold text-orange-700 mb-1">
                              {selectedOrder.customer}
                            </p>
                            <span className="inline-block bg-red-100 text-red-700 px-2 py-0.5 rounded-full text-xs font-semibold">
                              {order.status}
                            </span>
                          </div>
                          <p className="text-base font-bold text-gray-800">
                            {order.amount.toFixed(2)}
                          </p>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs mt-2">
                          <div>
                            <p className="text-gray-600">WO No:</p>
                            <p className="font-semibold text-gray-800">
                              {order.woNo}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-600">Quote:</p>
                            <p className="font-semibold text-gray-800">
                              QuoteNo
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center">
                    <p className="text-gray-400 text-xs">No order selected</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DistributionDashboard;
