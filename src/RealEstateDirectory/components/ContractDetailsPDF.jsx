import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
  Font,
} from "@react-pdf/renderer";

Font.register({
  family: 'Helvetica',
  fonts: [
    { src: 'Helvetica' },
    { src: 'Helvetica-Bold', fontWeight: 'bold' },
  ],
});

const styles = StyleSheet.create({
  page: {
    size: "A4",
    paddingTop: 80,
    paddingBottom: 100,
    paddingLeft: 38,
    paddingRight: 38,
    fontFamily: "Helvetica",
    fontSize: 8,
    color: "#111111",
  },

  headerAbsolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },

  footerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
  },

  printedOnText: {
    fontSize: 6,
    color: '#888888',
    textAlign: 'center',
    marginTop: 2,
    marginBottom: 5,
  },

  paginationText: {
    fontSize: 6,
    color: '#888888',
    textAlign: 'center',
    marginTop: 2,
  },

  headerLine: {
    borderBottomWidth: 1,
    borderBottomColor: "#222222",
    marginTop: 5,
    marginBottom: 10,
    width: '100%',
  },

  titleContainer: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 15,
  },

  title: {
    fontSize: 14,
    fontWeight: 'bold',
    textDecoration: 'underline',
    marginBottom: 3,
  },

  infoContainer: {
    flexDirection: "row",
    marginBottom: 12,
  },

  infoColumn: {
    width: "50%",
  },

  infoRow: {
    flexDirection: "row",
    minHeight: 16,
    alignItems: "center",
  },

  infoLabel: {
    width: "31%",
    fontSize: 7.5,
  },

  infoColon: {
    width: "5%",
    fontSize: 7.5,
  },

  infoValue: {
    width: "64%",
    fontSize: 7.5,
  },

  receiptTable: {
    width: "100%",
    borderWidth: 0.8,
    borderColor: "#333333",
  },

  receiptHeader: {
    flexDirection: "row",
    minHeight: 24,
    backgroundColor: "#eeeeee",
    borderBottomWidth: 0.8,
    borderBottomColor: "#333333",
    alignItems: "center",
  },

  receiptHeaderCell: {
    fontSize: 7.5,
    fontWeight: "bold",
    textAlign: "center",
  },

  receiptRow: {
    flexDirection: "row",
    minHeight: 19,
    borderBottomWidth: 0.5,
    borderBottomColor: "#555555",
    alignItems: "center",
  },

  serialCell: {
    width: "7%",
    padding: 4,
    fontSize: 7,
    textAlign: "center",
    borderRightWidth: 0.5,
    borderRightColor: "#555555",
  },

  descriptionCell: {
    width: "68%",
    padding: 4,
    fontSize: 7,
    borderRightWidth: 0.5,
    borderRightColor: "#555555",
  },

  amountCell: {
    width: "25%",
    padding: 4,
    fontSize: 7,
    textAlign: "right",
  },

  grandTotalRow: {
    flexDirection: "row",
    minHeight: 22,
    alignItems: "center",
  },

  grandTotalLabel: {
    width: "75%",
    paddingRight: 5,
    fontSize: 7.5,
    fontWeight: "bold",
    textAlign: "right",
  },

  grandTotalAmount: {
    width: "25%",
    paddingRight: 5,
    fontSize: 7.5,
    fontWeight: "bold",
    textAlign: "right",
  },

  amountWordsContainer: {
    flexDirection: "row",
    marginTop: 13,
    marginBottom: 7,
  },

  amountWordsLabel: {
    width: "18%",
    fontSize: 7.5,
  },

  amountWordsColon: {
    width: "3%",
    fontSize: 7.5,
  },

  amountWordsValue: {
    width: "79%",
    fontSize: 7.5,
  },

  receivedContainer: {
    flexDirection: "row",
    marginBottom: 16,
  },

  receivedLabel: {
    width: "25%",
    fontSize: 7.5,
  },

  receivedColon: {
    width: "3%",
    fontSize: 7.5,
  },

  receivedValue: {
    width: "72%",
    fontSize: 7.5,
  },

  chequeTable: {
    width: "100%",
    borderWidth: 0.8,
    borderColor: "#333333",
    marginTop: 3,
  },

  chequeHeader: {
    flexDirection: "row",
    minHeight: 22,
    backgroundColor: "#eeeeee",
    borderBottomWidth: 0.8,
    borderBottomColor: "#333333",
    alignItems: "center",
  },

  chequeHeaderCell: {
    fontSize: 7,
    fontWeight: "bold",
    textAlign: "center",
  },

  chequeRow: {
    flexDirection: "row",
    minHeight: 19,
    borderBottomWidth: 0.5,
    borderBottomColor: "#555555",
    alignItems: "center",
  },

  chequeSerial: {
    width: "7%",
    textAlign: "center",
    fontSize: 7,
    padding: 3,
    borderRightWidth: 0.5,
    borderRightColor: "#555555",
  },

  chequeNumber: {
    width: "21%",
    textAlign: "center",
    fontSize: 7,
    padding: 3,
    borderRightWidth: 0.5,
    borderRightColor: "#555555",
  },

  chequeDate: {
    width: "20%",
    textAlign: "center",
    fontSize: 7,
    padding: 3,
    borderRightWidth: 0.5,
    borderRightColor: "#555555",
  },

  chequeBank: {
    width: "30%",
    textAlign: "center",
    fontSize: 7,
    padding: 3,
    borderRightWidth: 0.5,
    borderRightColor: "#555555",
  },

  chequeAmount: {
    width: "22%",
    textAlign: "right",
    fontSize: 7,
    padding: 3,
  },

  chequeTotalRow: {
    flexDirection: "row",
    minHeight: 20,
    alignItems: "center",
  },

  chequeTotalLabel: {
    width: "78%",
    textAlign: "right",
    paddingRight: 5,
    fontSize: 7,
    fontWeight: "bold",
  },

  chequeTotalAmount: {
    width: "22%",
    textAlign: "right",
    paddingRight: 5,
    fontSize: 7,
    fontWeight: "bold",
  },

  footer: {
    position: "absolute",
    left: 38,
    right: 38,
    bottom: 25,
  },

  notesContainer: {
    marginBottom: 16,
  },

  notesTitle: {
    fontSize: 7.5,
    marginBottom: 4,
  },

  notesText: {
    fontSize: 7,
    lineHeight: 1.4,
  },

  footerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  printedOn: {
    fontSize: 7,
  },

  companySign: {
    fontSize: 7.5,
    fontWeight: "bold",
    textAlign: "right",
  },

  footerCompany: {
    textAlign: "center",
    fontSize: 6.5,
    lineHeight: 1.35,
  },
});

const ContractDetailsPDF = ({
  data,
  selectedUnits,
  selectedBuilding,
  dateMetrics,
  financeTotals,
  currencyFromLocal,
  selectedBuildingID,
  rentAllocRows,
  logoSrc,
}) => {
  const fmt = (value) => {
    const number = Number(value);
    if (Number.isNaN(number)) {
      return "0.00";
    }
    return number.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const text = (value, fallback = "-") => {
    if (value === undefined || value === null || value === "") {
      return fallback;
    }
    return String(value);
  };

  const formatDate = (value) => {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return String(value);
    }
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const contract = data?.contract || {};
  const header = data?.header || {};

  const tenantName = contract.tenantName || header.name || data?.tenantName || "-";
  const buildingName = selectedBuilding?.BuildingName || contract.buildingName || selectedBuildingID || "-";

  const documentNo = header.documentNo || header.docNo || data?.documentNo || data?.docNo || "-";
  const receiptDate = header.receiptDate || header.refDate || data?.receiptDate || new Date();
  const paymentMode = header.paymentMode || data?.paymentMode || "Cheque";
  const contractNo = header.contractNo || header.refNo || contract.contractNo || "-";
  const contractPeriod = header.contractPeriod || data?.contractPeriod || dateMetrics?.contractPeriod || "-";
  const unit = header.unit || contract.unit || selectedUnits?.map?.((u) => u?.UnitName || u?.UnitNo || u?.unit)?.join(", ") || "-";
  const buildingCode = header.buildingCode || selectedBuilding?.BuildingCode || "-";
  const invoiceRefNo = header.invoiceRefNo || header.invoiceNo || data?.invoiceRefNo || "-";
  const documentDate = header.documentDate || header.date || data?.documentDate || null;
  const code = header.code || data?.code || "-";

  const rent = Number(contract.rent) || 0;
  const deposit = Number(contract.deposit) || 0;
  const ejariFee = Number(contract.ejariFee) || 0;
  const rentVat = Number(financeTotals?.vatAmt) || 0;

  const grandTotal = Number(financeTotals?.grandTotal ?? financeTotals?.total ?? data?.grandTotal) || rent + deposit + ejariFee + rentVat;

  const receiptItems = data?.receiptItems || data?.items || data?.details || [
    { description: "Basic Rent", amount: rent + rentVat },
    { description: "Refundable Deposit", amount: deposit },
    { description: "EJARI", amount: ejariFee },
  ];

  const chequeDetails = data?.cheques || data?.chequeDetails || header?.cheques || [];
  const chequeTotal = chequeDetails.reduce((sum, cheque) => sum + (Number(cheque?.amount) || 0), 0);

  const amountInWords = data?.amountInWords || financeTotals?.amountInWords || `${fmt(grandTotal)} AED`;

  let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : "-";

  const userFromLocal = JSON.parse(localStorage.getItem('currentUser'));
  const createdBy = userFromLocal?.[0]?.user || '-';

  return (
    <Document>
      <Page size="A4" style={styles.page}>

        <Image
          src={apiPaths_from_local_storage[0]?.REP_HEADER}
          style={styles.headerAbsolute}
        />

        <View style={styles.headerLine} />

        {/* TITLE */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>RECEIPT VOUCHER</Text>
        </View>

        <View style={styles.infoContainer}>
          <View style={styles.infoColumn}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Document No</Text>
              <Text style={styles.infoColon}>:</Text>
              <Text style={styles.infoValue}>{documentNo}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Receipt Date</Text>
              <Text style={styles.infoColon}>:</Text>
              <Text style={styles.infoValue}>{formatDate(receiptDate)}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Payment Mode</Text>
              <Text style={styles.infoColon}>:</Text>
              <Text style={styles.infoValue}>{paymentMode}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Towards Rent for Contract No</Text>
              <Text style={styles.infoColon}>:</Text>
              <Text style={styles.infoValue}>{contractNo}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Contract Period</Text>
              <Text style={styles.infoColon}>:</Text>
              <Text style={styles.infoValue}>{contractPeriod}</Text>
            </View>
          </View>

          <View style={styles.infoColumn}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Unit</Text>
              <Text style={styles.infoColon}>:</Text>
              <Text style={styles.infoValue}>{unit}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Building Code</Text>
              <Text style={styles.infoColon}>:</Text>
              <Text style={styles.infoValue}>{buildingCode}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Invoice Ref. No</Text>
              <Text style={styles.infoColon}>:</Text>
              <Text style={styles.infoValue}>{invoiceRefNo}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Document Date</Text>
              <Text style={styles.infoColon}>:</Text>
              <Text style={styles.infoValue}>{formatDate(documentDate)}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Code</Text>
              <Text style={styles.infoColon}>:</Text>
              <Text style={styles.infoValue}>{code}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Name</Text>
              <Text style={styles.infoColon}>:</Text>
              <Text style={styles.infoValue}>{tenantName}</Text>
            </View>
          </View>
        </View>

        <View style={styles.receiptTable}>
          <View style={styles.receiptHeader}>
            <View style={{ width: "7%" }}>
              <Text style={styles.receiptHeaderCell}>Sr.No.</Text>
            </View>
            <View style={{ width: "68%" }}>
              <Text style={styles.receiptHeaderCell}>Description</Text>
            </View>
            <View style={{ width: "25%" }}>
              <Text style={styles.receiptHeaderCell}>Amount in AED (Incl. VAT)</Text>
            </View>
          </View>

          {receiptItems?.map((item, index) => (
            <View style={styles.receiptRow} key={index}>
              <Text style={styles.serialCell}>{index + 1}</Text>
              <Text style={styles.descriptionCell}>{text(item?.description)}</Text>
              <Text style={styles.amountCell}>
                {fmt(item?.amount ?? item?.total ?? item?.value)}
              </Text>
            </View>
          ))}

          {Array.from({ length: Math.max(0, 7 - (receiptItems?.length || 0)) }).map((_, index) => (
            <View style={styles.receiptRow} key={`empty-${index}`}>
              <Text style={styles.serialCell}>{(receiptItems?.length || 0) + index + 1}</Text>
              <Text style={styles.descriptionCell}> </Text>
              <Text style={styles.amountCell}> </Text>
            </View>
          ))}

          <View style={styles.grandTotalRow}>
            <Text style={styles.grandTotalLabel}>Grand Total</Text>
            <Text style={styles.grandTotalAmount}>{fmt(grandTotal)}</Text>
          </View>
        </View>

        <View style={styles.amountWordsContainer}>
          <Text style={styles.amountWordsLabel}>Amount in Words</Text>
          <Text style={styles.amountWordsColon}>:</Text>
          <Text style={styles.amountWordsValue}>{amountInWords}</Text>
        </View>

        <View style={styles.receivedContainer}>
          <Text style={styles.receivedLabel}>Received (Cheque) from Mr./Mrs./M/s.</Text>
          <Text style={styles.receivedColon}>:</Text>
          <Text style={styles.receivedValue}>{tenantName}</Text>
        </View>

        {chequeDetails.length > 0 && (
          <View style={styles.chequeTable}>
            <View style={styles.chequeHeader}>
              <View style={{ width: "7%" }}>
                <Text style={styles.chequeHeaderCell}>Sr.No.</Text>
              </View>
              <View style={{ width: "21%" }}>
                <Text style={styles.chequeHeaderCell}>Cheque No.</Text>
              </View>
              <View style={{ width: "20%" }}>
                <Text style={styles.chequeHeaderCell}>Cheque Date</Text>
              </View>
              <View style={{ width: "30%" }}>
                <Text style={styles.chequeHeaderCell}>Bank</Text>
              </View>
              <View style={{ width: "22%" }}>
                <Text style={styles.chequeHeaderCell}>Amount in AED</Text>
              </View>
            </View>

            {chequeDetails.map((cheque, index) => (
              <View style={styles.chequeRow} key={index}>
                <Text style={styles.chequeSerial}>{index + 1}</Text>
                <Text style={styles.chequeNumber}>{text(cheque?.chequeNo || cheque?.ChequeNo)}</Text>
                <Text style={styles.chequeDate}>{formatDate(cheque?.chequeDate || cheque?.ChequeDate)}</Text>
                <Text style={styles.chequeBank}>{text(cheque?.bank || cheque?.Bank)}</Text>
                <Text style={styles.chequeAmount}>{fmt(cheque?.amount || cheque?.Amount)}</Text>
              </View>
            ))}

            <View style={styles.chequeTotalRow}>
              <Text style={styles.chequeTotalLabel}>Grand Total</Text>
              <Text style={styles.chequeTotalAmount}>{fmt(chequeTotal)}</Text>
            </View>
          </View>
        )}

        {/* NOTES */}
        <View style={styles.notesContainer}>
          <Text style={styles.notesTitle}>Notes :</Text>
          <Text style={styles.notesText}>{text(data?.notes, "Cheque subject to realization")}</Text>
        </View>

        <View style={styles.footerContainer}>
          <Image
            style={{ paddingHorizontal: 8, width: '100%' }}
            src={apiPaths_from_local_storage[0]?.REP_FOOTER}
          />
          <Text style={styles.printedOnText}>
            Printed on: {formatDate(data?.printedOn || new Date())}
          </Text>
          <Text style={styles.paginationText}>Page 1 of 1</Text>
        </View>

      </Page>
    </Document>
  );
};

export default ContractDetailsPDF;
