import React, { useEffect, useState, useRef } from "react";
import Tooltip from "@mui/material/Tooltip";
import addProduct from "../../utils/addProducts.png";
import notAllowedSymbol from "../../utils/notAllowedSymbol.svg";

const ProductsTable = ({
  // Data props
  products = [],
  productData = [],

  // Configuration props
  tableConfig = {},

  // Event handlers
  handleAddRow,
  handleInputChange,
  selectProduct,
  deleteSelectedRows,
  setCurrentF2ItemForSearchPopup,

  // State props
  currentProductEntryRowId,
  showDropdown,
  setShowDropdown,
}) => {
  const [selectedRows, setSelectedRows] = useState([]);
  const dropdownRef = useRef(null);

  // Default configuration
  const defaultConfig = {
    title: "Products Of Interest",
    showAddButton: true,
    showDeleteButton: true,
    showSelectAll: true,
    minHeight: "300px",
    tableMinHeight: "220px",
    columns: {
      checkbox: true,
      custRef: false,
      itemCode: true,
      description: true,
      image: true,
      unit: true,
      currentStock: false,
      quantity: true,
      price: true,
      amount: true,
      sampleQty: false,
      status: false,
    },
    fieldMappings: {
      itemCode: { api: "Prod_code", local: "itemCode" },
      description: { api: "Prod_Description", local: "itemDescription" },
      unit: { api: "Prod_Unit", local: "itemUnit" },
      quantity: { api: "Prod_Qty", local: "itemQuantity" },
      price: { api: "Prod_Price", local: "itemPrice" },
      image: { api: "prod_imagepath", local: "itemImage" },
    },
    specialLogic: {
      useTextarea: false,
      showFOC: false,
      showStockColors: false,
      hideAmountForOptions: false,
      conditionalColumns: null,
    },
  };

  const config = { ...defaultConfig, ...tableConfig };
  const url = window.location.pathname;

  const toggleSelectAll = () => {
    if (selectedRows?.length === products?.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(products?.map((_, index) => index));
    }
  };

  const toggleRowSelection = (index) => {
    setSelectedRows((prevSelectedRows) =>
      prevSelectedRows.includes(index)
        ? prevSelectedRows.filter((i) => i !== index)
        : [...prevSelectedRows, index]
    );
  };

  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setShowDropdown(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const fetchItemImage = (itemFilePath) => {
    if (!itemFilePath) return "";

    const extractedFileSplit = itemFilePath?.split("D:\\bondtime_web_app\\")[1];
    const extractedFileName = extractedFileSplit?.split(
      "BONDTIME_PRODUCT_IMG\\"
    )[1];

    return `https://sunrise.dyndns-server.com:92/BONDTIME_PRODUCT_IMG/${extractedFileName}`;
  };

  const getStyleOfChip = () => {
    return "inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-gray-500/10 ring-inset";
  };

  const getFieldValue = (row, fieldKey) => {
    const mapping = config.fieldMappings[fieldKey];
    if (!mapping) return row[fieldKey] || "";
    return row[mapping.api] || row[mapping.local] || "";
  };

  const getFieldKey = (row, fieldKey) => {
    const mapping = config.fieldMappings[fieldKey];
    if (!mapping) return fieldKey;
    return row[mapping.api] ? mapping.api : mapping.local;
  };

  const calcHeight = (e) => {
    return e.target.scrollHeight;
  };

  const moveCaretToEnd = (el) => {
    if (typeof el.selectionStart == "number") {
      el.selectionStart = el.selectionEnd = el.value.length;
    } else if (typeof el.createTextRange != "undefined") {
      el.focus();
      var range = el.createTextRange();
      range.collapse(false);
      range.select();
    }
  };

  const renderDescriptionField = (row, index) => {
    const value = getFieldValue(row, "description");
    const fieldKey = getFieldKey(row, "description");

    if (config.specialLogic.useTextarea) {
      return (
        <textarea
          style={{ height: "35px" }}
          onFocus={(e) => {
            e.target.style.height = "auto";
            e.target.style.height = calcHeight(e) + "px";
            e.target.selectionStart = e.target.value.length;
            moveCaretToEnd(e.target);
            window.setTimeout(() => moveCaretToEnd(e.target), 1);
          }}
          onInput={(e) => {
            e.target.style.height = "auto";
            e.target.style.height = calcHeight(e) + "px";
          }}
          className="w-full"
          value={value}
          onChange={(e) => handleInputChange(row.id, fieldKey, e.target.value)}
        />
      );
    }

    return (
      <input
        type="text"
        value={value}
        onChange={(e) => handleInputChange(row.id, fieldKey, e.target.value)}
        className="w-full p-1 border-none text-xs font-thin focus:outline-none focus:ring-0 text-left"
      />
    );
  };

  const renderPriceField = (row) => {
    const value = getFieldValue(row, "price");
    const fieldKey = getFieldKey(row, "price");

    if (config.specialLogic.showFOC && row.itemFoc === "FOC") {
      return (
        <p
          style={{
            display: "inline-flex",
            justifyContent: "center",
            width: "100%",
          }}
        >
          <span>FOC</span>
        </p>
      );
    }

    return (
      <input
        type="text"
        value={value}
        onChange={(e) => handleInputChange(row.id, fieldKey, e.target.value)}
        className="w-full p-1 border-none focus:outline-none focus:ring-0 text-center"
      />
    );
  };

  const renderAmountField = (row) => {
    const quantity = getFieldValue(row, "quantity");
    const price = getFieldValue(row, "price");

    if (config.specialLogic.showFOC && row.itemFoc === "FOC") {
      return (
        <p
          style={{
            display: "inline-flex",
            justifyContent: "center",
            width: "100%",
          }}
        >
          <span>0</span>
        </p>
      );
    }

    if (
      config.specialLogic.hideAmountForOptions &&
      (row.itemCustRef === "OPT" || row.itemCustRef === "OPTION")
    ) {
      return (
        <input
          type="text"
          value=""
          readOnly
          className="w-full p-0 border-none cursor-not-allowed focus:outline-none focus:ring-0 text-center"
        />
      );
    }

    const amount = quantity === "" ? "-/-" : quantity * price;

    return (
      <input
        type="text"
        value={amount}
        readOnly
        className="w-full p-0 border-none cursor-not-allowed focus:outline-none focus:ring-0 text-center"
      />
    );
  };

  const renderCurrentStockField = (row) => {
    const stock = row.itemCurrentStock;

    if (config.specialLogic.showStockColors) {
      const backgroundColor =
        Number(stock) === 0 && stock !== "" ? "#f00" : "#f7f7f7";
      return <div style={{ backgroundColor, padding: "6px" }}>{stock}</div>;
    }

    return (
      <input
        type="text"
        value={stock}
        onChange={(e) =>
          handleInputChange(row.id, "itemCurrentStock", e.target.value)
        }
        className="w-full p-1 border-none focus:outline-none focus:ring-0 text-center"
      />
    );
  };

  const shouldShowConditionalColumns = () => {
    if (config.specialLogic.conditionalColumns) {
      return config.specialLogic.conditionalColumns(url);
    }
    return true;
  };

  return (
    <div
      className=" rounded py-4"
      style={{ minHeight: config.minHeight }}
    >
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-thin">{config.title}</h2>
        <div className="flex gap-2">
          {config.showAddButton && (
            <button
              className="p-2"
              onClick={(e) => handleAddRow(e, selectedRows || null)}
            >
              <img src={addProduct} alt="addProduct-icon" className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div
        className="overflow-x-auto"
        style={{ minHeight: config.tableMinHeight }}
      >
        {config.showDeleteButton && selectedRows?.length > 0 && (
          <button
            onClick={() => deleteSelectedRows(selectedRows)}
            disabled={selectedRows?.length === 0}
            className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 mb-2"
          >
            Delete Selected
          </button>
        )}

        <table className="min-w-full bg-white border border-gray-300">
          <thead>
            <tr className="bg-gray-200 rounded">
              {config.columns.checkbox && (
                <th className="border px-2 py-1 text-center">
                  {config.showSelectAll && (
                    <input
                      className="rounded border border-sm shadow"
                      type="checkbox"
                      onChange={toggleSelectAll}
                      checked={
                        selectedRows?.length === products?.length &&
                        products?.length > 0
                      }
                    />
                  )}
                </th>
              )}

              {config.columns.custRef && (
                <th className="px-1 py-0.5 font-normal border">Cust Ref</th>
              )}

              {config.columns.itemCode && (
                <th className="px-1 py-0.5 font-normal border">Item Code</th>
              )}

              {config.columns.description && (
                <th className="px-1 py-0.5 font-normal w-[300px] border">
                  Description
                </th>
              )}

              {config.columns.image && (
                <th className="px-1 py-0.5 font-normal border">Image</th>
              )}

              {config.columns.unit && (
                <th className="px-1 py-0.5 font-normal border">Unit</th>
              )}

              {config.columns.currentStock && (
                <th className="px-1 py-0.5 font-normal border">Curr Stock</th>
              )}

              {config.columns.quantity && (
                <th className="px-1 py-0.5 font-normal border">Qty</th>
              )}

              {config.columns.price && (
                <th className="px-1 py-0.5 font-normal border">Price</th>
              )}

              {config.columns.amount && (
                <th className="px-1 py-0.5 font-normal border">Amnt</th>
              )}

              {config.columns.sampleQty && shouldShowConditionalColumns() && (
                <th className="px-1 py-0.5 font-normal border">Sample Qty</th>
              )}

              {config.columns.status && shouldShowConditionalColumns() && (
                <th className="px-1 py-0.5 font-normal border">Status</th>
              )}
            </tr>
          </thead>

          <tbody>
            {products?.map((row, index) => (
              <tr key={index} className="text-sm">
                {config.columns.checkbox && (
                  <td className="border w-[20px] text-center">
                    <input
                      type="checkbox"
                      className="rounded border border-sm shadow"
                      checked={selectedRows.includes(index)}
                      onChange={() => toggleRowSelection(index)}
                    />
                  </td>
                )}

                {config.columns.custRef && (
                  <td className="border w-[70px] text-center">
                    <input
                      type="text"
                      value={row.itemCustRef}
                      onChange={(e) =>
                        handleInputChange(row.id, "itemCustRef", e.target.value)
                      }
                      className="w-full p-1 border-none focus:outline-none focus:ring-0 text-center"
                    />
                  </td>
                )}

                {config.columns.itemCode && (
                  <td className="border relative w-[150px]">
                    <Tooltip title={getFieldValue(row, "itemCode")} arrow>
                      <input
                        type="text"
                        autoComplete="off"
                        value={getFieldValue(row, "itemCode")}
                        onChange={(e) =>
                          handleInputChange(
                            row.id,
                            getFieldKey(row, "itemCode"),
                            e.target.value
                          )
                        }
                        placeholder="Enter Item Code"
                        className={`w-full border-none p-1 font-normal text-sm focus:outline-none focus:ring-0 bg-transparent`}
                        onFocus={() => {
                          setCurrentF2ItemForSearchPopup(row);
                          setShowDropdown(true);
                        }}
                      />

                      {currentProductEntryRowId === row.id &&
                        showDropdown &&
                        productData &&
                        getFieldValue(row, "itemCode")?.length > 0 && (
                          <div
                            ref={dropdownRef}
                            style={{ width: "60rem" }}
                            className="absolute top-15 left-0 bg-gray-100 max-h-[300px] overflow-y-auto scrollbar-thin shadow-lg z-50 border border-gray-300"
                          >
                            {productData
                              ?.filter((product) => product.Code)
                              ?.map((product, idx) => (
                                <div key={idx} style={{ marginBottom: "10px" }}>
                                  <div
                                    onClick={() => selectProduct(product.Code)}
                                    className="px-1 py-0.5 border bg-white hover:bg-gray-200"
                                  >
                                    <p className="font-semibold">
                                      {product.Code}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                      {product.Description}
                                    </p>
                                    <div>
                                      <span className={getStyleOfChip()}>
                                        Group: {product.Group}
                                      </span>
                                      <span className={getStyleOfChip()}>
                                        Subgroup: {product.Sgroup}
                                      </span>
                                      <span className={getStyleOfChip()}>
                                        Stock: {product.Stock}
                                      </span>
                                      <span className={getStyleOfChip()}>
                                        Ord Pending: {product.Ord_Pend}
                                      </span>
                                      <span className={getStyleOfChip()}>
                                        PO Pending: {product.Po_Pend}
                                      </span>
                                      <span className={getStyleOfChip()}>
                                        Selprice: {product.SelPrice}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                          </div>
                        )}
                    </Tooltip>
                  </td>
                )}

                {config.columns.description && (
                  <Tooltip title={getFieldValue(row, "description")} arrow>
                    <td className="border">
                      {renderDescriptionField(row, index)}
                    </td>
                  </Tooltip>
                )}

                {config.columns.image && (
                  <td className="border w-[70px] text-center p-1">
                    <div className="flex justify-center items-center h-full">
                      {getFieldValue(row, "image") ? (
                        <img
                          src={fetchItemImage(getFieldValue(row, "image"))}
                          alt="Product"
                          className="w-6 h-6 object-cover rounded-md mx-auto"
                          onError={(e) => {
                            e.target.style.display = "none";
                          }}
                        />
                      ) : (
                        <img
                          src={notAllowedSymbol}
                          alt="Upload"
                          className="w-6 h-6 object-cover border rounded-md"
                        />
                      )}
                    </div>
                  </td>
                )}

                {config.columns.unit && (
                  <td className="border w-[70px] text-center">
                    <input
                      type="text"
                      value={getFieldValue(row, "unit")}
                      onChange={(e) =>
                        handleInputChange(
                          row.id,
                          getFieldKey(row, "unit"),
                          e.target.value
                        )
                      }
                      className="w-full p-1 border-none focus:outline-none focus:ring-0 text-center"
                    />
                  </td>
                )}

                {config.columns.currentStock && (
                  <td className="border w-[80px] text-center">
                    {renderCurrentStockField(row)}
                  </td>
                )}

                {config.columns.quantity && (
                  <td className="border w-[40px]">
                    <input
                      type="text"
                      value={getFieldValue(row, "quantity")}
                      onChange={(e) =>
                        handleInputChange(
                          row.id,
                          getFieldKey(row, "quantity"),
                          e.target.value
                        )
                      }
                      className="w-full p-1 border-none focus:outline-none focus:ring-0 text-center"
                    />
                  </td>
                )}

                {config.columns.price && (
                  <td className="border w-[40px]">{renderPriceField(row)}</td>
                )}

                {config.columns.amount && (
                  <td className="border w-[30px] text-center">
                    {renderAmountField(row)}
                  </td>
                )}

                {config.columns.sampleQty && shouldShowConditionalColumns() && (
                  <td className="border w-[70px] text-center">
                    <input
                      type="text"
                      disabled={
                        row.Have_Sample?.toUpperCase()?.trim() === "APPROVED"
                      }
                      value={row.sample_quantity_requested}
                      onChange={(e) =>
                        handleInputChange(
                          row.id,
                          "sample_quantity_requested",
                          e.target.value
                        )
                      }
                      className="w-full p-1 border-none focus:outline-none focus:ring-0 text-center"
                    />
                  </td>
                )}

                {config.columns.status && shouldShowConditionalColumns() && (
                  <td className="border w-[70px] text-center">
                    <p>{row.Have_Sample}</p>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>

        {config.showAddButton && (
          <div className="text-right gap-2">
            <button className="p-2" onClick={(e) => handleAddRow(e)}>
              <img src={addProduct} alt="addProduct-icon" className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductsTable;
