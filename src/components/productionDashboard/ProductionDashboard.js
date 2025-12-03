import React, { useState } from "react";
import {
  Plus,
  Save,
  ArrowRightLeft,
  List,
  Eye,
  Package,
  CheckCircle,
  Clock,
} from "lucide-react";

const ProductionDashboard = () => {
  const primaryColor = "indigo";
  const accentColor = "cyan";

  const [productionFilter, setProductionFilter] = useState("pending");
  const [selectedWorkOrder, setSelectedWorkOrder] = useState(null);
  const [selectedProductionItem, setSelectedProductionItem] = useState(null);

  const workOrderPending = [
    {
      dept: "MAIN",
      product: "969430628",
      description: "TECNOLIGHT LINEA60 306W 40",
      woNo: "11492",
      woDate: "14/03/2025",
      soNo: "199961",
      uom: "PCS",
      orderQty: 4.0,
      inStock: 0,
      shQty: 0.0,
    },
    {
      dept: "MAIN",
      product: "935603518",
      description: "TECNOLIGHT SLEEK 35W",
      woNo: "11495",
      woDate: "20/03/2025",
      soNo: "200001",
      uom: "PCS",
      orderQty: 40.0,
      inStock: -107,
      shQty: 0.0,
    },
    {
      dept: "MAIN",
      product: "104B",
      description: "KEDBROOKE MR16 ROUND",
      woNo: "11497",
      woDate: "19/04/2025",
      soNo: "200006",
      uom: "PCS",
      orderQty: 10.0,
      inStock: -10,
      shQty: 0.0,
    },
  ];

  const productionTable = [
    {
      id: 1,
      shDate: "19/04/2025",
      woNo: "11497",
      soNo: "200006",
      productCode: "935603518414-P1",
      description: "TECNOLIGHT SLEEK 35W 4000K 45° BEAM ANGLE LED D",
      scdQty: 20.0,
      prodQty: 0,
      prodDate: "",
      comments: "",
      status: "pending",
    },
    {
      id: 2,
      shDate: "20/11/2025",
      woNo: "11492",
      soNo: "199961",
      productCode: "969441928428-P0",
      description: "TECNOLIGHT LINEA60 419W 4000K 700MA LED SUS",
      scdQty: 1.0,
      prodQty: 1.0,
      prodDate: "20/11/2025",
      comments: "Test Comments",
      status: "completed",
    },
    {
      id: 3,
      shDate: "25/11/2025",
      woNo: "11490",
      soNo: "200006",
      productCode: "935603518414-P2",
      description: "TECNOLIGHT SLEEK 35W SECOND BATCH",
      scdQty: 5.0,
      prodQty: 0,
      prodDate: "",
      comments: "",
      status: "pending", // This is a pending item
    },
  ];

  const productionRouting = [
    { shDate: "19/04/2025", shQty: 20, comments: "Initial batch" },
    { shDate: "25/04/2025", shQty: 15, comments: "Second batch" },
  ];

  const handleMakeProduction = () => {
    if (selectedProductionItem && selectedProductionItem.status === "pending") {
      alert(
        `Initiating production for Product Code: ${selectedProductionItem.productCode} (WO: ${selectedProductionItem.woNo})`
      );
    } else {
      alert("Please select a single PENDING item from the Production Table.");
    }
  };

  const filteredProductionTable = productionTable.filter((item) =>
    productionFilter === "all" ? true : item.status === productionFilter
  );

  return (
    <div className={` bg-gray-50 p-3`}>
      <div className="max-w-[1800px] mx-auto space-y-3">
        <div className="flex items-center justify-between  bg-white ">
          <h1
            className={`text-xl font-bold text-gray-700 flex items-center gap-3`}
          >
            Production Dashboard
          </h1>
          <div className="flex gap-4">
            <button
              className={`flex items-center gap-2 px-4 py-2 bg-${primaryColor}-600 hover:bg-${primaryColor}-700 text-white rounded-xl font-bold text-sm transition-all shadow-md shadow-${primaryColor}-200`}
            >
              <List className="w-4 h-4" />
              STOCK LIST
            </button>
            <button
              className={`flex items-center gap-2 px-4 py-2 bg-gray-400 hover:bg-gray-500 text-white rounded-xl font-bold text-sm transition-all shadow-md`}
            >
              <Eye className="w-4 h-4" />
              VIEW
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
            <div className={`bg-gray-100 px-5 py-3 border-b border-gray-200`}>
              <h2
                className={`text-sm font-bold text-${primaryColor}-700 uppercase tracking-widest flex items-center gap-2`}
              >
                <List className="w-4 h-4 text-indigo-500" />
                WORK ORDER PENDING
              </h2>
            </div>
            <div className="overflow-x-auto max-h-96">
              <div className="min-w-[1200px]">
                <div
                  className={`grid grid-cols-[80px_100px_minmax(200px,1fr)_90px_95px_90px_70px_80px_75px_75px] gap-2 px-4 py-2 bg-${primaryColor}-600 text-white text-[10px] font-extrabold uppercase tracking-wider sticky top-0 z-10`}
                >
                  <div>DEPT</div>
                  <div>PRODUCT</div>
                  <div>DESCRIPTION</div>
                  <div>WO_NO</div>
                  <div>WO_DATE</div>
                  <div>SO_NO</div>
                  <div>UOM</div>
                  <div className="text-right">ORDER_QTY</div>
                  <div className="text-right">IN_STOCK</div>
                  <div className="text-right">SH_QTY</div>
                </div>
                {/* Table Rows */}
                <div className="divide-y divide-gray-100">
                  {workOrderPending.map((row, idx) => (
                    <div
                      key={idx}
                      onClick={() => setSelectedWorkOrder(row.woNo)}
                      className={`grid grid-cols-[80px_100px_minmax(200px,1fr)_90px_95px_90px_70px_80px_75px_75px] gap-2 px-4 py-3 items-center cursor-pointer transition-all border-l-4 ${
                        selectedWorkOrder === row.woNo
                          ? `bg-${accentColor}-50 border-l-${accentColor}-500`
                          : `hover:bg-gray-50 border-l-transparent`
                      }`}
                    >
                      <div className="text-xs font-semibold text-gray-700">
                        {row.dept}
                      </div>
                      <div className="text-xs text-gray-600 font-mono">
                        {row.product}
                      </div>
                      <div
                        className="text-xs text-gray-500 truncate"
                        title={row.description}
                      >
                        {row.description}
                      </div>
                      <div
                        className={`text-xs text-${primaryColor}-600 font-bold`}
                      >
                        {row.woNo}
                      </div>
                      <div className="text-xs text-gray-500">{row.woDate}</div>
                      <div className={`text-xs text-rose-600 font-semibold`}>
                        {row.soNo}
                      </div>
                      <div className="text-xs text-gray-500">{row.uom}</div>
                      <div className="text-xs text-right font-semibold text-gray-800">
                        {row.orderQty.toFixed(2)}
                      </div>
                      <div
                        className={`text-xs text-right font-bold ${
                          row.inStock < 0 ? "text-red-600" : "text-green-600"
                        }`}
                      >
                        {row.inStock}
                      </div>
                      <div className="text-xs text-right font-semibold text-gray-800">
                        {row.shQty.toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Production Routing/Schedules */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden flex flex-col">
            <div
              className={`bg-gray-100 px-5 py-1.5 border-b border-gray-200 flex items-center justify-between`}
            >
              <h2
                className={`text-sm font-bold text-${primaryColor}-700 uppercase tracking-widest flex items-center gap-2`}
              >
                <ArrowRightLeft className="w-4 h-4 text-indigo-500" />
                ROUTING/SCHEDULES
              </h2>
              <div className="flex gap-2">
                <button
                  className={`p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all shadow-sm`}
                  title="Add"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  className={`p-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all shadow-sm`}
                  title="Save"
                >
                  <Save className="w-4 h-4" />
                </button>
                <button
                  className={`p-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-all shadow-sm`}
                  title="Transfer"
                >
                  <ArrowRightLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto max-h-96">
              <div
                className={`grid grid-cols-[100px_80px_1fr] gap-2 px-4 py-2 bg-${accentColor}-600 text-white text-[10px] font-extrabold uppercase tracking-wider sticky top-0 z-10`}
              >
                <div>SH_DATE</div>
                <div className=" text-center">SH_QTY</div>
                <div>COMMENTS</div>
              </div>
              <div className="divide-y divide-gray-100">
                {productionRouting.map((row, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-[100px_80px_1fr] gap-2 px-4 py-3 items-center hover:bg-gray-50 transition-colors"
                  >
                    <div className="text-xs text-gray-600">{row.shDate}</div>
                    <div className="text-xs font-bold text-center text-gray-800">
                      {row.shQty}
                    </div>
                    <div className="text-xs text-gray-500 truncate">
                      {row.comments}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
          <div
            className={`bg-gray-100 px-5 py-2 border-b border-gray-200 flex items-center justify-between`}
          >
            <h2
              className={`text-sm font-bold text-${primaryColor}-700 uppercase tracking-widest flex items-center gap-2`}
            >
              <Package className="w-4 h-4 text-indigo-500" />
              PRODUCTION TABLE
            </h2>
            <div className="flex rounded-lg bg-gray-200 p-0.5 space-x-0.5">
              <button
                onClick={() => setProductionFilter("pending")}
                className={`flex items-center gap-2 px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
                  productionFilter === "pending"
                    ? `bg-white text-${accentColor}-600 shadow-sm border border-gray-300`
                    : `text-gray-600 hover:bg-gray-300`
                }`}
              >
                <Clock className="w-4 h-4" />
                PENDING
              </button>
              <button
                onClick={() => setProductionFilter("completed")}
                className={`flex items-center gap-2 px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
                  productionFilter === "completed"
                    ? `bg-white text-green-600 shadow-sm border border-gray-300`
                    : `text-gray-600 hover:bg-gray-300`
                }`}
              >
                <CheckCircle className="w-4 h-4" />
                COMPLETED
              </button>
            </div>
            <button
              onClick={handleMakeProduction}
              disabled={
                !selectedProductionItem ||
                selectedProductionItem.status !== "pending"
              }
              className={`flex items-center gap-2 px-3 py-2 bg-indigo-600 hover:bg-${accentColor}-700 text-white rounded-lg font-semibold text-sm transition-all shadow-md shadow-${accentColor}-200 disabled:opacity-50 disabled:cursor-not-allowed`}
              title="Initiate Production for selected item"
            >
              <Package className="w-4 h-4" />
              Make Production
            </button>
          </div>
          <div className="overflow-x-auto max-h-[500px]">
            <div className="min-w-[1400px]">
              <div
                className={`grid grid-cols-[100px_90px_90px_140px_minmax(250px,1fr)_90px_90px_110px_minmax(150px,1fr)] gap-2 px-4 py-2 bg-${accentColor}-600 text-white text-[10px] font-extrabold uppercase tracking-wider sticky top-0 z-10`}
              >
                <div>SHD_DATE</div>
                <div>WO_NO</div>
                <div>SO_NO</div>
                <div>PRODUCT_CODE</div>
                <div>DESCRIPTION</div>
                <div className="text-right">SCD_QTY</div>
                <div className="text-right">PROD_QTY</div>
                <div>PROD_DATE</div>
                <div>COMMENTS</div>
              </div>
              <div className="divide-y divide-gray-100">
                {filteredProductionTable.map((row, idx) => (
                  <div
                    key={idx}
                    onClick={() => setSelectedProductionItem(row)}
                    className={`grid grid-cols-[100px_90px_90px_140px_minmax(250px,1fr)_90px_90px_110px_minmax(150px,1fr)] gap-2 px-4 py-3 items-center cursor-pointer transition-all border-l-4 ${
                      selectedProductionItem?.id === row.id
                        ? `bg-indigo-50 border-l-indigo-600`
                        : `bg-gray-50 border-l-transparent`
                    }`}
                  >
                    <div
                      className={`text-xs text-${accentColor}-600 font-semibold`}
                    >
                      {row.shDate}
                    </div>
                    <div className={`text-xs text-blue-600 font-semibold`}>
                      {row.woNo}
                    </div>
                    <div className={`text-xs text-rose-600 font-semibold`}>
                      {row.soNo}
                    </div>
                    <div className="text-xs text-gray-700 font-mono">
                      {row.productCode}
                    </div>
                    <div
                      className="text-xs text-gray-600 truncate"
                      title={row.description}
                    >
                      {row.description}
                    </div>
                    <div className="text-xs text-right font-semibold text-gray-800">
                      {row.scdQty.toFixed(2)}
                    </div>
                    <div
                      className={`text-xs text-right font-bold ${
                        row.prodQty > 0 ? "text-green-600" : "text-red-500"
                      }`}
                    >
                      {row.prodQty > 0 ? row.prodQty.toFixed(2) : "0.00"}
                    </div>
                    <div className="text-xs text-gray-500">
                      {row.prodDate || "—"}
                    </div>
                    <div className="text-xs text-gray-500">
                      {row.comments || "—"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductionDashboard;
