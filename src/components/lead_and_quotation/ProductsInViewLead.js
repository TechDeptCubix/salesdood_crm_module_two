import React, { useEffect, useState, useRef } from "react";
import Box from "@mui/material/Box";
import { DataGrid, useGridApiRef } from "@mui/x-data-grid";
import addProduct from "../../utils/addProducts.png";
import deleteIcon from "../../utils/delete.png";
import Tooltip from "@mui/material/Tooltip";
import notAllowedSymbol from "../../utils/notAllowedSymbol.svg";
import ProductsTable from "./ProductTable";

const ProductsInViewLead = ({
  productEntryInAllEntries,
  clearProductsList,
  setProductEntries,
  productEntries,
  handleAddRow,
  handleInputChange,
  selectProduct,
  currentProductEntryRowId,
  productData,
  productsInQuotationState,
}) => {
  const tableConfig = {
    title: "Products Of Interest",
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
    specialLogic: {
      useTextarea: false,
      showFOC: false,
      showStockColors: false,
      hideAmountForOptions: false,
    },
  };
  console.log("products From API manipulated", productsInQuotationState);

  const [selectedRows, setSelectedRows] = useState([]);

  const [isSelectedItemCodeCorrect, setIsSelectedItemCodeCorrect] =
    useState(false);

  const toggleSelectAll = () => {
    if (selectedRows?.length === productEntries?.length) {
      setSelectedRows([]); // Unselect all if all are selected
    } else {
      setSelectedRows(productEntries?.map((_, index) => index)); // Select all rows
    }
  };

  // Toggle selection of a row
  const toggleRowSelection = (index) => {
    setSelectedRows(
      (prevSelectedRows) =>
        prevSelectedRows.includes(index)
          ? prevSelectedRows.filter((i) => i !== index) // Remove if already selected
          : [...prevSelectedRows, index] // Add if not selected
    );
  };

  // Delete selected rows before common component
  // const deleteSelectedRows = () => {
  //   const updatedEntries = productEntries.filter(
  //     (_, index) => !selectedRows.includes(index)
  //   );
  //   setProductEntries(updatedEntries);
  //   setSelectedRows([]); // Clear selection after deletion
  //   window.location.reload();
  // };
  const deleteSelectedRows = (selectedRowIndexes) => {
    const updatedEntries = productsInQuotationState.filter(
      (_, index) => !selectedRowIndexes.includes(index)
    );
    setProductEntries(updatedEntries);
    setSelectedRows([]);
    window.location.reload();
  };
  const productsWithImage = productData?.filter(
    (prod) => prod.Imagepath !== ""
  );
  const imagePaths = productsWithImage?.map((prod) => prod.Imagepath);
  // console.log('productsWithImage',productsWithImage)
  // console.log('imagePaths',imagePaths)

  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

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
    const extractedFileSplit = itemFilePath?.split("D:\\bondtime_web_app\\")[1];
    console.log("extractedFileSplit:", extractedFileSplit);
    const extractedFileName = extractedFileSplit?.split(
      "BONDTIME_PRODUCT_IMG\\"
    )[1];

    let imageUrl = `https://sunrise.dyndns-server.com:92/BONDTIME_PRODUCT_IMG/${extractedFileName}`;

    console.log("extractedFileName: imageUrl", imageUrl);
    return imageUrl;
  };

  const getStyleOfChip = () => {
    return "inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-gray-500/10 ring-inset";
  };

  return (
    <ProductsTable
      products={productsInQuotationState}
      productData={productData}
      tableConfig={tableConfig}
      handleAddRow={handleAddRow}
      handleInputChange={handleInputChange}
      selectProduct={selectProduct}
      deleteSelectedRows={deleteSelectedRows}
      currentProductEntryRowId={currentProductEntryRowId}
    />
  );
};

export default ProductsInViewLead;
