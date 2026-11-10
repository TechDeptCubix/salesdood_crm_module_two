import React, { useState, useEffect } from 'react';
import { Star, X, CheckCircle2, ThumbsUp, ThumbsDown } from 'lucide-react';

export function PostServiceFeedbackModal({
  isOpen,
  customerName,
  leadId,
  existingFeedback,
  onClose,
  onSubmit
}) {
  const [satisfaction, setSatisfaction] = useState(5);
  const [deliverySpeed, setDeliverySpeed] = useState(5);
  const [vehicleCondition, setVehicleCondition] = useState(5);
  const [comments, setComments] = useState('');
  const [wouldRecommend, setWouldRecommend] = useState(true);

  useEffect(() => {
    if (existingFeedback) {
      setSatisfaction(existingFeedback.satisfactionRating);
      setDeliverySpeed(existingFeedback.deliverySpeedRating);
      setVehicleCondition(existingFeedback.vehicleConditionRating);
      setComments(existingFeedback.comments || '');
      setWouldRecommend(existingFeedback.wouldRecommend);
    } else {
      setSatisfaction(5);
      setDeliverySpeed(5);
      setVehicleCondition(5);
      setComments('');
      setWouldRecommend(true);
    }
  }, [existingFeedback, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      satisfactionRating: satisfaction,
      deliverySpeedRating: deliverySpeed,
      vehicleConditionRating: vehicleCondition,
      comments,
      wouldRecommend
    });
    onClose();
  };

  const StarRating = ({ value, onChange, label, idPrefix }) => (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold text-slate-700">{label}</span>
        <span className="text-xs font-bold text-amber-600">{value} / 5</span>
      </div>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            id={`${idPrefix}-star-${star}`}
            onClick={() => onChange(star)}
            className="p-1 hover:scale-110 transition-transform focus:outline-none"
          >
            <Star
              className={`w-5 h-5 ${
                star <= value
                  ? 'text-amber-400 fill-amber-400'
                  : 'text-slate-300'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div 
        id="post-service-feedback-modal"
        className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200"
      >
        <div className="bg-emerald-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-300" />
            <div>
              <h3 className="text-base font-bold">Post-Sale Service Feedback</h3>
              <p className="text-xs text-emerald-200">{customerName} ({leadId})</p>
            </div>
          </div>
          <button 
            id="close-feedback-modal-btn"
            onClick={onClose} 
            className="p-1 rounded text-emerald-300 hover:text-white hover:bg-emerald-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          <div className="space-y-3 bg-slate-50 p-4 rounded-lg border border-slate-200">
            <StarRating
              idPrefix="satisfaction"
              label="Overall Sales & Handover Experience"
              value={satisfaction}
              onChange={setSatisfaction}
            />
            <StarRating
              idPrefix="delivery"
              label="Delivery Speed & Vehicle Readiness"
              value={deliverySpeed}
              onChange={setDeliverySpeed}
            />
            <StarRating
              idPrefix="condition"
              label="Vehicle Condition & Detailing Quality"
              value={vehicleCondition}
              onChange={setVehicleCondition}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Would customer recommend Mr Glass to corporate peers?
            </label>
            <div className="flex items-center gap-3 mt-1">
              <button
                type="button"
                id="recommend-yes-btn"
                onClick={() => setWouldRecommend(true)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold border transition-all ${
                  wouldRecommend
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <ThumbsUp className="w-4 h-4" />
                Yes, Definitely
              </button>
              <button
                type="button"
                id="recommend-no-btn"
                onClick={() => setWouldRecommend(false)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold border transition-all ${
                  !wouldRecommend
                    ? 'bg-rose-50 border-rose-500 text-rose-700 shadow-sm'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <ThumbsDown className="w-4 h-4" />
                Needs Improvement
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Customer Testimonial / Feedback Notes
            </label>
            <textarea
              id="feedback-comments-textarea"
              rows={3}
              placeholder="Record direct client quotes regarding vehicle delivery, registration, or sales officer support..."
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              className="w-full p-3 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-800"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              id="cancel-feedback-btn"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="submit-feedback-btn"
              className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg shadow transition-all"
            >
              Save Feedback
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
