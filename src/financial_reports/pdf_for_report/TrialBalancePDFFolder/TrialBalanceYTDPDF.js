// =======================
// TrialBalanceYTDPDF.js
// =======================
import React from "react";
import { Document, Page, Text, View, StyleSheet, Image } from "@react-pdf/renderer";

// =======================
// STYLES
// =======================
const styles = StyleSheet.create({
  page: {
    fontSize: 10,
    fontFamily: "Helvetica",
    flexDirection: "column",
    padding: 10,
  },
  table: { display: "table", width: "auto", marginTop: 5 },
  tableRow: { flexDirection: "row" },
  tableCol: {
    borderStyle: "solid",
    borderWidth: 1,
    borderColor: "#000",
    borderTopWidth: 0,
    borderLeftWidth: 0,
    padding: 4,
    flexWrap: "wrap",
    wordBreak: "break-word",
  },
  tableColHeader: {
    backgroundColor: "#e0e0e0",
    fontWeight: "bold",
    textAlign: "center",
  },
  nodeRow: {
    backgroundColor: "#cce5ff",
    fontWeight: "bold",
    padding: 4,
  },
  groupRow: {
    backgroundColor: "#e6f2ff",
    fontWeight: "bold",
    padding: 4,
  },
  subtotalRow: {
    backgroundColor: "#f0f0f0",
    fontWeight: "bold",
    padding: 4,
  },
  totalRow: {
    backgroundColor: "#b3b3b3",
    fontWeight: "bold",
    padding: 4,
  },
  textLeft: { textAlign: "left" },
  textRight: { textAlign: "right" },
  headerImage: { padding: 2 },
});

// =======================
// HEADER
// =======================
const Header = ({ parentDetails }) => {
  let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : [];

  return (
    <View style={{ width: "100%" }} fixed>
      <View style={{ padding: 10 }}>
        {apiPaths_from_local_storage[0]?.REP_HEADER?.includes("data:image/") && (
          <Image
            src={apiPaths_from_local_storage[0].REP_HEADER}
            style={styles.headerImage}
          />
        )}
        <Text style={{ fontSize: 12, fontWeight: "bold", textAlign: "center", marginTop: 10 }}>
          Trial Balance YTD
        </Text>
      </View>
    </View>
  );
};

// =======================
// FOOTER
// =======================
const Footer = () => (
  <View style={{ width: "100%" }} fixed>
    <Text
      style={{ textAlign: "center", fontSize: 10 }}
      render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
    />
  </View>
);

// =======================
// TABLE CONTENT
// =======================
const TableContent = ({ groupedData, columns, colWidths, grandTotal }) => (
  <View style={{ flexGrow: 1 }} wrap>
    {/* Table Header */}
    <View style={styles.tableRow} fixed>
      {columns.map((col, i) => (
        <View
          key={i}
          style={[
            styles.tableCol,
            styles.tableColHeader,
            i === 0 && { borderLeftWidth: 1 },
            { flex: colWidths[i] },
          ]}
        >
          <Text>{col.column_name}</Text>
        </View>
      ))}
    </View>

    {/* Table Body */}
    {Object.entries(groupedData).map(([node, groups], nodeIndex) => {
      const nodeSubtotal = Object.values(groups)
        .flat()
        .reduce(
          (acc, r) => ({
            DEBIT: acc.DEBIT + (r.DEBIT || 0),
            CREDIT: acc.CREDIT + (r.CREDIT || 0),
            BALANCE: acc.BALANCE + (r.BALANCE || 0),
          }),
          { DEBIT: 0, CREDIT: 0, BALANCE: 0 }
        );

      return (
        <React.Fragment key={nodeIndex}>
          {/* Node Header */}
          <View style={styles.tableRow} wrap={false}>
            <View style={[styles.tableCol, styles.nodeRow, { flex: colWidths.reduce((a, b) => a + b) }]}>
              <Text>{node}</Text>
            </View>
          </View>

          {/* Group Rows */}
          {Object.entries(groups).map(([groupCode, rows], groupIndex) => {
            const groupSubtotal = rows.reduce(
              (acc, r) => ({
                DEBIT: acc.DEBIT + (r.DEBIT || 0),
                CREDIT: acc.CREDIT + (r.CREDIT || 0),
                BALANCE: acc.BALANCE + (r.BALANCE || 0),
              }),
              { DEBIT: 0, CREDIT: 0, BALANCE: 0 }
            );

            return (
              <React.Fragment key={groupIndex}>
                {/* Group Header */}
                <View style={styles.tableRow} wrap={false}>
                  <View style={[styles.tableCol, styles.groupRow, { flex: colWidths.reduce((a, b) => a + b) }]}>
                    <Text>{groupCode}</Text>
                  </View>
                </View>

                {/* Rows */}
                {rows.map((row, i) => (
                  <View style={styles.tableRow} key={i} wrap={false}>
                    {columns.map((col, ci) => (
                      <View key={ci} style={[styles.tableCol, { flex: colWidths[ci] }]}>
                        <Text style={["DEBIT", "CREDIT", "BALANCE"].includes(col.column_key_from_api) ? styles.textRight : styles.textLeft}>
                          {row[col.column_key_from_api] ?? ""}
                        </Text>
                      </View>
                    ))}
                  </View>
                ))}

                {/* Group Subtotal */}
                <View style={styles.tableRow} wrap={false}>
                  {columns.map((col, ci) => {
                    let value = "";
                    if (ci === 0) value = "Subtotal";
                    else if (["DEBIT", "CREDIT", "BALANCE"].includes(col.column_key_from_api))
                      value = groupSubtotal[col.column_key_from_api].toFixed(2);
                    return (
                      <View key={ci} style={[styles.tableCol, styles.subtotalRow, { flex: colWidths[ci] }]}>
                        <Text style={["DEBIT", "CREDIT", "BALANCE"].includes(col.column_key_from_api) ? styles.textRight : styles.textLeft}>
                          {value}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </React.Fragment>
            );
          })}

          {/* Node Total */}
          <View style={styles.tableRow} wrap={false}>
            {columns.map((col, ci) => (
              <View key={ci} style={[styles.tableCol, styles.totalRow, { flex: colWidths[ci] }]}>
                <Text style={["DEBIT", "CREDIT", "BALANCE"].includes(col.column_key_from_api) ? styles.textRight : styles.textLeft}>
                  {ci === 0 ? "Node Total" : nodeSubtotal[col.column_key_from_api]?.toFixed(2) ?? ""}
                </Text>
              </View>
            ))}
          </View>
        </React.Fragment>
      );
    })}

    {/* Grand Total */}
    <View style={styles.tableRow} wrap={false}>
      {columns.map((col, ci) => (
        <View key={ci} style={[styles.tableCol, styles.totalRow, { flex: colWidths[ci] }]}>
          <Text style={["DEBIT", "CREDIT", "BALANCE"].includes(col.column_key_from_api) ? styles.textRight : styles.textLeft}>
            {ci === 0 ? "Grand Total" : grandTotal[col.column_key_from_api]?.toFixed(2) ?? ""}
          </Text>
        </View>
      ))}
    </View>
  </View>
);

// =======================
// MAIN COMPONENT
// =======================
const TrialBalanceYTDPDF = ({ data, parentDetails, selected_mode_table_structure }) => {
  const reportData = data || [];
  const selectedMode = parentDetails.mode_list_array.find((m) => m.is_selected);

  const columns = selected_mode_table_structure
    .find((item) => item.mode_table_name === selectedMode?.mode_name)
    ?.mode_table_columns.filter(
      (col) => col.column_key_from_api !== "NODE" && col.column_key_from_api !== "GROUP CODE"
    );

  const colWidths = columns.map((col) => (["DEBIT", "CREDIT", "BALANCE"].includes(col.column_key_from_api) ? 1 : 2));

  const groupedData = reportData.reduce((acc, row) => {
    if (!row.NODE) return acc;
    if (!acc[row.NODE]) acc[row.NODE] = {};
    if (!acc[row.NODE][row["GROUP CODE"]]) acc[row.NODE][row["GROUP CODE"]] = [];
    acc[row.NODE][row["GROUP CODE"]].push(row);
    return acc;
  }, {});

  const grandTotal = reportData.reduce(
    (acc, r) => ({
      DEBIT: acc.DEBIT + (r.DEBIT || 0),
      CREDIT: acc.CREDIT + (r.CREDIT || 0),
      BALANCE: acc.BALANCE + (r.BALANCE || 0),
    }),
    { DEBIT: 0, CREDIT: 0, BALANCE: 0 }
  );

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Header parentDetails={parentDetails} />
        <TableContent groupedData={groupedData} columns={columns} colWidths={colWidths} grandTotal={grandTotal} />
        <Footer />
      </Page>
    </Document>
  );
};

export default TrialBalanceYTDPDF;
