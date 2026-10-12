import React, { useState, useEffect } from "react";
import { Tabs, Tab, Checkbox, IconButton, CircularProgress } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { BASE_URL } from "../databaseName";
import axios from "axios";

const SwitchModal = ({
  setIsSwitchModal,
  onOpen = () => {},
  onClose = () => {},
  onSwitchConfirm,
  selectedTechnician,
  servicesData
}) => {
  // const [servicesData, setServicesData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState([]);
console.log("Services Data:",servicesData)
  // Fetch technician jobs when modal opens
  // useEffect(() => {
  //   if (selectedTechnician) {
  //     getTechnicianJob(selectedTechnician);
  //   }
  // }, [selectedTechnician]);

  // const getTechnicianJob = async (technician) => {
  //   setLoading(true);
  //   setError(null);
    
  //   try {
  //     const response = await axios.get(
  //       `${BASE_URL}/api/JobCard/ORGIN8TEST?mode=ASSN_SERVLIST&deptno=HO&JobNo=NA&searchKey=${technician}`
  //     );
      
  //     if (response.status === 200) {
  //       const data = response.data;
  //       console.log("technician job:", data);
  //       setServicesData(data || []); // Ensure array fallback
  //     } else {
  //       console.error("Error fetching technician job:", response.statusText);
  //       setError("Failed to fetch technician jobs");
  //       setServicesData([]);
  //     }
  //   } catch (error) {
  //     console.error("Error fetching technician job:", error);
  //     setError("Error loading technician jobs");
  //     setServicesData([]);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleSelect = (index) => {
    setSelected((prev) => (prev.includes(index) ? [] : [index])); // Only one at a time
  };

  const handleConfirm = () => {
    if (selected.length > 0 && servicesData.length > 0) {
      const selectedService = servicesData[selected[0]];
      
      if (selectedService) {
        // Transform data to match expected structure
        const transformedData = {
          JNO: selectedService['JOB NO']?.trim() || "Manual Entry",
          SERVICECODE: selectedService.SERVICECODE?.trim() || "Service",
          esthrs: selectedService.esthrs || "0 hrs",
          // Keep original data for reference
          originalData: selectedService
        };
        
        onSwitchConfirm(transformedData);
        setIsSwitchModal(false);
      }
    }
  };

  const handleClose = () => {
    setIsSwitchModal(false);
    onClose(); // Call the onClose callback
  };

  return (
    // <div className="w-full max-w-xl mx-auto rounded-xl shadow-lg overflow-hidden bg-white">
<div className="rounded-xl ">
    {/* Header */}
      <div className="bg-gradient-to-l from-cyan-400 to-[#1a365d] px-4 py-3 flex items-center justify-between">
        <h2 className="text-white font-semibold text-sm">
          Choose Service To Work for {selectedTechnician}
        </h2>
        <IconButton onClick={handleClose} size="small">
          <CloseIcon className="text-white bg-[#1a365d] rounded-lg p-1" />
        </IconButton>
      </div>

      {/* Content */}
      <div className="max-h-96 overflow-y-auto p-4">
        {loading && (
          <div className="flex justify-center items-center py-8">
            <CircularProgress size={40} />
            <span className="ml-2 text-gray-600">Loading services...</span>
          </div>
        )}

        {error && (
          <div className="text-center py-8">
            <p className="text-red-600 mb-2">{error}</p>
            <button 
              // onClick={() => getTechnicianJob(selectedTechnician)}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && servicesData.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">No services available for {selectedTechnician}</p>
          </div>
        )}

        {!loading && !error && servicesData.length > 0 && (
          <div className="space-y-4">
            {servicesData.map((item, index) => (
              <div
                key={index}
                className={`border rounded-lg p-4 shadow-sm hover:shadow-md transition cursor-pointer ${
                  selected.includes(index) ? 'border-teal-500 bg-teal-50' : 'border-gray-200'
                }`}
                onClick={() => handleSelect(index)}
              >
                <p className="text-sm text-gray-700 font-medium mb-2">
                  Job No: {item['JOB NO']?.trim() || 'N/A'}
                </p>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-gray-800 text-sm font-medium">
                      Service Code: {item.SERVICECODE?.trim() || 'N/A'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Estimated Hours: {item.esthrs || '0'}
                    </p>
                  </div>
                  <Checkbox
                    checked={selected.includes(index)}
                    onChange={() => handleSelect(index)}
                    onClick={(e) => e.stopPropagation()} // Prevent double selection
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t flex justify-end ">

        <button
          onClick={handleConfirm}
          disabled={selected.length === 0 || loading}
          className={`px-4 py-2 rounded-md font-semibold ${
            selected.length === 0 || loading
              ? "bg-gray-300 text-gray-600 cursor-not-allowed"
              : "bg-teal-600 text-white hover:bg-teal-700"
          }`}
        >
          Confirm Switch
        </button>
      </div>
    </div>
  );
};

export default SwitchModal;