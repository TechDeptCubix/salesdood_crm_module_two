import autoTable from "jspdf-autotable";
import { convertAmountToWords } from "./NumberWordHelper";

const SalesInvoiceDetailedLayoutPrint = (
  doc,
  pageWidth,
  pageHeight,
  invoiceData,
  REPORT_FOOTER_IMAGE,
  REPORT_HEADER_IMAGE,
  COMPANY_NAME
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

  // === Header Image ===
  doc.addImage(
    REPORT_HEADER_IMAGE,
    "PNG",
    headerMargin,
    yPosition,
    pageWidth - 2 * headerMargin,
    headerHeight
  );

  const textMargin = headerMargin + 5;
  const headerTextY = yPosition + headerHeight / 2 + 2;

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(16);
  doc.setFont(undefined, "normal");
  doc.text("", pageWidth - textMargin, headerTextY, {
    align: "right",
  });

  doc.setFontSize(10);

  yPosition += headerHeight + 5;

  const margin = 10;
  const boxGap = 2;
  const contentWidth = pageWidth - 2 * margin;

  // === Left Box: Client Info ===
  const leftBoxWidth = contentWidth * 0.55;
  const leftTextLines = [
    firstItem.custref || firstItem.tr_desc || "Client Name",
    // firstItem.tel || "-",
    `TEL: ${firstItem.tel || "-"}`,
    `TRN: -${firstItem.governor}`,
  ];
  const lineHeightLeft = 5.5;
  const leftBoxHeight = leftTextLines.length * lineHeightLeft + 4;

  // === Right Box: Cubix Info ===
  const rightBoxWidth = contentWidth * 0.45 - boxGap;
  const rightTextLines = [COMPANY_NAME];
  const lineHeightRight = 4.5;
  const rightBoxHeight = rightTextLines.length * lineHeightRight + 4;

  const boxHeight = Math.max(leftBoxHeight, rightBoxHeight);

  // Draw Left Box
  doc.rect(margin, yPosition, leftBoxWidth, boxHeight);
  let leftY = yPosition + 4;
  doc.setFont(undefined, "bold");
  doc.text(leftTextLines[0], margin + 2, leftY);
  doc.setFont(undefined, "normal");
  for (let i = 1; i < leftTextLines.length; i++) {
    leftY += lineHeightLeft;
    doc.text(leftTextLines[i], margin + 2, leftY);
  }

  // Draw Right Box
  const rightBoxX = margin + leftBoxWidth + boxGap;
  doc.rect(rightBoxX, yPosition, rightBoxWidth, boxHeight);
  let rightY = yPosition + 4;
  doc.setFont(undefined, "bold");
  doc.text(rightTextLines[0], rightBoxX + rightBoxWidth - 2, rightY, {
    align: "right",
  });
  doc.setFont(undefined, "normal");
  for (let i = 1; i < rightTextLines.length; i++) {
    rightY += lineHeightRight;
    doc.text(rightTextLines[i], rightBoxX + rightBoxWidth - 2, rightY, {
      align: "right",
    });
  }

  yPosition += boxHeight + 2;

  // === Invoice Info Table (Full-width, 7 columns) ===
  const invoiceTableColumns = [
    "Invoice No",
    "Date",
    "LPO No",
    "DO No",
    "PO No",
    "Terms",
    "Salesman",
  ];

  const invoiceTableRow = [
    String(firstItem.inv_no || "-"),
    firstItem.inv_date
      ? new Date(firstItem.inv_date).toLocaleDateString("en-GB")
      : "-",
    String(firstItem.lpo_no || "-"),
    String(firstItem.do_no || "-"),
    String(firstItem.po_no || "-"),
    String(firstItem.terms || "-"),
    String(firstItem.sale_man || "-"),
  ];

  const tableMargin = 10;
  const tableWidth = pageWidth - 2 * tableMargin;

  autoTable(doc, {
    startY: yPosition,
    head: [invoiceTableColumns],
    body: [invoiceTableRow],
    theme: "grid",
    tableWidth: tableWidth,
    margin: { left: tableMargin, right: tableMargin },
    styles: { fontSize: 9, cellPadding: 3, valign: "middle", halign: "left" },
    headStyles: {
      fillColor: [3, 135, 189],
      textColor: [250, 250, 250],
      fontStyle: "bold",
    },
    columnStyles: {
      0: { cellWidth: 30 },
      1: { cellWidth: 25 },
      2: { cellWidth: 25 },
      3: { cellWidth: 25 },
      4: { cellWidth: 25 },
      5: { cellWidth: 30 },
      6: { cellWidth: 30 },
    },
  });

  yPosition = doc.lastAutoTable.finalY + 2;

  // === Main Items Table with VAT column ===
  const tableHead = [
    ["SN", "Description", "Qty", "Price", "Amount", "VAT%", "VAT Amt", "Total"],
  ];

  // Calculate all line items with proper VAT
  const lineItems = invoiceData.map((item, index) => {
    const unitPrice = item.funit_pric || 0;
    const qty = item.tr_qty || 0;
    const lineTotal = unitPrice * qty;
    const lineVat = lineTotal * vatRate;
    const lineTotalWithVat = lineTotal + lineVat;

    return {
      sn: (index + 1).toString(),
      desc: item.idesc || item.tr_desc || "",
      qty: qty.toString(),
      price: unitPrice.toFixed(2),
      amount: lineTotal.toFixed(2),
      vatPercent: vatPercent.toFixed(0),
      vatAmount: lineVat.toFixed(2),
      total: lineTotalWithVat.toFixed(2),
    };
  });

  const tableBody = lineItems.map((item) => [
    item.sn,
    item.desc,
    item.qty,
    item.price,
    item.amount,
    item.vatPercent,
    item.vatAmount,
    item.total,
  ]);

  const columnStyles = {
    0: { halign: "center", cellWidth: 10 },
    1: { halign: "left", cellWidth: 60 },
    2: { halign: "center", cellWidth: 15 },
    3: { halign: "right", cellWidth: 20 },
    4: { halign: "right", cellWidth: 25 },
    5: { halign: "center", cellWidth: 15 },
    6: { halign: "right", cellWidth: 20 },
    7: { halign: "right", cellWidth: 25 },
  };

  // Calculate remaining rows to fill page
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
      fillColor: [3, 135, 189],
      textColor: [255, 255, 255],
    },
    columnStyles,
    didDrawCell: function (data) {
      const cell = data.cell;
      doc.setDrawColor(0);
      doc.setLineWidth(0.1);
      doc.line(cell.x, cell.y, cell.x, cell.y + cell.height);
      doc.line(
        cell.x + cell.width,
        cell.y,
        cell.x + cell.width,
        cell.y + cell.height
      );
      if (data.row.index === data.table.body.length - 1) {
        doc.line(
          cell.x,
          cell.y + cell.height,
          cell.x + cell.width,
          cell.y + cell.height
        );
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
        footerImgHeight
      );

      const pageNumber = doc.internal.getCurrentPageInfo().pageNumber;
      const totalPages = doc.internal.getNumberOfPages();
      doc.setFontSize(8);
      doc.setTextColor(100);
      doc.text(
        `Page ${pageNumber} of ${totalPages}`,
        pageWidth / 2,
        footerY - 5,
        { align: "center" }
      );
    },
  });

  yPosition = doc.lastAutoTable.finalY + 1;

  // === Corrected Totals Calculation ===
  const subtotal = invoiceData.reduce(
    (sum, item) => sum + (item.funit_pric || 0) * (item.tr_qty || 0),
    0
  );
  const discount = firstItem.disc_amt || firstItem.fdisc_amt || 0;
  const taxableAmount = subtotal - discount;
  const vatAmount = taxableAmount * vatRate;
  const grandTotal = taxableAmount + vatAmount;

  const amountInWords = convertAmountToWords(grandTotal, firstItem.fc || "AED");

  const sectionTopY = yPosition;
  const sectionHeight = 30;

  doc.rect(margin, sectionTopY, contentWidth, sectionHeight);

  let textY = sectionTopY + 7;
  doc.setFontSize(9);
  doc.setFont(undefined, "normal");
  doc.text("Remarks :", margin + 4, textY);
  textY += 6;

  doc.text("Total :", margin + 4, textY);

  doc.setFont(undefined, "normal");
  const wordsX = margin + 20;
  doc.text(amountInWords, wordsX, textY, { maxWidth: contentWidth * 0.6 });

  let totalsY = sectionTopY + 5;
  const rightX = margin + contentWidth - 3;

  const printRightLine = (label, value, bold = false) => {
    doc.setFont(undefined, bold ? "bold" : "normal");
    doc.text(label, rightX - 40, totalsY);
    doc.text(value.toFixed(2), rightX, totalsY, { align: "right" });
    totalsY += 5;
  };

  printRightLine("Subtotal", subtotal);
  if (discount > 0) {
    printRightLine("Discount", discount);
    printRightLine("Taxable Amt", taxableAmount);
  }
  if (isVatApplied) {
    printRightLine(`VAT (${vatPercent}%)`, vatAmount);
  }
  printRightLine("Grand Total", grandTotal, true);

  yPosition = sectionTopY + sectionHeight + 7;

  doc.setFontSize(9);
  doc.setTextColor(0, 0, 0);

  doc.setFont(undefined, "normal");
  const firstPart = "Kindly arrange a cheque in favour of ";
  const firstPartWidth = doc.getTextWidth(firstPart);
  doc.text(firstPart, margin, yPosition);

  doc.setFont(undefined, "bold");
  doc.text(COMPANY_NAME, margin + firstPartWidth, yPosition);

  yPosition += 5;

  const footerText =
    "Our Standard terms and conditions of sale apply and are available on request";

  doc.setFillColor(3, 135, 189);
  doc.rect(margin, yPosition, contentWidth, 6, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont(undefined, "bold");
  doc.text(footerText, pageWidth / 2, yPosition + 4, { align: "center" });

  doc.setTextColor(0, 0, 0);
  yPosition += footerHeight + 2;

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(9);

  doc.line(15, yPosition, 80, yPosition);
  doc.text("Receiver's Signature", 45, yPosition + 5, { align: "center" });

  const rightLineStartX = pageWidth - 80;
  const rightLineEndX = pageWidth - 15;
  doc.line(rightLineStartX, yPosition, rightLineEndX, yPosition);
  doc.text(`For ${COMPANY_NAME}`, pageWidth - 45, yPosition + 5, {
    align: "center",
  });
};
export default SalesInvoiceDetailedLayoutPrint;
