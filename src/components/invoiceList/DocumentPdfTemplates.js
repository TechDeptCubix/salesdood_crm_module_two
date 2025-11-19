import autoTable from "jspdf-autotable";
import { convertAmountToWords } from "./NumberWordHelper";

const getDocumentConfig = (docType) => {
  const configs = {
    delivery_order: {
      title: "DELIVERY ORDER",
      numberLabel: "DO NO:",
      dateLabel: "DO DATE:",
      numberField: "do_no",
      dateField: "do_date",
      codeField: "do_icode",
      locationField: "do_locn",
      showPricing: false,
      detailFields: [
        { label: "QUOT NO:", field: "q_no" },
        { label: "LPO:", field: "lpo_no" },
      ],
      columns: {
        withCode: [
          { header: "SN", ratio: 0.05, align: "center" },
          { header: "CODE", ratio: 0.15, align: "center" },
          { header: "DESCRIPTION", ratio: 0.45, align: "left" },
          { header: "LOCN", ratio: 0.1, align: "center" },
          { header: "UNIT", ratio: 0.1, align: "center" },
          { header: "QTY", ratio: 0.13, align: "center" },
        ],
        withoutCode: [
          { header: "SN", ratio: 0.07, align: "center" },
          { header: "DESCRIPTION", ratio: 0.66, align: "left" },
          { header: "UNIT", ratio: 0.13, align: "center" },
          { header: "QTY", ratio: 0.13, align: "center" },
        ],
      },
      footerLeft: "RECEIVED BY",
    },
    sales_order: {
      title: "PROFORMA INVOICE",
      numberLabel: "SO NO:",
      dateLabel: "SO DATE:",
      numberField: "so_no",
      dateField: "so_date",
      codeField: "so_icode",
      locationField: "location",
      showPricing: true,
      detailFields: [{ label: "SALESMAN:", field: "sale_man" }],
      columns: {
        withCode: [
          { header: "SN", ratio: 0.05, align: "center" },
          { header: "CODE", ratio: 0.12, align: "center" },
          { header: "DESCRIPTION", ratio: 0.4, align: "left" },
          { header: "UNIT", ratio: 0.1, align: "center" },
          { header: "QTY", ratio: 0.1, align: "center" },
          { header: "UNIT COST", ratio: 0.12, align: "center" },
          { header: "AMOUNT", ratio: 0.12, align: "center" },
        ],
        withoutCode: [
          { header: "SN", ratio: 0.06, align: "center" },
          { header: "DESCRIPTION", ratio: 0.45, align: "left" },
          { header: "UNIT", ratio: 0.1, align: "center" },
          { header: "QTY", ratio: 0.1, align: "center" },
          { header: "UNIT COST", ratio: 0.14, align: "center" },
          { header: "AMOUNT", ratio: 0.15, align: "center" },
        ],
      },
      footerLeft: "PREPARED BY",
    },
    quotation: {
      title: "QUOTATION",
      numberLabel: "Quot No:",
      dateLabel: "DATE:",
      numberField: "so_no",
      dateField: "so_date",
      codeField: "so_icode",
      locationField: "location",
      showPricing: true,
      showVAT: true,
      detailFields: [{ label: "SALESMAN:", field: "sale_man" }],
      columns: {
        withCode: [
          { header: "SN", ratio: 0.05, align: "center" },
          { header: "CODE", ratio: 0.12, align: "center" },
          { header: "DESCRIPTION", ratio: 0.35, align: "left" },
          { header: "QTY", ratio: 0.08, align: "center" },
          { header: "UNIT PRICE", ratio: 0.1, align: "center" },
          { header: "AMOUNT", ratio: 0.1, align: "center" },
          { header: "VAT", ratio: 0.1, align: "center" },
          { header: "TOTAL AMOUNT", ratio: 0.1, align: "center" },
        ],
        withoutCode: [
          { header: "SN", ratio: 0.06, align: "center" },
          { header: "DESCRIPTION", ratio: 0.4, align: "left" },
          { header: "QTY", ratio: 0.1, align: "center" },
          { header: "UNIT PRICE", ratio: 0.12, align: "center" },
          { header: "AMOUNT", ratio: 0.12, align: "center" },
          { header: "VAT", ratio: 0.1, align: "center" },
          { header: "TOTAL AMOUNT", ratio: 0.1, align: "center" },
        ],
      },
      footerLeft: "PREPARED BY",
    },
    sales_return: {
      title: "TAX CREDIT NOTE",
      numberLabel: "SR NO:",
      dateLabel: "SR DATE:",
      numberField: "sr_no",
      dateField: "sr_date",
      codeField: "code",
      locationField: "locn",
      showPricing: true,
      showVAT: true,
      detailFields: [
        { label: "INV NO:", field: "sr_inv_no" },
        { label: "SALESMAN:", field: "sale_man" },
      ],
      columns: {
        withCode: [
          { header: "SN", ratio: 0.05, align: "center" },
          { header: "CODE", ratio: 0.14, align: "center" },
          { header: "DESCRIPTION", ratio: 0.34, align: "left" },
          { header: "QTY", ratio: 0.08, align: "center" },
          { header: "UNIT PRICE", ratio: 0.08, align: "right" },
          { header: "AMOUNT", ratio: 0.11, align: "right" },
          { header: "VAT (5%)", ratio: 0.08, align: "right" },
          { header: "TOTAL", ratio: 0.12, align: "right" },
        ],
        withoutCode: [
          { header: "SN", ratio: 0.05, align: "center" },
          { header: "DESCRIPTION", ratio: 0.38, align: "left" },
          { header: "QTY", ratio: 0.1, align: "center" },
          { header: "UNIT PRICE", ratio: 0.12, align: "right" },
          { header: "AMOUNT", ratio: 0.12, align: "right" },
          { header: "VAT (5%)", ratio: 0.11, align: "right" },
          { header: "TOTAL", ratio: 0.12, align: "right" },
        ],
      },
      footerLeft: "RETURNED BY",
    },
    purchase_invoice: {
      title: "PURCHASE INVOICE",
      numberLabel: "INV NO:",
      dateLabel: "DATE:",
      numberField: "inv_no",
      dateField: "date",
      codeField: "code",
      locationField: "locn",
      showPricing: true,
      detailFields: [{ label: "REF:", field: "ref" }],
      columns: {
        withCode: [
          { header: "SN", ratio: 0.05, align: "center" },
          { header: "CODE", ratio: 0.12, align: "center" },
          { header: "DESCRIPTION", ratio: 0.35, align: "left" },
          { header: "UNIT", ratio: 0.1, align: "center" },
          { header: "QTY", ratio: 0.1, align: "center" },
          { header: "UNIT PRICE", ratio: 0.12, align: "right" },
          { header: "AMOUNT", ratio: 0.16, align: "right" },
        ],
        withCodeOtherCost: [
          { header: "SN", ratio: 0.05, align: "center" },
          { header: "CODE", ratio: 0.12, align: "center" },
          { header: "DESCRIPTION", ratio: 0.3, align: "left" },
          { header: "UNIT", ratio: 0.08, align: "center" },
          { header: "QTY", ratio: 0.08, align: "center" },
          { header: "UNIT PRICE", ratio: 0.1, align: "right" },
          { header: "OTHER COST", ratio: 0.1, align: "right" },
          { header: "AMOUNT", ratio: 0.17, align: "right" },
        ],
      },
      footerLeft: "RECEIVED BY",
    },
  };

  return configs[docType] || configs.delivery_order;
};

const drawHeader = (doc, pageWidth, headerImage) => {
  if (!headerImage) return 0;

  const padding = 5;
  const headerHeight = 30;
  const imgWidth = pageWidth - padding * 2;
  const imgHeight = headerHeight - padding * 2;

  try {
    doc.addImage(headerImage, "PNG", padding, padding, imgWidth, imgHeight);
  } catch (error) {
    console.error("Error adding header image:", error);
  }

  return headerHeight;
};

const drawFooter = (doc, pageWidth, pageHeight, footerImage) => {
  if (!footerImage) return 0;

  const padding = 5;
  const footerHeight = 30;
  const footerY = pageHeight - footerHeight;
  const imgWidth = pageWidth - padding * 2;
  const imgHeight = footerHeight - padding * 2;

  try {
    doc.addImage(
      footerImage,
      "PNG",
      padding,
      footerY + padding,
      imgWidth,
      imgHeight
    );
  } catch (error) {
    console.error("Error adding footer image:", error);
  }

  return footerHeight;
};

// Generic function to generate table rows
const generateTableRows = (data, config, includeCode) => {
  return data?.map((item, index) => {
    const row = [(index + 1).toString()];

    if (includeCode) {
      row.push(item[config.codeField] || item.icode || item.item_code || "");
    }

    row.push(item.idesc || item.tr_desc || "");

    if (includeCode && config.locationField && !config.showVAT) {
      row.push(item[config.locationField] || "");
    }

    // For non-quotation documents with unit field
    if (!config.showVAT) {
      row.push(item.unit || "PCS");
    }

    const qty = item.tr_qty || item.so_qty || 0;
    row.push(qty.toFixed(2));

    if (config.showPricing) {
      const unitCost = item.unit_cost || item.unit_ppric || item.rate || 0;
      const amount = qty * unitCost;

      row.push(unitCost.toFixed(2));
      row.push(amount.toFixed(2));

      if (config.showVAT) {
        const vatAmount = amount * 0.05; // 5% VAT
        const totalAmount = amount + vatAmount;
        row.push(vatAmount.toFixed(2));
        row.push(totalAmount.toFixed(2));
      }
    }

    return row;
  });
};

const generatePurchaseTableRows = (data, includeOtherCost = false) => {
  return data?.map((item, index) => {
    const qty = Number(item.qty || item.tr_qty2 || 0);
    const unitPrice = Number(item["Unit Cost"] || item.unit_price || 0);
    const amount = Number(item.AmountLine || item.amount || 0);

    const row = [
      (index + 1).toString(),
      item.code || "",
      item.description || item.idesc || "",
      item.unit || "PCS",
      qty.toFixed(2),
      unitPrice.toFixed(2),
    ];

    if (includeOtherCost) {
      const othCost = Number(item["Oth.Cost"] || item.othCost || 0);
      row.push(othCost.toFixed(2));
    }

    row.push(amount.toFixed(2));

    return row;
  });
};
// ==================== PURCHASE INVOICE TEMPLATES ====================
const PurchaseInvoiceStandard = (
  doc,
  pageWidth,
  pageHeight,
  data,
  COMPANY_NAME,
  REPORT_HEADER_IMAGE = null,
  REPORT_FOOTER_IMAGE = null
) => {
  if (!data || data.length === 0) return;
  const firstItem = data[0];

  const headerHeight = REPORT_HEADER_IMAGE
    ? drawHeader(doc, pageWidth, REPORT_HEADER_IMAGE)
    : 0;
  let yPosition = headerHeight + 10;

  doc.setFontSize(20);
  doc.setFont(undefined, "bold");
  doc.setTextColor(0, 0, 0);
  doc.text("PURCHASE INVOICE", pageWidth / 2, yPosition, { align: "center" });
  yPosition += 10;

  const margin = 15;
  const boxGap = 2;
  const contentWidth = pageWidth - 2 * margin;
  const supplierBoxWidth = contentWidth * 0.7;
  const docBoxWidth = contentWidth * 0.3 - boxGap;
  const boxHeight = 25;

  doc.setFontSize(10);
  doc.setFont(undefined, "bold");
  doc.rect(margin, yPosition, supplierBoxWidth, boxHeight);
  doc.text(firstItem.accdesc || "", margin + 2, yPosition + 8);

  doc.setFont(undefined, "normal");
  doc.text(`Account: ${firstItem.account || "-"}`, margin + 2, yPosition + 14);
  doc.setFont(undefined, "bold");
  doc.text(`TRN: ${firstItem.trn || ""}`, margin + 2, yPosition + 21);

  const detailsX = margin + supplierBoxWidth + boxGap;
  doc.rect(detailsX, yPosition, docBoxWidth, boxHeight);

  const labelX = detailsX + 2;
  const valueX = detailsX + 20;
  let detailsY = yPosition + 5;

  doc.setFontSize(9);
  doc.setFont(undefined, "normal");
  doc.text("INV NO:", labelX, detailsY);
  doc.setFont(undefined, "bold");
  doc.text(firstItem.inv_no?.toString() || "", valueX, detailsY);

  detailsY += 5;
  doc.setFont(undefined, "normal");
  doc.text("DATE:", labelX, detailsY);
  const docDate = firstItem.date
    ? new Date(firstItem.date).toLocaleDateString("en-GB")
    : "";
  doc.text(docDate, valueX, detailsY);

  detailsY += 5;
  doc.text("REF:", labelX, detailsY);
  doc.setFont(undefined, "bold");
  doc.text(firstItem.ref?.toString() || "-", valueX, detailsY);

  yPosition += boxHeight + 10;

  const leftMargin = 15;
  const rightMargin = 15;
  const usableWidth = pageWidth - leftMargin - rightMargin;

  const columns = [
    { header: "SN", ratio: 0.05, align: "center" },
    { header: "CODE", ratio: 0.12, align: "center" },
    { header: "DESCRIPTION", ratio: 0.35, align: "left" },
    { header: "UNIT", ratio: 0.1, align: "center" },
    { header: "QTY", ratio: 0.1, align: "center" },
    { header: "UNIT PRICE", ratio: 0.12, align: "right" },
    { header: "AMOUNT", ratio: 0.16, align: "right" },
  ];

  const columnStyles = {};
  columns.forEach((col, index) => {
    columnStyles[index] = {
      cellWidth: usableWidth * col.ratio,
      halign: col.align,
    };
  });

  const tableHead = [columns.map((col) => col.header)];
  const tableBody = generatePurchaseTableRows(data, false);

  const tableStartY = yPosition;
  const footerHeight = 30;
  const spaceForTable = pageHeight - footerHeight - 160;
  const estimatedRowHeight = 10;
  const currentTableHeight = tableBody.length * estimatedRowHeight;
  const remainingRows = Math.floor(
    (spaceForTable - currentTableHeight) / estimatedRowHeight
  );

  for (let i = 0; i < remainingRows; i++) {
    tableBody.push(Array(columns.length).fill(""));
  }

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: tableStartY,
    theme: "grid",
    styles: {
      fontSize: 8,
      cellPadding: { top: 2, right: 2, bottom: 2, left: 2 },
      overflow: "linebreak",
      textColor: [0, 0, 0],
    },
    headStyles: {
      fontStyle: "bold",
      halign: "center",
      fillColor: [3, 135, 189],
      textColor: [250, 250, 250],
    },
    columnStyles,
    margin: { left: leftMargin, right: rightMargin },
    tableWidth: usableWidth,
  });

  let currentY = doc.lastAutoTable.finalY + 5;

  const grossAmount = data.reduce((sum, item) => {
    const amount = Number(item.AmountLine || item.amount || 0);
    return sum + amount;
  }, 0);

  const discount = Number(firstItem.discount || 0);
  const taxableAmount = grossAmount - discount;
  const vatAmount = Number(firstItem.vatamt || 0);
  const roundOff = Number(firstItem.rdoff || 0);
  const grandTotal = taxableAmount + vatAmount + roundOff;

  const boxMargin = 15;
  const boxWidth = pageWidth - 2 * boxMargin;
  // const boxHeight = 35;
  const boxStartY = currentY;

  doc.setDrawColor(0);
  doc.setLineWidth(0.1);
  doc.rect(boxMargin, boxStartY, boxWidth, boxHeight);

  const leftX = boxMargin + 3;
  const leftMaxWidth = pageWidth / 2 - boxMargin - 10;
  let leftY = boxStartY + 6;

  doc.setFontSize(9);
  doc.setFont(undefined, "bold");
  doc.text("Amount in Words:", leftX, leftY);
  leftY += 5;
  doc.setFont(undefined, "normal");
  doc.setFontSize(8);
  const amountInWords = convertAmountToWords(grandTotal, firstItem.fc || "AED");
  const amountLines = doc.splitTextToSize(amountInWords, leftMaxWidth);
  doc.text(amountLines, leftX, leftY);
  leftY += amountLines.length * 4;

  leftY += 3;
  doc.setFontSize(9);
  doc.setFont(undefined, "bold");
  doc.text("Currency:", leftX, leftY);
  doc.setFont(undefined, "normal");
  doc.text(firstItem.fc || "AED", leftX + 20, leftY);

  leftY += 5;
  doc.setFont(undefined, "bold");
  // doc.text("Rate:", leftX, leftY);
  // doc.setFont(undefined, "normal");
  // doc.text((firstItem.rate || "1").toString(), leftX + 20, leftY);

  const rightLabelX = pageWidth / 2 + 10;
  const rightValueX = pageWidth - boxMargin - 3;
  let rightY = boxStartY + 6;

  doc.setFontSize(9);
  doc.setFont(undefined, "bold");

  doc.text("Gross Amount:", rightLabelX, rightY);
  doc.text(grossAmount.toFixed(2), rightValueX, rightY, { align: "right" });
  rightY += 0.5;
  doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
  rightY += 3.5;

  doc.text("Discount:", rightLabelX, rightY);
  doc.text(discount.toFixed(2), rightValueX, rightY, { align: "right" });
  rightY += 0.5;
  doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
  rightY += 3.5;

  doc.text("Taxable Amount:", rightLabelX, rightY);
  doc.text(taxableAmount.toFixed(2), rightValueX, rightY, { align: "right" });
  rightY += 0.5;
  doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
  rightY += 3.5;

  doc.text("VAT (5%):", rightLabelX, rightY);
  doc.text(vatAmount.toFixed(2), rightValueX, rightY, { align: "right" });
  rightY += 0.5;
  doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
  rightY += 3.5;

  doc.setFontSize(10);
  doc.text("Net Total:", rightLabelX, rightY);
  doc.text(grandTotal.toFixed(2), rightValueX, rightY, { align: "right" });

  currentY = boxStartY + boxHeight + 5;

  doc.setFontSize(9);
  doc.setFont(undefined, "bold");
  doc.text("REMARKS:", 15, currentY);
  doc.setFont(undefined, "normal");
  doc.setFontSize(8);
  doc.text(firstItem.remarks || "", 15, currentY + 4);
  currentY += 10;

  doc.setFont(undefined, "bold");
  doc.text("RECEIVED BY", 15, currentY);
  doc.text("PREPARED BY", pageWidth / 2, currentY, { align: "center" });
  doc.text(`For ${COMPANY_NAME}`, pageWidth - 15, currentY, { align: "right" });

  if (REPORT_FOOTER_IMAGE) {
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      drawFooter(doc, pageWidth, pageHeight, REPORT_FOOTER_IMAGE);
    }
  }
};
const PurchaseInvoiceWithOtherCosts = (
  doc,
  pageWidth,
  pageHeight,
  data,
  COMPANY_NAME,
  otherCosts = [],
  REPORT_HEADER_IMAGE = null,
  REPORT_FOOTER_IMAGE = null
) => {
  if (!data || data.length === 0) return;
  const firstItem = data[0];

  const headerHeight = REPORT_HEADER_IMAGE
    ? drawHeader(doc, pageWidth, REPORT_HEADER_IMAGE)
    : 0;
  let yPosition = headerHeight + 10;

  doc.setFontSize(20);
  doc.setFont(undefined, "bold");
  doc.setTextColor(0, 0, 0);
  doc.text("PURCHASE INVOICE", pageWidth / 2, yPosition, { align: "center" });
  yPosition += 10;

  const margin = 15;
  const boxGap = 2;
  const contentWidth = pageWidth - 2 * margin;
  const supplierBoxWidth = contentWidth * 0.7;
  const docBoxWidth = contentWidth * 0.3 - boxGap;
  const boxHeight = 25;

  doc.setFontSize(10);
  doc.setFont(undefined, "bold");
  doc.rect(margin, yPosition, supplierBoxWidth, boxHeight);
  doc.text(firstItem.accdesc || "", margin + 2, yPosition + 8);

  doc.setFont(undefined, "normal");
  doc.text(`TRN: ${firstItem.trn || ""}`, margin + 2, yPosition + 21);

  const detailsX = margin + supplierBoxWidth + boxGap;
  doc.rect(detailsX, yPosition, docBoxWidth, boxHeight);

  const labelX = detailsX + 2;
  const valueX = detailsX + 20;
  let detailsY = yPosition + 5;

  doc.setFontSize(9);
  doc.setFont(undefined, "normal");
  doc.text("PINV NO:", labelX, detailsY);
  doc.setFont(undefined, "bold");
  doc.text(firstItem.inv_no?.toString() || "", valueX, detailsY);

  detailsY += 5;
  doc.setFont(undefined, "normal");
  doc.text("DATE:", labelX, detailsY);
  const docDate = firstItem.date
    ? new Date(firstItem.date).toLocaleDateString("en-GB")
    : "";
  doc.text(docDate, valueX, detailsY);

  detailsY += 5;
  doc.text("REF:", labelX, detailsY);
  doc.setFont(undefined, "bold");
  doc.text(firstItem.ref?.toString() || "-", valueX, detailsY);

  detailsY += 5;
  doc.setFontSize(9);
  doc.setFont(undefined, "normal");
  doc.text("INV NO:", labelX, detailsY);
  doc.setFont(undefined, "bold");
  doc.text(firstItem.inv?.toString() || "", valueX, detailsY);

  // detailsY += 5;
  yPosition += boxHeight + 10;

  const leftMargin = 15;
  const rightMargin = 15;
  const usableWidth = pageWidth - leftMargin - rightMargin;

  const columns = [
    { header: "SN", ratio: 0.05, align: "center" },
    { header: "CODE", ratio: 0.12, align: "center" },
    { header: "DESCRIPTION", ratio: 0.3, align: "left" },
    { header: "UNIT", ratio: 0.08, align: "center" },
    { header: "QTY", ratio: 0.08, align: "center" },
    { header: "UNIT PRICE", ratio: 0.1, align: "right" },
    { header: "OTHER COST", ratio: 0.1, align: "right" },
    { header: "AMOUNT", ratio: 0.17, align: "right" },
  ];

  const columnStyles = {};
  columns.forEach((col, index) => {
    columnStyles[index] = {
      cellWidth: usableWidth * col.ratio,
      halign: col.align,
    };
  });

  const tableHead = [columns.map((col) => col.header)];

  // Build table body with proper mapping
  const tableBody = data.map((item, idx) => {
    const qty = Number(item.qty || item.tr_qty2 || 0) || 0;
    // determine unit price from common fields (fallback chain)
    const unitPrice =
      Number(
        item.funit_pric ?? item.unitPrice ?? item.price ?? item.rate ?? 0
      ) || 0;
    const baseAmount = qty * unitPrice;

    // line other cost = per unit * qty
    const lineOtherCost = item.POTHERCOST;

    // final line amount includes distributed other cost
    const lineAmount = baseAmount + lineOtherCost;

    // map fields to columns (adjust these keys as per your data shape)
    const code = item.code || item.item || item.ItemCode || item.partno || "";
    const desc = item.accdesc || item.desc || item.ItemDesc || "";
    const unit = item.unit || item.uom || item.Unit || "";

    return [
      idx + 1,
      code,
      desc,
      unit,
      qty.toString(),
      unitPrice.toFixed(2),
      lineOtherCost.toFixed(3),
      lineAmount.toFixed(2),
    ];
  });

  const tableStartY = yPosition;

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: tableStartY,
    theme: "grid",
    styles: {
      fontSize: 8,
      cellPadding: { top: 2, right: 2, bottom: 2, left: 2 },
      overflow: "linebreak",
      textColor: [0, 0, 0],
    },
    headStyles: {
      fontStyle: "bold",
      halign: "center",
      fillColor: [3, 135, 189],
      textColor: [250, 250, 250],
    },
    columnStyles,
    margin: { left: leftMargin, right: rightMargin },
    tableWidth: usableWidth,
  });

  let currentY = doc.lastAutoTable.finalY + 5;

  if (otherCosts && otherCosts.length > 0) {
    // Section Header with colored background
    doc.setFillColor(52, 73, 94); // Dark blue-gray
    doc.rect(leftMargin, currentY, usableWidth, 8, "F");

    doc.setFontSize(10);
    doc.setFont(undefined, "bold");
    doc.setTextColor(255, 255, 255);
    doc.text(
      `${firstItem.local ? "LOCAL" : "IMPORT"} EXPENSE BREAKDOWN`,
      leftMargin + 3,
      currentY + 5.5
    );
    doc.setTextColor(0, 0, 0);

    currentY += 10;

    const expenseColumns = [
      { header: "ACCOUNT", ratio: 0.12, align: "left" },
      { header: "DESCRIPTION", ratio: 0.28, align: "left" },
      { header: "REF", ratio: 0.15, align: "left" },
      { header: "CURRENCY", ratio: 0.08, align: "center" },
      { header: "FC AMOUNT", ratio: 0.1, align: "right" },
      { header: "RATE", ratio: 0.08, align: "right" },
      { header: "AED AMOUNT", ratio: 0.12, align: "right" },
      { header: "STATUS", ratio: 0.07, align: "center" },
    ];

    const expenseColStyles = {};
    expenseColumns.forEach((col, index) => {
      expenseColStyles[index] = {
        cellWidth: usableWidth * col.ratio,
        halign: col.align,
      };
    });

    const expenseHead = [expenseColumns.map((col) => col.header)];
    const expenseBody = otherCosts.map((cost) => {
      const fcAmount = Number(cost.curamount ?? cost.amount ?? 0) || 0;
      const rate = Number(cost.rate ?? 1) || 1;
      const aedAmount = fcAmount * rate;

      return [
        cost.account || "",
        cost.costc || "",
        cost.ref || cost.ttref || "-",
        cost.curno || "AED",
        fcAmount.toFixed(2),
        rate.toFixed(3),
        aedAmount.toFixed(2),
        // status column left blank if not provided
        cost.status1 || "",
      ];
    });

    // Add total row (AED)
    const totalAED = otherCosts.reduce((sum, cost) => {
      const fcAmount = Number(cost.curamount ?? cost.amount ?? 0) || 0;
      const rate = Number(cost.rate ?? 1) || 1;
      return sum + fcAmount * rate;
    }, 0);

    expenseBody.push([
      "",
      "",
      "",
      "",
      "",
      {
        content: "TOTAL:",
        colSpan: 2,
        styles: {
          halign: "right",
          fontStyle: "bold",
          fillColor: [240, 240, 240],
        },
      },
      {
        content: totalAED.toFixed(2),
        styles: { fontStyle: "bold", fillColor: [240, 240, 240] },
      },
      "",
    ]);

    autoTable(doc, {
      head: expenseHead,
      body: expenseBody,
      startY: currentY,
      theme: "striped",
      styles: {
        fontSize: 8,
        cellPadding: { top: 2.5, right: 2, bottom: 2.5, left: 2 },
        overflow: "linebreak",
        textColor: [0, 0, 0],
        lineColor: [200, 200, 200],
        lineWidth: 0.1,
      },
      headStyles: {
        fontStyle: "bold",
        halign: "center",
        fillColor: [41, 128, 185], // Modern blue
        textColor: [255, 255, 255],
        fontSize: 8.5,
      },
      alternateRowStyles: {
        fillColor: [245, 248, 250],
      },
      columnStyles: expenseColStyles,
      margin: { left: leftMargin, right: rightMargin },
      tableWidth: usableWidth,
    });

    currentY = doc.lastAutoTable.finalY + 10;
  }

  // Recalculate gross amount including distributed other costs (so totals reflect what's shown on lines)
  const grossAmount = tableBody.reduce((sum, r) => {
    // last column is AMOUNT (string)
    const val = Number(String(r[r.length - 1]).replace(/,/g, "")) || 0;
    return sum + val;
  }, 0);

  const otherCostTotal = (otherCosts || []).reduce((sum, cost) => {
    return sum + (Number(cost.amount ?? cost.curamount) || 0);
  }, 0);

  const discount = Number(firstItem.discount || 0);
  const taxableAmount = grossAmount - discount;
  const vatAmount = Number(firstItem.vatamt || 0);
  const roundOff = Number(firstItem.rdoff || 0);
  const grandTotal = taxableAmount + vatAmount + roundOff;

  const boxMargin = 15;
  const boxWidth = pageWidth - 2 * boxMargin;
  // const boxHeight = 35;
  const boxStartY = currentY;

  doc.setDrawColor(0);
  doc.setLineWidth(0.1);
  doc.rect(boxMargin, boxStartY, boxWidth, boxHeight);

  const leftX = boxMargin + 3;
  const leftMaxWidth = pageWidth / 2 - boxMargin - 10;
  let leftY = boxStartY + 6;

  doc.setFontSize(9);
  doc.setFont(undefined, "bold");
  doc.text("Amount in Words:", leftX, leftY);
  leftY += 5;
  doc.setFont(undefined, "normal");
  doc.setFontSize(8);
  const amountInWords = convertAmountToWords(grandTotal, firstItem.fc || "AED");
  const amountLines = doc.splitTextToSize(amountInWords, leftMaxWidth);
  doc.text(amountLines, leftX, leftY);
  leftY += amountLines.length * 4;

  leftY += 3;
  doc.setFontSize(9);
  doc.setFont(undefined, "bold");
  doc.text("Currency:", leftX, leftY);
  doc.setFont(undefined, "normal");
  doc.text(firstItem.fc || "AED", leftX + 20, leftY);

  const rightLabelX = pageWidth / 2 + 10;
  const rightValueX = pageWidth - boxMargin - 3;
  let rightY = boxStartY + 6;

  doc.setFontSize(9);
  doc.setFont(undefined, "bold");

  doc.text("Items Total:", rightLabelX, rightY);
  doc.text(grossAmount.toFixed(2), rightValueX, rightY, { align: "right" });
  rightY += 4;

  doc.text("Discount:", rightLabelX, rightY);
  doc.text(discount.toFixed(2), rightValueX, rightY, { align: "right" });
  rightY += 0.5;
  doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
  rightY += 3.5;

  doc.text("Taxable Amount:", rightLabelX, rightY);
  doc.text(taxableAmount.toFixed(2), rightValueX, rightY, { align: "right" });
  rightY += 4;

  doc.text("VAT (5%):", rightLabelX, rightY);
  doc.text(vatAmount.toFixed(2), rightValueX, rightY, { align: "right" });
  rightY += 0.5;
  doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
  rightY += 3.5;

  doc.setFontSize(10);
  doc.text("Net Total:", rightLabelX, rightY);
  doc.text(grandTotal.toFixed(2), rightValueX, rightY, { align: "right" });

  currentY = boxStartY + boxHeight + 5;

  doc.setFontSize(9);
  doc.setFont(undefined, "bold");
  doc.text("REMARKS:", 15, currentY);
  doc.setFont(undefined, "normal");
  doc.setFontSize(8);
  doc.text(firstItem.remarks || "", 15, currentY + 4);
  currentY += 10;

  doc.setFont(undefined, "bold");
  doc.text("RECEIVED BY", 15, currentY);
  doc.text("PREPARED BY", pageWidth / 2, currentY, { align: "center" });
  doc.text(`For ${COMPANY_NAME}`, pageWidth - 15, currentY, { align: "right" });

  if (REPORT_FOOTER_IMAGE) {
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      drawFooter(doc, pageWidth, pageHeight, REPORT_FOOTER_IMAGE);
    }
  }
};

// Generic Layout without Header (WITH HEADER AND FOOTER)
const GenericWithoutHeaderLayoutPrint = (
  doc,
  pageWidth,
  pageHeight,
  data,
  COMPANY_NAME,
  config,
  includeCode = false,
  REPORT_HEADER_IMAGE = null,
  REPORT_FOOTER_IMAGE = null
) => {
  if (!data || data.length === 0) return;
  const firstItem = data[0];

  // Draw header
  const headerHeight = drawHeader(doc, pageWidth, REPORT_HEADER_IMAGE);
  let yPosition = headerHeight + 10;

  // ==== Title ====
  doc.setFontSize(20);
  doc.setFont(undefined, "bold");
  doc.setTextColor(0, 0, 0);
  doc.text(config.title, pageWidth / 2, yPosition, { align: "center" });
  yPosition += 10;

  // ==== Company Info & Document Info Boxes ====
  const margin = 15;
  const boxGap = 2;
  const contentWidth = pageWidth - 2 * margin;
  const companyBoxWidth = contentWidth * 0.7;
  const docBoxWidth = contentWidth * 0.3 - boxGap;
  const boxHeight = 25;

  // --- Company Info Box (70%)
  doc.setFontSize(10);
  doc.setFont(undefined, "bold");
  doc.rect(margin, yPosition, companyBoxWidth, boxHeight);
  doc.text(
    firstItem.custref || firstItem.tr_desc || "",
    margin + 2,
    yPosition + 8
  );

  doc.setFont(undefined, "normal");
  doc.text(`TEL: ${firstItem.tel || "-"}     FAX:`, margin + 2, yPosition + 14);
  doc.setFont(undefined, "bold");
  doc.text(
    `CLIENT TRN: ${firstItem.governor || "0"}`,
    margin + 2,
    yPosition + 21
  );

  // --- Document Details Box (30%)
  const detailsX = margin + companyBoxWidth + boxGap;
  doc.rect(detailsX, yPosition, docBoxWidth, boxHeight);

  const labelX = detailsX + 2;
  const valueX = detailsX + 20;
  let detailsY = yPosition + 5;

  doc.setFontSize(9);
  doc.setFont(undefined, "normal");
  doc.text(config.numberLabel, labelX, detailsY);
  doc.setFont(undefined, "bold");
  doc.text(
    firstItem[config.numberField]?.toString() || firstItem.q_no || "",
    valueX,
    detailsY
  );

  detailsY += 5;
  doc.setFont(undefined, "normal");
  doc.text(config.dateLabel, labelX, detailsY);
  const docDate = firstItem[config.dateField]
    ? new Date(firstItem[config.dateField]).toLocaleDateString("en-GB")
    : "";
  doc.text(docDate, valueX, detailsY);

  // Dynamic detail fields based on document type
  config.detailFields.forEach((field) => {
    detailsY += 5;
    doc.setFont(undefined, "normal");
    doc.text(field.label, labelX, detailsY);
    doc.setFont(undefined, "bold");
    doc.text(firstItem[field.field]?.toString() || "-", valueX, detailsY);
  });

  yPosition += boxHeight + 10;

  // ==== Table Section ====
  const leftMargin = 15;
  const rightMargin = 15;
  const usableWidth = pageWidth - leftMargin - rightMargin;

  const columns = includeCode
    ? config.columns.withCode
    : config.columns.withoutCode;
  const columnStyles = {};
  columns.forEach((col, index) => {
    columnStyles[index] = {
      cellWidth: usableWidth * col.ratio,
      halign: col.align,
    };
  });

  const tableHead = [columns.map((col) => col.header)];
  const tableBody = generateTableRows(data, config, includeCode);

  const tableStartY = yPosition;
  const footerHeight = 20;
  const spaceForTable = config.showPricing
    ? pageHeight - footerHeight - 160
    : pageHeight - footerHeight - 140;
  const estimatedRowHeight = 10;
  const currentTableHeight = tableBody.length * estimatedRowHeight;
  const remainingRows = Math.floor(
    (spaceForTable - currentTableHeight) / estimatedRowHeight
  );

  for (let i = 0; i < remainingRows; i++) {
    tableBody.push(Array(columns.length).fill(""));
  }

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: tableStartY,
    theme: "grid",
    styles: {
      fontSize: 8,
      cellPadding: { top: 2, right: 2, bottom: 2, left: 2 },
      overflow: "linebreak",
      textColor: [0, 0, 0],
    },
    headStyles: {
      fontStyle: "bold",
      halign: "center",
      fillColor: [3, 135, 189],
      textColor: [250, 250, 250],
    },
    columnStyles,
    margin: { left: leftMargin, right: rightMargin },
    tableWidth: includeCode ? "auto" : usableWidth,
    didDrawCell: function (data) {
      const cell = data.cell;
      if (data.section === "body" || data.section === "head") {
        doc.setDrawColor(255);
        doc.setLineWidth(0.1);
        doc.line(cell.x, cell.y, cell.x + cell.width, cell.y);
      }
    },
  });

  let currentY = doc.lastAutoTable.finalY + 5;

  // ==== Totals Section (for Sales Orders and Quotations) ====
  if (config.showPricing) {
    const grossAmount = data.reduce((sum, item) => {
      const qty = item.tr_qty || item.so_qty || 0;
      const unitCost = item.unit_cost || item.unit_ppric || item.rate || 0;
      return sum + qty * unitCost;
    }, 0);

    const discount = firstItem.discount || 0;
    const taxableAmount = grossAmount - discount;
    const vatRate = firstItem.deliv_site === "VAT Applied" ? 5 : 0;
    const vatAmount = taxableAmount * (vatRate / 100);
    const grandTotal = taxableAmount + vatAmount;

    const boxMargin = 15;
    const boxWidth = pageWidth - 2 * boxMargin;
    const boxHeight = 35;
    const boxStartY = currentY;

    doc.setDrawColor(0);
    doc.setLineWidth(0.1);
    doc.rect(boxMargin, boxStartY, boxWidth, boxHeight);

    // Left section
    const leftX = boxMargin + 3;
    const leftMaxWidth = pageWidth / 2 - boxMargin - 10; // Max width for left section
    let leftY = boxStartY + 6;

    doc.setFontSize(9);
    doc.setFont(undefined, "bold");
    doc.text("Amount in Words:", leftX, leftY);
    leftY += 5;
    doc.setFont(undefined, "normal");
    doc.setFontSize(8);
    const amountInWords = convertAmountToWords(
      grandTotal,
      firstItem.fc || "AED"
    );
    // Split text to fit within left section width
    const amountLines = doc.splitTextToSize(amountInWords, leftMaxWidth);
    doc.text(amountLines, leftX, leftY);
    leftY += amountLines.length * 4; // Adjust spacing based on number of lines

    leftY += 3;
    doc.setFontSize(9);
    doc.setFont(undefined, "bold");
    doc.text("Payment:", leftX, leftY);
    doc.setFont(undefined, "normal");
    doc.text(firstItem.payment_terms || "-", leftX + 20, leftY);

    leftY += 5;
    doc.setFont(undefined, "bold");
    doc.text("Delivery:", leftX, leftY);
    doc.setFont(undefined, "normal");
    doc.text(firstItem.delivery_terms || "-", leftX + 20, leftY);

    // Right section
    const rightLabelX = pageWidth / 2 + 10;
    const rightValueX = pageWidth - boxMargin - 3;
    let rightY = boxStartY + 6;

    doc.setFontSize(9);
    doc.setFont(undefined, "bold");

    // Gross Amount
    doc.text("Gross Amount:", rightLabelX, rightY);
    doc.text(grossAmount.toFixed(2), rightValueX, rightY, { align: "right" });
    rightY += 0.5;
    doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
    rightY += 3.5;

    // Discount
    doc.text("Discount:", rightLabelX, rightY);
    doc.text(discount.toFixed(2), rightValueX, rightY, { align: "right" });
    rightY += 0.5;
    doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
    rightY += 3.5;

    // Taxable Amount
    doc.text("Taxable Amount:", rightLabelX, rightY);
    doc.text(taxableAmount.toFixed(2), rightValueX, rightY, { align: "right" });
    rightY += 0.5;
    doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
    rightY += 3.5;

    // VAT
    doc.text(`VAT (${vatRate}%):`, rightLabelX, rightY);
    doc.text(vatAmount.toFixed(2), rightValueX, rightY, { align: "right" });
    rightY += 0.5;
    doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
    rightY += 3.5;

    // Net Total (no underline)
    doc.setFontSize(10);
    doc.text("Net Total:", rightLabelX, rightY);
    doc.text(grandTotal.toFixed(2), rightValueX, rightY, { align: "right" });

    currentY = boxStartY + boxHeight + 5;
  } else {
    currentY += 10;
  }

  // ==== Footer Section (Signature area) ====
  doc.setFontSize(9);
  doc.setFont(undefined, "bold");
  doc.text("REMARKS:", 15, currentY);
  currentY += 10;

  doc.text(config.footerLeft, 15, currentY);
  doc.text(firstItem.sale_man || "SUN0020", pageWidth / 2, currentY, {
    align: "center",
  });
  doc.text(`For ${COMPANY_NAME}`, pageWidth - 15, currentY, {
    align: "right",
  });

  // Draw footer on all pages
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    drawFooter(doc, pageWidth, pageHeight, REPORT_FOOTER_IMAGE);
  }
};

// Generic Layout with Header (Pre-printed paper)
const GenericWithHeaderLayoutPrint = (
  doc,
  pageWidth,
  pageHeight,
  data,
  COMPANY_NAME,
  config,
  includeCode = false
) => {
  if (!data || data.length === 0) return;
  const firstItem = data[0];

  // === Pre-printed paper spacing ===
  const topMargin = 45;
  const bottomMargin = 35;
  let yPosition = topMargin;

  // ==== Header ====
  doc.setFontSize(20);
  doc.setFont(undefined, "bold");
  doc.text(config.title, pageWidth / 2, yPosition, { align: "center" });
  yPosition += 10;

  // ==== Company Info & Document Info Boxes ====
  const margin = 15;
  const boxGap = 2;
  const contentWidth = pageWidth - 2 * margin;
  const companyBoxWidth = contentWidth * 0.7;
  const docBoxWidth = contentWidth * 0.3 - boxGap;
  const boxHeight = 25;

  // --- Company Info Box (70%)
  doc.setFontSize(10);
  doc.setFont(undefined, "bold");
  doc.rect(margin, yPosition, companyBoxWidth, boxHeight);
  doc.text(
    firstItem.custref || firstItem.tr_desc || "",
    margin + 2,
    yPosition + 8
  );

  doc.setFont(undefined, "normal");
  doc.text(`TEL: ${firstItem.tel || "-"}     FAX:`, margin + 2, yPosition + 14);
  doc.setFont(undefined, "bold");
  doc.text(
    `CLIENT TRN: ${firstItem.governor || "0"}`,
    margin + 2,
    yPosition + 21
  );

  // --- Document Details Box (30%)
  const detailsX = margin + companyBoxWidth + boxGap;
  doc.rect(detailsX, yPosition, docBoxWidth, boxHeight);

  const labelX = detailsX + 2;
  const valueX = detailsX + 20;
  let detailsY = yPosition + 5;

  doc.setFontSize(9);
  doc.setFont(undefined, "normal");
  doc.text(config.numberLabel, labelX, detailsY);
  doc.setFont(undefined, "bold");
  doc.text(
    firstItem[config.numberField]?.toString() || firstItem.q_no || "",
    valueX,
    detailsY
  );

  detailsY += 5;
  doc.setFont(undefined, "normal");
  doc.text(config.dateLabel, labelX, detailsY);
  const docDate = firstItem[config.dateField]
    ? new Date(firstItem[config.dateField]).toLocaleDateString("en-GB")
    : "";
  doc.text(docDate, valueX, detailsY);

  // Dynamic detail fields based on document type
  config.detailFields.forEach((field) => {
    detailsY += 5;
    doc.setFont(undefined, "normal");
    doc.text(field.label, labelX, detailsY);
    doc.setFont(undefined, "bold");
    doc.text(firstItem[field.field]?.toString() || "-", valueX, detailsY);
  });

  yPosition += boxHeight + 10;

  // ==== Table Section ====
  const leftMargin = 15;
  const rightMargin = 15;
  const usableWidth = pageWidth - leftMargin - rightMargin;

  const columns = includeCode
    ? config.columns.withCode
    : config.columns.withoutCode;
  const columnStyles = {};
  columns.forEach((col, index) => {
    columnStyles[index] = {
      cellWidth: usableWidth * col.ratio,
      halign: col.align,
    };
  });

  const tableHead = [columns.map((col) => col.header)];
  const tableBody = generateTableRows(data, config, includeCode);

  const tableStartY = yPosition;
  const usableHeight =
    pageHeight - bottomMargin - tableStartY - (config.showPricing ? 80 : 60);
  const estimatedRowHeight = 10;
  const currentTableHeight = tableBody.length * estimatedRowHeight;
  const remainingRows = Math.floor(
    (usableHeight - currentTableHeight) / estimatedRowHeight
  );

  for (let i = 0; i < remainingRows; i++) {
    tableBody.push(Array(columns.length).fill(""));
  }

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: tableStartY,
    theme: "grid",
    styles: {
      fontSize: 8,
      cellPadding: { top: 2, right: 2, bottom: 2, left: 2 },
      overflow: "linebreak",
      textColor: [0, 0, 0],
      lineWidth: 0,
    },
    headStyles: {
      fontStyle: "bold",
      halign: "center",
      fillColor: [3, 135, 189],
      textColor: [250, 250, 250],
    },
    columnStyles,
    margin: {
      left: leftMargin,
      right: rightMargin,
      top: topMargin,
      bottom: bottomMargin,
    },
    tableWidth: includeCode ? "auto" : usableWidth,
    didDrawCell: function (data) {
      const { cell, table } = data;
      const { x, y, width, height } = cell;

      doc.setDrawColor(0);
      doc.setLineWidth(0.1);

      if (cell.x === table.body[0]?.cells?.[0]?.x) {
        doc.line(x, y, x, y + height);
      }

      doc.line(x + width, y, x + width, y + height);

      if (data.section === "head") {
        doc.line(x, y, x + width, y);
      }

      if (data.section === "body" && data.row.index === table.body.length - 1) {
        doc.line(x, y + height, x + width, y + height);
      }
    },
  });

  let currentY = doc.lastAutoTable.finalY + 5;

  // ==== Totals Section (for Sales Orders and Quotations) ====
  if (config.showPricing) {
    const grossAmount = data.reduce((sum, item) => {
      const qty = item.tr_qty || item.so_qty || 0;
      const unitCost = item.unit_cost || item.unit_ppric || item.rate || 0;
      return sum + qty * unitCost;
    }, 0);

    const discount = firstItem.discount || 0;
    const taxableAmount = grossAmount - discount;
    const vatRate = firstItem.deliv_site === "VAT Applied" ? 5 : 0;
    const vatAmount = taxableAmount * (vatRate / 100);
    const grandTotal = taxableAmount + vatAmount;

    const boxMargin = 15;
    const boxWidth = pageWidth - 2 * boxMargin;
    const boxHeight = 35;
    const boxStartY = currentY;

    doc.setDrawColor(0);
    doc.setLineWidth(0.1);
    doc.rect(boxMargin, boxStartY, boxWidth, boxHeight);

    // Left section
    const leftX = boxMargin + 3;
    const leftMaxWidth = pageWidth / 2 - boxMargin - 10; // Max width for left section
    let leftY = boxStartY + 6;

    doc.setFontSize(9);
    doc.setFont(undefined, "bold");
    doc.text("Amount in Words:", leftX, leftY);
    leftY += 5;
    doc.setFont(undefined, "normal");
    doc.setFontSize(8);
    const amountInWords = convertAmountToWords(
      grandTotal,
      firstItem.fc || "AED"
    );
    // Split text to fit within left section width
    const amountLines = doc.splitTextToSize(amountInWords, leftMaxWidth);
    doc.text(amountLines, leftX, leftY);
    leftY += amountLines.length * 4; // Adjust spacing based on number of lines

    leftY += 3;
    doc.setFontSize(9);
    doc.setFont(undefined, "bold");
    doc.text("Payment:", leftX, leftY);
    doc.setFont(undefined, "normal");
    doc.text(firstItem.payment_terms || "-", leftX + 20, leftY);

    leftY += 5;
    doc.setFont(undefined, "bold");
    doc.text("Delivery:", leftX, leftY);
    doc.setFont(undefined, "normal");
    doc.text(firstItem.delivery_terms || "-", leftX + 20, leftY);

    // Right section
    const rightLabelX = pageWidth / 2 + 10;
    const rightValueX = pageWidth - boxMargin - 3;
    let rightY = boxStartY + 6;

    doc.setFontSize(9);
    doc.setFont(undefined, "bold");

    // Gross Amount
    doc.text("Gross Amount:", rightLabelX, rightY);
    doc.text(grossAmount.toFixed(2), rightValueX, rightY, { align: "right" });
    rightY += 0.5;
    doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
    rightY += 3.5;

    // Discount
    doc.text("Discount:", rightLabelX, rightY);
    doc.text(discount.toFixed(2), rightValueX, rightY, { align: "right" });
    rightY += 0.5;
    doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
    rightY += 3.5;

    // Taxable Amount
    doc.text("Taxable Amount:", rightLabelX, rightY);
    doc.text(taxableAmount.toFixed(2), rightValueX, rightY, { align: "right" });
    rightY += 0.5;
    doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
    rightY += 3.5;

    // VAT
    doc.text(`VAT (${vatRate}%):`, rightLabelX, rightY);
    doc.text(vatAmount.toFixed(2), rightValueX, rightY, { align: "right" });
    rightY += 0.5;
    doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
    rightY += 3.5;

    // Net Total
    doc.setFontSize(10);
    doc.text("Net Total:", rightLabelX, rightY);
    doc.text(grandTotal.toFixed(2), rightValueX, rightY, { align: "right" });

    currentY = boxStartY + boxHeight + 5;
  } else {
    currentY += 10;
  }

  // ==== Footer Section ====
  doc.setFontSize(9);
  doc.setFont(undefined, "bold");
  doc.text("REMARKS:", 15, currentY);
  currentY += 10;

  doc.text(config.footerLeft, 15, currentY);
  doc.text(firstItem.sale_man || "SUN0020", pageWidth / 2, currentY, {
    align: "center",
  });
  doc.text(`For ${COMPANY_NAME}`, pageWidth - 15, currentY, {
    align: "right",
  });

  // Page numbering
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setFont(undefined, "normal");
    doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, pageHeight - 10, {
      align: "center",
    });
  }
};
const SalesReturnTemplate = (
  doc,
  pageWidth,
  pageHeight,
  data,
  COMPANY_NAME,
  config,
  REPORT_HEADER_IMAGE = null,
  REPORT_FOOTER_IMAGE = null,
  includeCode = true
) => {
  if (!data || data.length === 0) return;
  const firstItem = data[0];

  // Draw header
  const headerHeight = drawHeader(doc, pageWidth, REPORT_HEADER_IMAGE);
  let yPosition = headerHeight + 4;

  // ==== Modern Title Section ====
  doc.setFontSize(18);
  doc.setFont(undefined, "bold");
  doc.setTextColor(30, 30, 30);
  doc.text(config.title, pageWidth / 2, yPosition, { align: "center" });

  yPosition += 6;

  // ==== Clean Info Cards Layout ====
  const margin = 15;
  const cardGap = 3;
  const contentWidth = pageWidth - 2 * margin;
  const customerCardWidth = contentWidth * 0.68;
  const docCardWidth = contentWidth * 0.32 - cardGap;
  const cardHeight = 30;
  const topMargin = 45;
  const bottomMargin = 35;

  // Customer Info Card - Clean white with subtle border
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, yPosition, customerCardWidth, cardHeight, 2, 2);

  doc.setFontSize(9);
  doc.setFont(undefined, "bold");
  doc.setTextColor(100, 100, 100);
  doc.text("CUSTOMER DETAILS", margin + 3, yPosition + 5);

  doc.setFontSize(10);
  doc.setFont(undefined, "bold");
  doc.setTextColor(30, 30, 30);
  doc.text(
    firstItem.tr_desc || firstItem.custref || "",
    margin + 3,
    yPosition + 11
  );

  doc.setFont(undefined, "normal");
  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  doc.text(`Tel: ${firstItem.tel || "-"}`, margin + 3, yPosition + 17);
  doc.text(`TRN: ${firstItem.governor || ""}`, margin + 3, yPosition + 23);

  // Document Details Card - Minimal design
  const docCardX = margin + customerCardWidth + cardGap;
  doc.roundedRect(docCardX, yPosition, docCardWidth, cardHeight, 2, 2);

  const labelX = docCardX + 3;
  const valueX = docCardX + docCardWidth - 3;
  let detailY = yPosition + 6;

  doc.setFontSize(8);
  doc.setFont(undefined, "normal");
  doc.setTextColor(100, 100, 100);

  // SR Number
  doc.text(config.numberLabel, labelX, detailY);
  doc.setFont(undefined, "bold");
  doc.setTextColor(30, 30, 30);
  doc.text(firstItem[config.numberField]?.toString() || "", valueX, detailY, {
    align: "right",
  });

  detailY += 6;
  doc.setFont(undefined, "normal");
  doc.setTextColor(100, 100, 100);
  doc.text(config.dateLabel, labelX, detailY);
  doc.setFont(undefined, "bold");
  doc.setTextColor(30, 30, 30);
  const docDate = firstItem[config.dateField]
    ? new Date(firstItem[config.dateField]).toLocaleDateString("en-GB")
    : "";
  doc.text(docDate, valueX, detailY, { align: "right" });

  // Dynamic detail fields
  config.detailFields.forEach((field) => {
    detailY += 6;
    doc.setFont(undefined, "normal");
    doc.setTextColor(100, 100, 100);
    doc.text(field.label, labelX, detailY);
    doc.setFont(undefined, "bold");
    doc.setTextColor(30, 30, 30);
    const fieldValue = firstItem[field.field]?.toString() || "-";
    // Truncate if too long
    const maxWidth = docCardWidth - 6;
    const truncated = doc.splitTextToSize(fieldValue, maxWidth)[0];
    doc.text(truncated, valueX, detailY, { align: "right" });
  });

  yPosition += cardHeight + 3;

  // ==== Return Reason Section (Minimal Header Style with Red Label) ====
  if (firstItem.Reason_of_Return || firstItem.Condition_of_Part) {
    const sectionHeight = 8;
    const sectionY = yPosition;

    // Subtle light-gray divider line
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.2);
    doc.line(
      margin,
      sectionY + sectionHeight + 1,
      margin + contentWidth,
      sectionY + sectionHeight + 1
    );

    doc.setFontSize(8.5);
    doc.setFont(undefined, "bold");
    doc.setTextColor(200, 30, 30); // deep red
    doc.text("RETURN REASON:", margin, sectionY + 6);

    // 🩶 Reason text (gray, normal)
    const returnInfo = `${(
      firstItem.Reason_of_Return || ""
    ).toUpperCase()} - ${(firstItem.Condition_of_Part || "").toUpperCase()}`;
    doc.setFont(undefined, "normal");
    doc.setTextColor(80, 80, 80);
    doc.text(returnInfo, margin + 35, sectionY + 6);

    yPosition += sectionHeight + 4;
  }

  // ==== Table Section ====
  const leftMargin = 15;
  const rightMargin = 15;
  const usableWidth = pageWidth - leftMargin - rightMargin;

  const columns = includeCode
    ? config.columns.withCode
    : config.columns.withoutCode;
  const columnStyles = {};
  columns.forEach((col, index) => {
    columnStyles[index] = {
      cellWidth: usableWidth * col.ratio,
      halign: col.align,
    };
  });

  const tableHead = [columns.map((col) => col.header)];
  const tableBody = generateTableRows(data, config, includeCode);

  const tableStartY = yPosition;
  const usableHeight =
    pageHeight - bottomMargin - tableStartY - (config.showPricing ? 80 : 60);
  const estimatedRowHeight = 10;
  const currentTableHeight = tableBody.length * estimatedRowHeight;
  const remainingRows = Math.floor(
    (usableHeight - currentTableHeight) / estimatedRowHeight
  );

  for (let i = 0; i < remainingRows; i++) {
    tableBody.push(Array(columns.length).fill(""));
  }

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: tableStartY,
    theme: "grid",
    styles: {
      fontSize: 8,
      cellPadding: { top: 2, right: 2, bottom: 2, left: 2 },
      overflow: "linebreak",
      textColor: [0, 0, 0],
      lineWidth: 0,
    },
    headStyles: {
      fontStyle: "bold",
      halign: "center",
      fillColor: [3, 135, 189],
      textColor: [250, 250, 250],
    },
    columnStyles,
    margin: {
      left: leftMargin,
      right: rightMargin,
      top: topMargin,
      bottom: bottomMargin,
    },
    tableWidth: includeCode ? "auto" : usableWidth,
    didDrawCell: function (data) {
      const { cell, table } = data;
      const { x, y, width, height } = cell;

      doc.setDrawColor(0);
      doc.setLineWidth(0.1);

      if (cell.x === table.body[0]?.cells?.[0]?.x) {
        doc.line(x, y, x, y + height);
      }

      doc.line(x + width, y, x + width, y + height);

      if (data.section === "head") {
        doc.line(x, y, x + width, y);
      }

      if (data.section === "body" && data.row.index === table.body.length - 1) {
        doc.line(x, y + height, x + width, y + height);
      }
    },
  });

  let currentY = doc.lastAutoTable.finalY + 6;

  // ==== Calculations ====
  const grossAmount = data.reduce((sum, item) => {
    const qty = item.tr_qty || 0;
    const unitPrice = item.unit_ppric || item.unit_price || 0;
    return sum + qty * unitPrice;
  }, 0);

  const discount = firstItem.disc_amt || 0;
  const taxableAmount = grossAmount - discount;
  const vatAmount = taxableAmount * 0.05;
  const grandTotal = taxableAmount + vatAmount;

  // ==== Modern Totals Section ====
  const boxMargin = 15;
  const boxWidth = pageWidth - 2 * boxMargin;
  const boxHeight = 32;
  const boxStartY = currentY;

  // Clean border
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.3);
  doc.roundedRect(boxMargin, boxStartY, boxWidth, boxHeight, 2, 2);

  // Left section - Amount in Words
  const leftX = boxMargin + 3;
  const leftMaxWidth = pageWidth / 2 - boxMargin - 8;
  let leftY = boxStartY + 6;

  doc.setFontSize(8);
  doc.setFont(undefined, "bold");
  doc.setTextColor(100, 100, 100);
  doc.text("AMOUNT IN WORDS:", leftX, leftY);
  leftY += 5;
  doc.setFont(undefined, "normal");
  doc.setFontSize(8);
  doc.setTextColor(30, 30, 30);
  const amountInWords = convertAmountToWords(grandTotal, firstItem.fc || "AED");
  const amountLines = doc.splitTextToSize(amountInWords, leftMaxWidth);
  doc.text(amountLines, leftX, leftY);
  leftY += amountLines.length * 4;

  leftY += 2;
  doc.setFontSize(7);
  doc.setFont(undefined, "normal");
  doc.setTextColor(120, 120, 120);
  doc.text(`Payment: ${firstItem.payment || "N/A"}`, leftX, leftY);

  // Right section - Totals with modern styling
  const rightLabelX = pageWidth / 2 + 8;
  const rightValueX = pageWidth - boxMargin - 3;
  let rightY = boxStartY + 6;

  doc.setFontSize(8);
  doc.setFont(undefined, "normal");
  doc.setTextColor(100, 100, 100);

  // Gross Amount
  doc.text("Gross Amount", rightLabelX, rightY);
  doc.setFont(undefined, "bold");
  doc.setTextColor(30, 30, 30);
  doc.text(grossAmount.toFixed(2), rightValueX, rightY, { align: "right" });
  rightY += 5;

  // Discount
  doc.setFont(undefined, "normal");
  doc.setTextColor(100, 100, 100);
  doc.text("Discount", rightLabelX, rightY);
  doc.setFont(undefined, "bold");
  doc.setTextColor(30, 30, 30);
  doc.text(discount.toFixed(2), rightValueX, rightY, { align: "right" });
  rightY += 5;

  // Taxable Amount
  doc.setFont(undefined, "normal");
  doc.setTextColor(100, 100, 100);
  doc.text("Taxable Amount", rightLabelX, rightY);
  doc.setFont(undefined, "bold");
  doc.setTextColor(30, 30, 30);
  doc.text(taxableAmount.toFixed(2), rightValueX, rightY, { align: "right" });
  rightY += 5;

  // VAT
  doc.setFont(undefined, "normal");
  doc.setTextColor(100, 100, 100);
  doc.text("VAT (5%)", rightLabelX, rightY);
  doc.setFont(undefined, "bold");
  doc.setTextColor(30, 30, 30);
  doc.text(vatAmount.toFixed(2), rightValueX, rightY, { align: "right" });

  // Subtle line before total
  rightY += 1;
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.3);
  doc.line(rightLabelX, rightY, rightValueX, rightY);
  rightY += 4;

  // Grand Total
  doc.setFontSize(9);
  doc.setFont(undefined, "bold");
  doc.setTextColor(30, 30, 30);
  doc.text("Total Incl. VAT", rightLabelX, rightY);
  doc.text(grandTotal.toFixed(2), rightValueX, rightY, { align: "right" });

  currentY = boxStartY + boxHeight + 10;

  // ==== Clean Footer Section ====
  doc.setFontSize(8);
  doc.setFont(undefined, "bold");
  doc.setTextColor(100, 100, 100);
  doc.text("REMARKS:", 15, currentY);
  doc.setFont(undefined, "normal");
  doc.setFontSize(7);
  doc.setTextColor(80, 80, 80);
  const remarks =
    firstItem.comments ||
    "Please inspect returned items immediately upon receipt.";
  doc.text(remarks, 15, currentY + 4);

  currentY += 14;

  // Signature section - Minimal design
  doc.setFontSize(8);
  doc.setFont(undefined, "bold");
  doc.setTextColor(60, 60, 60);
  doc.text(config.footerLeft, 15, currentY);
  doc.text("APPROVED BY", pageWidth / 2, currentY, { align: "center" });
  doc.text(`For ${COMPANY_NAME}`, pageWidth - 15, currentY, { align: "right" });

  // Clean signature lines
  currentY += 12;
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.3);
  doc.line(15, currentY, 55, currentY);
  doc.line(pageWidth / 2 - 20, currentY, pageWidth / 2 + 20, currentY);
  doc.line(pageWidth - 55, currentY, pageWidth - 15, currentY);

  // Date labels under signature lines
  doc.setFontSize(6);
  doc.setFont(undefined, "normal");
  doc.setTextColor(120, 120, 120);
  doc.text("Date: ___________", 15, currentY + 4);
  doc.text("Date: ___________", pageWidth / 2 - 20, currentY + 4);
  doc.text("Date: ___________", pageWidth - 55, currentY + 4);

  // Draw footer on all pages
  const pageCount = doc.internal.getNumberOfPages();
  const FOOTER_HEIGHT = 30;

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);

    doc.setFontSize(7);
    doc.setFont(undefined, "normal");
    doc.setTextColor(150, 150, 150);

    const pageNumberY = pageHeight - FOOTER_HEIGHT - 2;
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - 15, pageNumberY, {
      align: "right",
    });

    drawFooter(doc, pageWidth, pageHeight, REPORT_FOOTER_IMAGE);
  }
};

const generatePurchaseInvoicePDF = (
  doc,
  pageWidth,
  pageHeight,
  templateId,
  data,
  COMPANY_NAME,
  otherCosts = [],
  REPORT_HEADER_IMAGE = null,
  REPORT_FOOTER_IMAGE = null
) => {
  if (!data || data.length === 0) return;

  switch (templateId) {
    case "purchase_template1":
      // Standard Purchase Invoice (like Proforma)
      PurchaseInvoiceStandard(
        doc,
        pageWidth,
        pageHeight,
        data,
        COMPANY_NAME,
        REPORT_HEADER_IMAGE,
        REPORT_FOOTER_IMAGE
      );
      break;

    case "purchase_template2":
      // Purchase Invoice with Other Costs
      PurchaseInvoiceWithOtherCosts(
        doc,
        pageWidth,
        pageHeight,
        data,
        COMPANY_NAME,
        otherCosts,
        REPORT_HEADER_IMAGE,
        REPORT_FOOTER_IMAGE
      );
      break;

    default:
      // Default to standard template
      PurchaseInvoiceStandard(
        doc,
        pageWidth,
        pageHeight,
        data,
        COMPANY_NAME,
        REPORT_HEADER_IMAGE,
        REPORT_FOOTER_IMAGE
      );
  }
};

export {
  PurchaseInvoiceStandard,
  PurchaseInvoiceWithOtherCosts,
  generatePurchaseInvoicePDF,
};
const generatePDF = (
  doc,
  pageWidth,
  pageHeight,
  templateId,
  data,
  COMPANY_NAME,
  docType = "delivery_order", //  "sales_order", "delivery_order", "quotation"
  REPORT_HEADER_IMAGE = null,
  REPORT_FOOTER_IMAGE = null,
  otherCosts = []
) => {
  if (!data || data.length === 0) return;

  const config = getDocumentConfig(docType);

  if (docType === "purchase_invoice") {
    generatePurchaseInvoicePDF(
      doc,
      pageWidth,
      pageHeight,
      templateId,
      data,
      COMPANY_NAME,
      otherCosts,
      REPORT_HEADER_IMAGE,
      REPORT_FOOTER_IMAGE
    );
    return;
  }
  if (docType === "sales_return" && templateId === "sret_template1") {
    SalesReturnTemplate(
      doc,
      pageWidth,
      pageHeight,
      data,
      COMPANY_NAME,
      config,
      REPORT_HEADER_IMAGE,
      REPORT_FOOTER_IMAGE
    );
    return;
  }

  const prefixMap = {
    sales_order: "so",
    delivery_order: "do",
    purchase_order: "po",
    quotation: "qt",
    sales_return: "srt",
  };

  const prefix = prefixMap[docType] || "do";

  const resolvedTemplateId =
    templateId && templateId.includes("_template")
      ? templateId
      : `${prefix}_template1`;

  switch (resolvedTemplateId) {
    case `${prefix}_template1`: // Without Header, No Code
      GenericWithoutHeaderLayoutPrint(
        doc,
        pageWidth,
        pageHeight,
        data,
        COMPANY_NAME,
        config,
        false,
        REPORT_HEADER_IMAGE,
        REPORT_FOOTER_IMAGE
      );
      break;

    case `${prefix}_template2`: // With Header, No Code
      GenericWithHeaderLayoutPrint(
        doc,
        pageWidth,
        pageHeight,
        data,
        COMPANY_NAME,
        config,
        false
      );
      break;

    case `${prefix}_template3`: // Without Header, With Code
      GenericWithoutHeaderLayoutPrint(
        doc,
        pageWidth,
        pageHeight,
        data,
        COMPANY_NAME,
        config,
        true,
        REPORT_HEADER_IMAGE,
        REPORT_FOOTER_IMAGE
      );
      break;

    case `${prefix}_template4`: // With Header, With Code
      GenericWithHeaderLayoutPrint(
        doc,
        pageWidth,
        pageHeight,
        data,
        COMPANY_NAME,
        config,
        true
      );
      break;

    default:
      GenericWithoutHeaderLayoutPrint(
        doc,
        pageWidth,
        pageHeight,
        data,
        COMPANY_NAME,
        config,
        false,
        REPORT_HEADER_IMAGE,
        REPORT_FOOTER_IMAGE
      );
  }
};

export default generatePDF;
export {
  getDocumentConfig,
  GenericWithoutHeaderLayoutPrint,
  GenericWithHeaderLayoutPrint,
  SalesReturnTemplate,
};
