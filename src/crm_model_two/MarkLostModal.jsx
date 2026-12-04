import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { LOST_REASONS_LIST } from '../constants';

export function MarkLostModal({
  isOpen,
  customerName,
  onClose,
  onSubmit
}) {
  const [reason, setReason] = useState(LOST_REASONS_LIST[0]);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      // Await parent submission so we know when the API finishes processing
      await onSubmit(reason, notes);
      onClose(); // Only close modal upon successful API completion
    } catch (error) {
      console.error("Failed to mark lead as lost:", error);
      // Keep modal open on error so user input is not lost
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 backdrop-blur-xs p-4 overflow-y-auto">
      <div 
        id="mark-lost-modal"
        className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200"
      >
        <div className="bg-rose-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-300" />
            <h3 className="text-base font-bold">Mark Lead as Lost</h3>
          </div>
          <button 
            id="close-mark-lost-modal-btn"
            onClick={onClose} 
            disabled={isSubmitting}
            className="p-1 rounded text-rose-300 hover:text-white hover:bg-rose-800 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-xs text-slate-600">
            Please indicate the loss reason for <span className="font-semibold text-slate-900">{customerName}</span> to update sales analytics.
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Primary Loss Reason <span className="text-red-500">*</span>
            </label>
            <select
              id="lost-reason-select"
              value={reason}
              disabled={isSubmitting}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 text-slate-800 bg-white disabled:opacity-50"
            >
              {LOST_REASONS_LIST.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Additional Details & Competitor Notes
            </label>
            <textarea
              id="lost-notes-textarea"
              rows={3}
              disabled={isSubmitting}
              placeholder="e.g. Bought competitor model at lower price point or budget frozen until Q4..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-3 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 text-slate-800 disabled:opacity-50"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              id="cancel-mark-lost-btn"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 rounded-lg disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="confirm-mark-lost-btn"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-lg shadow transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Updating Status...' : 'Confirm Lost Status'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}