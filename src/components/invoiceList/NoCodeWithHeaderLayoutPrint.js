import autoTable from "jspdf-autotable";
import { convertAmountToWords } from "./NumberWordHelper";

const NoCodeWithHeaderLayoutPrint = (
  doc,
  pageWidth,
  pageHeight,
  invoiceData,
  COMPANY_NAME,
  VAT_PERCENTAGE,
  qrCodeImage = null
) => {
  if (!invoiceData || invoiceData.length === 0) return;
  console.log("Generating No Code With Header PDF with data:", invoiceData);
  console.log("VAT Percentage:", VAT_PERCENTAGE);
  console.log("QR Code Image:", qrCodeImage ? "Available" : "Not available");

  const firstItem = invoiceData[0];

  // Calculate VAT as decimal for calculations
  const vatDecimal = VAT_PERCENTAGE / 100;

  // === Pre-printed paper spacing ===
  const topMargin = 45; // leave space for pre-printed header
  const bottomMargin = 35; // leave space for footer/signature line
  let yPosition = topMargin;

  // ==== Header ====
  doc.setFontSize(20);
  doc.setFont(undefined, "bold");
  doc.text("TAX INVOICE", pageWidth / 2, yPosition, { align: "center" });
  yPosition += 10;

  // ==== Company Info & Invoice Info Boxes ====
  const margin = 15;
  const boxGap = 2;
  const contentWidth = pageWidth - 2 * margin;
  const companyBoxWidth = contentWidth * 0.7;
  const invoiceBoxWidth = contentWidth * 0.3 - boxGap;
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
  doc.text(`CLIENT TRN: 100466681200003`, margin + 2, yPosition + 21);

  // --- Invoice Details Box (30%)
  const detailsX = margin + companyBoxWidth + boxGap;
  doc.rect(detailsX, yPosition, invoiceBoxWidth, boxHeight);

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
  doc.text("INV DATE:", labelX, detailsY);
  doc.setFont(undefined, "bold");
  const invDate = firstItem.inv_date
    ? new Date(firstItem.inv_date).toLocaleDateString("en-GB")
    : "";
  doc.text(invDate, valueX, detailsY);

  detailsY += 5;
  doc.setFont(undefined, "normal");
  doc.text("INV TYPE:", labelX, detailsY);
  doc.setFont(undefined, "bold");
  doc.text(firstItem.inv_type || "", valueX, detailsY);

  detailsY += 5;
  doc.setFont(undefined, "normal");
  doc.text("DO NO:", labelX, detailsY);
  doc.setFont(undefined, "bold");
  doc.text(firstItem.do_no?.toString() || "0", valueX, detailsY);

  yPosition += boxHeight + 10;

  // ==== Table Section ====
  const usableWidth = pageWidth - 5;
  const columnWidths = [0.05, 0.3, 0.08, 0.1, 0.1, 0.07, 0.08, 0.1, 0.1];
  const columnStyles = {};

  columnWidths.forEach((ratio, index) => {
    columnStyles[index] = {
      cellWidth: usableWidth * ratio,
      halign: index === 1 ? "left" : "center",
    };
  });

  const tableHead = [
    [
      "SN",
      "DESCRIPTION",
      "QTY",
      "UNIT PRICE\n(Excl.)",
      "TOTAL\n(Excl.)",
      `VAT @${VAT_PERCENTAGE}%`,
      "VAT AMOUNT",
      "TOTAL\n(Incl.)",
    ],
  ];

  const tableBody = invoiceData?.map((item, index) => {
    const unitPrice = item.unit_price || 0;
    const qty = item.tr_qty || 0;
    const totalExcl = unitPrice * qty;

    const itemVatRate = item.w || vatDecimal;
    const vatAmount = totalExcl * itemVatRate;
    const totalIncl = totalExcl + vatAmount;

    return [
      (index + 1).toString(),
      item.idesc || item.tr_desc || "",
      qty.toFixed(2),
      unitPrice.toFixed(2),
      totalExcl.toFixed(2),
      `${VAT_PERCENTAGE}%`,
      vatAmount.toFixed(2),
      totalIncl.toFixed(2),
    ];
  });

  // === Fill empty rows  ===
  const tableStartY = yPosition;
  const usableHeight = pageHeight - bottomMargin - tableStartY - 90;
  const estimatedRowHeight = 10;
  const currentTableHeight = tableBody.length * estimatedRowHeight;
  const remainingRows = Math.floor(
    (usableHeight - currentTableHeight) / estimatedRowHeight
  );

  for (let i = 0; i < remainingRows; i++) {
    tableBody.push(["", "", "", "", "", "", "", ""]);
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
      fillColor: [226, 232, 240],
    },
    columnStyles,
    margin: { left: 15, right: 15, top: topMargin, bottom: bottomMargin },
    tableWidth: "auto",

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

  // ==== Totals and Remarks Section ====
  let currentY = doc.lastAutoTable.finalY;
  const taxableSectionHeight = 80;
  if (currentY + taxableSectionHeight > pageHeight - bottomMargin) {
    doc.addPage();
    yPosition = topMargin;
  } else {
    yPosition = currentY + 10;
  }

  // Calculate totals using dynamic VAT
  const subtotal = invoiceData.reduce(
    (sum, item) => sum + (item.unit_price || 0) * (item.tr_qty || 0),
    0
  );
  const discount = firstItem.disc_amt || firstItem.fdisc_amt || 0;
  const taxableAmount = subtotal - discount;
  const vatAmount = taxableAmount * vatDecimal;
  const grandTotal = taxableAmount + vatAmount;

  doc.setFontSize(9);
  doc.setFont(undefined, "normal");

  // Totals (right side) - Display first
  const totalsX = pageWidth - 70;
  const valuexX = totalsX + 55;
  let totalsY = yPosition;

  doc.setFont(undefined, "normal");
  doc.text("TOTAL Excl. VAT", totalsX, totalsY);
  doc.text(subtotal.toFixed(2), valuexX, totalsY, { align: "right" });

  totalsY += 5;
  doc.text("DISCOUNT", totalsX, totalsY);
  doc.text(discount.toFixed(2), valuexX, totalsY, { align: "right" });

  totalsY += 5;
  doc.text("TAXABLE AMOUNT", totalsX, totalsY);
  doc.text(taxableAmount.toFixed(2), valuexX, totalsY, { align: "right" });

  totalsY += 5;
  doc.text(`VAT AMOUNT (${VAT_PERCENTAGE}%)`, totalsX, totalsY);
  doc.text(vatAmount.toFixed(2), valuexX, totalsY, { align: "right" });

  totalsY += 8;
  doc.setFont(undefined, "bold");
  doc.text("TOTAL Incl. VAT", totalsX, totalsY);
  doc.text(grandTotal.toFixed(2), valuexX, totalsY, { align: "right" });

  // ==== Add QR Code on LEFT side below totals section ====
  const qrSize = 35; // Size of QR code in mm
  const qrX = 15; // Left aligned position
  let qrY = yPosition; // Start at same level as totals

  if (qrCodeImage) {
    try {
      doc.addImage(qrCodeImage, "PNG", qrX, qrY, qrSize, qrSize);

      // Add "Scan QR" text below QR code
      doc.setFontSize(7);
      doc.setFont(undefined, "normal");
      doc.text("Scan for Details", qrX + qrSize / 2, qrY + qrSize + 3, {
        align: "center",
      });
    } catch (err) {
      console.error("Error adding QR code to PDF:", err);
    }
  }

  // === Amount in Words - positioned BELOW QR code ===
  const amountInWords = convertAmountToWords(grandTotal, firstItem.fc || "AED");
  const qrBottomY = qrCodeImage ? qrY + qrSize + 8 : yPosition; // Below QR code or at start
  const maxAmountWidth = pageWidth - 30; // Full width minus margins
  const wrappedText = doc.splitTextToSize(amountInWords, maxAmountWidth);

  doc.setFontSize(9);
  doc.setFont(undefined, "normal");
  doc.text(wrappedText, 15, qrBottomY, { lineHeightFactor: 1.5 });

  const amountBlockHeight = wrappedText.length * (doc.getFontSize() * 1.5);

  // Calculate next position considering QR code, amount in words, and totals
  const amountBottomY = qrBottomY + amountBlockHeight + 5;
  const totalsBottomY = totalsY + 10;

  yPosition = Math.max(amountBottomY, totalsBottomY);

  doc.setFont(undefined, "bold");
  doc.text("REMARKS:", 15, yPosition);
  yPosition += 10;

  doc.setFontSize(9);
  doc.setFont(undefined, "bold");
  doc.text("RECEIVED BY", 15, yPosition);
  doc.text(firstItem.sale_man || "-", pageWidth / 2, yPosition, {
    align: "center",
  });
  doc.text(`For ${COMPANY_NAME}`, pageWidth - 15, yPosition, {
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

export default NoCodeWithHeaderLayoutPrint;
