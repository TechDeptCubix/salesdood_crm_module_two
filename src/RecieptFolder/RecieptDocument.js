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
import salesDood2 from "../utils/salesDood2.png";
import axios from "axios";
import { API_PATHS, COMPANY_CODE } from "../utils/constants";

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
    marginTop: 10,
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
  footerMessage: {
    position: "absolute",
    bottom: 70,
    left: 180,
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
    marginHorizontal: 8,
    marginTop: 2,
    paddingTop: 8,
    flex: 1,
    fontSize: 9,
    textAlign: "center",
  },
});


const RecieptDocument = ({ accountData }) => {

  const reciept = accountData;


  const recieptJVDATE   = reciept[0]?.JVDATE || "";
  const recieptChqNo    = reciept[0]?.chqno || "";
  const recieptChqdate  = reciept[0]?.chqdate || "";
  const recieptExpr1   = reciept[0]?.Expr1 || "";
  const recieptTypeNo  = reciept[0]?.TYPE_NO || "";
  const recieptDeptNo  = reciept[0]?.DEPTNO || "";
  const recieptaccDesc = reciept[0]?.ACCDESC || "";
  const recieptCUST_ACC = reciept[0]?.CUST_ACC || "";
  const recieptAMOUNT  = reciept[0]?.AMOUNT || "";
  const recieptpdc_acc = reciept[0]?.pdc_acc || "";
  const recieptjvnum   = reciept[0]?.jvnum || "";


// const RecieptDocument = ({ statement, rvPrintDataFromAPI, accountData }) => {

//   // console.log('statement:',statement)
//   // console.log('rvPrintDataFromAPI:',rvPrintDataFromAPI)
//   console.log('accountData:',accountData)
//   const [accountDetails, setAccountDetails] = useState(null);
//   const [reciept, setReciept] = useState([]);
//   const [recieptChqNo, setRecieptChqNo] = useState("");
//   const [recieptJVDATE, setRecieptJVDATE] = useState("");
//   const [recieptChqdate, setRecieptChqdate] = useState("");
//   const [recieptExpr1, setRecieptExpr1] = useState("");
//   const [recieptTypeNo, setRecieptTypeNo] = useState("");
//   const [recieptDeptNo, setRecieptDeptNo] = useState("");
//   const [recieptaccDesc, setRecieptAccDesc] = useState("");
//   const [recieptCUST_ACC, setRecieptCUST_ACC] = useState("");
//   const [recieptAMOUNT, setRecieptAMOUNT] = useState("");
//   const [recieptpdc_acc, setRecieptpdc_acc] = useState("");
//   const [recieptjvnum, setRecieptjvnum] = useState("");

  // useEffect(() => {
  //   console.log('hai')
  //   fetchRecieptReport();
  // }, []);

  // const fetchRecieptReport = async () => {
  //   try {
  //     const apiPaths_from_local_storage = localStorage.getItem("apiPaths")
  //       ? JSON.parse(localStorage.getItem("apiPaths"))
  //       : null;

  //     if (!apiPaths_from_local_storage || !apiPaths_from_local_storage[0]) {
  //       console.error("API paths not found in localStorage");
  //       return;
  //     }

  //     const currentSelectedDepartment =
  //       localStorage.getItem("currentSelectedDepartment") || "C";
  //     const company_code_from_local_storage =
  //       localStorage.getItem("companyCode") || "-";

      
  //     const apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMReportGenerator/${COMPANY_CODE}/RCPT_PRINT/2/MAIN/RV-C/-/-/-/-`;

  //     const response = await axios.get(apiUrl);
  //     const data = response.data;

  //     console.log("get reciept report details:", data);

  //     if (data && data.length > 0) {
  //       setReciept(data);
  //       setRecieptJVDATE(data[0]?.JVDATE || "");
  //       setRecieptChqNo(data[0]?.chqno || "");
  //       setRecieptChqdate(data[0]?.chqdate || "");
  //       setRecieptTypeNo(data[0]?.TYPE_NO || "");
  //       setRecieptDeptNo(data[0]?.DEPTNO || "");
  //       setRecieptAccDesc(data[0]?.ACCDESC || "");
  //       setRecieptCUST_ACC(data[0]?.CUST_ACC || "");
  //       setRecieptExpr1(data[0]?.Expr1 || "");
  //       setRecieptAMOUNT(data[0]?.AMOUNT || "");
  //       setRecieptpdc_acc(data[0]?.pdc_acc || "");
  //       setRecieptjvnum(data[0]?.jvnum || "");
  //     }
  //   } catch (err) {
  //     console.error("Error while getting reciept details:", err);
  //     // Set default empty values in case of error
  //     setReciept([]);
  //   }
  // };

  const apiPaths_from_local_storage = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : null;

  const formatDate = (date) => {
    if (!date) return "";
    try {
      return dayjs(date).format("MMM D, YYYY");
    } catch (error) {
      console.error("Error formatting date:", error);
      return "";
    }
  };

  const formatDateTime = (date) => {
    if (!date) return "";
    try {
      return dayjs(date).format("DD-MM-YYYY");
    } catch (error) {
      console.error("Error formatting date time:", error);
      return "";
    }
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Reserved header space for letterhead */}
        <View style={styles.headerSpace} fixed>
          {apiPaths_from_local_storage &&
          apiPaths_from_local_storage[0] &&
          apiPaths_from_local_storage[0].REP_HEADER &&
          apiPaths_from_local_storage[0].REP_HEADER.includes("data:image/") ? (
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
              {/* <Text>{accountDetails?.address1 || ""}</Text> */}
              {/* <Text>{accountDetails?.address2 || ""}</Text> */}
            </View>
          </View>

          <View style={styles.accountDetails}>
            <Text style={styles.mainTitle}>Receipt Voucher</Text>
          </View>
        </View>

        <View style={styles.PaidToTitleRow}>
          <Text style={styles.title}>
            Voucher: # <Text style={styles.titleBold}>{recieptTypeNo}</Text>
          </Text>
          <Text style={styles.title}>
            Department:{" "}<Text style={styles.titleBold}>{recieptDeptNo}</Text>
          </Text>
          <Text>
            Date:{" "}
            <Text style={styles.sectionTitle}>
              {dayjs(recieptJVDATE).format("DD-MM-YYYY")}
            </Text>
          </Text>
        </View>

        <View style={styles.PaidToTitleRow}>
          <Text style={styles.title}>
            Received with Thanks! From{" "}
            <Text style={styles.titleBold}>{recieptaccDesc}</Text>
          </Text>
        </View>

        <View style={styles.PaidToTitleRow}>
          <Text style={styles.title}>
            Account No <Text style={styles.titleBold}>{recieptCUST_ACC}</Text>
          </Text>
          <Text style={styles.titleBold}>
            AED <Text style={styles.titleBold}>{recieptAMOUNT}</Text>
          </Text>
        </View>

        <View style={styles.PaidToTitleRow}>
          <Text style={styles.title}>
            Cheque No <Text style={styles.titleBold}>{recieptChqNo}</Text>
          </Text>
          <Text style={styles.title}>
            Cheque Date:{" "}
            <Text style={styles.titleBold}>
              {formatDateTime(recieptChqdate)}
            </Text>
          </Text>
          <Text style={styles.title}>
            Bank <Text style={styles.titleBold}>{recieptExpr1}</Text>
          </Text>
        </View>

        <View style={styles.PaidToTitleRow}>
          <Text style={styles.titleBold}>
            Details: <Text style={styles.titleBold}>{/* ??? */}</Text>
          </Text>
          <Text style={styles.titleBold}>
            <Text style={styles.titleBold}>{recieptpdc_acc}</Text>
            {/* <Text style={styles.titleBold}>{recieptpdc_cdc}</Text> ???*/}
          </Text>
        </View>

        <View style={styles.PaidToTitleRow}>
          <Text style={styles.titleBold}>
            Comments:{" "}
            <Text style={styles.titleBold}>
              <Text style={styles.titleBold}>{recieptjvnum}</Text>
            </Text>
          </Text>
        </View>

        <View style={styles.PaidToTitleRow}>
          <Text style={styles.titleBold}>Invoice Details</Text>
        </View>

        {/* Invoice Table */}
        <View style={[styles.row, { borderBottomWidth: 1, borderTopWidth: 1 }]}>
          <Text style={[styles.cell, styles.tableHeader]}>Inv Ref.</Text>
          <Text style={[styles.cell, styles.tableHeader]}>Inv Date</Text>
          <Text style={[styles.cell, styles.tableHeader]}>Description</Text>
          <Text style={[styles.cell, styles.amounttableHeader]}>Amount</Text>
        </View>

        {reciept && reciept.length > 0 ? (
          <>
            {reciept.map((inv, idx) => (
              <View style={styles.row} key={idx}>
                <Text style={styles.cell}>{inv.ref || ""}</Text>
                <Text style={styles.cell}>{formatDateTime(inv.Expr2)}</Text>
                <Text style={styles.cell}>{inv?.entry_ref || ""}</Text>
                <Text style={styles.amountcell}>
                  {inv?.type === "C"
                    ? Number(inv?.VAMT).toFixed(2)
                    : (-1 * Number(inv?.VAMT)).toFixed(2)}
                </Text>
              </View>
            ))}

            <View
              style={[styles.row, { borderTopWidth: 1, borderBottomWidth: 1 }]}
            >
              <Text style={[styles.cell, { fontWeight: "bold" }]}>Total</Text>
              <Text style={styles.cell}></Text>
              <Text style={styles.cell}></Text>
              <Text style={[styles.amountcell, { fontWeight: "bold" }]}>
                {reciept
                  .reduce(
                    (sum, inv) =>
                      sum +
                      (inv?.type === "C"
                        ? Number(inv?.VAMT)
                        : -1 * Number(inv?.VAMT)),
                    0
                  )
                  .toFixed(2)}
              </Text>
            </View>
          </>
        ) : (
          <View style={styles.row}>
            <Text style={styles.cell}>-</Text>
            <Text style={styles.cell}>-</Text>
            <Text style={styles.cell}>-</Text>
            <Text style={styles.amountcell}>0.00</Text>
          </View>
        )}

        {/* Signatures */}
        <View style={styles.footer}>
          <Text style={styles.signCell}>Prepared By</Text>
          <Text style={styles.signCell}>Checked By</Text>
          <Text style={styles.signCell}>Approved By</Text>
          <Text style={styles.signCell}>Received By</Text>
        </View>
        <View style={styles.footerMessage}>
          <Text style={styles.sectionTitle}>
            "This Receipt is valid subject to realization of Cheques."
          </Text>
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

export default RecieptDocument;
