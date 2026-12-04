import React, { useState, useMemo } from 'react';
import {
  Trophy,
  Building,
  Car,
  MapPin,
  Star,
  CheckCircle2,
  UserCheck,
  Calendar,
  MessageSquare,
  ThumbsUp,
  Plus,
  Search,
  X,
  Package,
  Download
} from 'lucide-react';
import { exportToExcel } from '../utils/exportToExcel';

export function WonLeadsView({
  wonLeads,
  onSelectLead,
  onOpenFeedbackModal,
  onOpenProductSearchModal
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [maxBookedAmount, setMaxBookedAmount] = useState('');

  const filteredWonLeads = useMemo(() => {
    return wonLeads.filter((lead) => {
      const term = searchTerm.toLowerCase();
      const matchSearch =
        !term ||
        lead.customerName?.toLowerCase().includes(term) ||
        lead.contactPerson?.toLowerCase().includes(term) ||
        lead.make?.toLowerCase().includes(term) ||
        lead.model?.toLowerCase().includes(term) ||
        lead.vehicleCategory?.toLowerCase().includes(term) ||
        lead.vehicleInterest?.toLowerCase().includes(term) ||
        lead.id?.toLowerCase().includes(term);

      const maxAmt = maxBookedAmount ? Number(maxBookedAmount) : null;
      const matchMaxBookedAmount = maxAmt === null || Number(lead.budgetAed || 0) <= maxAmt;

      return matchSearch && matchMaxBookedAmount;
    });
  }, [wonLeads, searchTerm, maxBookedAmount]);

  const totalWonRevenue = wonLeads.reduce((acc, l) => acc + (Number(l.budgetAed) || 0), 0);
  const leadsWithFeedback = wonLeads.filter(l => l.postServiceFeedback);

  const avgSatisfaction = leadsWithFeedback.length > 0
    ? (
        leadsWithFeedback.reduce((acc, l) => acc + (l.postServiceFeedback?.satisfactionRating || 0), 0) /
        leadsWithFeedback.length
      ).toFixed(1)
    : '5.0';

  // Leads loaded from the API may not carry vehicleCategory / emirate, so fall back gracefully
  const vehicleTitle = (lead) => lead.vehicleCategory || lead.subCategory || lead.make || 'Vehicle';
  const vehicleSub = (lead) =>
    lead.vehicleInterest || [lead.make, lead.model].filter(Boolean).join(' ');
  const placeOf = (lead) => lead.emirate || lead.department || 'N/A';
  const amountOf = (lead) =>
    lead.budgetAed ? `${Number(lead.budgetAed).toLocaleString()} AED` : 'N/A';

  const handleExportExcel = () => {
    exportToExcel({
      rows: filteredWonLeads,
      fileName: 'won_leads',
      sheetName: 'Won Leads',
      columns: [
        { header: 'Lead ID', value: (l) => l.id },
        { header: 'Date Closed', value: (l) => l.updatedAt },
        { header: 'Customer', value: (l) => l.customerName },
        { header: 'Contact Person', value: (l) => l.contactPerson },
        { header: 'Emirate / Dept', value: (l) => (l.emirate || l.department || '') },
        { header: 'Vehicle Category', value: (l) => (l.vehicleCategory || l.subCategory || l.make || '') },
        { header: 'Vehicle Delivered', value: (l) => vehicleSub(l) },
        { header: 'Closed Amount (AED)', value: (l) => (l.budgetAed ? Number(l.budgetAed) : '') },
        { header: 'CSAT Rating (/5)', value: (l) => l.postServiceFeedback?.satisfactionRating },
        {
          header: 'Would Recommend',
          value: (l) =>
            l.postServiceFeedback
              ? (l.postServiceFeedback.wouldRecommend ? 'Yes' : 'No')
              : '',
        },
        { header: 'Feedback Comments', value: (l) => l.postServiceFeedback?.comments },
      ],
    });
  };

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6 pb-1">
        <div className="flex items-start sm:items-center gap-2 sm:gap-3 min-w-0">
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-100 shrink-0">
            <Trophy className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">Closed Deals & Post-Sale Service</h2>
            <p className="text-xs text-slate-500">Delivered vehicles, customer satisfaction surveys, and service feedback.</p>
          </div>
        </div>

        {/* Closed Deal KPIs: 3 equal columns on phones, compact bar on md+ */}
        <div className="grid grid-cols-3 md:flex md:items-center gap-2 md:gap-4 bg-slate-50 p-3 sm:p-3.5 rounded-xl border border-slate-200 w-full md:w-auto">
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase text-slate-500 block leading-tight">Closed Deals</span>
            <span className="text-lg sm:text-xl font-extrabold text-emerald-700">{wonLeads.length}</span>
          </div>
          <div className="hidden md:block w-px h-8 bg-slate-200" />
          <div className="min-w-0 border-l border-slate-200 pl-2 md:border-0 md:pl-0">
            <span className="text-[10px] font-bold uppercase text-slate-500 block leading-tight">Volume (AED)</span>
            <span className="text-lg sm:text-xl font-extrabold text-slate-900 break-words">
              {totalWonRevenue.toLocaleString()}
            </span>
          </div>
          <div className="hidden md:block w-px h-8 bg-slate-200" />
          <div className="min-w-0 border-l border-slate-200 pl-2 md:border-0 md:pl-0">
            <span className="text-[10px] font-bold uppercase text-slate-500 block leading-tight">Avg CSAT</span>
            <span className="text-lg sm:text-xl font-extrabold text-amber-600 flex items-center gap-1">
              ★ {avgSatisfaction}
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3 sm:p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative w-full min-w-0 flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5 sm:top-3" />
          <input
            id="search-won-leads-input"
            type="text"
            placeholder="Search deal, customer, vehicle or ID..."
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

        <button
          type="button"
          onClick={handleExportExcel}
          disabled={filteredWonLeads.length === 0}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 text-sm font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download className="w-4 h-4" />
          <span>Export to Excel</span>
        </button>
      </div>

      {filteredWonLeads.length > 0 ? (
        <>
          {/* ---------- Phones: deal cards ---------- */}
          <div className="md:hidden grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredWonLeads.map((lead) => {
              const feedback = lead.postServiceFeedback;

              return (
                <div
                  key={lead.id}
                  className="min-w-0 bg-white rounded-xl border border-slate-200 shadow-2xs p-4 space-y-3"
                >
                  {/* ID, date, amount */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block">
                        {lead.id}
                      </span>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-1">
                        <Calendar className="w-3 h-3 shrink-0" />
                        <span>Closed: {lead.updatedAt || 'N/A'}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Closed Amount</div>
                      <div className="font-bold text-emerald-700 text-sm">{amountOf(lead)}</div>
                    </div>
                  </div>

                  {/* Customer */}
                  <div
                    onClick={() => onSelectLead(lead)}
                    className="min-w-0 cursor-pointer"
                  >
                    <div className="font-bold text-slate-900 text-sm flex items-start gap-1.5">
                      <Building className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span className="break-words">{lead.customerName}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>{placeOf(lead)}</span>
                    </div>
                  </div>

                  {/* Vehicle */}
                  <div className="border-t border-slate-100 pt-3 min-w-0">
                    <div className="font-semibold text-slate-800 text-xs flex items-start gap-1">
                      <Car className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span className="break-words">{vehicleTitle(lead)}</span>
                    </div>
                    {vehicleSub(lead) && (
                      <div className="text-[11px] text-slate-500 break-words ml-[18px]">
                        {vehicleSub(lead)}
                      </div>
                    )}
                  </div>

                  {/* CSAT */}
                  <div className="border-t border-slate-100 pt-3 min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      CSAT Survey
                    </div>
                    {feedback ? (
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="flex items-center gap-1 text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                            {feedback.satisfactionRating} / 5
                          </span>
                          <span className="text-[10px] text-slate-500 flex items-center gap-1">
                            <ThumbsUp className="w-3 h-3 text-emerald-600" />
                            {feedback.wouldRecommend ? 'Recommends' : 'No recommend'}
                          </span>
                        </div>
                        {feedback.comments && (
                          <p className="text-[11px] text-slate-600 italic bg-slate-50 p-1.5 rounded border border-slate-100 break-words line-clamp-3">
                            "{feedback.comments}"
                          </p>
                        )}
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">No survey recorded</span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onSelectLead(lead)}
                      className="flex-1 px-3 py-2.5 text-slate-700 border border-slate-200 hover:bg-slate-50 font-semibold rounded-lg text-xs transition-colors"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      id={`edit-feedback-btn-mobile-${lead.id}`}
                      onClick={() => onOpenFeedbackModal(lead)}
                      className="flex-1 px-3 py-2.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 font-semibold rounded-lg text-xs transition-colors"
                    >
                      {feedback ? 'Update Survey' : '+ Add Survey'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ---------- Tablet / desktop: table ---------- */}
          <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                    <th className="py-3.5 px-4">Lead ID & Date Closed</th>
                    <th className="py-3.5 px-4">Customer & Emirate</th>
                    <th className="py-3.5 px-4">Vehicle Delivered</th>
                    <th className="py-3.5 px-4 text-right">Closed Amount</th>
                    <th className="py-3.5 px-4">CSAT Survey & Feedback</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs text-slate-700 bg-white">
                  {filteredWonLeads.map((lead) => {
                    const feedback = lead.postServiceFeedback;

                    return (
                      <tr key={lead.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block mb-1">
                            {lead.id}
                          </span>
                          <div className="text-[11px] text-slate-400 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span>Closed: {lead.updatedAt}</span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div
                            onClick={() => onSelectLead(lead)}
                            className="font-bold text-slate-900 hover:text-emerald-700 cursor-pointer flex items-center gap-1.5"
                          >
                            <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{lead.customerName}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            <span>{placeOf(lead)}</span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-800 flex items-center gap-1">
                            <Car className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{vehicleTitle(lead)}</span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {vehicleSub(lead)}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap text-right font-bold text-emerald-700">
                          {amountOf(lead)}
                        </td>

                        <td className="py-3.5 px-4 max-w-xs">
                          {feedback ? (
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="flex items-center gap-1 text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                                  <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                                  {feedback.satisfactionRating} / 5
                                </span>
                                <span className="text-[10px] text-slate-500 flex items-center gap-1">
                                  <ThumbsUp className="w-3 h-3 text-emerald-600" />
                                  {feedback.wouldRecommend ? 'Recommends' : 'No recommend'}
                                </span>
                              </div>
                              {feedback.comments && (
                                <p className="text-[11px] text-slate-600 italic truncate max-w-xs bg-slate-50 p-1.5 rounded border border-slate-100">
                                  "{feedback.comments}"
                                </p>
                              )}
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-400 italic">No survey recorded</span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => onSelectLead(lead)}
                              className="px-2.5 py-1 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 font-semibold rounded text-xs transition-colors"
                            >
                              Details
                            </button>
                            <button
                              type="button"
                              id={`edit-feedback-btn-${lead.id}`}
                              onClick={() => onOpenFeedbackModal(lead)}
                              className="px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 font-semibold rounded text-xs transition-colors"
                            >
                              {feedback ? 'Update Survey' : '+ Add Survey'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-12 px-4 bg-white rounded-xl border border-slate-200 space-y-2">
          <Trophy className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800">No closed deals registered yet</h3>
          <p className="text-xs text-slate-500">Mark active leads as won to see closed contracts here.</p>
        </div>
      )}

    </div>
  );
}