import React, { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import addProduct from "../../utils/addProducts.png";
import deleteIcon from "../../utils/delete.png";
import axios from "axios";
import ProductsTable from "./ProductTable";
import {
  API_PATHS,
  CURRENT_SELECTED_DEPARTMENT,
} from "../../utils/constants";

const ProductsDetails = ({
  lead,
  productDetails,
  setShowProducts,
  productEntryInAllEntries,
  onSaveProducts,
}) => {
  const COMPANY_CODE = localStorage.getItem("companyCode");
  console.log("productDetails from ProductDetails component:", productDetails);
  const currentSelectedDepartment =
    localStorage.getItem("currentSelectedDepartment") || "MAIN";
  const [products, setProducts] = useState([]);
  const [interestedProducts, setInterestedProducts] = useState([]);
  const [currentProductEntryRowId, setCurrentProductEntryRowId] =
    useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [currentF2ItemForSearchPopup, setCurrentF2ItemForSearchPopup] =
    useState(null);

  useEffect(() => {
    productEntryInAllEntries(products);
  }, [products]);

  useEffect(() => {
    // Api response of intrested products
    if (interestedProducts.length > 0) {
      const transformedProducts = interestedProducts.map((product, index) => ({
        id: product.uid || Date.now() + index,
        leadId: product.Lead_ID || "",
        // API field names
        Prod_code: product.Prod_code || "",
        Prod_Description: product.Prod_Description || "",
        Prod_Unit: product.Prod_Unit || "",
        Prod_Qty: product.Prod_Qty || "",
        Prod_Price: product.Prod_Price || "",
        Prod_Amount: product.Prod_Amount || "",
        Prod_Comments: product.Prod_Comments || "",
        prod_imagepath: product.prod_imagepath || "",
        Imagebase64: product.Imagebase64 || "",
        WebLink: product.WebLink || "",
        deptno: product.deptno || "",
        uid: product.uid || "",
        // Local field names
        itemCode: product.Prod_code || "",
        itemDescription: product.Prod_Description || "",
        itemUnit: product.Prod_Unit || "",
        itemQuantity: product.Prod_Qty || "",
        itemPrice: product.Prod_Price || "",
        itemAmount: product.Prod_Amount || "",
        itemImage: product.prod_imagepath || "",
        itemCurrentStock: "0", // Default value
      }));
      setProducts(transformedProducts);
    } else if (productDetails.length > 0) {
      // Fallback to productDetails if interestedProducts is not available
      const transformedProducts = productDetails.map((detail, index) => ({
        id: detail.id || Date.now() + index,
        leadId: detail.leadId,
        Prod_code: detail.leadItemCode || "",
        Prod_Description: detail.leadItemDescription || "",
        Prod_Unit: detail.leadItemUnit || "",
        Prod_Qty: detail.leadItemQuantity || "",
        Prod_Price: detail.leadItemPrice || "",
        itemCurrentStock: detail.leadItemCurrentStock || "",
        prod_imagepath: detail.leadItemImage || "",
        itemCode: detail.leadItemCode || "",
        itemDescription: detail.leadItemDescription || "",
        itemUnit: detail.leadItemUnit || "",
        itemQuantity: detail.leadItemQuantity || "",
        itemPrice: detail.leadItemPrice || "",
        itemImage: detail.leadItemImage || "",
      }));
      setProducts(transformedProducts);
    }
  }, [productDetails, interestedProducts]);

  let userDepartment = CURRENT_SELECTED_DEPARTMENT;

  useEffect(() => {
    if (productDetails.length > 0 && productDetails[0].leadId) {
      const masterCountApiUrl = `${API_PATHS[0].API_CONFIG}/api/MasterCount/${COMPANY_CODE}/LEADITEMS/${productDetails[0].leadId}/${userDepartment}`;

      axios
        .get(masterCountApiUrl)
        .then((response) => {
          console.log("Lead Items Data in product details:", response.data);
          setInterestedProducts(response.data);
        })
        .catch((error) => {
          console.error("Error fetching lead items:", error);
          //  productDetails as fallback
          setInterestedProducts([]);
        });
    }
  }, [productDetails]);

  const tableConfig = {
    title: "Products Of Interest",
    showAddButton: true,
    showDeleteButton: false,
    showSelectAll: false,
    columns: {
      checkbox: false,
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
      showStockColors: false,
      hideAmountForOptions: false,
    },
  };

  const handleAddRow = (e, selectedRows = null) => {
    const newRow = {
      id: Date.now(),
      leadId: productDetails[0]?.leadId || "",
      uid: `new-${Date.now()}`,
      // API field names
      Prod_code: "",
      Prod_Description: "",
      Prod_Unit: "",
      Prod_Qty: "",
      Prod_Price: "",
      Prod_Amount: "",
      Prod_Comments: "",
      prod_imagepath: "",
      Imagebase64: "",
      WebLink: "",
      deptno: currentSelectedDepartment || "",
      // Local field names
      itemCode: "",
      itemDescription: "",
      itemUnit: "",
      itemQuantity: "",
      itemPrice: "",
      itemAmount: "",
      itemImage: "",
      itemCurrentStock: "0",
    };
    setProducts((prev) => [...prev, newRow]);
  };

  const handleInputChange = (rowId, field, value) => {
    setProducts((prev) =>
      prev.map((row) => {
        if (row.id === rowId) {
          const updatedRow = { ...row, [field]: value };

          // If updating API fields, also update local fields for consistency
          if (field === "Prod_code") updatedRow.itemCode = value;
          if (field === "Prod_Description") updatedRow.itemDescription = value;
          if (field === "Prod_Unit") updatedRow.itemUnit = value;
          if (field === "Prod_Qty") {
            updatedRow.itemQuantity = value;
            // Recalculate amount when quantity changes
            const price = updatedRow.Prod_Price || updatedRow.itemPrice || 0;
            updatedRow.Prod_Amount =
              parseFloat(value || 0) * parseFloat(price || 0);
            updatedRow.itemAmount = updatedRow.Prod_Amount;
          }
          if (field === "Prod_Price") {
            updatedRow.itemPrice = value;
            // Recalculate amount when price changes
            const qty = updatedRow.Prod_Qty || updatedRow.itemQuantity || 0;
            updatedRow.Prod_Amount =
              parseFloat(qty || 0) * parseFloat(value || 0);
            updatedRow.itemAmount = updatedRow.Prod_Amount;
          }
          if (field === "prod_imagepath") updatedRow.itemImage = value;

          // If updating local fields, also update API fields
          if (field === "itemCode") updatedRow.Prod_code = value;
          if (field === "itemDescription") updatedRow.Prod_Description = value;
          if (field === "itemUnit") updatedRow.Prod_Unit = value;
          if (field === "itemQuantity") {
            updatedRow.Prod_Qty = value;
            // Recalculate amount
            const price = updatedRow.Prod_Price || updatedRow.itemPrice || 0;
            updatedRow.Prod_Amount =
              parseFloat(value || 0) * parseFloat(price || 0);
            updatedRow.itemAmount = updatedRow.Prod_Amount;
          }
          if (field === "itemPrice") {
            updatedRow.Prod_Price = value;
            // Recalculate amount
            const qty = updatedRow.Prod_Qty || updatedRow.itemQuantity || 0;
            updatedRow.Prod_Amount =
              parseFloat(qty || 0) * parseFloat(value || 0);
            updatedRow.itemAmount = updatedRow.Prod_Amount;
          }
          if (field === "itemImage") updatedRow.prod_imagepath = value;

          return updatedRow;
        }
        return row;
      }),
    );
  };

  const selectProduct = (productCode) => {
    if (currentF2ItemForSearchPopup) {
      const selectedProduct = interestedProducts.find(
        (p) => p.Code === productCode,
      );
      if (selectedProduct) {
        handleInputChange(
          currentF2ItemForSearchPopup.id,
          "Prod_code",
          selectedProduct.Code,
        );
        handleInputChange(
          currentF2ItemForSearchPopup.id,
          "Prod_Description",
          selectedProduct.Description,
        );
        handleInputChange(
          currentF2ItemForSearchPopup.id,
          "Prod_Unit",
          selectedProduct.Unit || "",
        );
        handleInputChange(
          currentF2ItemForSearchPopup.id,
          "Prod_Price",
          selectedProduct.SelPrice || "",
        );
        if (selectedProduct.Stock) {
          handleInputChange(
            currentF2ItemForSearchPopup.id,
            "itemCurrentStock",
            selectedProduct.Stock,
          );
        }
      }
    }
    setShowDropdown(false);
    setCurrentF2ItemForSearchPopup(null);
  };

  const deleteSelectedRows = (selectedRowIndexes) => {
    setProducts((prev) =>
      prev.filter((_, index) => !selectedRowIndexes.includes(index)),
    );
  };

  const handleSave = () => {
    // Transform products back to previous for saving
    const updatedProducts = products.map((product) => ({
      leadId: product.leadId,
      leadItemCode: product.Prod_code || product.itemCode,
      leadItemDescription: product.Prod_Description || product.itemDescription,
      leadItemUnit: product.Prod_Unit || product.itemUnit,
      leadItemCurrentStock: product.itemCurrentStock,
      leadItemQuantity: product.Prod_Qty || product.itemQuantity,
      leadItemPrice: product.Prod_Price || product.itemPrice,
      leadItemAmount:
        product.Prod_Amount ||
        (product.Prod_Qty || product.itemQuantity) *
          (product.Prod_Price || product.itemPrice) ||
        0,
      leadItemImage: product.prod_imagepath || product.itemImage,
      uid: product.uid,
      deptno: product.deptno,
      comments: product.Prod_Comments,
      webLink: product.WebLink,
      imageBase64: product.Imagebase64,
    }));
    onSaveProducts(updatedProducts);
    alert("Product details saved successfully!");
    setShowProducts(false);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-20 z-50 font-thin text-sm">
      <div className="bg-white rounded-lg shadow-lg p-6 max-w-6xl w-full relative max-h-[90vh] overflow-auto">
        <button
          onClick={() => setShowProducts(false)}
          className="absolute top-4 right-4 text-gray-500 hover:text-black focus:outline-none z-10"
        >
          ✖
        </button>

        <ProductsTable
          products={products}
          productData={interestedProducts}
          tableConfig={tableConfig}
          handleAddRow={handleAddRow}
          handleInputChange={handleInputChange}
          selectProduct={selectProduct}
          deleteSelectedRows={deleteSelectedRows}
          setCurrentF2ItemForSearchPopup={(row) => {
            setCurrentF2ItemForSearchPopup(row);
            setCurrentProductEntryRowId(row?.id || null);
          }}
          currentProductEntryRowId={currentProductEntryRowId}
          showDropdown={showDropdown}
          setShowDropdown={setShowDropdown}
        />

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductsDetails;
