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
    paddingTop: 70,
    paddingBottom: 80,
    paddingLeft: 35,
    paddingRight: 35,
    fontFamily: 'Helvetica',
    fontSize: 7,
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
    marginTop: 3,
    marginBottom: 5,
    width: '100%',
  },
  titleContainer: {
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 8,
  },
  title: {
    fontSize: 12,
    fontWeight: 'bold',
    textDecoration: 'underline',
    marginBottom: 2,
  },
  sectionDivider: {
    borderTopWidth: 1.5,
    borderTopColor: '#111111',
    marginTop: 12,
    marginBottom: 8,
    paddingTop: 8,
    width: '100%',
  },
  referenceContainer: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  receiptContainer: {
    // flexDirection: 'row',
    marginTop: 24,
  },

  referenceLeft: {
    width: '50%',
  },

  referenceRight: {
    width: '50%',
  },

  refRow: {
    flexDirection: 'row',
    marginBottom: 2,
  },

  refLabel: {
    fontSize: 6.5,
    fontWeight: 'bold',
    width: '30%',
  },
 
  refValue: {
    fontSize: 6.5,
    width: '70%',
  },
 
  customerSection: {
    width: '100%',
    marginBottom: 5,
  },
  table: {
    width: '100%',
    borderWidth: 0.5,
    borderColor: '#999999',
    marginTop: 4,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#eeeeee',
    borderBottomWidth: 0.5,
    borderBottomColor: '#999999',
    minHeight: 14,
    alignItems: 'center',
  },
  tableHeaderCell: {
    fontSize: 6,
    fontWeight: 'bold',
    textAlign: 'center',
    padding: 2,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 0.3,
    borderBottomColor: '#cccccc',
    minHeight: 13,
    alignItems: 'center',
  },
  tableCell: {
    fontSize: 6,
    padding: 2,
  },
  totalsBox: {
    backgroundColor: '#f0f0f0',
    borderWidth: 0.5,
    borderColor: '#999999',
    borderRadius: 3,
    padding: 5,
    marginTop: 5,
    alignItems: 'flex-end',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '50%',
    marginBottom: 2,
  },
  totalLabel: {
    fontSize: 7,
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: 7,
    fontWeight: 'bold',
  },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '50%',
    borderTopWidth: 0.5,
    borderTopColor: '#999999',
    paddingTop: 2,
    marginTop: 2,
  },
  noteSection: {
    marginTop: 5,
  },
  noteText: {
    fontSize: 6,
    lineHeight: 1.3,
    marginBottom: 2,
  },
});

const fmt = (value) => {
  const num = Number(value);
  if (isNaN(num)) return '0.00';
  return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const ReceiptWithInvoicePDF = ({ receiptData, contractData }) => {
  let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : "-";

  const userFromLocal = JSON.parse(localStorage.getItem('currentUser'));
  const createdBy = userFromLocal?.[0]?.user || '-';

  const rvNo = receiptData?.RV_No || '-';
  const rvDate = receiptData?.Date ? dayjs(receiptData.Date).format('DD/MM/YYYY') : '-';
  const description = receiptData?.Description || '-';
  const amount = Number(receiptData?.amount || 0);
  const currency = receiptData?.curno || 'AED';
  const chequeNo = receiptData?.chqno || '-';
  const type = receiptData?.type || '-';
  const contractNo = receiptData?.contractno || '-';
  const building = receiptData?.Building || '-';
  const status = receiptData?.status || '-';
  const tenant = receiptData?.Tenant || '-';

  const contract = contractData || {};
  const tenantName = contract.Tenant || '-';
  const tenantAccount = contract.Account || '-';
  const tenantTRN = contract.TRN || '-';
  const contractBuilding = contract.Building || '-';
  const periodFrom = contract.PeriodFrom ? dayjs(contract.PeriodFrom).format('DD/MM/YYYY') : '-';
  const periodTo = contract.PeriodTo ? dayjs(contract.PeriodTo).format('DD/MM/YYYY') : '-';
  const rent = Number(contract.Rent) || 0;
  const rentVat = Number(contract.RentVat) || 0;
  const deposit = Number(contract.Deposit) || 0;
  const serviceCharge = Number(contract.TaxSplit) || 0;
  const ejariFee = Number(contract.MaintSplit) || 0;
  const commissionFee = Number(contract.Commission || contract.commi) || 0;
  const commissionVat = Number(contract.CommissionVat) || 0;

  const totalAmount = rent + rentVat + serviceCharge + ejariFee + commissionFee + commissionVat;

  const rentVatPerc = rent > 0 ? Math.round((rentVat / rent) * 100) : 0;
  const commissionVatPerc = commissionFee > 0 ? Math.round((commissionVat / commissionFee) * 100) : 0;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Image
          src={apiPaths_from_local_storage[0]?.REP_HEADER}
          style={styles.headerAbsolute}
        />

        <View style={styles.headerLine} />

        {/* INVOICE SECTION */}
        {/* <View style={styles.titleContainer}>
          <Text style={styles.title}>TENANCY INVOICE</Text>
        </View> */}

         <View style={styles.titleContainer}>
          <Text style={styles.title}>RECEIPT VOUCHER</Text>
        </View>

        <View style={styles.referenceContainer}>
          <View style={styles.referenceLeft}>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Invoice Date:</Text>
              <Text style={styles.refValue}>{rvDate}</Text>
            </View>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>TC No:</Text>
              <Text style={styles.refValue}>{contractNo}</Text>
            </View>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Contract Start:</Text>
              <Text style={styles.refValue}>{periodFrom}</Text>
            </View>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Contract End:</Text>
              <Text style={styles.refValue}>{periodTo}</Text>
            </View>
          </View>
          <View style={styles.referenceRight}>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Building:</Text>
              <Text style={styles.refValue}>{contractBuilding || '-'}</Text>
            </View>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Prepared By:</Text>
              <Text style={styles.refValue}>{createdBy || '-'}</Text>
            </View>
          </View>
        </View>

        <View style={styles.customerSection}>
          <View style={styles.headerLine} />
          <View style={styles.refRow}>
            <Text style={styles.refLabel}>Customer Name:</Text>
            <Text style={styles.refValue}>{tenantName}</Text>
          </View>
          <View style={styles.refRow}>
            <Text style={styles.refLabel}>Customer No:</Text>
            <Text style={styles.refValue}>{tenantAccount || '-'}</Text>
          </View>
          <View style={styles.refRow}>
            <Text style={styles.refLabel}>TRN:</Text>
            <Text style={styles.refValue}>{tenantTRN || '-'}</Text>
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, { width: '35%' }]}>Description</Text>
            <Text style={[styles.tableHeaderCell, { width: '15%' }]}>Discount</Text>
            <Text style={[styles.tableHeaderCell, { width: '15%' }]}>Taxable Amount</Text>
            <Text style={[styles.tableHeaderCell, { width: '10%' }]}>VAT %</Text>
            <View style={[styles.tableHeaderCell, { width: '10%', flexDirection: 'column' }]}>
              <Text>VAT</Text>
              <Text>Amount</Text>
            </View>
            <Text style={[styles.tableHeaderCell, { width: '15%' }]}>Total</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: '35%' }]}>{periodFrom}-{periodTo} Rent</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>-</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(rent)}</Text>
            <Text style={[styles.tableCell, { width: '10%', textAlign: 'right' }]}>{rentVatPerc}%</Text>
            <Text style={[styles.tableCell, { width: '10%', textAlign: 'right' }]}>{fmt(rentVat)}</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(rent + rentVat)}</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: '35%' }]}>{periodFrom}-{periodTo} S.C</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>-</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(serviceCharge)}</Text>
            <Text style={[styles.tableCell, { width: '10%', textAlign: 'right' }]}>Exempted</Text>
            <Text style={[styles.tableCell, { width: '10%', textAlign: 'right' }]}>{fmt(0)}</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(serviceCharge)}</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: '35%' }]}>{periodFrom}-{periodTo} Ejari Fee</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>-</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(ejariFee)}</Text>
            <Text style={[styles.tableCell, { width: '10%', textAlign: 'right' }]}>Exempted</Text>
            <Text style={[styles.tableCell, { width: '10%', textAlign: 'right' }]}>{fmt(0)}</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(ejariFee)}</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: '35%' }]}>{periodFrom}-{periodTo} Commission</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>-</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(commissionFee)}</Text>
            <Text style={[styles.tableCell, { width: '10%', textAlign: 'right' }]}>{commissionVatPerc}%</Text>
            <Text style={[styles.tableCell, { width: '10%', textAlign: 'right' }]}>{fmt(commissionVat)}</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(commissionFee + commissionVat)}</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: '35%' }]}>Deposit</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>-</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(deposit)}</Text>
            <Text style={[styles.tableCell, { width: '10%', textAlign: 'right' }]}>-</Text>
            <Text style={[styles.tableCell, { width: '10%', textAlign: 'right' }]}>{fmt(0)}</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(deposit)}</Text>
          </View>
        </View>

        <View style={styles.totalsBox}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Amount:</Text>
            <Text style={styles.totalValue}>{fmt(totalAmount)}</Text>
          </View>
          <View style={styles.grandTotalRow}>
            <Text style={[styles.totalLabel, { fontSize: 8 }]}>GRAND TOTAL:</Text>
            <Text style={[styles.totalValue, { fontSize: 8 }]}>{fmt(totalAmount)} {currency}</Text>
          </View>
        </View>

        <View style={styles.noteSection}>
          <Text style={styles.noteText}>This is a computer-generated invoice. No signature required.</Text>
        </View>

        {/* RECEIPT SECTION - Divider */}
        {/* <View style={styles.sectionDivider} /> */}

        {/* <View style={styles.titleContainer}>
          <Text style={styles.title}>RECEIPT VOUCHER</Text>
        </View> */}

        <View style={styles.receiptContainer}>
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
            <Text style={[styles.tableHeaderCell, { width: '10%', textAlign: 'center' }]}>Sl</Text>
            <Text style={[styles.tableHeaderCell, { width: '10%' }]}>Date</Text>
            <Text style={[styles.tableHeaderCell, { width: '12%' }]}>Contract No</Text>
            <Text style={[styles.tableHeaderCell, { width: '12%' }]}>Bldg Code</Text>
            <Text style={[styles.tableHeaderCell, { width: '20%' }]}>Description</Text>
            <Text style={[styles.tableHeaderCell, { width: '10%' }]}>Cheque No</Text>
            <Text style={[styles.tableHeaderCell, { width: '8%', textAlign: 'center' }]}>Type</Text>
            <Text style={[styles.tableHeaderCell, { width: '8%', textAlign: 'center' }]}>Currency</Text>
            <Text style={[styles.tableHeaderCell, { width: '10%', textAlign: 'right' }]}>Amount</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: '10%', textAlign: 'center' }]}>1</Text>
            <Text style={[styles.tableCell, { width: '10%' }]}>{rvDate}</Text>
            <Text style={[styles.tableCell, { width: '12%' }]}>{contractNo}</Text>
            <Text style={[styles.tableCell, { width: '12%' }]}>{building}</Text>
            <Text style={[styles.tableCell, { width: '20%' }]}>{description}</Text>
            <Text style={[styles.tableCell, { width: '10%' }]}>{chequeNo}</Text>
            <Text style={[styles.tableCell, { width: '8%', textAlign: 'center' }]}>{type}</Text>
            <Text style={[styles.tableCell, { width: '8%', textAlign: 'center' }]}>{currency}</Text>
            <Text style={[styles.tableCell, { width: '10%', textAlign: 'right' }]}>{fmt(amount)}</Text>
          </View>
        </View>

        <View style={styles.totalsBox}>
          <View style={styles.grandTotalRow}>
            <Text style={[styles.totalLabel, { fontSize: 8 }]}>TOTAL AMOUNT:</Text>
            <Text style={[styles.totalValue, { fontSize: 8 }]}>{fmt(amount)} {currency}</Text>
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

export default ReceiptWithInvoicePDF;
