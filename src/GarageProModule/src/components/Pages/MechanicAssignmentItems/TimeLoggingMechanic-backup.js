import React, { useEffect, useRef, useState } from "react";
import SwitchModal from "../../Modals/SwitchModal";
import axios from "axios";
import { BASE_URL, companyCode } from "../../databaseName";

const TimeLoggingMechanicBackup = ({ open, setOpen, data }) => {
  const { JNO, MatCode, technician } = data;
  const [selectedOption, setSelectedOption] = useState("");
  const [comments, setComments] = useState("");
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isSwitch, setIsSwitch] = useState(false);
  const [comboBoxData, setComboBoxData] = useState([]);
  const [isSwitchModal, setIsSwitchModal] = useState(false);
  const [showComboBox, setShowComboBox] = useState(false);
  const [disableFinish, setDisableFinish] = useState(true);
  const [tab, setTab] = useState("CLOCKS");
  // const [inOut, setInOut] = useState("IN");

  const timerRef = useRef(null);
  useEffect(() => {
    console.log("Time Logging Mechanic Data:", data);
    fetchComboBoxData();
  }, []);

  const fetchComboBoxData = async () => {
    try {
      const response = await axios(
        `${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=SERV_TECHSTATUS&deptno=NA&SEARCH=NA`
      );
      const data = await response.data;
      console.log("Combo Box Data:", data);
      setComboBoxData(data);
    } catch (error) {
      console.error("Error fetching combo box data:", error);
    }
  };

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTime((prevTime) => prevTime + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  const formatTime = (seconds) => {
    const hrs = String(Math.floor(seconds / 3600)).padStart(2, "0");
    const mins = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    const secs = String(seconds % 60).padStart(2, "0");
    return `${hrs} : ${mins} : ${secs}`;
  };

  const handleStart = () => {
    setIsRunning(true);
    setIsSwitch(true);
    setShowComboBox(true);
    handleStartSubmit();
    // setInOut("OUT");
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleFinish = () => {
    setIsRunning(false);
    setTime(0);
    handleSubmit();
    setSelectedOption("");
    setComments("");
    setIsSwitch(false);
    setShowComboBox(false);
  };

  const handleStartSubmit = async () => {
    const payload = {
      jno: JNO,
      serviceCode: MatCode,
      deptno: "HO",
      technicians: technician,
      inout: "IN",
      // inout: inOut,
      remarks: "",
    };
    console.log("Submitted Data:", payload);

    try {
      const response = await axios.post(
        `${BASE_URL}/tech-clockinout?CmpCode=${companyCode}`,
        payload,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      console.log("Response:", response.data);
    } catch (error) {
      console.error("Error submitting data:", error);
    }
  };

  const handleSubmit = async () => {
    const payload = {
      jno: JNO,
      serviceCode: MatCode,
      deptno: "HO",
      technicians: technician,
      inout: "Out",
      // inout: inOut,
      remarks: selectedOption,
    };
    console.log("Submitted Data:", payload);

    try {
      const response = await axios.post(
        `${BASE_URL}/tech-clockinout?CmpCode=${companyCode}`,
        payload,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      console.log("Response:", response.data);
    } catch (error) {
      console.error("Error submitting data:", error);
    }
  };

  const handleClose = () => {
    if (isRunning) {
      handlePause();
    }
    setOpen(false);
  };

  const onRemarksChange = (e) => {
    const selectedValue = e.target.value;
    setSelectedOption(selectedValue);
    // console.log("Selected Value:", selectedValue);
    setDisableFinish(false);
  };

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl h-[80vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b">
              <h2 className="text-xl font-bold">Mechanic Time Logging</h2>
              <button
                className="text-gray-500 hover:text-gray-700"
                onClick={handleClose}
              >
                ✖
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b">
              <button
                onClick={() => setTab("CLOCKS")}
                className={`flex-1 py-3 font-semibold ${
                  tab === "CLOCKS"
                    ? "border-b-2 border-teal-500 text-teal-600"
                    : "text-gray-500"
                }`}
              >
                CLOCKS
              </button>
              <button
                onClick={() => setTab("HISTORY")}
                className={`flex-1 py-3 font-semibold ${
                  tab === "HISTORY"
                    ? "border-b-2 border-teal-500 text-teal-600"
                    : "text-gray-500"
                }`}
              >
                HISTORY
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {tab === "CLOCKS" ? (
                <div className="flex flex-col gap-4 h-full">
                  {/* Timer */}
                  <div className="bg-green-50 rounded-lg p-6 text-center">
                    <div className="text-4xl font-bold text-emerald-700 tracking-widest">
                      {formatTime(time)}
                    </div>
                  </div>

                  {/* Dropdown and Buttons */}
                  <div className="flex flex-col sm:flex-row gap-4 items-center">
                    {showComboBox && (
                      <select
                        className="border rounded-md mx-auto px-4 py-2 w-full sm:w-72"
                        value={selectedOption}
                        onChange={(e) => onRemarksChange(e)}
                      >
                        {comboBoxData.map((item, index) => (
                          <option key={index}>{item.status}</option>
                        ))}
                      </select>
                    )}

                    {isSwitch && (
                      <button
                        onClick={() => setIsSwitchModal(true)}
                        className="bg-teal-500 hover:bg-teal-600 mx-auto text-white font-semibold px-4 py-2 rounded-md w-full sm:w-auto"
                      >
                        SWITCH
                      </button>
                    )}

                    <button
                      onClick={() => setIsRunning(false)}
                      className="border border-gray-400 mx-auto hover:bg-gray-100 text-gray-700 font-semibold px-4 py-2 rounded-md w-full sm:w-auto"
                    >
                      + NOTES
                    </button>
                  </div>

                  {/* Comments */}
                  <textarea
                    className="border rounded-md w-full p-4 flex-grow"
                    rows="4"
                    placeholder="Any comments?"
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                  ></textarea>

                  {/* Action Buttons */}
                  <div className="flex gap-4 justify-center pt-4">
                    {!isRunning ? (
                      <button
                        onClick={handleStart}
                        className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-6 rounded-md"
                      >
                        START
                      </button>
                    ) : (
                      <button
                        onClick={handleFinish}
                        disabled={disableFinish}
                        className={`border border-red-500 text-red-500 hover:bg-red-50 font-bold py-2 px-6 rounded-md
                          ${
                            disableFinish
                              ? "opacity-50 cursor-not-allowed bg-gray-200 hover:bg-gray-100 "
                              : "cursor-pointer"
                          }`}
                      >
                        {/* FINISH */}
                        STOP
                      </button>
                      // <button
                      //   onClick={handlePause}
                      //   className="bg-orange-400 hover:bg-orange-500 text-white font-bold py-2 px-6 rounded-md"
                      // >
                      //   PAUSE
                      // </button>
                    )}

                    {/* <button
                        onClick={handleFinish}
                        className="border border-red-500 text-red-500 hover:bg-red-50 font-bold py-2 px-6 rounded-md"
                      >
                        FINISH
                      </button> */}
                  </div>
                </div>
              ) : (
                <div>
                  <h3 className="text-lg font-bold mb-4">Time Log History</h3>
                  <div className="bg-gray-100 rounded-lg p-4 h-60 overflow-auto">
                    <p className="text-gray-500">
                      No history records available
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Switch Modal */}
      {isSwitchModal && (
        <SwitchModal
          open={isSwitchModal}
          onClose={() => setIsSwitchModal(false)}
        />
      )}
    </>
  );
};

export default TimeLoggingMechanicBackup;
