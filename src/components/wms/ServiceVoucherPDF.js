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
    paddingBottom: 120,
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
  subtitleText: {
    fontSize: 9,
    fontWeight: "bold",
    marginTop: 2,
    color: "#333",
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
  followUpBox: {
    backgroundColor: "#fef9ee",
    borderWidth: 1,
    borderColor: "#f0d9a0",
    borderRadius: 4,
    padding: 10,
    marginBottom: 12,
  },
  followUpTitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#92400e",
    marginBottom: 6,
    textTransform: "uppercase",
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#f0d9a0",
  },
  followUpRow: {
    flexDirection: "row",
    marginBottom: 3,
  },
  followUpLabel: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#78350f",
    width: "30%",
  },
  followUpValue: {
    fontSize: 8,
    color: "#444",
  },
  assignedSection: {
    marginBottom: 12,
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
  signatureSection: {
    position: "absolute",
    bottom: 70,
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
    bottom: 68,
    left: 0,
    right: 0,
    textAlign: "center",
    fontSize: 8,
    color: "#444",
  },
  amcBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    textAlign: "center",
    fontSize: 8,
    fontWeight: "bold",
  },
  amcBadgeActive: {
    backgroundColor: "#dcfce7",
    color: "#166534",
  },
  amcBadgeInactive: {
    backgroundColor: "#ffedd5",
    color: "#9a3412",
  },
  paymentBox: {
    backgroundColor: "#f0f9ff",
    borderWidth: 1,
    borderColor: "#bae6fd",
    borderRadius: 4,
    padding: 10,
    marginBottom: 12,
  },
  paymentTitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#0c4a6e",
    marginBottom: 6,
    textTransform: "uppercase",
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#bae6fd",
  },
  paymentRow: {
    flexDirection: "row",
    marginBottom: 3,
  },
  paymentLabel: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#075985",
    width: "30%",
  },
  paymentValue: {
    fontSize: 8,
    color: "#444",
  },
  paymentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    fontSize: 8,
    fontWeight: "bold",
  },
  paymentBadgeReceived: {
    backgroundColor: "#dcfce7",
    color: "#166534",
  },
  paymentBadgePartial: {
    backgroundColor: "#fef9c3",
    color: "#854d0e",
  },
  paymentBadgePending: {
    backgroundColor: "#f3f4f6",
    color: "#6b7280",
  },
});

const ServiceVoucherPDF = ({
  record,
  REPORT_HEADER_IMAGE,
  REPORT_FOOTER_IMAGE,
}) => {
  if (!record) return <Document />;

  const companyName =
    localStorage.getItem("currentUserName") || "SERVICE VOUCHER";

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
          {/* Title */}
          <View style={styles.titleContainer}>
            <Text style={styles.mainTitle}>Service JOB CARD</Text>
          </View>

          {/* Ticket Info + Client Info */}
          <View style={styles.splitInfoContainer}>
            {/* Left: Client Details */}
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

            {/* Right: Ticket Meta */}
            <View style={styles.rightBox}>
              <View style={styles.metaRow}>
                <View style={styles.metaLabelCell}>
                  <Text>Ticket ID</Text>
                </View>
                <View style={styles.metaValueCell}>
                  <Text>{record.id || "-"}</Text>
                </View>
              </View>

              <View style={styles.metaRow}>
                <View style={styles.metaLabelCell}>
                  <Text>Date</Text>
                </View>
                <View style={styles.metaValueCell}>
                  <Text>{record.date || "-"}</Text>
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
                  <Text>AMC Status</Text>
                </View>
                <View style={styles.metaValueCell}>
                  <Text
                    style={[
                      styles.amcBadge,
                      record.amcStatus === "AMC"
                        ? styles.amcBadgeActive
                        : styles.amcBadgeInactive,
                    ]}
                  >
                    {record.amcStatus || "-"}
                  </Text>
                </View>
              </View>

              <View style={styles.metaRow}>
                <View style={styles.metaLabelCell}>
                  <Text>AMC Scope</Text>
                </View>
                <View style={styles.metaValueCell}>
                  <Text>{record.amcScope || "In Scope"}</Text>
                </View>
              </View>

              {/* {record.price && (
                <View style={styles.metaRow}>
                  <View style={styles.metaLabelCell}>
                    <Text>Price</Text>
                  </View>
                  <View style={styles.metaValueCell}>
                    <Text>{Number(record.price).toLocaleString()}</Text>
                  </View>
                </View>
              )} */}
            </View>
          </View>

          {/* Assigned Technicians */}
          <View style={styles.assignedSection}>
            <Text style={styles.label}>Assigned Technicians</Text>
            <View
              style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 4 }}
            >
              {record.assignedEmployees &&
              record.assignedEmployees.length > 0 ? (
                record.assignedEmployees.map((emp, i) => (
                  <View key={i} style={styles.techChip}>
                    <Text style={styles.techChipText}>{emp}</Text>
                  </View>
                ))
              ) : (
                <Text style={{ fontSize: 8, color: "#999" }}>Unassigned</Text>
              )}
            </View>
          </View>

          {/* Work Description */}
          <View style={styles.sectionBox}>
            <Text style={styles.sectionTitle}>JOB Description</Text>
            <Text style={styles.descriptionText}>
              {record.description || "No description provided."}
            </Text>
          </View>

          {/* Out of Scope Description */}
          {record.amcScope === "Out of Scope" &&
            record.outOfScopeDescription && (
              <View
                style={[
                  styles.sectionBox,
                  { backgroundColor: "#fef2f2", borderColor: "#fecaca" },
                ]}
              >
                <Text
                  style={[
                    styles.sectionTitle,
                    { color: "#991b1b", borderBottomColor: "#fecaca" },
                  ]}
                >
                  Out of Scope Details
                </Text>
                <Text style={styles.descriptionText}>
                  {record.outOfScopeDescription}
                </Text>
              </View>
            )}

          {/* Payment Section */}
          {(record.totalAmount ||
            record.receivedAmount ||
            record.paymentStatus) && (
            <View style={styles.paymentBox}>
              <Text style={styles.paymentTitle}>Payment Details</Text>
              {record.totalAmount && (
                <View style={styles.paymentRow}>
                  <Text style={styles.paymentLabel}>Total Amount:</Text>
                  <Text style={styles.paymentValue}>
                    {Number(record.totalAmount).toLocaleString()}
                  </Text>
                </View>
              )}
              {record.receivedAmount && (
                <View style={styles.paymentRow}>
                  <Text style={styles.paymentLabel}>Received:</Text>
                  <Text style={styles.paymentValue}>
                    {Number(record.receivedAmount).toLocaleString()}
                  </Text>
                </View>
              )}
              {record.totalAmount && (
                <View style={styles.paymentRow}>
                  <Text style={styles.paymentLabel}>Balance:</Text>
                  <Text style={styles.paymentValue}>
                    {(
                      Number(record.totalAmount) -
                      Number(record.receivedAmount || 0)
                    ).toLocaleString()}
                  </Text>
                </View>
              )}
              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Status:</Text>
                <Text
                  style={[
                    styles.paymentBadge,
                    record.paymentStatus === "Received"
                      ? styles.paymentBadgeReceived
                      : record.paymentStatus === "Partial"
                        ? styles.paymentBadgePartial
                        : styles.paymentBadgePending,
                  ]}
                >
                  {record.paymentStatus || "Pending"}
                </Text>
              </View>
            </View>
          )}

          {/* Follow-Up Section */}
          {record.requiresFollowUp && (
            <View style={styles.followUpBox}>
              <Text style={styles.followUpTitle}>Follow-Up Requirement</Text>
              <View style={styles.followUpRow}>
                <Text style={styles.followUpLabel}>Scheduled Date:</Text>
                <Text style={styles.followUpValue}>
                  {record.followUpDate || "-"}
                </Text>
              </View>
              <View style={styles.followUpRow}>
                <Text style={styles.followUpLabel}>Type:</Text>
                <Text style={styles.followUpValue}>
                  {record.followUpType || "-"}
                </Text>
              </View>
              <View style={styles.followUpRow}>
                <Text style={styles.followUpLabel}>Details:</Text>
                <Text style={styles.followUpValue}>
                  {record.followUpDescription || "N/A"}
                </Text>
              </View>
            </View>
          )}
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
            <Text style={styles.signatureLabel}>Technician Signature</Text>
          </View>
          <View style={styles.signatureCol}>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureLabel}>Client Signature</Text>
          </View>
        </View>

        {/* Footer Image */}
        {/* {REPORT_FOOTER_IMAGE && (
          <View style={styles.footerContainer} fixed>
            <Image src={REPORT_FOOTER_IMAGE} style={styles.footer_image} />
          </View>
        )} */}
      </Page>
    </Document>
  );
};

export default ServiceVoucherPDF;
