// 1. Column Order for Stock Transfer In
export const stockTransferInDefaultColumnsOrder = [
  "Slno",
  "Code",
  "Description",
  "Locn",
  "Unit",
  "Qty",
  "BilledAmount",
  "UnitCost",
  "Amount",
  "Fraction",
  "AvlQty",
  "ReqDep",
  "ReqNo",
];

// 2. Mapping: Header → Field Name
export const stockTransferInColumnFieldMap = {
  Slno: "sino",
  Code: "code",
  Description: "description",
  Locn: "location",
  Unit: "unit",
  Qty: "qty",
  BilledAmount: "billedAmount",
  UnitCost: "unitCost",
  Amount: "amount",
  Fraction: "fraction",
  AvlQty: "avlQty",
  ReqDep: "reqDep",
  ReqNo: "reqNo",
};

// 3. Base Column Generator
export const getStockTransferInBaseColumn = (
  field,
  widthMap,
  renderers,
  locationOptions,
  unitOptions
) => {
  const baseConfig = {
    field,
    headerName:
      Object.entries(stockTransferInColumnFieldMap).find(
        ([, value]) => value === field
      )?.[0] || field,
    width: widthMap?.[field] || 100,
    sortable: false,
    filterable: false,
    disableColumnMenu: false,
  };

  // Editable Numeric Fields
  const numericEditableFields = ["qty", "billedAmount", "unitCost"];
  if (numericEditableFields.includes(field)) {
    return {
      ...baseConfig,
      renderCell: (params) =>
        renderers.renderEditableCell(params, field, "number"),
    };
  }

  // Calculated / Read-only Numeric Fields
  const numericReadOnlyFields = ["fraction", "avlQty"];
  if (numericReadOnlyFields.includes(field)) {
    return {
      ...baseConfig,
      type: "number",
      renderCell: (params) => params.value?.toLocaleString() || 0,
    };
  }

  // Editable Text fields
  if (["code", "description", "reqDep", "reqNo"].includes(field)) {
    return {
      ...baseConfig,
      renderCell: (params) => renderers.renderEditableCell(params, field),
    };
  }

  // Dropdowns
  if (field === "location") {
    return {
      ...baseConfig,
      renderCell: (params) =>
        renderers.renderSelectCell(params, "location", locationOptions),
    };
  }

  if (field === "unit") {
    return {
      ...baseConfig,
      renderCell: (params) =>
        renderers.renderSelectCell(params, "unit", unitOptions),
    };
  }

  return baseConfig;
};

// 4. Calculations (Calculates Amount = Qty * UnitCost)
export const calculateStockTransferInRow = (item) => {
  const qty = Number(item.qty) || 0;
  const unitCost = Number(item.unitCost) || 0;
  const billedAmount = Number(item.billedAmount) || 0;

  return {
    ...item,
    qty,
    unitCost,
    billedAmount,
    amount: qty * unitCost, // Auto-calculating line total
  };
};

// 5. Required Fields for Validation
export const stockTransferInRequiredFields = [
  "code",
  "location",
  "unit",
  "qty",
  "unitCost",
];

// 6. New Item Template
export const newStockTransferInItem = (id, sino, defaultLocation) => ({
  id,
  sino,
  code: "",
  description: "",
  location: defaultLocation,
  unit: "",
  qty: 0,
  billedAmount: 0,
  unitCost: 0,
  amount: 0,
  fraction: 0,
  avlQty: 0,
  reqDep: "",
  reqNo: "",
  isIncluded: true,
});

// 7. Column Width Percent Defaults (Adjusted for more columns)
export const stockTransferInColumnPercents = {
  sino: 5,
  code: 10,
  description: 15,
  location: 10,
  unit: 8,
  qty: 8,
  billedAmount: 8,
  unitCost: 8,
  amount: 8,
  fraction: 6,
  avlQty: 6,
  reqDep: 8,
  reqNo: 8,
};

const screenCode = "STOCKTRANSFERIN";

export const stockTransferInConfig = {
  defaultColumnsOrder: stockTransferInDefaultColumnsOrder,
  columnFieldMap: stockTransferInColumnFieldMap,
  getBaseColumn: getStockTransferInBaseColumn,
  calculateRowValues: calculateStockTransferInRow,
  requiredFields: stockTransferInRequiredFields,
  screenCode,
  newItemTemplate: newStockTransferInItem,
  defaultColumnPercents: stockTransferInColumnPercents,
};

export default stockTransferInConfig;
