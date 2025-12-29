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

Font.register({
  family: "Manrope",
  fonts: [
    { src: "/fonts/Manrope-Regular.ttf" },
    { src: "/fonts/Manrope-Bold.ttf", fontWeight: "bold" },
  ],
});

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 10,
    fontFamily: "Manrope",
  },
  title: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },
  section: {
    marginBottom: 12,
  },
  label: {
    fontSize: 9,
    color: "grey",
  },
  value: {
    fontSize: 11,
    fontWeight: "bold",
  },
  row: {
    flexDirection: "row",
    borderBottom: "1px solid #eee",
    paddingVertical: 6,
  },
  col1: { flex: 2 },
  col2: { flex: 1, textAlign: "right" },
  totalRow: {
    flexDirection: "row",
    borderTop: "2px solid #000",
    marginTop: 10,
    paddingTop: 8,
  },
  totalText: {
    fontSize: 11,
    fontWeight: "bold",
  },
});

const StatementAgeingDocument = ({ statementDataFromAPI }) => {

    console.log('Data in ageing document:',statementDataFromAPI)
    const data = statementDataFromAPI[0 ]
      let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : "-";
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.headerSpace} fixed>
          {apiPaths_from_local_storage[0].REP_HEADER.includes("data:image/") ? (
            <Image
              src={apiPaths_from_local_storage[0].REP_HEADER}
              style={styles.header_image}
            />
          ) : null}
        </View>
        {/* Title */}
        <Text style={styles.title}>Statement Ageing</Text>

        {/* Account Info */}
        <View style={styles.section}>
          <Text style={styles.label}>Account Code</Text>
          <Text style={styles.value}>{data?.ACCOUNT}</Text>

          <Text style={[styles.label, { marginTop: 6 }]}>Account Name</Text>
          <Text style={styles.value}>{data?.NAME}</Text>
        </View>

        {/* Aging Table */}
        <View style={styles.section}>
          {[
            ["(P1)", data?.P1],
            ["(P2)", data?.P2],
            ["(P3)", data?.P3],
            ["(P4)", data?.P4],
            ["(P5)", data?.P5],
            ["(P6)", data?.P6],
          ].map(([label, value], idx) => (
            <View key={idx} style={styles.row}>
              <Text style={styles.col1}>{label}</Text>
              <Text style={styles.col2}>{Number(value).toFixed(2)}</Text>
            </View>
          ))}
        </View>

        {/* Total */}
        <View style={styles.totalRow}>
          <Text style={[styles.col1, styles.totalText]}>Total</Text>
          <Text style={[styles.col2, styles.totalText]}>
            {Number(data?.AMOUNT).toFixed(2)}
          </Text>
        </View>
      </Page>
    </Document>
  );
};

export default StatementAgeingDocument;
