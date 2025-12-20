import autoTable from "jspdf-autotable";

const ModernLayoutPrint = (
  doc,
  pageWidth,
  pageHeight,
  invoiceData,
  COMPANY_NAME,
  VATPERCENTAGE
) => {
  const firstItem = invoiceData[0];
  let yPosition = 0;

  // Colorful Header Banner
  doc.setFillColor(16, 185, 129); // Emerald color
  doc.rect(0, 0, pageWidth, 25, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont(undefined, "bold");
  doc.text("TAX INVOICE", 15, 15);

  doc.setFontSize(10);
  doc.text(`#${firstItem.inv_no || "-"}`, pageWidth - 15, 15, {
    align: "right",
  });

  yPosition = 30;
  doc.setTextColor(0, 0, 0);

  // Two Column Layout with colored boxes
  const margin = 15;
  const boxWidth = (pageWidth - 3 * margin) / 2;

  // From Box (Light Green)
  doc.setFillColor(209, 250, 229);
  doc.roundedRect(margin, yPosition, boxWidth, 30, 3, 3, "F");
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text("FROM", margin + 3, yPosition + 5);
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.setFont(undefined, "bold");
  doc.text(COMPANY_NAME, margin + 3, yPosition + 11);
  doc.setFont(undefined, "normal");
  doc.setFontSize(8);
  // doc.text("Al Qusais, Dubai, UAE", margin + 3, yPosition + 17);
  doc.text(`TRN: ${firstItem.governor}`, margin + 3, yPosition + 23);

  // To Box (Light Blue)
  doc.setFillColor(224, 242, 254);
  doc.roundedRect(margin * 2 + boxWidth, yPosition, boxWidth, 30, 3, 3, "F");
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text("BILL TO", margin * 2 + boxWidth + 3, yPosition + 5);
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.setFont(undefined, "bold");
  doc.text(
    firstItem.custref || "Client",
    margin * 2 + boxWidth + 3,
    yPosition + 11
  );
  doc.setFont(undefined, "normal");
  doc.setFontSize(8);
  doc.text(
    `Tel: ${firstItem.tel || "-"}`,
    margin * 2 + boxWidth + 3,
    yPosition + 17
  );
  doc.text(
    `TRN: ${firstItem.governor}`,
    margin * 2 + boxWidth + 3,
    yPosition + 23
  );

  yPosition += 35;

  // Invoice Details Strip
  doc.setFillColor(243, 244, 246);
  doc.rect(margin, yPosition, pageWidth - 2 * margin, 12, "F");
  doc.setFontSize(8);
  doc.setFont(undefined, "bold");
  const invDate = firstItem.inv_date
    ? new Date(firstItem.inv_date).toLocaleDateString("en-GB")
    : "-";
  doc.text(`Date: ${invDate}`, margin + 3, yPosition + 7);
  doc.text(`LPO: ${firstItem.lpo_no || "-"}`, margin + 50, yPosition + 7);
  doc.text(`Terms: ${firstItem.terms || "-"}`, margin + 90, yPosition + 7);

  yPosition += 17;

  // Items Table with accent color
  const tableHead = [["Item", "Description", "Qty", "Price", "VAT", "Amount"]];
  const tableBody = invoiceData.map((item, index) => {
    const unitPrice = item.funit_pric || 0;
    const qty = item.tr_qty || 0;
    const totalExcl = unitPrice * qty;
    const vatAmount = totalExcl * (item.w || 0.05);
    const totalIncl = totalExcl + vatAmount;

    return [
      (index + 1).toString(),
      item.idesc || item.tr_desc || "",
      qty.toFixed(0),
      unitPrice.toFixed(2),
      `${VATPERCENTAGE}%`,
      totalIncl.toFixed(2),
    ];
  });

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: yPosition,
    theme: "grid",
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: {
      fillColor: [16, 185, 129],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: { fillColor: [249, 250, 251] },
    columnStyles: {
      0: { cellWidth: 12, halign: "center" },
      1: { cellWidth: 75, halign: "left" },
      2: { cellWidth: 15, halign: "center" },
      3: { cellWidth: 25, halign: "right" },
      4: { cellWidth: 15, halign: "center" },
      5: { cellWidth: 30, halign: "right" },
    },
  });

  yPosition = doc.lastAutoTable.finalY + 5;

  // Totals
  const subtotal = invoiceData.reduce(
    (sum, item) => sum + (item.funit_pric || 0) * (item.tr_qty || 0),
    0
  );

  const discount = firstItem.disc_amt || firstItem.fdisc_amt || 0;
  const taxableAmount = subtotal - discount;

  // 🔹 VAT percentage (5 / 10 / 15)
  const vatPercent = Number(VATPERCENTAGE || 0);
  const vatRate = vatPercent / 100;

  // 🔹 VAT calculation
  const vatAmount = taxableAmount * vatRate;

  const grandTotal = firstItem.inv_fctota || firstItem.inv_total || 0;

  const totalsX = pageWidth - 70;

  doc.setFont(undefined, "normal");
  doc.text("Subtotal:", totalsX, yPosition);
  doc.text(subtotal.toFixed(2), pageWidth - margin, yPosition, {
    align: "right",
  });
  yPosition += 5;

  if (vatPercent > 0) {
    doc.text(`VAT (${vatPercent}%):`, totalsX, yPosition);
    doc.text(vatAmount.toFixed(2), pageWidth - margin, yPosition, {
      align: "right",
    });
    yPosition += 5;
  }

  doc.setFont(undefined, "bold");
  doc.setFontSize(11);
  doc.text("Total:", totalsX, yPosition);
  doc.text(`${grandTotal.toFixed(2)} AED`, pageWidth - margin, yPosition, {
    align: "right",
  });
};
export default ModernLayoutPrint;
