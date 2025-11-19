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

Font.register({
  family: "Manrope",
  fonts: [
    { src: "/fonts/Manrope-Regular.ttf", fontWeight: "normal" },
    { src: "/fonts/Manrope-Bold.ttf", fontWeight: "bold" },
    { src: "/fonts/Manrope-Medium.ttf", fontWeight: 500 },
  ],
});

const styles = StyleSheet.create({
  page: { padding: 20, fontSize: 10, fontFamily: "Manrope" },
  headerSpace: { height: 80, borderBottomWidth: 1, borderBottomColor: "#ccc", marginBottom: 10 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  mainTitle: { fontSize: 14, fontWeight: "bold", marginBottom: 4 },
  title: { fontSize: 10, textAlign: "center", marginBottom: 10 },
  titleBold: { fontSize: 10, fontWeight: "bold", textAlign: "center", marginBottom: 10 },
  row: { flexDirection: "row", marginBottom: 5 },
  cell: { flex: 1, fontSize: 9, padding: 2, borderBottomWidth: 1, borderBottomColor: "#ccc" },
  amountcell: { textAlign: "right", flex: 1, fontSize: 9, padding: 2, borderBottomWidth: 1, borderBottomColor: "#ccc" },
  tableHeader: { fontWeight: "bold", backgroundColor: "#f0f0f0" },
  footer: {
    position: "absolute",
    bottom: 120,
    left: 20,
    right: 20,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  signCell: {
    borderTopWidth: 1,
    borderTopColor: "#ccc",
    marginHorizontal: 8,
    marginTop: 2,
    paddingTop: 8,
    flex: 1,
    fontSize: 9,
    textAlign: "center",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#ccc",
    paddingTop: 8,
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
  },
  dateTime: { fontSize: 9, color: "grey" },
  pageNumber: { fontSize: 9, color: "grey" },
});

const PaymentDocument = ({ pvPrintData, paymentData }) => {
  const apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
  const headerImage = apiPaths[0]?.REP_HEADER;

  const data = paymentData?.[0] || {};

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header / Logo */}
        <View style={styles.headerSpace} fixed>
          {headerImage?.includes("data:image/") && (
            <Image src={headerImage} style={{ width: 120, height: 30 }} />
          )}
        </View>

        {/* Header Title */}
        <View style={styles.headerRow}>
          <Text style={styles.mainTitle}>Payment Voucher</Text>
        </View>

        {/* Voucher Info */}
        <View style={styles.row}>
          <Text>Voucher #: {data?.TYPE_NO} {data?.DEPTNO}</Text>
          <Text>Date: {data?.JVDATE ? dayjs(data.JVDATE).format("DD-MM-YYYY") : "-"}</Text>
        </View>

        <View style={styles.row}>
          <Text>Paid To: {data?.ACCDESC}</Text>
        </View>
        <View style={styles.row}>
          <Text>Account No: {data?.CUST_ACC}</Text>
          <Text>Amount: AED {Number(data?.AMOUNT || 0).toFixed(2)}</Text>
        </View>
        <View style={styles.row}>
          <Text>Cheque No: {data?.chqno}</Text>
          <Text>Cheque Date: {data?.chqdate ? dayjs(data.chqdate).format("DD-MM-YYYY") : "-"}</Text>
          <Text>Issued Bank: {data?.Expr1}</Text>
        </View>

        {/* Table */}
        <View style={[styles.row, { borderBottomWidth: 1, borderTopWidth: 1 }]}>
          <Text style={[styles.cell, styles.tableHeader]}>Inv Ref.</Text>
          <Text style={[styles.cell, styles.tableHeader]}>Inv Date</Text>
          <Text style={[styles.cell, styles.tableHeader]}>Description</Text>
          <Text style={[styles.amountcell, styles.tableHeader]}>Allocated Amt</Text>
        </View>
        {paymentData?.map((inv, idx) => (
          <View style={styles.row} key={idx}>
            <Text style={styles.cell}>{inv.ref}</Text>
            <Text style={styles.cell}>
              {inv.Expr2 ? dayjs(inv.Expr2).format("DD-MMM-YYYY") : "-"}
            </Text>
            <Text style={styles.cell}>{inv?.entry_ref}</Text>
            <Text style={styles.amountcell}>
              {inv?.type === "D" ? Number(inv?.VAMT).toFixed(2) : 0}
            </Text>
          </View>
        ))}

        {/* Signatures */}
        <View style={styles.footer}>
          <Text style={styles.signCell}>Prepared By</Text>
          <Text style={styles.signCell}>Verified By</Text>
          <Text style={styles.signCell}>Approved By</Text>
          <Text style={styles.signCell}>Received By</Text>
        </View>

        {/* Footer Info */}
        <View style={styles.footerRow} fixed>
          <Text style={styles.dateTime}>{dayjs().format("MMM D, YYYY  h:mm A")}</Text>
          <Text
            style={styles.pageNumber}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
};

export default PaymentDocument;
