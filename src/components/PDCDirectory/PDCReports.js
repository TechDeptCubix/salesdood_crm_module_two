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

const PDCReports = () => {
  const roles = [
    { id: "value-1", label: "PDC Received" },
    { id: "value-2", label: "PDC Issued" },
    { id: "value-3", label: "PDC Received As On Date" },
    { id: "value-4", label: "PDC Issued As On Date" },
  ];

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
  const [selected, setSelected] = useState("value-1");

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
      <div className="w-[25vw] h-[80vh] bg-gradient-to-br from-slate-50 via-white to-slate-50 shadow-xl border-r border-slate-200 p-6 flex flex-col">
        <div className="flex-1 space-y-6 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300">
          {/* Role Selection - Custom Radio */}
          <div>
            <div className="space-y-3">
              {roles.map((role) => (
                <label
                  key={role.id}
                  className={`
                  relative flex items-center gap-4 px-5 h-14 rounded-xl cursor-pointer
                  border-2 transition-all duration-300 ease-out
                  ${
                    selected === role.id
                      ? "bg-gradient-to-r from-indigo-600 to-indigo-700 border-indigo-500 shadow-lg shadow-indigo-500/20 scale-[1.01]"
                      : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-md hover:scale-[0.99]"
                  }
                `}
                >
                  <input
                    type="radio"
                    name="value-radio"
                    value={role.id}
                    checked={selected === role.id}
                    onChange={(e) => setSelected(e.target.value)}
                    className="sr-only"
                  />

                  {/* Custom Radio Circle */}
                  <div
                    className={`
                    w-5 h-5 rounded-full flex items-center justify-center transition-all duration-200
                    ${selected === role.id ? "bg-white" : "bg-slate-300"}
                    ${
                      selected === role.id
                        ? "ring-4 ring-indigo-400 ring-opacity-30"
                        : ""
                    }
                  `}
                  >
                    <div
                      className={`
                      w-2 h-2 bg-indigo-600 rounded-full transition-transform duration-200
                      ${selected === role.id ? "scale-100" : "scale-0"}
                    `}
                    />
                  </div>

                  <p
                    className={`font-medium transition-colors ${
                      selected === role.id ? "text-white" : "text-slate-700"
                    }`}
                  >
                    {role.label}
                  </p>

                  {/* Pulse on select */}
                  {selected === role.id && (
                    <div className="absolute inset-0 rounded-xl  bg-indigo-400 opacity-0 " />
                  )}
                </label>
              ))}
            </div>

            <div className="w-[30%] flex justify-between items-center">
              <label
                className={`text-xs font-medium mt-6 ml-4 mr-2`}
              >
                Recurring Journal for saving
              </label>

              <div className="flex items-center gap-2 mt-6">
                <label className={`relative inline-block w-[3.5em] h-[2em] `}>
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    // checked={recurringJournal}
                    // onChange={onRecurringJournal}
                   
                  />
                  <span
                    className={`
                  absolute cursor-pointer inset-0  rounded-full transition-all duration-300 ease-in-out
                  after:content-[''] after:absolute after:top-[4px] after:left-[4px] 
                  after:w-[1.5em] after:h-[1.5em] after:bg-white after:rounded-full
                  after:transition-all after:duration-300 after:ease-in-out
                  after:shadow-[10px_0_40px_rgba(0,0,0,0.1)]
                  peer-checked:bg-blue-500
                  peer-checked:after:translate-x-[1.5em]
                  peer-checked:after:shadow-[-10px_0_40px_rgba(0,0,0,0.1)]
                  peer-active:after:w-[3em]
                  peer-checked:peer-active:after:translate-x-[0.5em] g-gray-400
                   `}
                  ></span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="w-full bg-red-100">
        <table className="relative w-full text-xs border-collapse">
          <thead>
            <tr>
              {/* <th className="bg-gray-100  font-semibold  sticky top-0 border px-2 py-1 z-10">
                Select
              </th> */}
              <th className="bg-gray-100  font-semibold  sticky top-0 border px-2 py-1">
                AMOUNT
              </th>
              <th className="bg-gray-100  font-semibold  sticky top-0 border px-2 py-1">
                CHQ NO
              </th>
              <th className="bg-gray-100  font-semibold  sticky top-0 border px-2 py-1">
                CHQ DATE
              </th>
              <th className="bg-gray-100  font-semibold  sticky top-0 border px-2 py-1">
                BANK
              </th>
              <th className="bg-gray-100  font-semibold  sticky top-0 border px-2 py-1">
                PDC A/C
              </th>
              <th className="bg-gray-100  font-semibold  sticky top-0 border px-2 py-1">
                C NAME
              </th>
              <th className="bg-gray-100  font-semibold  sticky top-0 border px-2 py-1">
                TYPE NO
              </th>
              <th className="bg-gray-100  font-semibold  sticky top-0 border px-2 py-1">
                DEPT NO
              </th>
              <th className="bg-gray-100  font-semibold  sticky top-0 border px-2 py-1">
                JV TYPE
              </th>
              <th className="bg-gray-100  font-semibold  sticky top-0 border px-2 py-1">
                TR SLNO
              </th>
            </tr>
          </thead>
          <tbody>
            {accounts?.length > 0 ? (
              accounts.map((acc, index) => (
                <tr key={acc?.INV || index} className="text-xs ">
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

export default PDCReports;
