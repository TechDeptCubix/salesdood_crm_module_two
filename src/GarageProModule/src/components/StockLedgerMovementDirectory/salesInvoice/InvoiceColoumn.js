export const defaultColumnsOrder = [
  "Slno",
  "Code",
  "Description",
  "Location",
  "Unit",
  "Qty",
  "Unit Price",
  "Disc%",
  "Disc Amount",
  "amount",
  "Vat%",
  "VATamt",
  "cntrl",
  "Fraction",
  // "Unit Cost",
  "Dono",
  "Sono",
  "Quotno",
  "Avlqty",
  "BDiscsplit",
  "Total",
  "OEM",
  "Bin",
  "UPrice.VInc",
  "Comm",
  "Unit_Com",
];

// mapping labels to internal data field names
export const columnFieldMap = {
  Slno: "sino",
  Code: "code",
  Description: "description",
  Location: "location",
  Unit: "unit",
  Qty: "qty",
  "Unit Price": "unitPrice",
  "Disc Amount": "DiscountAmount",
  "Disc%": "Discount%",
  Amount: "amount",
  cntrl: "cntrl",
  Fraction: "fraction",
  "Vat%": "vatPercent",
  // "Unit Cost": "unitCost",
  Dono: "dono",
  Sono: "sono",
  Quotno: "quotno",
  Avlqty: "avlqty",
  VATamt: "vatAmount",
  BDiscsplit: "bDiscSplit",
  Total: "total",
  OEM: "oem",
  Bin: "bin",
  "UPrice.VInc": "uPriceVInc",
  Comm: "comm",
  Unit_Com: "Unit_Com",
};

export const getBaseColumn = (
  field,
  widthMap,
  renderers,
  locationOptions,
  unitOptions
) => {
  const baseConfig = {
    field,
    headerName:
      Object.entries(columnFieldMap).find(
        ([, value]) => value === field
      )?.[0] || field,
    width: widthMap?.[field] || 100,
    sortable: false,
    filterable: false,
    disableColumnMenu: false,
  };

  if (
    [
      "qty",
      "unitPrice",
      "Discount%",
      "DiscountAmount",
      "vatPercent",
      // "unitCost",
      "vatAmount",
      "uPriceVInc",
      "comm",
      "fraction",
      "total",
      "bDiscSplit",
      "cntrl",
      "avlqty",
      "amount",
    ].includes(field)
  ) {
    return {
      ...baseConfig,
      renderCell: (params) =>
        renderers.renderEditableCell(params, field, "number"),
    };
  }

  if (
    [
      "code",
      "description",
      "dono",
      "sono",
      "quotno",
      "oem",
      "bin",
      // "unit",
    ].includes(field)
  ) {
    return {
      ...baseConfig,
      renderCell: (params) => renderers.renderEditableCell(params, field),
    };
  }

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

  // fallback
  return baseConfig;
};
