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
    {
      src: 'Helvetica',
      fontWeight: 'normal',
    },
    {
      src: 'Helvetica-Bold',
      fontWeight: 'bold',
    },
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
    fontSize: 7,
    color: '#111111',
  },

  /* =====================================================
     COMPANY HEADER
  ===================================================== */

  companyHeader: {
    marginBottom: 6,
  },

  companyName: {
    fontSize: 9,
    fontWeight: 'bold',
    marginBottom: 2,
  },

  companyText: {
    fontSize: 6.5,
    lineHeight: 1.35,
  },

  companyEmail: {
    fontSize: 6.5,
    marginTop: 1,
  },

  headerLine: {
    borderBottomWidth: 1,
    borderBottomColor: '#111111',
    marginTop: 5,
    marginBottom: 7,
  },

  /* =====================================================
     REFERENCE INFORMATION
  ===================================================== */

  referenceContainer: {
    flexDirection: 'row',
    marginBottom: 5,
  },

  referenceLeft: {
    width: '50%',
  },

  referenceRight: {
    width: '50%',
  },

  referenceRow: {
    flexDirection: 'row',
    minHeight: 13,
    alignItems: 'center',
  },

  referenceLabel: {
    width: '28%',
    fontSize: 6.5,
    fontWeight: 'bold',
  },

  referenceValue: {
    width: '72%',
    fontSize: 6.5,
  },

  referenceRightLabel: {
    width: '22%',
    fontSize: 6.5,
    fontWeight: 'bold',
  },

  referenceRightValue: {
    width: '78%',
    fontSize: 6.5,
  },

  /* =====================================================
     MAIN ACCOUNTING TABLE
  ===================================================== */

  table: {
    width: '100%',
    borderWidth: 0.7,
    borderColor: '#777777',
  },

  tableHeader: {
    flexDirection: 'row',
    minHeight: 20,
    backgroundColor: '#eeeeee',
    borderBottomWidth: 0.7,
    borderBottomColor: '#777777',
    alignItems: 'center',
  },

  headerCell: {
    fontSize: 6.5,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  tableRow: {
    flexDirection: 'row',
    minHeight: 38,
    borderBottomWidth: 0.4,
    borderBottomColor: '#cccccc',
  },

  accountCell: {
    width: '13%',
    padding: 4,
    fontSize: 6.3,
    borderRightWidth: 0.4,
    borderRightColor: '#cccccc',
  },

  descriptionCell: {
    width: '29%',
    padding: 4,
    fontSize: 6.3,
    borderRightWidth: 0.4,
    borderRightColor: '#cccccc',
  },

  narrationCell: {
    width: '25%',
    padding: 4,
    fontSize: 6.3,
    borderRightWidth: 0.4,
    borderRightColor: '#cccccc',
  },

  debitCell: {
    width: '16.5%',
    padding: 4,
    fontSize: 6.3,
    textAlign: 'right',
    borderRightWidth: 0.4,
    borderRightColor: '#cccccc',
  },

  creditCell: {
    width: '16.5%',
    padding: 4,
    fontSize: 6.3,
    textAlign: 'right',
  },

  /* =====================================================
     DESCRIPTION / NARRATION
  ===================================================== */

  mainDescription: {
    fontSize: 6.3,
    marginBottom: 3,
  },

  secondaryDescription: {
    fontSize: 5.8,
    marginTop: 2,
  },

  /* =====================================================
     TOTALS
  ===================================================== */

  totalsRow: {
    flexDirection: 'row',
    marginTop: 3,
    width: '100%',
  },

  totalsSpacer: {
    width: '67%',
  },

  totalDebit: {
    width: '16.5%',
    textAlign: 'right',
    fontSize: 7,
    fontWeight: 'bold',
    paddingRight: 4,
  },

  totalCredit: {
    width: '16.5%',
    textAlign: 'right',
    fontSize: 7,
    fontWeight: 'bold',
    paddingRight: 4,
  },

  /* =====================================================
     FOOTER
  ===================================================== */

  footer: {
    position: 'absolute',
    left: 40,
    right: 40,
    bottom: 30,
  },

  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  preparedBy: {
    width: '30%',
    fontSize: 7,
    fontWeight: 'bold',
  },

  approvedBy: {
    width: '30%',
    fontSize: 7,
    fontWeight: 'bold',
    textAlign: 'right',
  },
});


const ContractReceiptPDF = ({
  data,
  selectedUnits,
  selectedBuilding,
  dateMetrics,
  financeTotals,
  currencyFromLocal,
  selectedBuildingID,
  rentAllocRows,
}) => {

  /* =====================================================
     HELPERS
  ===================================================== */

  const fmt = (value) => {
    const number = Number(value);

    if (Number.isNaN(number)) {
      return '0.00';
    }

    return number.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const text = (value, fallback = '') => {
    if (
      value === undefined ||
      value === null ||
      value === ''
    ) {
      return fallback;
    }

    return String(value);
  };


  /* =====================================================
     BASIC INFORMATION
  ===================================================== */

  const contract = data?.contract || {};
  const header = data?.header || {};

  const tenantName =
    contract.tenantName ||
    '-';

  const buildingName =
    selectedBuilding?.BuildingName ||
    contract.buildingName ||
    selectedBuildingID ||
    '-';

  /*
   * Change these according to the actual fields
   * coming from your receipt API.
   */

  const refNo =
    header.refNo ||
    header.referenceNo ||
    header.contractNo ||
    contract.contractNo ||
    '-';

  const refDate =
    header.refDate ||
    header.referenceDate ||
    '-';

  const user =
    header.user ||
    header.userId ||
    'ADMIN';

  const documentDate =
    header.date ||
    new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });


  /* =====================================================
     FINANCIAL VALUES
  ===================================================== */

  const rent =
    Number(contract.rent) || 0;

  const deposit =
    Number(contract.deposit) || 0;

  const ejariFee =
    Number(contract.ejariFee) || 0;

  const rentVat =
    Number(financeTotals?.vatAmt) || 0;

  /*
   * Debit total
   */

  const totalDebit =
    rent +
    deposit +
    ejariFee +
    rentVat;

  /*
   * Credit side normally mirrors the
   * unearned income / liability accounts.
   *
   * For the sample:
   *
   * Rent             75,000
   * Deposit           1,000
   * EJARI               300
   * VAT                   0
   *
   * Total            76,300
   */

  const totalCredit =
    totalDebit;


  /* =====================================================
     REUSABLE ACCOUNT ROW
  ===================================================== */

  const AccountRow = ({
    account,
    description,
    narration,
    debit,
    credit,
    descriptionSub,
    narrationSub,
  }) => (
    <View style={styles.tableRow}>

      {/* ACCOUNT */}

      <Text style={styles.accountCell}>
        {text(account)}
      </Text>


      {/* DESCRIPTION */}

      <View style={styles.descriptionCell}>

        <Text style={styles.mainDescription}>
          {text(description)}
        </Text>

        {descriptionSub && (
          <Text style={styles.secondaryDescription}>
            {descriptionSub}
          </Text>
        )}

      </View>


      {/* NARRATION */}

      <View style={styles.narrationCell}>

        <Text style={styles.mainDescription}>
          {text(narration)}
        </Text>

        {narrationSub && (
          <Text style={styles.secondaryDescription}>
            {narrationSub}
          </Text>
        )}

      </View>


      {/* DEBIT */}

      <Text style={styles.debitCell}>
        {debit !== undefined && debit !== null
          ? fmt(debit)
          : ''}
      </Text>


      {/* CREDIT */}

      <Text style={styles.creditCell}>
        {credit !== undefined && credit !== null
          ? fmt(credit)
          : ''}
      </Text>

    </View>
  );


  return (
    <Document>

      <Page
        size="A4"
        style={styles.page}
      >

        {/* =================================================
            COMPANY HEADER
        ================================================= */}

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


        {/* =================================================
            REFERENCE INFORMATION
        ================================================= */}

        <View style={styles.referenceContainer}>

          {/* LEFT */}

          <View style={styles.referenceLeft}>

            <View style={styles.referenceRow}>

              <Text style={styles.referenceLabel}>
                Ref No
              </Text>

              <Text style={styles.referenceValue}>
                :
              </Text>

              <Text style={styles.referenceValue}>
                {refNo}
              </Text>

            </View>


            <View style={styles.referenceRow}>

              <Text style={styles.referenceLabel}>
                Ref Date
              </Text>

              <Text style={styles.referenceValue}>
                :
              </Text>

              <Text style={styles.referenceValue}>
                {refDate}
              </Text>

            </View>

          </View>


          {/* RIGHT */}

          <View style={styles.referenceRight}>

            <View style={styles.referenceRow}>

              <Text style={styles.referenceRightLabel}>
                User
              </Text>

              <Text style={styles.referenceRightValue}>
                :
              </Text>

              <Text style={styles.referenceRightValue}>
                {user}
              </Text>

            </View>


            <View style={styles.referenceRow}>

              <Text style={styles.referenceRightLabel}>
                Date
              </Text>

              <Text style={styles.referenceRightValue}>
                :
              </Text>

              <Text style={styles.referenceRightValue}>
                {documentDate}
              </Text>

            </View>

          </View>

        </View>


        {/* =================================================
            ACCOUNTING TABLE
        ================================================= */}

        <View style={styles.table}>

          {/* TABLE HEADER */}

          <View style={styles.tableHeader}>

            <View
              style={{
                width: '13%',
                alignItems: 'center',
              }}
            >
              <Text style={styles.headerCell}>
                Account
              </Text>
            </View>


            <View
              style={{
                width: '29%',
                alignItems: 'center',
              }}
            >
              <Text style={styles.headerCell}>
                Description
              </Text>
            </View>


            <View
              style={{
                width: '25%',
                alignItems: 'center',
              }}
            >
              <Text style={styles.headerCell}>
                Narration
              </Text>
            </View>


            <View
              style={{
                width: '16.5%',
                alignItems: 'center',
              }}
            >
              <Text style={styles.headerCell}>
                Debit
              </Text>
            </View>


            <View
              style={{
                width: '16.5%',
                alignItems: 'center',
              }}
            >
              <Text style={styles.headerCell}>
                Credit
              </Text>
            </View>

          </View>


          {/* =================================================
              DEBIT ENTRIES
          ================================================= */}

          <AccountRow
            account={
              contract.tenantAccount ||
              '12050193'
            }
            description={tenantName}
            descriptionSub=" "
            narration="Rent Amount"
            narrationSub={`${selectedBuildingID || 'P001'}    ${buildingName}`}
            debit={rent}
          />


          <AccountRow
            account={
              contract.tenantAccount ||
              '12050193'
            }
            description={tenantName}
            narration="Credit Refundable, Deposit"
            narrationSub={`${selectedBuildingID || 'P001'}    ${buildingName}`}
            debit={deposit}
          />


          <AccountRow
            account={
              contract.tenantAccount ||
              '12050193'
            }
            description={tenantName}
            narration="EJARI"
            narrationSub={`${selectedBuildingID || 'P001'}    ${buildingName}`}
            debit={ejariFee}
          />


          <AccountRow
            account="20070001"
            description="Vat Output Sales"
            narration="Vat"
            narrationSub={`${selectedBuildingID || 'P001'}    ${buildingName}`}
            debit={rentVat}
          />


          {/* =================================================
              CREDIT ENTRIES
          ================================================= */}

          <AccountRow
            account=""
            description=""
            narration="Unearned Income"
            narrationSub=""
            credit={rent}
          />


          <AccountRow
            account=""
            description=""
            narration="Credit Refundable, Deposit"
            narrationSub={`${selectedBuildingID || 'P001'}    ${buildingName}`}
            credit={deposit}
          />


          <AccountRow
            account=""
            description=""
            narration="EJARI"
            narrationSub={`${selectedBuildingID || 'P001'}    ${buildingName}`}
            credit={ejariFee}
          />

        </View>


        {/* =================================================
            TOTALS
        ================================================= */}

        <View style={styles.totalsRow}>

          <View style={styles.totalsSpacer} />

          <Text style={styles.totalDebit}>
            {fmt(totalDebit)}
          </Text>

          <Text style={styles.totalCredit}>
            {fmt(totalCredit)}
          </Text>

        </View>


        {/* =================================================
            FOOTER
        ================================================= */}

        <View style={styles.footer}>

          <View style={styles.footerContainer}>

            <Text style={styles.preparedBy}>
              Prepared By
            </Text>

            <Text style={styles.approvedBy}>
              Approved By
            </Text>

          </View>

        </View>

      </Page>

    </Document>
  );
};

export default ContractReceiptPDF;