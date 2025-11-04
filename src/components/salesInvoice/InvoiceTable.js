import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { DataGrid } from "@mui/x-data-grid";
import { Plus, Trash, Settings, Check, X } from "lucide-react";
import { FormControl, MenuItem, Select } from "@mui/material";
import { VscInsert } from "react-icons/vsc";
import {
  columnFieldMap,
  defaultColumnsOrder,
  getBaseColumn,
} from "./InvoiceColoumn";
import ColumnManagingModal from "./ColumnManagingModal";
import ProductsModal from "./ProductsModal";
import Modal from "./CommonModal";
import useApi from "../../hooks/useApi";
import useColumnManager from "../../hooks/useColumnManager";
import InvoiceSuggestionList from "./InvoiceSuggestionList";

const InvoiceTable = ({
  items,
  onItemsChange,
  setShowSidebar,
  setItemInfo,
  setCurrentLocation,
  extraFields = [],
  invoiceData,
  calculateRowValues,
  getVatPercent,
  initialRowUnitOptions,
  documentType,
}) => {
  const COMPANY_CODE = localStorage.getItem("companyCode");
  const DEPARTMENT =
    localStorage.getItem("currentSelectedDepartment") || "MAIN";
  let API_PATHS = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : "-";
  const BASE_URL = API_PATHS[0].API_CONFIG || "https://cubixweberp.com:213";

  const hoverTimeoutRef = useRef(null);
  const isInteractingRef = useRef(false);
  const [selectedRowIds, setSelectedRowIds] = useState([]);

  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
  const [activeSuggestionRowId, setActiveSuggestionRowId] = useState(null);

  // Debouncing and caching
  const debounceTimeoutRef = useRef(null);
  const suggestionCacheRef = useRef(new Map());
  const currentRequestRef = useRef(null);

  const [locationOptions, setLocationOptions] = useState([]);
  // const [unitOptions, setUnitOptions] = useState([]);
  const [rowUnitOptions, setRowUnitOptions] = useState({});
  const [focusedRowId, setFocusedRowId] = useState(null);
  const [focusedCell, setFocusedCell] = useState({ rowId: null, field: null });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalSuggestions, setModalSuggestions] = useState([]);
  const [searchBy, setSearchBy] = useState("UNIVERSAL");

  const { request, loading } = useApi();

  // Validation helper function
  const validateRequiredFields = useCallback(() => {
    // Define required fields to validate
    const requiredFields = [
      "code",
      "description",
      "location",
      "unit",
      "qty",
      "unitPrice",
    ];

    // Check each item for missing required fields
    for (let i = 0; i < items.length; i++) {
      const item = items[i];

      for (let field of requiredFields) {
        const value = item[field];

        // Check if field is empty, null, undefined, or zero (for numeric fields)
        const isEmpty =
          !value ||
          (typeof value === "string" && value.trim() === "") ||
          (field === "qty" && (value === 0 || value === "0")) ||
          (field === "unitPrice" && (value === 0 || value === "0"));

        if (isEmpty) {
          // Create user-friendly field names
          const fieldDisplayNames = {
            code: "Code",
            description: "Description",
            location: "Location",
            unit: "Unit",
            qty: "Quantity",
            unitPrice: "Unit Price",
          };

          alert(
            `Please fill in the ${fieldDisplayNames[field]} field for row ${
              i + 1
            } before adding a new row.`
          );

          // Focus on the empty field
          setTimeout(() => {
            const fieldInput = document.querySelector(
              `[data-row-id="${item.id}"][data-field="${field}"] input, [data-row-id="${item.id}"][data-field="${field}"] .MuiSelect-select`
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
  }, [items]);

  // Calculate mapped fields and default column percentages
  const allFields = useMemo(
    () => [...defaultColumnsOrder, ...extraFields],
    [extraFields]
  );

  const mappedFields = useMemo(
    () => allFields.map((label) => columnFieldMap[label] || label),
    [allFields]
  );

  const defaultColumnPercents = useMemo(
    () => ({
      sino: 5,
      code: 10,
      description: 20,
      location: 10,
      unit: 8,
      qty: 8,
      unitPrice: 8,
      "Discount%": 8,
      actions: 5,
    }),
    []
  );

  // Function to generate columns from data
  const generateColumnsFunction = useCallback(
    (data) => {
      return mappedFields.map((field) => ({ field }));
    },
    [mappedFields]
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
    screenCode: "SALESINVOICE",
    baseUrl: BASE_URL,
    companyCode: COMPANY_CODE,
    defaultColumnPercents,
    defaultColumnsOrder: mappedFields,
    generateColumnsFunction,
    request,
  });

  // Validation helper function
  const validateCodeField = useCallback(() => {
    // Check if there are any items with empty code field
    const emptyCodeItems = items.filter(
      (item) => !item.code || item.code.trim() === ""
    );

    if (emptyCodeItems.length > 0) {
      alert(
        "Please fill in the code field for all existing items before adding a new row."
      );

      // Focus on the first empty code field
      const firstEmptyItem = emptyCodeItems[0];
      setTimeout(() => {
        const codeInput = document.querySelector(
          `[data-row-id="${firstEmptyItem.id}"][data-field="code"] input`
        );
        if (codeInput) {
          codeInput.focus();
        }
      }, 100);

      return false;
    }
    return true;
  }, [items]);

  useEffect(() => {
    if (
      initialRowUnitOptions &&
      Object.keys(initialRowUnitOptions).length > 0
    ) {
      setRowUnitOptions(initialRowUnitOptions);
    }
  }, [initialRowUnitOptions]);

  const fetchProductData = async (
    query = "",
    searchByValue = searchBy,
    location = "A"
  ) => {
    const formattedQuery = query.replace(/\//g, "%2F");
    try {
      const url = `${BASE_URL}/api/CRMStockList/${COMPANY_CODE}/${searchByValue}/${formattedQuery}/${location}/-`;
      const response = await request({
        url: url,
        method: "GET",
        timeout: 5000,
      });
      return response || [];
    } catch (err) {
      console.error("Failed to fetch product data", err);
      return [];
    }
  };

  // Optimized debounced fetch with caching and request cancellation
  const debouncedFetchSuggestions = useCallback(
    async (query, rowId) => {
      // Clear previous debounce timeout
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }

      if (!query || query.length < 1) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }

      // Check cache first
      const cacheKey = `${query.toLowerCase()}`;
      if (suggestionCacheRef.current.has(cacheKey)) {
        const cachedData = suggestionCacheRef.current.get(cacheKey);
        setSuggestions(cachedData);
        setShowSuggestions(true);
        setActiveSuggestionRowId(rowId);
        setSelectedSuggestionIndex(-1);
        return;
      }

      // Debounce the API call
      debounceTimeoutRef.current = setTimeout(async () => {
        try {
          const requestId = Date.now();
          currentRequestRef.current = requestId;

          const data = await fetchProductData(query);

          // Check if this request is still the latest one
          if (currentRequestRef.current === requestId) {
            // Cache the result
            suggestionCacheRef.current.set(cacheKey, data);

            // Limit cache size (keep last 50 entries)
            if (suggestionCacheRef.current.size > 50) {
              const firstKey = suggestionCacheRef.current.keys().next().value;
              suggestionCacheRef.current.delete(firstKey);
            }

            setSuggestions(data);
            setShowSuggestions(true);
            setActiveSuggestionRowId(rowId);
            setSelectedSuggestionIndex(-1);
          }
        } catch (error) {
          console.error("Error fetching suggestions:", error);
          setSuggestions([]);
          setShowSuggestions(false);
        }
      }, 500); // 500ms debounce
    },
    [searchBy, fetchProductData]
  );

  const openProductModal = async (rowId, query = "-") => {
    const data = await fetchProductData(query, searchBy);
    setModalSuggestions(data);
    setIsModalOpen(true);
    setShowSidebar(false);
  };

  const handleModalSearchQueryChange = async (query = "-") => {
    const data = await fetchProductData(query);
    setModalSuggestions(data);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Only handle F2 if we're in the invoice table context and modal is NOT open
      if (e.key === "F2" && focusedRowId !== null && !isModalOpen) {
        // Check if we're in the table area and not in the product modal
        const isInTable =
          e.target.closest(".MuiDataGrid-root") ||
          document.querySelector(".MuiDataGrid-root:focus-within") ||
          document.activeElement?.closest(".MuiDataGrid-root");

        // Make sure we're not inside a modal
        const isInModal =
          e.target.closest(".modal-container") ||
          document.querySelector('[role="dialog"]') ||
          document.querySelector(".MuiModal-root");

        if (isInTable && !isInModal) {
          e.preventDefault();
          e.stopPropagation();
          openProductModal(focusedRowId);
        }
      }
    };

    // Add listener to document but with more specific conditions
    document.addEventListener("keydown", handleKeyDown, { capture: true });

    return () => {
      document.removeEventListener("keydown", handleKeyDown, { capture: true });
    };
  }, [focusedRowId, isModalOpen]);

  const calculatedItems = items?.map((item) =>
    calculateRowValues(item, invoiceData)
  );

  const fetchUnitOptions = async (productCode) => {
    const safeProductCode = encodeURIComponent(productCode);
    const url = `${BASE_URL}/api/CpaysCount/${COMPANY_CODE}/UNITS/${safeProductCode}/-`;
    try {
      const res = await fetch(url);
      const data = await res.json();
      // Map to { value, label }
      console.log("Fetched unit options:", data);
      return data.map((u) => ({ value: u.Unit, label: u.Unit }));
    } catch (err) {
      return [];
    }
  };

  useEffect(() => {
    const mapLocationApiResponse = (apiResponse) =>
      apiResponse.map((loc) => ({
        value: loc.loc_code.trim(),
        label: loc.DESC.trim(),
      }));

    const fetchLocations = async () => {
      const userId = localStorage.getItem("userid");
      const userRights = localStorage.getItem("user_rights");
      let url = `${BASE_URL}/api/CpaysCount/${COMPANY_CODE}/LOCATONLIST_ALL/${DEPARTMENT}/-`;
      if (userRights && userId) {
        url = `${BASE_URL}/api/CpaysCount/${COMPANY_CODE}/LOCATONLIST_USER/${userId}/-`;
      }
      try {
        const res = await fetch(url);
        const data = await res.json();
        setLocationOptions(mapLocationApiResponse(data));
      } catch (err) {
        setLocationOptions([]);
      }
    };

    fetchLocations();
  }, []);

  useEffect(() => {
    if (locationOptions.length > 0) {
      const updatedItems = items.map((item) => {
        let newItem = { ...item };

        // default location
        if (!newItem.location && locationOptions.length > 0) {
          newItem.location = locationOptions[0].value;
        }

        return newItem;
      });

      if (JSON.stringify(updatedItems) !== JSON.stringify(items)) {
        onItemsChange(updatedItems);
      }
    }
  }, [locationOptions, items, onItemsChange]);

  const defaultLocation =
    locationOptions.length > 0 ? locationOptions[0].value : "";
  // const defaultUnit =
  //   rowUnitOptions[focusedRowId]?.length > 0
  //     ? rowUnitOptions[focusedRowId][0].value
  //     : "";
  // console.log("Default unit for focused row:", defaultUnit);

  const insertRowAbove = () => {
    // Validate before inserting new item
    if (!validateCodeField()) {
      return;
    }

    if (selectedRowIds.length === 1) {
      const selectedId = selectedRowIds[0];
      const index = items.findIndex((item) => item.id === selectedId);

      // Generate new row ID
      const newRowId = Date.now();

      const newItem = {
        id: newRowId,
        sino: index + 1,
        code: "",
        description: "",
        location: defaultLocation,
        unit: "",
        qty: 0,
        unitPrice: 0,
        discount: 0,
        isIncluded: true,
      };

      // Insert at current index (above selected row)
      const newItems = [...items];
      newItems.splice(index, 0, newItem);

      // Update sino numbers to maintain sequence
      const reindexedItems = newItems.map((item, idx) => ({
        ...item,
        sino: idx + 1,
      }));

      onItemsChange(reindexedItems);

      // Auto-focus the code field of the new row
      setTimeout(() => {
        setFocusedCell({ rowId: newRowId, field: "code" });
        setFocusedRowId(newRowId);

        const newInput = document.querySelector(
          `[data-row-id="${newRowId}"][data-field="code"] input`
        );
        if (newInput) {
          newInput.focus();
        }
      }, 100);
    }
  };

  const addItem = useCallback(() => {
    // Validate before adding new item
    if (!validateCodeField()) {
      return;
    }

    // Generate new row ID
    const newRowId = Date.now();

    const newItem = {
      id: newRowId,
      sino: items.length + 1,
      code: "",
      description: "",
      location: defaultLocation,
      unit: "",
      qty: 0,
      unitPrice: 0,
      discount: 0,
      isIncluded: true,
    };

    onItemsChange([...items, newItem]);

    // Auto-focus the code field of the new row
    setTimeout(() => {
      setFocusedCell({ rowId: newRowId, field: "code" });
      setFocusedRowId(newRowId);

      const newInput = document.querySelector(
        `[data-row-id="${newRowId}"][data-field="code"] input`
      );
      if (newInput) {
        newInput.focus();
      }
    }, 100);
  }, [items, onItemsChange, locationOptions, validateCodeField]);

  const updateItem = useCallback(
    (id, field, value) => {
      const updatedItems = items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      );
      onItemsChange(updatedItems);
    },
    [items, onItemsChange]
  );

  const deleteSelectedItems = useCallback(() => {
    if (selectedRowIds.length === 0) return;

    // Filter out the selected items
    const updatedItems = items.filter(
      (item) => !selectedRowIds.includes(item.id)
    );

    // Update sino numbers to maintain sequence
    const reindexedItems = updatedItems.map((item, index) => ({
      ...item,
      sino: index + 1,
    }));

    // Update the items and clear selection
    onItemsChange(reindexedItems);
    setSelectedRowIds([]);
  }, [items, selectedRowIds, onItemsChange]);

  // Clear any pending timeouts
  const clearHoverTimeout = useCallback(() => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
  }, []);

  const showSidebarWithItem = useCallback(
    (item) => {
      clearHoverTimeout();
      setCurrentLocation(item.location);

      if (item.code || item.description) {
        setItemInfo({
          qtyInhand: 20,
          cashPrice: 300,
          pDoQty: 5,
          costAvg: 120,
          lSalesprice: 20,
          lpCost: 600,
          lCSalesprice: 400,
          pSoQty: 20,
          pPoQty: 800,
        });
      } else {
        setItemInfo({
          qtyInhand: 0,
          cashPrice: "0.00",
          pDoQty: 0,
          costAvg: "0.00",
          lSalesprice: "0.00",
          lpCost: "0.00",
          lCSalesprice: "0.00",
          pSoQty: 0,
          pPoQty: 0,
        });
      }
      setShowSidebar(true);
    },
    [setCurrentLocation, setItemInfo, setShowSidebar, clearHoverTimeout]
  );

  const hideSidebarWithDelay = useCallback(() => {
    if (!isInteractingRef.current) {
      hoverTimeoutRef.current = setTimeout(() => {
        setShowSidebar(false);
      }, 200);
    }
  }, [setShowSidebar]);

  const handleCellFocus = useCallback(
    (item) => {
      isInteractingRef.current = true;
      showSidebarWithItem(item);
    },
    [showSidebarWithItem]
  );

  const handleCellBlur = useCallback(() => {
    isInteractingRef.current = false;
    hideSidebarWithDelay();
  }, [hideSidebarWithDelay]);

  const selectCodeSuggestion = useCallback(
    async (rowId, selectedItem) => {
      console.log("Selected item from suggestions", selectedItem);

      // Check for duplicates (excluding the current row being edited)
      const existingItem = items.find(
        (item) =>
          item.id !== rowId &&
          item.code &&
          item.code.toLowerCase() === selectedItem.Code.toLowerCase()
      );

      // If duplicate found, show confirmation dialog
      if (existingItem) {
        const confirmed = window.confirm(
          `Item "${selectedItem.Code}" already exists in the invoice.\n\nDo you want to continue and add this duplicate item?`
        );

        if (!confirmed) {
          // User chose not to add duplicate - just hide suggestions
          setShowSuggestions(false);
          setSelectedSuggestionIndex(-1);
          setActiveSuggestionRowId(null);
          return;
        }
      }
      // Fetch unit options for this product code
      const units = await fetchUnitOptions(selectedItem.Code);
      // console.log("Fetched units for selected item:", units);
      // Set unit options for this row
      setRowUnitOptions((prev) => ({ ...prev, [rowId]: units }));
      // console.log("Fetched units for selected item:", rowUnitOptions);
      // Set the first unit as default
      const firstUnit = units.length > 0 ? units[0].value : "";
      // console.log("First unit for selected item:", firstUnit);
      // Proceed with adding the item ( no duplicate or user confirmed)
      const updatedItems = items.map((item) =>
        item.id === rowId
          ? {
              ...item,
              code: selectedItem.Code,
              description: selectedItem.Description,
              unit: firstUnit || selectedItem.Unit,
              UnitPrice: selectedItem.Cost || 0,
            }
          : item
      );
      console.log("Updated items after selecting suggestion:", updatedItems);

      onItemsChange(updatedItems);

      setShowSuggestions(false);
      setSelectedSuggestionIndex(-1);
      setActiveSuggestionRowId(null);

      setFocusedCell({ rowId, field: "qty" });
      setFocusedRowId(rowId);

      setTimeout(() => {
        const qtyInput = document.querySelector(
          `[data-row-id="${rowId}"][data-field="qty"] input`
        );
        if (qtyInput) {
          qtyInput.focus();
        }
      }, 100);
    },
    [items, onItemsChange]
  );

  // Navigation helpers - moved before the render functions that use them
  const getVisibleFields = useCallback(() => {
    return columnManagerColumns.map((col) => col.field);
  }, [columnManagerColumns]);

  const navigateToNextCell = useCallback(
    (currentRowId, currentField) => {
      const visibleFields = getVisibleFields();
      const currentFieldIndex = visibleFields.indexOf(currentField);
      const currentRowIndex = items.findIndex(
        (item) => item.id === currentRowId
      );

      // Special case: if current field is "amount", validate before adding new row
      if (currentField === "amount") {
        // Validate before creating new row
        if (!validateCodeField()) {
          return;
        }
        const newRowId = Date.now();
        const newItem = {
          id: newRowId,
          sino: items.length + 1,
          code: "",
          description: "",
          location: defaultLocation,
          unit: "",
          qty: 0,
          unitPrice: 0,
          discount: 0,
          isIncluded: true,
        };

        // Add the new item
        onItemsChange([...items, newItem]);

        // Focus "code" field of new row after it's added
        setTimeout(() => {
          setFocusedCell({ rowId: newRowId, field: "code" });
          setFocusedRowId(newRowId);

          const newInput = document.querySelector(
            `[data-row-id="${newRowId}"][data-field="code"] input`
          );
          if (newInput) {
            newInput.focus();
          }
        }, 100);
        return;
      }

      // For all other fields, move to next field in same row
      if (currentFieldIndex < visibleFields.length - 1) {
        const nextField = visibleFields[currentFieldIndex + 1];
        setFocusedCell({ rowId: currentRowId, field: nextField });

        // Focus the next input element
        setTimeout(() => {
          const nextInput = document.querySelector(
            `[data-row-id="${currentRowId}"][data-field="${nextField}"] input, [data-row-id="${currentRowId}"][data-field="${nextField}"] .MuiSelect-select`
          );
          if (nextInput) {
            nextInput.focus();
          }
        }, 50);
      } else {
        // If we're on the last visible field (and it's not amount), move to next row or add new row
        if (currentRowIndex === items.length - 1) {
          // We're on the last row - validate before adding new row
          if (!validateCodeField()) {
            return;
          }

          const newRowId = Date.now();
          const newItem = {
            id: newRowId,
            sino: items.length + 1,
            code: "",
            description: "",
            location: defaultLocation,
            unit: "",
            qty: 0,
            unitPrice: 0,
            discount: 0,
            isIncluded: true,
          };

          onItemsChange([...items, newItem]);

          setTimeout(() => {
            setFocusedCell({ rowId: newRowId, field: "code" });
            setFocusedRowId(newRowId);

            const newInput = document.querySelector(
              `[data-row-id="${newRowId}"][data-field="code"] input`
            );
            if (newInput) {
              newInput.focus();
            }
          }, 100);
        } else {
          // Move to code field of next row
          const nextRowId = items[currentRowIndex + 1].id;
          setFocusedCell({ rowId: nextRowId, field: "code" });

          setTimeout(() => {
            const nextInput = document.querySelector(
              `[data-row-id="${nextRowId}"][data-field="code"] input`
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
      items,
      onItemsChange,
      locationOptions,
      validateRequiredFields,
    ]
  );
  const navigateWithArrowKeys = useCallback(
    (currentRowId, currentField, direction) => {
      const visibleFields = getVisibleFields();
      const currentFieldIndex = visibleFields.indexOf(currentField);
      const currentRowIndex = items.findIndex(
        (item) => item.id === currentRowId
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
          if (currentRowIndex < items.length - 1) {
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

      const targetRowId = items[targetRowIndex].id;

      // Only navigate if we actually moved to a different cell
      if (targetRowId !== currentRowId || targetField !== currentField) {
        setFocusedCell({ rowId: targetRowId, field: targetField });
        setFocusedRowId(targetRowId);

        // Focus the target input element
        setTimeout(() => {
          const targetInput = document.querySelector(
            `[data-row-id="${targetRowId}"][data-field="${targetField}"] input, [data-row-id="${targetRowId}"][data-field="${targetField}"] .MuiSelect-select`
          );
          if (targetInput) {
            targetInput.focus();
          }
        }, 50);
      }
    },
    [getVisibleFields, items, setFocusedCell, setFocusedRowId]
  );
  const totalDebounceRef = useRef({});
  const updateItemWithTotalRecalculation = useCallback(
    (id, field, value) => {
      const updatedItems = items.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value };

          // If total field is being updated, recalculate everything backwards
          if (field === "total") {
            const newTotal = Number(value) || 0;
            const qty = Number(item.qty) || 0;
            const discountPercent = Number(item["Discount%"]) || 0;
            const discountAmount = Number(item.DiscountAmount) || 0;
            const vatPercent = getVatPercent(invoiceData);

            if (qty > 0 && newTotal >= 0) {
              const vatFactor = 1 + vatPercent / 100;
              const newAmount = vatFactor > 0 ? newTotal / vatFactor : 0;

              // Calculate VAT amount
              const newVatAmount = (newAmount * vatPercent) / 100;

              const exclusiveAmount = newAmount + discountAmount; // Add back fixed discount
              const discountFactor = 1 - discountPercent / 100;
              const newUnitPrice =
                discountFactor > 0
                  ? exclusiveAmount / (qty * discountFactor)
                  : 0;

              // Recalculate percentage discount amount with new unit price
              const newExclusiveAmount = qty * newUnitPrice;
              const newPercentageDiscountAmount =
                (newExclusiveAmount * discountPercent) / 100;
              const newTotalDiscountAmount =
                newPercentageDiscountAmount + discountAmount;

              // Update all calculated fields with manual edit flags
              updatedItem.amount = newAmount.toFixed(2);
              updatedItem.vatAmount = newVatAmount.toFixed(2);
              updatedItem.unitPrice = newUnitPrice.toFixed(2);
              updatedItem.DiscountAmount = newTotalDiscountAmount.toFixed(2);
              updatedItem._manualTotalEdit = true; // Flag for manual total edit
              updatedItem._manualAmountEdit = false; // Clear amount edit flag
            }
          }

          return updatedItem;
        }
        return item;
      });

      onItemsChange(updatedItems);
    },
    [items, onItemsChange, invoiceData]
  );
  const updateItemWithFlagReset = useCallback(
    (id, field, value) => {
      const updatedItems = items.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value };

          // Clear manual edit flags when base calculation fields change
          if (field === "qty" || field === "unitPrice") {
            delete updatedItem._manualTotalEdit;
            delete updatedItem._manualAmountEdit;
          }

          return updatedItem;
        }
        return item;
      });
      onItemsChange(updatedItems);
    },
    [items, onItemsChange]
  );

  const renderEditableCell = useCallback(
    (params, field, type = "text") => {
      const item = items.find((item) => item.id === params.row.id);
      const rowId = params.row.id;
      const isCodeField = field === "code";
      const isAmountField = field === "amount";
      const isTotalField = field === "total";
      const isCalculatedField = isAmountField || isTotalField;

      return (
        <div className="relative w-full" data-row-id={rowId} data-field={field}>
          <input
            type={type}
            value={params.value || ""}
            onClick={() => {
              setFocusedRowId(rowId);
              setFocusedCell({ rowId, field });
            }}
            title={params.value || ""}
            onFocus={(e) => {
              e.stopPropagation();
              handleCellFocus(item);
              setFocusedRowId(rowId);
              setFocusedCell({ rowId, field });
              if (isCodeField && params.value) {
                debouncedFetchSuggestions(params.value, rowId);
              }
            }}
            onChange={(e) => {
              e.stopPropagation();
              const value = e.target.value;

              // Use special update function for calculated fields
              if (isCalculatedField) {
                updateItemWithTotalRecalculation(rowId, field, value);
              } else {
                // Use the new function that clears manual flags for base fields
                updateItemWithFlagReset(rowId, field, value);
              }

              if (isCodeField) {
                debouncedFetchSuggestions(value, rowId);
              }
            }}
            // ... rest of your existing props
            onBlur={(e) => {
              e.stopPropagation();
              handleCellBlur();
              setTimeout(() => {
                if (activeSuggestionRowId === rowId) {
                  setShowSuggestions(false);
                  setActiveSuggestionRowId(null);
                }
              }, 150);
            }}
            onKeyDown={(e) => {
              // Handle suggestions navigation for code field
              if (isCodeField && showSuggestions && suggestions.length > 0) {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedSuggestionIndex((prevIndex) =>
                    prevIndex < suggestions.length - 1 ? prevIndex + 1 : 0
                  );
                  return;
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedSuggestionIndex((prevIndex) =>
                    prevIndex > 0 ? prevIndex - 1 : suggestions.length - 1
                  );
                  return;
                } else if (e.key === "Enter" && selectedSuggestionIndex >= 0) {
                  e.preventDefault();
                  e.stopPropagation();
                  selectCodeSuggestion(
                    activeSuggestionRowId,
                    suggestions[selectedSuggestionIndex]
                  );
                  return;
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowSuggestions(false);
                  setActiveSuggestionRowId(null);
                  setSelectedSuggestionIndex(-1);
                  return;
                }
              }

              // Handle arrow key navigation
              if (
                ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(
                  e.key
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

              // Handle Enter key for next cell navigation
              if (e.key === "Enter") {
                e.preventDefault();
                e.stopPropagation();
                navigateToNextCell(rowId, field);
              }
            }}
            className={`w-full h-full bg-transparent ${
              !isCodeField ? "text-right" : ""
            } ${isCalculatedField ? "bg-blue-50 font-medium" : ""}`}
            autoComplete="off"
          />
        </div>
      );
    },
    [
      items,
      activeSuggestionRowId,
      showSuggestions,
      suggestions,
      selectedSuggestionIndex,
      updateItemWithFlagReset, // Add this new dependency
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
    ]
  );
  const renderSelectCell = useCallback(
    (params, field, options) => {
      const item = items.find((item) => item.id === params.row.id);
      const rowId = params.row.id;

      return (
        <div data-row-id={rowId} data-field={field}>
          <FormControl size="small" fullWidth variant="standard">
            <Select
              value={params.value || ""}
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
                // Handle arrow key navigation for select fields
                if (
                  ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(
                    e.key
                  ) &&
                  !e.altKey
                ) {
                  // Allow natural arrow key behavior when dropdown is open (Alt+Arrow or just opening)
                  const isDropdownOpen = document.querySelector(
                    ".MuiMenu-root, .MuiPopover-root"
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
                "& .MuiSelect-select": {
                  padding: "4px 8px",
                  fontSize: "0.875rem",
                },
              }}
            >
              {options?.map((option) => (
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
      rowUnitOptions,
    ]
  );

  const columns = useMemo(() => {
    const baseColumns = columnManagerColumns.map((column) => {
      const field = column.field;

      if (field === "location") {
        return getBaseColumn(
          field,
          { [field]: column.width },
          { renderEditableCell, renderSelectCell },
          locationOptions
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
                rowUnitOptions[params.row.id] || []
              ),
          }
        );
      } else {
        return getBaseColumn(
          field,
          { [field]: column.width },
          { renderEditableCell, renderSelectCell }
        );
      }
    });

    return baseColumns;
  }, [
    columnManagerColumns,
    renderEditableCell,
    renderSelectCell,
    locationOptions,
    rowUnitOptions,
    // documentType,
    // renderToggleButton,
  ]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearHoverTimeout();
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
      currentRequestRef.current = null;
    };
  }, [clearHoverTimeout]);

  return (
    <div
      ref={tableRef}
      className="lg:w-[calc(100vw-7vw)] w-dvw overflow-x-auto lg:px-10"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "F2" && focusedRowId !== null) {
          e.preventDefault();
          openProductModal(focusedRowId);
        }
      }}
    >
      <div className="bg-gray-50 shadow w-full h-full overflow-x-auto rounded-lg border ">
        <div className="max-h-[500px] overflow-y-auto overflow-x-auto">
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
            disableSelectionOnClick
            autoHeight
            rowHeight={40}
            headerHeight={40}
            disableColumnMenu
            disableVirtualization={false}
            disableExtendRowFullWidth={true}
            componentsProps={{
              row: {
                onKeyDown: (e) => {
                  // Prevent DataGrid from handling arrow keys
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
              "& .MuiDataGrid-cell": {
                borderColor: "#e5e7eb",
                padding: "6px 12px",
                "&:focus, &:focus-within": {
                  outline: "none",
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
            }}
          />
        </div>
        {showSuggestions && activeSuggestionRowId && (
          <InvoiceSuggestionList
            suggestions={suggestions}
            selectCodeSuggestion={selectCodeSuggestion}
            selectedSuggestionIndex={selectedSuggestionIndex}
            setSelectedSuggestionIndex={setSelectedSuggestionIndex}
            activeSuggestionRowId={activeSuggestionRowId}
            showSuggestions={showSuggestions}
            loading={loading}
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
            <button
              onClick={addItem}
              className="inline-flex items-center px-2 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
            >
              <Plus className="w-4 h-4 mr-2 lg:flex hidden" />
              Add Row
            </button>
          </div>
        </div>
      </div>

      {/* Column Managing modal */}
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

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={"Products List"}
        size="xxl"
        header={true}
      >
        <div className="product-modal-container">
          <ProductsModal
            modalSuggestions={modalSuggestions}
            handleProductSelect={(product) => {
              if (focusedRowId) {
                selectCodeSuggestion(focusedRowId, product);
                setIsModalOpen(false);
              }
            }}
            onSearchQueryChange={handleModalSearchQueryChange}
            loading={loading}
            setSearchBy={setSearchBy}
            searchBy={searchBy}
          />
        </div>
      </Modal>
    </div>
  );
};

export default InvoiceTable;
