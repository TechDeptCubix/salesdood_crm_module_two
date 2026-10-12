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
import logo from "../../../../assets/origin8Logo2.png";
import logoRight from "../../../../assets/logo-right.png";

Font.register({
  family: "Manrope",
  fonts: [
    {
      src: "/fonts/Manrope-Regular.ttf",
      fontWeight: "normal",
    },
    {
      src: "/fonts/Manrope-SemiBold.ttf",
      fontWeight: "bold",
    },
  ],
});

// PDF Styles
const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 11,
    fontFamily: "Manrope",
    fontWeight: "normal",
  },
  section: {
    marginBottom: 0,
    fontFamily: "Manrope",
    textAlign: "right",
    letterSpacing: "0.8",
    lineHeight: "1",
  },
  header: {
    fontSize: 16,
    marginBottom: 0,
    textAlign: "center",
    letterSpacing: "1",
    fontFamily: "Manrope",
    fontWeight: "bold",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  bold: { fontWeight: "bold" },
  jobCardTitle: { textAlign: "left" },
  table: { display: "table", width: "auto", marginTop: 10 },
  customerTable: {
    display: "table",
    width: "auto",
    marginTop: 10,
    marginBottom: 30,
  },
  tableHeadRow: {
    flexDirection: "row",
    backgroundColor: "#F591A1",
    paddingBottom: 2.5,
    paddingTop: 2.5,
  },
  tableRow: { flexDirection: "row" },
    tableCustomerRow: { flexDirection: "row"  ,justifyContent:"space-between" , alignItems:"center" },

  tableCell: { flex: 1, borderBottom: 0, padding: 5 },
    tableCellRegNo: { flex: 1, borderBottom: 0, padding: 5 , marginTop:6 },

    tableVehicleCell: { flex: 1, borderBottom: 0, padding: 5, margin:6 , flexDirection:"column"  },

    tableCellCenter: { flex: 1, borderBottom: 0, padding: 5, textAlign: "center" },

  tableCellRight: { flex: 1, borderBottom: 0, padding: 5, textAlign: "center" },
  mainHeader: { color: "#EC1D3F" },
  mainlLogo: { borderBottom: 1, borderBottomColor: "#EC1D3F" },
  logoImage: {
    width: 100,
    height: "auto",
    marginBottom: 8,
    paddingBottom: 10,
  },
  logoImageRight: {
    width: 130,
    height: "auto",
    paddingTop: 20,
    alignContent: "right",
    // marginBottom: 4,
  },
  logoRight: {
    width: 100,
    height: "auto",
    paddingTop: 20,
    alignContent: "right",
  },
  mainLogoContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: 1,
    borderBottomColor: "#EC1D3F",
    paddingBottom: 0,
    marginBottom: 10,
    // backgroundColor:'red'
  },
  logoImage: {
    width: 140,
    height: "auto",
    paddingBottom: 5,
  },
  excludedTotal: {
    borderBottom: 1,
    paddingTop: 5,
    paddingBottom: 10,
    borderBottomColor: "#EC1D3F",
  },
  seperation: {
    paddingTop: 60,
    paddingBottom: 10,
    borderBottom: 1,
    borderBottomColor: "#EC1D3F",
  },
  seperationSecond: {
    paddingTop: 5,
  },

  footerSection: {
    // padding: 10,
    marginTop: 30,
  },
  footerSeparator: {
    borderBottomColor: "#f44336", // red line
    borderBottomWidth: 2,
    marginBottom: 10,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  footerColumn: {
    flex: 1,
    paddingHorizontal: 1,
    textAlign: "left",
  },
  footerDivider: {
    width: 1,
    backgroundColor: "#f44336",
    height: "100%",
    marginRight: 30,
    marginLeft: 0,
  },
  footerHeading: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#000",
    marginBottom: 2,
  },
  footerText: {
    fontSize: 14,
    color: "#333",
    lineHeight: 1,
  },
});

const EstimationDocument = ({ invoice }) => (
  <Document>
    <Page size="A4" style={[styles.page, { flexDirection: "column" }]}>
      <View style={{flexGrow:1}}>
      <View style={styles.mainLogoContainer}>
        <Image src={logo} style={styles.logoImage} />
        <Image src={logoRight} style={styles.logoImageRight} />
      </View>
      <Text style={styles.header}>ESTIMATION</Text>

      <View style={styles.section}>
        <Text>JEM AUTOCARE MIDDLE EAST LLC</Text>
        <Text>Origin8, 30 29b St - Al Quoz</Text>
        <Text>Industrial Area 3 - Dubai.</Text>
        <Text>Warehouse no : 6</Text>
        <Text>contact@origin8.ae</Text>
        <Text>+971 54 373 7388</Text>
        {/* <Text>TAX NUMBER: {invoice.trn}</Text> */}
                  <Text>TAX NUMBER: 100318166400003</Text>
        
      </View>
      {/* 
      <View style={styles.section}>
        <Text style={styles.bold}>Customer:</Text>
        <Text>{invoice.customerName}</Text>
        <Text>{invoice.vehicle}</Text>
      </View> */}

      <View style={styles.section}>
        <Text style={styles.jobCardTitle}>ESTIMATION : {invoice.jobCard}</Text>
        <Text style={styles.jobCardTitle}>{invoice.estimationDate}</Text>
      </View>

      <View style={styles.customerTable}>
        <View style={styles.tableHeadRow}>
          <Text style={styles.tableCell}>CUSTOMER</Text>
          <Text style={styles.tableCellCenter}>VEHICLE</Text>
          <Text style={styles.tableCellRight}>Address</Text>
        </View>

        <View style={styles.tableCustomerRow}>
            <View style={styles.tableVehicleView}>
          <Text style={styles.tableCell}>{invoice.customerName}</Text>
          <Text style={styles.tableCellRegNo}>{invoice.customerNumber}</Text>
            </View>
            <View style={styles.tableVehicleView}>
            <Text style={styles.tableCell}>{invoice.vehicle}</Text>
            <Text style={styles.tableCellRegNo}>{invoice.regNo}</Text>
            </View>
            <View style={styles.tableVehicleView}>
          <Text style={styles.tableCell}>{invoice.Address}</Text>
            </View>
        </View>
      </View>

      <View style={styles.table}>
        <View style={styles.tableHeadRow}>
          {/* <Text style={styles.tableCell}>SERVICES</Text> */}
          <Text style={styles.tableCell}>Description</Text>
          <Text style={styles.tableCell}>QTY</Text>
          <Text style={styles.tableCell}>RATE</Text>
          {/* <Text style={styles.tableCell}>DISCOUNT</Text> */}
          {/* <Text style={styles.tableCell}>VAT</Text> */}
          <Text style={styles.tableCell}>AMOUNT</Text>
        </View>

        {invoice.items.map((item, idx) => (
          <View style={styles.tableRow} key={idx}>
            <Text style={styles.tableCell}>{item.desc}</Text>
            <Text style={styles.tableCell}>{item.qty}</Text>
            <Text style={styles.tableCell}>{item.rate}</Text>
            {/* <Text style={styles.tableCell}>{item.discount}</Text> */}
            {/* <Text style={styles.tableCell}>{item.vat}</Text> */}
            <Text style={styles.tableCell}>{item.total}</Text>
          </View>
        ))}
      </View>

      <View style={styles.seperation}></View>

      <View style={styles.section}>
        <Text style={styles.excludedTotal}>
          TOTAL AMOUNT: AED {invoice.totalExclVat}
        </Text>
        {/* <View style={styles.seperationSecond}>
          {/* <Text>DISCOUNT: AED {invoice.discount}</Text> 
          <Text>VAT: AED {invoice.vat}</Text>
          <Text style={styles}>
            TOTAL INCLUDING VAT: AED {invoice.totalInclVat}
          </Text>
        </View> */}
      </View>
      </View>

      <View style={styles.footerSection}>
        <View style={styles.footerSeparator} />

        <View style={styles.footerRow}>
          <View style={styles.footerColumn}>
            <Text style={styles.footerHeading}>Address</Text>
            <Text style={styles.footerText}>Origin8, 30 29b St -Al Quoz</Text>
            <Text style={styles.footerText}>Industrial Area 3 - Dubai</Text>
          </View>

          <View style={styles.footerDivider} />

          <View style={styles.footerColumn}>
            <Text style={styles.footerHeading}>Phone</Text>
            <Text style={styles.footerText}>+971 54 373 7388</Text>
          </View>

          <View style={styles.footerDivider} />

          <View style={styles.footerColumn}>
            <Text style={styles.footerHeading}>Email</Text>
            <Text style={styles.footerText}>contact@origin8.ae</Text>
          </View>
        </View>
      </View>
    </Page>
  </Document>
);

export default EstimationDocument;
