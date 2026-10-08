import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { DataGrid } from "@mui/x-data-grid";
import { Plus, Trash, Settings, Eye, EyeOff, Minus } from "lucide-react";
import {
  Autocomplete,
  FormControl,
  InputBase,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import { VscInsert } from "react-icons/vsc";
import useApi from "../../hooks/useApi";
import useColumnManager from "../../hooks/useColumnManager";
import InvoiceSuggestionList from "../salesInvoice/InvoiceSuggestionList";
import ColumnManagingModal from "../salesInvoice/ColumnManagingModal";
import ProductListing from "../salesInvoice/ProductsModal";
import Modal from "../common/CommonModal";
import ReuseSidebar from "../salesInvoice/ReuseSidebar";
import AllDoSidebar from "../salesInvoice/AllDoSidebar";
import GenericComponent from "../salesInvoice/GenericComponent";
import canUserSeeThis from "../common/CheckCanUserSeeThis";
import checkIfUserHasAccess from "../common/UserCheckAccess";
import { useNavigate } from "react-router-dom";

const MemoizedEditableCell = React.memo(function MemoizedEditableCell({
  rowId,
  field,
  initialValue,
  type = "text",
  disabled = false,
  isCalculatedField = false,
  isCodeField = false,
  backgroundColor = "#fff",
  onCommit,
  onFocusCell,
  onBlurCell,
  onNavigate,
  onNavigateArrow,
  onCodeChange,
  onSelectSuggestion,
  onSetSuggestionIndex,
  onSetShowSuggestions,
  onSetActiveSuggestionRowId,
  suggestionStateRef,
  extraOnBlur,
}) {
  const [localValue, setLocalValue] = useState(initialValue);
  const lastSyncedRef = useRef(initialValue);
  const inputRef = useRef(null);

  useEffect(() => {
    const el = inputRef.current;
    if (!el || type !== "number") return;
    const preventWheel = (e) => e.preventDefault();
    el.addEventListener("wheel", preventWheel, { passive: false });
    return () => el.removeEventListener("wheel", preventWheel);
  }, [type]);

  useEffect(() => {
    if (initialValue !== lastSyncedRef.current && initialValue !== undefined) {
      setLocalValue(initialValue);
      lastSyncedRef.current = initialValue;
    }
  }, [initialValue]);

  const handleFocus = useCallback(
    (e) => {
      e.stopPropagation();
      if (onFocusCell) onFocusCell(rowId);
      if (isCodeField && localValue && onCodeChange) {
        onCodeChange(localValue, rowId);
      }
    },
    [onFocusCell, rowId, isCodeField, localValue, onCodeChange],
  );

  const handleChange = useCallback(
    (e) => {
      e.stopPropagation();
      const newValue = e.target.value;
      setLocalValue(newValue);
      if (isCodeField && onCodeChange) {
        onCodeChange(newValue, rowId);
      }
    },
    [isCodeField, onCodeChange, rowId],
  );

  const handleBlur = useCallback(
    (e) => {
      e.stopPropagation();
      const finalValue = localValue;
      onCommit(rowId, field, finalValue);
      lastSyncedRef.current = finalValue;
      if (extraOnBlur) extraOnBlur(rowId, field, finalValue);
      onBlurCell();
      setTimeout(() => {
        if (suggestionStateRef.current.activeSuggestionRowId === rowId) {
          onSetShowSuggestions(false);
          onSetActiveSuggestionRowId(null);
        }
      }, 150);
    },
    [
      localValue,
      rowId,
      field,
      onCommit,
      extraOnBlur,
      onBlurCell,
      suggestionStateRef,
      onSetShowSuggestions,
      onSetActiveSuggestionRowId,
    ],
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === " " && type !== "number") {
        e.stopPropagation();
      }

      if (isCodeField) {
        const {
          suggestions: s,
          showSuggestions: ss,
          selectedSuggestionIndex: si,
          activeSuggestionRowId: asr,
        } = suggestionStateRef.current;
        if (ss && s.length > 0) {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            e.stopPropagation();
            onSetSuggestionIndex((prev) =>
              prev < s.length - 1 ? prev + 1 : 0,
            );
            return;
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            e.stopPropagation();
            onSetSuggestionIndex((prev) =>
              prev > 0 ? prev - 1 : s.length - 1,
            );
            return;
          } else if (e.key === "Enter" && si >= 0) {
            e.preventDefault();
            e.stopPropagation();
            onSelectSuggestion(asr, s[si]);
            return;
          } else if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            onSetShowSuggestions(false);
            onSetActiveSuggestionRowId(null);
            onSetSuggestionIndex(-1);
            return;
          }
        }
      }

      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        onNavigateArrow(
          rowId,
          field,
          {
            ArrowUp: "up",
            ArrowDown: "down",
            ArrowLeft: "left",
            ArrowRight: "right",
          }[e.key],
        );
        return;
      }

      if (e.key === "Enter") {
        e.preventDefault();
        e.stopPropagation();
        onNavigate(rowId, field);
      }
    },
    [
      rowId,
      field,
      type,
      isCodeField,
      suggestionStateRef,
      onSetSuggestionIndex,
      onSelectSuggestion,
      onSetShowSuggestions,
      onSetActiveSuggestionRowId,
      onNavigateArrow,
      onNavigate,
    ],
  );

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        padding: "3px 4px",
        boxSizing: "border-box",
      }}
      data-row-id={rowId}
      data-field={field}
    >
      <InputBase
        type={type}
        value={localValue}
        disabled={disabled}
        inputRef={inputRef}
        inputProps={{
          min: type === "number" ? 0 : undefined,
          title: String(localValue),
          style: {
            textAlign: type === "number" ? "right" : "left",
            padding: "0 8px",
            height: "100%",
            fontSize: "0.875rem",
            fontFamily: "inherit",
            cursor: disabled ? "not-allowed" : "text",
          },
        }}
        sx={{
          width: "100%",
          height: "100%",
          border: "1px solid #e2e5e9",
          borderRadius: "3px",
          backgroundColor: disabled
            ? "#f3f4f6"
            : isCalculatedField
              ? "#eff6ff"
              : backgroundColor,
          "& .MuiInputBase-input": {
            height: "100%",
            boxSizing: "border-box",
            padding: "0 7px",
            fontSize: "0.875rem",
            fontFamily: "inherit",
            color: disabled ? "#9ca3af" : "inherit",
            cursor: disabled ? "not-allowed" : "text",
            textAlign: type === "number" ? "right" : "left",
            "&::-webkit-outer-spin-button, &::-webkit-inner-spin-button": {
              WebkitAppearance: "none",
              margin: 0,
            },
            "&[type=number]": {
              MozAppearance: "textfield",
            },
          },
        }}
        onClick={() => {}}
        onFocus={handleFocus}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        autoComplete="off"
      />
    </div>
  );
});

const GenericInvoiceTable = ({
  items,
  onItemsChange,
  setShowSidebar,
  // setItemInfo,
  setCurrentLocation,
  extraFields = [],
  documentData,
  config,
  currentLocation,
  initialRowUnitOptions,
  onShowOtherCost,
  showOtherCostButton = false,
  isOtherCostVisible = false,
  otherCosts = [],
  setOtherCosts,
  salesmanOptions,
  setFocusedProductCode,
  readOnly = false,
  hideAddButton = true,
  currentStockInhand,
  mode,
  documentType,
  itemPricing,
  disabledFields = [],
}) => {
  const COMPANY_CODE = localStorage.getItem("companyCode");
  const DEPARTMENT =
    localStorage.getItem("currentSelectedDepartment") || "MAIN";
  let API_PATHS = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : "-";
  const BASE_URL = API_PATHS[0].API_CONFIG || "https://cubixweberp.com:213";
  const departmentLocation = localStorage.getItem("departmentLocation") || "A";
  const CURRENT_USER_OBJECT = localStorage.getItem("currentUser")
    ? JSON.parse(localStorage.getItem("currentUser"))
    : "";
  const VATPERCENTAGE = CURRENT_USER_OBJECT[0]?.vatp;
  const masterCompanyCode = localStorage.getItem("masterCompanyCode") || "-";

  const LOGGED_IN_SALESMAN = (CURRENT_USER_OBJECT[0]?.sales_man || "")
    .toString()
    .trim();
  const isSalesmanLocationDoc =
    documentType === "SALESORDER" || documentType === "PURCHASEORDER";
  const useSalesmanLocation =
    isSalesmanLocationDoc && !checkIfUserHasAccess("->AF");
  const salesmanCodeForLocation =
    documentType === "PURCHASEORDER"
      ? LOGGED_IN_SALESMAN
      : (documentData?.salesman || "").toString().trim() || LOGGED_IN_SALESMAN;

  const [defaultLocation, setDefaultLocation] = useState(departmentLocation);
  const [isDefaultLocationReady, setIsDefaultLocationReady] =
    useState(!useSalesmanLocation);
  const previousDefaultLocationRef = useRef(departmentLocation);

  useEffect(() => {
    if (!useSalesmanLocation) {
      previousDefaultLocationRef.current = departmentLocation;
      setDefaultLocation(departmentLocation);
      setIsDefaultLocationReady(true);
      return;
    }

    let cancelled = false;

    const resolveSalesmanLocation = async () => {
      let location = "";
      if (salesmanCodeForLocation) {
        try {
          const response = await fetch(
            `${BASE_URL}/api/MasterCount/${COMPANY_CODE}/SALESPERSONLIST/-/${DEPARTMENT}`,
          );
          const salesmanList = await response.json();
          const matched = (
            Array.isArray(salesmanList) ? salesmanList : []
          ).find(
            (salesman) =>
              (salesman?.EMP_ID || "").toString().trim() ===
              salesmanCodeForLocation,
          );
          location = (matched?.Loc ?? matched?.locn ?? matched?.LOCATION ?? "")
            .toString()
            .trim();
        } catch (err) {
          console.error("Failed to resolve salesman location:", err);
          location = "";
        }
      }

      if (cancelled) return;
      setDefaultLocation(location || departmentLocation);
      setIsDefaultLocationReady(true);
    };

    resolveSalesmanLocation();

    return () => {
      cancelled = true;
    };
  }, [
    useSalesmanLocation,
    salesmanCodeForLocation,
    departmentLocation,
    BASE_URL,
    COMPANY_CODE,
    DEPARTMENT,
  ]);

  // Apply the resolved default to rows that are still blank or still holding the previous default
  useEffect(() => {
    if (!useSalesmanLocation || !isDefaultLocationReady) return;

    const previousDefault = previousDefaultLocationRef.current;
    const defaultChanged = defaultLocation !== previousDefault;

    const pendingRows = (items || []).filter((item) => {
      const location = (item?.location || "").toString().trim();
      if (location === "") return true;
      return defaultChanged && location === previousDefault;
    });

    previousDefaultLocationRef.current = defaultLocation;
    if (pendingRows.length === 0) return;

    const pendingRowIds = new Set(pendingRows.map((item) => item.id));
    onItemsChange(
      (items || []).map((item) =>
        pendingRowIds.has(item.id)
          ? { ...item, location: defaultLocation }
          : item,
      ),
    );
  }, [
    useSalesmanLocation,
    isDefaultLocationReady,
    defaultLocation,
    items,
    onItemsChange,
  ]);

  // Destructure config with defaults
  const {
    columnFieldMap,
    defaultColumnsOrder,
    getBaseColumn,
    calculateRowValues,
    screenCode,
    defaultColumnPercents,
    requiredFields = [
      "code",
      "description",
      "location",
      "unit",
      "qty",
      "unitPrice",
    ],
    newItemTemplate,
    getVatPercent,
  } = config;

  const hoverTimeoutRef = useRef(null);
  const isInteractingRef = useRef(false);
  const [selectedRowIds, setSelectedRowIds] = useState([]);

  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
  const [activeSuggestionRowId, setActiveSuggestionRowId] = useState(null);

  const suggestionStateRef = useRef({
    suggestions: [],
    showSuggestions: false,
    selectedSuggestionIndex: -1,
    activeSuggestionRowId: null,
  });
  const lastValidatedQtyRef = useRef({});
  const promptedStockKeyRef = useRef({}); // rowId -> "code|loc|qty|stock"
  useEffect(() => {
    suggestionStateRef.current = {
      suggestions,
      showSuggestions,
      selectedSuggestionIndex,
      activeSuggestionRowId,
    };
  });

  // Debouncing and caching
  const debounceTimeoutRef = useRef(null);
  const suggestionCacheRef = useRef(new Map());
  const currentRequestRef = useRef(null);
  const isShowingStockAlertRef = useRef(false);
  const minusQtyApprovedRowsRef = useRef(new Set());
  const isShowingBelowCostAlertRef = useRef(false);

  const [locationOptions, setLocationOptions] = useState([]);
  const [rowUnitOptions, setRowUnitOptions] = useState({});
  const unitsFetchedForRowsRef = useRef(new Set());
  const rowUnitOptionsRef = useRef({});

  const [focusedRowId, setFocusedRowId] = useState(null);
  const [focusedCell, setFocusedCell] = useState({ rowId: null, field: null });
  const [editingDescriptionCell, setEditingDescriptionCell] = useState(null);
  const [descriptionOriginalValue, setDescriptionOriginalValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stockRecheckTrigger, setStockRecheckTrigger] = useState(0);
  const [activeComponent, setActiveComponent] = useState(null);
  const [selectedProductForSidebar, setSelectedProductForSidebar] =
    useState(null);
  const [modalSuggestions, setModalSuggestions] = useState([]);
  const [searchBy, setSearchBy] = useState("UNIVERSAL");

  const [suggestionPage, setSuggestionPage] = useState(1);
  const [hasMoreSuggestions, setHasMoreSuggestions] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [currentSearchQuery, setCurrentSearchQuery] = useState("");

  const [modalPageNumber, setModalPageNumber] = useState(1);
  const [modalPageSize] = useState(250);
  const [modalTotalRows, setModalTotalRows] = useState(0);
  const [modalSearchQuery, setModalSearchQuery] = useState("-");

  const PAGE_SIZE = 50;

  const { request, loading } = useApi();
  const { request: modalRequest, loading: modalLoading } = useApi();
  const navigate = useNavigate();

  const modeMap = {
    AllTransactions: "All_Transactions",
    DeliveryOrder: "Dorder",
    SalesOrder: "Sorder",
    Quotations: "Quot",
    PendingOrder: "Porder",
    OrderRequest: "Orderreq",
    SalesmanRequest: "Smanreq",
    Claim: "Claim",
    Sales: "Sales",
    Purchase: "Purchase",
    QuotationTrack: "Quot_Track",
    Transit: "Transit",
    ItemDetails: "ItemDetails",
  };

  const renderSidebarContent = () => {
    if (!activeComponent || !selectedProductForSidebar) return null;

    const mode = modeMap[activeComponent.component];
    const componentProps = { selectedProduct: selectedProductForSidebar, mode };

    switch (activeComponent.component) {
      case "DeliveryOrder":
      case "PendingOrder":
      case "SalesOrder":
      case "Sales":
      case "SalesmanRequest":
      case "Purchase":
      case "AllTransactions":
      case "Transit":
      case "QuotationTrack":
      case "Quotations":
      case "OrderRequest":
      case "Claim":
        return (
          <AllDoSidebar
            {...componentProps}
            exportFileName={activeComponent?.fullLabel}
          />
        );
      default:
        return (
          <GenericComponent title={activeComponent.label} {...componentProps} />
        );
    }
  };

  // Validation helper function
  const validateRequiredFields = useCallback(() => {
    const fieldDisplayNames = Object.entries(columnFieldMap).reduce(
      (acc, [label, field]) => ({ ...acc, [field]: label }),
      {},
    );

    for (let i = 0; i < items.length; i++) {
      const item = items[i];

      for (let field of requiredFields) {
        const value = item[field];
        const isEmpty =
          !value ||
          (typeof value === "string" && value.trim() === "") ||
          (field === "qty" && (value === 0 || value === "0")) ||
          (field === "unitPrice" && (value === 0 || value === "0"));

        if (isEmpty) {
          alert(
            `Please fill in the ${
              fieldDisplayNames[field] || field
            } field for row ${i + 1} before adding a new row.`,
          );

          setTimeout(() => {
            const fieldInput = document.querySelector(
              `[data-row-id="${item.id}"][data-field="${field}"] input, [data-row-id="${item.id}"][data-field="${field}"] .MuiSelect-select`,
            );
            if (fieldInput) {
              fieldInput.focus();
            }
          }, 100);

          return false;
        }
      }
    }
    return true;
  }, [items, requiredFields, columnFieldMap]);

  // Calculate mapped fields and default column percentages
  const allFields = useMemo(
    () => [...defaultColumnsOrder, ...extraFields],
    [extraFields, defaultColumnsOrder],
  );

  const mappedFields = useMemo(
    () => allFields.map((label) => columnFieldMap[label] || label),
    [allFields, columnFieldMap],
  );

  // Function to generate columns from data
  const generateColumnsFunction = useCallback(
    (data) => {
      return mappedFields.map((field) => ({ field }));
    },
    [mappedFields],
  );

  const {
    tableRef,
    columnVisibilityModel,
    columnsOrder,
    showColumnManager,
    setShowColumnManager,
    draggedColumn,
    dragOverIndex,
    isDragging,
    finalColumns: columnManagerColumns,
    handleColumnResize,
    handleVisibilityChange,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    moveColumn,
    resetColumnOrder,
    toggleColumnVisibility,
    getColumnDisplayName,
  } = useColumnManager({
    data: items,
    screenCode,
    baseUrl: BASE_URL,
    companyCode: COMPANY_CODE,
    defaultColumnPercents,
    defaultColumnsOrder: mappedFields,
    generateColumnsFunction,
    request,
  });

  const validateCodeField = useCallback(() => {
    const emptyCodeItems = itemsRef.current.filter(
      (item) => !item.code || item.code.trim() === "",
    );

    if (emptyCodeItems.length > 0) {
      alert(
        "Please fill in the code field for all existing items before adding a new row.",
      );

      const firstEmptyItem = emptyCodeItems[0];
      setTimeout(() => {
        const codeInput = document.querySelector(
          `[data-row-id="${firstEmptyItem.id}"][data-field="code"] input`,
        );
        if (codeInput) {
          codeInput.focus();
        }
      }, 100);

      return false;
    }
    return true;
  }, []); // ✅ no deps needed at all now — permanently stable

  useEffect(() => {
    if (
      initialRowUnitOptions &&
      Object.keys(initialRowUnitOptions).length > 0
    ) {
      setRowUnitOptions(initialRowUnitOptions);
      rowUnitOptionsRef.current = initialRowUnitOptions;
    }
  }, [initialRowUnitOptions]);

  // Fetch total count for modal stock listing
  const fetchModalTotalCount = useCallback(
    async (query = "-", searchByValue = searchBy) => {
      try {
        // const effectiveQuery =
        //   query?.trim() === "" ? "-" : query?.trim() || "-";
        // const formattedQuery = effectiveQuery.replace(/\//g, "%2F");
        const url = `${BASE_URL}/api/cpayscount/${COMPANY_CODE}/ITEMCOUNT/${searchByValue}/${encodeURIComponent(query)}`;
        const response = await modalRequest({
          url: url,
          method: "GET",
          // timeout: 5000,
        });
        if (Array.isArray(response) && response[0]?.CNT) {
          setModalTotalRows(Number(response[0].CNT));
        } else {
          setModalTotalRows(0);
        }
      } catch (err) {
        console.error("Failed to fetch total count", err);
        setModalTotalRows(0);
      }
    },
    [BASE_URL, COMPANY_CODE, searchBy],
  );

  // For Product Modal (Paginated API)
  const fetchProductDataForModal = useCallback(
    async (
      query = "-",
      searchByValue = searchBy,
      location = defaultLocation,
      page = modalPageNumber,
      limit = modalPageSize,
    ) => {
      // const effectiveQuery = query?.trim() === "" ? "-" : query?.trim() || "-";
      // const formattedQuery = effectiveQuery.replace(/\//g, "%2F");

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const url = `${BASE_URL}/api/CRMStockListPage/${COMPANY_CODE}/${searchByValue}/${encodeURIComponent(query)}/${location}/-/${page}/${limit}`;

        const response = await modalRequest({
          url: url,
          method: "GET",
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (response) {
          setModalSuggestions(response);
          return response;
        } else {
          setModalSuggestions([]);
          return [];
        }
      } catch (err) {
        if (err.name === "AbortError") {
          console.log("Request was cancelled");
        } else {
          console.error("Failed to fetch product data", err);
        }
        setModalSuggestions([]);
        return [];
      }
    },
    [
      searchBy,
      BASE_URL,
      COMPANY_CODE,
      modalPageNumber,
      modalPageSize,
      defaultLocation,
    ],
  );

  // For Suggestions (with pagination)
  const fetchSuggestionsWithPagination = useCallback(
    async (query = "", page = 1, location = defaultLocation) => {
      const formattedQuery = query.replace(/\//g, "%2F");

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const url = `${BASE_URL}/api/CRMStocksubList/${COMPANY_CODE}/${searchBy}/${encodeURIComponent(query)}/${location}/-/${page}/${PAGE_SIZE}`;

        const response = await request({
          url: url,
          method: "GET",
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        return response || [];
      } catch (err) {
        if (err.name === "AbortError") {
          console.log("Request was cancelled");
        } else {
          console.error("Failed to fetch suggestions", err);
        }
        return [];
      }
    },
    [searchBy, BASE_URL, COMPANY_CODE, PAGE_SIZE],
  );

  const debouncedFetchSuggestions = useCallback(
    async (query, rowId) => {
      setCurrentSearchQuery(query);

      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }

      if (!query || query.length < 1) {
        setSuggestions([]);
        setShowSuggestions(false);
        setSuggestionPage(1);
        setHasMoreSuggestions(true);
        return;
      }

      const currentRow = itemsRef.current.find((r) => r.id === rowId);
      const rowLocation = currentRow?.location || defaultLocation;

      const cacheKey = `${searchBy}_${query.toLowerCase()}_${rowLocation}_page1`;

      if (suggestionCacheRef.current.has(cacheKey)) {
        const cachedData = suggestionCacheRef.current.get(cacheKey);
        setSuggestions(cachedData);
        setShowSuggestions(true);
        setActiveSuggestionRowId(rowId);
        setSelectedSuggestionIndex(cachedData.length > 0 ? 0 : -1);
        setSuggestionPage(1);
        setHasMoreSuggestions(cachedData.length === PAGE_SIZE);
        return;
      }

      debounceTimeoutRef.current = setTimeout(async () => {
        const data = await fetchSuggestionsWithPagination(
          query,
          1,
          rowLocation,
        );

        setSuggestions(data);
        setShowSuggestions(true);
        setActiveSuggestionRowId(rowId);
        setSelectedSuggestionIndex(data.length > 0 ? 0 : -1);
        setSuggestionPage(1);
        setHasMoreSuggestions(data.length === PAGE_SIZE);
      }, 300);
    },
    [searchBy, fetchSuggestionsWithPagination, PAGE_SIZE, defaultLocation],
  );

  const loadMoreSuggestions = useCallback(
    async (query) => {
      if (isFetchingMore || !hasMoreSuggestions) return;

      setIsFetchingMore(true);
      const nextPage = suggestionPage + 1;

      const currentRow = itemsRef.current.find(
        (r) => r.id === activeSuggestionRowId,
      );
      const rowLocation = currentRow?.location || defaultLocation;

      try {
        const data = await fetchSuggestionsWithPagination(
          query,
          nextPage,
          rowLocation,
        );

        if (data.length > 0) {
          setSuggestions((prev) => [...prev, ...data]);
          setSuggestionPage(nextPage);

          if (data.length < PAGE_SIZE) {
            setHasMoreSuggestions(false);
          }
        } else {
          setHasMoreSuggestions(false);
        }
      } finally {
        setIsFetchingMore(false);
      }
    },
    [
      suggestionPage,
      isFetchingMore,
      hasMoreSuggestions,
      fetchSuggestionsWithPagination,
      activeSuggestionRowId,
      defaultLocation,
    ],
  );

  const openProductModal = async (rowId, query = "-") => {
    setFocusedRowId(rowId);
    setModalSearchQuery(query);
    setModalPageNumber(1);
    fetchModalTotalCount(query, searchBy);
    setIsModalOpen(true);
    setShowSidebar(false);
  };

  const handleModalSearchQueryChange = useCallback(
    async (query = "-") => {
      setModalSearchQuery(query);
      setModalPageNumber(1);
      fetchModalTotalCount(query, searchBy);
    },
    [fetchModalTotalCount, searchBy],
  );

  useEffect(() => {
    if (isModalOpen) {
      const currentRow = items.find((r) => r.id === focusedRowId);
      const rowLocation = currentRow?.location || defaultLocation;
      fetchProductDataForModal(
        modalSearchQuery,
        searchBy,
        rowLocation,
        modalPageNumber,
        modalPageSize,
      );
    }
  }, [
    modalPageNumber,
    modalPageSize,
    isModalOpen,
    searchBy,
    fetchProductDataForModal,
    modalSearchQuery,
    defaultLocation,
    focusedRowId,
    items,
  ]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Check if we are interacting within this table
      const isInThisTable =
        tableRef.current && tableRef.current.contains(e.target);

      // Check if we're in a modal
      const isInModal =
        e.target.closest(".modal-container") ||
        document.querySelector('[role="dialog"]') ||
        document.querySelector(".MuiModal-root");

      const isInAccountField =
        e.target.hasAttribute("data-field-type") &&
        e.target.getAttribute("data-field-type") === "account";

      if (e.key === "F2" && focusedRowId !== null && !isModalOpen) {
        if (isInThisTable && !isInModal && !isInAccountField) {
          e.preventDefault();
          e.stopPropagation();
          openProductModal(focusedRowId);
        }
      }

      // Handle function keys for sidebar components
      if (
        /^F\d+$/.test(e.key) &&
        e.key !== "F2" &&
        focusedRowId !== null &&
        !isModalOpen
      ) {
        if (isInThisTable && !isInModal && !isInAccountField) {
          const focusedItem = items?.find((i) => i.id === focusedRowId);
          if (focusedItem && focusedItem.code) {
            e.preventDefault();
            e.stopPropagation();

            if (e.key === "F3") {
              if (canUserSeeThis("AE")) {
                navigate("/itemCreation", { state: focusedItem.code });
                return;
              }
            }

            const functionKeys = {
              F1: {
                component: "SalesOrder",
                label: "Sales Order Pending",
                fullLabel: "Sales Order Pending",
                button: "F1",
              },
              F4: {
                component: "OrderRequest",
                label: "Order request",
                fullLabel: "Order Request",
                button: "F4",
              },
              F7: {
                component: "Sales",
                label: "Sales History",
                fullLabel: "Sales History",
                button: "F7",
              },
              F8: {
                component: "Purchase",
                label: "Purchase History",
                fullLabel: "Purchase History",
                button: "F8",
              },
              F9: {
                component: "AllTransactions",
                label: "Complete Transaction History",
                fullLabel: "Complete Transaction History",
                button: "F9",
              },
              F10: {
                component: "PendingOrder",
                label: "Pending Purchase Order",
                fullLabel: "Pending Purchase Order",
                button: "F10",
              },
              F11: {
                component: "QuotationHistory",
                label: "Quotation History",
                fullLabel: "Quotation History",
                button: "F11",
              },
              F12: {
                component: "OrderRequestHistory",
                label: "Order Request History",
                fullLabel: "Order Request History",
                button: "F12",
              },
            };

            let accessKeyAndFunctionKeyMap = {
              F1: "",
              F2: "JT",
              F4: "JS",
              F7: "JO",
              F8: "JN",
              F9: "JV",
              F11: "JU",
            };

            let requiredKey = accessKeyAndFunctionKeyMap[e.key];
            if (requiredKey === undefined) {
              return; // unsupported or removed F key
            }

            let result =
              requiredKey === "" ? true : canUserSeeThis(requiredKey);
            if (result) {
              const buttonConfig = functionKeys[e.key];
              if (buttonConfig) {
                setActiveComponent(buttonConfig);
                setSelectedProductForSidebar({
                  Code: focusedItem.code,
                  id: focusedItem.code,
                });
                setSidebarOpen(true);
              }
            }
          }
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown, { capture: true });

    return () => {
      document.removeEventListener("keydown", handleKeyDown, { capture: true });
    };
  }, [focusedRowId, isModalOpen, items, navigate]);

  // pass context to calculateRowValues so the purchase config can distribute other costs
  const calculatedItems = useMemo(() => {
    // supply items and otherCosts to the calculator
    return items?.map((item) =>
      calculateRowValues(item, documentData, { items, otherCosts }),
    );
  }, [items, documentData, calculateRowValues, otherCosts]);

  // MODIFIED: Fetch unit options only when dropdown is opened
  const fetchUnitOptions = useCallback(
    async (productCode, rowId, currentUnit) => {
      if (unitsFetchedForRowsRef.current.has(rowId)) {
        return rowUnitOptionsRef.current[rowId] || [];
      }

      const safeProductCode = encodeURIComponent(productCode);
      const url = `${BASE_URL}/api/CpaysCount/${COMPANY_CODE}/UNITS/${safeProductCode}/-`;

      try {
        const res = await fetch(url);
        const data = await res.json();
        const units = data.map((u) => ({ value: u.Unit, label: u.Unit }));

        if (currentUnit && !units.some((u) => u.value === currentUnit)) {
          units.unshift({ value: currentUnit, label: currentUnit });
        }

        setRowUnitOptions((prev) => {
          const updated = { ...prev, [rowId]: units };
          rowUnitOptionsRef.current = updated;
          return updated;
        });
        unitsFetchedForRowsRef.current.add(rowId);

        return units;
      } catch (err) {
        return [];
      }
    },
    [BASE_URL, COMPANY_CODE],
  );

  useEffect(() => {
    const mapLocationApiResponse = (apiResponse) =>
      apiResponse.map((loc) => ({
        value: loc.loc_code.trim(),
        label: loc.DESC.trim(),
        locn: loc.locn ? loc.locn.trim() : "",
      }));

    const fetchLocationsAndSetDefault = async () => {
      try {
        // First, fetch all locations
        const locationRes = await fetch(
          `${BASE_URL}/api/CpaysCount/${COMPANY_CODE}/LOCATONLIST_ALL/${DEPARTMENT}/-`,
        );
        const locationData = await locationRes.json();
        const mappedLocations = mapLocationApiResponse(locationData);
        // console.log("Mapped Locations:", mappedLocations);
        setLocationOptions(mappedLocations);
      } catch (err) {
        console.error("Error fetching locations or departments:", err);
        setLocationOptions([]);
      }
    };

    fetchLocationsAndSetDefault();
  }, [DEPARTMENT, BASE_URL, COMPANY_CODE]);

  const insertRowAbove = useCallback(() => {
    if (!validateCodeField()) {
      return;
    }

    if (selectedRowIds.length === 1) {
      const selectedId = selectedRowIds[0];
      const index = itemsRef.current.findIndex(
        (item) => item.id === selectedId,
      );

      const newRowId = Date.now();
      const currentItemLocation =
        itemsRef.current[index]?.location || defaultLocation;
      const newItem = newItemTemplate(newRowId, index + 1, currentItemLocation);

      const newItems = [...itemsRef.current];
      newItems.splice(index, 0, newItem);

      const reindexedItems = newItems.map((item, idx) => ({
        ...item,
        sino: idx + 1,
      }));

      onItemsChange(reindexedItems);

      setTimeout(() => {
        setFocusedCell({ rowId: newRowId, field: "code" });
        setFocusedRowId(newRowId);

        const newInput = document.querySelector(
          `[data-row-id="${newRowId}"][data-field="code"] input`,
        );
        if (newInput) {
          newInput.focus();
        }
      }, 100);
    }
  }, [
    selectedRowIds,
    validateCodeField,
    defaultLocation,
    newItemTemplate,
    onItemsChange,
  ]);

  const addItem = useCallback(() => {
    if (!validateCodeField()) {
      return;
    }

    const newRowId = Date.now();
    const lastItemLocation =
      itemsRef.current.length > 0
        ? itemsRef.current[itemsRef.current.length - 1].location
        : defaultLocation;
    const newItem = newItemTemplate(
      newRowId,
      itemsRef.current.length + 1,
      lastItemLocation || defaultLocation,
    );

    onItemsChange([...itemsRef.current, newItem]);

    setTimeout(() => {
      setFocusedCell({ rowId: newRowId, field: "code" });
      setFocusedRowId(newRowId);

      const newInput = document.querySelector(
        `[data-row-id="${newRowId}"][data-field="code"] input`,
      );
      if (newInput) {
        newInput.focus();
      }
    }, 100);
  }, [onItemsChange, defaultLocation, validateCodeField, newItemTemplate]); // ✅ items removed
  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);
  const updateItem = useCallback(
    (id, field, value) => {
      const priceField = Object.values(config.columnFieldMap).includes(
        "unitCost",
      )
        ? "unitCost"
        : "unitPrice";

      const updatedItems = itemsRef.current.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value };
          if (field === "unit" && value === "FOC") {
            updatedItem[priceField] = 0;
            delete updatedItem._manualTotalEdit;
          }
          if (field === "vatEnabled") delete updatedItem._manualTotalEdit;
          if (
            field === "isActive" &&
            value === "Yes" &&
            item.isActive === "No"
          ) {
            updatedItem.qty = "";
          }
          return updatedItem;
        }
        return item;
      });

      onItemsChange(updatedItems);

      if (field === "location") {
        pendingStockCheckRef.current = id;
        const updatedRow = updatedItems.find((r) => r.id === id);
        const newLoc = (updatedRow?.location || "").toString().trim();
        if (newLoc) setCurrentLocation(newLoc);
      }
    },
    [onItemsChange, setCurrentLocation], // ✅ no more `items` — stable identity
  );

  const deleteSelectedItems = useCallback(() => {
    if (selectedRowIds.length === 0) return;

    const updatedItems = items.filter(
      (item) => !selectedRowIds.includes(item.id),
    );

    const reindexedItems = updatedItems.map((item, index) => ({
      ...item,
      sino: index + 1,
    }));

    onItemsChange(reindexedItems);
    setSelectedRowIds([]);
  }, [items, selectedRowIds, onItemsChange]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.altKey && e.key === "a") {
        e.preventDefault();
        addItem();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [addItem]);

  const clearHoverTimeout = useCallback(() => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
  }, []);

  const showSidebarWithItem = useCallback(
    (item) => {
      clearHoverTimeout();
      const targetLoc = (item?.location || currentLocation || "")
        .trim()
        .toUpperCase();
      const currentLocNormalized = (currentLocation || "").trim().toUpperCase();

      if (targetLoc && targetLoc !== currentLocNormalized) {
        setCurrentLocation(item.location.trim()); // set the real value, compare normalized
      }
      setShowSidebar(true);
    },
    [setCurrentLocation, setShowSidebar, clearHoverTimeout, currentLocation],
  );

  const hideSidebarWithDelay = useCallback(() => {
    hoverTimeoutRef.current = setTimeout(() => {
      if (!isInteractingRef.current) {
        setShowSidebar(false);
        if (setFocusedProductCode) setFocusedProductCode(null);
      }
    }, 200);
  }, [setShowSidebar, setFocusedProductCode]);

  const handleCellFocus = useCallback(
    (item) => {
      isInteractingRef.current = true;
      showSidebarWithItem(item);
      // console.log(
      //   "[GenericInvoiceTable] handleCellFocus. Item code is:",
      //   item.code,
      // );
      if (setFocusedProductCode) {
        setFocusedProductCode(item.code ? item.code : null);
      }
    },
    [showSidebarWithItem, setFocusedProductCode],
  );

  const handleCellBlur = useCallback(() => {
    isInteractingRef.current = false;
    hideSidebarWithDelay();
  }, [hideSidebarWithDelay]);

  const selectCodeSuggestion = useCallback(
    async (rowId, selectedItem) => {
      const existingItem = itemsRef.current.find(
        (item) =>
          item.id !== rowId &&
          item.code &&
          item.code.toLowerCase() === selectedItem.Code.toLowerCase(),
      );

      if (existingItem) {
        const confirmed = window.confirm(
          `Item "${selectedItem.Code}" already exists.\n\nDo you want to continue and add this duplicate item?`,
        );

        if (!confirmed) {
          setShowSuggestions(false);
          setSelectedSuggestionIndex(-1);
          setActiveSuggestionRowId(null);
          return;
        }
      }

      const currentScreenCode = (config?.screenCode || "").toUpperCase();
      if (currentScreenCode.includes("PURCHASEINVOICE") && selectedItem.Code) {
        try {
          const purchaseCheckResp = await request({
            url: `${BASE_URL}/api/CpaysCount/${COMPANY_CODE}/ISPURCHASEITEM/${encodeURIComponent(selectedItem?.Code)}/-`,
            method: "GET",
          });
          const cnt = Number(purchaseCheckResp?.[0]?.CNT ?? 0);
          if (cnt > 0) {
            alert(
              `"${selectedItem.Code}" is a production item and cannot be added to Purchase Invoice.`,
            );
            setShowSuggestions(false);
            setSelectedSuggestionIndex(-1);
            setActiveSuggestionRowId(null);
            return;
          }
        } catch (err) {
          console.error("Failed to check purchase item validity:", err);
        }
      }

      const defaultUnit = selectedItem.Unit || "";

      const screensUseCost = [
        "PURCHASEINVOICE",
        "PURCHASE_ORDER",
        "SAMPLE_ISSUE",
        "STOCKTRANSFERIN",
        "PRODUCTION",
      ];
      const screenCode = config.screenCode
        ? config.screenCode.toUpperCase()
        : "";
      const useCost = screensUseCost.some((code) => screenCode.includes(code));
      const priceField = Object.values(config.columnFieldMap).includes(
        "unitCost",
      )
        ? "unitCost"
        : "unitPrice";

      const oldItem = itemsRef.current.find((item) => item.id === rowId);
      const codeHasChanged = oldItem?.code !== selectedItem.Code;

      const updatedItems = itemsRef.current.map((item) => {
        if (item.id === rowId) {
          const assignedUnit = codeHasChanged ? defaultUnit : item.unit;
          const finalPrice =
            assignedUnit === "FOC"
              ? 0
              : useCost
                ? selectedItem.Cost ||
                  selectedItem.unitCost ||
                  selectedItem.UnitCost ||
                  selectedItem.UNISTCOST ||
                  0
                : selectedItem.SelPrice || selectedItem.SELPRICE || 0;

          return {
            ...item,
            code: (selectedItem.Code || "").trim(),
            description: selectedItem.Description,
            unit: assignedUnit,
            itemCost: selectedItem.Cost || 0,
            dac:
              selectedItem.dac ??
              selectedItem.Dac ??
              item.dac ??
              item.DAC ??
              "0",
            [priceField]: finalPrice,
          };
        }
        return item;
      });

      onItemsChange(updatedItems);

      if (codeHasChanged) {
        setRowUnitOptions((prev) => {
          const newState = { ...prev };
          delete newState[rowId];
          rowUnitOptionsRef.current = newState;
          return newState;
        });

        unitsFetchedForRowsRef.current.delete(rowId);
      }

      setShowSuggestions(false);
      setSelectedSuggestionIndex(-1);
      setActiveSuggestionRowId(null);

      setFocusedCell({ rowId, field: "qty" });
      setFocusedRowId(rowId);

      setTimeout(() => {
        const qtyInput = document.querySelector(
          `[data-row-id="${rowId}"][data-field="qty"] input`,
        );
        if (qtyInput) {
          qtyInput.focus();
        }
      }, 100);
    },
    [onItemsChange, config.columnFieldMap, setCurrentLocation], // ✅ items removed
  );

  const getVisibleFields = useCallback(() => {
    return columnManagerColumns.map((col) => col.field);
  }, [columnManagerColumns]);

  const navigateToNextCell = useCallback(
    (currentRowId, currentField) => {
      const visibleFields = getVisibleFields();
      const currentFieldIndex = visibleFields.indexOf(currentField);
      const currentRowIndex = itemsRef.current.findIndex(
        (item) => item.id === currentRowId,
      );

      if (currentField === "amount" || currentField === "total") {
        if (!hideAddButton) {
          if (currentRowIndex < itemsRef.current.length - 1) {
            const nextRowId = itemsRef.current[currentRowIndex + 1].id;
            setFocusedCell({ rowId: nextRowId, field: "code" });
            setFocusedRowId(nextRowId);
            setTimeout(() => {
              const nextInput = document.querySelector(
                `[data-row-id="${nextRowId}"][data-field="code"] input`,
              );
              if (nextInput) nextInput.focus();
            }, 50);
          }
          return;
        }

        if (!validateCodeField()) {
          return;
        }

        const newRowId = Date.now();
        const newItem = newItemTemplate(
          newRowId,
          itemsRef.current.length + 1,
          currentLocation || defaultLocation,
        );

        onItemsChange([...itemsRef.current, newItem]);

        setTimeout(() => {
          setFocusedCell({ rowId: newRowId, field: "code" });
          setFocusedRowId(newRowId);

          const newInput = document.querySelector(
            `[data-row-id="${newRowId}"][data-field="code"] input`,
          );
          if (newInput) newInput.focus();
        }, 100);

        return;
      }

      if (currentFieldIndex < visibleFields.length - 1) {
        const nextField = visibleFields[currentFieldIndex + 1];
        setFocusedCell({ rowId: currentRowId, field: nextField });

        setTimeout(() => {
          const nextInput = document.querySelector(
            `[data-row-id="${currentRowId}"][data-field="${nextField}"] input, [data-row-id="${currentRowId}"][data-field="${nextField}"] .MuiSelect-select`,
          );
          if (nextInput) {
            nextInput.focus();
          }
        }, 50);
      } else {
        if (currentRowIndex === itemsRef.current.length - 1) {
          if (!validateCodeField()) {
            return;
          }

          if (!hideAddButton) return;

          const newRowId = Date.now();
          const newItem = newItemTemplate(
            newRowId,
            itemsRef.current.length + 1,
            defaultLocation,
          );

          onItemsChange([...itemsRef.current, newItem]);

          setTimeout(() => {
            setFocusedCell({ rowId: newRowId, field: "code" });
            setFocusedRowId(newRowId);

            const newInput = document.querySelector(
              `[data-row-id="${newRowId}"][data-field="code"] input`,
            );
            if (newInput) {
              newInput.focus();
            }
          }, 100);
        } else {
          const nextRowId = itemsRef.current[currentRowIndex + 1].id;
          setFocusedCell({ rowId: nextRowId, field: "code" });

          setTimeout(() => {
            const nextInput = document.querySelector(
              `[data-row-id="${nextRowId}"][data-field="code"] input`,
            );
            if (nextInput) {
              nextInput.focus();
            }
          }, 50);
        }
      }
    },
    [
      getVisibleFields,
      onItemsChange,
      defaultLocation,
      validateCodeField,
      newItemTemplate,
      hideAddButton,
      currentLocation,
    ], // ✅ items removed
  );

  const navigateWithArrowKeys = useCallback(
    (currentRowId, currentField, direction) => {
      const visibleFields = getVisibleFields();
      const currentFieldIndex = visibleFields.indexOf(currentField);
      const currentRowIndex = itemsRef.current.findIndex(
        (item) => item.id === currentRowId,
      );

      let targetRowIndex = currentRowIndex;
      let targetField = currentField;

      switch (direction) {
        case "up":
          if (currentRowIndex > 0) {
            targetRowIndex = currentRowIndex - 1;
          }
          break;
        case "down":
          if (currentRowIndex < itemsRef.current.length - 1) {
            targetRowIndex = currentRowIndex + 1;
          }
          break;
        case "left":
          if (currentFieldIndex > 0) {
            targetField = visibleFields[currentFieldIndex - 1];
          }
          break;
        case "right":
          if (currentFieldIndex < visibleFields.length - 1) {
            targetField = visibleFields[currentFieldIndex + 1];
          }
          break;
        default:
      }

      const targetRowId = itemsRef.current[targetRowIndex].id;

      if (targetRowId !== currentRowId || targetField !== currentField) {
        setFocusedCell({ rowId: targetRowId, field: targetField });
        setFocusedRowId(targetRowId);

        setTimeout(() => {
          const targetInput = document.querySelector(
            `[data-row-id="${targetRowId}"][data-field="${targetField}"] input, [data-row-id="${targetRowId}"][data-field="${targetField}"] .MuiSelect-select`,
          );
          if (targetInput) {
            targetInput.focus();
          }
        }, 50);
      }
    },
    [getVisibleFields, setFocusedCell, setFocusedRowId],
  );

  const updateItemWithTotalRecalculation = useCallback(
    (id, field, value) => {
      const updatedItems = itemsRef.current.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value };
          if (field === "total") {
            updatedItem._manualTotalEdit = true;
          }
          return updatedItem;
        }
        return item;
      });

      onItemsChange(updatedItems);
    },
    [onItemsChange],
  );

  const pendingStockCheckRef = useRef(null);

  const validateStock = useCallback(
    (item, requestedQty, availableStock, isBlur = false) => {
      // console.log("item", item)
      if (
        ![
          "SALESINVOICE",
          "SALESORDER",
          "PRODUCTION",
          "DELIVERYORDER",
          "LOCATIONTRANSFER",
          "SAMPLEISSUE",
          "BRANCHTRANSFER",
        ].includes(documentType)
      )
        return true;

      // Skip validation for service items (dac === "1")
      if (
        item.dac === "1" ||
        item.dac === true ||
        item.DAC === true ||
        itemPricing?.dac === true
      )
        return true;

      // Skip validation for inactive items
      if (String(item.isActive || "").toLowerCase() === "no") return true;

      // DORD transfer + SUNRISEGROUP: only block if stock is negative, skip user access checks
      if (
        documentData?.jv_num === "DORD" &&
        masterCompanyCode?.toUpperCase() === "SUNRISEGROUP"
      ) {
        if (requestedQty > availableStock && availableStock < 0) {
          isShowingStockAlertRef.current = true;
          alert(`Qty exceeded available qty (Available: ${availableStock})`);
          isShowingStockAlertRef.current = false;
          return false;
        }
        return true;
      }

      const currentLocation = locationOptions.find(
        (loc) => loc.value === item.location,
      );

      //  Prevent duplicate alerts
      if (isShowingStockAlertRef.current) return false;
      console.log("item", item);
      console.log("requestedQty", requestedQty);
      console.log("availableStock", availableStock);
      console.log("mode", mode);
      // console.log("item", item);
      console.log("originalQty", item.originalQty);

      if (requestedQty > availableStock) {
        let effectiveStock = availableStock;
        if (mode === "edit" || mode === "view") {
          console.log(mode);
          const originalQty = parseFloat(item.originalQty) || 0;
          console.log("Original Qty", originalQty);
          console.log("Available Stock", availableStock);
          console.log("Effective Stock", effectiveStock);
          effectiveStock = originalQty + availableStock;
        }
        if (requestedQty <= effectiveStock) return true;

        let isBlocked = true;

        if (currentLocation && currentLocation.locn === "MINUS") {
          isBlocked = false; // Bypass the user restriction for these locations
        } else if (documentType === "SALESINVOICE") {
          isBlocked = checkIfUserHasAccess("AM");
        } else if (documentType === "BRANCHTRANSFER") {
          isBlocked = checkIfUserHasAccess("AM");
        } else if (documentType === "SALESORDER") {
          isBlocked = checkIfUserHasAccess("AP");
        } else if (documentType === "DELIVERYORDER") {
          isBlocked = checkIfUserHasAccess("FZ");
        } else if (documentType === "PRODUCTION") {
          isBlocked = checkIfUserHasAccess("SX");
        } else if (documentType === "LOCATIONTRANSFER") {
          isBlocked = checkIfUserHasAccess("FH");
        }

        if (isBlocked) {
          isShowingStockAlertRef.current = true;

          const fallbackQty = effectiveStock > 0 ? effectiveStock : 0;

          // Immediately correct the invalid quantity
          if (item?.id) {
            lastValidatedQtyRef.current[item.id] = fallbackQty;

            onItemsChange(
              itemsRef.current.map((it) =>
                it.id === item.id ? { ...it, qty: fallbackQty } : it,
              ),
            );
          }

          setTimeout(() => {
            alert(`Qty exceeded available qty (Available: ${effectiveStock})`);
            isShowingStockAlertRef.current = false;
          }, 0);

          return false;
        } else if (isBlur) {
          const promptKey = `${item.code}|${item.location}|${requestedQty}|${effectiveStock}`;
          if (promptedStockKeyRef.current[item.id] === promptKey) return true; // already asked
          promptedStockKeyRef.current[item.id] = promptKey;

          isShowingStockAlertRef.current = true;
          setTimeout(() => {
            const confirmed = window.confirm(
              `Entered qty exceeds available qty (${effectiveStock}).\nDo you want to enter with minus qty?`,
            );
            isShowingStockAlertRef.current = false;
            if (confirmed && item?.id) {
              minusQtyApprovedRowsRef.current.add(item.id);
            } else if (item?.id) {
              const fallbackQty = effectiveStock > 0 ? effectiveStock : 0;
              lastValidatedQtyRef.current[item.id] = fallbackQty;
              onItemsChange(
                itemsRef.current.map((it) =>
                  it.id === item.id ? { ...it, qty: fallbackQty } : it,
                ),
              );
            }
          }, 0);
          return true;
        }
      }

      return true;
    },
    [documentType, locationOptions, mode, itemPricing, onItemsChange],
  );

  useEffect(() => {
    if (focusedRowId === null || currentStockInhand === null) return;
    if (
      ![
        "SALESINVOICE",
        "SALESORDER",
        "PRODUCTION",
        "DELIVERYORDER",
        "LOCATIONTRANSFER",
        "SAMPLEISSUE",
        "BRANCHTRANSFER",
      ].includes(documentType)
    )
      return;

    // Prevent re-entry while an alert/confirm is already open
    if (isShowingStockAlertRef.current) return;

    const focusedItem = items.find((it) => it.id === focusedRowId);

    //  Skip if qty hasn't been entered yet
    if (!focusedItem || !focusedItem.code) return;

    // Skip stock validation for inactive items
    if (String(focusedItem.isActive || "").toLowerCase() === "no") return;

    // DORD transfer + SUNRISEGROUP: only block if stock is negative, skip user access checks
    if (
      documentData?.jv_num === "DORD" &&
      masterCompanyCode?.toUpperCase() === "SUNRISEGROUP"
    ) {
      const stock = parseFloat(currentStockInhand) || 0;
      const qty = parseFloat(focusedItem.qty) || 0;
      if (qty > stock && stock < 0) {
        isShowingStockAlertRef.current = true;
        alert(`Qty exceeded available qty (Available: ${stock})`);
        isShowingStockAlertRef.current = false;
        const newQty = stock > 0 ? stock : 0;
        onItemsChange(
          items.map((it) =>
            it.id === focusedRowId ? { ...it, qty: newQty } : it,
          ),
        );
      }
      return;
    }

    const qty = parseFloat(focusedItem.qty) || 0;
    if (qty <= 0) return; //  Don't validate if qty not entered

    // Skip re-validation if this row was already approved for minus qty
    if (minusQtyApprovedRowsRef.current.has(focusedRowId)) return;

    const stock = parseFloat(currentStockInhand) || 0;

    let effectiveStock = stock;
    if (mode === "edit" || mode === "view") {
      const originalQty = parseFloat(focusedItem.originalQty) || 0;
      effectiveStock = originalQty + stock;
    }

    if (qty > effectiveStock) {
      const promptKey = `${focusedItem.code}|${focusedItem.location}|${qty}|${effectiveStock}`;
      if (promptedStockKeyRef.current[focusedRowId] === promptKey) return; // already prompted
      promptedStockKeyRef.current[focusedRowId] = promptKey;

      const currentLocation = locationOptions.find(
        (loc) => loc.value === focusedItem.location,
      );

      let isBlocked = true;
      if (currentLocation && currentLocation.locn === "MINUS") {
        isBlocked = false;
      } else if (documentType === "SALESINVOICE") {
        isBlocked = checkIfUserHasAccess("AM");
      } else if (documentType === "SALESORDER") {
        isBlocked = checkIfUserHasAccess("AP");
      } else if (documentType === "DELIVERYORDER") {
        isBlocked = checkIfUserHasAccess("FZ");
      } else if (documentType === "PRODUCTION") {
        isBlocked = checkIfUserHasAccess("SX");
      } else if (documentType === "LOCATIONTRANSFER") {
        isBlocked = checkIfUserHasAccess("FH");
      }

      const fallbackQty = effectiveStock > 0 ? effectiveStock : 0;
      const rollback = () => {
        lastValidatedQtyRef.current[focusedRowId] = fallbackQty;
        onItemsChange(
          itemsRef.current.map((it) =>
            it.id === focusedRowId ? { ...it, qty: fallbackQty } : it,
          ),
        );
      };

      isShowingStockAlertRef.current = true;
      if (isBlocked) {
        alert(`Qty exceeded available qty (Available: ${effectiveStock})`);
        isShowingStockAlertRef.current = false;
        rollback();
      } else {
        const confirmed = window.confirm(
          `Entered qty exceeds available qty (${effectiveStock}).\nDo you want to enter with minus qty?`,
        );
        isShowingStockAlertRef.current = false;
        if (confirmed) minusQtyApprovedRowsRef.current.add(focusedRowId);
        else rollback();
      }
    }

    pendingStockCheckRef.current = null;
  }, [currentStockInhand, mode, stockRecheckTrigger]);

  const updateItemWithFlagReset = useCallback(
    (id, field, value) => {
      if (field === "code" || field === "location") {
        pendingStockCheckRef.current = id;
        minusQtyApprovedRowsRef.current.delete(id);
        setStockRecheckTrigger((prev) => prev + 1);
      }

      const currentItem = itemsRef.current.find((item) => item.id === id);
      const codeIsChanging = field === "code" && currentItem?.code !== value;

      const priceField = Object.values(config.columnFieldMap).includes(
        "unitCost",
      )
        ? "unitCost"
        : "unitPrice";

      const updatedItems = itemsRef.current.map((item) => {
        if (item.id === id) {
          let newValue = value;

          if (
            (field === "unitPrice" || field === "unitCost") &&
            item.unit === "FOC"
          ) {
            newValue = 0;
          }

          const updatedItem = { ...item, [field]: newValue };

          if (
            field === "qty" ||
            field === "unitPrice" ||
            field === "unitCost" ||
            field === "Discount%" ||
            field === "DiscountAmount"
          ) {
            delete updatedItem._manualTotalEdit;
          }

          if (field === "unitPrice" || field === "unitCost") {
            const enteredPrice = Number(newValue) || 0;
            const costAvgVal = Number(itemPricing?.costAvg) || 0;
            if (
              enteredPrice > 0 &&
              costAvgVal > 0 &&
              enteredPrice < costAvgVal
            ) {
              updatedItem._belowCost = true;
            } else {
              delete updatedItem._belowCost;
            }
          }

          if (codeIsChanging) {
            updatedItem.unit = "";
          }

          return updatedItem;
        }
        return item;
      });
      onItemsChange(updatedItems);

      if (codeIsChanging) {
        setRowUnitOptions((prev) => {
          const newState = { ...prev };
          delete newState[id];
          rowUnitOptionsRef.current = newState;
          return newState;
        });

        unitsFetchedForRowsRef.current.delete(id);
      }

      if (field === "code" || field === "location") {
        const updatedRow = updatedItems.find((r) => r.id === id);
        const newLoc = (updatedRow?.location || "").toString().trim();
        if (newLoc) {
          setCurrentLocation(newLoc);
        }
      }
    },
    [onItemsChange, setCurrentLocation, itemPricing], // ✅ items removed
  );

  const renderEditableCell = useCallback(
    (params, field, type = "text") => {
      const item = itemsRef.current.find((item) => item.id === params.row.id);
      const rowId = params.row.id;
      const isCodeField = field === "code";
      const isAmountField = field === "amount";
      const isTotalField = field === "total";
      const isCalculatedField = isAmountField || isTotalField;

      const isVatField = field === "vatPercent" || field === "vatAmount";
      const isVatDisabled = isVatField && item?.vatEnabled === false;

      const isPriceField = field === "unitPrice" || field === "unitCost";
      const isPriceDisabled = isPriceField && item?.unit === "FOC";

      const isDisabled = isVatDisabled || isPriceDisabled;

      let displayValue = params.value || "";
      if (isVatDisabled) displayValue = "0";
      if (isPriceDisabled) displayValue = "0";
      if (isTotalField && item._manualTotalEdit)
        displayValue = item.total || "";

      // --- DESCRIPTION TEXTAREA ---
      if (field === "description") {
        const isEditingDesc =
          editingDescriptionCell?.rowId === rowId &&
          editingDescriptionCell?.field === field;

        if (isEditingDesc) {
          return (
            <div
              style={{
                width: "100%",
                height: "100%",
                padding: "3px 4px",
                boxSizing: "border-box",
              }}
              data-row-id={rowId}
              data-field={field}
            >
              <textarea
                defaultValue={displayValue}
                autoFocus
                style={{
                  width: "100%",
                  minHeight: "60px",
                  height: "100%",
                  resize: "vertical",
                  padding: "4px 8px",
                  fontSize: "0.875rem",
                  fontFamily: "inherit",
                  border: "2px solid #3b82f6",
                  borderRadius: "3px",
                  outline: "none",
                  boxSizing: "border-box",
                  lineHeight: "1.4",
                }}
                onInput={(e) => {
                  e.target.style.height = "auto";
                  e.target.style.height =
                    Math.max(e.target.scrollHeight, 60) + "px";
                }}
                onFocus={(e) => {
                  e.stopPropagation();
                  setFocusedRowId(rowId);
                  setFocusedCell({ rowId, field });
                  const ta = e.target;
                  ta.style.height = "auto";
                  ta.style.height = Math.max(ta.scrollHeight, 60) + "px";
                }}
                onChange={(e) => {
                  e.stopPropagation();
                }}
                onBlur={(e) => {
                  e.stopPropagation();
                  updateItemWithFlagReset(rowId, field, e.target.value);
                  setEditingDescriptionCell(null);
                  handleCellBlur();
                }}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === "Tab") {
                    e.preventDefault();
                    updateItemWithFlagReset(rowId, field, e.target.value);
                    setEditingDescriptionCell(null);
                    navigateToNextCell(rowId, field);
                  } else if (e.key === "Escape") {
                    e.preventDefault();
                    updateItemWithFlagReset(
                      rowId,
                      field,
                      descriptionOriginalValue,
                    );
                    setEditingDescriptionCell(null);
                    handleCellBlur();
                  }
                }}
              />
            </div>
          );
        }

        // Normal display mode for description — click to enter textarea edit
        return (
          <div
            style={{
              width: "100%",
              height: "100%",
              padding: "3px 4px",
              boxSizing: "border-box",
            }}
            data-row-id={rowId}
            data-field={field}
          >
            <InputBase
              value={displayValue}
              readOnly
              inputProps={{
                title: String(displayValue),
                style: {
                  textAlign: "left",
                  padding: "0 8px",
                  height: "100%",
                  fontSize: "0.875rem",
                  fontFamily: "inherit",
                  cursor: "text",
                },
              }}
              sx={{
                width: "100%",
                height: "100%",
                border: "1px solid #e2e5e9",
                borderRadius: "3px",
                backgroundColor: "#fff",
                "& .MuiInputBase-input": {
                  height: "100%",
                  boxSizing: "border-box",
                  padding: "0 7px",
                  fontSize: "0.875rem",
                  fontFamily: "inherit",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                },
              }}
              onClick={() => {
                setEditingDescriptionCell({ rowId, field });
                setDescriptionOriginalValue(displayValue);
                setFocusedRowId(rowId);
                setFocusedCell({ rowId, field });
              }}
              onFocus={(e) => {
                e.stopPropagation();
                setEditingDescriptionCell({ rowId, field });
                setDescriptionOriginalValue(displayValue);
                handleCellFocus(item);
                setFocusedRowId(rowId);
                setFocusedCell({ rowId, field });
              }}
            />
          </div>
        );
      }
      // --- END DESCRIPTION TEXTAREA ---

      const extraOnBlur = (rId, fName, val) => {
        // STOCK VALIDATION - Only for qty field
        if (fName === "qty" && currentStockInhand !== null) {
          if (String(item.isActive || "").toLowerCase() === "no") return;

          const qtyValue = parseFloat(val) || 0;
          const stockValue = parseFloat(currentStockInhand) || 0;
          if (lastValidatedQtyRef.current[rId] === qtyValue) return; // already checked this exact value
          lastValidatedQtyRef.current[rId] = qtyValue;
          if (qtyValue < 0) {
            updateItemWithFlagReset(rId, "qty", 0);
            return;
          }

          minusQtyApprovedRowsRef.current.delete(rId);

          if (qtyValue > 0 && qtyValue > stockValue) {
            const isValid = validateStock(item, qtyValue, stockValue, true);
            if (!isValid) {
              const fallbackQty = stockValue > 0 ? stockValue : 0;

              updateItemWithFlagReset(rId, "qty", fallbackQty);
              lastValidatedQtyRef.current[rId] = fallbackQty;
              return;
            }
          }
        }

        // PRICE VALIDATION
        const priceField = Object.values(config.columnFieldMap).includes(
          "unitCost",
        )
          ? "unitCost"
          : "unitPrice";

        if (
          (fName === priceField ||
            fName === "unitPrice" ||
            fName === "unitCost") &&
          (documentType === "SALESINVOICE" || documentType === "SALESORDER")
        ) {
          const enteredPrice = parseFloat(val);
          if (enteredPrice && enteredPrice > 0) {
            const blockPrice = Number(itemPricing?.blockPrice) || 0;
            const costAvg = Number(itemPricing?.costAvg) || 0;
            const constraints = [];
            if (checkIfUserHasAccess("DN")) constraints.push(blockPrice);
            if (checkIfUserHasAccess("MN")) constraints.push(costAvg);
            const minPrice =
              constraints.length > 0 ? Math.max(...constraints) : 0;
            if (minPrice > 0 && enteredPrice < minPrice) {
              // if (!isShowingBelowCostAlertRef.current) {
              //   isShowingBelowCostAlertRef.current = true;
              //   setTimeout(() => {
              //     alert(`Below cost`);
              //     isShowingBelowCostAlertRef.current = false;
              //   }, 0);
              // }
              return;
            }
          }
        }
      };

      return (
        <MemoizedEditableCell
          rowId={rowId}
          key={`${rowId}-${field}`}
          field={field}
          initialValue={displayValue}
          type={type}
          disabled={isDisabled}
          isCalculatedField={isCalculatedField}
          isCodeField={isCodeField}
          backgroundColor={isCalculatedField ? "#eff6ff" : "#fff"}
          onCommit={
            isCalculatedField
              ? updateItemWithTotalRecalculation
              : updateItemWithFlagReset
          }
          onFocusCell={(id) => {
            const currentItem = itemsRef.current.find((i) => i.id === id);
            handleCellFocus(currentItem);
            setFocusedRowId(id);
            setFocusedCell({ rowId: id, field });
          }}
          onBlurCell={handleCellBlur}
          onNavigate={navigateToNextCell}
          onNavigateArrow={navigateWithArrowKeys}
          onCodeChange={debouncedFetchSuggestions}
          onSelectSuggestion={selectCodeSuggestion}
          onSetSuggestionIndex={setSelectedSuggestionIndex}
          onSetShowSuggestions={setShowSuggestions}
          onSetActiveSuggestionRowId={setActiveSuggestionRowId}
          suggestionStateRef={suggestionStateRef}
          extraOnBlur={extraOnBlur}
        />
      );
    },
    [
      updateItemWithFlagReset,
      updateItemWithTotalRecalculation,
      handleCellFocus,
      handleCellBlur,
      debouncedFetchSuggestions,
      navigateToNextCell,
      navigateWithArrowKeys,
      selectCodeSuggestion,
      setSelectedSuggestionIndex,
      setShowSuggestions,
      setActiveSuggestionRowId,
      editingDescriptionCell,
      descriptionOriginalValue,
      setEditingDescriptionCell,
      setDescriptionOriginalValue,
      currentStockInhand,
      documentType,
      itemPricing,
    ],
  );

  // MODIFIED: renderSelectCell now handles lazy loading for unit field and caps lock input fixes
  const renderSelectCell = useCallback(
    (params, field, options) => {
      const item = itemsRef.current.find((item) => item.id === params.row.id);
      const rowId = params.row.id;
      const isUnitField = field === "unit";

      // Ensure current value is always available in options
      let validOptions = [...(options || [])];

      // Check if current value exists in options
      const isValidValue = validOptions.some(
        (opt) => opt.value === params.value,
      );

      // If current value is not in options, add it as a temporary option
      if (params.value && !isValidValue) {
        validOptions.push({ value: params.value, label: params.value });
      }

      const safeValue = params.value || "";

      if (isUnitField) {
        const autocompleteOptions = validOptions.map((opt) => opt.value);
        return (
          <div data-row-id={rowId} data-field={field}>
            <Autocomplete
              freeSolo
              size="small"
              options={autocompleteOptions}
              value={safeValue}
              openOnFocus={false}
              autoCapitalize="characters"
              onOpen={async () => {
                if (item?.code && !unitsFetchedForRowsRef.current.has(rowId)) {
                  await fetchUnitOptions(item.code, rowId, params.value);
                }
              }}
              // FIXED: Using standard change interception with safety fallback parameters
              onChange={(e, newValue) => {
                updateItem(rowId, field, (newValue || "")?.toUpperCase());
              }}
              // FIXED: Added checking conditions for 'input' mutation reasons to support clean Shift/Caps updates
              onInputChange={(e, newValue, reason) => {
                if (reason === "input" || reason === "clear") {
                  updateItem(rowId, field, (newValue || "")?.toUpperCase());
                }
              }}
              onBlur={() => {
                handleCellBlur();
              }}
              renderInput={(inputParams) => (
                <TextField
                  {...inputParams}
                  variant="standard"
                  onFocus={(e) => {
                    e.stopPropagation();
                    handleCellFocus(item);
                    setFocusedCell({ rowId, field });
                  }}
                  onKeyDown={(e) => {
                    // FIXED: Prevent native execution rules from dropping programmatic tracking modifiers
                    if (e.key === "Enter") {
                      e.preventDefault();
                      e.stopPropagation();
                      navigateToNextCell(rowId, field);
                    }
                  }}
                  sx={{
                    "& .MuiInputBase-root": {
                      fontSize: "0.875rem",
                      padding: "0 4px",
                    },
                    "& .MuiInputBase-input": {
                      padding: "2px 4px",
                    },
                    "& input": {
                      textTransform: "uppercase",
                    },
                  }}
                />
              )}
              sx={{
                "& .MuiAutocomplete-inputRoot": {
                  padding: "0 4px",
                  flexWrap: "nowrap",
                },
              }}
            />
          </div>
        );
      }

      return (
        <div data-row-id={rowId} data-field={field}>
          <FormControl size="small" fullWidth variant="standard">
            <Select
              value={safeValue}
              disabled={disabledFields.includes(field)}
              onChange={(e) => {
                e.stopPropagation();
                updateItem(params.row.id, field, e.target.value);
              }}
              onFocus={(e) => {
                e.stopPropagation();
                handleCellFocus(item);
                setFocusedCell({ rowId, field });
              }}
              onBlur={(e) => {
                e.stopPropagation();
                handleCellBlur();
              }}
              onKeyDown={(e) => {
                if (
                  ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(
                    e.key,
                  ) &&
                  !e.altKey
                ) {
                  const isDropdownOpen = document.querySelector(
                    ".MuiMenu-root, .MuiPopover-root",
                  );
                  if (!isDropdownOpen) {
                    e.preventDefault();
                    e.stopPropagation();

                    const direction = {
                      ArrowUp: "up",
                      ArrowDown: "down",
                      ArrowLeft: "left",
                      ArrowRight: "right",
                    }[e.key];

                    navigateWithArrowKeys(rowId, field, direction);
                    return;
                  }
                }

                if (e.key === "Enter") {
                  e.preventDefault();
                  navigateToNextCell(rowId, field);
                }
              }}
              disableUnderline
              sx={{
                border: "none",
                fontFamily: "inherit",
                position: "relative",
                fontSize: "0.875rem",
                opacity: disabledFields.includes(field) ? 1 : 1,
                backgroundColor: disabledFields.includes(field)
                  ? "#f3f4f6"
                  : "transparent",
                cursor: disabledFields.includes(field)
                  ? "not-allowed"
                  : "inherit",
                "& .MuiSelect-select": {
                  cursor: disabledFields.includes(field)
                    ? "not-allowed"
                    : "inherit",
                  color: disabledFields.includes(field) ? "#9ca3af" : "inherit",
                },

                "& .MuiDataGrid-cell": {
                  borderColor: "#e5e7eb",
                  padding: 0,
                  "&:focus, &:focus-within": { outline: "none" },
                  "&:focus-within": {
                    outline: "2px solid #3b82f6",
                    outlineOffset: "-1px",
                    backgroundColor: "#eff6ff",
                  },
                },
                "& .MuiDataGrid-columnHeaders": {
                  backgroundColor: "#f9fafb",
                  borderBottom: "1px solid #d1d5db",
                },

                "& .MuiDataGrid-columnHeader": {
                  fontWeight: 600,
                  color: "#374151",
                  backgroundColor: "#e5e7eb",
                  borderRight: "1px solid #e5e7eb",
                  "&:last-of-type": { borderRight: "none" },
                },
                "& .MuiDataGrid-columnSeparator": {
                  color: "#d1d5db",
                  visibility: "visible",
                },
                "& .MuiDataGrid-row:hover": { backgroundColor: "#f3f4f6" },
                "& .MuiDataGrid-row.Mui-selected, & .MuiDataGrid-row:focus-within":
                  {
                    outline: "none",
                  },
                "& .MuiDataGrid-row.Mui-selected": {
                  backgroundColor: "#dbeafe",
                  "&:hover": { backgroundColor: "#bfdbfe" },
                },
                "& .MuiDataGrid-row:nth-of-type(even)": {
                  backgroundColor: "#fafafa",
                },
              }}
            >
              {validOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </div>
      );
    },
    [
      updateItem,
      handleCellFocus,
      handleCellBlur,
      navigateToNextCell,
      navigateWithArrowKeys,
      fetchUnitOptions,
    ],
  );

  const renderVatToggle = useCallback(
    (params, field) => {
      const rowId = params.row.id;
      const isChecked = params.value !== false;

      // Check if VAT is applied at document level
      const isVatApplied = documentData?.vatStatus === "VAT Applied";

      const effectiveVatStatus = isVatApplied ? isChecked : false;

      return (
        <div
          data-row-id={rowId}
          data-field={field}
          className="flex items-center justify-center h-full"
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              // Only allow toggle if VAT is applied at document level
              if (isVatApplied) {
                updateItem(params.row.id, field, !isChecked);
              }
            }}
            onFocus={(e) => {
              e.stopPropagation();
              setFocusedCell({ rowId, field });
              setFocusedRowId(rowId);
            }}
            onKeyDown={(e) => {
              if (
                ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(
                  e.key,
                )
              ) {
                e.preventDefault();
                e.stopPropagation();

                const direction = {
                  ArrowUp: "up",
                  ArrowDown: "down",
                  ArrowLeft: "left",
                  ArrowRight: "right",
                }[e.key];

                navigateWithArrowKeys(rowId, field, direction);
                return;
              }

              if (e.key === "Enter") {
                e.preventDefault();
                navigateToNextCell(rowId, field);
              }
            }}
            disabled={!isVatApplied}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
              effectiveVatStatus
                ? "bg-blue-500 text-white"
                : "bg-gray-300 text-gray-700"
            } ${
              !isVatApplied ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
            }`}
            title={!isVatApplied ? "VAT must be applied at document level" : ""}
          >
            {effectiveVatStatus ? `${VATPERCENTAGE}%` : "0%"}{" "}
          </button>
        </div>
      );
    },
    [updateItem, navigateToNextCell, navigateWithArrowKeys, documentData],
  );

  const renderToggleCell = useCallback(
    (params, field, activeValue = "Yes", inactiveValue = "No") => {
      const rowId = params.row.id;
      const isActive = params.value === activeValue;

      return (
        <div
          data-row-id={rowId}
          data-field={field}
          className="flex items-center justify-center h-full"
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              updateItem(
                params.row.id,
                field,
                isActive ? inactiveValue : activeValue,
              );
            }}
            onFocus={(e) => {
              e.stopPropagation();
              setFocusedCell({ rowId, field });
              setFocusedRowId(rowId);
            }}
            onKeyDown={(e) => {
              if (
                ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(
                  e.key,
                )
              ) {
                e.preventDefault();
                e.stopPropagation();
                const direction = {
                  ArrowUp: "up",
                  ArrowDown: "down",
                  ArrowLeft: "left",
                  ArrowRight: "right",
                }[e.key];
                navigateWithArrowKeys(rowId, field, direction);
                return;
              }
              if (e.key === "Enter") {
                e.preventDefault();
                navigateToNextCell(rowId, field);
              }
            }}
            className={`w-7 h-7 flex items-center justify-center rounded text-sm font-bold transition-colors cursor-pointer ${
              isActive
                ? "bg-green-500 text-white hover:bg-green-600"
                : "bg-red-500 text-white hover:bg-red-600"
            }`}
            title={isActive ? "Click to deactivate" : "Click to activate"}
          >
            {isActive ? <Plus size={12} /> : <Minus size={12} />}
          </button>
        </div>
      );
    },
    [updateItem, navigateToNextCell, navigateWithArrowKeys],
  );

  const columns = useMemo(() => {
    const isBranchTransfer = documentData?.documentType === "BRANCHTRANSFER";
    const filteredColumns = columnManagerColumns.filter((col) => {
      if (
        !isBranchTransfer &&
        ["margin", "billedPrice", "billedAmount"].includes(col.field)
      ) {
        return false;
      }
      return true;
    });

    const baseColumns = filteredColumns.map((column) => {
      const field = column.field;

      if (field === "location") {
        return getBaseColumn(
          field,
          { [field]: column.width },
          {
            renderEditableCell,
            renderSelectCell,
            renderVatToggle,
            renderToggleCell,
          },
          locationOptions,
          undefined,
          documentData,
        );
      } else if (field === "unit") {
        return getBaseColumn(
          field,
          { [field]: column.width },
          {
            renderEditableCell,
            renderSelectCell: (params, field) =>
              renderSelectCell(
                params,
                field,
                rowUnitOptions[params.row.id] || [],
              ),
            renderVatToggle,
          },
          undefined,
          undefined,
          documentData,
        );
      } else if (field === "salesperson") {
        return getBaseColumn(
          field,
          { [field]: column.width },
          {
            renderEditableCell,
            renderSelectCell: (params, field) =>
              renderSelectCell(params, field, salesmanOptions || []),
            renderVatToggle,
          },
          undefined,
          undefined,
          documentData,
        );
      } else {
        return getBaseColumn(
          field,
          { [field]: column.width },
          {
            renderEditableCell,
            renderSelectCell,
            renderVatToggle,
            renderToggleCell,
          },
          undefined,
          undefined,
          documentData,
        );
      }
    });

    return baseColumns;
  }, [
    columnManagerColumns,
    renderEditableCell,
    renderSelectCell,
    renderVatToggle,
    locationOptions,
    rowUnitOptions,
    getBaseColumn,
    salesmanOptions,
    disabledFields,
  ]);

  useEffect(() => {
    return () => {
      clearHoverTimeout();
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
      currentRequestRef.current = null;
    };
  }, [clearHoverTimeout]);

  const totalOtherCost = useMemo(() => {
    if (!otherCosts || otherCosts.length === 0) return "0";
    const total = otherCosts
      .filter(
        (oc) =>
          oc.drAcc &&
          oc.crAcc &&
          oc.drAcc.toString().trim() !== "" &&
          oc.crAcc.toString().trim() !== "",
      )
      .reduce((s, oc) => s + (Number(oc.total) || Number(oc.amount) || 0), 0);

    return Number.isInteger(total) ? String(total) : total.toFixed(2);
  }, [otherCosts]);

  return (
    <div
      ref={tableRef}
      className="lg:w-[calc(100vw-6vw)] w-dvw overflow-x-auto lg:px-10"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "F2" && focusedRowId !== null) {
          e.preventDefault();
          openProductModal(focusedRowId);
        }
      }}
    >
      <div className="bg-gray-50 shadow w-full h-full overflow-x-auto rounded-lg border ">
        <div className="max-h-[500px] overflow-y-auto overflow-x-auto ">
          <DataGrid
            rows={calculatedItems}
            columns={columns}
            checkboxSelection
            onRowSelectionModelChange={(newSelection) => {
              setSelectedRowIds(newSelection);
            }}
            rowSelectionModel={selectedRowIds}
            onColumnResize={handleColumnResize}
            columnVisibilityModel={columnVisibilityModel}
            onColumnVisibilityModelChange={handleVisibilityChange}
            hideFooter
            disableRowSelectionOnClick
            columnHeaderHeight={45}
            disableSelectionOnClick
            rowHeight={40}
            headerHeight={38}
            disableColumnMenu
            disableVirtualization={false}
            disableExtendRowFullWidth={true}
            getRowClassName={(params) => {
              if (params.row._belowCost) return "row-below-cost";
              return "";
            }}
            componentsProps={{
              row: {
                onKeyDown: (e) => {
                  if (
                    [
                      "ArrowUp",
                      "ArrowDown",
                      "ArrowLeft",
                      "ArrowRight",
                    ].includes(e.key)
                  ) {
                    e.stopPropagation();
                  }
                },
              },
            }}
            onRowClick={(params) => {
              setFocusedRowId(params.row.id);
            }}
            onCellClick={(params) => {
              setFocusedRowId(params.row.id);
            }}
            sx={{
              border: "none",
              fontFamily: "inherit",
              position: "relative",
              fontSize: "0.875rem",
              // height: 500,
              "& .MuiDataGrid-cell": {
                borderColor: "#e5e7eb",
                padding: 0,
                "&:focus, &:focus-within": {
                  outline: "none",
                  backgroundColor: "inherit",
                },
              },
              "& .MuiDataGrid-columnHeaders": {
                backgroundColor: "#f9fafb",
                borderBottom: "1px solid #d1d5db",
              },
              "& .MuiDataGrid-columnHeader": {
                fontWeight: 600,
                color: "#374151",
                backgroundColor: "#e5e7eb",
                borderRight: "1px solid #e5e7eb",
                "&:last-of-type": {
                  borderRight: "none",
                },
              },
              "& .MuiDataGrid-columnSeparator": {
                color: "#d1d5db",
                visibility: "visible",
              },
              "& .MuiDataGrid-row:hover": {
                backgroundColor: "#f3f4f6",
              },
              "& .MuiDataGrid-row.Mui-selected, & .MuiDataGrid-row:focus-within":
                {
                  outline: "2px solid #3b82f6",
                  outlineOffset: "-1px",
                },
              "& .MuiDataGrid-row.Mui-selected": {
                backgroundColor: "inherit",
              },
              "& .MuiDataGrid-row:nth-of-type(even)": {
                backgroundColor: "#fafafa",
              },
              "& .MuiDataGrid-row.row-below-cost": {
                backgroundColor: "#fee2e2",
                "&:hover": {
                  backgroundColor: "#fecaca",
                },
              },
            }}
          />
        </div>
        {showSuggestions && activeSuggestionRowId && hideAddButton && (
          <InvoiceSuggestionList
            suggestions={suggestions}
            selectCodeSuggestion={selectCodeSuggestion}
            selectedSuggestionIndex={selectedSuggestionIndex}
            setSelectedSuggestionIndex={setSelectedSuggestionIndex}
            activeSuggestionRowId={activeSuggestionRowId}
            showSuggestions={showSuggestions}
            loading={loading}
            onLoadMore={loadMoreSuggestions}
            hasMoreSuggestions={hasMoreSuggestions}
            isFetchingMore={isFetchingMore}
            currentQuery={currentSearchQuery}
          />
        )}

        <div className="p-2 border-t bg-gray-50 text-right rounded-b flex items-center justify-between ">
          <div className="flex items-center justify-start gap-2">
            {selectedRowIds?.length > 0 && (
              <button
                onClick={deleteSelectedItems}
                disabled={selectedRowIds?.length === 0}
                className={`inline-flex items-center px-2 py-2 text-white rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed ${
                  selectedRowIds?.length > 0
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-red-300"
                }`}
              >
                <Trash className="w-4 h-4 mr-2 lg:flex hidden" />
                Delete
              </button>
            )}

            {selectedRowIds?.length === 1 && (
              <button
                onClick={insertRowAbove}
                className="inline-flex items-center px-2 py-2 bg-indigo-500 text-white rounded-lg text-sm hover:bg-indigo-600"
              >
                <VscInsert className="w-4 h-4 mr-2 lg:flex hidden" />
                Insert Row
              </button>
            )}
            {showOtherCostButton && (
              <button
                onClick={onShowOtherCost}
                className="inline-flex items-center px-2 py-2 bg-amber-500 text-white rounded-lg text-sm hover:bg-amber-600"
              >
                {isOtherCostVisible ? (
                  <>
                    <EyeOff className="w-4 h-4 mr-2 lg:flex hidden" />
                    Hide Other Cost{" "}
                    <span className="ml-2">({totalOtherCost})</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4 mr-2 lg:flex hidden" />
                    Show Other Cost{" "}
                    <span className="ml-2">({totalOtherCost})</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex items-center lg:gap-2 gap-1">
            <button
              onClick={openProductModal}
              className="lg:hidden inline-flex items-center px-2 py-2 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-700"
            >
              Stocks
            </button>
            <button
              onClick={() => setShowColumnManager(true)}
              className="inline-flex items-center px-2 py-2 bg-gray-600 text-white rounded-lg text-sm hover:bg-gray-700"
            >
              <Settings className="w-4 h-4 mr-2 lg:flex hidden" />
              Columns
            </button>
            {hideAddButton && (
              <button
                onClick={addItem}
                className="inline-flex items-center px-2 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
              >
                <Plus className="w-4 h-4 mr-2 lg:flex hidden" />
                Add Row{" "}
                <span className="lg:flex hidden text-xs text-gray-300 ml-1 font-normal">
                  (Alt+A)
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      <ColumnManagingModal
        showColumnManager={showColumnManager}
        setShowColumnManager={setShowColumnManager}
        columnVisibilityModel={columnVisibilityModel}
        columnsOrder={columnsOrder}
        handleDragEnd={handleDragEnd}
        handleDragStart={handleDragStart}
        handleDragOver={handleDragOver}
        handleDragLeave={handleDragLeave}
        handleDrop={handleDrop}
        isDragging={isDragging}
        dragOverIndex={dragOverIndex}
        draggedColumn={draggedColumn}
        toggleColumnVisibility={toggleColumnVisibility}
        resetColumnOrder={resetColumnOrder}
        getColumnDisplayName={getColumnDisplayName}
        moveColumn={moveColumn}
      />

      {hideAddButton && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={"Products List"}
          size="xxl"
          header={true}
        >
          <div className="product-modal-container">
            <ProductListing
              modalSuggestions={modalSuggestions}
              handleProductSelect={(product) => {
                // console.log("Selected product in modal:", product);
                if (focusedRowId) {
                  selectCodeSuggestion(focusedRowId, product);
                  setIsModalOpen(false);
                }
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
              onRefresh={() => {
                const currentRow = items.find((r) => r.id === focusedRowId);
                const rowLocation = currentRow?.location || defaultLocation;
                fetchProductDataForModal(
                  modalSearchQuery,
                  searchBy,
                  rowLocation,
                  modalPageNumber,
                  modalPageSize,
                );
              }}
            />
          </div>
        </Modal>
      )}

      {/* ReuseSidebar for detailed analytics / transactions */}
      {sidebarOpen && (
        <ReuseSidebar
          isOpen={sidebarOpen}
          onClose={() => {
            setSidebarOpen(false);
            setActiveComponent(null);
            setSelectedProductForSidebar(null);
          }}
          title={
            activeComponent?.fullLabel || activeComponent?.label || "Details"
          }
          button={activeComponent?.button || ""}
          selectedProduct={selectedProductForSidebar}
          width={1000}
        >
          {renderSidebarContent()}
        </ReuseSidebar>
      )}
    </div>
  );
};

export default GenericInvoiceTable;
