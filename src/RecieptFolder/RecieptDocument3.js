import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import dayjs from "dayjs";

const styles = StyleSheet.create({
  page: {
    padding: 20,
    fontSize: 9,
  },
  title: {
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
  cell: {
    flex: 1,
    padding: 4,
  },
  amountCell: {
    flex: 1,
    padding: 4,
    textAlign: "right",
  },
  header: {
    fontWeight: "bold",
    backgroundColor: "#f0f0f0",
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
  },
});

const RecieptDocument3 = ({ receipt = [] }) => {
  const header = receipt[0] || {};

  const total = receipt.reduce(
    (sum, r) =>
      sum + (r?.type === "C" ? Number(r?.VAMT || 0) : -Number(r?.VAMT || 0)),
    0
  );

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>Receipt Voucher</Text>

        <Text>
          Voucher No: <Text>{header.TYPE_NO}</Text>
        </Text>
        <Text>
          Date: {dayjs(header.JVDATE).format("DD-MM-YYYY")}
        </Text>
        <Text>
          Received From: <Text>{header.ACCDESC}</Text>
        </Text>

        <View style={[styles.row, styles.header]}>
          <Text style={styles.cell}>Ref</Text>
          <Text style={styles.cell}>Date</Text>
          <Text style={styles.cell}>Description</Text>
          <Text style={styles.amountCell}>Amount</Text>
        </View>

        {receipt.map((r, i) => (
          <View key={i} style={styles.row}>
            <Text style={styles.cell}>{r.ref}</Text>
            <Text style={styles.cell}>
              {dayjs(r.Expr2).format("DD-MM-YYYY")}
            </Text>
            <Text style={styles.cell}>{r.entry_ref}</Text>
            <Text style={styles.amountCell}>
              {(r.type === "C" ? r.VAMT : -r.VAMT).toFixed(2)}
            </Text>
          </View>
        ))}

        <View style={[styles.row, styles.header]}>
          <Text style={styles.cell}>Total</Text>
          <Text style={styles.cell}></Text>
          <Text style={styles.cell}></Text>
          <Text style={styles.amountCell}>{total.toFixed(2)}</Text>
        </View>

        <View style={styles.footer}>
          <Text>Prepared By</Text>
          <Text>Checked By</Text>
          <Text>Approved By</Text>
          <Text>
            {dayjs().format("DD-MM-YYYY HH:mm")}
          </Text>
        </View>
      </Page>
    </Document>
  );
};

export default RecieptDocument3;
