import React, { useState, useEffect } from "react";
import axios from "axios";
import { Search, Pause, Play } from "lucide-react";
import { FaArrowLeft, FaEdit, FaPrint } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";

const RecieptViewREBackup = ({ contractNo }) => {
    console.log("contractNo in Receipt View:", contractNo)
    const COMPANY_CODE = localStorage.getItem("companyCode") || "-";
    const [receipts, setReceipts] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [freesearch, setFreesearch] = useState("-");
    const [currentPage, setCurrentPage] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const receiptsPerPage = 50;
    const [selectedRV, setSelectedRV] = useState(null);
    const [holdStatusMap, setHoldStatusMap] = useState({});
    const [receiptPaymentMode, setReceiptPaymentMode] = useState("receipt"); // "receipt" | "payment"

    const isPayment = receiptPaymentMode === "payment";

    // Reset when contractNo changes
    useEffect(() => {
        setCurrentPage(1);
        setFreesearch("-");
        setSearchTerm("");
        setHoldStatusMap({});
    }, [contractNo]);

    // Fetch receipts when contractNo, page, search, or receiptPaymentMode changes
    useEffect(() => {
        fetchReceipts(currentPage, freesearch);
    }, [contractNo, currentPage, freesearch, receiptPaymentMode]);

    const fetchReceipts = async (page = 1, search = "-") => {
        setIsLoading(true);
        setError(null);
        try {
            const apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
            const currentDepartment =
                localStorage.getItem("currentSelectedDepartment") || "MAIN";

            // Dynamically alternate limits based on whether there is an active search term
            const isSearching = search !== "-" && search.trim() !== "";
            const limit = isSearching ? 1000 : 100;

            // const apiUrl = `${apiPaths[0]?.API_CONFIG}/api/CRMDocListView/${COMPANY_CODE}/RECEIPT/-/-/-/${encodeURIComponent(search)}/-/${currentDepartment}/${page}/${limit}`;
            const docType = isPayment ? "PAYMENTCONTRACT" : "RECEIPTCONTRACT";
            const apiUrl = `${apiPaths[0]?.API_CONFIG}/api/CRMDocListView/${COMPANY_CODE}/${docType}/${contractNo}/-/-/${encodeURIComponent(search)}/-/${currentDepartment}/${page}/${limit}`;

            const response = await axios.get(apiUrl);
            setReceipts(response.data || []);
            console.log(`Fetched receipts for page ${page} with limit ${limit}:`, response.data);
        } catch (err) {
            console.error("Error while fetching receipts:", err);
            setError("Failed to fetch receipts. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearch = (e) => {
        const term = e.target.value;
        setSearchTerm(term);

        // Default back to standard API flag '-' if string gets completely cleared out
        if (term.trim() === "") {
            setFreesearch("-");
        } else {
            setFreesearch(term);
        }
        setCurrentPage(1);
    };

    const totalPages = Math.max(1, Math.ceil(receipts.length / receiptsPerPage));

    const paginate = (pageNumber) => {
        if (pageNumber >= 1 && pageNumber <= totalPages) {
            setCurrentPage(pageNumber);
        }
    };

    const navigate = useNavigate();


    const onEdit = (rec) => {
        console.log("🚀 ~ onEdit ~ rec:", rec);

        const modifyVoucherData = {
            modifyVNO: rec.RV_NO?.trim(),
            modifyVType: rec.JVTYPE,
            modifyVDate: dayjs(rec.RV_DATE).format("YYYY-MM-DD"),
            customer: rec.CUSTOMER,
            amount: rec.AMOUNT,
            description: rec.COMMENTS,
        };

        navigate("/voucher", { state: { modifyVoucherData } });
    };

    const onPrint = (data) => {
        console.log("Print RV :", data);
        setSelectedRV(data);
        navigate(`/recieptPreviewRE`, { state: { rvPrintData: data } });
    };

    const handleHoldUnhold = (rec, action) => {
        const rvNo = rec.RV_NO?.trim();
        if (!rvNo) return;
        setHoldStatusMap(prev => ({ ...prev, [rvNo]: action === "hold" ? "HOLD" : "" }));
    };

    const getEffectiveStatus = (rec) => {
        const rvNo = rec.RV_NO?.trim();
        if (holdStatusMap[rvNo] !== undefined) return holdStatusMap[rvNo];
        return (rec.STATUS || "").trim();
    };

    return (
        <div className="mt-6 ">
            <div className="flex justify-between items-center gap-6">
                {/* <h2 className="text-xl text-gray-800 mb-4">Receipt View</h2> */}

                {/* Receipt / Payment Toggle */}
                <div className="flex items-center gap-2 mb-4">
                    <span className={`text-sm font-medium ${!isPayment ? 'text-blue-600' : 'text-gray-500'}`}>Receipt</span>
                    <button
                        onClick={() => {
                            setReceiptPaymentMode(prev => prev === "receipt" ? "payment" : "receipt");
                            setCurrentPage(1);
                            setFreesearch("-");
                            setSearchTerm("");
                        }}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isPayment ? 'bg-blue-600' : 'bg-gray-300'}`}
                    >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isPayment ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                    <span className={`text-sm font-medium ${isPayment ? 'text-blue-600' : 'text-gray-500'}`}>Payment</span>
                </div>

                <div className="relative mb-4 w-[40%]">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search by any field..."
                        value={searchTerm}
                        onChange={handleSearch}
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        aria-label="Search receipts"
                    />
                </div>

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
                    <div className="overflow-x-auto bg-white rounded-lg shadow overflow-y-auto max-h-[70vh]">
                        <table className="min-w-full table-auto border-collapse">
                            <thead className="bg-gray-100 sticky top-0">
                                <tr>
                                    <th className="px-4 py-3 text-sm text-left font-medium text-gray-700 border-b">{isPayment ? 'PV NO' : 'RV NO'}</th>
                                    <th className="px-4 py-3 text-sm text-left font-medium text-gray-700 border-b">{isPayment ? 'PV DATE' : 'RV DATE'}</th>
                                    <th className="px-4 py-3 text-sm text-left font-medium text-gray-700 border-b">CUSTOMER</th>
                                    <th className="px-4 py-3 text-sm text-left font-medium text-gray-700 border-b">REMARKS</th>
                                    <th className="px-4 py-3 text-sm text-left font-medium text-gray-700 border-b">AMOUNT</th>
                                    {/* <th className="px-4 py-3 text-sm text-left font-medium text-gray-700 border-b">COMMENTS</th> */}
                                    <th className="px-4 py-3 text-sm text-left font-medium text-gray-700 border-b">CONTRACT NO</th>
                                    <th className="px-4 py-3 text-sm text-left font-medium text-gray-700 border-b">DOCS</th>
                                    <th className="px-4 py-3 text-sm text-left font-medium text-gray-700 border-b">TYPE</th>
                                    {/* <th className="px-4 py-3 text-sm text-left font-medium text-gray-700 border-b">STATUS</th> */}
                                    {/* <th className="px-4 py-3 text-sm text-center font-medium text-gray-700 border-b">ACTION</th> */}
                                </tr>
                            </thead>
                            <tbody>
                                {receipts.length > 0 ? (
                                    receipts.map((rec, index) => (
                                        <tr key={index} className={`transition-colors ${getEffectiveStatus(rec).toUpperCase() === "HOLD" ? "bg-amber-50 hover:bg-amber-100" : "hover:bg-blue-50"}`}>
                                            <td className="px-4 py-2 border-b text-sm text-gray-600" title={rec.RV_NO}>{rec.RV_NO?.trim()}</td>
                                            <td className="px-4 py-2 border-b text-sm text-gray-600" title={rec.RV_DATE}>{dayjs(rec.RV_DATE).format("DD/MM/YYYY")}</td>
                                            <td className="px-4 py-2 border-b text-sm text-gray-600" title={rec.CUSTOMER}>{rec.CUSTOMER}</td>
                                            <td className="px-4 py-2 border-b text-sm text-gray-600" title={rec.REMARKS}>{rec.REMARKS}</td>
                                            <td className="px-4 py-2 border-b text-sm text-gray-600" title={rec.AMOUNT}>{Number(rec.AMOUNT || 0).toFixed(2)}</td>
                                            <td className="px-4 py-2 border-b text-sm text-gray-600" title={rec.COMMENTS}>{rec.COMMENTS || "-"}</td>
                                            <td className="px-4 py-2 border-b text-sm text-gray-600" title={rec.DOCS}>{rec.DOCS}</td>
                                            <td className="px-4 py-2 border-b text-sm text-gray-600" title={rec.JVTYPE}>{rec.JVTYPE}</td>
                                            {/* <td className="px-4 py-2 border-b text-sm text-gray-600">
                                                {getEffectiveStatus(rec).toUpperCase() === "HOLD" ? (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                                                        HOLD
                                                    </span>
                                                ) : (
                                                    <span>{getEffectiveStatus(rec) || "-"}</span>
                                                )}
                                            </td> */}
                                            {/* <td className="px-4 py-2 border-b text-sm text-gray-600">
                                                <div className="flex justify-center items-center gap-2">
                                                    {getEffectiveStatus(rec).toUpperCase() === "HOLD" ? (
                                                        <button
                                                            onClick={() => handleHoldUnhold(rec, "unhold")}
                                                            className="px-2 py-1 rounded text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 flex items-center gap-1 text-sm font-medium transition-colors"
                                                            title="Unhold this receipt"
                                                        >
                                                            <Play className="text-amber-700" size={12} /> Unhold
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => handleHoldUnhold(rec, "hold")}
                                                            className="px-2 py-1 rounded text-orange-700 bg-orange-50 hover:bg-orange-100 border border-orange-200 flex items-center gap-1 text-sm font-medium transition-colors"
                                                            title="Hold this receipt"
                                                        >
                                                            <Pause className="text-orange-700" size={12} /> Hold
                                                        </button>
                                                    )}
                                                    
                                                    <button
                                                        onClick={() => onPrint(rec)}
                                                        className="px-2 py-1 rounded text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 flex items-center gap-1 text-sm font-medium transition-colors"
                                                    >
                                                        <FaPrint className="text-slate-700" size={12} /> Print
                                                    </button>
                                                </div>
                                            </td> */}
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="10" className="text-center py-4 text-gray-500">No {isPayment ? 'Payments' : 'Receipts'} found</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex justify-between items-center mt-4">
                        <div className="text-sm text-gray-600">
                            Showing page {currentPage} ({receipts.length} {isPayment ? 'payments' : 'receipts'} loaded)
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => paginate(currentPage - 1)}
                                disabled={currentPage === 1}
                                className={`px-3 py-1 rounded-lg ${currentPage === 1 ? "bg-gray-200 cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700"}`}
                            >
                                Previous
                            </button>
                            <span className="px-3 py-1 text-sm text-gray-700">
                                Page {currentPage} of {totalPages}
                            </span>
                            <button
                                onClick={() => paginate(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className={`px-3 py-1 rounded-lg ${currentPage === totalPages ? "bg-gray-200 cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700"}`}
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default RecieptViewREBackup;