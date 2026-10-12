import React from "react";

const ActiveJobs = ({ job }) => {

  return (
    <div>
      <div className="bg-white rounded-2xl shadow-md border p-3">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-lg">{job.jobNo}</h3>

          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${job.status==='RUNNING' ? 'bg-green-100 text-green-700':'bg-orange-100 text-orange-700'}`}>
            {job.status}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <p>
              <span className="text-gray-500 text-sm">Vehicle:</span> {job.vehicle}
            </p>
            <p>
              <span className="text-gray-500 text-sm">Service:</span> {job.service}
            </p>

            <p>
              <span className="text-gray-500 text-sm">Customer:</span> {job.customer}
            </p>
            <p>
              <span className="text-gray-500 text-sm">Technician:</span>{" "}
              {job.technician}
            </p>
          </div>
          <div>
            <p className="text-sm font-bold text-blue-600">
              Start Time: {job.startTime}
            </p>
            <p className="text-xs  font-bold text-blue-600">
              Elapsed Seconds: {job.elapsedSeconds}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActiveJobs;
