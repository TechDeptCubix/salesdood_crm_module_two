import React from "react";

const OpenTaskStatusModal = (moveToPendingTasks , closeTaskStatusModal ) => {
  return (
    <div className="fixed bg-black bg-opacity-50 inset-0 flex justify-center items-center z-50">
      <div className="relative w-full max-w-lg bg-white rounded-2xl overflow-y-scroll hover:scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent p-6 max-h-[50vh]">
        {/* Sticky Close Button */}
        <h2 className="font-semibold ml-6 text-center text-xl">
          Are you sure to update this task status to Pending?
        </h2>
        <div className="flex justify-center items-center pt-4 gap-8">
          <button
            className="text-lg text-white bg-blue-500 px-3 py-1 rounded "
            onClick={(e) => moveToPendingTasks(e)}
          >
            Pending
          </button>
          <button
            className="text-lg text-white bg-gray-500 px-2 py-1 rounded"
            onClick={(e) => closeTaskStatusModal(e)}
          >
            No
          </button>


          {/*  */}
          <div className="flex flex-col gap-1 justify-center">
          <button

            className="bg-orange-400 text-white px-1 py-2 rounded"
          >
            New Lead
          </button>
          <button

            className="bg-blue-600 text-white px-1 py-2 rounded"
          >
            Contacted
          </button>
          <button

            className="bg-red-400 text-white px-1 py-2 rounded"
          >
            Attempted to Contact
          </button>
          <button

            className="bg-green-400 text-white px-1 py-2  rounded"
          >
            Qualified
          </button>
          <button

            className="bg-red-600 text-white px-1 py-2 rounded"
          >
            Unqualified
          </button>
          {/* <hr className="mt-4 border-gray-400" />
          <button className="bg-none text-black px-4 py-1 rounded">
            Edit Labels
          </button> */}
        </div>
          {/*  */}
        </div>
      </div>
    </div>
  );
};

export default OpenTaskStatusModal;
