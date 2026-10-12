import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { FaPlay, FaPause, FaExchangeAlt, FaCheck } from "react-icons/fa";
import SwitchModal from "../Modals/SwitchModal";
import { BASE_URL, companyCode } from "../databaseName";
import { useLocation } from "react-router-dom";

const MechanicAssignment = () => {
  const location = useLocation();
  const preselectedJob = location.state?.preselectedJob || "";
  const [isSwitchModal, setIsSwitchModal] = useState(false);
  const [comments, setComments] = useState("");
  const [mechanicList, setMechanicList] = useState([]);
  const [technicianJobData, setTechnicianJobData] = useState([]);
  const [technicianJobDataToSwitchModal, setTechnicianJobDataToSwitchModal] =
    useState([]);
  const [selectedTechnician, setSelectedTechnician] = useState("");
  const [selectedJobNo, setSelectedJobNo] = useState(preselectedJob);
  const [selectedService, setSelectedService] = useState("");
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [status, setStatus] = useState("Idle");
  const [currentTask, setCurrentTask] = useState(null);
  const [previousTasks, setPreviousTasks] = useState([]); // Changed to array
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [userName, setUserName] = useState(false);
  const [userType, setUserType] = useState(false);

  useEffect(() => {
    if (technicianJobData.length > 0) {
      // Step 1: filter out the currently selected job/service
      const filteredData = technicianJobData.filter(
        (job) =>
          job.JNO?.trim() !== selectedJobNo?.trim() ||
          job.SERVICECODE?.trim() !== selectedService?.trim()
      );

      // Step 2: remove duplicates by combining jobNo+serviceCode
      const uniqueData = Array.from(
        new Map(
          filteredData.map((job) => [
            `${job.JNO?.trim()}-${job.SERVICECODE?.trim()}`, // unique key
            job,
          ])
        ).values()
      );

      console.log("filteredData (unique):", uniqueData);
      setTechnicianJobDataToSwitchModal(uniqueData);
    }
  }, [technicianJobData, selectedJobNo, selectedService]);

  // Fetch mechanic list on mount
  // useEffect(() => {
  //   fetchMechanicList();
  //   const currentUser = localStorage.getItem("currentUser");
  //   // console.log("Current User:", JSON.parse(currentUser));
  //   const userData = JSON.parse(currentUser);
  //   const userTypeData = userData?.userDataLogin[0]?.accessgrp
  //   setUserType(userTypeData);
  //   console.log("userType:", userType);
  //   const userNameFromLocal= JSON.parse(currentUser)?.userName || "User Name"
  //   setUserName(userNameFromLocal);
  //   if (userTypeData === 'technician'){
  //     setSelectedTechnician(userNameFromLocal)
  //   }

  // }, []);
  useEffect(() => {
  fetchMechanicList();

  const currentUserStr = localStorage.getItem("currentUser");

  if (!currentUserStr) {
    console.warn("No currentUser found in localStorage");
    setUserType(null);     // or whatever default makes sense
    setUserName("User Name");
    return;
  }

  let userData;
  try {
    userData = JSON.parse(currentUserStr);
  } catch (e) {
    console.error("Failed to parse currentUser from localStorage:", e);
    setUserType(null);
    setUserName("User Name");
    return;
  }

  // Safe nested access with optional chaining + nullish coalescing
  const userTypeData = userData?.userDataLogin?.[0]?.accessgrp ?? null;
  setUserType(userTypeData);

  const userNameFromLocal = userData?.userName || "User Name";
  setUserName(userNameFromLocal);

  if (userTypeData === 'technician') {
    setSelectedTechnician(userNameFromLocal);
  }

  // console.log("userType:", userTypeData);

}, []);   

  console.log("userName:", userName);

  // Timer logic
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

  // Fetch mechanic list
  const fetchMechanicList = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(
        `${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=PICK_TECHNICIAN&deptno=HO&SEARCH=NA`
      );
      if (response.status === 200) {
        setMechanicList(response.data);
      } else {
        setError("Failed to fetch mechanic data");
      }
    } catch (error) {
      setError("Error fetching mechanic data");
      console.error("Error fetching mechanic data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch technician jobs
  const getTechnicianJob = async (technician) => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=ASSN_SERVLIST&deptno=HO&JobNo=NA&searchKey=${technician}`
      );
      if (response.status === 200) {
        setTechnicianJobData(response.data);
      } else {
        setError("Failed to fetch technician jobs");
      }
    } catch (error) {
      setError("Error fetching technician jobs");
      console.error("Error fetching technician jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedTechnician) {
      getTechnicianJob(selectedTechnician);
    }
  }, [selectedTechnician]);

  // Format time
  const formatTime = (seconds) => {
    const hrs = String(Math.floor(seconds / 3600)).padStart(2, "0");
    const mins = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    const secs = String(seconds % 60).padStart(2, "0");
    return `${hrs}:${mins}:${secs}`;
  };

  // Format timestamp
  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Handle action type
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
      setError(null);
      const response = await axios.post(
        `${BASE_URL}/api/Assigntechnician/tech-clockinout?CmpCode=${companyCode}`,
        payload,
        { headers: { "Content-Type": "application/json" } }
      );
      console.log(`Job ${actionType} response:`, response.data);

      switch (actionType) {
        case "START":
          setIsRunning(true);
          setStatus("Running");
          if (!currentTask || currentTask.jobNo !== selectedJobNo) {
            setCurrentTask({ jobNo: selectedJobNo, service: selectedService });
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
        // case "SWITCH_CONFIRM":
        //   if (extraData) {
        //     setSelectedJobNo(extraData.JNO || "Manual Entry");
        //     setSelectedService(extraData.SERVICECODE);
        //     setSelectedTechnician(extraData.technician || selectedTechnician);
        //     setCurrentTask({
        //       jobNo: extraData.JNO || "Manual Entry",
        //       service: extraData.SERVICECODE,
        //     });
        //     setStatus("Running");
        //     setIsRunning(true);
        //     setTime(0);
        //   }
        //   break;
        case "COMPLETE":
          setIsRunning(false);
          console.log(
            `Completed: Job ${selectedJobNo}, Service ${selectedService}, Time ${time}s`
          );
          setStatus("Completed");
          setCurrentTask(null);
          setPreviousTasks([]); // Clear all previous tasks on completion
          setSelectedJobNo("");
          setSelectedService("");
          setTime(0);
          break;
        case "RESUME_PREVIOUS":
          if (extraData) {
            setSelectedJobNo(extraData.jobNo);
            setSelectedService(extraData.service);
            setCurrentTask({
              jobNo: extraData.jobNo,
              service: extraData.service,
            });
            setPreviousTasks((prev) =>
              prev.filter(
                (task) =>
                  !(
                    task.jobNo === extraData.jobNo &&
                    task.service === extraData.service
                  )
              )
            );
            setIsRunning(true);
            setStatus("Running");
            setTime(0);
          }
          break;
        default:
          break;
      }
    } catch (error) {
      setError(`Error performing ${actionType} job`);
      console.error(`Error while performing ${actionType} job:`, error);
    }
  };

  // Handle switch
  const handleSwitch = () => {
    setIsRunning(false);
    setStatus("Paused");
    if (currentTask) {
      setPreviousTasks((prev) => {
        // Avoid duplicates
        if (
          prev.some(
            (task) =>
              task.jobNo === currentTask.jobNo &&
              task.service === currentTask.service
          )
        ) {
          return prev;
        }
        return [{ ...currentTask, pausedAt: Date.now() }, ...prev];
      });
    }
    setIsSwitchModal(true);
  };

  // Handle switch confirm
  const handleSwitchConfirm = (newTask) => {
    console.log("New task from switch modal:", newTask);
    handleActionType("SWITCH_CONFIRM", newTask);
    setIsSwitchModal(false);
  };

  // Handle resume previous task
  const handleResumePrevious = (task) => {
    handleActionType("RESUME_PREVIOUS", task);
  };

  // Memoized technician and job maps
  const technicianJobMap = useMemo(() => {
    const map = {};
    mechanicList.forEach((item) => {
      if (item.Uname && item.JNO) {
        map[item.Uname] = item.JNO;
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

  // Custom button component
  const CustomButton = ({ label, icon: Icon, onClick, disabled, bgColor }) => (
    <button
      className={`relative ${bgColor} text-white font-medium text-[17px] px-4 py-[0.35em] pl-5 h-[2.8em] rounded-[0.9em] flex items-center overflow-hidden cursor-pointer shadow-[inset_0_0_1.6em_-0.6em_#36254f] group disabled:opacity-50 disabled:cursor-not-allowed`}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
    >
      <span className="mr-10 flex items-center">
        <Icon className="mr-2" />
        {label}
      </span>
      <div className="absolute right-[0.3em] bg-white h-[2.2em] w-[2.2em] rounded-[0.7em] flex items-center justify-center transition-all duration-300 group-hover:w-[calc(100%-0.6em)] active:scale-95">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          width="24"
          height="24"
          className="w-[1.1em] transition-transform duration-300 text-[#7b52b9] group-hover:translate-x-[0.1em]"
        >
          <path fill="none" d="M0 0h24v24H0z"></path>
          <path
            fill="currentColor"
            d="M16.172 11l-5.364-5.364 1.414-1.414L20 12l-7.778 7.778-1.414-1.414L16.172 13H4v-2z"
          ></path>
        </svg>
      </div>
    </button>
  );

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-gray-200 pb-4">
          <h2 className="text-2xl font-semibold text-gray-800">
            Mechanic Assignment
          </h2>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-md">
            {error}
          </div>
        )}

        {/* Task Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Current Task */}
          <div className="border border-gray-200 p-4 rounded-md bg-gray-50">
            <h3 className="font-semibold text-gray-700 mb-2">Current Task</h3>
            {loading ? (
              <div className="animate-pulse space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            ) : currentTask ? (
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
          </div>

          {/* Previous Tasks */}
          {previousTasks.length > 0 && (
            <div className="border border-yellow-300 p-4 rounded-md bg-yellow-50">
              <h3 className="font-semibold text-yellow-800 mb-2">
                Previously Paused Tasks
              </h3>
              <div className="max-h-48 overflow-y-auto space-y-2">
                {previousTasks.map((task, index) => (
                  <div
                    key={`${task.jobNo}-${task.service}-${index}`}
                    className="p-3 border border-yellow-200 rounded-md bg-yellow-100"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p>
                          <strong>Job No:</strong> {task.jobNo}
                        </p>
                        <p>
                          <strong>Service:</strong> {task.service}
                        </p>
                        <p>
                          <strong>Paused At:</strong>{" "}
                          <span className="text-yellow-600">
                            {formatTimestamp(task.pausedAt)}
                          </span>
                        </p>
                      </div>
                      <CustomButton
                        label="Resume"
                        icon={FaPlay}
                        onClick={() => handleResumePrevious(task)}
                        bgColor="bg-green-500"
                        disabled={isRunning || loading}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Form */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Technician
            </label>
            {userType === "ADMIN" ? (
              <select
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                value={selectedTechnician}
                // value={ userName==='admin' ?  selectedTechnician : userName}
                // value={ userName==='admin' ? userName : selectedTechnician }
                onChange={(e) => {
                  setSelectedTechnician(e.target.value);
                  setSelectedJobNo("");
                  setSelectedService("");
                }}
                disabled={loading}
              >
                <option value="">Select Technician</option>
                {mechanicList?.map((item) => (
                  <option key={item.Uname} value={item.Uname}>
                    {item.Uname}
                  </option>
                ))}
              </select>
            ) : userType === "technician" ? (
              <div className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100">
                {userName}
              </div>
            ) : (
              " "
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Job Number
            </label>
            <select
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              value={selectedJobNo}
              onChange={(e) => {
                setSelectedJobNo(e.target.value);
                setSelectedService("");
              }}
              disabled={!selectedTechnician || loading}
            >
              <option value="">Select Job No</option>
              {[
                ...new Set(technicianJobData.map((job) => job.JNO?.trim())),
              ].map((jno) => (
                <option key={jno} value={jno}>
                  {jno}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Service
            </label>
            <select
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              value={selectedService}
              onChange={(e) => setSelectedService(e.target.value)}
              disabled={!selectedJobNo || loading}
            >
              <option value="">Select Service</option>
              {[
                ...new Set(
                  technicianJobData
                    .filter(
                      (item) => item.JNO?.trim() === selectedJobNo?.trim()
                    )
                    .map((s) => s.SERVICECODE?.trim())
                ),
              ].map((serv) => (
                <option key={serv} value={serv}>
                  {serv}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Comments */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Comments
          </label>
          <textarea
            className="mt-1 w-full p-4 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500"
            rows="3"
            placeholder="Any comments?"
            value={comments}
            onChange={(e) => setComments(e.target.value)}
          />
        </div>

        {/* Timer */}
        <div className="bg-blue-50 rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-blue-600 tracking-widest">
            {formatTime(time)}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <CustomButton
            label={status === "Paused" && currentTask ? "Resume" : "Start"}
            icon={FaPlay}
            onClick={() =>
              handleActionType(
                // status === "Paused" && currentTask ? "RESUME" : "START"
                status === "Paused" && currentTask ? "START" : "START"
              )
            }
            disabled={
              !selectedTechnician ||
              !selectedJobNo ||
              !selectedService ||
              isRunning ||
              loading
            }
            bgColor="bg-teal-500"
          />
          <CustomButton
            label="Pause"
            icon={FaPause}
            onClick={() => handleActionType("PAUSE")}
            disabled={!isRunning || loading}
            bgColor="bg-orange-500"
          />
          <CustomButton
            label="Switch"
            icon={FaExchangeAlt}
            onClick={handleSwitch}
            disabled={!isRunning || loading}
            bgColor="bg-yellow-500"
          />
          <CustomButton
            label="Complete"
            icon={FaCheck}
            onClick={() => handleActionType("COMPLETE")}
            disabled={!isRunning || loading}
            bgColor="bg-blue-500"
          />
        </div>

        {/* Switch Modal */}
        {isSwitchModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full mx-4 max-h-[80vh] flex flex-col animate-in fade-in duration-300">
              <SwitchModal
                setIsSwitchModal={setIsSwitchModal}
                selectedTechnician={selectedTechnician}
                // servicesData={technicianJobData}
                servicesData={technicianJobDataToSwitchModal}
                onClose={() => setIsSwitchModal(false)}
                onSwitchConfirm={handleSwitchConfirm}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MechanicAssignment;
