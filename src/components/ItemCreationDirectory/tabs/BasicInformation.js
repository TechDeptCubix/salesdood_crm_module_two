import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Trash2 } from "lucide-react";
import PartTable from "./PartTable";
import PartTable2 from "./PartTable2";
import ic_no_data from "../../../utils/ic_no_data_to_show.svg";
import axios from "axios";

import { API_PATHS, COMPANY_CODE } from "../../../utils/constants";

const BasicInformation = ({ formData, setFormData }) => {
  const [groupList, setGroupList] = useState([]);
  const [subGroupList, setSubGroupList] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const [subCategoryList, setSubCategoryList] = useState([]);
  const [unitList, setUnitList] = useState([]);
  const [originList, setOriginList] = useState([]);

  useEffect(() => {
    fetchMasterList("GROUP", setGroupList);
    fetchMasterList("SUBGROUP", setSubGroupList);
    fetchMasterList("CATEGORY", setCategoryList);
    fetchMasterList("SUBCATEGORY", setSubCategoryList);
    fetchMasterList("UNIT", setUnitList);
    fetchMasterList("ORIGIN", setOriginList);
  }, []);

  const fetchMasterList = async (type, setter) => {
    let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
    let companyCode = localStorage.getItem("companyCode") || "-";
    // let url = `${apiPaths[0]?.API_CONFIG}/api/MasterCount/${companyCode}/GROUP/-/-`;
    let url = `${apiPaths[0]?.API_CONFIG}/api/MasterCount/${COMPANY_CODE}/${type}/-/-`;

    try {
      const response = await axios.get(url);
      console.log("responseeee:", response.data);
      setter(response.data || []);
    } catch (err) {
      console.error("Error while loading Voucher Type List:", err);
    }
  };

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };
  const updateEntries = (newEntries) => {
    setFormData((prev) => ({ ...prev, entries: newEntries }));
  };

  return (
    <div className="p-4 space-y-4">
      <div className="grid grid-cols-4 gap-4">
        {/* Header */}
        <div>
          <h2 className="text-lg font-semibold text-gray-800  pb-2">
            Item Classification
          </h2>
          <div className="">
            {/* Classification Section */}
            <div className="grid grid-cols-1  gap-4">
              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Group
                </label>
                <select
                  value={formData.group || ""}
                  onChange={(e) => handleChange("group", e.target.value)}
                  className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                >
                  <option value="">Pick from List</option>
                  {groupList?.map((group) => (
                    <option key={group["GRP CODE"]} value={group["GRP CODE"]}>
                      {group.DESCRIPTION}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Sub Group
                </label>
                <select
                  value={formData.subGroup || ""}
                  onChange={(e) => handleChange("subGroup", e.target.value)}
                  className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                >
                  <option value="">Pick from List</option>
                  {subGroupList?.map((group) => (
                    <option key={group["GRP CODE"]} value={group["GRP CODE"]}>
                      {group.DESCRIPTION}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Category
                </label>
                <select
                  value={formData.category || ""}
                  onChange={(e) => handleChange("category", e.target.value)}
                  className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                >
                  <option value="">Pick from List</option>
                  {categoryList?.map((group) => (
                    <option key={group["GRP CODE"]} value={group["GRP CODE"]}>
                      {group.DESCRIPTION}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Sub Category
                </label>
                <select
                  value={formData.subCategory || ""}
                  onChange={(e) => handleChange("subCategory", e.target.value)}
                  className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                >
                  <option value="">Pick from List</option>
                  {subCategoryList?.map((group) => (
                    <option key={group["GRP CODE"]} value={group["GRP CODE"]}>
                      {group.DESCRIPTION}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Class
                </label>
                <input
                  value={formData.classType || ""}
                  onChange={(e) => handleChange("classType", e.target.value)}
                  className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                  placeholder=" Class"
                />
              </div>
              {/* <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Class
                </label>
                <select
                  value={formData.classType || ""}
                  onChange={(e) => handleChange("classType", e.target.value)}
                  className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                >
                  <option value="">Pick from List</option>
                  <option>OEM</option>
                  <option>Aftermarket</option>
                </select>
              </div> */}
            </div>
          </div>
        </div>
        <div>
          {/* Inventory & Costing Details */}
          <h2 className="text-lg font-semibold text-gray-800  pb-2 ">
            Inventory & Costing Details
          </h2>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                Opening Qty
              </label>
              <input
                type="text"
                value={formData.openingQty || ""}
                onChange={(e) => handleChange("openingQty", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                placeholder="Opening Qty"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                Opening Cost
              </label>
              <input
                type="text"
                value={formData.openingCost || ""}
                onChange={(e) => handleChange("openingCost", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                placeholder="Opening Cost"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-600 mb-1">
                Base Unit
              </label>
              <select
                value={formData.baseUnit || ""}
                onChange={(e) => handleChange("baseUnit", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
              >
                <option value="">Pick from List</option>
                {unitList?.map((group) => (
                  <option key={group.UNIT} value={group.UNIT}>
                    {group.UNIT}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                Base Bin
              </label>
              <input
                type="text"
                value={formData.baseBin || ""}
                onChange={(e) => handleChange("baseBin", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                placeholder="Base Bin"
              />
            </div>
          </div>
        </div>
        <div className="mt-9">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                Minimum Qty
              </label>
              <input
                type="text"
                value={formData.minQty || ""}
                onChange={(e) => handleChange("minQty", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                placeholder="Minimum Qty"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                Balance Qty
              </label>
              <input
                value={formData.balanceQty || ""}
                // onChange={(e) => handleChange("costAvg", e.target.value)}
                readOnly
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border-none"
                // placeholder="LP Cost"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                Cost Avg
              </label>
              <input
                value={formData.costAvg || ""}
                // onChange={(e) => handleChange("costAvg", e.target.value)}
                readOnly
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border-none"
                // placeholder="LP Cost"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                LP Cost
              </label>
              <input
                value={formData.lpCost || ""}
                // onChange={(e) => handleChange("costAvg", e.target.value)}
                readOnly
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border-none"
                // placeholder="LP Cost"
              />
              {/* <select
                value={formData.lpCost || ""}
                onChange={(e) => handleChange("lpCost", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
              >
                <option value="">Pick from List</option>
                <option>Piece</option>
                <option>Box</option>
              </select> */}
            </div>
          </div>
        </div>
        <div>
          <div class="max-w-sm p-4 rounded shadow animate-pulse md:p-6">
            <div class="flex items-center justify-center h-48 mb-4 bg-gray-200 rounded dark:bg-gray-300">
              <svg
                class="w-10 h-10 text-gray-200 dark:text-gray-400"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="currentColor"
                viewBox="0 0 16 20"
              >
                <path d="M14.066 0H7v5a2 2 0 0 1-2 2H0v11a1.97 1.97 0 0 0 1.934 2h12.132A1.97 1.97 0 0 0 16 18V2a1.97 1.97 0 0 0-1.934-2ZM10.5 6a1.5 1.5 0 1 1 0 2.999A1.5 1.5 0 0 1 10.5 6Zm2.221 10.515a1 1 0 0 1-.858.485h-8a1 1 0 0 1-.9-1.43L5.6 10.039a.978.978 0 0 1 .936-.57 1 1 0 0 1 .9.632l1.181 2.981.541-1a.945.945 0 0 1 .883-.522 1 1 0 0 1 .879.529l1.832 3.438a1 1 0 0 1-.031.988Z"></path>
                <path d="M5 5V.13a2.96 2.96 0 0 0-1.293.749L.879 3.707A2.98 2.98 0 0 0 .13 5H5Z"></path>
              </svg>
            </div>
            <div class="h-2.5 bg-gray-200 rounded-full dark:bg-gray-300 w-48 mb-4"></div>
            <div class="h-2 bg-gray-200 rounded-full dark:bg-gray-300 mb-2.5"></div>
            <div class="h-2 bg-gray-200 rounded-full dark:bg-gray-300 mb-2.5"></div>
            <div class="h-2 bg-gray-200 rounded-full dark:bg-gray-300"></div>
            <span class="sr-only">Loading...</span>
          </div>
          <div className="flex justify-between items-center mt-4">
            <button
              type="button"
              // onClick={() => handleVoucherChange("prev")}
              className="p-2 bg-gray-200 hover:bg-gray-300 rounded-md transition"
            >
              <ChevronLeft className="w-4 h-4 text-gray-700" />
            </button>

            <button
              // onClick={handleAddRow}
              className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition flex justify-center items-center gap-2"
            >
              <Plus className="w-3 h-4" />
              <span className="text-sm">Add</span>
            </button>
            <button
              // onClick={handleAddRow}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition flex justify-center items-center gap-2"
            >
              <Trash2 className="w-3 h-4" />
              <span className=" text-sm">Remove</span>
            </button>
            <button
              type="button"
              // onClick={() => handleVoucherChange("next")}
              // disabled={Number(pvnoFromAPI) >= Number(pvnoFromAPI + 1)}
              className="p-2 bg-gray-200 hover:bg-gray-300 rounded-md transition"
              // className={`p-2 rounded-md transition ${
              //   !Number(pvnoFromAPI + 1) ||
              //   Number(pvnoFromAPI + 1) > Number(pvnoFromAPI)
              //     ? // ? "bg-gray-100 cursor-not-allowed"
              //       "bg-gray-50 "
              //     : "bg-gray-200 hover:bg-gray-300"
              // }`}
            >
              <ChevronRight className="w-4 h-4 text-gray-700" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div>
          {/* Logistics Information */}
          <h2 className="text-lg font-semibold text-gray-800 pb-2 mt-4">
            Logistics Information
          </h2>
          <div className="grid grid-cols-1 gap-4">
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Volume
                </label>
                <input
                  type="text"
                  value={formData.volume || ""}
                  onChange={(e) => handleChange("volume", e.target.value)}
                  className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                  placeholder="Volume"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Weight (Kg)
                </label>
                <input
                  type="text"
                  value={formData.weight || ""}
                  onChange={(e) => handleChange("weight", e.target.value)}
                  className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                  placeholder="Weight"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                HS Code
              </label>
              <input
                type="text"
                value={formData.hsCode || ""}
                onChange={(e) => handleChange("hsCode", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                placeholder="HS Code (Auto fill)"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-600 mb-1">Origin</label>
              <select
                value={formData.origin || ""}
                onChange={(e) => handleChange("origin", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
              >
                <option value="">Pick from List</option>
                {originList?.map((orig) => (
                  <option key={orig.CODE} value={orig.CODE}>
                    {orig.NAME}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-2">
              <div className="flex justify-between items-center">
                <label className="block text-xs text-gray-600 mb-1">
                  Flash Comment Type <span className="text-red-600">*</span>
                </label>
              </div>
              <textarea
                value={formData.flashCommentType || ""}
                onChange={(e) =>
                  handleChange("flashCommentType", e.target.value)
                }
                placeholder="Flash Comment Type"
                className="p-2 rounded-lg bg-gray-100 border border-gray-200 focus:ring-blue-500 focus:border-blue-500 w-full h-[85px] placeholder:text-gray-400"
                rows={4}
              />
            </div>
          </div>
        </div>
        <div>
          {/* Logistics Information */}
          <h2 className="text-lg font-semibold text-gray-800 pb-2 mt-4">
            Pricing & Sales Details
          </h2>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                Retail Price
              </label>
              <input
                value={formData.retailPrice || ""}
                onChange={(e) => handleChange("retailPrice", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                placeholder="Retail Price"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-600 mb-1">
                Reseller Price
              </label>
              <input
                value={formData.resellerPrice || ""}
                onChange={(e) => handleChange("resellerPrice", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                placeholder="Reseller Price"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-600 mb-1">
                Export Price
              </label>
              <input
                value={formData.exportPrice || ""}
                onChange={(e) => handleChange("exportPrice", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                placeholder="Export Price"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-600 mb-1">
                Block Price
              </label>
              <input
                value={formData.blockPrice || ""}
                onChange={(e) => handleChange("blockPrice", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                placeholder="Block Price"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-600 mb-1">DCP</label>
              <input
                value={formData.dcp || ""}
                onChange={(e) => handleChange("dcp", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200"
                placeholder="DCP"
              />
            </div>
          </div>
        </div>
        <div className="mt-4">
          <h2 className="text-lg font-semibold text-gray-800 ">
            Genuine Equivalents
          </h2>
          <PartTable
            entries={formData.entries ?? []}
            onEntriesChange={updateEntries}
          />
        </div>
        <div className="mt-4">
          <h2 className="text-lg font-semibold text-gray-800 ">Alternates</h2>
          <PartTable2
            entries={formData.entries ?? []}
            onEntriesChange={updateEntries}
          />
        </div>
      </div>
      <div>
        {/* <label className="block text-sm font-medium mb-1">
                
              </label> */}
        <h2 className="text-lg font-semibold text-gray-800 ">
          Transaction Logs
        </h2>
        <div
          className="bg-[#F3F4F6]  rounded border"
          style={{
            height: "160px",
            overflowY: "scroll",
            padding: "6px",
            // marginRight: "10px",
          }}
        >
          {/* {voucherTimeLineList ? (
                  voucherTimeLineList.length > 0 ? (
                    voucherTimeLineList?.map((item) => { */}
          {/* return ( */}
          {/* <div className=" bg-white border rounded shadow p-1 m-2">
                          <p className="flex">
                            <div>
                              <img src={ic_timeline_circle_indicator} />
                            </div>
                            <div className="ms-2  w-full">
                              <div className="flex justify-between items-center">
                                {/* <div> 
                                <span className="text-xs font-semibold">
                                  {format(item.create_date, "dd-MM-yyyy")}{" "}
                                </span>
                                <span
                                  className="text-xs font-semibold"
                                  style={{ marginLeft: "5px" }}
                                >
                                  {format(item.create_date, "hh:mm a")}{" "}
                                </span>
                                <span
                                  className="text-xs font-semibold"
                                  style={{ marginLeft: "5px" }}
                                >
                                  User: {item.userid}
                                </span>
                                {/* </div> 
                                <div className="px-1">
                                  <span className="bg-gray-100 text-gray-400 text-xs font-medium me-2 px-1.5 py-0.5 rounded dark:bg-gray-700 dark:text-white">
                                    {" "}
                                    {item.status}{" "}
                                  </span>
                                </div>
                              </div>
                              {/* <div> */}
          {/* <span>{item.Comments}</span> */}
          {/* </div> 
                            </div>
                          </p>
                        </div>
                      );
                    })
                  ) : ( */}
          <div style={{ display: "flex", alignItems: "center" }}>
            <img style={{ width: "90px" }} src={ic_no_data} />
            <p className="p-2 text-slate-500"> No data in Transaction logs</p>
          </div>
          {/* )
                ) : (
                  <p>
                    Unable to fetch Transaction Logs, please contact support
                    team.
                  </p>
                )} */}
        </div>
      </div>
    </div>
  );
};

export default BasicInformation;
