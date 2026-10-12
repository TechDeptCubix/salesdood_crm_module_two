import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaTools,
  FaClock,
  FaCheckCircle,
  FaBoxOpen,
  FaPlay,
  FaPause,
  FaClipboardList,
  FaCar,
} from "react-icons/fa";
import axios from "axios";
import { BASE_URL, companyCode } from "../../databaseName";

export default function TechnicianDashboard() {
  const navigate = useNavigate();
  const [working, setWorking] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const currentUser = localStorage.getItem("currentUser");
    if (currentUser) {
      const userData = JSON.parse(currentUser);
      const name = userData?.userDataLogin?.[0]?.sales_man || userData?.userName || "Technician";
      setUserName(name);
    }
    fetchJobs();
  }, []);

  useEffect(() => {
    let timer;
    if (working) {
      timer = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [working]);

  const fetchJobs = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST&deptno=HO&JobNo=NA&searchKey=NA`
      );
      const data = response.data || [];
      const technicianJobs = data.filter(
        (job) =>
          job.Technician?.toLowerCase() === userName.toLowerCase() ||
          (job.STATUS === "IN PROGRESS" || job.STATUS === "WIP")
      );
      setJobs(data);
    } catch (err) {
      console.error("Error fetching jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const assignedJobs = jobs.filter(
    (job) =>
      job.STATUS === "NEW" || job.STATUS === "CREATED" || job.STATUS === "IN PROGRESS" || job.STATUS === "WIP"
  );

  const inProgressJobs = jobs.filter((job) => job.STATUS === "IN PROGRESS" || job.STATUS === "WIP");
  const completedJobs = jobs.filter((job) => job.STATUS === "VEHICLE READY" || job.STATUS === "COMPLETED");

  const onViewJob = (jno) => {
    navigate(`/wip-jobcard-detail/${jno}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900">
              Technician Dashboard
            </h1>
            <p className="mt-1 text-slate-500">
              {userName} — Manage jobs, track time and request parts.
            </p>
          </div>
          <div className="mt-4 md:mt-0">
            <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-medium text-green-700">
              {working ? "Active Shift" : "Paused"}
            </span>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-5 md:grid-cols-4 mb-8">
          <StatCard title="Assigned Jobs" value={assignedJobs.length} icon={<FaClipboardList />} />
          <StatCard title="In Progress" value={inProgressJobs.length} icon={<FaTools />} />
          <StatCard title="Completed" value={completedJobs.length} icon={<FaCheckCircle />} />
          <StatCard title="Total Jobs" value={jobs.length} icon={<FaBoxOpen />} />
        </div>

        {/* Shift Timer */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-semibold text-lg">Today's Shift Time</h3>
                <p className="text-sm text-slate-500 mt-1">
                  Technician-level timer (separate from per-job tracking)
                </p>
              </div>
              <FaClock className="text-slate-400 text-xl" />
            </div>
            <div className="mt-6">
              <h1 className="text-5xl font-bold text-slate-900 tracking-wide">
                {formatTime(seconds)}
              </h1>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setWorking(true)}
                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-white hover:bg-emerald-700 transition-colors"
              >
                <FaPlay />
                Start
              </button>
              <button
                onClick={() => setWorking(false)}
                className="flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-white hover:bg-amber-600 transition-colors"
              >
                <FaPause />
                Pause
              </button>
            </div>
          </div>

          {/* Summary */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="font-semibold text-lg">Today's Summary</h3>
            <div className="space-y-5 mt-6">
              <div>
                <p className="text-sm text-slate-500">Assigned Jobs</p>
                <h2 className="text-2xl font-bold">{assignedJobs.length}</h2>
              </div>
              <div>
                <p className="text-sm text-slate-500">Completed</p>
                <h2 className="text-2xl font-bold text-green-600">{completedJobs.length}</h2>
              </div>
              <div>
                <p className="text-sm text-slate-500">In Progress</p>
                <h2 className="text-2xl font-bold text-amber-600">{inProgressJobs.length}</h2>
              </div>
            </div>
          </div>
        </div>

        {/* Per-Job Time Tracking Info */}
        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6 mb-8">
          <div className="flex items-start gap-3">
            <FaClock className="text-blue-600 mt-1" />
            <div>
              <p className="text-sm text-blue-600 font-medium">PER-JOB TIME TRACKING</p>
              <h2 className="text-base font-semibold text-slate-900 mt-1">
                Track work time per job card
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Open a job from the list below to log start/pause/stop times with reasons. 
                Time tracking must be completed before marking a job as Vehicle Ready.
              </p>
            </div>
          </div>
        </div>

        {/* Assigned Jobs */}
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden mb-8">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="font-semibold text-lg">
              {loading ? "Loading jobs..." : `Jobs (${jobs.length})`}
            </h2>
          </div>

          {loading ? (
            <div className="p-6 text-center text-slate-500">Loading...</div>
          ) : jobs.length === 0 ? (
            <div className="p-6 text-center text-slate-500">No jobs found.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {jobs.map((job, idx) => (
                <div
                  key={job.Jno || idx}
                  className="flex flex-col lg:flex-row lg:items-center lg:justify-between p-5 hover:bg-slate-50"
                >
                  <div className="flex gap-4">
                    <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center">
                      <FaCar />
                    </div>
                    <div>
                      <h3 className="font-semibold">#{job.Jno}</h3>
                      <p className="text-sm text-slate-500">
                        {job.Model || job.Make || "N/A"}
                      </p>
                      <p className="text-sm text-slate-600 mt-1">
                        {job.Customer || job.accdesc || "N/A"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mt-4 lg:mt-0">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        job.STATUS === "IN PROGRESS" || job.STATUS === "WIP"
                          ? "bg-amber-100 text-amber-700"
                          : job.STATUS === "VEHICLE READY" || job.STATUS === "COMPLETED"
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {job.STATUS || "NEW"}
                    </span>
                    <button
                      onClick={() => onViewJob(job.Jno)}
                      className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100 transition-colors"
                    >
                      View
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h2 className="text-3xl font-bold mt-2">{value}</h2>
        </div>
        <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
          {icon}
        </div>
      </div>
    </div>
  );
}
