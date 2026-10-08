import dayjs from "dayjs";
import React, { useState } from "react";
import { FaCarSide, FaPlus, FaCheckCircle, FaClock } from "react-icons/fa";

export default function DeliveryManagement() {
  const deliveriesDummy = [
    {
      id: "DEL-1001",
      customerName: "John Smith",
      vehicle: "Toyota Land Cruiser",
      vehicleNo: "DXB-24567",
      deliveryDate: "04 Jun 2026",
      deliveryTime: "10:30 AM",
      driver: "Ahmed",
      status: "Scheduled",
    },
    {
      id: "DEL-1002",
      customerName: "Michael",
      vehicle: "Nissan Patrol",
      vehicleNo: "DXB-78451",
      deliveryDate: "04 Jun 2026",
      deliveryTime: "02:00 PM",
      driver: "Faisal",
      status: "Ready",
    },
    {
      id: "DEL-1003",
      customerName: "David",
      vehicle: "BMW X5",
      vehicleNo: "DXB-99881",
      deliveryDate: "05 Jun 2026",
      deliveryTime: "11:00 AM",
      driver: "Yousuf",
      status: "Delivered",
    },
  ];

  const getStatusClass = (status) => {
    switch (status) {
      case "Scheduled":
        return "bg-slate-100 text-slate-700";

      case "Ready":
        return "bg-blue-50 text-blue-700";

      case "Delivered":
        return "bg-green-50 text-green-700";

      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const [showModal, setShowModal] = useState(false);

  const [deliveryForm, setDeliveryForm] = useState({
    jobCardNo: "",
    customerName: "",
    contactNumber: "",
    vehicle: "",
    vehicleNumber: "",
    driver: "",
    deliveryDate: dayjs().format("YYYY-MM-DD"),
    deliveryTime: "",
    deliveryType: "Customer Pickup",
    status: "Scheduled",
    location: "",
    notes: "",
  });

  const [deliveries, setDeliveries] = useState(deliveriesDummy);

  const handleScheduleDelivery = () => {
    // if (
    //   !deliveryForm.jobCardNo ||
    //   !deliveryForm.customerName
    // //   !deliveryForm.vehicle ||
    // //   !deliveryForm.deliveryDate ||
    // //   !deliveryForm.deliveryTime
    // ) {
    //   alert("Please fill all required fields");
    //   return;
    // }

    const newDelivery = {
      id: `DEL-${Date.now()}`,
      ...deliveryForm,
      createdAt: new Date().toISOString(),
    };

    setDeliveries((prev) => [newDelivery, ...prev]);
    resetDeliveryForm();
    setShowModal(false);
  };

  const resetDeliveryForm = () => {
    setDeliveryForm({
      jobCardNo: "",
      customerName: "",
      contactNumber: "",
      vehicle: "",
      vehicleNumber: "",
      driver: "",
      deliveryDate: dayjs().format("YYYY-MM-DD"),
      deliveryTime: "",
      deliveryType: "Customer Pickup",
      status: "Scheduled",
      location: "",
      notes: "",
    });
  };

  const markAsReady = (id) => {
    setDeliveries((prev) =>
      prev.map((delivery) =>
        delivery.id === id
          ? {
              ...delivery,
              status: "Ready",
            }
          : delivery,
      ),
    );
  };

  const markAsDelivered = (id) => {
    setDeliveries((prev) =>
      prev.map((delivery) =>
        delivery.id === id
          ? {
              ...delivery,
              status: "Delivered",
              deliveredAt: new Date().toISOString(),
            }
          : delivery,
      ),
    );
  };

  const onSheduleDelModal = () => {
    setShowModal(true);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className=" mx-auto p-6">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Delivery Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Track scheduled vehicle deliveries.
            </p>
          </div>

          <button
            onClick={onSheduleDelModal}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
          >
            <FaPlus size={12} />
            Schedule Delivery
          </button>
        </div>

        {/* Summary */}
        <div className="grid gap-4 md:grid-cols-3 mb-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Scheduled Today</p>
            <h3 className="mt-2 text-3xl font-semibold">12</h3>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Ready For Delivery</p>
            <h3 className="mt-2 text-3xl font-semibold">8</h3>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Delivered Today</p>
            <h3 className="mt-2 text-3xl font-semibold">24</h3>
          </div>
        </div>

        {/* Filters */}
        <div className="rounded-xl  mb-6">
          <div className="flex flex-col gap-3 lg:flex-row">
            <input
              placeholder="Search customer, vehicle..."
              className="h-10 flex-1 rounded-lg border border-slate-300 px-3 text-sm"
            />

            <input
              type="date"
              className="h-10 rounded-lg border border-slate-300 px-3 text-sm"
            />

            <select className="h-10 rounded-lg border border-slate-300 px-3 text-sm">
              <option>All Status</option>
              <option>Scheduled</option>
              <option>Ready</option>
              <option>Delivered</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-medium text-slate-900">Scheduled Deliveries</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase text-slate-500">
                    Delivery No
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase text-slate-500">
                    Customer
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase text-slate-500">
                    Vehicle
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase text-slate-500">
                    Date
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase text-slate-500">
                    Time
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase text-slate-500">
                    Driver
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase text-slate-500">
                    Status
                  </th>
                  <th className="px-5 py-3 text-center text-xs font-medium uppercase text-slate-500">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {deliveries.map((item) => (
                  <tr
                    key={item.id}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-5 py-4 text-sm font-medium">{item.id}</td>

                    <td className="px-5 py-4 text-sm">{item.customerName}</td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
                          <FaCarSide className="text-slate-600" size={14} />
                        </div>

                        <div>
                          <div className="text-sm font-medium">
                            {item.vehicle}
                          </div>

                          <div className="text-xs text-slate-500">
                            {item.vehicleNo}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm">{item.deliveryDate}</td>

                    <td className="px-5 py-4 text-sm">{item.deliveryTime}</td>

                    <td className="px-5 py-4 text-sm">{item.driver}</td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-md px-2.5 py-1 text-xs font-medium ${getStatusClass(
                          item.status,
                        )}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-center">
                      {item.status !== "Delivered" ? (
                        <button className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-800">
                          Mark Delivered
                        </button>
                      ) : (
                        <FaCheckCircle className="mx-auto text-green-600" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {showModal && (
          
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40  p-4 ">
          <div className=" w-full max-w-2xl max-h-[70vh] scrollbar-hide overflow-auto rounded-2xl bg-white shadow-xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Schedule Vehicle Delivery
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Create and manage customer vehicle delivery.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="p-6">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {/* Job Card */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Job Card No
                  </label>

                  <input
                    type="text"
                    placeholder="JC-1001"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-500"
                  />
                </div>

                {/* Customer */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Customer Name
                  </label>

                  <input
                    type="text"
                    placeholder="Customer Name"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-500"
                  />
                </div>

                {/* Mobile */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Contact Number
                  </label>

                  <input
                    type="tel"
                    placeholder="+971 50 123 4567"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-500"
                  />
                </div>

                {/* Vehicle */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Vehicle Name
                  </label>

                  <input
                    type="text"
                    placeholder="Toyota Land Cruiser"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-500"
                  />
                </div>

                {/* Vehicle No */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Vehicle Number
                  </label>

                  <input
                    type="text"
                    placeholder="DXB 12345"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-500"
                  />
                </div>

                {/* Driver */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Assigned Driver
                  </label>

                  <select className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-500">
                    <option>Select Driver</option>
                    <option>Ahmed</option>
                    <option>Faisal</option>
                    <option>Yousuf</option>
                  </select>
                </div>

                {/* Date */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Delivery Date
                  </label>

                  <input
                    type="date"
                    defaultValue={dayjs().format("YYYY-MM-DD")}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-500"
                  />
                </div>

                {/* Time */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Delivery Time
                  </label>

                  <input
                    type="time"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-500"
                  />
                </div>

                {/* Delivery Type */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Delivery Type
                  </label>

                  <select className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-500">
                    <option>Customer Pickup</option>
                    <option>Home Delivery</option>
                    <option>Office Delivery</option>
                  </select>
                </div>

                {/* Status */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Status
                  </label>

                  <select className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-500">
                    <option>Scheduled</option>
                    <option>Ready</option>
                  </select>
                </div>

                {/* Address */}
                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Delivery Location
                  </label>

                  <textarea
                    rows={3}
                    placeholder="Customer address or pickup location"
                    className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-500"
                  />
                </div>

                {/* Notes */}
                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Notes
                  </label>

                  <textarea
                    rows={3}
                    placeholder="Additional delivery instructions..."
                    className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-500"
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
                onClick={handleScheduleDelivery}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                Schedule Delivery
              </button>
            </div>
          </div>
        </div>

      )}
    </div>
  );
}
