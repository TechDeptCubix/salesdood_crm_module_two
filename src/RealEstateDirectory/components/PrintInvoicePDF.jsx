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
  companyHeader: {
    marginBottom: 6,
  },
  companyName: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  companyText: {
    fontSize: 7,
    lineHeight: 1.35,
  },
  headerLine: {
    borderBottomWidth: 1,
    borderBottomColor: '#111111',
    marginTop: 5,
    marginBottom: 7,
    width: '100%',
  },
  customerSection: {
    width: '100%',
    marginBottom: 8,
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
  invoiceNumber: {
    fontSize: 9,
    fontWeight: 'bold',
    marginTop: 3,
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
    width: '25%',
  },
  refValue: {
    fontSize: 7,
    width: '75%',
  },
  highlightBox: {
    backgroundColor: '#f5f5f5',
    borderWidth: 0.5,
    borderColor: '#cccccc',
    borderRadius: 3,
    padding: 8,
    marginTop: 8,
    marginBottom: 10,
  },
  highlightRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  highlightLabel: {
    fontSize: 7.5,
    fontWeight: 'bold',
  },
  highlightValue: {
    fontSize: 7.5,
  },
  sectionTitle: {
    fontSize: 9,
    fontWeight: 'bold',
    marginBottom: 6,
    marginTop: 8,
     borderBottomWidth: 1,
    // borderBottomWidth: 0.5,
    borderBottomColor: '#999999',
    paddingBottom: 2,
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
  footer: {
    position: 'absolute',
    left: 40,
    right: 40,
    bottom: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerText: {
    fontSize: 6,
    color: '#888888',
  },
});

const fmt = (value) => {
  const num = Number(value);
  if (isNaN(num)) return '0.00';
  return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const PrintInvoicePDF = ({
  data,
  selectedUnits,
  selectedBuilding,
  dateMetrics,
  financeTotals,
  currencyFromLocal,
  selectedBuildingID,
  rentAllocRows,
}) => {
  const contract = data?.contract || {};
  const header = data?.header || {};
  const rentAlloc = data?.rentAlloc || {};

  const buildingName = selectedBuilding?.BuildingName || contract.building || selectedBuildingID || '-';
  const tenantName = contract.tenantName || '-';
  const contractNo = header.contractNo || '-';
  const invoiceNo = rentAlloc.invoiceNumber || '-';
  const invoiceDate = header.date || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const periodFrom = contract.periodFrom || '-';
  const periodTo = contract.periodTo || '-';

  const rent = Number(financeTotals?.rent) || 0;
  const deposit = Number(contract.deposit) || 0;
  const serviceCharge = Number(financeTotals?.serviceCharge) || 0;
  const ejariFee = Number(financeTotals?.ejariFee) || 0;
  const parkingFee = Number(financeTotals?.parkingFeeExlVat) || 0;
  const commissionFee = Number(financeTotals?.commissionFeeExlVat) || 0;
  const otherFee = Number(financeTotals?.otherFeeExlVat) || 0;
  const discount = Number(financeTotals?.discount) || 0;
  const preSettled = Number(contract.preSettled) || 0;
  const vatPercent = Number(financeTotals?.vatPercent) || 0;
  const vatAmt = Number(financeTotals?.vatAmt) || 0;
  const ejariVat = Number(financeTotals?.ejariVat) || 0;
  const parkingFeeVat = Number(financeTotals?.parkingFeeVat) || 0;
  const commissionVatAmt = Number(financeTotals?.commissionVatAmt) || 0;
  const otherFeeVat = Number(financeTotals?.otherFeeVat) || 0;
  const grossTotal = Number(financeTotals?.grossTotal) || 0;
  const netIncome = Number(financeTotals?.netIncome) || 0;
  const discountedServiceCharge = serviceCharge - discount;
  const serviceVatAmt = discountedServiceCharge * (vatPercent / 100);
  const serviceChargeTotal = discountedServiceCharge + serviceVatAmt;

  const totalVAT = vatAmt + serviceVatAmt + ejariVat + parkingFeeVat + commissionVatAmt + otherFeeVat;
  const grandTotal = grossTotal;

  const lineTotalAmount = rent + discountedServiceCharge + ejariFee + parkingFee + commissionFee + otherFee;
  const lineTotalVAT = vatAmt + serviceVatAmt + ejariVat + parkingFeeVat + commissionVatAmt + otherFeeVat;
  const lineGrandTotal = (rent + vatAmt) + serviceChargeTotal + ejariFee + (parkingFee + parkingFeeVat) + (commissionFee + commissionVatAmt) + (otherFee + otherFeeVat);


  let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : "-";


  const userFromLocal = JSON.parse(localStorage.getItem('currentUser'))
  console.log("user from local:", userFromLocal[0]?.user)
  const createdBy = userFromLocal[0]?.user
  return (
    <Document>
      <Page size="A4" style={styles.page}>

        <Image
          src={apiPaths_from_local_storage[0].REP_HEADER}
          style={styles.headerAbsolute}
        />

        {/* COMPANY HEADER */}
        {/* <View style={styles.companyHeader}>
          <Text style={styles.companyName}>CUBIX PROPERTIES LLC</Text>
          <Text style={styles.companyText}>Al-Qusais, Dubai, UAE</Text>
          <Text style={styles.companyText}>Tel: 04 2644667</Text>
        </View> */}
        <View style={styles.headerLine} />

        {/* TITLE */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>TENANCY INVOICE</Text>
          {/* <Text style={styles.invoiceNumber}>Invoice No: {invoiceNo}</Text> */}
        </View>

        {/* REFERENCE INFO */}
        <View style={styles.referenceContainer}>
          <View style={styles.referenceLeft}>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Invoice Date:</Text>
              <Text style={styles.refValue}>{invoiceDate}</Text>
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

            {/* <Text style={styles.sectionTitle}></Text> */}

          </View>
          <View style={styles.referenceRight}>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Invoice No:</Text>
              <Text style={styles.refValue}>{invoiceNo || '-'}</Text>
            </View>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Building:</Text>
              <Text style={styles.refValue}>{buildingName || '-'}</Text>
            </View>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Building Code:</Text>
              <Text style={styles.refValue}>{selectedBuildingID || '-'}</Text>
            </View>
            {/* <View style={styles.refRow}>
              <Text style={styles.refLabel}>Unit No:</Text>
              <Text style={styles.refValue}>{selectedUnits?.UnitNo || contract.unitNo || '-'}</Text>
            </View> */}
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Prepared By:</Text>
              <Text style={styles.refValue}>{createdBy || '-'}</Text>
            </View>
          </View>

        </View>

        {/* CUSTOMER INFO - Full Width */}
        <View style={styles.customerSection}>
          <View style={styles.headerLine} />
          <View style={styles.refRow}>
            <Text style={styles.refLabel}>Customer Name:</Text>
            <Text style={styles.refValue}>{tenantName}</Text>
          </View>
          <View style={styles.refRow}>
            <Text style={styles.refLabel}>Customer No:</Text>
            <Text style={styles.refValue}>{contract.tenantAccount || '-'}</Text>
          </View>
          <View style={styles.refRow}>
            <Text style={styles.refLabel}>TRN:</Text>
            <Text style={styles.refValue}>{contract.tenantTRN || '-'}</Text>
          </View>
        </View>

        {/* TENANT INFO */}
        {/* <View style={styles.highlightBox}>
          <View style={styles.highlightRow}>
            <Text style={styles.highlightLabel}>Customer Name:</Text>
            <Text style={styles.highlightValue}>{tenantName}</Text>
          </View>
          <View style={styles.highlightRow}>
            <Text style={styles.highlightLabel}>Customer No:</Text>
            <Text style={styles.highlightValue}>{contract.tenantAccount || '-'}</Text>
          </View>
          <View style={styles.highlightRow}>
            <Text style={styles.highlightLabel}>TRN:</Text>
            <Text style={styles.highlightValue}>{contract.tenantTRN || '-'}</Text>
          </View>
        </View> */}

        {/* CHARGES TABLE */}
        {/* <Text style={styles.sectionTitle}>Invoice Breakdown</Text> */}

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, { width: '35%' }]}>Description</Text>
            <Text style={[styles.tableHeaderCell, { width: '15%' }]}>Discount</Text>
            <Text style={[styles.tableHeaderCell, { width: '15%' }]}>Amount</Text>
            <Text style={[styles.tableHeaderCell, { width: '15%' }]}>VAT %</Text>
            <Text style={[styles.tableHeaderCell, { width: '15%' }]}>VAT Amount</Text>
            <Text style={[styles.tableHeaderCell, { width: '15%' }]}>Total</Text>
            {/* <Text style={[styles.tableHeaderCell, { width: '20%' }]}>% of Net Income</Text> */}
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: '35%' }]}>{periodFrom}-{periodTo} Rent</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>-</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(rent)}</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{(vatPercent)}%</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(vatAmt)}</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(rent + vatAmt)}</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: '35%' }]}>
              {periodFrom}-{periodTo} S.C After Discount
            </Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>
              {fmt(discount)}
            </Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>
              {fmt(serviceCharge)}
            </Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{(vatPercent)}%</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>
              {fmt(serviceVatAmt)}
            </Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>
              {fmt(serviceChargeTotal)}
            </Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: '35%' }]}>{periodFrom}-{periodTo} Ejari Fee</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>-</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(ejariFee)}</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>Exempted</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(0)}</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(ejariFee)}</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: '35%' }]}>{periodFrom}-{periodTo} Parking Excl VAT</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>-</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(parkingFee)}</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{(vatPercent)}%</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(parkingFeeVat)}</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(parkingFee + parkingFeeVat)}</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: '35%' }]}>{periodFrom}-{periodTo} Commission Excl VAT</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>-</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(commissionFee)}</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{(vatPercent)}%</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(commissionVatAmt)}</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(commissionFee + commissionVatAmt)}</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: '35%' }]}>{periodFrom}-{periodTo} Other Fee Excl VAT</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>-</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(otherFee)}</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{(vatPercent)}%</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(otherFeeVat)}</Text>
            <Text style={[styles.tableCell, { width: '15%', textAlign: 'right' }]}>{fmt(otherFee + otherFeeVat)}</Text>
          </View>

          {/* {discount > 0 && (
            <View style={styles.tableRow}>
              <Text style={[styles.tableCell, { width: '35%', color: '#cc0000' }]}>Discount</Text>
              <Text style={[styles.tableCell, { width: '15%', textAlign: 'right', color: '#cc0000' }]}>({fmt(discount)})</Text>
              <Text style={[styles.tableCell, { width: '15%' }]}></Text>
              <Text style={[styles.tableCell, { width: '15%', textAlign: 'right', color: '#cc0000' }]}>({fmt(discount)})</Text>
              <Text style={[styles.tableCell, { width: '20%' }]}></Text>
            </View>
          )} */}

          {/* {preSettled > 0 && (
            <View style={styles.tableRow}>
              <Text style={[styles.tableCell, { width: '35%', color: '#cc0000' }]}>Pre-Settled</Text>
              <Text style={[styles.tableCell, { width: '15%', textAlign: 'right', color: '#cc0000' }]}>({fmt(preSettled)})</Text>
              <Text style={[styles.tableCell, { width: '15%' }]}></Text>
              <Text style={[styles.tableCell, { width: '15%', textAlign: 'right', color: '#cc0000' }]}>({fmt(preSettled)})</Text>
              <Text style={[styles.tableCell, { width: '20%' }]}></Text>
            </View>
          )} */}
        </View>

        {/* TOTALS */}
        <View style={styles.totalsBox}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Amount:</Text>
            <Text style={styles.totalValue}>{fmt(lineTotalAmount)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total VAT:</Text>
            <Text style={styles.totalValue}>{fmt(lineTotalVAT)}</Text>
          </View>
          <View style={styles.grandTotalRow}>
            <Text style={[styles.totalLabel, { fontSize: 9 }]}>GRAND TOTAL:</Text>
            <Text style={[styles.totalValue, { fontSize: 9 }]}>{fmt(lineGrandTotal)} {currencyFromLocal}</Text>
          </View>
        </View>

        {/* RENT ALLOCATION SCHEDULE */}
        {/* {rentAllocRows && rentAllocRows.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Payment Schedule</Text>
            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={[styles.tableHeaderCell, { width: '10%' }]}>Sl</Text>
                <Text style={[styles.tableHeaderCell, { width: '20%' }]}>Date</Text>
                <Text style={[styles.tableHeaderCell, { width: '45%' }]}>Description</Text>
                <Text style={[styles.tableHeaderCell, { width: '25%' }]}>Amount</Text>
              </View>
              {rentAllocRows.map((row, idx) => (
                <View key={idx} style={styles.tableRow}>
                  <Text style={[styles.tableCell, { width: '10%', textAlign: 'center' }]}>{idx + 1}</Text>
                  <Text style={[styles.tableCell, { width: '20%' }]}>{row.pdate || '-'}</Text>
                  <Text style={[styles.tableCell, { width: '45%' }]}>{row.desc || '-'}</Text>
                  <Text style={[styles.tableCell, { width: '25%', textAlign: 'right' }]}>{fmt(row.amount)}</Text>
                </View>
              ))}
              <View style={[styles.tableRow, { backgroundColor: '#f0f0f0' }]}>
                <Text style={[styles.tableCell, { width: '10%' }]}></Text>
                <Text style={[styles.tableCell, { width: '20%' }]}></Text>
                <Text style={[styles.tableCell, { width: '45%', fontWeight: 'bold' }]}>Total</Text>
                <Text style={[styles.tableCell, { width: '25%', textAlign: 'right', fontWeight: 'bold' }]}>
                  {fmt(rentAllocRows.reduce((sum, r) => sum + (Number(r.amount) || 0), 0))}
                </Text>
              </View>
            </View>
          </>
        )} */}

        {/* NOTES */}
        <View style={styles.noteSection}>
          <Text style={styles.tableCell}>Notes:</Text>
          {/* <Text style={styles.noteText}>1. Payment is due within the terms specified in the tenancy contract.</Text>
          <Text style={styles.noteText}>2. Please reference invoice number {invoiceNo} on all payments.</Text>
          <Text style={styles.noteText}>3. For any queries, contact the accounts department.</Text>
          {contract.observation1 && (
            <Text style={styles.noteText}>4. {contract.observation1}</Text>
          )} */}
        </View>

        <View style={styles.footerContainer}>
          <Image
            style={{ paddingHorizontal: 8, width: '100%' }}
            src={apiPaths_from_local_storage[0].REP_FOOTER}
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

export default PrintInvoicePDF;





