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
  contentWrapper: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },
  titleContainer: {
    alignItems: "center",
    marginBottom: 12,
    paddingBottom: 6,
    marginTop: 8,
  },
  mainTitle: {
    fontSize: 16,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  splitInfoContainer: {
    flexDirection: "row",
    marginBottom: 14,
    paddingVertical: 4,
  },
  leftBox: {
    flex: 1.2,
    paddingRight: 10,
  },
  rightBox: {
    flex: 1,
  },
  label: {
    fontSize: 7,
    color: "#201f1fff",
    textTransform: "uppercase",
    marginBottom: 3,
    fontWeight: "bold",
  },
  value: {
    fontSize: 9,
    fontWeight: "bold",
  },
  metaRow: {
    flexDirection: "row",
    minHeight: 18,
    alignItems: "center",
  },
  metaLabelCell: {
    width: "45%",
    paddingVertical: 2,
    fontSize: 7,
    color: "#201f1fff",
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  metaValueCell: {
    width: "55%",
    paddingVertical: 2,
    fontSize: 9,
    fontWeight: "bold",
  },
  sectionBox: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 4,
    padding: 10,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: "bold",
    textTransform: "uppercase",
    marginBottom: 8,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    color: "#333",
  },
  descriptionText: {
    fontSize: 9,
    color: "#444",
    lineHeight: 1.5,
  },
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
    borderBottomColor: "#000",
    marginBottom: 4,
  },
  signatureLabel: {
    fontSize: 8,
    fontWeight: "bold",
    textAlign: "center",
  },
  pageNumberText: {
    position: "absolute",
    bottom: 8,
    left: 0,
    right: 0,
    textAlign: "center",
    fontSize: 8,
    color: "#444",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    textAlign: "center",
    fontSize: 8,
    fontWeight: "bold",
  },
  statusBadgePending: {
    backgroundColor: "#f3f4f6",
    color: "#6b7280",
  },
  statusBadgeInProgress: {
    backgroundColor: "#dbeafe",
    color: "#1e40af",
  },
  statusBadgeCompleted: {
    backgroundColor: "#dcfce7",
    color: "#166534",
  },
  statusBadgeOnHold: {
    backgroundColor: "#fef9c3",
    color: "#854d0e",
  },
  infoBox: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 4,
    padding: 10,
    marginBottom: 12,
  },
  infoBoxTitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#334155",
    marginBottom: 6,
    textTransform: "uppercase",
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  infoRow: {
    flexDirection: "row",
    marginBottom: 3,
  },
  infoLabel: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#475569",
    width: "35%",
  },
  infoValue: {
    fontSize: 8,
    color: "#334155",
  },
  requirementBox: {
    backgroundColor: "#f0fdf4",
    borderWidth: 1,
    borderColor: "#bbf7d0",
    borderRadius: 4,
    padding: 10,
    marginBottom: 12,
  },
  requirementTitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#166534",
    marginBottom: 6,
    textTransform: "uppercase",
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#bbf7d0",
  },
  reqRow: {
    flexDirection: "row",
    marginBottom: 4,
    paddingBottom: 4,
    // borderBottomWidth: 1,
    // borderBottomColor: "#e2e8f0",
  },
  reqModule: {
    width: "30%",
    fontSize: 8,
    fontWeight: "bold",
    color: "#166534",
  },
  reqDesc: {
    width: "70%",
    fontSize: 8,
    color: "#444",
  },
  dataTransferBox: {
    backgroundColor: "#faf5ff",
    borderWidth: 1,
    borderColor: "#d8b4fe",
    borderRadius: 4,
    padding: 10,
    marginBottom: 12,
  },
  dataTransferTitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#7e22ce",
    marginBottom: 6,
    textTransform: "uppercase",
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#d8b4fe",
  },
  scheduleBox: {
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#bfdbfe",
    borderRadius: 4,
    padding: 10,
    marginBottom: 2,
  },
  scheduleTitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#1e40af",
    marginBottom: 6,
    textTransform: "uppercase",
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#bfdbfe",
  },
  techChip: {
    display: "inline",
    backgroundColor: "#e0f2fe",
    borderWidth: 1,
    borderColor: "#bae6fd",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginRight: 6,
    marginBottom: 4,
  },
  techChipText: {
    fontSize: 8,
    color: "#0369a1",
    fontWeight: "bold",
  },
  eInvoiceBox: {
    backgroundColor: "#ecfeff",
    borderWidth: 1,
    borderColor: "#a5f3fc",
    borderRadius: 4,
    padding: 10,
    marginBottom: 12,
  },
  eInvoiceTitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#155e75",
    marginBottom: 6,
    textTransform: "uppercase",
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#a5f3fc",
  },
  agreedBox: {
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#bfdbfe",
    borderRadius: 4,
    padding: 10,
    marginBottom: 12,
  },
  agreedTitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#1e40af",
    marginBottom: 6,
    textTransform: "uppercase",
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#bfdbfe",
  },
  addOnBox: {
    backgroundColor: "#fffbeb",
    borderWidth: 1,
    borderColor: "#fde68a",
    borderRadius: 4,
    padding: 10,
    marginBottom: 12,
  },
  addOnTitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#92400e",
    marginBottom: 6,
    textTransform: "uppercase",
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#fde68a",
  },
  addOnRow: {
    flexDirection: "row",
    marginBottom: 4,
    paddingBottom: 4,
  },
  addOnName: {
    width: "30%",
    fontSize: 8,
    fontWeight: "bold",
    color: "#92400e",
  },
  addOnDesc: {
    width: "70%",
    fontSize: 8,
    color: "#444",
  },
  moduleChip: {
    display: "inline",
    backgroundColor: "#dbeafe",
    borderWidth: 1,
    borderColor: "#93c5fd",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginRight: 6,
    marginBottom: 4,
  },
  moduleChipText: {
    fontSize: 8,
    color: "#1e40af",
    fontWeight: "bold",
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

  const getStatusStyle = (status) => {
    switch (status) {
      case "Completed":
        return [styles.statusBadge, styles.statusBadgeCompleted];
      case "In Progress":
        return [styles.statusBadge, styles.statusBadgeInProgress];
      case "On Hold":
        return [styles.statusBadge, styles.statusBadgeOnHold];
      default:
        return [styles.statusBadge, styles.statusBadgePending];
    }
  };

  const assigned = record.assignedEmployees || [];
  const requirements = record.hasNewRequirements ? record.requirements || [] : [];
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
        {REPORT_HEADER_IMAGE && (
          <View style={styles.headerSpace} fixed>
            <Image src={REPORT_HEADER_IMAGE} style={styles.header_image} />
          </View>
        )}

        <View style={styles.contentWrapper}>
          <View style={styles.titleContainer}>
            <Text style={styles.mainTitle}>Salesperson Requirement Form</Text>
          </View>

          {/* Client Info + Meta */}
          <View style={styles.splitInfoContainer}>
            <View style={styles.leftBox}>
              <Text style={styles.label}>Client / Account</Text>
              <Text style={[styles.value, { fontSize: 10, marginBottom: 6 }]}>
                {record.clientName || "-"}
              </Text>

              <Text style={styles.label}>Contact Person</Text>
              <Text style={styles.value}>{record.contactPerson || "-"}</Text>

              <View style={{ marginTop: 4 }}>
                <Text style={styles.label}>Phone</Text>
                <Text style={styles.value}>{record.contactPhone || "N/A"}</Text>
              </View>
            </View>

            <View style={styles.rightBox}>
              <View style={styles.metaRow}>
                <View style={styles.metaLabelCell}>
                  <Text>Requirement ID</Text>
                </View>
                <View style={styles.metaValueCell}>
                  <Text>{record.id || "-"}</Text>
                </View>
              </View>

              {/* <View style={styles.metaRow}>
                <View style={styles.metaLabelCell}>
                  <Text>Status</Text>
                </View>
                <View style={styles.metaValueCell}>
                  <Text style={getStatusStyle(record.status)}>
                    {record.status || "-"}
                  </Text>
                </View>
              </View> */}

              <View style={styles.metaRow}>
                <View style={styles.metaLabelCell}>
                  <Text>Service Category</Text>
                </View>
                <View style={styles.metaValueCell}>
                  <Text>{record.serviceCategory || "-"}</Text>
                </View>
              </View>

              <View style={styles.metaRow}>
                <View style={styles.metaLabelCell}>
                  <Text>Service Type</Text>
                </View>
                <View style={styles.metaValueCell}>
                  <Text>{record.serviceType || "-"}</Text>
                </View>
              </View>

              <View style={styles.metaRow}>
                <View style={styles.metaLabelCell}>
                  <Text>Data Transfer</Text>
                </View>
                <View style={styles.metaValueCell}>
                  <Text>{record.dataTransfer || "No"}</Text>
                </View>
              </View>

              <View style={styles.metaRow}>
                <View style={styles.metaLabelCell}>
                  <Text>Est. Live Date</Text>
                </View>
                <View style={styles.metaValueCell}>
                  <Text>{record.estimatedLiveDate || "-"}</Text>
                </View>
              </View>
              <View style={styles.metaRow}>
                <View style={styles.metaLabelCell}>
                  <Text>Next Follow-up Date</Text>
                </View>
                <View style={styles.metaValueCell}>
                  <Text>{record.nextScheduleDate || "-"}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Branch / Location / Users Counts */}
          <View style={styles.infoBox}>
            {/* <Text style={styles.infoBoxTitle}>Scope Overview</Text> */}
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.infoLabel}>Branches</Text>
                <Text
                  style={[
                    styles.infoValue,
                    { fontSize: 12, fontWeight: "bold" },
                  ]}
                >
                  {record.branchCount || "-"}
                </Text>
              </View>
              <View
                style={{
                  flex: 1,
                  borderLeftWidth: 1,
                  borderLeftColor: "#e2e8f0",
                  paddingLeft: 10,
                }}
              >
                <Text style={styles.infoLabel}>Locations</Text>
                <Text
                  style={[
                    styles.infoValue,
                    { fontSize: 12, fontWeight: "bold" },
                  ]}
                >
                  {record.locationCount || "-"}
                </Text>
              </View>
              <View
                style={{
                  flex: 1,
                  borderLeftWidth: 1,
                  borderLeftColor: "#e2e8f0",
                  paddingLeft: 10,
                }}
              >
                <Text style={styles.infoLabel}>Users</Text>
                <Text
                  style={[
                    styles.infoValue,
                    { fontSize: 12, fontWeight: "bold" },
                  ]}
                >
                  {record.usersCount || "-"}
                </Text>
              </View>
            </View>
          </View>

          {/* Assigned Technicians */}
          <View style={{ marginBottom: 12 }}>
            <Text style={styles.label}>Assigned Person(s)</Text>
            <View
              style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 4 }}
            >
              {assigned.length > 0 ? (
                assigned.map((emp, i) => (
                  <View key={i} style={styles.techChip}>
                    <Text style={styles.techChipText}>{emp}</Text>
                  </View>
                ))
              ) : (
                <Text style={{ fontSize: 8, color: "#999" }}>Unassigned</Text>
              )}
            </View>
          </View>

          {/* Requirements */}
          {record.hasNewRequirements && (
            <View style={styles.requirementBox}>
              <Text style={styles.requirementTitle}>
                Requirements &amp; Customizations
              </Text>
              {requirements.length > 0 ? (
                requirements.map((req, i) => (
                  <View key={i} style={styles.reqRow}>
                    <Text style={styles.reqModule}>{req.module || "-"}:</Text>
                    <Text style={styles.reqDesc}>
                      {req.description || "No description"}
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={styles.descriptionText}>
                  No requirements specified.
                </Text>
              )}
            </View>
          )}

          {/* Modules Agreed */}
          {modulesAgreed.length > 0 && (
            <View style={styles.agreedBox}>
              <Text style={styles.agreedTitle}>Modules Agreed</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                {modulesAgreed.map((module, i) => (
                  <View key={i} style={styles.moduleChip}>
                    <Text style={styles.moduleChipText}>{module}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Add on Committed */}
          {committedProducts.length > 0 && (
            <View style={styles.addOnBox}>
              <Text style={styles.addOnTitle}>Add on Committed</Text>
              {committedProducts.map((product) => (
                <View key={product.key} style={styles.addOnRow}>
                  <Text style={styles.addOnName}>
                    {product.committed ? `${product.label}:` : `${product.label} (Optional):`}
                  </Text>
                  <Text style={styles.addOnDesc}>
                    {product.description || "Committed"}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* E-Invoicing */}
          {(record.eInvoiceAgreedRate ||
            record.eInvoiceCount ||
            record.eInvoiceDescription) && (
            <View style={styles.eInvoiceBox}>
              <Text style={styles.eInvoiceTitle}>E-Invoicing</Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Agreed Rate / Invoice:</Text>
                <Text style={styles.infoValue}>
                  {record.eInvoiceAgreedRate || "-"}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Invoice Count:</Text>
                <Text style={styles.infoValue}>
                  {record.eInvoiceCount || "-"}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Description:</Text>
                <Text style={styles.infoValue}>
                  {record.eInvoiceDescription || "-"}
                </Text>
              </View>
            </View>
          )}

          {/* Data Transfer */}
          {record.dataTransfer === "Yes" && (
            <View style={styles.dataTransferBox}>
              <Text style={styles.dataTransferTitle}>
                Data Transfer Details
              </Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Old Software:</Text>
                <Text style={styles.infoValue}>
                  {record.dataTransferOldSoftware || "-"}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Volume / Details:</Text>
                <Text style={styles.infoValue}>
                  {record.dataTransferVolume || "-"}
                </Text>
              </View>
            </View>
          )}

          {/* Details */}
          {record.details && (
            <View style={styles.sectionBox}>
              <Text style={styles.sectionTitle}>
                Additional Details / Notes
              </Text>
              <Text style={styles.descriptionText}>{record.details}</Text>
            </View>
          )}

          {/* Schedule */}
          {/* <View style={styles.scheduleBox}>
            <Text style={styles.scheduleTitle}>Schedule</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Next Schedule Date:</Text>
              <Text style={styles.infoValue}>
                {record.nextScheduleDate || "-"}
              </Text>
            </View>
          </View> */}
        </View>

        {/* Page Number */}
        <Text
          style={styles.pageNumberText}
          render={({ pageNumber, totalPages }) =>
            `Page ${pageNumber} of ${totalPages}`
          }
        />

        {/* Signature Section */}
        <View style={styles.signatureSection}>
          <View style={styles.signatureCol}>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureLabel}>Salesperson Signature</Text>
          </View>
          <View style={styles.signatureCol}>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureLabel}>Client Signature</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
};

export default SalesPersonRequirementPDF;
