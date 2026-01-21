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
  doc.text(`: ${firstItem.city || "-"}`, leftCol + 55, yPosition);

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

  const lineItems = invoiceData.map((item, index) => {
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
      item.uom || "PCS",
      amount.toFixed(2),
      `${vatPercent}%`,
      lineVat.toFixed(2),
      total.toFixed(2),
    ];
  });

  // Maintain layout with empty rows
  while (lineItems.length < 10)
    lineItems.push(["", "", "", "", "", "", "", "", "", ""]);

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
      cellPadding: [2, 1], // Small padding for internal spacing
      valign: "middle",
      textColor: [0, 0, 0],
      overflow: "linebreak",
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
  // --- 7. Summary and QR Section ---
  yPosition = doc.lastAutoTable.finalY + 2;
  const sectionHeight = 45;
  doc.rect(margin, yPosition, contentWidth, sectionHeight);

  // QR Code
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

  // Remarks & Amount in Words
  const textStartX = qrX + qrSize + 8;
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("Remarks", textStartX, yPosition + 7);
  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");
    doc.text(
      "ملاحظات",
      textStartX + doc.getTextWidth("Remarks") + 3,
      yPosition + 7,
    );
  }

  const subtotal = invoiceData.reduce(
    (sum, item) => sum + item.funit_pric * item.tr_qty,
    0,
  );
  const discount = firstItem.disc_amt || 0;
  const taxable = subtotal - discount;
  const vatAmount = taxable * vatRate;
  const grandTotal = taxable + vatAmount;
  const amountInWords = convertAmountToWords(grandTotal, firstItem.fc || "SAR");

  doc.setFont("helvetica", "normal");
  doc.text(amountInWords, textStartX, yPosition + 22, {
    maxWidth: contentWidth - qrSize - 80,
  });

  // Totals Calculation Function
  let totalsY = yPosition + 7;
  const printRightLine = (labelEn, labelAr, value, bold = false) => {
    const valueX = margin + contentWidth - 3;
    const labelX = valueX - 70;
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.text(labelEn, labelX, totalsY);
    if (ARABIC_FONT) {
      doc.setFont("Amiri", "normal");
      doc.text(labelAr, labelX + doc.getTextWidth(labelEn) + 3, totalsY);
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
  printRightLine("Grand Total", "الإجمالي الكلي", grandTotal, true);

  // --- 8. Footer Images and Signatures ---
  const footerY = pageHeight - 40;
  doc.addImage(
    REPORT_FOOTER_IMAGE,
    "PNG",
    margin,
    footerY + 10,
    contentWidth,
    30,
  );

  // Signatures
  doc.setFontSize(9);
  doc.line(margin + 5, footerY, margin + 50, footerY);
  doc.text("Receiver's Signature", margin + 27, footerY + 5, {
    align: "center",
  });

  doc.line(
    margin + contentWidth - 50,
    footerY,
    margin + contentWidth - 5,
    footerY,
  );
  doc.text(`For ${COMPANY_NAME}`, margin + contentWidth - 27, footerY + 5, {
    align: "center",
  });
};

export default SaudiArabicBilingualInvoice;
