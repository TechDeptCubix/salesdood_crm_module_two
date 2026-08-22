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
  TrendingUp,
  ArrowRight,
  X,
  UserPlus,
  ChevronDown,
  List,
} from "lucide-react";
import PickingListSection from "./PickingList";

// --- DETAILED MODAL DATA ---
const KPI_DETAILS = {
  pending: {
    title: "Pending Orders & Pick Lists",
    description:
      "Detailed list of all purchase and sales orders awaiting floor picking",
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
  },
  unbinned: {
    title: "Unbinned Dock Stock",
    description:
      "Received items currently waiting at the receiving bay for bin assignment",
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
  },
  transfers: {
    title: "Active Bin-to-Bin Transfers",
    description:
      "Internal stock movements and inventory relocations in progress",
    badgeColor: "bg-sky-50 text-sky-700 border-sky-200",
  },
  staff: {
    title: "Active Warehouse Floor Staff",
    description: "Real-time picker activity and order assignment distribution",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

const AVAILABLE_STAFF = [
  "Rashid Khan",
  "Suresh Kumar",
  "Ahmed Malik",
  "Tariq Mansoor",
];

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
const samplePickingLists = [
  {
    id: "1",
    refNo: "PK-1001",
    customerName: "Al Mansoor Trading",
    department: "Warehouse A",
    status: "Completed",
    totalItems: 3,
    createdDate: "2026-08-20",
    items: [
      { name: "Motor Oil 5W30", qty: 10 },
      { name: "Air Filter X2", qty: 5 },
      { name: "Brake Pads Front", qty: 2 },
    ],
  },
  {
    id: "2",
    refNo: "PK-1002",
    customerName: "Dubai Auto Parts",
    department: "Logistics East",
    status: "In Progress",
    totalItems: 1,
    createdDate: "2026-08-21",
    items: [{ name: "Spark Plugs Set", qty: 50 }],
  },
];

export default function WarehouseDashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [activeModalKey, setActiveModalKey] = useState(null);

  // --- STATE FOR PICK LISTS (Supports inline assigning) ---
  const [pickLists, setPickLists] = useState([
    {
      id: "PO-9941",
      customer: "Automax Logistics",
      picker: "Rashid Khan",
      items: 14,
      priority: "High",
      status: "Picking",
      time: "10 mins ago",
    },
    {
      id: "PO-9942",
      customer: "Cubix Trading LLC",
      picker: "Unassigned",
      items: 8,
      priority: "Urgent",
      status: "Pending",
      time: "25 mins ago",
    },
    {
      id: "PO-9945",
      customer: "Emirates Distribution",
      picker: "Suresh Kumar",
      items: 22,
      priority: "Normal",
      status: "Picking",
      time: "40 mins ago",
    },
    {
      id: "PO-9948",
      customer: "Gulf Fleet Spare Parts",
      picker: "Unassigned",
      items: 5,
      priority: "Normal",
      status: "Pending",
      time: "1 hr ago",
    },
    {
      id: "PO-9950",
      customer: "Speedy Express UAE",
      picker: "Ahmed Malik",
      items: 19,
      priority: "High",
      status: "Picked",
      time: "2 hrs ago",
    },
  ]);

  // --- UNBINNED STOCK DATA (Read-only, no assign action) ---
  const unbinnedStock = [
    {
      sku: "SKU-1099",
      name: "Barcode Scanner Handheld",
      poRef: "INV-4410",
      qty: 45,
      dockAge: "2 hrs ago",
      dockLocation: "Dock Bay 2",
      suggestedBin: "BIN-D-02",
    },
    {
      sku: "SKU-7720",
      name: "LED Monitor Mounting Brackets",
      poRef: "INV-4412",
      qty: 120,
      dockAge: "4 hrs ago",
      dockLocation: "Dock Bay 1",
      suggestedBin: "BIN-A-08",
    },
    {
      sku: "SKU-9901",
      name: "Rugged Tablet Enclosures",
      poRef: "INV-4415",
      qty: 30,
      dockAge: "1 day ago",
      dockLocation: "Dock Bay 3",
      suggestedBin: "BIN-B-11",
    },
  ];

  const transfers = [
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
      item: "Thermal Rolls",
      sku: "SKU-4402",
      fromBin: "DOCK-01",
      toBin: "BIN-B-04",
      qty: 200,
      requestedBy: "Suresh K.",
      status: "Requested",
    },
  ];

  const staffList = [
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
      activeOrder: "PO-9950",
      pickedToday: "140 pcs",
      status: "Active",
    },
    {
      id: "ST-04",
      name: "Tariq Mansoor",
      role: "Warehouse Associate",
      activeOrder: "None (Idle)",
      pickedToday: "76 pcs",
      status: "Available",
    },
  ];

  const [activeAssigningPoId, setActiveAssigningPoId] = useState(null);
  const [showPickingListModal, setShowPickingListModal] = useState(false);

  // Assign Picker Handler
  const handleAssignPicker = (poId, pickerName) => {
    setPickLists((prev) =>
      prev.map((order) =>
        order.id === poId
          ? {
              ...order,
              picker: pickerName,
              status: order.status === "Pending" ? "Picking" : order.status,
            }
          : order,
      ),
    );
    setActiveAssigningPoId(null);
  };

  const filteredItems = MOCK_INVENTORY.filter(
    (item) =>
      item.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.bin.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const activeDetail = activeModalKey ? KPI_DETAILS[activeModalKey] : null;

  return (
    <div className=" text-slate-800  relative">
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

          {/* Search Bar */}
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
                        <span className=" font-bold text-blue-600 mr-2">
                          {item.sku}
                        </span>
                        <span className="font-medium text-slate-700">
                          {item.name}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="inline-block  font-semibold px-2 py-0.5 bg-blue-50 text-blue-700 rounded border border-blue-100 mr-2">
                          {item.bin}
                        </span>
                        <span className=" font-bold text-slate-900">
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

          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 bg-slate-100/80 px-3.5 py-2 rounded-lg border border-slate-200/60">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <span>Today's Completion:</span>
            <span className=" font-bold text-slate-900">412 / 480 Items</span>
          </div>
        </header>

        {/* --- KPI CARDS --- */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            onClick={() => setActiveModalKey("pending")}
            className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between cursor-pointer hover:border-amber-300 hover:shadow-md transition-all group"
          >
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider group-hover:text-amber-600 transition-colors">
                Pending to Pick
              </p>
              <h3 className="text-2xl font-bold text-slate-900  mt-1">
                {pickLists.filter((p) => p.status === "Pending").length}{" "}
                <span className="text-sm font-normal text-slate-400">
                  Unassigned
                </span>
              </h3>
              <p className="text-xs text-amber-600 font-medium mt-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Click to view details
              </p>
            </div>
            <div className="p-3 bg-amber-50 rounded-xl text-amber-600 border border-amber-100 group-hover:scale-105 transition-transform">
              <Clock className="w-6 h-6" />
            </div>
          </div>

          <div
            onClick={() => setActiveModalKey("unbinned")}
            className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between cursor-pointer hover:border-blue-300 hover:shadow-md transition-all group"
          >
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider group-hover:text-blue-600 transition-colors">
                Unbinned Stock
              </p>
              <h3 className="text-2xl font-bold text-slate-900  mt-1">
                195{" "}
                <span className="text-sm font-normal text-slate-400">
                  Items
                </span>
              </h3>
              <p className="text-xs text-blue-600 font-medium mt-1 flex items-center gap-1">
                <Package className="w-3.5 h-3.5" /> At Receiving Dock
              </p>
            </div>
            <div className="p-3 bg-blue-50 rounded-xl text-blue-600 border border-blue-100 group-hover:scale-105 transition-transform">
              <Package className="w-6 h-6" />
            </div>
          </div>

          <div
            onClick={() => setActiveModalKey("transfers")}
            className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between cursor-pointer hover:border-sky-300 hover:shadow-md transition-all group"
          >
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider group-hover:text-sky-600 transition-colors">
                Internal Transfers
              </p>
              <h3 className="text-2xl font-bold text-slate-900  mt-1">
                2{" "}
                <span className="text-sm font-normal text-slate-400">
                  Active
                </span>
              </h3>
              <p className="text-xs text-sky-600 font-medium mt-1 flex items-center gap-1">
                <ArrowRightLeft className="w-3.5 h-3.5" /> Active Bin Movements
              </p>
            </div>
            <div className="p-3 bg-sky-50 rounded-xl text-sky-600 border border-sky-100 group-hover:scale-105 transition-transform">
              <ArrowRightLeft className="w-6 h-6" />
            </div>
          </div>

          <div
            onClick={() => setActiveModalKey("staff")}
            className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between cursor-pointer hover:border-emerald-300 hover:shadow-md transition-all group"
          >
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider group-hover:text-emerald-600 transition-colors">
                Active Staff
              </p>
              <h3 className="text-2xl font-bold text-slate-900  mt-1">
                4{" "}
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
          {/* LEFT COLUMN: Pending & Active Pick Lists (With Assign Person Feature) */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                <h2 className="font-bold text-slate-900 text-base">
                  Pending & Active Pick Lists
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400 font-medium">
                  Real-time Orders
                </span>
                <button
                  onClick={() => setShowPickingListModal(true)}
                  className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium px-3 py-1.5 rounded-lg text-xs transition-colors"
                >
                  <List className="w-3.5 h-3.5" />
                  Open Full List
                </button>
              </div>
            </div>

            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="py-3 px-4">PO Ref</th>
                    <th className="py-3 px-4">Assigned Person</th>
                    <th className="py-3 px-4">Items</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pickLists.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-sky-50/40 transition-colors"
                    >
                      <td className="py-3.5 px-4  font-bold text-blue-600">
                        {row.id}
                      </td>

                      {/* ASSIGN PERSON CELL */}
                      <td className="py-3.5 px-4 font-medium text-slate-700 relative">
                        {row.picker === "Unassigned" ? (
                          <div className="relative inline-block">
                            <button
                              onClick={() =>
                                setActiveAssigningPoId(
                                  activeAssigningPoId === row.id
                                    ? null
                                    : row.id,
                                )
                              }
                              className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 hover:bg-amber-100 font-semibold px-2.5 py-1 rounded-lg border border-amber-200 text-[11px] transition-all"
                            >
                              <UserPlus className="w-3 h-3" />
                              Assign Person
                              <ChevronDown className="w-3 h-3 ml-0.5" />
                            </button>

                            {/* Dropdown Menu to Choose Staff */}
                            {activeAssigningPoId === row.id && (
                              <div className="absolute top-full left-0 mt-1 w-44 bg-white rounded-lg border border-slate-200 shadow-lg z-30 overflow-hidden py-1">
                                <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                                  Select Picker
                                </div>
                                {AVAILABLE_STAFF.map((staff) => (
                                  <button
                                    key={staff}
                                    onClick={() =>
                                      handleAssignPicker(row.id, staff)
                                    }
                                    className="w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-colors flex items-center justify-between"
                                  >
                                    {staff}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="font-semibold text-slate-800">
                            {row.picker}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4  font-semibold text-slate-800">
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

          {/* RIGHT COLUMN: Unbinned Dock Queue & Bin Transfers */}
          <div className="space-y-6">
            {/* Panel A: Unbinned Receiving Queue (Display Only) */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                  <h2 className="font-bold text-slate-900 text-base">
                    Unbinned Receiving Queue
                  </h2>
                </div>
                <span className="text-xs  font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                  Receiving Dock
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {unbinnedStock.map((item) => (
                  <div
                    key={item.sku}
                    className="p-3.5 hover:bg-sky-50/40 transition-colors flex items-center justify-between gap-4 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className=" font-bold text-blue-600">
                          {item.sku}
                        </span>
                        <span className="font-semibold text-slate-800">
                          {item.name}
                        </span>
                      </div>
                      <div className="text-slate-400 flex items-center gap-3 text-[11px]">
                        <span>
                          PO Ref:{" "}
                          <strong className="text-slate-600 ">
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

                    <div className="text-right">
                      <div className=" font-bold text-slate-900">
                        {item.qty} pcs
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1 justify-end">
                        <MapPin className="w-3 h-3 text-blue-500" /> Bin
                        Suggestion:{" "}
                        <span className=" font-semibold text-blue-600">
                          {item.suggestedBin}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Panel B: Active Bin-to-Bin Movements */}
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
                {transfers.map((transfer) => (
                  <div
                    key={transfer.id}
                    className="p-3.5 hover:bg-sky-50/40 transition-colors flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className=" font-bold text-slate-900">
                          {transfer.id}
                        </span>
                        <span className="font-medium text-slate-700">
                          {transfer.item}
                        </span>
                      </div>
                      <div className="text-slate-400 text-[11px]  mt-0.5">
                        {transfer.sku} • Qty: {transfer.qty}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg  text-[11px]">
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
          <div className="w-full max-w-2xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded border ${activeDetail.badgeColor}`}
                >
                  Detailed View
                </span>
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

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {activeModalKey === "pending" &&
                pickLists.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 bg-white border border-slate-200 rounded-xl flex items-center justify-between text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className=" font-bold text-blue-600 text-sm">
                          {item.id}
                        </span>
                        <span className="font-medium text-slate-800">
                          {item.customer}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px]">
                        Assigned:{" "}
                        <strong className="text-slate-700">
                          {item.picker}
                        </strong>
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <span className=" font-bold text-slate-900 block">
                        {item.items} Items
                      </span>
                      <span className="inline-block px-2 py-0.5 bg-amber-50 text-amber-700 rounded border border-amber-200 text-[10px] font-semibold">
                        {item.priority} Priority
                      </span>
                    </div>
                  </div>
                ))}

              {activeModalKey === "unbinned" &&
                unbinnedStock.map((item) => (
                  <div
                    key={item.sku}
                    className="p-4 bg-white border border-slate-200 rounded-xl flex items-center justify-between text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className=" font-bold text-blue-600 text-sm">
                          {item.sku}
                        </span>
                        <span className="font-medium text-slate-800">
                          {item.name}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px]">
                        PO Ref:{" "}
                        <strong className="text-slate-700 ">
                          {item.poRef}
                        </strong>{" "}
                        • Location:{" "}
                        <strong className="text-slate-700">
                          {item.dockLocation}
                        </strong>
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <span className=" font-bold text-slate-900 block">
                        {item.qty} pcs
                      </span>
                      <span className="inline-block px-2 py-0.5 bg-blue-50 text-blue-700 rounded border border-blue-200 text-[10px] font-semibold">
                        Target Bin: {item.suggestedBin}
                      </span>
                    </div>
                  </div>
                ))}

              {activeModalKey === "transfers" &&
                transfers.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 bg-white border border-slate-200 rounded-xl flex items-center justify-between text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className=" font-bold text-slate-900 text-sm">
                          {item.id}
                        </span>
                        <span className="font-medium text-slate-800">
                          {item.item}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px]">
                        SKU:{" "}
                        <strong className="text-slate-700 ">{item.sku}</strong>{" "}
                        • Requested by {item.requestedBy}
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="flex items-center gap-1  text-[11px] bg-slate-50 border border-slate-200 px-2 py-0.5 rounded">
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
                staffList.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 bg-white border border-slate-200 rounded-xl flex items-center justify-between text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className=" font-bold text-slate-900 text-sm">
                          {item.name}
                        </span>
                        <span className="text-slate-400">({item.role})</span>
                      </div>
                      <p className="text-slate-400 text-[11px]">
                        Active Order:{" "}
                        <strong className="text-blue-600 ">
                          {item.activeOrder}
                        </strong>
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <span className=" font-bold text-slate-900 block">
                        {item.pickedToday} Today
                      </span>
                      <span className="inline-block px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded border border-emerald-200 text-[10px] font-semibold">
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* --- PICKING LIST FULL MODAL --- */}
      {showPickingListModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex justify-end transition-opacity">
          <div className="w-full max-w-5xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Picking Lists
                </h2>
                <p className="text-xs text-slate-500">
                  Full picking list with search, department and status filters
                </p>
              </div>
              <button
                onClick={() => setShowPickingListModal(false)}
                className="p-2 hover:bg-slate-200/60 rounded-lg text-slate-500 hover:text-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <PickingListSection data={samplePickingLists} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
