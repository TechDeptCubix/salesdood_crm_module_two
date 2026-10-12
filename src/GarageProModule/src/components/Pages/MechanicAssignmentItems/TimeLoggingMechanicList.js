import React, { useState } from "react";
import { FaSearch } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
// import { ImSpinner2 } from "react-icons/im";

const mechanics = [
  {
    id: 1,
    name: "Jody",
    image: "https://i.pravatar.cc/50?img=1",
    status: "IDLE",
    timeWorked: 0,
    isLoading: true,
  },
  {
    id: 2,
    name: "Sid",
    image: null,
    status: "IDLE",
    timeWorked: 0,
    isLoading: false,
  },
  {
    id: 3,
    name: "Master Technician",
    image: null,
    status: "IDLE",
    timeWorked: 0,
    isLoading: false,
  },
];

const TimeLoggingMechanicList = () => {
  const [search, setSearch] = useState("");

  const filteredMechanics = mechanics.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  const navigate = useNavigate()
  const onTimeLog = () =>{
    navigate('timelog-mechanic')
  }

  return (
    <div className="">


      <p className="text-center mb-4 text-gray-700 font-medium">
        Choose mechanic to do time logging
      </p>

      {/* Search */}
      <div className="relative mb-6">
        <input
          type="text"
          placeholder="Search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border rounded-md py-2 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-teal-400"
        />
        <FaSearch className="absolute left-3 top-3 text-gray-400" />
      </div>

      {/* Mechanic List */}
      <div className="space-y-4">
        {filteredMechanics.map((mec) => (
          <div
            key={mec.id}
            className="flex items-center justify-between border p-4 rounded-lg hover:shadow-sm transition"
          >
            <div className="flex items-center gap-4">
              {/* Avatar */}
              {mec.image ? (
                <img
                  src={mec.image}
                  alt={mec.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                  <span className="text-xl">👤</span>
                </div>
              )}
              {/* Name & Subtext */}
              <div>
                <div className="font-semibold text-gray-800">{mec.name}</div>
                <div className="text-xs text-gray-500">Work Done (Today)</div>
              </div>
            </div>

            {/* Spinner / Time & Status */}
            <div className="flex items-center gap-4">
              {/* {mec.isLoading ?
               (
                <ImSpinner2 className="animate-spin text-teal-500" />
              ) :
               (
                <div className="text-sm text-gray-600">{mec.timeWorked} Mins</div>
                )} */}
                <div className="text-sm text-gray-600">{mec.timeWorked} Mins</div>
                <button onClick={onTimeLog} className="bg-blue-500 px-4 py-2 text-white rounded-lg">TimeLog</button>
              <span className="text-xs text-white bg-green-400 px-2 py-1 rounded-full">
                {mec.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TimeLoggingMechanicList;
