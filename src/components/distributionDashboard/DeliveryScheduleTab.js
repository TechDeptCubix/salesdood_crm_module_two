import { Minus, Plus, Search } from "lucide-react";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ItemListDrawerSalesOrder from "./ItemListDrawerSalesOrder";
import ItemListDrawerDeliveryOrder from "./ItemListDrawerDeliveryOrder";

const DeliveryScheduleTab = ({ BASE_URL, COMPANY_CODE, DEPARTMENT }) => {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [salesFilter, setSalesFilter] = useState("All");
  const [customerSearch, setCustomerSearch] = useState("");
  const [workOrders, setWorkOrders] = useState([]);
  const [deliveryOrders, setDeliveryOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingDO, setLoadingDO] = useState(false);
  const [loadingWO, setLoadingWO] = useState(false);
  const [workOrderItemDrawerOpen, setWorkOrderItemDrawerOpen] = useState(false);
  const [selectedSOForWO, setSelectedSOForWO] = useState(null);
  const [fetchingSalesOrderData, setFetchingSalesOrderData] = useState(false);
  const [selectedSOForDO, setSelectedSOForDO] = useState(null);
  const [deliveryItemDrawerOpen, setDeliveryItemDrawerOpen] = useState(false);

  const navigate = useNavigate();
  // pending sales orders
  useEffect(() => {
    fetchPendingSalesOrders();
  }, []);

  //  Pending sales orders
  const fetchPendingSalesOrders = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `${BASE_URL}/api/CRMTaskMainListFilter/${COMPANY_CODE}/DDASH_SOPEND/-/-/-/-/${DEPARTMENT}/1900-01-01/1900-01-01/-/-/-`
      );
      const data = await response.json();

      const mappedOrders = data.map((item) => ({
        customer: item.acname?.trim(),
        sun: item.Sales_Person,
        sunName: item.salespersonName,
        amount: item.amount,
        soNo: item.so_no,
        quoteNo: item.SO_DOC || "",
        age: item.age,
        status: item.so_status,
        account: item.account,
        deptno: item.deptno,
      }));

      setPendingOrders(mappedOrders);
    } catch (error) {
      console.error("Error fetching pending orders:", error);
      setPendingOrders([]);
    } finally {
      setLoading(false);
    }
  };

  //  Delivery orders for selected SO
  const fetchDeliveryOrders = async (soNo) => {
    setLoadingDO(true);
    try {
      const response = await fetch(
        `${BASE_URL}/api/CRMTaskMainListFilter/${COMPANY_CODE}/DDASH_DOLIST/-/-/-/${soNo}/${DEPARTMENT}/1900-01-01/1900-01-01/-/-/-`
      );
      const data = await response.json();

      const mappedDOs = data?.map((item) => ({
        customer: item.acname?.trim(),
        salesPerson: item.sales_person,
        salesPersonName: item.salespersonName,
        amount: item.amount,
        doNo: item.enqid,
        salespersonName: item.salespersonName || "N/A",
        age: item.age,
        status: item.Do_status,
      }));

      setDeliveryOrders(mappedDOs);
    } catch (error) {
      console.error("Error fetching delivery orders:", error);
      setDeliveryOrders([]);
    } finally {
      setLoadingDO(false);
    }
  };

  //  work orders for selected SO
  const fetchWorkOrders = async (soNo) => {
    setLoadingWO(true);
    try {
      const response = await fetch(
        `${BASE_URL}/api/CRMTaskMainListFilter/${COMPANY_CODE}/DDASH_WOLIST/-/-/-/${soNo}/${DEPARTMENT}/1900-01-01/1900-01-01/-/-/-`
      );
      const data = await response.json();

      const mappedWOs = data.map((item) => ({
        customer: item.acname?.trim(),
        amount: item.amount,
        woNo: item.enqid,
        status: item.enq_takenby,
        age: item.age,
        soStatus: item.SO_STATUS,
        quoteNo: item.SO_DOC || "N/A",
      }));

      setWorkOrders(mappedWOs);
    } catch (error) {
      console.error("Error fetching work orders:", error);
      setWorkOrders([]);
    } finally {
      setLoadingWO(false);
    }
  };

  const handleOrderSelect = (order) => {
    setSelectedOrder(order);
    //  related DOs and WOs
    fetchDeliveryOrders(order.soNo);
    fetchWorkOrders(order.soNo);
  };

  // Filter orders based on sales filter and customer search
  const filteredOrders = pendingOrders?.filter((order) => {
    const matchesSales = salesFilter === "All" || order.sun === salesFilter;
    const matchesCustomer = order.customer
      ?.toLowerCase()
      .includes(customerSearch.toLowerCase());
    return matchesSales && matchesCustomer;
  });

  // Unique sales persons for filter
  const uniqueSalesPersons = [...new Set(pendingOrders?.map((o) => o.sun))];

  const getAgeColorClass = (age) => {
    if (age >= 240) return "text-red-600";
    if (age >= 220) return "text-orange-600";
    return "text-blue-600";
  };
  const handleOpenDO = (doNo) => {
    const stateToPass = {
      docNo: doNo,
      mode: "edit",
    };

    navigate("/delivery_order", { state: stateToPass });
  };
  const handleNewWorkOrder = () => {
    if (selectedOrder) {
      setSelectedSOForWO(selectedOrder);
      setWorkOrderItemDrawerOpen(true);
    }
  };
  const handleTransferToWorkOrder = (masterData, selectedItems) => {
    navigate("/work_order", {
      state: {
        transferredData: {
          master: masterData,
          items: selectedItems,
        },
        mode: "new",
      },
    });
  };
  const handleNewDeliveryOrder = () => {
    if (selectedOrder) {
      setSelectedSOForDO(selectedOrder);
      setDeliveryItemDrawerOpen(true);
    }
  };
  const handleTransferToDeliveryOrder = (masterData, selectedItems) => {
    navigate("/delivery_order", {
      state: {
        transferredData: {
          master: masterData,
          items: selectedItems,
        },
        mode: "new",
      },
    });
  };
  const handleOpenWO = (woNo) => {
    const stateToPass = {
      docNo: woNo,
      mode: "edit",
    };
    navigate("/work_order", { state: stateToPass });
  };
  return (
    <div className="flex-1 overflow-hidden p-3 gap-3 grid grid-cols-12">
      <div className="col-span-8 bg-white rounded-lg shadow-md overflow-hidden flex flex-col">
        <div className="px-3 py-2 bg-cyan-50 border-b border-cyan-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-cyan-700">
              Sales Orders - Pending
            </h2>
            <span className="bg-cyan-600 text-white px-2 py-0.5 rounded-full text-xs font-medium">
              {filteredOrders?.length || 0}
            </span>
          </div>
          <div className="flex gap-2">
            <select
              className="px-3 py-1.5 text-sm bg-gray-50 text-gray-700 rounded-md 
             border border-gray-300 shadow-sm 
             focus:outline-none focus:ring-2 focus:ring-cyan-300"
              value={salesFilter}
              onChange={(e) => setSalesFilter(e.target.value)}
            >
              <option value="All">All Sales</option>
              {uniqueSalesPersons.map((sp) => (
                <option key={sp} value={sp}>
                  {sp}
                </option>
              ))}
            </select>

            <div className="relative">
              <Search
                className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={14}
              />
              <input
                type="text"
                placeholder="Customer..."
                className="pl-7 pr-3 py-1.5 text-sm w-48 rounded-md 
             bg-gray-50 border border-gray-300 shadow-sm
             focus:outline-none focus:ring-2 focus:ring-cyan-300"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <p className="text-gray-500">Loading orders...</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {filteredOrders?.map((order, index) => (
                <div
                  key={index}
                  onClick={() => handleOrderSelect(order)}
                  className={`relative rounded-lg p-2.5 cursor-pointer transition-all border ${
                    selectedOrder?.soNo === order.soNo
                      ? "border-cyan-600 bg-cyan-50 shadow-md"
                      : "border-gray-200 hover:border-cyan-300 hover:shadow-sm"
                  }`}
                >
                  <div className="flex  justify-between">
                    <h3
                      className="text-xs font-semibold text-cyan-600 mb-1  flex-1"
                      title={order.customer}
                    >
                      {order.customer}
                    </h3>

                    <span
                      className={`ml-2 px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${getAgeColorClass(
                        order.age
                      )}`}
                    >
                      {order.age} Days
                    </span>
                  </div>

                  <p className="text-[11px] text-gray-500 mb-1">{order.sun}</p>

                  <p className="text-base font-bold text-gray-800 mb-2">
                    {order.amount.toFixed(2)}
                  </p>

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
                        {order.quoteNo || "N/A"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="col-span-4 flex flex-col gap-3">
        {selectedOrder ? (
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg shadow-md p-3 border border-cyan-200">
            <div className="mb-2 pb-1 border-b border-cyan-200">
              <h3 className="text-sm font-semibold text-cyan-700 leading-tight truncate">
                {selectedOrder.customer}
              </h3>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-600">SO No:</span>
                <span className="font-semibold text-gray-800">
                  {selectedOrder.soNo}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className="font-semibold text-gray-800">
                  {selectedOrder.status}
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

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="px-3 py-2 bg-green-50 border-b border-green-100 flex items-center justify-between sticky top-0 z-10">
            <h2 className="text-xs font-semibold text-green-700 flex items-center gap-1">
              Delivery Orders
              {selectedOrder && (
                <>
                  <Minus size={12} />
                  {selectedOrder.soNo}
                </>
              )}
            </h2>
            <button
              onClick={handleNewDeliveryOrder}
              disabled={!selectedOrder}
              className="flex items-center gap-1 px-2 py-1 bg-green-600 text-white rounded text-xs font-medium hover:bg-green-700 transition-all"
            >
              <Plus size={12} /> New
            </button>
          </div>

          <div className="p-2 max-h-96 overflow-y-auto">
            {loadingDO ? (
              <div className="flex items-center justify-center h-24">
                <p className="text-gray-400 text-xs">Loading...</p>
              </div>
            ) : selectedOrder ? (
              deliveryOrders?.length > 0 ? (
                deliveryOrders.map((order, index) => {
                  const isInvoiced =
                    order.status === "INVOICED" || order.status === "Invoiced";

                  return (
                    <div
                      key={index}
                      onClick={
                        !isInvoiced ? () => handleOpenDO(order.doNo) : undefined
                      }
                      className={`rounded-lg p-2.5 border mb-2 shadow-sm
              ${
                isInvoiced
                  ? "bg-gray-100 border-gray-200 cursor-not-allowed opacity-60"
                  : "bg-green-50 border-green-200 cursor-pointer hover:bg-green-100"
              }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                          <p
                            className="text-xs font-semibold text-orange-700 truncate max-w-[140px]"
                            title={order.customer}
                          >
                            {order.customer}
                          </p>

                          <span
                            className={`uppercase px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap
                    ${
                      isInvoiced
                        ? "bg-gray-200 text-gray-600"
                        : "bg-red-100 text-red-700"
                    }`}
                          >
                            {order.status}
                          </span>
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
                          <p className="text-gray-600">SalesPerson:</p>
                          <p className="font-semibold text-gray-800">
                            {order.salespersonName}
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
                  );
                })
              ) : (
                <div className="flex items-center justify-center h-24">
                  <p className="text-gray-400 text-xs">
                    No delivery orders found
                  </p>
                </div>
              )
            ) : (
              <div className="flex items-center justify-center h-24">
                <p className="text-gray-400 text-xs">No order selected</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="px-3 py-2 bg-orange-50 border-b border-orange-100 flex items-center justify-between sticky top-0 z-10">
            <h2 className="text-xs font-semibold text-orange-700 flex items-center gap-1">
              Work Orders
              {selectedOrder && (
                <>
                  <Minus size={12} />
                  {selectedOrder.soNo}
                </>
              )}
            </h2>

            <button
              onClick={handleNewWorkOrder}
              disabled={!selectedOrder}
              className="flex items-center gap-1 px-2 py-1 bg-orange-600 text-white rounded text-xs font-medium hover:bg-orange-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus size={12} /> New
            </button>
          </div>

          <div className="p-2 max-h-96 overflow-y-auto">
            {loadingWO ? (
              <div className="flex items-center justify-center h-24">
                <p className="text-gray-400 text-xs">Loading...</p>
              </div>
            ) : selectedOrder ? (
              workOrders.length > 0 ? (
                workOrders.map((order, index) => (
                  <div
                    key={index}
                    onClick={() => handleOpenWO(order.woNo)}
                    className="bg-orange-50 rounded-lg p-3 border border-orange-200 mb-2 shadow-sm cursor-pointer"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        <p
                          className="text-xs font-semibold text-orange-700 truncate max-w-[140px]"
                          title={order.customer}
                        >
                          {order.customer}
                        </p>

                        <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap">
                          {order.status}
                        </span>
                      </div>

                      <p className="text-base font-bold text-gray-800">
                        {order.amount.toFixed(2)}
                      </p>
                    </div>

                    {/* Details */}
                    <div className="grid grid-cols-3 gap-y-2 text-xs mt-2">
                      <div>
                        <p className="text-gray-600">WO No:</p>
                        <p className="font-semibold text-gray-800">
                          {order.woNo}
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-600">Age:</p>
                        <p
                          className={`font-bold ${getAgeColorClass(order.age)}`}
                        >
                          {order.age} Days
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-600">Quote No:</p>
                        <p className="font-semibold text-gray-800">
                          {order.quoteNo}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex items-center justify-center h-24">
                  <p className="text-gray-400 text-xs">No work orders found</p>
                </div>
              )
            ) : (
              <div className="flex items-center justify-center h-24">
                <p className="text-gray-400 text-xs">No order selected</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <ItemListDrawerSalesOrder
        selectedOrder={selectedSOForWO}
        drawerOpen={workOrderItemDrawerOpen}
        handleCloseDrawer={() => setWorkOrderItemDrawerOpen(false)}
        onTransferItems={handleTransferToWorkOrder}
        fetchingSalesOrderData={fetchingSalesOrderData}
        BASE_URL={BASE_URL}
        COMPANY_CODE={COMPANY_CODE}
        DEPARTMENT={DEPARTMENT}
      />
      <ItemListDrawerDeliveryOrder
        selectedOrder={selectedSOForDO}
        drawerOpen={deliveryItemDrawerOpen}
        handleCloseDrawer={() => setDeliveryItemDrawerOpen(false)}
        onTransferItems={handleTransferToDeliveryOrder}
        BASE_URL={BASE_URL}
        COMPANY_CODE={COMPANY_CODE}
        DEPARTMENT={DEPARTMENT}
      />
    </div>
  );
};

export default DeliveryScheduleTab;
