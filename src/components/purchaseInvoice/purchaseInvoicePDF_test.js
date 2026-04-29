import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
  pdf,
} from "@react-pdf/renderer";

// ─── Register a clean modern font ────────────────────────────────────────────
Font.register({
  family: "Inter",
  fonts: [
    {
      src: "https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiJ-Ek-_EeA.woff",
      fontWeight: 400,
    },
    {
      src: "https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuGKYAZ9hiJ-Ek-_EeA.woff",
      fontWeight: 600,
    },
    {
      src: "https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuFuYAZ9hiJ-Ek-_EeA.woff",
      fontWeight: 700,
    },
  ],
});

// ─── Helpers ──────────────────────────────────────────────────────────────────
const toTitleCase = (str = "") =>
  str.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

const fmt2 = (n) =>
  Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2 });

const fmt3 = (n) => Number(n || 0).toFixed(3);

// ─── Styles ───────────────────────────────────────────────────────────────────
const BORDER = "0.5pt solid #000000";
const COL_BORDER = "0.5pt solid #000000"; // column separator
const FONT = "Inter";

const styles = StyleSheet.create({
  page: {
    fontFamily: FONT,
    fontSize: 8,
    color: "#000000",
    paddingTop: 20,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },

  // ── Title ──
  title: {
    fontSize: 13,
    fontWeight: 700,
    textAlign: "center",
    marginBottom: 8,
  },

  // ── Two-column header block ──
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  headerLeft: { flex: 1, paddingRight: 10 },
  headerRight: { width: 175 },

  supplierName: { fontSize: 9, fontWeight: 700, marginBottom: 3 },

  infoRow: {
    flexDirection: "row",
    marginBottom: 2,
  },
  infoLabel: { width: 52, fontWeight: 600, fontSize: 8 },
  infoColon: { width: 8, fontSize: 8 },
  infoValue: { flex: 1, fontSize: 8 },

  // ── Purchase type ──
  purchRow: {
    flexDirection: "row",
    marginBottom: 5,
    fontSize: 8.5,
  },
  purchLabel: { fontWeight: 400 },
  purchValue: { fontWeight: 700, marginLeft: 4 },

  // ── Amount summary box ──
  amountBox: {
    border: BORDER,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 3,
    paddingHorizontal: 4,
    marginBottom: 4,
    fontSize: 7.5,
  },
  amountCol: { flex: 1 },
  amountColRight: { fontWeight: 700, textAlign: "right" },

  // ── Words ──
  wordsText: {
    fontSize: 7.5,
    color: "#222222",
    marginBottom: 2,
  },

  // ── Section heading ──
  sectionHeading: {
    fontSize: 8.5,
    fontWeight: 700,
    marginTop: 8,
    marginBottom: 2,
  },

  // ── Table ──
  table: {
    border: BORDER,
    marginTop: 4,
  },
  tableHeader: {
    flexDirection: "row",
    borderBottom: BORDER,
    backgroundColor: "#ffffff",
  },
  tableRow: {
    flexDirection: "row",
  },
  // Header cells
  th: {
    fontSize: 7,
    fontWeight: 700,
    paddingVertical: 3,
    paddingHorizontal: 3,
    textAlign: "center",
    borderRight: COL_BORDER,
  },
  thLast: {
    fontSize: 7,
    fontWeight: 700,
    paddingVertical: 3,
    paddingHorizontal: 3,
    textAlign: "center",
  },
  // Body cells
  td: {
    fontSize: 7,
    paddingVertical: 4, // ← more vertical padding = more line height
    paddingHorizontal: 3,
    borderRight: COL_BORDER,
  },
  tdLast: {
    fontSize: 7,
    paddingVertical: 4,
    paddingHorizontal: 3,
  },

  // ── Net total section ──
  totalsRow: {
    flexDirection: "row",
    marginTop: 8,
  },
  wordsBox: {
    flex: 0.58,
    border: BORDER,
    padding: 5,
    fontSize: 7.5,
    marginRight: 8,
    justifyContent: "center",
  },
  summaryBlock: {
    flex: 0.42,
    justifyContent: "flex-start",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottom: "0.5pt solid #cccccc",
    paddingVertical: 3,
  },
  summaryLabel: { fontSize: 8 },
  summaryValue: { fontSize: 8, textAlign: "right" },
  summaryBold: { fontWeight: 700 },

  // ── Signatures ──
  sigSection: {
    marginTop: 36, // ← pushed down
    flexDirection: "row",
    justifyContent: "space-between",
  },
  sigBlock: { alignItems: "center" },
  sigLine: {
    borderTop: "0.5pt solid #000000",
    width: 80,
    marginBottom: 4,
  },
  sigLabel: { fontSize: 8.5 },
});

// ─── Column definitions ───────────────────────────────────────────────────────
const COLUMNS = [
  { key: "sino", header: "SI", width: "5%", align: "center" },
  { key: "code", header: "CODE", width: "10%", align: "left" },
  { key: "desc", header: "DESCRIPTION", width: "28%", align: "left" },
  { key: "qty", header: "QTY", width: "7%", align: "center" },
  { key: "rate", header: "RATE", width: "9%", align: "right" },
  { key: "aed", header: "AED", width: "9%", align: "right" },
  { key: "oc", header: "O.C", width: "8%", align: "right" },
  { key: "lcost", header: "LCOST", width: "9%", align: "right" },
  { key: "totalcost", header: "TOTAL COST", width: "15%", align: "right" },
];

const OC_COLUMNS = [
  { key: "account", header: "ACCOUNT", width: "18%", align: "left" },
  { key: "desc", header: "ACCOUNT DESCRIPTION", width: "35%", align: "left" },
  { key: "details", header: "DETAILS", width: "30%", align: "left" },
  { key: "amount", header: "AMOUNT", width: "17%", align: "right" },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

const InfoRow = ({ label, value }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoColon}>:</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

const TableCell = ({ col, value, isLast }) => {
  const isHeader = false;
  const cellStyle = isLast
    ? { ...styles.tdLast, width: col.width, textAlign: col.align }
    : { ...styles.td, width: col.width, textAlign: col.align };
  return <Text style={cellStyle}>{value}</Text>;
};

const HeaderCell = ({ col, isLast }) => {
  const cellStyle = isLast
    ? { ...styles.thLast, width: col.width, textAlign: col.align }
    : { ...styles.th, width: col.width, textAlign: col.align };
  return <Text style={cellStyle}>{col.header}</Text>;
};

// ─── Main Document Component ──────────────────────────────────────────────────
const PurchaseInvoiceDocument = ({
  data,
  otherCosts = [],
  convertAmountToWords,
}) => {
  if (!data || data.length === 0) return null;
  const firstItem = data[0];

  const fcAmount = Number(firstItem.amount || 0);
  const fcRate = Number(firstItem.rate || 1);
  const totalAED = fcAmount * fcRate;
  const totalOtherCost = otherCosts.reduce(
    (sum, c) =>
      sum + Number(c.amount || c.curamount || 0) * Number(c.rate || 1),
    0,
  );

  // Build table rows
  const tableRows = data.map((item, idx) => {
    const qty = Number(item.qty || item.tr_qty2 || 0);
    const rate = Number(item.funit_pric || item.rate || 0);
    const aed = rate * fcRate;
    const lineOtherCost = Number(item.POTHERCOST || 0);
    const ocPerUnit = qty > 0 ? lineOtherCost / qty : 0;
    const landedCost = aed + ocPerUnit;
    const totalLineCost = qty * landedCost;

    return {
      sino: String(idx + 1),
      code: item.code || "",
      desc: item.idesc || item.itemdesc || "",
      qty: String(qty),
      rate: rate.toFixed(2),
      aed: aed.toFixed(2),
      oc: fmt3(ocPerUnit),
      lcost: fmt3(landedCost),
      totalcost: fmt2(totalLineCost),
      _raw: totalLineCost,
    };
  });

  const totalCostSum = tableRows.reduce((s, r) => s + r._raw, 0);
  const discount = Number(firstItem.discount || 0);
  const vatAmount = Number(firstItem.vat_amount || 0);
  const netTotal = totalCostSum - discount + vatAmount;

  const fcWords = toTitleCase(
    convertAmountToWords(fcAmount, firstItem.fc || "USD"),
  );
  const aedWords = toTitleCase(convertAmountToWords(totalAED, "AED"));
  const netWords = toTitleCase(
    convertAmountToWords(netTotal, otherCosts[0]?.fc || "AED"),
  );

  const expenseRows = otherCosts.map((cost) => ({
    account: cost.account || "",
    desc: cost.costc || "STOCK",
    details: cost.ref || cost.ttref || "-",
    amount: fmt2(
      Number(cost.amount || cost.curamount || 0) * Number(cost.rate || 1),
    ),
  }));

  const summary = [
    { label: "TOTAL", value: fmt2(totalCostSum), bold: false },
    { label: "DISCOUNT", value: fmt2(discount), bold: false },
    { label: "VAT AMOUNT", value: fmt2(vatAmount), bold: false },
    { label: "NET TOTAL", value: fmt2(netTotal), bold: true },
  ];

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* ── Title ── */}
        <Text style={styles.title}>PURCHASE INVOICE</Text>

        {/* ── Header: Supplier + Info ── */}
        <View style={styles.headerRow}>
          {/* Left: supplier name + purchase type */}
          <View style={styles.headerLeft}>
            <Text style={styles.supplierName}>{firstItem.accdesc || ""}</Text>
          </View>

          {/* Right: key-value info */}
          <View style={styles.headerRight}>
            <InfoRow label="PINV NO" value={firstItem.inv_no || ""} />
            <InfoRow label="P.ORD NO" value={firstItem.pord_no || "0"} />
            <InfoRow
              label="DATE"
              value={
                firstItem.date
                  ? new Date(firstItem.date).toLocaleDateString("en-GB")
                  : ""
              }
            />
            <InfoRow label="INV NO" value={firstItem.inv || ""} />
            <InfoRow label="DOC REF" value={firstItem.docref || ""} />
          </View>
        </View>

        {/* ── Purchase Type ── */}
        <View style={styles.purchRow}>
          <Text style={styles.purchLabel}>PURCH. TYPE:</Text>
          <Text style={styles.purchValue}>
            {firstItem.local === "I" ? "IMPORT" : "LOCAL"}
          </Text>
        </View>

        {/* ── Amount Summary ── */}
        <View style={styles.amountBox}>
          <Text style={styles.amountCol}>
            AMOUNT : {firstItem.fc || "AED"} {fmt2(fcAmount)}
          </Text>
          <Text style={styles.amountCol}>FC RATE : {fcRate.toFixed(3)}</Text>
          <Text style={styles.amountCol}>
            OTHER COST : {fmt2(totalOtherCost)}
          </Text>
          <Text style={[styles.amountCol, styles.amountColRight]}>
            AMOUNT AED: {fmt2(totalAED)}
          </Text>
        </View>

        {/* ── Amount in Words ── */}
        <Text style={styles.wordsText}>
          {firstItem.fc || "USD"}: {fcWords}
        </Text>
        <Text style={[styles.wordsText, { marginBottom: 6 }]}>
          AED: {aedWords}
        </Text>

        {/* ── Items Table ── */}
        <View style={styles.table}>
          {/* Header row */}
          <View style={styles.tableHeader}>
            {COLUMNS.map((col, i) => (
              <HeaderCell
                key={col.key}
                col={col}
                isLast={i === COLUMNS.length - 1}
              />
            ))}
          </View>

          {/* Body rows */}
          {tableRows.map((row, rowIdx) => (
            <View key={rowIdx} style={styles.tableRow}>
              {COLUMNS.map((col, i) => (
                <TableCell
                  key={col.key}
                  col={col}
                  value={row[col.key]}
                  isLast={i === COLUMNS.length - 1}
                />
              ))}
            </View>
          ))}
        </View>

        {/* ── Other Cost Information ── */}
        <Text style={styles.sectionHeading}>OTHER COST INFORMATION</Text>
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            {OC_COLUMNS.map((col, i) => (
              <HeaderCell
                key={col.key}
                col={col}
                isLast={i === OC_COLUMNS.length - 1}
              />
            ))}
          </View>
          {expenseRows.map((row, rowIdx) => (
            <View key={rowIdx} style={styles.tableRow}>
              {OC_COLUMNS.map((col, i) => (
                <TableCell
                  key={col.key}
                  col={col}
                  value={row[col.key]}
                  isLast={i === OC_COLUMNS.length - 1}
                />
              ))}
            </View>
          ))}
        </View>

        {/* ── Totals ── */}
        <View style={styles.totalsRow}>
          {/* Words box */}
          <View style={styles.wordsBox}>
            <Text>{netWords}</Text>
          </View>

          {/* Summary */}
          <View style={styles.summaryBlock}>
            {summary.map((item) => (
              <View key={item.label} style={styles.summaryRow}>
                <Text
                  style={[styles.summaryLabel, item.bold && styles.summaryBold]}
                >
                  {item.label}
                </Text>
                <Text
                  style={[styles.summaryValue, item.bold && styles.summaryBold]}
                >
                  {item.value}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Signatures ── */}
        <View style={styles.sigSection}>
          <View style={styles.sigBlock}>
            <View style={styles.sigLine} />
            <Text style={styles.sigLabel}>Prepared By</Text>
          </View>
          <View style={styles.sigBlock}>
            <View style={styles.sigLine} />
            <Text style={styles.sigLabel}>Verified By</Text>
          </View>
          <View style={styles.sigBlock}>
            <View style={styles.sigLine} />
            <Text style={styles.sigLabel}>Approved By</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
};
export default PurchaseInvoiceDocument;
