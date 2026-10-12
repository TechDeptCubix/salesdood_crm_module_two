import React from "react";
import {
  FaCalendarAlt,
  FaCarSide,
  FaClipboardCheck,
  FaCheckCircle,
  FaTimesCircle,
  FaArrowUp,
} from "react-icons/fa";

const TestDriveDashboard = () => {
  const stats = [
    {
      title: "Scheduled",
      count: 12,
      color: "bg-blue-500",
      light: "bg-blue-50",
      text: "text-blue-600",
      icon: FaCalendarAlt,
    },
    {
      title: "In Progress",
      count: 8,
      color: "bg-amber-500",
      light: "bg-amber-50",
      text: "text-amber-600",
      icon: FaCarSide,
    },
    {
      title: "Awaiting Review",
      count: 5,
      color: "bg-purple-500",
      light: "bg-purple-50",
      text: "text-purple-600",
      icon: FaClipboardCheck,
    },
    {
      title: "Passed",
      count: 42,
      color: "bg-green-500",
      light: "bg-green-50",
      text: "text-green-600",
      icon: FaCheckCircle,
    },
    {
      title: "Failed",
      count: 6,
      color: "bg-red-500",
      light: "bg-red-50",
      text: "text-red-600",
      icon: FaTimesCircle,
    },
  ];

  const recentDrives = [
    {
      id: "TD-1001",
      vehicle: "Toyota Land Cruiser",
      plate: "DXB-45871",
      driver: "Ahmed",
      status: "In Progress",
      duration: "00:15:22",
    },
    {
      id: "TD-1002",
      vehicle: "Nissan Patrol",
      plate: "DXB-12234",
      driver: "Faisal",
      status: "Passed",
      duration: "00:24:10",
    },
    {
      id: "TD-1003",
      vehicle: "BMW X5",
      plate: "DXB-55667",
      driver: "Yousuf",
      status: "Awaiting Review",
      duration: "00:18:45",
    },
    {
      id: "TD-1004",
      vehicle: "Mercedes GLC",
      plate: "DXB-77889",
      driver: "Ali",
      status: "Failed",
      duration: "00:12:33",
    },
  ];

  const total =
    stats.reduce((sum, item) => sum + item.count, 0);

  const getStatusStyle = (status) => {
    switch (status) {
      case "Passed":
        return "bg-green-100 text-green-700";
      case "Failed":
        return "bg-red-100 text-red-700";
      case "In Progress":
        return "bg-amber-100 text-amber-700";
      case "Awaiting Review":
        return "bg-purple-100 text-purple-700";
      default:
        return "bg-blue-100 text-blue-700";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      {/* Header */}
      <div className="mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Test Drive Dashboard
          </h1>

          <p className="text-slate-500 mt-1">
            Monitor all test drive activities in real time
          </p>
        </div>

        <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-medium">
          + Schedule Test Drive
        </button>
      </div>

      {/* Overview */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-sm">
              Total Test Drives
            </p>

            <h2 className="text-4xl font-bold text-slate-800 mt-2">
              {total}
            </h2>
          </div>

          <div className="flex items-center gap-2 text-green-600 font-medium">
            <FaArrowUp />
            12% This Week
          </div>
        </div>

        <div className="mt-5">
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden flex">
            <div className="bg-blue-500 w-[17%]" />
            <div className="bg-amber-500 w-[12%]" />
            <div className="bg-purple-500 w-[8%]" />
            <div className="bg-green-500 w-[54%]" />
            <div className="bg-red-500 w-[9%]" />
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-5 mb-8">
        {stats.map((item, index) => {
          const Icon = item.icon;

          return (
            <div
              key={index}
              className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-lg transition-all duration-300"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-500 text-sm">
                    {item.title}
                  </p>

                  <h3 className="text-3xl font-bold mt-2 text-slate-800">
                    {item.count}
                  </h3>
                </div>

                <div
                  className={`${item.light} p-3 rounded-xl`}
                >
                  <Icon
                    className={`${item.text}`}
                    size={22}
                  />
                </div>
              </div>

              <div className="mt-5">
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`${item.color} h-full rounded-full`}
                    style={{
                      width: `${Math.min(
                        (item.count / total) * 100,
                        100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Test Drives */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200">
          <h2 className="font-semibold text-lg text-slate-800">
            Recent Test Drives
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 text-left">
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Test Drive ID
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Vehicle
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Plate
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Driver
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Duration
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              {recentDrives.map((drive) => (
                <tr
                  key={drive.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-6 py-4 font-medium text-slate-700">
                    {drive.id}
                  </td>

                  <td className="px-6 py-4">
                    {drive.vehicle}
                  </td>

                  <td className="px-6 py-4">
                    {drive.plate}
                  </td>

                  <td className="px-6 py-4">
                    {drive.driver}
                  </td>

                  <td className="px-6 py-4">
                    {drive.duration}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(
                        drive.status
                      )}`}
                    >
                      {drive.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TestDriveDashboard;