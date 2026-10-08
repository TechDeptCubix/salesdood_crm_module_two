import React from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Settings2,
  ShieldCheck,
  Users,
  Upload,
  Settings as LucideSettings,
  Monitor,
  Warehouse,
  File
} from "lucide-react";
import Modal from "../common/CommonModal";
import DeptHeaderFooterUpdater from "./DeptHeaderFooterUpdater";
import canUserSeeThis from "../common/CheckCanUserSeeThis";

const Settings = ({ rowsPerPage, setRowsPerPage }) => {
  const navigate = useNavigate();

  const currentUser = React.useMemo(
    () => JSON.parse(localStorage.getItem("currentUser") || "[]"),
    [],
  );
  const isAdmin = currentUser[0]?.accessgrp?.trim()?.toUpperCase() === "ADMIN";

  const hasCZAccess = canUserSeeThis("CZ");

  const adminActions = [
    {
      title: "Roles",
      icon: <ShieldCheck />,
      path: "/customer_control/roles",
      desc: "Manage user permissions and access levels.",
    },
    {
      title: "Users",
      icon: <Users />,
      path: "/customer_control/users",
      desc: "View, edit, and manage system users.",
    },
    {
      title: "GL Voucher Settings",
      icon: <Settings2 />,
      path: "/customer_control/gl_voucher_settings",
      desc: "Configure general ledger parameters.",
    },
    {
      title: "Inventory Master Upload",
      icon: <Upload />,
      path: "/stock_upload",
      desc: "Bulk upload stock and inventory data.",
    },
    {
      title: "Application Utilities",
      icon: <LucideSettings />,
      path: "/settings/application_utilities",
      desc: "Manage Application Settings",
    },
    {
      title: "Device Details",
      icon: <Monitor />,
      path: "/customer_control/device_details",
      desc: "Identify Devices",
    },
    {
      title: "Department Master",
      icon: <Warehouse />,
      path: "OPEN_DEPT_MODAL",
      desc: "Identify Departments",
    },
    {
      title: "Report Settings",
      icon: <File />,
      path: "OPEN_REPORT_SETTINGS_AUTH_MODAL",
      desc: "Report Template Creation",
    },
  ];

  const [isDeptModalOpen, setIsDeptModalOpen] = React.useState(false);

  // ---- Report Settings auth popup state ----
  const [isReportAuthOpen, setIsReportAuthOpen] = React.useState(false);
  const [reportUsername, setReportUsername] = React.useState("");
  const [reportPassword, setReportPassword] = React.useState("");
  const [reportAuthLoading, setReportAuthLoading] = React.useState(false);
  const [reportAuthError, setReportAuthError] = React.useState("");

  const closeReportAuthModal = () => {
    setIsReportAuthOpen(false);
    setReportUsername("");
    setReportPassword("");
    setReportAuthError("");
    setReportAuthLoading(false);
  };

  const handleReportAuthSubmit = async (e) => {
    e.preventDefault();
    if (!reportUsername || !reportPassword) {
      setReportAuthError("Please enter both username and password.");
      return;
    }

    setReportAuthLoading(true);
    setReportAuthError("");

    try {
      const targetCompanyCode = localStorage.getItem("companyCode");

      const response = await axios.get(
        `${process.env.REACT_APP_BASE_URL}:213/api/LoginUser?user=${encodeURIComponent(
          reportUsername,
        )}&pass=${encodeURIComponent(reportPassword)}&cmpcode=${encodeURIComponent(
          "CUBIX" || "",
        )}`,
      );

      const loginData = response.data || [];
      const successUser = loginData.find(
        (user) => user.Userlogin === "Sucess",
      );

      if (successUser) {
        closeReportAuthModal();
        navigate("/all-company-report-list");
      } else {
        setReportAuthError("Invalid username or password.");
      }
    } catch (err) {
      setReportAuthError(
        err.response?.data?.message ||
          "Login failed. Please check your credentials and try again.",
      );
    } finally {
      setReportAuthLoading(false);
    }
  };

  const filteredActions = adminActions.filter((item) => {
    if (isAdmin) return true;
    if (item.title === "Application Utilities" && hasCZAccess) return true;
    return false;
  });

  return (
    <>
      <div className=" bg-gray-50 p-8">
        <div className=" mx-auto">
          <header className="mb-8">
            <h3 className="text-3xl font-bold text-gray-900">Settings</h3>
            <p className="text-gray-500">
              Manage your application preferences and administrative controls.
            </p>
          </header>

          {filteredActions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredActions?.map((item) => (
                <div
                  key={item.title}
                  onClick={() => {
                    if (item.path === "OPEN_DEPT_MODAL") {
                      setIsDeptModalOpen(true);
                    } else if (item.path === "OPEN_REPORT_SETTINGS_AUTH_MODAL") {
                      setIsReportAuthOpen(true);
                    } else {
                      navigate(item.path);
                    }
                  }}
                  className="group p-6 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-400 transition-all cursor-pointer"
                >
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    {item.icon}
                  </div>
                  <h4 className="text-lg font-semibold text-gray-800">
                    {item.title}
                  </h4>
                  <p className="text-sm text-gray-500 mt-1">{item.desc}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-yellow-50 border border-yellow-100 p-6 rounded-xl text-center">
              <p className="text-yellow-700 font-medium">Access Restricted</p>
              <p className="text-yellow-600 text-sm">
                Please contact your administrator for permission to view these
                settings.
              </p>
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={isDeptModalOpen}
        onClose={() => setIsDeptModalOpen(false)}
        title="Department Master"
        size="xl"
      >
        <DeptHeaderFooterUpdater />
      </Modal>

      <Modal
        isOpen={isReportAuthOpen}
        onClose={closeReportAuthModal}
        title="Report Settings Access"
        size="sm"
      >
        <form onSubmit={handleReportAuthSubmit} className="p-4">
          <p className="text-sm text-gray-500 mb-4">
            Access only for CUBIX support team
          </p>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Username
            </label>
            <input
              type="text"
              value={reportUsername}
              onChange={(e) => setReportUsername(e.target.value)}
              autoFocus
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="Enter username"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              value={reportPassword}
              onChange={(e) => setReportPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="Enter password"
            />
          </div>

          {reportAuthError && (
            <p className="text-sm text-red-600 mb-4">{reportAuthError}</p>
          )}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={closeReportAuthModal}
              className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={reportAuthLoading}
              className="px-4 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {reportAuthLoading ? "Verifying..." : "Continue"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default Settings;