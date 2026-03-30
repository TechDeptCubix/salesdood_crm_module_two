import React, { useState } from "react";
import {
  Database,
  FileText,
  Layout,
  ListTree,
  RotateCw,
  Settings2,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

const SyncButton = ({ title, icon, onClick, colorClass = "blue" }) => {
  const [isSyncing, setIsSyncing] = useState(false);

  const handleAction = (e) => {
    e.stopPropagation();
    setIsSyncing(true);
    onClick();
    setTimeout(() => setIsSyncing(false), 2000);
  };

  return (
    <div
      onClick={handleAction}
      className="group relative flex flex-col items-start p-5 bg-white border border-slate-200 rounded-xl hover:border-blue-500 hover:shadow-lg transition-all cursor-pointer overflow-hidden"
    >
      <div className="flex justify-between items-start w-full mb-4">
        <div
          className={`p-2.5 rounded-lg transition-colors ${
            colorClass === "blue"
              ? "bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white"
              : "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white"
          }`}
        >
          {icon}
        </div>

        <button
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all shadow-sm ${
            isSyncing
              ? "bg-orange-100 text-orange-600 cursor-wait"
              : "bg-slate-100 text-slate-600 group-hover:bg-blue-600 group-hover:text-white"
          }`}
        >
          <RefreshCw size={12} className={isSyncing ? "animate-spin" : ""} />
          {isSyncing ? "Syncing..." : "Sync Now"}
        </button>
      </div>

      <div className="space-y-1 relative z-10">
        <h3 className="text-sm font-bold text-slate-700 group-hover:text-blue-600">
          {title}
        </h3>
      </div>
    </div>
  );
};

const CloudSync = () => {
  const handleSync = (type) => {
    console.log(`Starting sync for: ${type}`);
    // Place your actual API call here
  };

  const syncItems = [
    {
      title: "Access Master Sync",
      icon: <ShieldCheck size={20} />,
      color: "blue",
    },
    { title: "Screen GL Sync", icon: <Layout size={20} />, color: "blue" },
    {
      title: "Voucher Master Sync",
      icon: <FileText size={20} />,
      color: "blue",
    },
    { title: "Tile Master Sync", icon: <Layout size={20} />, color: "blue" },
    {
      title: "GL Category Master Sync",
      icon: <ListTree size={20} />,
      color: "indigo",
    },
    { title: "Report Sync", icon: <Database size={20} />, color: "indigo" },
    {
      title: "Override Report Sync",
      icon: <RotateCw size={20} />,
      color: "indigo",
    },
    { title: "Sync Suffix", icon: <Settings2 size={20} />, color: "indigo" },
  ];

  return (
    <div className="p-4 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {syncItems.map((item, idx) => (
          <SyncButton
            key={idx}
            title={item.title}
            icon={item.icon}
            colorClass={item.color}
            onClick={() => handleSync(item.title)}
          />
        ))}
      </div>
    </div>
  );
};

export default CloudSync;
