import axios from "axios";
import React, { useEffect, useState } from "react";

const dummyUsers = [
  {
    id: 1,
    name: "Ali Khan",
    avatar: "https://i.pravatar.cc/150?img=32",
  },
  {
    id: 2,
    name: "Sara Patel",
    avatar: "https://i.pravatar.cc/150?img=45",
  },
  {
    id: 3,
    name: "John Doe",
    avatar: "https://i.pravatar.cc/150?img=12",
  },
  {
    id: 4,
    name: "Ali Khan",
    avatar: "https://i.pravatar.cc/150?img=32",
  },
  {
    id: 5,
    name: "Sara Patel",
    avatar: "https://i.pravatar.cc/150?img=45",
  },
  {
    id: 6,
    name: "John Doe",
    avatar: "https://i.pravatar.cc/150?img=12",
  },
  {
    id: 7,
    name: "Ali Khan",
    avatar: "https://i.pravatar.cc/150?img=32",
  },
  {
    id: 8,
    name: "Sara Patel",
    avatar: "https://i.pravatar.cc/150?img=45",
  },
  {
    id: 9,
    name: "John Doe",
    avatar: "https://i.pravatar.cc/150?img=12",
  },
];



const AssignJobModalBackup = ({ onAssign ,onClose }) => {

  const [assignMembersList,setAssignMembersList]=useState(null)
    const [searchTerm,setSearchTerm]=useState('')
      const [filteredAssignMembers,setFilteredAssignMembers]=useState(assignMembersList)
    

  

  useEffect(()=>{
    fetchAssignMembersList()
  },[])


        useEffect(()=>{
        const searchedAssignMembers = assignMembersList?.filter((item)=>item?.Name.toLowerCase().includes(searchTerm.toLocaleLowerCase()))
        setFilteredAssignMembers(searchedAssignMembers)
      },[searchTerm,assignMembersList])


  const fetchAssignMembersList=async()=>{

         let apiPaths_from_local_storage = localStorage.getItem("apiPaths") ? JSON.parse( localStorage.getItem("apiPaths") ) : "-"
  // console.log('apiPaths_from_local_storage',apiPaths_from_local_storage)

  // let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMJobMainList/CUBIX/ASSIGNED/emp05/-/-/MAIN/1900-01-01/1900-01-01/-/-/-`
  // let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMJobMainList/CUBIX/ASSIGNED/-/-/-/MAIN/1900-01-01/1900-01-01/-/-/-`
  let apiUrlEmployeeList = `${apiPaths_from_local_storage[0].API_CONFIG}/api/PersonalInfoList/cubix/ALL/YES/ALL/ALL/ALL/ALL`

  // https://cubixweberp.com:213/api/PersonalInfoList/cubix/ALL/YES/ALL/ALL/ALL/ALL

      try{

      // const response = await axios.get(apiUrl)
      const response = await axios.get(apiUrlEmployeeList)

        const data = response.data
        console.log('assign members list:',data)
        setAssignMembersList(data)
          // setOpenSubmitSnackbar(true); 
        }catch(err){
          console.error('Error while fetching assign members',err)
          // setOpenSnackbar(true); 
      }
  }

  



  const handleAssign = (user) => {
    console.log("Assigned to:", user.name);
    // setopenAssignModel(false)
    if (onAssign) onAssign(user);
  };

  return (
    <div className="p-4 bg-white rounded-lg mx-auto">
    <div className="flex justify-between items-center sticky top-0 bg-white z-20 p-2">
      <h2 className="text-xl font-semibold ">Assign Job To</h2>
            <input
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search Assign Person..."
        className="w-full sm:w-64 px-3 py-1.5 border border-gray-300 rounded shadow-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
      />
                      <div className=" flex justify-end">
                  <button
                    className="text-3xl text-black"
                    onClick={onClose}
                  >
                    &times;
                  </button>
                </div>
                </div>

      <div className="space-y-4">
        {/* {dummyUsers.map((user) => ( */}
        {/* {assignMembersList?.map((user) => ( */}
          {filteredAssignMembers?.length > 0 ? (
      filteredAssignMembers.map((user) => (
          <div
            key={user.id}
            className="flex items-center justify-between bg-gray-100 p-3 rounded"
          >
            <div className="flex items-center gap-3">
              {/* <img
                src={user.avatar}
                alt={user.name}
                className="w-10 h-10 rounded-full object-cover"
              /> */}
              <span className="font-medium text-gray-800">{user.EmpId}</span>
              <span className="font-medium text-gray-800">{user.Name}</span>
              <span className="font-medium text-gray-800">{user.JobTitle}</span>
              <span className="font-medium text-gray-800">{user.Division}</span>
            </div>
            <button
              onClick={() => handleAssign(user)}
              className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
            >
              Assign
            </button>
          </div>
        ))
      ):(
              <p className="text-sm text-gray-500 text-center py-4">No matching members found.</p>

      )}
      </div>
    </div>
  );
};

export default AssignJobModalBackup;
