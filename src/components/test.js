import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
  Image,
  PDFViewer,
} from "@react-pdf/renderer";
import dayjs from "dayjs";

// Font registration (Amiri for Arabic support)
Font.register({
  family: "Amiri",
  fonts: [
    {
      src: "https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Amiri/Amiri-Regular.ttf",
      fontWeight: "normal",
    },
    {
      src: "https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Amiri/Amiri-Bold.ttf",
      fontWeight: "bold",
    },
  ],
});

const styles = StyleSheet.create({
  page: {
    paddingTop: 10,
    paddingBottom: 80,
    paddingHorizontal: 30,
    fontFamily: "Amiri",
    fontSize: 9,
    color: "#000",
  },
  headerSpace: {
    width: "100%",
    height: 80,
    marginBottom: 10,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  footerSpace: {
    position: "absolute",
    bottom: 10,
    left: 0,
    right: 0,
    height: 60,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  img_fluid: {
    width: "95%",
    height: "100%",
    objectFit: "contain",
  },
  topMeta: {
    flexDirection: "column",
    alignItems: "flex-end",
    marginBottom: 5,
    fontSize: 8,
  },
  titleBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    border: 1,
    padding: 4,
    backgroundColor: "#fff",
  },
  titleText: { fontSize: 13, fontWeight: "bold" },
  gridRow: {
    flexDirection: "row",
    borderLeft: 1,
    borderRight: 1,
    borderBottom: 1,
  },
  gridCol: { flex: 1, padding: 4, borderRight: 1 },
  gridColLast: { flex: 1, padding: 4 },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  labelEn: { fontSize: 7, fontWeight: "bold" },
  labelAr: { fontSize: 8, fontWeight: "bold" },
  value: { fontSize: 9, fontWeight: "normal" },
  table: { marginTop: 15, border: 1 },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f2f2f2",
    borderBottom: 1,
    fontWeight: "bold",
    textAlign: "center",
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: 1,
    minHeight: 22,
    alignItems: "center",
  },
  tableCell: { padding: 4, borderRight: 1, textAlign: "center", fontSize: 8 },
  summaryContainer: { marginTop: 10, border: 1 },
  summaryRow: { flexDirection: "row", borderBottom: 1 },
  summaryLabelEn: { flex: 1, padding: 4, borderRight: 1, fontWeight: "bold" },
  summaryValue: { flex: 1, padding: 4, borderRight: 1, textAlign: "center" },
  summaryLabelAr: {
    flex: 1,
    padding: 4,
    textAlign: "right",
    fontWeight: "bold",
  },
  signatureRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 30,
  },
  signBox: {
    width: "40%",
    borderTop: 1,
    paddingTop: 4,
    textAlign: "center",
    fontSize: 8,
  },
});

// --- DUMMY DATA ---
const dummyInvoiceData = [
  {
    VAT_NO: "311580444700003",
    CONTACT: "0112253565",
    INV_NO: "INV/2025/00048",
    CUST_NAME: "SUNRISE OASIS LIGHTING LLC",
    DATE: "2025-10-07",
    ADDRESS:
      "WARE HOUSE NO 13AL, KAHRMAN 4 STREET, AL QUOZ IND AREA 4, DUBAI, UAE",
    DESCRIPTION: "TRIDONIC LC 65W 200-350 210V FLEXCC IP 87500995",
    QTY: "10",
    PRICE: "51.75",
    TOTAL_LINE: "517.50",
    SUBTOTAL: "517.50",
    VAT_AMOUNT: "0.00",
    GRAND_TOTAL: "517.50",
    AMT_WORDS: "Five Hundred And Seventeen Rial and Fifty only",
    COMPANY_NAME: "SHUROOQ AL WAHHA TRADING CO.",
  },
];

const TaxInvoiceDocument = () => {
  // Logic to get images from localStorage
  const apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
  const headerImage = apiPaths[0]?.REP_HEADER;
  const footerImage = apiPaths[0]?.REP_FOOTER;

  const data = dummyInvoiceData[0];
  const items = dummyInvoiceData;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* --- HEADER IMAGE --- */}
        <View style={styles.headerSpace} fixed>
          {headerImage && <Image src={headerImage} style={styles.img_fluid} />}
        </View>

        {/* --- TOP META --- */}
        <View style={styles.topMeta}>
          <Text>VAT NO : {data.VAT_NO}</Text>
          <Text>CONTACT NO : {data.CONTACT}</Text>
        </View>

        {/* --- TITLE --- */}
        <View style={styles.titleBar}>
          <Text style={styles.titleText}>TAX INVOICE</Text>
          <Text style={styles.titleText}>فاتورة ضريبية</Text>
        </View>

        {/* --- INFO GRID --- */}
        <View style={styles.gridRow}>
          <View style={styles.gridCol}>
            <View style={styles.labelRow}>
              <Text style={styles.labelEn}>INVOICE NO</Text>
              <Text style={styles.labelAr}>رقم الفاتورة</Text>
            </View>
            <Text style={styles.value}>{data.INV_NO}</Text>
          </View>
          <View style={styles.gridColLast}>
            <View style={styles.labelRow}>
              <Text style={styles.labelEn}>CUSTOMER</Text>
              <Text style={styles.labelAr}>عميل</Text>
            </View>
            <Text style={styles.value}>{data.CUST_NAME}</Text>
          </View>
        </View>

        <View style={styles.gridRow}>
          <View style={styles.gridCol}>
            <View style={styles.labelRow}>
              <Text style={styles.labelEn}>DATE</Text>
              <Text style={styles.labelAr}>تاريخ الفاتورة</Text>
            </View>
            <Text style={styles.value}>
              {dayjs(data.DATE).format("DD-MM-YYYY")}
            </Text>
          </View>
          <View style={styles.gridColLast}>
            <View style={styles.labelRow}>
              <Text style={styles.labelEn}>ADDRESS</Text>
              <Text style={styles.labelAr}>عنوان</Text>
            </View>
            <Text style={[styles.value, { fontSize: 7 }]}>{data.ADDRESS}</Text>
          </View>
        </View>

        {/* --- TABLE --- */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableCell, { width: "10%" }]}>S.NO / رقم</Text>
            <Text style={[styles.tableCell, { width: "45%" }]}>
              DESCRIPTION / وصف
            </Text>
            <Text style={[styles.tableCell, { width: "10%" }]}>QTY / كمية</Text>
            <Text style={[styles.tableCell, { width: "15%" }]}>
              PRICE / سعر
            </Text>
            <Text style={[styles.tableCell, { width: "20%", borderRight: 0 }]}>
              TOTAL / مبلغ
            </Text>
          </View>

          {items.map((item, index) => (
            <View style={styles.tableRow} key={index}>
              <Text style={[styles.tableCell, { width: "10%" }]}>
                {index + 1}
              </Text>
              <Text
                style={[styles.tableCell, { width: "45%", textAlign: "left" }]}
              >
                {item.DESCRIPTION}
              </Text>
              <Text style={[styles.tableCell, { width: "10%" }]}>
                {item.QTY}
              </Text>
              <Text style={[styles.tableCell, { width: "15%" }]}>
                {item.PRICE}
              </Text>
              <Text
                style={[styles.tableCell, { width: "20%", borderRight: 0 }]}
              >
                {item.TOTAL_LINE} SAR
              </Text>
            </View>
          ))}
        </View>

        {/* --- SUMMARY --- */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabelEn}>Subtotal</Text>
            <Text style={styles.summaryValue}>{data.SUBTOTAL} SAR</Text>
            <Text style={styles.summaryLabelAr}>الاجمالي الفرعي</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabelEn}>VAT (0%)</Text>
            <Text style={styles.summaryValue}>{data.VAT_AMOUNT} SAR</Text>
            <Text style={styles.summaryLabelAr}>قيمة الضريبة</Text>
          </View>
          <View
            style={[
              styles.summaryRow,
              { borderBottom: 0, backgroundColor: "#f9f9f9" },
            ]}
          >
            <Text style={[styles.summaryLabelEn, { fontSize: 10 }]}>
              Grand Total
            </Text>
            <Text
              style={[
                styles.summaryValue,
                { fontSize: 10, fontWeight: "bold" },
              ]}
            >
              {data.GRAND_TOTAL} SAR
            </Text>
            <Text style={[styles.summaryLabelAr, { fontSize: 10 }]}>
              المجموع الكلي
            </Text>
          </View>
        </View>

        <Text style={{ marginTop: 10, fontSize: 8 }}>
          Amount Chargeable (in words): SAR {data.AMT_WORDS}
        </Text>

        {/* --- SIGNATURES --- */}
        <View style={styles.signatureRow}>
          <Text style={styles.signBox}>Received By</Text>
          <View
            style={{
              width: "40%",
              borderTop: 1,
              paddingTop: 4,
              textAlign: "center",
            }}
          >
            <Text style={{ fontSize: 8, fontWeight: "bold" }}>
              For {data.COMPANY_NAME}
            </Text>
            <Text style={{ fontSize: 7, marginTop: 15 }}>
              (Authorised Signature)
            </Text>
          </View>
        </View>

        {/* --- FOOTER IMAGE --- */}
        <View style={styles.footerSpace} fixed>
          {footerImage && <Image src={footerImage} style={styles.img_fluid} />}
        </View>
      </Page>
    </Document>
  );
};

// Wrapper to view in browser
const InvoicePreview = () => (
  <PDFViewer style={{ width: "100%", height: "100vh" }}>
    <TaxInvoiceDocument />
  </PDFViewer>
);

export default InvoicePreview;

