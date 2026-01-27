import autoTable from "jspdf-autotable";

import { convertAmountToWords } from "./NumberWordHelper";

const SaudiArabicBilingualInvoice = (
  doc,

  pageWidth,

  pageHeight,

  invoiceData,

  REPORT_FOOTER_IMAGE,

  REPORT_HEADER_IMAGE,

  COMPANY_NAME,

  qrCodeImage = null,

  ARABIC_FONT = null,
) => {
  const CURRENT_USER_OBJECT = localStorage.getItem("currentUser")
    ? JSON.parse(localStorage.getItem("currentUser"))
    : "";

  const VATPERCENTAGE = CURRENT_USER_OBJECT[0]?.vatp;

  if (!invoiceData || invoiceData.length === 0) return;

  // --- 1. Load Arabic Font ---

  if (ARABIC_FONT) {
    try {
      doc.addFileToVFS("Amiri-Regular.ttf", ARABIC_FONT);

      doc.addFont("Amiri-Regular.ttf", "Amiri", "normal");
    } catch (err) {
      console.error("Error loading Arabic font:", err);
    }
  }

  const firstItem = invoiceData[0];

  const isVatApplied = firstItem.deliv_site === "VAT Applied";

  const vatPercent = isVatApplied ? Number(VATPERCENTAGE || 0) : 0;

  const vatRate = vatPercent / 100;

  const margin = 6;

  const contentWidth = pageWidth - 2 * margin;

  let yPosition = 0;

  // --- 1. Header Image ---

  const headerHeight = 30;

  doc.addImage(
    REPORT_HEADER_IMAGE,

    "PNG",

    margin,

    yPosition,

    contentWidth,

    headerHeight,
  );

  yPosition += headerHeight + 10;

  // --- 2. Centered Title & Static VAT ---

  doc.setFontSize(14);

  // --- 2. Centered Title & Static VAT ---

  const centerY = yPosition;

  const centerX = pageWidth / 2;

  const gap = 4; // Space between English and Arabic text

  // 1. Calculate widths to ensure the total block is perfectly centered

  doc.setFont("helvetica", "bold");

  doc.setFontSize(14);

  const enWidth = doc.getTextWidth("TAX INVOICE");

  let arWidth = 0;

  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");

    arWidth = doc.getTextWidth("فاتورة ضريبية");
  }

  const totalWidth = enWidth + gap + arWidth;

  const startX = centerX - totalWidth / 2;

  // 2. Print English (Helvetica)

  doc.setFont("helvetica", "bold");

  doc.text("TAX INVOICE", startX, centerY);

  // 3. Print Arabic (Amiri) on the same line

  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");

    doc.text("فاتورة ضريبية", startX + enWidth + gap, centerY);
  }

  // 4. Print Static VAT Number centered underneath

  yPosition += 8;

  doc.setFontSize(11);

  doc.setFont("helvetica", "normal");

  doc.text("311580444700003", centerX, yPosition, { align: "center" });

  yPosition += 10; // --- 3. Invoice Details (No Borders, Reduced Padding) ---

  doc.setFontSize(10);

  const leftCol = margin + 3;

  const arabicOffset = 70; // Position for Arabic labels

  // Invoice Number Row

  doc.setFont("helvetica", "bold");

  doc.text("Invoice Number /", leftCol, yPosition);

  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");

    doc.text("رقم الفاتورة", leftCol + 32, yPosition);
  }

  doc.setFont("helvetica", "normal");

  doc.text(`: ${firstItem.inv_no || "-"}`, leftCol + 55, yPosition);

  yPosition += 6; // Reduced padding

  // Invoice Date Row

  doc.setFont("helvetica", "bold");

  doc.text("Invoice Date /", leftCol, yPosition);

  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");

    doc.text("تاريخ الفاتورة", leftCol + 28, yPosition);
  }

  const dateStr = firstItem.inv_date
    ? new Date(firstItem.inv_date).toLocaleDateString("en-GB")
    : "-";

  doc.setFont("helvetica", "normal");

  doc.text(`: ${dateStr}`, leftCol + 55, yPosition);

  yPosition += 10;

  // --- 4. Customer Information (Boxy Style - Fixed Arabic) ---

  doc.setFont("helvetica", "bold");

  doc.setFontSize(11);

  doc.text("Customer Information /", leftCol, yPosition);

  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");

    doc.text("معلومات العميل", leftCol + 45, yPosition);
  }

  yPosition += 2;

  const custBoxHeight = 24; // Increased slightly for better spacing

  doc.rect(margin, yPosition, contentWidth, custBoxHeight);

  yPosition += 7;

  doc.setFontSize(10);

  // Row 1: Name

  doc.setFont("helvetica", "bold");

  doc.text("Name /", leftCol, yPosition);

  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");

    doc.text("الاسم", leftCol + 15, yPosition); // Print Arabic separately
  }

  doc.setFont("helvetica", "normal");

  doc.text(`: ${firstItem.custref || "-"}`, leftCol + 55, yPosition);

  yPosition += 6;

  // Row 2: City

  doc.setFont("helvetica", "bold");

  doc.text("City /", leftCol, yPosition);

  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");

    doc.text("المدينة", leftCol + 12, yPosition); // Print Arabic separately
  }

  doc.setFont("helvetica", "normal");

  doc.text(`: ${firstItem.address1 || "-"}`, leftCol + 55, yPosition);

  yPosition += 6;

  // Row 3: VAT Reg No

  doc.setFont("helvetica", "bold");

  doc.text("VAT Reg No /", leftCol, yPosition);

  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");

    doc.text("الرقم الضريبي", leftCol + 26, yPosition); // Print Arabic separately
  }

  doc.setFont("helvetica", "normal");

  doc.text(`: ${firstItem.governor || "-"}`, leftCol + 55, yPosition);

  yPosition += 8; // Move safely below the box

  const mainHead = [
    [
      "SL NO\nرقم",

      "Code\nالرمز",

      "Description\nالوصف",

      "Qty\nالكمية",

      "Price Unit\nسعر الوحدة",

      "Unit\nالوحدة",

      "Taxable Amount\nالمبلغ الخاضع للضريبة",

      "VAT %\nنسبة الضريبة",

      "VAT Amount\nمبلغ الضريبة",

      "Total (VAT Incl)\nالإجمالي شامل الضريبة",
    ],
  ];

  // Filter out FOC items and map to line items
  const lineItems = invoiceData
    .filter((item) => item.unit !== "FOC")
    .map((item, index) => {
      const unitPrice = item.funit_pric || 0;

      const qty = item.tr_qty || 0;

      const amount = unitPrice * qty;

      const lineVat = amount * vatRate;

      const total = amount + lineVat;

      return [
        index + 1,

        item.code || item.code || "-",

        item.idesc || item.tr_desc || "",

        qty,

        unitPrice.toFixed(2),

        item.unit,

        amount.toFixed(2),

        `${vatPercent}%`,

        lineVat.toFixed(2),

        total.toFixed(2),
      ];
    });

  // Maintain layout with empty rows

  // Add minimal empty rows only if needed for aesthetics (max 3-5 rows)
  const minRows = Math.min(5, lineItems.length + 3); // Only add up to 3 extra rows
  // while (lineItems.length < minRows) {
  //   lineItems.push(["", "", "", "", "", "", "", "", "", ""]);
  // }
  autoTable(doc, {
    startY: yPosition,

    head: mainHead,

    body: lineItems,

    theme: "plain",

    // Ensure both margins are explicitly set

    margin: { left: margin, right: margin },

    styles: {
      fontSize: 8,

      font: "Amiri",

      cellPadding: [1.5, 1], // Small padding for internal spacing

      valign: "middle",

      textColor: [0, 0, 0],

      overflow: "linebreak",
      minCellHeight: 6,
    },

    tableLineColor: [0, 0, 0],

    tableLineWidth: 0.1,

    headStyles: {
      fillColor: [255, 255, 255],

      font: "Amiri",

      fontStyle: "normal",

      halign: "center",
    },

    columnStyles: {
      // Totaling 198mm for perfect fit

      0: { halign: "center", cellWidth: 10 }, // SL NO

      1: { halign: "center", cellWidth: 15 }, // Code

      2: { halign: "left", cellWidth: 50 }, // Description (Expanded)

      3: { halign: "center", cellWidth: 12 }, // Qty

      4: { halign: "right", cellWidth: 20 }, // Price Unit

      5: { halign: "center", cellWidth: 12 }, // Unit

      6: { halign: "right", cellWidth: 24 }, // Taxable Amount

      7: { halign: "center", cellWidth: 15 }, // VAT %

      8: { halign: "right", cellWidth: 15 }, // VAT Amount

      9: { halign: "right", cellWidth: 25 }, // Total (VAT Incl)
    },

    didParseCell: (data) => {
      if (ARABIC_FONT) {
        data.cell.styles.font = "Amiri";
      }

      if (data.section === "head") {
        data.cell.styles.halign = "center";

        data.cell.styles.lineWidth = { bottom: 0.2 };

        data.cell.styles.lineColor = [0, 0, 0];
      }

      if (data.section === "body") {
        if ([0, 1, 3, 5, 7].includes(data.column.index)) {
          data.cell.styles.halign = "center";
        }
      }
    },

    didDrawPage: (data) => {
      yPosition = data.cursor.y;
    },
  });

  // --- 7. Summary, QR, and Footer Block Logic ---

  const qrSectionHeight = 45;
  const signatureSpace = 15;
  const footerImgHeight = 30;

  // Calculate the total height needed for everything remaining
  const totalRemainingHeight =
    qrSectionHeight + signatureSpace + footerImgHeight + 8;

  // **KEY FIX: Use the actual table end position**
  const tableEndY = doc.lastAutoTable.finalY || yPosition;

  // Calculate where the footer should ideally be positioned (at the bottom)
  const idealFooterStartY =
    pageHeight -
    margin -
    footerImgHeight -
    signatureSpace -
    qrSectionHeight -
    8;

  // Determine the actual starting position for the footer block
  let footerStartY;

  // Check if we can fit the footer at the bottom of the current page
  if (tableEndY + 8 <= idealFooterStartY) {
    // Table ends with enough space to place footer at the bottom
    footerStartY = idealFooterStartY;
  } else if (tableEndY + totalRemainingHeight <= pageHeight - margin) {
    // Table is too close to ideal position, but everything still fits on current page
    footerStartY = tableEndY + 4;
  } else {
    // Doesn't fit on current page, move to next page and place at bottom
    doc.addPage();
    footerStartY = idealFooterStartY;
  }

  yPosition = footerStartY;

  // Draw the Summary Box (QR + Totals)
  doc.rect(margin, yPosition, contentWidth, qrSectionHeight);

  // --- QR Code ---
  const qrSize = 32;
  const qrX = margin + 5;
  const qrY = yPosition + 4;

  if (qrCodeImage) {
    doc.addImage(qrCodeImage, "PNG", qrX, qrY, qrSize, qrSize);
    doc.setFontSize(7);
    doc.setFont("Amiri", "normal");
    doc.text("Scan / امسح", qrX + qrSize / 2, qrY + qrSize + 4, {
      align: "center",
    });
  }

  // --- Remarks & Totals Calculation ---
  const textStartX = qrX + qrSize + 8;
  const summaryTop = yPosition + 7;

  // Calculate Totals (excluding FOC items)
  const subtotal = invoiceData
    .filter((item) => item.unit !== "FOC")
    .reduce(
      (sum, item) =>
        sum + (Number(item.funit_pric) || 0) * (Number(item.tr_qty) || 0),
      0,
    );
  const discount = Number(firstItem.disc_amt || 0);
  const taxable = subtotal - discount;
  const vatAmount = taxable * vatRate;
  const grandTotal = taxable + vatAmount;
  const amountInWords = convertAmountToWords(grandTotal, firstItem.fc || "SAR");

  // Print Amount in Words
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text(amountInWords.toUpperCase(), textStartX, summaryTop + 15, {
    maxWidth: 75,
    lineHeightFactor: 1.2,
  });

  // Print Totals Section (Right Aligned)
  let totalsY = summaryTop;
  const valueX = margin + contentWidth - 3;
  const labelX = valueX - 75;

  const printRightLine = (labelEn, labelAr, value, bold = false) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(9);
    doc.text(labelEn, labelX, totalsY);
    if (ARABIC_FONT) {
      doc.setFont("Amiri", "normal");
      const enLabelWidth = doc.getTextWidth(labelEn);
      doc.text(labelAr, labelX + enLabelWidth + 3, totalsY);
    }
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.text(
      value.toLocaleString(undefined, { minimumFractionDigits: 2 }),
      valueX,
      totalsY,
      { align: "right" },
    );
    totalsY += 6;
  };

  printRightLine("Subtotal", "المجموع الفرعي", subtotal);
  if (discount > 0) printRightLine("Discount", "الخصم", discount);
  printRightLine("Taxable", "الخاضع للضريبة", taxable);
  printRightLine(`VAT ${vatPercent}%`, "ضريبة", vatAmount);
  doc.line(labelX, totalsY - 4, valueX, totalsY - 4);
  printRightLine("Grand Total", "الإجمالي الكلي", grandTotal, true);

  // --- 8. Signatures & Footer Image ---
  // Move yPosition to just below the box we just drew
  yPosition += qrSectionHeight + gap;

  // Receiver Signature
  doc.setFontSize(9);
  doc.line(margin + 5, yPosition, margin + 50, yPosition);
  doc.text("Receiver's Signature", margin + 27, yPosition + 5, {
    align: "center",
  });

  // Company Signature
  doc.line(
    margin + contentWidth - 50,
    yPosition,
    margin + contentWidth - 5,
    yPosition,
  );
  doc.text(`For ${COMPANY_NAME}`, margin + contentWidth - 27, yPosition + 5, {
    align: "center",
  });

  // Footer Image
  if (REPORT_FOOTER_IMAGE) {
    doc.addImage(
      REPORT_FOOTER_IMAGE,
      "PNG",
      margin,
      yPosition + 10,
      contentWidth,
      footerImgHeight,
    );
  }
};
export default SaudiArabicBilingualInvoice;
