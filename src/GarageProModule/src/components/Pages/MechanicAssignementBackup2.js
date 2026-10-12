import React, { useEffect, useState } from "react";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";
import { Typography } from "@mui/material";
import WorkScheduling from "./MechanicAssignmentItems/WorkScheduling";
import TimeLoggingMechanicList from "./MechanicAssignmentItems/TimeLoggingMechanicList";
import axios from "axios";
import { BASE_URL, companyCode } from "../databaseName";
import SwitchModal from "../Modals/SwitchModal";
import { useMemo } from "react";

const MechanicAssignment2 = () => {
  const [value, setValue] = useState("1");
  const [isSwitchModal, setIsSwitchModal] = useState(false);
  const [comments, setComments] = useState("");
  const [open, setOpen] = useState(true);
  const [tab, setTab] = useState("CLOCKS");

  const [mechanicList, setMechanicList] = useState([]);
  const [technicianJobData, setTechnicianJobData] = useState([null]);
  const [technicianJobNo, setTechnicianJobNo] = useState([null]);
  const [technicianJobNoServiceCode, setTechnicianJobNoServiceCode] =
    useState(null);

  const [technicianList, setTechnicianList] = useState(null);
  const [mechanicListJobs, setMechanicListJobs] = useState(null);

  useEffect(() => {
    console.log("technicianJobNo :", technicianJobNo);
    console.log("technicianJobNoServiceCode :", technicianJobNoServiceCode);
  }, [technicianJobNo, technicianJobNoServiceCode]);

  useEffect(() => {
    fetchMechanicList();
  }, []);

  const fetchMechanicList = async () => {
    try {
      const response = await axios(
        // `${BASE_URL}/api/JobCard/${companyCode}?mode=SERVICE_OPEN&deptno=HO&JobNo=NA&searchKey=NA`
        `${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=PICK_TECHNICIAN&deptno=HO&SEARCH=NA`
      );
      if (response.status === 200) {
        const data = response.data;
        console.log("Mechanic Data:", data);
        // console.log(
        //   "Mechanic Data Jobs:",
        //   data?.map((item) => item.JNO)
        // );
        setMechanicList(data);
        setTechnicianList(data?.map((item) => item?.Uname));
        // setTechnicianList(data?.map((item) => item.technician));
        setMechanicListJobs(data?.map((item) => item.JNO));
      } else {
        console.error("Error fetching mechanic data:", response.statusText);
      }
    } catch (error) {
      console.error("Error fetching mechanic data:", error);
    }
  };

  //////////////////////

  const formatTime = (seconds) => {
    const hrs = String(Math.floor(seconds / 3600)).padStart(2, "0");
    const mins = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    const secs = String(seconds % 60).padStart(2, "0");
    return `${hrs} : ${mins} : ${secs}`;
  };

  const handleClose = () => {
    if (isRunning) {
      // handlePause();
      handleActionType("PAUSE");
    }
    setOpen(false);
  };

  /////////////////////////////

  const [selectedTechnician, setSelectedTechnician] = useState("");
  const [selectedJobNo, setSelectedJobNo] = useState("");
  const [selectedService, setSelectedService] = useState("");
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const jobNumbers = mechanicListJobs;
  const technicians = {};
  const jobServices = {};

  const [status, setStatus] = useState("Idle");
  const [currentTask, setCurrentTask] = useState(null);
  const [previousTask, setPreviousTask] = useState(null);

  technicianList?.forEach((item) => {
    if (!jobNumbers[item?.technician]) {
      jobNumbers[item?.technician] = item?.JNO;
    }
  });
  mechanicList?.forEach((item) => {
    if (!jobServices[item?.JNO]) {
      jobServices[item?.JNO] = item?.Remarks;
    }
  });

  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => {
        setTime((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  // const handleActionType = async (actionType) => {
  //   const startPayload = {
  //     jno: selectedJobNo,
  //     // deptno: "string",
  //     deptno: "HO",
  //     serviceCode: selectedService,
  //     technicians: selectedTechnician,
  //     inout: "",
  //     action: actionType,
  //     remarks: comments,
  //   };
  //   try {
  //     const response = await axios.post(
  //       `${BASE_URL}/api/Assigntechnician/tech-clockinout?CmpCode=${companyCode}`,
  //       startPayload,
  //       { headers: { "Content-Type": "application/json" } }
  //     );
  //     const data = response.data;
  //     console.log("data started job:", data);

  //     if (selectedJobNo) {
  //       setIsRunning(true);
  //       setStatus("Running");
  //       // If already paused, continue with same task
  //       if (!currentTask || currentTask.jobNo !== selectedJobNo) {
  //         setCurrentTask({ jobNo: selectedJobNo, service: selectedService });
  //       }
  //     }
  //   } catch (error) {
  //     console.error("Error While starting the job!", error);
  //     alert("Error While starting the job.");
  //   }
  // };

  // const handlePause = () => {
  //   setIsRunning(false);
  //   setStatus("Paused");
  //   // setCurrentTask(null);
  //   // setSelectedJobNo("");
  //   // setSelectedService("");
  // };
////////////////////////////////////////////////////////////
////////////////////////////////////////////////////////////
  const handleSwitch = () => {
    setIsRunning(false);
    setStatus("Paused");
    setPreviousTask(currentTask); // Save current before switching
    setIsSwitchModal(true);
  };

  const handleSwitchConfirm = (newTask) => {
    console.log('new task from switch modal:',newTask)
    setCurrentTask({
      jobNo: newTask.JNO || "Manual Entry",
      service: newTask.SERVICECODE,
    });
    // setSelectedJobNo(newTask.JNO)
    // setSelectedService(newTask.SERVICECODE)
    // setSelectedTechnician(newTask.technician)
    // API to switch for new task 
     handleActionType("START")
    setStatus("Running");
    setIsRunning(true);
    setTime(0);
  };

  // const handleComplete = () => {
  //   setIsRunning(false);
  //   const timeTaken = time;
  //   console.log(
  //     `Completed: Job ${selectedJobNo}, Service ${selectedService}, Time ${timeTaken}s`
  //   );
  //   setStatus("Completed");
  //   setCurrentTask(null);
  //   setSelectedJobNo("");
  //   setSelectedService("");
  //   setTime(0); // Reset timer
  // };

  const handleActionType = async (actionType, extraData = null) => {
    const payload = {
      jno: selectedJobNo,
      deptno: "HO",
      serviceCode: selectedService,
      technicians: selectedTechnician,
      inout: actionType,
      remarks: comments,
    };

    try {
      const response = await axios.post(
        `${BASE_URL}/api/Assigntechnician/tech-clockinout?CmpCode=${companyCode}`,
        payload,
        { headers: { "Content-Type": "application/json" } }
      );

      const data = response.data;
      console.log(`Job ${actionType} response:`, data);

      if (selectedJobNo) {
        switch (actionType) {
          case "START":
            setIsRunning(true);
            setStatus("Running");
            if (!currentTask || currentTask.jobNo !== selectedJobNo) {
              setCurrentTask({
                jobNo: selectedJobNo,
                service: selectedService,
              });
            }
            break;

          case "RESUME":
            setIsRunning(true);
            setStatus("Running");
            break;

          case "PAUSE":
            setIsRunning(false);
            setStatus("Paused");
            break;

          // case "SWITCH":
          //   setIsRunning(false);
          //   setStatus("Paused");
          //   setPreviousTask(currentTask); // Save current before switching
          //   setIsSwitchModal(true);
          //   break;

          case "SWITCH_CONFIRM":
            // confirm switch with extraData
            if (extraData) {
              setCurrentTask({
                jobNo: extraData.vehicle || "Manual Entry",
                service: extraData.title,
              });
              setStatus("Running");
              setIsRunning(true);
              setTime(0);
            }
            break;

          case "FINISH":
            setIsRunning(false);
            const timeTaken = time;
            console.log(
              `Completed: Job ${selectedJobNo}, Service ${selectedService}, Time ${timeTaken}s`
            );
            setStatus("Completed");
            setCurrentTask(null);
            setSelectedJobNo("");
            setSelectedService("");
            setTime(0);
            break;

          default:
            break;
        }
      }
    } catch (error) {
      console.error(`Error while performing ${actionType} job!`, error);
      alert(`Error while performing ${actionType} job.`);
    }
  };

  const handleOpenSwitchModal = () => {
    setIsSwitchModal(true);
  };
  const handleCloseSwitchModal = () => {
    setIsSwitchModal(false);
  };

  const technicianJobMap = useMemo(() => {
    const map = {};
    mechanicList.forEach((item) => {
      if (item.technician && item.JNO) {
        map[item.technician] = item.JNO;
      }
    });
    return map;
  }, [mechanicList]);

  const jobServiceMap = useMemo(() => {
    const map = {};
    mechanicList.forEach((item) => {
      if (item.JNO && item.Remarks) {
        map[item.JNO] = item.Remarks;
      }
    });
    return map;
  }, [mechanicList]);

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

        setTechnicianJobData(data);
        setTechnicianJobNo(jobNos);
        setTechnicianJobNoServiceCode(serviceCodes);
      } else {
        console.error("Error fetching technician job:", response.statusText);
      }
    } catch (error) {
      console.error("Error fetching technician job:", error);
    }
  };


  useEffect(() => {
  if (selectedTechnician) {
    getTechnicianJob(selectedTechnician);
  }
}, [selectedTechnician]);


  return (
    <>
      {/* Header */}
      <div className="flex justify-between items-center px-6 py-4 border-b">
        <h2 className="text-xl font-bold">Choose Action</h2>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="flex flex-col gap-4 h-full">
          {/* Choose Action with Job Number Select and Service */}

          <div className="border border-gray-200 p-4 rounded-md bg-gray-50 mb-4">
            <h3 className="font-semibold text-gray-700 mb-2">Current Task</h3>
            {currentTask ? (
              <div>
                <p>
                  <strong>Job No:</strong> {currentTask.jobNo}
                </p>
                <p>
                  <strong>Service:</strong> {currentTask.service}
                </p>
                <p>
                  <strong>Status:</strong>{" "}
                  <span className="text-blue-600">{status}</span>
                </p>
              </div>
            ) : (
              <p className="text-gray-500">No task currently active.</p>
            )}

            {previousTask && (
              <div className="mt-2 p-3 rounded-md bg-yellow-50 border border-yellow-300">
                <p className="text-sm text-yellow-800 font-medium mb-1">
                  Previous Task (Paused)
                </p>
                <p>
                  <strong>Job No:</strong> {previousTask.jobNo}
                </p>
                <p>
                  <strong>Service:</strong> {previousTask.service}
                </p>
                <p>
                  <strong>Status:</strong> Paused
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <div className="w-full ">
              <label className="block text-sm font-medium text-gray-700">
                Technician
              </label>
              <select
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-teal-500"
                value={selectedTechnician || ""}
                onChange={(e) => {
                  const technician = e.target.value;
                  setSelectedTechnician(technician);
                  // getTechnicianJob(technician);


                  // Assuming services are mapped to job numbers in a state or API
                  // const service =
                  //   jobServices[technician] || "No service allocated";
                  // setSelectedService(service);
                  const jobNum =
                    technicians[technician] || "No service allocated";
                  // setSelectedJobNo(jobNum);
                  setSelectedJobNo("");
                }}
              >
                <option value="">Select Technician</option>
                {/* {technicianList?.map((technician) => ( */}
                {mechanicList?.map((technician) => (
                  <option key={technician?.Uname} value={technician?.Uname}>
                    {technician?.Uname}
                  </option>
                ))}
              </select>
            </div>
            <div className="w-full ">
              <label className="block text-sm font-medium text-gray-700">
                Job Number
              </label>
              <select
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={selectedJobNo || ""}
                disabled={!selectedTechnician}
                onChange={(e) => {
                  setSelectedJobNo(e.target.value);
                  setSelectedService("");
                }}
              >
                <option value="">Select Job No</option>
                {Array.isArray(technicianJobNo) &&
                  [...new Set(technicianJobNo.map((s) => s?.trim()))].map(
                    (jno, index) => (
                      <option key={index} value={jno?.trim()}>
                        {jno?.trim()}
                      </option>
                    )
                  )}
              </select>
            </div>

            <div className="w-full ">
              <label className="block text-sm font-medium text-gray-700">
                Service
              </label>
              <select
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={selectedService || ""}
                onChange={(e) => setSelectedService(e.target.value)}
                disabled={!selectedJobNo}
              >
                <option value="">Select Service</option>
                {Array.isArray(technicianJobData) &&
                  [
                    ...new Set(
                      technicianJobData
                        .filter(
                          (item) => item?.JNO?.trim() === selectedJobNo?.trim()
                        )
                        .map((s) => s?.SERVICECODE?.trim())
                    ),
                  ].map((serv, index) => (
                    <option key={index} value={serv}>
                      {serv}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {/* Comments */}
          <textarea
            className="border rounded-md w-full p-4 flex-grow"
            rows="2"
            placeholder="Any comments?"
            value={comments}
            onChange={(e) => setComments(e.target.value)}
          ></textarea>

          {/* Timer */}
          <div className="bg-blue-50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-blue-500 tracking-widest">
              {formatTime(time)}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-center pt-4">
            {/* <button
              onClick={() => handleActionType("START")}
              className={`font-bold py-2 px-4 rounded-md ${
                !selectedJobNo || isRunning
                  ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                  : "bg-teal-500 hover:bg-teal-600 text-white"
              }`}
              disabled={!selectedJobNo || isRunning}
            >
              {status === "Paused" && currentTask ? "Resume" : "Start"}
            </button> */}

            <button
              onClick={() =>
                status === "Paused" && currentTask
                  ? handleActionType("RESUME")
                  : handleActionType("START")
              }
              className={`font-bold py-2 px-4 rounded-md ${
                !selectedJobNo || isRunning
                  ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                  : "bg-teal-500 hover:bg-teal-600 text-white"
              }`}
              disabled={!selectedJobNo || isRunning}
            >
              {status === "Paused" && currentTask ? "Resume" : "Start"}
            </button>

            <button
              // onClick={handlePause}
              onClick={() => handleActionType("PAUSE")}
              className={`font-bold py-2 px-4 rounded-md ${
                !isRunning
                  ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                  : "bg-orange-400 hover:bg-orange-500 text-white"
              }`}
              disabled={!isRunning}
            >
              Pause
            </button>

            {/* onClick={() =>{
              // handleActionType("PAUSE")
              // handleActionType("SWITCH")
              setIsSwitchModal(true);
            } */}

            <button
              onClick={handleSwitch}
              
              className={`font-bold py-2 px-4 rounded-md ${
                !isRunning
                  ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                  : "bg-yellow-500 hover:bg-yellow-600 text-white"
              }`}
              disabled={!isRunning}
            >
              Switch
            </button>

            <button
              // onClick={handleComplete}
              onClick={() => handleActionType("FINISH")}
              className={`font-bold py-2 px-4 rounded-md ${
                !isRunning
                  ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                  : "bg-blue-500 hover:bg-blue-600 text-white"
              }`}
              disabled={!isRunning}
            >
              Complete
            </button>
          </div>
        </div>
      </div>

      {isSwitchModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <SwitchModal
            setIsSwitchModal={setIsSwitchModal}
            selectedTechnician={selectedTechnician}
            servicesData={technicianJobData}
            onOpen={handleOpenSwitchModal}
            onClose={handleCloseSwitchModal}
            onSwitchConfirm={handleSwitchConfirm}
            // handleActionType("SWITCH_CONFIRM", { vehicle: "Car123", title: "Engine Repair" });
            // onSwitchConfirm={handleActionType("SWITCH_CONFIRM", {
            //   vehicle: "Car123",
            //   title: "Engine Repair",
            // })}
          />
        </div>
      )}
    </>
  );
};

export default MechanicAssignment2;
