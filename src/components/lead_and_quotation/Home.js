import React, { useState } from "react";

import {
  ArrowRight,
  ArrowUpRight,
  Command,
  FolderOpen,
  Plus,
  Sparkles,
} from "lucide-react";

import "../../css/Home.css";

import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

import {
  getAllMenuModulePathAndLogo,
  getAllModuleImages,
  getAllSubModuleImages,
} from "../../utils/MenuModulePathAndLogoListOfThisProduct";

import { useOutletContext } from "react-router-dom";

const LoadingSpinner = () => (
  <div className="flex flex-col items-center justify-center py-20">
    <div className="relative w-20 h-20">
      <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
      <div className="absolute inset-0 border-4 border-t-blue-600 rounded-full animate-spin"></div>
    </div>
    <p className="mt-6 text-gray-600 font-medium">Loading</p>
  </div>
);
function Home() {
  const prevRoute = sessionStorage.getItem("previousRoute");
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const {
    currentSelectedMouleObject,
    groupedModuleSubmoduleMain,
    loadinggetAllMenuOfThisRole,
  } = useOutletContext();

  const menu_list = getAllMenuModulePathAndLogo();
  const sub_module_list = getAllSubModuleImages();

  const [current_role_of_logged_in_user, setCurrent_role_of_logged_in_user] =
    useState(null);

  const navigate = useNavigate();

  const getRoleOfUser = () => {
    const currentUserObject = JSON.parse(localStorage.getItem("currentUser"));

    const userAccessGroup = currentUserObject[0].accessgrp;

    setCurrent_role_of_logged_in_user(userAccessGroup?.trim().toUpperCase());
  };

  useEffect(() => {
    getRoleOfUser();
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
    "currentSelectedMouleObject Home groupedModuleSubmoduleMain menu_list_hardcoded -->",
    currentSelectedMouleObject,
    groupedModuleSubmoduleMain,
    menu_list
  );

  return (
    <div className="pt-4 bg-gray-50/50 ">
      {loadinggetAllMenuOfThisRole ? (
        <div className="flex flex-col items-center justify-center py-20">
          <LoadingSpinner />
          <p className="mt-4 text-sm text-gray-500 animate-pulse">
            Loading system modules...
          </p>
        </div>
      ) : groupedModuleSubmoduleMain ? (
        <div className="max-w-[1600px] mx-auto">
          {/* Module Header Section */}
          <div className="px-8 mb-8">
            <div className="flex items-center gap-3">
              <div className="h-8 w-1.5 bg-blue-600 rounded-full"></div>
              <div>
                <h2 className="text-xl font-semibold text-blue-700 tracking-tight uppercase">
                  {currentSelectedMouleObject?.MODULENAME}
                </h2>

                <p className="text-sm text-gray-500">
                  Select a submodule to manage your tasks
                </p>
              </div>
            </div>
          </div>

          {/* Submodule Grid */}
          <div className="px-8 pb-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-start">
              {groupedModuleSubmoduleMain
                ?.filter(
                  (m) => m.MODULEID === currentSelectedMouleObject?.MODULEID
                )[0]
                ?.SUBMODULES?.map((submodule, index) => (
                  <div
                    key={submodule.SUBMODULEID}
                    className="bg-white rounded-xl shadow-lg  hover:border-blue-300 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 overflow-hidden group/card"
                    style={{
                      animation: `fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${
                        index * 0.05
                      }s both`,
                    }}
                  >
                    {/* Submodule Header */}
                    <div className="px-5 py-4 bg-white border-b border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {/* Accent + Icon */}
                        <div className="flex items-center gap-2">
                          {/* Vertical line */}
                          <span className="h-8 w-1 bg-blue-500 rounded-full" />
                        </div>

                        {/* Title */}
                        <h5 className="text-sm font-bold text-gray-800 tracking-wide">
                          {submodule.SUBMODULENAME}
                        </h5>
                      </div>

                      {/* Menu count */}
                      <span className="text-[11px] bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full font-semibold border border-blue-200">
                        {submodule.MENUS?.length || 0} Menus
                      </span>
                    </div>

                    {/* Menu List */}
                    <div className="p-2">
                      <div className="space-y-1">
                        {currentSubmodules
                          ?.filter(
                            (s) => s.SUBMODULEID === submodule.SUBMODULEID
                          )
                          .flatMap((s) => s.MENUS)
                          .map((itemMenu) => {
                            const matchedMenu = menu_list.find(
                              (m) =>
                                m.menu_id.trim().toUpperCase() ===
                                itemMenu.MENUID?.trim().toUpperCase()
                            );

                            const isActive =
                              menu_list.find(
                                (m) =>
                                  m.url_path.trim().toUpperCase() ===
                                  prevRoute.trim().toUpperCase()
                              )?.menu_id === itemMenu.MENUID;

                            return (
                              <button
                                key={itemMenu.MENUID}
                                onClick={() =>
                                  matchedMenu
                                    ? navigate(matchedMenu.url_path)
                                    : alert("No path defined")
                                }
                                className={`
                              w-full group relative flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200
                              ${
                                isActive
                                  ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                                  : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"
                              }
                            `}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div
                                    className={`
                                flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors
                                ${
                                  isActive
                                    ? "bg-white/20"
                                    : "bg-gray-100 group-hover:bg-blue-100"
                                }
                              `}
                                  >
                                    {matchedMenu?.image ? (
                                      <img
                                        className="w-4 h-4 object-contain"
                                        src={matchedMenu.image}
                                        alt=""
                                      />
                                    ) : (
                                      <div
                                        className={`w-2 h-2 rounded-full ${
                                          isActive ? "bg-white" : "bg-gray-400"
                                        }`}
                                      />
                                    )}
                                  </div>

                                  <span className="text-[13px] font-semibold truncate">
                                    {itemMenu.MENUNAME}
                                  </span>
                                </div>

                                {isActive ? (
                                  <ArrowRight className="w-4 h-4 flex-shrink-0" />
                                ) : (
                                  <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-all translate-x-[-4px] group-hover:translate-x-0" />
                                )}
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <div className="bg-gray-100 p-4 rounded-full mb-4">
            <FolderOpen className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500 font-medium">
            No submodules found for this module
          </p>
        </div>
      )}
      {/* --- QUICK ACTION BUTTON (FAB) --- */}
      <div className="fixed bottom-10 right-10 z-[999]">
        <button
          // onClick={() => setIsAssistantOpen(true)}
          className="group relative p-[2px] rounded-full overflow-hidden transition-all duration-500 hover:scale-105 active:scale-95 shadow-[0_10px_30px_rgba(236,72,153,0.15)] hover:shadow-cyan-400/40"
        >
          {/* --- The "Aura" Gradient Background (Matched to Logo Colors) --- */}
          <div className="absolute inset-[-100%] animate-aura bg-[conic-gradient(from_0deg,transparent_0deg,transparent_120deg,#ec4899_180deg,transparent_240deg,#22d3ee_300deg,transparent_360deg)] opacity-100 transition-opacity"></div>

          {/* --- Main Button Surface (Light Theme) --- */}
          <div className="relative flex items-center gap-4 bg-white px-5 py-3.5 rounded-full transition-colors group-hover:bg-slate-50">
            {/* Sparkle Icon with Pulse Effect */}
            <div className="relative">
              {/* Glow behind icon matching the pink/cyan vibe */}
              <div className="absolute inset-0 bg-red-400 blur-md opacity-30 animate-pulse"></div>

              {/* Icon Container Gradient: Pink to Cyan */}
              <div className="relative bg-gradient-to-tr from-[#f72d4b] via-[#ec4899] to-[#2281ee] p-2 rounded-full shadow-sm">
                <Sparkles className="w-5 h-5 text-white" strokeWidth={2.5} />
              </div>
            </div>

            <div className="flex flex-col items-start leading-none">
              {/* AI Engine Label in Logo Pink */}
              <span className="text-[9px] uppercase font-black tracking-[0.2em] text-blue-600 mb-0.5">
                CUBINA
              </span>
              {/* Primary Text in Deep Slate for readability on light background */}
              <span className="font-bold text-sm text-slate-800 tracking-tight">
                Ask Assistant
              </span>
            </div>
          </div>
        </button>
      </div>
      {isAssistantOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-[500px] rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
            <div className="p-4 border-b flex items-center gap-2">
              <Command className="w-5 h-5 text-blue-600" />
              <input
                autoFocus
                placeholder="Search for a module or ask a question..."
                className="w-full outline-none text-lg"
                // onChange={(e) => handleAssistantLogic(e.target.value)}
              />
              <button
                onClick={() => setIsAssistantOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                Esc
              </button>
            </div>

            <div className="p-2 max-h-[300px] overflow-y-auto">
              <p className="px-3 py-2 text-xs font-bold text-gray-400 uppercase">
                Suggested Actions
              </p>
              <button className="w-full text-left px-3 py-2 hover:bg-blue-50 rounded-lg text-sm flex items-center gap-2">
                <Plus className="w-4 h-4" /> Create New Sales Order
              </button>
              <button className="w-full text-left px-3 py-2 hover:bg-blue-50 rounded-lg text-sm flex items-center gap-2">
                <FolderOpen className="w-4 h-4" /> View Stock Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default Home;
