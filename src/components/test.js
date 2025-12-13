// Remove these separate state variables:
// const [discountAmount, setDiscountAmount] = useState("");
// const [roundOff, setRoundOff] = useState("");

// Update documentData initialization:
const [documentData, setDocumentData] = useState({
  documentNo: "",
  purchaseDate: new Date().toISOString().split("T")[0],
  // ... other fields ...
  discountAmount: 0,  // Keep this
  roundOff: 0,        // Keep this
  // ... rest of fields ...
});

// Update calculateTotals to use documentData fields:
const calculateTotals = () => {
  const round = (val) => Math.round(Number(val) * 100) / 100;

  const processedItems = items.map((item) =>
    calculateRowValues(item, documentData, { items })
  );

  const rowTaxableSum = round(
    processedItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
  );

  const rowVatSum = round(
    processedItems.reduce((sum, item) => sum + (Number(item.vatAmount) || 0), 0)
  );

  const grossAmount = round(
    processedItems.reduce((sum, item) => sum + (Number(item.total) || 0), 0)
  );

  // Use from documentData instead of separate state
  const globalDiscount = Number(documentData.discountAmount) || 0;
  const roundOffValue = Number(documentData.roundOff) || 0;

  const taxableAmount = round(rowTaxableSum - globalDiscount - roundOffValue);

  const totalVat =
    !autoVatIsOn && vatAmountManual !== null
      ? round(vatAmountManual)
      : rowVatSum;

  const totalAmount = round(taxableAmount + totalVat);
  const netAmount = round(totalAmount);

  const currencyRate = Number(documentData.currencyRate) || 1;
  const bcAmt = round(netAmount * currencyRate);

  return {
    grossAmount: grossAmount.toFixed(2),
    taxableAmount: taxableAmount.toFixed(2),
    vatAmount: totalVat.toFixed(2),
    discountAmount: globalDiscount.toFixed(2),
    roundOff: roundOffValue.toFixed(2),
    netAmount: netAmount.toFixed(2),
    bcAmt: bcAmt.toFixed(2),
  };
};