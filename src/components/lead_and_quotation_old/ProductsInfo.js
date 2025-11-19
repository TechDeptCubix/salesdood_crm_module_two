import React, { useEffect, useState, useRef } from "react";
import ProductsTable from "./ProductTable";

const ProductsInfo = ({
  productEntryInAllEntries,
  clearProductsList,
  setProductEntries,
  productEntries,
  handleAddRow,
  handleInputChange,
  selectProduct,
  currentProductEntryRowId,
  productData,
  setCurrentF2ItemForSearchPopup,
}) => {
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

  // Delete selected rows (before common component)
  // const deleteSelectedRows = () => {
  //   const updatedEntries = productEntries.filter(
  //     (_, index) => !selectedRows.includes(index)
  //   );
  //   setProductEntries(updatedEntries);
  //   setSelectedRows([]); // Clear selection after deletion
  // };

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

  const tableConfig = {
    title: "Products Of Interest",
    columns: {
      checkbox: true,
      custRef: false,
      itemCode: true,
      description: true,
      image: true,
      unit: true,
      currentStock: true,
      quantity: true,
      price: true,
      amount: true,
      sampleQty: false,
      status: false,
    },
    specialLogic: {
      useTextarea: false,
      showFOC: false,
      showStockColors: true,
      hideAmountForOptions: false,
    },
  };

  const deleteSelectedRows = (selectedRowIndexes) => {
    const updatedEntries = productEntries.filter(
      (_, index) => !selectedRowIndexes.includes(index)
    );
    setProductEntries(updatedEntries);
    window.location.reload();
  };

  return (
    <ProductsTable
      products={productEntries}
      productData={productData}
      tableConfig={tableConfig}
      handleAddRow={handleAddRow}
      handleInputChange={handleInputChange}
      selectProduct={selectProduct}
      deleteSelectedRows={deleteSelectedRows}
      setCurrentF2ItemForSearchPopup={setCurrentF2ItemForSearchPopup}
      currentProductEntryRowId={currentProductEntryRowId}
      setShowDropdown={setShowDropdown}
      showDropdown={showDropdown}
    />
  );
};

export default ProductsInfo;
