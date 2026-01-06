const CURRENT_USER_OBJECT = localStorage.getItem("currentUser")
  ? JSON.parse(localStorage.getItem("currentUser"))
  : "";

/* =======================
   PHYSICAL STOCK CONFIG
   ======================= */

export const physicalStockColumnsOrder = [
  "Slno",
  "Code",
  "Description",
  "Locn",
  "Unit",
  "Phy Qty",
  "Sys Qty",
  "Variation",
  "Cost",
  "Cntrl",
  "Bin",
  "Group",
];

export const physicalStockColumnFieldMap = {
  Slno: "sino",
  Code: "code",
  Description: "description",
  Locn: "locn",
  Unit: "unit",
  "Phy Qty": "phyQty",
  "Sys Qty": "sysQty",
  Variation: "variation",
  Cost: "cost",
  Cntrl: "cntrl",
  Bin: "bin",
  Group: "group",
};

export const getPhysicalStockBaseColumn = (
  field,
  widthMap,
  renderers,
  locationOptions,
  unitOptions
) => {
  const baseConfig = {
    field,
    headerName:
      Object.entries(physicalStockColumnFieldMap).find(
        ([, value]) => value === field
      )?.[0] || field,
    width: widthMap?.[field] || 110,
    sortable: false,
    filterable: false,
    disableColumnMenu: false,
  };

  // numeric fields
  if (["phyQty", "sysQty", "variation", "cost", "cntrl"].includes(field)) {
    return {
      ...baseConfig,
      renderCell: (params) =>
        renderers.renderEditableCell(params, field, "number"),
    };
  }

  // text fields
  if (["code", "description", "bin", "group"].includes(field)) {
    return {
      ...baseConfig,
      renderCell: (params) =>
        renderers.renderEditableCell(params, field),
    };
  }

  if (field === "locn") {
    return {
      ...baseConfig,
      renderCell: (params) =>
        renderers.renderSelectCell(params, "locn", locationOptions),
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

export const physicalStockColumnPercents = {
  sino: 5,
  code: 10,
  description: 20,
  locn: 10,
  unit: 8,
  phyQty: 8,
  sysQty: 8,
  variation: 8,
  cost: 8,
  cntrl: 5,
  bin: 5,
  group: 5,
};

export const calculatePhysicalStockRowValues = (item) => {
  const phyQty = Number(item.phyQty) || 0;
  const sysQty = Number(item.sysQty) || 0;

  return {
    ...item,
    variation: (phyQty - sysQty).toFixed(2),
  };
};

export const physicalStockRequiredFields = [
  "code",
  "locn",
  "unit",
  "phyQty",
];

export const newPhysicalStockItemTemplate = (
  id,
  sino,
  defaultLocation
) => ({
  id,
  sino,
  code: "",
  description: "",
  locn: defaultLocation,
  unit: "",
  phyQty: 0,
  sysQty: 0,
  variation: 0,
  cost: 0,
  cntrl: 0,
  bin: "",
  group: "",
});

const physicalStockScreenCode = "PHYSICAL_STOCK";

export const PhysicalStockEntryTableConfig = {
  columnFieldMap: physicalStockColumnFieldMap,
  defaultColumnsOrder: physicalStockColumnsOrder,
  getBaseColumn: getPhysicalStockBaseColumn,
  calculateRowValues: calculatePhysicalStockRowValues,
  screenCode: physicalStockScreenCode,
  defaultColumnPercents: physicalStockColumnPercents,
  requiredFields: physicalStockRequiredFields,
  newItemTemplate: newPhysicalStockItemTemplate,
};


  
export default PhysicalStockEntryTableConfig;