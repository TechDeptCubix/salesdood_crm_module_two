// Add this function near the top of your file, after imports
const calculateAdvanceAmount = (data, firstItem) => {
  // Calculate total from line items
  const totalAmount = data.reduce((sum, item) => {
    const qty = item.tr_qty || item.so_qty || 0;
    const unitCost = item.unit_cost || item.unit_ppric || item.rate || 0;
    return sum + qty * unitCost;
  }, 0);

  // Get discount and calculate gross
  const discount = firstItem.discount || 0;
  const grossAmount = totalAmount - discount;

  // Get advance amount directly from inv_qty field (not percentage)
  const advanceAmount = Number(firstItem.inv_qty || 0);
  
  // Calculate advance percentage for display
  const advancePercentage = grossAmount > 0 ? (advanceAmount / grossAmount) * 100 : 0;
  
  return {
    grossAmount,
    advancePercentage,
    advanceAmount,
    balanceAmount: grossAmount - advanceAmount
  };
};

// MODIFICATION: Update your existing GenericWithoutHeaderLayoutPrint function
// Add this check at the beginning of the "Totals Section" block:

/*
In your existing GenericWithoutHeaderLayoutPrint function, replace the totals section with this:

  // ==== Totals Section (for Sales Orders and Quotations) ====
  if (config.showPricing) {
    const grossAmount = data.reduce((sum, item) => {
      const qty = item.tr_qty || item.so_qty || 0;
      const unitCost = item.unit_cost || item.unit_ppric || item.rate || 0;
      return sum + qty * unitCost;
    }, 0);

    const discount = firstItem.discount || 0;
    const taxableAmount = grossAmount - discount;
    const vatRate = firstItem.deliv_site === "VAT Applied" ? VATPERCENTAGE : 0;
    const vatAmount = taxableAmount * (vatRate / 100);
    const grandTotal = taxableAmount + vatAmount;

    // Check if this is an advance payment
    const isAdvancePayment = firstItem.awb === "ADVANCE";
    let advanceCalc = null;
    if (isAdvancePayment) {
      advanceCalc = calculateAdvanceAmount(data, firstItem);
    }

    const boxMargin = 15;
    const boxWidth = pageWidth - 2 * boxMargin;
    const boxHeight = isAdvancePayment ? 42 : 35;  // Increased height for advance
    const boxStartY = currentY;

    doc.setDrawColor(0);
    doc.setLineWidth(0.1);
    doc.rect(boxMargin, boxStartY, boxWidth, boxHeight);

    // Left section
    const leftX = boxMargin + 3;
    const leftMaxWidth = pageWidth / 2 - boxMargin - 10;
    let leftY = boxStartY + 6;

    doc.setFontSize(9);
    doc.setFont(undefined, "bold");
    doc.text("Amount in Words:", leftX, leftY);
    leftY += 5;
    doc.setFont(undefined, "normal");
    doc.setFontSize(8);
    
    // Use balance amount for words if advance payment
    const amountForWords = isAdvancePayment && advanceCalc 
      ? advanceCalc.balanceAmount 
      : grandTotal;
    const amountInWords = convertAmountToWords(amountForWords, firstItem.fc || "AED");
    const amountLines = doc.splitTextToSize(amountInWords, leftMaxWidth);
    doc.text(amountLines, leftX, leftY);
    leftY += amountLines.length * 4;

    leftY += 3;
    doc.setFontSize(9);
    doc.setFont(undefined, "bold");
    doc.text("Payment:", leftX, leftY);
    doc.setFont(undefined, "normal");
    doc.text(firstItem.payment_terms || "-", leftX + 20, leftY);

    leftY += 5;
    doc.setFont(undefined, "bold");
    doc.text("Delivery:", leftX, leftY);
    doc.setFont(undefined, "normal");
    doc.text(firstItem.delivery_terms || "-", leftX + 20, leftY);

    // Right section
    const rightLabelX = pageWidth / 2 + 10;
    const rightValueX = pageWidth - boxMargin - 3;
    let rightY = boxStartY + 6;

    doc.setFontSize(9);
    doc.setFont(undefined, "bold");

    // Gross Amount
    doc.text("Gross Amount:", rightLabelX, rightY);
    doc.text(grossAmount.toFixed(2), rightValueX, rightY, { align: "right" });
    rightY += 0.5;
    doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
    rightY += 3.5;

    // Discount
    doc.text("Discount:", rightLabelX, rightY);
    doc.text(discount.toFixed(2), rightValueX, rightY, { align: "right" });
    rightY += 0.5;
    doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
    rightY += 3.5;

    // Taxable Amount
    doc.text("Taxable Amount:", rightLabelX, rightY);
    doc.text(taxableAmount.toFixed(2), rightValueX, rightY, { align: "right" });
    rightY += 0.5;
    doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
    rightY += 3.5;

    // VAT
    doc.text(`VAT (${vatRate}%):`, rightLabelX, rightY);
    doc.text(vatAmount.toFixed(2), rightValueX, rightY, { align: "right" });
    rightY += 0.5;
    doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
    rightY += 3.5;

    // Net Total
    doc.setFontSize(10);
    doc.text("Net Total:", rightLabelX, rightY);
    doc.text(grandTotal.toFixed(2), rightValueX, rightY, { align: "right" });

    // Add Advance Payment section if applicable
    if (isAdvancePayment && advanceCalc) {
      rightY += 0.5;
      doc.setDrawColor(0);
      doc.setLineWidth(0.3);
      doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
      rightY += 3.5;

      // Advance Payment
      doc.setFontSize(9);
      doc.setFont(undefined, "bold");
      doc.setTextColor(0, 100, 0); // Green color for advance
      doc.text(`Advance (${advanceCalc.advancePercentage.toFixed(1)}%):`, rightLabelX, rightY);
      doc.text(advanceCalc.advanceAmount.toFixed(2), rightValueX, rightY, { align: "right" });
      rightY += 0.5;
      doc.line(rightLabelX + 50, rightY, rightValueX, rightY);
      rightY += 3.5;

      // Balance Amount
      doc.setTextColor(200, 0, 0); // Red color for balance
      doc.setFontSize(10);
      doc.text("Balance Due:", rightLabelX, rightY);
      doc.text(advanceCalc.balanceAmount.toFixed(2), rightValueX, rightY, { align: "right" });
      doc.setTextColor(0, 0, 0); // Reset to black
    }

    currentY = boxStartY + boxHeight + 5;
  } else {
    currentY += 10;
  }
*/

export { calculateAdvanceAmount };