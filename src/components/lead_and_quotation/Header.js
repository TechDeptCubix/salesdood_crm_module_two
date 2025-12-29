import React, { useEffect, useState, useRef } from "react";
import salesDood2 from "../../utils/salesDood2.png";
import {
  AiOutlineSetting,
  AiOutlineSearch,
  AiOutlineMail,
  AiOutlineBell,
  AiOutlineClose,
} from "react-icons/ai";
import { RiFullscreenLine } from "react-icons/ri";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import { useNavigate } from "react-router-dom";
import "../../css/Header.css";
import {
  CURRENT_SELECTED_DEPARTMENT,
  CURRENT_USER,
  CURRENT_USER_NAME,
} from "../../utils/constants";
import { LogOut, Power, Settings, X } from "lucide-react";

const Header = () => {
  const [hideRightSideBar, sethideRightSideBar] = useState(true);
  const navigate = useNavigate();
  const [searchItem, setSearchItem] = useState("");
  const [team, setTeam] = useState("");
  const [dept, setDept] = useState("");

  const rightSidebarRef = useRef(null);
  const toggleButtonRef = useRef(null);

  const handleSearchChange = (e) => {
    setSearchItem(e.target.value);
  };

  const clearSearchItem = () => {
    setSearchItem("");
  };

  const handleChange = (e) => {
    console.log("team is selected:1", e.target.value);
    setTeam(e.target.value);
  };

  const handleDeptChange = (e) => {
    const userSelectedDepartment = e.target.value;
    setDept(userSelectedDepartment);
    localStorage.setItem("currentSelectedDepartment", userSelectedDepartment);
    window.location.reload();
  };

  const handleClick = () => {
    const currentUserObject = JSON.parse(localStorage.getItem("currentUser"));
    const userAccessGroup = currentUserObject[0].accessgrp;

    if (userAccessGroup?.trim().toUpperCase() === "CADMIN") {
      navigate("/");
    } else {
      navigate("/");
    }
  };

  const [userDepartmentList, setUserDepartment] = useState(null);
  const [userName, setUserName] = useState(null);

  // useEffect(() => {
  //   console.log("userDepartmentList in Header", userDepartmentList);
  // }, [userDepartmentList]);

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const currentUserName = CURRENT_USER_NAME;
    let currentDepartment = localStorage.getItem("currentSelectedDepartment");
    
    if(currentDepartment?.trim() == ""){
      currentDepartment = currentUser[0].DEPTNO
    }
    localStorage.setItem("currentSelectedDepartment", currentDepartment);

    console.log("currentUser in Header currentDepartment", currentUser, currentDepartment);

    if (currentUser) {
      setUserDepartment(currentUser);
      setUserName(currentUser[0]?.user);
      setDept(currentDepartment);
    } else {
      console.log("No currentUser found in localStorage");
      setUserDepartment(null);
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (window.innerWidth >= 576) return;

      if (
        !hideRightSideBar && // Sidebar is open
        rightSidebarRef.current &&
        !rightSidebarRef.current.contains(event.target) &&
        toggleButtonRef.current &&
        !toggleButtonRef.current.contains(event.target)
      ) {
        sethideRightSideBar(true);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    // Cleanup
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [hideRightSideBar]);

  const toggleHideRightSideBar = () => {
    sethideRightSideBar((prev) => !prev);
  };
  const onSignOut = () => {
    const confirmed = window.confirm("Are you sure want to sign out?");
    if (!confirmed) return;
    localStorage.removeItem("currentUser");
    localStorage.removeItem("currentUserName");
    localStorage.removeItem("currentUserEmployeeID");
    localStorage.removeItem("currentSelectedDepartment");
    localStorage.removeItem("currentUserLoginStatus");
    navigate("/");
  };
  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error(
          `Error trying to enable full-screen mode: ${err.message} (${err.name})`
        );
      });
    } else {
      document.exitFullscreen();
    }
  };

  return (
    <header className="text-black p-1 flex items-center bg-[#f8f8f8] justify-between w-full ">
      <div className="flex gap-6 justify-between items-center header-logo-togglebutton-container">
        <div className="flex gap-2">
          <img
            onClick={handleClick}
            src={salesDood2}
            alt="Salesdood"
            className="rounded w-auto lg:h-14 h-12 text-xl text-black font-semibold cursor-pointer"
          />
        </div>

        <div className="lg:hidden flex items-center gap-1 ">
          <button
            ref={toggleButtonRef}
            onClick={toggleHideRightSideBar}
            className="sm:hidden p-1 text-[#808080] hover:text-[#606060] transition-colors duration-200"
          >
            <Settings className="w-6 h-6" />
          </button>

          <button
            title="Logout"
            onClick={onSignOut}
            className="sm:hidden text-white bg-red-500 flex flex-col items-center  transition-colors duration-200 p-1 hover:bg-red-600 rounded-full"
          >
            <Power className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Overlay for mobile when sidebar is open */}
      {!hideRightSideBar && (
        <div
          className="sm:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => sethideRightSideBar(true)}
        />
      )}

      <div
        ref={rightSidebarRef}
        className={`
          header-right-part flex justify-center items-center gap-2 z-40
          sm:flex sm:flex-row sm:static sm:bg-transparent sm:h-auto sm:p-0 sm:translate-x-0
          ${
            hideRightSideBar
              ? "max-sm:translate-x-full"
              : "max-sm:translate-x-0"
          }
          max-sm:fixed max-sm:right-0 max-sm:top-0 max-sm:h-screen max-sm:w-80 
          max-sm:bg-white max-sm:shadow-2xl max-sm:flex-col max-sm:justify-start 
          max-sm:items-stretch max-sm:p-6 max-sm:pt-16
          max-sm:transition-transform max-sm:duration-300 max-sm:ease-in-out
        `}
      >
        {/* Close button for mobile */}
        <button
          onClick={toggleHideRightSideBar}
          className="sm:hidden absolute top-4 right-4 p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors duration-200"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="relative max-sm:w-full max-sm:mb-6">
          <input
            type="text"
            value={searchItem}
            onChange={handleSearchChange}
            placeholder="Search Anything …"
            className="w-full py-2 pl-10 pr-4 rounded-lg bg-white text-black placeholder-gray-400 border border-gray-200 shadow-sm max-sm:border-gray-300"
          />
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
            <AiOutlineSearch className="text-gray-500" />
          </div>
          {searchItem && (
            <div
              className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer hover:text-gray-700 transition-colors duration-200"
              onClick={clearSearchItem}
            >
              <AiOutlineClose className="text-gray-500" />
            </div>
          )}
        </div>

        <div className="max-sm:w-full max-sm:mb-4">
          <FormControl
            sx={{
              minWidth: { xs: "100%", sm: 110 },
              "& .MuiInputBase-root": {
                fontSize: "14px",
              },
            }}
            size="small"
          >
            <InputLabel
              id="team-select-label"
              sx={{
                fontFamily: "'Figtree', sans-serif",
                fontSize: "14px",
              }}
            >
              Team
            </InputLabel>
            <Select
              labelId="team-select-label"
              id="team-select"
              value={team}
              label="Team"
              onChange={handleChange}
              MenuProps={{
                PaperProps: {
                  sx: {
                    boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.1)",
                    borderRadius: "8px",
                  },
                },
              }}
            >
              <MenuItem value="">
                <em className="text-gray-400">Select Team</em>
              </MenuItem>
              <MenuItem value="general">General</MenuItem>
              <MenuItem value="teamA">Team A</MenuItem>
              <MenuItem value="teamB">Team B</MenuItem>
              <MenuItem value="teamC">Team C</MenuItem>
              <MenuItem value="teamD">Team D</MenuItem>
            </Select>
          </FormControl>
        </div>

        {/* Department Select */}
        <div className="max-sm:w-full max-sm:mb-6">
          <FormControl
            sx={{
              minWidth: { xs: "100%", sm: 110 },
              "& .MuiInputBase-root": {
                fontSize: "14px",
              },
            }}
            size="small"
          >
            <InputLabel
              id="department-select-label"
              sx={{
                fontFamily: "'Figtree', sans-serif",
                fontSize: "14px",
              }}
            >
              Department
            </InputLabel>
            <Select
              labelId="department-select-label"
              id="department-select"
              value={dept}
              label="Department"
              onChange={handleDeptChange}
              MenuProps={{
                PaperProps: {
                  sx: {
                    boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.1)",
                    borderRadius: "8px",
                  },
                },
              }}
            >
              <MenuItem value="">
                <em className="text-gray-400">Select Department</em>
              </MenuItem>
              {userDepartmentList?.map((itemDept) => (
                <MenuItem key={itemDept.DEPTNO} value={itemDept.DEPTNO?.trim()}>
                  {itemDept.DEPTNO?.trim()}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </div>

        <div className="flex items-center justify-center gap-4 max-sm:flex-col max-sm:items-stretch max-sm:gap-6 max-sm:mt-4">
          <div className="flex items-center justify-center gap-3 max-sm:justify-around max-sm:py-4 max-sm:border-t max-sm:border-b max-sm:border-gray-200">
            <button className="text-black relative hover:text-blue-600 transition-colors duration-200 p-2 hover:bg-gray-100 rounded-full">
              <AiOutlineMail className="text-xl" />
              <span className="absolute -top-1 -right-1 bg-green-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                4
              </span>
            </button>
            <button className="text-black relative hover:text-blue-600 transition-colors duration-200 p-2 hover:bg-gray-100 rounded-full">
              <AiOutlineBell className="text-xl" />
              <span className="absolute -top-1 -right-1 bg-green-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                7
              </span>
            </button>
            <button
              onClick={toggleFullScreen}
              title="Toggle Full screen"
              className="text-black relative hover:text-blue-600 transition-colors duration-200 p-2 hover:bg-gray-100 rounded-full"
            >
              <RiFullscreenLine className="text-xl" />
            </button>
            <button onClick={()=>navigate("/settings")} className="text-black hover:text-blue-600 transition-colors duration-200 p-2 hover:bg-gray-100 rounded-full">
              <AiOutlineSetting className="text-xl" />
            </button>
            <button
              title="Logout"
              onClick={onSignOut}
              className="text-white bg-red-500 lg:flex hidden flex-col items-center  transition-colors duration-200 p-1.5 hover:bg-red-600 rounded"
            >
              <LogOut size={20} />
              <span className=" text-xs font-medium">Sign Out</span>
            </button>
          </div>

          {/* User Profile Section */}
          <div className="flex flex-col justify-center items-center  max-sm:py-3">
            <img
              src="https://static.vecteezy.com/system/resources/previews/024/766/958/non_2x/default-male-avatar-profile-icon-social-media-user-free-vector.jpg"
              alt="User Avatar"
              className="w-10 h-10 rounded-full object-cover border border-gray-200  max-sm:w-16 max-sm:h-16"
            />
            <p className="text-sm font-medium text-gray-700 max-sm:text-base capitalize">
              {userName}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
