import autoTable from "jspdf-autotable";

const ClassicLayoutPrint = (
  doc,
  pageWidth,
  pageHeight,
  invoiceData,
  COMPANY_NAME
) => {
  const CURRENT_USER_OBJECT = localStorage.getItem("currentUser")
    ? JSON.parse(localStorage.getItem("currentUser"))
    : "";
  const VATPERCENTAGE = CURRENT_USER_OBJECT[0]?.vatp;

  if (!invoiceData || invoiceData.length === 0) return;

  const firstItem = invoiceData[0];
  let yPosition = 15;
  const margin = 15;

  // Header
  doc.setFontSize(24);
  doc.setFont(undefined, "bold");
  doc.text("INVOICE", pageWidth / 2, yPosition, { align: "center" });
  yPosition += 15;

  // Company Info & Invoice Details
  doc.setFontSize(10);
  doc.setFont(undefined, "bold");
  doc.text(COMPANY_NAME, margin, yPosition);

  doc.setFont(undefined, "normal");
  doc.setFontSize(9);
  doc.text("Invoice No:", pageWidth - 60, yPosition);
  doc.setFont(undefined, "bold");
  doc.text(String(firstItem.inv_no || "-"), pageWidth - margin, yPosition, {
    align: "right",
  });

  yPosition += 5;
  doc.setFont(undefined, "normal");
  doc.text("Date:", pageWidth - 60, yPosition);
  doc.setFont(undefined, "bold");
  const invDate = firstItem.inv_date
    ? new Date(firstItem.inv_date).toLocaleDateString("en-GB")
    : "-";
  doc.text(invDate, pageWidth - margin, yPosition, { align: "right" });

  yPosition += 5;
  doc.setFont(undefined, "normal");
  doc.text("LPO No:", pageWidth - 60, yPosition);
  doc.setFont(undefined, "bold");
  doc.text(String(firstItem.lpo_no || "-"), pageWidth - margin, yPosition, {
    align: "right",
  });

  yPosition += 5;
  doc.setFont(undefined, "normal");
  doc.text(`TRN: ${firstItem.governor}`, margin, yPosition);

  yPosition += 10;

  // Bill To Section
  doc.setFontSize(10);
  doc.setFont(undefined, "bold");
  doc.text("BILL TO:", margin, yPosition);
  yPosition += 5;
  doc.setFont(undefined, "normal");
  doc.setFontSize(9);
  doc.text(
    firstItem.custref || firstItem.tr_desc || "Client Name",
    margin,
    yPosition
  );
  yPosition += 5;
  doc.text(`TRN: ${firstItem.governor}`, margin, yPosition);

  yPosition += 10;

  // Items Table
  const tableHead = [
    ["#", "Description", "Qty", "Unit Price", "VAT%", "Total"],
  ];
  const tableBody = invoiceData.map((item, index) => {
    const unitPrice = item.funit_pric || 0;
    const qty = item.tr_qty || 0;
    const totalExcl = unitPrice * qty;

    // VAT percentage from API (5, 10, etc.)
    const vatPercent = VATPERCENTAGE || 0;

    // Convert percentage to decimal
    const vatRate = vatPercent / 100;

    const vatAmount = totalExcl * vatRate;
    const totalIncl = totalExcl + vatAmount;

    return [
      (index + 1).toString(),
      item.idesc || item.tr_desc || "",
      qty.toFixed(0),
      unitPrice.toFixed(2),
      `${vatPercent}%`,
      totalIncl.toFixed(2),
    ];
  });

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: yPosition,
    theme: "striped",
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: {
      fillColor: [50, 50, 50],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    columnStyles: {
      0: { cellWidth: 10, halign: "center" },
      1: { cellWidth: 80, halign: "left" },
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

  // 🔹 Show VAT only if > 0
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

export default ClassicLayoutPrint;
