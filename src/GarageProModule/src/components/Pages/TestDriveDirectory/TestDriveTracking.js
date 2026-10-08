import React, { useState } from "react";
import dayjs from "dayjs";
import { FaCar, FaPlus, FaPlay, FaCheckCircle, FaClock } from "react-icons/fa";

export default function TestDriveTracking() {
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    jobCard: "",
    vehicle: "",
    vehicleNumber: "",
    driver: "",
    purpose: "",
  });

  const [testDrives, setTestDrives] = useState([
    {
      id: 1,
      jobCard: "JC-1001",
      vehicle: "Toyota Land Cruiser",
      vehicleNumber: "SHJ-O-567432",
      driver: "Ahmed",
      purpose: "Brake Inspection",
      outTime: "2026-06-03T09:00:00",
      inTime: null,
      duration: null,
      status: "Out",
    },
  ]);

  const scheduleTestDrive = () => {
    if (
      !formData.jobCard ||
      !formData.vehicle ||
      !formData.vehicleNumber ||
      !formData.driver
    )
      return;

    const newDrive = {
      id: Date.now(),
      ...formData,
      outTime: null,
      inTime: null,
      duration: null,
      status: "Scheduled",
    };

    setTestDrives([newDrive, ...testDrives]);

    setFormData({
      jobCard: "",
      vehicle: "",
      vehicleNumber: "",
      driver: "",
      purpose: "",
    });

    setShowModal(false);
  };

  const startDrive = (id) => {
    setTestDrives((prev) =>
      prev.map((drive) =>
        drive.id === id
          ? {
              ...drive,
              outTime: new Date().toISOString(),
              status: "Out",
            }
          : drive,
      ),
    );
  };

  const returnVehicle = (id) => {
    setTestDrives((prev) =>
      prev.map((drive) => {
        if (drive.id !== id) return drive;

        const inTime = new Date().toISOString();

        const duration = dayjs(inTime).diff(dayjs(drive.outTime), "minute");

        return {
          ...drive,
          inTime,
          duration,
          status: "Returned",
        };
      }),
    );
  };

  const scheduledCount = testDrives.filter(
    (x) => x.status === "Scheduled",
  ).length;

  const outCount = testDrives.filter((x) => x.status === "Out").length;

  const returnedCount = testDrives.filter(
    (x) => x.status === "Returned",
  ).length;


  const statusColor = (status) => {
    switch (status) {
      case "Scheduled":
        return "bg-blue-100 text-blue-700 border border-blue-200";

      case "Out":
        return "bg-amber-100 text-amber-700 border border-amber-200";

      case "Returned":
        return "bg-green-100 text-green-700 border border-green-200";

      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const [selectedDate, setSelectedDate] = useState(
  dayjs().format("YYYY-MM-DD")
);

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
  <div>
    <h1 className="text-2xl font-semibold text-slate-900">
      Test Drive Tracking
    </h1>
    <p className="mt-1 text-sm text-slate-500">
      Manage scheduled test drives and track vehicle movement.
    </p>
  </div>

  <button
    onClick={() => setShowModal(true)}
    className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
  >
    <FaPlus size={12} />
    Schedule Test Drive
  </button>
</div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-5 mb-8">
        <StatCard
          title="Scheduled"
          count={scheduledCount}
          icon={<FaClock size={24} />}
          bg="bg-blue-50"
          border="border-blue-200"
          text="text-blue-600"
        />

        <StatCard
          title="Vehicles Out"
          count={outCount}
          icon={<FaCar size={24} />}
          bg="bg-amber-50"
          border="border-amber-200"
          text="text-amber-600"
        />

        <StatCard
          title="Returned"
          count={returnedCount}
          icon={<FaCheckCircle size={24} />}
          bg="bg-green-50"
          border="border-green-200"
          text="text-green-600"
        />
      </div>

      <div className=" mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <input
            placeholder="Search vehicle, driver, job card..."
            className="flex-1 h-12 px-4 rounded-xl border border-slate-200"
          />

          <select className="h-12 px-4 rounded-xl border border-slate-200">
            <option>All Status</option>
            <option>Scheduled</option>
            <option>Out</option>
            <option>Returned</option>
          </select>

         <input
  type="date"
  value={selectedDate}
  onChange={(e) => setSelectedDate(e.target.value)}
  className="h-12 px-4 rounded-xl border border-slate-200"
/>
        </div>
      </div>

      {/* <div className="grid md:grid-cols-3 gap-4 mb-6">
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4">
          <p className="text-green-600 text-sm font-medium">
            Last Returned Vehicle
          </p>
          <h3 className="font-bold text-lg mt-1">Toyota Land Cruiser</h3>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
          <p className="text-amber-600 text-sm font-medium">Currently Out</p>
          <h3 className="font-bold text-lg mt-1">{outCount} Vehicles</h3>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
          <p className="text-blue-600 text-sm font-medium">
            Today's Test Drives
          </p>
          <h3 className="font-bold text-lg mt-1">{testDrives.length}</h3>
        </div>
      </div> */}

      {/* Table */}
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="font-semibold text-xl">Active Test Drives</h2>
              <p className="text-sm text-slate-500">
                Vehicle movement tracking
              </p>
            </div>

            <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
              {testDrives.length} Records
            </span>
          </div>
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
       

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="p-4 font-semibold text-left">Job Card</th>
                <th className="p-4 font-semibold text-left">Vehicle</th>
                <th className="p-4 font-semibold text-left">Vehicle No</th>
                <th className="p-4 font-semibold text-left">Driver</th>
                <th className="p-4 font-semibold text-left">Purpose</th>
                <th className="p-4 font-semibold text-left">Out Time</th>
                <th className="p-4 font-semibold text-left">In Time</th>
                <th className="p-4 font-semibold text-left">Duration</th>
                <th className="p-4 font-semibold text-left">Status</th>
                <th className="p-4 font-semibold text-center">Action</th>
              </tr>
            </thead>

            <tbody>
              {testDrives.map((drive) => (
                <tr key={drive.id} className="border-t hover:bg-slate-50">
                  <td className="p-4 font-thin text-sm">{drive.jobCard}</td>
                  <td className="p-4 font-thin text-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                        <FaCar className="text-blue-600" />
                      </div>

                      <div>
                        <div className="font-semibold">{drive.vehicle}</div>

                        <div className="text-xs text-slate-500">
                          {drive.vehicleNumber}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-thin text-sm">{drive.vehicleNumber}</td>
                  <td className="p-4 font-thin text-sm">{drive.driver}</td>
                  <td className="p-4 font-thin text-sm">{drive.purpose}</td>

                  <td className="p-4 font-thin text-sm">
                    {drive.outTime
                      ? dayjs(drive.outTime).format("DD MMM YYYY hh:mm A")
                      : "-"}
                  </td>

                  <td className="p-4 font-thin text-sm">
                    {drive.inTime
                      ? dayjs(drive.inTime).format("DD MMM YYYY hh:mm A")
                      : "-"}
                  </td>

                  <td className="p-4 font-thin text-sm">
                    {drive.duration ? `${drive.duration} mins` : "-"}
                  </td>

                  <td className="p-4 font-thin text-sm">
                    <span
                      className={`px-4 py-2 rounded-full text-xs font-semibold ${statusColor(
                        drive.status,
                      )}`}
                    >
                      {drive.status}
                    </span>
                  </td>

                  <td className="p-4  text-center">
                    <div className="flex justify-center gap-2">
                      {drive.status === "Scheduled" && (
                        <button className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-xl text-sm font-medium">
                          Start Drive
                        </button>
                      )}

                      {drive.status === "Out" && (
                        <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl text-sm font-medium">
                          Return Vehicle
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
  <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
    
    {/* Header */}
    <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Schedule Test Drive
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Assign a driver and create a test drive record.
        </p>
      </div>

      <button
        onClick={() => setShowModal(false)}
        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
      >
        ✕
      </button>
    </div>

    {/* Form */}
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Job Card No
          </label>

          <input
            value={formData.jobCard}
            onChange={(e) =>
              setFormData({
                ...formData,
                jobCard: e.target.value,
              })
            }
            placeholder="Enter job card number"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-slate-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Driver Name
          </label>

          <input
            value={formData.driver}
            onChange={(e) =>
              setFormData({
                ...formData,
                driver: e.target.value,
              })
            }
            placeholder="Enter driver name"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-slate-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Vehicle Name
          </label>

          <input
            value={formData.vehicle}
            onChange={(e) =>
              setFormData({
                ...formData,
                vehicle: e.target.value,
              })
            }
            placeholder="Toyota Land Cruiser"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-slate-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Vehicle Number
          </label>

          <input
            value={formData.vehicleNumber}
            onChange={(e) =>
              setFormData({
                ...formData,
                vehicleNumber: e.target.value,
              })
            }
            placeholder="SHJ-O-567432"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-slate-500"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Purpose
          </label>

          <textarea
            rows={4}
            value={formData.purpose}
            onChange={(e) =>
              setFormData({
                ...formData,
                purpose: e.target.value,
              })
            }
            placeholder="Brake inspection, steering check, vibration verification..."
            className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-slate-500"
          />
        </div>
      </div>
    </div>

    {/* Footer */}
    <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
      <button
        onClick={() => setShowModal(false)}
        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Cancel
      </button>

      <button
        onClick={scheduleTestDrive}
        className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
      >
        Schedule Test Drive
      </button>
    </div>
  </div>
</div>
      )}
    </div>
  );
}

const StatCard = ({ title, count, icon, bg, border, text }) => (
  <div
    className={`relative overflow-hidden rounded-xl bg-white ${border} border px-4 py-3`}
  >
    <div className="flex justify-between">
      <div>
        <p className="text-slate-500 text-sm font-medium">{title}</p>

        <h3 className="text-4xl font-bold mt-2">{count}</h3>

        <p className="text-xs text-slate-500 mt-2">Updated just now</p>
      </div>

      <div
        className={`w-10 h-10 rounded-2xl ${text} bg-white flex items-center justify-center shadow-sm`}
      >
        {icon}
      </div>
    </div>
  </div>
);
