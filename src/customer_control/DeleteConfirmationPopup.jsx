import React from 'react';

const DeleteConfirmationPopup = ({currentDepartmentToBeEdited, setShowDeleteDepartmentPopup, deleteConfirmed , resetForm}) => {
 

  return (
   
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-sm">
        <h2 className="text-lg font-light text-gray-800 mb-4">
          Are you sure you want to delete Department <span className="font-bold">{currentDepartmentToBeEdited?.deptnodesc}</span>?
        </h2>
        <div className="flex justify-end space-x-4">
          <button
            onClick={()=>{resetForm();setShowDeleteDepartmentPopup(prev => !prev)}}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={deleteConfirmed}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    
  );
};

export default DeleteConfirmationPopup;
