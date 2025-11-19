import React, { useEffect, useState, useRef } from "react";
import Box from "@mui/material/Box";
import { DataGrid, useGridApiRef } from "@mui/x-data-grid";
import addProduct from "../../utils/addProducts.png";
import deleteIcon from "../../utils/delete.png";
import Tooltip from "@mui/material/Tooltip";
import notAllowedSymbol from "../../utils/notAllowedSymbol.svg";
import axios from "axios";
import "../../css/ProductsInQuotation.css"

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
  setCurrentF2ItemForSearchPopup 
}) => {

  let company_code_from_local_storage = localStorage.getItem("companyCode") ? localStorage.getItem("companyCode") : "-"
  let apiPaths_from_local_storage = localStorage.getItem("apiPaths") ? JSON.parse( localStorage.getItem("apiPaths") ) : "-"

  const url = window.location.pathname;

  console.log("productsInQuotationState in ProductsInQuotation ", productsInQuotationState, url)



  const [showHideViewLcoationSubstitute, setShowHideViewLcoationSubstitute] = useState(false)
  const [currentLocationSearchCode, setCurrentLocationSearchCode] = useState(null)
  const [selectedRows, setSelectedRows] = useState([]);
  const [locationStockArray, setLocationStockArray] = useState(null)
  const [substituteStockArray, setSubstituteStockArray] = useState(null)

  const [isSelectedItemCodeCorrect, setIsSelectedItemCodeCorrect] =
    useState(false);

  const toggleSelectAll = () => {
    if (selectedRows?.length === productsInQuotationState?.length) {
      setSelectedRows([]); // Unselect all if all are selected
    } else {
      setSelectedRows(productsInQuotationState?.map((_, index) => index)); // Select all rows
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
    console.log("extractedFileName: itemFilePath", extractedFileName, itemFilePath);
    let returnImagePath = `https://sunrise.dyndns-server.com:92/BONDTIME_PRODUCT_IMG/${extractedFileName}`;
    console.log("returnImagePath>>>", returnImagePath);
    return returnImagePath
  };

  const getStyleOfChip = () => {
    return "inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-gray-500/10 ring-inset"
  }

  const getLocationStock = (itemcode) => {

    setCurrentLocationSearchCode(itemcode)
    let encodedItemCode = encodeURIComponent(itemcode)
    axios.get(`${apiPaths_from_local_storage[0].API_CONFIG}/api/Search_Items/${company_code_from_local_storage}/LOCATIONSTOCK/${encodedItemCode}`).then((res) => {

      setLocationStockArray(res.data)
    }).catch((err) => {

    })
  }

  const getSubstituteArray = (itemcode) => {

    let encodedItemCode = encodeURIComponent(itemcode)
    axios.get(`${apiPaths_from_local_storage[0].API_CONFIG}/api/Search_Items/${company_code_from_local_storage}/GETSUBSTITUTES/${encodedItemCode}`).then((res) => {

      setSubstituteStockArray(res.data)
    }).catch((err) => {

    })
  }

  // Dealing with Textarea Height
  function calcHeight(e) {

    // let numberOfLineBreaks = (value.match(/\n/g) || []).length;
    // // min-height + lines x line-height + padding + border
    // let newHeight = 45 + numberOfLineBreaks * 20 + 12 + 2;

    console.log("e.target.scrollHeight ", e.target.scrollHeight)

    return e.target.scrollHeight;


  }

  function moveCaretToEnd(el) {
    if (typeof el.selectionStart == "number") {
      el.selectionStart = el.selectionEnd = el.value.length;
    } else if (typeof el.createTextRange != "undefined") {
      el.focus();
      var range = el.createTextRange();
      range.collapse(false);
      range.select();
    }
  }

  return (
    <div className="productsContainer rounded py-4  min-h-[300px]">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-thin">Products Of Interest</h2>
        <div className="flex gap-2">
          <button className="p-2" onClick={(e) => handleAddRow(e, selectedRows ? selectedRows :null )}>
            <img src={addProduct} alt="addProduct-icon" className="w-4 h-4" />
          </button>
          {/* <button
            className={`p-2 ${selectedRows?.length === 0 ? "invisible" : ""}`}
            onClick={(e)=>handleDeleteSelected(e)}
          >
            <img src={deleteIcon} alt="delete-icon" className="w-4 h-4" />
          </button> */}
        </div>
      </div>
      <div className="overflow-x-auto min-h-[220px]">
        {selectedRows?.length > 0 && (
          <button
            onClick={() => deleteSelectedRows(selectedRows)}
            disabled={selectedRows?.length === 0}
            className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 mb-2"
          >
            Delete Selected
          </button>
        )}
        <table className="min-w-full bg-white border border-gray-300   ">
          <thead className="">
            <tr className="bg-gray-200  rounded">
              <th className="border px-2 py-1 text-center">
                <input
                  className="rounded border border-sm shadow"
                  type="checkbox"
                  onChange={toggleSelectAll}
                  checked={
                    selectedRows?.length === productsInQuotationState?.length &&
                    productsInQuotationState?.length > 0
                  }
                />
              </th>

              <th className="px-1 py-0.5 font-normal border">Cust Ref</th>
              <th className="px-1 py-0.5 font-normal border">Item Code</th>
              <th className="px-1 py-0.5 font-normal w-[300px]  border">
                Description
              </th>
              <th className="px-1 py-0.5 font-normal border">Image</th>
              <th className="px-1 py-0.5 font-normal border">Unit</th>
              {/* <th className="px-1 py-0.5 font-normal border">Curr Stock</th> */}
              <th className="px-1 py-0.5 font-normal border">Qty</th>
              <th className="px-1 py-0.5 font-normal border">Price</th>
              <th className="px-1 py-0.5 font-normal border">Amnt</th>
              {url != "/sales_order_details_user" &&
                <>
                  <th className="px-1 py-0.5 font-normal border">Sample Qty</th>
                  <th className="px-1 py-0.5 font-normal border">Status</th>
                </>
              }


            </tr>
          </thead>

          <tbody>
            {productsInQuotationState?.map((row, index) => (
              <tr key={index} className="text-sm">
                {/* {console.log('productEntries In Quotation Table',productsInQuotationState)} */}
                <td className=" border w-[20px]  text-center">
                  <input
                    type="checkbox"
                    className="rounded border border-sm shadow"
                    checked={selectedRows.includes(index)}
                    onChange={() => toggleRowSelection(index)}
                  />
                </td>



                <td className=" border w-[70px] text-center">
                  <input
                    type="text"
                    value={row.itemCustRef}
                    onChange={(e) =>
                      handleInputChange(row.id, "itemCustRef",
                        e.target.value
                      )
                    }
                    className="w-full p-1 border-none focus:outline-none focus:ring-0 text-center"
                  />
                </td>

                <td className=" border relative w-[150px]">
                  <Tooltip title={row.itemCode} arrow>
                    <input
                      onFocus={(e) => { setCurrentF2ItemForSearchPopup(row); setShowDropdown(true) }}
                      type="text"
                      // id={row.Lead_ID || row.id}
                      value={row.Prod_code || row.itemCode}
                      onChange={(e) =>
                        handleInputChange(
                          row.Prod_code || row.id,
                          row.Prod_code ? "Prod_code" : "itemCode",
                          e.target.value
                        )
                      }
                      placeholder="Enter Item Code"
                      // list={`itemCodes-${row.id}`} // Unique list for each row
                      className={`w-full border-none p-1 font-normal text-sm focus:outline-none focus:ring-0 ${row.itemCode?.length > 0
                        ? row.isSelectedItemCodeCorrect
                          ? "bg-transparent"
                          : "bg-red-400"
                        : "bg-transparent"
                        }  `}
                    // onBlur={() => console.log('clicked outside input')}
                    />

                    {currentProductEntryRowId === row.id &&
                      showDropdown &&
                      productData && (


                        <div
                          ref={dropdownRef}
                          style={{ width: "60rem" }}
                          className="absolute top-15 left-0  bg-gray-100 max-h-[300px] overflow-y-auto scrollbar-thin shadow-lg z-50 border border-gray-300"
                        >
                          {productData
                            ?.filter((product) => product.Code) // Filter matching products
                            ?.map((product, index) => (
                              <div style={{ marginBottom: "10px" }}>


                                <div onClick={() => selectProduct(product.Code)}
                                  key={index}
                                  className="px-1 py-0.5 border bg-white hover:bg-gray-200">
                                  <p className="font-semibold">{product.Code}</p>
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

                                {/* <div>
                                  <button onClick={() => { setShowHideViewLcoationSubstitute(true); getLocationStock(product.Code); getSubstituteArray(product.Code) }} style={{ backgroundColor: "#e5e5e5", padding: "5px" }}>
                                    +view
                                  </button>
                                  {
                                    showHideViewLcoationSubstitute && (product.Code == currentLocationSearchCode) &&

                                    <div className="tab_container flex" style={{ width: "100%" }}>

                                      <div style={{ width: "50%" }}>
                                        <p>Location</p>
                                        {
                                          locationStockArray ?
                                            locationStockArray?.map((item) => {
                                              return (
                                                <div style={{ margin: "2px" }}>
                                                  <div>
                                                    <p style={{ backgroundColor: "#d8d8d8", padding: "2px" }}>LOC {item.LOC}</p>
                                                    <p style={{ backgroundColor: "#d8d8d8", padding: "2px" }}>Qty {item.Qty}</p>

                                                  </div>
                                                </div>
                                              )
                                            })
                                            :
                                            <p>No Data</p>
                                        }
                                      </div>
                                      <div style={{ width: "50%" }}>
                                        <p>Substitute</p>
                                        {
                                          substituteStockArray ?
                                            substituteStockArray?.map((item) => {
                                              return (
                                                <div style={{ margin: "2px" }}>
                                                  <div>
                                                    <p style={{ backgroundColor: "#d8d8d8", padding: "2px" }}>LOC {item.Substitutes}</p>
                                                    <p style={{ backgroundColor: "#d8d8d8", padding: "2px" }}>Qty {item.Qty ? item.Qty : "--"}</p>

                                                  </div>
                                                </div>
                                              )
                                            })
                                            :
                                            <p>No data</p>
                                        }
                                      </div>

                                    </div>
                                  }

                                </div> */}

                              </div>
                            ))}
                        </div>

                      )}
                  </Tooltip>
                </td>

                <Tooltip
                  title={row.Prod_Description || row.itemDescription}
                  arrow
                >
                  <td className=" border ">
                    <textarea
                      style={{height:"35px"}}
                      onFocus={(e) => {
                        e.target.style.height = "auto";
                        e.target.style.height = calcHeight(e) + "px";
                        e.target.selectionStart = e.target.value.length;
                        moveCaretToEnd(e.target);
                        // Work around Chrome's little problem
                        window.setTimeout(function () {
                          moveCaretToEnd(e.target);
                        }, 1);
                      }}
                      onInput={(e) => {
                        e.target.style.height = "auto"; 
                        e.target.style.height = calcHeight(e) + "px";
                      }}
                      class="w-full"
                      value={row.Prod_Description || row.itemDescription}
                      onChange={(e) =>
                        handleInputChange(
                          row.Prod_Description || row.id,
                          row.Prod_Description
                            ? "Prod_Description"
                            : "itemDescription",
                          e.target.value
                        )
                      }></textarea>
                  </td>
                </Tooltip>

                {/* <td className=" border w-[70px] text-center">
                  <input
                    type="text"
                    value={row.itemImage}
                    onChange={(e) =>
                      handleInputChange(row.id, "itemImage", e.target.value)
                    }
                    className="w-full p-1 border-none focus:outline-none focus:ring-0 text-center"
                  />
                </td> */}

                < td className="border w-[70px] text-center p-1" >
                  <div className="flex justify-center items-center h-full">

                    <img
                      onError={(e) => {
                        e.target.style.display = "none" //replacement image imported above
                      }}
                      src={fetchItemImage(
                        row.prod_imagepath || row.itemImage
                      )}
                      alt="Product"
                      className="w-6 h-6 object-cover rounded-md mx-auto"
                    />

                  </div>
                </td>

                <td className=" border w-[70px] text-center">
                  <input
                    type="text"
                    value={row.Prod_Unit || row.itemUnit}
                    onChange={(e) =>
                      handleInputChange(
                        row.Prod_code || row.id,
                        row.Prod_code ? "Prod_Unit" : "itemUnit",
                        e.target.value
                      )
                    }
                    className="w-full p-1 border-none focus:outline-none focus:ring-0 text-center"
                  />
                </td>

                {/* <td className=" border w-[80px] text-center">
                  <input
                    type="text"
                    value={row.itemCurrentStock}
                    onChange={(e) =>
                      handleInputChange(
                        row.id,
                        "itemCurrentStock",
                        e.target.value
                      )
                    }
                    className="w-full p-1 border-none focus:outline-none focus:ring-0 text-center"
                  />
                </td> */}
                <td className=" border w-[40px]">
                  <input
                    type="text"
                    value={row.Prod_Qty || row.itemQuantity}
                    onChange={(e) =>
                      handleInputChange(
                        row.Prod_code || row.id,
                        row.Prod_code ? "Prod_Qty" : "itemQuantity",
                        e.target.value
                      )
                    }
                    className="w-full p-1 border-none focus:outline-none focus:ring-0 text-center"
                  />
                </td>
                <td className=" border w-[40px]">
                  {
                    row.itemFoc == "FOC" ?
                      <p style={{ display: 'inline-flex', justifyContent: "center", width: "100%" }}>
                        <span >FOC</span>
                      </p>
                      :
                      <input
                        type="text"
                        value={row.Prod_Price || row.itemPrice}
                        onChange={(e) =>
                          handleInputChange(
                            row.Prod_code || row.id,
                            row.Prod_code ? "Prod_Price" : "itemPrice",
                            e.target.value
                          )
                        }
                        className="w-full p-1 border-none focus:outline-none focus:ring-0 text-center"
                      />
                  }

                </td>
                <td className=" border w-[30px] text-center">
                  {
                    row.itemFoc == "FOC" ?
                      <p style={{ display: 'inline-flex', justifyContent: "center", width: "100%" }}>
                        <span >0</span>
                      </p>
                      :
                      <input
                        type="text"
                        value={
                          row.itemCustRef == "OPT" || row.itemCustRef == "OPTION" ?
                          ""
                          :
                          row.Lead_ID ? row.Prod_Qty * row.Prod_Price
                            : row.itemQuantity * row.itemPrice
                        }
                        readOnly
                        className="w-full p-0 border-none cursor-not-allowed focus:outline-none focus:ring-0 text-center"
                      />
                  }

                </td>

                {url != "/sales_order_details_user" &&
                  <>
                    <td className=" border w-[70px] text-center">
                      <input
                        type="text"
                        disabled={row.Have_Sample?.toUpperCase()?.trim() == "APPROVED" ? true : false}
                        value={row.sample_quantity_requested}
                        onChange={(e) =>
                          handleInputChange(row.id, "sample_quantity_requested",
                            e.target.value
                          )
                        }
                        className="w-full p-1 border-none focus:outline-none focus:ring-0 text-center"
                      />
                    </td>

                    <td className=" border w-[70px] text-center">
                      <p>{row.Have_Sample}</p>
                    </td>
                  </>
                }



              </tr>
            ))}
          </tbody>
        </table>

        <div className="text-right gap-2">
          <button className="p-2" onClick={(e) => handleAddRow(e)}>
            <img src={addProduct} alt="addProduct-icon" className="w-4 h-4" />
          </button>
        </div>

      </div >
    </div >
  );
};

export default ProductsInQuotation;
