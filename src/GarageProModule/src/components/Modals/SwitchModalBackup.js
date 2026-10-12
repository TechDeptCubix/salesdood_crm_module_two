import React, { useState, useEffect } from "react";
import { Tabs, Tab, Checkbox, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { BASE_URL } from "../databaseName";
import axios from "axios";

// const servicesData = [
//   {
//     id: 1,
//     vehicle: null,
//     title: '2 Year Oil Change Package',
//     duration: '1 hrs',
//   },
//   {
//     id: 2,
//     vehicle: '#1669 - Alfa Romeo 145 PETROL (12313)',
//     title: '1 Year Warranty',
//     duration: '1 hrs',
//   },
//   {
//     id: 3,
//     vehicle: '#1645 - Lamborghini Aventador PETROL (KA05 LK 9780)',
//     title: 'Service',
//     duration: '',
//   },
// ];

const SwitchModalBackup = ({
  setIsSwitchModal,
  onOpen = () => {},
  onClose = () => {},
  onSwitchConfirm,
  // servicesData,
  selectedTechnician,
}) => {
  // const SwitchModal = ({ setIsSwitchModal, onOpen = () => {}, onClose = () => {}, onSwitchConfirm }) => {


    const [servicesData,setServicesData] = useState(null)


      const getTechnicianJob = async (technician) => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/ORGIN8TEST?mode=ASSN_SERVLIST&deptno=HO&JobNo=NA&searchKey=${technician}`
      );
      if (response.status === 200) {
        const data = response.data;
        console.log("technician job:", data);
        const jobNos = data.map((job) => job.JNO?.trim());
        const serviceCodes = data.map((job) => job.SERVICECODE?.trim());

        setServicesData(data);
        // setTechnicianJobData(data);
        // setTechnicianJobNo(jobNos);
        // setTechnicianJobNoServiceCode(serviceCodes);
      } else {
        console.error("Error fetching technician job:", response.statusText);
      }
    } catch (error) {
      console.error("Error fetching technician job:", error);
    }
  };


//   useEffect(() => {
//   if (selectedTechnician) {
//     getTechnicianJob(selectedTechnician);
//   }
// }, [selectedTechnician]);




  console.log("servicesData of Employee in switch modal:", servicesData);
  const [selected, setSelected] = useState([]);

  // const handleSelect = (id) => {
  //   setSelected((prev) => (prev.includes(id) ? [] : [id])); // Only one at a time
  // };

  // const handleConfirm = () => {
  //   const selectedService = servicesData.find(item => item.id === selected[0]);
  //   if (selectedService) {
  //     onSwitchConfirm(selectedService); // callback to MechanicAssignment
  //     setIsSwitchModal(false);
  //   }
  // };

  const handleSelect = (index) => {
    setSelected((prev) => (prev.includes(index) ? [] : [index])); // Only one at a time
  };

  const handleConfirm = () => {
    if (selected.length > 0) {
      const selectedService = servicesData[selected[0]]; // use index to get item
      if (selectedService) {
        onSwitchConfirm(selectedService); // callback to MechanicAssignment
        setIsSwitchModal(false);
      }
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto rounded-xl shadow-lg overflow-hidden bg-white">
      {/* Header */}
      <div className="bg-gradient-to-l from-cyan-400 to-[#1a365d] px-4 py-3 flex items-center justify-between">
        <h2 className="text-white font-semibold text-sm">
          Choose Service To Work for {selectedTechnician}
        </h2>
        <IconButton onClick={() => setIsSwitchModal(false)} size="small">
          <CloseIcon className="text-white bg-[#1a365d] rounded-lg p-1" />
        </IconButton>
      </div>

      {/* List */}
      <div className="max-h-96 overflow-y-auto p-4 space-y-4">
        {servicesData?.map((item, index) => (
          <div
            key={index}
            className="border rounded-lg p-4 shadow-sm hover:shadow-md transition"
          >
            <p className="text-sm text-gray-700 font-medium mb-2">
              Job No. :{item.JNO?.trim()}
            </p>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-gray-800 text-sm font-medium">
                  Service Code : {item.SERVICECODE}
                </p>
                {/* {item.esthrs !== '0' ( */}
                <p className="text-xs text-gray-500 mt-1">
                  Estimated Hours : {item.esthrs}
                </p>
                {/* )} */}
              </div>
              <Checkbox
                checked={selected.includes(index)}
                onChange={() => handleSelect(index)}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 text-right">
        <button
          onClick={handleConfirm}
          disabled={selected.length === 0}
          className={`px-4 py-2 rounded-md font-semibold ${
            selected.length === 0
              ? "bg-gray-300 text-gray-600 cursor-not-allowed"
              : "bg-teal-600 text-white hover:bg-teal-700"
          }`}
        >
          Confirm
        </button>
      </div>
    </div>
  );
};

export default SwitchModalBackup;
