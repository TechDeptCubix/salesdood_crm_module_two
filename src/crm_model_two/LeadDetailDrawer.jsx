import React, { useState } from 'react';
import { 
  X, 
  Building, 
  Phone, 
  Mail, 
  MapPin, 
  UserCheck, 
  Car, 
  Calendar, 
  Clock, 
  Plus, 
  CheckCircle, 
  XCircle, 
  Trophy, 
  Star,
  Tag,
  MessageSquare,
  Sparkles,
  Package
} from 'lucide-react';

export function LeadDetailDrawer({
  lead,
  isOpen,
  onClose,
  onAddFollowUp,
  onToggleFollowUpStatus,
  onOpenMarkLostModal,
  onMarkWon,
  onReopenLead,
  onOpenFeedbackModal
}) {
  const [isAddingFollowUp, setIsAddingFollowUp] = useState(false);
  const [newFollowUp, setNewFollowUp] = useState({
    date: new Date().toISOString().split('T')[0],
    type: 'Call',
    notes: ''
  });

  if (!isOpen || !lead) return null;

  const handleCreateFollowUpSubmit = (e) => {
    e.preventDefault();
    if (!newFollowUp.notes.trim()) return;

    onAddFollowUp(lead.id, {
      date: newFollowUp.date,
      type: newFollowUp.type,
      notes: newFollowUp.notes,
      status: 'pending'
    });

    setNewFollowUp({
      date: new Date().toISOString().split('T')[0],
      type: 'Call',
      notes: ''
    });
    setIsAddingFollowUp(false);
  };

  const isWon = lead.status === 'won';
  const isLost = lead.status === 'lost';
  const isActive = lead.status === 'active';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/50 backdrop-blur-xs flex justify-end">
      <div 
        id="lead-detail-drawer"
        className="bg-white w-full max-w-xl h-full shadow-2xl flex flex-col border-l border-slate-200 overflow-hidden animate-in slide-in-from-right duration-200"
      >
        {/* Drawer Header */}
        <div className="bg-slate-900 text-white p-6 border-b border-slate-800 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                {lead.id}
              </span>
              <span className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                isWon 
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                  : isLost 
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' 
                  : 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
              }`}>
                {lead.status}
              </span>
            </div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Building className="w-5 h-5 text-slate-400 shrink-0" />
              <span>{lead.customerName}</span>
            </h2>
            {lead.contactPerson && (
              <p className="text-xs text-slate-400 mt-1">Contact Person: {lead.contactPerson}</p>
            )}
          </div>
          <button
            id="close-drawer-btn"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Status Action Buttons Bar */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-600">
              <span className="font-semibold text-slate-800">Budget:</span>{' '}
              <span className="text-emerald-700 font-bold text-sm">
                {lead.budgetAed ? `${lead.budgetAed.toLocaleString()} AED` : 'N/A'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {isActive && (
                <>
                  <button
                    id="drawer-mark-won-btn"
                    onClick={() => onMarkWon(lead)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow transition-all"
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    Mark Won
                  </button>
                  <button
                    id="drawer-mark-lost-btn"
                    onClick={() => onOpenMarkLostModal(lead)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded-lg text-xs font-semibold transition-colors"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Mark Lost
                  </button>
                </>
              )}

              {(isWon || isLost) && (
                <button
                  id="drawer-reopen-lead-btn"
                  onClick={() => onReopenLead(lead.id)}
                  className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-xs font-semibold transition-colors"
                >
                  Re-open Lead
                </button>
              )}
            </div>
          </div>

          {/* Lost Details Alert Banner */}
          {isLost && lead.lostReason && (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-xs">
              <div className="font-bold text-rose-800 mb-1 flex items-center gap-1.5">
                <XCircle className="w-4 h-4 text-rose-600" />
                Lost Reason: {lead.lostReason}
              </div>
              {lead.lostNotes && (
                <p className="text-rose-700 italic mt-1">"{lead.lostNotes}"</p>
              )}
            </div>
          )}

          {/* Won Customer Feedback Banner */}
          {isWon && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-xs">
              <div className="flex items-center justify-between mb-2">
                <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-emerald-600" />
                  Deal Closed Successfully
                </div>
                <button
                  id="drawer-post-feedback-btn"
                  onClick={() => onOpenFeedbackModal(lead)}
                  className="text-xs text-emerald-700 hover:text-emerald-900 font-semibold underline flex items-center gap-1"
                >
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  {lead.postServiceFeedback ? 'Edit Feedback' : 'Add Post-Service Feedback'}
                </button>
              </div>

              {lead.postServiceFeedback ? (
                <div className="space-y-1 text-slate-700 bg-white p-3 rounded-lg border border-emerald-100 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span>Overall Rating:</span>
                    <span className="font-bold text-amber-600">
                      ★ {lead.postServiceFeedback.satisfactionRating} / 5
                    </span>
                  </div>
                  {lead.postServiceFeedback.comments && (
                    <p className="text-slate-600 italic mt-1 text-[11px]">
                      "{lead.postServiceFeedback.comments}"
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-emerald-700 text-[11px]">
                  No post-service feedback captured yet. Click above to log customer delivery survey.
                </p>
              )}
            </div>
          )}

          {/* Associated Product Inquiries (Multiple Products Supported) */}
          {((lead.selectedProducts && lead.selectedProducts.length > 0) || lead.selectedProduct) && (
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-emerald-200/60">
                <div className="font-bold text-slate-900 flex items-center gap-2">
                  <Package className="w-4 h-4 text-emerald-600" />
                  <span>Associated Catalog Products ({(lead.selectedProducts?.length) || (lead.selectedProduct ? 1 : 0)})</span>
                </div>
                <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded border border-emerald-300">
                  {lead.selectedProducts ? `${lead.selectedProducts.reduce((sum, p) => sum + (p.price || 0), 0).toLocaleString()} AED Total` : `${lead.selectedProduct?.price?.toLocaleString() || 0} AED`}
                </span>
              </div>

              {lead.selectedProducts && lead.selectedProducts.length > 0 ? (
                <div className="space-y-2">
                  {lead.selectedProducts.map((prod, idx) => (
                    <div key={prod.id + '-' + idx} className="bg-white p-2.5 rounded-lg border border-emerald-200 flex items-start justify-between gap-3 shadow-2xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-xs">{prod.itemName}</span>
                          <span className="text-[9px] font-mono bg-slate-100 text-slate-700 px-1 rounded border border-slate-200">{prod.id}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5">{prod.description}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-black text-emerald-700 text-xs">{prod.price ? `${prod.price.toLocaleString()} AED` : 'N/A'}</div>
                        <div className="text-[10px] text-slate-500 font-medium">{prod.quantity} stock</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : lead.selectedProduct ? (
                <div className="flex items-start justify-between gap-3 pt-1">
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">{lead.selectedProduct.itemName}</h4>
                    <p className="text-[11px] text-slate-600 mt-1">{lead.selectedProduct.description}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-black text-emerald-700 text-sm">
                      {lead.selectedProduct.price ? `${lead.selectedProduct.price.toLocaleString()} AED` : 'N/A'}
                    </div>
                    <div className="text-[10px] text-slate-500 font-medium">
                      {lead.selectedProduct.quantity} Available in Stock
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* Key Information Grid */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
              <span className="text-slate-500 font-medium block">Department</span>
              <span className="font-semibold text-slate-800 flex items-center gap-1 mt-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {lead.department}
              </span>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
              <span className="text-slate-500 font-medium block">Assigned Sales Agent</span>
              <span className="font-semibold text-slate-800 flex items-center gap-1 mt-1">
                <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                {lead.assignedAgent}
              </span>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
              <span className="text-slate-500 font-medium block">Vehicle Make</span>
              <span className="font-semibold text-slate-800 flex items-center gap-1 mt-1">
                <Car className="w-3.5 h-3.5 text-slate-400" />
              {lead.make}
              <br></br>
              
              {lead.model}
              </span>
            </div>


            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
              <span className="text-slate-500 font-medium block">Service Category and Subcategory</span>
              <span className="font-semibold text-slate-800 flex items-center gap-1 mt-1">
                <Car className="w-3.5 h-3.5 text-slate-400" />
                {lead.mainCategory} 
                <br></br>
                 {lead.subCategory}
              </span>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
              <span className="text-slate-500 font-medium block">Lead Channel Source</span>
              <span className="font-semibold text-slate-800 flex items-center gap-1 mt-1">
                <Tag className="w-3.5 h-3.5 text-slate-400" />
                {lead.source}
              </span>
            </div>
          </div>

          {/* Contact Methods */}
          <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-2 text-xs">
            <h4 className="font-bold text-slate-900 mb-2">Direct Contact Channels</h4>
            {lead.phone && (
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-600">
                  <Phone className="w-4 h-4 text-slate-400" />
                  {lead.phone}
                </span>
                <a
                  href={`tel:${lead.phone}`}
                  className="text-emerald-600 font-semibold hover:underline"
                >
                  Call Now
                </a>
              </div>
            )}
            {lead.email && (
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-600 truncate max-w-xs">
                  <Mail className="w-4 h-4 text-slate-400" />
                  {lead.email}
                </span>
                <a
                  href={`mailto:${lead.email}`}
                  className="text-emerald-600 font-semibold hover:underline"
                >
                  Email
                </a>
              </div>
            )}
          </div>

          {/* Vehicle Requirement Notes */}
          {lead.vehicleInterest && (
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-1">
              <span className="font-bold text-slate-800 block">Vehicle Specification Interest</span>
              <p className="text-slate-700">{lead.vehicleInterest}</p>
            </div>
          )}

          {lead.notes && (
            <div className="text-xs space-y-1">
              <span className="font-bold text-slate-800 block">Inquiry & Deal Notes</span>
              <p className="text-slate-600 bg-white p-3 rounded-lg border border-slate-200 leading-relaxed">
                {lead.notes}
              </p>
            </div>
          )}

          {/* Follow-up Activities Section */}
          <div className="pt-2 border-t border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-600" />
                Follow-Up Activity Log ({lead.followUps?.length || 0})
              </h3>
              
              <button
                id="toggle-add-followup-btn"
                onClick={() => setIsAddingFollowUp(!isAddingFollowUp)}
                className="text-xs text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg border border-emerald-200 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Log Follow-up
              </button>
            </div>

            {/* New Follow-up Inline Form */}
            {isAddingFollowUp && (
              <form 
                onSubmit={handleCreateFollowUpSubmit}
                className="bg-slate-50 p-4 rounded-xl border border-slate-300 space-y-3 mb-4 animate-in fade-in"
              >
                <h4 className="text-xs font-bold text-slate-800">Schedule / Log New Interaction</h4>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Due Date
                    </label>
                    <input
                      id="followup-date-input"
                      type="date"
                      required
                      value={newFollowUp.date}
                      onChange={(e) => setNewFollowUp({ ...newFollowUp, date: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-slate-800 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Type
                    </label>
                    <select
                      id="followup-type-select"
                      value={newFollowUp.type}
                      onChange={(e) => setNewFollowUp({ ...newFollowUp, type: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-slate-800 bg-white"
                    >
                      <option value="Call">Call</option>
                      <option value="Meeting">Meeting</option>
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Email">Email</option>
                      <option value="Showroom Visit">Showroom Visit</option>
                      <option value="Site Visit">Site Visit / Demo</option>
                      <option value="Test Drive">Test Drive</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Activity Notes & Next Steps
                  </label>
                  <textarea
                    id="followup-notes-textarea"
                    required
                    rows={2}
                    placeholder="e.g. Sent fleet quotation, awaiting finance approval..."
                    value={newFollowUp.notes}
                    onChange={(e) => setNewFollowUp({ ...newFollowUp, notes: e.target.value })}
                    className="w-full p-2.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-slate-800"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    id="cancel-add-followup-btn"
                    onClick={() => setIsAddingFollowUp(false)}
                    className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    id="save-followup-btn"
                    className="px-4 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-semibold shadow hover:bg-emerald-500"
                  >
                    Save Activity
                  </button>
                </div>
              </form>
            )}

            {/* Follow-ups Timeline List */}
            {lead.followUps && lead.followUps.length > 0 ? (
              <div className="space-y-3 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-200">
                {lead.followUps.map((f) => {
                  const isCompleted = f.status === 'completed';
                  return (
                    <div 
                      key={f.id} 
                      className="relative pl-8 text-xs flex items-start justify-between group"
                    >
                      {/* Checkbox Icon */}
                      <button
                        id={`toggle-followup-${f.id}`}
                        onClick={() => onToggleFollowUpStatus(lead.id, f.id)}
                        className={`absolute left-1 top-0.5 w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
                          isCompleted
                            ? 'bg-emerald-500 text-white'
                            : 'bg-white border-2 border-slate-300 text-transparent hover:border-emerald-500'
                        }`}
                        title={isCompleted ? 'Mark Pending' : 'Mark Completed'}
                      >
                        <CheckCircle className="w-3.5 h-3.5 fill-current" />
                      </button>

                      <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs w-full">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded text-[10px]">
                            {f.type}
                          </span>
                          <span className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                            <Calendar className="w-3 h-3" />
                            {f.date}
                          </span>
                        </div>
                        <p className={`text-slate-700 ${isCompleted ? 'line-through text-slate-400' : ''}`}>
                          {f.notes}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-6 text-slate-400 text-xs bg-slate-50 rounded-xl border border-dashed border-slate-200">
                No follow-up activities recorded yet. Click "Log Follow-up" to schedule a call or meeting.
              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
}
