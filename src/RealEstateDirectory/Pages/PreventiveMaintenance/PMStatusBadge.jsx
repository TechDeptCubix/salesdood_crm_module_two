import React from "react";

const PMStatusBadge = ({ status }) => {
  const config = {
    ACTIVE: {
      bg: "bg-emerald-500/10",
      text: "text-emerald-600",
      dot: "bg-emerald-500",
    },
    PAUSED: {
      bg: "bg-amber-500/10",
      text: "text-amber-600",
      dot: "bg-amber-500",
    },
    CANCELLED: {
      bg: "bg-slate-500/10",
      text: "text-slate-600",
      dot: "bg-slate-500",
    },
    UPCOMING: {
      bg: "bg-blue-500/10",
      text: "text-blue-600",
      dot: "bg-blue-500",
    },
    DUE: {
      bg: "bg-amber-500/10",
      text: "text-amber-600",
      dot: "bg-amber-500",
    },
    OVERDUE: {
      bg: "bg-red-500/10",
      text: "text-red-600",
      dot: "bg-red-500",
    },
  };

  const c = config[status] || config.ACTIVE;

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${c.bg} ${c.text}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {status?.replace(/_/g, " ")}
    </span>
  );
};

export default PMStatusBadge;
