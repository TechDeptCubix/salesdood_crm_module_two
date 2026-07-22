# Plan: Block Minus Qty for Sample Issue

## Goal
When a user enters a qty that exceeds available stock in the Sample Issue grid, **hard-block** it — no minus qty allowed, no confirm dialog.

## Current Behavior
The stock validation in `GenericInvoiceTable.js` only runs for these document types:
- `SALESINVOICE`, `SALESORDER`, `PRODUCTION`, `DELIVERYORDER`, `LOCATIONTRANSFER`

`SAMPLEISSUE` is **not** in this list, so stock validation is completely skipped — users can enter any qty including minus stock.

## File to Modify

### `src/components/tables/GenericInvoiceTable.js`

Two locations need `"SAMPLEISSUE"` added, with special hard-block logic (no user access check, no confirm dialog):

#### 1. `validateStock` function (line 1294)

Add `"SAMPLEISSUE"` to the document type check:
```js
if (!["SALESINVOICE", "SALESORDER", "PRODUCTION", "DELIVERYORDER", "LOCATIONTRANSFER", "SAMPLEISSUE"].includes(documentType)) return true;
```

Then, after the `effectiveStock` calculation (after line 1329), add a hard-block case for SAMPLEISSUE **before** the existing `isBlocked` logic:
```js
// Hard-block: always block minus qty for SAMPLEISSUE
if (documentType === "SAMPLEISSUE") {
  isShowingStockAlertRef.current = true;
  alert(`Qty exceeded available qty (Available: ${effectiveStock})`);
  isShowingStockAlertRef.current = false;
  return false;
}
```

#### 2. Stock check `useEffect` (line 1375)

Add `"SAMPLEISSUE"` to the document type check:
```js
if (!["SALESINVOICE", "SALESORDER", "PRODUCTION", "DELIVERYORDER", "LOCATIONTRANSFER", "SAMPLEISSUE"].includes(documentType)) return;
```

Then, after the `effectiveStock` calculation (after line 1421), add a hard-block case for SAMPLEISSUE **before** the existing `isBlocked` logic:
```js
// Hard-block: always block minus qty for SAMPLEISSUE
if (documentType === "SAMPLEISSUE" && qty > effectiveStock) {
  isShowingStockAlertRef.current = true;
  alert(`Qty exceeded available qty (Available: ${effectiveStock})`);
  isShowingStockAlertRef.current = false;
  const newQty = effectiveStock > 0 ? effectiveStock : 0;
  onItemsChange(
    items.map((it) =>
      it.id === focusedRowId ? { ...it, qty: newQty } : it,
    ),
  );
  return;
}
```

## Behavior
- **Before:** Sample Issue had no stock validation — any qty was accepted
- **After:** If entered qty > available stock, alert is shown and qty is reset to available stock (or 0). No confirm dialog, no user access bypass, no minus qty option.
