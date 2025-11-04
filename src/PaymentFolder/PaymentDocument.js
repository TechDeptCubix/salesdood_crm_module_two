import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
  Image,
} from "@react-pdf/renderer";
import dayjs from "dayjs";
import axios from "axios";

Font.register({
  family: "Manrope",
  fonts: [
    {
      src: "/fonts/Manrope-Regular.ttf", // Regular weight
      fontWeight: "normal",
    },
    {
      src: "/fonts/Manrope-Bold.ttf", // Bold weight
      fontWeight: "bold",
    },
    {
      src: "/fonts/Manrope-Medium.ttf", // Medium weight
      fontWeight: 500,
    },
  ],
});

const styles = StyleSheet.create({
  page: {
    padding: 20,
    fontSize: 10,
    fontFamily: "Manrope",
  },
  headerSpace: {
    height: 80,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    marginBottom: 10,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  smallText: {
    fontSize: 9,
    color: "grey",
  },
  customerDetails: {
    marginTop: 8,
  },
  customerName: {
    fontSize: 11,
    fontWeight: "bold",
  },
  accountDetails: {
    textAlign: "right",
  },
  logo: {
    width: 70,
    height: 20,
    marginBottom: 8,
  },
  mainTitle: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: "bold",
    marginBottom: 2,
  },
  summaryBox: {
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
  transactionRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  tid: {
    fontSize: 9,
    fontWeight: "bold",
  },
  ref: {
    fontSize: 9,
    color: "grey",
  },
  cell: {
    fontSize: 10,
  },
  cellCredit: {
    color: "green",
    fontWeight: "bold",
  },
  cellDebit: {
    color: "red",
    fontWeight: "bold",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10, // Reduced margin to bring closer to signatures
    borderTopWidth: 1,
    borderTopColor: "#ccc",
    paddingTop: 8,
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
  },
  // footer: {
    //   fontSize: 9,
    //   color: "grey",
    //   marginTop: 10, // Reduced margin to bring signatures closer to footer
    // },
    footer: {
    position: "absolute",
    bottom: 120,
    left: 20,
    right: 20,
    marginTop: 20,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  pageNumber: {
    fontSize: 9,
    color: "grey",
  },
  dateTime: {
    fontSize: 9,
    color: "grey",
  },
  title: {
    fontSize: 10,
    fontWeight: "normal",
    textAlign: "center",
    marginBottom: 10,
  },
  titleBold: {
    fontSize: 10,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
  },
  section: {
    marginBottom: 10,
  },
  label: {
    fontSize: 9,
    color: "grey",
  },
  value: {
    fontSize: 10,
    fontWeight: "bold",
  },
  row: {
    flexDirection: "row",
    marginBottom: 5,
  },
  voucherTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  PaidToTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  cell: {
    flex: 1,
    fontSize: 9,
    padding: 2,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
  amountcell: {
    textAlign: "right",
    flex: 1,
    fontSize: 9,
    padding: 2,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
  tableHeader: {
    fontWeight: "bold",
    backgroundColor: "#f0f0f0",
  },
  amounttableHeader: {
    textAlign: "right",
    fontWeight: "bold",
    backgroundColor: "#f0f0f0",
  },
  signCell: {
    borderTopWidth: 1,
    borderTopColor: "#ccc",
    marginHorizontal:8,
    marginTop:2,
    paddingTop:8,
    flex: 1,
    fontSize: 9,
    textAlign: "center",
  },
});

const PaymentDocument = ({ statement, statementDataFromAPI, accountData }) => {
  // console.log("statementDataFromAPI::", statementDataFromAPI);
  // console.log("accountData from documnet::", accountData);
  const [accountDetails, setAccountDetails] = useState(null);
  const [payment, setPayment] = useState(null);
  const [paymentChqNo, setPaymentChqNo] = useState(null);
  const [paymentChqdate, setPaymentChqdate] = useState(null);
  const [paymentExpr1, setPaymentExpr1] = useState(null);
  const [paymentTypeNo, setPaymentTypeNo] = useState(null);
  const [paymentDeptNo, setPaymentDeptNo] = useState(null);
  const [paymentaccDesc, setPaymentAccDesc] = useState(null);
  const [paymentCUST_ACC, setPaymentCUST_ACC] = useState(null);
  const [paymentAMOUNT, setPaymentAMOUNT] = useState(null);
  const [paymentpdc_acc, setPaymentpdc_acc] = useState(null);
  const [paymentJVDATE, setPaymentJVDATE] = useState(null);


  // const location = useLocation();
  // const pvPrintData = location.state?.pvPrintData; 

  // console.log("pvPrintData::", pvPrintData);

  useEffect(() => {
    fetchPaymentReport();
  }, []);

  const fetchPaymentReport = async () => {
    let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
      ? JSON.parse(localStorage.getItem("apiPaths"))
      : "-";

    let currentSelectedDepartment = localStorage.getItem(
      "currentSelectedDepartment"
    )
      ? localStorage.getItem("currentSelectedDepartment")
      : "-";

    let company_code_from_local_storage = localStorage.getItem("companyCode")
      ? localStorage.getItem("companyCode")
      : "-";

    // let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMReportGenerator/${company_code_from_local_storage}/PYMT_PRINT/2/${currentSelectedDepartment}/PV-C/-/-/-/-`;
    let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMReportGenerator/DOODDEMO/PYMT_PRINT/2/MAIN/PV-C/-/-/-/-`;

    try {
      const response = await axios.get(apiUrl);
      const data = response.data;
      console.log("get payment report details:", data);
      setPayment(data);
      setPaymentChqNo(data[0]?.chqno);
      setPaymentJVDATE(data[0]?.JVDATE);
      setPaymentChqdate(data[0]?.chqdate);
      setPaymentTypeNo(data[0]?.TYPE_NO);
      setPaymentDeptNo(data[0]?.DEPTNO);
      setPaymentAccDesc(data[0]?.ACCDESC);
      setPaymentCUST_ACC(data[0]?.CUST_ACC);
      setPaymentExpr1(data[0]?.Expr1);
      setPaymentAMOUNT(data[0]?.AMOUNT);
      setPaymentpdc_acc(data[0]?.pdc_acc);
    } catch (err) {
      console.error("Error while getting account detials:", err);
    }
  };

  let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : "-";

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Reserved header space for letterhead */}
        <View style={styles.headerSpace} fixed>
          {apiPaths_from_local_storage[0].REP_HEADER.includes("data:image/") ? (
            <Image
              src={apiPaths_from_local_storage[0].REP_HEADER}
              style={styles.header_image}
            />
          ) : null}
        </View>

        {/* Header (below letterhead space) */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <View style={styles.customerDetails}>
              <Text style={styles.customerName}></Text>
              <Text>{accountDetails?.address1}</Text>
              <Text>{accountDetails?.address2}</Text>
            </View>
          </View>

          <View style={styles.accountDetails}>
            <Text style={styles.mainTitle}>Payment Voucher</Text>
          </View>
        </View>

        <View style={styles.voucherTitleRow}>
          <Text style={styles.title}>
            Voucher # <Text style={styles.titleBold}>{paymentTypeNo}</Text>{" "}
            <Text style={styles.titleBold}>{paymentDeptNo}</Text>
          </Text>

          <Text>
            Date : {" "}
              <Text style={styles.sectionTitle}>
                {dayjs(paymentJVDATE).format("DD-MM-YYYY")}
            </Text>
          </Text>
        </View>

        <View style={styles.PaidToTitleRow}>
          <Text style={styles.title}>Paid To Mr/Ms.  {" "} <Text style={styles.titleBold}>{paymentaccDesc}</Text> </Text>
        </View>
        <View style={styles.PaidToTitleRow}>
          <Text style={styles.title}>Account No {" "} <Text style={styles.titleBold}>{paymentCUST_ACC}</Text> </Text>
          <Text style={styles.titleBold}>AED {" "} <Text style={styles.titleBold}>{paymentAMOUNT}</Text></Text>
        </View>
        <View style={styles.PaidToTitleRow}>
          <Text style={styles.title}>Cheque No {" "} <Text style={styles.titleBold}>{paymentChqNo}</Text></Text>
          <Text style={styles.title}>
            Cheque Date :{" "}
            <Text style={styles.titleBold}>
              {dayjs(paymentChqdate).format("DD-MM-YYYY")}
            </Text>
          </Text>
          <Text style={styles.title}>Issued Bank {" "} <Text style={styles.titleBold}>{paymentExpr1}</Text></Text>
        </View>
        <View style={styles.PaidToTitleRow}>
          <Text style={styles.titleBold}>Details: {" "} <Text style={styles.titleBold}>CASH</Text></Text>
          <Text style={styles.titleBold}><Text style={styles.titleBold}>{paymentpdc_acc}</Text></Text>
        </View>
        <View style={styles.PaidToTitleRow}>
          <Text style={styles.titleBold}>Invoice Details</Text>
        </View>

        {/* Transactions Header */}
        {/* Invoice Table */}
        <View style={[styles.row, { borderBottomWidth: 1, borderTopWidth: 1 }]}>
          <Text style={[styles.cell, styles.tableHeader]}>Inv Ref.</Text>
          <Text style={[styles.cell, styles.tableHeader]}>Inv Date</Text>
          <Text style={[styles.cell, styles.tableHeader]}>Description</Text>
          <Text style={[styles.cell, styles.amounttableHeader]}>
            Allocated Amt
          </Text>
        </View>
        {payment?.map((inv, idx) => (
          <View style={styles.row} key={idx}>
            <Text style={styles.cell}>{inv.ref}</Text>
            <Text style={styles.cell}>
              {dayjs(inv.Expr2).format("DD-MMM-YYYY")}
            </Text>
            <Text style={styles.cell}>{inv?.entry_ref}</Text>
            <Text style={styles.amountcell}>
                {inv?.type === "D" ? Number(inv?.VAMT).toFixed(2) : 0}
              </Text>
          </View>
        ))}

        {/* Signatures */}
        <View style={styles.footer}>
          <Text style={styles.signCell}>Prepared By</Text>
          <Text style={styles.signCell}>Verified By</Text>
          <Text style={styles.signCell}>Approved By</Text>
          <Text style={styles.signCell}>Received By</Text>
        </View>
 

        {/* Footer */}
        <View style={styles.footerRow} fixed>
          <Text style={styles.dateTime}>
            {dayjs().format("MMM D, YYYY        h:mm A")}
          </Text>
          <Text
            style={styles.pageNumber}
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} of ${totalPages}`
            }
            fixed
          />
        </View>
      </Page>
    </Document>
  );
};

export default PaymentDocument;
