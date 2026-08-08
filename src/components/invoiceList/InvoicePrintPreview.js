import jsPDF from "jspdf";
import { pdf } from "@react-pdf/renderer";
import { Info, Printer, Loader2, FileText, FileSpreadsheet } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
// import ModernLayoutPrint from "./SalesInvoiceModernLayoutPrint";
// import SalesInvoiceMinimalLayoutPrint from "./SalesInvoiceMinimalLayoutPrint";
import SalesInvoiceDetailedLayoutPrint from "./SalesInvoiceDetailedLayoutPrint";
// import ClassicLayoutPrint from "./SalesInvoiceClassicLayoutPrint";
import { CURRENT_USER_NAME } from "../../utils/constants";
import QRCode from "qrcode";
import SaudiArabicBilingualInvoice from "./SaudiPrintLayout";
import AmiriRegular from "../../utils/Amri-Regular";
import TaxInvoiceDocument from "../test";
import InvoiceDoLayoutPrint from "./InvoiceDoLayoutPrint";
import InvoiceDoLayoutPrintHeader from "./InvoiceDoLayoutPrintHeader";
import CubixInvoicePrintPDF from "./CubixInvoicePrint";
import CubixInvoicePrint2PDF from "./CubixInvoicePrint2";
import { exportInvoiceToExcel } from "./exportInvoiceToExcel";
const InvoicePrintPreview = ({
  invoiceNo,
  BASE_URL,
  COMPANY_CODE,
  DEPARTMENT,
  REPORT_FOOTER_IMAGE,
  REPORT_HEADER_IMAGE,
  COMPANY_NAME,
  VAT_PERCENTAGE,
  ZATCASTATUS,
  reportSealImage,
  reportWatermarkImage,
}) => {
  const [selectedTemplate, setSelectedTemplate] = useState("Sales Invoice");
  const [selectedPrintTemplate, setSelectedPrintTemplate] =
    useState("template1");
  const [invoiceData, setInvoiceData] = useState(null);
  const [qrCodeData, setQrCodeData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [exportingExcel, setExportingExcel] = useState(false);
  const [error, setError] = useState(null);

  const salesTemplates = [
    // { id: "template1", name: "Classic Layout" },
    // { id: "template2", name: "Modern Design" },
    // { id: "template3", name: "Minimal Style" },
    { id: "template1", name: "Detailed Format" },
    { id: "template2", name: "Plain (No Header/Footer)" },

  ];
  const cubixTemplates = [
    { id: "cubix", name: "Inv 1" },
    { id: "cubix2", name: "Inv 2" },
    { id: "cubix3", name: "Inv 3" },
  ]
  const noCodeTemplates = [
    { id: "template1", name: "With Header" },
    { id: "template2", name: "Without Header" },
  ];
  const saudiTemplates = [
    { id: "template1", name: "Saudi Template with Header" },
    // { id: "template2", name: "Without Header" },
  ];
  const invoiceDoTemplates = [
    { id: "template1", name: "Without Header" },
    { id: "template2", name: "With Header" },
  ];
  const fetchInvoiceData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const url = `${BASE_URL}/api/SalesInvoiceDetail/${COMPANY_CODE}/${invoiceNo}/${DEPARTMENT}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Failed to fetch invoice data: ${response.statusText}`);
      }

      const data = await response.json();
      console.log("Fetched invoice data:", data);
      setInvoiceData(data);
    } catch (err) {
      setError(err.message);
      console.error("Error fetching invoice data:", err);
    } finally {
      setLoading(false);
    }
  }, [BASE_URL, COMPANY_CODE, invoiceNo, DEPARTMENT]);

  const fetchQRCodeData = useCallback(async () => {
    try {
      const url = `${BASE_URL}/api/CRMZatcaQRGen/${COMPANY_CODE}/INVOICE/${invoiceNo}/${DEPARTMENT}`;
      const response = await fetch(url);

      if (!response.ok) {
        console.warn("QR Code fetch failed, will proceed without QR code");
        return;
      }

      const data = await response.json();
      console.log("Fetched QR code data:", data);

      if (data && data.length > 0 && data[0].QR_BASE64) {
        setQrCodeData(data[0].QR_BASE64);
      }
    } catch (err) {
      console.warn("Error fetching QR code data:", err);
    }
  }, [BASE_URL, COMPANY_CODE, invoiceNo, DEPARTMENT]);

  useEffect(() => {
    if (invoiceNo) {
      fetchInvoiceData();

      if (COMPANY_CODE === "SAURISE") {
        fetchQRCodeData();
      }
    }
  }, [
    invoiceNo,
    fetchInvoiceData,
    fetchQRCodeData,
    COMPANY_CODE,
  ]);
  const generateQRCodeImage = async (qrData) => {
    if (!qrData) return null;

    try {
      const canvas = document.createElement("canvas");

      await QRCode.toCanvas(canvas, qrData, {
        width: 200,
        margin: 1,
        errorCorrectionLevel: "M",
      });

      return canvas.toDataURL("image/png");
    } catch (error) {
      console.error("Error generating QR code image:", error);
      return null;
    }
  };

  const handlePrint = async () => {
    console.log("handlePrint called");
    if (!invoiceData || invoiceData.length === 0) {
      alert("No invoice data available to print");
      return;
    }

    setPrinting(true);
    // Yield to React so the spinner renders before heavy PDF work
    await new Promise((resolve) => setTimeout(resolve, 0));

    try {
      // Generate QR code image if data exists
      const qrCodeImage = await generateQRCodeImage(qrCodeData);

      let docType = "";
      switch (selectedTemplate) {
        case "Sales Invoice":
          docType = "INVOICEPRINT";
          break;
        case "Delivery Note":
          docType = "DELIVERYPRINT";
          break;
        default:
          docType = "INVOICEPRINT";
      }

      if (selectedTemplate === "Cubix Invoice") {
        const cubixProps = {
          invoiceData,
          REPORT_FOOTER_IMAGE,
          REPORT_HEADER_IMAGE,
          COMPANY_NAME,
          reportSealImage,
          reportWatermarkImage,
          hideSignature: selectedPrintTemplate === "cubix3",
        };
        const cubixElement =
          selectedPrintTemplate === "cubix2" || selectedPrintTemplate === "cubix3" ? (
            <CubixInvoicePrint2PDF {...cubixProps} />
          ) : (
            <CubixInvoicePrintPDF {...cubixProps} />
          );
        const blob = await pdf(cubixElement).toBlob();
        const pdfBlobUrl = URL.createObjectURL(blob);
        window.open(pdfBlobUrl);
      } else {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();

        if (
          selectedTemplate === "No Code" ||
          selectedTemplate === "Tax Invoice" ||
          selectedTemplate === "Delivery Note"
        ) {
          generateNoCodePDF(
            doc,
            pageWidth,
            pageHeight,
            selectedPrintTemplate,
            qrCodeImage,
            reportSealImage,
          );
        } else if (selectedTemplate === "Sales Invoice") {
          generateSalesInvoicePDF(
            doc,
            pageWidth,
            pageHeight,
            selectedPrintTemplate,
            qrCodeImage,
            reportSealImage,
            reportWatermarkImage
          );
        } else if (selectedTemplate === "Saudi") {
          generateSaudiTemplates(
            doc,
            pageWidth,
            pageHeight,
            selectedPrintTemplate,
            qrCodeImage,
            reportSealImage,
          );
        }
        else if (selectedTemplate === "Invoice DO") {
          generateInvoiceDoPDF(
            doc,
            pageWidth,
            pageHeight,
            selectedPrintTemplate,
            qrCodeImage,
            reportSealImage,
          );
        }

        const pdfBlob = doc.output("bloburl");
        window.open(pdfBlob);
      }

      // Fire-and-forget: log print event without blocking UI
      const logPayload = [
        {
          cmpcode: COMPANY_CODE,
          doc_no: invoiceNo || "",
          status: "printed",
          evaluationcomments: `Printed ${selectedTemplate} using ${selectedPrintTemplate}`,
          userid: CURRENT_USER_NAME,
          deptno: DEPARTMENT,
          doctype: docType,
        },
      ];

      fetch(`${BASE_URL}/api/CRMDocLogReg`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(logPayload),
      }).catch((err) => console.error("Failed to log print event:", err));
    } catch (err) {
      console.error("Error during print:", err);
    } finally {
      setPrinting(false);
    }
  };

  const handleExportExcel = async () => {
    if (!invoiceData || invoiceData.length === 0) {
      alert("No invoice data available to export");
      return;
    }
    setExportingExcel(true);
    try {
      exportInvoiceToExcel(invoiceData, COMPANY_NAME);
    } catch (err) {
      console.error("Error exporting Excel:", err);
    } finally {
      setExportingExcel(false);
    }
  };

  const generateNoCodePDF = (
    doc,
    pageWidth,
    pageHeight,
    templateId,
    qrCodeImage,
    reportSealImage,
  ) => {
    if (!invoiceData || invoiceData.length === 0) return;

    const options = { showCodeColumn: false };

    if (templateId === "template2") {
      Object.assign(options, {
        showHeaderImage: false,
        showFooterImage: false,
        showWatermark: false,
        headerStartY: 40,
        footerHeight: 30,
      });
    }

    SalesInvoiceDetailedLayoutPrint(
      doc,
      pageWidth,
      pageHeight,
      invoiceData,
      REPORT_FOOTER_IMAGE,
      REPORT_HEADER_IMAGE,
      COMPANY_NAME,
      VAT_PERCENTAGE,
      qrCodeImage,
      reportSealImage,
      reportWatermarkImage,
      options,
    );
  };
  const generateSaudiTemplates = (
    doc,
    pageWidth,
    pageHeight,
    templateId,
    qrCodeImage,
    reportSealImage,
  ) => {
    if (!invoiceData || invoiceData.length === 0) return;

    switch (templateId) {
      case "template1":
        SaudiArabicBilingualInvoice(
          doc,
          pageWidth,
          pageHeight,
          invoiceData,
          REPORT_FOOTER_IMAGE,
          REPORT_HEADER_IMAGE,
          COMPANY_NAME,
          qrCodeImage,
          AmiriRegular,
        );
        break;
      case "template2":
        TaxInvoiceDocument(
          doc,
          pageWidth,
          pageHeight,
          invoiceData,
          REPORT_FOOTER_IMAGE,
          REPORT_HEADER_IMAGE,
          COMPANY_NAME,
          qrCodeImage,
          AmiriRegular,
        );
        break;
      default:
        SaudiArabicBilingualInvoice(
          doc,
          pageWidth,
          pageHeight,
          invoiceData,
          REPORT_FOOTER_IMAGE,
          REPORT_HEADER_IMAGE,
          COMPANY_NAME,
          qrCodeImage,
          AmiriRegular,
        );
    }
  };
  const generateSalesInvoicePDF = (
    doc,
    pageWidth,
    pageHeight,
    templateId,
    qrCodeImage,
    reportSealImage,
    reportWatermarkImage,
  ) => {
    if (!invoiceData || invoiceData.length === 0) return;

    // if (templateId === "cubix") {
    //   CubixInvoicePrint(
    //     doc,
    //     pageWidth,
    //     pageHeight,
    //     invoiceData,
    //     REPORT_FOOTER_IMAGE,
    //     REPORT_HEADER_IMAGE,
    //     COMPANY_NAME,
    //     VAT_PERCENTAGE,
    //     qrCodeImage,
    //     reportSealImage,
    //     reportWatermarkImage,
    //   );
    //   return;
    // }

    const options = {};

    if (templateId === "template2") {
      Object.assign(options, {
        showHeaderImage: false,
        showFooterImage: false,
        showWatermark: false,
        headerStartY: 40,
        footerHeight: 30,
      });
    }

    SalesInvoiceDetailedLayoutPrint(
      doc,
      pageWidth,
      pageHeight,
      invoiceData,
      REPORT_FOOTER_IMAGE,
      REPORT_HEADER_IMAGE,
      COMPANY_NAME,
      VAT_PERCENTAGE,
      qrCodeImage,
      reportSealImage,
      reportWatermarkImage,
      options,
    );
  };
  const generateInvoiceDoPDF = (
    doc,
    pageWidth,
    pageHeight,
    templateId,
    qrCodeImage,
    reportSealImage,
  ) => {
    if (!invoiceData || invoiceData.length === 0) return;

    switch (templateId) {
      case "template1":
        InvoiceDoLayoutPrint(
          doc,
          pageWidth,
          pageHeight,
          invoiceData,
          REPORT_FOOTER_IMAGE,
          REPORT_HEADER_IMAGE,
          COMPANY_NAME,
          VAT_PERCENTAGE,
          qrCodeImage,
          reportSealImage,
        );
        break;
      case "template2":
        InvoiceDoLayoutPrintHeader(
          doc,
          pageWidth,
          pageHeight,
          invoiceData,
          REPORT_FOOTER_IMAGE,
          REPORT_HEADER_IMAGE,
          COMPANY_NAME,
          VAT_PERCENTAGE,
          qrCodeImage,
          reportSealImage,
        );
        break;

      default:
        InvoiceDoLayoutPrint(
          doc,
          pageWidth,
          pageHeight,
          invoiceData,
          REPORT_FOOTER_IMAGE,
          REPORT_HEADER_IMAGE,
          COMPANY_NAME,
          VAT_PERCENTAGE,
          qrCodeImage,
          reportSealImage,
        );
    }
  };
  return (
    <div className="bg-gradient-to-r from-emerald-50/50 to-teal-50/30 border border-emerald-200/60 rounded-xl overflow-hidden">
      <div className="bg-white/70 backdrop-blur-sm px-3 py-2 border-b border-emerald-200/40 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-emerald-100 flex items-center justify-center">
            <Printer className="w-3 h-3 text-emerald-600" />
          </div>
          <span className="text-xs font-semibold text-slate-700 tracking-wider">
            PRINT & PREVIEW
          </span>
        </div>
      </div>

      <div className="p-3 space-y-2">
        {loading && (
          <div className="flex items-center justify-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
            <span className="text-sm text-blue-700 font-medium">
              Loading invoice data...
            </span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 p-3 border border-red-300 bg-red-50 rounded-lg text-sm text-red-800">
            <Info className="h-5 w-5 text-red-400" />
            <p>Error: {error}</p>
          </div>
        )}

        {!loading && !error && invoiceData && (
          <>
            <div className="flex items-center gap-2">
              <select
                value={selectedTemplate}
                onChange={(e) => setSelectedTemplate(e.target.value)}
                disabled={loading}
                className="flex-1 px-2 py-1.5 border border-gray-200 bg-white/60 backdrop-blur-sm rounded-lg text-xs focus:ring-2 focus:ring-emerald-500/50 focus:bg-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="No Code">No Code</option>
                <option value="Sales Invoice">Sales Invoice</option>
                <option value="Invoice DO">Invoice DO</option>
                <option value="Cubix Invoice">Cubix Invoice</option>
                {/* <option value="Tax Invoice">Tax Invoice</option>
                <option value="Delivery Note">Delivery Note</option>{" "} */}
                {ZATCASTATUS === "SAUDIPHASE1" && (
                  <option value="Saudi">Saudi Template</option>
                )}{" "}
              </select>

              <button
                onClick={handlePrint}
                disabled={loading || printing}
                className="px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all flex items-center gap-1.5 text-xs font-semibold shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {printing ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Printer className="w-3 h-3" />
                )}
                {printing ? "Printing..." : "Print"}
              </button>

              <button
                onClick={handleExportExcel}
                disabled={loading || exportingExcel || printing}
                className="px-3 py-1.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all flex items-center gap-1.5 text-xs font-semibold shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {exportingExcel ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <FileSpreadsheet className="w-3 h-3" />
                )}
                {exportingExcel ? "Exporting..." : "Excel"}
              </button>
            </div>
            {selectedTemplate === "No Code" && (
              <div className="flex items-center gap-2 p-2 bg-white/60 rounded-lg border border-gray-200">
                <span className="text-[10px] font-medium text-slate-600">
                  Template:
                </span>
                <div className="flex gap-1 flex-1">
                  {noCodeTemplates.map((template, idx) => (
                    <button
                      key={template.id}
                      onClick={() => setSelectedPrintTemplate(template.id)}
                      className={`flex-1 flex flex-col items-center gap-0.5 p-1 rounded border-2 transition-all ${selectedPrintTemplate === template.id
                        ? "border-emerald-500 bg-emerald-50"
                        : "border-gray-300 bg-white hover:border-emerald-400"
                        }`}
                    >
                      <FileText
                        className={`w-4 h-4 ${selectedPrintTemplate === template.id
                          ? "text-emerald-600"
                          : "text-gray-400"
                          }`}
                      />
                      <span className="text-[8px] font-medium text-slate-600">
                        {template.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {selectedTemplate === "Saudi" && (
              <div className="flex items-center gap-2 p-2 bg-white/60 rounded-lg border border-gray-200">
                <span className="text-[10px] font-medium text-slate-600">
                  Template:
                </span>
                <div className="flex gap-1 flex-1">
                  {saudiTemplates.map((template, idx) => (
                    <button
                      key={template.id}
                      onClick={() => setSelectedPrintTemplate(template.id)}
                      className={`flex-1 flex flex-col items-center gap-0.5 p-1 rounded border-2 transition-all ${selectedPrintTemplate === template.id
                        ? "border-emerald-500 bg-emerald-50"
                        : "border-gray-300 bg-white hover:border-emerald-400"
                        }`}
                    >
                      <FileText
                        className={`w-4 h-4 ${selectedPrintTemplate === template.id
                          ? "text-emerald-600"
                          : "text-gray-400"
                          }`}
                      />
                      <span className="text-[8px] font-medium text-slate-600">
                        {template.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {selectedTemplate === "Sales Invoice" && (
              <div className="flex items-center gap-2 p-2 bg-white/60 rounded-lg border border-gray-200">
                <span className="text-[10px] font-medium text-slate-600">
                  Template:
                </span>
                <div className="flex gap-1 flex-1">
                  {salesTemplates.map((template, idx) => (
                    <button
                      key={template.id}
                      onClick={() => setSelectedPrintTemplate(template.id)}
                      className={`flex-1 flex flex-col items-center gap-0.5 p-1 rounded border-2 transition-all ${selectedPrintTemplate === template.id
                        ? "border-emerald-500 bg-emerald-50"
                        : "border-gray-300 bg-white hover:border-emerald-400"
                        }`}
                    >
                      <FileText
                        className={`w-4 h-4 ${selectedPrintTemplate === template.id
                          ? "text-emerald-600"
                          : "text-gray-400"
                          }`}
                      />
                      <span className="text-[8px] font-medium text-slate-600">
                        {template.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {selectedTemplate === "Invoice DO" && (
              <div className="flex items-center gap-2 p-2 bg-white/60 rounded-lg border border-gray-200">
                <span className="text-[10px] font-medium text-slate-600">
                  Template:
                </span>
                <div className="flex gap-1 flex-1">
                  {invoiceDoTemplates.map((template, idx) => (
                    <button
                      key={template.id}
                      onClick={() => setSelectedPrintTemplate(template.id)}
                      className={`flex-1 flex flex-col items-center gap-0.5 p-1 rounded border-2 transition-all ${selectedPrintTemplate === template.id
                        ? "border-emerald-500 bg-emerald-50"
                        : "border-gray-300 bg-white hover:border-emerald-400"
                        }`}
                    >
                      <FileText
                        className={`w-4 h-4 ${selectedPrintTemplate === template.id
                          ? "text-emerald-600"
                          : "text-gray-400"
                          }`}
                      />
                      <span className="text-[8px] font-medium text-slate-600">
                        {template.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {selectedTemplate === "Cubix Invoice" && (
              <div className="flex items-center gap-2 p-2 bg-white/60 rounded-lg border border-gray-200">
                <span className="text-[10px] font-medium text-slate-600">
                  Template:
                </span>
                <div className="flex gap-1 flex-1">
                  {cubixTemplates.map((template, idx) => (
                    <button
                      key={template.id}
                      onClick={() => setSelectedPrintTemplate(template.id)}
                      className={`flex-1 flex flex-col items-center gap-0.5 p-1 rounded border-2 transition-all ${selectedPrintTemplate === template.id
                        ? "border-emerald-500 bg-emerald-50"
                        : "border-gray-300 bg-white hover:border-emerald-400"
                        }`}
                    >
                      <FileText
                        className={`w-4 h-4 ${selectedPrintTemplate === template.id
                          ? "text-emerald-600"
                          : "text-gray-400"
                          }`}
                      />
                      <span className="text-[8px] font-medium text-slate-600">
                        {template.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {!loading && !error && !invoiceData && (
          <div className="flex items-center gap-2 p-3 border border-gray-300 bg-gray-50 rounded-lg text-sm text-gray-600">
            <Info className="h-5 w-5 text-gray-400" />
            <p>No invoice number provided</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvoicePrintPreview;
