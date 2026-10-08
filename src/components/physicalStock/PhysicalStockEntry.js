import React, { useState, useEffect, useRef, useCallback } from "react";
import PhysicalStockEntryTable from "./PhysicalStockEntryTable";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert";

import Modal from "../../components/common/CommonModal";

import ProductsModal from "../../components/salesInvoice/ProductsModal";

import useApi from "../../hooks/useApi";
import useApiPost from "../../hooks/useApiGetPost";
import { Plus } from "lucide-react";

const PhysicalStockEntry = () => {
  const COMPANY_CODE = localStorage.getItem("companyCode");
  const DEPARTMENT = localStorage.getItem("currentSelectedDepartment");

  const [snack, setSnack] = useState({
    open: false,
    message: "",
    type: "success",
  });
  const [drAccount, setDrAccount] = useState(null);
  const [crAccount, setCrAccount] = useState(null);

  // API Hooks
  const { data: datagetLocationList, get: getLocationList } = useApiPost();
  const { data: datagetCategory, get: getCategory } = useApiPost();
  const { data: datagetSubCategory, get: getSubCategory } = useApiPost();
  const { data: datagetgetgroup, get: getgroup } = useApiPost();
  const { data: datagetSubgroup, get: getSubgroup } = useApiPost();
  const { data: datagetDebitCredit, get: getDebitCredit } = useApiPost();
  const { data: datagetVoucherNumber, get: getVoucherNumber } = useApiPost();
  const { post: postPhysicalStockEntry } = useApiPost();

  // Stock list hooks (matching StockManagement pattern)
  const { request: dataRequest } = useApi();
  const { request: countRequest } = useApi();
  const productRequestIdRef = useRef(0);
  const countRequestIdRef = useRef(0);

  const API_PATHS = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : [];
  const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";
  const DEPARTMENT_LOCATION = localStorage.getItem("departmentLocation") || "A";

  // Entry Mode: "stockCounting" or "manual"
  const [entryMode, setEntryMode] = useState("manual");

  // Form Controls
  const [srvNo, setSrvNo] = useState("");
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
  const [fetchingData, setFetchingData] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // ProductsModal / F2 States
  const [f2PopupViewToggle, setF2PopupViewToggle] = useState(false);
  const [currentF2ItemForSearchPopup, setCurrentF2ItemForSearchPopup] =
    useState(null);
  const [modalSuggestions, setModalSuggestions] = useState([]);
  const [searchBy, setSearchBy] = useState("UNIVERSAL");
  const [modalSearchQuery, setModalSearchQuery] = useState("");
  const [modalPageNumber, setModalPageNumber] = useState(1);
  const [modalPageSize, setModalPageSize] = useState(250);
  const [modalTotalRows, setModalTotalRows] = useState(0);
  const [modalLoading, setModalLoading] = useState(false);

  const qtyInputRefsFromParent = useRef({});
  const codeInputRefsFromParent = useRef({});

  useEffect(() => {
    getLocationList(
      `${BASE_URL}/api/CpaysCount/${COMPANY_CODE}/LOCATONLIST_ALL/-/-`,
    );
    getCategory(`${BASE_URL}/api/mastercount/${COMPANY_CODE}/category/-/-`);
    getSubCategory(
      `${BASE_URL}/api/mastercount/${COMPANY_CODE}/subcategory/-/-`,
    );
    getgroup(`${BASE_URL}/api/mastercount/${COMPANY_CODE}/group/-/-`);
    getSubgroup(`${BASE_URL}/api/mastercount/${COMPANY_CODE}/subgroup/-/-`);
    getDebitCredit(
      `${BASE_URL}/api/CRMGLSettings/${COMPANY_CODE}/Scrn_code/PH/-/${DEPARTMENT}/-`,
    );
    getVoucherNumber(
      `${BASE_URL}/api/CRMVoucherSettings/${COMPANY_CODE}/VOUCHERNUMBERS/${DEPARTMENT}/GET/PH-Q/-`,
    );
  }, []);

  useEffect(() => {
    if (datagetVoucherNumber?.[0]?.NEXT_NO) {
      setSrvNo(datagetVoucherNumber[0]?.NEXT_NO);
    }
  }, [datagetVoucherNumber]);

  useEffect(() => {
    if (datagetDebitCredit) {
      const credit = datagetDebitCredit.find((acc) =>
        acc.Scrn_code?.includes("PH-STK-C"),
      );
      const debit = datagetDebitCredit.find((acc) =>
        acc.Scrn_code?.includes("PH-STK-D"),
      );
      setCrAccount(credit);
      setDrAccount(debit);
    }
  }, [datagetDebitCredit]);

  const fetchTotalCount = useCallback(
    async (query = modalSearchQuery, searchByValue = searchBy) => {
      const requestId = ++countRequestIdRef.current;

      try {
        const effectiveQuery =
          query?.trim() === "" ? "-" : query?.trim() || "-";

        const formattedQuery = encodeURIComponent(effectiveQuery);

        const url = `${BASE_URL}/api/cpayscount/${COMPANY_CODE}/ITEMCOUNT/${searchByValue}/${encodeURIComponent(query)}`;

        const response = await countRequest({
          url,
          method: "GET",
        });

        if (requestId !== countRequestIdRef.current) {
          return;
        }

        if (Array.isArray(response) && response[0]?.CNT) {
          setModalTotalRows(Number(response[0].CNT));
        } else {
          setModalTotalRows(0);
        }
      } catch (err) {
        if (requestId === countRequestIdRef.current) {
          setModalTotalRows(0);
        }
      }
    },
    [BASE_URL, COMPANY_CODE, searchBy, countRequest],
  );

  const fetchProductData = useCallback(
    async (
      query,
      searchByValue,
      location,
      page = modalPageNumber,
      limit = modalPageSize,
    ) => {
      const requestId = ++productRequestIdRef.current;
      const effectiveLocation =
        location || selectLocation || DEPARTMENT_LOCATION;

      const effectiveQuery = query?.trim() === "" ? "-" : query?.trim() || "-";

      const formattedQuery = encodeURIComponent(effectiveQuery);

      try {
        setModalLoading(true);
        // const url = `${BASE_URL}/api/CRMStockandCostItemAson/${companycode}/${choosencode}/${selectedlocation}/${choosendate};
        const url = `${BASE_URL}/api/CRMStockListPage/${COMPANY_CODE}/${searchByValue}/${encodeURIComponent(query)}/${effectiveLocation}/-/${page}/${limit}`;
        const response = await dataRequest({
          url,
          method: "GET",
        });

        if (requestId !== productRequestIdRef.current) {
          return;
        }

        if (response) {
          setModalSuggestions(response);
        } else {
          setModalSuggestions([]);
        }
      } catch (err) {
        if (requestId === productRequestIdRef.current) {
          setModalSuggestions([]);
        }
      } finally {
        if (requestId === productRequestIdRef.current) {
          setModalLoading(false);
        }
      }
    },
    [
      BASE_URL,
      COMPANY_CODE,
      selectLocation,
      DEPARTMENT_LOCATION,
      modalPageNumber,
      modalPageSize,
      dataRequest,
    ],
  );

  useEffect(() => {
    if (f2PopupViewToggle) {
      fetchProductData(
        modalSearchQuery,
        searchBy,
        selectLocation,
        modalPageNumber,
        modalPageSize,
      );
      fetchTotalCount(modalSearchQuery, searchBy);
    }
  }, [
    f2PopupViewToggle,
    modalPageNumber,
    modalPageSize,
    searchBy,
    selectLocation,
  ]);

  const handleModalSearchQueryChange = (query) => {
    setModalSearchQuery(query);
    setModalPageNumber(1);
    fetchProductData(query, searchBy, selectLocation, 1, modalPageSize);
    fetchTotalCount(query, searchBy);
  };

  const fetchData = async () => {
    if (!selectLocation || selectLocation === "-") {
      setSnack({
        open: true,
        message: "Please select location",
        type: "warning",
      });
      return;
    }

    if (entryMode === "manual") {
      fetchManualData();
      return;
    }

    let modeToPassToApi = takenOnly
      ? "PHYSTKVARIATION_TAKENONLY"
      : "PHYSTKVARIATION";
    let location_to_pass = selectLocation || "-";
    let group_to_pass = group || "-";
    let apiUrl = `${BASE_URL}/api/Crmphysicalstockreg/${COMPANY_CODE}/${modeToPassToApi}/${location_to_pass}/${group_to_pass}/-/${selectedDate}`;

    setFetchingData(true);
    setError(null);

    try {
      const response = await fetch(apiUrl);
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      const result = await response.json();

      const rawData = Array.isArray(result)
        ? result
        : typeof result === "object"
          ? [result]
          : [];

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
          // SOURCE: "stockCounting",
        };
      });

      setData(mapData);
    } catch (err) {
      setError(err.message || "Failed to fetch data");
      setData([]);
    } finally {
      setFetchingData(false);
    }
  };

  // Dummy API for manual entry mode
  const fetchManualData = async () => {
    setFetchingData(true);
    setError(null);

    try {
      // Dummy JSON response simulating manual entry API
      const dummyResponse = [
        {
          id: 1,
          code: "ITEM001",
          desc: "Laptop HP ProBook 450 G8",
          unit: "PCS",
          sys_qty: 50,
          phy_qty: 48,
          unitcost: 2500.0,
          bin: "A1",
          grp: "ELECTRONICS",
          SUBGROUP: "COMPUTERS",
          CATEGORY: "IT EQUIPMENT",
          SCATEGORY: "LAPTOPS",
          LOTNO: "LOT-2026-001",
          cr_account: "5000-001",
          cr_accdesc: "Cost of Goods Sold",
          dr_account: "1200-001",
          dr_accdesc: "Inventory Adjustment",
          entry_date: selectedDate,
          entry_number: srvNo || "MAN-001",
          entry_user: localStorage.getItem("currentUserName") || "admin",
          taken_only: takenOnly ? "YES" : "NO",
          adjust_stock: adjustStock ? "YES" : "NO",
          entry_type: "MANUAL",
        },
        {
          id: 2,
          code: "ITEM002",
          desc: "Dell Monitor 24 inch",
          unit: "PCS",
          sys_qty: 100,
          phy_qty: 102,
          unitcost: 450.0,
          bin: "A2",
          grp: "ELECTRONICS",
          SUBGROUP: "MONITORS",
          CATEGORY: "IT EQUIPMENT",
          SCATEGORY: "LCD MONITORS",
          LOTNO: "LOT-2026-002",
          cr_account: "5000-001",
          cr_accdesc: "Cost of Goods Sold",
          dr_account: "1200-001",
          dr_accdesc: "Inventory Adjustment",
          entry_date: selectedDate,
          entry_number: srvNo || "MAN-001",
          entry_user: localStorage.getItem("currentUserName") || "admin",
          taken_only: takenOnly ? "YES" : "NO",
          adjust_stock: adjustStock ? "YES" : "NO",
          entry_type: "MANUAL",
        },
        {
          id: 3,
          code: "ITEM003",
          desc: "Keyboard Logitech MK270",
          unit: "SET",
          sys_qty: 200,
          phy_qty: 195,
          unitcost: 35.0,
          bin: "B1",
          grp: "ACCESSORIES",
          SUBGROUP: "KEYBOARDS",
          CATEGORY: "IT EQUIPMENT",
          SCATEGORY: "WIRELESS KEYBOARDS",
          LOTNO: "LOT-2026-003",
          cr_account: "5000-001",
          cr_accdesc: "Cost of Goods Sold",
          dr_account: "1200-001",
          dr_accdesc: "Inventory Adjustment",
          entry_date: selectedDate,
          entry_number: srvNo || "MAN-001",
          entry_user: localStorage.getItem("currentUserName") || "admin",
          taken_only: takenOnly ? "YES" : "NO",
          adjust_stock: adjustStock ? "YES" : "NO",
          entry_type: "MANUAL",
        },
      ];

      const mapData = dummyResponse.map((item, idx) => {
        const sysQty = Number(item.sys_qty || 0);
        const phyQty = Number(item.phy_qty || 0);
        const variation = phyQty - sysQty;
        const unitCost = Number(item.unitcost || 0);
        return {
          id: item.id || Date.now() + idx,
          code: item.code || "",
          desc: item.desc || "",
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
          SCATEGORY: item.SCATEGORY || "-",
          LOTNO: item.LOTNO || "-",
          cr_account: item.cr_account || "",
          cr_accdesc: item.cr_accdesc || "",
          dr_account: item.dr_account || "",
          dr_accdesc: item.dr_accdesc || "",
          entry_date: item.entry_date || "",
          entry_number: item.entry_number || "",
          entry_user: item.entry_user || "",
          taken_only: item.taken_only || "NO",
          adjust_stock: item.adjust_stock || "NO",
          entry_type: item.entry_type || "MANUAL",
          // SOURCE: "manual",
        };
      });

      setData(mapData);
    } catch (err) {
      setError(err.message || "Failed to fetch manual data");
      setData([]);
    } finally {
      setFetchingData(false);
    }
  };

  const handleAddRow = useCallback(() => {
    if (!selectLocation || selectLocation === "") {
      setSnack({
        open: true,
        message: "Please select location before adding a row",
        type: "warning",
      });
      return;
    }

    if (!selectedDate || selectedDate === "") {
      setSnack({
        open: true,
        message: "Please select date before adding a row",
        type: "warning",
      });
      return;
    }

    const newId = Date.now();
    const newRow = {
      id: newId,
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

    setTimeout(() => {
      if (codeInputRefsFromParent.current[newId]) {
        codeInputRefsFromParent.current[newId].focus();
        codeInputRefsFromParent.current[newId].select();
      }
    }, 0);
  }, [
    selectLocation,
    selectedDate,
    setSnack,
    setData,
    codeInputRefsFromParent,
  ]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.altKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        handleAddRow();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleAddRow]);
  const handleDeleteRow = (id) => {
    setData((prev) => prev.filter((row) => row.id !== id));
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
      }),
    );
  };

  const handleSave = async () => {
    if (saving) return;
    let currentUserName = localStorage.getItem("currentUserName") || "-";
    setSaving(true);

    try {
      if (entryMode === "manual") {
        // Direct entry mode - flat structure, one entry per item
        const apiUrl = `${BASE_URL}/api/PhysicalStockRegCRMDIRECT`;
        const arraytopass = data.map((row) => ({
          cmpcode: COMPANY_CODE,
          modeop: "PHYSTKDIRECT",
          phy_no: srvNo || "0",
          phy_date: selectedDate,
          userid: currentUserName,
          locn: selectLocation || "-",
          deptno: DEPARTMENT,
          status: adjustStock ? "1" : "0",
          accountdr: drAccount?.ACCOUNT || "",
          accdescdr: drAccount?.accdesc || "",
          accountcr: crAccount?.ACCOUNT || "",
          accdesccr: crAccount?.accdesc || "",
          code: row.code,
          desc: row.desc,
          unit: row.unit,
          phy_qty: Number(row.phy_qty) || 0,
          sys_qty: Number(row.sys_qty) || 0,
          variation: Number(row.variation) || 0,
          unitcost: Number(row.unitcost) || 0,
          total: Number(row.total) || 0,
          bin: row.bin || "-",
          grp: row.grp || "-",
          SUBGROUP: row.SUBGROUP || "-",
          CATEGORY: row.CATEGORY || "-",
        }));

        await postPhysicalStockEntry(apiUrl, JSON.stringify(arraytopass), {
          headers: { "Content-Type": "application/json" },
        });
        setSnack({
          open: true,
          message: "Saved successfully!",
          type: "success",
        });
      } else {
        // Stock counting mode - nested items structure
        const apiUrl = `${BASE_URL}/api/PhysicalStockRegCRM`;
        const arraytopass = [
          {
            cmpcode: COMPANY_CODE,
            modeop: takenOnly ? "PHYSTKVARIATION_TAKENONLY" : "PHYSTKVARIATION",
            phy_no: srvNo,
            phy_date: selectedDate,
            userid: currentUserName,
            locn: selectLocation || "-",
            deptno: DEPARTMENT,
            status: adjustStock ? "1" : "0",
            accountdr: drAccount?.ACCOUNT,
            accdescdr: drAccount?.accdesc,
            accountcr: crAccount?.ACCOUNT,
            accdesccr: crAccount?.accdesc,
            entry_mode: entryMode,
            entry_type: "STOCK_COUNTING",
            items: data.map((row) => ({
              code: row.code,
              desc: row.desc,
              unit: row.unit,
              sys_qty: row.sys_qty,
              phy_qty: row.phy_qty,
              variation: row.variation,
              unitcost: row.unitcost,
              total: row.total,
              bin: row.bin,
              grp: row.grp,
              SUBGROUP: row.SUBGROUP,
              CATEGORY: row.CATEGORY,
              SCATEGORY: row.SCATEGORY || "-",
              LOTNO: row.LOTNO || "-",
              cr_account: row.cr_account || crAccount?.ACCOUNT || "",
              dr_account: row.dr_account || drAccount?.ACCOUNT || "",
              // SOURCE: row.SOURCE || "stockCounting",
            })),
          },
        ];

        await postPhysicalStockEntry(apiUrl, JSON.stringify(arraytopass), {
          headers: { "Content-Type": "application/json" },
        });
        setSnack({
          open: true,
          message: "Saved successfully!",
          type: "success",
        });
        handleClear();
      }
    } catch (err) {
      setSnack({
        open: true,
        message: "Save failed. Please try again.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };
  const handleClear = () => {
    setData([]);
    setCategory("");
    setScategory("");
    setSelectLocation("");
    setData([]);
    setSelectedDate(getTodayDate());
  };

  return (
    <div className="min-h-screen bg-slate-100 p-3">
      <div className="max-w-[1400px] mx-auto bg-white rounded-lg shadow overflow-hidden border border-gray-200">
        {/* Banner Header with Restored ADD ROW Button */}
        <div className="bg-[#0e6175] text-white px-6 py-3 flex justify-between items-center">
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-bold tracking-wide">
              PHYSICAL STOCK ENTRY
            </h1>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span>Taken Only</span>
              <span>{takenOnly ? "On" : "Off"}</span>
              <button
                type="button"
                onClick={() => setTakenOnly(!takenOnly)}
                className={`w-9 h-5 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                  takenOnly
                    ? "bg-cyan-400 justify-end"
                    : "bg-gray-400 justify-start"
                }`}
              >
                <div className="bg-white w-3.5 h-3.5 rounded-full shadow" />
              </button>
            </div>

            {/* Entry Mode Selector */}
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span>Mode:</span>
              <select
                value={entryMode}
                onChange={(e) => {
                  setEntryMode(e.target.value);
                  setData([]);
                }}
                className="px-2 py-1 bg-white text-black rounded text-xs font-medium focus:outline-none"
              >
                <option value="stockCounting">Stock Counting</option>
                <option value="manual">Manual Entry</option>
              </select>
            </div>

            {entryMode === "manual" && (
              <div className="bg-yellow-400/20 text-yellow-200 text-[10px] font-bold px-2 py-0.5 rounded border border-yellow-400/40">
                MANUAL MODE
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Direct Add Row Button */}
            <button
              onClick={handleAddRow}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded shadow-sm transition flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Row
            </button>

            {entryMode === "stockCounting" && (
              <button
                onClick={fetchData}
                disabled={fetchingData}
                className="bg-[#1fc5e6] hover:bg-cyan-400 text-white font-semibold text-xs px-4 py-2 rounded shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {fetchingData ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Loading...
                  </>
                ) : (
                  "Transfer From Stock Counting"
                )}
              </button>
            )}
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
              disabled={data.length > 0}
              className={`px-2 py-1 bg-white text-black rounded text-sm focus:outline-none ${data.length > 0 ? "opacity-50 cursor-not-allowed" : ""}`}
            />
          </div>

          <div className="flex items-center gap-2">
            <span>Adjust Stock</span>
            <span>{adjustStock ? "On" : "Off"}</span>
            <button
              type="button"
              onClick={() => setAdjustStock(!adjustStock)}
              className={`w-9 h-5 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                adjustStock
                  ? "bg-cyan-400 justify-end"
                  : "bg-gray-400 justify-start"
              }`}
            >
              <div className="bg-white w-3.5 h-3.5 rounded-full shadow" />
            </button>
          </div>

          {data.length > 0 && (
            <span className="text-yellow-300 text-[11px] font-bold ml-2">
              *Warning: Location &amp; Date cannot be changed after items are
              added
            </span>
          )}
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
                disabled={data.length > 0}
                className={`w-full p-1.5 border border-gray-300 rounded focus:outline-none ${data.length > 0 ? "opacity-50 cursor-not-allowed bg-gray-100" : ""}`}
              >
                <option value="">Select Loca</option>
                {datagetLocationList?.map((item) => (
                  <option key={item.loc_code} value={item.loc_code}>
                    {item.DESC} - {item.loc_code}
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
                  <option key={item["GRP CODE"]} value={item["GRP CODE"]}>
                    {item.DESCRIPTION}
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
                  <option key={item["GRP CODE"]} value={item["GRP CODE"]}>
                    {item.DESCRIPTION}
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
                  <option key={item["GRP CODE"]} value={item["GRP CODE"]}>
                    {item.DESCRIPTION}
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
                  <option key={item["GRP CODE"]} value={item["GRP CODE"]}>
                    {item.DESCRIPTION}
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
          onDeleteRow={handleDeleteRow}
          onOpenF2Popup={(rowId) => {
            const selectedRow = data.find((r) => r.id === rowId);
            setCurrentF2ItemForSearchPopup(selectedRow || { id: rowId });
            setF2PopupViewToggle(true);
          }}
          qtyInputRefsFromParent={qtyInputRefsFromParent}
          codeInputRefsFromParent={codeInputRefsFromParent}
          entryMode={entryMode}
        />

        {/* Footer Bar */}
        <div className="bg-[#0e6175] px-6 py-3 flex justify-between items-center text-xs font-semibold text-white">
          <div className="flex gap-4">
            <div className="bg-white px-3 py-1.5 rounded flex items-center gap-2 text-black shadow-sm">
              <span className="text-gray-700">Dr</span>
              <span className="text-red-600 font-bold">
                {drAccount?.ACCOUNT}
              </span>
              <span className="text-gray-500 uppercase">
                {drAccount?.accdesc}
              </span>
            </div>

            <div className="bg-white px-3 py-1.5 rounded flex items-center gap-2 text-black shadow-sm">
              <span className="text-gray-700">Cr</span>
              <span className="text-green-600 font-bold">
                {crAccount?.ACCOUNT}
              </span>
              <span className="text-gray-500 uppercase">
                {crAccount?.accdesc}
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-8 py-2 bg-white text-[#0e6175] font-bold text-sm rounded hover:bg-cyan-50 shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-[#0e6175] border-t-transparent rounded-full animate-spin"></div>
                  Saving...
                </>
              ) : (
                "SAVE"
              )}
            </button>
            <button
              onClick={() => {
                if (data.length > 0) {
                  const confirmClear = window.confirm(
                    "Are you sure you want to clear?",
                  );
                  if (!confirmClear) {
                    return;
                  }
                }
                handleClear();
              }}
              disabled={saving}
              className="px-8 py-2 bg-white text-red-500 font-bold text-sm rounded hover:bg-cyan-50 shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              CLEAR
            </button>
          </div>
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
            handleProductSelect={async (product) => {
              const rowId = currentF2ItemForSearchPopup?.id;

              setData((prevEntries) =>
                prevEntries.map((entry) => {
                  if (entry.id === rowId) {
                    return {
                      ...entry,
                      code: product.Code,
                      desc: product.Description,
                      unit: product.Unit,
                      sys_qty: 0,
                      unitcost: 0,
                      variation: "0.00",
                      total: 0,
                      bin: product.Bin || "-",
                      grp: product.Group || "-",
                      SUBGROUP: product.SubGroup || "-",
                      CATEGORY: product.Category || "-",
                    };
                  }
                  return entry;
                }),
              );

              setF2PopupViewToggle(false);

              try {
                const stockCostUrl = `${BASE_URL}/api/CRMStockandCostItemAson/${COMPANY_CODE}/${encodeURIComponent(product?.Code)}/${selectLocation || "-"}/${selectedDate}`;
                const response = await fetch(stockCostUrl);
                const result = await response.json();
                const stockData = Array.isArray(result) ? result[0] : result;

                if (stockData) {
                  const sysQty = Number(stockData.QTY || 0);
                  const unitCost = Number(stockData.COST || 0);

                  setData((prevEntries) =>
                    prevEntries.map((entry) => {
                      if (entry.id === rowId) {
                        const phyQty = Number(entry.phy_qty || 0);
                        const variation = phyQty - sysQty;
                        return {
                          ...entry,
                          sys_qty: sysQty,
                          unitcost: unitCost,
                          variation: variation.toFixed(2),
                          total: Number((variation * unitCost).toFixed(2)),
                        };
                      }
                      return entry;
                    }),
                  );
                }
              } catch (err) {
                console.error("Error fetching stock and cost:", err);
              }

              setTimeout(() => {
                if (qtyInputRefsFromParent.current[rowId]) {
                  qtyInputRefsFromParent.current[rowId].focus();
                  qtyInputRefsFromParent.current[rowId].select();
                }
              }, 0);
            }}
            onSearchQueryChange={handleModalSearchQueryChange}
            loading={modalLoading}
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
                selectLocation,
                modalPageNumber,
                modalPageSize,
              )
            }
          />
        </div>
      </Modal>

      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        onClose={() => setSnack({ ...snack, open: false })}
      >
        <MuiAlert severity={snack.type} variant="filled">
          {snack.message}
        </MuiAlert>
      </Snackbar>
    </div>
  );
};

export default PhysicalStockEntry;
