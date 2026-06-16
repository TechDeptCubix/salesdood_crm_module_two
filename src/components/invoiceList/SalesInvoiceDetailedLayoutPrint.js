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

  // 1. Combine addresses safely
  const rawAddress = [firstItem.address1, firstItem.address2]
    .filter((addr) => addr && addr.trim() !== "")
    .join(", ");

  // 2. Split the address dynamically so it wraps perfectly within the left box width
  // (Subtracting a small padding so it doesn't hug the border)
  const wrappedAddressLines = doc.splitTextToSize(rawAddress, leftBoxWidth - 4);

  // 3. Construct your left-side lines array dynamically
  const leftTextLines = [
    firstItem.custref || firstItem.tr_desc || "Client Name",
    ...wrappedAddressLines, // Spread the wrapped lines into the array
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

  // 4. Draw Left Info safely (accounting for dynamic address lines)
  let leftY = yPosition + 4;

  // Index of address lines starts at 1, and its length is wrappedAddressLines.length
  const addressStartIndex = 1;
  const addressEndIndex = addressStartIndex + wrappedAddressLines.length;

  for (let i = 0; i < leftTextLines.length; i++) {
    // Bold only the Client Name (index 0)
    if (i === 0) {
      doc.setFont(undefined, "bold");
    } else {
      doc.setFont(undefined, "normal");
    }

    doc.text(leftTextLines[i], margin + 2, leftY);
    leftY += lineHeightLeft;
  }

  // Draw Right Info
  const rightBoxX = margin + leftBoxWidth + boxGap;
  let rightY = yPosition + 4;
  doc.setFont(undefined, "normal"); // Ensure normal font for right block
  for (let i = 0; i < rightTextLines.length; i++) {
    doc.text(rightTextLines[i], rightBoxX + 2, rightY);
    rightY += lineHeightRight;
  }

  // Reset yPosition accounting for the dynamic box height
  yPosition += boxHeight + 5;
  // === Items Table ===
  // ─── When VAT is not applied, exclude the "VAT AMT" column ───────────────
  // Header: always show VAT%, only show VAT AMT if VAT is applied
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

  // Body rows: include vatAmount column only when VAT is applied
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

  // Column styles adjust based on whether VAT AMT column is present
  const columnStyles = isVatApplied
    ? {
      0: { halign: "left", cellWidth: 25 }, // Code
      1: { halign: "left", cellWidth: 50 }, // Description
      2: { halign: "center", cellWidth: 15 }, // Unit
      3: { halign: "center", cellWidth: 15 }, // Qty
      4: { halign: "right", cellWidth: 20 }, // Unit Price
      5: { halign: "center", cellWidth: 15 }, // VAT%
      6: { halign: "right", cellWidth: 20 }, // VAT AMT
      7: { halign: "right", cellWidth: 30 }, // Amount
    }
    : {
      0: { halign: "left", cellWidth: 25 }, // Code
      1: { halign: "left", cellWidth: 60 }, // Description (wider — extra space from removed column)
      2: { halign: "center", cellWidth: 15 }, // Unit
      3: { halign: "center", cellWidth: 15 }, // Qty
      4: { halign: "right", cellWidth: 20 }, // Unit Price
      5: { halign: "center", cellWidth: 15 }, // VAT%
      6: { halign: "right", cellWidth: 30 }, // Amount
    };

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: yPosition,
    theme: "plain",
    tableWidth: "auto",
    margin: {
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
    didDrawCell: function (data) {
      const cell = data.cell;
      doc.setDrawColor(0);
      doc.setLineWidth(0.1);

      doc.line(cell.x, cell.y, cell.x, cell.y + cell.height);
      doc.line(
        cell.x + cell.width,
        cell.y,
        cell.x + cell.width,
        cell.y + cell.height,
      );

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
  });

  // ─── After table: check if bottom block fits on current page ──────────────
  const tableEndY = doc.lastAutoTable.finalY || yPosition;
  const spaceLeft = pageHeight - footerHeight - 5 - tableEndY;

  if (spaceLeft < bottomBlockHeight) {
    doc.addPage();
    // Footer image is rendered in the final page iteration loop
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
