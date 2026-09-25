import React, { useEffect, useState } from "react";
import useApi from "../utils/useApi";
import {
  UserPlus,
  Pencil,
  XCircle,
  Save,
  AlertCircle,
  Copy,
} from "lucide-react";

import CloneUser from "./CloneUser";
import ListOfUsers from "./ListOfUsers";
import UploadSealSignPopup from "./UploadSealSignPopup";
import ViewUploadedSealSignPopup from "./ViewUploadedSealSignPopup";

const Users = () => {
  const [showUploadPopup, setShowUploadPopup] = useState(false);
  const [showViewPopup, setShowViewPopup] = useState(false);
  const [currentDetailsForImageUpload, setCurrentDetailsForImageUpload] =
    useState(null);

  const API_PATHS = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : [];

  const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";
  const DEPARTMENT = localStorage.getItem("currentSelectedDepartment") || "";
  const [COMPANY_CODE, setCompanyCode] = useState(
    localStorage.getItem("companyCode") || "-",
  );

  useEffect(() => {
    const code = localStorage.getItem("companyCode") || "-";
    setCompanyCode(code);
  }, []);

  const [clickedUserFromList, setClickedUserFromList] = useState(null);
  const [currentUserToBeEdited, setCurrentUserToBeEdited] = useState(null);

  const [typedUsername, setTypedUsername] = useState("");
  const [typedPassword, setTypedPassword] = useState("");
  const [typedSalesmanCode, setTypedSalesmanCode] = useState("");
  const [typedEmployeeCode, setTypedEmployeeCode] = useState("");
  const [typedUserRole, setTypedUserRole] = useState("ALL");

  const [showClonePopup, setShowClonePopup] = useState(false);
  const [selectedRoleForUserCreation, setSelectedRoleForUserCreation] =
    useState("ALL");
  const [arrayORoles, setArrayORoles] = useState([]);

  const { data: getDataforDuplicateCheck } = useApi();
  const { get: getUsersForDuplicateCheckOnSave } = useApi();
  const { data: getDataSalesmanList, get: getSalesmanList } = useApi();
  const { data: getDataEmployeeList, get: getEmployeeList } = useApi();
  const { data: getDataRoles, get: getRoles } = useApi();

  const { data: postData, loading: postLoading, post: postUsers } = useApi();

  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    if (postData) {
      if (postData.result?.trim()?.toUpperCase() === "SAVED") {
        alert("Success");
        window.location.reload();
      }
    }
  }, [postData]);

  useEffect(() => {
    if (!COMPANY_CODE || COMPANY_CODE === "-") return;

    getRoles(
      `${BASE_URL}/api/ClientMenuControl/${COMPANY_CODE}/${COMPANY_CODE}/ROLES/-`,
    );
    getEmployeeList(
      `${BASE_URL}/api/PersonalInfoList/${COMPANY_CODE}/ALL/YES/ALL/ALL/ALL/ALL`,
    );
    getSalesmanList(
      `${BASE_URL}/api/MasterCount/${COMPANY_CODE}/SALESPERSONLIST/-/${DEPARTMENT}`,
    );
  }, [COMPANY_CODE]);

  useEffect(() => {
    if (getDataRoles) {
      setArrayORoles([...getDataRoles, { COMPID: "", ROLE: "ALL" }]);
    }
  }, [getDataRoles]);

  useEffect(() => {
    if (currentUserToBeEdited) {
      setTypedUsername(currentUserToBeEdited.loginame || "");
      setTypedPassword(currentUserToBeEdited.loginpwd || "");
      setTypedEmployeeCode(currentUserToBeEdited.empcode || "");
      setTypedUserRole(currentUserToBeEdited.accessgrp?.trim() || "ALL");
      setTypedSalesmanCode(currentUserToBeEdited.sales_man?.trim() || "");
    } else {
      resetForm();
    }
  }, [currentUserToBeEdited]);

  const resetForm = () => {
    setTypedUsername("");
    setTypedPassword("");
    setTypedSalesmanCode("");
    setTypedEmployeeCode("");
    setSelectedRoleForUserCreation("ALL");
    setTypedUserRole("ALL");
    setStatusMessage("");
  };

  const handleSave = async () => {
    const activeRole = currentUserToBeEdited
      ? typedUserRole
      : selectedRoleForUserCreation;

    if (activeRole?.trim()?.toUpperCase() === "ALL") {
      alert("Please select a valid role");
      return;
    }

    if (
      !typedUsername.trim() ||
      !typedPassword.trim() ||
      (!currentUserToBeEdited && !typedEmployeeCode?.trim())
    ) {
      setStatusMessage("Please fill in all required fields.");
      return;
    }

    setStatusMessage("");

    if (currentUserToBeEdited) {
      const arrayToPass = [
        {
          CmpCode: COMPANY_CODE,
          mode: "EDIT",
          loginame: typedUsername,
          loginpwd: typedPassword,
          sales_man: typedSalesmanCode ? typedSalesmanCode.trim() : "",
          accessgrp: typedUserRole,
          empcode: typedEmployeeCode,
        },
      ];

      postUsers(`${BASE_URL}/api/CRMUserReg`, JSON.stringify(arrayToPass), {
        headers: { "Content-Type": "application/json" },
      });
    } else {
      getUsersForDuplicateCheckOnSave(
        `${BASE_URL}/api/CpaysCount/${COMPANY_CODE}/USERLIST/${typedUsername}/-`,
      )
        .then((res) => {
          if (res.data?.length > 0) {
            alert("Username already exists, please choose another one.");
          } else {
            const arrayToPass = [
              {
                CmpCode: COMPANY_CODE,
                mode: "ENTRY",
                loginame: typedUsername,
                loginpwd: typedPassword,
                sales_man: typedSalesmanCode ? typedSalesmanCode.trim() : "",
                accessgrp: selectedRoleForUserCreation,
                empcode: typedEmployeeCode,
              },
            ];

            postUsers(
              `${BASE_URL}/api/CRMUserReg`,
              JSON.stringify(arrayToPass),
              {
                headers: { "Content-Type": "application/json" },
              },
            );
          }
        })
        .catch((err) => console.error("Duplicate check error:", err));
    }
  };

  return (
    <div className=" space-y-4 text-slate-800">
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm ${showClonePopup ? "" : "hidden"}`}
      >
        <CloneUser
          setShowClonePopup={setShowClonePopup}
          clickedUserFromList={clickedUserFromList}
        />
      </div>

      {/* Form Card */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
          <div className="flex items-center gap-2">
            {currentUserToBeEdited ? (
              <Pencil className="w-5 h-5 text-blue-600" />
            ) : (
              <UserPlus className="w-5 h-5 text-emerald-600" />
            )}
            <h2 className="text-lg font-semibold text-slate-900">
              {currentUserToBeEdited
                ? `Edit User: ${currentUserToBeEdited.loginame}`
                : "Create New User"}
            </h2>
          </div>

          {currentUserToBeEdited && (
            <button
              onClick={() => {
                setCurrentUserToBeEdited(null);
                resetForm();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              <XCircle className="w-4 h-4" />
              Cancel Edit
            </button>
          )}
        </div>

        {/* Input Fields Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Role */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Select Role <span className="text-red-500">*</span>
            </label>
            <select
              value={
                currentUserToBeEdited
                  ? typedUserRole
                  : selectedRoleForUserCreation
              }
              onChange={(e) => {
                if (currentUserToBeEdited) setTypedUserRole(e.target.value);
                else setSelectedRoleForUserCreation(e.target.value);
              }}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            >
              {arrayORoles?.map((item, idx) => (
                <option key={idx} value={item.ROLE?.trim()}>
                  {item.ROLE}
                </option>
              ))}
            </select>
          </div>

          {/* Username */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Username <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              disabled={Boolean(currentUserToBeEdited)}
              placeholder="Enter username"
              value={typedUsername}
              onChange={(e) => setTypedUsername(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition disabled:bg-slate-100 disabled:text-slate-400"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={typedPassword}
              onChange={(e) => setTypedPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            />
          </div>

          {/* Salesperson */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Sales Person
            </label>
            <select
              value={typedSalesmanCode}
              onChange={(e) => setTypedSalesmanCode(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            >
              <option value="">-- None --</option>
              {getDataSalesmanList?.map((item, idx) => (
                <option key={idx} value={item.EMP_ID}>
                  {item.NAME}
                </option>
              ))}
            </select>
          </div>

          {/* Employee Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Employee <span className="text-red-500">*</span>
            </label>
            <select
              value={typedEmployeeCode || ""}
              onChange={(e) => setTypedEmployeeCode(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            >
              <option value="">-- Select Employee --</option>
              {getDataEmployeeList?.map((emp, idx) => (
                <option key={idx} value={emp.EmpId}>
                  {emp.Name} ({emp.EmpId})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Form Error Notification */}
        {statusMessage && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Form Action Buttons */}
        <div className="flex justify-end mt-6">
          <button
            onClick={handleSave}
            disabled={postLoading}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:bg-blue-300 rounded-lg shadow-sm transition"
          >
            <Save className="w-4 h-4" />
            {postLoading
              ? "Saving..."
              : currentUserToBeEdited
                ? "Update User"
                : "Save User"}
          </button>
        </div>
      </div>

      {/* List Section */}
      <ListOfUsers
        setCurrentUserToBeEdited={setCurrentUserToBeEdited}
        setShowClonePopup={setShowClonePopup}
        setClickedUserFromList={setClickedUserFromList}
        setShowUploadPopup={setShowUploadPopup}
        setCurrentDetailsForImageUpload={setCurrentDetailsForImageUpload}
        setShowViewPopup={setShowViewPopup}
      />

      {/* Popups */}
      <UploadSealSignPopup
        isOpen={showUploadPopup}
        onClose={() => setShowUploadPopup(false)}
        currentDetailsForImageUpload={currentDetailsForImageUpload}
      />

      <ViewUploadedSealSignPopup
        isOpen={showViewPopup}
        onClose={() => setShowViewPopup(false)}
        currentDetailsForImageUpload={currentDetailsForImageUpload}
        title="View Signature"
      />
    </div>
  );
};

export default Users;
