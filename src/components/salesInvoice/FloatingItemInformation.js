import React from "react";

const FloatingItemInformation = ({
  itemInfo,
  showSidebar,
  currentLocation = "MAIN SHOP",
}) => {
  const getStoreQuantities = (location) => {
    const baseQuantities = {
      "MAIN SHOP": {
        "Main Store": 45,
        "Store A": 25,
        "Store B": 18,
        "Store C": 32,
      },
      "Virtual Store": {
        "Virtual Main": 60,
        "Virtual A": 30,
        "Virtual B": 22,
        "Virtual C": 15,
      },
      WAREHOUSE: {
        "Warehouse 1": 120,
        "Warehouse 2": 85,
        "Storage A": 40,
        "Storage B": 65,
      },
    };

    return baseQuantities[location] || baseQuantities["MAIN SHOP"];
  };

  const storeQuantities = getStoreQuantities(currentLocation);
  return (
    <div
      className={`fixed top-0 right-0 w-32 h-full bg-white shadow-lg border-l border-gray-300 z-40 transform transition-transform duration-300 ease-in-out ${
        showSidebar ? "translate-x-0" : "translate-x-full"
      }`}
    >
      <div className="p-2 overflow-auto text-xs">
        <h3 className="text-xs font-bold mb-2 border-b pb-1 text-gray-800">
          Stock Info
        </h3>

        <div className="space-y-1.5">
          <div className="flex justify-between items-center py-1 border-b border-gray-100">
            <span className="text-gray-600 text-xs">Qty InHnd:</span>
            <span className="font-bold text-base text-red-600 bg-red-100 px-1 py-0.5 rounded">
              {itemInfo?.qtyInhand || "0"}
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-gray-100">
            <span className="text-gray-600 text-xs">Cash Price:</span>
            <span className="font-bold text-base text-green-600 bg-green-100 px-1 py-0.5 rounded">
              {itemInfo?.cashPrice || "0.00"}
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-gray-100">
            <span className="text-gray-600 text-xs">P.Do Qty:</span>
            <span className="font-bold text-sm bg-gray-100 px-1 py-0.5 rounded">
              {itemInfo?.pDoQty || "0"}
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-gray-100">
            <span className="text-gray-600 text-xs">Cost Avg:</span>
            <span className="font-semibold text-xs bg-yellow-100 px-1 py-0.5 rounded">
              {itemInfo?.costAvg || "0.00"}
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-gray-100">
            <span className="text-gray-600 text-xs">L. Sales:</span>
            <span className="font-semibold text-xs bg-blue-100 px-1 py-0.5 rounded">
              {itemInfo?.lSalesprice || "0.00"}
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-gray-100">
            <span className="text-gray-600 text-xs">LP Cost:</span>
            <span className="font-semibold text-xs bg-purple-100 px-1 py-0.5 rounded">
              {itemInfo?.lpCost || "0.00"}
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-gray-100">
            <span className="text-gray-600 text-xs">L.C. Sales:</span>
            <span className="font-semibold text-xs bg-indigo-100 px-1 py-0.5 rounded">
              {itemInfo?.lCSalesprice || "0.00"}
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-gray-100">
            <span className="text-gray-600 text-xs">P.So Qty:</span>
            <span className="font-bold text-sm bg-orange-100 px-1 py-0.5 rounded">
              {itemInfo?.pSoQty || "0"}
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-gray-100">
            <span className="text-gray-600 text-xs">P.Po Qty:</span>
            <span className="font-bold text-sm bg-teal-100 px-1 py-0.5 rounded">
              {itemInfo?.pPoQty || "0"}
            </span>
          </div>
        </div>

        <div className="mt-3">
          <h4 className="text-xs font-bold mb-1 border-b pb-1 text-gray-800">
            Store Quantities
          </h4>
          <div className="text-xs text-gray-500 mb-2">{currentLocation}</div>
          <div className="space-y-1">
            {Object.entries(storeQuantities).map(([store, qty]) => (
              <div
                key={store}
                className="flex justify-between items-center py-1"
              >
                <span className="text-gray-600 text-xs">{store}:</span>
                <span className="font-bold text-sm bg-blue-200 px-1 py-0.5 rounded">
                  {qty}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FloatingItemInformation;
