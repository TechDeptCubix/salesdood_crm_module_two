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
  const VATPERCENTAGE = CURRENT_USER_OBJECT[0]?.vatp || 15;

  if (!invoiceData || invoiceData.length === 0) return;

  // --- 1. Font Setup ---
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
  const vatPercent = isVatApplied ? Number(VATPERCENTAGE) : 0;
  const vatRate = vatPercent / 100;

  const margin = 10;
  const contentWidth = pageWidth - 2 * margin;
  let yPosition = 15;

  // --- 2. Top Header (Title & Contact) ---
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("TAX INVOICE - ", margin, yPosition);
  
  if (ARABIC_FONT) {
    doc.setFont("Amiri", "normal");
    const titleEnWidth = doc.getTextWidth("TAX INVOICE - ");
    doc.text("فاتورة ضريبية", margin + titleEnWidth, yPosition);
  }

  // Right Side Header Info
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text(`VAT NO : 311580444700003`, pageWidth - margin, yPosition - 4, { align: "right" });
  doc.text(`CONTACT NO : 0112253565`, pageWidth - margin, yPosition, { align: "right" });

  yPosition += 5;

  // --- 3. Bilingual Info Grid (The Box Section) ---
  const gridHeight = 35;
  const colWidth = contentWidth / 2;
  doc.setLineWidth(0.1);
  doc.rect(margin, yPosition, contentWidth, gridHeight); // Outer Box
  doc.line(margin + colWidth, yPosition, margin + colWidth, yPosition + gridHeight); // Vertical Divider

  const drawGridRow = (y, labelEn, labelAr, value, isRightCol = false) => {
    const startX = isRightCol ? margin + colWidth : margin;
    const padding = 2;
    
    // Labels
    doc.setFontSize(7);
    doc.setFont("helvetica", "bold");
    doc.text(labelEn, startX + padding, y);
    
    if (ARABIC_FONT) {
      doc.setFont("Amiri", "normal");
      doc.text(labelAr, startX + colWidth - padding, y, { align: "right" });
    }

    // Value
    doc.setFont("helvetica", "normal");
    doc.text(`${value || "-"}`, startX + 35, y);
    
    // Row line
    doc.setDrawColor(200);
    doc.line(startX, y + 2, startX + colWidth, y + 2);
    doc.setDrawColor(0);
  };

  let rowY = yPosition + 5;
  // Left Side
  drawGridRow(rowY, "INVOICE NO", "رقم الفاتورة", firstItem.inv_no);
  drawGridRow(rowY + 6, "DATE", "تاريخ الفاتورة", firstItem.inv_date ? new Date(firstItem.inv_date).toLocaleDateString("en-GB") : "-");
  drawGridRow(rowY + 12, "LPO NO", "رقم أمر الشراء المحلي", firstItem.lpo_no || "-");
  drawGridRow(rowY + 18, "PAYMENT PERIOD", "شروط الدفع", "Cash");
  drawGridRow(rowY + 24, "SALESMAN", "رجل المبيعات", "SUNRISE KSA");

  // Right Side
  drawGridRow(rowY, "CUSTOMER", "عميل", firstItem.custref, true);
  drawGridRow(rowY + 12, "ADDRESS", "عنوان", firstItem.city, true);
  drawGridRow(rowY + 24, "TRN", "الرقم الضريبي", firstItem.governor, true);

  yPosition += gridHeight + 5;

  // --- 4. Main Items Table ---
  autoTable(doc, {
    startY: yPosition,
    head: [
      [
        "S.NO\nرقم", 
        "ITEM CODE\nرقم الصنف", 
        "PRODUCT DESCRIPTION\nوصف المنتج", 
        "UNIT\nالوحدة", 
        "QTY\nالكمية", 
        "PRICE SAR\nسعر", 
        "AMOUNT SAR\nمبلغ", 
        "VAT\nالضريبة"
      ]
    ],
    body: invoiceData.map((item, index) => [
      index + 1,
      item.code || "-",
      item.idesc || item.tr_desc || "-",
      item.uom || "ROLL",
      item.tr_qty || 0,
      (item.funit_pric || 0).toFixed(2),
      ((item.funit_pric || 0) * (item.tr_qty || 0)).toFixed(2),
      `${vatPercent.toFixed(2)}%`
    ]),
    theme: "grid",
    styles: { font: "Amiri", fontSize: 7, halign: "center", valign: "middle" },
    headStyles: { fillColor: [230, 230, 230], textColor: [0, 0, 0], lineWidth: 0.1 },
    columnStyles: {
      2: { halign: "left", cellWidth: 70 }, // Description wider
    },
    didDrawPage: (data) => { yPosition = data.cursor.y; }
  });

  // --- 5. Summary Section (Right Aligned) ---
  yPosition += 5;
  const summaryWidth = 90;
  const summaryX = pageWidth - margin - summaryWidth;
  
  const subtotal = invoiceData.reduce((sum, item) => sum + (item.funit_pric * item.tr_qty), 0);
  const vatAmount = subtotal * vatRate;
  const grandTotal = subtotal + vatAmount;

  const drawSummaryRow = (labelEn, labelAr, value, isBold = false) => {
    doc.setFont("helvetica", isBold ? "bold" : "normal");
    doc.rect(summaryX, yPosition, summaryWidth, 7);
    doc.text(labelEn, summaryX + 2, yPosition + 4.5);
    
    if (ARABIC_FONT) {
      doc.setFont("Amiri", "normal");
      doc.text(labelAr, summaryX + summaryWidth - 2, yPosition + 4.5, { align: "right" });
    }
    
    doc.setFont("helvetica", isBold ? "bold" : "normal");
    doc.text(`${value.toFixed(2)} SAR`, summaryX + 55, yPosition + 4.5, { align: "right" });
    yPosition += 7;
  };

  drawSummaryRow("Subtotal", "الإجمالي الفرعي", subtotal);
  drawSummaryRow("Discount", "الخصم", 0);
  drawSummaryRow("Total Amount", "المجموع", subtotal);
  drawSummaryRow("VAT", "قيمة الضريبة", vatAmount);
  drawSummaryRow("Grand Total", "المجموع الكلي", grandTotal, true);

  // --- 6. Bank Details & QR ---
  yPosition += 5;
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  const amountWords = convertAmountToWords(grandTotal, "SAR");
  doc.text(`Amount Chargeable (in words): ${amountWords}`, margin, yPosition);
  
  yPosition += 5;
  doc.setFont("helvetica", "normal");
  doc.text(`Bank Name : ALRAJHI BANK`, margin, yPosition);
  doc.text(`IBAN : SA 57 8000 0458 6080 1585 5007`, margin, yPosition + 4);
  doc.text(`Account Number : 458608015855007`, margin, yPosition + 8);

  if (qrCodeImage) {
    doc.addImage(qrCodeImage, "PNG", pageWidth - margin - 35, yPosition - 5, 30, 30);
  }

  // --- 7. Footer Signatures ---
  const footerY = pageHeight - 45;
  doc.setFontSize(9);
  doc.text("Received By", margin, footerY);
  doc.text("Mobile Number", margin, footerY + 8);
  doc.text("Signature", margin, footerY + 16);

  doc.text(`For ${COMPANY_NAME || "SHUROOQ AL WAHHA TRADING CO."}`, pageWidth - margin, footerY, { align: "right" });
  doc.text("(Authorised Signature)", pageWidth - margin, footerY + 16, { align: "right" });

  // Branding Footer Image
  if (REPORT_FOOTER_IMAGE) {
    doc.addImage(REPORT_FOOTER_IMAGE, "PNG", margin, pageHeight - 25, contentWidth, 15);
  }
};

export default SaudiArabicBilingualInvoice;