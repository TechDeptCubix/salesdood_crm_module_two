// =======================
// TrialBalancePDF.js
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
    padding: 0,
  },
  table: {
    display: "table",
    width: "auto",
    marginTop: 5,
  },
  tableRow: { flexDirection: "row" },
  firstCol: { borderLeftWidth: 1 },
  topBorder: { borderTopWidth: 1 },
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

// Helper function to format date from YYYY-MM-DD to DD-MM-YYYY
const formatDate = (dateStr) => {
  if (!dateStr || dateStr === "-") return "-";
  const parts = dateStr.split("-");
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return dateStr;
};

// =======================
// HEADER
// =======================
let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
  ? JSON.parse(localStorage.getItem("apiPaths"))
  : "-";

const Header = ({ parentDetails }) => {
  const asOnDate = formatDate(parentDetails?.to_date);

  return (
    <View style={{ width: "100%" }} fixed>
      <View style={{ padding: 10 }}>
        <View style={{ width: "100%", flexDirection: "column" }}>
          {apiPaths_from_local_storage[0]?.REP_HEADER?.includes("data:image/") && (
            <Image
              src={apiPaths_from_local_storage[0].REP_HEADER}
              style={styles.headerImage}
            />
          )}
          <View style={{ textAlign: "center", marginTop: 10 }}>
            <Text style={{ fontSize: 12, fontWeight: "bold", marginTop: 5 }}>
              Trial Balance Opening
            </Text>
            <Text style={{ fontSize: 9, marginTop: 2, color: "#333333" }}>
              As On Date: {asOnDate}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

// =======================
// FOOTER
// =======================
const Footer = () => (
  <View style={{ width: "100%" }} fixed>
    <View style={{ width: "100%", padding: 10 }}>
      <View style={{ width: "100%", fontSize: 10 }}>
        <Text
          style={{ textAlign: "center" }}
          render={({ pageNumber, totalPages }) =>
            `Page ${pageNumber} of ${totalPages}`
          }
        />
      </View>
    </View>
  </View>
);

// =======================
// TABLE CONTENT
// =======================
const TableContent = ({ groupedData, columns, colWidths, grandTotal }) => (
  <View style={{ flexGrow: 1 }} wrap>
    <View style={{ padding: 10 }}>
      {/* Table Header */}
      <View style={styles.tableRow} fixed>
        {columns.map((col, i) => {
          const isAccountCol = col.column_key_from_api === "ACCOUNT";
          return (
            <View
              key={i}
              style={[
                styles.tableCol,
                styles.tableColHeader,
                styles.topBorder,
                i === 0 && styles.firstCol,
                isAccountCol ? { width: 70, borderLeftWidth: 1 } : { flex: colWidths[i] },
              ]}
            >
              <Text>{col.column_name}</Text>
            </View>
          );
        })}
      </View>

      {/* Table Body */}
      {Object.entries(groupedData).map(([node, groups], nodeIndex) => (
        <React.Fragment key={nodeIndex}>
          {/* Node Header */}
          <View style={styles.tableRow} wrap={false}>
            <View
              style={[
                styles.tableCol,
                styles.nodeRow,
                styles.firstCol,
                { flex: colWidths.reduce((a, b) => a + b, 0) },
              ]}
            >
              <Text>{node}</Text>
            </View>
          </View>

          {/* Each Group Code */}
          {Object.entries(groups).map(([groupCode, rows], groupIndex) => {
            return (
              <React.Fragment key={groupIndex}>
                {/* Group Header */}
                <View style={styles.tableRow} wrap={false}>
                  <View
                    style={[
                      styles.tableCol,
                      styles.groupRow,
                      styles.firstCol,
                      { flex: colWidths.reduce((a, b) => a + b, 0) },
                    ]}
                  >
                    <Text>{groupCode}</Text>
                  </View>
                </View>

                {/* Group Rows */}
                {rows.map((row, i) => {
                  const bal = row.BALANCE || 0;
                  const displayDebit = bal > 0 ? bal.toFixed(2) : "0.00";
                  const displayCredit = bal < 0 ? Math.abs(bal).toFixed(2) : "0.00";
                  const displayBalance = bal.toFixed(2);

                  return (
                    <View style={styles.tableRow} key={i} wrap={false}>
                      {columns.map((col, ci) => {
                        const isAccountCol = col.column_key_from_api === "ACCOUNT";
                        
                        let cellValue = row[col.column_key_from_api] ?? "";
                        if (col.column_key_from_api === "DEBIT") cellValue = displayDebit;
                        if (col.column_key_from_api === "CREDIT") cellValue = displayCredit;
                        if (col.column_key_from_api === "BALANCE") cellValue = displayBalance;

                        return (
                          <View
                            key={ci}
                            style={[
                              styles.tableCol,
                              ci === 0 && styles.firstCol,
                              isAccountCol ? { width: 70, borderLeftWidth: 1 } : { flex: colWidths[ci] },
                            ]}
                          >
                            <Text
                              style={
                                ["DEBIT", "CREDIT", "BALANCE"].includes(col.column_key_from_api)
                                  ? styles.textRight
                                  : styles.textLeft
                              }
                            >
                              {cellValue}
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  );
                })}

              </React.Fragment>
            );
          })}

        </React.Fragment>
      ))}

      {/* Grand Total */}
      <View style={styles.tableRow} wrap={false}>
        {columns.map((col, ci) => {
          const isAccountCol = col.column_key_from_api === "ACCOUNT";
          let value = "";
          if (ci === 0) value = "Grand Total";
          else if (["DEBIT", "CREDIT", "BALANCE"].includes(col.column_key_from_api))
            value = grandTotal[col.column_key_from_api]?.toFixed(2) || "0.00";

          return (
            <View
              key={ci}
              style={[
                styles.tableCol,
                styles.totalRow,
                ci === 0 && styles.firstCol,
                isAccountCol ? { width: 70, borderLeftWidth: 1 } : { flex: colWidths[ci] },
              ]}
            >
              <Text
                style={
                  ["DEBIT", "CREDIT", "BALANCE"].includes(col.column_key_from_api)
                    ? styles.textRight
                    : styles.textLeft
                }
              >
                {value}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  </View>
);

// =======================
// MAIN COMPONENT
// =======================
const TrialBalanceOpeningPDF = ({
  data,
  parentDetails,
  selected_mode_table_structure,
}) => {
  const reportData = data || [];

  const selectedMode = parentDetails.mode_list_array.find((m) => m.is_selected);
  
  // Filter out NODE and GROUP CODE, keeping BALANCE column
  const columns = selected_mode_table_structure
    .find((item) => item.mode_table_name === selectedMode?.mode_name)
    ?.mode_table_columns.filter(
      (col) =>
        col.column_key_from_api !== "NODE" &&
        col.column_key_from_api !== "GROUP CODE"
    ) || [];

  const colWidths = columns.map((col) =>
    ["DEBIT", "CREDIT", "BALANCE"].includes(col.column_key_from_api) ? 1 : 2
  );

  const groupedData = reportData.reduce((acc, row) => {
    if (!row.NODE) return acc;
    if (!acc[row.NODE]) acc[row.NODE] = {};
    if (!acc[row.NODE][row["GROUP CODE"]])
      acc[row.NODE][row["GROUP CODE"]] = [];
    
    // Check if there is any numerical data present
    const hasData = ["DEBIT", "CREDIT", "BALANCE"].some((k) => row[k]);
    if (hasData) acc[row.NODE][row["GROUP CODE"]].push(row);
    return acc;
  }, {});

  // Grand total calculation including BALANCE
  const grandTotal = reportData.reduce(
    (acc, r) => {
      const bal = r.BALANCE || 0;
      const rowDebit = bal > 0 ? bal : 0;
      const rowCredit = bal < 0 ? Math.abs(bal) : 0;
      return {
        DEBIT: acc.DEBIT + rowDebit,
        CREDIT: acc.CREDIT + rowCredit,
        BALANCE: acc.BALANCE + bal,
      };
    },
    { DEBIT: 0, CREDIT: 0, BALANCE: 0 }
  );

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Header parentDetails={parentDetails} />
        <TableContent
          groupedData={groupedData}
          columns={columns}
          colWidths={colWidths}
          grandTotal={grandTotal}
        />
        <Footer />
      </Page>
    </Document>
  );
};

export default TrialBalanceOpeningPDF;