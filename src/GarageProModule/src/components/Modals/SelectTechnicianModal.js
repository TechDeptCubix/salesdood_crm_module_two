import React, { useEffect, useState } from "react";
import { CiClock2 } from "react-icons/ci";
import { Checkbox, IconButton, Chip } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import axios from "axios";
import { BASE_URL, companyCode } from "../databaseName";

const SelectTechnicianModal = ({ onClose, onAssign }) => {
  const [selectedTechs, setSelectedTechs] = useState([]); // Array of selected technician indices
  const [searchTerm, setSearchTerm] = useState("");
  const [allocatedHours, setAllocatedHours] = useState({});
  const [technicianData, setTechnicianData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTechnicianData();
  }, []);

  const fetchTechnicianData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${BASE_URL}/api/Search_Customer/${companyCode}?Mode=PICK_TECHNICIAN&deptno=HO&SEARCH=NA`
      );
      setTechnicianData(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching technician data:", error);
      setLoading(false);
    }
  };

  const handleHourChange = (id, value) => {
    setAllocatedHours((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const toggleTechnicianSelection = (index) => {
    setSelectedTechs((prev) =>
      prev.includes(index)
        ? prev.filter((i) => i !== index)
        : [...prev, index]
    );
  };

  const handleAssignTechnicians = () => {
    const assignments = selectedTechs.map((index) => {
      const technician = filteredTechnicians[index];
      return {
        technicianId: technician?.Uname.trim(),
        technicianName: technician?.Uname.trim(),
        hours: allocatedHours[index] || technician.PendingHrs || 0,
      };
    });
    onAssign(assignments);
  };

  console.log('Technicians:',technicianData)

  const filteredTechnicians = technicianData?.filter((technician) =>
    technician?.Uname?.toLowerCase().includes(searchTerm?.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-20 flex items-center justify-center min-h-screen z-100">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="flex justify-between items-center px-4 py-3 border-b rounded-t-lg bg-gradient-to-l from-cyan-400 to-[#1a365d]">
          <h2 className="text-white font-semibold">Assign Technicians</h2>
          <IconButton onClick={onClose} size="small">
            <CloseIcon className="text-white bg-[#1a365d] rounded-lg p-1" />
          </IconButton>
        </div>

        <div className="px-4 py-3">
          <input
            type="text"
            placeholder="Search technicians..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring focus:ring-[#1D4ED8]"
          />

          {/* Selected technicians chips */}
          {selectedTechs.length > 0 && (
            <div className="flex flex-wrap gap-2 my-3">
              {selectedTechs.map((index) => {
                const tech = filteredTechnicians[index];
                return (
                  <Chip
                    key={index}
                    label={`${tech?.Uname.trim()} (${allocatedHours[index] || tech.PendingHrs || 0}hrs)`}
                    onDelete={() => toggleTechnicianSelection(index)}
                    color="primary"
                    size="small"
                  />
                );
              })}
            </div>
          )}

          <div className="max-h-60 overflow-y-auto mt-3 space-y-3">
            {loading ? (
              <div className="flex justify-center py-4">
                <p>Loading technicians...</p>
              </div>
            ) : filteredTechnicians.length === 0 ? (
              <div className="flex justify-center py-4">
                <p>No technicians found</p>
              </div>
            ) : (
              filteredTechnicians.map((technician, index) => {
                const isSelected = selectedTechs.includes(index);
                return (
                  <div
                    key={index}
                    className={`flex items-center justify-between p-3 border rounded-md hover:bg-gray-50 transition ${
                      isSelected ? "bg-blue-50" : ""
                    }`}
                    onClick={() => toggleTechnicianSelection(index)}
                  >
                    <div className="flex items-center gap-3 w-full">
                      <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-white text-sm font-medium">
                        {technician?.Uname.trim().charAt(0)}
                      </div>

                      <div className="flex-1">
                        <p className="font-medium">
                          {technician?.Uname.trim()}
                        </p>
                        <p className="text-sm text-gray-500">
                          Pending: {technician.PendingHrs} hrs
                        </p>
                        {isSelected && (
                          <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                            <span className="flex items-center justify-center gap-1">
                              <CiClock2 /> Allocate:
                            </span>
                            <input
                              type="number"
                              min="0"
                              value={allocatedHours[index] || technician.PendingHrs || ""}
                              onChange={(e) =>
                                handleHourChange(index, e.target.value)
                              }
                              className="w-20 px-1 py-0.5 border rounded text-sm focus:outline-none"
                              onClick={(e) => e.stopPropagation()}
                            />
                            <span>hrs</span>
                          </div>
                        )}
                      </div>

                      <Checkbox
                        checked={isSelected}
                        onChange={() => toggleTechnicianSelection(index)}
                        onClick={(e) => e.stopPropagation()}
                        size="small"
                        sx={{
                          "& .MuiSvgIcon-root": {
                            fontSize: 30,
                            color: "#1D4ED8",
                          },
                          "&.Mui-checked": { color: "#1D4ED8" },
                        }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="px-4 py-3 border-t flex justify-between items-center">
          <div className="text-sm text-gray-600">
            {selectedTechs.length} technician(s) selected
          </div>
          <button
            onClick={handleAssignTechnicians}
            disabled={selectedTechs.length === 0  ||
    selectedTechs.some(
      (index) => !allocatedHours[index] || Number(allocatedHours[index]) <= 0
    )}
            className={`bg-[#1D4ED8] hover:bg-blue-900 text-white px-6 py-2 rounded-md transition ${
              selectedTechs.length === 0  || 
    selectedTechs.some(
      (index) => !allocatedHours[index] || Number(allocatedHours[index]) <= 0
    )
              ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            Assign {selectedTechs.length > 0 ? `(${selectedTechs.length})` : ""}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SelectTechnicianModal;