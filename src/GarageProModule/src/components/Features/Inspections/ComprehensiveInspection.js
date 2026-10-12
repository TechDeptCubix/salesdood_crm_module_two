import React, { useState } from "react";
import { Camera, Mic, Edit } from "lucide-react";
import { useNavigate } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import {
  engineInspectionItems,
  interiorInspectionItems,
} from "../../Data/DummyData";
import { Checkbox } from "@mui/material";

const ComprehensiveInspection = () => {
  const [finishInspection, setFinishInspection] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const onBackClick = () => {
    navigate("/choose-inspection");
  };

  const onFinishInspectionClick = () => {
    setFinishInspection(true);
  };

  const onCloseFinishInspectionClick = () => {
    setFinishInspection(false);
  };

  return (
    <div className="p-4 md:p-6 bg-white rounded shadow overflow-y-scroll h-screen scrollbar-none">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 mb-4">
        <h2 className="text-lg md:text-xl font-bold text-gray-800 drop-shadow-sm">
          Comprehensive Inspection
        </h2>
        <button
          onClick={onBackClick}
          className="bg-transparent hover:bg-gray-100 px-3 py-1 md:px-4 md:py-2 rounded-lg text-black border text-sm md:text-base"
        >
          Back
        </button>
      </div>

      {/* Section 1: Engine */}
      <div className="my-4">
        <div className="flex items-center border-b pb-2 mb-4">
          <h2 className="text-sm md:text-md font-semibold text-gray-800 drop-shadow-sm">
            [ 1 ] ENGINE AND UNDER BONNET
          </h2>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <input
            type="text"
            placeholder="Search ENGINE AND UNDER BONNET..."
            className="w-full pl-10 pr-8 py-2 rounded-lg shadow 
                       focus:outline-none focus:ring-2 focus:ring-blue-400
                       border border-gray-300 hover:border-gray-400 transition-colors
                       text-sm md:text-base"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            <SearchIcon className="h-4 w-4 md:h-5 md:w-5" />
          </div>
          {searchQuery && (
            <button
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
            >
              <CloseIcon className="h-4 w-4 md:h-5 md:w-5" />
            </button>
          )}
        </div>

        {/* Inspection Rows */}
        <div className="space-y-2 md:space-y-4">
          {engineInspectionItems.map((item, index) => (
            <div
              key={index}
              className="grid grid-cols-8 md:grid-cols-12 items-center bg-gray-50 p-1 md:p-2 rounded shadow-sm gap-1"
            >
              {/* Index */}
              <div className="col-span-1 text-center text-xs md:text-sm font-medium text-gray-500">
                {index + 1}
              </div>

              {/* Item Name */}
              <div className="col-span-3 text-xs md:text-sm text-gray-700 truncate">
                {item}
              </div>

              {/* Icons - hidden on small screens */}
              <div className="hidden md:flex col-span-3 justify-center space-x-2 md:space-x-4 text-gray-400">
                <Camera className="w-4 h-4 md:w-5 md:h-5 cursor-pointer" />
                <Mic className="w-4 h-4 md:w-5 md:h-5 cursor-pointer" />
                <Edit className="w-4 h-4 md:w-5 md:h-5 cursor-pointer" />
              </div>

              {/* Dropdown or Value box */}
              {item === "Engine Mounts" || item === "Engine Upper Cover" ? (
                <div className="col-span-4 md:col-span-2">
                  <select className="w-full border border-gray-300 rounded px-1 py-0.5 md:px-2 md:py-1 text-xs md:text-sm">
                    <option>Select</option>
                    <option>OK</option>
                    <option>Needs Attention</option>
                    <option>Critical</option>
                  </select>
                </div>
              ) : item === "Coolant Level" || item === "Drive Belt / Pulleys" ? (
                <div className="col-span-4 md:col-span-2">
                  <input
                    type="text"
                    placeholder="value"
                    className="w-full border border-gray-300 rounded px-1 py-0.5 md:px-2 md:py-1 text-xs md:text-sm"
                  />
                </div>
              ) : (
                <div className="col-span-4 md:col-span-2 flex justify-center space-x-1">
                  <Checkbox
                    size="small"
                    sx={{
                      "& .MuiSvgIcon-root": { 
                        fontSize: { xs: 20, sm: 25, md: 35 }, 
                        color: "#4ADE80" 
                      },
                      "&.Mui-checked": { color: "#4ADE80" },
                    }}
                  />
                  <Checkbox
                    size="small"
                    sx={{
                      "& .MuiSvgIcon-root": { 
                        fontSize: { xs: 20, sm: 25, md: 35 }, 
                        color: "#FACC15" 
                      },
                      "&.Mui-checked": { color: "#FACC15" },
                    }}
                  />
                  <Checkbox
                    size="small"
                    sx={{
                      "& .MuiSvgIcon-root": { 
                        fontSize: { xs: 20, sm: 25, md: 35 }, 
                        color: "#F87171" 
                      },
                      "&.Mui-checked": { color: "#F87171" },
                    }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Section 2: Interior */}
      <div className="my-6">
        <div className="flex items-center border-b pb-2 mb-4">
          <h2 className="text-sm md:text-md font-semibold text-gray-800 drop-shadow-sm">
            [ 2 ] VEHICLE INTERIOR
          </h2>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <input
            type="text"
            placeholder="Search VEHICLE INTERIOR..."
            className="w-full pl-10 pr-8 py-2 rounded-lg shadow 
                       focus:outline-none focus:ring-2 focus:ring-blue-400
                       border border-gray-300 hover:border-gray-400 transition-colors
                       text-sm md:text-base"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            <SearchIcon className="h-4 w-4 md:h-5 md:w-5" />
          </div>
          {searchQuery && (
            <button
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
            >
              <CloseIcon className="h-4 w-4 md:h-5 md:w-5" />
            </button>
          )}
        </div>

        {/* Inspection Rows */}
        <div className="space-y-2 md:space-y-4">
          {interiorInspectionItems.map((item, index) => (
            <div
              key={index}
              className="grid grid-cols-8 md:grid-cols-12 items-center bg-gray-50 p-1 md:p-2 rounded shadow-sm gap-1"
            >
              {/* Index */}
              <div className="col-span-1 text-center text-xs md:text-sm font-medium text-gray-500">
                {index + 1}
              </div>

              {/* Item Name */}
              <div className="col-span-3 text-xs md:text-sm text-gray-700 truncate">
                {item}
              </div>

              {/* Icons - hidden on small screens */}
              <div className="hidden md:flex col-span-3 justify-center space-x-2 md:space-x-4 text-gray-400">
                <Camera className="w-4 h-4 md:w-5 md:h-5 cursor-pointer" />
                <Mic className="w-4 h-4 md:w-5 md:h-5 cursor-pointer" />
                <Edit className="w-4 h-4 md:w-5 md:h-5 cursor-pointer" />
              </div>

              {/* Dropdown or Value box */}
              {item === "Engine Mounts" || item === "Engine Upper Cover" ? (
                <div className="col-span-4 md:col-span-2">
                  <select className="w-full border border-gray-300 rounded px-1 py-0.5 md:px-2 md:py-1 text-xs md:text-sm">
                    <option>Select</option>
                    <option>OK</option>
                    <option>Needs Attention</option>
                    <option>Critical</option>
                  </select>
                </div>
              ) : item === "Coolant Level" || item === "Drive Belt / Pulleys" ? (
                <div className="col-span-4 md:col-span-2">
                  <input
                    type="text"
                    placeholder="value"
                    className="w-full border border-gray-300 rounded px-1 py-0.5 md:px-2 md:py-1 text-xs md:text-sm"
                  />
                </div>
              ) : (
                <div className="col-span-4 md:col-span-2 flex justify-center space-x-1">
                  <Checkbox
                    size="small"
                    sx={{
                      "& .MuiSvgIcon-root": { 
                        fontSize: { xs: 20, sm: 25, md: 35 }, 
                        color: "#4ADE80" 
                      },
                      "&.Mui-checked": { color: "#4ADE80" },
                    }}
                  />
                  <Checkbox
                    size="small"
                    sx={{
                      "& .MuiSvgIcon-root": { 
                        fontSize: { xs: 20, sm: 25, md: 35 }, 
                        color: "#FACC15" 
                      },
                      "&.Mui-checked": { color: "#FACC15" },
                    }}
                  />
                  <Checkbox
                    size="small"
                    sx={{
                      "& .MuiSvgIcon-root": { 
                        fontSize: { xs: 20, sm: 25, md: 35 }, 
                        color: "#F87171" 
                      },
                      "&.Mui-checked": { color: "#F87171" },
                    }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row justify-center items-center gap-3 md:gap-6">
        <button className="bg-transparent hover:bg-gray-100 px-3 py-1 md:px-4 md:py-2 rounded-lg text-black border text-sm md:text-base w-full sm:w-auto">
          Save Draft
        </button>
        <button
          onClick={onFinishInspectionClick}
          className="bg-blue-500 hover:bg-blue-700 px-3 py-1 md:px-4 md:py-2 rounded-lg text-white text-sm md:text-base w-full sm:w-auto"
        >
          Finish Inspection
        </button>
      </div>

      {/* Finish Inspection Modal */}
      {finishInspection && (
        <div className="bg-black bg-opacity-50 inset-0 fixed flex justify-center items-center z-50">
          <div className="bg-white p-4 rounded-lg mx-2 w-full max-w-md">
            <h2 className="font-semibold text-lg md:text-xl text-gray-700">
              Finish Inspection
            </h2>
            <h2 className="mb-4 md:mb-6 text-xs md:text-sm">
              Are you sure you want to finish inspection?
            </h2>
            <div className="flex flex-col justify-center items-left gap-2 md:gap-4">
              <button
                className="bg-blue-500 hover:bg-blue-700 px-3 py-1 md:px-4 md:py-2 rounded-lg text-white text-sm md:text-base"
                onClick={onCloseFinishInspectionClick}
              >
                Yes
              </button>
              <button
                className="bg-transparent hover:bg-gray-100 px-3 py-1 md:px-4 md:py-2 rounded-lg text-black border text-sm md:text-base"
                onClick={onCloseFinishInspectionClick}
              >
                No
              </button>
              <button
                className="bg-blue-500 hover:bg-blue-700 px-3 py-1 md:px-4 md:py-2 rounded-lg text-white text-sm md:text-base"
                onClick={onCloseFinishInspectionClick}
              >
                Yes and notify for approval
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComprehensiveInspection;