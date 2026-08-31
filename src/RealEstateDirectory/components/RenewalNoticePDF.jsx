import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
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
    paddingTop: 35,
    paddingBottom: 30,
    paddingLeft: 40,
    paddingRight: 40,
    fontFamily: 'Helvetica',
    fontSize: 8,
    color: '#111111',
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
  },
  titleContainer: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 15,
  },
  title: {
    fontSize: 13,
    fontWeight: 'bold',
    textDecoration: 'underline',
    marginBottom: 3,
  },
  subtitle: {
    fontSize: 8,
    color: '#444444',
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
  sectionTitle: {
    fontSize: 9,
    fontWeight: 'bold',
    marginBottom: 6,
    marginTop: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: '#999999',
    paddingBottom: 2,
  },
  bodyText: {
    fontSize: 7.5,
    lineHeight: 1.6,
    marginBottom: 5,
  },
  highlightBox: {
    backgroundColor: '#f5f5f5',
    borderWidth: 0.5,
    borderColor: '#cccccc',
    borderRadius: 3,
    padding: 8,
    marginTop: 8,
    marginBottom: 8,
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
  table: {
    width: '100%',
    borderWidth: 0.5,
    borderColor: '#999999',
    marginTop: 8,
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
  termsSection: {
    marginTop: 12,
  },
  termsTitle: {
    fontSize: 8,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  termsText: {
    fontSize: 7,
    lineHeight: 1.5,
    marginBottom: 3,
  },
  signatureSection: {
    marginTop: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  signatureBlock: {
    width: '40%',
  },
  signatureLine: {
    borderBottomWidth: 0.5,
    borderBottomColor: '#999999',
    marginTop: 25,
    marginBottom: 3,
  },
  signatureLabel: {
    fontSize: 7,
    fontWeight: 'bold',
  },
  signatureSubLabel: {
    fontSize: 6,
    color: '#666666',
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

const RenewalNoticePDF = ({
  data,
  selectedUnits,
  selectedBuilding,
  dateMetrics,
  financeTotals,
  currencyFromLocal,
  selectedBuildingID,
}) => {
  const contract = data?.contract || {};
  const header = data?.header || {};

  const buildingName = selectedBuilding?.BuildingName || contract.building || selectedBuildingID || '-';
  const tenantName = contract.tenantName || '-';
  const contractNo = header.contractNo || '-';
  const contractDate = header.date || '-';

  const periodFrom = contract.periodFrom || '-';
  const periodTo = contract.periodTo || '-';

  const rent = Number(contract.rent) || 0;
  const deposit = Number(contract.deposit) || 0;
  const serviceCharge = Number(contract.serviceCharge) || 0;
  const ejariFee = Number(contract.ejariFee) || 0;
  const parkingFee = Number(contract.parkingFee) || 0;
  const commissionFee = Number(contract.commissionFee) || 0;
  const otherFee = Number(contract.otherFee) || 0;
  const discount = Number(contract.discount) || 0;
  const vatAmt = Number(financeTotals?.vatAmt) || 0;
  const grossTotal = Number(financeTotals?.grossTotal) || 0;

  const unitsList = (selectedUnits || []).map((u, i) => ({
    slno: i + 1,
    unitId: u.UnitID || u.UnitNo || '-',
    unitName: u.UnitName || '-',
    annualRent: fmt(u.AnnualRent),
    serviceCharge: fmt(u.ServiceCharge),
  }));

  return (
    <Document>
      <Page size="A4" style={styles.page}>

        {/* COMPANY HEADER */}
        <View style={styles.companyHeader}>
          <Text style={styles.companyName}>CUBIX PROPERTIES LLC</Text>
          <Text style={styles.companyText}>Al-Qusais, Dubai, UAE</Text>
          <Text style={styles.companyText}>Tel: 04 2644667</Text>
        </View>
        <View style={styles.headerLine} />

        {/* TITLE */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>TENANCY RENEWAL NOTICE</Text>
          <Text style={styles.subtitle}>Contract Renewal Notification Letter</Text>
        </View>

        {/* REFERENCE INFO */}
        <View style={styles.referenceContainer}>
          <View style={styles.referenceLeft}>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Contract No:</Text>
              <Text style={styles.refValue}>{contractNo}</Text>
            </View>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Contract Date:</Text>
              <Text style={styles.refValue}>{contractDate}</Text>
            </View>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Building:</Text>
              <Text style={styles.refValue}>{buildingName}</Text>
            </View>
          </View>
          <View style={styles.referenceRight}>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Notice Date:</Text>
              <Text style={styles.refValue}>{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</Text>
            </View>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Renewal From:</Text>
              <Text style={styles.refValue}>{periodFrom}</Text>
            </View>
            <View style={styles.refRow}>
              <Text style={styles.refLabel}>Renewal To:</Text>
              <Text style={styles.refValue}>{periodTo}</Text>
            </View>
          </View>
        </View>

        {/* TENANT INFO */}
        <View style={styles.highlightBox}>
          <View style={styles.highlightRow}>
            <Text style={styles.highlightLabel}>Tenant:</Text>
            <Text style={styles.highlightValue}>{tenantName}</Text>
          </View>
          <View style={styles.highlightRow}>
            <Text style={styles.highlightLabel}>TRN:</Text>
            <Text style={styles.highlightValue}>{contract.tenantTRN || '-'}</Text>
          </View>
          <View style={styles.highlightRow}>
            <Text style={styles.highlightLabel}>Account:</Text>
            <Text style={styles.highlightValue}>{contract.tenantAccount || '-'}</Text>
          </View>
        </View>

        {/* RENEWAL DETAILS */}
        <Text style={styles.sectionTitle}>Renewal Financial Details</Text>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, { width: '40%' }]}>Description</Text>
            <Text style={[styles.tableHeaderCell, { width: '20%' }]}>Amount ({currencyFromLocal})</Text>
            <Text style={[styles.tableHeaderCell, { width: '20%' }]}>VAT ({currencyFromLocal})</Text>
            <Text style={[styles.tableHeaderCell, { width: '20%' }]}>Total ({currencyFromLocal})</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: '40%' }]}>Annual Rent</Text>
            <Text style={[styles.tableCell, { width: '20%', textAlign: 'right' }]}>{fmt(rent)}</Text>
            <Text style={[styles.tableCell, { width: '20%', textAlign: 'right' }]}>{fmt(vatAmt)}</Text>
            <Text style={[styles.tableCell, { width: '20%', textAlign: 'right' }]}>{fmt(rent + vatAmt)}</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: '40%' }]}>Service Charge</Text>
            <Text style={[styles.tableCell, { width: '20%', textAlign: 'right' }]}>{fmt(serviceCharge)}</Text>
            <Text style={[styles.tableCell, { width: '20%', textAlign: 'right' }]}>{fmt(financeTotals?.serviceVatAmt || 0)}</Text>
            <Text style={[styles.tableCell, { width: '20%', textAlign: 'right' }]}>{fmt(serviceCharge + (financeTotals?.serviceVatAmt || 0))}</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: '40%' }]}>Ejari Fee</Text>
            <Text style={[styles.tableCell, { width: '20%', textAlign: 'right' }]}>{fmt(ejariFee)}</Text>
            <Text style={[styles.tableCell, { width: '20%', textAlign: 'right' }]}>{fmt(financeTotals?.ejariVat || 0)}</Text>
            <Text style={[styles.tableCell, { width: '20%', textAlign: 'right' }]}>{fmt(ejariFee + (financeTotals?.ejariVat || 0))}</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: '40%' }]}>Parking Fee</Text>
            <Text style={[styles.tableCell, { width: '20%', textAlign: 'right' }]}>{fmt(parkingFee)}</Text>
            <Text style={[styles.tableCell, { width: '20%', textAlign: 'right' }]}>{fmt(financeTotals?.parkingFeeVat || 0)}</Text>
            <Text style={[styles.tableCell, { width: '20%', textAlign: 'right' }]}>{fmt(parkingFee + (financeTotals?.parkingFeeVat || 0))}</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: '40%' }]}>Commission Fee</Text>
            <Text style={[styles.tableCell, { width: '20%', textAlign: 'right' }]}>{fmt(commissionFee)}</Text>
            <Text style={[styles.tableCell, { width: '20%', textAlign: 'right' }]}>{fmt(financeTotals?.commissionVatAmt || 0)}</Text>
            <Text style={[styles.tableCell, { width: '20%', textAlign: 'right' }]}>{fmt(commissionFee + (financeTotals?.commissionVatAmt || 0))}</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: '40%' }]}>Other Fee</Text>
            <Text style={[styles.tableCell, { width: '20%', textAlign: 'right' }]}>{fmt(otherFee)}</Text>
            <Text style={[styles.tableCell, { width: '20%', textAlign: 'right' }]}>{fmt(financeTotals?.otherFeeVat || 0)}</Text>
            <Text style={[styles.tableCell, { width: '20%', textAlign: 'right' }]}>{fmt(otherFee + (financeTotals?.otherFeeVat || 0))}</Text>
          </View>

          {discount > 0 && (
            <View style={styles.tableRow}>
              <Text style={[styles.tableCell, { width: '40%', color: '#cc0000' }]}>Discount</Text>
              <Text style={[styles.tableCell, { width: '20%', textAlign: 'right', color: '#cc0000' }]}>({fmt(discount)})</Text>
              <Text style={[styles.tableCell, { width: '20%', textAlign: 'right' }]}></Text>
              <Text style={[styles.tableCell, { width: '20%', textAlign: 'right', color: '#cc0000' }]}>({fmt(discount)})</Text>
            </View>
          )}

          <View style={[styles.tableRow, { backgroundColor: '#f0f0f0', borderBottomWidth: 0.5 }]}>
            <Text style={[styles.tableCell, { width: '40%', fontWeight: 'bold' }]}>GROSS TOTAL</Text>
            <Text style={[styles.tableCell, { width: '20%' }]}></Text>
            <Text style={[styles.tableCell, { width: '20%' }]}></Text>
            <Text style={[styles.tableCell, { width: '20%', textAlign: 'right', fontWeight: 'bold' }]}>{fmt(grossTotal)}</Text>
          </View>
        </View>

        {/* UNITS TABLE */}
        {unitsList.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Renewed Units</Text>
            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={[styles.tableHeaderCell, { width: '8%' }]}>Sl</Text>
                <Text style={[styles.tableHeaderCell, { width: '20%' }]}>Unit ID</Text>
                <Text style={[styles.tableHeaderCell, { width: '30%' }]}>Unit Name</Text>
                <Text style={[styles.tableHeaderCell, { width: '21%' }]}>Annual Rent</Text>
                <Text style={[styles.tableHeaderCell, { width: '21%' }]}>Service Charge</Text>
              </View>
              {unitsList.map((u) => (
                <View key={u.slno} style={styles.tableRow}>
                  <Text style={[styles.tableCell, { width: '8%', textAlign: 'center' }]}>{u.slno}</Text>
                  <Text style={[styles.tableCell, { width: '20%' }]}>{u.unitId}</Text>
                  <Text style={[styles.tableCell, { width: '30%' }]}>{u.unitName}</Text>
                  <Text style={[styles.tableCell, { width: '21%', textAlign: 'right' }]}>{u.annualRent}</Text>
                  <Text style={[styles.tableCell, { width: '21%', textAlign: 'right' }]}>{u.serviceCharge}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        {/* TERMS */}
        <View style={styles.termsSection}>
          <Text style={styles.termsTitle}>Terms & Conditions</Text>
          <Text style={styles.termsText}>1. This renewal notice is issued for the tenancy contract referenced above.</Text>
          <Text style={styles.termsText}>2. The renewal terms are effective from the date mentioned above until the new expiry date.</Text>
          <Text style={styles.termsText}>3. All financial obligations under the original contract remain applicable unless explicitly amended.</Text>
          <Text style={styles.termsText}>4. Security deposit terms remain unchanged unless otherwise agreed in writing.</Text>
          {contract.terms && (
            <Text style={styles.termsText}>5. Additional Terms: {contract.terms}</Text>
          )}
        </View>

        {/* OBSERVATIONS */}
        {contract.observation1 && (
          <View style={{ marginTop: 10 }}>
            <Text style={styles.sectionTitle}>Observations</Text>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
              contract[`observation${num}`] ? (
                <Text key={num} style={styles.termsText}>
                  {num}. {contract[`observation${num}`]}
                </Text>
              ) : null
            ))}
          </View>
        )}

        {/* SIGNATURES */}
        <View style={styles.signatureSection}>
          <View style={styles.signatureBlock}>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureLabel}>Landlord / Authorized Signatory</Text>
            <Text style={styles.signatureSubLabel}>CUBIX PROPERTIES LLC</Text>
          </View>
          <View style={styles.signatureBlock}>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureLabel}>Tenant Acknowledgement</Text>
            <Text style={styles.signatureSubLabel}>{tenantName}</Text>
          </View>
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Renewal Notice - {contractNo}</Text>
          <Text style={styles.footerText}>Page 1</Text>
        </View>

      </Page>
    </Document>
  );
};

export default RenewalNoticePDF;
