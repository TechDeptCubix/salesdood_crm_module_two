import React from "react";
import { FaArrowLeft } from "react-icons/fa";

import { useNavigate, useParams } from "react-router-dom";

const JobCardSection = () => {
  const { StatusId } = useParams();
  const jobNo = StatusId;
  const navigate = useNavigate();
  const onHomeClick = () => {
    navigate(`/view-status/${jobNo}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-t from-blue-500 to-gray-900  flex flex-col">
      {/* Header */}
      <div className="flex items-center px-4 py-4 text-white">
        <button onClick={onHomeClick} className="mr-4">
          <FaArrowLeft size={20} />
        </button>
        <h1 className="text-lg sm:text-xl font-semibold">Job Card</h1>
      </div>
    </div>
  );
};

export default JobCardSection;
