import React from "react";

const ServicewiseAnalysis = ({services}) => {
    
  return (
    <div>
      <div className="space-y-4">
        {services.map((service) => (
          <div key={service.name}>
            <div className="flex justify-between">
              <span>{service.name}</span>
              <span>{service.totalTime}</span>
            </div>

            <div className="h-3 bg-gray-200 rounded-full">
              <div
                className="h-3 bg-blue-500 rounded-full"
                style={{ width: `${service.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ServicewiseAnalysis;
