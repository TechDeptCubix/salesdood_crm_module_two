import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { convertAmountToWords } from "./NumberWordHelper";

export const exportInvoiceToExcel = (invoiceData, companyName) => {
  if (!invoiceData || invoiceData.length === 0) {
    alert("No invoice data available to export.");
    return;
  }

  const CURRENT_USER_OBJECT = localStorage.getItem("currentUser")
    ? JSON.parse(localStorage.getItem("currentUser"))
    : "";
  const VATPERCENTAGE = CURRENT_USER_OBJECT[0]?.vatp;

  const firstItem = invoiceData[0];
  const isVatApplied = firstItem.deliv_site === "VAT Applied";
  const vatPercent = isVatApplied ? Number(VATPERCENTAGE || 0) : 0;
  const vatRate = vatPercent / 100;

  const companyTRN =
    CURRENT_USER_OBJECT[0]?.trn || CURRENT_USER_OBJECT[0]?.TRN || "-";

  const filteredData = invoiceData.filter(
    (item) => (item.unit || item.uom || "").toUpperCase() !== "FOC"
  );

  const hasUnitColumn = invoiceData.some(
    (item) => (item.unit || item.uom || "").trim() !== ""
  );

  const aoa = [];

  // Title row
  aoa.push([isVatApplied ? "TAX INVOICE" : "COMMERCIAL INVOICE"]);
  aoa.push([]);

  // TRN row
  if (isVatApplied) {
    aoa.push([`TRN NO : ${companyTRN}`]);
    aoa.push([]);
  }

  // Client info (left side)
  const rawClientName = firstItem.custref || firstItem.tr_desc || "Client Name";
  const rawAddress = [firstItem.address1, firstItem.address2]
    .filter((addr) => addr && addr.trim() !== "")
    .join(", ");

  aoa.push(["Client:", rawClientName]);
  if (rawAddress) {
    aoa.push(["Address:", rawAddress]);
  }
  aoa.push(["TEL:", firstItem.tel || "-"]);
  aoa.push(["TRN:", firstItem.governor || "-"]);
  aoa.push([]);

  // Invoice details (right side)
  aoa.push([
    "",
    "",
    "",
    "Invoice No:",
    firstItem.inv_no || "-",
  ]);
  aoa.push([
    "",
    "",
    "",
    "Date:",
    firstItem.inv_date
      ? new Date(firstItem.inv_date).toLocaleDateString("en-GB")
      : "-",
  ]);
  if (firstItem.lpo_no && firstItem.lpo_no !== "0" && firstItem.lpo_no !== 0) {
    aoa.push(["", "", "", "LPO No:", firstItem.lpo_no]);
  }
  if (firstItem.do_data && firstItem.do_data.trim() !== "") {
    aoa.push(["", "", "", "DO No:", firstItem.do_data]);
  }
  aoa.push(["", "", "", "Salesman:", firstItem.sale_man || "-"]);
  aoa.push([]);

  // Table header
  const tableHeader = [];
  tableHeader.push("SN");
  tableHeader.push("Description");
  tableHeader.push("Unit");
  tableHeader.push("Qty");
  tableHeader.push("Unit Price");
  if (isVatApplied) tableHeader.push("VAT%");
  if (isVatApplied) tableHeader.push("VAT AMT");
  tableHeader.push("Amount");
  aoa.push(tableHeader);

  // Table body
  const lineItems = invoiceData.map((item, index) => {
    const qty = item.tr_qty || 0;
    const unitPrice = item.funit_pric || 0;
    const lineTotal = qty * unitPrice;
    const lineVat = lineTotal * vatRate;
    const lineTotalWithVat = lineTotal + lineVat;

    const row = [];
    row.push(index + 1);
    row.push(item.idesc || item.tr_desc || "");
    row.push(item.unit || item.uom || "");
    row.push(qty);
    row.push(Number(unitPrice.toFixed(2)));
    if (isVatApplied) row.push(vatPercent);
    if (isVatApplied) row.push(Number(lineVat.toFixed(2)));
    row.push(Number(lineTotalWithVat.toFixed(2)));
    return row;
  });

  lineItems.forEach((row) => aoa.push(row));

  aoa.push([]);

  // Totals section
  const totalExclVat = filteredData.reduce(
    (sum, item) => sum + (item.funit_pric || 0) * (item.tr_qty || 0),
    0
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
    vatAmount = isVatApplied ? advanceReceived * vatRate : 0;
    grandTotal = advanceReceived + vatAmount + roundOffValue;
  } else {
    vatAmount = isVatApplied ? subTotal * vatRate : 0;
    grandTotal =
      Number(subTotal?.toFixed(2)) +
      Number(vatAmount?.toFixed(2)) +
      Number(roundOffValue?.toFixed(2));
  }

  const amountInWords = convertAmountToWords(
    grandTotal,
    firstItem.fc || "AED"
  );

  let totalsColOffset = hasUnitColumn ? 5 : 4;
  if (isVatApplied) totalsColOffset += 2;

  const pushSummaryRow = (label, value) => {
    const row = new Array(totalsColOffset).fill("");
    row.push(label);
    row.push(Number(value || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }));
    aoa.push(row);
  };

  pushSummaryRow("Total (Excl VAT)", totalExclVat?.toFixed(2));

  if (Number(specialDiscount) > 0) {
    pushSummaryRow("Special Discount", specialDiscount?.toFixed(2));
    pushSummaryRow("Sub Total", subTotal?.toFixed(2));
  }

  if (Number(advanceReceived) > 0) {
    pushSummaryRow(
      `Advance Amount ${advancePercent}%`,
      advanceReceived?.toFixed(2)
    );
  }

  if (isVatApplied) {
    pushSummaryRow(`VAT@${vatPercent}%`, vatAmount?.toFixed(2));
  }

  if (roundOffValue !== 0) {
    pushSummaryRow("Round Off", roundOffValue?.toFixed(2));
  }

  pushSummaryRow("GRAND TOTAL (Incl. VAT)", grandTotal?.toFixed(2));

  aoa.push([]);

  // Amount in words
  aoa.push(["Amount in Words:", amountInWords]);
  aoa.push([]);

  // Remarks
  if (firstItem.terms) {
    aoa.push(["Remarks:", firstItem.terms]);
    aoa.push([]);
  }

  // Build worksheet
  const ws = XLSX.utils.aoa_to_sheet(aoa);

  // Column widths
  const colWidths = [
    { wch: 8 },  // SN
    { wch: 40 }, // Description
  ];
  if (hasUnitColumn) colWidths.push({ wch: 8 }); // Unit
  colWidths.push({ wch: 8 });  // Qty
  colWidths.push({ wch: 14 }); // Unit Price
  if (isVatApplied) colWidths.push({ wch: 8 });  // VAT%
  if (isVatApplied) colWidths.push({ wch: 14 }); // VAT AMT
  colWidths.push({ wch: 14 }); // Amount
  ws["!cols"] = colWidths;

  // Build workbook and download
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Invoice");

  const invoiceNo = firstItem.inv_no || "draft";
  const fileName = `Invoice_${invoiceNo}_${new Date().toISOString().slice(0, 10)}.xlsx`;

  const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  const blob = new Blob([excelBuffer], { type: "application/octet-stream" });
  saveAs(blob, fileName);
};
