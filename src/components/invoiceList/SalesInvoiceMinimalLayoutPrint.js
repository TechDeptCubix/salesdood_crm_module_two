import autoTable from "jspdf-autotable";

const SalesInvoiceMinimalLayoutPrint = (
  doc,
  pageWidth,
  pageHeight,
  invoiceData,COMPANY_NAME
) => {
  const firstItem = invoiceData[0];
  let yPosition = 25;
  const margin = 20;

  // Minimal Header
  doc.setFontSize(28);
  doc.setFont(undefined, "bold");
  doc.setTextColor(50, 50, 50);
  doc.text("Invoice", margin, yPosition);

  doc.setFontSize(10);
  doc.setFont(undefined, "normal");
  doc.setTextColor(120, 120, 120);
  doc.text(`#${firstItem.inv_no || "-"}`, pageWidth - margin, yPosition, {
    align: "right",
  });

  yPosition += 3;
  doc.setLineWidth(0.5);
  doc.setDrawColor(200, 200, 200);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);

  yPosition += 15;

  // Minimal Info Layout
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text("FROM", margin, yPosition);
  doc.text("TO", pageWidth / 2, yPosition);
  doc.text("DETAILS", pageWidth - 60, yPosition);

  yPosition += 5;
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.setFont(undefined, "bold");
  doc.text(COMPANY_NAME, margin, yPosition);
  doc.text(firstItem.custref || "Client", pageWidth / 2, yPosition);

  doc.setFont(undefined, "normal");
  const invDate = firstItem.inv_date
    ? new Date(firstItem.inv_date).toLocaleDateString("en-GB")
    : "-";
  doc.text(invDate, pageWidth - 60, yPosition);

  yPosition += 5;
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  doc.text("Dubai, UAE", margin, yPosition);
  doc.text(`Tel: ${firstItem.tel || "-"}`, pageWidth / 2, yPosition);
  doc.text(`LPO: ${firstItem.lpo_no || "-"}`, pageWidth - 60, yPosition);

  yPosition += 20;

  // Minimal Table
  const tableHead = [["", "Item Description", "Quantity", "Price", "Total"]];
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
      totalIncl.toFixed(2),
    ];
  });

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: yPosition,
    theme: "plain",
    styles: {
      fontSize: 10,
      cellPadding: 5,
      textColor: [60, 60, 60],
    },
    headStyles: {
      fillColor: [255, 255, 255],
      textColor: [100, 100, 100],
      fontStyle: "bold",
      lineWidth: 0,
      lineColor: [200, 200, 200],
    },
    bodyStyles: {
      lineWidth: 0.1,
      lineColor: [230, 230, 230],
    },
    columnStyles: {
      0: { cellWidth: 15, halign: "center" },
      1: { cellWidth: 90, halign: "left" },
      2: { cellWidth: 20, halign: "center" },
      3: { cellWidth: 25, halign: "right" },
      4: { cellWidth: 30, halign: "right" },
    },
  });

  yPosition = doc.lastAutoTable.finalY + 15;

  // Minimal Totals
  const grandTotal = firstItem.inv_fctota || firstItem.inv_total || 0;

  doc.setDrawColor(200, 200, 200);
  doc.line(pageWidth - 80, yPosition, pageWidth - margin, yPosition);

  yPosition += 8;
  doc.setFontSize(14);
  doc.setFont(undefined, "bold");
  doc.setTextColor(50, 50, 50);
  doc.text("Total", pageWidth - 80, yPosition);
  doc.text(grandTotal.toFixed(2) + " AED", pageWidth - margin, yPosition, {
    align: "right",
  });

  yPosition += 3;
  doc.setLineWidth(1);
  doc.line(pageWidth - 80, yPosition, pageWidth - margin, yPosition);
};
export default SalesInvoiceMinimalLayoutPrint;
