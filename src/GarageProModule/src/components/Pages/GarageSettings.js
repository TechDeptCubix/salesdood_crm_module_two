import React from "react";
import BuildIcon from "@mui/icons-material/Build";
import GroupIcon from "@mui/icons-material/Group";
import StorefrontIcon from "@mui/icons-material/Storefront";
import InventoryIcon from "@mui/icons-material/Inventory";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import AssignmentIcon from "@mui/icons-material/Assignment";
import { useNavigate } from "react-router-dom";

const GarageSettings = () => {
const garageSettingscards = [
  {
    icon: <StorefrontIcon className="text-indigo-500" fontSize="large" />,
    label: "My Garage Profile",
    route: "/garage-settings",
    disabled: true,
  },
  //  Add Garage User Hidden , It is available for common 
  // {
  //   icon: <GroupIcon className="text-pink-500" fontSize="large" />,
  //   label: "Garage Users",
  //   // route: "garage-users",
  //   route: "/garage-users",
  //   disabled: false,
  // },
  {
    icon: <BuildIcon className="text-red-500" fontSize="large" />,
    label: "Service & Parts Master",
    route: "/garage-settings",
    disabled: true,
  },
  {
    icon: <InventoryIcon className="text-yellow-500" fontSize="large" />,
    label: "My Service Packages",
    route: "/garage-settings",
    disabled: true,
  },
  {
    icon: <LocalOfferIcon className="text-green-500" fontSize="large" />,
    label: "Tags Master",
    route: "/garage-settings",
    disabled: true,
  },
  {
    icon: <AssignmentIcon className="text-blue-500" fontSize="large" />,
    label: "Create Checklists/Inspection/Healthcard",
    route: "/garage-settings",
    disabled: true,
  },
  {
    icon: <AssignmentIcon className="text-blue-500" fontSize="large" />,
    label: "Preferences and Settings",
    route: "/garage-settings",
    disabled: true,
  },
  {
    icon: <AssignmentIcon className="text-blue-500" fontSize="large" />,
    label: "Integration",
    route: "/garage-settings",
    disabled: true,
  },
  {
    icon: <AssignmentIcon className="text-blue-500" fontSize="large" />,
    label: "Connect",
    route: "/garage-settings",
    disabled: true,
  },
  {
    icon: <AssignmentIcon className="text-blue-500" fontSize="large" />,
    label: "Generate",
    route: "/garage-settings",
    disabled: true,
  },
];



  const navigate = useNavigate();

const onSettingsNavigate = (route, disabled) => {
  if (!disabled) navigate(route);
};

  return (
    <div className="p-6 overflow-y-scroll h-screen scrollbar-none "  
    >
      {/* <h2 className="text-center text-2xl font-normal mb-6 ">
        Garage Settings
      </h2> */}

      <h2 className="text-2xl pl-4 mb-4"> Garage Settings</h2>

<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-5">
  {garageSettingscards.map((item, index) => (
    <div
      key={index}
      className={`p-6 rounded-lg shadow flex flex-col items-center justify-center space-y-3 transition-all duration-200 
        ${item.disabled ? "bg-gray-200 cursor-not-allowed opacity-50" : "bg-white hover:shadow-md cursor-pointer"}
      `}
      onClick={() => onSettingsNavigate(item.route, item.disabled)}
    >
      {item.icon}
      <h3 className="text-center text-gray-800 font-medium text-lg">
        {item.label}
      </h3>
    </div>
  ))}
</div>
    </div>
  );
};

export default GarageSettings;
