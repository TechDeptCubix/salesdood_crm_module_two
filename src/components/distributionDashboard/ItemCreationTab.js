import React from "react";

const ItemCreationTab = ({ selectedOrder }) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden p-4">
      <h2 className="text-sm font-semibold text-cyan-700 mb-4">
        Item Creation
      </h2>
      {selectedOrder ? (
        <div className="text-sm text-gray-600">
          Item creation content for {selectedOrder.customer}
        </div>
      ) : (
        <div className="flex items-center justify-center h-32">
          <p className="text-gray-400 text-xs">
            Select an order to create items
          </p>
        </div>
      )}
    </div>
  );
};

export default ItemCreationTab;
