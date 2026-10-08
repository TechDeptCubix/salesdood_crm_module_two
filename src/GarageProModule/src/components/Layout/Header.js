import React, { useMemo, useState } from "react";

import HeaderLogo from "../../assets/car-repair-logo.webp";

import {
  Search,
  Notifications,
  HelpOutline,
  Person,
  Settings,
  Menu,
  Close,
  Logout,
  CarRepair,
} from "@mui/icons-material";

import { useMediaQuery, useTheme } from "@mui/material";

import { useAuth } from "../../utils/AuthProvider";

import { useNavigate } from "react-router-dom";

const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem("currentUser")) || {};
  } catch {
    return {};
  }
};

const Header = ({ onMenuClick }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [searchFocused, setSearchFocused] = useState(false);
  const [onLogoutPopup, setOnLogoutPopup] = useState(false);

  const { logout } = useAuth();
  const navigate = useNavigate();

  const currentUser = useMemo(getCurrentUser, []);
  const userName = currentUser?.userName || "Workshop User";
  const accessGroup =
    currentUser?.userDataLogin?.[0]?.accessgrp || "Garage Team";

  const handleSignOut = () => {
    setOnLogoutPopup(true);
  };

  const onSettings = () => {
    navigate("/garage-settings");
  };

  const logoutMethod = () => {
    logout();
    navigate("/");
  };

  return (
    <>
      <div className="sticky top-0 z-40 bg-gradient-to-r from-indigo-900 to-slate-950 shadow-sm backdrop-blur">
        <header className="flex min-h-[68px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {isMobile && (
              <button
                onClick={onMenuClick}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                aria-label="Open garage menu"
              >
                <Menu fontSize="small" />
              </button>
            )}

            <button
              onClick={() => navigate("/dashboard")}
              className="flex min-w-0 items-center gap-3 rounded-xl pr-2 text-left transition hover:bg-slate-50"
              aria-label="Go to dashboard"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-950 shadow-sm ring-1 ring-slate-900/10">
                <img
                  src={HeaderLogo}
                  alt="AutoCare Hub Logo"
                  className="h-8 w-8 object-contain"
                />
              </span>
              <span className="hidden min-w-0 md:block">
                <span className="block truncate text-base font-semibold leading-5 text-white">
                  AutoCare Hub
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <CarRepair className="!h-3.5 !w-3.5 text-blue-600" />
                  Garage operations
                </span>
              </span>
            </button>
          </div>

          {(!isMobile || searchFocused) && (
            <div
              className={`${
                isMobile
                  ? "absolute left-3 right-3 top-[76px] z-50"
                  : "mx-4 hidden max-w-2xl flex-1 md:block lg:mx-8"
              }`}
            >
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 !h-5 !w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search job cards, vehicles, customers, parts..."
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-12 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-400 lg:inline">
                  /
                </span>
                {isMobile && searchFocused && (
                  <button
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => setSearchFocused(false)}
                    className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-900"
                    aria-label="Close search"
                  >
                    <Close fontSize="small" />
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {isMobile && !searchFocused && (
              <button
                onClick={() => setSearchFocused(true)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/[0.08] hover:text-white"
                aria-label="Search"
              >
                <Search fontSize="small" />
              </button>
            )}

            {(!isMobile || !searchFocused) && (
              <>
                <button
                  onClick={onSettings}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/[0.08] hover:text-white"
                  aria-label="Garage settings"
                >
                  <Settings fontSize="small" />
                </button>
                <button
                  className="hidden h-10 w-10 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/[0.08] hover:text-white sm:inline-flex"
                  aria-label="Help"
                >
                  <HelpOutline fontSize="small" />
                </button>

                <button
                  className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/[0.08] hover:text-white"
                  aria-label="Notifications"
                >
                  <Notifications fontSize="small" />
                  <span className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full border-2 border-slate-800 bg-rose-500" />
                </button>

                <div className="ml-1 hidden items-center gap-3 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 shadow-sm md:flex">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
                    <Person fontSize="small" />
                  </div>
                  <div className="hidden min-w-0 lg:block">
                    <p className="max-w-[150px] truncate text-sm font-semibold leading-5 text-slate-900">
                      {userName}
                    </p>
                    <p className="max-w-[150px] truncate text-xs font-medium uppercase tracking-wide text-slate-500">
                      {accessGroup}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleSignOut}
                  className="ml-1 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-rose-600 px-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 focus:outline-none focus:ring-4 focus:ring-rose-100"
                  aria-label="Logout"
                >
                  <Logout className="!h-4 !w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            )}
          </div>
        </header>
      </div>

      {onLogoutPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-scale-up">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <Logout />
            </div>
            <h2 className="mt-4 text-center text-lg font-semibold text-slate-950">
              Confirm logout
            </h2>
            <p className="mt-2 text-center text-sm leading-6 text-slate-600">
              You will leave the garage workspace and return to the sign-in
              screen.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                onClick={() => setOnLogoutPopup(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={logoutMethod}
                className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700"
              >
                Yes, logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
