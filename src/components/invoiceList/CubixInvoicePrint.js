import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
  Image,
} from "@react-pdf/renderer";
import dayjs from "dayjs";
import { convertAmountToWords } from "./NumberWordHelper";

Font.register({
  family: "Manrope",
  fonts: [
    {
      src: "https://cdn.jsdelivr.net/fontsource/fonts/manrope@latest/latin-400-normal.ttf",
      fontWeight: "normal",
    },
    {
      src: "https://cdn.jsdelivr.net/fontsource/fonts/manrope@latest/latin-700-normal.ttf",
      fontWeight: "bold",
    },
  ],
});

// ----------------------------------------------------------------------
// Stylesheet
// ----------------------------------------------------------------------
const styles = StyleSheet.create({
  page: {
    paddingTop: 5, // Set to 0 so header image hits top edge perfectly
    paddingBottom: 130, // Margin to keep table data from overlapping fixed bottom sections
    fontSize: 8.5,
    fontFamily: "Manrope",
    color: "#222",
    position: "relative",
    // paddingHorizontal: 10
  },

  // Watermark Layer
  watermarkContainer: {
    position: "absolute",
    top: "32%",
    left: "20%",
    width: "60%",
    height: 250,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    opacity: 0.08,
    zIndex: -1,
  },
  watermarkImage: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
  },

  // Header & Footer (Updated for full edge-to-edge width)
  headerSpace: {
    width: "100%",
    height: 75,
    marginBottom: 10,
  },
  header_image: {
    width: "100%",
    height: "100%",
    objectFit: "contain", // Use "cover" or "stretch" for true full span
  },
  footerContainer: {
    position: "absolute",
    bottom: 5, // Aligned directly to bottom edge
    left: 5,
    right: 5,
    width: "100%",

  },
  footer_image: {
    width: "100%",
    height: 50,
    objectFit: "cover", // Use "cover" or "stretch" for true full span
  },
  systemMetaRow: {
    width: "90%",
    textAlign: "left",
    fontSize: 7,
    color: "#666",
    marginBottom: 3,
    paddingLeft: 30,
  },

  contentWrapper: {
    paddingHorizontal: 30,
    flex: 1, // Allows wrapper to consume all vertical space for table stretching
    display: "flex",
    flexDirection: "column",
  },

  // Title Section
  titleContainer: {
    alignItems: "center",
    marginBottom: 10,
    borderBottomWidth: 1.5,
    borderBottomColor: "#000",
    paddingBottom: 4,
  },
  mainTitle: {
    fontSize: 14,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  titleSubText: {
    fontSize: 8.5,
    fontWeight: "bold",
    marginTop: 2,
    color: "#333",
  },

  // Split Metadata Box Layout (Left Customer / Right Invoice Info)
  splitInfoContainer: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: "#000",
    marginBottom: 10,
  },
  customerBox: {
    flex: 1.2,
    padding: 6,
    borderRightWidth: 1,
    borderRightColor: "#000",
  },
  invoiceDetailsBox: {
    flex: 1,
  },
  metaRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#000",
    minHeight: 22,
    alignItems: "center",
  },
  metaRowLast: {
    flexDirection: "row",
    minHeight: 22,
    alignItems: "center",
  },
  metaLabelCell: {
    width: "45%",
    padding: 4,
    fontSize: 7,
    color: "#323131ff",
    fontWeight: "bold",
    textTransform: "uppercase",
    borderRightWidth: 1,
    borderRightColor: "#000",
    height: "100%",
    justifyContent: "center",
  },
  metaValueCell: {
    width: "55%",
    padding: 4,
    fontSize: 8,
    fontWeight: "bold",
    height: "100%",
    justifyContent: "center",
  },

  label: {
    fontSize: 7,
    color: "#262626ff",
    textTransform: "uppercase",
    marginBottom: 3,
    fontWeight: "bold",
  },
  value: {
    fontSize: 8.5,
    fontWeight: "bold",
  },

  fullWidthBox: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#000",
    padding: 5,
    marginBottom: 10,
  },

  // STRETCHABLE TABLE STYLES
  tableContainer: {
    width: "100%",
    flex: 1, // Stretches table down through empty space
    display: "flex",
    flexDirection: "column",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f2f2f2",
    borderWidth: 1,
    borderColor: "#000",
  },
  tableBodyContainer: {
    flex: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#000",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#000",
    minHeight: 18,
    alignItems: "center",
  },
  cell: {
    padding: 4,
    fontSize: 8,
  },
  cellRight: {
    padding: 4,
    fontSize: 8,
    textAlign: "right",
  },

  // Column Ratios
  colCode: { width: "15%" },
  colDesc: { flex: 1 },
  colUnit: { width: "8%", textAlign: "center" },
  colQty: { width: "8%", textAlign: "center" },
  colPrice: { width: "13%", textAlign: "right" },
  colVatPercent: { width: "8%", textAlign: "center" },
  colVatAmt: { width: "12%", textAlign: "right" },
  colTotal: { width: "14%", textAlign: "right" },

  // Summary Container
  summaryContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: "#000",
    marginTop: -1, // Seamlessly connects table bottom border with summary
    marginBottom: 10,
  },
  totalsBox: {
    width: "45%",
    padding: 6,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 3,
  },
  totalLabel: {
    fontSize: 7.5,
    color: "#343333ff",
    fontWeight: "semibold"
  },
  totalValue: {
    fontSize: 8,
    fontWeight: "bold",
  },

  // Bottom Standalone Amount in Words
  bottomWordsBox: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#000",
    padding: 6,
    marginBottom: 10,
  },

  // Fixed Bottom Signature Section
  signatureSection: {
    position: "absolute",
    bottom: 65,
    left: 25,
    right: 25,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  signatureCol: {
    width: "38%",
    alignItems: "center",
  },
  signatureLine: {
    width: "100%",
    borderBottomWidth: 1,
    borderBottomColor: "#000",
    marginBottom: 4,
  },
  signatureLabel: {
    fontSize: 8.5,
    fontWeight: "bold",
    textAlign: "center",
  },
  sealImage: {
    width: 50,
    height: 50,
    marginBottom: 3,
    objectFit: "contain",
  },
  pageNumberText: {
    fontSize: 8,
    color: "#444",
    paddingBottom: 4,
  },
});

// ----------------------------------------------------------------------
// Main Component
// ----------------------------------------------------------------------
const CubixInvoicePrintPDF = ({
  invoiceData = [],
  REPORT_FOOTER_IMAGE,
  REPORT_HEADER_IMAGE,
  COMPANY_NAME,
  reportSealImage,
  reportWatermarkImage,
}) => {
  const CURRENT_USER_OBJECT = localStorage.getItem("currentUser")
    ? JSON.parse(localStorage.getItem("currentUser"))
    : [];

  const VATPERCENTAGE = CURRENT_USER_OBJECT[0]?.vatp;

  if (!invoiceData || invoiceData.length === 0) {
    return <Document />;
  }

  const firstItem = invoiceData[0];
  const isVatApplied = firstItem.deliv_site === "VAT Applied";
  const vatPercent = isVatApplied ? Number(VATPERCENTAGE || 0) : 0;
  const companyTRN =
    CURRENT_USER_OBJECT[0]?.trn || CURRENT_USER_OBJECT[0]?.TRN || "-";

  const activeCompanyName =
    COMPANY_NAME || CURRENT_USER_OBJECT[0]?.cmp_name || "COMPANY";

  // Data Filtering
  const filteredData = invoiceData.filter(
    (item) => (item.unit || item.uom || "").toUpperCase() !== "FOC"
  );
  const hasUnitColumn = filteredData.some(
    (item) => (item.unit || item.uom || "").trim() !== ""
  );

  // Line Items Mapping
  const lineItems = filteredData.map((item) => {
    const qty = item.tr_qty || 0;
    const unitPrice = item.funit_pric || 0;
    const lineTotal = qty * unitPrice;
    const lineVat = Math.round(lineTotal * vatPercent) / 100;
    const lineTotalWithVat = lineTotal + lineVat;
    return {
      code: item.code || item.tr_code || "-",
      desc: item.idesc || item.tr_desc || "-",
      uom: item.unit || item.uom || "",
      qty: qty.toString(),
      price: unitPrice.toFixed(2),
      vatPercent: vatPercent.toFixed(0),
      vatAmount: lineVat.toFixed(2),
      amount: lineTotalWithVat.toFixed(2),
    };
  });

  // Totals calculations
  const totalExclVat = filteredData.reduce(
    (sum, item) => sum + (item.funit_pric || 0) * (item.tr_qty || 0),
    0
  );
  const specialDiscount = Number(firstItem.disc_amt || firstItem.fdisc_amt || 0);
  const subTotal = totalExclVat - specialDiscount;
  const roundOffValue = Number(firstItem.e) || 0;
  const advancePercent = Number(firstItem.paid_amt || 0);

  let vatAmount = 0;
  let grandTotal = 0;
  let advanceReceived = 0;

  if (advancePercent > 0) {
    advanceReceived = subTotal * (advancePercent / 100);
    vatAmount = isVatApplied ? Math.round(advanceReceived * vatPercent) / 100 : 0;
    grandTotal = advanceReceived + vatAmount + roundOffValue;
  } else {
    vatAmount = isVatApplied ? Math.round(subTotal * vatPercent) / 100 : 0;
    grandTotal =
      Number(subTotal?.toFixed(2)) +
      Number(vatAmount?.toFixed(2)) +
      Number(roundOffValue?.toFixed(2));
  }

  const amountInWords = convertAmountToWords(grandTotal, firstItem.fc || "AED");

  const rawAddress = [firstItem.address1, firstItem.address2]
    .filter((addr) => addr && addr.trim() !== "")
    .join(", ");

  const formatCurrency = (val) =>
    Number(val || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Background Watermark */}
        {reportWatermarkImage && (
          <View style={styles.watermarkContainer} fixed>
            <Image src={reportWatermarkImage} style={styles.watermarkImage} />
          </View>
        )}

        {/* Fixed Full-Width Header Image */}
        <View style={styles.headerSpace} fixed>
          {REPORT_HEADER_IMAGE && (
            <Image src={REPORT_HEADER_IMAGE} style={styles.header_image} />
          )}
        </View>

        <View style={styles.contentWrapper}>
          {/* Main Title Block */}
          <View style={styles.titleContainer}>
            <Text style={styles.mainTitle}>
              {isVatApplied ? "Tax Invoice" : "Commercial Invoice"}
            </Text>
            {companyTRN !== "-" && (
              <Text style={styles.titleSubText}>TRN: {companyTRN}</Text>
            )}
          </View>

          {/* Customer / Invoice Details Split */}
          <View style={styles.splitInfoContainer}>
            {/* LEFT: Customer Section */}
            <View style={styles.customerBox}>
              <Text style={styles.label}>Billed To / Customer</Text>
              <Text style={[styles.value, { fontSize: 9.5, marginBottom: 4 }]}>
                {firstItem.custref || firstItem.tr_desc || "Client Name"}
              </Text>

              {rawAddress ? (
                <Text style={[styles.value, { fontWeight: "normal", fontSize: 8, color: "#242424ff" }]}>
                  {rawAddress}
                </Text>
              ) : null}

              <View style={{ marginTop: 8 }}>
                <Text style={styles.label}>Customer TRN</Text>
                <Text style={styles.value}>{firstItem.governor || "-"}</Text>
              </View>
            </View>

            {/* RIGHT: Invoice Meta Grid */}
            <View style={styles.invoiceDetailsBox}>
              <View style={styles.metaRow}>
                <View style={styles.metaLabelCell}>
                  <Text>Invoice No</Text>
                </View>
                <View style={styles.metaValueCell}>
                  <Text>{firstItem.inv_no || "-"}</Text>
                </View>
              </View>

              <View style={styles.metaRow}>
                <View style={styles.metaLabelCell}>
                  <Text>Date</Text>
                </View>
                <View style={styles.metaValueCell}>
                  <Text>
                    {firstItem.inv_date
                      ? dayjs(firstItem.inv_date).format("DD-MM-YYYY")
                      : "-"}
                  </Text>
                </View>
              </View>

              <View style={styles.metaRow}>
                <View style={styles.metaLabelCell}>
                  <Text>LPO No</Text>
                </View>
                <View style={styles.metaValueCell}>
                  <Text>{firstItem.lpo_no || "-"}</Text>
                </View>
              </View>

              <View style={styles.metaRowLast}>
                <View style={styles.metaLabelCell}>
                  <Text>Salesman</Text>
                </View>
                <View style={styles.metaValueCell}>
                  <Text>{firstItem.sale_man || "-"}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Remarks Row */}
          {firstItem.terms && (
            <View style={styles.fullWidthBox}>
              <Text style={styles.label}>Remarks / Terms</Text>
              <Text style={[styles.value, { fontWeight: "normal", fontSize: 8 }]}>
                {firstItem.terms}
              </Text>
            </View>
          )}

          {/* Full-Height Stretchable Table Container */}
          <View style={styles.tableContainer}>
            {/* Table Header */}
            <View style={styles.tableHeader}>
              <Text style={[styles.cell, styles.colCode, { fontWeight: "bold" }]}>
                Code
              </Text>
              <Text style={[styles.cell, styles.colDesc, { fontWeight: "bold" }]}>
                Description
              </Text>
              {hasUnitColumn && (
                <Text style={[styles.cell, styles.colUnit, { fontWeight: "bold" }]}>
                  Unit
                </Text>
              )}
              <Text style={[styles.cell, styles.colQty, { fontWeight: "bold" }]}>
                Qty
              </Text>
              <Text style={[styles.cellRight, styles.colPrice, { fontWeight: "bold" }]}>
                Price
              </Text>
              <Text style={[styles.cell, styles.colVatPercent, { fontWeight: "bold" }]}>
                VAT %
              </Text>
              {isVatApplied && (
                <Text style={[styles.cellRight, styles.colVatAmt, { fontWeight: "bold" }]}>
                  VAT Amt
                </Text>
              )}
              <Text style={[styles.cellRight, styles.colTotal, { fontWeight: "bold" }]}>
                Amount
              </Text>
            </View>

            {/* Table Body Container (Expands into available space) */}
            <View style={styles.tableBodyContainer}>
              {lineItems.map((item, idx) => (
                <View style={styles.tableRow} key={idx} wrap={false}>
                  <Text style={[styles.cell, styles.colCode]}>{item.code}</Text>
                  <Text style={[styles.cell, styles.colDesc]}>{item.desc}</Text>
                  {hasUnitColumn && (
                    <Text style={[styles.cell, styles.colUnit]}>{item.uom}</Text>
                  )}
                  <Text style={[styles.cell, styles.colQty]}>{item.qty}</Text>
                  <Text style={[styles.cellRight, styles.colPrice]}>{item.price}</Text>
                  <Text style={[styles.cell, styles.colVatPercent]}>
                    {item.vatPercent}%
                  </Text>
                  {isVatApplied && (
                    <Text style={[styles.cellRight, styles.colVatAmt]}>
                      {item.vatAmount}
                    </Text>
                  )}
                  <Text style={[styles.cellRight, styles.colTotal]}>
                    {item.amount}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Totals Summary */}
          <View style={styles.summaryContainer} wrap={false}>
            <View style={styles.totalsBox}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total (Excl. VAT)</Text>
                <Text style={styles.totalValue}>{formatCurrency(totalExclVat)}</Text>
              </View>

              {specialDiscount > 0 && (
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Special Discount</Text>
                  <Text style={styles.totalValue}>
                    {formatCurrency(specialDiscount)}
                  </Text>
                </View>
              )}

              {isVatApplied && (
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>VAT ({vatPercent}%)</Text>
                  <Text style={styles.totalValue}>{formatCurrency(vatAmount)}</Text>
                </View>
              )}

              {roundOffValue !== 0 && (
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Round Off</Text>
                  <Text style={styles.totalValue}>{formatCurrency(roundOffValue)}</Text>
                </View>
              )}

              <View
                style={[
                  styles.totalRow,
                  {
                    borderTopWidth: 1,
                    borderTopColor: "#000",
                    paddingTop: 3,
                    marginTop: 3,
                  },
                ]}
              >
                <Text style={[styles.totalLabel, { fontWeight: "bold", color: "#000" }]}>
                  GRAND TOTAL ({firstItem.fc || "AED"})
                </Text>
                <Text style={[styles.totalValue, { fontSize: 9.5 }]}>
                  {formatCurrency(grandTotal)}
                </Text>
              </View>
            </View>
          </View>

          {/* Standalone Amount in Words Section */}
          <View style={styles.bottomWordsBox} wrap={false}>
            <Text style={styles.label}>Amount In Words</Text>
            <Text style={[styles.value, { fontSize: 8.5 }]}>{amountInWords}</Text>
          </View>
        </View>

        {/* Fixed Bottom Signature Section */}
        <View style={styles.signatureSection} fixed>
          {/* Left: Receiver's Signature */}
          <View style={styles.signatureCol}>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureLabel}>Receiver's Signature</Text>
          </View>

          {/* Center: Page Number */}
          <Text
            style={styles.pageNumberText}
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} of ${totalPages}`
            }
          />

          {/* Right: Stamp + Company Signature Line */}
          <View style={styles.signatureCol}>
            {reportSealImage ? (
              <Image src={reportSealImage} style={styles.sealImage} />
            ) : null}
            <View style={styles.signatureLine} />
            <Text style={styles.signatureLabel}>For {activeCompanyName}</Text>
          </View>
        </View>

        {/* Fixed Full-Width Footer Image Container */}
        <View style={styles.footerContainer} fixed>
          {REPORT_FOOTER_IMAGE && (
            <Image src={REPORT_FOOTER_IMAGE} style={styles.footer_image} />
          )}
        </View>
      </Page>
    </Document>
  );
};

export default CubixInvoicePrintPDF;