import React, { useState, useEffect } from "react";
import axios from "axios";
import { Search } from "lucide-react";
import { FaArrowLeft, FaEdit, FaMoneyCheckAlt, FaPrint } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";

const PaymentView = () => {
  const [payments, setPayments] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const paymentsPerPage = 10;
  const [selectedPV, setSelectedPV] = useState(null);
  const COMPANY_CODE = localStorage.getItem("companyCode") || "-";
  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async (page = 1) => {
    setIsLoading(true);
    setError(null);
    try {
      const apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
      const currentDepartment =
        localStorage.getItem("currentSelectedDepartment") || "MAIN";
      let company_code_from_local_storage = localStorage.getItem("companyCode")
        ? localStorage.getItem("companyCode")
        : "-";
      const limit = 50;
      // const apiUrl = `${apiPaths[0]?.API_CONFIG}/api/CRMDocListView/${company_code_from_local_storage}/PAYMENT/-/-/-/-/-/${currentDepartment}`;

      const apiUrl = `${apiPaths[0]?.API_CONFIG}/api/CRMDocListView/${COMPANY_CODE}/PAYMENT/-/-/-/-/-/${currentDepartment}/${page}/${limit}`;

      const response = await axios.get(apiUrl);
      setPayments(response.data);
      setFilteredPayments(response.data);
      console.log("get payment on print:", response.data);
    } catch (err) {
      console.error("Error while getting printing payment:", err);
      setError("Failed to fetch payments. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    setCurrentPage(1);
    const filtered = payments?.filter((payment) => {
      const formattedDate = dayjs(payment.RV_DATE).format("DD/MM/YYYY");
      const formattedAmount = payment.AMOUNT?.toFixed(2) ?? "";

      return (
        payment.PV_NO?.toLowerCase().includes(term) ||
        payment.SUPPLIER?.toLowerCase().includes(term) ||
        payment.CUSTOMER?.toLowerCase().includes(term) ||
        payment.COMMENTS?.toLowerCase().includes(term) ||
        payment.TYPE?.toLowerCase().includes(term) ||
        payment.DOCS?.toLowerCase().includes(term) ||
        payment.JVTYPE?.toLowerCase().includes(term) ||
        formattedDate.includes(term) ||
        formattedAmount.includes(term)
      );
    });
    setFilteredPayments(filtered);
  };

  const indexOfLastPayment = currentPage * paymentsPerPage;
  const indexOfFirstPayment = indexOfLastPayment - paymentsPerPage;
  const currentPayments = filteredPayments.slice(
    indexOfFirstPayment,
    indexOfLastPayment,
  );
  const totalPages = Math.ceil(filteredPayments.length / paymentsPerPage);

  const paginate = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  const navigate = useNavigate();
  const onBack = () => {
    navigate("/payment");
  };
  const onEdit = (rec) => {
    console.log(" ~ onEdit ~ rec:", rec);

    const modifyVoucherData = {
      modifyVNO: rec.PV_NO?.trim(),
      modifyVType: rec.JVTYPE,
      modifyVDate: dayjs(rec.RV_DATE).format("YYYY-MM-DD"),
      amount: rec.AMOUNT,
      description: rec.COMMENTS,
    };

    navigate("/voucher", { state: { modifyVoucherData } });
  };
  const onPrint = (data) => {
    console.log("PRint PV :", data);
    setSelectedPV(data);
    // navigate(`/paymentDocument`, { state: { pvPrintData: data } });
    navigate(`/paymentPreview`, { state: { pvPrintData: data } });
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center gap-6">
        <h2 className="text-xl  text-gray-800 mb-4">Payment View</h2>

        <div className="relative mb-4 w-[40%]">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by any field..."
            value={searchTerm}
            onChange={handleSearch}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            aria-label="Search payments"
          />
        </div>
        <button
          onClick={onBack}
          className="mb-3 relative bg-gray-600 text-white font-medium text-[17px] px-2 py-[0.25em] pl-3 h-[1.8em] rounded-[0.9em] flex items-center overflow-hidden cursor-pointer group"
        >
          <span className="mr-10">Back</span>
          <div className="absolute right-[0.3em] bg-white h-[1.4em] w-[1.4em] rounded-[0.7em] flex items-center justify-center transition-all duration-300 group-hover:w-[calc(100%-0.6em)] active:scale-95">
            <FaArrowLeft className="text-gray-600" />
          </div>
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-8 my-8 inset-0">
          <div className="w-10 h-10 border-4 border-t-blue-500 border-gray-300 rounded-full animate-spin"></div>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto bg-white rounded-lg shadow">
            <table className="min-w-full table-auto border-collapse">
              <thead className="bg-gray-100 sticky top-0">
                <tr>
                  <th className="px-4 py-3 text-sm text-left font-medium text-gray-700 border-b">
                    PV NO
                  </th>
                  <th className="px-4 py-3 text-sm text-left font-medium text-gray-700 border-b">
                    PV DATE
                  </th>
                  <th className="px-4 py-3 text-sm text-left font-medium text-gray-700 border-b">
                    SUPPLIER
                  </th>
                  <th className="px-4 py-3 text-sm text-left font-medium text-gray-700 border-b">
                    COMMENTS
                  </th>
                  <th className="px-4 py-3 text-sm text-left font-medium text-gray-700 border-b">
                    AMOUNT
                  </th>
                  <th className="px-4 py-3 text-sm text-left font-medium text-gray-700 border-b">
                    TYPE
                  </th>
                  <th className="px-4 py-3 text-sm text-left font-medium text-gray-700 border-b">
                    DOCS
                  </th>
                  <th className="px-4 py-3 text-sm text-left font-medium text-gray-700 border-b">
                    JVTYPE
                  </th>
                  <th className="px-4 py-3 text-sm text-center font-medium text-gray-700 border-b">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {currentPayments.length > 0 ? (
                  currentPayments.map((payment, index) => (
                    <tr
                      key={index}
                      className="hover:bg-blue-50 transition-colors"
                    >
                      <td className="px-4 py-2 border-b text-sm text-gray-600">
                        {payment.PV_NO?.trim()}
                      </td>
                      <td className="px-4 py-2 border-b text-sm text-gray-600">
                        {dayjs(payment.RV_DATE).format("DD/MM/YYYY")}
                      </td>
                      <td className="px-4 py-2 border-b text-sm text-gray-600">
                        {payment.SUPPLIER || payment.CUSTOMER}
                      </td>
                      <td className="px-4 py-2 border-b text-sm text-gray-600">
                        {payment.COMMENTS}
                      </td>
                      <td className="px-4 py-2 border-b text-sm text-gray-600">
                        {payment.AMOUNT?.toFixed(2)}
                      </td>
                      <td className="px-4 py-2 border-b text-sm text-gray-600">
                        {payment.TYPE || "-"}
                      </td>
                      <td className="px-4 py-2 border-b text-sm text-gray-600">
                        {payment.DOCS}
                      </td>
                      <td className="px-4 py-2 border-b text-sm text-gray-600">
                        {payment.JVTYPE}
                      </td>
                      <td className="px-4 py-2 border-b text-sm text-gray-600">
                        <div className="flex justify-center items-center gap-2">
                          <button
                            onClick={() => onEdit(payment)}
                            className="px-2 py-1 rounded text-white bg-blue-600 flex items-center gap-1 text-sm"
                          >
                            <FaEdit className="text-white" size={12} />
                            Edit
                          </button>
                          <button
                            onClick={() => onPrint(payment)}
                            className="px-2 py-1 rounded text-white bg-yellow-600 flex items-center gap-1 text-sm"
                          >
                            <FaPrint className="text-white" size={12} />
                            Print
                          </button>
                          <button
                            // onClick={() => onPrintCheque(payment)}
                            className="px-2 py-1 rounded text-white bg-green-600 hover:bg-green-700 flex items-center gap-1 text-sm"
                          >
                            <FaMoneyCheckAlt size={12} />
                            Cheque
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center py-4 text-gray-500">
                      No payments found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center mt-4">
            <div className="text-sm text-gray-600">
              Showing {indexOfFirstPayment + 1} to{" "}
              {Math.min(indexOfLastPayment, filteredPayments.length)} of{" "}
              {filteredPayments.length} payments
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-3 py-1 rounded-lg ${
                  currentPage === 1
                    ? "bg-gray-200 cursor-not-allowed"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                Previous
              </button>
              <span className="px-3 py-1 text-sm text-gray-700">
                {/* Page {currentPage} of {totalPages} */}
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => paginate(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`px-3 py-1 rounded-lg ${
                  currentPage === totalPages
                    ? "bg-gray-200 cursor-not-allowed"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {/* {selectedPV && <PaymentDocument payment={selectedPV} />} */}
    </div>
  );
};

export default PaymentView;
