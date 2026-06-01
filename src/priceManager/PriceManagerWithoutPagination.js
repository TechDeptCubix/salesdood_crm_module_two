import React, { useState, useCallback, useEffect, useRef } from 'react';
import { RefreshCw, Save, Home, Eye } from 'lucide-react';
import { useLocation } from "react-router-dom";
import useApiGetPost from "../hooks/useApiGetPost";
import axios from 'axios';

import useApi from "../hooks/useApi";

import {
    CircularProgress,
    Autocomplete,
    TextField,
} from "@mui/material";

export default function PriceManager() {

    const {
        loading: loadinggetSubCategory,
        data: datagetSubCategory,
        get: getSubCategory,
    } = useApiGetPost();
    const {
        loading: loadinggetCategory,
        data: datagetCategory,
        get: getCategory,
    } = useApiGetPost();
    const {
        loading: loadinggetSubgroup,
        data: datagetSubgroup,
        get: getSubgroup,
    } = useApiGetPost();
    const {
        loading: loadinggetgroup,
        data: datagetgroup,
        get: getgroup,
    } = useApiGetPost();

    const [partsList, setPartsList] = useState([]);

    // filters
    const [group, setGroup] = useState("-");
    const [sgroup, setSgroup] = useState("-");
    const [category, setCategory] = useState("-");
    const [scategory, setScategory] = useState("-");
    const [searchText, setSearchText] = useState("-");
    const [searchInputValue, setSearchInputValue] = useState(""); // For input display

    // pagination
    const [pagePartsList, setPagePartsList] = useState(1);
    const pageSizePartsList = 50;

    // loading
    const [loadingPartsList, setLoadingPartsList] = useState(false);

    const debounceTimerRef = useRef(null);

    const {
        loading: loadingPurchaseHistory,
        data: dataPurchaseHistory,
        get: getPurchaseHistory,
    } = useApiGetPost();


    const currentDepartment =
        localStorage.getItem("currentSelectedDepartment") || "MAIN";


    const COMPANY_CODE = localStorage.getItem("companyCode");
    const API_PATHS = localStorage.getItem("apiPaths")
        ? JSON.parse(localStorage.getItem("apiPaths"))
        : "-";


    const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";

    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(500);
    const [totalRows, setTotalRows] = useState(0);
    const [loading, setLoading] = useState(false);
    const [products, setProducts] = useState([]);

    const [selectedPart, setSelectedPart] = useState(null);
    const [autoRefresh, setAutoRefresh] = useState(true);
    const [inputValues, setInputValues] = useState({
        previousCostAvg: 2.812,
        newCostAvg: 8.389,
        costAvgPercent: 3.33,
        prevSellingPrice1Input: 199.99,
        prevSellingPrice1Percent: 0,
        prevSellingPrice1Calculated: 199.99,
        prevSellingPrice2Input: 189.99,
        prevSellingPrice2Percent: 0,
        prevSellingPrice2Calculated: 189.99,
        prevSellingPrice3Input: 179.99,
        prevSellingPrice3Percent: 0,
        prevSellingPrice3Calculated: 179.99,
        sellingPrice1Percent: 5.00,
        sellingPrice1Input: 209.99,
        sellingPrice2Percent: 5.26,
        sellingPrice2Input: 199.99,
        sellingPrice3Percent: 5.59,
        sellingPrice3Input: 189.99,
        maxQtyAExtra: 15,
        maxQtyAThreshold: 50,
        maxQtyBExtra: 8,
        maxQtyBThreshold: 100,
    });

    const handleInputChange = (field, value) => {
        setInputValues(prev => ({ ...prev, [field]: value }));
    };

    const handleInputChangePreviousPercentage = (field, value) => {
        let fieldName = "";

        if (field === "prevSellingPrice1Percent") {
            fieldName = "prevSellingPrice1Input";
        } else if (field === "prevSellingPrice2Percent") {
            fieldName = "prevSellingPrice2Input";
        } else if (field === "prevSellingPrice3Percent") {
            fieldName = "prevSellingPrice3Input";
        }

        // Get the previous cost average
        const previousCostAvg = parseFloat(inputValues.previousCostAvg) || 0;

        // Parse the percent value - allow empty string for clearing
        const percent = value === "" ? "" : parseFloat(value);

        // Calculate new value: previousCostAvg + (previousCostAvg * percent / 100)
        let calculatedValue = "";
        if (percent !== "" && !isNaN(percent)) {
            calculatedValue = (previousCostAvg + (previousCostAvg * percent) / 100).toFixed(2);
        }

        setInputValues((prev) => ({
            ...prev,
            [field]: value, // store exact typed value (allows clearing)
            [fieldName]: calculatedValue, // update input field with calculated value
        }));
    };


    const handleRefresh = () => {
        console.log('Refreshing...');
    };

    const handleSave = () => {
        console.log('Saving prices...');
    };


    const functionKeys = [
        { label: 'F1', action: 'All D.O' },
        { label: 'F2', action: 'Pend PO' },
        { label: '', action: 'Item list' },
        { label: 'F3', action: 'Item Edit' },
        { label: 'F4', action: 'Pending D.O' },
        { label: 'F5', action: 'Pending S.O' },
        { label: 'F6', action: 'Sales Return' },
        { label: 'F7', action: 'Sales Invoice' },
        { label: 'F8', action: 'Purchase Invoice' },
        { label: 'F9', action: 'All Transaction' },
        { label: 'F10', action: 'Pur Enquiry' },
        { label: 'F11-F12', action: 'Item Monthly Movement Summary' },
    ];





    const getPartsList = async () => {
        try {
            setLoadingPartsList(true);

            const apiUrl = `${BASE_URL}/api/CRMStockreport/${COMPANY_CODE}/pricemanager/2026-01-01/${group}/${sgroup}/${category}/${scategory}/${searchText}/-/${pagePartsList}/${pageSizePartsList}`
            const response = await axios.get(apiUrl);

            setPartsList(response.data || []);
        } catch (error) {
            console.log("API Error:", error);
        } finally {
            setLoadingPartsList(false);
        }
    };

    // api call when filters or page changes
    useEffect(() => {
        getPartsList();
    }, [group, sgroup, category, scategory, searchText, pagePartsList]);


    // Debounced search function
    const debouncedSearch = useCallback((value) => {
        // Clear previous timer
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        // Set new timer
        debounceTimerRef.current = setTimeout(() => {
            // If search value is empty, set to "-" to fetch all results, otherwise use the value
            const searchValue = value.trim() === "" ? "-" : value;
            setSearchText(searchValue);
            setPagePartsList(1); // Reset to first page when searching
        }, 500); // 500ms debounce delay
    }, []);

    // Handle search input change
    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchInputValue(value);
        debouncedSearch(value);
    };

    useEffect(() => {
        if (selectedPart) {
            const url = `${BASE_URL}/api/CRMItemTransHistory/${COMPANY_CODE}/Purchase/${selectedPart}/${currentDepartment}/-/-`
            getPurchaseHistory(url)
        }
    }, [selectedPart])


    useEffect(() => {
        getCategory(
            `${BASE_URL}/api/mastercount/${COMPANY_CODE}/category/-/-`,
        );
        getSubCategory(
            `${BASE_URL}/api/mastercount/${COMPANY_CODE}/subcategory/-/-`,
        );
        getgroup(
            `${BASE_URL}/api/mastercount/${COMPANY_CODE}/group/-/-`,
        );
        getSubgroup(
            `${BASE_URL}/api/mastercount/${COMPANY_CODE}/subgroup/-/-`,
        );

        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
        };
    }, [])

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
            {/* Header Section */}
            <div className="mb-2">
                <div className="flex items-center justify-between mb-2">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 mb-2 tracking-tight">
                            PRICE MANAGER
                        </h1>

                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-slate-600">AUTO REFRESH</span>
                            <button
                                onClick={() => setAutoRefresh(!autoRefresh)}
                                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${autoRefresh ? 'bg-blue-600' : 'bg-slate-300'
                                    }`}
                            >
                                <span
                                    className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${autoRefresh ? 'translate-x-6' : 'translate-x-1'
                                        }`}
                                />
                            </button>
                            <span className="text-sm font-medium text-slate-600 min-w-8">
                                {autoRefresh ? 'On' : 'Off'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Filter Row */}
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 flex flex-wrap gap-3">
                    <span className="text-red-600 font-bold text-sm">Filter &gt;&gt;</span>
                    <input
                        type="text"
                        placeholder="Search"
                        value={searchInputValue}
                        onChange={handleSearchChange}
                        className="px-4 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                    />

                    <div className="w-48">
                        <Autocomplete

                            options={datagetgroup || []}
                            getOptionLabel={(option) => option?.DESCRIPTION || ""}
                            loading={loadinggetgroup}
                            value={
                                datagetgroup?.find(
                                    (g) => g["GRP CODE"] === group,
                                ) || null
                            }
                            onChange={(e, newValue) =>
                                setGroup(
                                    newValue ? newValue["GRP CODE"] : "-",
                                )
                            }
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Select Group"
                                    placeholder="Type to search..."
                                    size="small"
                                    InputProps={{
                                        ...params.InputProps,
                                        endAdornment: (
                                            <>
                                                {loadinggetgroup ? (
                                                    <CircularProgress
                                                        color="inherit"
                                                        size={20}
                                                    />
                                                ) : null}
                                                {params.InputProps.endAdornment}
                                            </>
                                        ),
                                    }}
                                    sx={{
                                        "& .MuiInputBase-input": {
                                            fontSize: 13,
                                            padding: "4px 8px",
                                        },
                                    }}
                                />
                            )}
                        />
                    </div>

                    <div className="w-48">
                        <Autocomplete
                            options={datagetSubgroup || []}
                            getOptionLabel={(option) => option?.DESCRIPTION || ""}
                            loading={loadinggetSubgroup}
                            value={
                                datagetSubgroup?.find(
                                    (g) => g["GRP CODE"] === sgroup,
                                ) || null
                            }
                            onChange={(e, newValue) =>
                                setSgroup(
                                    newValue ? newValue["GRP CODE"] : "-",
                                )
                            }
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Select SubGroup"
                                    placeholder="Type to search..."
                                    size="small"
                                    InputProps={{
                                        ...params.InputProps,
                                        endAdornment: (
                                            <>
                                                {loadinggetSubgroup ? (
                                                    <CircularProgress
                                                        color="inherit"
                                                        size={20}
                                                    />
                                                ) : null}
                                                {params.InputProps.endAdornment}
                                            </>
                                        ),
                                    }}
                                    sx={{
                                        "& .MuiInputBase-input": {
                                            fontSize: 13,
                                            padding: "4px 8px",
                                        },
                                    }}
                                />
                            )}
                        />
                    </div>

                    <div className="w-48">
                        <Autocomplete
                            options={datagetCategory || []}
                            getOptionLabel={(option) => option?.DESCRIPTION || ""}
                            loading={loadinggetCategory}
                            value={
                                datagetCategory?.find(
                                    (g) => g["GRP CODE"] === category,
                                ) || null
                            }
                            onChange={(e, newValue) =>
                                setCategory(
                                    newValue ? newValue["GRP CODE"] : "-",
                                )
                            }
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Select Category"
                                    placeholder="Type to search..."
                                    size="small"
                                    InputProps={{
                                        ...params.InputProps,
                                        endAdornment: (
                                            <>
                                                {loadinggetCategory ? (
                                                    <CircularProgress
                                                        color="inherit"
                                                        size={20}
                                                    />
                                                ) : null}
                                                {params.InputProps.endAdornment}
                                            </>
                                        ),
                                    }}
                                    sx={{
                                        "& .MuiInputBase-input": {
                                            fontSize: 13,
                                            padding: "4px 8px",
                                        },
                                    }}
                                />
                            )}
                        />
                    </div>

                    <div className="w-48">
                        <Autocomplete
                            options={datagetSubCategory || []}
                            getOptionLabel={(option) => option?.DESCRIPTION || ""}
                            loading={loadinggetSubCategory}
                            value={
                                datagetSubCategory?.find(
                                    (g) => g["GRP CODE"] === scategory,
                                ) || null
                            }
                            onChange={(e, newValue) =>
                                setScategory(
                                    newValue ? newValue["GRP CODE"] : "-",
                                )
                            }
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Select SubCategory"
                                    placeholder="Type to search..."
                                    size="small"
                                    InputProps={{
                                        ...params.InputProps,
                                        endAdornment: (
                                            <>
                                                {loadinggetSubCategory ? (
                                                    <CircularProgress
                                                        color="inherit"
                                                        size={20}
                                                    />
                                                ) : null}
                                                {params.InputProps.endAdornment}
                                            </>
                                        ),
                                    }}
                                    sx={{
                                        "& .MuiInputBase-input": {
                                            fontSize: 13,
                                            padding: "4px 8px",
                                        },
                                    }}
                                />
                            )}
                        />
                    </div>
                    <button className="ml-auto px-6 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-800 transition-colors text-sm">
                        EXPORT
                    </button>
                </div>
            </div>

            {/* Main Content - Vertical Stack */}
            <div className="space-y-4">
                {/* Parts List */}
                <div className="bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden">

                    <div className="overflow-x-auto max-h-32 relative border border-slate-200 rounded-lg">
                        <table className="w-full text-left border-collapse table-fixed min-w-[2000px]">
                            <thead className="sticky top-0 bg-slate-50 z-10 shadow-sm">
                                <tr className="divide-x divide-slate-200">
                                    <th className="w-16 px-4 py-3 text-[10px] font-bold text-slate-500 uppercase border-b border-slate-200">
                                        S.N
                                    </th>

                                    <th className="w-40 px-4 py-3 text-[10px] font-bold text-slate-500 uppercase border-b border-slate-200">
                                        Code
                                    </th>

                                    <th className="w-96 px-4 py-3 text-[10px] font-bold text-slate-500 uppercase border-b border-slate-200">
                                        Description
                                    </th>

                                    <th className="w-20 px-4 py-3 text-[10px] font-bold text-slate-500 uppercase border-b border-slate-200 text-center">
                                        Unit
                                    </th>

                                    <th className="w-24 px-4 py-3 text-[10px] font-bold text-slate-500 uppercase border-b border-slate-200 text-center">
                                        Avl Qty
                                    </th>

                                    <th className="w-32 px-4 py-3 text-[10px] font-bold text-slate-500 uppercase border-b border-slate-200">
                                        Brand
                                    </th>

                                    <th className="w-32 px-4 py-3 text-[10px] font-bold text-slate-500 uppercase border-b border-slate-200">
                                        Category
                                    </th>

                                    <th className="w-32 px-4 py-3 text-[10px] font-bold text-slate-500 uppercase border-b border-slate-200">
                                        Vehicle
                                    </th>

                                    <th className="w-24 px-4 py-3 text-[10px] font-bold text-orange-600 uppercase border-b border-slate-200 text-center">
                                        PO Pend
                                    </th>

                                    <th className="w-48 px-4 py-3 text-[10px] font-bold text-slate-500 uppercase border-b border-slate-200">
                                        Last Supplier
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {loadingPartsList ? (
                                    <tr>
                                        <td colSpan="10" className="px-4 py-12 text-center">
                                            <div className="flex flex-col items-center gap-2">
                                                <RefreshCw
                                                    size={24}
                                                    className="text-blue-500 animate-spin"
                                                />
                                                <span className="text-slate-400 text-xs font-medium">
                                                    Loading inventory data...
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : partsList.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan="10"
                                            className="px-4 py-12 text-center text-slate-400 text-xs"
                                        >
                                            No products found.
                                        </td>
                                    </tr>
                                ) : (
                                    partsList.map((product, index) => (
                                        <tr
                                            key={product.Code || index}
                                            onClick={() => setSelectedPart(product.Code)}
                                            className={`group cursor-pointer transition-colors divide-x divide-slate-100 hover:bg-blue-50/50 ${selectedPart === product.Code
                                                ? "bg-blue-50 border-l-4 border-l-blue-600"
                                                : ""
                                                }`}
                                        >
                                            <td className="px-4 py-2 text-[11px] text-center text-slate-600">
                                                {product["S.N."]}
                                            </td>

                                            <td className="px-4 py-2 text-[11px] font-bold text-slate-700">
                                                {product.Code}
                                            </td>

                                            <td className="px-4 py-2 text-[11px] text-slate-600 truncate">
                                                {product.Description}
                                            </td>

                                            <td className="px-4 py-2 text-[11px] text-center text-slate-500">
                                                {product.Unit}
                                            </td>

                                            <td className="px-4 py-2 text-[11px] text-center font-medium text-slate-700">
                                                {product.Available_Qy}
                                            </td>

                                            <td className="px-4 py-2 text-[11px] text-slate-500">
                                                {product.Brand || "-"}
                                            </td>

                                            <td className="px-4 py-2 text-[11px] text-slate-500">
                                                {product.Category || "-"}
                                            </td>

                                            <td className="px-4 py-2 text-[11px] text-slate-500">
                                                {product.Vehicle || "-"}
                                            </td>

                                            <td className="px-4 py-2 text-[11px] text-center text-orange-600 font-medium">
                                                {product.PO_PEnd}
                                            </td>

                                            <td className="px-4 py-2 text-[11px] text-slate-500 truncate">
                                                {product["Last Supplier"] || "-"}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>




                </div>

                {/* Price Update Section */}
                <div className="bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden">
                    <div className="bg-white px-6 py-1 border-b border-slate-200">
                        <h3 className="text-slate-800 font-bold text-sm">PRICE UPDATE</h3>
                    </div>

                    <div className="p-4 space-y-4">
                        {/* Horizontal Sections for Previous and New */}
                        <div className="flex flex-col xl:flex-row gap-4">
                            {/* Previous Prices Section */}
                            <div className="xl:w-1/4 bg-slate-50/50 rounded-xl p-4 border border-slate-200 shadow-sm transition-all hover:shadow-md">


                                <div className="space-y-1.5">
                                    <div className="bg-white p-1.5 rounded-lg border border-slate-100 shadow-sm grid grid-cols-[140px_auto] items-center gap-1">
                                        <label className="text-slate-600 font-bold text-[10px] uppercase">Previous Cost Average</label>
                                        <div className="flex items-center gap-1">
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="text"
                                                    value={inputValues.previousCostAvg}
                                                    className="w-20 px-3 py-2 bg-slate-50 border border-slate-200 rounded text-[10px] text-center font-bold text-slate-500 cursor-default"
                                                    readOnly
                                                />
                                                <span className="text-slate-400 text-[10px] font-bold w-12 text-center">%</span>
                                            </div>
                                        </div>
                                    </div>

                                    {[1, 2, 3].map(i => (
                                        <div key={`prev-price-${i}`} className="bg-white p-1.5 rounded-lg border border-slate-100 shadow-sm grid grid-cols-[140px_auto] items-center gap-1">
                                            <label className="text-slate-600 font-bold text-[10px] uppercase">Previous Selling Price {i}</label>
                                            <div className="flex items-center gap-1">

                                                <input
                                                    type="text"
                                                    value={inputValues[`prevSellingPrice${i}Input`] || ''}
                                                    onChange={(e) => handleInputChange(`prevSellingPrice${i}Input`, e.target.value)}
                                                    className="w-20 px-3 py-2 border border-slate-300 rounded text-[10px] text-center text-slate-700 bg-white focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 outline-none transition-all"
                                                    placeholder="0.00"
                                                />

                                                <input
                                                    type="text"
                                                    value={inputValues[`prevSellingPrice${i}Percent`] === 0 ? '' : inputValues[`prevSellingPrice${i}Percent`]}
                                                    className="w-12 px-2 py-2 bg-white border border-slate-300 rounded text-[10px] text-center text-slate-700 font-bold focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 outline-none transition-all"
                                                    onChange={(e) => handleInputChangePreviousPercentage(`prevSellingPrice${i}Percent`, e.target.value)}
                                                    placeholder="0"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* New Prices Section */}
                            <div className="xl:w-[30%] bg-blue-50/10 rounded-xl p-4 border border-blue-100 shadow-sm transition-all hover:shadow-md">

                                <div className="space-y-1.5">
                                    <div className="bg-white p-1.5 rounded-lg border border-blue-100 shadow-sm grid grid-cols-[120px_auto] items-center gap-1 ring-1 ring-blue-50/30">
                                        <label className="text-blue-600 font-bold text-[10px] uppercase">New Cost Avg</label>
                                        <div className="flex items-center gap-1">
                                            <div className="grid grid-cols-3 items-center gap-1">
                                                {/* Column 1: Percentage Input (Primary) */}
                                                <div className="w-16 flex justify-center">
                                                    <input
                                                        type="text"
                                                        value={inputValues.newCostAvg}
                                                        className="w-16 px-3 py-2 border border-blue-200 rounded text-[10px] text-center focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-blue-600 shadow-sm"
                                                        readOnly
                                                    />
                                                </div>

                                                {/* Column 2: % Symbol */}
                                                <div className="w-12 text-[10px] font-bold text-blue-600 uppercase text-center">%</div>

                                                {/* Column 3: Label */}
                                                <div className="w-20 text-[10px] font-bold text-blue-600 uppercase text-center">% input</div>
                                            </div>
                                        </div>
                                    </div>

                                    {[1, 2, 3].map(i => (
                                        <div key={`new-price-${i}`} className="bg-white p-1.5 rounded-lg border border-blue-100 shadow-sm grid grid-cols-[120px_auto] items-center gap-1 ring-1 ring-blue-50/30">
                                            <label className="text-blue-600 font-bold text-[10px] uppercase">New Selling Price {i}</label>
                                            <div className="flex items-center gap-1">
                                                <div className="grid grid-cols-3 items-center gap-1">
                                                    {/* Column 1: Price Input */}
                                                    <input
                                                        type="text"
                                                        value={inputValues[`sellingPrice${i}Input`]}
                                                        onChange={(e) => {
                                                            const newValue = parseFloat(e.target.value) || 0;
                                                            handleInputChange(`sellingPrice${i}Input`, newValue);
                                                        }}
                                                        className="w-16 px-3 py-2 border border-blue-200 rounded text-[10px] text-center focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium shadow-sm"
                                                        placeholder="Price"
                                                    />

                                                    {/* Column 2: Percentage Input */}
                                                    <div className="w-16 flex justify-center">
                                                        <input
                                                            type="text"
                                                            value={inputValues[`sellingPrice${i}Percent`]}
                                                            onChange={(e) => {
                                                                const percent = parseFloat(e.target.value) || 0;
                                                                handleInputChange(`sellingPrice${i}Percent`, percent);
                                                                const basePrice = inputValues[`sellingPrice${i}Input`] || [209.99, 199.99, 189.99][i - 1];
                                                                const calculatedValue = (basePrice * (100 + percent)) / 100;
                                                                handleInputChange(`sellingPrice${i}Calculated`, calculatedValue.toFixed(2));
                                                            }}
                                                            className="w-16 px-2 py-2 border border-blue-200 rounded text-[10px] text-center focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-blue-600 shadow-sm"
                                                            placeholder="0"
                                                        />
                                                    </div>

                                                    {/* Column 3: Result Box */}
                                                    <input
                                                        type="text"
                                                        value={inputValues[`sellingPrice${i}Calculated`] || '0.00'}
                                                        className="w-16 px-3 py-2 bg-green-50 border border-blue-200 rounded text-[10px] text-center font-bold text-blue-800 cursor-default"
                                                        readOnly
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-200 grid grid-cols-[120px_auto] items-center gap-1 shadow-sm">
                                        <div>
                                            <label className="text-slate-700 font-bold text-[10px] uppercase block">Max Qty - A</label>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <div className="grid grid-cols-3 items-center gap-1">
                                                {/* Column 1: Threshold Input (Primary) */}
                                                <div className="w-16 flex justify-center">
                                                    <input
                                                        type="text"
                                                        value={inputValues.maxQtyAThreshold || ''}
                                                        onChange={(e) => handleInputChange('maxQtyAThreshold', e.target.value)}
                                                        className="w-16 px-3 py-2 border border-slate-300 rounded text-[10px] text-center font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all shadow-sm"
                                                        placeholder="Qty"
                                                    />
                                                </div>

                                                {/* Column 2: Extra Disc % label */}
                                                <div className="w-16 text-[10px] font-bold text-slate-400 uppercase text-center">Extra Disc %</div>

                                                {/* Column 3: Discount Input */}
                                                <div className="w-16 flex justify-center">
                                                    <input
                                                        type="text"
                                                        value={inputValues.maxQtyAExtra}
                                                        onChange={(e) => handleInputChange('maxQtyAExtra', e.target.value)}
                                                        className="w-16 px-3 py-2 border border-slate-300 rounded text-[10px] text-center font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all shadow-sm"
                                                        placeholder="%"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-200 grid grid-cols-[120px_auto] items-center gap-1 shadow-sm">
                                        <div>
                                            <label className="text-slate-700 font-bold text-[10px] uppercase block">Max Qty - B</label>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <div className="grid grid-cols-3 items-center gap-1">
                                                {/* Column 1: Threshold Input (Primary) */}
                                                <div className="w-16 flex justify-center">
                                                    <input
                                                        type="text"
                                                        value={inputValues.maxQtyBThreshold || ''}
                                                        onChange={(e) => handleInputChange('maxQtyBThreshold', e.target.value)}
                                                        className="w-16 px-3 py-2 border border-slate-300 rounded text-[10px] text-center font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all shadow-sm"
                                                        placeholder="Qty"
                                                    />
                                                </div>

                                                {/* Column 2: Extra Disc % label */}
                                                <div className="w-16 text-[10px] font-bold text-slate-400 uppercase text-center">Extra Disc %</div>

                                                {/* Column 3: Discount Input */}
                                                <div className="w-16 flex justify-center">
                                                    <input
                                                        type="text"
                                                        value={inputValues.maxQtyBExtra}
                                                        onChange={(e) => handleInputChange('maxQtyBExtra', e.target.value)}
                                                        className="w-16 px-3 py-2 border border-slate-300 rounded text-[10px] text-center font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all shadow-sm"
                                                        placeholder="%"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Side Info Panels */}
                            <div className="flex-1 space-y-6 min-w-0">
                                <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                                    <div className="bg-white px-6 py-3 border-b border-slate-100">
                                        <h4 className="text-slate-700 font-bold text-sm uppercase tracking-wide">Purchase History</h4>
                                    </div>
                                    {loadingPurchaseHistory ? (
                                        <div className="px-4 py-8 text-center min-h-32 flex flex-col items-center justify-center gap-2">
                                            <RefreshCw size={16} className="text-blue-500 animate-spin" />
                                            <span className="text-slate-400 text-[11px]">Loading full history...</span>
                                        </div>
                                    ) : !dataPurchaseHistory || dataPurchaseHistory.length === 0 ? (
                                        <div className="px-4 py-8 text-center min-h-32 flex items-center justify-center text-slate-400 text-[11px]">
                                            No purchase history available
                                        </div>
                                    ) : (
                                        <div className="overflow-x-auto max-h-64 relative border border-slate-100 rounded-md">
                                            <table className="w-full text-left border-collapse table-fixed min-w-[1500px]">
                                                <thead className="sticky top-0 bg-slate-50 z-10 shadow-sm">
                                                    <tr className="divide-x divide-slate-100">
                                                        <th className="w-24 px-3 py-2 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200">Date</th>
                                                        <th className="w-20 px-3 py-2 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200 text-center">Dept</th>
                                                        <th className="w-16 px-3 py-2 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200 text-center">Locn</th>
                                                        <th className="w-24 px-3 py-2 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200">Srv</th>
                                                        <th className="w-48 px-3 py-2 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200">Supplier</th>
                                                        <th className="w-32 px-3 py-2 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200">Inv No</th>
                                                        <th className="w-20 px-3 py-2 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200 text-center">Qty</th>
                                                        <th className="w-28 px-3 py-2 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200 text-right">Base Price</th>
                                                        <th className="w-24 px-3 py-2 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200 text-right">Extra Cost</th>
                                                        <th className="w-28 px-3 py-2 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200 text-right">Land Cost</th>
                                                        <th className="w-20 px-3 py-2 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200 text-center">Dcp</th>
                                                        <th className="w-28 px-3 py-2 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200 text-right">FC Price</th>
                                                        <th className="w-16 px-3 py-2 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200 text-center">Cur</th>
                                                        <th className="w-24 px-3 py-2 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200">User</th>
                                                        <th className="w-20 px-3 py-2 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200 text-center">Type</th>
                                                        <th className="w-32 px-3 py-2 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200">Account</th>
                                                        <th className="w-48 px-3 py-2 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200">Flag</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-50">
                                                    {dataPurchaseHistory.map((item, idx) => (
                                                        <tr key={idx} className="hover:bg-slate-50/50 transition-colors divide-x divide-slate-50">
                                                            <td className="px-3 py-1.5 text-[11px] text-slate-600">
                                                                {item.DATE ? new Date(item.DATE).toLocaleDateString() : '-'}
                                                            </td>
                                                            <td className="px-3 py-1.5 text-[11px] text-center text-slate-500">{item.Deptno}</td>
                                                            <td className="px-3 py-1.5 text-[11px] text-center text-slate-500">{item.Locn}</td>
                                                            <td className="px-3 py-1.5 text-[11px] text-slate-600 font-medium">{item.Srv}</td>
                                                            <td className="px-3 py-1.5 text-[11px] text-slate-600 truncate">{item.Supplier}</td>
                                                            <td className="px-3 py-1.5 text-[11px] text-slate-500">{item.Supp_Inv || '-'}</td>
                                                            <td className="px-3 py-1.5 text-[11px] text-center font-medium text-slate-600">{item.Qty}</td>
                                                            <td className="px-3 py-1.5 text-[11px] text-right font-mono text-slate-500">
                                                                {Number(item.Bcprice || 0).toLocaleString(undefined, { minimumFractionDigits: 3 })}
                                                            </td>
                                                            <td className="px-3 py-1.5 text-[11px] text-right font-mono text-slate-500">
                                                                {Number(item.Extra_Cost || 0).toLocaleString(undefined, { minimumFractionDigits: 3 })}
                                                            </td>
                                                            <td className="px-3 py-1.5 text-[11px] text-right font-mono text-blue-600 font-bold">
                                                                {Number(item.Land_Cost || 0).toLocaleString(undefined, { minimumFractionDigits: 3 })}
                                                            </td>
                                                            <td className="px-3 py-1.5 text-[11px] text-center text-slate-500">{item.Dcp}</td>
                                                            <td className="px-3 py-1.5 text-[11px] text-right font-mono text-slate-600 font-bold">
                                                                {Number(item.Fcprice || 0).toLocaleString(undefined, { minimumFractionDigits: 3 })}
                                                            </td>
                                                            <td className="px-3 py-1.5 text-[11px] text-center text-slate-500">{item.Cur}</td>
                                                            <td className="px-3 py-1.5 text-[11px] text-slate-500">{item["Entered By"] || '-'}</td>
                                                            <td className="px-3 py-1.5 text-[11px] text-center text-slate-500">{item.LOCAL ? 'LOCAL' : 'INTL'}</td>
                                                            <td className="px-3 py-1.5 text-[11px] text-slate-500">{item.Account}</td>
                                                            <td className="px-3 py-1.5 text-[11px] text-slate-400 truncate">{item.Flag}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>

                                <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                                    <div className="bg-white px-6 py-3 border-b border-slate-100">
                                        <h4 className="text-slate-700 font-bold text-sm uppercase tracking-wide">Substitutes</h4>
                                    </div>
                                    <div className="p-6 text-center text-slate-500 text-[10px] min-h-32 flex items-center justify-center">
                                        No substitutes available
                                    </div>
                                </div>
                            </div>
                        </div>


                    </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <button className="bg-blue-600 text-white font-bold py-4 rounded-lg hover:bg-blue-800 hover:shadow-lg transition-all flex items-center justify-center gap-2 group">
                        <Eye size={20} className="group-hover:scale-110 transition-transform" />
                        <span className="text-[10px]">ITEM DETAILS</span>
                    </button>
                    <button
                        onClick={handleRefresh}
                        className="bg-blue-600 text-white font-bold py-4 rounded-lg hover:bg-blue-800 hover:shadow-lg transition-all flex items-center justify-center gap-2 group"
                    >
                        <RefreshCw size={20} className="group-hover:rotate-180 transition-transform duration-300" />
                        <span className="text-[10px]">REFRESH</span>
                    </button>
                    <button
                        onClick={handleSave}
                        className="bg-blue-600 text-white font-bold py-4 rounded-lg hover:bg-blue-800 hover:shadow-lg transition-all flex items-center justify-center gap-2 group"
                    >
                        <Save size={20} className="group-hover:scale-110 transition-transform" />
                        <span className="text-[10px]">SAVE</span>
                    </button>
                    <button className="bg-blue-600 text-white font-bold py-4 rounded-lg hover:bg-blue-800 hover:shadow-lg transition-all flex items-center justify-center gap-2 group">
                        <Home size={20} className="group-hover:scale-110 transition-transform" />
                        <span className="text-[10px]">EXIT</span>
                    </button>
                </div>

                {/* Purchase History & Substitutes - No longer here as they are moved to the side */}

            </div>

            {/* Function Bar */}
            <div className="mt-8 bg-slate-100 rounded-lg shadow border border-slate-200 overflow-hidden">
                <div className="grid grid-cols-12 divide-x divide-slate-200">
                    {functionKeys.map((fn, idx) => (
                        <button
                            key={idx}
                            className="px-3 py-3 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition-colors text-center"
                        >
                            <div className="font-bold text-slate-900">{fn.label}</div>
                            <div className="text-xs">{fn.action}</div>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}