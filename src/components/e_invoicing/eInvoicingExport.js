import * as XLSX from "xlsx";

const toNum = (value) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
};

const salesOf = (entity) => entity?.salesInvoiceMetrics || {};
const breakdownOf = (entity) => salesOf(entity).breakdown || {};
const opsOf = (entity) => entity?.operationalMetrics || {};
const entitiesOf = (contact) =>
  Array.isArray(contact?.entities) ? contact.entities : [];

const isTrue = (value) => (value === true ? "Yes" : "No");

const pad = (value) => String(value).padStart(2, "0");

const buildTimeStamp = () => {
  const now = new Date();
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(
    now.getDate(),
  )}_${pad(now.getHours())}${pad(now.getMinutes())}`;
};

const safeFileName = (value) =>
  String(value ?? "contact")
    .replace(/[^a-z0-9]+/gi, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 60) || "contact";

const applyColWidths = (worksheet, widths) => {
  worksheet["!cols"] = widths.map((wch) => ({ wch }));
};

const download = (workbook, fileName) => {
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
};

const sumOverEntities = (contacts, reader) =>
  contacts.reduce(
    (total, contact) =>
      total +
      entitiesOf(contact).reduce(
        (subTotal, entity) => subTotal + toNum(reader(entity)),
        0,
      ),
    0,
  );

const buildSummaryRows = (contacts) => [
  ["UAE E-Invoicing Registrations"],
  ["Exported On", new Date().toLocaleString()],
  [],
  ["Dashboard Summary"],
  ["Metric", "Value"],
  ["Total Contacts", contacts.length],
  [
    "Total Companies / Entities",
    contacts.reduce((total, contact) => total + entitiesOf(contact).length, 0),
  ],
  [
    "Total Sales Invoices / Annum",
    sumOverEntities(contacts, (e) => salesOf(e).totalPerAnnum),
  ],
  ["Total B2B", sumOverEntities(contacts, (e) => breakdownOf(e).b2b)],
  ["Total B2G (B2C)", sumOverEntities(contacts, (e) => breakdownOf(e).b2g)],
  ["Total Export", sumOverEntities(contacts, (e) => breakdownOf(e).export)],
  [
    "Total Self Billing",
    sumOverEntities(contacts, (e) => breakdownOf(e).selfBilling),
  ],
  [
    "Total Credit / Debit Notes",
    sumOverEntities(contacts, (e) => breakdownOf(e).creditDebitNotes),
  ],
  [
    "Total Purchase Invoices / Annum",
    sumOverEntities(contacts, (e) => opsOf(e).purchaseInvoicesPerAnnum),
  ],
  [
    "Total Locations / Branches",
    sumOverEntities(contacts, (e) => opsOf(e).locationsBranches),
  ],
  [
    "Total Transformations To Develop",
    sumOverEntities(contacts, (e) => opsOf(e).transformationsToDevelop),
  ],
  [
    "Entities With Vendor Portal",
    sumOverEntities(contacts, (e) => (e?.vendorPortal?.hasPortal ? 1 : 0)),
  ],
];

const CONTACT_HEADERS = [
  "Contact Person",
  "Phone Number",
  "Companies / Entities",
  "Total Sales (Annual)",
  "B2B",
  "B2G (B2C)",
  "Export",
  "Self Billing",
  "Credit / Debit Notes",
  "Purchase Invoices (Annual)",
  "Locations / Branches",
  "Transformations To Develop",
  "Portal Entities",
];

const ENTITY_HEADERS = [
  "Contact Person",
  "Phone Number",
  "Company / Entity",
  "Portal Active",
  "Portal Version",
  "Total Sales (Annual)",
  "B2B",
  "B2G (B2C)",
  "Export",
  "Self Billing",
  "Credit / Debit Notes",
  "Purchase Invoices (Annual)",
  "Locations / Branches",
  "Transformations To Develop",
];

const buildContactRows = (contacts) => {
  const rows = contacts.map((contact) => {
    const entities = entitiesOf(contact);
    const total = (reader) =>
      entities.reduce((sum, entity) => sum + toNum(reader(entity)), 0);

    return {
      "Contact Person": contact?.contactName || "N/A",
      "Phone Number": contact?.phoneNumber || "",
      "Companies / Entities": entities.length,
      "Total Sales (Annual)": total((e) => salesOf(e).totalPerAnnum),
      B2B: total((e) => breakdownOf(e).b2b),
      "B2G (B2C)": total((e) => breakdownOf(e).b2g),
      Export: total((e) => breakdownOf(e).export),
      "Self Billing": total((e) => breakdownOf(e).selfBilling),
      "Credit / Debit Notes": total((e) => breakdownOf(e).creditDebitNotes),
      "Purchase Invoices (Annual)": total(
        (e) => opsOf(e).purchaseInvoicesPerAnnum,
      ),
      "Locations / Branches": total((e) => opsOf(e).locationsBranches),
      "Transformations To Develop": total(
        (e) => opsOf(e).transformationsToDevelop,
      ),
      "Portal Entities": entities.filter((e) => e?.vendorPortal?.hasPortal)
        .length,
    };
  });

  const totalRow = { "Contact Person": "GRAND TOTAL" };
  CONTACT_HEADERS.forEach((header, index) => {
    if (index === 0 || index === 1) return;
    totalRow[header] = rows.reduce((sum, row) => sum + toNum(row[header]), 0);
  });
  rows.push(totalRow);

  return rows;
};

const buildEntityRows = (contacts) => {
  const rows = [];

  contacts.forEach((contact) => {
    entitiesOf(contact).forEach((entity) => {
      rows.push({
        "Contact Person": contact?.contactName || "N/A",
        "Phone Number": contact?.phoneNumber || "",
        "Company / Entity": entity?.entityName || "N/A",
        "Portal Active": isTrue(entity?.vendorPortal?.hasPortal),
        "Portal Version": entity?.vendorPortal?.nameAndVersion || "N/A",
        "Total Sales (Annual)": toNum(salesOf(entity).totalPerAnnum),
        B2B: toNum(breakdownOf(entity).b2b),
        "B2G (B2C)": toNum(breakdownOf(entity).b2g),
        Export: toNum(breakdownOf(entity).export),
        "Self Billing": toNum(breakdownOf(entity).selfBilling),
        "Credit / Debit Notes": toNum(breakdownOf(entity).creditDebitNotes),
        "Purchase Invoices (Annual)": toNum(
          opsOf(entity).purchaseInvoicesPerAnnum,
        ),
        "Locations / Branches": toNum(opsOf(entity).locationsBranches),
        "Transformations To Develop": toNum(
          opsOf(entity).transformationsToDevelop,
        ),
      });
    });
  });

  const totalRow = {
    "Contact Person": "GRAND TOTAL",
    "Company / Entity": `${rows.length} Companies`,
    "Portal Active": rows.filter((row) => row["Portal Active"] === "Yes").length,
  };
  ENTITY_HEADERS.forEach((header, index) => {
    if (index < 5) return;
    totalRow[header] = rows.reduce((sum, row) => sum + toNum(row[header]), 0);
  });
  rows.push(totalRow);

  return rows;
};

const addSheet = (workbook, name, rows, headers, widths) => {
  const worksheet = XLSX.utils.json_to_sheet(rows, { header: headers });
  worksheet["!autofilter"] = {
    ref: XLSX.utils.encode_range({
      s: { r: 0, c: 0 },
      e: { r: Math.max(rows.length - 1, 1), c: Math.max(headers.length - 1, 0) },
    }),
  };
  applyColWidths(worksheet, widths);
  XLSX.utils.book_append_sheet(workbook, worksheet, name);
};

export const exportFullList = (contacts = []) => {
  if (!contacts.length) {
    alert("No records available to export.");
    return;
  }

  const workbook = XLSX.utils.book_new();

  const summarySheet = XLSX.utils.aoa_to_sheet(buildSummaryRows(contacts));
  applyColWidths(summarySheet, [38, 22]);
  XLSX.utils.book_append_sheet(workbook, summarySheet, "Summary");

  addSheet(
    workbook,
    "Contacts",
    buildContactRows(contacts),
    CONTACT_HEADERS,
    [26, 20, 22, 20, 12, 12, 12, 13, 20, 24, 20, 26, 16],
  );

  addSheet(
    workbook,
    "Company Entities",
    buildEntityRows(contacts),
    ENTITY_HEADERS,
    [26, 20, 34, 14, 16, 20, 12, 12, 12, 13, 20, 24, 20, 26],
  );

  download(workbook, `EInvoicing_FullList_${buildTimeStamp()}`);
};

export const exportContactDetails = (contact) => {
  if (!contact) {
    alert("No contact details available to export.");
    return;
  }

  const entities = entitiesOf(contact);
  const total = (reader) =>
    entities.reduce((sum, entity) => sum + toNum(reader(entity)), 0);

  const rows = [
    ["Contact Details"],
    ["Exported On", new Date().toLocaleString()],
    [],
    ["Contact Person", contact?.contactName || "N/A"],
    ["Phone Number", contact?.phoneNumber || ""],
    ["Companies / Entities", entities.length],
    [
      "Portal Entities",
      entities.filter((entity) => entity?.vendorPortal?.hasPortal).length,
    ],
    [],
    ENTITY_HEADERS,
    ...entities.map((entity) => [
      entity?.entityName || "N/A",
      isTrue(entity?.vendorPortal?.hasPortal),
      entity?.vendorPortal?.nameAndVersion || "N/A",
      toNum(salesOf(entity).totalPerAnnum),
      toNum(breakdownOf(entity).b2b),
      toNum(breakdownOf(entity).b2g),
      toNum(breakdownOf(entity).export),
      toNum(breakdownOf(entity).selfBilling),
      toNum(breakdownOf(entity).creditDebitNotes),
      toNum(opsOf(entity).purchaseInvoicesPerAnnum),
      toNum(opsOf(entity).locationsBranches),
      toNum(opsOf(entity).transformationsToDevelop),
    ]),
    [],
    [
      "TOTAL",
      `${entities.length} Companies`,
      "",
      total((e) => salesOf(e).totalPerAnnum),
      total((e) => breakdownOf(e).b2b),
      total((e) => breakdownOf(e).b2g),
      total((e) => breakdownOf(e).export),
      total((e) => breakdownOf(e).selfBilling),
      total((e) => breakdownOf(e).creditDebitNotes),
      total((e) => opsOf(e).purchaseInvoicesPerAnnum),
      total((e) => opsOf(e).locationsBranches),
      total((e) => opsOf(e).transformationsToDevelop),
    ],
  ];

  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  applyColWidths(worksheet, [
    34, 20, 16, 20, 12, 12, 12, 13, 20, 24, 20, 26,
  ]);

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Contact Details");

  download(
    workbook,
    `EInvoicing_${safeFileName(contact?.contactName)}_${buildTimeStamp()}`,
  );
};

export default { exportFullList, exportContactDetails };