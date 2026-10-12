import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Assessment as ReportsIcon,
  ChevronRight,
  Close,
} from "@mui/icons-material";
import { useMediaQuery, useTheme, Drawer, IconButton } from "@mui/material";
import {
  Boxes,
  ClipboardList,
  CreditCard,
  FileText,
  Gauge,
  LayoutDashboard,
  MessageCircleQuestion,
  Receipt,
  Settings,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";

const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem("currentUser")) || {};
  } catch {
    return {};
  }
};

const iconClassName = "h-5 w-5";

const allSections = [
  {
    title: "Front Desk",
    items: [
      {
        to: "/gatePassIn",
        icon: <ClipboardList className={iconClassName} />,
        label: "Gate Pass IN",
      },
      {
        // to: "/enquiry",
        to: "/ocrVehicleIntake",
        icon: <MessageCircleQuestion className={iconClassName} />,
        label: "Enquiry",
      },
      {
        to: "/enquiryDashboard",
        icon: <LayoutDashboard className={iconClassName} />,
        label: "Enquiry Dashboard",
      },
      {
        to: "/estimationDashboard",
        icon: <Gauge className={iconClassName} />,
        label: "Estimation Dashboard",
      },
      {
        to: "/dashboard",
        icon: <LayoutDashboard className={iconClassName} />,
        label: "Job Card Dashboard",
      },
    ],
  },
  {
    title: "Workshop",
    items: [
      {
        to: "/partsIssueDashboard",
        icon: <Boxes className={iconClassName} />,
        label: "Parts Issue Management",
      },
      // {
      //   to: "/mechanic-assignment",
      //   icon: <Wrench className={iconClassName} />,
      //   label: "Mechanic Assignment",
      // },
      {
        to: "/teamManagement",
        icon: <Users className={iconClassName} />,
        label: "Team Management",
      },
    ],
  },
  {
    title: "Finance",
    items: [
      {
        to: "/reports",
        icon: <ReportsIcon className="!h-5 !w-5" />,
        label: "Reports",
      },
      {
        to: "/statements",
        icon: <FileText className={iconClassName} />,
        label: "Statements",
      },
      {
        to: "/pettyCash",
        icon: <Wallet className={iconClassName} />,
        label: "Petty Cash",
      },
      {
        to: "/receipt",
        icon: <Receipt className={iconClassName} />,
        label: "Receipt",
      },
      {
        to: "/payment",
        icon: <CreditCard className={iconClassName} />,
        label: "Payment",
      },
    ],
  },
];

const technicianSections = [
  {
    title: "Workshop",
    items: [
      {
        to: "/mechanic-assignment",
        icon: <Wrench className={iconClassName} />,
        label: "Mechanic Assignment",
      },
      {
        to: "/partsIssueDashboard",
        icon: <Boxes className={iconClassName} />,
        label: "Parts Issue Management",
      },
      {
        to: "/teamManagement",
        icon: <Users className={iconClassName} />,
        label: "Team Management",
      },
    ],
  },
];

const Sidebar = ({ mobileOpen, handleDrawerToggle }) => {
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const currentUser = getCurrentUser();
  const userName = currentUser?.userName || "Workshop User";
  const accessGroup =
    currentUser?.userDataLogin?.[0]?.accessgrp || "Garage Team";
  const normalizedAccessGroup = String(accessGroup).toLowerCase();

  const menuSections =
    normalizedAccessGroup === "technician" ? technicianSections : allSections;

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  const drawerContent = (
    <div className="flex h-screen flex-col bg-gradient-to-r from-indigo-900 to-indigo-950 text-slate-100">

      <nav className="flex-1 overflow-y-auto px-3 py-4 scrollbar-none">
        {menuSections.map((section) => (
          <div key={section.title} className="mb-5 last:mb-0">
            <h3 className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              {section.title}
            </h3>
            <ul className="space-y-1">
              {section.items.map((item) => {
                const active = isActive(item.to);

                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={isMobile ? handleDrawerToggle : undefined}
                      className={`group relative flex min-h-[44px] items-center gap-3 rounded-xl p-2 text-sm font-semibold transition ${active
                          ? "bg-[#F9FAFB] text-[#0E172A] shadow-lg shadow-blue-950/30"
                          : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
                        }`}
                    >
                      <span
                        className={`absolute left-0 top-2 bottom-2 w-1 rounded-r-full transition ${active ? "bg-[#0E172A]" : "bg-transparent"
                          }`}
                      />
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${active
                            ? "bg-white/15 text-[#0E172A] shadow-sm shadow-indigo-900/30"
                            : "bg-white/[0.06] text-slate-400 group-hover:text-blue-200"
                          }`}
                      >
                        {item.icon}
                      </span>
                      <span className="min-w-0 flex-1 truncate">
                        {item.label}
                      </span>
                      {active && <ChevronRight className="!h-4 !w-4" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <Link
          to="/garage-settings"
          onClick={isMobile ? handleDrawerToggle : undefined}
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive("/garage-settings")
              ? "bg-blue-600 text-white"
              : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
            }`}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.06]">
            <Settings className={iconClassName} />
          </span>
          <span className="flex-1">Garage Settings</span>
        </Link>
        <p className="mt-4 text-center text-xs font-medium text-slate-500">
          v1.0.0
        </p>
      </div>
    </div>
  );

  return isMobile ? (
    <Drawer
      open={mobileOpen}
      onClose={handleDrawerToggle}
      ModalProps={{ keepMounted: true }}
      sx={{
        "& .MuiDrawer-paper": {
          boxSizing: "border-box",
          width: 300,
          border: 0,
          backgroundColor: "rgb(2 6 23)",
        },
      }}
    >
      {drawerContent}
    </Drawer>
  ) : (
    <aside className="hidden h-screen w-62 shrink-0 flex-col shadow-2xl shadow-slate-950/20 md:flex">
      {drawerContent}
    </aside>
  );
};

export default Sidebar;
