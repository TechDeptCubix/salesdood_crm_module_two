import React, { useEffect, useState } from "react";
import { AiFillDelete } from "react-icons/ai";
import { useLocation, useNavigate } from "react-router-dom";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import { motion, AnimatePresence } from "framer-motion";
import AssignJobModal from "./AssignJobModal";
import axios from "axios";
import { Select, MenuItem, InputLabel } from "@mui/material";
import {
  TextField,
  Button,
  Snackbar,
  Alert,
  Radio,
  RadioGroup,
  FormControl,
  FormControlLabel,
  FormLabel,
} from "@mui/material";
import dayjs from "dayjs";

const JobsBackup2 = () => {
  const [openAssignModel, setopenAssignModel] = useState(false);
  const [openMoveModel, setopenMoveModel] = useState(false);
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [openRow, setOpenRow] = useState(null);
  const [selectedSubJobs, setSelectedSubJobs] = useState({});
  const [subJobs, setSubJobs] = useState(null);
  const [assignTaskSerial, setAssignTaskSerial] = useState(null);
  const [assignTaskSlNo, setAssignTaskSlNo] = useState(null);
  const [filteredLeadRows, setFilteredLeadRows] = useState([]);
  const [shouldRefreshSubJobs, setShouldRefreshSubJobs] = useState(false);
  const [currentJobID, setCurrentJobID] = useState(null);
  const [accessGroup, setAccessGroup] = useState(null);
  const [openTaskStatusModel, setOpenTaskStatusModel] = useState(false);
  const [pendingTask, setPendingTask] = useState(null);
  const [completedTask, setCompletedTask] = useState(null);
  const [taskStageData, setTaskStageData] = useState(null);
  const [taskStageListFromAPI, setTaskStageListFromAPI] = useState(null);

  useEffect(() => {
    fetchJobList();
    fetchTaskStageList();
  }, []);

  useEffect(() => {
    fetchSubJobList(currentJobID);
  }, [shouldRefreshSubJobs, currentJobID]);
  const currentSelectedDepartment = localStorage.getItem(
    "currentSelectedDepartment",
  );

  const fetchJobList = async () => {
    let company_code_from_local_storage = localStorage.getItem("companyCode")
      ? localStorage.getItem("companyCode")
      : "-";

    let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
      ? JSON.parse(localStorage.getItem("apiPaths"))
      : "-";

    const currentUserRaw = localStorage.getItem("currentUser");
    const currentUser = JSON.parse(currentUserRaw);
    console.log("currentUser", currentUser);
    console.log("Access Group:", currentUser[0]?.accessgrp);

    const accessgrp_From_Local = currentUser[0]?.accessgrp;

    let currentUserEmployeeIDRaw = localStorage.getItem(
      "currentUserEmployeeID",
    );
    // let currentUserEmployeeID = JSON.parse(currentUserEmployeeIDRaw);
    let currentUserEmployeeID = currentUserEmployeeIDRaw;
    console.log("currentUserEmployeeID", currentUserEmployeeID);

    let apiUrl = "";

    // if (accessgrp_From_Local === "CADMIN") {
    if (accessgrp_From_Local === "ADMIN") {
      apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMJobMainList/${company_code_from_local_storage}/ALL/-/-/-/${currentSelectedDepartment}/1900-01-01/1900-01-01/-/-/-`;
    } else {
      // API FOR NON ADMIN USERS HERE
      apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMJobMainList/${company_code_from_local_storage}/ALL/${currentUserEmployeeID}/-/-/${currentSelectedDepartment}/1900-01-01/1900-01-01/-/-/-`;
      // let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMJobMainList/${company_code_from_local_storage}/ALL/-/${currentUserName}/-/MAIN/1900-01-01/1900-01-01/-/-/-`;
    }

    try {
      const response = await axios.get(apiUrl);
      const data = response.data;
      console.log("Job List :", data);
      setFilteredLeadRows(data);
    } catch (err) {
      console.error("Error while fetching jobist", err);
    }
  };

  const fetchTaskStageList = async () => {
    let company_code_from_local_storage = localStorage.getItem("companyCode")
      ? localStorage.getItem("companyCode")
      : "-";

    let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
      ? JSON.parse(localStorage.getItem("apiPaths"))
      : "-";

    let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/MasterList/${company_code_from_local_storage}/TASKSTAGE/-`;

    try {
      const response = await axios.get(apiUrl);
      const data = response.data;
      console.log("Task Stage List :", data);
      setTaskStageListFromAPI(data);
    } catch (err) {
      console.error("Error while fetching task stage list", err);
    }
  };

  const fetchSubJobList = async (jobID) => {
    console.log("inside fetchSubJobList empid of :", jobID);
    let company_code_from_local_storage = localStorage.getItem("companyCode")
      ? localStorage.getItem("companyCode")
      : "-";

    let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
      ? JSON.parse(localStorage.getItem("apiPaths"))
      : "-";

    let currentUserName = localStorage.getItem("currentUserName")
      ? localStorage.getItem("currentUserName")
      : "-";

    let currentUserEmployeeID = localStorage.getItem("currentUserEmployeeID");

    const currentUserRaw = localStorage.getItem("currentUser");
    const currentUser = JSON.parse(currentUserRaw);
    console.log("currentUser", currentUser);
    console.log("Access Group:", currentUser[0]?.accessgrp);

    const accessgrp_From_Local = currentUser[0]?.accessgrp;

    setAccessGroup(accessgrp_From_Local);

    let apiUrl = "";

    // let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMJobMainList/${company_code_from_local_storage}/ASSIGNED/${empID}/-/-/MAIN/1900-01-01/1900-01-01/-/-/-`;
    if (accessgrp_From_Local === "ADMIN") {
      apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMJobMainList/${company_code_from_local_storage}/subjob/-/-/${jobID}/${currentSelectedDepartment}/1900-01-01/1900-01-01/-/-/-`;
    } else {
      apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/CRMJobMainList/${company_code_from_local_storage}/subjob/${currentUserEmployeeID}/-/${jobID}/${currentSelectedDepartment}/1900-01-01/1900-01-01/-/-/-`;
    }

    try {
      const response = await axios.get(apiUrl);
      const data = response.data;
      console.log("SubJob List :", data);
      setSubJobs(data);
    } catch (err) {
      console.error("Error while fetching jobist", err);
    }
  };

  // useEffect(()=>{
  //   fetchJobList()
  // },[subJobs])

  //   useEffect(() => {
  //   const interval = setInterval(() => {
  //     if (jobID) fetchSubJobList(jobID);
  //   }, 5000); // refresh every 5 seconds

  //   return () => clearInterval(interval); // cleanup on unmount
  // }, [jobID]);

  const statusMapping = {
    // newLead: "New Lead",
    newLead: "Unassigned",
    // qualified: "Qualified",
    qualified: "Job Finished",
    pending: "Pending",
    assigned: "Assigned",
  };

  const navigate = useNavigate();

  const newJobForm = () => {
    navigate("/newJobForm");
  };

  const toggleSubJob = (leadId, subJobId) => {
    setSelectedSubJobs((prev) => {
      const current = prev[leadId] || [];
      return {
        ...prev,
        [leadId]: current.includes(subJobId)
          ? current.filter((id) => id !== subJobId)
          : [...current, subJobId],
      };
    });
  };

  // const removeSubJob = (leadId, subJobId) => {
  //   setFilteredLeadRows((prev) =>
  //     prev.map((row) =>
  //       row.lead_id === leadId
  //         ? {
  //             ...row,
  //             sub_jobs: row.sub_jobs.filter((sj) => sj.id !== subJobId),
  //           }
  //         : row
  //     )
  //   );
  // };

  const [moveJobId, setMoveJobId] = useState("");

  const openAssign = (slno) => {
    // setAssignTaskSerial(slno);
    setAssignTaskSlNo(slno);
    console.log("open assign model clicked ");
    setopenAssignModel(true);
  };

  const openTaskStatusChange = (task) => {
    console.log("open task status model clicked ");
    setOpenTaskStatusModel(true);
    setPendingTask(task);
    setCompletedTask(task);
  };

  const onMoveToCompleted = (jobID) => {
    console.log("onMoveToCompleted model clicked jobID", jobID);
    setMoveJobId(jobID);
    setopenMoveModel(true);
  };

  const moveToCompletedJobs = async (e) => {
    e.preventDefault();
    console.log("this job is moved to completed moveJobId", moveJobId);

    const jobToMove = filteredLeadRows?.find(
      (item) => item.Job_id === moveJobId,
    );

    const jobEntryTime = jobToMove?.Job_entryTime;
    const JobNotes = jobToMove?.Job_notes;

    console.log("jobToMove:", jobToMove);

    let company_code_from_local_storage = localStorage.getItem("companyCode")
      ? localStorage.getItem("companyCode")
      : "-";

    const currentDepartmentFromLocalStorage = localStorage.getItem(
      "currentSelectedDepartment",
    );

    const currentUserName = localStorage.getItem("currentUserName");

    const jobCompletePayload = [
      {
        CmpCode: company_code_from_local_storage,
        mode: "JOBSTATUS",
        DocNo: moveJobId,
        deptno: currentDepartmentFromLocalStorage,
        Status: "COMPLETED",
        Comments: JobNotes,
        // UserID: "ADMIN",
        UserID: currentUserName,
        created_on: jobEntryTime,
      },
    ];

    let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
      ? JSON.parse(localStorage.getItem("apiPaths"))
      : "-";

    let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/ProposalStatus`;
    try {
      const response = await axios.post(apiUrl, jobCompletePayload, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = response?.data;
      console.log("This Job is moved to job completed Succesfully", data);
      setopenMoveModel(false);
      navigate("/jobs", { state: { defaultTab: "2" } });
    } catch (err) {
      console.error("Error while completing job", err);
    }
  };

  const closeMoveModal = (e) => {
    e.preventDefault();
    console.log("this move modal is closed");
    setopenMoveModel(false);
  };

  const closeAssignModal = (e) => {
    e.preventDefault();
    console.log("this assign modal is closed");
    setopenAssignModel(false);
  };

  const closeTaskStatusModal = (e) => {
    e.preventDefault();
    console.log("this move modal is closed");
    setOpenTaskStatusModel(false);
    setSelectedStage("");
    setSelectedCustomStage("");
    setCustomTaskChangeView(false);
  };

  const calculateAgedDays = (leadEntryTime) => {
    const entryTime = new Date(leadEntryTime);
    const currentTime = new Date();
    const diffInMilliseconds = currentTime - entryTime;

    const diffInDays = Math.floor(diffInMilliseconds / (1000 * 60 * 60 * 24));
    const diffInHours = Math.floor(
      (diffInMilliseconds % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
    );

    return `Aged Days: ${diffInDays} d, ${diffInHours} h`;
  };

  // const handleAssignPerson = async (person) => {
  //   console.log("assignedPerson", person);

  //   let company_code_from_local_storage = localStorage.getItem("companyCode")
  //     ? localStorage.getItem("companyCode")
  //     : "-";

  //   let department_from_local_storage = localStorage.getItem(
  //     "currentSelectedDepartment"
  //   )
  //     ? localStorage.getItem("currentSelectedDepartment")
  //     : "-";

  //   // let userID_from_local_storage = localStorage.getItem("currentUserName")
  //   // ? localStorage.getItem("currentUserName")
  //   // : "-";

  //   const assignPayload = [
  //     {
  //       CmpCode: company_code_from_local_storage,
  //       mode: "TASKSTATUS",
  //       // DocNo: "1",
  //       // DocNo: assignTaskSerial,
  //       DocNo: assignTaskSlNo,
  //       deptno: department_from_local_storage,
  //       Status: "ASSIGNED",
  //       Comments: "I contacted customer",
  //       // UserID: "ADMIN",
  //       UserID: person.EmpId,
  //       created_on: "2025-07-23T10:30:00",
  //     },
  //   ];

  //   console.log("assignPayload:", assignPayload);

  //   let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
  //     ? JSON.parse(localStorage.getItem("apiPaths"))
  //     : "-";

  //   let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/ProposalStatus`;
  //   try {
  //     const response = await axios.post(apiUrl, assignPayload, {
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //     });

  //     const data = response?.data;
  //     console.log("This Job is assigned Succesfully", data);
  //     // setopenMoveModel(false);
  //     // navigate("/jobs", { state: { defaultTab: "2" } });
  //   } catch (err) {
  //     console.error("Error while assiging job", err);
  //   }
  // };

  const moveToPendingTasks = async (e) => {
    e.preventDefault();
    console.log("this task is moved to pendingTask", pendingTask);

    let company_code_from_local_storage = localStorage.getItem("companyCode")
      ? localStorage.getItem("companyCode")
      : "-";

    const currentDepartmentFromLocalStorage = localStorage.getItem(
      "currentSelectedDepartment",
    );

    const currentUserName = localStorage.getItem("currentUserName");

    const taskPendingPayload = [
      {
        CmpCode: company_code_from_local_storage,
        mode: "TASKSTATUS",
        DocNo: pendingTask.slno,
        deptno: currentDepartmentFromLocalStorage,
        Status: "PENDING",
        Comments: pendingTask.task_instructions,
        // UserID: user.EmpId,
        UserID: pendingTask.task_assignedto,
        created_on: pendingTask.task_scheduledatetime,
        target_on: pendingTask.task_targetdatetime,
      },
    ];

    let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
      ? JSON.parse(localStorage.getItem("apiPaths"))
      : "-";

    let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/JobTaskStatus`;
    try {
      const response = await axios.post(apiUrl, taskPendingPayload, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = response?.data;
      console.log("This task is moved to pending task Succesfully", data);
      // setopenMoveModel(false);
      // navigate("/jobs", { state: { defaultTab: "2" } });
    } catch (err) {
      console.error("Error while completing job", err);
    }
  };

  const moveToCompletedTasks = async (e) => {
    e.preventDefault();
    console.log("this task is moved to completed", completedTask);

    let company_code_from_local_storage = localStorage.getItem("companyCode")
      ? localStorage.getItem("companyCode")
      : "-";

    const currentDepartmentFromLocalStorage = localStorage.getItem(
      "currentSelectedDepartment",
    );

    const currentUserName = localStorage.getItem("currentUserName");

    const taskCompletedPayload = [
      {
        CmpCode: company_code_from_local_storage,
        mode: "TASKSTATUS",
        DocNo: completedTask.slno,
        deptno: currentDepartmentFromLocalStorage,
        Status: "COMPLETED",
        Comments: completedTask.task_instructions,
        // UserID: user.EmpId,
        UserID: completedTask.task_assignedto,
        created_on: completedTask.task_scheduledatetime,
        target_on: completedTask.task_targetdatetime,
      },
    ];

    let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
      ? JSON.parse(localStorage.getItem("apiPaths"))
      : "-";

    let apiUrl = `${apiPaths_from_local_storage[0].API_CONFIG}/api/JobTaskStatus`;
    try {
      const response = await axios.post(apiUrl, taskCompletedPayload, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = response?.data;
      console.log("This task is moved to completed task Succesfully", data);
      // setopenMoveModel(false);
      // navigate("/jobs", { state: { defaultTab: "2" } });
    } catch (err) {
      console.error("Error while completing job", err);
    }
  };

  const [selectedStage, setSelectedStage] = useState("");
  const [selectedCustomStage, setSelectedCustomStage] = useState("");
  const [customTaskChangeView, setCustomTaskChangeView] = useState(false);

  const handleStageChange = (event) => {
    setSelectedStage(event.target.value);
  };

  const handleCustomStageChange = (event) => {
    setSelectedCustomStage(event.target.value);
  };

  return (
    <div className="">
      <div className="flex justify-left items-center gap-4 mb-4">
        <h2 className="text-xl font-normal   mb-1">
          Jobs ({filteredLeadRows?.length})
        </h2>
        <button
          onClick={newJobForm}
          className="bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600"
        >
          Add Job
        </button>
      </div>
      {selectedLeads.length > 0 && (
        <button
          className="bg-red-500 text-white text-xl px-1 pb-1 mb-2 rounded"
          onClick={() =>
            setFilteredLeadRows((prev) =>
              prev.filter((row) => !selectedLeads.includes(row.lead_id)),
            )
          }
        >
          <AiFillDelete className="inline-block " />
          {/* Delete Selected */}
        </button>
      )}
      <div className="overflow-auto max-h-[60vh] border">
        <table className="min-w-full table-auto border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th></th>
              <th className="shadow-sm px-1 py-0.5 text-center">
                <input
                  type="checkbox"
                  className="rounded border border-sm shadow"
                  onChange={(e) =>
                    setSelectedLeads(
                      e.target.checked
                        ? filteredLeadRows.map((row) => row.lead_id)
                        : [],
                    )
                  }
                  checked={
                    selectedLeads.length > 0 &&
                    selectedLeads.length === filteredLeadRows.length
                  }
                />
              </th>
              <th className="border pl-1 text-left font-normal">Job ID</th>
              <th className="border pl-1 text-left font-normal text-center">
                Date
              </th>
              <th className="border pl-1 text-left font-normal">Customer</th>
              <th className="border pl-1 text-left font-normal">Creator</th>
              <th className="border pl-1 text-left font-normal">
                Contact Person
              </th>
              <th className="border pl-1 text-left font-normal">
                Contact Phone
              </th>
              {/* <th className="border pl-1 text-left font-normal">Title</th> */}
              <th className="border pl-1 text-left font-normal">Email</th>
              {/* <th className="border pl-1 text-left font-normal">Notes</th> */}
              <th className="border pl-1 text-left font-normal">
                Job Description
              </th>
              <th className="border pl-1 text-left font-normal">Progress</th>
              <th className="border pl-1 text-left font-normal">Job Status</th>
            </tr>
          </thead>
          <tbody className="bg-white">
            {filteredLeadRows.map((row) => (
              <React.Fragment key={row.Job_id}>
                <tr
                  key={row.Job_id}
                  className={
                    selectedLeads.includes(row.Job_id) ? "bg-blue-100" : ""
                  }
                >
                  <td className="border px-2 text-center">
                    <button
                      onClick={() => {
                        setCurrentJobID(row.Job_id);
                        fetchSubJobList(row.Job_id);
                        setOpenRow(openRow === row.Job_id ? null : row.Job_id);
                      }}
                      className="text-gray-600 hover:text-black"
                    >
                      {openRow === row.Job_id ? (
                        <IoIosArrowUp size={18} />
                      ) : (
                        <IoIosArrowDown size={18} />
                      )}
                    </button>
                  </td>
                  <td className="border px-3 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={selectedLeads.includes(row.Job_id)}
                      className="rounded border border-sm shadow"
                      onChange={() =>
                        setSelectedLeads((prev) =>
                          prev.includes(row.Job_id)
                            ? prev.filter((id) => id !== row.Job_id)
                            : [...prev, row.Job_id],
                        )
                      }
                    />
                  </td>
                  <td className="border px-3 py-2">{row.Job_id}</td>
                  {/* <td className="border px-3 py-2">{row.lead_date}</td> */}
                  <td className="border px-3 py-2 text-center">
                    {/* {dayjs(row.Job_entryTime).format("DD-MMM-YYYY hh:mm A")}{" "} */}
                    {dayjs(row.Job_entryTime).format("DD-MMM-YYYY ")}{" "}
                    <div className="text-xs font-thin bg-gray-400 px-0.5 text-center rounded-lg text-white">
                      {calculateAgedDays(row.Job_entryTime)}
                    </div>
                  </td>
                  <td className="border px-3 py-2">{row.Job_organization}</td>
                  <td className="border px-3 py-2">{row.Job_salesperson}</td>
                  <td className="border px-3 py-2">{row.Job_primarycontact}</td>
                  <td className="border px-3 py-2">{row.Job_phone}</td>
                  {/* <td className="border px-3 py-2">
                  {row.lead_primarycontacttitle}
                </td> */}
                  <td className="border px-3 py-2">{row.Job_email}</td>
                  <td className="border px-3 py-2">{row.Job_notes}</td>
                  <td className="border px-3 py-2">{row.lead_probability}</td>
                  <td className="border px-3 py-2 text-center">
                    <button
                      onClick={
                        row.Job_status === "JOB COMPLETED"
                          ? () => onMoveToCompleted(row.Job_id)
                          : undefined
                      }
                      className={`px-2 py-1 rounded text-white text-sm ${
                        row.Job_status === "New"
                          ? "bg-blue-500"
                          : row.Job_status === "JOB COMPLETED"
                            ? "bg-green-500"
                            : row.Job_status === "pending"
                              ? "bg-orange-500"
                              : row.Job_status === "assigned"
                                ? "bg-blue-500"
                                : "bg-gray-400"
                      }`}
                    >
                      {/* completed for approval  */}
                      {statusMapping[row.Job_status] || row.Job_status}
                    </button>
                  </td>
                </tr>

                {/* Collapsible Row */}
                <AnimatePresence>
                  {openRow === row.Job_id && (
                    <tr>
                      <td colSpan={13} className="p-0 border-t">
                        <motion.div
                          key={`details-${row.Job_id}`}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                          className="overflow-hidden bg-gray-50 px-4 py-2 text-sm text-gray-700"
                        >
                          <div className="text-sm text-gray-700">
                            {/* <p className="mb-2 font-semibold">Sub-Jobs:</p> */}
                            <p className="mb-2 font-semibold">Tasks:</p>
                            {/* {row.sub_jobs && row.sub_jobs.length > 0 ? ( */}
                            {subJobs && subJobs?.length > 0 ? (
                              <ul className="space-y-2">
                                {/* {row.sub_jobs.map((subJob) => ( */}
                                {subJobs?.map((subJob) => (
                                  <li
                                    // key={subJob.id}
                                    key={subJob.Job_id}
                                    className="flex justify-between items-center bg-white border rounded px-3 py-2 shadow-sm "
                                  >
                                    {/* <label className="flex items-center gap-2 cursor-pointer bg-blue-200"> */}
                                    {/* <input
                                        type="checkbox"
                                        checked={
                                          selectedSubJobs[row.Job_id]?.includes(
                                            subJob.id
                                          ) || false
                                        }
                                        onChange={() =>
                                          toggleSubJob(row.Job_id, subJob.id)
                                        }
                                        //   className="accent-green-600"
                                        className="rounded border border-sm shadow accent-green-600"
                                      /> */}

                                    {/* <div className="flex flex-col justify-center items-center bg-red-100">
                                        <strong className="text-[0.7rem]">Sl No: </strong>{" "}
                                        <strong className="">{subJob.task_serial || "—"}</strong>{" "}
                                        
                                      </div> */}

                                    {/* <span>  {subJob.task_serial || "—"}</span> */}
                                    {/* </label> */}
                                    {/* Remove */}
                                    {/* <button
            onClick={() => removeSubJob(row.lead_id, subJob.id)}
            className="text-red-500 text-sm hover:underline"
            >
            <AiFillDelete className="inline-block mr-1 text-xl p-0.5  rounded bg-red-500 text-white" />
            
            </button>*/}
                                    <div className="flex flex-col justify-left ">
                                      <div className="flex justify-between items-center">
                                        <span className="flex flex-col justify-left">
                                          <strong>Sl No: </strong>{" "}
                                          {subJob.task_serial || "—"}
                                        </span>
                                        <span className="flex flex-col justify-left">
                                          <strong> Task Group: </strong>{" "}
                                          {subJob.task_Group || "—"}
                                        </span>
                                      </div>
                                      <br />
                                      <span className="flex flex-col justify-left">
                                        <strong>Job Created Date Time: </strong>{" "}
                                        {/* {subJob.Job_entryTime || "—"} */}
                                        {dayjs(subJob.Job_entryTime).format(
                                          "DD-MMM-YYYY hh:mm A",
                                        )}
                                        {""}
                                      </span>
                                    </div>
                                    <br />
                                    <div className="flex flex-col justify-left ">
                                      <span className="flex flex-col justify-left">
                                        <strong> Task Description: </strong>{" "}
                                        {subJob.task_description || "—"}
                                      </span>
                                      <br />
                                      <span className="flex flex-col justify-left">
                                        <strong> Scheduled Date Time: </strong>{" "}
                                        {dayjs(
                                          subJob.task_scheduledatetime,
                                        ).format("DD-MMM-YYYY hh:mm A")}
                                        {""}
                                      </span>
                                    </div>
                                    <div className="flex flex-col justify-left ">
                                      <span className="flex flex-col justify-left">
                                        <strong>Assignee:</strong>{" "}
                                        {subJob.task_assignedto || "—"}
                                      </span>
                                      <br />
                                      <span className="flex flex-col justify-left">
                                        <strong>Assigned Time:</strong>{" "}
                                        {subJob.task_scheduledatetime || "—"}
                                      </span>
                                    </div>
                                    <br />
                                    <div className="flex flex-col justify-left ">
                                      <span className="flex flex-col justify-left">
                                        <strong>Instruction:</strong>{" "}
                                        {subJob.task_instructions || "—"}
                                      </span>
                                      <span className="flex flex-col justify-left mt-2">
                                        <strong>Comments:</strong>{" "}
                                        {subJob.task_comments || "—"}
                                      </span>
                                    </div>
                                    <br />

                                    <div className="flex flex-col justify-left">
                                      <span className="flex flex-col justify-left mt-2">
                                        <strong>Task Target Date:</strong>{" "}
                                        {/* {subJob.task_targetdatetime || "—"} */}
                                        {dayjs(
                                          subJob.task_targetdatetime,
                                        ).format("DD-MMM-YYYY")}
                                        {""}
                                      </span>
                                      <br />
                                      <span>
                                        <strong>Attachments:</strong>
                                      </span>
                                      <ul className="list-disc list-inside text-sm">
                                        {subJob.attachments &&
                                        subJob.attachments.length > 0 ? (
                                          subJob.attachments.map(
                                            (file, idx) => (
                                              <li key={idx}>
                                                <a
                                                  href={file.url}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="text-blue-600 hover:underline"
                                                >
                                                  {file.fileName}
                                                </a>{" "}
                                                {/* <span className="text-gray-500 text-xs">
                                              ({file.uploadedAt})
                                            </span> */}
                                              </li>
                                            ),
                                          )
                                        ) : (
                                          <li className="text-gray-500">
                                            No attachments
                                          </li>
                                        )}
                                      </ul>
                                    </div>

                                    {accessGroup === "ADMIN" ? (
                                      <button
                                        onClick={() =>
                                          // openAssign(subJob.task_serial)
                                          openAssign(subJob.slno)
                                        }
                                        className={`px-2 py-1 rounded text-sm font-medium ${
                                          subJob.task_status === "ASSIGNED"
                                            ? "bg-blue-500 hover:bg-blue-600 text-white"
                                            : "bg-gray-400 hover:bg-gray-500 text-white"
                                        }`}
                                      >
                                        {subJob.task_status === "ASSIGNED"
                                          ? "Assigned"
                                          : "Unassigned"}
                                      </button>
                                    ) : (
                                      <button
                                        onClick={() =>
                                          // openAssign(subJob.task_serial)
                                          // openAssign(subJob.slno)
                                          openTaskStatusChange(subJob)
                                        }
                                        className={`px-2 py-1 rounded text-sm font-medium ${
                                          subJob.task_status === "ASSIGNED"
                                            ? "bg-blue-500 hover:bg-blue-600 text-white"
                                            : "bg-gray-400 hover:bg-gray-500 text-white"
                                        }`}
                                      >
                                        {subJob.task_status === "ASSIGNED"
                                          ? "Assigned"
                                          : "Unassigned"}
                                      </button>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-gray-400 italic">
                                No tasks found.
                              </p>
                            )}
                          </div>
                        </motion.div>
                      </td>
                    </tr>
                  )}
                </AnimatePresence>
              </React.Fragment>
            ))}
          </tbody>
        </table>
        {openAssignModel && (
          <div className="fixed bg-black bg-opacity-50 inset-0 flex justify-center items-center z-50">
            <div className="relative w-full  max-w-3xl bg-transparent rounded-xl   p-1 ">
              <AssignJobModal
                // onAssign={handleAssignPerson}

                onClose={() => setopenAssignModel(false)}
                taskSerial={assignTaskSlNo}
                setShouldRefreshSubJobs={setShouldRefreshSubJobs}
                shouldRefreshSubJobs={shouldRefreshSubJobs}
              />
            </div>
          </div>
        )}
        {openMoveModel && (
          <div className="fixed bg-black bg-opacity-50 inset-0 flex justify-center items-center z-50">
            <div className="relative w-full max-w-lg bg-white rounded-2xl overflow-y-scroll hover:scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent p-6 max-h-[50vh]">
              {/* Sticky Close Button */}
              <h2 className="font-semibold ml-6 text-center text-xl">
                Are you sure to move this job to completed?
              </h2>
              <div className="flex justify-center items-center pt-4 gap-8">
                <button
                  className="text-lg text-white bg-blue-500 px-3 py-1 rounded "
                  onClick={(e) => moveToCompletedJobs(e)}
                >
                  Move
                </button>
                <button
                  className="text-lg text-white bg-gray-500 px-2 py-1 rounded"
                  onClick={(e) => closeMoveModal(e)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
        {openTaskStatusModel && (
          <div className="fixed bg-black bg-opacity-50 inset-0 flex justify-center items-center z-50">
            <div className="relative w-full max-w-2xl bg-white rounded-2xl p-6 max-h-[80vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
              {/* Header */}
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  Update Task Status
                </h2>
                <button
                  className="text-3xl text-gray-600 hover:text-red-500 transition-colors"
                  onClick={closeTaskStatusModal}
                  title="Close"
                >
                  &times;
                </button>
              </div>

              {/* Content */}
              <div className="flex flex-col gap-6">
                {/* Add New Task Stage */}
                <div className="flex flex-col gap-4">
                  {/* <h3 className="text-lg font-medium text-gray-800">
                    Add New Task Stage
                  </h3> */}

                  {/* Task Stage Selection */}
                  <div className="flex flex-col gap-4">
                    <FormControl fullWidth variant="standard">
                      <FormLabel
                        component="legend"
                        className="text-lg font-medium text-gray-800 mb-2"
                      >
                        Select Task Stage
                      </FormLabel>
                      <Select
                        value={selectedStage}
                        onChange={handleStageChange}
                        displayEmpty
                        MenuProps={{
                          PaperProps: {
                            sx: {
                              maxHeight: 400, // limits visible height
                              "& .MuiMenuItem-root": {
                                minHeight: "32px", // decrease individual item height
                                // fontSize: "0.875rem", // optional: smaller font
                              },
                            },
                          },
                        }}
                      >
                        <MenuItem value="" disabled>
                          -- Select a Task stage --
                        </MenuItem>
                        {taskStageListFromAPI?.map((item) => (
                          <MenuItem key={item.TranId} value={item.Description}>
                            {item.Description}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    <button
                      onClick={() => {
                        setCustomTaskChangeView(true);
                        setSelectedStage("");
                      }}
                      // disabled={!selectedStage}
                      className={`rounded px-4 py-2 w-[220px] bg-[#A01FF0] hover:bg-purple-700 text-white }`}
                    >
                      Custom Task Stage
                    </button>
                  </div>
                  {customTaskChangeView && (
                    <div className="flex justify-between items-center gap-4 items-center">
                      <TextField
                        label="Task Stage"
                        // value={taskStageData}
                        value={selectedCustomStage}
                        // onChange={(e) => setTaskStageData(e.target.value)}
                        onChange={(e) => setSelectedCustomStage(e.target.value)}
                        placeholder="Enter Custom Task Stage"
                        variant="standard"
                        size="small"
                        fullWidth
                        error={taskStageData === ""}
                        helperText={
                          taskStageData === "" ? "Enter Custom Task Stage" : ""
                        }
                        multiline
                        rows={3}
                        sx={{
                          "& .MuiOutlinedInput-root": { borderRadius: "8px" },
                          "& .MuiInputLabel-root": {
                            fontFamily: "Figtree, sans-serif", // Force Figtree font for label
                          },
                          "& .MuiInputBase-input:focus": {
                            boxShadow: "none !important", // Removes any shadow applied
                          },
                        }}
                      />

                      <button
                        // onClick={handleAddNewGrade}
                        disabled={!selectedCustomStage}
                        className={`rounded px-4 py-2 w-[220px] ${
                          selectedCustomStage
                            ? "bg-blue-500 hover:bg-blue-700 text-white"
                            : "bg-blue-300 text-white cursor-not-allowed"
                        }`}
                      >
                        {/* Add New Task Stage */}
                        Add To Master (optional)
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-4 mt-6">
                  <button
                    // onClick={() => handleUpdateStatus("Pending")}
                    className={`px-4 py-2 rounded-lg  w-[220px]  transition ${
                      selectedStage || selectedCustomStage
                        ? "bg-yellow-500 text-white hover:bg-yellow-600"
                        : "bg-yellow-300 text-white cursor-not-allowed"
                    }`}
                    disabled={!selectedStage || !selectedCustomStage}
                  >
                    In Progress
                  </button>

                  <button
                    // onClick={() => handleUpdateStatus("Completed")}
                    className={`px-4 py-2 rounded-lg  w-[220px]  transition ${
                      selectedStage || selectedCustomStage
                        ? "bg-green-600 text-white hover:bg-green-700"
                        : "bg-green-300 text-white cursor-not-allowed"
                    }`}
                    disabled={!selectedStage || !selectedCustomStage}
                  >
                    Completed
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobsBackup2;
