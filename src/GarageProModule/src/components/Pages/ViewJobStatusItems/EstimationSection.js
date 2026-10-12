import React, { useEffect, useState } from "react";
import { FaArrowLeft, FaPrint } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { BASE_URL, companyCode } from "../../databaseName";

const EstimationSection = () => {
  const { StatusId } = useParams();
  const jobNo = StatusId;
  const navigate = useNavigate();
  const [jobData, setJobData] = useState(null);
  const [jobDataItems, setJobDataItems] = useState(null);

  useEffect(() => {
    if (jobNo) {
      fetchEstimationData();
    }
  }, [jobNo]);

  const fetchEstimationData = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}/EDIT_CALL_EST?deptno=HO&JobNo=${jobNo}`
      );
      const data = response.data;
      setJobData(data.jobs[0]);
      setJobDataItems(data.jobs[0]?.transactions);
    } catch (error) {
      console.error("Error fetching estimation data:", error);
    }
  };

  const onHomeClick = () => {
    navigate(`/view-status/${jobNo}`);
  };

  const handlePrint = () => {
    window.print();
  };

  const invTotal = jobData?.inv_total ?? 0;
  const vatAmount = invTotal * 0.05;
  const totalInclVat = invTotal + vatAmount;

  const formattedDate = jobData?.Purchase_Date
    ? new Date(jobData.Purchase_Date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

  const filteredItems =
    jobDataItems
      ?.filter((item) => item.status !== "1")
      .map((item) => ({
        desc: item.remarks || "",
        qty: item.qty || 0,
        rate: item.price || 0,
        total: item.qty && item.price ? item.qty * item.price : 0,
      })) || [];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="flex items-center px-4 py-4 bg-white shadow-sm no-print">
        <button onClick={onHomeClick} className="mr-4">
          <FaArrowLeft size={20} />
        </button>
        <h1 className="text-lg sm:text-xl font-semibold flex-1">Estimation</h1>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <FaPrint size={16} />
          Print
        </button>
      </div>

      <div className="flex-grow p-4 sm:p-6 max-w-3xl mx-auto w-full">
        <div className="bg-white rounded-xl shadow-sm p-6 print:shadow-none">
          <div className="text-center border-b border-gray-200 pb-4 mb-4">
            <h2 className="text-2xl font-bold text-gray-800">ESTIMATION</h2>
            <p className="text-sm text-gray-500 mt-1">
              Estimation #: {jobNo}
            </p>
            {formattedDate && (
              <p className="text-sm text-gray-500">{formattedDate}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-600 uppercase mb-1">
                Customer
              </h3>
              <p className="text-gray-800 font-medium">
                {jobData?.accdesc || "N/A"}
              </p>
              <p className="text-gray-600 text-sm">
                {jobData?.CustomerContactNumber || ""}
              </p>
              <p className="text-gray-600 text-sm">{jobData?.Email || ""}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-600 uppercase mb-1">
                Vehicle
              </h3>
              <p className="text-gray-800 font-medium">
                {jobData?.MAKE || ""} {jobData?.MODEL || ""}
              </p>
              <p className="text-gray-600 text-sm">{jobData?.REGNO || ""}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-100">
                  <th className="px-4 py-3 text-sm font-semibold text-gray-600">
                    Description
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-600 text-center">
                    QTY
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-600 text-right">
                    Rate (AED)
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-600 text-right">
                    Total (AED)
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item, idx) => (
                  <tr key={idx} className="border-b border-gray-100">
                    <td className="px-4 py-3 text-sm text-gray-800">
                      {item.desc}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-800 text-center">
                      {item.qty}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-800 text-right">
                      {item.rate.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-800 text-right font-medium">
                      {item.total.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t-2 border-gray-200 mt-4 pt-4 space-y-1">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Total (Excl. VAT)</span>
              <span className="font-medium">
                AED {invTotal.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>VAT (5%)</span>
              <span className="font-medium">AED {vatAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-gray-800 border-t border-gray-200 pt-2">
              <span>Total (Incl. VAT)</span>
              <span>AED {totalInclVat.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EstimationSection;
