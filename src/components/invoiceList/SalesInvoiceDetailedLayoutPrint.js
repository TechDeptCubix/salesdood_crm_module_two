import autoTable from "jspdf-autotable";
import { convertAmountToWords } from "./NumberWordHelper";

const SalesInvoiceDetailedLayoutPrint = (
  doc,
  pageWidth,
  pageHeight,
  invoiceData,
  REPORT_FOOTER_IMAGE,
  REPORT_HEADER_IMAGE,
  COMPANY_NAME,
  VAT_PERCENTAGE,
  qrCodeImage,
  reportSealImage,
) => {
  const CURRENT_USER_OBJECT = localStorage.getItem("currentUser")
    ? JSON.parse(localStorage.getItem("currentUser"))
    : "";
  const VATPERCENTAGE = CURRENT_USER_OBJECT[0]?.vatp;

  if (!invoiceData || invoiceData.length === 0) return;

  const firstItem = invoiceData[0];
  const isVatApplied = firstItem.deliv_site === "VAT Applied";
  const vatPercent = isVatApplied ? Number(VATPERCENTAGE || 0) : 0;
  const vatRate = vatPercent / 100;

  let yPosition = 0;

  const headerMargin = 10;
  const headerHeight = 30;

  const companyTRN =
    CURRENT_USER_OBJECT[0]?.trn || CURRENT_USER_OBJECT[0]?.TRN || "-";

  // === Header Image ===
  if (REPORT_HEADER_IMAGE) {
    doc.addImage(
      REPORT_HEADER_IMAGE,
      "PNG",
      headerMargin,
      yPosition,
      pageWidth - 2 * headerMargin,
      headerHeight,
    );
  }

  yPosition += headerHeight + 5;

  // === TAX INVOICE Header ===
  doc.setFontSize(16);
  doc.setFont(undefined, "bold");
  doc.text("TAX INVOICE", pageWidth / 2, yPosition, { align: "center" });
  yPosition += 6;

  doc.setFontSize(10);
  doc.setFont(undefined, "normal");
  doc.text(`TRN NO : ${companyTRN}`, pageWidth / 2, yPosition, {
    align: "center",
  });
  yPosition += 5;

  const margin = 10;
  const boxGap = 2;
  const contentWidth = pageWidth - 2 * margin;

  // === Client Info Section ===
  const leftBoxWidth = contentWidth * 0.65;

  // Build full address safely
  const fullAddress = [
    firstItem.address1,
    firstItem.address2,
    firstItem.address3,
  ]
    .filter((addr) => addr && addr.trim() !== "")
    .join(", ");

  // Client text lines
  const leftTextLines = [
    firstItem.custref || firstItem.tr_desc || "Client Name",

    fullAddress, 

    `TEL: ${firstItem.tel || "-"}`,
    `TRN: ${firstItem.governor || "-"}`,
  ];

  const lineHeightLeft = 5.5;
  const leftBoxHeight = leftTextLines.length * lineHeightLeft + 2;
  // === Right Section: Invoice Info ===
  const rightTextLines = [
    `Invoice No: ${firstItem.inv_no || "-"}`,
    `Date: ${firstItem.inv_date ? new Date(firstItem.inv_date).toLocaleDateString("en-GB") : "-"}`,
    `LPO No: ${firstItem.lpo_no || "-"}`,
    `DO No: ${firstItem.do_no || "-"}`,
    `Salesman: ${firstItem.sale_man || "-"}`,
  ];
  const lineHeightRight = 5.5;
  const rightBoxHeight = rightTextLines.length * lineHeightRight + 2;

  const boxHeight = Math.max(leftBoxHeight, rightBoxHeight);

  // Draw Left Info (No Rect)
  let leftY = yPosition + 4;
  doc.setFont(undefined, "bold");
  doc.text(leftTextLines[0], margin + 2, leftY);
  doc.setFont(undefined, "normal");
  for (let i = 1; i < leftTextLines.length; i++) {
    leftY += lineHeightLeft;
    doc.text(leftTextLines[i], margin + 2, leftY);
  }

  // Draw Right Info (No Rect)
  const rightBoxX = margin + leftBoxWidth + boxGap;
  let rightY = yPosition + 4;
  doc.setFont(undefined, "normal");
  for (let i = 0; i < rightTextLines.length; i++) {
    doc.text(rightTextLines[i], rightBoxX + 2, rightY);
    rightY += lineHeightRight;
  }

  yPosition += boxHeight + 5;

  // === Main Items Table ===
  const tableHead = [
    [
      "Code",
      "Description",
      "Unit",
      "Qty",
      "Unit Price",
      "VAT%",
      "VAT AMT",
      "Amount",
    ],
  ];

  const lineItems = invoiceData.map((item) => {
    const qty = item.tr_qty || 0;
    const unitPrice = item.funit_pric || 0;
    const lineTotal = qty * unitPrice;
    const lineVat = lineTotal * vatRate;
    const lineTotalWithVat = lineTotal + lineVat;

    return {
      code: item.code || item.tr_code || "",
      desc: item.idesc || item.tr_desc || "",
      uom: item.unit || item.uom || "",
      qty: qty.toString(),
      price: unitPrice.toFixed(2),
      vatPercent: vatPercent.toFixed(0),
      vatAmount: lineVat.toFixed(2),
      amount: lineTotalWithVat.toFixed(2),
    };
  });

  const tableBody = lineItems.map((item) => [
    item.code,
    item.desc,
    item.uom,
    item.qty,
    item.price,
    item.vatPercent,
    item.vatAmount,
    item.amount,
  ]);

  const columnStyles = {
    0: { halign: "left", cellWidth: 25 }, // Code
    1: { halign: "left", cellWidth: 50 }, // Description
    2: { halign: "center", cellWidth: 15 }, // Unit
    3: { halign: "center", cellWidth: 15 }, // Qty
    4: { halign: "right", cellWidth: 20 }, // Unit Price
    5: { halign: "center", cellWidth: 15 }, // VAT%
    6: { halign: "right", cellWidth: 20 }, // VAT Amt
    7: { halign: "right", cellWidth: 30 }, // Amount
  };

  const bottomContentHeight = 70;
  const footerHeight = 30;
  const availableHeight =
    pageHeight - yPosition - bottomContentHeight - footerHeight;
  const estimatedRowHeight = 10;
  const requiredRows = Math.floor(availableHeight / estimatedRowHeight);

  while (tableBody.length < requiredRows) {
    tableBody.push(["", "", "", "", "", "", "", ""]);
  }

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: yPosition,
    theme: "plain",
    tableWidth: "auto",
    margin: {
      left: 10,
      right: 10,
      bottom: bottomContentHeight + footerHeight,
    },
    styles: { fontSize: 8, cellPadding: 2, overflow: "linebreak" },
    headStyles: {
      fontStyle: "bold",
      halign: "center",
      fillColor: [255, 255, 255],
      textColor: [0, 0, 0],
    },
    columnStyles,
    didDrawCell: function (data) {
      const cell = data.cell;
      doc.setDrawColor(0);
      doc.setLineWidth(0.1);

      // Vertical lines for all cells
      doc.line(cell.x, cell.y, cell.x, cell.y + cell.height);
      doc.line(
        cell.x + cell.width,
        cell.y,
        cell.x + cell.width,
        cell.y + cell.height,
      );

      // Horizontal lines only for header and the absolute last row of the table
      if (data.row.section === "head") {
        doc.line(cell.x, cell.y, cell.x + cell.width, cell.y); // Top of header
        doc.line(
          cell.x,
          cell.y + cell.height,
          cell.x + cell.width,
          cell.y + cell.height,
        ); // Bottom of header
      } else if (data.row.index === data.table.body.length - 1) {
        doc.line(
          cell.x,
          cell.y + cell.height,
          cell.x + cell.width,
          cell.y + cell.height,
        ); // Table bottom border
      }
    },
    didDrawPage: function (data) {
      const footerImgHeight = 30;
      const footerImgWidth = pageWidth - 20;
      const footerX = 10;
      const footerY = pageHeight - footerImgHeight;
      doc.addImage(
        REPORT_FOOTER_IMAGE,
        "PNG",
        footerX,
        footerY,
        footerImgWidth,
        footerImgHeight,
      );

      const pageNumber = doc.internal.getCurrentPageInfo().pageNumber;
      const totalPages = doc.internal.getNumberOfPages();
      doc.setFontSize(8);
      doc.setTextColor(100);
      doc.text(
        `Page ${pageNumber} of ${totalPages}`,
        pageWidth / 2,
        footerY - 5,
        { align: "center" },
      );
    },
  });

  // Calculate Totals
  const subtotal = invoiceData.reduce(
    (sum, item) => sum + (item.funit_pric || 0) * (item.tr_qty || 0),
    0,
  );
  const discount = firstItem.disc_amt || firstItem.fdisc_amt || 0;
  const taxableAmount = subtotal - discount;
  const vatAmount = taxableAmount * vatRate;
  const grandTotal = taxableAmount + vatAmount;
  const amountInWords = convertAmountToWords(grandTotal, firstItem.fc || "AED");

  // === Totals Section (Fixed Bottom) ===
  const sectionHeight = 25;
  const signatureHeight = 30;
  const sectionTopY =
    pageHeight - footerHeight - sectionHeight - signatureHeight - 10;

  doc.rect(margin, sectionTopY, contentWidth, sectionHeight);

  let textY = sectionTopY + 6;
  doc.setFontSize(9);
  doc.setFont(undefined, "normal");
  doc.text("Remarks :", margin + 4, textY);
  textY += 6;

  const wordsX = margin + 5;
  doc.text(amountInWords, wordsX, textY, { maxWidth: contentWidth * 0.6 });

  let totalsY = sectionTopY + 5;
  const rightX = margin + contentWidth - 3;
  const printRightLine = (label, value, bold = false) => {
    doc.setFont(undefined, bold ? "bold" : "normal");
    doc.text(label, rightX - 45, totalsY);
    doc.text(value.toFixed(2), rightX, totalsY, { align: "right" });
    totalsY += 4;
  };

  printRightLine("Gross amount", subtotal);
  printRightLine("Discount", discount);
  printRightLine("Taxable amount", taxableAmount);
  if (isVatApplied) {
    printRightLine(`Vat (${vatPercent}%)`, vatAmount);
  }
  printRightLine("Grand total", grandTotal, true);

  // Signature Section
  const sigY = pageHeight - footerHeight - 20;
  doc.line(15, sigY, 80, sigY);
  doc.text("Receiver's Signature", 45, sigY + 5, { align: "center" });

  const rightLineStartX = pageWidth - 80;
  const rightLineEndX = pageWidth - 15;

  if (reportSealImage) {
    const sealSize = 25;
    const sealX = pageWidth / 2 - sealSize / 2;
    const sealY = sigY - sealSize + 2;
    doc.addImage(reportSealImage, "PNG", sealX, sealY, sealSize, sealSize);
  }

  doc.line(rightLineStartX, sigY, rightLineEndX, sigY);
  doc.text(`For ${COMPANY_NAME}`, pageWidth - 45, sigY + 5, {
    align: "center",
  });
};
export default SalesInvoiceDetailedLayoutPrint;
