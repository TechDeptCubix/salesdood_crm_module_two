import {
  ListOrdered,
  Printer,
  Settings2,
  ShieldCheck,
  Upload,
  Users,
  X, // Added X icon for closing the modal
} from "lucide-react";
import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Modal from "../common/CommonModal";
import { set } from "date-fns";

const Settings = ({ rowsPerPage, setRowsPerPage }) => {
  const navigate = useNavigate();

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  const requiredHeaders = [
    "Code",
    "description",
    "opnQty",
    "opCost",
    "Price1",
    "Price2",
    "Price3",
    "Oem",
    "Group",
    "SubGroup",
    "Category",
    "SubCategory",
    "Unit",
    "Modelno",
    "Origin",
    "Specification",
    "FixedCost",
  ];

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      // You can add validation here for .xls or .xlsx
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "[]");
  const isAdmin = currentUser[0]?.accessgrp?.trim()?.toUpperCase() === "ADMIN";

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
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className=" mx-auto">
        <header className="mb-8">
          <h3 className="text-3xl font-bold text-gray-900">Settings</h3>
          <p className="text-gray-500">
            Manage your application preferences and administrative controls.
          </p>
        </header>

        {isAdmin ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {adminActions.map((item) => (
              <div
                key={item.title}
                // 3. Logic: If it's a modal, open it; otherwise, navigate
                onClick={() =>
                  item.isModal
                    ? setIsUploadModalOpen(true)
                    : navigate(item.path)
                }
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
  );
};

export default Settings;
