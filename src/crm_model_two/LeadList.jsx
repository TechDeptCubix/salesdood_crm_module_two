import React, { useState, useMemo } from 'react';
import {
  Search,
  Building,
  Phone,
  MapPin,
  Car,
  UserCheck,
  ChevronRight,
  ArrowUpDown,
  Calendar,
  X,
  FileSpreadsheet,
  Download,
  Tag,
  Mail,
  Clock,
  CheckCircle,
  Package,
  Briefcase,
  SlidersHorizontal,
  Image
} from 'lucide-react';
import {
  UAE_EMIRATES,
  CATEGORIES_LIST,
  MAKES_LIST,
  LEAD_SOURCES_LIST,
  SALES_AGENTS
} from '../constants';
import { exportToExcel } from '../utils/exportToExcel';
import { AddLeadPhotoButton } from './AddLeadPhotoButton';

// ---------------------------------------------------------------------------
// Small shared helpers
// ---------------------------------------------------------------------------
const statusBadgeClass = (status) => {
  if (status === 'won') return 'bg-emerald-100 text-emerald-800 border border-emerald-300';
  if (status === 'lost') return 'bg-rose-100 text-rose-800 border border-rose-300';
  return 'bg-blue-100 text-blue-800 border border-blue-300';
};

const getYear = (lead) => lead.year ?? lead.modelYear ?? '—';

// text-base on phones stops iOS Safari zooming into inputs
const filterSelectClass =
  'w-full min-w-0 px-2 py-2 sm:py-1.5 text-base sm:text-xs border border-slate-200 rounded-lg text-slate-800 bg-white';

function FilterField({ label, children }) {
  return (
    <div className="min-w-0">
      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
        {label}
      </label>
      {children}
    </div>
  );
}

const hasLeadImages = (lead) =>
  Boolean(lead.hasImages) || Number(lead.imageCount ?? lead.images?.length ?? 0) > 0;

const getLeadImageCount = (lead) =>
  Number(lead.imageCount ?? lead.images?.length ?? 0);

export function LeadList({
  leads,
  onSelectLead,
  onOpenNewLeadModal,
  onOpenProductSearchModal,
  onOpenLeadImages,
  onPhotoAdded,
  title = "Follow-Up Directory",
  showOnlyActive = false,
  showPendingFollowupsCard = true,
  showLeadTable = true,
  onToggleFollowUpStatus,
  salesAgents = [],
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [maxBookedAmount, setMaxBookedAmount] = useState('');
  const [selectedStatus, setSelectedStatus] = useState(showOnlyActive ? 'active' : 'all');
  const [selectedEmirate, setSelectedEmirate] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedMake, setSelectedMake] = useState('all');
  const [selectedSource, setSelectedSource] = useState('all');
  const [selectedAgent, setSelectedAgent] = useState('all');
  const [selectedDepartment, setSelectedDepartment] = useState('all');

  const [sortField, setSortField] = useState('updatedAt');
  const [sortOrder, setSortOrder] = useState('desc');

  // Filters are collapsed on phones (always visible from sm and up)
  const [showFilters, setShowFilters] = useState(false);

  const handleImageIconClick = (e, lead) => {
    e.stopPropagation();
    if (onOpenLeadImages) {
      onOpenLeadImages(lead);
    } else if (onSelectLead) {
      onSelectLead(lead);
    }
  };

  // Compute unique departments dynamically from leads list
  const departmentsList = useMemo(() => {
    const set = new Set();
    leads.forEach(l => {
      if (l.department) set.add(l.department);
    });
    return Array.from(set);
  }, [leads]);

  // Compute Pending & Upcoming Follow-ups with Date Filter
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [selectedFollowUpDate, setSelectedFollowUpDate] = useState(todayStr);
  const [followUpDateScope, setFollowUpDateScope] = useState('due_by');

  const dueFollowUpsList = useMemo(() => {
    const list = [];
    leads.forEach(lead => {
      if (lead.followUps) {
        lead.followUps.forEach(f => {
          if (f.status === 'pending') {
            let matches = false;
            if (followUpDateScope === 'due_by') {
              matches = f.date <= selectedFollowUpDate;
            } else if (followUpDateScope === 'exact') {
              matches = f.date === selectedFollowUpDate;
            } else if (followUpDateScope === 'all') {
              matches = true;
            }
            if (matches) {
              list.push({
                followUp: f,
                lead
              });
            }
          }
        });
      }
    });
    list.sort((a, b) => (a.followUp.date || '').localeCompare(b.followUp.date || ''));
    return list;
  }, [leads, selectedFollowUpDate, followUpDateScope]);

  // Export the currently displayed follow-ups (respects date filter / scope) to .xlsx
  const handleExportFollowUps = () => {
    exportToExcel({
      rows: dueFollowUpsList,
      fileName: 'follow_ups',
      sheetName: 'Follow-Ups',
      columns: [
        { header: 'Scheduled Date', value: ({ followUp }) => followUp.date },
        {
          header: 'Due Status',
          value: ({ followUp }) =>
            followUp.date < todayStr ? 'Overdue' : followUp.date === todayStr ? 'Due Today' : 'Upcoming',
        },
        { header: 'Type', value: ({ followUp }) => followUp.type },
        { header: 'Lead ID', value: ({ lead }) => lead.id },
        { header: 'Customer', value: ({ lead }) => lead.customerName },
        { header: 'Contact Person', value: ({ lead }) => lead.contactPerson },
        { header: 'Phone', value: ({ lead }) => lead.phone },
        { header: 'Email', value: ({ lead }) => lead.email },
        { header: 'Department', value: ({ lead }) => lead.department },
        { header: 'Sales Agent', value: ({ lead }) => lead.assignedAgent },
        { header: 'Follow-Up Notes', value: ({ followUp }) => followUp.notes },
      ],
    });
  };

  // Filter & Search Logic
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const term = searchTerm.toLowerCase();
      const matchSearch =
        !term ||
        lead.customerName?.toLowerCase().includes(term) ||
        lead.contactPerson?.toLowerCase().includes(term) ||
        lead.phone?.includes(term) ||
        lead.email?.toLowerCase().includes(term) ||
        lead.make?.toLowerCase().includes(term) ||
        lead.model?.toLowerCase().includes(term) ||
        lead.vehicleInterest?.toLowerCase().includes(term) ||
        lead.department?.toLowerCase().includes(term) ||
        lead.id?.toLowerCase().includes(term);

      const matchStatus = showOnlyActive
        ? lead.status === 'active'
        : selectedStatus === 'all' || lead.status === selectedStatus;

      const matchEmirate = selectedEmirate === 'all' || lead.emirate === selectedEmirate;
      const matchCategory = selectedCategory === 'all' || lead.subCategory === selectedCategory;
      const matchMake = selectedMake === 'all' || lead.make === selectedMake;
      const matchSource = selectedSource === 'all' || lead.source === selectedSource;
      const matchAgent = selectedAgent === 'all' || lead.assignedAgent === selectedAgent;
      const matchDepartment = selectedDepartment === 'all' || lead.department === selectedDepartment;

      const maxAmt = maxBookedAmount ? Number(maxBookedAmount) : null;
      const matchMaxBookedAmount = maxAmt === null || Number(lead.budgetAed || 0) <= maxAmt;

      return (
        matchSearch &&
        matchStatus &&
        matchEmirate &&
        matchCategory &&
        matchMake &&
        matchSource &&
        matchAgent &&
        matchDepartment &&
        matchMaxBookedAmount
      );
    }).sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (sortField === 'budgetAed') {
        valA = a.budgetAed || 0;
        valB = b.budgetAed || 0;
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [
    leads,
    searchTerm,
    maxBookedAmount,
    selectedStatus,
    selectedEmirate,
    selectedCategory,
    selectedMake,
    selectedSource,
    selectedAgent,
    selectedDepartment,
    sortField,
    sortOrder,
    showOnlyActive
  ]);

  const resetFilters = () => {
    setSearchTerm('');
    setMaxBookedAmount('');
    setSelectedStatus(showOnlyActive ? 'active' : 'all');
    setSelectedEmirate('all');
    setSelectedCategory('all');
    setSelectedMake('all');
    setSelectedSource('all');
    setSelectedAgent('all');
    setSelectedDepartment('all');
  };

  const hasActiveFilters =
    searchTerm !== '' ||
    maxBookedAmount !== '' ||
    (!showOnlyActive && selectedStatus !== 'all') ||
    selectedEmirate !== 'all' ||
    selectedCategory !== 'all' ||
    selectedMake !== 'all' ||
    selectedSource !== 'all' ||
    selectedAgent !== 'all' ||
    selectedDepartment !== 'all';

  // Number of dropdown filters in use (shown on the mobile "Filters" button)
  const activeFilterCount = [
    selectedDepartment,
    !showOnlyActive ? selectedStatus : 'all',
    selectedSource,
    selectedMake,
    selectedCategory,
    selectedAgent
  ].filter(v => v !== 'all').length;

  // Export to CSV / Excel
  const handleExportToExcel = () => {
    if (filteredLeads.length === 0) {
      alert('No lead data available to export.');
      return;
    }

    const headers = [
      'Lead ID',
      'Customer Name',
      'Contact Person',
      'Phone Number',
      'Email Address',
      'Department',
      'Lead Source',
      'Make / Brand',
      'Model',
      'Year',
      'Category',
      'Booked Amount (AED)',
      'Sales Agent',
      'Status',
      'Created Date'
    ];

    const rows = filteredLeads.map(l => [
      l.id || '',
      `"${(l.customerName || '').replace(/"/g, '""')}"`,
      `"${(l.contactPerson || '').replace(/"/g, '""')}"`,
      `"${(l.phone || '').replace(/"/g, '""')}"`,
      `"${(l.email || '').replace(/"/g, '""')}"`,
      `"${(l.department || '').replace(/"/g, '""')}"`,
      `"${(l.source || '').replace(/"/g, '""')}"`,
      `"${(l.make || '').replace(/"/g, '""')}"`,
      `"${(l.model || '').replace(/"/g, '""')}"`,
      `"${String(l.year ?? l.modelYear ?? '').replace(/"/g, '""')}"`,
      `"${(l.subCategory || '').replace(/"/g, '""')}"`,
      l.budgetAed || 0,

      `"${(l.assignedAgent || '').replace(/"/g, '""')}"`,
      `"${(l.status || '').replace(/"/g, '""')}"`,
      `"${(l.createdAt || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8,"
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Mr_Glass_CRM_Leads_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Pill classes for the follow-up date badge
  const dateBadgeClass = (isOverdue, isToday) =>
    isOverdue
      ? 'bg-red-100 text-red-700 border-red-200'
      : isToday
        ? 'bg-amber-100 text-amber-800 border-amber-200'
        : 'bg-emerald-100 text-emerald-800 border-emerald-200';

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">

      {/* Top Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500">
            {showLeadTable
              ? "Filter, search, review follow-ups, and export all customer lead details."
              : "Review and manage scheduled customer follow-up calls and tasks."
            }
          </p>
        </div>


      </div>

      {/* Pending & Upcoming Follow-ups Card */}
      {showPendingFollowupsCard && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-3 sm:p-5 space-y-4 min-w-0">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between border-b border-slate-100 pb-3.5 gap-3">
            <div className="flex items-start sm:items-center gap-2 min-w-0">
              <Clock className="w-5 h-5 text-amber-500 shrink-0 mt-0.5 sm:mt-0" />
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-900 flex flex-wrap items-center gap-2">
                  Follow-Up Schedule
                  <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">
                    {dueFollowUpsList.length} Pending
                  </span>
                </h3>
                <p className="text-xs text-slate-500">
                  Select a target date or view all upcoming customer follow-up calls
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 w-full lg:w-auto">
              <div className="flex w-full sm:w-auto rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  id="followup-preset-due"
                  onClick={() => { setSelectedFollowUpDate(todayStr); setFollowUpDateScope('due_by'); }}
                  className={`flex-1 sm:flex-none px-2.5 py-2 sm:py-1 rounded-md transition-all whitespace-nowrap ${selectedFollowUpDate === todayStr && followUpDateScope === 'due_by'
                    ? 'bg-white text-slate-900 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  Due Up To Today
                </button>
                <button
                  type="button"
                  id="followup-preset-today"
                  onClick={() => { setSelectedFollowUpDate(todayStr); setFollowUpDateScope('exact'); }}
                  className={`flex-1 sm:flex-none px-2.5 py-2 sm:py-1 rounded-md transition-all whitespace-nowrap ${selectedFollowUpDate === todayStr && followUpDateScope === 'exact'
                    ? 'bg-white text-slate-900 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  Today Only
                </button>
                <button
                  type="button"
                  id="followup-preset-all"
                  onClick={() => setFollowUpDateScope('all')}
                  className={`flex-1 sm:flex-none px-2.5 py-2 sm:py-1 rounded-md transition-all whitespace-nowrap ${followUpDateScope === 'all'
                    ? 'bg-white text-slate-900 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  All
                </button>
              </div>

              <div className="relative flex items-center w-full sm:w-auto">
                <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
                <input
                  type="date"
                  id="followup-date-picker"
                  value={selectedFollowUpDate}
                  onChange={(e) => {
                    if (e.target.value) {
                      setSelectedFollowUpDate(e.target.value);
                      if (followUpDateScope === 'all') setFollowUpDateScope('exact');
                    }
                  }}
                  className="w-full sm:w-auto pl-8 pr-2 py-2 sm:py-1 text-base sm:text-xs font-bold border border-slate-300 rounded-lg bg-white text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 cursor-pointer shadow-2xs"
                />
              </div>

              <button
                type="button"
                id="export-followups-excel-btn"
                onClick={handleExportFollowUps}
                disabled={dueFollowUpsList.length === 0}
                title="Export the follow-ups shown below to Excel"
                className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-3 py-2 sm:py-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export to Excel-</span>
              </button>
            </div>
          </div>

          {dueFollowUpsList.length > 0 ? (
            <>
              {/* ---------- Mobile / tablet: follow-up cards ---------- */}
              <div className="md:hidden space-y-3">
                {dueFollowUpsList.map(({ followUp, lead }) => {
                  const isOverdue = followUp.date < todayStr;
                  const isToday = followUp.date === todayStr;

                  return (
                    <div
                      key={followUp.id}
                      className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3 shadow-2xs"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1 border ${dateBadgeClass(isOverdue, isToday)}`}>
                          <Calendar className="w-3 h-3" />
                          {isToday ? 'Today' : followUp.date}
                        </span>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                          {followUp.type}
                        </span>
                        <span className="ml-auto text-slate-800 font-semibold bg-slate-100 px-2 py-0.5 rounded text-[11px] border border-slate-200">
                          {lead.department || 'N/A'}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <div
                          onClick={() => onSelectLead && onSelectLead(lead)}
                          className="font-bold text-slate-900 text-sm break-words"
                        >
                          {lead.customerName}{' '}
                          <span className="text-[10px] font-mono text-slate-400 font-bold">({lead.id})</span>
                        </div>
                        <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 min-w-0">
                          <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate">{lead.contactPerson}</span>
                          <a
                            href={`tel:${lead.phone}`}
                            className="text-emerald-700 font-semibold whitespace-nowrap"
                          >
                            ({lead.phone})
                          </a>
                        </div>
                      </div>

                      {followUp.notes && (
                        <p className="text-xs text-slate-600 italic bg-slate-50 p-2 rounded border border-slate-100/80 break-words">
                          {followUp.notes}
                        </p>
                      )}

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectLead && onSelectLead(lead)}
                          className="flex-1 justify-center px-3 py-2.5 text-slate-700 border border-slate-200 hover:bg-slate-50 font-semibold rounded-lg text-xs transition-colors flex items-center gap-1"
                        >
                          <span>Details</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                        {onToggleFollowUpStatus && (
                          <button
                            type="button"
                            onClick={() => onToggleFollowUpStatus(lead.id, followUp.id)}
                            className="flex-1 justify-center px-3 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg shadow-2xs flex items-center gap-1 transition-all active:scale-95"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Complete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* ---------- Desktop: follow-up table ---------- */}
              <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200 shadow-2xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                      <th className="py-3.5 px-4">Scheduled Date</th>
                      <th className="py-3.5 px-4">Type</th>
                      <th className="py-3.5 px-4">Customer & Contact</th>
                      <th className="py-3.5 px-4">Department</th>
                      <th className="py-3.5 px-4">Follow-Up Notes</th>
                      <th className="py-3.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs text-slate-700 bg-white">
                    {dueFollowUpsList.map(({ followUp, lead }) => {
                      const isOverdue = followUp.date < todayStr;
                      const isToday = followUp.date === todayStr;

                      return (
                        <tr key={followUp.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1 border ${dateBadgeClass(isOverdue, isToday)}`}>
                              <Calendar className="w-3 h-3" />
                              {isToday ? 'Today' : followUp.date}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                              {followUp.type}
                            </span>
                          </td>

                          <td className="py-3.5 px-4">
                            <div
                              onClick={() => onSelectLead && onSelectLead(lead)}
                              className="font-bold text-slate-900 hover:text-emerald-700 cursor-pointer flex items-center gap-1.5"
                            >
                              <span>{lead.customerName}</span>
                              <span className="text-[10px] font-mono text-slate-400 font-bold">({lead.id})</span>
                            </div>
                            <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                              <Phone className="w-3 h-3 text-slate-400" />
                              <span>{lead.contactPerson} ({lead.phone})</span>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="text-slate-800 font-semibold bg-slate-100 px-2 py-0.5 rounded text-[11px] border border-slate-200">
                              {lead.department || 'N/A'}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 max-w-sm">
                            <p className="text-xs text-slate-600 italic bg-slate-50 p-2 rounded border border-slate-100/80">
                              {followUp.notes}
                            </p>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => onSelectLead && onSelectLead(lead)}
                                className="px-2.5 py-1 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 font-semibold rounded text-xs transition-colors flex items-center gap-1"
                              >
                                <span>Details</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>

                              {onToggleFollowUpStatus && (
                                <button
                                  type="button"
                                  id={`complete-followup-btn-${followUp.id}`}
                                  onClick={() => onToggleFollowUpStatus(lead.id, followUp.id)}
                                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-md shadow-2xs flex items-center gap-1 transition-all"
                                >
                                  <CheckCircle className="w-3.5 h-3.5" />
                                  <span>Complete</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="text-center py-6 text-slate-400 text-xs space-y-1">
              <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <p className="font-bold text-slate-700">No pending follow-ups for this selection!</p>
              <p className="text-slate-400">Try changing the date picker or selecting "All" to view future schedules.</p>
            </div>
          )}
        </div>
      )}

      {/* Search & Filter Toolbar + Lead Directory */}
      {showLeadTable && (
        <>
          {/* Search & Filter Toolbar */}
          <div className="sticky top-[104px] sm:top-[112px] z-20 bg-white p-3 sm:p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3 min-w-0">

            {/* Search Input Row */}
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <div className="relative flex-1 w-full min-w-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5 sm:top-3" />
                <input
                  id="search-leads-input"
                  type="text"
                  placeholder="Search customer, phone, make, model or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-9 py-2.5 sm:py-2 text-base sm:text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-slate-800"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3 top-3 sm:top-2.5 text-slate-400 hover:text-slate-600"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

{/* start  */}
<div className="flex flex-col md:flex-row md:items-center gap-2 w-full md:w-auto">
  {/* Sort Dropdown — full width on mobile */}
  <div className="flex w-full md:w-auto min-w-0 items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700">
    <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
    <select
      id="sort-field-select"
      value={sortField}
      onChange={(e) => setSortField(e.target.value)}
      className="flex-1 min-w-0 bg-transparent font-medium focus:outline-none cursor-pointer text-base sm:text-xs"
    >
      <option value="updatedAt">Sort: Recent Update</option>
      <option value="createdAt">Sort: Creation Date</option>
      <option value="budgetAed">Sort: Booked Amount</option>
      <option value="customerName">Sort: Customer Name</option>
    </select>
    <button
      type="button"
      id="toggle-sort-order-btn"
      onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
      className="px-2 py-1 sm:py-0.5 bg-white border border-slate-200 rounded text-[10px] font-bold shrink-0"
    >
      {sortOrder.toUpperCase()}
    </button>
  </div>

  {/* Action Buttons Row */}
  <div className="flex items-center gap-2 w-full md:w-auto">
    {showLeadTable && (
      <button
        type="button"
        id="export-excel-btn"
        onClick={handleExportToExcel}
        className="flex-1 md:flex-none justify-center bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-3.5 py-2.5 rounded-lg shadow-md flex items-center gap-2 transition-all active:scale-95 whitespace-nowrap"
        title="Export filtered records to Excel / CSV"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Export to Excel</span>
      </button>
    )}

    {/* Filters toggle (phones only) */}
    <button
      type="button"
      onClick={() => setShowFilters(v => !v)}
      aria-expanded={showFilters}
      className="sm:hidden shrink-0 flex items-center gap-1.5 px-3 py-2.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 bg-white whitespace-nowrap"
    >
      <SlidersHorizontal className="w-4 h-4" />
      <span>Filters</span>
      {activeFilterCount > 0 && (
        <span className="bg-emerald-600 text-white rounded-full text-[10px] font-bold px-1.5 py-0.5">
          {activeFilterCount}
        </span>
      )}
    </button>
  </div>
</div>
{/* end  */}

            </div>

            {/* Filters Grid (collapsible on phones, always shown from sm) */}
            <div className={`${showFilters ? 'grid' : 'hidden'} sm:grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-3 border-t border-slate-100 text-xs`}>

              {/* Department Filter */}
              <FilterField label="Department">
                <select
                  id="filter-department-select"
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  className={filterSelectClass}
                >
                  <option value="all">All Depts</option>
                  {departmentsList.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </FilterField>

              {/* Status Filter */}
              {!showOnlyActive && (
                <FilterField label="Status">
                  <select
                    id="filter-status-select"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className={filterSelectClass}
                  >
                    <option value="all">All Statuses</option>
                    <option value="active">Active Inquiries</option>
                    <option value="won">Won Deals</option>
                    <option value="lost">Lost Leads</option>
                  </select>
                </FilterField>
              )}

              {/* Lead Source Filter */}
              <FilterField label="Lead Source">
                <select
                  id="filter-source-select"
                  value={selectedSource}
                  onChange={(e) => setSelectedSource(e.target.value)}
                  className={filterSelectClass}
                >
                  <option value="all">All Sources</option>
                  {LEAD_SOURCES_LIST.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </FilterField>

              {/* Make Filter */}
              <FilterField label="Make / Brand">
                <select
                  id="filter-make-select"
                  value={selectedMake}
                  onChange={(e) => setSelectedMake(e.target.value)}
                  className={filterSelectClass}
                >
                  <option value="all">All Makes</option>
                  {MAKES_LIST.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </FilterField>

              {/* Category Filter */}
              <FilterField label="Category">
                <select
                  id="filter-category-select"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className={filterSelectClass}
                >
                  <option value="all">All Categories</option>
                  {CATEGORIES_LIST.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </FilterField>

              {/* Emirate Filter */}
              {/* <FilterField label="Emirate">
                <select
                  id="filter-emirate-select"
                  value={selectedEmirate}
                  onChange={(e) => setSelectedEmirate(e.target.value)}
                  className={filterSelectClass}
                >
                  <option value="all">All Emirates</option>
                  {UAE_EMIRATES.map(e => <option key={e} value={e}>{e}</option>)}
                </select>
              </FilterField> */}

              {/* Agent Filter */}
              <FilterField label="Representative">
                <select
                  id="filter-agent-select"
                  value={selectedAgent}
                  onChange={(e) => setSelectedAgent(e.target.value)}
                  className={filterSelectClass}
                >
                  <option value="all">All Agents</option>
                  {salesAgents.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </FilterField>

            </div>

            {/* Filter Summary & Clear Button */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                <span className="text-slate-500">
                  Showing <span className="font-bold text-slate-800">{filteredLeads.length}</span> of {leads.length} total records
                </span>
                <button
                  id="clear-all-filters-btn"
                  onClick={resetFilters}
                  className="text-emerald-700 hover:text-emerald-900 font-semibold flex items-center gap-1 py-1"
                >
                  <X className="w-3.5 h-3.5" />
                  Reset All Filters
                </button>
              </div>
            )}

          </div>

          {/* Leads */}
          {filteredLeads.length > 0 ? (
            <>
              {/* ---------- Phones & tablets: lead cards ---------- */}
              <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredLeads.map((lead) => (
                  <div
                    key={lead.id}
                    onClick={() => onSelectLead(lead)}
                    className="min-w-0 bg-white rounded-xl border border-slate-200 shadow-2xs p-4 space-y-3 cursor-pointer active:bg-slate-50 transition-colors"
                  >
                    {/* Top: ID, customer, status */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] font-bold text-slate-400">{lead.id}</div>
                        <div className="font-bold text-slate-900 text-sm break-words flex items-center gap-1.5">
                          <span>{lead.contactPerson}</span>
                          {hasLeadImages(lead) && (
                            <button
                              type="button"
                              onClick={(e) => handleImageIconClick(e, lead)}
                              title={`View images (${getLeadImageCount(lead) || 1})`}
                              aria-label="View lead images"
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 text-[10px] font-bold shrink-0"
                            >
                              <Image className="w-3 h-3" />
                              {getLeadImageCount(lead) > 1 && <span>{getLeadImageCount(lead)}</span>}
                            </button>
                          )}
                          {!hasLeadImages(lead) && (
                            <AddLeadPhotoButton lead={lead} onUploaded={onPhotoAdded} />
                          )}
                        </div>
                      </div>
                      <span className={`shrink-0 inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusBadgeClass(lead.status)}`}>
                        {lead.status}
                      </span>
                    </div>

                    {/* Contact */}
                    <div className="text-xs text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="flex items-center gap-1">
                        <UserCheck className="w-3 h-3 text-slate-400" />
                        {lead.contactPerson || 'N/A'}
                      </span>
                      {lead.phone && (
                        <a
                          href={`tel:${lead.phone}`}
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-1 font-mono text-emerald-700 font-semibold"
                        >
                          <Phone className="w-3 h-3" />
                          {lead.phone}
                        </a>
                      )}
                    </div>

                    {/* Details grid */}
                    <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs border-t border-slate-100 pt-3">
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Vehicle</div>
                        <div className="font-semibold text-slate-900 break-words">
                          {[lead.make, lead.model].filter(Boolean).join(' ') || 'N/A'}
                        </div>
                        <div className="text-[11px] text-slate-500">Year: {getYear(lead)}</div>
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Amount</div>
                        <div className="font-bold text-slate-900">
                          {lead.budgetAed ? `${Number(lead.budgetAed).toLocaleString()} AED` : 'N/A'}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Category</div>
                        <div className="font-semibold text-slate-800 break-words">
                          {lead.subCategory || lead.mainCategory || 'N/A'}
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1">
                          <Tag className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate">{lead.source || 'Direct'}</span>
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Sales Agent</div>
                        <div className="font-semibold text-slate-800 break-words">
                          {lead.assignedAgent || 'N/A'}
                        </div>
                        <div className="inline-flex items-center gap-1 font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded text-[10px] mt-0.5">
                          <Briefcase className="w-3 h-3 text-slate-400" />
                          <span>{lead.department || 'General'}</span>
                        </div>
                      </div>
                    </div>

                    {/* CTA */}
                    <div className="flex items-center justify-center text-emerald-700 font-bold text-xs bg-emerald-50 px-2.5 py-2.5 rounded-lg border border-emerald-200">
                      <span>Follow-ups ({lead.followUps?.length || 0})</span>
                      <ChevronRight className="w-3.5 h-3.5 ml-1" />
                    </div>
                  </div>
                ))}
              </div>

              {/* ---------- Desktop: leads table ---------- */}
              <div className="hidden lg:block bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[10px]">
                      <tr>
                        <th className="py-3 px-4">Customer & Contact</th>
                        <th className="py-3 px-4">Department</th>
                        <th className="py-3 px-4">Make, Model & Year</th>
                        <th className="py-3 px-4">Category & Source</th>
                        <th className="py-3 px-4">Booked Amount (AED)</th>
                        <th className="py-3 px-4">Sales Agent</th>
                        {/* <th className="py-3 px-4">Location</th> */}
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {filteredLeads.map((lead) => (
                        <tr
                          key={lead.id}
                          onClick={() => onSelectLead(lead)}
                          className="hover:bg-slate-50/80 cursor-pointer transition-colors group"
                        >
                          {/* Customer Name, Contact Person, Phone, Email */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[10px] font-bold text-slate-400 group-hover:text-emerald-600">
                                {lead.id}
                              </span>
                            </div>
                            <div className="font-bold text-slate-900 text-sm mt-0.5 flex items-center gap-1.5">
                              <span>{lead.contactPerson}</span>
                              {hasLeadImages(lead) && (
                                <button
                                  type="button"
                                  onClick={(e) => handleImageIconClick(e, lead)}
                                  title={`View images (${getLeadImageCount(lead) || 1})`}
                                  aria-label="View lead images"
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 text-[10px] font-bold shrink-0"
                                >
                                  <Image className="w-3 h-3" />
                                  {getLeadImageCount(lead) > 1 && <span>{getLeadImageCount(lead)}</span>}
                                </button>
                              )}

                              {!hasLeadImages(lead) && (
                                <AddLeadPhotoButton lead={lead} onUploaded={onPhotoAdded} />
                              )}
                            </div>
                            <div className="text-[11px] text-slate-600 flex items-center gap-2 mt-0.5">
                              <span>Attn: {lead.contactPerson || 'N/A'}</span>
                              <span>•</span>
                              <span className="font-mono text-slate-700">{lead.phone}</span>
                            </div>
                          </td>

                          {/* Department */}
                          <td className="py-3.5 px-4">
                            <div className="inline-flex items-center gap-1 font-semibold text-slate-800 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-[11px]">
                              <Briefcase className="w-3 h-3 text-slate-400" />
                              <span>{lead.department || 'General'}</span>
                            </div>
                          </td>

                          {/* Make, Model & Year */}
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-900">
                              {lead.make}
                              <br />
                              {lead.model}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              Year: <span className="font-semibold text-slate-700">{getYear(lead)}</span>
                            </div>
                          </td>

                          {/* Category & Lead Source */}
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-slate-800">
                              {lead.mainCategory}
                            </div>
                            <div className="font-semibold text-slate-800">
                              {lead.subCategory}
                            </div>
                            <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                              <Tag className="w-3 h-3 text-slate-400" />
                              <span>Source: {lead.source || 'Direct'}</span>
                            </div>
                          </td>

                          {/* Booked Amount */}
                          <td className="py-3.5 px-4 font-bold text-slate-900 text-sm">
                            {lead.budgetAed ? `${Number(lead.budgetAed).toLocaleString()} AED` : 'N/A'}
                          </td>

                          {/* Sales Agent */}
                          <td className="py-3.5 px-4 font-bold text-slate-900 text-sm">
                            {lead.assignedAgent ? `${lead.assignedAgent}` : 'N/A'}
                          </td>

                          {/* Status Badge */}
                          <td className="py-3.5 px-4">
                            <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusBadgeClass(lead.status)}`}>
                              {lead.status}
                            </span>
                          </td>

                          {/* View Follow-Up Details CTA */}
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center text-emerald-700 group-hover:text-emerald-900 transition-colors font-bold text-xs bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200 whitespace-nowrap">
                              <span>Follow-ups ({lead.followUps?.length || 0})</span>
                              <ChevronRight className="w-3.5 h-3.5 ml-1" />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 shadow-2xs text-center py-12 px-4 space-y-3">
              <FileSpreadsheet className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800">No matching leads found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No customer inquiries match your current search parameters. Try resetting your filters.
              </p>
              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="text-xs font-semibold text-emerald-600 hover:underline"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </>
      )}

    </div>
  );
}