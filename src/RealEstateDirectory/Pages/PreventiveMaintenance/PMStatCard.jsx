import React from "react";

const PMStatCard = ({ title, value, icon: Icon, color = "slate" }) => {
  const colorMap = {
    blue: {
      bg: "bg-blue-500/10",
      text: "text-blue-600",
      icon: "text-blue-500",
    },
    emerald: {
      bg: "bg-emerald-500/10",
      text: "text-emerald-600",
      icon: "text-emerald-500",
    },
    amber: {
      bg: "bg-amber-500/10",
      text: "text-amber-600",
      icon: "text-amber-500",
    },
    red: {
      bg: "bg-red-500/10",
      text: "text-red-600",
      icon: "text-red-500",
    },
    slate: {
      bg: "bg-slate-100",
      text: "text-slate-800",
      icon: "text-slate-400",
    },
  };

  const c = colorMap[color] || colorMap.slate;

  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-4">
      <div className={`p-3 rounded-xl ${c.bg}`}>
        <Icon className={`w-5 h-5 ${c.icon}`} />
      </div>
      <div>
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          {title}
        </p>
        <p className={`text-2xl font-bold ${c.text} mt-0.5`}>{value}</p>
      </div>
    </div>
  );
};

export default PMStatCard;
