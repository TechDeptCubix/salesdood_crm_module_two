import React, { useState } from "react";
import dayjs from "dayjs";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  Building,
  Calendar,
  FileText,
  Printer,
  Download,
  Receipt,
  CheckCircle,
} from "lucide-react";
import {
  FaPhoneAlt,
  FaEnvelope,
  FaWhatsapp,
  FaExchangeAlt,
  FaStickyNote,
  FaGlobe,
  FaCity,
  FaMapMarkerAlt,
  FaBuilding,
  FaLocationArrow,
  FaTruck,
  FaUserTie,
} from "react-icons/fa";
import PDCOpenPopup from "./PDCOpenPopup";

const PDCIssued = () => {
  const dummyAccounts = [
    {
      INV: "INV-1001",
      INVDATE: "2025-10-01",
      BALAMT: 2500.75,
      CUR: "USD",
      RATE: 3.67,
      FCBalAmt: 6826.78,
      DEPTNO: "D001",
    },
    {
      INV: "INV-1002",
      INVDATE: "2025-09-15",
      BALAMT: 1000.0,
      CUR: "AED",
      RATE: 1.0,
      FCBalAmt: 1000.0,
      DEPTNO: "D002",
    },
    {
      INV: "INV-1003",
      INVDATE: "2025-08-20",
      BALAMT: 450.5,
      CUR: "EUR",
      RATE: 4.05,
      FCBalAmt: 1822.52,
      DEPTNO: "D003",
    },
    {
      INV: "INV-1004",
      INVDATE: "2025-10-10",
      BALAMT: 760.0,
      CUR: "USD",
      RATE: 3.67,
      FCBalAmt: 2789.2,
      DEPTNO: "D004",
    },
    {
      INV: "INV-1005",
      INVDATE: "2025-07-05",
      BALAMT: 1230.0,
      CUR: "GBP",
      RATE: 4.55,
      FCBalAmt: 5606.5,
      DEPTNO: "D005",
    },
  ];

  const [selectedToggle, setSelectedToggle] = useState([]);
  const [accounts, setAccounts] = useState(dummyAccounts);
  const [amounts, setAmounts] = useState([]);
  const [transferDate, setTransferDate] = useState(null);
  const [openPDC, setOpenPDC] = useState(false);

  const handleSelectToggle = (index, checked) => {
    setSelectedToggle((prev) => {
      const updated = [...prev];
      updated[index] = checked;
      return updated;
    });
  };
  const [salesmanList, setSalesmanList] = useState([]);

  return (
    <div className="flex justify-center items-start">
      <div className="w-[25vw] h-[80vh]  bg-white shadow-lg border-r border-gray-200 p-3 space-y-5">
        {/* <h3 className="text-lg font-bold text-blue-900 mb-4 border-b border-blue-200 pb-2">
    PDC Transfer Details
  </h3> */}

        <div className="space-y-4">
          {/* Dr A/C */}
          <div>
            <label className="flex items-center text-xs font-semibold text-gray-700 mb-1.5">
              <ArrowDownLeft className="w-4 h-4 mr-2 text-gray-600" />
              Dr A/C
            </label>
            <input
              placeholder="Enter Dr A/C..."
              className="w-full px-3 py-2.5 text-sm bg-gray-100  border-none  rounded-lg 
                   focus:ring-2 focus:ring-purple-500 focus:border-purple-500 
                   placeholder-gray-400 transition-all duration-200 bg-gray-100"
            />
          </div>

          {/* Cr A/C */}
          <div>
            <label className="flex items-center text-xs font-semibold text-gray-700 mb-1.5">
              <ArrowUpRight className="w-4 h-4 mr-2 text-gray-600" />
              Cr A/C
            </label>
            <input
              placeholder="Enter Cr A/C..."
              className="w-full px-3 py-2.5 text-sm bg-gray-100  border-none  rounded-lg 
                   focus:ring-2 focus:ring-purple-500 focus:border-purple-500 
                   placeholder-gray-400 transition-all duration-200"
            />
          </div>

          {/* PDC Account */}
          <div>
            <label className="flex items-center text-xs font-semibold text-gray-700 mb-1.5">
              <Receipt className="w-4 h-4 mr-2 text-gray-600" />
              PDC Account
            </label>
            <input
              placeholder="Enter PDC Account..."
              className="w-full px-3 py-2.5 text-sm bg-gray-100  border-none  rounded-lg 
                   focus:ring-2 focus:ring-purple-500 focus:border-purple-500 
                   placeholder-gray-400 transition-all duration-200"
            />
          </div>

          {/* Bank */}
          <div>
            <label className="flex items-center text-xs font-semibold text-gray-700 mb-1.5">
              <Building className="w-4 h-4 mr-2 text-gray-600" />
              Bank
            </label>
            <input
              placeholder="Enter Bank Name..."
              className="w-full px-3 py-2.5 text-sm bg-gray-100  border-none  rounded-lg 
                   focus:ring-2 focus:ring-purple-500 focus:border-purple-500 
                   placeholder-gray-400 transition-all duration-200"
            />
          </div>

          {/* Manage Opening PDC Button */}
          <div className="py-2">
            <button
              onClick={() => setOpenPDC(true)}
              className="w-full flex items-center justify-center gap-2 
               bg-purple-600 
               text-white font-semibold py-2.5 px-4 
               rounded-xl shadow-md hover:shadow-lg 
               hover:from-purple-600 hover:to-purple-700
               active:scale-95 transition-all duration-200
               focus:outline-none focus:ring-2 focus:ring-purple-300 text-sm"
            >
              <CheckCircle className="w-5 h-5 text-white" />
              Manage Opening PDC
            </button>
          </div>

          {/* Transfer Date */}
          <div className="flex gap-2">
            <div>
              <label className="flex items-center text-xs font-semibold text-gray-700 mb-1.5">
                <Calendar className="w-4 h-4 mr-2 text-gray-600" />
                Transfer Date
              </label>
              <input
                type="date"
                value={transferDate}
                onChange={(e) => setTransferDate(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-gray-100  border-none  rounded-lg 
                   focus:ring-2 focus:ring-purple-500 focus:border-blue-500 
                   transition-all duration-200"
              />
            </div>

            {/* Reference */}
            <div>
              <label className="flex items-center text-xs font-semibold text-gray-700 mb-1.5">
                <FileText className="w-4 h-4 mr-2 text-gray-600" />
                Reference
              </label>
              <input
                placeholder="Enter Ref..."
                className="w-full px-3 py-2.5 text-sm bg-gray-100  border-none  rounded-lg 
                   focus:ring-2 focus:ring-purple-500 focus:border-gray-500 
                   placeholder-gray-400 transition-all duration-200"
              />
            </div>
          </div>

          {/* Action Buttons: Print & Export */}
          <div className="flex gap-3 py-2">
            <button
              className="flex-1 flex items-center justify-center gap-2 
                         bg-teal-800 text-white 
                         font-medium px-4 py-2.5 rounded-lg shadow hover:shadow-md 
                         transform hover:scale-[1.02] active:scale-100 
                         transition-all duration-200 text-sm"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>

            <button
              className="flex-1 flex items-center justify-center gap-2 
                         bg-cyan-600 text-white 
                         font-medium px-4 py-2.5 rounded-lg shadow hover:shadow-md 
                         transform hover:scale-[1.02] active:scale-100 
                         transition-all duration-200 text-sm"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>

          {/* PDC to TRFR */}
          <div>
            <label className="flex items-center text-xs font-semibold text-gray-700 mb-1.5">
              <Banknote className="w-4 h-4 mr-2 text-gray-600" />
              PDC to TRFR
            </label>
            <input
              placeholder="Enter PDC to TRFR..."
              className="w-full px-3 py-2.5 text-sm bg-gray-100  border-none  rounded-lg 
                   focus:ring-2 focus:ring-purple-500 focus:border-orange-500 
                   placeholder-gray-400 transition-all duration-200"
            />
          </div>

          {/* PDC Issued */}
          <div>
            <label className="flex items-center text-xs font-semibold text-gray-700 mb-1.5">
              <CheckCircle className="w-4 h-4 mr-2 text-gray-700" />
              PDC Issued
            </label>
            <input
              placeholder="Enter PDC Issued..."
              className="w-full px-3 py-2.5 text-sm bg-gray-100  border-none  rounded-lg 
                   focus:ring-2 focus:ring-purple-500 focus:border-green-500 
                   placeholder-gray-400 transition-all duration-200"
            />
          </div>
        </div>
      </div>
      <div className="w-full bg-red-100">
        <table className="relative w-full text-sm border-collapse">
          <thead>
            <tr>
              <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1 z-10">
                Select
              </th>
              <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                Amount
              </th>
              <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                Chq No
              </th>
              <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                Chq Date
              </th>
              <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                Bank
              </th>
              <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                Account
              </th>
              <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                Inv Date
              </th>
              <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                Name
              </th>
              <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                JVType
              </th>
              <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                Dept No
              </th>
              <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
                Due Days
              </th>
            </tr>
          </thead>
          <tbody>
            {accounts?.length > 0 ? (
              accounts.map((acc, index) => (
                <tr key={acc?.INV || index} className="text-sm font-thin">
                  <td className="border w-24 bg-white  text-center">
                    <label className="relative inline-block w-[3.5em] h-[2em]">
                      <input
                        type="checkbox"
                        className="peer sr-only"
                        checked={!!selectedToggle[index]}
                        // onChange={(e) =>
                        //   handleSelectToggle(index, e.target.checked)
                        // }
                      />
                      <span
                        className="
                                      absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition-all duration-300 ease-in-out
                                      after:content-[''] after:absolute after:top-[4px] after:left-[4px] 
                                      after:w-[1.5em] after:h-[1.5em] after:bg-white after:rounded-full
                                      after:transition-all after:duration-300 after:ease-in-out
                                      after:shadow-[10px_0_40px_rgba(0,0,0,0.1)]
                                      peer-checked:bg-blue-500
                                      peer-checked:after:translate-x-[1.5em]
                                      peer-checked:after:shadow-[-10px_0_40px_rgba(0,0,0,0.1)]
                                      peer-active:after:w-[3em]
                                      peer-checked:peer-active:after:translate-x-[0.5em]
                                    "
                      ></span>
                    </label>
                  </td>

                  <td className="border w-24 bg-white">
                    <input
                      type="number"
                      value={amounts[index] ?? ""}
                      //   onChange={(e) =>
                      //     handleAmountChange(index, e.target.value)
                      //   }
                      className="w-full border-none text-right rounded font-semibold text-sm"
                    />
                  </td>
                  <td className="border w-24 bg-white">
                    <input
                      type="number"
                      value={amounts[index] ?? ""}
                      //   onChange={(e) =>
                      //     handleAmountChange(index, e.target.value)
                      //   }
                      className="w-full border-none text-right rounded font-semibold text-sm"
                    />
                  </td>
                  <td className="border bg-white px-2 py-1 text-center">
                    {acc?.INVDATE
                      ? dayjs(acc.INVDATE).format("DD/MM/YYYY")
                      : "-"}
                  </td>
                  <td className="border w-24 bg-white">
                    <input
                      type="number"
                      value={amounts[index] ?? ""}
                      //   onChange={(e) =>
                      //     handleAmountChange(index, e.target.value)
                      //   }
                      className="w-full border-none text-right rounded font-semibold text-sm"
                    />
                  </td>

                  {/* <td className="border bg-white px-2 py-1 text-right">
                    {acc?.BALAMT ?? "-"}
                  </td> */}
                  <td className="border bg-white px-2 py-1 text-center">
                    {acc?.INV ?? "-"}
                  </td>
                  <td className="border bg-white px-2 py-1 text-center">
                    {acc?.INVDATE
                      ? dayjs(acc.INVDATE).format("DD/MM/YYYY")
                      : "-"}
                  </td>
                  <td className="border bg-white px-2 py-1 text-right">
                    {acc?.CUR ?? "-"}
                  </td>
                  <td className="border bg-white px-2 py-1 text-right">
                    {acc?.RATE ?? "-"}
                  </td>
                  <td className="border bg-white px-2 py-1 text-center">
                    {acc?.DEPTNO ?? "-"}
                  </td>
                  <td className="border bg-white px-2 py-1 text-center">
                    {acc?.FCBalAmt ?? "-"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="text-center py-4 text-gray-500">
                  No outstanding data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {openPDC && <PDCOpenPopup setOpenPDC={setOpenPDC} data={"12040036"} />}
    </div>
  );
};

export default PDCIssued;
