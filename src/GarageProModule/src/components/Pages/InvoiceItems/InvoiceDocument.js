// import React from "react";
// import {
//   Document,
//   Page,
//   Text,
//   View,
//   StyleSheet,
//   Font,
//   Image,
// } from "@react-pdf/renderer";
// import logo from "../../../assets/origin8Logo2.png";
// import logoRight from "../../../assets/logo-right.png";

// Font.register({
//   family: "Advent Pro",
//   fonts: [
//     {
//       src: `${process.env.PUBLIC_URL}/fonts/AdventPro-Regular.ttf`,
//       fontWeight: "normal",
//     },
//     {
//       src: `${process.env.PUBLIC_URL}/fonts/AdventPro-SemiBold.ttf`,
//       fontWeight: "bold",
//     },
//   ],
// });

// // PDF Styles
// const styles = StyleSheet.create({
//   page: {
//     padding: 30,
//     fontSize: 11,
//     fontFamily: "Advent Pro",
//     fontWeight: "normal",
//   },
//   section: {
//     marginBottom: 0,
//     fontFamily: "Advent Pro",
//     textAlign: "right",
//     letterSpacing: "0.8",
//     lineHeight: "1",
//   },
//   header: {
//     fontSize: 16,
//     marginBottom: 0,
//     textAlign: "center",
//     letterSpacing: "1",
//     fontFamily: "Advent Pro",
//     fontWeight: "bold",
//   },
//   row: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: 4,
//   },
//   bold: { fontWeight: "bold" },
//   jobCardTitle: { textAlign: "left" },
//   table: { display: "table", width: "auto", marginTop: 10 },
//   customerTable: {
//     display: "table",
//     width: "auto",
//     marginTop: 10,
//     marginBottom: 30,
//   },
//   tableHeadRow: {
//     flexDirection: "row",
//     backgroundColor: "#F591A1",
// padding:2.5
//   },
//   // tableRow: { flexDirection: "row" },
//   tableRow: {
//     flexDirection: "row",
//     alignItems: "center", // 👈 THIS is the key
//     // borderBottomWidth: 0.5,
//     borderBottomColor: "#ccc",
//     paddingVertical: 4,
//   },
//   tableCustomerRow: {
//     flexDirection: "row",
//     // justifyContent: "space-between",
//     // alignItems: "center",
//   },

//   tableCell: { flex: 1, borderBottom: 0, padding: 5, marginLeft: 4 },
//   tableDescCell: { flex: 2, borderBottom: 0, paddingTop: 5 },
//   tableItemCell: {
//     flex: 1,
//     borderBottom: 0,
//     paddingTop: 5,
//     // marginBottom: 32,
//     // marginBottom: 22,
//     // marginLeft: 14,
//   },
//   tableCellRight: { flex: 1, borderBottom: 0, padding: 5, textAlign: "right" },

//   // tableItemDescCell: {
//   //   flex:2,
//   //   borderBottom: 0,
//   //   paddingTop: 5,
//   //   marginBottom: 32,
//   //   width: 400,
//   //   // backgroundColor: "lightblue",
//   // },
//   tableItemDescCell: {
//     flex: 2,
//     borderBottom: 0,
//     paddingTop: 5,
//     // marginBottom: 32,
//     // backgroundColor: "lightblue",
//     // width: 400,
//   },
//   tableCellRegNo: { flex: 1, borderBottom: 0, padding: 5, marginTop: 6 },
//   // tableVehicleCell: { flex: 1, borderBottom: 0, padding: 5,textAlign: "left" , flexDirection:"column"  },
//   tableVehicleCell: {
//     flex: 1,
//     borderBottom: 0,
//     padding: 5,
//     margin: 6,
//     flexDirection: "column",
//   },
//   tableCellCenter: {
//     flex: 1,
//     borderBottom: 0,
//     padding: 5,
//     textAlign: "center",
//   },
//   // tableCellLeft: { flex: 1, borderBottom: 0, padding: 5, textAlign: "left" },
//   mainHeader: { color: "#EC1D3F" },
//   mainlLogo: { borderBottom: 1, borderBottomColor: "#EC1D3F" },
//   logoImage: {
//     width: 100,
//     height: "auto",
//     marginBottom: 8,
//     paddingBottom: 10,
//   },
//   logoImageRight: {
//     width: 130,
//     height: "auto",
//     paddingTop: 20,
//     alignContent: "right",
//     // marginBottom: 4,
//   },
//   logoRight: {
//     width: 100,
//     height: "auto",
//     paddingTop: 20,
//     alignContent: "right",
//   },
//   mainLogoContainer: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderBottom: 1,
//     borderBottomColor: "#EC1D3F",
//     paddingBottom: 0,
//     marginBottom: 10,
//     // backgroundColor:'red'
//   },
//   logoImage: {
//     width: 140,
//     height: "auto",
//     paddingBottom: 5,
//   },
//   excludedTotal: {
//     borderBottom: 1,
//     paddingTop: 5,
//     paddingBottom: 10,
//     borderBottomColor: "#EC1D3F",
//   },
//   seperation: {
//     paddingTop: 60,
//     paddingBottom: 10,
//     borderBottom: 1,
//     borderBottomColor: "#EC1D3F",
//   },
//   seperationSecond: {
//     paddingTop: 5,
//   },

//   footerSection: {
//     // padding: 10,
//     marginTop: 30,
//   },
//   footerSeparator: {
//     borderBottomColor: "#f44336", // red line
//     borderBottomWidth: 2,
//     marginBottom: 10,
//   },
//   footerRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-start",
//   },
//   footerColumn: {
//     flex: 1,
//     paddingHorizontal: 1,
//     textAlign: "left",
//   },
//   footerDivider: {
//     width: 1,
//     backgroundColor: "#f44336",
//     height: "100%",
//     marginRight: 30,
//     marginLeft: 0,
//   },
//   footerHeading: {
//     fontWeight: "bold",
//     fontSize: 14,
//     color: "#000",
//     marginBottom: 2,
//   },
//   footerText: {
//     fontSize: 14,
//     color: "#333",
//     lineHeight: 1,
//   },
//   pageNumber: {
//     position: "absolute",
//     fontSize: 10,
//     bottom: 20,
//     left: 0,
//     right: 0,
//     textAlign: "center",
//     // color: 'grey',
//     color: "black",
//   },
// });

// const InvoiceDocument = ({ invoice }) => (
//   <Document>
//     <Page size="A4" style={[styles.page, { flexDirection: "column" }]}>
//       <View style={{ flexGrow: 1 }}>
//         <View style={styles.mainLogoContainer} fixed>
//           <Image src={logo} style={styles.logoImage} />
//           <Image src={logoRight} style={styles.logoImageRight} />
//         </View>
//         <Text style={styles.header}>TAX INVOICE</Text>

//         <View style={styles.section}>
//           <Text>JEM AUTOCARE MIDDLE EAST LLC</Text>
//           <Text>Origin8, 30 29b St - Al Quoz</Text>
//           <Text>Industrial Area 3 - Dubai.</Text>
//           <Text>Warehouse no : 6</Text>
//           <Text>contact@origin8.ae</Text>
//           <Text>+971 54 373 7388</Text>
//           {/* <Text>TAX NUMBER: {invoice.trn}</Text> */}
//           <Text>TAX NUMBER: 100318166400003</Text>
//         </View>
//         {/*
//       <View style={styles.section}>
//         <Text style={styles.bold}>Customer:</Text>
//         <Text>{invoice.customerName}</Text>
//         <Text>{invoice.vehicle}</Text>
//       </View> */}

//         <View style={styles.section}>
//           <Text style={styles.jobCardTitle}>Job Card: {invoice.jobCard}</Text>
//           <Text style={styles.jobCardTitle}>{invoice.invoiceDate}</Text>
//         </View>

//         <View style={styles.customerTable}>
//           <View style={styles.tableHeadRow}>
//             <Text style={styles.tableCell}>CUSTOMER</Text>
//             <Text style={styles.tableCellCenter}>VEHICLE</Text>
//             <Text style={styles.tableCellRight}>TAX INVOICE</Text>
//             {/* <Text style={styles.tableCell}>TAX INVOICE</Text> */}
//           </View>

//           <View style={styles.tableCustomerRow}>
//             <View style={styles.tableVehicleView}>
//               <Text style={styles.tableCell}>{invoice.customerName}</Text>
//               <Text style={styles.tableCellRegNo}>
//                 {invoice.customerNumber}
//               </Text>
//               {invoice.trn && (
//                 <Text style={styles.tableCellRegNo}>
//                   Client TRN: {invoice.trn}
//                 </Text>
//               )}
//             </View>
//             <View style={styles.tableVehicleView}>
//               <Text style={styles.tableCell}>{invoice.vehicle}</Text>
//               <Text style={styles.tableCellRegNo}>{invoice.regNo}</Text>
//             </View>
//             <View style={styles.tableVehicleView}>
//               {/* <Text style={styles.tableCell}>{invoice.Address}</Text> */}
//               <Text style={styles.tableCell}>{invoice.invoiceNumber}</Text>
//             </View>
//           </View>
//         </View>

//         <View style={styles.table}>
//           <View style={styles.tableHeadRow}>
//             {/* <Text style={styles.tableCell}>SERVICES</Text> */}
//             <Text style={styles.tableDescCell}>Description</Text>
//             <Text style={styles.tableCell}>QTY</Text>
//             <Text style={styles.tableCell}>RATE</Text>
//             <Text style={styles.tableCell}>DISCOUNT</Text>
//             {/* <Text style={styles.tableCellRight}>AMOUNT</Text> */}
//             <Text style={styles.tableCell}>AMOUNT</Text>
//             <Text style={styles.tableCell}>VAT</Text>
//             <Text style={styles.tableCell}>NET AMOUNT</Text>
//           </View>

//           {invoice.items.map((item, idx) => (
//             <View style={styles.tableRow} key={idx}>
//               {/* <Text style={styles.tableItemCell}>{item.desc}</Text> */}
//               <Text style={styles.tableItemDescCell}>{item.desc}</Text>
//               <Text style={styles.tableItemCell}>{item.qty}</Text>
//               <Text style={styles.tableItemCell}>
//                 {" "}
//                 {Number(item.rate).toFixed(2)}
//               </Text>
//               <Text style={styles.tableItemCell}>
//                 {" "}
//                 {Number(item.ldiscAmt).toFixed(2)}
//               </Text>
//               {/* <Text style={styles.tableCell}>{item.total}</Text> */}
//               {/* <Text style={styles.tableCell}>{(item.qty * item.rate)-item.ldiscAmt}</Text> */}
//               {/* <Text style={styles.tableCellRight}>{(item.qty * item.rate)-item.ldiscAmt}</Text> */}
//               {/* <Text style={styles.tableCellRight}> */}
//               <Text style={styles.tableItemCell}>
//                 {(parseFloat(item.qty) || 0) * (parseFloat(item.rate) || 0) -
//                   (parseFloat(item.ldiscAmt) || 0).toFixed(2)}
//               </Text>
//               <Text style={styles.tableItemCell}>
//                 {" "}
//                 {Number(item.vatamt).toFixed(2)}
//               </Text>
//               <Text style={styles.tableCellRight}>
//                 {Number(item.netamt).toFixed(2)}
//               </Text>
//             </View>
//           ))}
//         </View>

//         <View style={styles.seperation}></View>

//         <View style={styles.section}>
//           {/* <Text style={styles.excludedTotal}> */}
//           <Text>TOTAL EXCLUDING VAT: AED {invoice.totalExclVat}</Text>

//           <Text>Discount Amount: AED {invoice.discountAmount}</Text>
//           <Text>Taxable Amount: AED {invoice.taxableAmount}</Text>
//           <View style={styles.excludedTotal}>
//             {/* <Text>DISCOUNT: AED {invoice.discount}</Text> */}
//             <Text>VAT: AED {invoice.vat}</Text>
//             <Text>TOTAL INCLUDING VAT: AED {invoice.totalInclVat}</Text>
//           </View>
//         </View>
//       </View>

//       <View style={styles.footerSection} fixed>
//         <View style={styles.footerSeparator} />

//         <View style={styles.footerRow}>
//           <View style={styles.footerColumn}>
//             <Text style={styles.footerHeading}>Address</Text>
//             <Text style={styles.footerText}>Origin8, 30 29b St -Al Quoz</Text>
//             <Text style={styles.footerText}>Industrial Area 3 - Dubai</Text>
//           </View>

//           <View style={styles.footerDivider} />

//           <View style={styles.footerColumn}>
//             <Text style={styles.footerHeading}>Phone</Text>
//             <Text style={styles.footerText}>+971 54 373 7388</Text>
//           </View>

//           <View style={styles.footerDivider} />

//           <View style={styles.footerColumn}>
//             <Text style={styles.footerHeading}>Email</Text>
//             <Text style={styles.footerText}>contact@origin8.ae</Text>
//           </View>
//         </View>
//       </View>
//       <Text
//         style={styles.pageNumber}
//         render={({ pageNumber, totalPages }) =>
//           // `${pageNumber} / ${totalPages}`
//           `Page ${pageNumber} of ${totalPages}`
//         }
//         fixed
//       />
//     </Page>
//   </Document>
// );

// export default InvoiceDocument;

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

import logo from "../../../assets/origin8Logo2.png";
import logoRight from "../../../assets/logo-right.png";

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

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 11,
    fontFamily: "Manrope",
  },

  mainLogoContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: 1,
    borderBottomColor: "#EC1D3F",
    marginBottom: 10,
  },
  logoImage: { width: 140 },
  logoImageRight: { width: 130 },

  header: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },

  section: {
    textAlign: "right",
    lineHeight: 1.2,
    marginBottom: 6,
  },

  jobCardTitle: {
    textAlign: "left",
  },

  table: {
    width: "100%",
    marginTop: 10,
  },

  tableHeadRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F591A1",
    paddingVertical: 5,
  },

  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
  },

  customerTable: {
    width: "100%",
    marginTop: 10,
    marginBottom: 25,
  },

  tableCustomerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    // paddingVertical: 6,
  },

  tableVehicleView: {
    // flex: 4,
    // paddingHorizontal: 5,
    // paddingVertical: 6,
    // backgroundColor:'red',
    paddingTop: 12,
  },

  tableDescCell: {
    flex: 3,
    padding: 5,
    alignSelf: "stretch",
  },

  tableItemDescCell: {
    flex: 3,
    padding: 5,
    alignSelf: "stretch",
    justifyContent: "center",
  },

  tableCell: {
    flex: 1,
    padding: 5,
    textAlign: "center",
  },

  tableItemCell: {
    flex: 1,
    padding: 5,
    textAlign: "center",
  },

  tableCellRight: {
    flex: 1,
    padding: 5,
    textAlign: "right",
  },

  tableCellCenter: {
    flex: 1,
    padding: 5,
    textAlign: "center",
  },

  tableCellRegNo: {
    // fontSize: 8,
    marginTop: 2,
    color: "#555",
  },

  seperation: {
    paddingTop: 40,
    borderBottom: 1,
    borderBottomColor: "#EC1D3F",
    marginBottom: 10,
  },

  excludedTotal: {
    borderBottom: 1,
    borderBottomColor: "#EC1D3F",
    paddingVertical: 8,
  },

  footerSection: {
    marginTop: 30,
  },

  footerSeparator: {
    borderBottomWidth: 2,
    borderBottomColor: "#EC1D3F",
    marginBottom: 10,
  },

  footerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  footerColumn: {
    flex: 1,
    paddingHorizontal: 4,
  },

  footerDivider: {
    width: 1,
    backgroundColor: "#EC1D3F",
    marginHorizontal: 10,
  },

  footerHeading: {
    fontWeight: "bold",
    fontSize: 14,
    marginBottom: 2,
  },

  footerText: {
    fontSize: 14,
    lineHeight: 1.2,
  },

  pageNumber: {
    position: "absolute",
    bottom: 20,
    left: 0,
    right: 0,
    fontSize: 10,
    textAlign: "center",
  },
});

const InvoiceDocument = ({ invoice }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={{ flexGrow: 1 }}>
        <View style={styles.mainLogoContainer} fixed>
          <Image src={logo} style={styles.logoImage} />
          <Image src={logoRight} style={styles.logoImageRight} />
        </View>

        <Text style={styles.header}>TAX INVOICE</Text>

        <View style={styles.section}>
          <Text>JEM AUTOCARE MIDDLE EAST LLC</Text>
          <Text>Origin8, 30 29b St - Al Quoz</Text>
          <Text>Industrial Area 3 - Dubai</Text>
          <Text>Warehouse no : 6</Text>
          <Text>contact@origin8.ae</Text>
          <Text>+971 54 373 7388</Text>
          <Text>TAX NUMBER: 100318166400003</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.jobCardTitle}>Job Card: {invoice.jobCard}</Text>
          <Text style={styles.jobCardTitle}>{invoice.invoiceDate}</Text>
        </View>

        <View style={styles.customerTable}>
          <View style={styles.tableHeadRow}>
            <Text style={styles.tableCell}>CUSTOMER</Text>
            <Text style={styles.tableCellCenter}>VEHICLE</Text>
            <Text style={styles.tableCellRight}>TAX INVOICE</Text>
          </View>

          <View style={styles.tableCustomerRow}>
            <View style={styles.tableVehicleView}>
              <Text>{invoice.customerName}</Text>
              <Text style={styles.tableCellRegNo}>
                {invoice.customerNumber}
              </Text>
              {invoice.trn && (
                <Text style={styles.tableCellRegNo}>
                  Client TRN: {invoice.trn}
                </Text>
              )}
            </View>

            <View style={styles.tableVehicleView}>
              <Text>{invoice.vehicle}</Text>
              <Text style={styles.tableCellRegNo}>{invoice.regNo}</Text>
            </View>

            <View style={styles.tableVehicleView}>
              <Text>{invoice.invoiceNumber}</Text>
            </View>
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeadRow}>
            <Text style={styles.tableDescCell}>Description</Text>
            <Text style={styles.tableCell}>QTY</Text>
            <Text style={styles.tableCell}>RATE</Text>
            <Text style={styles.tableCell}>DISCOUNT</Text>
            <Text style={styles.tableCell}>AMOUNT</Text>
            <Text style={styles.tableCell}>VAT</Text>
            <Text style={styles.tableCell}>NET AMOUNT</Text>
          </View>

          {invoice.items.map((item, idx) => (
            <View style={styles.tableRow} key={idx}>
              <Text style={styles.tableItemDescCell}>{item.desc}</Text>
              <Text style={styles.tableItemCell}>{item.qty}</Text>
              <Text style={styles.tableItemCell}>
                {Number(item.rate).toFixed(2)}
              </Text>
              <Text style={styles.tableItemCell}>
                {Number(item.ldiscAmt).toFixed(2)}
              </Text>
              <Text style={styles.tableCell}>
                {(
                  (parseFloat(item.qty) || 0) * (parseFloat(item.rate) || 0) -
                  (parseFloat(item.ldiscAmt) || 0)
                ).toFixed(2)}
              </Text>
              <Text style={styles.tableItemCell}>
                {Number(item.vatamt).toFixed(2)}
              </Text>
              <Text style={styles.tableCellRight}>
                {Number(item.netamt).toFixed(2)}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.seperation} />

        <View style={styles.section}>
          <Text>TOTAL EXCLUDING VAT: AED {invoice.totalExclVat}</Text>
          <Text>Discount Amount: AED {invoice.discountAmount}</Text>
          <Text>Taxable Amount: AED {invoice.taxableAmount}</Text>

          <View style={styles.excludedTotal}>
            <Text>VAT: AED {invoice.vat}</Text>
            <Text>TOTAL INCLUDING VAT: AED {invoice.totalInclVat}</Text>
          </View>
        </View>
      </View>

      <View style={styles.footerSection} fixed>
        <View style={styles.footerSeparator} />

        <View style={styles.footerRow}>
          <View style={styles.footerColumn}>
            <Text style={styles.footerHeading}>Address</Text>
            <Text style={styles.footerText}>Origin8, 30 29b St - Al Quoz</Text>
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

      <Text
        style={styles.pageNumber}
        render={({ pageNumber, totalPages }) =>
          `Page ${pageNumber} of ${totalPages}`
        }
        fixed
      />
    </Page>
  </Document>
);

export default InvoiceDocument;
