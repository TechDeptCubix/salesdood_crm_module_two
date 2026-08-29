import React, { useState, useEffect, useRef } from "react";
import PhysicalStockEntryTable from "./PhysicalStockEntryTable";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert";

import Modal from "../../components/common/CommonModal";

import ProductsModal from "../../components/salesInvoice/ProductsModal";

import useApi from "../../hooks/useApiGetPost";
import { Plus } from "lucide-react";

const PhysicalStockEntry = () => {
  const COMPANY_CODE = localStorage.getItem("companyCode") ;
  const DEPARTMENT = localStorage.getItem("currentSelectedDepartment");

  const [snack, setSnack] = useState({ open: false, message: "", type: "success" });
  const [drAccount, setDrAccount] = useState(null);
  const [crAccount, setCrAccount] = useState(null);

  // API Hooks
  const { data: datagetLocationList, get: getLocationList } = useApi();
  const { data: datagetCategory, get: getCategory } = useApi();
  const { data: datagetSubCategory, get: getSubCategory } = useApi();
  const { data: datagetgetgroup, get: getgroup } = useApi();
  const { data: datagetSubgroup, get: getSubgroup } = useApi();
  const { data: datagetDebitCredit, get: getDebitCredit } = useApi();
  const { data: datagetVoucherNumber, get: getVoucherNumber } = useApi();
  const { post: postPhysicalStockEntry } = useApi();

  const API_PATHS = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : [];
  const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";

  // Form Controls
  const [srvNo, setSrvNo] = useState("5938");
  const [takenOnly, setTakenOnly] = useState(true);
  const [adjustStock, setAdjustStock] = useState(true);
  const [lotNo, setLotNo] = useState("");
  const [selectLocation, setSelectLocation] = useState("");
  const [group, setGroup] = useState("");
  const [sgroup, setSgroup] = useState("");
  const [category, setCategory] = useState("");
  const [scategory, setScategory] = useState("");

  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const [selectedDate, setSelectedDate] = useState(getTodayDate);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ProductsModal / F2 States
  const [f2PopupViewToggle, setF2PopupViewToggle] = useState(false);
  const [currentF2ItemForSearchPopup, setCurrentF2ItemForSearchPopup] = useState(null);
  const [modalSuggestions, setModalSuggestions] = useState([]);
  const [searchBy, setSearchBy] = useState("UNIVERSAL");
  const [modalSearchQuery, setModalSearchQuery] = useState("");
  const [modalPageNumber, setModalPageNumber] = useState(1);
  const [modalPageSize, setModalPageSize] = useState(20);
  const [modalTotalRows, setModalTotalRows] = useState(0);

  const qtyInputRefsFromParent = useRef({});

  useEffect(() => {
    getLocationList(`${BASE_URL}/api/CpaysCount/${COMPANY_CODE}/LOCATONLIST_ALL/-/-`);
    getCategory(`${BASE_URL}/api/mastercount/${COMPANY_CODE}/category/-/-`);
    getSubCategory(`${BASE_URL}/api/mastercount/${COMPANY_CODE}/subcategory/-/-`);
    getgroup(`${BASE_URL}/api/mastercount/${COMPANY_CODE}/group/-/-`);
    getSubgroup(`${BASE_URL}/api/mastercount/${COMPANY_CODE}/subgroup/-/-`);
    getDebitCredit(`${BASE_URL}/api/CRMGLSettings/${COMPANY_CODE}/Scrn_code/PH/-/${DEPARTMENT}/-`);
    getVoucherNumber(`${BASE_URL}/api/CRMVoucherSettings/${COMPANY_CODE}/VOUCHERNUMBERS/${DEPARTMENT}/GET/PH-Q/-`);
  }, []);

  useEffect(() => {
    if (datagetVoucherNumber?.[0]?.NEXT_NO) {
      setSrvNo(datagetVoucherNumber[0].NEXT_NO);
    }
  }, [datagetVoucherNumber]);

  useEffect(() => {
    if (datagetDebitCredit) {
      const credit = datagetDebitCredit.find((acc) => acc.Scrn_code?.includes("PH-STK-C"));
      const debit = datagetDebitCredit.find((acc) => acc.Scrn_code?.includes("PH-STK-D"));
      setCrAccount(credit);
      setDrAccount(debit);
    }
  }, [datagetDebitCredit]);

  const fetchProductData = async (query = "", filterBy = searchBy, status = "A", page = modalPageNumber, size = modalPageSize) => {
    setLoading(true);
    try {
      const searchQueryToPass = query.trim() ? encodeURIComponent(query) : "-";
      const res = await fetch(
        `${BASE_URL}/api/CRMStocksubList/${COMPANY_CODE}/${filterBy}/${searchQueryToPass}/${status}/-/${page}/${size}`
      );
      const resData = await res.json();
      if (Array.isArray(resData)) {
        setModalSuggestions(resData);
        setModalTotalRows(resData[0]?.TotalCount || resData.length);
      } else {
        setModalSuggestions([]);
      }
    } catch (e) {
      setModalSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (f2PopupViewToggle) {
      fetchProductData(modalSearchQuery, searchBy, "A", modalPageNumber, modalPageSize);
    }
  }, [f2PopupViewToggle, modalPageNumber, modalPageSize, searchBy]);

  const handleModalSearchQueryChange = (query) => {
    setModalSearchQuery(query);
    setModalPageNumber(1);
    fetchProductData(query, searchBy, "A", 1, modalPageSize);
  };

  const fetchData = async () => {
    if (!selectLocation || selectLocation === "-") {
      setSnack({ open: true, message: "Please select location", type: "warning" });
      return;
    }

    let modeToPassToApi = takenOnly ? "PHYSTKVARIATION_TAKENONLY" : "PHYSTKVARIATION";
    let location_to_pass = selectLocation || "-";
    let group_to_pass = group || "-";
    let apiUrl = `${BASE_URL}/api/Crmphysicalstockreg/${COMPANY_CODE}/${modeToPassToApi}/${location_to_pass}/${group_to_pass}/-/${selectedDate}`;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(apiUrl);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const result = await response.json();

      const rawData = Array.isArray(result) ? result : typeof result === "object" ? [result] : [];

      const mapData = rawData.map((item, idx) => {
        const sysQty = Number(item.sys_qty || item.QTY || 0);
        const phyQty = Number(item.phy_qty || item.phyqty || 0);
        const variation = phyQty - sysQty;
        const unitCost = Number(item.unitcost || item.cost || 0);
        return {
          id: item.id || Date.now() + idx,
          code: item.code || item.itemCode || "",
          desc: item.desc || item.idesc || "",
          unit: item.unit || "",
          sys_qty: sysQty,
          phy_qty: phyQty,
          variation: variation.toFixed(2),
          unitcost: unitCost,
          total: Number((variation * unitCost).toFixed(2)),
          bin: item.bin || "-",
          grp: item.grp || "-",
          SUBGROUP: item.SUBGROUP || "-",
          CATEGORY: item.CATEGORY || "-",
        };
      });

      setData(mapData);
    } catch (err) {
      setError(err.message || "Failed to fetch data");
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  // Explicit Add Row Function
  const handleAddRow = () => {
    const newRow = {
      id: Date.now(),
      code: "",
      desc: "",
      unit: "",
      sys_qty: 0,
      phy_qty: 0,
      variation: "0.00",
      unitcost: 0,
      total: 0,
      bin: "-",
      grp: "-",
      SUBGROUP: "-",
      CATEGORY: "-",
    };
    setData((prev) => [newRow, ...prev]);
  };

  const handleCellChange = (id, field, value) => {
    setData((prev) =>
      prev.map((row) => {
        if (row.id === id) {
          const updatedRow = { ...row, [field]: value };
          const sysQty = Number(updatedRow.sys_qty || 0);
          const phyQty = Number(updatedRow.phy_qty || 0);
          const unitCost = Number(updatedRow.unitcost || 0);

          const variation = phyQty - sysQty;
          updatedRow.variation = variation.toFixed(2);
          updatedRow.total = Number((variation * unitCost).toFixed(2));
          return updatedRow;
        }
        return row;
      })
    );
  };

  const handleSave = () => {
    let apiUrl = `${BASE_URL}/api/PhysicalStockRegCRM`;
    let currentUserName = localStorage.getItem("currentUserName") || "-";

    let arraytopass = [
      {
        cmpcode: COMPANY_CODE,
        modeop: takenOnly ? "PHYSTKVARIATION_TAKENONLY" : "PHYSTKVARIATION",
        phy_no: srvNo,
        phy_date: selectedDate,
        userid: currentUserName,
        locn: selectLocation || "-",
        deptno: DEPARTMENT,
        status: adjustStock ? "1" : "0",
        accountdr: drAccount?.ACCOUNT ,
        accdescdr: drAccount?.accdesc ,
        accountcr: crAccount?.ACCOUNT ,
        accdesccr: crAccount?.accdesc ,
      },
    ];

    postPhysicalStockEntry(apiUrl, JSON.stringify(arraytopass), {
      headers: { "Content-Type": "application/json" },
    });
    setSnack({ open: true, message: "Saved successfully!", type: "success" });
  };

  return (
    <div className="min-h-screen bg-slate-100 p-3">
      <div className="max-w-[1400px] mx-auto bg-white rounded-lg shadow overflow-hidden border border-gray-200">
        
        {/* Banner Header with Restored ADD ROW Button */}
        <div className="bg-[#0e6175] text-white px-6 py-3 flex justify-between items-center">
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-bold tracking-wide">PHYSICAL STOCK ENTRY</h1>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span>Taken Only</span>
              <span>{takenOnly ? "On" : "Off"}</span>
              <button
                type="button"
                onClick={() => setTakenOnly(!takenOnly)}
                className={`w-9 h-5 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                  takenOnly ? "bg-cyan-400 justify-end" : "bg-gray-400 justify-start"
                }`}
              >
                <div className="bg-white w-3.5 h-3.5 rounded-full shadow" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Direct Add Row Button */}
            <button
              onClick={handleAddRow}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded shadow-sm transition flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Row
            </button>

            <button
              onClick={fetchData}
              className="bg-[#1fc5e6] hover:bg-cyan-400 text-white font-semibold text-xs px-4 py-2 rounded shadow-sm transition"
            >
              Transfer From Stock Counting
            </button>
          </div>
        </div>

        {/* SRV Date & Adjust Stock Toolbar */}
        <div className="bg-[#0e6175] border-t border-cyan-700/50 px-6 py-3.5 flex items-center gap-6 text-white text-xs font-semibold">
          <div className="flex items-center gap-2">
            <span>SRV No</span>
            <input
              type="text"
              value={srvNo}
              onChange={(e) => setSrvNo(e.target.value)}
              className="w-28 px-2 py-1 bg-white text-black rounded text-sm focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <span>DATE</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-2 py-1 bg-white text-black rounded text-sm focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <span>Adjust Stock</span>
            <span>{adjustStock ? "On" : "Off"}</span>
            <button
              type="button"
              onClick={() => setAdjustStock(!adjustStock)}
              className={`w-9 h-5 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                adjustStock ? "bg-cyan-400 justify-end" : "bg-gray-400 justify-start"
              }`}
            >
              <div className="bg-white w-3.5 h-3.5 rounded-full shadow" />
            </button>
          </div>
        </div>

        {/* Filter Dropdowns Bar */}
        <div className="p-4 bg-white border-b border-gray-100">
          <div className="grid grid-cols-6 gap-3 text-xs font-semibold text-gray-700">
            <div>
              <label className="block mb-1 text-gray-800">LOT NO</label>
              <select
                value={lotNo}
                onChange={(e) => setLotNo(e.target.value)}
                className="w-full p-1.5 border border-gray-300 rounded focus:outline-none"
              >
                <option value="">Select</option>
              </select>
            </div>

            <div>
              <label className="block mb-1 text-gray-800">LOCATION</label>
              <select
                value={selectLocation}
                onChange={(e) => setSelectLocation(e.target.value)}
                className="w-full p-1.5 border border-gray-300 rounded focus:outline-none"
              >
                <option value="">Select Loca</option>
                {datagetLocationList?.map((item) => (
                  <option key={item.loc_code} value={item.loc_code}>
                    {item.DESC}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block mb-1 text-gray-800">GROUP</label>
              <select
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                className="w-full p-1.5 border border-gray-300 rounded focus:outline-none"
              >
                <option value="">Select Group</option>
                {datagetgetgroup?.map((item) => (
                  <option key={item.CODE} value={item.CODE}>
                    {item.DESC}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block mb-1 text-gray-800">SGROUP</label>
              <select
                value={sgroup}
                onChange={(e) => setSgroup(e.target.value)}
                className="w-full p-1.5 border border-gray-300 rounded focus:outline-none"
              >
                <option value="">Select Sub Gr</option>
                {datagetSubgroup?.map((item) => (
                  <option key={item.CODE} value={item.CODE}>
                    {item.DESC}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block mb-1 text-gray-800">CATEGORY</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-1.5 border border-gray-300 rounded focus:outline-none"
              >
                <option value="">Select Cate</option>
                {datagetCategory?.map((item) => (
                  <option key={item.CODE} value={item.CODE}>
                    {item.DESC}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block mb-1 text-gray-800">SCATEGOR</label>
              <select
                value={scategory}
                onChange={(e) => setScategory(e.target.value)}
                className="w-full p-1.5 border border-gray-300 rounded focus:outline-none"
              >
                <option value="">Select Sub</option>
                {datagetSubCategory?.map((item) => (
                  <option key={item.CODE} value={item.CODE}>
                    {item.DESC}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Table Component */}
        <PhysicalStockEntryTable
          data={data}
          loading={loading}
          error={error}
          onCellChange={handleCellChange}
          onOpenF2Popup={(rowId) => {
            const selectedRow = data.find((r) => r.id === rowId);
            setCurrentF2ItemForSearchPopup(selectedRow || { id: rowId });
            setF2PopupViewToggle(true);
          }}
          qtyInputRefsFromParent={qtyInputRefsFromParent}
        />

        {/* Footer Bar */}
        <div className="bg-[#0e6175] px-6 py-3 flex justify-between items-center text-xs font-semibold text-white">
          <div className="flex gap-4">
            <div className="bg-white px-3 py-1.5 rounded flex items-center gap-2 text-black shadow-sm">
              <span className="text-gray-700">Dr</span>
              <span className="text-red-600 font-bold">{drAccount?.ACCOUNT}</span>
              <span className="text-gray-500 uppercase">{drAccount?.accdesc }</span>
            </div>

            <div className="bg-white px-3 py-1.5 rounded flex items-center gap-2 text-black shadow-sm">
              <span className="text-gray-700">Cr</span>
              <span className="text-green-600 font-bold">{crAccount?.ACCOUNT }</span>
              <span className="text-gray-500 uppercase">{crAccount?.accdesc }</span>
            </div>
          </div>

          <button
            onClick={handleSave}
            className="px-8 py-2 bg-white text-[#0e6175] font-bold text-sm rounded hover:bg-cyan-50 shadow-sm transition"
          >
            SAVE
          </button>
        </div>
      </div>

      {/* Modal Popup for F2 Product Search */}
      <Modal
        isOpen={f2PopupViewToggle}
        onClose={() => setF2PopupViewToggle(false)}
        title={"Products List"}
        size="xxl"
        header={true}
      >
        <div className="product-modal-container">
          <ProductsModal
            modalSuggestions={modalSuggestions}
            handleProductSelect={(product) => {
              const rowId = currentF2ItemForSearchPopup?.id;

              setData((prevEntries) =>
                prevEntries.map((entry) => {
                  if (entry.id === rowId) {
                    const sysQty = Number(product.Ttl_Stk || product.Stick || 0);
                    const phyQty = Number(entry.phy_qty || 0);
                    const unitCost = Number(product.SelPrice || product.Cost || 0);
                    const variation = phyQty - sysQty;

                    return {
                      ...entry,
                      code: product.Code,
                      desc: product.Description,
                      unit: product.Unit,
                      sys_qty: sysQty,
                      unitcost: unitCost,
                      variation: variation.toFixed(2),
                      total: Number((variation * unitCost).toFixed(2)),
                      bin: product.Bin || "-",
                      grp: product.Group || "-",
                      SUBGROUP: product.SubGroup || "-",
                      CATEGORY: product.Category || "-",
                    };
                  }
                  return entry;
                })
              );

              setF2PopupViewToggle(false);
              setTimeout(() => {
                if (qtyInputRefsFromParent.current[rowId]) {
                  qtyInputRefsFromParent.current[rowId].focus();
                  qtyInputRefsFromParent.current[rowId].select();
                }
              }, 0);
            }}
            onSearchQueryChange={handleModalSearchQueryChange}
            loading={loading}
            setSearchBy={setSearchBy}
            searchBy={searchBy}
            pageNumber={modalPageNumber}
            pageSize={modalPageSize}
            totalRows={modalTotalRows}
            onPageChange={setModalPageNumber}
            searchQuery={modalSearchQuery}
            onRefresh={() =>
              fetchProductData(
                modalSearchQuery,
                searchBy,
                "A",
                modalPageNumber,
                modalPageSize
              )
            }
          />
        </div>
      </Modal>

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack({ ...snack, open: false })}>
        <MuiAlert severity={snack.type} variant="filled">{snack.message}</MuiAlert>
      </Snackbar>
    </div>
  );
};

export default PhysicalStockEntry;