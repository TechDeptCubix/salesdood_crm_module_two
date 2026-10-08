import React, { useMemo, useState } from "react";
import dayjs from "dayjs";
import {
  FaPlus,
  FaTools,
  FaMoneyBillWave,
  FaExclamationTriangle,
  FaTimes,
} from "react-icons/fa";

export default function TechnicianDamageReport() {
  const [showModal, setShowModal] = useState(false);
  const [view, setView] = useState("Daily");

  const [damageReports, setDamageReports] = useState([
    {
      id: 1,
      date: dayjs().format("YYYY-MM-DD"),
      technician: "Ahmed",
      vehicle: "Toyota Land Cruiser",
      plateNo: "DXB-24567",
      damageType: "Scratch",
      location: "Rear Bumper",
      description: "Scratch while reversing vehicle.",
      estimatedCost: 450,
      status: "Reported",
    },
    {
      id: 2,
      date: dayjs().subtract(2, "day").format("YYYY-MM-DD"),
      technician: "Ali",
      vehicle: "BMW X5",
      plateNo: "SHJ-11345",
      damageType: "Dent",
      location: "Front Fender",
      description: "Minor dent during workshop movement.",
      estimatedCost: 800,
      status: "Under Review",
    },
  ]);

  const [formData, setFormData] = useState({
    date: dayjs().format("YYYY-MM-DD"),
    technician: "",
    vehicle: "",
    plateNo: "",
    damageType: "Scratch",
    location: "",
    estimatedCost: "",
    description: "",
  });

  const [search, setSearch] = useState("");

  const filteredReports = useMemo(() => {
    return damageReports.filter(
      (item) =>
        item.technician.toLowerCase().includes(search.toLowerCase()) ||
        item.vehicle.toLowerCase().includes(search.toLowerCase()) ||
        item.plateNo.toLowerCase().includes(search.toLowerCase())
    );
  }, [damageReports, search]);

  const stats = useMemo(() => {
    const today = dayjs().format("YYYY-MM-DD");

    const todayCount = damageReports.filter(
      (x) => x.date === today
    ).length;

    const weekCount = damageReports.filter((x) =>
      dayjs(x.date).isAfter(dayjs().subtract(7, "day"))
    ).length;

    const monthCount = damageReports.filter((x) =>
      dayjs(x.date).isAfter(dayjs().subtract(30, "day"))
    ).length;

    const totalCost = damageReports.reduce(
      (sum, item) => sum + Number(item.estimatedCost || 0),
      0
    );

    return {
      todayCount,
      weekCount,
      monthCount,
      totalCost,
    };
  }, [damageReports]);

  const createDamageReport = () => {
    if (
      !formData.technician ||
      !formData.vehicle ||
      !formData.location
    ) {
      alert("Please fill all required fields");
      return;
    }

    const newReport = {
      id: Date.now(),
      ...formData,
      estimatedCost: Number(formData.estimatedCost),
      status: "Reported",
    };

    setDamageReports((prev) => [newReport, ...prev]);

    setFormData({
      date: dayjs().format("YYYY-MM-DD"),
      technician: "",
      vehicle: "",
      plateNo: "",
      damageType: "Scratch",
      location: "",
      estimatedCost: "",
      description: "",
    });

    setShowModal(false);
  };

  const updateStatus = (id, status) => {
    setDamageReports((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status } : item
      )
    );
  };

  const statusClass = (status) => {
    switch (status) {
      case "Reported":
        return "bg-amber-50 text-amber-700";

      case "Under Review":
        return "bg-blue-50 text-blue-700";

      case "Approved":
        return "bg-purple-50 text-purple-700";

      case "Recovered":
        return "bg-green-50 text-green-700";

      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl p-6">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Technician Damage Report
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Track workshop damages caused during service operations.
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
          >
            <FaPlus size={12} />
            Report Damage
          </button>
        </div>

        {/* Stats */}
        <div className="mb-6 grid gap-4 md:grid-cols-4">
          <StatCard
            title="Today's Incidents"
            value={stats.todayCount}
            icon={<FaExclamationTriangle />}
          />

          <StatCard
            title="This Week"
            value={stats.weekCount}
            icon={<FaTools />}
          />

          <StatCard
            title="This Month"
            value={stats.monthCount}
            icon={<FaTools />}
          />

          <StatCard
            title="Total Cost"
            value={`AED ${stats.totalCost}`}
            icon={<FaMoneyBillWave />}
          />
        </div>

        {/* View Switcher */}
        <div className="mb-5 flex gap-2">
          {["Daily", "Weekly", "Monthly"].map((tab) => (
            <button
              key={tab}
              onClick={() => setView(tab)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                view === tab
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4">
          <div className="grid gap-3 md:grid-cols-4">
            <input
              placeholder="Search technician, vehicle..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            />

            <select className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
              <option>All Technicians</option>
            </select>

            <select className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
              <option>All Damage Types</option>
              <option>Scratch</option>
              <option>Dent</option>
              <option>Paint Damage</option>
              <option>Broken Part</option>
            </select>

            <input
              type="date"
              defaultValue={dayjs().format("YYYY-MM-DD")}
              className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-medium text-slate-900">
              Damage Records
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase text-slate-500">
                    Date
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase text-slate-500">
                    Technician
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase text-slate-500">
                    Vehicle
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase text-slate-500">
                    Damage
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase text-slate-500">
                    Location
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase text-slate-500">
                    Cost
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
                {filteredReports.map((item) => (
                  <tr
                    key={item.id}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-5 py-4 text-sm">
                      {dayjs(item.date).format("DD MMM YYYY")}
                    </td>

                    <td className="px-5 py-4 font-medium">
                      {item.technician}
                    </td>

                    <td className="px-5 py-4">
                      <div>
                        <div>{item.vehicle}</div>
                        <div className="text-xs text-slate-500">
                          {item.plateNo}
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      {item.damageType}
                    </td>

                    <td className="px-5 py-4">
                      {item.location}
                    </td>

                    <td className="px-5 py-4 font-medium">
                      AED {item.estimatedCost}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-md px-2.5 py-1 text-xs font-medium ${statusClass(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        {item.status === "Reported" && (
                          <button
                            onClick={() =>
                              updateStatus(
                                item.id,
                                "Under Review"
                              )
                            }
                            className="rounded-lg border border-slate-300 px-3 py-1 text-xs"
                          >
                            Review
                          </button>
                        )}

                        {item.status === "Under Review" && (
                          <button
                            onClick={() =>
                              updateStatus(
                                item.id,
                                "Approved"
                              )
                            }
                            className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1 text-xs text-blue-700"
                          >
                            Approve
                          </button>
                        )}

                        {item.status === "Approved" && (
                          <button
                            onClick={() =>
                              updateStatus(
                                item.id,
                                "Recovered"
                              )
                            }
                            className="rounded-lg bg-green-600 px-3 py-1 text-xs text-white"
                          >
                            Recover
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

        {/* Top Technicians */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-medium">
              Technician Incident Ranking
            </h2>
          </div>

          <div className="p-5">
            {Object.entries(
              damageReports.reduce((acc, item) => {
                if (!acc[item.technician]) {
                  acc[item.technician] = {
                    incidents: 0,
                    cost: 0,
                  };
                }

                acc[item.technician].incidents += 1;
                acc[item.technician].cost +=
                  Number(item.estimatedCost);

                return acc;
              }, {})
            ).map(([name, data]) => (
              <div
                key={name}
                className="flex items-center justify-between border-b py-3 last:border-none"
              >
                <span className="font-medium">{name}</span>

                <div className="text-sm text-slate-500">
                  {data.incidents} Incidents • AED {data.cost}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold">
                  Report Damage
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Record technician-related vehicle damage.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <FaTimes />
              </button>
            </div>

            <div className="grid gap-5 p-6 md:grid-cols-2">
              <InputField
                label="Date"
                type="date"
                value={formData.date}
                onChange={(v) =>
                  setFormData({
                    ...formData,
                    date: v,
                  })
                }
              />

              <InputField
                label="Technician"
                value={formData.technician}
                onChange={(v) =>
                  setFormData({
                    ...formData,
                    technician: v,
                  })
                }
              />

              <InputField
                label="Vehicle"
                value={formData.vehicle}
                onChange={(v) =>
                  setFormData({
                    ...formData,
                    vehicle: v,
                  })
                }
              />

              <InputField
                label="Plate Number"
                value={formData.plateNo}
                onChange={(v) =>
                  setFormData({
                    ...formData,
                    plateNo: v,
                  })
                }
              />

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Damage Type
                </label>

                <select
                  value={formData.damageType}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      damageType: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                >
                  <option>Scratch</option>
                  <option>Dent</option>
                  <option>Paint Damage</option>
                  <option>Broken Part</option>
                  <option>Glass Damage</option>
                </select>
              </div>

              <InputField
                label="Estimated Cost (AED)"
                type="number"
                value={formData.estimatedCost}
                onChange={(v) =>
                  setFormData({
                    ...formData,
                    estimatedCost: v,
                  })
                }
              />

              <div className="md:col-span-2">
                <InputField
                  label="Damage Location"
                  value={formData.location}
                  onChange={(v) =>
                    setFormData({
                      ...formData,
                      location: v,
                    })
                  }
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium">
                  Description
                </label>

                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      description: e.target.value,
                    })
                  }
                  placeholder="Describe how the damage occurred..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
              >
                Cancel
              </button>

              <button
                onClick={createDamageReport}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white"
              >
                Submit Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h3 className="mt-2 text-3xl font-semibold">
            {value}
          </h3>
        </div>

        <div className="rounded-lg bg-slate-100 p-3">
          {icon}
        </div>
      </div>
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  type = "text",
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
      />
    </div>
  );
}