import React, { useEffect, useState } from "react";
import "./Accessories.css";
import { BiArrowToLeft } from "react-icons/bi";
import { TiTick } from "react-icons/ti";
import { BsArrowRight } from "react-icons/bs";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addAccessories } from "../../../../Redux/accessories";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";

import valuables from "../../../../../assets/ACCValuables.png";
import remote from "../../../../../assets/carRemote.png";
import key from "../../../../../assets/carKey.png";
import stereo from "../../../../../assets/stereo.png";
import toolkit from "../../../../../assets/carToolkit.png";
import jack from "../../../../../assets/jack.png";
import mudflap from "../../../../../assets/mudFlap.png";
import notes from "../../../../../assets/notes.png";
import wheel from "../../../../../assets/wheel.png";
import wheelCap from "../../../../../assets/wheelCap.png";
import battery from "../../../../../assets/battery.png";
import axios from "axios";
import { BASE_URL, companyCode } from "../../../../databaseName";

const ACCESSORY_ITEMS = [
  { name: "Remote", image: remote },
  { name: "Key", image: key },
  { name: "Stereo", image: stereo },
  { name: "Toolkit", image: toolkit },
  { name: "Jack", image: jack },
  { name: "Mudflap", image: mudflap },
  { name: "Notes", image: notes },
  { name: "Wheel", image: wheel },
  { name: "Wheel Cap", image: wheelCap },
  { name: "Battery", image: battery },
];

const EditAccessories = ({ jno }) => {
  const { accessoryArray } = useSelector((state) => state.addAccessories);
  const [showValOverlay, setShowValOverlay] = useState(false);
  const [showFuelImg, setshowFuelImg] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [odometerValue, setOdometerValue] = useState("00000");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [accessoriesData, setAccessoriesData] = useState([]);

  const [openSuccess, setOpenSuccess] = useState(false);
  const [openError, setOpenError] = useState(false);
  const [openInfo, setOpenInfo] = useState(false);
  const [openInfoMessage, setOpenInfoMessage] = useState("");
  const [openErrorMessage, setOpenErrorMessage] = useState("");
  const [openSuccessMessage, setOpenSuccessMessage] = useState("");

  const handleCloseSuccess = (event, reason) => {
    if (reason === "clickaway") return;
    setOpenSuccess(false);
  };

  const handleCloseError = (event, reason) => {
    if (reason === "clickaway") return;
    setOpenError(false);
  };

  const handleCloseInfo = (event, reason) => {
    if (reason === "clickaway") return;
    setOpenInfo(false);
  };

  const handleGoClick = () => {
    handleSubmit();
  };

  const handleGoBack = () => {
    navigate("/dashboard");
  };

  // useEffect(() => {
  //   fetchEditAccessoriesData();
  // }, []);

  // const fetchEditAccessoriesData = async () => {
  //   try {
  //     const response = await axios.get(
  //       `${BASE_URL}/${companyCode}/THINGS_CHECKLIST?deptno=HO&JobNo=${jno}`
  //     );
  //     const data = response.data;
  //     const job = data?.jobs[0];
  //     setAccessoriesData(job);
  //     setShowValOverlay(job?.showValOverlay === "true");
  //     setshowFuelImg(job.showFuelImg === "true");
  //     setSelectedItems(job?.selItems?.map((item) => item.selitem) || []);
  //     setOdometerValue(job.odometer);
  //     setOpenSuccessMessage("Accessories data loaded successfully");
  //   } catch (error) {
  //     console.log("error:", error);
  //     setOpenInfo(true);
  //     setOpenInfoMessage("Accessories data not selected");
  //   }
  // };

  const handleSubmit = async () => {
    dispatch(addAccessories({ selectedItems, odometerValue }));

    try {
      const payload = {
        jno: jno,
        deptno: "HO",
        odometer: odometerValue,
        showValOverlay: showValOverlay + "",
        showFuelImg: showFuelImg + "",
        selItems: selectedItems.map((item) => ({ selitem: item })),
      };

      const response = await axios.post(
        `${BASE_URL}/inspect-car?CmpCode=${companyCode}`,
        payload,
        { headers: { "Content-Type": "application/json" } }
      );
      const data = response.data;
      console.log("data:", data);
      setOpenSuccess(true);
      setOpenSuccessMessage("Accessories Checklist Edited Successfully");
      setTimeout(() => {
        onBackClick();
      }, 1000);
    } catch (error) {
      console.log("error:", error);
      setOpenError(true);
      setOpenErrorMessage("Error while editing Accessories Checklist");
    }
    setSelectedItems([]);
    setOdometerValue("00000");
    setShowValOverlay(false);
    setshowFuelImg(false);
  };

  const handleValOverlayClick = () => {
    setShowValOverlay(!showValOverlay);
    handleItemClick("All Removed");
  };

  const handleItemClick = (item) => {
    setSelectedItems((prevSelected) => {
      const isSelected = prevSelected.includes(item);
      return isSelected
        ? prevSelected.filter((i) => i !== item)
        : [...prevSelected, item];
    });
  };

  const isItemSelected = (item) => selectedItems.includes(item);

  useEffect(() => {
    setSelectedItems(accessoryArray);
  }, [accessoryArray]);

  const onBackClick = () => {
    // navigate(`/open-jobcard-detail/${jno}/choose-inspection`);
    // navigate('dashboard')
    navigate(`/open-jobcard-detail/${jno}/choose-inspection/edit-external-inspection`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-slate-700">
          Accessories Checklist
        </h2>
        {/* <button
          onClick={onBackClick}
          className="flex items-center justify-center border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 px-3 py-1.5 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md active:scale-95 group text-xs font-semibold"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 mr-1 group-hover:-translate-x-0.5 transition-transform duration-200"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          <span className="font-medium tracking-wide">Back</span>
        </button> */}
      </div>

      {/* Accessories Grid */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
        <p className="text-[11px] font-semibold text-slate-500 mb-4">
          Select items present in the vehicle
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {/* Valuables */}
          <div
            className={`relative rounded-xl border overflow-hidden cursor-pointer transition-all ${
              showValOverlay
                ? "border-indigo-400 ring-2 ring-indigo-200"
                : "border-slate-200 hover:border-slate-300"
            }`}
            onClick={handleValOverlayClick}
          >
            <div className="bg-white p-3 flex items-center justify-center h-20">
              <img
                src={valuables}
                alt="Valuables"
                className="max-h-full object-contain"
              />
            </div>
            <div className="bg-slate-700 text-white text-center py-1.5 text-[11px] font-semibold">
              All Valuables Removed
            </div>
            {showValOverlay && (
              <div className="absolute inset-0 bg-indigo-500/40 flex items-center justify-center">
                <TiTick className="text-white text-3xl" />
              </div>
            )}
          </div>

          {ACCESSORY_ITEMS.map((item) => (
            <div
              key={item.name}
              className={`relative rounded-xl border overflow-hidden cursor-pointer transition-all ${
                isItemSelected(item.name)
                  ? "border-indigo-400 ring-2 ring-indigo-200"
                  : "border-slate-200 hover:border-slate-300"
              }`}
              onClick={() => handleItemClick(item.name)}
            >
              <div className="bg-white p-3 flex items-center justify-center h-20">
                <img
                  src={item.image}
                  alt={item.name}
                  className="max-h-full object-contain"
                />
              </div>
              <div className="bg-slate-700 text-white text-center py-1.5 text-[11px] font-semibold">
                {item.name}
              </div>
              {isItemSelected(item.name) && (
                <div className="absolute inset-0 bg-indigo-500/40 flex items-center justify-center">
                  <TiTick className="text-white text-3xl" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Action Button */}
      <div className="flex justify-center pt-2">
        <button
          className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg shadow-md hover:shadow-indigo-500/20 transition-all flex items-center gap-2"
          onClick={handleGoClick}
        >
          Update Accessories list
          <BsArrowRight />
        </button>
      </div>

      <Snackbar
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        open={openSuccess}
        autoHideDuration={1000}
        onClose={handleCloseSuccess}
      >
        <Alert
          onClose={handleCloseSuccess}
          severity="success"
          variant="filled"
          sx={{ width: "100%" }}
        >
          {openSuccessMessage}
        </Alert>
      </Snackbar>

      <Snackbar
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        open={openError}
        autoHideDuration={6000}
        onClose={handleCloseError}
      >
        <Alert
          onClose={handleCloseError}
          severity="error"
          variant="filled"
          sx={{ width: "100%" }}
        >
          {openErrorMessage}
        </Alert>
      </Snackbar>

      <Snackbar
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        open={openInfo}
        autoHideDuration={6000}
        onClose={handleCloseInfo}
      >
        <Alert
          onClose={handleCloseInfo}
          severity="info"
          variant="filled"
          sx={{ width: "100%" }}
        >
          {openInfoMessage}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default EditAccessories;
