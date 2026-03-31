import React, { useState } from "react";
import DownlightForm from "./DownlightForm";
import LinearForm from "./LinearLight";

const JobForm = () => {
  const [formType, setFormType] = useState("DOWNLIGHT");

  return (
    <div className="w-full  bg-[#f8fafc]">
      {/* COMPACT STICKY HEADER */}
      <div className="w-full bg-white border-b sticky top-0 px-4 py-2 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold text-slate-800 border-r pr-4">
            JOB CARD
          </h1>
          <div className="flex bg-slate-100 p-1 rounded-md border">
            <button
              onClick={() => setFormType("LINEARLIGHT")}
              className={`px-4 py-1 text-xs font-semibold rounded transition-all ${
                formType === "LINEARLIGHT"
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-500 hover:bg-slate-200"
              }`}
            >
              LINEAR
            </button>
            <button
              onClick={() => setFormType("DOWNLIGHT")}
              className={`px-4 py-1 text-xs font-semibold rounded transition-all ${
                formType === "DOWNLIGHT"
                  ? "bg-orange-600 text-white shadow"
                  : "text-slate-500 hover:bg-slate-200"
              }`}
            >
              DOWNLIGHT
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          <button className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded hover:bg-slate-50">
            Draft
          </button>
          <button className="px-3 py-1.5 text-xs font-medium bg-green-600 text-white rounded hover:bg-green-700 shadow-sm">
            Save Job
          </button>
        </div>
      </div>

      <div className="w-full">
        {formType === "DOWNLIGHT" ? <DownlightForm /> : <LinearForm />}
      </div>
    </div>
  );
};

export default JobForm;
