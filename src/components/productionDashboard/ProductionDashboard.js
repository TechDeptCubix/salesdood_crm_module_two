import React, { useEffect, useState } from "react";
import { List, Eye, Package, CheckCircle, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ProductionDashboard = () => {
  const DEPARTMENT =
    localStorage.getItem("currentSelectedDepartment") || "MAIN";
  const COMPANY_CODE = localStorage?.getItem("companyCode") || "-";
  const CURRENT_USER = localStorage?.getItem("currentUserName") || "admin";
  let API_PATHS = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : "-";
  const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";

  const [productionFilter, setProductionFilter] = useState("pending");
  const [selectedWorkOrder, setSelectedWorkOrder] = useState(null);
  const [workOrders, setWorkOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const TABLE_HEADERS = {
    pending: [
      { key: "woNo", label: "WO NO" },
      { key: "woDate", label: "WO DATE" },
      { key: "productCode", label: "PRODUCT" },
      { key: "description", label: "DESCRIPTION" },
      { key: "pendingQty", label: "PENDING QTY", align: "right" },
      { key: "customer", label: "CUSTOMER" },
      { key: "salesPerson", label: "SALESPERSON" },
    ],
    completed: [
      { key: "prodNo", label: "PROD NO" },
      { key: "woNo", label: "WO NO" },
      { key: "woDate", label: "PROD DATE" },
      { key: "productCode", label: "PRODUCT" },
      { key: "description", label: "DESCRIPTION" },
      { key: "pendingQty", label: "PROD QTY", align: "right" },
    ],
  };
  const gridTemplateColumns =
    productionFilter === "pending"
      ? "100px 120px 160px minmax(150px, 250px) 110px 180px 120px"
      : "100px 100px 120px 160px minmax(150px, 250px) 110px";
      

  // Fetch data whenever the filter changes
  useEffect(() => {
    fetchProductionData();
  }, [productionFilter]);

  const fetchProductionData = async () => {
    try {
      setLoading(true);
      setSelectedWorkOrder(null);

      const endpoint =
        productionFilter === "pending"
          ? "PRODUCTIONPEND"
          : "PRODUCTIONCOMPLETED";

      const response = await fetch(
        `${BASE_URL}/api/CpaysCount/${COMPANY_CODE}/${endpoint}/${DEPARTMENT}/-`
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch ${productionFilter} production`);
      }

      const data = await response.json();

      const formatted = data.map((item, index) => {
        const isPending = productionFilter === "pending";

        return {
          id: index + 1,

          // Common fields
          woNo: Number(item.Wo_No ?? item.WO_NO ?? 0),
          woDate: (item.WO_Date || item.PRD_DATE || item.PROD_DATE || "").split(
            "T"
          )[0],

          productCode: item.Product_Code ?? item.PRODUCT_CODE ?? "-",
          description: item.Description ?? item.DESCRIPTION ?? "-",

          // Quantity (single column reused)
          pendingQty: Number(isPending ? item.Pending_Qty : item.PROD_QTY) || 0,

          // Pending-only fields
          customer: isPending ? item.Customer ?? "-" : "-",
          salesPerson: isPending ? item.SalesPerson ?? "-" : "-",

          // Completed-only fields
          prodNo: !isPending ? Number(item.PROD_NO ?? 0) : null,
          prodDate: !isPending ? (item.PROD_DATE || "").split("T")[0] : "",

          soUid: item.soUid,
          status: productionFilter,
        };
      });

      setWorkOrders(formatted);
    } catch (error) {
      console.error("Production fetch error:", error);
      setWorkOrders([]); // Clear data on error
    } finally {
      setLoading(false);
    }
  };

  const handleMakeProduction = () => {
    if (selectedWorkOrder && productionFilter === "pending") {
      navigate("/production", { state: { workOrder: selectedWorkOrder } });
    } else {
      alert("Please select a PENDING item from the Production Table.");
    }
  };

  const handleFilterChange = (filter) => {
    setProductionFilter(filter);
  };

  return (
    <div className="bg-gray-50 p-3">
      <div className="max-w-[1800px] mx-auto space-y-3">
        <div className="flex items-center justify-between bg-white">
          <h1 className="text-xl font-bold text-gray-700 flex items-center gap-3">
            Production Dashboard
          </h1>
          <div className="flex gap-4">
            <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm transition-all shadow-md shadow-indigo-200">
              <List className="w-4 h-4" />
              STOCK LIST
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-400 hover:bg-gray-500 text-white rounded-xl font-bold text-sm transition-all shadow-md">
              <Eye className="w-4 h-4" />
              VIEW
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-gray-100 px-5 py-2 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-sm font-bold text-indigo-700 uppercase tracking-widest flex items-center gap-2">
              <Package className="w-4 h-4 text-indigo-500" />
              PRODUCTION TABLE
            </h2>
            <div className="flex rounded-lg bg-gray-200 p-0.5 space-x-0.5">
              <button
                onClick={() => handleFilterChange("pending")}
                className={`flex items-center gap-2 px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
                  productionFilter === "pending"
                    ? "bg-white text-cyan-600 shadow-sm border border-gray-300"
                    : "text-gray-600 hover:bg-gray-300"
                }`}
              >
                <Clock className="w-4 h-4" />
                PENDING
              </button>
              <button
                onClick={() => handleFilterChange("completed")}
                className={`flex items-center gap-2 px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
                  productionFilter === "completed"
                    ? "bg-white text-green-600 shadow-sm border border-gray-300"
                    : "text-gray-600 hover:bg-gray-300"
                }`}
              >
                <CheckCircle className="w-4 h-4" />
                COMPLETED
              </button>
            </div>
            <button
              onClick={handleMakeProduction}
              disabled={!selectedWorkOrder || productionFilter !== "pending"}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg font-semibold text-sm transition-all shadow-md ${
                selectedWorkOrder && productionFilter === "pending"
                  ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-cyan-200 cursor-pointer"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
              title={
                selectedWorkOrder && productionFilter === "pending"
                  ? "Initiate Production for selected item"
                  : "Select a pending item to enable"
              }
            >
              <Package className="w-4 h-4" />
              Make Production
            </button>
          </div>
          <div className="overflow-x-auto max-h-[500px]">
            <div className="min-w-[1400px]">
              <div
                className="grid gap-2 px-4 py-2 bg-cyan-600 text-white text-[10px] font-extrabold uppercase sticky top-0"
                style={{ gridTemplateColumns }}
              >
                {TABLE_HEADERS[productionFilter].map((h) => (
                  <div
                    key={h.key}
                    className={h.align === "right" ? "text-right" : ""}
                  >
                    {h.label}
                  </div>
                ))}
              </div>

              {loading ? (
                <div className="p-6 text-center text-gray-500 text-sm">
                  Loading {productionFilter} production...
                </div>
              ) : workOrders.length === 0 ? (
                <div className="p-6 text-center text-gray-400 text-sm">
                  No {productionFilter} production found
                </div>
              ) : (
                workOrders.map((row) => (
                  <div
                    key={row.id}
                    onClick={() => setSelectedWorkOrder(row)}
                    className={`grid gap-2 px-4 py-3 cursor-pointer border-l-4 transition-all
    ${
      selectedWorkOrder?.id === row.id
        ? "bg-indigo-50 border-l-indigo-600"
        : "bg-gray-50 border-l-transparent"
    } hover:bg-gray-100`}
                    style={{ gridTemplateColumns }}
                  >
                    {TABLE_HEADERS[productionFilter].map((col) => {
                      let value = row[col.key];

                      if (col.key === "pendingQty") {
                        value = Number(value).toFixed(2);
                      }

                      return (
                        <div
                          key={col.key}
                          className={`text-xs truncate ${
                            col.align === "right"
                              ? "text-right font-bold"
                              : "text-gray-700"
                          }`}
                          title={value}
                        >
                          {value}
                        </div>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductionDashboard;
