import { Navigate, Outlet } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./sidebar";
import { CURRENT_USER_LOGIN_STATUS } from "../../utils/constants";
import { useLocation } from "react-router-dom";
import { useEffect, useState, useRef } from "react";

import useApi from "../../utils/useApi";
import BreadcrumbNav from "./BreadCrumbNav";
import { API_PATHS } from "../../utils/constants";
import { useNavigate } from "react-router-dom";

import { getAllMenuModulePathAndLogo } from "../../utils/MenuModulePathAndLogoListOfThisProduct";

import { motion } from 'motion/react';
import ic_no_logo from "../../img/ic_no_module_image.png"


const ProtectedRouteLogin = () => {

  const prevRoute = sessionStorage.getItem("previousRoute");
  const [isModulePanelExpanded, setIsModulePanelExpanded] = useState(false)

  const navigate = useNavigate();



  const menu_list = getAllMenuModulePathAndLogo();

  const [groupedModuleSubmoduleMain, setGroupedModuleSubmoduleMain] = useState(null)
  const { data: datagetAllMenuOfThisRole, loading: loadinggetAllMenuOfThisRole, error: errorgetAllMenuOfThisRole, get: getAllMenuOfThisRole } = useApi()
  const [current_role_of_logged_in_user, setCurrent_role_of_logged_in_user] = useState(null)
  const [currentSelectedMouleObject, setCurrentSelectedMouleObject] = useState(null)
  const [pathArray, setPathArray] = useState(null)
  const [currentHoveredLink, setCurrentHoveredLink] = useState("")
  const [currentHoveredLinkPositon, setCurrentHoveredLinkPositon] = useState(null)

  const location = useLocation();

  const [currentPathName, setCurrentPathName] = useState(null);

  let token = false;

  const loginStatus = JSON.parse(
    localStorage.getItem("currentUserLoginStatus")
  );

  if (loginStatus) {
    token = true;
  }

  useEffect(() => {
    console.log("loc", location.pathname); // e.g., "/dashboard/settings"
    setCurrentPathName(location.pathname);
    getRoleOfUser();
  }, []);

  useEffect(() => {
    console.log("currentSelectedMouleObject []", currentSelectedMouleObject);
  }, [currentSelectedMouleObject]);

  useEffect(() => {
    console.log(
      "inside useEffect [location] ProtectedRouteMachine",
      location.pathname
    );

    setCurrentPathName(location.pathname);



  }, [location]);

  useEffect(() => {
    console.log("currentHoveredLinkPositon ", currentHoveredLinkPositon);
    const rect = currentHoveredLinkPositon?.target.getBoundingClientRect();
    console.log("currentHoveredLinkPositon rect>>>>>>>", rect);
  }, [currentHoveredLinkPositon]);

  useEffect(() => {
    if (currentPathName) {
      const pathArraySplit = location.pathname?.split("/");
      console.log("pathArray ", pathArraySplit);
      setPathArray(pathArraySplit);
    }
  }, [currentPathName]);

  const breadcrumbs = [
    { label: "page1", path: "/page1" },
    { label: "page2", path: "/page1/page2" },
    { label: "page3", path: "/page1/page2/page3" }, // current page
  ];

  const getRoleOfUser = () => {
    const currentUserObject = JSON.parse(localStorage.getItem("currentUser"));

    const userAccessGroup = currentUserObject[0].accessgrp;

    setCurrent_role_of_logged_in_user(userAccessGroup?.trim().toUpperCase());
  };

  useEffect(() => {
    if (current_role_of_logged_in_user) {
      let apiurl = `https://cubixweberp.com:213/api/ClientRoleMenuControl/${COMPANY_CODE}/${COMPANY_CODE}/${current_role_of_logged_in_user}/MAINMENU/-`;

      console.log("apiurl current_role_of_logged_in_user", apiurl);

      getAllMenuOfThisRole(apiurl);
    }
  }, [current_role_of_logged_in_user]);

  useEffect(() => {
    if (datagetAllMenuOfThisRole) {
      console.log("datagetAllMenuOfThisRole ", datagetAllMenuOfThisRole);

      const grouped = [];

      datagetAllMenuOfThisRole.forEach((item) => {
        // Find or create module
        let module = grouped.find((m) => m.MODULEID === item.MODULEID);
        if (!module) {
          module = {
            MODULEID: item.MODULEID,
            MODULENAME: item.MODULENAME,
            SUBMODULES: [],
          };
          grouped.push(module);
        }

        // Find or create submodule
        let submodule = module.SUBMODULES.find(
          (sm) => sm.SUBMODULEID === item.SUBMODULEID
        );
        if (!submodule) {
          submodule = {
            SUBMODULEID: item.SUBMODULEID,
            SUBMODULENAME: item.SUBMODULENAME,
            MENUS: [],
          };
          module.SUBMODULES.push(submodule);
        }

        // Add menu to submodule
        submodule.MENUS.push({
          MENUID: item.MENUID,
          MENUNAME: item.MENUNAME,
          IMAGEPATH: item.IMAGEPATH,
          ORDER: item.ORDER,
        });
      });

      console.log("json after grouping ", JSON.stringify(grouped, null, 2));

      setGroupedModuleSubmoduleMain(grouped);
    }
  }, [datagetAllMenuOfThisRole]);

  const [currentSubmodules, setCurrentSubmodules] = useState([]);
  useEffect(() => {
    if (groupedModuleSubmoduleMain && currentSelectedMouleObject?.MODULEID) {
      const matchedModule = groupedModuleSubmoduleMain.find(
        (item) => item.MODULEID === currentSelectedMouleObject.MODULEID
      );
      setCurrentSubmodules(matchedModule?.SUBMODULES || []);
    }
  }, [groupedModuleSubmoduleMain, currentSelectedMouleObject]);


  return token ? (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>

      <div style={{ position: "sticky", top: "0px", zIndex: 1 }}>
        <Header />
      </div>


      <div style={{ flexGrow: 1, overflowY: "scroll", width: "100vw" }} className="flex w-full ">

        <div style={{ minWidth: "7%", flexShrink: 1, overflowY: "scroll", paddingTop: "10px", paddingBottom: "10px", backgroundColor: "#ffffff" }}>
          <Sidebar setIsModulePanelExpanded={setIsModulePanelExpanded} isModulePanelExpanded={isModulePanelExpanded} setCurrentHoveredLink={setCurrentHoveredLink} setCurrentHoveredLinkPositon={setCurrentHoveredLinkPositon} setCurrentSelectedMouleObject={setCurrentSelectedMouleObject} currentSelectedMouleObject={currentSelectedMouleObject} groupedModuleSubmoduleMain={groupedModuleSubmoduleMain} />
        </div>

        {/* flexShrink means allow shrinking also like filling up extra space */}

        <div style={{ flex: 1, overflowY: "scroll" }} >
          <BreadcrumbNav pathArray={pathArray} currentPathName={currentPathName} />

          <div className="flex" style={{ overflowX: "scroll" }}>
            {location.pathname != "/home" && groupedModuleSubmoduleMain?.filter((itemFilly) => itemFilly.MODULEID == currentSelectedMouleObject?.MODULEID)[0]?.SUBMODULES?.map((submodule, index) => (


              <div className="flex">

                {currentSubmodules?.map((submoduleItem, subIndex) => (

                  submoduleItem.SUBMODULEID == submodule.SUBMODULEID &&
                  submoduleItem.MENUS.map((itemMenu) => {

                    return (
                      <div
                        key={itemMenu.MENUID}
                        onClick={() => {
                          const matchedMenu = menu_list.find(
                            (itemURLFilly) =>
                              itemURLFilly.menu_id.trim()?.toUpperCase() ===
                              itemMenu.MENUID?.trim()?.toUpperCase()
                          );

                          matchedMenu
                            ? navigate(matchedMenu.url_path)
                            : alert("No menu found");
                        }}
                        className={(menu_list.filter(
                          (itemURLFilly) => itemURLFilly.url_path.trim()?.toUpperCase() === prevRoute.trim()?.toUpperCase()

                        )[0]?.menu_id == itemMenu.MENUID) ? "p-2 flex items-center justify-between bg-gray-300 hover:cursor-pointer group"
                          : "p-2 flex items-center justify-between hover:bg-gray-300 hover:cursor-pointer transition-colors duration-200 group"}
                      >


                        <span style={{ display: "flex", alignItems: "center" }}>
                          {menu_list.filter((itemFilly) => itemFilly.menu_id?.trim()?.toUpperCase() == itemMenu.MENUID?.trim()?.toUpperCase())?.length == 1 ?
                            <img style={{ width: "20px", height: "20px" }} src={menu_list.filter((itemFilly) => itemFilly.menu_id?.trim()?.toUpperCase() == itemMenu.MENUID?.trim()?.toUpperCase())[0].image} /> :
                            <img style={{ width: "20px", height: "20px" }} src={ic_no_logo} />
                          }
                          <span style={{ whiteSpace: "nowrap" }} className="text-sm text-muted-foreground">
                            {itemMenu.MENUNAME}
                            {console.log("currentSelectedMouleObject?.MODULEID, submoduleItem , itemMenu screen", currentSelectedMouleObject?.MODULEID, submoduleItem, itemMenu)}
                          </span>
                        </span>


                        {
                          (menu_list.filter(
                            (itemURLFilly) => itemURLFilly.url_path.trim()?.toUpperCase() === prevRoute.trim()?.toUpperCase()

                          )[0]?.menu_id == itemMenu.MENUID) ? <svg
                            style={{ marginLeft: "18px" }}
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="
                            w-4 h-4
                            lucide lucide-arrow-up-right
                          "
                          >
                            <line x1="7" y1="17" x2="17" y2="7" />
                            <polyline points="7 7 17 7 17 17" />
                          </svg>
                            :

                            <svg
                              style={{ marginLeft: "18px" }}
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="
                            w-4 h-4
                            opacity-0
                            group-hover:opacity-100
                            transition-opacity duration-200
                            lucide lucide-arrow-up-right
                          "
                            >
                              <line x1="7" y1="17" x2="17" y2="7" />
                              <polyline points="7 7 17 7 17 17" />
                            </svg>
                        }


                      </div>
                    )
                  })


                ))}

              </div>


            ))}

          </div>



          <Outlet context={{ currentSelectedMouleObject, groupedModuleSubmoduleMain, loadinggetAllMenuOfThisRole }} />
        </div>






      </div>


      {/* flexShrink means allow shrinking also like filling up extra space */}

      <div style={{ flex: 1, overflowY: "scroll" }}>
        <BreadcrumbNav
          pathArray={pathArray}
          currentPathName={currentPathName}
        />
        <Outlet
          context={{
            currentSelectedMouleObject,
            groupedModuleSubmoduleMain,
            loadinggetAllMenuOfThisRole,
          }}
        />
      </div>
    </div>

  ) : (
    <Navigate to="/" />
  );
};

export default ProtectedRouteLogin;
