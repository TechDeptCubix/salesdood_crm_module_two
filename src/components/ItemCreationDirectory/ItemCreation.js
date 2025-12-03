import Details from "./tabs/Details";
import Settings from "./tabs/Settings";
import BasicInformation from "./tabs/BasicInformation";

import React, { useEffect, useState } from "react";
import { Tabs, Tab } from "@mui/material";
import { FaArrowUp, FaArrowDown, FaChartBar } from "react-icons/fa";
import { useLocation } from "react-router-dom";

import axios from "axios";
import { Inventory } from "@mui/icons-material";
import InventoryStructureDetails from "./tabs/InventoryStructureDetails";
import SpecoficationBarcode from "./tabs/SpecificationBarcode";
import PackagingExport from "./tabs/PackagingExport";
import BillofMaterials from "./tabs/BillofMaterials";

import {
  TextField,
  Button,
  Snackbar,
  Alert,
  Radio,
  RadioGroup,
  FormControl,
  FormControlLabel,
  FormLabel,
} from "@mui/material";

import {
  FaInfoCircle,
  FaBoxes,
  FaClipboardList,
  FaTruckLoading,
  FaBarcode,
} from "react-icons/fa";

const ItemCreation = () => {
  const [tabIndex, setTabIndex] = useState(0);
  const location = useLocation();
  const [makeInactive, setMakeInactive] = useState(false);
  const [onlineMarketplace, setOnlineMarketplace] = useState(false);
  const [blockFromOrder, setBlockFromOrder] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [multiUnitsEntries, setMultiUnitsEntries] = useState([]);
  const [equivalentEntries, setEquivalentEntries] = useState([]);
  const [alternateEntries, setAlternateEntries] = useState([]);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [duplicateCode, setDuplicateCode] = useState("");
  const [fetchImageAllow, setFetchImageAllow] = useState(false);

  const CustomTab = ({ label, icon, ...props }) => {
    return (
      <Tab
        label={
          <span className="flex items-center space-x-2">
            <span className="text-lg transition-transform duration-200 group-hover:scale-110 group-[.Mui-selected]:scale-110 group-[.Mui-selected]:text-white">
              {icon}
            </span>
            <span className="font-semibold ">{label}</span>
          </span>
        }
        className={`mb-4 group relative text-sm font-medium 
               transition-all duration-300 ease-in-out
               hover:text-blue-500 hover:bg-blue-50 hover:shadow-sm hover:scale-90 hover:rounded-md
               [&.Mui-selected]:text-blue-800 
               [&.Mui-selected]:bg-blue-100
               [&.Mui-selected]:border-b-4 [&.Mui-selected]:border-blue-500
               [&.Mui-selected]:shadow-md
               [&.Mui-selected]:rounded-md
               focus:outline-none focus:ring-0 focus:ring-none focus:ring-opacity-0 
               px-4 py-3 rounded-t-lg
               min-w-[120px] md:min-w-[150px] 
               `}
        sx={{
          "&:focus": {
            zIndex: 10,
          },
        }}
        aria-label={label}
        {...props}
      />
    );
  };

  useEffect(() => {
    const tabIndexFromChild = location.state?.tabIndex;

    if (typeof tabIndexFromChild === "number") {
      setTabIndex(tabIndexFromChild);
    } else {
      setTabIndex(0); // default when not from supplier creation
    }

    window.history.replaceState({}, document.title);
  }, [location.state]);

  const handleTabChange = (event, newValue) => {
    setTabIndex(newValue);
  };

  const initialFormData = {
    theme: "",
    name1: "",
    name2: "",
    name3: "",
    name4: "",
    name5: "",
    baseUnit: "",
    classType: "",
    description: "",
    // multiUnitsEntries: [],
  };

  const [formData, setFormData] = useState(initialFormData);
  const [selectedItemType, setSelectedItemType] = useState("inventory");

  const handleTypeChange = (event) => {
    setSelectedItemType(event.target.value);
  };

  let company_code_from_local_storage = localStorage.getItem("companyCode")
    ? localStorage.getItem("companyCode")
    : "-";
  let currentUserName_from_local_storage = localStorage.getItem(
    "currentUserName"
  )
    ? localStorage.getItem("currentUserName")
    : "-";

  const buildMultiUnitsPayload = () => {
    let company_code_from_local_storage = localStorage.getItem("companyCode")
      ? localStorage.getItem("companyCode")
      : "-";
    return multiUnitsEntries.map((row) => ({
      CmpCode: company_code_from_local_storage,
      mode: "ENTRY",
      CODE: formData.code,
      UNIT: row.units || "",
      FRAC: Number(row.partNumber) || 0,
      PRICE: Number(row.quantity) || 0,
      bu: "A",
      BARCODE: "",
    }));
  };

  const itemCreationPayload = [
    {
      cmpcode: company_code_from_local_storage,
      mode: "ENTRY",
      code: formData.code || "",
      unit: formData.baseUnit || "",
      group: formData.group || "",
      sgroup: formData.subGroup || "",
      categ: formData.category || "",
      scateg: formData.subCategory || "",
      class: formData.hsCode || "",
      desc: formData.description || "",
      location: formData.baseBin || "",
      store_no: formData.origin || "",
      qty_open: formData.openingQty || "0",
      rcvd_ytd: "0",
      issd_ytd: "0",
      qty_rorder: formData.minQty || "0",
      cost_unit: "0",
      cost_avg: "0",
      price_unit: formData.retailPrice || "0",
      packing: formData.ocPcsBox || "0",
      discount: "0",
      reserveqty: "0",
      po_qty: "0",
      batch: formData.oem || "",
      rcvd01: "0",
      issd01: "0",
      rcvd02: "0",
      issd02: "0",
      rcvd03: "0",
      issd03: "0",
      rcvd04: "0",
      issd04: "0",
      rcvd05: "0",
      issd05: "0",
      rcvd06: "0",
      issd06: "0",
      rcvd07: "0",
      issd07: "0",
      rcvd08: "0",
      issd08: "0",
      rcvd09: "0",
      issd09: "0",
      rcvd10: "0",
      issd10: "0",
      rcvd11: "0",
      issd11: "0",
      rcvd12: "0",
      issd12: "0",
      price2: formData.resellerPrice || "0",
      min_qty: "0",
      max_qty: "0",
      do_pending: "0",
      cost_open: formData.openingCost || "0",
      packprice1: "0",
      fraction: "1",
      qty2_open: "0",
      qty2: "0",
      perishable: "",
      cost_fifo: formData.dcp || "0",
      weight: formData.weight || "0",
      surf_cost: "0",
      supplier: "",
      dac: selectedItemType === "service" ? "1" : "0",
      deptno: "",
      packcost: "0",
      phy_qty: "0",
      phy_date: "",
      price3: formData.dcp > 0 ? formData.dcp : formData.blockPrice,
      fraction2: "1",
      qtyf_open: "0",
      locaphy: "0",
      locbphy: "0",
      loccphy: "0",
      locdphy: "0",
      locephy: "0",
      locfphy: "0",
      locgphy: "0",
      exp_date: null,
      bonus: "0",
      priced: "0",
      pricee: "0",
      pricef: "0",
      priceg: "0",
      priceh: "0",
      pricei: "0",
      pricej: "0",
      gweight: formData.volume || "0",
      nweight: formData.weight || "0",
      measment: isEdit ? currentUserName_from_local_storage : "",
      upd: "",
      lochphy: "0",
      blkitem: "",
      modelno1: formData.modelNo || "0",
      modelno2: "",
      modelno3: formData.classType || "",
      LPCOST: "0",
      LSPRICE: "0",
      desc1: formData.desc1 || "",
      desc2: "",
      active: "0",
      VOLACTIVE: "",
      SPRICETYPE: "",
      SP: "0",
      priceK: "0",
      priceL: "0",
      priceM: "0",
      priceN: "0",
      priceO: "0",
      priceP: "0",
      priceQ: "0",
      priceR: "0",
      priceS: "0",
      priceT: "0",
      priceU: "0",
      priceV: "0",
      priceW: "0",
      priceX: "0",
      priceY: "0",
      GrossWeight_OC: formData.ocGrossWeight || "",
      NetWeight_OC: formData.ocNetWeight || "",
      CartonSize_OC: formData.ocCartonSize || "",
      PcsBox_OC: formData.ocPcsBox || "",
      Length_OC: formData.ocLength || "",
      Breadth_OC: formData.ocBreadth || "",
      Height_OC: formData.ocHeight || "",
      CBM_Master_OC: formData.ocCbm || "",
      Weight_IC: formData.icWeight || "",
      CartonSize_IC: formData.icCartonSize || "",
      Qty_InnerBox_IC: formData.icQtyBox || "",
      Length_IC: formData.icLength || "",
      Breadth_IC: formData.icBreadth || "",
      Height_IC: formData.icHeight || "",
      CBM_InnerBox_IC: formData.icCbm || "",
    },
  ];

  const save = async () => {
    console.log("Saved From Parent ", formData);
    let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
      ? JSON.parse(localStorage.getItem("apiPaths"))
      : "-";

    const apiBaseURL = apiPaths_from_local_storage[0]?.API_CONFIG;
    const apiURL = `${apiBaseURL}/api/productregCRM`;

    try {
      const response = await axios.post(apiURL, itemCreationPayload, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      console.log("itemCreationPayload saved Response:", response.data);

      const moreUnitsPayload = buildMultiUnitsPayload();

      if (moreUnitsPayload.length > 0) {
        const apiMultiURL = `${apiBaseURL}/api/CRMMoreUnitsReg`;
        const unitsResponse = await axios.post(apiMultiURL, moreUnitsPayload, {
          headers: { "Content-Type": "application/json" },
        });

        console.log("MULTI UNITS SAVED:", unitsResponse.data);
      }
    } catch (error) {
      console.error("API Error:", error);
    }
  };

  const handleSaveEquivalent = async (entries) => {
    let company_code_from_local_storage = localStorage.getItem("companyCode")
      ? localStorage.getItem("companyCode")
      : "-";
    const payload = entries.map((entry) => ({
      CmpCode: company_code_from_local_storage,
      mode: "ADD",
      code: "ITEM001",
      s_code: entry.partNumber,
      s_description: entry.oemBrand,
      supplier: "",
      type: "",
    }));

    let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
    const apiBaseURL = apiPaths[0]?.API_CONFIG;

    const apiURL = `${apiBaseURL}/api/CRMSubstitutes`;

    const res = await axios.post(apiURL, payload, {
      headers: { "Content-Type": "application/json" },
    });

    console.log("Saved from parent:", res.data);
  };

  const clear = () => {
    setFormData(initialFormData);
    console.log("CLEARED : ", formData);
  };

  const handleChange = (field, value) => {
    if (field == "code") {
      codeDupCheck(value);
    }
    setFormData({ ...formData, [field]: value });
  };

  const codeDupCheck = async (value) => {
    try {
              let company_code_from_local_storage = localStorage.getItem("companyCode")
      ? localStorage.getItem("companyCode")
      : "-";
      let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
        ? JSON.parse(localStorage.getItem("apiPaths"))
        : "-";

      const apiBaseURL = apiPaths_from_local_storage[0]?.API_CONFIG;
      const response = await axios.get(
        `${apiBaseURL}/api/DupCheck/${company_code_from_local_storage}/CODE/${value}`
      );
      const data = response.data[0];
      if (data.COUNT != 0) {
        // alert("This code already exists! please select Different code!");
        setDuplicateCode(value);
        setShowCodeModal(true);
      }
      return;
    } catch (error) {
      console.error("Error While Checking Duplicate Code!");
    }
  };

  const handleCreateNewItem = () => {
    setFormData({ ...formData, code: "" }); // clear field
    setShowCodeModal(false);
  };

  const handleEditExistingItem = async () => {
    try {
      let company_code_from_local_storage = localStorage.getItem("companyCode")
      ? localStorage.getItem("companyCode")
      : "-";
      let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
        ? JSON.parse(localStorage.getItem("apiPaths"))
        : "-";

      const apiBaseURL = apiPaths_from_local_storage[0]?.API_CONFIG;

      const res = await axios.get(
        `${apiBaseURL}/api/CpaysCount/${company_code_from_local_storage}/ITEMDETAIL/${duplicateCode}/-`
      );

      // Load the item details into form
      console.log("Item Data retrived", res.data);
      // setFormData(res.data);
    } catch (error) {
      console.error("Error loading item details");
    }
    setFetchImageAllow(true);
    setShowCodeModal(false);
  };

  return (
    <div className="mx-4">
      <h2 className="text-xl text-gray-800 mb-4">Item Creation Dashboard</h2>

      <div>
        <div className="grid grid-cols-3 gap-8 space-y-2">
          <div className=" ">
            <div>
              {/* <label className="block text-xs text-gray-600  my-2  ">
                Retail Price
              </label>
              <input
                value={formData.retailPrice || ""}
                // onChange={(e) => handleChange("retailPrice", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                placeholder="Retail Price"
              /> */}
              <FormControl>
                {/* <FormLabel id="demo-row-radio-buttons-group-label">Gender</FormLabel> */}
                <RadioGroup
                  row
                  aria-labelledby="demo-row-radio-buttons-group-label"
                  name="row-radio-buttons-group"
                  value={selectedItemType}
                  onChange={handleTypeChange}
                >
                  <FormControlLabel
                    value="inventory"
                    control={
                      <Radio
                        sx={{
                          color: "#BD1528",
                          "&.Mui-checked": {
                            color: "#BD1528",
                          },
                        }}
                      />
                    }
                    label={`Inventory`}
                  />
                  <FormControlLabel
                    value="service"
                    control={
                      <Radio
                        sx={{
                          color: "#BD1528",
                          "&.Mui-checked": {
                            color: "#BD1528",
                          },
                        }}
                      />
                    }
                    label={`Service`}
                  />
                </RadioGroup>
              </FormControl>
            </div>

            <div>
              <label className="block text-xs text-gray-600  my-2  ">
                Code
              </label>
              <input
                value={formData.code || ""}
                onChange={(e) => handleChange("code", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                placeholder="Code"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-600  my-2  ">
                OEM #
              </label>
              <input
                value={formData.oem || ""}
                onChange={(e) => handleChange("oem", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                placeholder="OEM #"
              />
            </div>

            <div className="col-span-2  my-2">
              <label className=" text-xs text-gray-600  my-2  ">
                Description
              </label>
              <input
                value={formData.description || ""}
                onChange={(e) => handleChange("description", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                placeholder="Description"
              />
            </div>
          </div>

          <div className="">
            <div className="flex justify-between items-center mb-4">
              <div>
                <label className="text-sm  mr-2">Make Inactive</label>

                <input
                  type="checkbox"
                  className={`w-6 h-6 rounded-md border-gray-400 shadow-sm transition-all duration-300 ease-in-out
        focus:ring-blue-500 focus:border-blue-500 opacity-100 cursor-pointer transition-opacity duration-300`}
                  checked={makeInactive}
                  onChange={(e) => setMakeInactive(e.target.checked)}
                />
              </div>
              <div>
                <label className="text-sm  mr-2">Online Market place</label>

                <input
                  type="checkbox"
                  className={`w-6 h-6 rounded-md border-gray-400 shadow-sm transition-all duration-300 ease-in-out
        focus:ring-blue-500 focus:border-blue-500 opacity-100 cursor-pointer transition-opacity duration-300`}
                  checked={onlineMarketplace}
                  onChange={(e) => setOnlineMarketplace(e.target.checked)}
                />
              </div>
              <div>
                <label className="text-sm  mr-2">Block from Order</label>

                <input
                  type="checkbox"
                  className={`w-6 h-6 rounded-md border-gray-400 shadow-sm transition-all duration-300 ease-in-out
        focus:ring-blue-500 focus:border-blue-500 opacity-100 cursor-pointer transition-opacity duration-300`}
                  checked={blockFromOrder}
                  onChange={(e) => setBlockFromOrder(e.target.checked)}
                />
              </div>
            </div>

            <div className="invisible">
              <label className=" block text-xs text-gray-600  my-2  ">
                Reseller Price
              </label>
              <input
                value={formData.resellerPrice || ""}
                // onChange={(e) => handleChange("resellerPrice", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                placeholder="Reseller Price"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-600  my-2  ">
                Model No
              </label>
              <input
                value={formData.modelNo || ""}
                onChange={(e) => handleChange("modelNo", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                placeholder="Model No"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600  my-2  ">
                Brand Class
              </label>
              <input
                value={formData.resellerPrice || ""}
                // onChange={(e) => handleChange("resellerPrice", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                placeholder="Brand Class"
              />
            </div>
          </div>

          <div className="">
            <div className="mt-10">
              <label className="block text-xs text-gray-600  my-2  ">
                EAN | UPC
              </label>
              <input
                value={formData.exportPrice || ""}
                // onChange={(e) => handleChange("exportPrice", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                placeholder="EAN | UPC"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-600  my-2  ">
                Part Group
              </label>
              <input
                value={formData.blockPrice || ""}
                // onChange={(e) => handleChange("blockPrice", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                placeholder="Part Group"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600  my-2  ">
                Vehicle Family
              </label>
              <input
                value={formData.blockPrice || ""}
                // onChange={(e) => handleChange("blockPrice", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                placeholder="Vehicle Family"
              />
            </div>
          </div>
        </div>
      </div>

      <div className=" border-b  p-2">
        <div className="rounded-md">
          <Tabs
            value={tabIndex}
            onChange={handleTabChange}
            className=""
            TabIndicatorProps={{
              className: "hidden ", // Hide default MUI indicator
            }}
          >
            <CustomTab
              label="Basic Information"
              icon={<FaInfoCircle className="text-blue-500" />}
            />
            <CustomTab
              label="Inventory & Structure Details"
              icon={<FaBoxes className="text-green-500" />}
            />
            <CustomTab
              label="Bill of Materials"
              icon={<FaClipboardList className="text-orange-500" />}
            />
            <CustomTab
              label="Packaging & Export Details"
              icon={<FaTruckLoading className="text-purple-500" />}
            />
            <CustomTab
              label="Specification & Barcode"
              icon={<FaBarcode className="text-gray-500" />}
            />
          </Tabs>
        </div>
      </div>

      <div className="">
        <div hidden={tabIndex !== 0}>
          <BasicInformation
            formData={formData}
            setFormData={setFormData}
            equivalentEntries={equivalentEntries}
            setEquivalentEntries={setEquivalentEntries}
            handleSaveEquivalent={handleSaveEquivalent}
            fetchImageAllow={fetchImageAllow}
            setFetchImageAllow={setFetchImageAllow}
          />
        </div>
        <div hidden={tabIndex !== 1}>
          <InventoryStructureDetails
            formData={formData}
            setFormData={setFormData}
            multiUnitsEntries={multiUnitsEntries}
            setMultiUnitsEntries={setMultiUnitsEntries}
          />
        </div>
        <div hidden={tabIndex !== 2}>
          <BillofMaterials formData={formData} setFormData={setFormData} />
        </div>
        <div hidden={tabIndex !== 3}>
          <PackagingExport formData={formData} setFormData={setFormData} />
        </div>
        <div hidden={tabIndex !== 4}>
          <SpecoficationBarcode formData={formData} setFormData={setFormData} />
        </div>
      </div>

      {/* Buttons */}
      <div className="flex justify-center space-x-3 pt-4">
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          // onClick={() => console.log("Saved Data:", formData)}
          onClick={save}
        >
          Save
        </button>
        <button
          className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
          onClick={() => setFormData(initialFormData)}
        >
          Clear
        </button>
      </div>
      {showCodeModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-80">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Code Already Exists
            </h3>

            <p className="text-sm text-gray-600 mb-5">
              The code <span className="font-semibold">{duplicateCode}</span>{" "}
              already exists. What would you like to do?
            </p>

            <div className="flex justify-between gap-3">
              <button
                onClick={handleCreateNewItem}
                className="w-1/2 py-2 rounded bg-gray-200 hover:bg-gray-300 text-gray-700"
              >
                Create New Item
              </button>

              <button
                onClick={handleEditExistingItem}
                className="w-1/2 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white"
              >
                Edit Item
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItemCreation;
