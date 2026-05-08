import autoTable from "jspdf-autotable";
import { convertAmountToWords } from "./NumberWordHelper";

const SalesInvoiceNoHeaderFooterPrint = (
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

  doc.setFont("helvetica", "normal");

  const firstItem = invoiceData[0];
  const isVatApplied = firstItem.deliv_site === "VAT Applied";
  const vatPercent = isVatApplied ? Number(VATPERCENTAGE || 0) : 0;
  const vatRate = vatPercent / 100;

  const companyTRN =
    CURRENT_USER_OBJECT[0]?.trn || CURRENT_USER_OBJECT[0]?.TRN || "-";

  const margin = 10;
  const footerHeight = 40;
  const sectionHeight = 25;
  const signatureHeight = 30;
  const bottomBlockHeight = sectionHeight + signatureHeight + 10;

  // Space for pre-printed header
  let yPosition = 45;

  // === TAX / COMMERCIAL INVOICE Header ===
  doc.setFontSize(16);
  doc.setFont(undefined, "bold");
  doc.text(
    isVatApplied ? "TAX INVOICE" : "COMMERCIAL INVOICE",
    pageWidth / 2,
    yPosition,
    { align: "center" },
  );
  yPosition += 6;

  if (isVatApplied) {
    doc.setFontSize(10);
    doc.setFont(undefined, "normal");
    doc.text(`TRN NO : ${companyTRN}`, pageWidth / 2, yPosition, {
      align: "center",
    });
  }
  yPosition += 5;

  doc.setFontSize(10);

  const boxGap = 2;
  const contentWidth = pageWidth - 2 * margin;
  const leftBoxWidth = contentWidth * 0.65;

  // Build full address
  const fullAddress = [
    firstItem.address1,
    firstItem.address2,
    firstItem.address3,
  ]
    .filter((addr) => addr && addr.trim() !== "")
    .join(", ");

  const leftTextLines = [
    firstItem.custref || firstItem.tr_desc || "Client Name",
    fullAddress,
    `TEL: ${firstItem.tel || "-"}`,
    `TRN: ${firstItem.governor || "-"}`,
  ];

  const lineHeightLeft = 5.5;
  const leftBoxHeight = leftTextLines.length * lineHeightLeft + 2;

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

  // Draw Left Info
  let leftY = yPosition + 4;
  doc.setFont(undefined, "bold");
  doc.text(leftTextLines[0], margin + 2, leftY);
  doc.setFont(undefined, "normal");
  for (let i = 1; i < leftTextLines.length; i++) {
    leftY += lineHeightLeft;
    doc.text(leftTextLines[i], margin + 2, leftY);
  }

  // Draw Right Info
  const rightBoxX = margin + leftBoxWidth + boxGap;
  let rightY = yPosition + 4;
  for (let i = 0; i < rightTextLines.length; i++) {
    doc.text(rightTextLines[i], rightBoxX + 2, rightY);
    rightY += lineHeightRight;
  }

  yPosition += boxHeight + 5;

  // === Items Table ===
  // VAT AMT column only shown when VAT is applied
  const tableHead = isVatApplied
    ? [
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
      ]
    : [["Code", "Description", "Unit", "Qty", "Unit Price", "VAT%", "Amount"]];

  const lineItems = invoiceData.map((item) => {
    const unitPrice = item.funit_pric || 0;
    const qty = item.tr_qty || 0;
    const lineTotal = unitPrice * qty;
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

  const tableBody = lineItems.map((item) =>
    isVatApplied
      ? [
          item.code,
          item.desc,
          item.uom,
          item.qty,
          item.price,
          item.vatPercent,
          item.vatAmount,
          item.amount,
        ]
      : [
          item.code,
          item.desc,
          item.uom,
          item.qty,
          item.price,
          item.vatPercent,
          item.amount,
        ],
  );

  const columnStyles = isVatApplied
    ? {
        0: { halign: "left", cellWidth: 25 },
        1: { halign: "left", cellWidth: 50 },
        2: { halign: "center", cellWidth: 15 },
        3: { halign: "center", cellWidth: 15 },
        4: { halign: "right", cellWidth: 20 },
        5: { halign: "center", cellWidth: 15 },
        6: { halign: "right", cellWidth: 20 },
        7: { halign: "right", cellWidth: 30 },
      }
    : {
        0: { halign: "left", cellWidth: 25 },
        1: { halign: "left", cellWidth: 60 }, // wider — freed from VAT AMT
        2: { halign: "center", cellWidth: 15 },
        3: { halign: "center", cellWidth: 15 },
        4: { halign: "right", cellWidth: 20 },
        5: { halign: "center", cellWidth: 15 },
        6: { halign: "right", cellWidth: 30 },
      };

  // ─── FIX: only reserve footer on all pages, handle bottom block after table
  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: yPosition,
    theme: "plain",
    tableWidth: "auto",
    margin: {
      left: margin,
      right: margin,
      bottom: footerHeight + 5, // only footer reserved on every page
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

      // Vertical lines on all cells
      doc.line(cell.x, cell.y, cell.x, cell.y + cell.height);
      doc.line(
        cell.x + cell.width,
        cell.y,
        cell.x + cell.width,
        cell.y + cell.height,
      );

      // Horizontal: header top+bottom, last row bottom only
      if (data.row.section === "head") {
        doc.line(cell.x, cell.y, cell.x + cell.width, cell.y);
        doc.line(
          cell.x,
          cell.y + cell.height,
          cell.x + cell.width,
          cell.y + cell.height,
        );
      } else if (data.row.index === data.table.body.length - 1) {
        doc.line(
          cell.x,
          cell.y + cell.height,
          cell.x + cell.width,
          cell.y + cell.height,
        );
      }
    },
    didDrawPage: function (data) {
      // No header/footer images — this layout uses pre-printed stationery
      const pageNumber = doc.internal.getCurrentPageInfo().pageNumber;
      const totalPages = doc.internal.getNumberOfPages();
      doc.setFontSize(8);
      doc.setTextColor(100);
      doc.text(
        `Page ${pageNumber} of ${totalPages}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: "center" },
      );
      doc.setTextColor(0);
    },
  });

  // ─── After table: check if bottom block fits on current page ──────────────
  const tableEndY = doc.lastAutoTable.finalY || yPosition;
  const spaceLeft = pageHeight - footerHeight - 5 - tableEndY;

  if (spaceLeft < bottomBlockHeight) {
    doc.addPage();
  }

  // === Calculate Totals ===
  const subtotal = invoiceData.reduce(
    (sum, item) => sum + (item.funit_pric || 0) * (item.tr_qty || 0),
    0,
  );
  const discount = firstItem.disc_amt || firstItem.fdisc_amt || 0;
  const taxableAmount = subtotal - discount;
  const vatAmount = taxableAmount * vatRate;
  const grandTotal = taxableAmount + vatAmount;
  const amountInWords = convertAmountToWords(grandTotal, firstItem.fc || "AED");

  // ─── Pin totals block to bottom of last page ──────────────────────────────
  const sectionTopY =
    pageHeight - footerHeight - signatureHeight - sectionHeight - 5;

  doc.rect(margin, sectionTopY, contentWidth, sectionHeight);

  let textY = sectionTopY + 6;
  doc.setFontSize(9);
  doc.setFont(undefined, "normal");
  doc.text("Remarks :", margin + 4, textY);
  textY += 6;
  doc.text(amountInWords, margin + 5, textY, { maxWidth: contentWidth * 0.6 });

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

  // === Signature Section ===
  const sigY = sectionTopY + sectionHeight + signatureHeight - 10;

  doc.line(15, sigY, 80, sigY);
  doc.setFontSize(9);
  doc.setFont(undefined, "normal");
  doc.text("Receiver's Signature", 45, sigY + 5, { align: "center" });

  if (reportSealImage) {
    const sealSize = 25;
    const sealX = pageWidth / 2 - sealSize / 2;
    const sealY = sigY - sealSize + 2;
    doc.addImage(reportSealImage, "PNG", sealX, sealY, sealSize, sealSize);
  }

  doc.line(pageWidth - 80, sigY, pageWidth - 15, sigY);
  doc.text(`For ${COMPANY_NAME}`, pageWidth - 45, sigY + 5, {
    align: "center",
  });

  // === Stamp correct "Page X of Y" on all pages ===
  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth / 2, pageHeight - 10, {
      align: "center",
    });
    doc.setTextColor(0);
  }
};

export default SalesInvoiceNoHeaderFooterPrint;
