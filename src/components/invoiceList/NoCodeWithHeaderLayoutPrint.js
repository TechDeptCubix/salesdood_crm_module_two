import autoTable from "jspdf-autotable";
import { convertAmountToWords } from "./NumberWordHelper";

const NoCodeWithHeaderLayoutPrint = (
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
  reportWatermarkImage,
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

  const headerMargin = 7;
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
  const bottomBlockHeight = sectionHeight + signatureHeight + 10;

  const companyTRN =
    CURRENT_USER_OBJECT[0]?.trn || CURRENT_USER_OBJECT[0]?.TRN || "-";

  // ==========================================
  // REUSABLE IMAGE HEADER RENDERER
  // ==========================================
  const drawHeaderSection = (pdfDoc) => {
    let currentY = 0;

    // === Header Image ===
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

    // === TAX / COMMERCIAL INVOICE Header ===
    pdfDoc.setFontSize(16);
    pdfDoc.setFont(undefined, "bold");
    pdfDoc.text(
      isVatApplied ? "TAX INVOICE" : "COMMERCIAL INVOICE",
      pageWidth / 2,
      currentY,
      { align: "center" },
    );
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

    // === Wrap Client Name ===
    const rawClientName = firstItem.custref || firstItem.tr_desc || "Client Name";
    const wrappedClientLines = pdfDoc.splitTextToSize(rawClientName, leftBoxWidth - 4);

    // === Wrap Address ===
    const rawAddress = [firstItem.address1, firstItem.address2]
      .filter((addr) => addr && addr.trim() !== "")
      .join(", ");
    const wrappedAddressLines = pdfDoc.splitTextToSize(rawAddress, leftBoxWidth - 4);

    // Combine lines into a single structure
    const leftTextLines = [
      ...wrappedClientLines,
      ...wrappedAddressLines,
      `TEL: ${firstItem.tel || "-"}`,
      `TRN: ${firstItem.governor || "-"}`,
    ];

    const lineHeightLeft = 5.5;
    const leftBoxHeight = leftTextLines.length * lineHeightLeft + 2;

    const rightBoxWidth = contentWidth * 0.35;

    // Available width after the "DO No: " label
    const doNoLines = pdfDoc.splitTextToSize(
      firstItem.do_data || "-",
      rightBoxWidth - 22 // adjust if needed
    );

    const rightTextLines = [
      `Invoice No: ${firstItem.inv_no || "-"}`,
      `Date: ${firstItem.inv_date
        ? new Date(firstItem.inv_date).toLocaleDateString("en-GB")
        : "-"
      }`,
      ...(firstItem.lpo_no && firstItem.lpo_no !== "0" && firstItem.lpo_no !== 0
        ? [`LPO No: ${firstItem.lpo_no}`]
        : []),
      ...(firstItem.do_data && firstItem.do_data.trim() !== ""
        ? doNoLines.map((line, index) =>
          index === 0 ? `DO No: ${line}` : `        ${line}`
        )
        : []),
      `Salesman: ${firstItem.sale_man || "-"}`,
    ];

    const lineHeightRight = 5.5;
    const rightBoxHeight = rightTextLines.length * lineHeightRight + 2; const boxHeight = Math.max(leftBoxHeight, rightBoxHeight);

    // Draw Left Info
    let leftY = currentY + 4;
    pdfDoc.setFont(undefined, "bold");
    pdfDoc.text(leftTextLines[0], margin + 2, leftY);
    pdfDoc.setFont(undefined, "normal");
    for (let i = 1; i < leftTextLines.length; i++) {
      leftY += lineHeightLeft;
      pdfDoc.text(leftTextLines[i], margin + 2, leftY);
    }

    // Draw Right Info
    const rightBoxX = margin + leftBoxWidth + boxGap;
    let rightY = currentY + 4;
    for (let i = 0; i < rightTextLines.length; i++) {
      pdfDoc.text(rightTextLines[i], rightBoxX + 2, rightY);
      rightY += lineHeightRight;
    }

    return currentY + boxHeight + 5;
  };

  // Run header layout on initial page execution
  const startTableY = drawHeaderSection(doc);

  // === Items Table (SN instead of Code) ===
  const tableHead = isVatApplied
    ? [["SN", "Description", "Unit", "Qty", "Unit Price", "VAT%", "VAT AMT", "Amount"]]
    : [["SN", "Description", "Unit", "Qty", "Unit Price", "VAT%", "Amount"]];

  const filteredData = invoiceData.filter(
    (item) => (item.unit || item.uom || "").toUpperCase() !== "FOC"
  );
  const lineItems = filteredData.map((item, index) => {
    const unitPrice = item.funit_pric || 0;
    const qty = item.tr_qty || 0;
    const lineTotal = unitPrice * qty;
    const lineVat = lineTotal * vatRate;
    const lineTotalWithVat = lineTotal + lineVat;
    return {
      sn: (index + 1).toString(),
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
      ? [item.sn, item.desc, item.uom, item.qty, item.price, item.vatPercent, item.vatAmount, item.amount]
      : [item.sn, item.desc, item.uom, item.qty, item.price, item.vatPercent, item.amount],
  );

  const columnStyles = isVatApplied
    ? {
      0: { halign: "center", cellWidth: 10 },
      1: { halign: "left", cellWidth: 65 },
      2: { halign: "center", cellWidth: 15 },
      3: { halign: "center", cellWidth: 15 },
      4: { halign: "right", cellWidth: 20 },
      5: { halign: "center", cellWidth: 15 },
      6: { halign: "right", cellWidth: 20 },
      7: { halign: "right", cellWidth: 30 },
    }
    : {
      0: { halign: "center", cellWidth: 10 },
      1: { halign: "left", cellWidth: 85 },
      2: { halign: "center", cellWidth: 15 },
      3: { halign: "center", cellWidth: 15 },
      4: { halign: "right", cellWidth: 20 },
      5: { halign: "center", cellWidth: 15 },
      6: { halign: "right", cellWidth: 30 },
    };

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: startTableY,
    theme: "plain",
    tableWidth: "auto",
    margin: {
      top: startTableY, // Safely handles page 2+ vertical table spacing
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

    // Using willDrawPage strategy to run header layouts smoothly on page wraps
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

  // After table: check if bottom block fits on current page
  const tableEndY = doc.lastAutoTable.finalY || startTableY;
  const contentWidth = pageWidth - 2 * margin;
  const spaceLeft = pageHeight - footerHeight - 5 - tableEndY;

  if (spaceLeft < bottomBlockHeight) {
    doc.addPage();
    // Forces the header profile block onto the manually triggered clean calculation summary sheet
    drawHeaderSection(doc);
  }

  // === Calculate Totals ===
  const totalExclVat = filteredData.reduce(
    (sum, item) => sum + (item.funit_pric || 0) * (item.tr_qty || 0),
    0,
  );

  const specialDiscount = firstItem.disc_amt || firstItem.fdisc_amt || 0;
  const subTotal = totalExclVat - specialDiscount;
  const roundOffValue = Number(firstItem.e) || 0;

  const advancePercent = Number(firstItem.paid_amt || 0);

  let vatAmount = 0;
  let grandTotal = 0;
  let advanceReceived = 0;

  if (advancePercent > 0) {
    advanceReceived = subTotal * (advancePercent / 100);

    vatAmount = isVatApplied
      ? advanceReceived * vatRate
      : 0;

    grandTotal = Number(advanceReceived?.toFixed(2)) + Number(vatAmount?.toFixed(2)) + Number(roundOffValue?.toFixed(2));
  } else {
    // Normal invoice calculation
    vatAmount = isVatApplied
      ? subTotal * vatRate
      : 0;

    grandTotal = Number(subTotal?.toFixed(2)) + Number(vatAmount?.toFixed(2)) + Number(roundOffValue?.toFixed(2));
  }
  const amountInWords = convertAmountToWords(grandTotal?.toFixed(2), firstItem.fc || "AED");

  let totalRows = 2;

  if (Number(specialDiscount) > 0) totalRows += 2;
  if (Number(advanceReceived) > 0) totalRows += 2;
  if (isVatApplied) totalRows += 1;
  if (roundOffValue !== 0) totalRows += 1;

  const displaySectionHeight = Math.max(20, totalRows * 4.5 + 10);
  const sectionTopY = pageHeight - footerHeight - signatureHeight - displaySectionHeight - 5;

  // Draw container outline block
  doc.rect(margin, sectionTopY, contentWidth, displaySectionHeight);

  let textY = sectionTopY + 6;
  doc.setFontSize(9);

  // 1. Amount in Words Section (Rendered First)
  doc.setFont(undefined, "bolditalic");
  doc.text(amountInWords, margin + 5, textY, { maxWidth: contentWidth * 0.52 });

  // Calculate the height of the Amount in Words block to push Remarks down correctly
  const splitAmount = doc.splitTextToSize(amountInWords, contentWidth * 0.52);
  textY += (splitAmount.length * 4.5) + 1.5; // Moves cursor down past the amount block

  // 2. Remarks Section (Rendered Under Amount in Words)
  doc.setFont(undefined, "normal");
  const label = "Remarks : ";
  doc.text(label, margin + 4, textY);

  if (firstItem.terms) {
    // Calculate how much space the "Remarks : " label takes
    const labelWidth = doc.getTextWidth(label);

    // Print the terms right next to the label, constrained to the remaining available width
    const remainingWidth = (contentWidth * 0.52) - labelWidth;
    doc.text(firstItem.terms, margin + 4 + labelWidth, textY, { maxWidth: remainingWidth });

    // Adjust textY if you need to track vertical space for anything below this section
    const splitTerms = doc.splitTextToSize(firstItem.terms, remainingWidth);
    textY += (splitTerms.length - 1) * 4.5;
  }

  // Totals Column (Right Side)
  let totalsY = sectionTopY + 5;
  const rightX = margin + contentWidth - 3;

  const printRightLine = (label, value, bold = false) => {
    doc.setFont(undefined, bold ? "bold" : "normal");
    doc.text(label, rightX - 58, totalsY);
    doc.text(
      Number(value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      rightX,
      totalsY,
      { align: "right" }
    );
    totalsY += 4.5;
  };

  printRightLine("Total (Excl vat)", totalExclVat?.toFixed(2));

  if (Number(specialDiscount) > 0) {
    printRightLine("Special Discount", specialDiscount?.toFixed(2));
    printRightLine("Sub Total", subTotal?.toFixed(2));
  }

  if (Number(advanceReceived) > 0) {
    printRightLine(`Advance Amount ${advancePercent}%`, advanceReceived?.toFixed(2));
  }

  if (isVatApplied) {
    printRightLine(`VAT@${vatPercent}%`, vatAmount?.toFixed(2));
  }

  if (roundOffValue !== 0) {
    printRightLine("Round Off", roundOffValue?.toFixed(2));
  }

  printRightLine("GRAND TOTAL(Incl.VAT)", grandTotal?.toFixed(2), true);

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

  // Stamp correct "Page X of Y" on all pages
  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);

    // === Watermark Addition ===
    if (reportWatermarkImage && reportWatermarkImage.trim() !== "") {
      try {
        const cleanBase64 = reportWatermarkImage.replace(/\s/g, "");
        if (typeof doc.GState === "function") {
          doc.setGState(new doc.GState({ opacity: 0.03 }));
        }
        const watermarkWidth = 120;
        const watermarkHeight = 120;
        const x = (pageWidth - watermarkWidth) / 2;
        const y = (pageHeight - watermarkHeight) / 2;
        doc.addImage(cleanBase64, "PNG", x, y, watermarkWidth, watermarkHeight);
        if (typeof doc.GState === "function") {
          doc.setGState(new doc.GState({ opacity: 1 }));
        }
      } catch (e) {
        console.warn("Could not render base64 watermark image properly:", e);
      }
    }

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

export default NoCodeWithHeaderLayoutPrint;