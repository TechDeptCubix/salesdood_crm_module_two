import React from "react";
import { AiOutlineFileText, AiOutlineForm } from "react-icons/ai";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";


const Templatesbackup = () => {
  const navigate = useNavigate()
    const backForm = () => {
    navigate("/newJobForm");


  };
  return (
    <div className="p-6 h-full w-full">
      <div className="mb-4 flex justify-left items-center gap-6">
        {/* <h1 className="text-3xl font-bold text-gray-800 mb-4 border-b pb-2 flex justify-left items-center gap-2 ">
        <AiOutlineFileText className="w-7 h-7 " />
          Templates
        </h1> */}
                    <button
            onClick={backForm}
            className="text-gray-700 bg-gray-200 hover:bg-gray-300 px-1 py-2 my-2 rounded transition"
          >
             <ArrowLeft className="w-8 h-6" />
      
          </button>
        <h2 className="text-xl font-normal   mb-1">Templates</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Template Card 1 */}
        <div className="border border-gray-200 rounded-lg p-4 shadow hover:shadow-md transition bg-white">
          <h2 className="text-lg font-semibold text-gray-700">
            Job Card Template
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Standard job card layout for service jobs.
          </p>
          <button className="mt-3 text-sm text-blue-600 hover:underline">
            View
          </button>
        </div>

        {/* Template Card 2 */}
        <div className="border border-gray-200 rounded-lg p-4 shadow hover:shadow-md transition bg-white">
          <h2 className="text-lg font-semibold text-gray-700">
            Invoice Template
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Used to generate customer invoices.
          </p>
          <button className="mt-3 text-sm text-blue-600 hover:underline">
            View
          </button>
        </div>

        {/* Template Card 3 */}
        <div className="border border-gray-200 rounded-lg p-4 shadow hover:shadow-md transition bg-white">
          <h2 className="text-lg font-semibold text-gray-700">
            Follow-Up Template
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Used for service reminders and follow-ups.
          </p>
          <button className="mt-3 text-sm text-blue-600 hover:underline">
            View
          </button>
        </div>
      </div>
    </div>
  );
};

export default Templatesbackup;
