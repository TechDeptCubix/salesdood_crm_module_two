import React from "react";

const TechnicianUtilizationPanel = () => {
    const technicianUtilizationData = [
  {
    technician: "Ahmed",
    currentJob: "JC-25001",
    service: "Brake Service",
    status: "Running",
    utilization: 95,
  },
  {
    technician: "Bilal",
    currentJob: "JC-25002",
    service: "Engine Diagnostics",
    status: "Running",
    utilization: 88,
  },
  {
    technician: "Yousuf",
    currentJob: "JC-25003",
    service: "AC Repair",
    status: "Paused",
    utilization: 65,
  },
  {
    technician: "Rashid",
    currentJob: null,
    service: null,
    status: "Idle",
    utilization: 0,
  },
  {
    technician: "Faisal",
    currentJob: "JC-25005",
    service: "Suspension Check",
    status: "Running",
    utilization: 92,
  },
  {
    technician: "Imran",
    currentJob: null,
    service: null,
    status: "Idle",
    utilization: 0,
  },
  {
    technician: "Khalid",
    currentJob: "JC-25007",
    service: "Major Service",
    status: "Running",
    utilization: 98,
  },
  {
    technician: "Sajid",
    currentJob: "JC-25008",
    service: "Battery Replacement",
    status: "Running",
    utilization: 76,
  },
];
  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {technicianUtilizationData.map((tech) => (
          <div
            key={tech.technician}
            className="bg-white rounded-2xl shadow-sm border p-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-semibold">{tech.technician}</h3>

              <span
                className={`px-2 py-1 text-xs rounded-full ${
                  tech.status === "Running"
                    ? "bg-green-100 text-green-700"
                    : tech.status === "Paused"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-gray-100 text-gray-600"
                }`}
              >
                {tech.status}
              </span>
            </div>

            <p className="text-sm text-gray-500 mt-2">
              {tech.currentJob || "No Active Job"}
            </p>

            <p className="text-sm text-gray-700">
              {tech.service || "Available"}
            </p>

            <div className="mt-3">
              <div className="flex justify-between text-xs mb-1">
                <span>Utilization</span>
                <span>{tech.utilization}%</span>
              </div>

              <div className="h-2 bg-gray-200 rounded-full">
                <div
                  className="h-2 rounded-full bg-blue-500"
                  style={{ width: `${tech.utilization}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TechnicianUtilizationPanel;
