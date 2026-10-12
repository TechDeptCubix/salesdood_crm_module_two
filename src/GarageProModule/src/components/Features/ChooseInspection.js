import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import ServiceLogo from "../../assets/car-service-logo.webp";
import { CheckCircle } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { inspections } from "../Data/DummyData";
import { useTheme } from "@emotion/react";
import { useMediaQuery } from "@mui/material";
import { BASE_URL, companyCode } from "../databaseName";

import axios from "axios";

const ChooseInspection = () => {
  const handleInspectionSelect = (route) => {
    navigate(route);
  };

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const { jno } = useParams();

  const [jobData, setJobData] = useState(null);

  const jobStatus = jobData?.STATUS;
  console.log("jobStatus", jobStatus);
  const navigate = useNavigate();
  const onBackClick = () => {
    // let path = "";

    // switch (jobStatus) {
    //   case "NEW":
    //     path = "open-jobcard-detail";
    //     break;

    //   case "In Progress":
    //     path = "wip-jobcard-detail";
    //     break;

    //   case "Ready":
    //     path = "vehicle-ready-detail";
    //     break;
    // }

    // navigate(`/${path}/${jno}`);
    navigate(`/estimationDashboard`);
  };

  useEffect(() => {
    fetchJobData();
  }, []);

  const fetchJobData = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}/EDIT_CALL_EST?deptno=HO&JobNo=${jno}`
        
      );

      const data = response.data;
      console.log("Raw API response in Choose Inspection:", data.jobs[0]);
      // console.log("externalinsp API response:", data.jobs[0]?.externalinsp);
      // setExternalInspectionCode(data.jobs[0]?.externalinsp);
      // setPurchaseDate(data.jobs[0]?.Purchase_Date)
      // setInsuranceExpiryDate(data.jobs[0]?.InsuranceExpiryDate)

      if (data.jobs && data.jobs[0]) {
        setJobData(data.jobs[0]);
      }
    } catch (error) {
      console.error("Error fetching job card in edit data:", error);
    }
  };

  return (
    // <div className="bg-black bg-opacity-50 fixed inset-0 z-50 flex justify-center items-center px-4 py-6 overflow-y-auto">
    <Box className="bg-gray-100 text-gray-700 rounded-lg shadow-lg w-full p-4 sm:p-6 h-screen">
      {/* Header */}

      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col justify-center items-start">
          <button
            onClick={onBackClick}
            className={`
    flex items-center justify-center ml-2 mb-6
    border border-gray-200 dark:border-gray-600
    bg-white dark:bg-gray-800
    text-gray-700 dark:text-gray-200
    hover:bg-gray-50 dark:hover:bg-gray-700
    px-3 py-1.5 rounded-lg
    transition-all duration-200 ease-in-out
    shadow-sm hover:shadow-md
    active:scale-95
    group
    ${isMobile ? "text-sm" : "text-base"}
  `}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-1.5 group-hover:-translate-x-0.5 transition-transform duration-200"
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
            {!isMobile && (
              <span className="font-medium tracking-wide">Back</span>
            )}
          </button>

          <h2 className="text-xl sm:text-2xl font-semibold pl-2">
            Choose Inspection
          </h2>
        </div>

        <div className="flex justify-center items-center">
          <img
            src={ServiceLogo}
            alt="Service Logo"
            className="w-32 sm:w-44 h-auto object-contain"
          />
        </div>
      </div>

      {/* Inspection Options */}
      <div className="mt-5 space-y-4 px-2 sm:px-4">
        {inspections.map((item, index) => (
          <div
            key={index}
            className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-4 rounded-md shadow-sm"
          >
            <div className="flex items-center space-x-2 mb-2 sm:mb-0">
              <CheckCircle className="text-green-500" size={20} />
              <span className="text-sm sm:text-base font-medium">
                {item.name}
              </span>
            </div>
            <button
              onClick={() => handleInspectionSelect(item.route)}
              className="bg-teal-500 hover:bg-teal-600 text-white font-semibold text-sm px-4 py-2 rounded w-full sm:w-auto"
            >
              SELECT AND CONTINUE
            </button>
          </div>
        ))}
      </div>
    </Box>
    // </div>
  );
};

export default ChooseInspection;
