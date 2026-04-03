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
    { src: "/fonts/Manrope-Regular.ttf" },
    { src: "/fonts/Manrope-Bold.ttf", fontWeight: "bold" },
  ],
});

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 10,
    fontFamily: "Manrope",
    paddingBottom: 60,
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
  table: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#000",
    marginTop: 10,
  },

  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f2f2f2",
    borderBottomWidth: 1,
    borderColor: "#000",
  },

  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#000",
  },

  thName: {
    width: 140,
    // flex: 1,
    padding: 5,
    fontSize: 9,
    fontWeight: "bold",
  },
  th: {
    flex: 1,
    padding: 5,
    fontSize: 9,
    fontWeight: "bold",
  },

  tdName: {
    width: 140,
    padding: 5,
    fontSize: 9,
  },
  td: {
    flex: 1,
    padding: 5,
    fontSize: 9,
     textAlign: "right", 
  },
  tdTotalAmount: {
    marginTop:16,
    marginRight:12,
    flex: 1,
    padding: 5,
    fontSize: 9,
     textAlign: "right", 
  },

  tdRight: {
    flex: 1,
    padding: 5,
    fontSize: 9,
    textAlign: "right",
  },
  footerRow: {
    position: "absolute",
    bottom: 20,
    left: 40,
    right: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#ccc",
    paddingTop: 6,
  },
  footer: {
    fontSize: 9,
    color: "grey",
  },
  pageNumber: {
    fontSize: 9,
    color: "grey",
  },
});

const StatementAgeingDocument = ({
  statementDataFromAPI,
  todayDate,
  totalAmount,
  totalP1,
  totalP2,
  totalP3,
  totalP4,
  totalP5,
  totalP6,
}) => {
  console.log("Data in ageing document:", statementDataFromAPI);
  console.log("Data in ageing document todayDate:", todayDate);
  const data = Array.isArray(statementDataFromAPI) ? statementDataFromAPI : [];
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
        <Text style={styles.title}>Ageing Statement</Text>

        {/* Account Info */}
        {todayDate && (
          <View style={styles.section}>
            <Text style={styles.label}>Ageing Statement As on</Text>
            <Text style={styles.value}>{todayDate}</Text>

            {/* <Text style={styles.label}>Account Code</Text>
          <Text style={styles.value}>{data?.ACCOUNT}</Text>

          <Text style={[styles.label, { marginTop: 6 }]}>Account Name</Text>
          <Text style={styles.value}>{data?.NAME}</Text> */}
          </View>
        )}

        {/* Aging Table */}
        {/* <View style={styles.section}>
          {[
            ["0-30", data?.P1],
            ["31-60", data?.P2],
            ["61-90", data?.P3],
            ["91-120", data?.P4],
            ["121-150", data?.P5],
            ["150>", data?.P6],
          ].map(([label, value], idx) => (
            <View key={idx} style={styles.row}>
              <Text style={styles.col1}>{label}</Text>
              <Text style={styles.col2}>{Number(value).toFixed(2)}</Text>
            </View>
          ))}
        </View> */}

        <View style={styles.table}>
          {/* Header */}
          <View style={styles.tableHeader}>
            <Text style={styles.th}>Account</Text>
            <Text style={styles.thName}>Name</Text>
            <Text style={styles.th}>0-30</Text>
            <Text style={styles.th}>31-60</Text>
            <Text style={styles.th}>61-90</Text>
            <Text style={styles.th}>91-120</Text>
            <Text style={styles.th}>121-150</Text>
            <Text style={styles.th}>{"150 >"}</Text>
            <Text style={styles.th}>Amount</Text>
          </View>

          {/* Rows */}
          {data?.map((item, index) => (
            <View key={index} style={styles.tableRow}>
              <Text style={styles.td}>{item?.ACCOUNT}</Text>
              <Text style={styles.tdName}>{item?.NAME}</Text>
              <Text style={styles.td}>{item?.P1}</Text>
              <Text style={styles.td}>{item?.P2}</Text>
              <Text style={styles.td}>{item?.P3}</Text>
              <Text style={styles.td}>{item?.P4}</Text>
              <Text style={styles.td}>{item?.P5}</Text>
              <Text style={styles.td}>{item?.P6}</Text>
              <Text style={styles.td}>{Number(item?.AMOUNT).toFixed(2)}</Text>
            </View>
          ))}
        </View>

<View style={styles.totalRow}>
  {/* Match: Account col (flex:1) */}
  <Text style={[styles.td, styles.totalText]}>Total</Text>

  {/* Match: Name col (width:140) */}
  <Text style={[styles.tdName, styles.totalText]}></Text>

  {/* Match: P1 to P6 + Amount (each flex:1) */}
  <Text style={[styles.td]}>{Number(totalP1).toFixed(2)}</Text>
  <Text style={[styles.td]}>{Number(totalP2).toFixed(2)}</Text>
  <Text style={[styles.td]}>{Number(totalP3).toFixed(2)}</Text>
  <Text style={[styles.td]}>{Number(totalP4).toFixed(2)}</Text>
  <Text style={[styles.td]}>{Number(totalP5).toFixed(2)}</Text>
  <Text style={[styles.td]}>{Number(totalP6).toFixed(2)}</Text>
  <Text style={[styles.tdTotalAmount , styles.totalText]}>{Number(totalAmount).toFixed(2)}</Text>
  {/* <Text style={[styles.td, styles.totalText]}>{Number(totalAmount).toFixed(2)}</Text> */}
</View>


        {/* FOOTER */}
        <View style={styles.footerRow} fixed>
          {/* <Text style={styles.footer}>
                    Generated: {dayjs().format("DD/MM/YYYY HH:mm")}
                  </Text> */}
          <Text
            style={styles.footer}
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} of ${totalPages}`
            }
            fixed
          />
        </View>
      </Page>
    </Document>
  );
};

export default StatementAgeingDocument;
