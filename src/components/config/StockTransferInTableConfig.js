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
  "RepDep",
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
  RepDep: "repDep",
};

// 3. Base Column Generator
export const getStockTransferInBaseColumn = (
  field,
  widthMap,
  renderers,
  locationOptions,
  unitOptions,
  repDepOptions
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

  // Numeric fields (editable)
  if (["qty", "billedAmount", "unitCost", "fraction"].includes(field)) {
    return {
      ...baseConfig,
      renderCell: (params) =>
        renderers.renderEditableCell(params, field, "number"),
    };
  }

  // Calculated numeric fields (read-only)
  if (field === "amount") {
    return {
      ...baseConfig,
      renderCell: (params) => renderers.renderReadOnlyCell(params, field),
    };
  }

  // Available Qty (read-only)
  if (field === "avlQty") {
    return {
      ...baseConfig,
      renderCell: (params) => renderers.renderReadOnlyCell(params, field),
    };
  }

  // Text fields (editable)
  if (["code", "description"].includes(field)) {
    return {
      ...baseConfig,
      renderCell: (params) => renderers.renderEditableCell(params, field),
    };
  }

  // Location dropdown
  if (field === "location") {
    return {
      ...baseConfig,
      renderCell: (params) =>
        renderers.renderSelectCell(params, "location", locationOptions),
    };
  }

  // Unit dropdown
  if (field === "unit") {
    return {
      ...baseConfig,
      renderCell: (params) =>
        renderers.renderSelectCell(params, "unit", unitOptions),
    };
  }

  // RepDep dropdown
  if (field === "repDep") {
    return {
      ...baseConfig,
      renderCell: (params) =>
        renderers.renderSelectCell(params, "repDep", repDepOptions),
    };
  }

  return baseConfig;
};

// 4. Calculations
export const calculateStockTransferInRow = (item) => {
  const qty = Number(item.qty) || 0;
  const billedAmount = Number(item.billedAmount) || 0;
  const unitCost = Number(item.unitCost) || 0;
  const fraction = Number(item.fraction) || 0;
  const avlQty = Number(item.avlQty) || 0;

  // Calculate amount (qty * unitCost)
  const amount = qty * unitCost;

  return {
    ...item,
    qty,
    billedAmount,
    unitCost,
    amount: Number(amount.toFixed(2)),
    fraction,
    avlQty,
  };
};

// 5. Required Fields
export const stockTransferInRequiredFields = [
  "code",
  "description",
  "location",
  "unit",
  "qty",
  "repDep",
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
  repDep: "",
  isIncluded: true,
});

// 7. Column Width Percent Defaults
export const stockTransferInColumnPercents = {
  sino: 5,
  code: 10,
  description: 20,
  location: 8,
  unit: 6,
  qty: 7,
  billedAmount: 9,
  unitCost: 8,
  amount: 9,
  fraction: 6,
  avlQty: 7,
  repDep: 5,
};

const screenCode = "STOCK_TRANSFER_IN";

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
