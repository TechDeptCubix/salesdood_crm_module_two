import autoTable from "jspdf-autotable";
import { convertAmountToWords } from "./NumberWordHelper";
const CURRENT_USER_OBJECT = localStorage.getItem("currentUser")
  ? JSON.parse(localStorage.getItem("currentUser"))
  : "";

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
        // { label: "QUOT NO:", field: "q_no" },
        { label: "LPO:", field: "lpo_no" },
        { label: "Salesman:", field: "sale_man" },
      ],
      columns: {
        withCode: [
          { header: "SN", ratio: 0.05, align: "center" },
          { header: "REF", ratio: 0.1, align: "center" },
          { header: "CODE", ratio: 0.13, align: "center" },
          { header: "DESCRIPTION", ratio: 0.4, align: "left" },
          { header: "LOCN", ratio: 0.1, align: "center" },
          { header: "UNIT", ratio: 0.1, align: "center" },
          { header: "QTY", ratio: 0.12, align: "center" },
        ],

        withoutCode: [
          { header: "SN", ratio: 0.06, align: "center" },
          { header: "REF", ratio: 0.12, align: "center" },
          { header: "DESCRIPTION", ratio: 0.47, align: "left" },
          { header: "LOCN", ratio: 0.13, align: "center" },
          { header: "UNIT", ratio: 0.11, align: "center" },
          { header: "QTY", ratio: 0.11, align: "center" },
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
      detailFields: [
        { label: "SALESMAN:", field: "sale_man" },
        { label: "Lpo No:", field: "so_ref" },
      ],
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
    purchase_order: {
      title: "Local Purchase Order",
      numberLabel: "PO NO:",
      dateLabel: "PO DATE:",
      numberField: "so_no",
      dateField: "so_date",
      codeField: "so_icode",
      showPricing: true,
      detailFields: [{ label: "ORD REF:", field: "so_ref" }],
    },
  };

  return configs[docType] || configs.delivery_order;
};
const calculateAdvanceAmount = (grandTotal, firstItem) => {
  const advanceAmount = Number(firstItem.inv_qty || 0);
  const balanceAmount = grandTotal - advanceAmount;

  return {
    advanceAmount,
    balanceAmount,
  };
};

const drawHeader = (doc, pageWidth, headerImage) => {
  if (!headerImage) return 0;

  const padding = 5;
  const headerHeight = 35;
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
      imgHeight,
    );
  } catch (error) {
    console.error("Error adding footer image:", error);
  }

  return footerHeight;
};

// Generic function to generate table rows
const generateTableRows = (data, config, includeCode, VATPERCENTAGE) => {
  return data?.map((item, index) => {
    const row = [(index + 1).toString()];

    if (config.title === "DELIVERY ORDER") {
      row.push(item.tr_refno || item.ref_no || item.ref || "");
    }

    if (includeCode) {
      row.push(item[config.codeField] || item.icode || item.item_code || "");
    }

    row.push(item.idesc || item.tr_desc || "");

    if (config.locationField && !config.showVAT) {
      if (includeCode) {
        row.push(item[config.locationField] || "");
      } else if (config.title === "DELIVERY ORDER") {
        row.push(item[config.locationField] || "");
      }
    }

    // For non-quotation documents with unit field
    if (!config.showVAT) {
      row.push(item.unit || "PCS");
    }

    const qty = item.do_qty || item.tr_qty || item.so_qty || 0;
    row.push(qty.toFixed(2));

    // if (config.showPricing) {
    const unitCost = item.unit_cost || item.unit_ppric || item.rate || 0;
    const amount = qty * unitCost;

    row.push(unitCost.toFixed(2));
    row.push(amount.toFixed(2));

    // UPDATED: Only add VAT columns if showVAT is true AND deliv_site is "VAT Applied"
    if (config.showVAT && item.deliv_site === "VAT Applied") {
      const vatPercent = Number(VATPERCENTAGE) || 0; // e.g. 5 or 10
      const vatRate = vatPercent / 100; // 0.05 or 0.10
      const vatAmount = Math.round(Number(amount || 0) * vatRate * 100) / 100;
      const totalAmount = amount + vatAmount;
      row.push(vatAmount.toFixed(2));
      row.push(totalAmount.toFixed(2));
    } else if (config.showVAT) {
      // If showVAT but deliv_site is not "VAT Applied", push empty/zero values
      row.push("0.00");
      row.push(amount.toFixed(2)); // Total without VAT
    }
    // }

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

const PurchaseOrderTemplate = (
  doc,
  pageWidth,
  pageHeight,
  data,
  COMPANY_NAME,
  REPORT_HEADER_IMAGE = null,
  REPORT_FOOTER_IMAGE = null,
  VATPERCENTAGE,
  VATMODE,
  REPORT_SEAL_IMAGE = null,
  REPORT_SIGNATURE = null,
  statusStamp,
) => {
  if (!data || data.length === 0) return;
  const firstItem = data[0];

  const headerHeight = REPORT_HEADER_IMAGE
    ? drawHeader(doc, pageWidth, REPORT_HEADER_IMAGE)
    : 0;
  let yPosition = headerHeight + 10;

  // Title
  doc.setFontSize(14);
  doc.setFont(undefined, "bold");
  doc.setTextColor(0, 0, 0);
  doc.text("Purchase Order", pageWidth / 2, yPosition, { align: "center" });
  yPosition += 7;

  // TRN
  const trnValue =
    firstItem.trnno ||
    firstItem.vat_no ||
    firstItem.trn ||
    firstItem.comp_trn ||
    "-";
  doc.setFontSize(11);
  doc.setFont(undefined, "bold");
  doc.text(`TRN : ${trnValue}`, pageWidth / 2, yPosition, { align: "center" });
  yPosition += 8;

  const margin = 15;
  const boxGap = 2;
  const contentWidth = pageWidth - 2 * margin;
  const leftBoxWidth = contentWidth * 0.62;
  const rightBoxWidth = contentWidth * 0.38 - boxGap;
  const boxHeight = 35;

  // Page 1 of 1
  doc.setFontSize(7);
  doc.setFont(undefined, "normal");
  doc.setTextColor(100, 100, 100);
  doc.text("Page 1 of 1", pageWidth - margin, yPosition - 2, {
    align: "right",
  });
  doc.setTextColor(0, 0, 0);

  // Left Box
  doc.setDrawColor(0);
  doc.setLineWidth(0.1);
  doc.rect(margin, yPosition, leftBoxWidth, boxHeight);
  doc.setFontSize(10);
  doc.setFont(undefined, "bold");
  doc.text(firstItem.accdesc || "", margin + 2, yPosition + 7);
  const attnLineY = yPosition + boxHeight - 10;
  doc.line(margin, attnLineY, margin + leftBoxWidth, attnLineY);
  doc.setFontSize(9);
  doc.setFont(undefined, "normal");
  doc.text(`Attn    ${firstItem.consignee || ""}`, margin + 2, attnLineY + 6);

  // Right Box
  const rightX = margin + leftBoxWidth + boxGap;
  doc.rect(rightX, yPosition, rightBoxWidth, boxHeight);
  const labelX = rightX + 2;
  const valueX = rightX + 22;
  let detailY = yPosition + 10;
  doc.setFontSize(9);
  doc.setFont(undefined, "bold");
  doc.text("PO NO", labelX, detailY);
  doc.text(firstItem.po_no?.toString() || "", valueX, detailY);
  detailY += 8;
  doc.text("PO DATE", labelX, detailY);
  const poDate = firstItem.po_date
    ? new Date(firstItem.po_date)
        .toLocaleDateString("en-GB")
        .replace(/\//g, "-")
    : "";
  doc.text(poDate, valueX, detailY);

  yPosition += boxHeight + 4;

  // ===== FIXED HEIGHTS (used only for margin.bottom calculation) =====
  const footerImgHeight = REPORT_FOOTER_IMAGE ? 20 : 0;
  const sigSectionHeight = 20;
  const termsHeight = 20;
  const totalsRowH = 6;
  const totalsRows =
    4 + (Number(firstItem.rdoff || firstItem.round_off || 0) !== 0 ? 1 : 0);
  const calcTotalsBoxHeight = totalsRows * totalsRowH + 8;

  // margin.bottom reserves space so autoTable stops before the bottom sections
  const totalReserved =
    footerImgHeight + sigSectionHeight + termsHeight + calcTotalsBoxHeight + 8;

  const leftMargin = 15;
  const rightMargin = 15;
  const usableWidth = pageWidth - leftMargin - rightMargin;

  const columns = [
    { header: "Slno", ratio: 0.07, align: "center" },
    { header: "Code", ratio: 0.15, align: "center" },
    { header: "Description", ratio: 0.36, align: "left" },
    { header: "Unit", ratio: 0.1, align: "center" },
    { header: "Qty", ratio: 0.08, align: "center" },
    { header: "Unit Price", ratio: 0.12, align: "right" },
    { header: "Amount", ratio: 0.12, align: "right" },
  ];

  const columnStyles = {};
  columns.forEach((col, index) => {
    columnStyles[index] = {
      cellWidth: usableWidth * col.ratio,
      halign: col.align,
    };
  });

  // Build data rows
  const tableBody = data.map((item, index) => {
    const qty = Number(item.po_qty2 || item.tr_qty2 || item.po_qty || 0);
    const unitPrice = Number(item.po_cost || item.po_fccost || 0);
    const lineAmount = Number(
      item.fline_tota || item.line_total || qty * unitPrice,
    );
    return [
      (index + 1).toString(),
      item.po_icode || item.icode || "",
      item.idesc || "",
      item.unit || item.po_unit || "",
      qty.toFixed(2),
      unitPrice.toFixed(2),
      lineAmount.toFixed(2),
    ];
  });

  // Pad with empty rows to visually fill space down to reserved area
  const tableStartY = yPosition;
  const targetTableEndY =
    pageHeight -
    footerImgHeight -
    sigSectionHeight -
    termsHeight -
    calcTotalsBoxHeight -
    8;
  const estimatedRowHeight = 10;
  const headerRowHeight = 10;
  const usedHeight = headerRowHeight + tableBody.length * estimatedRowHeight;
  const availableHeight = targetTableEndY - tableStartY;
  const emptyRowsCount = Math.max(
    0,
    Math.floor((availableHeight - usedHeight) / estimatedRowHeight),
  );
  for (let i = 0; i < emptyRowsCount; i++) {
    tableBody.push(Array(columns.length).fill(""));
  }

  autoTable(doc, {
    head: [columns.map((col) => col.header)],
    body: tableBody,
    startY: tableStartY,
    theme: "plain",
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
      fillColor: [255, 255, 255],
      textColor: [0, 0, 0],
      lineWidth: 0.1,
      lineColor: [0, 0, 0],
    },
    bodyStyles: { lineWidth: 0 },
    columnStyles,
    margin: { left: leftMargin, right: rightMargin, bottom: totalReserved },
    tableWidth: usableWidth,
    didDrawCell: (hookData) => {
      doc.setDrawColor(0);
      doc.setLineWidth(0.1);
      doc.line(
        hookData.cell.x,
        hookData.cell.y,
        hookData.cell.x,
        hookData.cell.y + hookData.cell.height,
      );
      if (hookData.column.index === hookData.table.columns.length - 1) {
        doc.line(
          hookData.cell.x + hookData.cell.width,
          hookData.cell.y,
          hookData.cell.x + hookData.cell.width,
          hookData.cell.y + hookData.cell.height,
        );
      }
      if (hookData.row.index === hookData.table.body.length - 1) {
        doc.line(
          hookData.cell.x,
          hookData.cell.y + hookData.cell.height,
          hookData.cell.x + hookData.cell.width,
          hookData.cell.y + hookData.cell.height,
        );
      }
    },
  });

  // ===== KEY FIX: use actual rendered table bottom, not pre-calculated =====
  const totalsStartY = doc.lastAutoTable.finalY; // ← touches table directly

  // ===== TOTALS BOX =====
  const grossAmount = data.reduce((sum, item) => {
    return sum + Number(item.fline_tota || item.line_total || 0);
  }, 0);
  const discount = Number(firstItem.po_disc || firstItem.po_fdisc || 0);
  const taxableAmount = grossAmount - discount;
  const vatRate = firstItem.po_doc === "VAT Applied" ? VATPERCENTAGE : 0;
  const vatAmount = taxableAmount * (vatRate / 100);
  const roundOff = Number(firstItem.rdoff || firstItem.round_off || 0);
  const grandTotal = taxableAmount + vatAmount + roundOff;

  doc.setDrawColor(0);
  doc.setLineWidth(0.1);
  doc.rect(margin, totalsStartY, contentWidth, calcTotalsBoxHeight);

  // Amount in words (left)
  const dividerX = pageWidth / 2 + 10;
  doc.setFontSize(8);
  doc.setFont(undefined, "normal");
  const amountWords = convertAmountToWords(grandTotal, firstItem.fc || "AED");
  const wrappedWords = doc.splitTextToSize(amountWords, dividerX - margin - 4);
  doc.text(wrappedWords, margin + 2, totalsStartY + 7);

  // Totals (right)
  const rightLabelX = dividerX + 3;
  const rightValueX = pageWidth - margin - 2;
  let rightY = totalsStartY + totalsRowH;

  doc.setFontSize(8.5);
  doc.setFont(undefined, "normal");

  doc.text("Taxable Amount", rightLabelX, rightY);
  doc.text(taxableAmount.toFixed(2), rightValueX, rightY, { align: "right" });
  rightY += totalsRowH;

  doc.text("Discount :", rightLabelX, rightY);
  if (discount !== 0)
    doc.text(discount.toFixed(2), rightValueX, rightY, { align: "right" });
  rightY += totalsRowH;

  doc.text("Vat Amount", rightLabelX, rightY);
  doc.text(vatAmount.toFixed(2), rightValueX, rightY, { align: "right" });
  rightY += totalsRowH;

  if (roundOff !== 0) {
    doc.text("Round Off", rightLabelX, rightY);
    doc.text(roundOff.toFixed(2), rightValueX, rightY, { align: "right" });
    rightY += totalsRowH;
  }

  doc.setFont(undefined, "bold");
  doc.setFontSize(9);
  doc.text("Net Amount", rightLabelX, rightY);
  doc.text(grandTotal.toFixed(2), rightValueX, rightY, { align: "right" });

  // ===== TERMS / DELIVERY — chains from totals bottom =====
  const termsStartY = totalsStartY + calcTotalsBoxHeight;

  doc.setFontSize(9);
  doc.setFont(undefined, "bold");
  doc.setTextColor(0, 0, 0);
  doc.text("Terms", margin, termsStartY + 6);
  doc.setFont(undefined, "normal");
  doc.setLineWidth(0.1);
  doc.setDrawColor(0);
  doc.line(margin + 18, termsStartY + 6, margin + 80, termsStartY + 6);
  doc.text(firstItem.payment || "", margin + 20, termsStartY + 5);

  doc.setFont(undefined, "bold");
  doc.text("Delivery", margin, termsStartY + 14);
  doc.setFont(undefined, "normal");
  doc.line(margin + 20, termsStartY + 14, margin + 80, termsStartY + 14);
  doc.text(firstItem.foot1 || "", margin + 22, termsStartY + 13);

  // ===== PREPARED BY / APPROVED BY — pinned fixed above footer =====
  const sigLineY = pageHeight - footerImgHeight - 8;
  const isApproved = data[0]?.status1 === "Y";

  // 1. Draw Signature (if exists)
  if (REPORT_SIGNATURE) {
    const sigW = 30;
    const sigH = 15;
    const sigX = pageWidth - margin - sigW;
    const sigY = sigLineY - sigH - 6;
    doc.addImage(REPORT_SIGNATURE, "PNG", sigX, sigY, sigW, sigH);
  }

  // 2. Draw Company Seal (Original Seal)
  if (REPORT_SEAL_IMAGE) {
    const sealW = 40;
    const sealH = 25;
    // Positioned slightly to the left of the "Approved By" area
    const sealX = pageWidth - margin - 85;
    const sealY = sigLineY - 30;
    doc.addImage(REPORT_SEAL_IMAGE, "PNG", sealX, sealY, sealW, sealH);
  }

  // 3. Draw Status Stamp (Draft or Approved) in the SAME PLACE
  if (statusStamp) {
    const stampW = 35;
    const stampH = 20;
    // Align with the right margin, placed right above the "Approved By" text
    const stampX = pageWidth - margin - stampW;
    const stampY = sigLineY - 28; // Just above the text line

    // Note: We use the same coordinates for both Draft and Approved now
    doc.addImage(statusStamp, "PNG", stampX, stampY, stampW, stampH);
  }

  // 4. Text Labels
  doc.setFontSize(8);
  doc.setFont(undefined, "bold");
  doc.text(firstItem.tranship || "ACCOUNTS4", margin, sigLineY - 6);

  doc.setFont(undefined, "normal");
  doc.text("Prepared By", margin, sigLineY);
  doc.text("Approved By", pageWidth - margin, sigLineY, { align: "right" });
  // Footer on all pages
  if (REPORT_FOOTER_IMAGE) {
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      drawFooter(doc, pageWidth, pageHeight, REPORT_FOOTER_IMAGE);
    }
  }
};
export { PurchaseOrderTemplate };

const GoodsInTransitTemplate = (
  doc,
  pageWidth,
  pageHeight,
  data,
  COMPANY_NAME,
  REPORT_HEADER_IMAGE = null,
  REPORT_FOOTER_IMAGE = null,
  VATPERCENTAGE,
  VATMODE,
) => {
  if (!data || data.length === 0) return;
  const firstItem = data[0];

  const headerHeight = REPORT_HEADER_IMAGE
    ? drawHeader(doc, pageWidth, REPORT_HEADER_IMAGE)
    : 0;
  let yPosition = headerHeight + 10;

  doc.setFontSize(18);
  doc.setFont(undefined, "bold");
  doc.setTextColor(0, 0, 0);
  doc.text("Goods In Transit", pageWidth / 2, yPosition, {
    align: "center",
  });
  yPosition += 10;

  const margin = 15;
  const boxGap = 2;
  const contentWidth = pageWidth - 2 * margin;
  const leftBoxWidth = contentWidth * 0.62;
  const rightBoxWidth = contentWidth * 0.38 - boxGap;
  const boxHeight = 28;

  doc.setDrawColor(180);
  doc.setLineWidth(0.3);
  doc.rect(margin, yPosition, leftBoxWidth, boxHeight);

  doc.setFontSize(10);
  doc.setFont(undefined, "bold");
  doc.text(firstItem.accdesc || "", margin + 2, yPosition + 6);

  doc.setFont(undefined, "normal");
  doc.setFontSize(8);
  doc.text(
    firstItem.comments || firstItem.to || "",
    margin + 2,
    yPosition + 12,
  );

  doc.setFont(undefined, "bold");
  doc.text(
    `${
      VATMODE === "SAUDIPHASE1" || VATMODE === "SAUDIPHASE2"
        ? "Client Vat Reg No"
        : "CLIENT TRN"
    }: ${firstItem.governor || "-"}`,
    margin + 2,
    yPosition + 21,
  );

  const rightX = margin + leftBoxWidth + boxGap;
  doc.rect(rightX, yPosition, rightBoxWidth, boxHeight);

  const labelX = rightX + 2;
  const colonX = rightX + 22;
  const valueX = colonX + 3;
  let detailY = yPosition + 6;

  doc.setFontSize(8);
  doc.setFont(undefined, "bold");

  doc.text("GIT NO", labelX, detailY);
  doc.text(":", colonX, detailY);
  doc.text(firstItem.po_no?.toString() || "", valueX, detailY);

  detailY += 6;
  doc.text("DATE", labelX, detailY);
  doc.text(":", colonX, detailY);
  const docDate = firstItem.po_date
    ? new Date(firstItem.po_date).toLocaleDateString("en-GB")
    : "";
  doc.text(docDate, valueX, detailY);

  detailY += 6;
  doc.text("ARRIVAL DATE", labelX, detailY);
  doc.text(":", colonX, detailY);
  const arrDate = firstItem.due_date
    ? new Date(firstItem.due_date).toLocaleDateString("en-GB")
    : "";
  doc.text(arrDate, valueX, detailY);

  detailY += 6;
  doc.text("ORD REF", labelX, detailY);
  doc.text(":", colonX, detailY);
  doc.text(firstItem.po_ref || "", valueX, detailY);

  yPosition += boxHeight + 8;

  doc.setFontSize(8);
  doc.setFont(undefined, "normal");
  doc.text(`Attention: ${firstItem.consignee || "-"}`, margin, yPosition);
  doc.text(
    `Ship. Ref: ${firstItem.head1 || "-"}`,
    pageWidth / 2 - 20,
    yPosition,
  );
  doc.text(
    `Terms: ${firstItem.payment || "-"}`,
    pageWidth - margin - 50,
    yPosition,
  );
  yPosition += 5;

  const leftMargin = 15;
  const rightMargin = 15;
  const usableWidth = pageWidth - leftMargin - rightMargin;

  const columns = [
    { header: "Slno", ratio: 0.06, align: "center" },
    { header: "Code", ratio: 0.14, align: "center" },
    { header: "Description", ratio: 0.4, align: "left" },
    { header: "Loc", ratio: 0.08, align: "center" },
    { header: "Qty", ratio: 0.08, align: "center" },
    { header: "Unit", ratio: 0.08, align: "center" },
    { header: "Unit Cost", ratio: 0.08, align: "right" },
    { header: "Amount", ratio: 0.08, align: "right" },
  ];

  const columnStyles = {};
  columns.forEach((col, index) => {
    columnStyles[index] = {
      cellWidth: usableWidth * col.ratio,
      halign: col.align,
    };
  });

  const tableHead = [columns.map((col) => col.header)];
  const tableBody = data.map((item, index) => {
    const qty = Number(item.po_qty2 || item.tr_qty2 || item.po_qty || 0);
    const unitPrice = Number(item.po_cost || item.po_fccost || 0);
    const lineAmount = Number(
      item.fline_tota || item.line_total || qty * unitPrice,
    );

    return [
      (index + 1).toString(),
      item.po_icode || item.icode || "",
      item.idesc || "",
      item.po_locn || "",
      qty.toFixed(2),
      item.unit?.trim() || "PCS",
      unitPrice.toFixed(2),
      lineAmount.toFixed(2),
    ];
  });

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: yPosition,
    theme: "plain",
    styles: {
      fontSize: 7,
      cellPadding: 1.5,
      overflow: "linebreak",
      textColor: [120, 120, 120],
    },
    headStyles: {
      fontStyle: "bold",
      halign: "center",
      fillColor: [241, 245, 249],
      textColor: [120, 120, 120],
      lineWidth: 0.1,
    },
    columnStyles,
    margin: { left: leftMargin, right: rightMargin, bottom: 40 },
    tableWidth: usableWidth,
  });

  let currentY = doc.lastAutoTable.finalY + 5;

  const grossAmount = data.reduce((sum, item) => {
    const lineAmount = Number(item.fline_tota || item.line_total || 0);
    return sum + lineAmount;
  }, 0);

  const discount = Number(firstItem.po_disc || firstItem.po_fdisc || 0);
  const taxableAmount = grossAmount - discount;
  const vatRate = firstItem.po_doc === "VAT Applied" ? VATPERCENTAGE : 0;
  const vatAmount = taxableAmount * (vatRate / 100);
  const roundOff = Number(firstItem.rdoff || firstItem.round_off || 0);
  const grandTotal = taxableAmount + vatAmount + roundOff;

  const boxStartY = currentY;
  const totalBoxHeight = 35;

  doc.setDrawColor(180);
  doc.setLineWidth(0.1);
  doc.rect(margin, boxStartY, contentWidth, totalBoxHeight);

  const leftX = margin + 2;
  let leftY = boxStartY + 5;

  doc.setFontSize(8);
  doc.setFont(undefined, "bold");
  doc.text(
    `${convertAmountToWords(grandTotal, firstItem.fc || "AED")}`,
    leftX,
    leftY,
  );
  leftY += 8;

  doc.setFont(undefined, "normal");
  doc.setFontSize(7);
  doc.text(`C&F Agent: ${firstItem.notify || "-"}`, leftX, leftY);
  leftY += 4;
  doc.text(`Delivery: ${firstItem.foot1 || "-"}`, leftX, leftY);
  leftY += 4;
  doc.text(`Job Code: ${firstItem.job_code || "-"}`, leftX, leftY);

  const rightLabelX = pageWidth / 2 + 30;
  const rightValueX = pageWidth - margin - 2;
  let rightY = boxStartY + 5;

  doc.setFontSize(8);
  doc.setFont(undefined, "bold");

  doc.text("Gross Total", rightLabelX, rightY);
  doc.text(grossAmount.toFixed(2), rightValueX, rightY, { align: "right" });
  rightY += 5;

  doc.text("Net Total", rightLabelX, rightY);
  doc.text(grandTotal.toFixed(2), rightValueX, rightY, { align: "right" });

  currentY = boxStartY + totalBoxHeight + 15;

  doc.setFontSize(8);
  doc.setFont(undefined, "bold");
  doc.text("PREPARED BY", 20, currentY);
  doc.text("CHECKED BY", pageWidth / 2, currentY, { align: "center" });
  doc.text("APPROVED BY", pageWidth - 20, currentY, { align: "right" });

  if (REPORT_FOOTER_IMAGE) {
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      drawFooter(doc, pageWidth, pageHeight, REPORT_FOOTER_IMAGE);
    }
  }
};

// ==================== PURCHASE INVOICE TEMPLATES ====================
const PurchaseInvoiceStandard = (
  doc,
  pageWidth,
  pageHeight,
  data,
  COMPANY_NAME,
  REPORT_HEADER_IMAGE = null,
  REPORT_FOOTER_IMAGE = null,
  VATPERCENTAGE,
  VATMODE,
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
  const vatRate = firstItem.deliv_site === "VAT Applied" ? VATPERCENTAGE : 0;

  const tableHead = [columns.map((col) => col.header)];
  const tableBody = generatePurchaseTableRows(data, false);

  const tableStartY = yPosition;
  const footerHeight = 30;
  const spaceForTable = pageHeight - footerHeight - 160;
  const estimatedRowHeight = 10;
  const currentTableHeight = tableBody.length * estimatedRowHeight;
  const remainingRows = Math.floor(
    (spaceForTable - currentTableHeight) / estimatedRowHeight,
  );

  for (let i = 0; i < remainingRows; i++) {
    tableBody.push(Array(columns.length).fill(""));
  }

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: tableStartY,
    theme: "plain",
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

  const discount = Number(firstItem.discount || firstItem.disc_amt || 0);
  const taxableAmount = grossAmount - discount;
  const vatAmount = vatRate > 0 ? taxableAmount * (vatRate / 100) : 0;
  const roundOff = Number(firstItem.rdoff || 0);
  const grandTotal = taxableAmount + vatAmount + roundOff;

  const boxMargin = 15;
  const boxWidth = pageWidth - 2 * boxMargin;
  // const boxHeight = 35;
  const boxStartY = currentY;

  doc.setDrawColor(180);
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

  // Update the label
  doc.text(`VAT (${vatRate}%):`, rightLabelX, rightY);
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
  REPORT_FOOTER_IMAGE = null,
  VATPERCENTAGE,
  VATMODE,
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
        item.funit_pric ?? item.unitPrice ?? item.price ?? item.rate ?? 0,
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
    theme: "plain",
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
      currentY + 5.5,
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

  const discount = Number(firstItem.discount || firstItem.disc_amt || 0);
  const taxableAmount = grossAmount - discount;
  const vatRate = firstItem.deliv_site === "VAT Applied" ? VATPERCENTAGE : 0;
  const vatAmount = vatRate > 0 ? taxableAmount * (vatRate / 100) : 0;
  const roundOff = Number(firstItem.rdoff || 0);
  const grandTotal = taxableAmount + vatAmount + roundOff;

  const boxMargin = 15;
  const boxWidth = pageWidth - 2 * boxMargin;
  // const boxHeight = 35;
  const boxStartY = currentY;

  doc.setDrawColor(180);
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

  doc.text(`VAT (${vatRate}%):`, rightLabelX, rightY);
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
  REPORT_FOOTER_IMAGE = null,
  VATPERCENTAGE,
  VATMODE,
  REPORT_SEAL_IMAGE = null,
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
  const boxHeight = 25;

  doc.setFontSize(10);
  doc.setFont(undefined, "normal");

  const addressLines = doc.splitTextToSize(
    firstItem.address2 || "-",
    companyBoxWidth - 4,
  );

  const lineHeight = 6;

  const companyBoxHeight = 8 + 6 + addressLines.length * lineHeight + 6;

  doc.setFont(undefined, "bold");
  doc.text(
    firstItem.custref || firstItem.tr_desc || "",
    margin + 2,
    yPosition + 8,
  );

  doc.setFont(undefined, "normal");
  doc.text(`TEL: ${firstItem.tel || "-"}`, margin + 2, yPosition + 14);

  let addressY = yPosition + 20;
  doc.text(addressLines, margin + 2, addressY);

  doc.setFont(undefined, "bold");
  const trnY = addressY + addressLines.length * lineHeight;
  doc.text(
    `${
      VATMODE === "SAUDIPHASE1" || VATMODE === "SAUDIPHASE2"
        ? "Client Vat Reg No"
        : "CLIENT TRN"
    }: ${firstItem.governor || "-"}`,
    margin + 2,
    trnY,
  );

  const detailsX = margin + companyBoxWidth + boxGap;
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
    detailsY,
  );

  detailsY += 5;
  doc.setFont(undefined, "normal");
  doc.text(config.dateLabel, labelX, detailsY);
  const docDate = firstItem[config.dateField]
    ? new Date(firstItem[config.dateField]).toLocaleDateString("en-GB")
    : "";
  doc.text(docDate, valueX, detailsY);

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
  const tableBody = generateTableRows(data, config, includeCode, VATPERCENTAGE);

  const tableStartY = yPosition;
  const footerHeight = 35;
  const spaceForTable = config.showPricing
    ? pageHeight - footerHeight - 160
    : pageHeight - footerHeight - 140;
  const estimatedRowHeight = 10;
  const currentTableHeight = tableBody.length * estimatedRowHeight;
  const remainingRows = Math.floor(
    (spaceForTable - currentTableHeight) / estimatedRowHeight,
  );

  for (let i = 0; i < remainingRows; i++) {
    tableBody.push(Array(columns.length).fill(""));
  }

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: tableStartY,
    theme: "plain",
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
      fillColor: [255, 255, 255],
      textColor: [0, 0, 0],
      lineWidth: 0.1,
      lineColor: [0, 0, 0],
    },
    columnStyles,
    margin: { left: leftMargin, right: rightMargin, bottom: 70 },
    tableWidth: includeCode ? "auto" : usableWidth,
    didDrawCell: (data) => {
      doc.setDrawColor(180);
      doc.setLineWidth(0.1);
      doc.line(
        data.cell.x,
        data.cell.y,
        data.cell.x,
        data.cell.y + data.cell.height,
      );
      if (data.column.index === data.table.columns.length - 1) {
        doc.line(
          data.cell.x + data.cell.width,
          data.cell.y,
          data.cell.x + data.cell.width,
          data.cell.y + data.cell.height,
        );
      }
      if (data.row.index === data.table.body.length - 1) {
        doc.line(
          data.cell.x,
          data.cell.y + data.cell.height,
          data.cell.x + data.cell.width,
          data.cell.y + data.cell.height,
        );
      }
    },
  });

  let currentY = doc.lastAutoTable.finalY + 5;

  // ==== Totals Section ====
  if (config.showPricing) {
    const grossAmount = data.reduce((sum, item) => {
      const qty = item.tr_qty || item.so_qty || 0;
      const unitCost = item.unit_cost || item.unit_ppric || item.rate || 0;
      return sum + qty * unitCost;
    }, 0);

    const discount = firstItem.discount || firstItem.disc_amt || 0;
    const taxableAmount = grossAmount - discount;
    const vatRate = firstItem.deliv_site === "VAT Applied" ? VATPERCENTAGE : 0;
    const vatAmount = taxableAmount * (vatRate / 100);
    const grandTotal = taxableAmount + vatAmount;

    const isAdvancePayment = firstItem.awb?.trim().toUpperCase() === "ADVANCE";
    let advanceCalc = null;
    if (isAdvancePayment) {
      advanceCalc = calculateAdvanceAmount(grandTotal, firstItem);
    }

    const boxMargin = 15;
    const boxWidth = pageWidth - 2 * boxMargin;
    const boxHeight = isAdvancePayment ? 42 : 35;
    const boxStartY = currentY;

    doc.setDrawColor(180);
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

    const amountForWords =
      isAdvancePayment && advanceCalc ? advanceCalc.balanceAmount : grandTotal;
    const amountInWords = convertAmountToWords(
      amountForWords,
      firstItem.fc || "AED",
    );
    const amountLines = doc.splitTextToSize(amountInWords, leftMaxWidth);
    doc.text(amountLines, leftX, leftY);
    leftY += amountLines.length * 4;

    if (COMPANY_NAME === "SHUROOQ AL WAHHA TRADING CO.") {
      leftY += 3;
      doc.setFontSize(9);
      doc.setFont(undefined, "bold");
      doc.text("Bank Name:", leftX, leftY);
      doc.setFont(undefined, "normal");
      doc.text("ALRAJHI BANK", leftX + 30, leftY);

      leftY += 5;
      doc.setFont(undefined, "bold");
      doc.text("IBAN:", leftX, leftY);
      doc.setFont(undefined, "normal");
      doc.text("SA5780000458608015855007", leftX + 30, leftY);

      leftY += 5;
      doc.setFont(undefined, "bold");
      doc.text("Account Number:", leftX, leftY);
      doc.setFont(undefined, "normal");
      doc.text("458000010006085855007", leftX + 30, leftY);
    } else {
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
    }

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

    doc.text(`VAT (${vatRate}%):`, rightLabelX, rightY);
    doc.text(vatAmount.toFixed(2), rightValueX, rightY, { align: "right" });
    rightY += 0.5;
    doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
    rightY += 3.5;

    doc.setFontSize(10);
    doc.text("Net Total:", rightLabelX, rightY);
    doc.text(grandTotal.toFixed(2), rightValueX, rightY, { align: "right" });

    if (isAdvancePayment && advanceCalc) {
      rightY += 4;
      doc.setLineWidth(0.3);
      doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
      rightY += 4;

      doc.setFontSize(9);
      doc.setFont(undefined, "bold");
      doc.setTextColor(0, 0, 0);

      doc.text("Advance Amount:", rightLabelX, rightY);
      doc.text(advanceCalc.advanceAmount.toFixed(2), rightValueX, rightY, {
        align: "right",
      });

      rightY += 4;

      doc.setFontSize(10);
      doc.setFont(undefined, "bold");
      doc.text("Balance Due:", rightLabelX, rightY);
      doc.text(advanceCalc.balanceAmount.toFixed(2), rightValueX, rightY, {
        align: "right",
      });
    }

    currentY = boxStartY + boxHeight + 5;
  } else {
    currentY += 10;
  }

  // ==== Remarks ====
  if (config.title !== "DELIVERY ORDER") {
    const bottomY = pageHeight - 65;
    doc.setFontSize(9);
    doc.setFont(undefined, "bold");
    doc.text("REMARKS:", 15, bottomY);
    doc.setFont(undefined, "normal");
    doc.setFontSize(8);
    doc.text(firstItem.remarks || "-", 15, bottomY + 5);
  }

  // ==== Signature Section ====
  const sigY = pageHeight - 40;
  doc.setFontSize(9);

  if (config.title === "DELIVERY ORDER") {
    const startX = 15;
    const tableWidth = 90;

    const rowHeight = 6;
    const signatureRowHeight = 12;

    const totalBoxHeight = rowHeight * 2 + signatureRowHeight;

    const startY = sigY - 10;
    const rightAlignX = pageWidth - 15;

    doc.setFont(undefined, "normal");
    doc.setFontSize(8);

    doc.text("Received all goods in good condition", startX, startY - 3);

    // Outer box
    doc.rect(startX, startY, tableWidth, totalBoxHeight);

    // Row separator lines
    doc.line(
      startX,
      startY + rowHeight,
      startX + tableWidth,
      startY + rowHeight,
    );

    doc.line(
      startX,
      startY + rowHeight * 2,
      startX + tableWidth,
      startY + rowHeight * 2,
    );

    // Labels
    doc.setFont(undefined, "bold");

    const textOffset = 4.5;

    doc.text("Receiver Name:", startX + 2, startY + textOffset);

    doc.text("Phone:", startX + 2, startY + rowHeight + textOffset);

    doc.text("Signature:", startX + 2, startY + rowHeight * 2 + textOffset);

    // Seal centered
    if (REPORT_SEAL_IMAGE) {
      const sealSize = 25;

      const sealX = pageWidth / 2 - sealSize / 2;

      const sealY = startY - sealSize + 2;

      doc.addImage(REPORT_SEAL_IMAGE, "PNG", sealX, sealY, sealSize, sealSize);
    }

    // Right section
    doc.setFont(undefined, "normal");

    const rightSectionStartY = startY + 4;

    // 🔥 Increase spacing here
    const preparedVerifiedSpacing = 14;

    doc.text(
      "Prepared by: __________________",
      rightAlignX,
      rightSectionStartY,
      { align: "right" },
    );

    doc.text(
      "Verified by: __________________",
      rightAlignX,
      rightSectionStartY + preparedVerifiedSpacing,
      { align: "right" },
    );

    doc.setFont(undefined, "bold");

    doc.text(
      `For ${COMPANY_NAME}`,
      rightAlignX,
      startY + rowHeight * 2 + signatureRowHeight + 6,
      { align: "right" },
    );

    doc.setFontSize(7);
  } else {
    // Non-delivery order: seal centered above the signature line
    if (REPORT_SEAL_IMAGE) {
      const sealSize = 25;
      const sealX = pageWidth / 2 - sealSize / 2;
      const sealY = sigY - sealSize + 2;
      doc.addImage(REPORT_SEAL_IMAGE, "PNG", sealX, sealY, sealSize, sealSize);
    }

    doc.setFont(undefined, "bold");
    doc.text(config.footerLeft || "PREPARED BY", 15, sigY);
    doc.text("AUTHORIZED BY", pageWidth / 2, sigY, { align: "center" });
    doc.text(`For ${COMPANY_NAME}`, pageWidth - 15, sigY, { align: "right" });
  }

  // ==== Footer on all pages ====
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    drawFooter(doc, pageWidth, pageHeight, REPORT_FOOTER_IMAGE);
  }
};

// Generic Layout without Header, No Balance Due
const GenericWithoutHeaderLayoutPrintNoBalance = (
  doc,
  pageWidth,
  pageHeight,
  data,
  COMPANY_NAME,
  config,
  includeCode = false,
  REPORT_HEADER_IMAGE = null,
  REPORT_FOOTER_IMAGE = null,
  VATPERCENTAGE,
  VATMODE,
  REPORT_SEAL_IMAGE = null,
) => {
  if (!data || data.length === 0) return;
  const firstItem = data[0];

  const headerHeight = drawHeader(doc, pageWidth, REPORT_HEADER_IMAGE);
  let yPosition = headerHeight + 10;

  doc.setFontSize(20);
  doc.setFont(undefined, "bold");
  doc.setTextColor(0, 0, 0);
  doc.text(config.title, pageWidth / 2, yPosition, { align: "center" });
  yPosition += 10;

  const margin = 15;
  const boxGap = 2;
  const contentWidth = pageWidth - 2 * margin;
  const companyBoxWidth = contentWidth * 0.7;
  const boxHeight = 25;

  doc.setFontSize(10);
  doc.setFont(undefined, "normal");

  const addressLines = doc.splitTextToSize(
    firstItem.address2 || "-",
    companyBoxWidth - 4,
  );

  const lineHeight = 6;

  doc.setFont(undefined, "bold");
  doc.text(
    firstItem.custref || firstItem.tr_desc || "",
    margin + 2,
    yPosition + 8,
  );

  doc.setFont(undefined, "normal");
  doc.text(`TEL: ${firstItem.tel || "-"}`, margin + 2, yPosition + 14);

  let addressY = yPosition + 20;
  doc.text(addressLines, margin + 2, addressY);

  doc.setFont(undefined, "bold");
  const trnY = addressY + addressLines.length * lineHeight;
  doc.text(
    `${
      VATMODE === "SAUDIPHASE1" || VATMODE === "SAUDIPHASE2"
        ? "Client Vat Reg No"
        : "CLIENT TRN"
    }: ${firstItem.governor || "-"}`,
    margin + 2,
    trnY,
  );

  const detailsX = margin + companyBoxWidth + boxGap;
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
    detailsY,
  );

  detailsY += 5;
  doc.setFont(undefined, "normal");
  doc.text(config.dateLabel, labelX, detailsY);
  const docDate = firstItem[config.dateField]
    ? new Date(firstItem[config.dateField]).toLocaleDateString("en-GB")
    : "";
  doc.text(docDate, valueX, detailsY);

  config.detailFields.forEach((field) => {
    detailsY += 5;
    doc.setFont(undefined, "normal");
    doc.text(field.label, labelX, detailsY);
    doc.setFont(undefined, "bold");
    doc.text(firstItem[field.field]?.toString() || "-", valueX, detailsY);
  });

  yPosition += boxHeight + 10;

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
  const tableBody = generateTableRows(data, config, includeCode, VATPERCENTAGE);

  const tableStartY = yPosition;
  const footerHeight = 20;
  const spaceForTable = config.showPricing
    ? pageHeight - footerHeight - 160
    : pageHeight - footerHeight - 140;
  const estimatedRowHeight = 10;
  const currentTableHeight = tableBody.length * estimatedRowHeight;
  const remainingRows = Math.floor(
    (spaceForTable - currentTableHeight) / estimatedRowHeight,
  );

  for (let i = 0; i < remainingRows; i++) {
    tableBody.push(Array(columns.length).fill(""));
  }

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: tableStartY,
    theme: "plain",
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
      fillColor: [255, 255, 255],
      textColor: [0, 0, 0],
      lineWidth: 0.1,
      lineColor: [0, 0, 0],
    },
    columnStyles,
    margin: { left: leftMargin, right: rightMargin, bottom: 70 },
    tableWidth: includeCode ? "auto" : usableWidth,
    didDrawCell: (data) => {
      doc.setDrawColor(0);
      doc.setLineWidth(0.1);
      doc.line(
        data.cell.x,
        data.cell.y,
        data.cell.x,
        data.cell.y + data.cell.height,
      );
      if (data.column.index === data.table.columns.length - 1) {
        doc.line(
          data.cell.x + data.cell.width,
          data.cell.y,
          data.cell.x + data.cell.width,
          data.cell.y + data.cell.height,
        );
      }
      if (data.row.index === data.table.body.length - 1) {
        doc.line(
          data.cell.x,
          data.cell.y + data.cell.height,
          data.cell.x + data.cell.width,
          data.cell.y + data.cell.height,
        );
      }
    },
  });

  let currentY = doc.lastAutoTable.finalY + 5;

  // ==== Totals Section - WITH ADVANCE, WITHOUT BALANCE ====
  if (config.showPricing) {
    const grossAmount = data.reduce((sum, item) => {
      const qty = item.tr_qty || item.so_qty || 0;
      const unitCost = item.unit_cost || item.unit_ppric || item.rate || 0;
      return sum + qty * unitCost;
    }, 0);

    const discount = firstItem.discount || firstItem.disc_amt || 0;
    const taxableAmount = grossAmount - discount;
    const vatRate = firstItem.deliv_site === "VAT Applied" ? VATPERCENTAGE : 0;
    const vatAmount = taxableAmount * (vatRate / 100);
    const grandTotal = taxableAmount + vatAmount;

    const isAdvancePayment = firstItem.awb?.trim().toUpperCase() === "ADVANCE";
    const advanceAmount = isAdvancePayment ? Number(firstItem.inv_qty || 0) : 0;

    const boxMargin = 15;
    const boxWidth = pageWidth - 2 * boxMargin;
    const boxHeight = isAdvancePayment && advanceAmount > 0 ? 39 : 35;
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

    const amountInWords = convertAmountToWords(
      grandTotal,
      firstItem.fc || "AED",
    );
    const amountLines = doc.splitTextToSize(amountInWords, leftMaxWidth);
    doc.text(amountLines, leftX, leftY);
    leftY += amountLines.length * 4;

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

    doc.text(`VAT (${vatRate}%):`, rightLabelX, rightY);
    doc.text(vatAmount.toFixed(2), rightValueX, rightY, { align: "right" });
    rightY += 0.5;
    doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
    rightY += 3.5;

    doc.setFontSize(10);
    doc.text("Net Total:", rightLabelX, rightY);
    doc.text(grandTotal.toFixed(2), rightValueX, rightY, { align: "right" });

    if (isAdvancePayment && advanceAmount > 0) {
      rightY += 4;
      doc.setLineWidth(0.3);
      doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
      rightY += 4;

      doc.setFontSize(9);
      doc.setFont(undefined, "bold");
      doc.setTextColor(0, 0, 0);

      doc.text("Advance Amount:", rightLabelX, rightY);
      doc.text(advanceAmount.toFixed(2), rightValueX, rightY, {
        align: "right",
      });
    }

    currentY = boxStartY + boxHeight + 5;
  } else {
    currentY += 10;
  }

  // ==== Remarks ====
  if (config.title !== "DELIVERY ORDER") {
    const bottomY = pageHeight - 65;
    doc.setFontSize(9);
    doc.setFont(undefined, "bold");
    doc.text("REMARKS:", 15, bottomY);
    doc.setFont(undefined, "normal");
    doc.setFontSize(8);
    doc.text(firstItem.remarks || "-", 15, bottomY + 5);
  }

  // ==== Signature Section ====
  const sigY = pageHeight - 40;
  doc.setFontSize(9);

  if (config.title === "DELIVERY ORDER") {
    const startX = 15;
    const tableWidth = 90;
    const rowHeight = 6;
    const totalBoxHeight = rowHeight * 3;
    const startY = sigY - 10;
    const rightAlignX = pageWidth - 15;

    doc.setFont(undefined, "normal");
    doc.setFontSize(8);
    doc.text("Received all goods in good condition", startX, startY - 3);

    doc.rect(startX, startY, tableWidth, totalBoxHeight);

    for (let i = 1; i < 3; i++) {
      doc.line(
        startX,
        startY + rowHeight * i,
        startX + tableWidth,
        startY + rowHeight * i,
      );
    }

    doc.setFont(undefined, "bold");
    doc.setFontSize(8);
    const textOffset = 4.5;
    doc.text("Receiver Name:", startX + 2, startY + textOffset);
    doc.text("Phone:", startX + 2, startY + rowHeight + textOffset);
    doc.text("Signature:", startX + 2, startY + rowHeight * 2 + textOffset);

    // Seal - centered on page
    if (REPORT_SEAL_IMAGE) {
      const sealSize = 25;
      const sealX = pageWidth / 2 - sealSize / 2;
      const sealY = startY - sealSize + 2;
      doc.addImage(REPORT_SEAL_IMAGE, "PNG", sealX, sealY, sealSize, sealSize);
    }

    doc.setFont(undefined, "normal");
    doc.setFontSize(8);
    const rightSectionStartY = startY + 4;
    const extraMargin = 6;

    doc.text(
      "Prepared by: __________________",
      rightAlignX,
      rightSectionStartY,
      { align: "right" },
    );
    doc.text(
      "Verified by: __________________",
      rightAlignX,
      rightSectionStartY + rowHeight,
      { align: "right" },
    );

    doc.setFont(undefined, "bold");
    doc.text(
      `For ${COMPANY_NAME}`,
      rightAlignX,
      rightSectionStartY + rowHeight * 2 + extraMargin,
      { align: "right" },
    );

    doc.setFontSize(7);
  } else {
    // Non-delivery order: seal centered above the signature line
    if (REPORT_SEAL_IMAGE) {
      const sealSize = 25;
      const sealX = pageWidth / 2 - sealSize / 2;
      const sealY = sigY - sealSize + 2;
      doc.addImage(REPORT_SEAL_IMAGE, "PNG", sealX, sealY, sealSize, sealSize);
    }

    doc.setFont(undefined, "bold");
    doc.text(config.footerLeft || "PREPARED BY", 15, sigY);
    doc.text("AUTHORIZED BY", pageWidth / 2, sigY, { align: "center" });
    doc.text(`For ${COMPANY_NAME}`, pageWidth - 15, sigY, { align: "right" });
  }

  // ==== Footer on all pages ====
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
  includeCode = false,
  VATPERCENTAGE,
  VATMODE,
  REPORT_SEAL_IMAGE = null,
) => {
  if (!data || data.length === 0) return;
  const firstItem = data[0];

  const topMargin = 45;
  const bottomMargin = 35;
  let yPosition = topMargin;

  doc.setFontSize(20);
  doc.setFont(undefined, "bold");
  doc.text(config.title, pageWidth / 2, yPosition, { align: "center" });
  yPosition += 10;

  const margin = 15;
  const boxGap = 2;
  const contentWidth = pageWidth - 2 * margin;
  const companyBoxWidth = contentWidth * 0.7;
  const boxHeight = 25;

  doc.setFontSize(10);
  doc.setFont(undefined, "bold");
  doc.text(
    firstItem.custref || firstItem.tr_desc || "",
    margin + 2,
    yPosition + 8,
  );

  doc.setFont(undefined, "normal");
  doc.text(`TEL: ${firstItem.tel || "-"}`, margin + 2, yPosition + 14);
  doc.text(firstItem.address2 || "-", margin + 2, yPosition + 20);

  doc.setFont(undefined, "bold");
  doc.text(
    `${
      VATMODE === "SAUDIPHASE1" || VATMODE === "SAUDIPHASE2"
        ? "Client Vat Reg No"
        : "CLIENT TRN"
    }: ${firstItem.governor || "-"}`,
    margin + 2,
    yPosition + 27,
  );

  const detailsX = margin + companyBoxWidth + boxGap;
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
    detailsY,
  );

  detailsY += 5;
  doc.setFont(undefined, "normal");
  doc.text(config.dateLabel, labelX, detailsY);
  const docDate = firstItem[config.dateField]
    ? new Date(firstItem[config.dateField]).toLocaleDateString("en-GB")
    : "";
  doc.text(docDate, valueX, detailsY);

  config.detailFields.forEach((field) => {
    detailsY += 5;
    doc.setFont(undefined, "normal");
    doc.text(field.label, labelX, detailsY);
    doc.setFont(undefined, "bold");
    doc.text(firstItem[field.field]?.toString() || "-", valueX, detailsY);
  });

  yPosition += boxHeight + 10;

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
    (usableHeight - currentTableHeight) / estimatedRowHeight,
  );

  for (let i = 0; i < remainingRows; i++) {
    tableBody.push(Array(columns.length).fill(""));
  }

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: tableStartY,
    theme: "plain",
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
      fillColor: [255, 255, 255],
      textColor: [0, 0, 0],
      lineWidth: 0.1,
      lineColor: [0, 0, 0],
    },
    columnStyles,
    margin: {
      left: leftMargin,
      right: rightMargin,
      top: topMargin,
      bottom: 70,
    },
    tableWidth: includeCode ? "auto" : usableWidth,
    didDrawCell: (data) => {
      doc.setDrawColor(0);
      doc.setLineWidth(0.1);
      doc.line(
        data.cell.x,
        data.cell.y,
        data.cell.x,
        data.cell.y + data.cell.height,
      );
      if (data.column.index === data.table.columns.length - 1) {
        doc.line(
          data.cell.x + data.cell.width,
          data.cell.y,
          data.cell.x + data.cell.width,
          data.cell.y + data.cell.height,
        );
      }
      if (data.row.index === data.table.body.length - 1) {
        doc.line(
          data.cell.x,
          data.cell.y + data.cell.height,
          data.cell.x + data.cell.width,
          data.cell.y + data.cell.height,
        );
      }
    },
  });

  let currentY = doc.lastAutoTable.finalY + 5;

  // ==== Totals Section ====
  if (config.showPricing) {
    const grossAmount = data.reduce((sum, item) => {
      const qty = item.tr_qty || item.so_qty || 0;
      const unitCost = item.unit_cost || item.unit_ppric || item.rate || 0;
      return sum + qty * unitCost;
    }, 0);

    const discount = firstItem.discount || firstItem.disc_amt || 0;
    const taxableAmount = grossAmount - discount;
    const vatRate = firstItem.deliv_site === "VAT Applied" ? VATPERCENTAGE : 0;
    const vatAmount = taxableAmount * (vatRate / 100);
    const grandTotal = taxableAmount + vatAmount;

    const boxMargin = 15;
    const boxWidth = pageWidth - 2 * boxMargin;
    const boxHeight = 35;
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
    const amountInWords = convertAmountToWords(
      grandTotal,
      firstItem.fc || "AED",
    );
    const amountLines = doc.splitTextToSize(amountInWords, leftMaxWidth);
    doc.text(amountLines, leftX, leftY);
    leftY += amountLines.length * 4;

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

    doc.text(`VAT (${vatRate}%):`, rightLabelX, rightY);
    doc.text(vatAmount.toFixed(2), rightValueX, rightY, { align: "right" });
    rightY += 0.5;
    doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
    rightY += 3.5;

    doc.setFontSize(10);
    doc.text("Net Total:", rightLabelX, rightY);
    doc.text(grandTotal.toFixed(2), rightValueX, rightY, { align: "right" });

    currentY = boxStartY + boxHeight + 5;
  } else {
    currentY += 10;
  }

  // ==== Remarks ====
  if (config.title !== "DELIVERY ORDER") {
    const bottomY = pageHeight - 65;
    doc.setFontSize(9);
    doc.setFont(undefined, "bold");
    doc.text("REMARKS:", 15, bottomY);
    doc.setFont(undefined, "normal");
    doc.setFontSize(8);
    doc.text(firstItem.remarks || "-", 15, bottomY + 5);
  }

  // ==== Signature Section ====
  const sigY = pageHeight - 40;
  doc.setFontSize(9);

  if (config.title === "DELIVERY ORDER") {
    const startX = 15;
    const tableWidth = 90;
    const rowHeight = 6;
    const totalBoxHeight = rowHeight * 3;
    const startY = sigY - 10;
    const rightAlignX = pageWidth - 15;

    doc.setFont(undefined, "normal");
    doc.setFontSize(8);
    doc.text("Received all goods in good condition", startX, startY - 3);

    doc.rect(startX, startY, tableWidth, totalBoxHeight);

    for (let i = 1; i < 3; i++) {
      doc.line(
        startX,
        startY + rowHeight * i,
        startX + tableWidth,
        startY + rowHeight * i,
      );
    }

    doc.setFont(undefined, "bold");
    doc.setFontSize(8);
    const textOffset = 4.5;
    doc.text("Receiver Name:", startX + 2, startY + textOffset);
    doc.text("Phone:", startX + 2, startY + rowHeight + textOffset);
    doc.text("Signature:", startX + 2, startY + rowHeight * 2 + textOffset);

    // Seal - centered on page
    if (REPORT_SEAL_IMAGE) {
      const sealSize = 25;
      const sealX = pageWidth / 2 - sealSize / 2;
      const sealY = startY - sealSize + 2;
      doc.addImage(REPORT_SEAL_IMAGE, "PNG", sealX, sealY, sealSize, sealSize);
    }

    doc.setFont(undefined, "normal");
    doc.setFontSize(8);
    const rightSectionStartY = startY + 4;
    const extraMargin = 6;

    doc.text(
      "Prepared by: __________________",
      rightAlignX,
      rightSectionStartY,
      { align: "right" },
    );
    doc.text(
      "Verified by: __________________",
      rightAlignX,
      rightSectionStartY + rowHeight,
      { align: "right" },
    );

    doc.setFont(undefined, "bold");
    doc.text(
      `For ${COMPANY_NAME}`,
      rightAlignX,
      rightSectionStartY + rowHeight * 2 + extraMargin,
      { align: "right" },
    );

    doc.setFontSize(7);
  } else {
    // Non-delivery order: seal centered above the signature line
    if (REPORT_SEAL_IMAGE) {
      const sealSize = 25;
      const sealX = pageWidth / 2 - sealSize / 2;
      const sealY = sigY - sealSize + 2;
      doc.addImage(REPORT_SEAL_IMAGE, "PNG", sealX, sealY, sealSize, sealSize);
    }

    doc.setFont(undefined, "bold");
    doc.text(config.footerLeft || "PREPARED BY", 15, sigY);
    doc.text("AUTHORIZED BY", pageWidth / 2, sigY, { align: "center" });
    doc.text(`For ${COMPANY_NAME}`, pageWidth - 15, sigY, { align: "right" });
  }

  // ==== Page numbering ====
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
  includeCode = true,
  VATPERCENTAGE,
  VATMODE,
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
    yPosition + 11,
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
      sectionY + sectionHeight + 1,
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
    (usableHeight - currentTableHeight) / estimatedRowHeight,
  );

  for (let i = 0; i < remainingRows; i++) {
    tableBody.push(Array(columns.length).fill(""));
  }

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: tableStartY,
    theme: "plain",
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
  const vatRate = firstItem.deliv_site === "VAT Applied" ? VATPERCENTAGE : 0;
  const vatAmount = vatRate > 0 ? taxableAmount * (vatRate / 100) : 0;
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
  doc.text(`VAT (${vatRate}%)`, rightLabelX, rightY);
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
const SampleIssueTemplate = (
  doc,
  pageWidth,
  pageHeight,
  data,
  COMPANY_NAME,
  REPORT_HEADER_IMAGE = null,
  REPORT_FOOTER_IMAGE = null,
  VATPERCENTAGE,
  VATMODE,
  REPORT_SEAL_IMAGE = null,
) => {
  if (!data || data.length === 0) return;
  const firstItem = data[0];

  // Draw header
  const headerHeight = REPORT_HEADER_IMAGE
    ? drawHeader(doc, pageWidth, REPORT_HEADER_IMAGE)
    : 0;
  let yPosition = headerHeight + 10;

  // ==== Title ====
  doc.setFontSize(20);
  doc.setFont(undefined, "bold");
  doc.setTextColor(0, 0, 0);
  doc.text("SAMPLE ISSUE", pageWidth / 2, yPosition, { align: "center" });
  yPosition += 10;

  // ==== Info Boxes Layout ====
  const margin = 15;
  const boxGap = 2;
  const contentWidth = pageWidth - 2 * margin;
  const customerBoxWidth = contentWidth * 0.7;
  const docBoxWidth = contentWidth * 0.3 - boxGap;
  const boxHeight = 28;

  // --- Customer Info Box (70%)
  doc.setDrawColor(0);
  doc.setLineWidth(0.3);
  doc.rect(margin, yPosition, customerBoxWidth, boxHeight);

  doc.setFontSize(10);
  doc.setFont(undefined, "bold");
  doc.text(
    firstItem.custref || firstItem.tr_desc || "",
    margin + 2,
    yPosition + 8,
  );

  doc.setFont(undefined, "normal");
  doc.setFontSize(8);
  doc.text(`Tel: ${firstItem.tel || "-"}`, margin + 2, yPosition + 14);
  doc.text(`TRN: ${firstItem.governor || ""}`, margin + 2, yPosition + 20);

  // --- Document Details Box (30%)
  const detailsX = margin + customerBoxWidth + boxGap;
  doc.rect(detailsX, yPosition, docBoxWidth, boxHeight);

  const labelX = detailsX + 2;
  const valueX = detailsX + 22;
  let detailsY = yPosition + 6;

  doc.setFontSize(9);
  doc.setFont(undefined, "normal");
  doc.text("ISSUE NO:", labelX, detailsY);
  doc.setFont(undefined, "bold");
  doc.text(
    firstItem.do_no?.toString() || firstItem.inv_no || "",
    valueX,
    detailsY,
  );

  detailsY += 6;
  doc.setFont(undefined, "normal");
  doc.text("ISSUE DATE:", labelX, detailsY);
  const issueDate =
    firstItem.do_date || firstItem.inv_date
      ? new Date(firstItem.do_date || firstItem.inv_date).toLocaleDateString(
          "en-GB",
        )
      : "";
  doc.text(issueDate, valueX, detailsY);

  detailsY += 6;
  doc.text("LPO NO:", labelX, detailsY);
  doc.setFont(undefined, "bold");
  doc.text(firstItem.lpo_no?.toString() || "-", valueX, detailsY);

  detailsY += 6;
  doc.setFont(undefined, "normal");
  doc.text("REF NO:", labelX, detailsY);
  doc.setFont(undefined, "bold");
  doc.text(firstItem.tr_refno?.toString() || "-", valueX, detailsY);

  yPosition += boxHeight + 10;

  // ==== Table Section ====
  const leftMargin = 15;
  const rightMargin = 15;
  const usableWidth = pageWidth - leftMargin - rightMargin;

  const columns = [
    { header: "SN", ratio: 0.05, align: "center" },
    { header: "CODE", ratio: 0.15, align: "center" },
    { header: "DESCRIPTION", ratio: 0.45, align: "left" },
    { header: "LOCN", ratio: 0.08, align: "center" },
    { header: "BATCH", ratio: 0.1, align: "center" },
    { header: "UNIT", ratio: 0.08, align: "center" },
    { header: "QTY", ratio: 0.09, align: "center" },
  ];

  const columnStyles = {};
  columns.forEach((col, index) => {
    columnStyles[index] = {
      cellWidth: usableWidth * col.ratio,
      halign: col.align,
    };
  });

  const tableHead = [columns.map((col) => col.header)];

  // Generate table rows
  const tableBody = data.map((item, index) => {
    const qty = Number(item.tr_qty || item.tr_qty2 || 0);

    return [
      (index + 1).toString(),
      item.code || "",
      item.idesc || "",
      item.locn || "",
      item.batch || "",
      item.unit || "PCS",
      qty.toFixed(2),
    ];
  });

  const tableStartY = yPosition;
  const footerHeight = 30;
  const spaceForTable = pageHeight - footerHeight - 100;
  const estimatedRowHeight = 10;
  const currentTableHeight = tableBody.length * estimatedRowHeight;
  const remainingRows = Math.floor(
    (spaceForTable - currentTableHeight) / estimatedRowHeight,
  );

  for (let i = 0; i < remainingRows; i++) {
    tableBody.push(Array(columns.length).fill(""));
  }

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: tableStartY,
    theme: "plain",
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

  let currentY = doc.lastAutoTable.finalY + 10;

  // ==== Remarks Section ====
  doc.setFontSize(9);
  doc.setFont(undefined, "bold");
  doc.text("REMARKS:", 15, currentY);
  doc.setFont(undefined, "normal");
  doc.setFontSize(8);
  doc.text(
    firstItem.comments || "Sample items for evaluation",
    15,
    currentY + 5,
  );
  currentY += 15;

  // ==== Footer Section (Signature area) ====
  doc.setFont(undefined, "bold");

  if (REPORT_SEAL_IMAGE) {
    const sealSize = 25;
    const sealX = pageWidth / 2 - sealSize / 2;
    const sealY = currentY - sealSize + 2;
    doc.addImage(REPORT_SEAL_IMAGE, "PNG", sealX, sealY, sealSize, sealSize);
  }

  doc.text("ISSUED BY", 15, currentY);
  doc.text(firstItem.sale_man || "", pageWidth / 2, currentY, {
    align: "center",
  });
  doc.text(`For ${COMPANY_NAME}`, pageWidth - 15, currentY, {
    align: "right",
  });

  // Draw footer on all pages
  if (REPORT_FOOTER_IMAGE) {
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      drawFooter(doc, pageWidth, pageHeight, REPORT_FOOTER_IMAGE);
    }
  }
};

// Sample Return Template
const SampleReturnTemplate = (
  doc,
  pageWidth,
  pageHeight,
  data,
  COMPANY_NAME,
  REPORT_HEADER_IMAGE = null,
  REPORT_FOOTER_IMAGE = null,
  VATPERCENTAGE,
  VATMODE,
  REPORT_SEAL_IMAGE = null,
) => {
  if (!data || data.length === 0) return;
  const firstItem = data[0];

  // Draw header
  const headerHeight = REPORT_HEADER_IMAGE
    ? drawHeader(doc, pageWidth, REPORT_HEADER_IMAGE)
    : 0;
  let yPosition = headerHeight + 10;

  // ==== Title ====
  doc.setFontSize(20);
  doc.setFont(undefined, "bold");
  doc.setTextColor(0, 0, 0);
  doc.text("SAMPLE RETURN", pageWidth / 2, yPosition, { align: "center" });
  yPosition += 10;

  // ==== Info Boxes Layout ====
  const margin = 15;
  const boxGap = 2;
  const contentWidth = pageWidth - 2 * margin;
  const customerBoxWidth = contentWidth * 0.7;
  const docBoxWidth = contentWidth * 0.3 - boxGap;
  const boxHeight = 28;

  // --- Customer Info Box (70%)
  doc.setDrawColor(0);
  doc.setLineWidth(0.3);
  doc.rect(margin, yPosition, customerBoxWidth, boxHeight);

  doc.setFontSize(10);
  doc.setFont(undefined, "bold");
  doc.text(
    firstItem.custref || firstItem.tr_desc || "",
    margin + 2,
    yPosition + 8,
  );

  doc.setFont(undefined, "normal");
  doc.setFontSize(8);
  doc.text(`Tel: ${firstItem.tel || "-"}`, margin + 2, yPosition + 14);
  doc.text(`TRN: ${firstItem.governor || ""}`, margin + 2, yPosition + 20);

  // --- Document Details Box (30%)
  const detailsX = margin + customerBoxWidth + boxGap;
  doc.rect(detailsX, yPosition, docBoxWidth, boxHeight);

  const labelX = detailsX + 2;
  const valueX = detailsX + 22;
  let detailsY = yPosition + 6;

  doc.setFontSize(9);
  doc.setFont(undefined, "normal");
  doc.text("RETURN NO:", labelX, detailsY);
  doc.setFont(undefined, "bold");
  doc.text(
    firstItem.do_no?.toString() || firstItem.inv_no || "",
    valueX,
    detailsY,
  );

  detailsY += 6;
  doc.setFont(undefined, "normal");
  doc.text("RETURN DATE:", labelX, detailsY);
  const returnDate =
    firstItem.do_date || firstItem.inv_date
      ? new Date(firstItem.do_date || firstItem.inv_date).toLocaleDateString(
          "en-GB",
        )
      : "";
  doc.text(returnDate, valueX, detailsY);

  detailsY += 6;
  doc.text("ISSUE NO:", labelX, detailsY);
  doc.setFont(undefined, "bold");
  doc.text(firstItem.lpo_no?.toString() || "-", valueX, detailsY);

  detailsY += 6;
  doc.setFont(undefined, "normal");
  doc.text("REF NO:", labelX, detailsY);
  doc.setFont(undefined, "bold");
  doc.text(firstItem.tr_refno?.toString() || "-", valueX, detailsY);

  yPosition += boxHeight + 10;

  // ==== Table Section ====
  const leftMargin = 15;
  const rightMargin = 15;
  const usableWidth = pageWidth - leftMargin - rightMargin;

  const columns = [
    { header: "SN", ratio: 0.05, align: "center" },
    { header: "CODE", ratio: 0.15, align: "center" },
    { header: "DESCRIPTION", ratio: 0.45, align: "left" },
    { header: "LOCN", ratio: 0.08, align: "center" },
    { header: "BATCH", ratio: 0.1, align: "center" },
    { header: "UNIT", ratio: 0.08, align: "center" },
    { header: "QTY", ratio: 0.09, align: "center" },
  ];

  const columnStyles = {};
  columns.forEach((col, index) => {
    columnStyles[index] = {
      cellWidth: usableWidth * col.ratio,
      halign: col.align,
    };
  });

  const tableHead = [columns.map((col) => col.header)];

  // Generate table rows
  const tableBody = data.map((item, index) => {
    const qty = Number(item.tr_qty || item.tr_qty2 || 0);

    return [
      (index + 1).toString(),
      item.code || "",
      item.idesc || "",
      item.locn || "",
      item.batch || "",
      item.unit || "PCS",
      qty.toFixed(2),
    ];
  });

  const tableStartY = yPosition;
  const footerHeight = 30;
  const spaceForTable = pageHeight - footerHeight - 100;
  const estimatedRowHeight = 10;
  const currentTableHeight = tableBody.length * estimatedRowHeight;
  const remainingRows = Math.floor(
    (spaceForTable - currentTableHeight) / estimatedRowHeight,
  );

  for (let i = 0; i < remainingRows; i++) {
    tableBody.push(Array(columns.length).fill(""));
  }

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: tableStartY,
    theme: "plain",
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

  let currentY = doc.lastAutoTable.finalY + 10;

  // ==== Remarks Section ====
  doc.setFontSize(9);
  doc.setFont(undefined, "bold");
  doc.text("REMARKS:", 15, currentY);
  doc.setFont(undefined, "normal");
  doc.setFontSize(8);
  doc.text(
    firstItem.comments || "Sample items returned after evaluation",
    15,
    currentY + 5,
  );
  currentY += 15;

  // ==== Footer Section (Signature area) ====
  doc.setFont(undefined, "bold");

  if (REPORT_SEAL_IMAGE) {
    const sealSize = 25;
    const sealX = pageWidth / 2 - sealSize / 2;
    const sealY = currentY - sealSize + 2;
    doc.addImage(REPORT_SEAL_IMAGE, "PNG", sealX, sealY, sealSize, sealSize);
  }

  doc.text("RETURNED BY", 15, currentY);
  doc.text(firstItem.sale_man || "", pageWidth / 2, currentY, {
    align: "center",
  });
  doc.text(`For ${COMPANY_NAME}`, pageWidth - 15, currentY, {
    align: "right",
  });

  // Draw footer on all pages
  if (REPORT_FOOTER_IMAGE) {
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      drawFooter(doc, pageWidth, pageHeight, REPORT_FOOTER_IMAGE);
    }
  }
};
//work order template
const WorkOrderTemplate = (
  doc,
  pageWidth,
  pageHeight,
  data,
  COMPANY_NAME,
  REPORT_HEADER_IMAGE = null,
  REPORT_FOOTER_IMAGE = null,
  VATPERCENTAGE,
  VATMODE,
  REPORT_SEAL_IMAGE = null,
) => {
  if (!data || data.length === 0) return;
  const firstItem = data[0];

  // Draw header
  const headerHeight = REPORT_HEADER_IMAGE
    ? drawHeader(doc, pageWidth, REPORT_HEADER_IMAGE)
    : 0;
  let yPosition = headerHeight + 10;

  // ==== Title ====
  doc.setFontSize(20);
  doc.setFont(undefined, "bold");
  doc.setTextColor(0, 0, 0);
  doc.text("WORK ORDER", pageWidth / 2, yPosition, { align: "center" });
  yPosition += 10;

  // ==== Info Boxes Layout ====
  const margin = 15;
  const boxGap = 2;
  const contentWidth = pageWidth - 2 * margin;
  const customerBoxWidth = contentWidth * 0.7;
  const docBoxWidth = contentWidth * 0.3 - boxGap;
  const boxHeight = 28;

  // --- Customer Info Box (70%)
  doc.setDrawColor(0);
  doc.setLineWidth(0.3);
  doc.rect(margin, yPosition, customerBoxWidth, boxHeight);

  doc.setFontSize(10);
  doc.setFont(undefined, "bold");
  doc.text(
    firstItem.custref || firstItem.accdesc || "",
    margin + 2,
    yPosition + 8,
  );

  doc.setFont(undefined, "normal");
  doc.setFontSize(8);
  doc.text(`Tel: ${firstItem.tel || "-"}`, margin + 2, yPosition + 14);
  doc.text(`TRN: ${firstItem.governor || ""}`, margin + 2, yPosition + 20);

  // --- Document Details Box (30%)
  const detailsX = margin + customerBoxWidth + boxGap;
  doc.rect(detailsX, yPosition, docBoxWidth, boxHeight);

  const labelX = detailsX + 2;
  const valueX = detailsX + 22;
  let detailsY = yPosition + 6;

  doc.setFontSize(9);
  doc.setFont(undefined, "normal");
  doc.text("ORDER NO:", labelX, detailsY);
  doc.setFont(undefined, "bold");
  doc.text(
    firstItem.so_no?.toString() || firstItem.inv_no || "",
    valueX,
    detailsY,
  );

  detailsY += 6;
  doc.setFont(undefined, "normal");
  doc.text("ORDER DATE:", labelX, detailsY);
  const orderDate =
    firstItem.so_date || firstItem.inv_date
      ? new Date(firstItem.so_date || firstItem.inv_date).toLocaleDateString(
          "en-GB",
        )
      : "";
  doc.text(orderDate, valueX, detailsY);

  detailsY += 6;
  doc.text("INVOICE NO:", labelX, detailsY);
  doc.setFont(undefined, "bold");
  doc.text(firstItem.terms?.toString() || "-", valueX, detailsY);

  detailsY += 6;
  doc.setFont(undefined, "normal");
  doc.text("REF NO:", labelX, detailsY);
  doc.setFont(undefined, "bold");
  doc.text(firstItem.tr_refno?.toString() || "-", valueX, detailsY);

  yPosition += boxHeight + 10;

  // ==== Table Section ====
  const leftMargin = 15;
  const rightMargin = 15;
  const usableWidth = pageWidth - leftMargin - rightMargin;

  const columns = [
    { header: "SN", ratio: 0.05, align: "center" },
    { header: "CODE", ratio: 0.15, align: "center" },
    { header: "DESCRIPTION", ratio: 0.45, align: "left" },
    { header: "LOCN", ratio: 0.08, align: "center" },
    { header: "BATCH", ratio: 0.1, align: "center" },
    { header: "UNIT", ratio: 0.08, align: "center" },
    { header: "QTY", ratio: 0.09, align: "center" },
  ];

  const columnStyles = {};
  columns.forEach((col, index) => {
    columnStyles[index] = {
      cellWidth: usableWidth * col.ratio,
      halign: col.align,
    };
  });

  const tableHead = [columns.map((col) => col.header)];

  // Generate table rows
  const tableBody = data.map((item, index) => {
    const qty = Number(item.so_qty || item.tr_qty2 || 0);

    return [
      (index + 1).toString(),
      item.so_icode || "",
      item.idesc || "",
      item.locn || "",
      item.batch || "",
      item.unit || "PCS",
      qty.toFixed(2),
    ];
  });

  const tableStartY = yPosition;
  const footerHeight = 30;
  const spaceForTable = pageHeight - footerHeight - 100;
  const estimatedRowHeight = 10;
  const currentTableHeight = tableBody.length * estimatedRowHeight;
  const remainingRows = Math.floor(
    (spaceForTable - currentTableHeight) / estimatedRowHeight,
  );

  for (let i = 0; i < remainingRows; i++) {
    tableBody.push(Array(columns.length).fill(""));
  }

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: tableStartY,
    theme: "plain",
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

  let currentY = doc.lastAutoTable.finalY + 10;

  // ==== Remarks Section ====
  doc.setFontSize(9);
  doc.setFont(undefined, "bold");
  doc.text("REMARKS:", 15, currentY);
  doc.setFont(undefined, "normal");
  doc.setFontSize(8);
  doc.text(firstItem.comments, 15, currentY + 5);
  currentY += 15;

  // ==== Footer Section (Signature area) ====
  doc.setFont(undefined, "bold");
  doc.text("PREPARED BY", 15, currentY);
  doc.text(firstItem.sale_man || "", pageWidth / 2, currentY, {
    align: "center",
  });
  doc.text(`For ${COMPANY_NAME}`, pageWidth - 15, currentY, {
    align: "right",
  });

  // Draw footer on all pages
  if (REPORT_FOOTER_IMAGE) {
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      drawFooter(doc, pageWidth, pageHeight, REPORT_FOOTER_IMAGE);
    }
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
  REPORT_FOOTER_IMAGE = null,
  VATPERCENTAGE,
  VATMODE,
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
        REPORT_FOOTER_IMAGE,
        VATPERCENTAGE,
        VATMODE,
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
        REPORT_FOOTER_IMAGE,
        VATPERCENTAGE,
        VATMODE,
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
        REPORT_FOOTER_IMAGE,
        VATPERCENTAGE,
        VATMODE,
      );
  }
};

export {
  PurchaseInvoiceStandard,
  PurchaseInvoiceWithOtherCosts,
  generatePurchaseInvoicePDF,
};

const WarrantyClaimTemplate = (
  doc,
  pageWidth,
  pageHeight,
  data,
  COMPANY_NAME,
  REPORT_HEADER_IMAGE,
  REPORT_FOOTER_IMAGE,
) => {
  if (!data || data.length === 0) return;
  const firstItem = data[0];

  const margin = 15;
  const contentWidth = pageWidth - 2 * margin;

  const headerHeight = REPORT_HEADER_IMAGE
    ? drawHeader(doc, pageWidth, REPORT_HEADER_IMAGE)
    : 0;
  let yPosition = headerHeight + 8;

  // Modern Title Section
  doc.setFontSize(22);
  doc.setFont(undefined, "bold");
  doc.setTextColor(30, 41, 59); // Slate 800
  doc.text("WARRANTY CLAIM", margin, yPosition);

  // Title separator line
  doc.setDrawColor(226, 232, 240); // Slate 200
  doc.setLineWidth(0.5);
  doc.line(margin, yPosition + 4, pageWidth - margin, yPosition + 4);

  yPosition += 10;

  const supplierBoxWidth = contentWidth * 0.55;
  const docBoxWidth = contentWidth * 0.4;
  const detailsX = pageWidth - margin - docBoxWidth;

  // Customer Details - Modern Light Background
  doc.setFillColor(248, 250, 252); // Slate 50
  if (typeof doc.roundedRect === "function") {
    doc.roundedRect(margin, yPosition, supplierBoxWidth, 26, 2, 2, "F");
  } else {
    doc.rect(margin, yPosition, supplierBoxWidth, 26, "F");
  }

  doc.setFontSize(8);
  doc.setFont(undefined, "bold");
  doc.setTextColor(100, 116, 139); // Slate 500
  doc.text("CUSTOMER DETAILS", margin + 4, yPosition + 6);

  doc.setFontSize(11);
  doc.setFont(undefined, "bold");
  doc.setTextColor(30, 41, 59);
  doc.text(
    firstItem.Accdesc || firstItem.accdesc || "Customer Name",
    margin + 4,
    yPosition + 12,
  );

  doc.setFontSize(9);
  doc.setFont(undefined, "normal");
  doc.setTextColor(71, 85, 105); // Slate 600
  doc.text(
    `Account:  ${firstItem.Account || firstItem.account || "-"}`,
    margin + 4,
    yPosition + 18,
  );
  doc.text(
    `Contact:  ${firstItem.contactNo || firstItem.tel || "-"}`,
    margin + 4,
    yPosition + 23,
  );

  // Document Details - Modern Light Background
  doc.setFillColor(248, 250, 252); // Slate 50
  if (typeof doc.roundedRect === "function") {
    doc.roundedRect(detailsX, yPosition, docBoxWidth, 28, 2, 2, "F");
  } else {
    doc.rect(detailsX, yPosition, docBoxWidth, 28, "F");
  }

  const labelX = detailsX + 4;
  const valueX = detailsX + 28;
  let detailsY = yPosition + 6;

  doc.setFontSize(8);
  doc.setFont(undefined, "bold");
  doc.setTextColor(100, 116, 139);
  doc.text("CLAIM NO:", labelX, detailsY);
  doc.setTextColor(30, 41, 59);
  doc.text(firstItem.claimno?.toString() || "-", valueX, detailsY);

  detailsY += 6;
  doc.setTextColor(100, 116, 139);
  doc.text("DATE:", labelX, detailsY);
  doc.setTextColor(30, 41, 59);
  const docDate =
    firstItem.ClaimDate || firstItem.date
      ? new Date(firstItem.ClaimDate || firstItem.date).toLocaleDateString(
          "en-GB",
        )
      : "";
  doc.setFont(undefined, "normal");
  doc.text(docDate, valueX, detailsY);

  detailsY += 6;
  doc.setFont(undefined, "bold");
  doc.setTextColor(100, 116, 139);
  doc.text("INV NO:", labelX, detailsY);
  doc.setTextColor(30, 41, 59);
  doc.text(firstItem.InvoiceNo?.toString() || "-", valueX, detailsY);

  detailsY += 6;
  doc.setFont(undefined, "bold");
  doc.setTextColor(100, 116, 139);
  doc.text("INV DATE:", labelX, detailsY);
  doc.setTextColor(30, 41, 59);
  const invDateObj =
    firstItem.SalesDate || firstItem.inv_date
      ? new Date(firstItem.SalesDate || firstItem.inv_date).toLocaleDateString(
          "en-GB",
        )
      : "-";
  doc.setFont(undefined, "normal");
  doc.text(invDateObj, valueX, detailsY);

  yPosition += 36;

  if (firstItem.Remarks || firstItem.remarks) {
    doc.setFontSize(9);
    doc.setFont(undefined, "bold");
    doc.setTextColor(100, 116, 139);
    doc.text("Remarks:", margin, yPosition);
    doc.setFont(undefined, "normal");
    doc.setTextColor(71, 85, 105);
    doc.text(
      (firstItem.Remarks || firstItem.remarks).toString(),
      margin + 16,
      yPosition,
    );
    yPosition += 8;
  }

  yPosition += 2;

  const columns = [
    { header: "SN", ratio: 0.06, align: "center" },
    { header: "CODE", ratio: 0.12, align: "center" },
    { header: "DESCRIPTION", ratio: 0.38, align: "left" },
    { header: "WN NO", ratio: 0.15, align: "center" },
    { header: "QTY", ratio: 0.08, align: "center" },
    { header: "COMPLAINT", ratio: 0.22, align: "left" },
  ];

  const columnStyles = {};
  columns.forEach((col, index) => {
    columnStyles[index] = {
      cellWidth: contentWidth * col.ratio,
      halign: col.align,
    };
  });

  const tableHead = [columns.map((col) => col.header)];
  const tableBody = data.map((item, index) => {
    const qty = Number(item.tr_qty || item.qty || 0);
    return [
      (index + 1).toString(),
      item.code || "",
      item.idesc || item.description || "",
      item.wnno || item.WNNO || "",
      qty.toFixed(2),
      item.complaint1 || item.c1 || "",
    ];
  });

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: yPosition,
    theme: "grid",
    styles: {
      fontSize: 8,
      cellPadding: 3,
      overflow: "linebreak",
      textColor: [71, 85, 105], // Slate 600 text
      lineColor: [226, 232, 240], // Slate 200 border
      lineWidth: 0.1,
    },
    headStyles: {
      fontStyle: "bold",
      halign: "center",
      fillColor: [30, 41, 59], // Slate 800 modern dark header (Replacing old blue)
      textColor: [255, 255, 255], // White text
      lineColor: [30, 41, 59], // Slate 800 border
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252], // Slate 50 alt row
    },
    columnStyles,
    margin: { left: margin, right: margin, bottom: 40 },
    tableWidth: contentWidth,
  });

  let currentY = doc.lastAutoTable.finalY + 15;

  if (currentY > pageHeight - 40) {
    doc.addPage();
    currentY = 20;
  }

  doc.setFontSize(9);
  doc.setFont(undefined, "bold");
  doc.setTextColor(100, 116, 139);
  doc.text("PREPARED BY", margin, currentY);
  doc.text("AUTHORIZED SIGNATORY", pageWidth - margin, currentY, {
    align: "right",
  });

  if (REPORT_FOOTER_IMAGE) {
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      drawFooter(doc, pageWidth, pageHeight, REPORT_FOOTER_IMAGE);
    }
  }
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
  otherCosts = [],
  VATPERCENTAGE,
  VATMODE,
  REPORT_SEAL_IMAGE = null,
  REPORT_SIGNATURE = null,
  statusStamp = null,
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
      REPORT_FOOTER_IMAGE,
      VATPERCENTAGE,
    );
    return;
  }
  // In the generatePDF function, add this case:
  if (docType === "purchase_order") {
    switch (templateId) {
      case "po_template1":
        PurchaseOrderTemplate(
          doc,
          pageWidth,
          pageHeight,
          data,
          COMPANY_NAME,
          REPORT_HEADER_IMAGE,
          REPORT_FOOTER_IMAGE,
          VATPERCENTAGE,
          VATMODE,
          REPORT_SEAL_IMAGE,
          REPORT_SIGNATURE,
          statusStamp,
        );
        return;
      default:
        PurchaseOrderTemplate(
          doc,
          pageWidth,
          pageHeight,
          data,
          COMPANY_NAME,
          REPORT_HEADER_IMAGE,
          REPORT_FOOTER_IMAGE,
          VATPERCENTAGE,
          VATMODE,
          REPORT_SEAL_IMAGE,
          REPORT_SIGNATURE,
          statusStamp,
        );
        return;
    }
  }
  if (docType === "sample_issue") {
    switch (templateId) {
      case "sample_issue_template1":
        SampleIssueTemplate(
          doc,
          pageWidth,
          pageHeight,
          data,
          COMPANY_NAME,
          REPORT_HEADER_IMAGE,
          REPORT_FOOTER_IMAGE,
          VATPERCENTAGE,
          VATMODE,
          REPORT_SEAL_IMAGE,
        );
        return;
      default:
        SampleIssueTemplate(
          doc,
          pageWidth,
          pageHeight,
          data,
          COMPANY_NAME,
          REPORT_HEADER_IMAGE,
          REPORT_FOOTER_IMAGE,
          VATPERCENTAGE,
          VATMODE,
          REPORT_SEAL_IMAGE,
        );
        return;
    }
  }
  if (docType === "sample_return") {
    switch (templateId) {
      case "sample_return_template1":
        SampleReturnTemplate(
          doc,
          pageWidth,
          pageHeight,
          data,
          COMPANY_NAME,
          REPORT_HEADER_IMAGE,
          REPORT_FOOTER_IMAGE,
          VATPERCENTAGE,
          VATMODE,
          REPORT_SEAL_IMAGE,
        );
        return;
      default:
        SampleReturnTemplate(
          doc,
          pageWidth,
          pageHeight,
          data,
          COMPANY_NAME,
          REPORT_HEADER_IMAGE,
          REPORT_FOOTER_IMAGE,
          VATPERCENTAGE,
          VATMODE,
          REPORT_SEAL_IMAGE,
        );
        return;
    }
  }
  if (docType === "warranty_claim") {
    switch (templateId) {
      case "warranty_claim_template1":
        WarrantyClaimTemplate(
          doc,
          pageWidth,
          pageHeight,
          data,
          COMPANY_NAME,
          REPORT_HEADER_IMAGE,
          REPORT_FOOTER_IMAGE,
        );
        return;
      default:
        WarrantyClaimTemplate(
          doc,
          pageWidth,
          pageHeight,
          data,
          COMPANY_NAME,
          REPORT_HEADER_IMAGE,
          REPORT_FOOTER_IMAGE,
        );
        return;
    }
  }
  if (docType === "goods_in_transit") {
    switch (templateId) {
      case "goods_in_transit_template1":
        GoodsInTransitTemplate(
          doc,
          pageWidth,
          pageHeight,
          data,
          COMPANY_NAME,
          REPORT_HEADER_IMAGE,
          REPORT_FOOTER_IMAGE,
          VATPERCENTAGE,
          VATMODE,
        );
        return;
      default:
        GoodsInTransitTemplate(
          doc,
          pageWidth,
          pageHeight,
          data,
          COMPANY_NAME,
          REPORT_HEADER_IMAGE,
          REPORT_FOOTER_IMAGE,
          VATPERCENTAGE,
          VATMODE,
        );
        return;
    }
  }
  if (docType === "work_order") {
    switch (templateId) {
      case "work_order_template1":
        WorkOrderTemplate(
          doc,
          pageWidth,
          pageHeight,
          data,
          COMPANY_NAME,
          REPORT_HEADER_IMAGE,
          REPORT_FOOTER_IMAGE,
          VATPERCENTAGE,
          VATMODE,
          REPORT_SEAL_IMAGE,
        );
        return;
      default:
        WorkOrderTemplate(
          doc,
          pageWidth,
          pageHeight,
          data,
          COMPANY_NAME,
          REPORT_HEADER_IMAGE,
          REPORT_FOOTER_IMAGE,
          VATPERCENTAGE,
          VATMODE,
          REPORT_SEAL_IMAGE,
        );
        return;
    }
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
      REPORT_FOOTER_IMAGE,
      VATPERCENTAGE,
      VATMODE,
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
        REPORT_FOOTER_IMAGE,
        VATPERCENTAGE,
        VATMODE,
        REPORT_SEAL_IMAGE,
        REPORT_SIGNATURE,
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
        false,
        VATPERCENTAGE,
        VATMODE,
        REPORT_SEAL_IMAGE,
        REPORT_SIGNATURE,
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
        REPORT_FOOTER_IMAGE,
        VATPERCENTAGE,
        VATMODE,
        REPORT_SEAL_IMAGE,
        REPORT_SIGNATURE,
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
        true,
        VATPERCENTAGE,
        VATMODE,
        REPORT_SEAL_IMAGE,
        REPORT_SIGNATURE,
      );
      break;
    case `${prefix}_template5`: // Without Header, No Code, No Balance Due
      GenericWithoutHeaderLayoutPrintNoBalance(
        doc,
        pageWidth,
        pageHeight,
        data,
        COMPANY_NAME,
        config,
        false,
        REPORT_HEADER_IMAGE,
        REPORT_FOOTER_IMAGE,
        VATPERCENTAGE,
        VATMODE,
        REPORT_SEAL_IMAGE,
        REPORT_SIGNATURE,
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
        REPORT_FOOTER_IMAGE,
        VATPERCENTAGE,
        VATMODE,
        REPORT_SEAL_IMAGE,
        REPORT_SIGNATURE,
      );
  }
};

export default generatePDF;
export {
  SampleIssueTemplate,
  SampleReturnTemplate,
  getDocumentConfig,
  GenericWithoutHeaderLayoutPrint,
  GenericWithHeaderLayoutPrint,
  SalesReturnTemplate,
  GoodsInTransitTemplate,
};
