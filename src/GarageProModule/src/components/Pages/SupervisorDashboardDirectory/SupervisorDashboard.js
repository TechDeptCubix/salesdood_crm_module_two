import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaUsers,
  FaCar,
  FaCheckCircle,
  FaClipboardCheck,
  FaUserCog,
  FaTools,
  FaExclamationTriangle,
} from "react-icons/fa";
import axios from "axios";
import { BASE_URL, companyCode } from "../../databaseName";

export default function SupervisorDashboard() {
  const navigate = useNavigate();
  const [allJobs, setAllJobs] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchJobs(), fetchTechnicians()]).finally(() =>
      setLoading(false)
    );
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST&deptno=HO&JobNo=NA&searchKey=NA`
      );
      setAllJobs(response.data || []);
    } catch (err) {
      console.error("Error fetching jobs:", err);
    }
  };

  const fetchTechnicians = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=PICK_TECHNICIAN&deptno=HO&SEARCH=NA`
      );
      setTechnicians(response.data || []);
    } catch (err) {
      console.error("Error fetching technicians:", err);
    }
  };

  const activeJobs = useMemo(
    () =>
      (allJobs || []).filter(
        (j) => j.STATUS === "IN PROGRESS" || j.STATUS === "WIP"
      ),
    [allJobs]
  );

  const technicianCount = technicians.length;

  const statusGroups = useMemo(() => {
    const groups = {};
    (allJobs || []).forEach((job) => {
      const status = job.STATUS || "UNKNOWN";
      groups[status] = (groups[status] || 0) + 1;
    });
    return groups;
  }, [allJobs]);

  const onViewJob = (jno) => {
    navigate(`/wip-jobcard-detail/${jno}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-slate-900">
            Supervisor Dashboard
          </h1>
          <p className="mt-1 text-slate-500">
            {loading
              ? "Loading..."
              : `${allJobs.length} jobs · ${technicianCount} technicians`}
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-5 md:grid-cols-4 mb-8">
          <StatCard
            title="Total Jobs"
            value={allJobs.length}
            icon={<FaCar />}
          />
          <StatCard
            title="In Progress"
            value={activeJobs.length}
            icon={<FaTools />}
          />
          <StatCard
            title="Technicians"
            value={technicianCount}
            icon={<FaUsers />}
          />
          <StatCard
            title="Completed"
            value={statusGroups["VEHICLE READY"] || 0}
            icon={<FaCheckCircle />}
          />
        </div>

        {/* Floor Capacity */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 mb-8">
          <div className="flex justify-between mb-4">
            <div>
              <h2 className="font-semibold text-lg">Workshop Overview</h2>
              <p className="text-sm text-slate-500">
                Jobs by status
              </p>
            </div>
            <div className="text-right">
              <div className="font-bold text-2xl">{allJobs.length}</div>
              <div className="text-sm text-slate-500">Total Jobs</div>
            </div>
          </div>

          <div className="space-y-3 mt-4">
            {Object.entries(statusGroups).map(([status, count]) => (
              <div key={status} className="flex items-center gap-3">
                <span className="text-xs font-medium text-slate-600 w-28 truncate">
                  {status}
                </span>
                <div className="flex-1 h-3 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-slate-900 rounded-full"
                    style={{
                      width: `${
                        allJobs.length > 0
                          ? (count / allJobs.length) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
                <span className="text-xs font-semibold text-slate-600 w-8 text-right">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Technician Status + Workshop Job Board */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Technician Status */}
          <div className="rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="font-semibold">Technician Status</h2>
            </div>
            <div>
              {loading ? (
                <div className="p-5 text-sm text-slate-400">Loading...</div>
              ) : technicians.length === 0 ? (
                <div className="p-5 text-sm text-slate-400">
                  No technicians found.
                </div>
              ) : (
                technicians.map((tech, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center p-5 border-b last:border-0"
                  >
                    <div>
                      <h3 className="font-medium">
                        {tech.name || tech.technician || tech.User || "N/A"}
                      </h3>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                      Active
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Active Jobs */}
          <div className="rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="font-semibold">Active Jobs</h2>
            </div>
            <div>
              {loading ? (
                <div className="p-5 text-sm text-slate-400">Loading...</div>
              ) : activeJobs.length === 0 ? (
                <div className="p-5 text-sm text-slate-400">
                  No active jobs.
                </div>
              ) : (
                activeJobs.slice(0, 10).map((job, idx) => (
                  <div
                    key={job.Jno || idx}
                    className="flex justify-between items-center p-5 border-b last:border-0"
                  >
                    <div>
                      <h3 className="font-medium">
                        #{job.Jno}
                      </h3>
                      <p className="text-sm text-slate-500">
                        {job.Model || job.Make || "N/A"}
                      </p>
                    </div>
                    <button
                      onClick={() => onViewJob(job.Jno)}
                      className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-slate-50 transition-colors"
                    >
                      View
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Workshop Job Board */}
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden max-h-60 ">
          <div className="border-b border-slate-200 px-6 py-4 flex justify-between items-center">
            <h2 className="font-semibold">Workshop Job Board</h2>
          </div>

          {loading ? (
            <div className="p-10 text-center text-slate-400">Loading...</div>
          ) : allJobs.length === 0 ? (
            <div className="p-10 text-center text-slate-400">
              No jobs found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-5 py-4 text-left text-xs uppercase text-slate-500">
                      Job Card
                    </th>
                    <th className="px-5 py-4 text-left text-xs uppercase text-slate-500">
                      Vehicle
                    </th>
                    <th className="px-5 py-4 text-left text-xs uppercase text-slate-500">
                      Customer
                    </th>
                    <th className="px-5 py-4 text-left text-xs uppercase text-slate-500">
                      Status
                    </th>
                    <th className="px-5 py-4 text-center text-xs uppercase text-slate-500">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {allJobs.map((job, idx) => (
                    <tr
                      key={job.Jno || idx}
                      className="border-t hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-medium">#{job.Jno}</td>
                      <td className="px-5 py-4">
                        {job.Model || job.Make || "N/A"}
                      </td>
                      <td className="px-5 py-4">
                        {job.accdesc || job.Customer || "N/A"}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            job.STATUS === "IN PROGRESS" || job.STATUS === "WIP"
                              ? "bg-blue-100 text-blue-700"
                              : job.STATUS === "VEHICLE READY"
                              ? "bg-green-100 text-green-700"
                              : job.STATUS === "COMPLETED"
                              ? "bg-purple-100 text-purple-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {job.STATUS || "NEW"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={() => onViewJob(job.Jno)}
                          className="rounded-lg border px-4 py-2 text-sm hover:bg-slate-50 transition-colors"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-4 mt-8">
          <QuickAction
            title="Assign Technician"
            onClick={() => navigate("/teamAssignment")}
          />
          <QuickAction
            title="Workshop Capacity"
            onClick={() => navigate("/capacityPlanning")}
          />
          <QuickAction
            title="Team Management"
            onClick={() => navigate("/teamManagement")}
          />
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h2 className="text-3xl font-bold mt-2">{value}</h2>
        </div>
        <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center">
          {icon}
        </div>
      </div>
    </div>
  );
}

function QuickAction({ title, onClick }) {
  return (
    <button
      onClick={onClick}
      className="rounded-xl border border-slate-200 bg-white p-5 text-left hover:border-slate-400 transition"
    >
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center">
          <FaUserCog />
        </div>
        <span className="font-medium">{title}</span>
      </div>
    </button>
  );
}
