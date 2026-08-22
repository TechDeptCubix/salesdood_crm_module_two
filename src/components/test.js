import React, { useState } from "react";
import {
  Search,
  Package,
  Clock,
  ArrowRightLeft,
  Users,
  CheckCircle2,
  Boxes,
  MapPin,
  ChevronRight,
  TrendingUp,
  ArrowRight,
  X,
  Filter,
  AlertCircle,
  Truck,
} from "lucide-react";

// --- DETAILED MODAL DATA ---
const KPI_DETAILS = {
  pending: {
    title: "Pending Orders & Pick Lists",
    description:
      "Detailed list of all purchase and sales orders awaiting floor picking",
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
    data: [
      {
        id: "PO-9941",
        customer: "Automax Logistics",
        items: 14,
        priority: "High",
        assignedTo: "Rashid Khan",
        time: "10 mins ago",
        status: "Picking",
      },
      {
        id: "PO-9942",
        customer: "Cubix Trading LLC",
        items: 8,
        priority: "Urgent",
        assignedTo: "Unassigned",
        time: "25 mins ago",
        status: "Pending",
      },
      {
        id: "PO-9945",
        customer: "Emirates Distribution",
        items: 22,
        priority: "Normal",
        assignedTo: "Suresh Kumar",
        time: "40 mins ago",
        status: "Picking",
      },
      {
        id: "PO-9948",
        customer: "Gulf Fleet Spare Parts",
        items: 5,
        priority: "Normal",
        assignedTo: "Unassigned",
        time: "1 hr ago",
        status: "Pending",
      },
      {
        id: "PO-9952",
        customer: "Speedy Express UAE",
        items: 19,
        priority: "High",
        assignedTo: "Unassigned",
        time: "2 hrs ago",
        status: "Pending",
      },
    ],
  },
  unbinned: {
    title: "Unbinned Dock Stock",
    description:
      "Received items currently waiting at the receiving bay for bin assignment",
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
    data: [
      {
        sku: "SKU-1099",
        name: "Barcode Scanner Handheld",
        poRef: "INV-4410",
        qty: 45,
        dockLocation: "Dock Bay 2",
        suggestedBin: "BIN-D-02",
      },
      {
        sku: "SKU-7720",
        name: "LED Monitor Mounting Brackets",
        poRef: "INV-4412",
        qty: 120,
        dockLocation: "Dock Bay 1",
        suggestedBin: "BIN-A-08",
      },
      {
        sku: "SKU-9901",
        name: "Rugged Tablet Enclosures",
        poRef: "INV-4415",
        qty: 30,
        dockLocation: "Dock Bay 3",
        suggestedBin: "BIN-B-11",
      },
      {
        sku: "SKU-3112",
        name: "Thermal Transfer Ribbon Box",
        poRef: "INV-4418",
        qty: 200,
        dockLocation: "Dock Bay 1",
        suggestedBin: "BIN-C-04",
      },
    ],
  },
  transfers: {
    title: "Active Bin-to-Bin Transfers",
    description:
      "Internal stock movements and inventory relocations in progress",
    badgeColor: "bg-sky-50 text-sky-700 border-sky-200",
    data: [
      {
        id: "TR-102",
        item: "Hydraulic Pump",
        sku: "SKU-8821",
        fromBin: "BIN-A-12",
        toBin: "BIN-C-05",
        qty: 20,
        requestedBy: "Ahmed M.",
        status: "In Transit",
      },
      {
        id: "TR-104",
        item: "Thermal Rolls 80mm",
        sku: "SKU-4402",
        fromBin: "DOCK-01",
        toBin: "BIN-B-04",
        qty: 200,
        requestedBy: "Suresh K.",
        status: "Requested",
      },
      {
        id: "TR-108",
        item: "Caster Wheels Heavy Duty",
        sku: "SKU-3321",
        fromBin: "BIN-C-01",
        toBin: "BIN-A-02",
        qty: 15,
        requestedBy: "Rashid K.",
        status: "In Transit",
      },
    ],
  },
  staff: {
    title: "Active Warehouse Floor Staff",
    description: "Real-time picker activity and order assignment distribution",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    data: [
      {
        id: "ST-01",
        name: "Rashid Khan",
        role: "Senior Picker",
        activeOrder: "PO-9941",
        pickedToday: "84 pcs",
        status: "Active",
      },
      {
        id: "ST-02",
        name: "Suresh Kumar",
        role: "Warehouse Associate",
        activeOrder: "PO-9945",
        pickedToday: "112 pcs",
        status: "Active",
      },
      {
        id: "ST-03",
        name: "Ahmed Malik",
        role: "Forklift Operator",
        activeOrder: "None (Idle)",
        pickedToday: "140 pcs",
        status: "Available",
      },
      {
        id: "ST-04",
        name: "Tariq Mansoor",
        role: "Warehouse Associate",
        activeOrder: "PO-9950",
        pickedToday: "76 pcs",
        status: "Active",
      },
    ],
  },
};

// --- BASE MOCK DATA FOR MAIN DASHBOARD ---
const MOCK_INVENTORY = [
  {
    sku: "SKU-8821",
    name: "Industrial Hydraulic Pump",
    bin: "BIN-A-12",
    qty: 142,
  },
  {
    sku: "SKU-4402",
    name: "Thermal Receipt Roll 80mm",
    bin: "BIN-B-04",
    qty: 850,
  },
  {
    sku: "SKU-1099",
    name: "Barcode Scanner Handheld",
    bin: "DOCK-RECEIVING",
    qty: 45,
  },
  {
    sku: "SKU-3321",
    name: "Heavy Duty Caster Wheels",
    bin: "BIN-C-01",
    qty: 18,
  },
];

const MOCK_PICK_LISTS = [
  {
    id: "PO-9941",
    picker: "Rashid Khan",
    items: 14,
    priority: "High",
    status: "Picking",
  },
  {
    id: "PO-9942",
    picker: "Unassigned",
    items: 8,
    priority: "Urgent",
    status: "Pending",
  },
  {
    id: "PO-9945",
    picker: "Suresh Kumar",
    items: 22,
    priority: "Normal",
    status: "Picking",
  },
  {
    id: "PO-9948",
    picker: "Unassigned",
    items: 5,
    priority: "Normal",
    status: "Pending",
  },
  {
    id: "PO-9950",
    picker: "Ahmed Malik",
    items: 19,
    priority: "High",
    status: "Picked",
  },
];

const MOCK_UNBINNED = [
  {
    sku: "SKU-1099",
    name: "Barcode Scanner Handheld",
    poRef: "INV-4410",
    qty: 45,
    dockAge: "2 hrs ago",
    suggestedBin: "BIN-D-02",
  },
  {
    sku: "SKU-7720",
    name: "LED Monitor Mounting Brackets",
    poRef: "INV-4412",
    qty: 120,
    dockAge: "4 hrs ago",
    suggestedBin: "BIN-A-08",
  },
  {
    sku: "SKU-9901",
    name: "Rugged Tablet Enclosures",
    poRef: "INV-4415",
    qty: 30,
    dockAge: "1 day ago",
    suggestedBin: "BIN-B-11",
  },
];

const MOCK_TRANSFERS = [
  {
    id: "TR-102",
    item: "Hydraulic Pump",
    sku: "SKU-8821",
    fromBin: "BIN-A-12",
    toBin: "BIN-C-05",
    qty: 20,
    status: "In Transit",
  },
  {
    id: "TR-104",
    item: "Thermal Rolls",
    sku: "SKU-4402",
    fromBin: "DOCK-01",
    toBin: "BIN-B-04",
    qty: 200,
    status: "Requested",
  },
];

export default function WmsDashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [activeModalKey, setActiveModalKey] = useState(null);

  const filteredItems = MOCK_INVENTORY.filter(
    (item) =>
      item.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.bin.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const activeDetail = activeModalKey ? KPI_DETAILS[activeModalKey] : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans p-4 md:p-6 relative">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* --- HEADER BAR --- */}
        <header className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-600 rounded-lg text-white shadow-md shadow-blue-500/20">
              <Boxes className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-tight">
                WMS Central Control
              </h1>
              <p className="text-xs font-medium text-slate-500">
                Live Single-Screen Operational View
              </p>
            </div>
          </div>

          {/* Quick Search Bar */}
          <div className="relative w-full md:w-96">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Quick Search SKU, Item, or Bin ID..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchDropdown(e.target.value.length > 0);
                }}
                onFocus={() => searchQuery && setShowSearchDropdown(true)}
                className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
              />
            </div>

            {/* Quick Search Dropdown Preview */}
            {showSearchDropdown && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl border border-slate-200 shadow-xl z-40 overflow-hidden divide-y divide-slate-100">
                <div className="p-2 bg-slate-50 text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex justify-between">
                  <span>Search Results</span>
                  <span>Bin / Qty</span>
                </div>
                {filteredItems.length > 0 ? (
                  filteredItems.map((item) => (
                    <div
                      key={item.sku}
                      className="p-3 hover:bg-sky-50/60 cursor-pointer flex items-center justify-between text-xs transition-colors"
                      onClick={() => setShowSearchDropdown(false)}
                    >
                      <div>
                        <span className="font-mono font-bold text-blue-600 mr-2">
                          {item.sku}
                        </span>
                        <span className="font-medium text-slate-700">
                          {item.name}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="inline-block font-mono font-semibold px-2 py-0.5 bg-blue-50 text-blue-700 rounded border border-blue-100 mr-2">
                          {item.bin}
                        </span>
                        <span className="font-mono font-bold text-slate-900">
                          {item.qty} pcs
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-xs text-slate-400">
                    No matching items or bins found
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Direct Status Counter */}
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 bg-slate-100/80 px-3.5 py-2 rounded-lg border border-slate-200/60">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <span>Today's Completion:</span>
            <span className="font-mono font-bold text-slate-900">
              412 / 480 Items
            </span>
          </div>
        </header>

        {/* --- TOP 4 KPI METRICS (CLICKABLE TO OPEN DETAILED LIST) --- */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Pending */}
          <div
            onClick={() => setActiveModalKey("pending")}
            className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between cursor-pointer hover:border-amber-300 hover:shadow-md transition-all group"
          >
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider group-hover:text-amber-600 transition-colors">
                Pending to Pick
              </p>
              <h3 className="text-2xl font-bold text-slate-900 font-mono mt-1">
                28{" "}
                <span className="text-sm font-normal text-slate-400">
                  Orders
                </span>
              </h3>
              <p className="text-xs text-amber-600 font-medium mt-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Click to view order list
              </p>
            </div>
            <div className="p-3 bg-amber-50 rounded-xl text-amber-600 border border-amber-100 group-hover:scale-105 transition-transform">
              <Clock className="w-6 h-6" />
            </div>
          </div>

          {/* Card 2: Unbinned */}
          <div
            onClick={() => setActiveModalKey("unbinned")}
            className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between cursor-pointer hover:border-blue-300 hover:shadow-md transition-all group"
          >
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider group-hover:text-blue-600 transition-colors">
                Unbinned Stock
              </p>
              <h3 className="text-2xl font-bold text-slate-900 font-mono mt-1">
                64{" "}
                <span className="text-sm font-normal text-slate-400">
                  Items
                </span>
              </h3>
              <p className="text-xs text-blue-600 font-medium mt-1 flex items-center gap-1">
                <Package className="w-3.5 h-3.5" /> Click to view dock items
              </p>
            </div>
            <div className="p-3 bg-blue-50 rounded-xl text-blue-600 border border-blue-100 group-hover:scale-105 transition-transform">
              <Package className="w-6 h-6" />
            </div>
          </div>

          {/* Card 3: Transfers */}
          <div
            onClick={() => setActiveModalKey("transfers")}
            className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between cursor-pointer hover:border-sky-300 hover:shadow-md transition-all group"
          >
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider group-hover:text-sky-600 transition-colors">
                Internal Transfers
              </p>
              <h3 className="text-2xl font-bold text-slate-900 font-mono mt-1">
                12{" "}
                <span className="text-sm font-normal text-slate-400">
                  Requests
                </span>
              </h3>
              <p className="text-xs text-sky-600 font-medium mt-1 flex items-center gap-1">
                <ArrowRightLeft className="w-3.5 h-3.5" /> Click to view
                movements
              </p>
            </div>
            <div className="p-3 bg-sky-50 rounded-xl text-sky-600 border border-sky-100 group-hover:scale-105 transition-transform">
              <ArrowRightLeft className="w-6 h-6" />
            </div>
          </div>

          {/* Card 4: Staff */}
          <div
            onClick={() => setActiveModalKey("staff")}
            className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between cursor-pointer hover:border-emerald-300 hover:shadow-md transition-all group"
          >
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider group-hover:text-emerald-600 transition-colors">
                Active Staff
              </p>
              <h3 className="text-2xl font-bold text-slate-900 font-mono mt-1">
                8{" "}
                <span className="text-sm font-normal text-slate-400">
                  Pickers
                </span>
              </h3>
              <p className="text-xs text-emerald-600 font-medium mt-1 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Click to view roster
              </p>
            </div>
            <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600 border border-emerald-100 group-hover:scale-105 transition-transform">
              <Users className="w-6 h-6" />
            </div>
          </div>
        </section>

        {/* --- MAIN SPLIT VIEW --- */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* LEFT COLUMN: Pending & Active Pick Lists */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                <h2 className="font-bold text-slate-900 text-base">
                  Pending & Active Pick Lists
                </h2>
              </div>
              <span className="text-xs text-slate-400 font-medium">
                Real-time Orders
              </span>
            </div>

            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="py-3 px-4">PO Ref</th>
                    <th className="py-3 px-4">Picker</th>
                    <th className="py-3 px-4">Items</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {MOCK_PICK_LISTS.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-sky-50/40 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-blue-600">
                        {row.id}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-700">
                        {row.picker === "Unassigned" ? (
                          <span className="text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded border border-amber-100">
                            + Assign
                          </span>
                        ) : (
                          row.picker
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-slate-800">
                        {row.items} items
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`font-semibold text-[11px] px-2 py-0.5 rounded ${
                            row.priority === "Urgent"
                              ? "bg-rose-50 text-rose-600 border border-rose-100"
                              : row.priority === "High"
                                ? "bg-amber-50 text-amber-600 border border-amber-100"
                                : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {row.priority}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 font-semibold text-[11px] px-2 py-0.5 rounded-full ${
                            row.status === "Picked"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : row.status === "Picking"
                                ? "bg-blue-50 text-blue-700 border border-blue-200"
                                : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {row.status === "Picked" && (
                            <CheckCircle2 className="w-3 h-3" />
                          )}
                          {row.status === "Picking" && (
                            <Clock className="w-3 h-3 animate-spin" />
                          )}
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* RIGHT COLUMN: Unbinned & Bin Movements */}
          <div className="space-y-6">
            {/* Panel A: Unbinned Stock Queue */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                  <h2 className="font-bold text-slate-900 text-base">
                    Unbinned Receiving Queue
                  </h2>
                </div>
                <span className="text-xs font-mono font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100">
                  Needs Put-away
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {MOCK_UNBINNED.map((item) => (
                  <div
                    key={item.sku}
                    className="p-3.5 hover:bg-sky-50/40 transition-colors flex items-center justify-between gap-4 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-blue-600">
                          {item.sku}
                        </span>
                        <span className="font-semibold text-slate-800">
                          {item.name}
                        </span>
                      </div>
                      <div className="text-slate-400 flex items-center gap-3 text-[11px]">
                        <span>
                          PO Ref:{" "}
                          <strong className="text-slate-600 font-mono">
                            {item.poRef}
                          </strong>
                        </span>
                        <span>
                          Dock Age:{" "}
                          <strong className="text-slate-600">
                            {item.dockAge}
                          </strong>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="font-mono font-bold text-slate-900">
                          {item.qty} pcs
                        </div>
                        <div className="text-[10px] text-slate-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-blue-500" /> Suggest:{" "}
                          <span className="font-mono font-semibold text-blue-600">
                            {item.suggestedBin}
                          </span>
                        </div>
                      </div>
                      <button className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-xs shadow-sm shadow-blue-500/10 transition-colors flex items-center gap-1">
                        Assign <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Panel B: Bin-to-Bin Movements */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-sky-500"></div>
                  <h2 className="font-bold text-slate-900 text-base">
                    Bin-to-Bin Movements
                  </h2>
                </div>
                <span className="text-xs text-slate-400 font-medium">
                  Relocations
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {MOCK_TRANSFERS.map((transfer) => (
                  <div
                    key={transfer.id}
                    className="p-3.5 hover:bg-sky-50/40 transition-colors flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900">
                          {transfer.id}
                        </span>
                        <span className="font-medium text-slate-700">
                          {transfer.item}
                        </span>
                      </div>
                      <div className="text-slate-400 text-[11px] font-mono mt-0.5">
                        {transfer.sku} • Qty: {transfer.qty}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg font-mono text-[11px]">
                        <span className="font-bold text-slate-600">
                          {transfer.fromBin}
                        </span>
                        <ArrowRight className="w-3 h-3 text-blue-600" />
                        <span className="font-bold text-blue-600">
                          {transfer.toBin}
                        </span>
                      </div>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                          transfer.status === "In Transit"
                            ? "bg-sky-50 text-sky-700 border border-sky-200"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {transfer.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* --- DETAILED LIST MODAL / OVERLAY --- */}
      {activeDetail && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex justify-end transition-opacity">
          <div className="w-full max-w-2xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-200">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded border ${activeDetail.badgeColor}`}
                  >
                    Detailed View
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 mt-1">
                  {activeDetail.title}
                </h2>
                <p className="text-xs text-slate-500">
                  {activeDetail.description}
                </p>
              </div>
              <button
                onClick={() => setActiveModalKey(null)}
                className="p-2 hover:bg-slate-200/60 rounded-lg text-slate-500 hover:text-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content / Table List */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {activeModalKey === "pending" &&
                activeDetail.data.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 bg-white border border-slate-200 rounded-xl hover:border-blue-300 transition-all flex items-center justify-between text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-blue-600 text-sm">
                          {item.id}
                        </span>
                        <span className="font-medium text-slate-800">
                          {item.customer}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px]">
                        Assigned:{" "}
                        <strong className="text-slate-700">
                          {item.assignedTo}
                        </strong>{" "}
                        • Received {item.time}
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <span className="font-mono font-bold text-slate-900 block">
                        {item.items} Items
                      </span>
                      <span className="inline-block px-2 py-0.5 bg-amber-50 text-amber-700 rounded border border-amber-200 text-[10px] font-semibold">
                        {item.priority} Priority
                      </span>
                    </div>
                  </div>
                ))}

              {activeModalKey === "unbinned" &&
                activeDetail.data.map((item) => (
                  <div
                    key={item.sku}
                    className="p-4 bg-white border border-slate-200 rounded-xl hover:border-blue-300 transition-all flex items-center justify-between text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-blue-600 text-sm">
                          {item.sku}
                        </span>
                        <span className="font-medium text-slate-800">
                          {item.name}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px]">
                        Ref:{" "}
                        <strong className="text-slate-700 font-mono">
                          {item.poRef}
                        </strong>{" "}
                        • Location:{" "}
                        <strong className="text-slate-700">
                          {item.dockLocation}
                        </strong>
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <span className="font-mono font-bold text-slate-900 block">
                        {item.qty} pcs
                      </span>
                      <span className="inline-block px-2 py-0.5 bg-blue-50 text-blue-700 rounded border border-blue-200 text-[10px] font-semibold">
                        Target: {item.suggestedBin}
                      </span>
                    </div>
                  </div>
                ))}

              {activeModalKey === "transfers" &&
                activeDetail.data.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 bg-white border border-slate-200 rounded-xl hover:border-blue-300 transition-all flex items-center justify-between text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900 text-sm">
                          {item.id}
                        </span>
                        <span className="font-medium text-slate-800">
                          {item.item}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px]">
                        SKU:{" "}
                        <strong className="text-slate-700 font-mono">
                          {item.sku}
                        </strong>{" "}
                        • Requested by {item.requestedBy}
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="flex items-center gap-1 font-mono text-[11px] bg-slate-50 border border-slate-200 px-2 py-0.5 rounded">
                        <span>{item.fromBin}</span>
                        <ArrowRight className="w-3 h-3 text-blue-600" />
                        <span className="font-bold text-blue-600">
                          {item.toBin}
                        </span>
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500">
                        {item.qty} units
                      </span>
                    </div>
                  </div>
                ))}

              {activeModalKey === "staff" &&
                activeDetail.data.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 bg-white border border-slate-200 rounded-xl hover:border-blue-300 transition-all flex items-center justify-between text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900 text-sm">
                          {item.name}
                        </span>
                        <span className="text-slate-400">({item.role})</span>
                      </div>
                      <p className="text-slate-400 text-[11px]">
                        Active PO:{" "}
                        <strong className="text-blue-600 font-mono">
                          {item.activeOrder}
                        </strong>
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <span className="font-mono font-bold text-slate-900 block">
                        {item.pickedToday} Picked Today
                      </span>
                      <span className="inline-block px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded border border-emerald-200 text-[10px] font-semibold">
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end">
              <button
                onClick={() => setActiveModalKey(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-medium rounded-lg text-xs transition-colors"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
