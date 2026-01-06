import dayjs from "dayjs";
import React, { useEffect, useState } from "react";

const RightTable = ({ tableRightList, loading, onAmountChange }) => {
  const [selectedToggle, setSelectedToggle] = useState([]);

  const handleSelectToggle = (index, checked) => {
    setSelectedToggle((prev) => {
      const updated = [...prev];
      updated[index] = checked;
      console.log("updated::", updated);
      return updated;
    });
  };

//   const selectedAmount = tableRightList?.reduce((total, row, index) => {
//     if (selectedToggle[index]) {
//       return total + Number(row?.BalAmt || 0);
//     }
//     return total;
//   }, 0);

const selectedAmount = tableRightList[0]?.BalAmt
console.log('selectedAmount in right:',selectedAmount)

  useEffect(() => {
    onAmountChange?.(selectedAmount);
  }, [selectedAmount, onAmountChange]);
  return (
    <div className="w-full overflow-auto  ">
      <h2 className="text-md text-gray-800 my-4">Invoices</h2>

      <table className="relative text-xs border-collapse w-full">
        <thead>
          <tr className="">
            {/* <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
              Select
            </th> */}
            <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
              Account
            </th>
            <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
              BalAmt
            </th>
            {/* <th className="z-20 bg-gray-100 font-normal sticky top-0 border px-2 py-1">
              Type
            </th> */}
            <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
              Ref No
            </th>
            <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
              Inv Date
            </th>
            <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
              Description
            </th>
            <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
              FC Bal Amt
            </th>
            <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
              job Code
            </th>
            <th className="bg-gray-100 font-normal sticky top-0 border px-2 py-1">
              CUR
            </th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr>
              <td colSpan={11} className="py-6 text-center">
                <div className="flex items-center justify-center gap-2 text-gray-600">
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600"></span>
                  Loading data...
                </div>
              </td>
            </tr>
          ) : tableRightList?.length > 0 ? (
            tableRightList.map((row, index) => (
              <tr key={index} className="text-xs">
                {/* <td className="border w-24 bg-white  text-center">
                  <label className="relative inline-block w-[3.5em] h-[2em]">
                    <input
                      type="checkbox"
                      className="peer sr-only"
                      checked={!!selectedToggle[index]}
                      onChange={(e) =>
                        handleSelectToggle(index, e.target.checked)
                      }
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
                </td> */}
                <td className="border bg-white px-2 py-1 text-right">
                  {row?.account ?? "-"}
                </td>
                <td className="border bg-white px-2 py-1 text-right">
                  {row?.BalAmt ?? "-"}
                </td>
                {/* <td className={`border  px-2 py-1 text-center ${row?.TYPE==='C'?'bg-red-500 text-white':'bg-green-500 text-white'}`}>
                  {row?.TYPE ?? "-"}
                </td> */}
                
                <td className="border bg-white px-2 py-1 text-right">
                  {row?.INV ?? "-"}
                </td>
                <td className="border bg-white px-2 py-1 text-left cursor-pointer">
                  {row?.INVDATE ? dayjs(row.INVDATE).format("DD/MM/YYYY") : "-"}
                </td>
                <td className="border bg-white px-2 py-1 text-left">
                  {row?.DESCR ?? "-"}
                </td>

                <td className="border bg-white px-2 py-1 text-right">
                  {row?.FCBalAmt ?? "-"}
                </td>
                <td className="border bg-white px-2 py-1 text-left">
                  {row?.job_code ?? "-"}
                </td>
                <td className="border bg-white px-2 py-1 text-left">
                  {row?.CUR ?? "-"}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={11} className="text-center py-4 text-gray-500">
                No data available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default RightTable;
