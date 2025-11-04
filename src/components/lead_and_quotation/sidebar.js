import React, { useEffect, useState, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  AiOutlineInteraction,
  AiOutlineExport,
  AiOutlineUser,
  AiOutlineMail,
  AiOutlineSetting,
  AiOutlineCheckCircle,
  AiOutlineTeam,
  AiOutlineStock,
} from "react-icons/ai";
import { GrAnalytics } from "react-icons/gr";
import "../../css/Sidebar.css";
import { CURRENT_USER } from "../../utils/constants";
import { AlignRight, X } from "lucide-react";


import ic_no_logo from "../../img/no_logo.svg"



import { getAllModuleImages } from "../../utils/MenuModulePathAndLogoListOfThisProduct";

const Sidebar = (props) => {

  const navigate = useNavigate();

  const module_list = getAllModuleImages()

  const { isModulePanelExpanded, setIsModulePanelExpanded } = props

  const { setCurrentSelectedMouleObject,currentSelectedMouleObject, groupedModuleSubmoduleMain } = props

  console.log("sidebar loaded")

  useEffect(() => {

    if (groupedModuleSubmoduleMain) {
      setCurrentSelectedMouleObject(groupedModuleSubmoduleMain[0])
    }
  }, [groupedModuleSubmoduleMain])


  const [accessGroup, setAccessGroup] = useState("");
  const [hideLeftSideBar, setHideLeftSideBar] = useState(true); // Sidebar hidden by default on small screens
  const [showSampleRequestMenu, setShowSampleRequestMenu] = useState(false);

  // Ref for the sidebar element
  const sidebarRef = useRef(null);
  const toggleButtonRef = useRef(null);

  const toggleLeftSideBar = () => {
    setHideLeftSideBar((prev) => !prev);
  };

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Only handle click outside on mobile screens when sidebar is open
      if (window.innerWidth >= 768) return; // md breakpoint

      if (
        !hideLeftSideBar && // Sidebar is open
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target) && // Click is outside sidebar
        toggleButtonRef.current &&
        !toggleButtonRef.current.contains(event.target) // Click is not on toggle button
      ) {
        setHideLeftSideBar(true);
      }
    };

    // Add event listener
    document.addEventListener("mousedown", handleClickOutside);

    // Cleanup
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [hideLeftSideBar]);

  useEffect(() => {
    const currentUserObject = JSON.parse(localStorage.getItem("currentUser"));
    const userAccessGroup = currentUserObject[0].accessgrp;
    setAccessGroup(userAccessGroup);

    if (
      userAccessGroup?.trim().toUpperCase() === "ADMIN" ||
      userAccessGroup?.trim().toUpperCase() === "CADMIN" ||
      userAccessGroup?.trim().toUpperCase() === "CACCOUNTS" ||
      userAccessGroup?.trim().toUpperCase() === "C ACC JUNIOR"
    ) {
      setShowSampleRequestMenu(true);
    }
  }, []);

  return (
    <div  style={{ backgroundColor: "#ffffff", borderRadius: "8px", margin: "10px" }}>
      <button
        ref={toggleButtonRef}
        onClick={toggleLeftSideBar}
        className="md:hidden fixed top-2 right-16 z-20 p-2 text-[#808080]"
        style={{ margin: "10px" }}
      >
        {hideLeftSideBar ? (
          <AlignRight className="w-6 h-6" />
        ) : (
          <X className="w-6 h-6" />
        )}
      </button>

      {/* Overlay for mobile when sidebar is open */}
      {!hideLeftSideBar && (
        <div
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-10"
          onClick={() => setHideLeftSideBar(true)}
        />
      )}

      <aside
        ref={sidebarRef}
        className={`  transition-all duration-300 ease-in-out 
          ${hideLeftSideBar
            ? "-translate-x-full md:translate-x-0"
            : "translate-x-0"
          }`}
      >
        <div style={{ display: "flex", justifyContent: "end" }}>
          <button className="shadow rounded" style={{ backgroundColor: "#ffffff", padding: "2px", margin: "10px" }} onClick={() => setIsModulePanelExpanded(prev => !prev)}>{isModulePanelExpanded ? <svg style={{ width: "20px", height: "20px" }} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" transform="matrix(-1, 0, 0, -1, 0, 0)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M10 7L15 12L10 17" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg> :
            <svg style={{ width: "20px", height: "20px" }} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M10 7L15 12L10 17" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>
          }</button>
        </div>

        <ul className="p-2 space-y-2.5 flex flex-col justify-start items-start h-full">
          <div style={{ margin: "0px auto" }} className="flex-1 space-y-2.5">
            {groupedModuleSubmoduleMain?.map((item) => (
              <li
                key={item.MODULEID}
                className={`flex items-center p-1 w-full mb-4 shadow  ${currentSelectedMouleObject?.MODULEID == item.MODULEID
                  ? "bg-blue-600 text-white font-semibold border-r-4 border-blue-800 shadow-sm"
                  : "text-gray-700 hover:bg-gray-100 hover:text-blue-700"
                }`}
                onClick={() => {
                  setCurrentSelectedMouleObject(item); // set selected module
                  navigate("/home"); // navigate to Home page
                }}
                style={{ padding: "10px", backgroundColor: "#f8f8f8" }}
              >
                {/* <NavLink


                  className={({ isActive }) =>
                    isActive
                      ? "font-medium text-indigo-500 flex items-center"
                      : "font-medium flex items-center"
                  }
                  onClick={() => setHideLeftSideBar(true)}
                > */}
                <div>

                  {module_list.filter((itemFilly) => itemFilly.module_id == item.MODULEID)?.length == 1 ?
                    <img style={{ width: "30px", height: "30px" }} src={module_list.filter((itemFilly) => itemFilly.module_id == item.MODULEID)[0].image} /> :
                    <img style={{ width: "30px", height: "30px" }} src={ic_no_logo} />
                  }

                  {
                    isModulePanelExpanded &&
                    <span className="text-xs" style={{ color: "#000000" }}>{item.MODULENAME}</span>
                  }
                </div>
                {/* </NavLink> */}
              </li>
            ))}
          </div>




          {/* Sign Out - Fixed at bottom */}
          {/* <div className="mt-auto pb-4">
            <button
              onClick={onSignOut}
              className="flex justify-center items-center w-full bg-red-500 hover:bg-red-600 transition-colors duration-200 text-white p-2 rounded"
            >
              <div className="flex flex-col justify-center items-center text-center">
                <AiOutlineExport className="w-6 h-6" />
                <span className="text-xs">Sign Out</span>
              </div>
            </button>
          </div> */}
        </ul>
      </aside>
    </div>
  );
};

export default Sidebar;
