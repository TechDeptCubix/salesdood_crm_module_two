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
  ARABIC_FONT = null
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

  const margin = 10;
  const contentWidth = pageWidth - 2 * margin;
  let yPosition = 0;

  // --- 2. Header Image ---
  const headerHeight = 30;
  doc.addImage(
    REPORT_HEADER_IMAGE,
    "PNG",
    margin,
    yPosition,
    contentWidth,
    headerHeight
  );
  yPosition += headerHeight + 5;

  // --- 3. Invoice Header Info (Date, Payment Type, Invoice Number) ---
  const headerInfoHeight = 12;
  doc.rect(margin, yPosition, contentWidth, headerInfoHeight);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);

  // Left side - Invoice Number
  const leftX = margin + 3;
  let headerY = yPosition + 4;
  doc.text("Invoice Number:", leftX, headerY);
  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");
    doc.text("رقم الفاتورة:", leftX, headerY + 5);
  }
  doc.setFont("helvetica", "normal");
  doc.text(String(firstItem.inv_no || "-"), leftX + 35, headerY);

  // Center - Invoice Date
  const centerX = margin + contentWidth / 2;
  doc.setFont("helvetica", "bold");
  doc.text("Invoice Date:", centerX - 20, headerY);
  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");
    doc.text("تاريخ الفاتورة:", centerX - 20, headerY + 5);
  }
  doc.setFont("helvetica", "normal");
  const dateStr = firstItem.inv_date
    ? new Date(firstItem.inv_date).toLocaleDateString("en-GB")
    : "-";
  doc.text(dateStr, centerX + 15, headerY);

  // Right side - Payment Type
  const rightX = margin + contentWidth - 3;
  doc.setFont("helvetica", "bold");
  doc.text("Payment Type:", rightX - 55, headerY);
  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");
    doc.text("نوع الدفع:", rightX - 55, headerY + 5);
  }
  doc.setFont("helvetica", "normal");
  doc.text(String(firstItem.terms || "Cash"), rightX - 10, headerY);

  yPosition += headerInfoHeight + 4;

  // --- 4. Customer Details Section ---
  const customerBoxHeight = 35;
  doc.rect(margin, yPosition, contentWidth, customerBoxHeight);

  // Section Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Customer Details", margin + 3, yPosition + 6);
  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");
    doc.text("تفاصيل العميل", margin + contentWidth - 3, yPosition + 6, {
      align: "right",
    });
  }

  // Customer Info Fields
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  let customerY = yPosition + 13;
  const col1X = margin + 3;
  const col2X = margin + contentWidth / 2;
  const lineHeight = 5.5;

  // Column 1
  // Customer Name
  doc.setFont("helvetica", "bold");
  doc.text("Customer Name:", col1X, customerY);
  doc.setFont("helvetica", "normal");
  doc.text(firstItem.custref || "-", col1X + 35, customerY);
  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");
    doc.text("اسم العميل:", col1X + 70, customerY);
  }

  customerY += lineHeight;
  // Customer TRN
  doc.setFont("helvetica", "bold");
  doc.text("Customer TRN:", col1X, customerY);
  doc.setFont("helvetica", "normal");
  doc.text(firstItem.governor || "-", col1X + 35, customerY);
  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");
    doc.text("الرقم الضريبي:", col1X + 70, customerY);
  }

  customerY += lineHeight;
  // Customer Code
  doc.setFont("helvetica", "bold");
  doc.text("Customer Code:", col1X, customerY);
  doc.setFont("helvetica", "normal");
  doc.text(firstItem.cust_code || "-", col1X + 35, customerY);
  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");
    doc.text("رمز العميل:", col1X + 70, customerY);
  }

  customerY += lineHeight;
  // Telephone
  doc.setFont("helvetica", "bold");
  doc.text("Telephone:", col1X, customerY);
  doc.setFont("helvetica", "normal");
  doc.text(firstItem.tel || "-", col1X + 35, customerY);
  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");
    doc.text("هاتف:", col1X + 70, customerY);
  }

  // Column 2
  customerY = yPosition + 13;
  // Building Number
  doc.setFont("helvetica", "bold");
  doc.text("Building No:", col2X, customerY);
  doc.setFont("helvetica", "normal");
  doc.text(firstItem.building_no || "-", col2X + 30, customerY);
  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");
    doc.text("رقم المبنى:", col2X + 60, customerY);
  }

  customerY += lineHeight;
  // Street Name
  doc.setFont("helvetica", "bold");
  doc.text("Street Name:", col2X, customerY);
  doc.setFont("helvetica", "normal");
  doc.text(firstItem.street_name || "-", col2X + 30, customerY);
  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");
    doc.text("اسم الشارع:", col2X + 60, customerY);
  }

  customerY += lineHeight;
  // District
  doc.setFont("helvetica", "bold");
  doc.text("District:", col2X, customerY);
  doc.setFont("helvetica", "normal");
  doc.text(firstItem.district || "-", col2X + 30, customerY);
  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");
    doc.text("الحي:", col2X + 60, customerY);
  }

  customerY += lineHeight;
  // City & Postal Code
  doc.setFont("helvetica", "bold");
  doc.text("City:", col2X, customerY);
  doc.setFont("helvetica", "normal");
  doc.text(firstItem.city || "-", col2X + 30, customerY);
  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");
    doc.text("المدينة:", col2X + 60, customerY);
  }

  doc.setFont("helvetica", "bold");
  doc.text("Postal Code:", col2X + 75, customerY);
  doc.setFont("helvetica", "normal");
  doc.text(firstItem.postal_code || "-", col2X + 100, customerY);
  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");
    doc.text("الرمز البريدي:", col2X + 120, customerY);
  }

  yPosition += customerBoxHeight + 4;

  // --- 6. Main Items Table (Bilingual Stacked Headers) ---
  const mainHead = [
    ["SN", "Description", "Qty", "Price", "Amount", "VAT%", "VAT Amt", "Total"],
    [
      "رقم",
      "الوصف",
      "الكمية",
      "السعر",
      "المبلغ",
      "ضريبة",
      "مبلغ الضريبة",
      "الإجمالي",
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
      item.idesc || item.tr_desc || "",
      qty,
      unitPrice.toFixed(2),
      amount.toFixed(2),
      vatPercent,
      lineVat.toFixed(2),
      total.toFixed(2),
    ];
  });

  // Keep a minimum number of rows to maintain layout
  while (lineItems.length < 10)
    lineItems.push(["", "", "", "", "", "", "", ""]);

  autoTable(doc, {
    startY: yPosition,
    head: mainHead,
    body: lineItems,
    theme: "grid",
    styles: {
      fontSize: 8,
      font: ARABIC_FONT ? "Amiri" : "helvetica",
      cellPadding: 2,
      valign: "middle",
    },
    headStyles: {
      fillColor: [3, 135, 189],
      textColor: [255, 255, 255],
      halign: "center",
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 10 },
      1: { halign: "left", cellWidth: 65 },
      2: { halign: "center" },
      3: { halign: "right" },
      4: { halign: "right" },
      5: { halign: "center" },
      6: { halign: "right" },
      7: { halign: "right" },
    },
    didParseCell: (data) => {
      if (data.section === "head") {
        if (data.row.index === 0) data.cell.styles.font = "helvetica";
        else if (ARABIC_FONT) {
          data.cell.styles.font = "Amiri";
          data.cell.styles.fontStyle = "normal";
        }
      }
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
    doc.setFont("helvetica", "normal");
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
      yPosition + 7
    );
  }

  const subtotal = invoiceData.reduce(
    (sum, item) => sum + item.funit_pric * item.tr_qty,
    0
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
      { align: "right" }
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
    30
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
    footerY
  );
  doc.text(`For ${COMPANY_NAME}`, margin + contentWidth - 27, footerY + 5, {
    align: "center",
  });
};

export default SaudiArabicBilingualInvoice;
