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
    tableRow: {
        flexDirection: "row",
    },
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

// Columns that hold amounts (right aligned)
const AMOUNT_KEYS = ["DEBIT", "CREDIT"];

// Row amounts: blank when zero, otherwise 2 decimals
const formatRowAmount = (value) => {
    const n = Number(value) || 0;
    return n === 0 ? "" : n.toFixed(2);
};

// =======================
// HEADER COMPONENT
// =======================
let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : "-";

const Header = ({ clientDetails }) => (
    <View
        style={{
            width: "100%",
        }}
        fixed
    >

        <View style={{
            padding: 10,
        }}>
            <View style={{
                width: "100%",
                flexDirection: "column",
            }}>
                {apiPaths_from_local_storage[0].REP_HEADER.includes("data:image/") && (
                    <Image
                        src={apiPaths_from_local_storage[0].REP_HEADER}
                        style={styles.headerImage}
                    />
                )}
                <View>
                    <View style={{ textAlign: "center", marginTop: 10 }}>

                        <Text style={{ fontSize: 12, fontWeight: "bold", marginTop: 5 }}>
                            Profit and Loss Detailed Report
                        </Text>
                    </View>
                </View>
            </View>
        </View>

    </View>
);

// =======================
// FOOTER COMPONENT
// =======================
const Footer = ({ clientDetails }) => (
    <View
        style={{
            width: "100%",
        }}
        fixed
    >
        {/* THIS CONTAINER FOR PADDING ONLY BECAUSE, TO KEEP FOOTER OUTER VIEW CLEAN, SO EVEN IF WE WANT TO ADJUST PADDING MARGIN ACCORDING TO CUSTOMER WE CAN PASS TO BOTTOM VIEW DYNAMICALLY */}
        <View style={{
            width: "100%",
            padding: 10
        }}>
            <View style={{
                width: "100%",
                fontSize: 10,
            }}>
                {/* ANY EXTRA THING CAN COME HERE , TABLE HEIGHT WILL BE ARRANGED ACCORDINGLY */}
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
// TABLE CONTENT COMPONENT
// =======================
const TableContent = ({ groupedData, columns, colWidths, grandTotal }) => {
    // Net = DEBIT - CREDIT: negative = profit (credit side), positive = loss (debit side)
    const net = grandTotal.DEBIT - grandTotal.CREDIT;
    const isNetProfit = net < 0;

    // Label goes in the column just before DEBIT
    const debitIndex = columns.findIndex((c) => c.column_key_from_api === "DEBIT");
    const labelIndex = debitIndex > 0 ? debitIndex - 1 : 0;

    return (
        <View style={{ flexGrow: 1 }} wrap>

            <View style={{ padding: 10 }}>
                {/* Table Header */}
                <View style={styles.tableRow} fixed>
                    {columns.map((col, i) => {
                        const colStyle =
                            col.column_key_from_api === "ACCOUNT" ? { width: 70 } : { flex: colWidths[i] };
                        return (
                            <View
                                key={i}
                                style={[
                                    styles.tableCol,
                                    styles.tableColHeader,
                                    styles.topBorder,
                                    i === 0 && styles.firstCol,
                                    colStyle,
                                ]}
                            >
                                <Text>{col.column_name}</Text>
                            </View>
                        );
                    })}
                </View>

                {/* Table Rows */}
                {Object.entries(groupedData).map(([node, groups], nodeIndex) => {
                    const nodeSubtotal = Object.values(groups)
                        .flat()
                        .reduce(
                            (acc, r) => ({
                                DEBIT: acc.DEBIT + (r.DEBIT || 0),
                                CREDIT: acc.CREDIT + (r.CREDIT || 0),
                            }),
                            { DEBIT: 0, CREDIT: 0 }
                        );

                    return (
                        <React.Fragment key={nodeIndex}>
                            {/* Node Row */}
                            <View style={styles.tableRow} wrap={false}>
                                <View
                                    style={[
                                        styles.tableCol,
                                        styles.nodeRow,
                                        styles.firstCol,
                                        { flex: colWidths.reduce((a, b) => a + b) },
                                    ]}
                                >
                                    <Text>{node}</Text>
                                </View>
                            </View>

                            {/* Groups */}
                            {Object.entries(groups).map(([groupCode, rows], groupIndex) => {
                                const groupSubtotal = rows.reduce(
                                    (acc, r) => ({
                                        DEBIT: acc.DEBIT + (r.DEBIT || 0),
                                        CREDIT: acc.CREDIT + (r.CREDIT || 0),
                                    }),
                                    { DEBIT: 0, CREDIT: 0 }
                                );

                                return (
                                    <React.Fragment key={groupIndex}>
                                        {/* Group Header */}
                                        <View style={styles.tableRow} wrap={false}>
                                            <View
                                                style={[
                                                    styles.tableCol,
                                                    styles.groupRow,
                                                    styles.firstCol,
                                                    { flex: colWidths.reduce((a, b) => a + b) },
                                                ]}
                                            >
                                                <Text>{groupCode}</Text>
                                            </View>
                                        </View>

                                        {/* Rows */}
                                        {rows.map((row, i) => (
                                            <View style={styles.tableRow} key={i} wrap={false}>
                                                {columns.map((col, ci) => {
                                                    const key = col.column_key_from_api;
                                                    const isAmount = AMOUNT_KEYS.includes(key);
                                                    const colStyle =
                                                        key === "ACCOUNT"
                                                            ? { width: 70 }
                                                            : { flex: colWidths[ci] };
                                                    return (
                                                        <View
                                                            key={ci}
                                                            style={[styles.tableCol, ci === 0 && styles.firstCol, colStyle]}
                                                        >
                                                            <Text style={isAmount ? styles.textRight : styles.textLeft}>
                                                                {isAmount ? formatRowAmount(row[key]) : row[key]}
                                                            </Text>
                                                        </View>
                                                    );
                                                })}
                                            </View>
                                        ))}

                                        {/* Group Subtotal */}
                                        <View style={styles.tableRow} wrap={false}>
                                            {columns.map((col, i) => {
                                                let content = "";
                                                if (col.column_key_from_api === "DEBIT") content = groupSubtotal.DEBIT.toFixed(2);
                                                else if (col.column_key_from_api === "CREDIT") content = groupSubtotal.CREDIT.toFixed(2);
                                                else if (i === 0) content = "Subtotal:";

                                                const colStyle = col.column_key_from_api === "ACCOUNT" ? { width: 70 } : { flex: colWidths[i] };
                                                return (
                                                    <View key={i} style={[styles.tableCol, styles.subtotalRow, i === 0 && styles.firstCol, colStyle]}>
                                                        <Text style={AMOUNT_KEYS.includes(col.column_key_from_api) ? styles.textRight : styles.textLeft}>
                                                            {content}
                                                        </Text>
                                                    </View>
                                                );
                                            })}
                                        </View>
                                    </React.Fragment>
                                );
                            })}

                            {/* Node Subtotal */}
                            <View style={styles.tableRow} wrap={false}>
                                {columns.map((col, i) => {
                                    let content = "";
                                    if (col.column_key_from_api === "DEBIT") content = nodeSubtotal.DEBIT.toFixed(2);
                                    else if (col.column_key_from_api === "CREDIT") content = nodeSubtotal.CREDIT.toFixed(2);
                                    else if (i === 0) content = "Node Total:";

                                    const colStyle = col.column_key_from_api === "ACCOUNT" ? { width: 70 } : { flex: colWidths[i] };
                                    return (
                                        <View key={i} style={[styles.tableCol, styles.totalRow, i === 0 && styles.firstCol, colStyle]}>
                                            <Text style={AMOUNT_KEYS.includes(col.column_key_from_api) ? styles.textRight : styles.textLeft}>
                                                {content}
                                            </Text>
                                        </View>
                                    );
                                })}
                            </View>
                        </React.Fragment>
                    );
                })}

                {/* GRAND TOTAL -> NET PROFIT/LOSS (loss in DEBIT, profit in CREDIT) */}
                <View style={styles.tableRow} wrap={false}>
                    {columns.map((col, i) => {
                        const key = col.column_key_from_api;

                        let content = "";
                        let alignRight = false;

                        if (i === labelIndex) {
                            content = isNetProfit ? "Net Profit:" : "Net Loss:";
                            alignRight = true;
                        } else if (
                            (key === "DEBIT" && !isNetProfit) ||
                            (key === "CREDIT" && isNetProfit)
                        ) {
                            content = Math.abs(net).toFixed(2);
                            alignRight = true;
                        }

                        const colStyle = key === "ACCOUNT" ? { width: 70 } : { flex: colWidths[i] };
                        return (
                            <View key={i} style={[styles.tableCol, styles.totalRow, i === 0 && styles.firstCol, colStyle]}>
                                <Text style={alignRight ? styles.textRight : styles.textLeft}>
                                    {content}
                                </Text>
                            </View>
                        );
                    })}
                </View>
            </View>

        </View>
    );
};

// =======================
// MAIN PDF COMPONENT
// =======================
const ProfitLossDetailedPDF = ({
    data,
    parentDetails,
    selected_mode_table_structure,
    clientDetails,
}) => {
    const reportData = data || [];

    const selectedMode = parentDetails.mode_list_array.find((m) => m.is_selected);
    const columns = selected_mode_table_structure
        .find((item) => item.mode_table_code === selectedMode?.mode_code)
        ?.mode_table_columns.filter(
            (col) => !["NODE", "GROUP CODE", "BALANCE"].includes(col.column_key_from_api)
        );

    const colWidths = columns.map((col) =>
        AMOUNT_KEYS.includes(col.column_key_from_api) ? 1 : 2
    );

    const groupedData = reportData.reduce((acc, row) => {
        if (!acc[row.NODE]) acc[row.NODE] = {};
        if (!acc[row.NODE][row["GROUP CODE"]]) acc[row.NODE][row["GROUP CODE"]] = [];
        acc[row.NODE][row["GROUP CODE"]].push(row);
        return acc;
    }, {});

    const grandTotal = reportData.reduce(
        (acc, r) => ({
            DEBIT: acc.DEBIT + (r.DEBIT || 0),
            CREDIT: acc.CREDIT + (r.CREDIT || 0),
        }),
        { DEBIT: 0, CREDIT: 0 }
    );

    return (
        <Document>
            <Page size="A4" style={styles.page}>
                <Header clientDetails={clientDetails} />
                <TableContent
                    groupedData={groupedData}
                    columns={columns}
                    colWidths={colWidths}
                    grandTotal={grandTotal}
                />
                <Footer clientDetails={clientDetails} />
            </Page>
        </Document>
    );
};

export default ProfitLossDetailedPDF;