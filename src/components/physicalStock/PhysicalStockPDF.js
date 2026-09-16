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
    {
      src: "https://cdn.jsdelivr.net/fontsource/fonts/manrope@latest/latin-400-normal.ttf",
      fontWeight: "normal",
    },
    {
      src: "https://cdn.jsdelivr.net/fontsource/fonts/manrope@latest/latin-700-normal.ttf",
      fontWeight: "bold",
    },
  ],
});

Font.registerHyphenationCallback((word) => [word]);

const styles = StyleSheet.create({
  page: {
    paddingTop: 20,
    paddingBottom: 40,
    paddingHorizontal: 25,
    fontSize: 8.5,
    fontFamily: "Manrope",
    color: "#222",
    position: "relative",
  },
  headerSpace: {
    width: "100%",
    height: 75,
  },
  header_image: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
  },
  footerContainer: {
    position: "absolute",
    bottom: 15,
    left: 25,
    right: 25,
  },
  footer_image: {
    width: "100%",
    height: 50,
    objectFit: "contain",
  },
  contentWrapper: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },
  titleContainer: {
    alignItems: "center",
    marginBottom: 10,
    paddingBottom: 4,
    marginTop: 8,
  },
  mainTitle: {
    fontSize: 14,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  metaSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
    paddingVertical: 4,
  },
  metaLeft: {
    flex: 1,
    paddingRight: 10,
  },
  metaRight: {
    flex: 1,
  },
  metaRow: {
    flexDirection: "row",
    minHeight: 16,
    alignItems: "center",
    marginBottom: 2,
  },
  metaLabel: {
    width: "40%",
    fontSize: 7.5,
    color: "#201f1fff",
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  metaValue: {
    width: "60%",
    fontSize: 8.5,
    fontWeight: "bold",
  },
  summaryTitle: {
    fontSize: 10,
    fontWeight: "bold",
    marginBottom: 6,
    textTransform: "uppercase",
    color: "#333",
  },
  summaryRow: {
    flexDirection: "row",
    marginBottom: 3,
  },
  summaryLabel: {
    width: "50%",
    fontSize: 8,
    fontWeight: "bold",
    color: "#444",
  },
  summaryValue: {
    width: "50%",
    fontSize: 8.5,
    fontWeight: "bold",
    textAlign: "right",
  },
  tableContainer: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    marginBottom: 10,
    flex: 1,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f2f2f2",
    paddingVertical: 6,
    borderRadius: 2,
    alignItems: "center",
  },
  tableBodyContainer: {
    width: "100%",
    flex: 1,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 4,
    minHeight: 18,
    alignItems: "flex-start",
    borderBottomWidth: 0.5,
    borderBottomColor: "#f0f0f0",
  },
  cell: {
    paddingHorizontal: 2,
    fontSize: 7.5,
    wordBreak: "break-word",
  },
  cellRight: {
    paddingHorizontal: 2,
    fontSize: 7.5,
    textAlign: "right",
    wordBreak: "break-word",
  },
  colSl: { width: "5%", textAlign: "center" },
  colCode: { width: "12%" },
  colDesc: { width: "28%" },
  colSysQty: { width: "8%", textAlign: "center" },
  colPhyQty: { width: "8%", textAlign: "center" },
  colVariation: { width: "8%", textAlign: "center" },
  colCost: { width: "10%", textAlign: "right" },
  colPhyVal: { width: "10%", textAlign: "right" },
  colSysVal: { width: "10%", textAlign: "right" },
  colDiffVal: { width: "10%", textAlign: "right" },
  pageNumberText: {
    position: "absolute",
    bottom: 18,
    left: 0,
    right: 0,
    textAlign: "center",
    fontSize: 8,
    color: "#444",
  },
});

const PhysicalStockPDF = ({
  transfer,
  detailData = [],
  REPORT_HEADER_IMAGE,
  REPORT_FOOTER_IMAGE,
}) => {
  if (!transfer || detailData.length === 0) {
    return <Document />;
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatCurrency = (val) =>
    Number(val || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  let totalSysValue = 0;
  let totalPhyValue = 0;
  let totalDiffValue = 0;

  const lineItems = detailData.map((item, index) => {
    const sysVal = Number(item.sys_qty || 0) * Number(item.cost || 0);
    const phyVal = Number(item.phy_qty || 0) * Number(item.cost || 0);
    const diffVal = Number(item.variation || 0) * Number(item.cost || 0);

    totalSysValue += sysVal;
    totalPhyValue += phyVal;
    totalDiffValue += diffVal;

    return {
      slNo: index + 1,
      code: item.code || "",
      desc: item.idesc || "",
      sysQty: Number(item.sys_qty || 0),
      phyQty: Number(item.phy_qty || 0),
      variation: Number(item.variation || 0),
      cost: Number(item.cost || 0),
      phyVal: phyVal,
      sysVal: sysVal,
      diffVal: diffVal,
    };
  });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header Image */}
        {REPORT_HEADER_IMAGE && (
          <View style={styles.headerSpace}>
            <Image src={REPORT_HEADER_IMAGE} style={styles.header_image} />
          </View>
        )}

        <View style={styles.contentWrapper}>
          {/* Title */}
          <View style={styles.titleContainer}>
            <Text style={styles.mainTitle}>
              PHYSICAL STOCK VARIATION REPORT
            </Text>
          </View>

          {/* Meta Information */}
          <View style={styles.metaSection}>
            <View style={styles.metaLeft}>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Doc Number:</Text>
                <Text style={styles.metaValue}>{transfer.phy_no}</Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Doc Date:</Text>
                <Text style={styles.metaValue}>
                  {formatDate(transfer.Column1)}
                </Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Entered By:</Text>
                <Text style={styles.metaValue}>{transfer.user_id}</Text>
              </View>
            </View>
            <View style={styles.metaRight}>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Department:</Text>
                <Text style={styles.metaValue}>{transfer.deptno}</Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Location:</Text>
                <Text style={styles.metaValue}>
                  {transfer.Locn_Desc || transfer.Location}
                </Text>
              </View>
            </View>
          </View>

          {/* Summary Totals */}
          <View style={{ marginBottom: 10 }}>
            <Text style={styles.summaryTitle}>Summary Totals</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Sys Value:</Text>
              <Text style={styles.summaryValue}>
                {formatCurrency(totalSysValue)}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Phy Value:</Text>
              <Text style={styles.summaryValue}>
                {formatCurrency(totalPhyValue)}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Difference:</Text>
              <Text style={styles.summaryValue}>
                {formatCurrency(totalDiffValue)}
              </Text>
            </View>
          </View>

          {/* Table */}
          <View style={styles.tableContainer}>
            {/* Table Header */}
            <View style={styles.tableHeader} fixed>
              <Text
                style={[styles.cell, styles.colSl, { fontWeight: "bold" }]}
              >
                S.No
              </Text>
              <Text
                style={[styles.cell, styles.colCode, { fontWeight: "bold" }]}
              >
                Item Code
              </Text>
              <Text
                style={[styles.cell, styles.colDesc, { fontWeight: "bold" }]}
              >
                Description
              </Text>
              <Text
                style={[
                  styles.cell,
                  styles.colSysQty,
                  { fontWeight: "bold" },
                ]}
              >
                Sys Qty
              </Text>
              <Text
                style={[
                  styles.cell,
                  styles.colPhyQty,
                  { fontWeight: "bold" },
                ]}
              >
                Phy Qty
              </Text>
              <Text
                style={[
                  styles.cell,
                  styles.colVariation,
                  { fontWeight: "bold" },
                ]}
              >
                Variation
              </Text>
              <Text
                style={[styles.cellRight, styles.colCost, { fontWeight: "bold" }]}
              >
                Cost
              </Text>
              <Text
                style={[
                  styles.cellRight,
                  styles.colPhyVal,
                  { fontWeight: "bold" },
                ]}
              >
                Phy Value
              </Text>
              <Text
                style={[
                  styles.cellRight,
                  styles.colSysVal,
                  { fontWeight: "bold" },
                ]}
              >
                Sys Value
              </Text>
              <Text
                style={[
                  styles.cellRight,
                  styles.colDiffVal,
                  { fontWeight: "bold" },
                ]}
              >
                Diff. Value
              </Text>
            </View>

            {/* Table Body */}
            <View style={styles.tableBodyContainer}>
              {lineItems.map((item, idx) => (
                <View style={styles.tableRow} key={idx} wrap={false}>
                  <Text style={[styles.cell, styles.colSl]}>{item.slNo}</Text>
                  <Text style={[styles.cell, styles.colCode]}>{item.code}</Text>
                  <Text style={[styles.cell, styles.colDesc]}>{item.desc}</Text>
                  <Text style={[styles.cell, styles.colSysQty]}>
                    {item.sysQty}
                  </Text>
                  <Text style={[styles.cell, styles.colPhyQty]}>
                    {item.phyQty}
                  </Text>
                  <Text style={[styles.cell, styles.colVariation]}>
                    {item.variation}
                  </Text>
                  <Text style={[styles.cellRight, styles.colCost]}>
                    {formatCurrency(item.cost)}
                  </Text>
                  <Text style={[styles.cellRight, styles.colPhyVal]}>
                    {formatCurrency(item.phyVal)}
                  </Text>
                  <Text style={[styles.cellRight, styles.colSysVal]}>
                    {formatCurrency(item.sysVal)}
                  </Text>
                  <Text style={[styles.cellRight, styles.colDiffVal]}>
                    {formatCurrency(item.diffVal)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Page Number */}
        <Text
          style={styles.pageNumberText}
          render={({ pageNumber, totalPages }) =>
            `Page ${pageNumber} of ${totalPages}`
          }
        />

        {/* Footer Image */}
        {REPORT_FOOTER_IMAGE && (
          <View style={styles.footerContainer} fixed>
            <Image src={REPORT_FOOTER_IMAGE} style={styles.footer_image} />
          </View>
        )}
      </Page>
    </Document>
  );
};

export default PhysicalStockPDF;
