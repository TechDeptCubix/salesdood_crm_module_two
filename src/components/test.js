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
            <div className="grid grid-cols-3 gap-2"> {/* Changed to grid-cols-3 to use wider space */}
              {pendingOrders.map((order, index) => (
                <div
                  key={index}
                  onClick={() => setSelectedOrder(order)}
                  className={`rounded-lg p-2.5 cursor-pointer transition-all border ${
                    selectedOrder?.soNo === order.soNo
                      ? "border-cyan-600 bg-cyan-50 shadow-md"
                      : "border-gray-200 hover:border-cyan-300 hover:shadow-sm"
                  }`}
                >
                  <h3
                    className="text-xs font-semibold text-cyan-600 mb-1 leading-tight truncate"
                    title={order.customer}
                  >
                    {order.customer}
                  </h3>
                  <p className="text-xs text-gray-500 mb-1">{order.sun}</p>
                  <p className="text-base font-bold text-gray-800 mb-2">
                    {order.amount.toFixed(2)}
                  </p>
                  <div className="bg-yellow-50 rounded p-1.5 space-y-0.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-600">SO:</span>
                      <span className="font-semibold text-gray-800">
                        {order.soNo}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Age:</span>
                      <span
                        className={`font-bold ${getAgeColorClass(order.age)}`}
                      >
                        {order.age}d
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
          {/* Selected Order Details (Now in the new, consolidated right column) */}
          {selectedOrder ? (
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg shadow-md p-3 border border-cyan-200">
              <h3 className="text-xs font-semibold text-cyan-700 mb-2">
                Selected Sales Order Details
              </h3>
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
                <div className="pt-1 border-t border-cyan-200">
                  <p className="text-gray-600 text-xs font-medium mb-1">
                    Customer:
                  </p>
                  <p className="font-semibold text-gray-800 text-xs leading-tight">
                    {selectedOrder.customer}
                  </p>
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
                              {order.age}d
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
                            <p className="font-semibold text-gray-800">QuoteNo</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Age:</p>
                            <p
                              className={`font-bold ${getAgeColorClass(order.age)}`}
                            >
                              {order.age}d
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

