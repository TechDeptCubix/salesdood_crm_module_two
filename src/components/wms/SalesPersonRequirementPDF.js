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
    paddingBottom: 60,
    paddingHorizontal: 25,
    fontSize: 9,
    fontFamily: "Manrope",
    color: "#1e293b",
    position: "relative",
  },
  headerSpace: {
    width: "100%",
    height: 70,
    marginBottom: 10,
  },
  header_image: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
  },
  contentWrapper: {
    flex: 1,
  },
  // Document Title Header
  titleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "#0f172a",
    paddingBottom: 6,
    marginBottom: 12,
  },
  mainTitle: {
    fontSize: 14,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: "#0f172a",
  },
  docIdText: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#475569",
  },

  // Structured Grid Tables
  tableContainer: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    marginBottom: 10,
  },
  tableHeaderBar: {
    backgroundColor: "#f1f5f9",
    borderBottomWidth: 1,
    borderBottomColor: "#cbd5e1",
    paddingHorizontal: 8,
    paddingVertical: 5,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tableHeaderText: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#0f172a",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    minHeight: 22,
    alignItems: "center",
  },
  lastTableRow: {
    borderBottomWidth: 0,
  },

  // Cell Styles
  cellHeader: {
    backgroundColor: "#f8fafc",
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 8,
    fontWeight: "bold",
    color: "#475569",
    textTransform: "uppercase",
    borderRightWidth: 1,
    borderRightColor: "#e2e8f0",
  },
  cellValue: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 8.5,
    color: "#0f172a",
    borderRightWidth: 1,
    borderRightColor: "#e2e8f0",
  },
  cellValueLast: {
    borderRightWidth: 0,
  },

  // Metrics Bar Style
  metricsBar: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    backgroundColor: "#f8fafc",
    marginBottom: 10,
  },
  metricCell: {
    flex: 1,
    paddingVertical: 6,
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: "#cbd5e1",
  },
  metricCellLast: {
    borderRightWidth: 0,
  },
  metricLabel: {
    fontSize: 7.5,
    fontWeight: "bold",
    color: "#64748b",
    textTransform: "uppercase",
    marginBottom: 2,
  },
  metricValue: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#0f172a",
  },

  // Minimal Badges / Tags
  tagContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 6,
  },
  tag: {
    backgroundColor: "#e2e8f0",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginRight: 4,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 7.5,
    color: "#334155",
    fontWeight: "bold",
  },

  // Notes & Multi-line Text Block
  notesBlock: {
    padding: 8,
    fontSize: 8.5,
    color: "#334155",
    lineHeight: 1.4,
  },

  // Page Footer & Signatures
  signatureSection: {
    position: "absolute",
    bottom: 20,
    left: 25,
    right: 25,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  signatureCol: {
    width: "35%",
    alignItems: "center",
  },
  signatureLine: {
    width: "100%",
    borderBottomWidth: 1,
    borderBottomColor: "#475569",
    marginBottom: 4,
  },
  signatureLabel: {
    fontSize: 8,
    fontWeight: "bold",
    textAlign: "center",
    color: "#475569",
  },
  pageNumberText: {
    position: "absolute",
    bottom: 8,
    left: 0,
    right: 0,
    textAlign: "center",
    fontSize: 8,
    color: "#64748b",
  },
});

const PRODUCT_LABELS = {
  mobileApp: "Mobile App",
  bondtime: "Bondtime",
  topline: "Topline",
  salesdoodWeb: "Salesdood Web",
};

const SalesPersonRequirementPDF = ({ record, REPORT_HEADER_IMAGE }) => {
  if (!record) return <Document />;

  const assigned = record.assignedEmployees || [];
  const requirements = record.hasNewRequirements
    ? record.requirements || []
    : [];
  const modulesAgreed = record.modulesAgreed || [];
  const productsCommitted = record.productsCommitted || {};
  const committedProducts = Object.keys(PRODUCT_LABELS)
    .map((key) => ({
      key,
      label: PRODUCT_LABELS[key],
      ...(productsCommitted[key] || {}),
    }))
    .filter((p) => p.committed || (p.description || "").trim() !== "");

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header Image */}
        {REPORT_HEADER_IMAGE && (
          <View style={styles.headerSpace} fixed>
            <Image src={REPORT_HEADER_IMAGE} style={styles.header_image} />
          </View>
        )}

        <View style={styles.contentWrapper}>
          {/* Document Title Header Bar */}
          <View style={styles.titleContainer}>
            <Text style={styles.mainTitle}>JOB REQUEST FORM</Text>
            <Text style={styles.docIdText}>REF #: {record.id || "N/A"}</Text>
          </View>

          {/* 1. Account & Service Metadata Grid */}
          <View style={styles.tableContainer}>
            {/* Row 1: Client & Category */}
            <View style={styles.tableRow}>
              <Text style={[styles.cellHeader, { width: "18%" }]}>
                Client / Account
              </Text>
              <Text
                style={[styles.cellValue, { width: "32%", fontWeight: "bold" }]}
              >
                {record.clientName || "-"}
              </Text>
              <Text style={[styles.cellHeader, { width: "18%" }]}>
                Service Category
              </Text>
              <Text
                style={[
                  styles.cellValue,
                  styles.cellValueLast,
                  { width: "32%" },
                ]}
              >
                {record.serviceCategory || "-"}
              </Text>
            </View>

            {/* Row 2: Contact & Service Type */}
            <View style={styles.tableRow}>
              <Text style={[styles.cellHeader, { width: "18%" }]}>
                Contact Person
              </Text>
              <Text style={[styles.cellValue, { width: "32%" }]}>
                {record.contactPerson || "-"}
              </Text>
              <Text style={[styles.cellHeader, { width: "18%" }]}>
                Service Type
              </Text>
              <Text
                style={[
                  styles.cellValue,
                  styles.cellValueLast,
                  { width: "32%" },
                ]}
              >
                {record.serviceType || "-"}
              </Text>
            </View>

            {/* Row 3: Phone & Data Transfer */}
            <View style={styles.tableRow}>
              <Text style={[styles.cellHeader, { width: "18%" }]}>
                Phone Number
              </Text>
              <Text style={[styles.cellValue, { width: "32%" }]}>
                {record.contactPhone || "N/A"}
              </Text>
              <Text style={[styles.cellHeader, { width: "18%" }]}>
                Data Transfer
              </Text>
              <Text
                style={[
                  styles.cellValue,
                  styles.cellValueLast,
                  { width: "32%" },
                ]}
              >
                {record.dataTransfer || "No"}
              </Text>
            </View>

            {/* Row 4: Key Dates */}
            <View style={[styles.tableRow, styles.lastTableRow]}>
              <Text style={[styles.cellHeader, { width: "18%" }]}>
                Est. Live Date
              </Text>
              <Text style={[styles.cellValue, { width: "32%" }]}>
                {record.estimatedLiveDate || "-"}
              </Text>
              <Text style={[styles.cellHeader, { width: "18%" }]}>
                Next Follow-Up
              </Text>
              <Text
                style={[
                  styles.cellValue,
                  styles.cellValueLast,
                  { width: "32%" },
                ]}
              >
                {record.nextScheduleDate || "-"}
              </Text>
            </View>
          </View>

          {/* 2. Scope Metrics Header Strip */}
          <View style={styles.metricsBar}>
            <View style={styles.metricCell}>
              <Text style={styles.metricLabel}>Branches</Text>
              <Text style={styles.metricValue}>
                {record.branchCount || "0"}
              </Text>
            </View>
            <View style={styles.metricCell}>
              <Text style={styles.metricLabel}>Locations</Text>
              <Text style={styles.metricValue}>
                {record.locationCount || "0"}
              </Text>
            </View>
            <View style={[styles.metricCell, styles.metricCellLast]}>
              <Text style={styles.metricLabel}>Total Users</Text>
              <Text style={styles.metricValue}>{record.usersCount || "0"}</Text>
            </View>
          </View>

          {/* 3. Assigned Personnel Table */}
          <View style={styles.tableContainer}>
            <View style={styles.tableHeaderBar}>
              <Text style={styles.tableHeaderText}>Assigned Personnel</Text>
            </View>
            <View style={styles.tagContainer}>
              {assigned.length > 0 ? (
                assigned.map((emp, i) => (
                  <View key={i} style={styles.tag}>
                    <Text style={styles.tagText}>{emp}</Text>
                  </View>
                ))
              ) : (
                <Text style={{ fontSize: 8, color: "#94a3b8", padding: 2 }}>
                  Unassigned
                </Text>
              )}
            </View>
          </View>

          {/* 4. Requirements & Customizations Table */}
          {record.hasNewRequirements && (
            <View style={styles.tableContainer} wrap={false}>
              <View style={styles.tableHeaderBar}>
                <Text style={styles.tableHeaderText}>
                  Requirements & Customizations
                </Text>
              </View>
              {requirements.length > 0 ? (
                requirements.map((req, i) => (
                  <View
                    key={i}
                    style={[
                      styles.tableRow,
                      i === requirements.length - 1 ? styles.lastTableRow : {},
                    ]}
                  >
                    <Text
                      style={[
                        styles.cellHeader,
                        { width: "30%", backgroundColor: "#ffffff" },
                      ]}
                    >
                      {req.module || "General"}
                    </Text>
                    <Text
                      style={[
                        styles.cellValue,
                        styles.cellValueLast,
                        { width: "70%" },
                      ]}
                    >
                      {req.description || "No description provided"}
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={styles.notesBlock}>
                  No requirements specified.
                </Text>
              )}
            </View>
          )}

          {/* 5. Modules Agreed Table */}
          {modulesAgreed.length > 0 && (
            <View style={styles.tableContainer} wrap={false}>
              <View style={styles.tableHeaderBar}>
                <Text style={styles.tableHeaderText}>Modules Agreed</Text>
              </View>
              <View style={styles.tagContainer}>
                {modulesAgreed.map((module, i) => (
                  <View key={i} style={styles.tag}>
                    <Text style={styles.tagText}>{module}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* 6. Add-Ons & Committed Products */}
          {committedProducts.length > 0 && (
            <View style={styles.tableContainer} wrap={false}>
              <View style={styles.tableHeaderBar}>
                <Text style={styles.tableHeaderText}>
                  Committed Add-Ons & Products
                </Text>
              </View>
              {committedProducts.map((product, i) => (
                <View
                  key={product.key}
                  style={[
                    styles.tableRow,
                    i === committedProducts.length - 1
                      ? styles.lastTableRow
                      : {},
                  ]}
                >
                  <Text
                    style={[
                      styles.cellHeader,
                      { width: "30%", backgroundColor: "#ffffff" },
                    ]}
                  >
                    {product.label} {product.committed ? "" : "(Optional)"}
                  </Text>
                  <Text
                    style={[
                      styles.cellValue,
                      styles.cellValueLast,
                      { width: "70%" },
                    ]}
                  >
                    {product.description || "Committed"}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* 7. E-Invoicing Specifications */}
          {(record.eInvoiceAgreedRate ||
            record.eInvoiceCount ||
            record.eInvoiceDescription) && (
            <View style={styles.tableContainer} wrap={false}>
              <View style={styles.tableHeaderBar}>
                <Text style={styles.tableHeaderText}>
                  E-Invoicing Specifications
                </Text>
              </View>
              <View style={styles.tableRow}>
                <Text style={[styles.cellHeader, { width: "25%" }]}>
                  Agreed Rate / Inv
                </Text>
                <Text style={[styles.cellValue, { width: "25%" }]}>
                  {record.eInvoiceAgreedRate
                    ? `${record.eInvoiceAgreedRate} ${record.eInvoiceRateCurrency || "Fils"}`
                    : "-"}
                </Text>
                <Text style={[styles.cellHeader, { width: "25%" }]}>
                  Invoice Count
                </Text>
                <Text
                  style={[
                    styles.cellValue,
                    styles.cellValueLast,
                    { width: "25%" },
                  ]}
                >
                  {record.eInvoiceCount || "-"}
                </Text>
              </View>
              {record.eInvoiceDescription && (
                <View style={[styles.tableRow, styles.lastTableRow]}>
                  <Text style={[styles.cellHeader, { width: "25%" }]}>
                    Description
                  </Text>
                  <Text
                    style={[
                      styles.cellValue,
                      styles.cellValueLast,
                      { width: "75%" },
                    ]}
                  >
                    {record.eInvoiceDescription}
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* 8. Legacy Data Transfer Details */}
          {record.dataTransfer === "Yes" && (
            <View style={styles.tableContainer} wrap={false}>
              <View style={styles.tableHeaderBar}>
                <Text style={styles.tableHeaderText}>
                  Data Migration Details
                </Text>
              </View>
              <View style={styles.tableRow}>
                <Text style={[styles.cellHeader, { width: "25%" }]}>
                  Old Software
                </Text>
                <Text style={[styles.cellValue, { width: "25%" }]}>
                  {record.dataTransferOldSoftware || "-"}
                </Text>
                <Text style={[styles.cellHeader, { width: "25%" }]}>
                  Volume / Details
                </Text>
                <Text
                  style={[
                    styles.cellValue,
                    styles.cellValueLast,
                    { width: "25%" },
                  ]}
                >
                  {record.dataTransferVolume || "-"}
                </Text>
              </View>
            </View>
          )}

          {/* 9. Additional Notes */}
          {record.details && (
            <View style={styles.tableContainer} wrap={false}>
              <View style={styles.tableHeaderBar}>
                <Text style={styles.tableHeaderText}>
                  Additional Details & Notes
                </Text>
              </View>
              <Text style={styles.notesBlock}>{record.details}</Text>
            </View>
          )}
        </View>

        {/* Page Numbering */}
        <Text
          style={styles.pageNumberText}
          render={({ pageNumber, totalPages }) =>
            `Page ${pageNumber} of ${totalPages}`
          }
          fixed
        />

        {/* Signatures Footer */}
        <View style={styles.signatureSection} fixed>
          <View style={styles.signatureCol}>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureLabel}>Salesperson Signature</Text>
          </View>
          <View style={styles.signatureCol}>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureLabel}>Client Authorization</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
};

export default SalesPersonRequirementPDF;
