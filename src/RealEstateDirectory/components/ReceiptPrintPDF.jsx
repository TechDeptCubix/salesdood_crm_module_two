import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
  Image
} from '@react-pdf/renderer';
import dayjs from 'dayjs';

Font.register({
  family: 'Helvetica',
  fonts: [
    { src: 'Helvetica' },
    { src: 'Helvetica-Bold', fontWeight: 'bold' },
  ],
});

const styles = StyleSheet.create({
  page: {
    size: 'A4',
    paddingTop: 80,
    paddingBottom: 100,
    paddingLeft: 40,
    paddingRight: 40,
    fontFamily: 'Helvetica',
    fontSize: 8,
    color: '#111111',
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
    borderBottomColor: '#111111',
    marginTop: 5,
    marginBottom: 7,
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
  referenceContainer: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  referenceLeft: {
    width: '50%',
  },
  referenceRight: {
    width: '50%',
  },
  refRow: {
    flexDirection: 'row',
    marginBottom: 3,
  },
  refLabel: {
    fontSize: 7,
    fontWeight: 'bold',
    width: '30%',
  },
  refValue: {
    fontSize: 7,
    width: '70%',
  },
  customerSection: {
    width: '100%',
    marginBottom: 8,
  },
  table: {
    width: '100%',
    borderWidth: 0.5,
    borderColor: '#999999',
    marginTop: 5,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#eeeeee',
    borderBottomWidth: 0.5,
    borderBottomColor: '#999999',
    minHeight: 18,
    alignItems: 'center',
  },
  tableHeaderCell: {
    fontSize: 6.5,
    fontWeight: 'bold',
    textAlign: 'center',
    padding: 3,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 0.3,
    borderBottomColor: '#cccccc',
    minHeight: 16,
    alignItems: 'center',
  },
  tableCell: {
    fontSize: 6.5,
    padding: 3,
  },
  totalsBox: {
    backgroundColor: '#f0f0f0',
    borderWidth: 0.5,
    borderColor: '#999999',
    borderRadius: 3,
    padding: 8,
    marginTop: 8,
    alignItems: 'flex-end',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '50%',
    marginBottom: 3,
  },
  totalLabel: {
    fontSize: 7.5,
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: 7.5,
    fontWeight: 'bold',
  },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '50%',
    borderTopWidth: 0.5,
    borderTopColor: '#999999',
    paddingTop: 3,
    marginTop: 3,
  },
  noteSection: {
    marginTop: 12,
  },
  noteText: {
    fontSize: 7,
    lineHeight: 1.5,
    marginBottom: 3,
  },
});

const fmt = (value) => {
  const num = Number(value);
  if (isNaN(num)) return '0.00';
  return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const ReceiptPrintPDF = ({ data }) => {
  let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : "-";

  const userFromLocal = JSON.parse(localStorage.getItem('currentUser'));
  const createdBy = userFromLocal?.[0]?.user || '-';

  const rvNo = data?.RV_No || '-';
  const rvDate = data?.Date ? dayjs(data.Date).format('DD/MM/YYYY') : '-';
  const description = data?.Description || '-';
  const amount = Number(data?.amount || 0);
  const currency = data?.curno || 'AED';
  const chequeNo = data?.chqno || '-';
  const chequeDate = data?.chqdate ? dayjs(data.chqdate).format('DD/MM/YYYY') : '-';
  const bankCode = data?.bankcode || '-';
  const type = data?.type || '-';
  const contractNo = data?.contractno || '-';
  const building = data?.Building || '-';
  const buildingCode = data?.bcode || building;
  const status = data?.status || '-';
  const tenant = data?.Tenant || '-';

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Image
          src={apiPaths_from_local_storage[0]?.REP_HEADER}
          style={styles.headerAbsolute}
        />

        <View style={styles.headerLine} />

        <View style={styles.titleContainer}>
          <Text style={styles.title}>RECEIPT VOUCHER</Text>
        </View>

        <View style={styles.referenceContainer}>
          <View style={styles.referenceLeft}>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Receipt No:</Text>
              <Text style={styles.refValue}>{rvNo}</Text>
            </View>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Receipt Date:</Text>
              <Text style={styles.refValue}>{rvDate}</Text>
            </View>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Contract No:</Text>
              <Text style={styles.refValue}>{contractNo}</Text>
            </View>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Building:</Text>
              <Text style={styles.refValue}>{building}</Text>
            </View>
          </View>
          <View style={styles.referenceRight}>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Type:</Text>
              <Text style={styles.refValue}>{type}</Text>
            </View>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Status:</Text>
              <Text style={styles.refValue}>{status}</Text>
            </View>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Prepared By:</Text>
              <Text style={styles.refValue}>{createdBy}</Text>
            </View>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Printed On:</Text>
              <Text style={styles.refValue}>{dayjs().format('DD/MM/YYYY HH:mm')}</Text>
            </View>
          </View>
        </View>

        <View style={styles.customerSection}>
          <View style={styles.headerLine} />
          <View style={styles.refRow}>
            <Text style={styles.refLabel}>Tenant Name:</Text>
            <Text style={styles.refValue}>{tenant}</Text>
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, { width: '5%', textAlign: 'center' }]}>Sl</Text>
            <Text style={[styles.tableHeaderCell, { width: '10%' }]}>Date</Text>
            <Text style={[styles.tableHeaderCell, { width: '12%' }]}>Contract No</Text>
            <Text style={[styles.tableHeaderCell, { width: '12%' }]}>Bldg Code</Text>
            <Text style={[styles.tableHeaderCell, { width: '20%' }]}>Description</Text>
            <Text style={[styles.tableHeaderCell, { width: '10%' }]}>Cheque No</Text>
            <Text style={[styles.tableHeaderCell, { width: '8%', textAlign: 'center' }]}>Type</Text>
            <Text style={[styles.tableHeaderCell, { width: '8%', textAlign: 'center' }]}>Currency</Text>
            <Text style={[styles.tableHeaderCell, { width: '15%', textAlign: 'right' }]}>Amount</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: '5%', textAlign: 'center' }]}>1</Text>
            <Text style={[styles.tableCell, { width: '10%' }]}>{rvDate}</Text>
            <Text style={[styles.tableCell, { width: '12%' }]}>{contractNo}</Text>
            <Text style={[styles.tableCell, { width: '12%' }]}>{buildingCode}</Text>
            <Text style={[styles.tableCell, { width: '20%' }]}>{description}</Text>
            <Text style={[styles.tableCell, { width: '10%' }]}>{chequeNo}</Text>
            <Text style={[styles.tableCell, { width: '8%', textAlign: 'center' }]}>{type}</Text>
            <Text style={[styles.tableCell, { width: '8%', textAlign: 'center' }]}>{currency}</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(amount)}</Text>
          </View>
        </View>

        <View style={styles.totalsBox}>
          <View style={styles.grandTotalRow}>
            <Text style={[styles.totalLabel, { fontSize: 9 }]}>TOTAL AMOUNT:</Text>
            <Text style={[styles.totalValue, { fontSize: 9 }]}>{fmt(amount)} {currency}</Text>
          </View>
        </View>

        <View style={styles.noteSection}>
          <Text style={styles.noteText}>This is a computer-generated receipt. No signature required.</Text>
        </View>

        <View style={styles.footerContainer}>
          <Image
            style={{ paddingHorizontal: 8, width: '100%' }}
            src={apiPaths_from_local_storage[0]?.REP_FOOTER}
          />
          <Text style={styles.printedOnText}>
            Printed on: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
          </Text>
          <Text style={styles.paginationText}>Page 1 of 1</Text>
        </View>
      </Page>
    </Document>
  );
};

export default ReceiptPrintPDF;
