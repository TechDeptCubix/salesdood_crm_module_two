import React from "react";
import PartsOpenJobCard from "./PartsOpenjobCard";

const PartsIssueDashboard = () => {
  return (
    <div>
      <h2 className="pt-4 pl-4  text-2xl font-bold text-gray-600">
        Parts Issue Dashboard
      </h2>
      <div>
        <PartsOpenJobCard />
      </div>
    </div>
  );
};

export default PartsIssueDashboard;
