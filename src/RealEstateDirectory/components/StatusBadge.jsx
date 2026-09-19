const StatusBadge = ({ status }) => {
    const statusConfig = {
        OPEN: { bg: 'bg-emerald-500/10', text: 'text-emerald-600', dot: 'bg-emerald-500' },
        OCCUPIED: { bg: 'bg-blue-500/10', text: 'text-blue-600', dot: 'bg-blue-500' },
        MAINTENANCE: { bg: 'bg-amber-500/10', text: 'text-amber-600', dot: 'bg-amber-500' },
        PENDING: { bg: 'bg-amber-500/10', text: 'text-amber-600', dot: 'bg-amber-500' },
        ASSIGNED: { bg: 'bg-violet-500/10', text: 'text-violet-600', dot: 'bg-violet-500' },
        IN_PROGRESS: { bg: 'bg-blue-500/10', text: 'text-blue-600', dot: 'bg-blue-500' },
        PAUSED: { bg: 'bg-amber-500/10', text: 'text-amber-600', dot: 'bg-amber-500' },
        COMPLETED: { bg: 'bg-emerald-500/10', text: 'text-emerald-600', dot: 'bg-emerald-500' },
        FINISHED: { bg: 'bg-teal-500/10', text: 'text-teal-600', dot: 'bg-teal-500' },
        ISSUED: { bg: 'bg-indigo-500/10', text: 'text-indigo-600', dot: 'bg-indigo-500' },
        CANCELLED: { bg: 'bg-slate-500/10', text: 'text-slate-600', dot: 'bg-slate-500' },
        REQUIRES_FOLLOW_UP: { bg: 'bg-orange-500/10', text: 'text-orange-600', dot: 'bg-orange-500' },
        ESCALATED: { bg: 'bg-red-500/10', text: 'text-red-600', dot: 'bg-red-500' },
        REASSIGNED: { bg: 'bg-cyan-500/10', text: 'text-cyan-600', dot: 'bg-cyan-500' },
    };

    const config = statusConfig[status] || statusConfig.OPEN;

    return (
        <span className={`inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${config.bg} ${config.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`}></span>
            {status?.replace(/_/g, ' ')}
        </span>
    );
};

export default StatusBadge;
