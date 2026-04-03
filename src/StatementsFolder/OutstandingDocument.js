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
import dayjs from "dayjs";

Font.register({
  family: "Manrope",
  fonts: [
    { src: "/fonts/Manrope-Regular.ttf", fontWeight: "normal" },
    { src: "/fonts/Manrope-Bold.ttf", fontWeight: "bold" },
    { src: "/fonts/Manrope-Medium.ttf", fontWeight: "medium" },
  ],
});

const styles = StyleSheet.create({
  page: {
    padding: 20,
    fontSize: 10,
    paddingBottom: 60,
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
  mainTitle: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 4,
  },
  smallText: {
    fontSize: 9,
    color: "grey",
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: "bold",
    marginBottom: 2,
  },
  accountDetails: {
    textAlign: "right",
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#000",
    paddingBottom: 4,
    marginBottom: 2,
    backgroundColor: "#f5f5f5",
  },
  belowtableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#000",
    paddingBottom: 4,
    marginTop: 14,
    marginBottom: 2,
    backgroundColor: "#f5f5f5",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingVertical: 4,
    alignItems: "flex-start", // ✅ allows rows to grow with wrapped text
  },
  cell: {
    fontSize: 9,
  },
  cellBold: {
    fontSize: 9,
    fontWeight: "bold",
  },
  cellGreen: {
    fontSize: 9,
    color: "green",
    fontWeight: "bold",
  },
  cellRed: {
    fontSize: 9,
    color: "red",
    fontWeight: "bold",
  },
  totalsRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#000",
    marginTop: 6,
    paddingTop: 6,
    alignItems: "flex-start",
  },
  footerRow: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#ccc",
    paddingTop: 8,
  },
  footer: {
    fontSize: 9,
    color: "grey",
  },
});

const COL = {
  account: 0.9,
  name:    1.8,
  invDate: 1.0,
  inv:     1.4,
  lpo:     1.4,
  debit:   0.8,
  credit:  0.8,
  balance: 0.9,
};

const OutstandingDocument = ({
  outstandingData,
  accountData,
  totals,
  outstandingDataRecordsFromAPI,
}) => {
  const apiPaths = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : "-";

  const asOnDate = dayjs(accountData?.toDate) || dayjs();

  const aging = outstandingDataRecordsFromAPI.reduce(
    (acc, r) => {
      const diff = Math.abs(asOnDate.diff(dayjs(r.INVDATE), "day"));
      const bal = Number(r.BALANCE || 0);
      if (diff <= 30)       acc.d30      += bal;
      else if (diff <= 60)  acc.d60      += bal;
      else if (diff <= 90)  acc.d90      += bal;
      else if (diff <= 120) acc.d120     += bal;
      else if (diff <= 150) acc.d150     += bal;
      else                  acc.d150plus += bal;
      return acc;
    },
    { d30: 0, d60: 0, d90: 0, d120: 0, d150: 0, d150plus: 0 },
  );

  return (
    <Document>
      <Page size="A4" style={styles.page}>

        {/* LETTERHEAD */}
        <View style={styles.headerSpace} fixed>
          {apiPaths[0]?.REP_HEADER?.includes("data:image/") && (
            <Image src={apiPaths[0].REP_HEADER} style={{ width: "100%", height: 78 }} />
          )}
        </View>

        {/* HEADER ROW */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.mainTitle}>Statement Account</Text>
            <Text style={styles.smallText}>
              All pending balances as of{" "}
              {dayjs(accountData?.toDate).format("DD/MM/YYYY") || dayjs().format("DD/MM/YYYY")}
            </Text>
          </View>
          <View style={styles.accountDetails}>
            <Text style={styles.smallText}>Perio</Text>
            <Text style={styles.sectionTitle}>
              {dayjs(accountData?.fromDate).format("DD/MM/YYYY")} —{" "}
              {dayjs(accountData?.toDate).format("DD/MM/YYYY")}
            </Text>
            <Text style={styles.smallText}>
              Total Records: {outstandingDataRecordsFromAPI.length}
            </Text>
          </View>
        </View>

        {/* TABLE HEADER */}
        <View style={styles.tableHeader}>
          <View style={{ flex: COL.invDate }}>
            <Text style={styles.cellBold}>Inv Date</Text>
          </View>
          <View style={{ flex: COL.inv }}>
            <Text style={styles.cellBold}>Invoice</Text>
          </View>
          <View style={{ flex: COL.account }}>
            <Text style={styles.cellBold}>Account</Text>
          </View>
          <View style={{ flex: COL.name }}>
            <Text style={styles.cellBold}>Name</Text>
          </View>
          <View style={{ flex: COL.lpo }}>
            <Text style={styles.cellBold}>LPO</Text>
          </View>
          <View style={{ flex: COL.debit }}>
            <Text style={[styles.cellBold, { textAlign: "right" }]}>Debit</Text>
          </View>
          <View style={{ flex: COL.credit }}>
            <Text style={[styles.cellBold, { textAlign: "right" }]}>Credit</Text>
          </View>
          <View style={{ flex: COL.balance }}>
            <Text style={[styles.cellBold, { textAlign: "right" }]}>Balance</Text>
          </View>
        </View>

        {/* TABLE ROWS */}
        {outstandingDataRecordsFromAPI?.map((r, idx) => (
          <View key={idx} style={styles.tableRow}>

            <View style={{ flex: COL.invDate }}>
              <Text style={styles.cell}>
                {r.INVDATE ? dayjs(r.INVDATE).format("DD-MM-YYYY") : "-"}
              </Text>
            </View>

            <View style={{ flex: COL.inv }}>
              <Text style={styles.cell}>{r.INV || "-"}</Text>
            </View>

            <View style={{ flex: COL.account }}>
              <Text style={styles.cell}>{r.ACCOUNT || "-"}</Text>
            </View>

            <View style={{ flex: COL.name }}>
              <Text style={styles.cell}>{r.NAME || "-"}</Text>
            </View>

            {/* ✅ LPO wrapped in View so text wraps to next line */}
            <View style={{ flex: COL.lpo }}>
              <Text style={styles.cell}>{r.LPO || "-"}</Text>
            </View>

            <View style={{ flex: COL.debit }}>
              <Text style={[styles.cellGreen, { textAlign: "right" }]}>
                {r.DEBIT ? Number(r.DEBIT).toFixed(2) : "-"}
              </Text>
            </View>

            <View style={{ flex: COL.credit }}>
              <Text style={[styles.cellRed, { textAlign: "right" }]}>
                {r.CREDIT ? Number(r.CREDIT).toFixed(2) : "-"}
              </Text>
            </View>

            <View style={{ flex: COL.balance }}>
              <Text style={[styles.cellBold, {
                textAlign: "right",
                color: Number(r.BALANCE) < 0 ? "red" : "#111",
              }]}>
                {r.BALANCE ? Number(r.BALANCE).toFixed(2) : "-"}
              </Text>
            </View>

          </View>
        ))}

        {/* TOTALS ROW */}
        <View style={styles.totalsRow}>
          <View style={{ flex: COL.invDate }}>
            <Text style={styles.cellBold}>TOTAL</Text>
          </View>
          <View style={{ flex: COL.inv }} />
          <View style={{ flex: COL.account }} />
          <View style={{ flex: COL.name }} />
          <View style={{ flex: COL.lpo }} />
          <View style={{ flex: COL.debit }}>
            <Text style={[styles.cellGreen, { textAlign: "right" }]}>
              {totals.debit.toFixed(2)}
            </Text>
          </View>
          <View style={{ flex: COL.credit }}>
            <Text style={[styles.cellRed, { textAlign: "right" }]}>
              {totals.credit.toFixed(2)}
            </Text>
          </View>
          <View style={{ flex: COL.balance }}>
            <Text style={[styles.cellBold, {
              textAlign: "right",
              color: totals.balance < 0 ? "red" : "#111",
            }]}>
              {Math.abs(totals.balance).toFixed(2)}
            </Text>
          </View>
        </View>

        {/* AGING HEADER */}
        <View style={styles.belowtableHeader}>
          <Text style={[styles.cellBold, { flex: COL.invDate }]}>30 Days</Text>
          <Text style={[styles.cellBold, { flex: COL.invDate }]}>60 Days</Text>
          <Text style={[styles.cellBold, { flex: COL.invDate }]}>90 Days</Text>
          <Text style={[styles.cellBold, { flex: COL.invDate }]}>120 Days</Text>
          <Text style={[styles.cellBold, { flex: COL.invDate }]}>150 Days</Text>
          <Text style={[styles.cellBold, { flex: COL.invDate }]}>+ 150 Days</Text>
        </View>

        {/* AGING DATA ROW */}
        <View style={[styles.tableRow, { marginTop: 2 }]}>
          <View style={{ flex: COL.invDate }}>
            <Text style={[styles.cellBold, { color: aging.d30 < 0 ? "red" : "#111" }]}>
              {aging.d30.toFixed(2)}
            </Text>
          </View>
          <View style={{ flex: COL.invDate }}>
            <Text style={[styles.cellBold, { color: aging.d60 < 0 ? "red" : "#111" }]}>
              {aging.d60.toFixed(2)}
            </Text>
          </View>
          <View style={{ flex: COL.invDate }}>
            <Text style={[styles.cellBold, { color: aging.d90 < 0 ? "red" : "#111" }]}>
              {aging.d90.toFixed(2)}
            </Text>
          </View>
          <View style={{ flex: COL.invDate }}>
            <Text style={[styles.cellBold, { color: aging.d120 < 0 ? "red" : "#111" }]}>
              {aging.d120.toFixed(2)}
            </Text>
          </View>
          <View style={{ flex: COL.invDate }}>
            <Text style={[styles.cellBold, { color: aging.d150 < 0 ? "red" : "#111" }]}>
              {aging.d150.toFixed(2)}
            </Text>
          </View>
          <View style={{ flex: COL.invDate }}>
            <Text style={[styles.cellBold, { color: aging.d150plus < 0 ? "red" : "#111" }]}>
              {aging.d150plus.toFixed(2)}
            </Text>
          </View>
        </View>

        {/* FOOTER */}
        <View style={styles.footerRow} fixed>
          <Text style={styles.footer}>
            Generated: {dayjs().format("DD/MM/YYYY HH:mm")}
          </Text>
          <Text
            style={styles.footer}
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

export default OutstandingDocument;