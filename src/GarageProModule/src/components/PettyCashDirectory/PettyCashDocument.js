import React, { useEffect, useState } from "react";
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
  page: {
    paddingTop: 10,
    paddingBottom: 30,
    paddingHorizontal: 20,
    fontSize: 10,
    fontFamily: "Manrope",
  },
  // headerSpace: { height: 80, borderBottomWidth: 1, borderBottomColor: "#ccc", marginBottom: 10 },
  headerSpace: { marginBottom: 4 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  headerColumn: {
    flexDirection: "column",
    justifyContent: "center",
    marginBottom: 12,
    gap: 4,
  },
  mainTitle: { fontSize: 14, fontWeight: "bold", marginBottom: 4 },
  title: { fontSize: 10, marginBottom: 5 },
  righttitle: {
    fontSize: 10,
    marginBottom: 2,
    marginTop: 6,
    textAlign: "right",
  },
  titleBold: { fontSize: 10, fontWeight: "bold" },
  row: { flexDirection: "row", marginBottom: 8 },
  cell: {
    flex: 1,
    fontSize: 9,
    padding: 1,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
  descriptioncell: {
    flex: 1,
    fontSize: 9,
    padding: 2,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    width: "90%",
  },
  amountcell: {
    flex: 1,
    fontSize: 9,
    textAlign: "right",
    padding: 2,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
  tableHeader: { fontWeight: "bold", backgroundColor: "#f0f0f0" },
  footer: {
    position: "absolute",
    bottom: 60,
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
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
  },
  pageNumber: { fontSize: 9, color: "grey" },
  dateTime: { fontSize: 9, color: "grey" },
});

const PettyCashDocument = ({ printPCNo, pcPrintDataFromAPI, sumOfAmounts }) => {
  const [headerData, setHeaderData] = useState(null);
  const [invoiceList, setInvoiceList] = useState([]);

  useEffect(() => {
    if (pcPrintDataFromAPI?.length > 0) {
      // Assuming first item is header, rest are line items
      setHeaderData(pcPrintDataFromAPI[0]);
      setInvoiceList(pcPrintDataFromAPI);
    }
  }, []);

  if (!headerData) return null;

  const {
    TYPE_NO,
    DEPTNO,
    JVDATE,
    ACCDESC,
    CUST_ACC,
    AMOUNT,
    chqno,
    chqdate,
    Expr1,
    pdc_acc,
  } = headerData;

  console.log("headerData:", headerData);

  const apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.headerSpace} fixed>
          {apiPaths[0]?.REP_HEADER?.includes("data:image/") && (
            <Image src={apiPaths[0].REP_HEADER} />
          )}
        </View>

        <View style={styles.headerRow}>
          <Text style={styles.mainTitle}>Petty Cash Voucher</Text>
        </View>
        <View style={styles.headerRow}>
          <Text style={styles.title}>
            {" "}
            Voucher: <Text style={styles.titleBold}>{TYPE_NO}</Text>
          </Text>
          <Text style={styles.title}>
            Dept: <Text style={styles.titleBold}>{DEPTNO}</Text>
          </Text>
        </View>

        <View style={styles.headerRow}>
          <Text style={styles.title}>
            Date:{" "}
            <Text style={styles.titleBold}>
              {dayjs(JVDATE).format("DD-MM-YYYY")}
            </Text>
          </Text>

          <Text style={styles.title}>
            Amount : Paid To:{" "}
            <Text style={styles.titleBold}>{Number(AMOUNT).toFixed(2)}</Text>
          </Text>
        </View>

        <View style={styles.headerRow}>
          <Text style={styles.title}>
            Account No: <Text style={styles.titleBold}>{CUST_ACC}</Text>
          </Text>
          <Text style={styles.title}>
            Account Desc: <Text style={styles.titleBold}>{ACCDESC}</Text>
          </Text>
        </View>
        {/* 
        <View style={styles.headerRow}>
          <Text style={styles.title}>
            Cheque No: <Text style={styles.titleBold}>{chqno}</Text>
          </Text>
          <Text style={styles.title}>
            Cheque Date:{" "}
            <Text style={styles.titleBold}>
              {dayjs(chqdate).format("DD-MM-YYYY")}
            </Text>
          </Text>
        </View> */}
        {/* <View style={styles.headerRow}>
          <Text style={styles.title}>
            Bank: <Text style={styles.titleBold}>{Expr1}</Text>
          </Text>
          <Text style={styles.title}>
            Details: <Text style={styles.titleBold}>{pdc_acc || "CASH"}</Text>
          </Text>
        </View> */}

        {/* Table Header */}
        <View
          style={[
            styles.row,
            { borderTopWidth: 1, borderBottomWidth: 1, marginTop: 10 },
          ]}
        >
          <Text style={[styles.cell, styles.tableHeader]}>Inv Ref</Text>
          <Text style={[styles.cell, styles.tableHeader]}>Inv Date</Text>
          <Text style={[styles.cell, styles.tableHeader]}>Description</Text>
          <Text style={[styles.amountcell, styles.tableHeader]}>
            Allocated Amt
          </Text>
        </View>

        {/* Table Rows */}
        {invoiceList.map((inv, idx) => (
          <View style={styles.row} key={idx}>
            <Text style={styles.cell}>{inv.ref}</Text>
            <Text style={styles.cell}>
              {dayjs(inv.JVDATE).format("DD-MM-YYYY")}
            </Text>
            <Text style={styles.descriptioncell}>{inv.entry_ref}</Text>
            <Text style={styles.amountcell}>
              {inv.type === "D" ? Number(inv.VAMT).toFixed(2) : "0.00"}
            </Text>
          </View>
        ))}
        <View>
          <Text style={styles.righttitle}>
            Total:{" "}
            <Text style={styles.titleBold}>{sumOfAmounts?.toFixed(2)}</Text>
          </Text>
        </View>

        {/* Signatures */}
        {/* <View style={styles.footer}>
          <Text style={styles.signCell}>Prepared By</Text>
          <Text style={styles.signCell}>Verified By</Text>
          <Text style={styles.signCell}>Approved By</Text>
          <Text style={styles.signCell}>Received By</Text>
        </View> */}

        {/* Footer */}
        <View style={styles.footerRow} fixed>
          <Text style={styles.dateTime}>
            {dayjs().format("MMM D, YYYY  h:mm A")}
          </Text>
          <Text
            style={styles.pageNumber}
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} of ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
};

export default PettyCashDocument;
