import { Document, Image, Page, Text, View } from "@react-pdf/renderer";

// Sales Invoice PDF Template
const SalesTemplate = ({ salesStyles, invoiceData, logo, noCodeStyles }) => (
  <Document>
    <Page size="A4" style={salesStyles.page}>
      {/* Header with Logo and Title */}
      <View style={salesStyles.headerContainer}>
        <View style={salesStyles.logoContainer}>
          {/* Replace with your logo URL or base64 */}
          {/* <Image src="/path/to/logo.png" style={{ width: 60, height: 24 }} /> */}
          <Text style={salesStyles.boldText}>CUBIX LOGO</Text>
        </View>
        <View style={salesStyles.titleContainer}>
          <Text style={salesStyles.title}>TAX INVOICE</Text>
          <Text style={salesStyles.trn}>TRN NO: 100599420500003</Text>
        </View>
      </View>

      {/* Info Section */}
      <View style={salesStyles.infoSection}>
        <View style={salesStyles.clientBox}>
          <Text style={salesStyles.boldText}>{invoiceData.companyName}</Text>
          <Text style={salesStyles.normalText}>0507424839</Text>
          <Text style={salesStyles.normalText}>
            TEL: {invoiceData.clientTel}
          </Text>
          <Text style={salesStyles.boldText}>TRN: {invoiceData.clientTrn}</Text>
        </View>
        <View style={salesStyles.companyBox}>
          <Text style={[salesStyles.companyInfo, salesStyles.boldText]}>
            Cubix IT Solutions L.L.C
          </Text>
          <Text style={salesStyles.companyInfo}>401, Al Nazriya Building</Text>
          <Text style={salesStyles.companyInfo}>Damascus Street</Text>
          <Text style={salesStyles.companyInfo}>Al Qusais, Dubai</Text>
          <Text style={salesStyles.companyInfo}>UAE</Text>
          <Text style={salesStyles.companyInfo}>Tel: +971 (0) 4 2677 221</Text>
          <Text style={salesStyles.companyInfo}>info@cubixitsolutions.com</Text>
        </View>
      </View>

      {/* Invoice Details */}
      <View style={salesStyles.invoiceDetailsBox}>
        <View style={salesStyles.detailRow}>
          <Text style={salesStyles.detailLabel}>Invoice No:</Text>
          <Text style={salesStyles.detailValue}>{invoiceData.invoiceNo}</Text>
        </View>
        <View style={salesStyles.detailRow}>
          <Text style={salesStyles.detailLabel}>Date:</Text>
          <Text style={salesStyles.detailValue}>{invoiceData.date}</Text>
          <Text style={[salesStyles.detailLabel, { marginLeft: 30 }]}>
            P.O No:
          </Text>
          <Text style={salesStyles.detailValue}>-</Text>
        </View>
      </View>

      {/* Table */}
      <View style={salesStyles.tableContainer}>
        {/* Table Header */}
        <View style={salesStyles.tableHeader}>
          <Text style={salesStyles.tableCell1}>S/N</Text>
          <Text style={salesStyles.tableCell2}>Description</Text>
          <Text style={salesStyles.tableCell3}>Qty</Text>
          <Text style={salesStyles.tableCell4}>Price</Text>
          <Text style={salesStyles.tableCell5}>VAT%</Text>
          <Text style={salesStyles.tableCell6}>Amount</Text>
        </View>

        {/* Table Body */}
        {invoiceData.items.map((item, index) => (
          <View key={index} style={salesStyles.tableRow}>
            <Text style={salesStyles.tableCell1}>{index + 1}</Text>
            <Text style={salesStyles.tableCell2}>{item.description}</Text>
            <Text style={salesStyles.tableCell3}>{item.qty}</Text>
            <Text style={salesStyles.tableCell4}>{item.price.toFixed(2)}</Text>
            <Text style={salesStyles.tableCell5}>{item.vat}%</Text>
            <Text style={salesStyles.tableCell6}>{item.total.toFixed(2)}</Text>
          </View>
        ))}

        {/* Fill remaining space with empty rows */}
        {Array.from({ length: 15 }, (_, i) => (
          <View key={`empty-${i}`} style={salesStyles.tableRow}>
            <Text style={salesStyles.tableCell1}></Text>
            <Text style={salesStyles.tableCell2}></Text>
            <Text style={salesStyles.tableCell3}></Text>
            <Text style={salesStyles.tableCell4}></Text>
            <Text style={salesStyles.tableCell5}></Text>
            <Text style={salesStyles.tableCell6}></Text>
          </View>
        ))}
      </View>

      {/* Amount in words */}
      <Text style={salesStyles.normalText}>
        AED: ONE HUNDRED NINETY-FIVE AND XX / 100 ONLY
      </Text>
      <Text style={[salesStyles.boldText, { marginTop: 10 }]}>REMARKS:</Text>

      {/* Totals Section */}
      <View style={noCodeStyles.totalsContainer}>
        <View style={noCodeStyles.totalRow}>
          <Text>TOTAL Excl. VAT</Text>
          <Text>{invoiceData.subtotal.toFixed(2)}</Text>
        </View>
        <View style={noCodeStyles.totalRow}>
          <Text>DISCOUNT</Text>
          <Text>{invoiceData.discount.toFixed(2)}</Text>
        </View>
        <View style={noCodeStyles.totalRow}>
          <Text>TAXABLE AMOUNT</Text>
          <Text>
            {(invoiceData.subtotal - invoiceData.discount).toFixed(2)}
          </Text>
        </View>
        <View style={noCodeStyles.totalRow}>
          <Text>VAT AMOUNT (5%)</Text>
          <Text>{invoiceData.vatAmount.toFixed(2)}</Text>
        </View>
        <View style={[noCodeStyles.totalRow, noCodeStyles.boldText]}>
          <Text>TOTAL Incl. VAT</Text>
          <Text>{invoiceData.grandTotal.toFixed(2)}</Text>
        </View>
      </View>

      {/* Footer Terms */}
      <Text style={salesStyles.footerTerms}>
        Our Standard terms and conditions of sale apply and are available on
        request
      </Text>

      {/* Signature Section */}
      <View style={salesStyles.signatureSection}>
        <View style={salesStyles.signatureLine}>
          <Text>Receiver signature</Text>
        </View>
        <View style={salesStyles.signatureLine}>
          <Text>For CUBIX IT SOLUTIONS LLC</Text>
        </View>
      </View>
    </Page>
  </Document>
);
export default SalesTemplate;
