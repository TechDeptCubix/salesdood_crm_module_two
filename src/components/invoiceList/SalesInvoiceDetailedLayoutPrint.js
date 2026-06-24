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

  const headerMargin = 12;
  const headerHeight = 30;
  const margin = 10;

  let footerHeight = 30;
  if (REPORT_FOOTER_IMAGE) {
    try {
      const imgProps = doc.getImageProperties(REPORT_FOOTER_IMAGE);
      const footerWidth = pageWidth - 2 * headerMargin;
      footerHeight = (footerWidth / imgProps.width) * imgProps.height;
    } catch (e) {
      console.warn("Could not calculate footer image properties", e);
    }
  }

  const sectionHeight = 25;
  const signatureHeight = 30;
  const bottomBlockHeight = sectionHeight + signatureHeight + 25;

  const companyTRN =
    CURRENT_USER_OBJECT[0]?.trn || CURRENT_USER_OBJECT[0]?.TRN || "-";

  const drawHeaderSection = (pdfDoc) => {
    let currentY = 0;

    if (REPORT_HEADER_IMAGE) {
      pdfDoc.addImage(
        REPORT_HEADER_IMAGE,
        "PNG",
        headerMargin,
        currentY,
        pageWidth - 2 * headerMargin,
        headerHeight,
      );
    }

    currentY += headerHeight + 5;

    pdfDoc.setFontSize(16);
    pdfDoc.setFont(undefined, "bold");

    if (isVatApplied) {
      pdfDoc.text(
        Number(firstItem.paid_amt || 0) > 0 ? "ADVANCE TAX INVOICE" : "TAX INVOICE",
        pageWidth / 2,
        currentY,
        { align: "center" },
      );
    } else {
      pdfDoc.text("COMMERCIAL INVOICE", pageWidth / 2, currentY, { align: "center" });
    }
    currentY += 6;

    if (isVatApplied) {
      pdfDoc.setFontSize(10);
      pdfDoc.setFont(undefined, "normal");
      pdfDoc.text(`TRN NO : ${companyTRN}`, pageWidth / 2, currentY, {
        align: "center",
      });
    }
    currentY += 5;
    pdfDoc.setFontSize(10);

    const boxGap = 2;
    const contentWidth = pageWidth - 2 * margin;
    const leftBoxWidth = contentWidth * 0.65;
    const rawClientName = firstItem.custref || firstItem.tr_desc || "Client Name";
    const wrappedClientLines = pdfDoc.splitTextToSize(rawClientName, leftBoxWidth - 4);

    const rawAddress = [firstItem.address1, firstItem.address2]
      .filter((addr) => addr && addr.trim() !== "")
      .join(", ");
    const wrappedAddressLines = pdfDoc.splitTextToSize(rawAddress, leftBoxWidth - 4);

    const leftTextLines = [
      ...wrappedClientLines,
      ...wrappedAddressLines,
      `TEL: ${firstItem.tel || "-"}`,
      `TRN: ${firstItem.governor || "-"}`,
    ];

    const lineHeightLeft = 5.5;
    const leftBoxHeight = leftTextLines.length * lineHeightLeft + 2;

    const rightTextLines = [
      `Invoice No: ${firstItem.inv_no || "-"}`,
      `Date: ${firstItem.inv_date ? new Date(firstItem.inv_date).toLocaleDateString("en-GB") : "-"}`,
      `LPO No: ${firstItem.lpo_no || "-"}`,
      `DO No: ${firstItem.do_data || "-"}`,
      `Salesman: ${firstItem.sale_man || "-"}`,
    ];
    const lineHeightRight = 5.5;
    const rightBoxHeight = rightTextLines.length * lineHeightRight + 2;
    const boxHeight = Math.max(leftBoxHeight, rightBoxHeight);

    let leftY = currentY + 4;
    for (let i = 0; i < leftTextLines.length; i++) {
      pdfDoc.setFont(undefined, i === 0 ? "bold" : "normal");
      pdfDoc.text(leftTextLines[i], margin + 2, leftY);
      leftY += lineHeightLeft;
    }

    const rightBoxX = margin + leftBoxWidth + boxGap;
    let rightY = currentY + 4;
    pdfDoc.setFont(undefined, "normal");
    for (let i = 0; i < rightTextLines.length; i++) {
      pdfDoc.text(rightTextLines[i], rightBoxX + 2, rightY);
      rightY += lineHeightRight;
    }

    return currentY + boxHeight + 5;
  };

  const startTableY = drawHeaderSection(doc);

  const tableHead = isVatApplied
    ? [["Code", "Description", "Unit", "Qty", "Unit Price", "VAT%", "VAT AMT", "Amount"]]
    : [["Code", "Description", "Unit", "Qty", "Unit Price", "VAT%", "Amount"]];

  const filteredData = invoiceData.filter(
    (item) => (item.unit || item.uom || "").toUpperCase() !== "FOC"
  );
  const lineItems = filteredData.map((item) => {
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

  const tableBody = lineItems.map((item) =>
    isVatApplied
      ? [item.code, item.desc, item.uom, item.qty, item.price, item.vatPercent, item.vatAmount, item.amount]
      : [item.code, item.desc, item.uom, item.qty, item.price, item.vatPercent, item.amount],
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
      1: { halign: "left", cellWidth: 60 },
      2: { halign: "center", cellWidth: 15 },
      3: { halign: "center", cellWidth: 15 },
      4: { halign: "right", cellWidth: 20 },
      5: { halign: "center", cellWidth: 15 },
      6: { halign: "right", cellWidth: 30 },
    };

  const tableStartY = drawHeaderSection(doc);
  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: tableStartY,
    theme: "plain",
    tableWidth: "auto",
    margin: {
      top: tableStartY,
      left: margin,
      right: margin,
      bottom: footerHeight + 5,
    },
    styles: { fontSize: 8, cellPadding: 2, overflow: "linebreak" },
    headStyles: {
      fontStyle: "bold",
      halign: "center",
      fillColor: [255, 255, 255],
      textColor: [0, 0, 0],
    },
    columnStyles,
    willDrawPage: function (data) {
      if (data.pageNumber > 1) {
        drawHeaderSection(doc);
      }
    },
    didDrawCell: function (data) {
      const cell = data.cell;
      doc.setDrawColor(0);
      doc.setLineWidth(0.1);

      doc.line(cell.x, cell.y, cell.x, cell.y + cell.height);
      doc.line(cell.x + cell.width, cell.y, cell.x + cell.width, cell.y + cell.height);

      if (data.row.section === "head") {
        doc.line(cell.x, cell.y, cell.x + cell.width, cell.y);
        doc.line(cell.x, cell.y + cell.height, cell.x + cell.width, cell.y + cell.height);
      } else if (data.row.index === data.table.body.length - 1) {
        doc.line(cell.x, cell.y + cell.height, cell.x + cell.width, cell.y + cell.height);
      }
    },
  });

  const tableEndY = doc.lastAutoTable.finalY || startTableY;
  const contentWidth = pageWidth - 2 * margin;
  const spaceLeft = pageHeight - footerHeight - 5 - tableEndY;

  if (spaceLeft < bottomBlockHeight) {
    doc.addPage();
    drawHeaderSection(doc);
  }

  // === Calculate Totals ===
  const totalExclVat = filteredData.reduce(
    (sum, item) => sum + (item.funit_pric || 0) * (item.tr_qty || 0),
    0,
  );

  const specialDiscount = firstItem.disc_amt || firstItem.fdisc_amt || 0;
  const subTotal = totalExclVat - specialDiscount;

  const fullVatAmount = isVatApplied ? subTotal * vatRate : 0;
  const totalInvoiceValueInclVat = subTotal + fullVatAmount;

  const advancePercent = Number(firstItem.paid_amt || 0);

  let finalPayableTotal = totalInvoiceValueInclVat;
  let advanceSubTotal = subTotal;
  let vatOnAdvanceAmount = fullVatAmount;
  let balanceAmount = 0;

  if (advancePercent > 0) {
    // 1. Advance Subtotal Excl. VAT
    advanceSubTotal = subTotal * (advancePercent / 100);

    // 2. 5% VAT explicitly on that advance portion
    vatOnAdvanceAmount = isVatApplied ? advanceSubTotal * vatRate : 0;

    // 3. Exact Total due for this invoice
    finalPayableTotal = advanceSubTotal + vatOnAdvanceAmount;

    // 4. Contract balance remaining (Inclusive of VAT)
    balanceAmount = totalInvoiceValueInclVat - finalPayableTotal;
  }

  const amountInWords = convertAmountToWords(
    finalPayableTotal,
    firstItem.fc || "AED",
  );

  // Added +1 row allocation to cleanly draw the balance text line
  let totalRows = 3;
  if (Number(specialDiscount) > 0) totalRows += 2;
  if (advancePercent > 0) totalRows += 4;

  const displaySectionHeight = Math.max(20, totalRows * 4.5 + 10);
  const sectionTopY = pageHeight - footerHeight - signatureHeight - displaySectionHeight - 5;

  doc.rect(margin, sectionTopY, contentWidth, displaySectionHeight);

  let textY = sectionTopY + 6;
  doc.setFontSize(9);
  doc.setFont(undefined, "normal");
  doc.text("Remarks :", margin + 4, textY);
  textY += 6;
  doc.setFont(undefined, "bolditalic");
  doc.text(amountInWords, margin + 5, textY, { maxWidth: contentWidth * 0.48 });

  let totalsY = sectionTopY + 5;
  const rightX = margin + contentWidth - 3;

  const printRightLine = (label, value, bold = false) => {
    doc.setFont(undefined, bold ? "bold" : "normal");
    doc.text(label, rightX - 63, totalsY);
    doc.text(
      Number(value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      rightX,
      totalsY,
      { align: "right" }
    );
    totalsY += 4.5;
  };

  printRightLine("Total (Excl VAT)", totalExclVat);

  if (Number(specialDiscount) > 0) {
    printRightLine("Special Discount", specialDiscount);
    printRightLine("Sub Total", subTotal);
  }

  if (advancePercent > 0) {
    if (isVatApplied) {
      printRightLine(`VAT @ ${vatPercent}%`, fullVatAmount);
    }
    printRightLine("Principal Invoice (Incl. VAT)", totalInvoiceValueInclVat);
    printRightLine(`Advance Value Excl. VAT (${advancePercent}%)`, advanceSubTotal);
    if (isVatApplied) {
      printRightLine(`VAT on Advance Amount`, vatOnAdvanceAmount);
    }
  } else {
    if (isVatApplied) {
      printRightLine(`VAT @ ${vatPercent}%`, fullVatAmount);
    }
  }

  printRightLine(
    advancePercent > 0 ? "Advance Invoice Amount" : "GRAND TOTAL (Incl.VAT)",
    finalPayableTotal,
    true
  );

  // Prints the remaining balance row at the footer block
  if (advancePercent > 0) {
    printRightLine("Balance Contract Value", balanceAmount);
  }

  // === Signature Section ===
  const sigY = sectionTopY + displaySectionHeight + signatureHeight - 10;

  doc.line(15, sigY, 80, sigY);
  doc.setFontSize(9);
  doc.setFont(undefined, "normal");
  doc.text("Receiver's Signature", 45, sigY + 5, { align: "center" });

  if (reportSealImage) {
    const sealSize = 20;
    const rightSignatureCenterX = pageWidth - 45;
    const sealX = rightSignatureCenterX - (sealSize / 2);
    const sealY = sigY - sealSize;
    doc.addImage(reportSealImage, "PNG", sealX, sealY, sealSize, sealSize);
  }

  doc.line(pageWidth - 80, sigY, pageWidth - 15, sigY);
  doc.text(`For ${COMPANY_NAME}`, pageWidth - 45, sigY + 5, { align: "center" });

  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);

    if (REPORT_FOOTER_IMAGE) {
      doc.addImage(
        REPORT_FOOTER_IMAGE,
        "PNG",
        headerMargin,
        pageHeight - footerHeight - 5,
        pageWidth - 2 * headerMargin,
        footerHeight,
      );
    }

    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.text(
      `Page ${p} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - footerHeight - 8,
      { align: "center" },
    );
    doc.setTextColor(0);
  }
};

export default SalesInvoiceDetailedLayoutPrint;