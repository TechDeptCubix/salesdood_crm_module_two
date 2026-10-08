import React, { useState } from "react";

const TechnicianPerformanceTable = () => {
  const [isLoading, setIsLoading] = useState(false);
  const technicianPerformanceData = [
    {
      name: "Ahmed",
      jobs: 12,
      services: 14,
      completedJobs: 11,
      pausedJobs: 1,
      totalTime: "14h 20m",
      averageJobTime: "1h 12m",
      efficiency: 92,
      status: "Active",
    },
    {
      name: "Bilal",
      jobs: 10,
      services: 13,
      completedJobs: 9,
      pausedJobs: 1,
      totalTime: "12h 45m",
      averageJobTime: "1h 16m",
      efficiency: 89,
      status: "Active",
    },
    {
      name: "Yousuf",
      jobs: 15,
      services: 18,
      completedJobs: 14,
      pausedJobs: 1,
      totalTime: "16h 10m",
      averageJobTime: "1h 05m",
      efficiency: 95,
      status: "Active",
    },
    {
      name: "Rashid",
      jobs: 8,
      services: 10,
      completedJobs: 7,
      pausedJobs: 1,
      totalTime: "9h 30m",
      averageJobTime: "1h 11m",
      efficiency: 84,
      status: "Paused",
    },
    {
      name: "Faisal",
      jobs: 14,
      services: 17,
      completedJobs: 13,
      pausedJobs: 1,
      totalTime: "15h 05m",
      averageJobTime: "1h 04m",
      efficiency: 91,
      status: "Active",
    },
    {
      name: "Imran",
      jobs: 9,
      services: 11,
      completedJobs: 8,
      pausedJobs: 1,
      totalTime: "10h 50m",
      averageJobTime: "1h 12m",
      efficiency: 87,
      status: "Active",
    },
    {
      name: "Khalid",
      jobs: 18,
      services: 22,
      completedJobs: 18,
      pausedJobs: 0,
      totalTime: "19h 15m",
      averageJobTime: "1h 04m",
      efficiency: 97,
      status: "Active",
    },
    {
      name: "Sajid",
      jobs: 7,
      services: 9,
      completedJobs: 6,
      pausedJobs: 1,
      totalTime: "8h 25m",
      averageJobTime: "1h 20m",
      efficiency: 81,
      status: "Paused",
    },
    {
      name: "Hamza",
      jobs: 11,
      services: 13,
      completedJobs: 10,
      pausedJobs: 1,
      totalTime: "11h 40m",
      averageJobTime: "1h 03m",
      efficiency: 88,
      status: "Active",
    },
    {
      name: "Arif",
      jobs: 13,
      services: 16,
      completedJobs: 12,
      pausedJobs: 1,
      totalTime: "14h 05m",
      averageJobTime: "1h 05m",
      efficiency: 90,
      status: "Active",
    },
    {
      name: "Naveed",
      jobs: 6,
      services: 8,
      completedJobs: 5,
      pausedJobs: 1,
      totalTime: "7h 15m",
      averageJobTime: "1h 27m",
      efficiency: 79,
      status: "Paused",
    },
    {
      name: "Salman",
      jobs: 16,
      services: 20,
      completedJobs: 15,
      pausedJobs: 1,
      totalTime: "17h 30m",
      averageJobTime: "1h 09m",
      efficiency: 94,
      status: "Active",
    },
    {
      name: "Farhan",
      jobs: 20,
      services: 24,
      completedJobs: 19,
      pausedJobs: 1,
      totalTime: "21h 10m",
      averageJobTime: "1h 03m",
      efficiency: 98,
      status: "Active",
    },
    {
      name: "Asif",
      jobs: 5,
      services: 7,
      completedJobs: 4,
      pausedJobs: 1,
      totalTime: "6h 20m",
      averageJobTime: "1h 34m",
      efficiency: 75,
      status: "Paused",
    },
    {
      name: "Waseem",
      jobs: 17,
      services: 21,
      completedJobs: 16,
      pausedJobs: 1,
      totalTime: "18h 05m",
      averageJobTime: "1h 04m",
      efficiency: 93,
      status: "Active",
    },
    {
      name: "Zubair",
      jobs: 9,
      services: 12,
      completedJobs: 8,
      pausedJobs: 1,
      totalTime: "10h 15m",
      averageJobTime: "1h 08m",
      efficiency: 86,
      status: "Active",
    },
    {
      name: "Tariq",
      jobs: 14,
      services: 18,
      completedJobs: 13,
      pausedJobs: 1,
      totalTime: "15h 45m",
      averageJobTime: "1h 07m",
      efficiency: 91,
      status: "Active",
    },
    {
      name: "Shahid",
      jobs: 8,
      services: 10,
      completedJobs: 7,
      pausedJobs: 1,
      totalTime: "8h 55m",
      averageJobTime: "1h 18m",
      efficiency: 83,
      status: "Active",
    },
    {
      name: "Majid",
      jobs: 19,
      services: 23,
      completedJobs: 18,
      pausedJobs: 1,
      totalTime: "20h 05m",
      averageJobTime: "1h 03m",
      efficiency: 96,
      status: "Active",
    },
    {
      name: "Noman",
      jobs: 11,
      services: 14,
      completedJobs: 10,
      pausedJobs: 1,
      totalTime: "12h 10m",
      averageJobTime: "1h 06m",
      efficiency: 88,
      status: "Active",
    },
  ];
  return (
    <div>
      <table className="min-w-full bg-white border border-gray-200 text-sm shadow-sm">
        <thead className="bg-gray-100 text-sm sticky top-0 z-20 shadow-sm">
          <tr>
            {[
              "Technician",
              "Jobs",
              "Services",
              "Completed Jobs",
              "Paused Jobs",
              "Total Time",
              "Average Job Time",
              "Efficiency",
              "Status",
            ].map((header) => (
              <th
                key={header}
                className="px-4 py-1 font-semibold text-gray-700 border text-left"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {technicianPerformanceData.length > 0 ? (
            technicianPerformanceData.map((rec, index) => (
              <tr
                key={index}
                className={`hover:bg-blue-50 border ${
                  index % 2 === 0 ? "bg-white" : "bg-gray-50"
                }`}
              >
                <td className="px-4 w-30 py-2 border text-sm text-left">
                  {rec.name}
                </td>
                <td className="px-4 py-2 w-54  border text-sm text-right">
                  {rec.jobs || "-"}
                </td>
                <td className="px-4  w-36  py-2 border text-sm text-right">
                  {rec.services || "-"}
                </td>
                <td className="px-4  w-36  py-2 border text-sm text-right">
                  {rec.completedJobs || "-"}
                </td>
                <td className="px-4  w-36  py-2 border text-sm text-right">
                  {rec.pausedJobs || "-"}
                </td>
                <td className="px-4 py-2 border text-sm text-right">
                  {rec.totalTime}
                </td>
                <td className="px-4 py-2 border text-sm text-right">
                  {rec.averageJobTime}
                </td>
                <td className="px-4 py-2 w-36  border text-sm text-right">
                  {rec.efficiency || "-"}%
                </td>
                <td className={`px-4 py-2 w-36  border text-sm text-center  ${rec.status==='Active' ? 'bg-green-100 text-green-700':'bg-orange-100 text-orange-700'}`}>
                  {rec.status || "-"}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={11} className="text-center py-6 text-gray-500">
                {isLoading ? "Loading Data..." : "No Records Found"}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TechnicianPerformanceTable;
