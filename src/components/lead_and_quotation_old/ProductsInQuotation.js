import React, { useEffect, useState, useRef } from "react";
import Box from "@mui/material/Box";
import { DataGrid, useGridApiRef } from "@mui/x-data-grid";
import addProduct from "../../utils/addProducts.png";
import deleteIcon from "../../utils/delete.png";
import Tooltip from "@mui/material/Tooltip";
import notAllowedSymbol from "../../utils/notAllowedSymbol.svg";
import axios from "axios";
import "../../css/ProductsInQuotation.css";
import ProductsTable from "./ProductTable";
import { API_PATHS } from "../../utils/constants";

const ProductsInQuotation = ({
  productEntryInAllEntries,
  clearProductsList,
  setProductEntries,
  productEntries,
  handleAddRow,
  handleInputChange,
  selectProduct,
  viewProduct,
  currentProductEntryRowId,
  productData,
  productsInQuotationState,
  deleteSelectedRows,
  setCurrentF2ItemForSearchPopup,
}) => {
  const COMPANY_CODE = localStorage.getItem("companyCode");
  const url = window.location.pathname;

  console.log(
    "productsInQuotationState in ProductsInQuotation ",
    productsInQuotationState,
    url
  );
  const tableConfig = {
    title: "Products Of Interest",
    columns: {
      checkbox: true,
      custRef: true,
      itemCode: true,
      description: true,
      image: true,
      unit: true,
      currentStock: false,
      quantity: true,
      price: true,
      amount: true,
      sampleQty: true,
      status: true,
    },
    specialLogic: {
      useTextarea: true,
      showFOC: true,
      showStockColors: false,
      hideAmountForOptions: true,
      conditionalColumns: (url) => url !== "/sales_order_details_user",
    },
  };

  const [showHideViewLcoationSubstitute, setShowHideViewLcoationSubstitute] =
    useState(false);
  const [currentLocationSearchCode, setCurrentLocationSearchCode] =
    useState(null);
  const [selectedRows, setSelectedRows] = useState([]);
  const [locationStockArray, setLocationStockArray] = useState(null);
  const [substituteStockArray, setSubstituteStockArray] = useState(null);

  const [isSelectedItemCodeCorrect, setIsSelectedItemCodeCorrect] =
    useState(false);

  // Toggle selection of a row
  const toggleRowSelection = (index) => {
    setSelectedRows(
      (prevSelectedRows) =>
        prevSelectedRows.includes(index)
          ? prevSelectedRows.filter((i) => i !== index) // Remove if already selected
          : [...prevSelectedRows, index] // Add if not selected
    );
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
    console.log(
      "extractedFileName: itemFilePath",
      extractedFileName,
      itemFilePath
    );
    let returnImagePath = `https://sunrise.dyndns-server.com:92/BONDTIME_PRODUCT_IMG/${extractedFileName}`;
    console.log("returnImagePath>>>", returnImagePath);
    return returnImagePath;
  };

  const getStyleOfChip = () => {
    return "inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-gray-500/10 ring-inset";
  };

  const getLocationStock = (itemcode) => {
    setCurrentLocationSearchCode(itemcode);
    let encodedItemCode = encodeURIComponent(itemcode);
    axios
      .get(
        `${API_PATHS[0].API_CONFIG}/api/Search_Items/${COMPANY_CODE}/LOCATIONSTOCK/${encodedItemCode}`
      )
      .then((res) => {
        setLocationStockArray(res.data);
      })
      .catch((err) => {});
  };

  const getSubstituteArray = (itemcode) => {
    let encodedItemCode = encodeURIComponent(itemcode);
    axios
      .get(
        `${API_PATHS[0].API_CONFIG}/api/Search_Items/${COMPANY_CODE}/GETSUBSTITUTES/${encodedItemCode}`
      )
      .then((res) => {
        setSubstituteStockArray(res.data);
      })
      .catch((err) => {});
  };

  // Dealing with Textarea Height
  function calcHeight(e) {
    // let numberOfLineBreaks = (value.match(/\n/g) || []).length;
    // // min-height + lines x line-height + padding + border
    // let newHeight = 45 + numberOfLineBreaks * 20 + 12 + 2;

    console.log("e.target.scrollHeight ", e.target.scrollHeight);

    return e.target.scrollHeight;
  }

  function moveCaretToEnd(el) {
    if (typeof el.selectionStart === "number") {
      el.selectionStart = el.selectionEnd = el.value.length;
    } else if (typeof el.createTextRange != "undefined") {
      el.focus();
      var range = el.createTextRange();
      range.collapse(false);
      range.select();
    }
  }

  return (
    <ProductsTable
      products={productsInQuotationState}
      productData={productData}
      tableConfig={tableConfig}
      handleAddRow={handleAddRow}
      handleInputChange={handleInputChange}
      selectProduct={selectProduct}
      deleteSelectedRows={deleteSelectedRows}
      setCurrentF2ItemForSearchPopup={setCurrentF2ItemForSearchPopup}
      currentProductEntryRowId={currentProductEntryRowId}
      showDropdown={showDropdown}
      setShowDropdown={setShowDropdown}
    />
  );
};

export default ProductsInQuotation;
