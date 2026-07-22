# Plan: Add Excel Export to InvoicePrintPreview.js

## Goal
Add an "Export to Excel" button to `InvoicePrintPreview.js` that exports the invoice data in an Excel format mirroring the PDF layout from `SalesInvoiceDetailedLayoutPrint.js`.

## Dependencies (already installed)
- `xlsx` (^0.18.5) - Excel file generation
- `file-saver` (^2.0.5) - File download trigger

## Files to modify

### 1. Create: `src/components/invoiceList/exportInvoiceToExcel.js`
New file that exports invoice data to `.xlsx`. The layout will mirror `SalesInvoiceDetailedLayoutPrint.js`:

**Excel structure:**
- **Row 1**: Title - "TAX INVOICE" or "COMMERCIAL INVOICE" (based on `deliv_site === "VAT Applied"`)
- **Row 2**: TRN number (if VAT applied)
- **Row 4-8**: Client info block (Client Name, Address, TEL, TRN)
- **Row 4-8**: Invoice details block (Invoice No, Date, LPO No, DO No, Salesman)
- **Row 10+**: Line items table with headers:
  - Code/SN, Description, Unit (if present), Qty, Unit Price, VAT%, VAT AMT, Amount
- **After items**: Totals section (Total Excl VAT, Special Discount, Sub Total, Advance Amount, VAT, Round Off, GRAND TOTAL)
- **Amount in words**
- **Remarks** (if present)

**Function signature:**
```js
export const exportInvoiceToExcel = (invoiceData, companyName) => { ... }
```

Logic will reuse the same data transformations from `SalesInvoiceDetailedLayoutPrint.js` (lines 177-338):
- Filter out FOC items
- Determine VAT status from `firstItem.deliv_site === "VAT Applied"`
- Calculate totals (totalExclVat, specialDiscount, subTotal, advanceReceived, vatAmount, grandTotal)
- Use `convertAmountToWords` from `./NumberWordHelper`

### 2. Edit: `src/components/invoiceList/InvoicePrintPreview.js`

**Imports to add (line 2):**
- `FileSpreadsheet` from `lucide-react`
- `exportInvoiceToExcel` from `./exportInvoiceToExcel`

**New state (line ~34):**
- `exportingExcel` - boolean state for loading indicator on the export button

**New handler function (after `handlePrint`):**
```js
const handleExportExcel = async () => {
  if (!invoiceData || invoiceData.length === 0) {
    alert("No invoice data available to export");
    return;
  }
  setExportingExcel(true);
  try {
    exportInvoiceToExcel(invoiceData, COMPANY_NAME);
  } catch (err) {
    console.error("Error exporting Excel:", err);
  } finally {
    setExportingExcel(false);
  }
};
```

**UI change (line ~467-478):** Add Excel export button next to the Print button:
```jsx
<button
  onClick={handleExportExcel}
  disabled={loading || exportingExcel || printing}
  className="px-3 py-1.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all flex items-center gap-1.5 text-xs font-semibold shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
>
  {exportingExcel ? (
    <Loader2 className="w-3 h-3 animate-spin" />
  ) : (
    <FileSpreadsheet className="w-3 h-3" />
  )}
  {exportingExcel ? "Exporting..." : "Excel"}
</button>
```

## Verification
1. Run the dev server and open an invoice in the print preview
2. Verify the "Excel" button appears next to the "Print" button
3. Click the Excel button and verify a `.xlsx` file downloads
4. Open the Excel file and confirm it contains: header info, line items table with correct columns, totals section, amount in words, and remarks
