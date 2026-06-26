import React, { useState } from "react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { Clock } from "lucide-react";
import { getTodayDate } from "../../utils/constants";
import useApi from "../../hooks/useApi";
import logo from "../../utils/logo-cubix.png";

const InvoiceSalesReportFilter = ({
  DEPARTMENT,
  COMPANY_CODE,
  BASE_URL,
  REPORT_HEADER_IMAGE,
  REPORT_FOOTER_IMAGE,
}) => {
  const [dateFrom, setDateFrom] = useState(getTodayDate);
  const [dateTo, setDateTo] = useState(getTodayDate);
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState([]);
  const [paymentType, setPaymentType] = useState("SALESREPORT_ALL");
  const [includeReturn, setIncludeReturn] = useState(false);
  const { request } = useApi();

  // Dynamic payment modes based on includeReturn checkbox
  const getPaymentModes = () => {
    const baseModes = [
      { value: "ALL", label: "All" },
      { value: "CASH", label: "Cash" },
      { value: "CREDIT", label: "Credit" },
    ];

    return baseModes.map((mode) => ({
      value: includeReturn
        ? `SALESREPORT_${mode.value}_RET`
        : `SALESREPORT_${mode.value}`,
      label: mode.label,
    }));
  };

  const paymentModes = getPaymentModes();

  // Update paymentType when includeReturn changes
  const handleIncludeReturnChange = (checked) => {
    setIncludeReturn(checked);

    // Extract the base type (ALL, CASH, or CREDIT) from current selection
    const baseType = paymentType
      .replace("SALESREPORT_", "")
      .replace("_RET", "");

    // Set new payment type based on checkbox state
    const newPaymentType = checked
      ? `SALESREPORT_${baseType}_RET`
      : `SALESREPORT_${baseType}`;
    setPaymentType(newPaymentType);
  };

  const fetchReports = async () => {
    const url = `${BASE_URL}/api/CRMSalesReport/${COMPANY_CODE}/${paymentType}/${dateFrom}/${dateTo}/-/${DEPARTMENT}`;
    try {
      const response = await request({
        url: url,
        method: "GET",
        // timeout: 1000,
      });
      return response || [];
    } catch (err) {
      console.error("Failed to fetch Invoice details:", err);
      return [];
    }
  };

  const exportToPDFPreview = async () => {
    setLoading(true);

    const data = await fetchReports();
    console.log("Report Data:", data);
    if (!data || data.length === 0) {
      alert("No data available to generate the report.");
      setLoading(false);
      return;
    }

    setReportData(data);

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    const tableHead = [
      [
        "S.No.",
        "Dept No",
        "Inv No",
        "Inv Date",
        "Customer",
        "Salesman",
        "Amount",
      ],
    ];

    const tableBody = data.map((inv, i) => [
      i + 1,
      inv["DEPTNO"].trim(),
      inv["INV NO"],
      inv["INV DATE"]?.split("T")[0],
      inv["CUSTOMER"],
      inv["SALES MAN"] || inv["SALESMAN"],
      Number(inv["AMOUNT"]).toFixed(2),
    ]);

    const getPaymentSubHeading = () => {
      const baseType = paymentType
        .replace("SALESREPORT_", "")
        .replace("_RET", "");
      const typeText =
        baseType === "CASH"
          ? "Cash Sales"
          : baseType === "CREDIT"
            ? "Credit Sales"
            : "All Sales";
      return includeReturn ? `${typeText} (Including Returns)` : typeText;
    };

    const paymentSubHeading = getPaymentSubHeading();
    const imgProps = doc.getImageProperties(REPORT_HEADER_IMAGE);
    const imgWidth = pageWidth;
    const imgHeight = (imgProps.height * imgWidth) / imgProps.width;
    const imageY = 0;

    doc.addImage(REPORT_HEADER_IMAGE, "PNG", 0, imageY, imgWidth, imgHeight);

    const titleY = imgHeight + 8;
    doc.setFontSize(18);
    doc.text("INVOICE LIST", pageWidth / 2, titleY, { align: "center" });
    doc.setFontSize(12);
    doc.text(paymentSubHeading, pageWidth / 2, titleY + 7, { align: "center" });
    const tableStartY = titleY + 10;

    autoTable(doc, {
      head: tableHead,
      body: tableBody,
      startY: tableStartY,
      margin: { bottom: 40 },
      theme: "grid",
      styles: {
        fontSize: 10,
        cellPadding: { top: 2, bottom: 2, left: 3, right: 3 },
        halign: "left",
        valign: "middle",
        textColor: [40, 40, 40],
      },
      headStyles: {
        fillColor: [33, 150, 243],
        textColor: 255,
        fontStyle: "bold",
        halign: "center",
      },
      // alternateRowStyles: {
      //   fillColor: [245, 245, 245],
      // },
      didParseCell: function (data) {
        if (data.section === "body") {
          const isLastRow = data.row.index === data.table.body.length - 1;

          data.cell.styles.lineWidth = {
            top: 0,
            right: 0.1,
            bottom: isLastRow ? 0.1 : 0,
            left: 0.1,
          };
        } else if (data.section === "head") {
          data.cell.styles.lineWidth = {
            top: 0.1,
            right: 0.1,
            bottom: 0.1,
            left: 0.1,
          };
        }
      },
    });

    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);

      // Watermark
      // doc.setGState(new doc.GState({ opacity: 0.3 }));
      // const watermarkWidth = 100;
      // const watermarkHeight = 20;
      // const x = (pageWidth - watermarkWidth) / 2;
      // const y = (pageHeight - watermarkHeight) / 2;
      // doc.addImage(logo, "PNG", x, y, watermarkWidth, watermarkHeight);
      // doc.setGState(new doc.GState({ opacity: 1 }));

      // Footer image on every page
      const footerImgHeight = 30;
      const footerImgY = pageHeight - footerImgHeight;
      doc.addImage(
        REPORT_FOOTER_IMAGE,
        "PNG",
        0,
        footerImgY,
        pageWidth,
        footerImgHeight,
      );

      // Page number ABOVE footer
      doc.setFontSize(10);
      doc.setTextColor(100);
      const pageText = `Page ${i} of ${totalPages}`;
      const textWidth = doc.getTextWidth(pageText);
      const pageNumberX = (pageWidth - textWidth) / 2;
      const pageNumberY = footerImgY - 5; // ⬅️ Positioned above the footer image
      doc.text(pageText, pageNumberX, pageNumberY);
    }

    // Footer image on last page
    doc.setPage(totalPages);
    const pdfBlob = doc.output("bloburl");
    window.open(pdfBlob);

    setLoading(false);
  };

  return (
    <div className="bg-gradient-to-r from-orange-50/50 to-amber-50/30 border border-orange-200/60 rounded-xl overflow-hidden">
      <div className="bg-white/70 backdrop-blur-sm px-3 py-2 border-b border-orange-200/40 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-orange-100 flex items-center justify-center">
            <Clock className="w-3 h-3 text-orange-600" />
          </div>
          <span className="text-xs font-semibold text-slate-700 tracking-wider">
            SALES REPORT
          </span>
        </div>

        <div className="relative">
          <label className="group flex items-center gap-2 cursor-pointer bg-gradient-to-r from-white/80 to-white/60 backdrop-blur-sm rounded-lg px-3 py-1.5 border border-orange-200/50 hover:border-orange-300 hover:from-white/90 hover:to-white/80 transition-all duration-200 shadow-sm hover:shadow-md">
            <div className="relative">
              <input
                type="checkbox"
                checked={includeReturn}
                onChange={(e) => handleIncludeReturnChange(e.target.checked)}
                className="sr-only"
              />
              <div
                className={`w-4 h-4 rounded border-2 transition-all duration-200 flex items-center justify-center ${
                  includeReturn
                    ? "bg-gradient-to-br from-orange-500 to-orange-600 border-orange-500 shadow-sm"
                    : "bg-white border-gray-300 group-hover:border-orange-400"
                }`}
              >
                {includeReturn && (
                  <svg
                    fill="none"
                    className="w-2.5 h-2.5 text-white"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </div>
            </div>
            <span
              className={`text-xs font-medium transition-colors duration-200 ${
                includeReturn
                  ? "text-orange-700"
                  : "text-slate-600 group-hover:text-slate-700"
              }`}
            >
              Include Return
            </span>
          </label>
        </div>
      </div>

      <div className="p-3 space-y-3">
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="flex-1 px-2 py-1.5 text-sm border border-orange-200 bg-white/60 backdrop-blur-sm rounded-lg focus:ring-2 focus:ring-orange-500/50 focus:bg-white transition-all"
          />
          <div className="w-3 h-0.5 bg-slate-300 rounded-full"></div>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="flex-1 px-2 py-1.5 text-sm border border-orange-200 bg-white/60 backdrop-blur-sm rounded-lg focus:ring-2 focus:ring-orange-500/50 focus:bg-white transition-all"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center bg-white/60 backdrop-blur-sm rounded-lg p-1 gap-1 border border-gray-200">
            {paymentModes?.map((type) => (
              <label key={type.value} className="relative cursor-pointer">
                <input
                  type="radio"
                  name="payment"
                  value={type.value}
                  checked={paymentType === type.value}
                  onChange={(e) => setPaymentType(e.target.value)}
                  className="sr-only"
                />
                <div
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors duration-300 ease-linear ${
                    paymentType === type.value
                      ? "bg-orange-500 text-white shadow-sm"
                      : "text-slate-600 hover:bg-orange-100"
                  }`}
                >
                  {type.label}
                </div>
              </label>
            ))}
          </div>
          <button
            onClick={exportToPDFPreview}
            disabled={loading}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all
          ${
            loading
              ? "bg-orange-300 text-white cursor-progress"
              : "bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700"
          }`}
          >
            {loading ? "Generating..." : "Generate"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceSalesReportFilter;
