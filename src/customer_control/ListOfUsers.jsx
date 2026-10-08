import React, { useEffect, useState } from "react";
import axios from "axios";
import useApi from "../utils/useApi";
import {
  Search,
  ListFilter,
  Eye,
  EyeOff,
  Lock,
  Copy,
  Pencil,
  Trash2,
  PenTool,
  Upload,
  Users,
} from "lucide-react";

function ListOfUsers(props) {
  const COMPANY_CODE = localStorage.getItem("companyCode") || "-";
  const API_PATHS = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : [];
  const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";

  const {
    setCurrentUserToBeEdited,
    setShowClonePopup,
    setClickedUserFromList,
    setShowUploadPopup,
    setCurrentDetailsForImageUpload,
    setShowViewPopup,
  } = props;

  const { data: getData, get: getUsers } = useApi();
  const { data: getDataRoles, get: getRoles } = useApi();

  const [filteredUserList, setFilteredUserList] = useState([]);
  const [selectedRole, setSelectedRole] = useState("ALL");
  const [searchTextFilterTable, setSearchTextFilterTable] = useState("");
  const [arrayORoles, setArrayORoles] = useState([]);
  const [revealedUsers, setRevealedUsers] = useState({});
  const [authUser, setAuthUser] = useState(null);
  const [authUsername, setAuthUsername] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const openAuthPopup = (row) => {
    if (revealedUsers[row.loginame]) {
      setRevealedUsers((prev) => ({ ...prev, [row.loginame]: false }));
      return;
    }
    setAuthUser(row);
    setAuthUsername(localStorage.getItem("currentUserName") || "");
    setAuthPassword("");
    setAuthError("");
  };

  const closeAuthPopup = () => {
    setAuthUser(null);
    setAuthUsername("");
    setAuthPassword("");
    setAuthError("");
  };

  const confirmShowPassword = async () => {
    if (!authUsername.trim() || !authPassword) {
      setAuthError("Username and password are required.");
      return;
    }

    setAuthLoading(true);
    setAuthError("");

    try {
      const response = await axios.get(
        `${BASE_URL}/api/LoginUser`,
        {
          params: {
            user: authUsername.trim(),
            pass: authPassword,
            cmpcode: COMPANY_CODE,
          },
          timeout: 5000,
        },
      );

      const loginData = Array.isArray(response.data) ? response.data : [];
      const successUser = loginData.find(
        (user) => user?.Userlogin?.trim()?.toUpperCase() === "SUCESS",
      );

      if (successUser) {
        setRevealedUsers((prev) => ({ ...prev, [authUser.loginame]: true }));
        closeAuthPopup();
      } else {
        setAuthError("Invalid credentials. Please try again.");
      }
    } catch (err) {
      setAuthError("Login verification failed. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  };

  useEffect(() => {
    if (COMPANY_CODE !== "-") {
      getRoles(
        `${BASE_URL}/api/ClientMenuControl/${COMPANY_CODE}/${COMPANY_CODE}/ROLES/-`,
      );
    }
  }, [COMPANY_CODE]);

  useEffect(() => {
    if (getDataRoles) {
      setArrayORoles([{ ROLE: "ALL" }, ...getDataRoles]);
    }
  }, [getDataRoles]);

  const callGetUsers = () => {
    if (selectedRole?.trim()?.toUpperCase() === "ALL") {
      getUsers(`${BASE_URL}/api/CpaysCount/${COMPANY_CODE}/USERLIST/-/-`);
    } else {
      getUsers(
        `${BASE_URL}/api/CpaysCount/${COMPANY_CODE}/USERLIST/${selectedRole || "-"}/ROLE`,
      );
    }
  };

  useEffect(() => {
    callGetUsers();
  }, [selectedRole]);

  useEffect(() => {
    if (!getData) return;

    if (searchTextFilterTable?.trim().length > 0) {
      const filtered = getData.filter((user) =>
        user.loginame
          ?.toLowerCase()
          .includes(searchTextFilterTable.toLowerCase()),
      );
      setFilteredUserList(filtered);
    } else {
      setFilteredUserList(getData);
    }
  }, [searchTextFilterTable, getData]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-slate-900">
            User Directory
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search user..."
              value={searchTextFilterTable}
              onChange={(e) => setSearchTextFilterTable(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            />
          </div>

          {/* Filter Role */}
          <div className="flex items-center gap-2">
            <ListFilter className="w-4 h-4 text-slate-500 hidden sm:block" />
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="px-3 py-1.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            >
              {arrayORoles?.map((item, idx) => (
                <option key={idx} value={item.ROLE?.trim()}>
                  {item.ROLE}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">Username</th>
              <th className="px-4 py-3">Password</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Emp Code</th>
              <th className="px-4 py-3">Salesman</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredUserList?.length > 0 ? (
              filteredUserList.map((row, index) => (
                <tr
                  key={index}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {row.loginame}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-mono text-sm ${
                          revealedUsers[row.loginame]
                            ? "text-slate-700"
                            : "text-slate-400"
                        }`}
                      >
                        {revealedUsers[row.loginame]
                          ? row.loginpwd || "-"
                          : "••••••••"}
                      </span>
                      <button
                        type="button"
                        title={
                          revealedUsers[row.loginame]
                            ? "Hide Password"
                            : "Show Password"
                        }
                        onClick={() => openAuthPopup(row)}
                        className="p-1 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-md transition"
                      >
                        {revealedUsers[row.loginame] ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                      {row.accessgrp}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {row.empcode || "-"}
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <div className="text-slate-800 font-medium">
                        {row.sman_name || "-"}
                      </div>
                      {row.sales_man && (
                        <div className="text-xs text-slate-400">
                          Code: {row.sales_man}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-1.5 flex-wrap">
                      {/* View Rights */}
                      <a
                        href={`user_rights?user_name=${encodeURIComponent(row.loginame?.trim() || "")}`}
                        title="View Rights"
                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md transition"
                      >
                        <Eye className="w-4 h-4" />
                      </a>

                      {/* Clone User */}
                      <button
                        title="Clone User"
                        onClick={() => {
                          setClickedUserFromList(row);
                          setShowClonePopup((prev) => !prev);
                        }}
                        className="p-1.5 text-cyan-600 hover:text-cyan-800 hover:bg-cyan-50 rounded-md transition"
                      >
                        <Copy className="w-4 h-4" />
                      </button>

                      {/* Edit User */}
                      <button
                        title="Edit User"
                        onClick={() => setCurrentUserToBeEdited(row)}
                        className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      {/* Delete User */}
                      <button
                        title="Delete User"
                        className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      {/* View Sign */}
                      <button
                        onClick={() => {
                          setShowViewPopup(true);
                          setCurrentDetailsForImageUpload({
                            userObject: row,
                            image_doc_type: "SIGNATURE",
                          });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition ml-1"
                      >
                        <PenTool className="w-3.5 h-3.5" />
                        View Sign
                      </button>

                      {/* Upload Sign */}
                      <button
                        onClick={() => {
                          setShowUploadPopup(true);
                          setCurrentDetailsForImageUpload({
                            userObject: row,
                            image_doc_type: "SIGNATURE",
                          });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        Upload Sign
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-slate-400"
                >
                  No users found matching the search criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Password Authorization Popup */}
      {authUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeAuthPopup();
          }}
        >
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-semibold text-slate-800">
                  Show Password
                </h2>
              </div>
              <button
                onClick={closeAuthPopup}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-sm text-slate-500 mb-4">
              Enter your login credentials to view the password of{" "}
              <span className="font-medium text-slate-800">
                {authUser.loginame}
              </span>
            </p>

            <label className="block text-xs font-medium text-slate-500 mb-1">
              Username
            </label>
            <input
              type="text"
              value={authUsername}
              onChange={(e) => {
                setAuthUsername(e.target.value);
                setAuthError("");
              }}
              placeholder="Username..."
              className="w-full px-3 py-2 text-sm bg-slate-100 border border-slate-300 rounded-lg outline-none transition mb-3"
            />

            <label className="block text-xs font-medium text-slate-500 mb-1">
              Password
            </label>
            <input
              type="password"
              autoFocus
              value={authPassword}
              onChange={(e) => {
                setAuthPassword(e.target.value);
                setAuthError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") confirmShowPassword();
              }}
              placeholder="Enter password..."
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            />

            {authError && (
              <p className="text-xs text-red-500 mt-2">{authError}</p>
            )}

            <div className="flex gap-3 mt-5">
              <button
                onClick={closeAuthPopup}
                disabled={authLoading}
                className="flex-1 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-600 hover:bg-slate-50 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmShowPassword}
                disabled={authLoading}
                className="flex-1 py-2 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition disabled:opacity-50"
              >
                {authLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Verifying...
                  </span>
                ) : (
                  "Show"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ListOfUsers;
