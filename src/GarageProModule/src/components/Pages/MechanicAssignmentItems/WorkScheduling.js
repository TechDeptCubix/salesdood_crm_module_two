import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import TimeLoggingMechanic from "./TimeLoggingMechanic";
import { Chip } from "@mui/material";

// import { FaChevronDown } from "react-icons/fa";

// const orders = [
//   {
//     id: 1715,
//     name: "Basith",
//     vehicle: "Jetour X70 Plus PETROL (DXB33333)",
//     date: "25/03/2025",
//   },
//   {
//     id: 1714,
//     name: "Morris",
//     vehicle: "Mercedes-Benz 190 Series DIESEL (5688GH)",
//     date: "24/03/2025",
//   },
//   {
//     id: 1710,
//     name: "Nabil Al Kindi",
//     vehicle:
//       "Volkswagen Volkswagen 2018-Golf GTI– (2.0 TC I4 FWD) PETROL (45003M)",
//     date: "20/03/2025",
//   },
//   {
//     id: 1709,
//     name: "JOHN",
//     vehicle: "86 (FFDFK8)",
//     date: "19/03/2025",
//   },
// ]
// ;

const WorkScheduling = ({ mechanicList }) => {
  console.log("Mechanic List:", mechanicList);
  const [timerPopup, setTimerPopup] = useState(false);
  const [selectedRowData, setSelectedRowData] = useState(null);

  //   const navigate = useNavigate();

  const onTimeLogging = (rowData) => {
    //   navigate('timelog-mechanic')
    setSelectedRowData(rowData);
    setTimerPopup(true);
  };

  return (
    <div>
      {/* Filter Dropdown */}
      {/* <div className="mb-4  ">
        <select className="w-full px-3 py-2 mt-6 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]">
          <option>Select Order Status</option>
          <option>Pending</option>
          <option>Assigned</option>
          <option>Completed</option>
        </select>
      </div> */}

      {/* Table */}
      <div className="overflow-auto">
        <h2 className="text-lg font-semibold mb-4 text-gray-800">
          SERVICE SCHEDULING
        </h2>
        <table className="min-w-full bg-white border rounded-md text-sm">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="text-left px-4 py-2">JOB NO.</th>
              <th className="text-left px-4 py-2">TECHNICIAN</th>
              <th className="text-left px-4 py-2">SERVICE INFO</th>
              <th className="text-left px-4 py-2">TEAM</th>
              <th className="text-left px-4 py-2">ACTUAL HOURS</th>
              <th className="text-left px-4 py-2">Status</th>
              <th className="text-left px-4 py-2">ACTION</th>
            </tr>
          </thead>
          <tbody>
            {mechanicList?.map((item, index) => (
              <tr key={index} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">
                  <span className="font-semibold text-gray-800">
                    # {item.JNO}
                  </span>
                  {/* <div className="text-xs text-gray-500">Technician: {item.technician}</div> */}
                </td>
                <td className="px-4 py-3 text-gray-700">{item.technician}</td>
                <td className="px-4 py-3 text-gray-700">{item.Remarks}</td>
                <td className="px-4 py-3 text-xs text-gray-600">{item.Team}</td>
                <td className="px-4 py-3 text-gray-600">{item.ACT_HRS}</td>
                <td className="px-4 py-3 text-gray-600">
                  <Chip label={item.Status || "Idle"} />
                </td>
                <td className="px-4 py-3 text-black cursor-pointer">
                  {/* <FaChevronDown size={14} /> */}
                  <button
                    onClick={()=>onTimeLogging(item)}
                    className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600"
                  >
                    Time Logging
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {timerPopup && (
        <div>
          <TimeLoggingMechanic  open={timerPopup} setOpen={setTimerPopup} data={selectedRowData} />
        </div>
      )}
    </div>
  );
};

export default WorkScheduling;
