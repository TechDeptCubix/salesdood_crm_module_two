# Plan: Add "Append DO" Checkbox to ConfigCard

## Goal
Add an "Append DO" checkbox in `ConfigCard.js` (gated by user access key "AX"). When checked, transferring a DO should **append** new items below existing grid items instead of replacing them.

## Data Flow
1. `ConfigCard` calls `onTransfer(...)` → which is `handleTransfer` in `UnifiedDocument`
2. `handleTransfer` fetches master/detail data, maps items, then calls `setItems(mappedItems)` — currently **replaces** all items
3. `GenericInvoiceTable` receives `items` as props and renders them (no changes needed here)

## Files to Modify

### 1. `src/components/salesInvoice/ConfigCard.js`

**Import `canUserSeeThis`** (line 15 area):
```js
import canUserSeeThis from "../common/CheckCanUserSeeThis";
```

**Add "Append DO" checkbox** inside the transfer section (after the doc type selector + transfer button row, before the VAT Auto Calc toggle at line ~694). Only visible when `canUserSeeThis("AX")` returns true. The checkbox toggles `invoiceData.appendDO` via `setInvoiceData`.

The checkbox should be styled consistently with the existing VAT Auto Cal toggle pattern (lines 694-721).

### 2. `src/components/salesInvoice/UnifiedDocument.js`

**Modify `handleTransfer` function** (around line 922-924). Currently:
```js
setItems(items);
```

Change to check `documentData.appendDO`:
```js
if (documentData.appendDO) {
  setItems((prevItems) => {
    const existingItems = prevItems.filter(
      (item) => item.code && item.code.trim() !== ""
    );
    const nextSino = existingItems.length;
    const newItemsWithIndex = items.map((item, idx) => ({
      ...item,
      sino: nextSino + idx + 1,
      id: Date.now() + idx,
    }));
    return [...existingItems, ...newItemsWithIndex];
  });
} else {
  setItems(items);
}
```

This uses the functional `setItems` form to safely access previous state without the local variable shadowing issue (the local `items` inside `handleTransfer` shadows the state `items`).

**Note:** The `appendDO: false` field already exists in `documentData` initial state (line 105).

### 3. `src/components/tables/GenericInvoiceTable.js`
No changes needed — it receives `items` as props and renders whatever is passed.

## Behavior Summary
- **Checkbox unchecked (default):** Transfer replaces all existing items (current behavior)
- **Checkbox checked:** Transfer keeps existing non-empty items and appends new DO items below them with sequential `sino` numbering
- **Access control:** Checkbox only visible to users with "AX" in their `useraccess` string
