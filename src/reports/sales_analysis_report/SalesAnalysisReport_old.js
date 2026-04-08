import React, { useState, useEffect, useMemo } from 'react';
import { API_PATHS } from "../../utils/constants";
import useApi from "../../hooks/useApiGetPost";
import {
    Chip, Button, Input, Checkbox, FormControlLabel, MenuItem, Select, CircularProgress, Box, Grid, Paper,
    Table, TableBody, TableCell, TableContainer, TableHead,
    TableRow, Typography, TablePagination,TableFooter, Autocomplete, TextField
} from "@mui/material";

// Placeholder imports (assuming these exist in the actual project structure)
import useApiAthul from "../../hooks/useApi";
import Modal from '../../components/salesInvoice/CommonModal';
import SalesAnalysisReportPDF from './SalesTableGroupedPDF';
import { PDFDownloadLink, pdf } from "@react-pdf/renderer";

// ➡️ Three-level grouping utility (Used for SALESLIST/SALESLISTWITHRET)
import groupSalesThreeLevels from "../utils/groupSalesThreeLevels";

const BASE_URL = API_PATHS[0].API_CONFIG || "https://cubixweberp.com:213";



// 🚨 GROUPING UTILITY FOR SALES_MONTH MODE (Retained)
const groupSalesMonthwise = (data) => {
    const grouped = [];
    const deptMap = new Map();

    data.forEach(row => {
        const deptKey = (row.DEPTNO || 'N/A').trim();
        const typeKey = (row.TYPE || 'N/A').trim();
        // Use Number() conversion here too for safety, although the rendering logic handles it
        const total = Number(row.TOTAL ?? 0);

        if (!deptMap.has(deptKey)) {
            deptMap.set(deptKey, { types: new Map(), total: 0 });
        }
        const deptGroup = deptMap.get(deptKey);
        deptGroup.total += total;

        if (!deptGroup.types.has(typeKey)) {
            deptGroup.types.set(typeKey, { rows: [], total: 0 });
        }
        const typeGroup = deptGroup.types.get(typeKey);
        typeGroup.rows.push(row);
        typeGroup.total += total;
    });

    deptMap.forEach((deptGroup, deptNo) => {
        // Level 1: Dept Header
        grouped.push({
            isGroupHeader: true,
            DEPTNO: deptNo,
            totalAmount: deptGroup.total
        });

        deptGroup.types.forEach((typeGroup, type) => {
            // Level 2: Type Header
            grouped.push({
                isSubHeader: true,
                DEPTNO: deptNo,
                TYPE: type,
                totalAmount: typeGroup.total
            });

            // Level 3: Detail Rows
            grouped.push(...typeGroup.rows);
        });
    });

    return grouped;
};

// 🚨 COLUMN KEY DEFINITIONS for the new flat modes
const MONTHLY_COLUMNS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

const MODE_COLUMNS = {
    // ------------------- TRANSACTIONAL FLAT LISTS -------------------
    'DAILY_MOVEMENT': ['DEPT NO', 'DATE', 'TRAN TYPE', 'REF NO', 'PARTY NAME', 'CASH SALES', 'CREDIT SALES', 'CASH RETURN', 'CREDIT RETURN', 'NET AMT'],
    'RETURNLIST': ['DEPT NO', 'SR NO', 'SR DATE', 'CUSTOMER', 'SALES MAN', 'TYPE', 'ACCOUNT', 'VAT AMT', 'RETURN AMOUNT', 'NET RETURN'],
    'RETURNLIST_CASH': ['DEPT NO', 'SR NO', 'SR DATE', 'CUSTOMER', 'SALES MAN', 'TYPE', 'ACCOUNT', 'VAT AMT', 'RETURN AMOUNT', 'NET RETURN'],
    'RETURNLIST_CREDIT': ['DEPT NO', 'SR NO', 'SR DATE', 'CUSTOMER', 'SALES MAN', 'TYPE', 'ACCOUNT', 'VAT AMT', 'RETURN AMOUNT', 'NET RETURN'],
    'SALESLIST_MINUS': ['DEPT NO', 'REF NO', 'DATE', 'CUSTOMER', 'SALES MAN', 'TYPE', 'ACCOUNT', 'VAT AMT', 'COMMISSION', 'AMOUNT'],
    'RETURN_ITEMWISE': ['DEPT NO', 'REF NO', 'DATE', 'TYPE', 'CODE', 'DESCRIPTION', 'CUSTOMER', 'QTY', 'U.PRICE', 'AMOUNT', 'VAT AMT'],
    'SALES_ITEMWISE_MINUS': ['DEPT NO', 'REF NO', 'DATE', 'TYPE', 'CODE', 'DESCRIPTION', 'CUSTOMER', 'QTY', 'U.PRICE', 'AMOUNT', 'VAT AMT'],

    // ------------------- AGGREGATED FLAT LISTS (with specific keys) -------------------
    'SALES_DEPT_GROUP': ['DEPT NO', 'GROUP', 'NET CASH SALES', 'NET CREDIT SALES', 'NET SALE RETURN', 'VAT AMT', 'NET SALES EXCL VAT'],
    'SALES_DEPT_SGROUP': ['DEPT NO', 'SGROUP', 'NET CASH SALES', 'NET CREDIT SALES', 'NET SALE RETURN', 'VAT AMT', 'NET SALES EXCL VAT'],
    'SALES_SMAN_GROUP': ['SALESPERSON', 'GROUP', 'NET CASH SALES', 'NET CREDIT SALES', 'NET SALE RETURN', 'VAT AMT', 'NET SALES EXCL VAT'],
    'SALES_SMAN_SGROUP': ['SALESPERSON', 'SGROUP', 'NET CASH SALES', 'NET CREDIT SALES', 'NET SALE RETURN', 'VAT AMT', 'NET SALES EXCL VAT'],
    'SALES_SMAN_CATEG': ['SALESPERSON', 'BRAND', 'NET CASH SALES', 'NET CREDIT SALES', 'NET SALE RETURN', 'VAT AMT', 'NET SALES EXCL VAT'],
    'SALES_CUSTOMERGROUP': [
        'GRP CODE', 'GROUP NAME', 'CASH SALES', 'NET CASH SALES', 'NET CASH SALES RETURN', 'CASH SALES %', 'CREDIT SALES', 'NET CREDIT SALES',
        'NET CREDIT SALES RETURN', 'CREDIT SALES %', 'SALES RETURN', 'NET SALES RETURN', 'RETURN %', 'VAT AMT', 'COMMISSION', 'NET SALES EXCL VAT'
    ],

    // ------------------- MONTHLY FLAT LISTS -------------------
    'GROUP_MONTH': ['GROUP', 'YEAR', ...MONTHLY_COLUMNS, 'TOTAL'],
    'SGROUP_MONTH': ['SGROUP', 'YEAR', ...MONTHLY_COLUMNS, 'TOTAL'],
    'CATEG_MONTH': ['CATEGORY', 'YEAR', ...MONTHLY_COLUMNS, 'TOTAL'],
    'ITEM_MONTH_QTY': ['CODE', 'DESCRIPTION', 'YEAR', ...MONTHLY_COLUMNS, 'TOTAL'],
    'ITEM_MONTH_VALUE': ['CODE', 'DESCRIPTION', 'YEAR', ...MONTHLY_COLUMNS, 'TOTAL'],
};

// Helper to get the actual API property key from a display header
const getAPIKey = (displayHeader) => {
    // Map display headers to their API keys, as API keys often lack spaces/special chars
    const keyMap = {
        'DEPT NO': 'DEPTNO',
        'INV NO': 'INVNO',
        'INV DATE': 'INV_DATE',
        'CUSTOMER': 'CUSTOMER',
        'SALES MAN': 'SALESPERSON',
        'SR NO': 'SR_NO',
        'SR DATE': 'SR_DATE',
        'PARTY NAME': 'PARTY_NAME',
        'TRAN TYPE': 'TRAN_TYPE',
        'REF NO': 'REFNO',
        'U.PRICE': 'U.PRICE',
        'GROUP NAME': 'GROUPNAME',
        'NET SALES EXCL VAT': 'NETSALESEXCLVAT',
        'NET CASH SALES': 'NETCASHSALES',
        'NET CREDIT SALES': 'NETCREDITSALES',
        'NET CASH SALES RETURN': 'NETCASHSALESRETURN',
        'NET CREDIT SALES RETURN': 'NETCREDITSALESRETURN',
        'NET SALE RETURN': 'NETSALERETURN',
    };



    const uppercaseHeader = displayHeader.toUpperCase();
    if (keyMap[uppercaseHeader]) {
        return keyMap[uppercaseHeader];
    }

    // Fallback: Remove spaces, dots, and hyphens from the display header to get the API key
    // This handles keys like 'TYPE', 'ACCOUNT', 'CODE', 'DESCRIPTION', 'AMOUNT', 'VATAMT', 'TOTAL', and the months.
    return displayHeader.replace(/[\s\.\-]/g, '');
};

// Check if a header is numeric/currency
const isNumericHeader = (header) => {
    return header.includes('AMT') || header.includes('RETURN') || header.includes('AMOUNT') || header.includes('SALES') || header.includes('QTY') || header.includes('PRICE') || header.includes('%') || header.includes('TOTAL') || MONTHLY_COLUMNS.includes(header.toUpperCase());
};


const SalesAnalysisReport_old = () => {

    const COMPANY_CODE = localStorage.getItem("companyCode");

    const { request, loading } = useApiAthul();


    // --- State Variables ---
    const [searchTextTable, setSearchTextTable] = useState("");
    const [currentSelectedItem, setCurrentSelectedItem] = useState("-")
    const [showItemList, setShowItemList] = useState(false)
    const [focusedRowId, setFocusedRowId] = useState(null);
    const [modalSuggestions, setModalSuggestions] = useState([]);
    const [searchBy, setSearchBy] = useState("UNIVERSAL");

    // ➡️ State for tracking collapsed groups
    const [collapsedDeptGroups, setCollapsedDeptGroups] = useState({});
    const [collapsedTypeGroups, setCollapsedTypeGroups] = useState({});

    const salesModes = [
        { label: 'Sales Analysis', value: 'SALESLIST' },
        { label: 'Sales Analysis with Returns', value: 'SALESLISTWITHRET' },
        { label: 'Cash Sales Only', value: 'SALESLIST_CASH' },
        { label: 'Credit Sales Only', value: 'SALESLIST_CREDIT' },
        { label: 'Itemwise Sales', value: 'SALES_ITEMWISE' },
        { label: 'Itemwise Sales with Returns', value: 'SALES_ITEMWISE_RET' },
        { label: 'Customerwise Sales', value: 'SALES_CUSTOMER' },
        { label: 'Salesmanwise Sales', value: 'SALES_SALESMAN' },
        { label: 'Groupwise Sales', value: 'SALES_GROUP' },
        { label: 'Categorywise Sales', value: 'SALES_CATEGORY' },
        { label: 'Departmentwise Sales', value: 'SALES_DEPT' },
        { label: 'Departmentwise Sales (Transaction)', value: 'SALES_DEPT_TRANS' },
        { label: 'Customer Monthwise Sales', value: 'SALES_MONTH' },
        { label: 'Daily Movement Analysis', value: 'DAILY_MOVEMENT' },
        { label: 'Sales Return List', value: 'RETURNLIST' },
        { label: 'Cash Returns', value: 'RETURNLIST_CASH' },
        { label: 'Credit Returns', value: 'RETURNLIST_CREDIT' },
        { label: 'Itemwise Returns', value: 'RETURN_ITEMWISE' },
        { label: 'Minus Sales Invoice', value: 'SALESLIST_MINUS' },
        { label: 'Minus Sales Items', value: 'SALES_ITEMWISE_MINUS' },
        { label: 'Dept-Group wise', value: 'SALES_DEPT_GROUP' },
        { label: 'Dept-SubGroup wise', value: 'SALES_DEPT_SGROUP' },
        { label: 'Salesperson-Group wise', value: 'SALES_SMAN_GROUP' },
        { label: 'Salesperson-SubGroup wise', value: 'SALES_SMAN_SGROUP' },
        { label: 'Salesperson-Category wise', value: 'SALES_SMAN_CATEG' },
        { label: 'Group Monthwise Sales', value: 'GROUP_MONTH' },
        { label: 'SubGroup Monthwise Sales', value: 'SGROUP_MONTH' },
        { label: 'Category Monthwise Sales', value: 'CATEG_MONTH' },
        { label: 'Item Monthwise (Qty)', value: 'ITEM_MONTH_QTY' },
        { label: 'Item Monthwise (Value)', value: 'ITEM_MONTH_VALUE' },
        { label: 'Customer Groupwise Sales', value: 'SALES_CUSTOMERGROUP' }
    ];

    const SALESLIST_CASH_COLUMNS = [
        { key: 'DEPTNO', isNumeric: false },
        { key: 'INVNO', isNumeric: false },
        { key: 'INV_DATE', isNumeric: false },
        { key: 'CUSTOMER', isNumeric: false },
        { key: 'SO_NO', isNumeric: false },
        { key: 'LPO', isNumeric: false },
        { key: 'SALESPERSON', isNumeric: false, isLabel: true }, // The cell for the "GRAND TOTAL:" label
        { key: 'AMOUNT', isNumeric: true },
        { key: 'CASHCRED', isNumeric: false },
        { key: 'ACCOUNT', isNumeric: false },
        { key: 'VATAMT', isNumeric: true },
        { key: 'COMMISSION', isNumeric: true },
        { key: 'AMOUNT_EXCLVAT', isNumeric: true },
        { key: 'TYPE', isNumeric: false },
    ];

    // Pagination states
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const handleChangePage = (event, newPage) => { setPage(newPage); };
    const handleChangeRowsPerPage = (event) => { setRowsPerPage(parseInt(event.target.value, 10)); setPage(0); };

    const [currentSelectedModeObject, setCurrentSelectedModeObject] = useState(null)
    const [currentSelectedDepartment, setCurrentSelectedDepartment] = useState("-");
    const [userDepartmentList, setUserDepartment] = useState(null);
    const [currentSelectedCategory, setCurrentSelectedCategory] = useState("-");
    const [currentSelectedSubCategory, setCurrentSelectedSubCategory] = useState("-");
    const [currentSelectedGroup, setCurrentSelectedGroup] = useState("-");
    const [currentSelectedSubGroup, setCurrentSelectedSubGroup] = useState("-");

    const { loading: loadinggetSubCategory, data: datagetSubCategory, get: getSubCategory } = useApi();
    const { loading: loadinggetCategory, data: datagetCategory, get: getCategory } = useApi();
    const { loading: loadinggetSubgroup, data: datagetSubgroup, get: getSubgroup } = useApi();
    const { loading: loadinggetgroup, data: datagetgroup, get: getgroup } = useApi();

    const { data: datagetSalesOrderReportAPI, loading: loadinggetSalesOrderReportAPI, get: getSalesOrderReportAPI } = useApi();
    const { data: datagetgetFinancialDateApi, get: getFinancialDateApi, } = useApi();
    const { data: datagetJobList, get: getJobList, } = useApi();

    const [isFilterPanelVisible, setIsFilterPanelVisible] = useState(false);
    const [selectedFilters, setSelectedFilters] = useState([]);
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [itemSearch, setItemSearch] = useState('');
    const [jobCode, setJobCode] = useState(null);
    const [chipSearch, setChipSearch] = useState('');

    // --- Toggle Handlers ---
    const toggleDeptCollapse = (deptNo) => {
        setCollapsedDeptGroups(prev => ({
            ...prev,
            [deptNo]: !prev[deptNo]
        }));
    };

    const toggleTypeCollapse = (deptNo, type) => {
        const key = `${deptNo}_${type}`;
        setCollapsedTypeGroups(prev => ({
            ...prev,
            [key]: !prev[key]
        }));
    };

    // --- Effects & Handlers ---

    useEffect(() => {
        const currentUser = JSON.parse(localStorage.getItem("currentUser"));
        setUserDepartment(currentUser || null);

        setCurrentSelectedDepartment(currentUser?.[0]?.DEPTNO ? currentUser[0].DEPTNO : "-")

        const today = new Date().toLocaleDateString('en-CA');
        setDateFrom(today);
        setDateTo(today);

        getCategory(`${API_PATHS[0].API_CONFIG}/api/mastercount/${COMPANY_CODE}/category/-/-`);
        getSubCategory(`${API_PATHS[0].API_CONFIG}/api/mastercount/${COMPANY_CODE}/subcategory/-/-`);
        getgroup(`${API_PATHS[0].API_CONFIG}/api/mastercount/${COMPANY_CODE}/group/-/-`);
        getSubgroup(`${API_PATHS[0].API_CONFIG}/api/mastercount/${COMPANY_CODE}/subgroup/-/-`);
        getJobList(`${API_PATHS[0].API_CONFIG}/api/cpayscount/${COMPANY_CODE}/joblist/-/-`)

        handleChipClick({ label: 'Sales Analysis', value: 'SALESLIST' })
    }, []);

    const handleChipClick = (chip) => {
        setCurrentSelectedModeObject(chip)
        setSelectedFilters((prev) => (prev.includes(chip) ? [] : [chip]));
    };

    const resetFilters = () => {
        // FINANCIAL YEAR START DATE LOGIC
        if (datagetgetFinancialDateApi) {
            const fyStart = datagetgetFinancialDateApi[0]?.fystart?.split("T")[0];
            setDateFrom(fyStart)
        }

        const today = new Date().toLocaleDateString('en-CA');
        setDateTo(today);

        handleChipClick({ label: 'Sales Analysis', value: 'SALESLIST' })
        setItemSearch('');
        setCurrentSelectedGroup("-")
        setCurrentSelectedSubGroup("-")
        setCurrentSelectedCategory("-")
        setCurrentSelectedSubCategory("-")
        setJobCode(null);
        setChipSearch('');
    };

    const filteredChips = salesModes.filter(chip => chip.label.toLowerCase().includes(chipSearch.toLowerCase()));

    useEffect(() => {
        if (currentSelectedModeObject && dateFrom && dateTo && currentSelectedDepartment) {
            let mode_to_pass_to_api = currentSelectedModeObject ? currentSelectedModeObject.value : "-"
            let job_code_to_pass_to_api = jobCode ? jobCode.JobCode : "-"
            let itemSearchToAPI = currentSelectedItem != "-" ? currentSelectedItem?.Code?.trim() : "-"

            let apiUrl = `${API_PATHS[0].API_CONFIG}/api/CRMSalesAnalysis/${COMPANY_CODE}/${mode_to_pass_to_api}/${job_code_to_pass_to_api}/-/-/${dateFrom}/${dateTo}/${currentSelectedCategory}/${currentSelectedGroup}/${currentSelectedDepartment}/-/${currentSelectedSubGroup}/-/-/${currentSelectedSubCategory}/-/-/${itemSearchToAPI}`

            getSalesOrderReportAPI(apiUrl)
        }
    }, [currentSelectedModeObject, dateFrom, dateTo, currentSelectedDepartment, currentSelectedCategory, currentSelectedGroup, currentSelectedSubGroup, currentSelectedSubCategory, currentSelectedItem, jobCode])

    useEffect(() => {
        getFinancialDateApi(`${API_PATHS[0].API_CONFIG}/api/Cpayscount/${COMPANY_CODE}/companyinfo/-/-`);
    }, []);

    // FINANCIAL YEAR START DATE LOGIC
    useEffect(() => {
        if (datagetgetFinancialDateApi) {
            const fyStart = datagetgetFinancialDateApi[0]?.fystart?.split("T")[0];
            setDateFrom(fyStart)
        }
    }, [datagetgetFinancialDateApi]);

    const fetchProductData = async (query = "-", searchByValue = searchBy, location = "A") => {
        const formattedQuery = query.replace(/\//g, "%2F");
        try {
            const url = `${BASE_URL}/api/CRMStockList/${COMPANY_CODE}/${searchByValue}/${formattedQuery}/${location}/-`;
            const response = await request({ url, method: "GET", timeout: 5000, });
            return response || [];
        } catch (err) {
            console.error("Failed to fetch product data", err);
            return [];
        }
    };

    const getInitialProductData = async () => { setModalSuggestions(await fetchProductData("-")); }
    useEffect(() => { getInitialProductData() }, [])

    const handleModalSearchQueryChange = async (query = "-") => {
        setItemSearch(query);
        setModalSuggestions(await fetchProductData(query));
    };

    useEffect(() => {
        if (itemSearch && itemSearch !== currentSelectedItem?.Code) {
            handleModalSearchQueryChange(itemSearch.trim());
        }
    }, [itemSearch]);


    // --- Mode Identification and Key Determination ---

    const mode = currentSelectedModeObject?.value;

    // Helper to identify the standard 3-level grouped modes
    const requiresGrouping =  mode === "SALESLISTWITHRET";

    const isCustomerSalesMode = mode === "SALES_CUSTOMER";
    const isSalesmanSalesMode = mode === "SALES_SALESMAN";
    const isGroupSalesMode = mode === "SALES_GROUP";
    const isCategorySalesMode = mode === "SALES_CATEGORY";
    const isDeptSalesMode = mode === "SALES_DEPT";
    const isDeptTransMode = mode === "SALES_DEPT_TRANS";
    const isMonthSalesMode = mode === "SALES_MONTH";

    // Modes that use the original Aggregated/Sticky logic
    const isOriginalAggregatedMode = isCustomerSalesMode || isSalesmanSalesMode || isGroupSalesMode || isCategorySalesMode || isDeptSalesMode || isDeptTransMode;

    const isStickyModeForFirstColumn = isCustomerSalesMode || isSalesmanSalesMode || isDeptSalesMode || isDeptTransMode;
    const secondaryStickyColumnKey = isCustomerSalesMode ? 'ACCOUNT' : null;
    let descriptiveColumnKey = null;
    if (isCustomerSalesMode) descriptiveColumnKey = 'CUSTOMER'; // CUSTOMER is key 2, ACCOUNT is key 1
    else if (isSalesmanSalesMode) descriptiveColumnKey = 'SALESPERSON';
    else if (isGroupSalesMode) descriptiveColumnKey = 'GROUP';
    else if (isCategorySalesMode) descriptiveColumnKey = 'BRAND';
    else if (isDeptSalesMode || isDeptTransMode) descriptiveColumnKey = 'DEPTNO';

    // Adjust width for the first descriptive column based on mode
    let firstStickyColumnWidth = 250;
    if (isCustomerSalesMode) firstStickyColumnWidth = 120;
    else if (isSalesmanSalesMode) firstStickyColumnWidth = 200;

    // 🚨 NEW SPECIFIC FLAT MODE FLAGS
    const specificFlatModesList = Object.keys(MODE_COLUMNS);
    const isAnySpecificFlatMode = specificFlatModesList.includes(mode);

    const isAggregatedSGroupMode = mode === 'SALES_DEPT_GROUP' || mode === 'SALES_DEPT_SGROUP' || mode === 'SALES_SMAN_GROUP' || mode === 'SALES_SMAN_SGROUP' || mode === 'SALES_SMAN_CATEG' || mode === 'SALES_CUSTOMERGROUP';

    const isAnyFlatMonthlyMode = mode === 'GROUP_MONTH' || mode === 'SGROUP_MONTH' || mode === 'CATEG_MONTH' || mode === 'ITEM_MONTH_QTY' || mode === 'ITEM_MONTH_VALUE';

    // Determine the total number of columns for loading/no data messages
    const getTotalColumns = () => {

        if (mode === 'SALESLIST_CASH') {
            // 14 columns for SALESLIST_CASH
            return 14; 
        }

        if (isAnySpecificFlatMode) {
            return MODE_COLUMNS[mode] ? MODE_COLUMNS[mode].length : 8;
        }
        if (isOriginalAggregatedMode) {
            // Recalculate based on keys in the first row, plus sticky columns
            if (filteredRows.length > 0) {
                const row = filteredRows[0];
                const dynamicCols = Object.keys(row).filter(key =>
                    key !== secondaryStickyColumnKey && key !== descriptiveColumnKey &&
                    !['isGroupHeader', 'isSubHeader', 'isSubSubHeader', 'totalAmount'].includes(key)
                ).length;
                const baseCols = isCustomerSalesMode ? 2 : 1;
                return baseCols + dynamicCols;
            }
            return 10;
        }
        if (isMonthSalesMode) return 5 + MONTHLY_COLUMNS.length + 1; // DEPT, ACCOUNT, CUSTOMER, TYPE, YEAR + 12 Months + TOTAL
        return 8; // Default for SALESLIST
    };


    // 🔴 UPDATED FILTERED ROWS LOGIC
    const filteredRows = useMemo(() => {
        const data = Array.isArray(datagetSalesOrderReportAPI) ? datagetSalesOrderReportAPI : [];

        let processedData;

        // Step 1: Group or use raw data
        if (requiresGrouping) {
            processedData = groupSalesThreeLevels(data); // Standard 3-level grouping
        } else if (isMonthSalesMode) {
            processedData = groupSalesMonthwise(data); // Month-wise 2-level grouping
        } else {
            // Use raw data for all other modes (Original Aggregated and all New Flat Modes)
            processedData = data;
        }

        // Step 2: Apply Collapse Filtering (Only for modes that ARE grouped)
        let filteredByCollapse = processedData;
        if (requiresGrouping || isMonthSalesMode) {
            let currentDeptIsCollapsed = false;
            let currentTypeIsCollapsed = false;
            filteredByCollapse = [];

            for (const row of processedData) {
                const deptNo = row.DEPTNO;
                const typeCollapseKey = `${row.DEPTNO}_${row.TYPE}`;

                // Update collapse flags based on group headers
                if (row.isGroupHeader) {
                    currentDeptIsCollapsed = collapsedDeptGroups[deptNo] === true;
                    currentTypeIsCollapsed = false;
                } else if (row.isSubHeader) {
                    currentTypeIsCollapsed = collapsedTypeGroups[typeCollapseKey] === true;
                }

                // Only include the row if its parent groups are NOT collapsed
                if (
                    row.isGroupHeader ||
                    (!currentDeptIsCollapsed && (row.isSubHeader || row.isSubSubHeader || (!currentTypeIsCollapsed)))
                ) {
                    filteredByCollapse.push(row);
                }
            }
        }

        // Step 3: Apply text search filtering
        if (!searchTextTable) {
            return filteredByCollapse;
        }

        return filteredByCollapse.filter((row) =>
            Object.values(row).some(
                (val) =>
                    val &&
                    val.toString().toLowerCase().includes(searchTextTable.toLowerCase())
            )
        );
    }, [datagetSalesOrderReportAPI, searchTextTable, mode, collapsedDeptGroups, collapsedTypeGroups, requiresGrouping, isMonthSalesMode]);


    const clickedOnPrint = async () => {
        // Implementation omitted for brevity

        if (!filteredRows || filteredRows?.length === 0) return;
        if (!SalesAnalysisReportPDF) return;


        console.log("filteredRows clickedOnPrint!!", filteredRows)

        // Open a blank window first to avoid popup block
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            alert('Popup blocked! Please allow popups for this site.');
            return;
        }

        // Render your PDF component
        const doc = (
            <SalesAnalysisReportPDF
                data={filteredRows}

                clientDetails={{ name: "test", address: "test address", phone: "1234567890", email: "test@email", footerText: "test footer" }}
            />
        );

        // Generate PDF as blob
        const asPdf = pdf(doc);
        const blob = await asPdf.toBlob();

        // Create blob URL
        const blobUrl = URL.createObjectURL(blob);

        // Load the PDF in the blank window
        printWindow.location.href = blobUrl;

        // Optional: wait until the PDF loads, then print
        printWindow.onload = () => {
            printWindow.focus();
            printWindow.print();
        };

    };

    // --- Function to get the list of API keys that require a grand total ---
    const getNumericTotalKeys = (mode, data) => {
        const firstRow = data && data.length > 0 ? data[0] : null;

        // 1. Transactional/Grouped Modes (SALESLIST, SALESLISTWITHRET)
        if ( mode === 'SALESLISTWITHRET') {
            // These fields are always present in the response for this mode
            return ['VAT_AMOUNT', 'COMMISSION', 'AMOUNT', 'AMOUNT_EXCLVAT'];
        }

        if(mode == 'SALESLIST_CASH'){
            return ['VAT_AMOUNT', 'COMMISSION', 'AMOUNT', 'AMOUNT_EXCLVAT'];
        }

        // 2. Monthly Modes (Only need the final TOTAL column)
        if (mode === 'SALES_MONTH' || isAnyFlatMonthlyMode) {
            return ['TOTAL'];
        }

        // 3. Other Specific Flat/Aggregated Modes (using the explicit API keys)
        const totalKeysMap = {
            'DAILY_MOVEMENT': ['NETAMT'],
            'RETURNLIST': ['VAT_AMOUNT', 'RETURN_AMOUNT', 'NETRETURN'],
            'RETURNLIST_CASH': ['VAT_AMOUNT', 'RETURN_AMOUNT', 'NETRETURN'],
            'RETURNLIST_CREDIT': ['VAT_AMOUNT', 'RETURN_AMOUNT', 'NETRETURN'],
            'SALESLIST_MINUS': ['VAT_AMOUNT', 'COMMISSION', 'AMOUNT'],
            'RETURN_ITEMWISE': ['QTY', 'AMOUNT', 'VAT_AMT'],
            'SALES_ITEMWISE_MINUS': ['QTY', 'AMOUNT', 'VAT_AMT'],

            // These modes share a common set of financial keys
            'SALES_DEPT_GROUP': ['NETCASHSALES', 'NETCREDITSALES', 'NETSALERETURN', 'VATAMT', 'NETSALESEXCLVAT'],
            'SALES_DEPT_SGROUP': ['NETCASHSALES', 'NETCREDITSALES', 'NETSALERETURN', 'VATAMT', 'NETSALESEXCLVAT'],
            'SALES_SMAN_GROUP': ['NETCASHSALES', 'NETCREDITSALES', 'NETSALERETURN', 'VATAMT', 'NETSALESEXCLVAT'],
            'SALES_SMAN_SGROUP': ['NETCASHSALES', 'NETCREDITSALES', 'NETSALERETURN', 'VATAMT', 'NETSALESEXCLVAT'],
            'SALES_SMAN_CATEG': ['NETCASHSALES', 'NETCREDITSALES', 'NETSALERETURN', 'VATAMT', 'NETSALESEXCLVAT'],

            // SALES_CUSTOMERGROUP has the most keys
            'SALES_CUSTOMERGROUP': ['CASHSALES', 'NETCASHSALES', 'NETCASHSALESRETURN', 'CREDITSALES', 'NETCREDITSALES', 'NETCREDITSALESRETURN', 'SALESRETURN', 'NETSALESRETURN', 'VATAMT', 'COMMISSION', 'NETSALESEXCLVAT'],
        };

        if (totalKeysMap[mode]) {
            return totalKeysMap[mode];
        }

        // 4. Default Aggregated Modes (e.g., SALES_CUSTOMER, SALES_SALESMAN)
        // For these dynamic modes, we dynamically find keys based on their names.
        if (firstRow) {
            const descriptiveKeys = ['DEPTNO', 'CUSTOMER', 'SALESPERSON', 'GROUP', 'BRAND', 'ACCOUNT', 'TYPE', 'CODE', 'DESCRIPTION', 'CASHCRED', 'YEAR', 'MONTH'];
            const numericKeys = Object.keys(firstRow).filter(key =>
                // Exclude descriptive, grouping, and non-numeric fields
                !descriptiveKeys.includes(key.toUpperCase()) &&
                !key.startsWith('is') && // Exclude isGroupHeader, etc.
                (key.toUpperCase().includes('SALES') || key.toUpperCase().includes('AMOUNT') || key.toUpperCase().includes('RETURN') || key.toUpperCase().includes('TOTAL') || key.toUpperCase().includes('VAT') || key.toUpperCase().includes('COMMISSION') || key.toUpperCase().includes('QTY') || key.toUpperCase().includes('PRICE'))
            );
            return numericKeys;
        }

        return [];
    };

    const formatNumber = (value) => Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const grandColumnTotals = useMemo(() => {
        const data = Array.isArray(datagetSalesOrderReportAPI) ? datagetSalesOrderReportAPI : [];

        if (data.length === 0) return {};

        // Get the keys to be summed for the current mode
        const totalKeys = getNumericTotalKeys(mode, data);

        if (totalKeys.length === 0) return {};

        // Initialize accumulator object
        const initialAccumulator = totalKeys.reduce((acc, key) => ({ ...acc, [key]: 0 }), {});

        // Sum the data
        return data.reduce((acc, row) => {
            totalKeys.forEach(key => {
                acc[key] += Number(row[key] || 0);
            });
            return acc;
        }, initialAccumulator);

    }, [datagetSalesOrderReportAPI, mode]);

    return (

        <div style={{ height: 'calc(100vh - 200px)' }}>

            {/* Header panel Omitted for Brevity */}
            <div className="relative overflow-hidden rounded-xl shadow-md mx-4 my-1">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-500 to-pink-500 opacity-90" />
                <div
                    className="absolute inset-0 opacity-10"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.3'%3E%3Ccircle cx='20' cy='20' r='1.5'/%3E%3C/g%3E%3C/svg%3E")`,
                        backgroundRepeat: "repeat",
                    }}
                />
                <div className="relative px-6 py-6 sm:px-10 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-white drop-shadow-md">
                            Sales Analysis Report
                        </h1>
                    </div>
                    <div className="flex space-x-3">
                        <button
                            onClick={clickedOnPrint}
                            className="flex items-center px-3 py-2 bg-white/20 hover:bg-white/30 text-white rounded-md text-sm font-medium transition duration-200 backdrop-blur-sm"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.8" stroke="currentColor" className="w-5 h-5 mr-1"><path strokeLinecap="round" strokeLinejoin="round" d="M6 9V2h12v7m-9 8h6m-9 4h12v-4H6v4zm-1 0a2 2 0 0 1-2-2V11a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5z" /></svg>
                            Print
                        </button>
                        <button
                            // onClick={onExport}
                            className="flex items-center px-3 py-2 bg-white hover:bg-gray-100 text-gray-800 rounded-md text-sm font-medium transition duration-200"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.8" stroke="currentColor" className="w-5 h-5 mr-1 text-indigo-600"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2m-4-4-4 4m0 0-4-4m4 4V4" /></svg>
                            Export
                        </button>
                    </div>
                </div>
            </div>


            <Box sx={{ display: 'flex' }}>

                {/* Left Panel (Filters - Mode Selection) Omitted for Brevity */}
                <Box sx={{
                    width: '18%',
                    maxWidth: "260px",
                    padding: 2,
                    borderRight: '1px solid #ccc',
                    backgroundColor: '#f9f9f9',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1,
                }}>
                    <div className="flex items-center bg-white border border-gray-300 rounded-md px-3 py-1.5 shadow-sm hover:shadow-md transition-all duration-200 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100 mb-3">
                        <svg className="w-5 h-5 text-emerald-500 mr-2 flex-shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15.7955 15.8111L21 21M18 10.5C18 14.6421 14.6421 18 10.5 18C6.35786 18 3 14.6421 3 10.5C3 6.35786 6.35786 3 10.5 3C14.6421 3 18 6.35786 18 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        <input
                            type="text"
                            placeholder="Search modes"
                            value={chipSearch}
                            onChange={(e) => setChipSearch(e.target.value)}
                            className="w-full bg-transparent outline-none text-sm text-gray-700 placeholder-gray-400 focus:ring-0"
                        />
                    </div>
                    <div style={{
                        flexGrow: 1,
                        overflowY: "auto",
                        maxHeight: "calc(100vh - 300px)",
                        paddingRight: "4px",
                    }}
                        className="scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100 hover:scrollbar-thumb-gray-500 transition-all duration-300">
                        {filteredChips.map((chip, index) => (

                            <div key={index}>
                                <Chip
                                    title={chip.label}
                                    label={chip.label}
                                    clickable
                                    color={selectedFilters.filter(item => item.value === chip.value)[0]?.value ? 'primary' : 'default'}
                                    onClick={() => handleChipClick(chip)}
                                    sx={{
                                        justifyContent: 'flex-start',
                                        alignItems: 'flex-start',
                                        height: 'auto',
                                        '& .MuiChip-label': {
                                            whiteSpace: 'normal', textAlign: 'left', textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap', display: 'block', width: '100%', paddingTop: '2px', paddingBottom: '2px'
                                        },
                                    }}
                                />
                            </div>

                        ))}
                    </div>
                </Box>

                {/* Right Panel (Main Content & Table) */}
                <Box sx={{
                    width: "82%",
                    paddingLeft: 3,
                    paddingRight: 3,
                    paddingTop: 2,
                    flexDirection: 'column',
                    gap: 1,
                }}>

                    <Paper sx={{ padding: 1, borderRadius: '8px', backgroundColor: '#fff' }}>
                        {/* Top Filters Omitted for Brevity */}
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <div style={{ display: "flex", marginLeft: "10px", marginTop: "5px" }}>
                                <Grid item>
                                    <Input fullWidth type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
                                </Grid>
                                <Grid item style={{ marginLeft: "10px" }}>
                                    <Input fullWidth type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
                                </Grid>
                            </div>

                            <div style={{ display: "flex", marginTop: "5px" }}>
                                <Grid item>
                                    <Select
                                        fullWidth
                                        value={currentSelectedDepartment}
                                        onChange={(e) => setCurrentSelectedDepartment(e.target.value)}
                                        displayEmpty
                                        sx={{ height: 36, fontSize: 14, '& .MuiSelect-select': { paddingY: 0.5 } }}
                                    >
                                        <MenuItem value="-">Select Department</MenuItem>
                                        {userDepartmentList?.map((group, index) => (
                                            <MenuItem key={index} value={group.DEPTNO?.trim()}>{group.DEPTNO?.trim()}</MenuItem>
                                        ))}
                                    </Select>
                                </Grid>
                                <Grid item style={{ marginLeft: "10px" }}>
                                    <Input fullWidth placeholder="Item" onKeyDown={(e) => {
                                        if (e.key === "F2") { e.preventDefault(); setShowItemList(true); }
                                    }} value={itemSearch} onChange={(e) => setItemSearch(e.target.value)} />
                                    {
                                        itemSearch?.length > 0 && modalSuggestions?.length > 0 &&
                                        <div style={{ position: "absolute", zIndex: 10, height: "200px", width: "200px", overflowY: "scroll", backgroundColor: "#f7f7f7" }}>
                                            {modalSuggestions?.map((item, i) => {
                                                return (<p key={i} onClick={() => { setCurrentSelectedItem(item); setItemSearch(item.Code); setModalSuggestions(null) }} style={{ padding: "10px", border: "1px solid #dedede" }}>{item.Code}</p>)
                                            })}
                                        </div>
                                    }
                                </Grid>
                            </div>

                            <div style={{ display: "flex", justifyContent: "end" }}>
                                <Box sx={{ marginRight: 3, display: "flex" }}>
                                    <Button variant="contained" color="secondary" onClick={resetFilters} sx={{ minWidth: 'auto', padding: '4px 8px', fontSize: '0.75rem', lineHeight: 1, borderRadius: '4px' }}>Reset</Button>
                                    <Button variant="contained" color="primary" onClick={() => setIsFilterPanelVisible(prev => !prev)} sx={{ marginLeft: "10px", minWidth: 'auto', padding: '4px 8px', fontSize: '0.75rem', lineHeight: 1, borderRadius: '4px' }}>Filters</Button>
                                </Box>
                            </div>
                        </div>

                        {/* Expanded Filters */}
                        {isFilterPanelVisible && (
                            <div>
                                <Grid container spacing={2} sx={{ marginTop: 1 }}>
                                    {/* Group Autocomplete */}
                                    <Grid item>
                                        <Box sx={{ width: 200 }}>
                                            <Autocomplete
                                                options={datagetgroup || []}
                                                getOptionLabel={(option) => option?.DESCRIPTION || ""}
                                                loading={loadinggetgroup}
                                                value={
                                                    datagetgroup?.find(g => g["GRP CODE"] === currentSelectedGroup) || null
                                                }
                                                onChange={(e, newValue) =>
                                                    setCurrentSelectedGroup(newValue ? newValue["GRP CODE"] : "-")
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
                                                                        <CircularProgress color="inherit" size={20} />
                                                                    ) : null}
                                                                    {params.InputProps.endAdornment}
                                                                </>
                                                            ),
                                                        }}
                                                        sx={{ "& .MuiInputBase-input": { fontSize: 13, padding: "4px 8px" } }}
                                                    />
                                                )}
                                            />
                                        </Box>
                                    </Grid>

                                    {/* SubGroup Autocomplete */}
                                    <Grid item>
                                        <Box sx={{ width: 200 }}>
                                            <Autocomplete
                                                options={datagetSubgroup || []}
                                                getOptionLabel={(option) => option?.DESCRIPTION || ""}
                                                loading={loadinggetSubgroup}
                                                value={
                                                    datagetSubgroup?.find(g => g["GRP CODE"] === currentSelectedSubGroup) || null
                                                }
                                                onChange={(e, newValue) =>
                                                    setCurrentSelectedSubGroup(newValue ? newValue["GRP CODE"] : "-")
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
                                                                        <CircularProgress color="inherit" size={20} />
                                                                    ) : null}
                                                                    {params.InputProps.endAdornment}
                                                                </>
                                                            ),
                                                        }}
                                                        sx={{ "& .MuiInputBase-input": { fontSize: 13, padding: "4px 8px" } }}
                                                    />
                                                )}
                                            />
                                        </Box>
                                    </Grid>

                                    {/* Category Autocomplete */}
                                    <Grid item>
                                        <Box sx={{ width: 200 }}>
                                            <Autocomplete
                                                options={datagetCategory || []}
                                                getOptionLabel={(option) => option?.DESCRIPTION || ""}
                                                loading={loadinggetCategory}
                                                value={
                                                    datagetCategory?.find(g => g["GRP CODE"] === currentSelectedCategory) || null
                                                }
                                                onChange={(e, newValue) =>
                                                    setCurrentSelectedCategory(newValue ? newValue["GRP CODE"] : "-")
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
                                                                        <CircularProgress color="inherit" size={20} />
                                                                    ) : null}
                                                                    {params.InputProps.endAdornment}
                                                                </>
                                                            ),
                                                        }}
                                                        sx={{ "& .MuiInputBase-input": { fontSize: 13, padding: "4px 8px" } }}
                                                    />
                                                )}
                                            />
                                        </Box>
                                    </Grid>

                                    {/* SubCategory Autocomplete */}
                                    <Grid item>
                                        <Box sx={{ width: 200 }}>
                                            <Autocomplete
                                                options={datagetSubCategory || []}
                                                getOptionLabel={(option) => option?.DESCRIPTION || ""}
                                                loading={loadinggetSubCategory}
                                                value={
                                                    datagetSubCategory?.find(g => g["GRP CODE"] === currentSelectedSubCategory) || null
                                                }
                                                onChange={(e, newValue) =>
                                                    setCurrentSelectedSubCategory(newValue ? newValue["GRP CODE"] : "-")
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
                                                                        <CircularProgress color="inherit" size={20} />
                                                                    ) : null}
                                                                    {params.InputProps.endAdornment}
                                                                </>
                                                            ),
                                                        }}
                                                        sx={{ "& .MuiInputBase-input": { fontSize: 13, padding: "4px 8px" } }}
                                                    />
                                                )}
                                            />
                                        </Box>
                                    </Grid>

                                    {/* JobCode (already Autocomplete) */}
                                    <Grid item>
                                        <Box sx={{ width: 200 }}>
                                            <Autocomplete
                                                options={datagetJobList || []}
                                                getOptionLabel={(option) =>
                                                    option?.JobCode ? `${option.Description || ""}` : ""
                                                }
                                                value={jobCode}
                                                onChange={(event, newValue) => setJobCode(newValue)}
                                                renderInput={(params) => (
                                                    <TextField
                                                        {...params}
                                                        label="Select Job"
                                                        placeholder="Type to search..."
                                                        size="small"
                                                        sx={{ "& .MuiInputBase-input": { fontSize: 13, padding: "4px 8px" } }}
                                                    />
                                                )}
                                                renderOption={(props, option) => (
                                                    <Box component="li" {...props}>
                                                        <Typography variant="body2" sx={{ color: "#000000" }}>
                                                            {option.Description}
                                                        </Typography>
                                                    </Box>
                                                )}
                                                isOptionEqualToValue={(option, value) => option.JobCode === value.JobCode}
                                            />
                                        </Box>
                                    </Grid>

                                    {/* Group View Checkbox */}
                                    {/* <Grid item>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={groupViewCheckbox}
                                                    onChange={(e) => setGroupViewCheckbox(e.target.checked)}
                                                />
                                            }
                                            label="Group View"
                                        />
                                    </Grid> */}
                                </Grid>
                            </div>
                        )}

                    </Paper>

                    {/* Table Section */}
                    <Paper sx={{ width: '100%', overflow: 'hidden', marginTop: 2 }}>


                        {/* TableContainer for horizontal scrolling */}
                        <TableContainer
                            sx={{
                                maxHeight: 'calc(100vh - 400px)',
                                // Enable scrolling for any mode that has many columns
                                overflowX: (isOriginalAggregatedMode || isMonthSalesMode || isAnySpecificFlatMode) ? 'auto' : 'auto'
                            }}
                        >

                            {/* Overlay loader */}
                            {loadinggetSalesOrderReportAPI && (
                                <Box
                                    sx={{
                                        position: "absolute",
                                        top: 0,
                                        left: 0,
                                        width: "100%",
                                        height: "100%",
                                        backgroundColor: "rgba(255, 255, 255, 0.7)",
                                        display: "flex",
                                        justifyContent: "center",
                                        alignItems: "center",
                                        zIndex: 10,
                                    }}
                                >
                                    <CircularProgress size={50} color="primary" />
                                </Box>
                            )}

                            <Table stickyHeader aria-label="sales analysis table" size="small">
                                <TableHead>
                                    <TableRow>

                                        {/* 🚨 NEW SPECIFIC FLAT MODE HEADERS */}
                                        {isAnySpecificFlatMode ? (
                                            MODE_COLUMNS[mode].map((header, index) => {
                                                const minWidth = isNumericHeader(header) ? 120 : (header.includes('DESCRIPTION') || header.includes('NAME') || header.includes('CUSTOMER') ? 250 : 150);
                                                const textAlign = isNumericHeader(header) ? "right" : "left";

                                                // Special sticky handling for the first two columns of the Group/SGroup Aggregated lists
                                                let position = 'static';
                                                let zIndex = 'auto';
                                                let left = 0;
                                                let backgroundColor = '#e0f7fa';
                                                let isSticky = false;

                                                if (isAggregatedSGroupMode) {
                                                    if (index === 0) { position = 'sticky'; left = 0; zIndex = 1000; backgroundColor = '#f0f4c3'; isSticky = true; }
                                                    if (index === 1) { position = 'sticky'; left = 150; zIndex = 1000; backgroundColor = '#f0f4c3'; isSticky = true; } // Assumes first column is 150px
                                                }

                                                // For Monthly Itemwise modes, make CODE and DESCRIPTION sticky
                                                if (isAnyFlatMonthlyMode && (mode === 'ITEM_MONTH_QTY' || mode === 'ITEM_MONTH_VALUE')) {
                                                    if (index === 0) { position = 'sticky'; left = 0; zIndex = 1000; backgroundColor = '#f0f4c3'; isSticky = true; }
                                                    // If DESCRIPTION is the second column (index 1), make it sticky too
                                                    if (index === 1 && header.includes('DESCRIPTION')) { position = 'sticky'; left = 150; zIndex = 1000; backgroundColor = '#f0f4c3'; isSticky = true; }
                                                }

                                                return (
                                                    <TableCell
                                                        key={header}
                                                        align={textAlign}
                                                        style={{
                                                            minWidth: minWidth,
                                                            whiteSpace: 'nowrap',
                                                            position: position,
                                                            left: left,
                                                            zIndex: zIndex,
                                                            backgroundColor: isSticky ? '#f0f4c3' : '#e0f7fa',
                                                            borderRight: isSticky ? '1px solid #ccc' : 'none',
                                                        }}
                                                    >
                                                        {header.toUpperCase()}
                                                    </TableCell>
                                                );
                                            })
                                        ) : isOriginalAggregatedMode ? (
                                            /* 🚨 ORIGINAL AGGREGATED HEADERS (Retained) */
                                            <>
                                                {/* STICKY/First Descriptive Column Header */}
                                                <TableCell
                                                    style={{
                                                        minWidth: firstStickyColumnWidth,
                                                        position: isStickyModeForFirstColumn ? 'sticky' : 'static',
                                                        left: 0,
                                                        zIndex: 1000,
                                                        backgroundColor: isStickyModeForFirstColumn ? '#f0f4c3' : '#e0f7fa',
                                                        borderRight: '1px solid #ccc',
                                                    }}
                                                >
                                                    {(isCustomerSalesMode ? 'ACCOUNT' : descriptiveColumnKey.replace(/([A-Z])/g, ' $1').trim()).toUpperCase()}
                                                </TableCell>

                                                {/* Sticky Column 2 Header: CUSTOMER (Only if CUSTOMER mode) */}
                                                {isCustomerSalesMode && (
                                                    <TableCell
                                                        style={{
                                                            minWidth: 250,
                                                            position: 'sticky',
                                                            left: firstStickyColumnWidth,
                                                            zIndex: 1000,
                                                            backgroundColor: '#f0f4c3',
                                                            borderRight: '1px solid #ccc',
                                                        }}
                                                    >
                                                        CUSTOMER
                                                    </TableCell>
                                                )}

                                                {/* Dynamic Headers for the rest of the columns */}
                                                {Array.isArray(filteredRows) && filteredRows.length > 0 &&
                                                    Object.keys(filteredRows[0]).filter(key =>
                                                        key !== secondaryStickyColumnKey && key !== descriptiveColumnKey &&
                                                        !['isGroupHeader', 'isSubHeader', 'isSubSubHeader', 'totalAmount'].includes(key)
                                                    ).map(key => (
                                                        <TableCell key={key} align={typeof filteredRows[0][key] === 'number' || key.includes('%') || key.includes('AMT') ? "right" : "left"} style={{ minWidth: 120, whiteSpace: 'nowrap' }}>
                                                            {key.replace(/([A-Z])/g, ' $1').trim().toUpperCase()}
                                                        </TableCell>
                                                    ))
                                                }
                                            </>
                                        ) : isMonthSalesMode ? (
                                            /* 🚨 SALES_MONTH GROUPED HEADERS (Retained) */
                                            <>
                                                <TableCell style={{ minWidth: 120 }}>DEPT NO</TableCell>
                                                <TableCell style={{ minWidth: 100 }}>ACCOUNT</TableCell>
                                                <TableCell style={{ minWidth: 200 }}>CUSTOMER</TableCell>
                                                <TableCell style={{ minWidth: 80 }}>TYPE</TableCell>
                                                <TableCell style={{ minWidth: 80 }}>YEAR</TableCell>
                                                {MONTHLY_COLUMNS.map(month => (
                                                    <TableCell key={month} align="right" style={{ minWidth: 90 }}>{month}</TableCell>
                                                ))}
                                                <TableCell align="right" style={{ minWidth: 100 }}>TOTAL</TableCell>
                                            </>
                                        )

                                        : mode === 'SALESLIST_CASH' ? (
                                            /* 🚀 NEW: SALESLIST_CASH HEADERS (14 columns) */
                                            (() => {
                                                const CASH_SALES_COLUMNS = [
                                                    'DEPT NO', 'INV NO', 'INV DATE', 'CUSTOMER', 'SO NO', 'LPO', 'SALES MAN', 
                                                    'AMOUNT', 'CASHCRED', 'ACCOUNT', 'VAT AMT', 'COMMISSION', 'AMOUNT EXCLVAT', 'TYPE'
                                                ];
                                                
                                                return CASH_SALES_COLUMNS.map(header => (
                                                    <TableCell 
                                                        key={header} 
                                                        align={['AMOUNT', 'VAT AMT', 'COMMISSION', 'AMOUNT EXCLVAT'].includes(header.toUpperCase()) ? "right" : "left"} 
                                                        style={{ minWidth: 120, whiteSpace: 'nowrap' }}
                                                    >
                                                        {header.toUpperCase()}
                                                    </TableCell>
                                                ));
                                            })()
                                        )
                                        
                                        :  (
                                            /* 🚨 STANDARD GROUPED HEADERS (SALESLIST) (Retained) */
                                            <>

                                                <TableCell style={{ minWidth: 100 }}>INV NO</TableCell>
                                                <TableCell style={{ minWidth: 120 }}>INV DATE</TableCell>
                                                <TableCell style={{ minWidth: 200 }}>CUSTOMER</TableCell>
                                                <TableCell style={{ minWidth: 120 }}>SALES MAN</TableCell>

                                                <TableCell align="right" style={{ minWidth: 100 }}>VAT AMT</TableCell>
                                                <TableCell align="right" style={{ minWidth: 100 }}>COMMISSION</TableCell>
                                                <TableCell align="right" style={{ minWidth: 120 }}>AMOUNT</TableCell>
                                                <TableCell align="right" style={{ minWidth: 120 }}>AMOUNT EXCLVAT</TableCell>
                                            </>
                                        )}
                                    </TableRow>
                                </TableHead>


                                <TableBody>

                                    {(loadinggetSalesOrderReportAPI
                                        ? [...Array(rowsPerPage).keys()]
                                        : Array.isArray(filteredRows) ? filteredRows : []
                                    )
                                        // .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                        .map((row, index) => {

                                            // --- NEW SPECIFIC FLAT LIST RENDERING ---
                                            if (isAnySpecificFlatMode) {
                                                const columns = MODE_COLUMNS[mode] || [];
                                                const isDateKey = (key) => key.includes('DATE') || key.includes('SR_DATE');
                                                const isCodeKey = (key) => key === 'Code' || key === 'GRPCODE';

                                                return (
                                                    <TableRow key={`flat-row-${index}`}>
                                                        {columns.map((displayHeader, colIndex) => {
                                                            const key = getAPIKey(displayHeader);

                                                            let isSticky = false;
                                                            let leftPosition = 0;
                                                            const minWidth = isNumericHeader(displayHeader) ? 120 : (displayHeader.includes('DESCRIPTION') || displayHeader.includes('NAME') || displayHeader.includes('CUSTOMER') ? 250 : 150);

                                                            if (isAggregatedSGroupMode) {
                                                                if (colIndex === 0) { isSticky = true; leftPosition = 0; }
                                                                if (colIndex === 1) { isSticky = true; leftPosition = 150; }
                                                            }

                                                            if (isAnyFlatMonthlyMode && (mode === 'ITEM_MONTH_QTY' || mode === 'ITEM_MONTH_VALUE')) {
                                                                if (colIndex === 0) { isSticky = true; leftPosition = 0; }
                                                                if (colIndex === 1 && displayHeader.includes('DESCRIPTION')) { isSticky = true; leftPosition = 150; }
                                                            }

                                                            let value = row[key];

                                                            if (isDateKey(key) && value) {
                                                                value = new Date(value).toLocaleDateString('en-GB');
                                                            } else if (isNumericHeader(displayHeader) && value !== undefined && value !== null) {
                                                                value = Number(value).toFixed(2);
                                                            } else if (typeof value === 'string') {
                                                                // Keep trim for all string values except potential codes
                                                                value = isCodeKey(key) ? value.trim() : value;
                                                            } else {
                                                                // Handle null/undefined for non-numeric fields
                                                                value = value ?? '';
                                                            }

                                                            return (
                                                                <TableCell
                                                                    key={key}
                                                                    align={isNumericHeader(displayHeader) ? "right" : "left"}
                                                                    style={isSticky ? {
                                                                        position: 'sticky',
                                                                        left: leftPosition,
                                                                        zIndex: 999,
                                                                        backgroundColor: '#fff',
                                                                        borderRight: '1px solid #eee',
                                                                        whiteSpace: 'nowrap',
                                                                        minWidth: minWidth,
                                                                        fontWeight: isSticky ? 'bold' : 'normal',
                                                                    } : { whiteSpace: 'nowrap', minWidth: minWidth }}
                                                                >
                                                                    {value || (isNumericHeader(displayHeader) ? '0.00' : '')}
                                                                </TableCell>
                                                            );
                                                        })}
                                                    </TableRow>
                                                );
                                            }

                                            // --- ORIGINAL AGGREGATED Mode Rendering (Retained) ---
                                            if (isOriginalAggregatedMode) {
                                                const sticky1Content = isCustomerSalesMode
                                                    ? (row.ACCOUNT ? row.ACCOUNT.trim() : '')
                                                    : row[descriptiveColumnKey];
                                                const sticky2Content = isCustomerSalesMode ? row.CUSTOMER : null;
                                                const stickyContentBg = isStickyModeForFirstColumn ? '#fff' : '#f5f5f5';
                                                const otherKeys = Object.keys(row).filter(key =>
                                                    key !== secondaryStickyColumnKey && key !== descriptiveColumnKey &&
                                                    !['isGroupHeader', 'isSubHeader', 'isSubSubHeader', 'totalAmount'].includes(key)
                                                );

                                                return (
                                                    <TableRow key={`sales-row-${index}`}>

                                                        {/* First Descriptive Column */}
                                                        <TableCell
                                                            style={{
                                                                position: isStickyModeForFirstColumn ? 'sticky' : 'static',
                                                                left: 0,
                                                                zIndex: isStickyModeForFirstColumn ? 999 : 'auto',
                                                                backgroundColor: stickyContentBg,
                                                                borderRight: '1px solid #eee',
                                                                whiteSpace: 'nowrap',
                                                                minWidth: firstStickyColumnWidth,
                                                                fontWeight: 'bold'
                                                            }}
                                                        >
                                                            {sticky1Content}
                                                        </TableCell>

                                                        {/* Sticky Column 2 (CUSTOMER) */}
                                                        {isCustomerSalesMode && (
                                                            <TableCell
                                                                style={{
                                                                    position: 'sticky',
                                                                    left: firstStickyColumnWidth,
                                                                    zIndex: 999,
                                                                    backgroundColor: '#fff',
                                                                    borderRight: '1px solid #eee',
                                                                    whiteSpace: 'nowrap',
                                                                    minWidth: 250
                                                                }}
                                                            >{sticky2Content}</TableCell>
                                                        )}

                                                        {/* Render all other dynamic columns (scrollable) */}
                                                        {otherKeys.map(key => (
                                                            <TableCell key={key} align={typeof row[key] === 'number' || key.includes('%') || key.includes('AMT') ? "right" : "left"} style={{ whiteSpace: 'nowrap' }}>
                                                                {typeof row[key] === 'number' ? row[key].toFixed(2) : row[key]}
                                                            </TableCell>
                                                        ))}
                                                    </TableRow>
                                                );
                                            }

                                            // --- MONTH Grouped Mode Rendering (SALES_MONTH) (Retained) ---
                                            if (isMonthSalesMode) {
                                                const colSpan = 5 + MONTHLY_COLUMNS.length;

                                                // 1. Department Group Header (Level 1)
                                                if (row.isGroupHeader) {
                                                    const isCollapsed = collapsedDeptGroups[row.DEPTNO];
                                                    return (
                                                        <TableRow
                                                            key={`dept-month-header-${index}`}
                                                            sx={{ backgroundColor: '#e0f7fa', borderBottom: '2px solid #00bcd4', cursor: 'pointer' }}
                                                            onClick={() => toggleDeptCollapse(row.DEPTNO)}
                                                        >
                                                            <TableCell colSpan={colSpan} style={{ fontWeight: 'bold', fontSize: '1.1em', padding: '8px 16px' }}>
                                                                {isCollapsed ? '▶️' : '▼'} {`Department Total: ${row.DEPTNO}`}
                                                            </TableCell>
                                                            <TableCell align="right" style={{ fontWeight: 'bold', fontSize: '1.1em' }}>
                                                                {Number(row.totalAmount ?? 0).toFixed(2)}
                                                            </TableCell>
                                                        </TableRow>
                                                    );
                                                }

                                                // 2. Type Sub-Header (Level 2)
                                                if (row.isSubHeader) {
                                                    const typeCollapseKey = `${row.DEPTNO}_${row.TYPE}`;
                                                    const isCollapsed = collapsedTypeGroups[typeCollapseKey];
                                                    return (
                                                        <TableRow
                                                            key={`type-month-header-${index}`}
                                                            sx={{ backgroundColor: '#f0f4c3', borderBottom: '1px solid #cddc39', cursor: 'pointer' }}
                                                            onClick={() => toggleTypeCollapse(row.DEPTNO, row.TYPE)}
                                                        >
                                                            <TableCell colSpan={colSpan} style={{ fontWeight: '600', padding: '6px 16px', paddingLeft: '30px' }}>
                                                                {isCollapsed ? '▶️' : '▼'} {`Type Sub-Total: ${row.TYPE} (${row.DEPTNO})`}
                                                            </TableCell>
                                                            <TableCell align="right" style={{ fontWeight: '600' }}>
                                                                {Number(row.totalAmount ?? 0).toFixed(2)}
                                                            </TableCell>
                                                        </TableRow>
                                                    );
                                                }

                                                // 3. Regular Data Row (Transaction Detail)
                                                return (
                                                    <TableRow key={`data-row-${index}`}>
                                                        <TableCell>{row.DEPTNO ? row.DEPTNO.trim() : ''}</TableCell>
                                                        <TableCell>{row.ACCOUNT}</TableCell>
                                                        <TableCell>{row.CUSTOMER}</TableCell>
                                                        <TableCell>{row.TYPE}</TableCell>
                                                        <TableCell>{row.year}</TableCell>
                                                        {MONTHLY_COLUMNS.map(month => (
                                                            <TableCell key={month} align="right">
                                                                {Number(row[month] ?? 0).toFixed(2)}
                                                            </TableCell>
                                                        ))}
                                                        <TableCell align="right">
                                                            {Number(row.TOTAL ?? 0).toFixed(2)}
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            }

                                            if (mode === 'SALESLIST_CASH') {
                                                const formatNumber = (val) => Number(val || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                                            
                                                return (
                                                    <TableRow 
                                                        key={`row-cash-${index}`} 
                                                        sx={{ 
                                                            backgroundColor: '#fff', 
                                                            '&:hover': { backgroundColor: '#f5f5f5' }
                                                        }}
                                                    >
                                                        {/* 1. DEPTNO */}
                                                        <TableCell>{row.DEPTNO}</TableCell>
                                                        {/* 2. INVNO */}
                                                        <TableCell>{row.INVNO}</TableCell>
                                                        {/* 3. INV_DATE */}
                                                        <TableCell>{row.INV_DATE?.split('T')[0]}</TableCell>
                                                        {/* 4. CUSTOMER */}
                                                        <TableCell>{row.CUSTOMER}</TableCell>
                                                        {/* 5. SO NO */}
                                                        <TableCell>{row['SO NO'] || row.SO_NO}</TableCell> 
                                                        {/* 6. LPO */}
                                                        <TableCell>{row.LPO}</TableCell>
                                                        {/* 7. SALES MAN (SALESPERSON) */}
                                                        <TableCell>{row['SALES MAN'] || row.SALESPERSON}</TableCell>
                                                        
                                                        {/* 8. AMOUNT */}
                                                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>{formatNumber(row.AMOUNT)}</TableCell>
                                                        {/* 9. CASHCRED */}
                                                        <TableCell>{row.CASHCRED}</TableCell>
                                                        {/* 10. ACCOUNT */}
                                                        <TableCell>{row.ACCOUNT}</TableCell>
                                                        {/* 11. VAT AMT */}
                                                        <TableCell align="right">{formatNumber(row.VATAMT)}</TableCell>
                                                        {/* 12. COMMISSION */}
                                                        <TableCell align="right">{formatNumber(row.COMMISSION)}</TableCell>
                                                        {/* 13. AMOUNT EXCL. VAT */}
                                                        <TableCell align="right">{formatNumber(row.AMOUNT_EXCLVAT)}</TableCell>
                                                        {/* 14. TYPE */}
                                                        <TableCell>{row.TYPE}</TableCell>
                                                    </TableRow>
                                                );
                                                
                                            }

                                            // --- Standard Grouped Mode Rendering (SALESLIST/SALESLISTWITHRET) (Retained) ---

                                            // 1. Department Group Header (Level 1)
                                            if (row.isGroupHeader) {
                                                const isCollapsed = collapsedDeptGroups[row.DEPTNO];
                                                return (
                                                    <TableRow key={`dept-header-${index}`} sx={{ backgroundColor: '#e0f7fa', borderBottom: '2px solid #00bcd4', cursor: 'pointer' }} onClick={() => toggleDeptCollapse(row.DEPTNO)} >
                                                        <TableCell colSpan={6} style={{ fontWeight: 'bold', fontSize: '1.1em', padding: '8px 16px' }}>{isCollapsed ? '▶️' : '▼'} {`Department Total: ${row.DEPTNO}`}</TableCell>
                                                        <TableCell align="right" style={{ fontWeight: 'bold', fontSize: '1.1em' }}>{row.totalAmount ? row.totalAmount.toFixed(2) : '0.00'}</TableCell>
                                                        <TableCell align="right" style={{ fontWeight: 'bold', fontSize: '1.1em' }}>{row.totalAmountExclVAT ? row.totalAmountExclVAT.toFixed(2) : '0.00'}</TableCell>
                                                    </TableRow>
                                                );
                                            }
                                            // 2. Type Sub-Header (Level 2)
                                            if (row.isSubHeader) {
                                                const typeCollapseKey = `${row.DEPTNO}_${row.TYPE}`;
                                                const isCollapsed = collapsedTypeGroups[typeCollapseKey];
                                                return (
                                                    <TableRow key={`type-header-${index}`} sx={{ backgroundColor: '#f0f4c3', borderBottom: '1px solid #cddc39', cursor: 'pointer' }} onClick={() => toggleTypeCollapse(row.DEPTNO, row.TYPE)}>
                                                        <TableCell colSpan={6} style={{ fontWeight: '600', padding: '6px 16px', paddingLeft: '30px' }}>{isCollapsed ? '▶️' : '▼'} {`Type Sub-Total: ${row.TYPE} (${row.DEPTNO})`}</TableCell>
                                                        <TableCell align="right" style={{ fontWeight: '600' }}>{row.totalAmount ? row.totalAmount.toFixed(2) : '0.00'}</TableCell>
                                                        <TableCell align="right" style={{ fontWeight: '600' }}>{row.totalAmountExclVAT ? row.totalAmountExclVAT.toFixed(2) : '0.00'}</TableCell>
                                                    </TableRow>
                                                );
                                            }
                                            // 3. CASHCRED Sub-Sub-Header (Level 3)
                                            if (row.isSubSubHeader) {
                                                return (
                                                    <TableRow key={`cashcred-header-${index}`} sx={{ backgroundColor: '#fff8e1', borderBottom: '1px solid #ffecb3' }}>
                                                        <TableCell colSpan={6} style={{ fontWeight: '500', padding: '4px 16px', paddingLeft: '60px' }}>{`CASH/CREDIT Sub-Total: ${row.CASHCRED}`}</TableCell>
                                                        <TableCell align="right" style={{ fontWeight: '500' }}>{row.totalAmount ? row.totalAmount.toFixed(2) : '0.00'}</TableCell>
                                                        <TableCell align="right" style={{ fontWeight: '500' }}>{row.totalAmountExclVAT ? row.totalAmountExclVAT.toFixed(2) : '0.00'}</TableCell>
                                                    </TableRow>
                                                );
                                            }
                                            // 4. Regular Data Row (Transaction Detail)
                                            return (
                                                <TableRow key={`data-row-${index}`}>

                                                    <TableCell>{row.INVNO}</TableCell>
                                                    <TableCell>{new Date(row.INV_DATE).toLocaleDateString('en-GB')}</TableCell>
                                                    <TableCell>{row.CUSTOMER}</TableCell>
                                                    <TableCell>{row.SALES_MAN ? row.SALES_MAN : row.SALESPERSON ? row.SALESPERSON : row["SALES MAN"]}</TableCell>


                                                    <TableCell align="right">{row.VATAMT ? row.VATAMT.toFixed(2) : '0.00'}</TableCell>
                                                    <TableCell align="right">{row.COMMISSION ? row.COMMISSION.toFixed(2) : '0.00'}</TableCell>
                                                    <TableCell align="right">{row.AMOUNT ? row.AMOUNT.toFixed(2) : '0.00'}</TableCell>
                                                    <TableCell align="right">{row.AMOUNT_EXCLVAT ? row.AMOUNT_EXCLVAT.toFixed(2) : '0.00'}</TableCell>
                                                </TableRow>
                                            );
                                        })}

                                    {/* Loading and No Data Messages */}
                                    {loadinggetSalesOrderReportAPI && (
                                        <TableRow><TableCell colSpan={getTotalColumns()} align="center"><CircularProgress size={24} /></TableCell></TableRow>
                                    )}
                                    {!loadinggetSalesOrderReportAPI && filteredRows.length === 0 && (
                                        <TableRow><TableCell colSpan={getTotalColumns()} align="center"><Typography variant="subtitle1" color="textSecondary">No sales data found for the selected filters.</Typography></TableCell></TableRow>
                                    )}
                                </TableBody>


                                {/* ✅ FIXED GRAND TOTALS IN TABLE FOOTER */}
                                {filteredRows.length > 0 && Object.keys(grandColumnTotals).length > 0 && (
                                    <TableFooter>
                                        <TableRow sx={{ 
                                            // 🚨 Important: The background MUST be set here and on the cells
                                            backgroundColor: '#b3b3b3', 
                                            borderTop: '3px double #000', 
                                        }}>
                                            
                                            {/* Logic for SALESLIST_CASH: Render one cell per column */}
                                            {mode === 'SALESLIST_CASH' ? (
                                                SALESLIST_CASH_COLUMNS.map((col, index) => {
                                                    const isNumericTotal = col.isNumeric;
                                                    const isLabelCell = col.isLabel;
                                                    
                                                    let content = isNumericTotal ? formatNumber(grandColumnTotals[col.key] || 0) : (isLabelCell ? 'GRAND TOTAL:' : '');
                                                    let align = isNumericTotal || isLabelCell ? 'right' : 'left';
                                                    let cellStyle = isNumericTotal ? { fontWeight: 'bold', color: '#1976d2' } : { fontWeight: 'bold' };

                                                    return (
                                                        <TableCell 
                                                            key={col.key} 
                                                            align={align}
                                                            sx={{
                                                                ...cellStyle,
                                                                // 🚨 CRITICAL STYLING: Make cell sticky
                                                                position: 'sticky', 
                                                                bottom: 0, // Sticks to the bottom of the TableContainer
                                                                zIndex: 10, // Must be high enough to cover body rows
                                                                backgroundColor: '#b3b3b3', // Ensure content doesn't bleed
                                                            }}
                                                        >
                                                            {content}
                                                        </TableCell>
                                                    );
                                                })
                                            ) : (
                                                /* 🚨 Fallback for ALL OTHER MODES (Uses existing colSpan logic) */
                                                <>
                                                    <TableCell 
                                                        colSpan={getTotalColumns() - Object.keys(grandColumnTotals).length} 
                                                        align="right" 
                                                        sx={{ 
                                                            fontWeight: 'bold', fontSize: '1.1em', padding: '8px 16px',
                                                            position: 'sticky', bottom: 0, zIndex: 10, backgroundColor: '#b3b3b3',
                                                        }}
                                                    >
                                                        GRAND TOTAL:
                                                    </TableCell>
                                                    
                                                    {Object.keys(grandColumnTotals).map(key => (
                                                        <TableCell 
                                                            key={key} 
                                                            align="right" 
                                                            sx={{ 
                                                                fontWeight: 'bold', fontSize: '1.1em',
                                                                position: 'sticky', bottom: 0, zIndex: 10, backgroundColor: '#b3b3b3',
                                                            }}
                                                        >
                                                            {formatNumber(grandColumnTotals[key])}
                                                        </TableCell>
                                                    ))}
                                                </>
                                            )}
                                        </TableRow>
                                    </TableFooter>
                                )}

                            </Table>
                        </TableContainer>

                        {/* Table Pagination */}
                        {/* <TablePagination
                            rowsPerPageOptions={[10, 25, 50, 100, 500, 2500, 10000]}
                            component="div"
                            count={filteredRows.length}
                            rowsPerPage={rowsPerPage}
                            page={page}
                            onPageChange={handleChangePage}
                            onRowsPerPageChange={handleChangeRowsPerPage}
                        /> */}


                        <Box sx={{ paddingX: 2, paddingTop: 1 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                                Total Rows: {filteredRows.length}
                            </Typography>
                        </Box>

                    </Paper>
                </Box>
            </Box>
        </div>
    );
};

export default SalesAnalysisReport_old;