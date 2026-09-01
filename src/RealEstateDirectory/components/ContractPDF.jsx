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

Font.register({
  family: 'NotoArabic',
  src: '/fonts/NotoNaskhArabic-Regular.ttf',
});



const styles = StyleSheet.create({
  page: {
    paddingTop: 34,
    paddingBottom: 32,
    paddingLeft: 38,
    paddingRight: 38,
    fontFamily: 'Helvetica',
    fontSize: 8,
    color: '#111111',
  },

  /* =========================
     COMPANY HEADER
  ========================= */

  companyHeader: {
    marginBottom: 5,
  },

  companyName: {
    fontSize: 9,
    fontWeight: 'bold',
    marginBottom: 2,
  },

  companyText: {
    fontSize: 7,
    lineHeight: 1.35,
  },

  companyEmail: {
    fontSize: 7,
    marginTop: 1,
  },

  headerLine: {
    borderBottomWidth: 1,
    borderBottomColor: '#111111',
    marginTop: 5,
    marginBottom: 7,
  },

  /* =========================
     CONTRACT TITLE
  ========================= */

  arabicTitle: {
    fontFamily: 'NotoArabic',
    fontSize: 9,
    textAlign: 'center',
    marginBottom: 2,
  },

  contractTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },

  /* =========================
     MAIN CONTRACT TABLE
  ========================= */

  contractTable: {
    borderWidth: 0.7,
    borderColor: '#222222',
  },

  contractRow: {
    flexDirection: 'row',
    minHeight: 18,
    borderBottomWidth: 0.5,
    borderBottomColor: '#444444',
    alignItems: 'center',
  },

  contractRowLast: {
    flexDirection: 'row',
    minHeight: 18,
    alignItems: 'center',
  },

  englishLabel: {
    width: '27%',
    paddingLeft: 5,
    fontSize: 7.2,
  },

  valueCell: {
    width: '46%',
    textAlign: 'center',
    fontSize: 7.2,
    paddingLeft: 3,
    paddingRight: 3,
  },

  arabicLabel: {
    width: '27%',
    fontFamily: 'NotoArabic',
    fontSize: 7.2,
    textAlign: 'right',
    paddingRight: 5,
  },

  /* =========================
     MULTI UNIT VALUE
  ========================= */

  unitValue: {
    width: '46%',
    textAlign: 'center',
    fontSize: 7,
    paddingTop: 3,
    paddingBottom: 3,
  },

  /* =========================
     FOOTER / SIGNATURES
  ========================= */

  signaturesContainer: {
    marginTop: 105,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: 45,
    paddingRight: 45,
  },

  signatureColumn: {
    width: '32%',
    alignItems: 'center',
  },

  signatureArabic: {
    fontFamily: 'NotoArabic',
    fontSize: 7,
    marginBottom: 2,
  },

  signatureTitle: {
    fontSize: 7,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  signatureLine: {
    width: '100%',
    borderTopWidth: 0.7,
    borderTopColor: '#111111',
    marginBottom: 4,
  },

  dateLine: {
    marginTop: 25,
    fontSize: 7,
  },

  /* =========================
     SMALL TEXT
  ========================= */

  dash: {
    color: '#555555',
  },
});

const ContractPDF = ({
  data,
  selectedUnits,
  selectedBuilding,
  dateMetrics,
  financeTotals,
  currencyFromLocal,
  selectedBuildingID,
}) => {

  /* =========================
     HELPERS
  ========================= */

  const fmt = (val) => {
    const num = Number(val);

    if (Number.isNaN(num)) {
      return '-';
    }

    return num.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const text = (value) => {
    if (
      value === undefined ||
      value === null ||
      value === ''
    ) {
      return '-';
    }

    return String(value);
  };

  const dateValue = (value) => {
    if (!value) return '-';

    return String(value);
  };

  const buildingName =
    selectedBuilding?.BuildingName ||
    data?.contract?.buildingName ||
    selectedBuildingID ||
    '-';

  const landlordName =
    data?.contract?.landlord ||
    data?.contract?.landlordName ||
    data?.header?.landlord ||
    '-';

  const managedBy =
    data?.contract?.managedBy ||
    data?.header?.managedBy ||
    'CUBIX PROPERTIES';

  const tenantName =
    data?.contract?.tenantName ||
    '-';

  const contactNo =
    data?.contract?.contactNo ||
    data?.contract?.tenantContact ||
    data?.contract?.phone ||
    '-';

  const email =
    data?.contract?.email ||
    data?.contract?.tenantEmail ||
    '-';

  const address =
    data?.contract?.address ||
    data?.contract?.tenantAddress ||
    '-';

  const premises =
    data?.contract?.premises ||
    data?.contract?.subject ||
    '-';

  const unitNo =
    selectedUnits?.length > 0
      ? selectedUnits
          .map((unit) => unit.UnitNo || unit.UnitID)
          .filter(Boolean)
          .join(', ')
      : data?.contract?.unitNo ||
        '-';

  const parkingNo =
    selectedUnits?.length > 0
      ? selectedUnits
          .map((unit) => unit.ParkingCount || 0)
          .reduce((sum, value) => sum + Number(value || 0), 0)
          .toString()
      : data?.contract?.parkingNo ||
        '0';

  const periodOfTenancy =
    data?.contract?.tenancyType ||
    (
      dateMetrics
        ? `${dateMetrics.years || 0} Year(s), ${dateMetrics.months || 0} Month(s), ${dateMetrics.days || 0} Day(s)`
        : '-'
    );

  const rentAmount = fmt(data?.contract?.rent);

  const termsOfPayment =
    data?.contract?.modeOfPay ||
    data?.contract?.terms ||
    '-';

  const securityDeposit =
    data?.contract?.deposit;

  const contractNo =
    data?.header?.contractNo ||
    data?.contract?.contractNo ||
    '-';

  const contractDate =
    data?.header?.date ||
    data?.contract?.date ||
    '-';

  /* =========================
     ROW COMPONENT
  ========================= */

  const ContractRow = ({
    english,
    arabic,
    value,
    last = false,
    customValueStyle,
  }) => (
    <View
      style={
        last
          ? styles.contractRowLast
          : styles.contractRow
      }
    >
      <Text style={styles.englishLabel}>
        {english}
      </Text>

      <Text
        style={[
          styles.valueCell,
          customValueStyle || {},
        ]}
      >
        {text(value)}
      </Text>

      <Text style={styles.arabicLabel}>
        {arabic}
      </Text>
    </View>
  );

  return (
    <Document>

      <Page
        size="A4"
        style={styles.page}
      >

        {/* =========================================
            COMPANY HEADER
        ========================================= */}

        <View style={styles.companyHeader}>

          <Text style={styles.companyName}>
            CUBIX PROPERTIES LLC
          </Text>

          <Text style={styles.companyText}>
            Al-Qusais
          </Text>

          <Text style={styles.companyText}>
            Tel.No : 04 2644667
          </Text>

          <Text style={styles.companyText}>
            Fax No : 04 2644667
          </Text>

          <Text style={styles.companyEmail}>
            Email : lease.properties@gmail.com
          </Text>

        </View>

        <View style={styles.headerLine} />

        {/* =========================================
            CONTRACT TITLE
        ========================================= */}

        <Text style={styles.arabicTitle}>
          عقد إيجار
        </Text>

        <Text style={styles.contractTitle}>
          LEASING CONTRACT (Residential)
        </Text>

        {/* =========================================
            CONTRACT INFORMATION TABLE
        ========================================= */}

        <View style={styles.contractTable}>

          <ContractRow
            english="CONTRACT NO"
            arabic="رقم العقد"
            value={contractNo}
          />

          <ContractRow
            english="Date"
            arabic="التاريخ"
            value={contractDate}
          />

          <ContractRow
            english="Landlord"
            arabic="المالك"
            value={landlordName}
          />

          <ContractRow
            english="Building Name"
            arabic="اسم المبنى"
            value={buildingName}
          />

          <ContractRow
            english="Managed By"
            arabic="تدار بواسطة"
            value={managedBy}
          />

          <ContractRow
            english="Tenant"
            arabic="مستأجر"
            value={tenantName}
          />

          <ContractRow
            english="Contact No"
            arabic="رقم الاتصال"
            value={contactNo}
          />

          <ContractRow
            english="Email"
            arabic="البريد الإلكتروني"
            value={email}
          />

          <ContractRow
            english="Address"
            arabic="عنوان"
            value={address}
          />

          <ContractRow
            english="Premises"
            arabic="معلومات"
            value={premises}
          />

          <ContractRow
            english="Unit No"
            arabic="رقم الوحدة"
            value={unitNo}
            customValueStyle={
              selectedUnits?.length > 1
                ? styles.unitValue
                : undefined
            }
          />

          <ContractRow
            english="Parking No"
            arabic="رقم موقف السيارات"
            value={parkingNo}
          />

          <ContractRow
            english="Period of Tenancy"
            arabic="مدة الإيجار"
            value={periodOfTenancy}
          />

          <ContractRow
            english="Commencement Date"
            arabic="تاريخ البدء"
            value={dateValue(
              data?.contract?.periodFrom
            )}
          />

          <ContractRow
            english="Expiry Date"
            arabic="تاريخ انتهاء الصلاحية"
            value={dateValue(
              data?.contract?.periodTo
            )}
          />

          <ContractRow
            english="Rent Amount"
            arabic="مبلغ الإيجار"
            value={`${rentAmount} ${currencyFromLocal || ''}`}
          />

          <ContractRow
            english="Terms of Payment"
            arabic="شروط الدفع"
            value={termsOfPayment}
          />

          <ContractRow
            english="Security Deposit"
            arabic="تأمين الضمان"
            value={`${fmt(securityDeposit)} ${
              currencyFromLocal || ''
            }`}
            last
          />

        </View>

        {/* =========================================
            SIGNATURES
        ========================================= */}

        <View style={styles.signaturesContainer}>

          {/* Tenant */}

          <View style={styles.signatureColumn}>

            <Text style={styles.signatureArabic}>
              توقيع المستأجر
            </Text>

            <View style={styles.signatureLine} />

            <Text style={styles.signatureTitle}>
              Signature of Tenant
            </Text>

            <Text style={styles.dateLine}>
              Date: _______________
            </Text>

          </View>

          {/* Landlord */}

          <View style={styles.signatureColumn}>

            <Text style={styles.signatureArabic}>
              توقيع المالك
            </Text>

            <View style={styles.signatureLine} />

            <Text style={styles.signatureTitle}>
              Signature of Landlord
            </Text>

            <Text style={styles.dateLine}>
              Date: _______________
            </Text>

          </View>

        </View>

      </Page>

    </Document>
  );
};

export default ContractPDF;