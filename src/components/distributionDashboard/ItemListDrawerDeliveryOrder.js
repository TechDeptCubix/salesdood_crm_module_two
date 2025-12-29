// src/components/deliveryOrder/ItemListDrawerDeliveryOrder.js

import {
  Checkbox,
  Drawer,
  IconButton,
  InputAdornment,
  TextField,
} from "@mui/material";
import { Loader2, Package, Search, X } from "lucide-react";
import React, { useEffect, useState } from "react";

const ItemListDrawerDeliveryOrder = ({
  selectedOrder,
  drawerOpen,
  handleCloseDrawer,
  onTransferItems,
  BASE_URL,
  COMPANY_CODE,
  DEPARTMENT,
}) => {
  const [soItems, setSoItems] = useState([]);
  const [itemSearchTerm, setItemSearchTerm] = useState("");
  const [checkedItems, setCheckedItems] = useState({});
  const [itemQuantities, setItemQuantities] = useState({});
  const [loadingItems, setLoadingItems] = useState(false);

  // Fetch Sales Order details when drawer opens or selectedOrder changes
  useEffect(() => {
    if (drawerOpen && selectedOrder?.soNo) {
      fetchSalesOrderItems(selectedOrder.soNo);
    }
  }, [drawerOpen, selectedOrder]);

  const fetchSalesOrderItems = async (soNo) => {
    setLoadingItems(true);
    try {
      const response = await fetch(
        `${BASE_URL}/api/DocumentEditDetails/${COMPANY_CODE}/SORDPEND/${soNo}/${DEPARTMENT}`
      );
      if (!response.ok) throw new Error("Failed to fetch SO details");

      const data = await response.json();

      // Handle both array and single object responses
      const itemsData = Array.isArray(data) ? data : [data];
      setSoItems(itemsData);

      // Initialize quantities and checked items
      const initialQuantities = {};
      const initialChecked = {};
      itemsData.forEach((item, index) => {
        const itemKey = `so_${index}`;
        initialQuantities[itemKey] = Number(
          item.Ord_Pend_Qty || item.so_qty || 0
        );
        initialChecked[itemKey] = false;
      });
      setItemQuantities(initialQuantities);
      setCheckedItems(initialChecked);
    } catch (error) {
      console.error("Error fetching SO items:", error);
      setSoItems([]);
    } finally {
      setLoadingItems(false);
    }
  };

  const handleQuantityChange = (itemKey, newQty) => {
    const itemIndex = parseInt(itemKey.split("_")[1]);
    const maxQty = Number(
      soItems[itemIndex].Ord_Pend_Qty || soItems[itemIndex].so_qty || 0
    );
    if (newQty > maxQty) return;
    setItemQuantities((prev) => ({
      ...prev,
      [itemKey]: newQty,
    }));
  };

  const handleCheckboxToggle = (itemKey) => {
    setCheckedItems((prev) => ({
      ...prev,
      [itemKey]: !prev[itemKey],
    }));
  };

  const handleSelectAll = (selectAll) => {
    const newCheckedItems = {};
    soItems.forEach((_, index) => {
      newCheckedItems[`so_${index}`] = selectAll;
    });
    setCheckedItems(newCheckedItems);
  };

  const filteredItems = soItems.filter((item) => {
    const searchLower = itemSearchTerm.toLowerCase();
    return (
      item.so_icode?.toLowerCase().includes(searchLower) ||
      item.idesc?.toLowerCase().includes(searchLower) ||
      item.Item_Description?.toLowerCase().includes(searchLower) ||
      false
    );
  });

  const getSelectedItems = () => {
    return soItems
      .map((item, index) => {
        const itemKey = `so_${index}`;
        if (checkedItems[itemKey]) {
          return {
            ...item,
            qty:
              itemQuantities[itemKey] ||
              Number(item.Ord_Pend_Qty || item.so_qty || 0),
          };
        }
        return null;
      })
      .filter(Boolean);
  };

  const handleTransfer = () => {
    const selectedItems = getSelectedItems();
    if (selectedItems.length > 0) {
      onTransferItems(soItems[0], selectedItems);
      handleCloseDrawer();
    }
  };

  const hasAnyChecked = Object.values(checkedItems).some((val) => val);
  const checkedCount = Object.values(checkedItems).filter((val) => val).length;
  const isAllSelected = () => Object.values(checkedItems).every((val) => val);
  const isSomeSelected = () =>
    Object.values(checkedItems).some((val) => val) && !isAllSelected();

  return (
    <Drawer
      anchor="right"
      open={drawerOpen}
      onClose={handleCloseDrawer}
      PaperProps={{
        sx: { width: { xs: "100%", sm: 700 } },
      }}
    >
      <div className="flex flex-col h-full">
        <div className="flex-shrink-0 px-4 py-3 border-b border-gray-200 bg-gradient-to-r from-green-600 to-green-700">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">
                Sales Order Items{" "}
              </h3>
              <p className="text-sm text-green-100 mt-0.5">
                {selectedOrder?.soNo} • {selectedOrder?.customer}
              </p>
            </div>
            <IconButton
              onClick={handleCloseDrawer}
              sx={{
                color: "white",
                "&:hover": { bgcolor: "rgba(255,255,255,0.1)" },
              }}
            >
              <X className="w-5 h-5" />
            </IconButton>
          </div>
        </div>

        {/* Item Search Field */}
        <div className="flex-shrink-0 px-4 py-3 border-b border-gray-200 bg-gray-50">
          <TextField
            fullWidth
            size="small"
            placeholder="Search items by code or description..."
            value={itemSearchTerm}
            onChange={(e) => setItemSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search className="w-4 h-4 text-gray-400" />
                </InputAdornment>
              ),
              endAdornment: itemSearchTerm && (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    onClick={() => setItemSearchTerm("")}
                    edge="end"
                  >
                    <X className="w-4 h-4" />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-2">
              <Checkbox
                size="small"
                checked={isAllSelected()}
                indeterminate={isSomeSelected()}
                onChange={(e) => handleSelectAll(e.target.checked)}
                sx={{ padding: "4px" }}
              />
              <span className="text-xs text-gray-700 font-medium">
                Select All
              </span>
            </div>
            <button
              onClick={handleTransfer}
              disabled={!hasAnyChecked}
              className={`px-4 py-2 text-sm font-medium text-white rounded-md transition-colors ${
                hasAnyChecked
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-green-200 cursor-not-allowed"
              }`}
              title={
                hasAnyChecked
                  ? `${checkedCount} items selected`
                  : "No items selected"
              }
            >
              Create Delivery Order ({checkedCount})
            </button>
          </div>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {loadingItems ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-green-600 mr-2" />
              <span className="text-sm text-gray-600">
                Loading sales order items...
              </span>
            </div>
          ) : filteredItems.length > 0 ? (
            <div className="space-y-3">
              {filteredItems.map((item, index) => {
                const originalIndex = soItems.indexOf(item);
                const itemKey = `so_${originalIndex}`;
                const currentQty =
                  itemQuantities[itemKey] ||
                  Number(item.Ord_Pend_Qty || item.so_qty || 0);
                const originalQty = Number(
                  item.Ord_Pend_Qty || item.so_qty || 0
                );
                const avlQty = Number(item.avl_qty || 0);
                const isChecked = checkedItems[itemKey] || false;

                return (
                  <div
                    key={itemKey}
                    className={`bg-white border rounded-lg p-4 hover:shadow-md transition-shadow ${
                      isChecked
                        ? "border-green-300 bg-green-50/30"
                        : "border-gray-200"
                    }`}
                  >
                    {/* Item Header with Checkbox */}
                    <div className="flex items-start gap-3 mb-3">
                      <Checkbox
                        checked={isChecked}
                        onChange={() => handleCheckboxToggle(itemKey)}
                        sx={{ padding: "4px", marginTop: "-4px" }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <div>
                            <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded">
                              {item.so_icode?.trim() || "-"}
                            </span>
                            <span className="text-xs text-gray-500">
                              Line #{index + 1}
                            </span>
                          </div>
                          {/* <p className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded">
                            No Stock
                          </p> */}
                        </div>
                        <h4 className="text-sm font-medium text-gray-900 line-clamp-2">
                          {item.Item_Description || item.idesc || "-"}
                        </h4>
                      </div>
                    </div>

                    {/* Item Details Grid */}
                    <div className="grid grid-cols-4 gap-3">
                      <div>
                        <p className="text-xs text-gray-500 mb-1.5">
                          <span className="inline-flex items-center gap-1">
                            SO Qty
                            <span className="inline-block w-2 h-2 bg-blue-500 rounded-full"></span>
                          </span>
                        </p>
                        <p className="text-sm font-semibold text-blue-600">
                          {Number(item.so_qty || 0).toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1.5">
                          <span className="inline-flex items-center gap-1">
                            Pending Qty
                            <span className="inline-block w-2 h-2 bg-purple-500 rounded-full"></span>
                          </span>
                        </p>
                        <p className="text-sm font-semibold text-purple-600">
                          {originalQty.toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1.5">
                          <span className="inline-flex items-center gap-1">
                            Avl Qty
                            <span
                              className={`inline-block w-2 h-2 rounded-full ${
                                avlQty === 0
                                  ? "bg-red-500"
                                  : avlQty < originalQty
                                  ? "bg-amber-500"
                                  : "bg-green-500"
                              }`}
                            ></span>
                          </span>
                        </p>

                        <p
                          className={`text-sm font-semibold ${
                            avlQty === 0
                              ? "text-red-600"
                              : avlQty < originalQty
                              ? "text-amber-600"
                              : "text-green-600"
                          }`}
                        >
                          {avlQty.toFixed(2)}
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs text-gray-500 mb-1.5">
                          <span className="inline-flex items-center gap-1">
                            DO Qty
                            <span className="inline-block w-2 h-2 bg-green-500 rounded-full"></span>
                          </span>
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            max={originalQty}
                            value={currentQty}
                            onChange={(e) => {
                              const value = parseFloat(e.target.value) || 0;
                              if (value > originalQty) return;
                              handleQuantityChange(itemKey, value);
                            }}
                            disabled={!isChecked}
                            className="flex-1 px-2 py-1 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
                            placeholder="0"
                          />
                          <button
                            onClick={() =>
                              handleQuantityChange(itemKey, originalQty)
                            }
                            disabled={!isChecked}
                            className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                          >
                            Max
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : itemSearchTerm ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <Search className="w-12 h-12 mb-3 opacity-40" />
              <p className="text-sm">No items match your search</p>
              <p className="text-xs text-gray-400 mt-1">
                Try different keywords
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <Package className="w-12 h-12 mb-3 opacity-40" />
              <p className="text-sm">No items found</p>
            </div>
          )}
        </div>
      </div>
    </Drawer>
  );
};

export default ItemListDrawerDeliveryOrder;
