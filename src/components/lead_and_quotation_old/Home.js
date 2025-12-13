import React, { useState } from "react";

import { ArrowRight, IceCreamBowl, Play } from "lucide-react";

import "../../css/Home.css";

import { motion } from "motion/react";

import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import axios from "axios";
// import { API_PATHS, COMPANY_CODE } from "../../utils/constants";

import ic_no_logo from "../../img/ic_no_module_image.png";

import {
  getAllMenuModulePathAndLogo,
  getAllModuleImages,
  getAllSubModuleImages,
} from "../../utils/MenuModulePathAndLogoListOfThisProduct";

import useApi from "../../utils/useApi";
import { useOutletContext } from "react-router-dom";
import { AnimatedBackground } from "./AnimatedBackground";
import { usePreviousRoute } from "../../utils/RouteTracker";

function Home() {
  const COMPANY_CODE = localStorage.getItem("companyCode") || "CUBOT";
  const prevRoute = sessionStorage.getItem("previousRoute");

  const { currentSelectedMouleObject, groupedModuleSubmoduleMain } =
    useOutletContext();

  const {
    data: dataSubmoduleList,
    loading: loadingSubModulesInAModule,
    error: errorSubmoduleList,
    get: getSubmoduleList,
  } = useApi();
  const {
    data: datagetMenuOfSubmodule,
    loading: loadinggetMenuOfSubmodule,
    error: errorgetMenuOfSubmodule,
    get: getMenuOfSubmodule,
  } = useApi();
  const {
    data: datagetAllMenuOfThisRole,
    loading: loadinggetAllMenuOfThisRole,
    error: errorgetAllMenuOfThisRole,
    get: getAllMenuOfThisRole,
  } = useApi();

  const menu_list = getAllMenuModulePathAndLogo();
  const sub_module_list = getAllSubModuleImages();

  const [current_role_of_logged_in_user, setCurrent_role_of_logged_in_user] =
    useState(null);
  const [allowedSubmodulesForThisModule, setallowedSubmodulesForThisModule] =
    useState(null);

  const [current_module_id_to_show, setCurrent_module_id_to_show] =
    useState("SALESDOOD");
  const navigate = useNavigate();

  const getAllowedSubModules = () => {
    let apiurl = `https://cubixweberp.com:213/api/ClientMenuControl/CUBOT/${COMPANY_CODE}/SUBMODULES/${current_module_id_to_show}`;
    axios
      .get(apiurl)
      .then((res) => {
        setallowedSubmodulesForThisModule(res.data);
        console.log("apiurl -->.", apiurl, res.data);
      })
      .catch((err) => {
        console.log("err", apiurl, err);
      });
  };

  const getAllowedSubModulesForThisRole = () => {
    let apiurl = `https://cubixweberp.com:213/api/ClientRoleMenuControl/${COMPANY_CODE}/${COMPANY_CODE}/${current_role_of_logged_in_user}/MAINMENU/-`;
    axios
      .get(apiurl)
      .then((res) => {
        //wedMenuForThisRole(res.data)
        console.log("apiurl -->.", apiurl, res.data);
      })
      .catch((err) => {
        console.log("err", apiurl, err);
      });
  };

  useEffect(() => {
    if (allowedSubmodulesForThisModule) {
      getAllowedSubModulesForThisRole();
    }
  }, [allowedSubmodulesForThisModule]);

  const getRoleOfUser = () => {
    const currentUserObject = JSON.parse(localStorage.getItem("currentUser"));

    const userAccessGroup = currentUserObject[0].accessgrp;

    setCurrent_role_of_logged_in_user(userAccessGroup?.trim().toUpperCase());
  };

  useEffect(() => {
    if (current_role_of_logged_in_user) {
      getAllowedSubModulesForThisRole();

      getAllMenuOfThisRole(
        `https://cubixweberp.com:213/api/ClientRoleMenuControl/${COMPANY_CODE}/${COMPANY_CODE}/${current_role_of_logged_in_user}/MAINMENU/-`
      );
    }
  }, [current_role_of_logged_in_user]);

  useEffect(() => {
    getRoleOfUser();
    getAllowedSubModules();
  }, []);

  const [currentSubmodules, setCurrentSubmodules] = useState([]);

  useEffect(() => {
    if (groupedModuleSubmoduleMain && currentSelectedMouleObject?.MODULEID) {
      const matchedModule = groupedModuleSubmoduleMain.find(
        (item) => item.MODULEID === currentSelectedMouleObject.MODULEID
      );
      setCurrentSubmodules(matchedModule?.SUBMODULES || []);
    }
  }, [groupedModuleSubmoduleMain, currentSelectedMouleObject]);

  console.log(
    "currentSelectedMouleObject Home groupedModuleSubmoduleMain menu_list_hardcoded ",
    currentSelectedMouleObject,
    groupedModuleSubmoduleMain,
    menu_list
  );

  return (
    <div className="pt-5">
      <div style={{ margin: "0px 20px" }}>
        <h2>{currentSelectedMouleObject?.MODULEID}</h2>
      </div>

      {console.log(
        "groupedModuleSubmoduleMain filtered in screen",
        groupedModuleSubmoduleMain?.filter(
          (itemFilly) =>
            itemFilly.MODULEID == currentSelectedMouleObject?.MODULEID
        )
      )}

      <div
        style={{ margin: "20px 20px 10px 20px" }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 "
      >
        {groupedModuleSubmoduleMain
          ?.filter(
            (itemFilly) =>
              itemFilly.MODULEID == currentSelectedMouleObject?.MODULEID
          )[0]
          ?.SUBMODULES?.map((submodule, index) => (
            <motion.div
              key={submodule.title}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <div className="   transition-all duration-300 border-border/50 bg-card/50 backdrop-blur-sm p-4">
                <div className="pb-3">
                  <div className="flex items-center">
                    {/* <div className={`w-12 h-12 shadow rounded-lg bg-gradient-to-r ${submodule.color} flex items-center justify-center`}>

                    {sub_module_list.filter((itemFilly) => itemFilly.sub_module_id == submodule.SUBMODULEID)?.length == 1 ?
                      <img style={{ width: "30px", height: "30px" }} src={sub_module_list.filter((itemFilly) => itemFilly.sub_module_id == submodule.SUBMODULEID)[0].image} /> :
                      <img style={{ width: "30px", height: "30px" }} src={ic_no_logo} />
                    }
                  </div> */}

                    <h5
                      style={{
                        fontWeight: "600",
                        color: "#584b4b",
                        marginTop: "4px",
                        marginLeft: "10px",
                      }}
                      className="text-lg bg-gradient-to-r from-blue-500 to-green-500 bg-[length:100%_2px] bg-no-repeat bg-bottom"
                    >
                      {submodule.SUBMODULENAME}
                    </h5>
                  </div>
                </div>

                {console.log(
                  " menu list  -->",
                  groupedModuleSubmoduleMain
                    ?.filter(
                      (itemFilly) =>
                        itemFilly.MODULEID ==
                        currentSelectedMouleObject?.MODULEID
                    )[0]
                    .SUBMODULES?.map((submoduleItem) => submoduleItem.MENUS)
                )}

                <div className="pt-0">
                  <div className="space-y-1">
                    {currentSubmodules?.map(
                      (submoduleItem, subIndex) =>
                        submoduleItem.SUBMODULEID == submodule.SUBMODULEID &&
                        submoduleItem.MENUS.map((itemMenu) => {
                          return (
                            <div
                              key={itemMenu.MENUID}
                              onClick={() => {
                                const matchedMenu = menu_list.find(
                                  (itemURLFilly) =>
                                    itemURLFilly.menu_id
                                      .trim()
                                      ?.toUpperCase() ===
                                    itemMenu.MENUID?.trim()?.toUpperCase()
                                );

                                matchedMenu
                                  ? navigate(matchedMenu.url_path)
                                  : alert("No menu found");
                              }}
                              className={
                                menu_list.filter(
                                  (itemURLFilly) =>
                                    itemURLFilly.url_path
                                      .trim()
                                      ?.toUpperCase() ===
                                    prevRoute.trim()?.toUpperCase()
                                )[0]?.menu_id == itemMenu.MENUID
                                  ? "p-2 flex items-center justify-between bg-gray-300 hover:cursor-pointer group"
                                  : "p-2 flex items-center justify-between hover:bg-gray-300 hover:cursor-pointer transition-colors duration-200 group"
                              }
                            >
                              <span
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                }}
                              >
                                {menu_list.filter(
                                  (itemFilly) =>
                                    itemFilly.menu_id?.trim()?.toUpperCase() ==
                                    itemMenu.MENUID?.trim()?.toUpperCase()
                                )?.length == 1 ? (
                                  <img
                                    style={{ width: "20px", height: "20px" }}
                                    src={
                                      menu_list.filter(
                                        (itemFilly) =>
                                          itemFilly.menu_id
                                            ?.trim()
                                            ?.toUpperCase() ==
                                          itemMenu.MENUID?.trim()?.toUpperCase()
                                      )[0].image
                                    }
                                  />
                                ) : (
                                  <img
                                    style={{ width: "20px", height: "20px" }}
                                    src={ic_no_logo}
                                  />
                                )}
                                <span
                                  style={{ marginLeft: "10px" }}
                                  className="text-sm text-muted-foreground"
                                >
                                  {itemMenu.MENUNAME}
                                  {console.log(
                                    "currentSelectedMouleObject?.MODULEID, submoduleItem , itemMenu screen",
                                    currentSelectedMouleObject?.MODULEID,
                                    submoduleItem,
                                    itemMenu
                                  )}
                                </span>
                              </span>

                              {menu_list.filter(
                                (itemURLFilly) =>
                                  itemURLFilly.url_path
                                    .trim()
                                    ?.toUpperCase() ===
                                  prevRoute.trim()?.toUpperCase()
                              )[0]?.menu_id == itemMenu.MENUID ? (
                                <svg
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
                              ) : (
                                <svg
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
                              )}
                            </div>
                          );
                        })
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
      </div>
    </div>
  );
}

export default Home;
