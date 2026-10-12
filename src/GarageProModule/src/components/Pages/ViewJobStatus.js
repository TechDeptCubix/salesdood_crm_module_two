import React, { useEffect, useState, useCallback } from "react";
import CarIcon from "../../assets/car-view-status-bg.jpg";
import { useNavigate, useParams } from "react-router-dom";
import { FaWhatsapp, FaHome, FaFileAlt, FaTimes, FaSpinner } from "react-icons/fa";
import {
  HiOutlineClipboardDocumentList,
  HiOutlineWrenchScrewdriver,
  HiOutlineCheckCircle,
  HiOutlineLockClosed,
  HiOutlineEye,
} from "react-icons/hi2";
import { MdOutlineLocalShipping } from "react-icons/md";
import { PDFViewer, PDFDownloadLink } from "@react-pdf/renderer";
import InvoiceDocument from "./InvoiceItems/InvoiceDocument";
import EstimationDocument from "./EstimationItems/EstimationDownloadItems/EstimationDocument";
import axios from "axios";
import { BASE_URL, companyCode } from "../databaseName";


import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";

const STATUS_MAP = {
  NEW: 0,
  CREATED: 0,
  "IN PROGRESS": 1,
  "VEHICLE READY": 2,
  "PAYMENT DUE": 2,
  COMPLETED: 2,
  INVOICED: 2,
};

const STEP_COLORS = [
  { bg: "bg-indigo-500", ring: "ring-indigo-200", text: "text-indigo-600" },
  { bg: "bg-amber-500", ring: "ring-amber-200", text: "text-amber-600" },
  { bg: "bg-emerald-500", ring: "ring-emerald-200", text: "text-emerald-600" },
];




const ViewJobStatus = () => {
  const { StatusId } = useParams();
  const jobNo = StatusId;
  const navigate = useNavigate();

  const [jobData, setJobData] = useState(null);
  const [previewModal, setPreviewModal] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [previewItems, setPreviewItems] = useState(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);

  const fetchJobData = useCallback(async (jobNo) => {
    try {
      let response;
      try {
        response = await axios.get(
          `${BASE_URL}/api/JobCard/${companyCode}/EDIT_CALL?deptno=HO&JobNo=${jobNo}`
        );
      } catch {
        response = await axios.get(
          `${BASE_URL}/api/JobCard/${companyCode}/EDIT_CALL_EST?deptno=HO&JobNo=${jobNo}`
        );
      }
      if (response.status === 200 && response.data?.jobs?.length) {
        setJobData(response.data.jobs[0]);
      }
    } catch (error) {
      console.error("Error fetching job data:", error);
    }
  }, []);

  useEffect(() => {
    fetchJobData(jobNo);
  }, [fetchJobData, jobNo]);

  const deldate = jobData?.deldate || "";
  const formattedDelDate = new Date(deldate).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const isInvoiced =
    jobData?.inv_ddate &&
    !jobData.inv_ddate.startsWith("1900") &&
    jobData.inv_ddate.trim() !== "";

  const statusKey = jobData?.STATUS?.toUpperCase() || "";
  const currentStep = STATUS_MAP[statusKey] ?? 0;

  const steps = [
    { label: "Created", icon: <HiOutlineClipboardDocumentList className="text-lg" /> },
    { label: "In Progress", icon: <HiOutlineWrenchScrewdriver className="text-lg" /> },
    { label: "Vehicle Ready", icon: <MdOutlineLocalShipping className="text-lg" /> },
  ];

  const openEstimationPreview = async () => {
    setIsLoadingPreview(true);
    setPreviewModal("estimation");
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}/EDIT_CALL_EST?deptno=HO&JobNo=${StatusId}`
      );
      setPreviewData(response.data.jobs[0]);
      setPreviewItems(response.data.jobs[0]?.transactions);
    } catch (error) {
      console.error("Error fetching estimation:", error);
    }
    setIsLoadingPreview(false);
  };

  const openInvoicePreview = async () => {
    setIsLoadingPreview(true);
    setPreviewModal("invoice");
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}/EDIT_INVOICE?deptno=HO&JobNo=${jobData?.INV_NO}`
      );
      setPreviewData(response.data.jobs[0]);
      setPreviewItems(response.data.jobs[0]?.transactions);
    } catch (error) {
      console.error("Error fetching invoice:", error);
    }
    setIsLoadingPreview(false);
  };

  const closePreview = () => {
    setPreviewModal(null);
    setPreviewData(null);
    setPreviewItems(null);
  };

  const invTotal = previewData?.inv_total ?? 0;
  const discountAmount = previewData?.disamt ?? 0;
  const formattedInvDate = previewData?.inv_ddate
    ? new Date(previewData.inv_ddate).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
    : "";
  const formattedEstDate = previewData?.Purchase_Date
    ? new Date(previewData.Purchase_Date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
    : "";

  const totalExclVat =
    previewItems
      ?.filter((item) => item.status !== "1")
      .reduce((sum, item) => sum + (item.qty * item.price || 0), 0) || 0;
  const discountedAmount = totalExclVat - discountAmount;
  const vatAmount = discountedAmount * 0.05;
  const taxableAmount = totalExclVat - discountAmount;
  const totalInclVat = totalExclVat - discountAmount + vatAmount;

  const invoiceData = {
    invoiceNumber: previewData?.INV_NO || "",
    invoiceDate: formattedInvDate || "",
    customerName: previewData?.BIN || previewData?.accdesc || "",
    customerNumber: previewData?.CustomerContactNumber || "",
    trn: previewData?.trn || "",
    vehicle: `${previewData?.MAKE || ""} ${previewData?.MODEL || ""}`,
    regNo: previewData?.REGNO || "",
    jobCard: StatusId || "",
    items:
      previewItems
        ?.filter((item) => item.status !== "1")
        .map((item) => ({
          desc: item.descr || "",
          qty: item.qty || 0,
          rate: item.price,
          ldiscAmt: item.ldiscAmt,
          vatamt: item.vatamt,
          netamt: item.netamt,
          vat:
            item.qty && item.price
              ? (item.qty * item.price * 0.05).toFixed(2)
              : "0.00",
          total:
            item.qty && item.price
              ? (item.qty * item.price + item.qty * item.price * 0.05).toFixed(2)
              : "0.00",
        })) || [],
    discountAmount: discountAmount.toFixed(2),
    totalExclVat: totalExclVat.toFixed(2),
    taxableAmount: taxableAmount.toFixed(2),
    vat: vatAmount.toFixed(2),
    totalInclVat: totalInclVat.toFixed(2),
  };

  const estimationData = {
    customerName: previewData?.accdesc || "",
    customerNumber: previewData?.CustomerContactNumber || "",
    Address: previewData?.Address || "",
    vehicle: `${previewData?.MAKE || ""} ${previewData?.MODEL || ""}`,
    regNo: previewData?.REGNO || "",
    jobCard: StatusId || "",
    estimationDate: formattedEstDate || "",
    trn: previewData?.trn || "",
    items:
      previewItems
        ?.filter((item) => item.status !== "1")
        .map((item) => ({
          desc: item.remarks || "",
          qty: item.qty || 0,
          vat: item.qty && item.price ? item.qty * item.price * 0.05 : "",
          total: item.qty && item.price ? item.qty * item.price : "",
          rate: item.price,
        })) || [],
    totalExclVat: invTotal.toFixed(2),
    vat: (invTotal * 0.05).toFixed(2),
    totalInclVat: (invTotal + invTotal * 0.05).toFixed(2),
  };

  const actions = [
    {
      label: "Estimation",
      icon: <HiOutlineEye className="text-base" />,
      onClick: openEstimationPreview,
      disabled: false,
    },
    {
      label: "Inspection Images",
      icon: <HiOutlineClipboardDocumentList className="text-base" />,
      onClick: () => navigate("onInspection"),
      disabled: false,
    },
    {
      label: "Invoice",
      icon: isInvoiced ? (
        <HiOutlineEye className="text-base" />
      ) : (
        <HiOutlineLockClosed className="text-base" />
      ),
      onClick: openInvoicePreview,
      disabled: !isInvoiced,
    },
  ];

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });


  const [actionTaken, setActionTaken] = useState("");
  const [loading, setLoading] = useState(false);

  const eUserName = localStorage.getItem("currentUserName") || "";

  const handleStatusUpdate = async (status) => {
    try {
      setLoading(true);

      const payload = {
        jno: jobNo,
        deptno: "HO",
        status: status,
        Euser: eUserName.trim(),
        // updated_at: new Date().toISOString(),
      };

      // temporary solution for status update
      const response = await axios.put(
        "https://cubixweberp.com:213/update-status?compcode=ORGIN8TEST&Opmode=EST_STATUS_UPD",
        payload
      );

      if (response?.status === 200) {
        setActionTaken(status);

        setSnackbar({
          open: true,
          severity: "success",
          message:
            status === "approved"
              ? "Estimate Approved Successfully"
              : "Estimate Sent For Revision Successfully",
        });
      }
    } catch (error) {
      console.error("Status Update Error:", error);
      setSnackbar({
        open: true,
        severity: "error",
        message: "Failed to update status, please contact support team.",
      });
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    if (jobData?.status?.toLowerCase() === "approved") {
      setActionTaken("approved");
    } else if (jobData?.status?.toLowerCase() === "revise") {
      setActionTaken("revise");
    }
  }, [jobData]);

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <div className="mx-auto max-w-4xl px-4 py-6 space-y-5">
        {/* Vehicle Info Card */}
        <div
          className="relative overflow-hidden rounded-2xl shadow-lg"
          style={{
            backgroundImage: `url(${CarIcon})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/40" />

          <div className="relative z-10 px-6 py-8 text-white">
            <div className="text-center">
              <p className="text-xs font-medium uppercase tracking-widest text-slate-300 mb-1">
                Vehicle
              </p>
              <h1 className="text-2xl font-bold tracking-tight">
                {jobData?.MAKE || "---"} {jobData?.MODEL || "---"}
              </h1>
              <p className="text-sm text-slate-300 mt-0.5 font-medium">
                {jobData?.REGNO || "---"}
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-white/10 backdrop-blur-sm px-4 py-3 text-center">
                <p className="text-[11px] font-medium text-slate-300 uppercase tracking-wide">
                  Paid
                </p>
                <p className="text-xl font-bold mt-0.5">
                  AED {jobData?.adv_amount || "0"}
                </p>
              </div>
              <div className="rounded-xl bg-white/10 backdrop-blur-sm px-4 py-3 text-center">
                <p className="text-[11px] font-medium text-slate-300 uppercase tracking-wide">
                  Total
                </p>
                <p className="text-xl font-bold mt-0.5">
                  AED {jobData?.tcost || "0"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Status Tracker */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-sm font-semibold text-slate-700 mb-6 text-center">
            Service Progress
          </h2>

          <div className="relative flex items-start justify-between">
            <div className="absolute top-5 left-[calc(16.66%+8px)] right-[calc(16.66%+8px)] h-0.5 bg-slate-200">
              <div
                className="h-full bg-indigo-500 transition-all duration-500"
                style={{
                  width: `${(currentStep / (steps.length - 1)) * 100}%`,
                }}
              />
            </div>

            {steps.map((step, index) => {
              const isCompleted = index <= currentStep;
              const colors = STEP_COLORS[index];

              return (
                <div key={step.label} className="relative flex flex-col items-center flex-1">
                  <div
                    className={`relative flex h-10 w-10 items-center justify-center rounded-full ring-4 transition-all duration-300 ${isCompleted
                      ? `${colors.bg} text-white ${colors.ring}`
                      : "bg-slate-100 text-slate-300 ring-slate-100"
                      }`}
                  >
                    {step.icon}
                  </div>
                  <p
                    className={`mt-2 text-[11px] font-semibold text-center leading-tight ${isCompleted ? colors.text : "text-slate-400"
                      }`}
                  >
                    {step.label}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-5 text-center">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${currentStep >= 2
                ? "bg-emerald-50 text-emerald-700"
                : currentStep >= 1
                  ? "bg-amber-50 text-amber-700"
                  : "bg-indigo-50 text-indigo-700"
                }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${currentStep >= 2
                  ? "bg-emerald-500"
                  : currentStep >= 1
                    ? "bg-amber-500"
                    : "bg-indigo-500"
                  }`}
              />
              {currentStep >= 2
                ? "Vehicle is Ready"
                : currentStep >= 1
                  ? "In Progress"
                  : "Job Created"}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-3 gap-3">
          {actions.map((item) => (
            <button
              key={item.label}
              onClick={item.onClick}
              disabled={item.disabled}
              className={`flex flex-col items-center justify-center gap-2 rounded-xl border p-4 transition-all duration-200 ${item.disabled
                ? "border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed"
                : "border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:shadow-md hover:border-indigo-200 active:translate-y-0 cursor-pointer"
                }`}
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg ${item.disabled
                  ? "bg-slate-100 text-slate-300"
                  : "bg-indigo-50 text-indigo-600"
                  }`}
              >
                {item.icon}
              </div>
              <span
                className={`text-xs font-semibold ${item.disabled ? "text-slate-300" : "text-slate-700"
                  }`}
              >
                {item.label}
              </span>
            </button>
          ))}
        </div>

        {/* Invoice Status Badge */}
        {/* {isInvoiced && (
          <div className="flex justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-emerald-700">
              <HiOutlineCheckCircle className="text-sm" />
              Invoiced
            </span>
          </div>
        )} */}


        <div className="flex items-center justify-center gap-3">
          {!actionTaken ? (
            <>
              <button
                disabled={loading}
                onClick={() => handleStatusUpdate("approved")}
                className="px-4 py-2 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 disabled:opacity-50"
              >
                Approve
              </button>

              <button
                disabled={loading}
                onClick={() => handleStatusUpdate("revise")}
                className="px-4 py-2 rounded-lg bg-amber-500 text-white font-medium hover:bg-amber-600 disabled:opacity-50"
              >
                Revise
              </button>
            </>
          ) : (
            <div
              className={`px-4 py-2 rounded-lg font-medium ${actionTaken === "approved"
                  ? "bg-green-100 text-green-700"
                  : "bg-amber-100 text-amber-700"
                }`}
            >
              {actionTaken === "approved"
                ? "✓ Estimate Approved"
                : "📝 Estimate Sent For Revision"}
            </div>
          )}
        </div>

        {/* Order and Customer Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <HiOutlineClipboardDocumentList className="text-indigo-500" />
              Order Details
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Order #</span>
                <span className="font-semibold text-slate-800">
                  {jobData?.LPO_NO || "---"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Est. Delivery</span>
                <span className="font-semibold text-slate-800">
                  {formattedDelDate || "---"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Check-in</span>
                <span className="font-semibold text-slate-800">
                  {jobData?.Date || "---"}
                </span>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <FaHome className="text-indigo-500" />
              Customer Details
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Name</span>
                <span className="font-semibold text-slate-800">
                  {jobData?.accdesc || "---"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Phone</span>
                <span className="font-semibold text-slate-800">
                  {jobData?.CustomerContactNumber || "---"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Email</span>
                <span className="font-semibold text-slate-800">
                  {jobData?.Email || "N/A"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {previewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-2 sm:p-4">
          <div className="relative flex h-full w-full max-w-5xl flex-col rounded-2xl bg-white shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 sm:px-6">
              <h2 className="text-sm font-semibold text-slate-800">
                {previewModal === "invoice" ? "Invoice" : "Estimation"} Preview
              </h2>
              <div className="flex items-center gap-2">
                {previewData && previewItems && (
                  <PDFDownloadLink
                    document={
                      previewModal === "invoice" ? (
                        <InvoiceDocument invoice={invoiceData} />
                      ) : (
                        <EstimationDocument invoice={estimationData} />
                      )
                    }
                    fileName={
                      previewModal === "invoice"
                        ? `invoice-${invoiceData.invoiceNumber || StatusId}.pdf`
                        : `estimation-${StatusId}.pdf`
                    }
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
                  >
                    {({ loading }) => (loading ? "Preparing..." : "Download PDF")}
                  </PDFDownloadLink>
                )}
                <button
                  onClick={closePreview}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                >
                  <FaTimes />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-hidden">
              {isLoadingPreview ? (
                <div className="flex h-full items-center justify-center">
                  <div className="flex flex-col items-center gap-3 text-slate-400">
                    <FaSpinner className="animate-spin text-2xl" />
                    <span className="text-sm font-medium">Loading preview...</span>
                  </div>
                </div>
              ) : previewData && previewItems ? (
                <div className="h-full w-full">
                  <PDFViewer width="100%" height="100%" showToolbar={false}>
                    {previewModal === "invoice" ? (
                      <InvoiceDocument invoice={invoiceData} />
                    ) : (
                      <EstimationDocument invoice={estimationData} />
                    )}
                  </PDFViewer>
                </div>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                  No data available.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Footer Navigation */}
      {/* <div className="fixed bottom-0 left-0 right-0 border-t border-slate-200 bg-white/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-md items-center justify-around px-6 py-3">
          <button
            onClick={() => navigate("/")}
            className="flex flex-col items-center gap-0.5 text-slate-400 hover:text-indigo-600 transition-colors"
          >
            <FaHome className="text-lg" />
            <span className="text-[10px] font-medium">Home</span>
          </button>
          <button className="flex flex-col items-center gap-0.5 text-slate-400 hover:text-emerald-600 transition-colors">
            <FaWhatsapp className="text-lg" />
            <span className="text-[10px] font-medium">WhatsApp</span>
          </button>
          <button
            onClick={() => navigate("vehicle-order-details")}
            className="flex flex-col items-center gap-0.5 text-slate-400 hover:text-amber-600 transition-colors"
          >
            <FaFileAlt className="text-lg" />
            <span className="text-[10px] font-medium">Documents</span>
          </button>
        </div>
      </div> */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() =>
          setSnackbar((prev) => ({
            ...prev,
            open: false,
          }))
        }
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() =>
            setSnackbar((prev) => ({
              ...prev,
              open: false,
            }))
          }
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default ViewJobStatus;
