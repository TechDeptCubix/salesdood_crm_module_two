import axios from "axios";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import { FaArrowLeft, FaEdit } from "react-icons/fa";
import { FaEye, FaPlus } from "react-icons/fa";
import { FiSettings } from "react-icons/fi";


import { CheckCircle, XCircle } from "lucide-react";
import {
  RadioGroup,
  FormControlLabel,
  Radio,
  TextField,
  Tooltip,
  Alert,
  Snackbar,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import Modal from "../common/CommonModal";

// import { API_PATHS, COMPANY_CODE } from "../utils/constants";

const SalesOrderApproval = () => {
  const location = useLocation();
  const customerType = location.state?.customerType;

  const [tableRows, setTableRows] = useState([]);
  const [filteredRows, setFilteredRows] = useState([]);
  const [selectedRow, setSelectedRow] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const receiptsPerPage = 10;
  const limit = 50;
  const [isLoading, setIsLoading] = useState(true);

  const totalPages = Math.ceil(filteredRows.length / receiptsPerPage);
  const navigate = useNavigate();

  const [isApproveRejectModalOpen, setIsApproveRejectModalOpen] =
    useState(false);
  const [approvalStatus, setApprovalStatus] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [approvalLoading, setApprovalLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const paginate = (pageNumber) => {
    if (pageNumber >= 1) setCurrentPage(pageNumber);
  };

  const onEdit = (accountNoEditObject) => {
    const { accountNo, openDocumentTab, accountName } = accountNoEditObject;
    // navigate("/customerCreation", {
    //   state: {
    //     tabIndex: openDocumentTab ? 0 : 0,
    //     editAccNo: accountNo,
    //     custName: accountName,
    //   },
    // });
  };

  //   const onBack = () => navigate("/customerCreation");

  const fetchDocumentTableCustomer = async (page = 1, search) => {
    let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
    let companyCode = localStorage.getItem("companyCode") || "-";
    let department = localStorage.getItem("currentSelectedDepartment") || "-";
    let apiURL = "";

    apiURL = `${apiPaths[0]?.API_CONFIG}/api/CRMDocListView/${companyCode}/SORD/FORAPPROVAL/-/-/-/-/${department}/${page}/${limit}`;

    // https://cubixweberp.com:213/api/CRMDocListView/DOODDEMO/SORD/ALL/-/-/-/-/MAIN/1/100

    try {
      const response = await axios.get(apiURL);
      setTableRows(response.data || []);
      setFilteredRows(response.data || []);
    } catch (err) {
      console.error("Error while fetchDocumentTableCustomer", err);
    } finally {
      setIsLoading(false);
    }
  };

  // useEffect(() => {
  //   fetchDocumentTableCustomer(currentPage , searchTerm);
  // }, [currentPage, customerType , searchTerm]);

  useEffect(() => {
    const delay = setTimeout(() => {
      fetchDocumentTableCustomer(currentPage, searchTerm);
    }, 100);

    return () => clearTimeout(delay);
  }, [searchTerm, customerType, currentPage]);

  // ✅ Filter table when searchTerm changes
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredRows(tableRows);
    } else {
      const filtered = tableRows.filter(
        (rec) =>
          rec['SO NO']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          rec.CUSTOMER?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredRows(filtered);
    }
  }, [searchTerm, tableRows]);

  const onCustomerCreation = () => {
    navigate(`/customerCreation`);
    // window.location.reload(); // forces full refresh
  };

  const handleApprovalSubmit = async () => {
    console.log("approvalStatus:", approvalStatus);
    if (approvalStatus === "reject" && !rejectionReason.trim()) {
      alert("Please provide a reason for rejection");
      return;
    }

    setApprovalLoading(true);
    try {
      let companyCode = localStorage.getItem("companyCode") || "-";
      let department = localStorage.getItem("currentSelectedDepartment") || "-";
      let userID = localStorage.getItem("currentUserEmployeeID") || "-";
      const payload = [
        {
          CmpCode: companyCode,
          mode: "SALESORDER",
          DocNo: selectedRow["SO NO"],
          DeptNO: department,
          Status: approvalStatus === "approve" ? "Approved" : "Rejected",
          Comments: approvalStatus === "reject" ? rejectionReason : "Approved",
          UserID: userID,
          created_on: dayjs().format("YYYY-MM-DD"),
        },
      ];

      console.log("Payload:", payload);
      let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
      const url = `${apiPaths[0]?.API_CONFIG}/api/ProposalStatus`;

      const response = await axios.post(url, payload, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      console.log("Sales order Approval API Response:", response.data);

      await fetchDocumentTableCustomer();
      setSnackbar({
        open: true,
        message:
          approvalStatus === "approve"
            ? "Sales order approved successfully!"
            : "Sales order rejected successfully!",
        severity: "success",
      });
      setIsApproveRejectModalOpen(false);
    } catch (error) {
      console.error("Error processing approval:", error);
      //   alert("Failed to process approval: " + error.message);
      setSnackbar({
        open: true,
        message: `Failed to process approval: ${error.message}`,
        severity: "error",
      });
    } finally {
      setApprovalLoading(false);
    }
  };

  const handleAction = (rec) => {
    setIsApproveRejectModalOpen(true);
    setSelectedRow(rec);
  };
const handleCheckStatment = (rec) => {
  if (!rec || !rec["SO NO"]) {
    console.error("SO NO not found in record:", rec);
    return;
  }

  const soNoToSend = rec["SO NO"]
  console.log('soNoToSend:',soNoToSend)

  navigate("/statements", {
    state: {
      soNo: soNoToSend.trim(),
    },
  });
};

  return (
    <div className="mx-2">
      <div className="flex flex-wrap items-center justify-between gap-16 mt-2">
        <div className="flex gap-12 justify-between items-center ">
          <h2 className="text-lg text-gray-800 ">Sales Order Approval</h2>

          {/* <RadioGroup
            row
            name="customerType"
            value={customerType}
            disabled
            className="flex items-center"
          >
            <FormControlLabel
              value="Customer"
              control={<Radio size="small" color="default" />}
              label="Customer"
            />
            <FormControlLabel
              value="Supplier"
              control={<Radio size="small" color="default" />}
              label="Supplier"
            />
          </RadioGroup> */}
        </div>

        <div className="flex justify-end items-center">
          <input
            type="text"
            placeholder="Search by Account or Description"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-[300px]  px-3 py-2 shadow-sm text-sm rounded-md bg-white border border-gray-300 placeholder-gray-400 focus:outline-none focus:border-gray-400"
          />
        </div>

        <div className="">
          {/* Back Button */}
          {/* <button
            onClick={onBack}
            className="hidden relative bg-gray-600 text-white font-medium text-[17px] px-2 py-[0.25em] pl-3 h-[1.8em] rounded-[0.9em] flex items-center overflow-hidden cursor-pointer group"
          >
            <span className="mr-10">Back</span>
            <div className="absolute right-[0.3em] bg-white h-[1.4em] w-[1.4em] rounded-[0.7em] flex items-center justify-center transition-all duration-300 group-hover:w-[calc(100%-0.6em)] active:scale-95">
              <FaArrowLeft className="text-gray-600" />
            </div>
          </button> */}
          {/* <button
            onClick={onCustomerCreation}
            className="relative ml-4 bg-green-600 text-white font-medium text-[17px] px-2 py-[0.35em]  h-[1.8em] rounded-[0.9em] flex items-center overflow-hidden cursor-pointer   group"
          >
            <span className="mr-8">New</span>
            <div className="absolute right-[0.3em] bg-white h-[1.2em] w-[1.4em] rounded-[0.7em] flex items-center justify-center transition-all duration-300 group-hover:w-[calc(100%-0.6em)]  active:scale-95">
              <FaPlus className=" text-green-600 " />
            </div>
          </button> */}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto mt-4 max-h-[60vh]">
        <table className="min-w-full bg-white border border-gray-200 text-sm shadow-sm">
          <thead className="bg-gray-100 text-sm sticky top-0 z-20 shadow-sm">
            <tr>
              {[
                "S.O No",
                "S.O Date",
                "Customer",
                "LPO",
                "QT Nos",
                "INV Nos",
                "Amount",
                "Status",
                "Cust Acc",
                "Salesperson",
                "Order Status",
                "Approval",
                "Remarks order",
                "Bill Status",
                "DO Nos",
                "PO No",
                "GIT Nos",
                "Action",
              ].map((header) => (
                <th
                  key={header}
                  className="px-4 py-1 font-semibold text-gray-700 border text-left"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredRows.length > 0 ? (
              filteredRows.map((rec, index) => (
                <tr
                  key={index}
                  className={`hover:bg-blue-50 border ${
                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                  }`}
                >
                  <td className="px-4 w-30 py-2 border text-xs text-left">
                    {rec["SO NO"]}
                  </td>
                  <td className="px-4 py-2 w-54  border text-[0.78em] text-left">
                    {rec["SO DATE"]
                      ? dayjs(rec["SO DATE"]).format("DD/MM/YYYY")
                      : "-" || "-"}
                  </td>
                  <td className="px-4  w-46  py-2 border text-xs text-left">
                    {rec.CUSTOMER || "-"}
                  </td>
                  <td className="px-4 py-2 border text-xs text-right">
                    {rec.LPO || "-"}
                  </td>
                  <td className="px-4 py-2 w-36  border text-[0.78em] text-left">
                    {rec["QT NOS"] || "-"}
                  </td>
                  <td className="px-4 py-2 border text-xs text-right">
                    {rec["INV NOS"] || "-"}
                  </td>
                  <td className="px-4 py-2 border text-xs text-right">
                    {rec.AMOUNT || "-"}
                  </td>
                  <td className="px-4 py-2 w-36  border text-xs text-left">
                    {rec.STATUS || "-"}
                  </td>
                  <td className="px-4 py-2 w-28  border text-xs text-right">
                    {rec.CUST_ACC || "-"}
                  </td>
                  <td className="px-4 py-2 w-28  border text-xs text-right">
                    {rec.SALESPERSON || "-"}
                  </td>

                  <td className="px-4 py-2 w-28  border text-xs text-right">
                    {rec["ORDER STATUS"] || "-"}
                  </td>

                  <td className="px-4 py-2 w-28  border text-xs text-right">
                    {rec.Approval || "-"}
                  </td>
                  <td className="px-4 py-2 w-28  border text-xs text-right">
                    {rec.REMARKS || "-"}
                  </td>
                  <td className="px-4 py-2 w-28  border text-xs text-right">
                    {rec["Bill Status"] || "-"}
                  </td>
                  <td className="px-4 py-2 w-28  border text-xs text-right">
                    {rec.DONOS || "-"}
                  </td>
                  <td className="px-4 py-2 w-28  border text-xs text-right">
                    {rec.PO_NO || "-"}
                  </td>
                  <td className="px-4 py-2 w-28  border text-xs text-right">
                    {rec.GIT_NOS || "-"}
                  </td>
                  <td className="px-2 py-1 border-b text-xs text-gray-600 ">
                    <div className="flex justify-end gap-2">
                      {/* <Tooltip title="Action" arrow> */}
                        <button
                          onClick={() => handleCheckStatment(rec)}
                          className="px-2 py-1 rounded text-white bg-blue-600 flex items-center gap-1 text-xs hover:bg-blue-700"
                        >
                          {/* <FiSettings size={14} /> */}
                           Check Statement
                        </button>
                        <button
                          onClick={() => handleAction(rec)}
                          className="px-2 py-1 rounded text-white bg-green-600 flex items-center gap-1 text-xs hover:bg-green-700"
                        >
                          <FiSettings size={14} /> Action
                        </button>
                      {/* </Tooltip> */}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={11} className="text-center py-6 text-gray-500">
                  {isLoading ? "Loading Data..." : "No Matching Records Found"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between bg-gray-100 items-center px-2 py-4 shadow-sm rounded-md mt-2">
        <div className="text-sm text-gray-600">
          Showing page {currentPage} ({filteredRows.length} rows)
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => paginate(currentPage - 1)}
            disabled={currentPage === 1}
            className={`px-3 py-1 text-xs rounded-lg ${
              currentPage === 1
                ? "bg-gray-200 cursor-not-allowed"
                : "bg-green-600 text-white hover:bg-green-700"
            }`}
          >
            Previous
          </button>
          {/* <span className="px-3 py-1 text-xs text-gray-700">
            Page {currentPage} of {totalPages}
          </span> */}
          <button
            onClick={() => paginate(currentPage + 1)}
            disabled={currentPage === totalPages || filteredRows.length === 0}
            className={`px-3 py-1 text-xs rounded-lg ${
              currentPage === totalPages || filteredRows.length === 0
                ? "bg-gray-200 cursor-not-allowed text-gray-500"
                : "bg-green-600 text-white hover:bg-green-700"
            }`}
          >
            Next
          </button>
        </div>
      </div>
      {/* Approve/Reject Modal */}
      <Modal
        isOpen={isApproveRejectModalOpen}
        onClose={() => setIsApproveRejectModalOpen(false)}
        title={`${
          approvalStatus === "approve" ? "Approve" : "Reject"
        } ${"Sales Order"} `}
      >
        <div className="space-y-4 p-2 px-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">{`${"Sales Order Number:"} `}</p>
            <p className="font-semibold text-gray-900">
              {/* {selectedRowData?.["SO NO"]  || "N/A"} */}
              {selectedRow["SO NO"] || "N/A"}
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setApprovalStatus("approve")}
              className={`flex-1 px-4 py-2 rounded-lg border-2 transition-all ${
                approvalStatus === "approve"
                  ? "border-green-500 bg-green-50 text-green-700"
                  : "border-gray-300 bg-white text-gray-700 hover:border-green-300"
              }`}
            >
              <CheckCircle className="inline-block mr-2" size={18} />
              Approve
            </button>
            <button
              onClick={() => setApprovalStatus("reject")}
              className={`flex-1 px-4 py-2 rounded-lg border-2 transition-all ${
                approvalStatus === "reject"
                  ? "border-red-500 bg-red-50 text-red-700"
                  : "border-gray-300 bg-white text-gray-700 hover:border-red-300"
              }`}
            >
              <XCircle className="inline-block mr-2" size={18} />
              Reject
            </button>
          </div>

          {approvalStatus === "reject" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for Rejection <span className="text-red-500">*</span>
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Please provide a reason for rejecting this sales order..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={4}
              />
            </div>
          )}

          <div className="flex gap-2 justify-end pt-2">
            <button
              onClick={() => setIsApproveRejectModalOpen(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              disabled={approvalLoading}
            >
              Cancel
            </button>
            <button
              onClick={handleApprovalSubmit}
              disabled={approvalLoading || !approvalStatus}
              className={`px-4 py-2 rounded-lg text-white transition-colors ${
                approvalStatus === "approve"
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-red-600 hover:bg-red-700"
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {approvalLoading
                ? "Processing..."
                : `${
                    approvalStatus === "approve" ? "Approve" : "Reject"
                  } Order`}
            </button>
          </div>
        </div>
      </Modal>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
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

export default SalesOrderApproval;
