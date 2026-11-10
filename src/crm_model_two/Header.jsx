import React, { useEffect, useRef } from 'react';
import {
  Building2,
  PlusCircle,
  Users,
  ListFilter,
  Trophy,
  XCircle,
  BarChart3,
  Bell
} from 'lucide-react';

// Every tab gets its own colour. Full class names are written out (not built with
// template strings) so Tailwind can see and generate them.
const TAB_STYLES = {
  emerald: {
    icon: 'text-emerald-500',
    activeTab: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
    bar: 'bg-emerald-500',
    badge: 'bg-emerald-600 text-white'
  },
  blue: {
    icon: 'text-blue-500',
    activeTab: 'bg-blue-50 text-blue-800 ring-blue-200',
    bar: 'bg-blue-500',
    badge: 'bg-blue-600 text-white'
  },
  amber: {
    icon: 'text-amber-500',
    activeTab: 'bg-amber-50 text-amber-800 ring-amber-200',
    bar: 'bg-amber-500',
    badge: 'bg-amber-500 text-white'
  },
  violet: {
    icon: 'text-violet-500',
    activeTab: 'bg-violet-50 text-violet-800 ring-violet-200',
    bar: 'bg-violet-500',
    badge: 'bg-violet-600 text-white'
  },
  rose: {
    icon: 'text-rose-500',
    activeTab: 'bg-rose-50 text-rose-800 ring-rose-200',
    bar: 'bg-rose-500',
    badge: 'bg-rose-600 text-white'
  },
  cyan: {
    icon: 'text-cyan-500',
    activeTab: 'bg-cyan-50 text-cyan-800 ring-cyan-200',
    bar: 'bg-cyan-500',
    badge: 'bg-cyan-600 text-white'
  }
};

export function Header({
  activeTab,
  setActiveTab,
  onOpenNewLeadModal,
  onOpenProductSearchModal,
  onResetData,
  leads,
  todayFollowupsCount
}) {
  const activeLeadsCount = leads.filter(l => l.status === 'active').length;
  const wonLeadsCount = leads.filter(l => l.status === 'won').length;
  const lostLeadsCount = leads.filter(l => l.status === 'lost').length;

  const navItems = [
    { id: 'newLead', label: 'New Lead', icon: PlusCircle, color: 'emerald' },
    { id: 'leadList', label: 'Lead List', icon: Users, color: 'blue', count: activeLeadsCount },
    { id: 'leads', label: 'Follow-Up', icon: ListFilter, color: 'amber', count: todayFollowupsCount },
    { id: 'won', label: 'Won Leads & Service', icon: Trophy, color: 'violet', count: wonLeadsCount },
    { id: 'lost', label: 'Lost Leads', icon: XCircle, color: 'rose', count: lostLeadsCount },
    { id: 'reports', label: 'Analytics', icon: BarChart3, color: 'cyan' }
  ];

  // Keep the selected tab visible: on phones the tab row scrolls sideways
  const tabRefs = useRef({});
  useEffect(() => {
    const el = tabRefs.current[activeTab];
    if (el && el.scrollIntoView) {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeTab]);

  return (
    <header className="sticky top-0 z-30 w-full min-w-0 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">

          {/* Logo & Brand Identity */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/30 shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h1 className="font-extrabold text-lg leading-tight tracking-tight text-slate-900 truncate">
                Mr Glass <span className="text-emerald-600">CRM Portal</span>
              </h1>
            </div>
          </div>

          {/* Quick Actions & Header Tools */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Today Follow-ups Alert */}
            {todayFollowupsCount > 0 && (
              <button
                id="header-today-followups-btn"
                onClick={() => setActiveTab('leads')}
                className="relative flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition-colors text-xs font-semibold"
                title={`${todayFollowupsCount} Follow-ups Due Today`}
              >
                <Bell className="w-4 h-4 text-amber-500 animate-bounce" />
                <span className="sm:hidden font-bold">{todayFollowupsCount}</span>
                <span className="hidden sm:inline">{todayFollowupsCount} Due</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Navigation
            w-0 + min-w-full: the bar takes the width of its parent and scrolls sideways,
            instead of forcing the whole page to be as wide as all the tabs together. */}
        <div
          className="flex items-center gap-1.5 w-0 min-w-full overflow-x-auto overscroll-x-contain pb-2.5 pt-0.5"
          style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}
          role="tablist"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const c = TAB_STYLES[item.color];

            return (
              <button
                key={item.id}
                ref={(el) => { tabRefs.current[item.id] = el; }}
                id={`nav-tab-${item.id}`}
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(item.id)}
                className={`relative shrink-0 flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm whitespace-nowrap transition-all ${
                  isActive
                    ? `${c.activeTab} ring-1 shadow-sm font-bold`
                    : 'text-slate-600 font-medium hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 sm:w-[18px] sm:h-[18px] ${c.icon}`} />
                <span>{item.label}</span>

                {item.count !== undefined && (
                  <span
                    className={`ml-0.5 min-w-[20px] text-center px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                      isActive ? c.badge : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {item.count}
                  </span>
                )}

                {/* Colour bar under the selected tab */}
                {isActive && (
                  <span
                    className={`absolute left-3 right-3 -bottom-[7px] h-[3px] rounded-full ${c.bar}`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}