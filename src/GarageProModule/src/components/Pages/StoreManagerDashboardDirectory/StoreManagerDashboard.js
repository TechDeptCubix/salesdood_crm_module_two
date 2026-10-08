import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaBoxes,
  FaBarcode,
  FaArrowRight,
  FaExclamationTriangle,
  FaWarehouse,
  FaClipboardList,
  FaSearch,
  FaPlus,
  FaBell,
} from "react-icons/fa";

export default function StoreManagerDashboard() {
  const navigate = useNavigate();
  const [parts] = useState([
    {
      id: 1,
      code: "BP-001",
      name: "Brake Pads",
      stock: 12,
      minStock: 15,
      location: "A-01",
    },
    {
      id: 2,
      code: "OF-101",
      name: "Oil Filter",
      stock: 65,
      minStock: 20,
      location: "B-03",
    },
    {
      id: 3,
      code: "SP-220",
      name: "Spark Plug",
      stock: 5,
      minStock: 10,
      location: "A-02",
    },
  ]);

  const [partsRequests, setPartsRequests] = useState([]);

  useEffect(() => {
    const load = () => {
      try {
        const raw = localStorage.getItem("partsRequestNotifications");
        setPartsRequests(raw ? JSON.parse(raw) : []);
      } catch { }
    };
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  const onIssueParts = (jobId, customer, vehicle, regNo) => {
    navigate(`/parts-open-jobcard-detail/${jobId}/parts-issue`, {
      state: {
        item: { Jno: jobId, Customer: customer, Model: vehicle, Regno: regNo },
      },
    });
  };

  const dismissRequest = (jobId) => {
    const updated = partsRequests.filter((r) => r.jobId !== jobId);
    setPartsRequests(updated);
    localStorage.setItem("partsRequestNotifications", JSON.stringify(updated));
  };

  const lowStockItems = parts.filter(
    (item) => item.stock <= item.minStock
  );





  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900">
              Inventory Dashboard
            </h1>
            <p className="text-slate-500 mt-1">
              Stock monitoring, barcode management and parts issuing.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate("/capacityPlanning")}
              className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 border border-gray-400 text-gray-600 rounded-lg shadow-sm transition-all duration-200"
            >
              <FaWarehouse className="text-sm" />
              Capacity Planning
            </button>
            <button
              onClick={() => navigate("/barCodeLinking")}
              className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 border border-gray-400 text-gray-600 rounded-lg shadow-sm transition-all duration-200"
            >
              <FaBarcode className="text-sm" />
              Barcode Linking
            </button>
          </div>

          {/* <div className="flex gap-3 mt-4 lg:mt-0">
            <button className="border border-slate-300 bg-white px-4 py-2.5 rounded-xl text-sm font-medium">
              Purchase Order
            </button>
            <button className="bg-slate-900 text-white px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2">
              <FaPlus />
              New Part
            </button>
          </div> */}
        </div>

        {/* KPI Cards */}
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4 mb-8">
          <StatCard title="Total Parts" value="4,582" icon={<FaBoxes />} />
          <StatCard title="Parts Issued Today" value="84" icon={<FaArrowRight />} />
          <StatCard title="Pending Requests" value={partsRequests.length} icon={<FaBell />} />
          <StatCard title="Low Stock" value={lowStockItems.length} icon={<FaExclamationTriangle />} />
        </div>

        {/* Parts Requests Alerts */}
        {partsRequests.length > 0 && (
          <div className="bg-white rounded-2xl border border-cyan-200 p-6 mb-8 ">
            <div className="flex items-center gap-3 mb-5">
              <FaBell className="text-cyan-500" />
              <h2 className="font-semibold text-lg">Parts Requests</h2>
              <span className="text-xs bg-cyan-100 text-cyan-700 font-bold px-2 py-0.5 rounded-full">
                {partsRequests.length} new
              </span>
            </div>
            <div className="space-y-3 max-h-80 overflow-auto">
              {partsRequests.map((req, idx) => (
                <div
                  key={req.jobId || idx}
                  onClick={() => onIssueParts(req.jobId, req.customer, req.vehicle, req.regNo)}
                  className="cursor-pointer border border-cyan-100 bg-cyan-50 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-cyan-100 transition-all"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold bg-cyan-200 text-cyan-800 px-2 py-0.5 rounded">
                        Job #{req.jobId}
                      </span>
                      {req.refNo && (
                        <span className="text-xs text-slate-400">Ref: {req.refNo}</span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-slate-900 mt-1">
                      {req.customer || "—"} — {req.vehicle || "—"} ({req.regNo || "—"})
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {req.partsCount || 0} part(s) requested on{" "}
                      {req.date ? new Date(req.date).toLocaleDateString() : "—"}
                    </p>
                  </div>
                  {/* <button
                    onClick={(e) => { e.stopPropagation(); dismissRequest(req.jobId); }}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 bg-white rounded-lg hover:bg-slate-50 shrink-0"
                  >
                    Dismiss
                  </button> */}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Low Stock Alerts */}
        {/* <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-8">
          <div className="flex items-center gap-3 mb-5">
            <FaExclamationTriangle className="text-amber-500" />
            <h2 className="font-semibold text-lg">Low Stock Alerts</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {lowStockItems.map((item) => (
              <div
                key={item.id}
                className="border border-red-100 bg-red-50 rounded-xl p-4"
              >
                <h3 className="font-semibold">{item.name}</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Current Stock: {item.stock}
                </p>
                <p className="text-sm text-red-600 mt-1">
                  Minimum Required: {item.minStock}
                </p>
              </div>
            ))}
          </div>
        </div> */}

        {/* Quick Actions */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          {/* <ActionCard icon={<FaBarcode />} title="Barcode Mapping" /> */}
          {/* <ActionCard icon={<FaArrowRight />} title="Issue Parts" />
          <ActionCard icon={<FaClipboardList />} title="GRN Entry" />
          <ActionCard icon={<FaWarehouse />} title="Stock Transfer" /> */}
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <FaSearch className="absolute left-4 top-4 text-slate-400" />
            <input
              placeholder="Search by Part Name, Code or Barcode..."
              className="w-full h-12 pl-12 pr-4 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
        </div>

        {/* Inventory Table */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-4 flex justify-between items-center">
            <h2 className="font-semibold text-lg">Inventory Items</h2>
            <span className="text-sm text-slate-500">{parts.length} Items</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-5 py-4 text-left text-xs uppercase">Part Code</th>
                  <th className="px-5 py-4 text-left text-xs uppercase">Part Name</th>
                  <th className="px-5 py-4 text-left text-xs uppercase">Stock</th>
                  <th className="px-5 py-4 text-left text-xs uppercase">Min Stock</th>
                  <th className="px-5 py-4 text-left text-xs uppercase">Location</th>
                  {/* <th className="px-5 py-4 text-center text-xs uppercase">Actions</th> */}
                </tr>
              </thead>
              <tbody>
                {parts.map((item) => (
                  <tr key={item.id} className="border-t hover:bg-slate-50">
                    <td className="px-5 py-4 font-medium">{item.code}</td>
                    <td className="px-5 py-4">{item.name}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`font-semibold ${item.stock <= item.minStock ? "text-red-600" : "text-green-600"
                          }`}
                      >
                        {item.stock}
                      </span>
                    </td>
                    <td className="px-5 py-4">{item.minStock}</td>
                    <td className="px-5 py-4">{item.location}</td>
                    {/* <td className="px-5 py-4">
                      <div className="flex justify-center gap-2">
                        <button className="border px-3 py-2 rounded-lg text-sm">Issue</button>
                        <button className="border px-3 py-2 rounded-lg text-sm">Barcode</button>
                        <button className="border px-3 py-2 rounded-lg text-sm">View</button>
                      </div>
                    </td> */}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bottom Widgets */}
        {/* <div className="grid lg:grid-cols-2 gap-6 mt-8">
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="font-semibold mb-5">Recent Parts Issued</h2>
            <div className="space-y-4">
              <RecentIssue part="Brake Pads" qty="2" technician="Ahmed" />
              <RecentIssue part="Oil Filter" qty="1" technician="Ali" />
              <RecentIssue part="Spark Plug" qty="4" technician="Faisal" />
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="font-semibold mb-5">Barcode Activity</h2>
            <div className="space-y-4">
              <Activity text="BP-001 barcode generated" />
              <Activity text="OF-101 barcode scanned" />
              <Activity text="SP-220 barcode updated" />
            </div>
          </div>
        </div> */}
      </div>
    </div>
  );
}

/* Components */

function StatCard({ title, value, icon }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h3 className="text-3xl font-bold mt-2">{value}</h3>
        </div>
        <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center">
          {icon}
        </div>
      </div>
    </div>
  );
}

function ActionCard({ icon, title }) {
  return (
    <button className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-slate-400 transition">
      <div className="flex flex-col items-center gap-3">
        <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center">
          {icon}
        </div>
        <span className="font-medium text-center">{title}</span>
      </div>
    </button>
  );
}

function RecentIssue({ part, qty, technician }) {
  return (
    <div className="flex justify-between">
      <div>
        <h4 className="font-medium">{part}</h4>
        <p className="text-sm text-slate-500">Issued to {technician}</p>
      </div>
      <span className="font-semibold">Qty {qty}</span>
    </div>
  );
}

function Activity({ text }) {
  return (
    <div className="border-l-2 border-slate-300 pl-4 py-1">
      <p className="text-sm">{text}</p>
    </div>
  );
}
