// Add this to the getDocumentConfig function in DocumentPdfTemplates.js

const getDocumentConfig = (docType) => {
  const configs = {
    // ... existing configs ...

    sales_return: {
      title: "SALES RETURN NOTE",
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
        { label: "CUSTOMER:", field: "tr_desc" },
      ],
      columns: {
        withCode: [
          { header: "SN", ratio: 0.04, align: "center" },
          { header: "CODE", ratio: 0.11, align: "center" },
          { header: "DESCRIPTION", ratio: 0.32, align: "left" },
          { header: "QTY", ratio: 0.08, align: "center" },
          { header: "UNIT PRICE", ratio: 0.11, align: "right" },
          { header: "AMOUNT", ratio: 0.11, align: "right" },
          { header: "VAT (5%)", ratio: 0.11, align: "right" },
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
  };

  return configs[docType] || configs.delivery_order;
};

const SalesReturnTemplate = (
  doc,
  pageWidth,
  pageHeight,
  data,
  COMPANY_NAME,
  config,
  REPORT_HEADER_IMAGE = null,
  REPORT_FOOTER_IMAGE = null
) => {
  if (!data || data.length === 0) return;
  const firstItem = data[0];

  // Draw header
  const headerHeight = drawHeader(doc, pageWidth, REPORT_HEADER_IMAGE);
  let yPosition = headerHeight + 8;

  // ==== Modern Title Section ====
  doc.setFontSize(18);
  doc.setFont(undefined, "bold");
  doc.setTextColor(30, 30, 30);
  doc.text(config.title, pageWidth / 2, yPosition, { align: "center" });

  // Minimalist accent line
  doc.setDrawColor(239, 68, 68); // Modern red
  doc.setLineWidth(0.8);
  doc.line(
    pageWidth / 2 - 35,
    yPosition + 2,
    pageWidth / 2 + 35,
    yPosition + 2
  );
  doc.setTextColor(0, 0, 0);
  doc.setDrawColor(0, 0, 0);
  yPosition += 12;

  // ==== Clean Info Cards Layout ====
  const margin = 15;
  const cardGap = 3;
  const contentWidth = pageWidth - 2 * margin;
  const customerCardWidth = contentWidth * 0.68;
  const docCardWidth = contentWidth * 0.32 - cardGap;
  const cardHeight = 30;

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
  doc.text(`TRN: ${firstItem.governor || "N/A"}`, margin + 3, yPosition + 23);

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

  yPosition += cardHeight + 8;

  // ==== Return Reason Badge (if available) ====
  if (firstItem.Reason_of_Return || firstItem.Condition_of_Part) {
    doc.setFillColor(254, 242, 242); // Light red background
    doc.setDrawColor(252, 165, 165);
    doc.setLineWidth(0.2);
    doc.roundedRect(margin, yPosition, contentWidth, 10, 1.5, 1.5, "FD");

    doc.setFontSize(8);
    doc.setFont(undefined, "bold");
    doc.setTextColor(185, 28, 28);
    doc.text("RETURN REASON:", margin + 2, yPosition + 4);
    doc.setFont(undefined, "normal");
    doc.setTextColor(80, 80, 80);
    const returnInfo = `${firstItem.Reason_of_Return || "N/A"} - ${
      firstItem.Condition_of_Part || ""
    }`;
    doc.text(returnInfo, margin + 30, yPosition + 4);

    yPosition += 13;
  }

  // ==== Modern Table Section ====
  const leftMargin = 15;
  const rightMargin = 15;
  const usableWidth = pageWidth - leftMargin - rightMargin;

  const columns = config.columns.withCode;
  const columnStyles = {};
  columns.forEach((col, index) => {
    columnStyles[index] = {
      cellWidth: usableWidth * col.ratio,
      halign: col.align,
    };
  });

  const tableHead = [columns.map((col) => col.header)];

  // Generate table rows with VAT calculation
  const tableBody = data?.map((item, index) => {
    const qty = item.tr_qty || 0;
    const unitPrice = item.unit_ppric || item.unit_price || 0;
    const amount = qty * unitPrice;
    const vatAmount = amount * 0.05;
    const totalWithVat = amount + vatAmount;

    return [
      (index + 1).toString(),
      item.code || "",
      item.idesc || "",
      qty.toFixed(2),
      unitPrice.toFixed(2),
      amount.toFixed(2),
      vatAmount.toFixed(2),
      totalWithVat.toFixed(2),
    ];
  });

  const tableStartY = yPosition;
  const footerHeight = 20;
  const spaceForTable = pageHeight - footerHeight - 130;
  const estimatedRowHeight = 8;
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
    theme: "plain",
    styles: {
      fontSize: 8,
      cellPadding: { top: 3, right: 2, bottom: 3, left: 2 },
      overflow: "linebreak",
      textColor: [40, 40, 40],
      lineWidth: 0.1,
      lineColor: [230, 230, 230],
    },
    headStyles: {
      fontStyle: "bold",
      halign: "center",
      fillColor: [248, 250, 252], // Light gray background
      textColor: [60, 60, 60],
      lineWidth: { bottom: 0.5 },
      lineColor: [200, 200, 200],
    },
    columnStyles,
    margin: { left: leftMargin, right: rightMargin },
    tableWidth: usableWidth,
    didParseCell: function (data) {
      if (data.section === "body") {
        // Alternate row colors for better readability
        if (data.row.index % 2 === 0) {
          data.cell.styles.fillColor = [252, 252, 252];
        }
      }
    },
    didDrawCell: function (data) {
      if (data.section === "body") {
        // Horizontal lines only
        doc.setDrawColor(240, 240, 240);
        doc.setLineWidth(0.1);
        const { x, y, width, height } = data.cell;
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

  // Grand Total - Highlighted
  doc.setFontSize(9);
  doc.setFont(undefined, "bold");
  doc.setTextColor(239, 68, 68); // Red accent for return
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
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    drawFooter(doc, pageWidth, pageHeight, REPORT_FOOTER_IMAGE);

    // Page number - minimal style
    doc.setFontSize(7);
    doc.setFont(undefined, "normal");
    doc.setTextColor(150, 150, 150);
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - 15, pageHeight - 8, {
      align: "right",
    });
  }
};

// Update generatePDF function for sales return
const generatePDF = (
  doc,
  pageWidth,
  pageHeight,
  templateId,
  data,
  COMPANY_NAME,
  docType = "delivery_order",
  REPORT_HEADER_IMAGE = null,
  REPORT_FOOTER_IMAGE = null
) => {
  if (!data || data.length === 0) return;

  const config = getDocumentConfig(docType);

  // Special handling for sales return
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

  // ... rest of existing generatePDF code for other document types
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
    case `${prefix}_template1`:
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

    case `${prefix}_template2`:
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

    case `${prefix}_template3`:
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

    case `${prefix}_template4`:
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
