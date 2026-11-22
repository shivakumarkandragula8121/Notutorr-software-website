import React, { useState } from 'react';
import { Flag, X, AlertTriangle, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface OfficerReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetTitle?: string;
  targetAuthor?: string;
  onSubmitReport: (reason: string, details: string) => void;
}

export const OfficerReportModal: React.FC<OfficerReportModalProps> = ({
  isOpen,
  onClose,
  targetTitle,
  targetAuthor,
  onSubmitReport,
}) => {
  const [selectedReason, setSelectedReason] = useState('misinformation');
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitReport(selectedReason, details);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1600);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Top Header */}
        <div className="px-6 py-4 bg-rose-950 text-white flex items-center justify-between border-b border-rose-900">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center text-rose-400">
              <Flag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white tracking-wide uppercase">
                Submit Officer Disciplinary Report
              </h3>
              <p className="text-[11px] text-rose-200 font-medium">
                Protecting academic sanctity, civil discourse, and truth in Officers Space
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h4 className="text-base font-bold text-slate-900">
              Disciplinary Report Filed Successfully
            </h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              Our automated system has logged this infraction. If the reported account reaches 10 reports, it will be automatically suspended and forwarded for Administrative Review.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {targetAuthor && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <span className="text-slate-500 font-medium block">Reported Account:</span>
                <span className="font-bold text-slate-900">{targetAuthor}</span>
                {targetTitle && (
                  <span className="text-slate-600 block line-clamp-1 mt-0.5 italic">
                    "{targetTitle}"
                  </span>
                )}
              </div>
            )}

            {/* Reason Radio Options */}
            <div>
              <label className="text-xs font-bold text-slate-800 block mb-2">
                Select Infraction Category:
              </label>
              <div className="space-y-2">
                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                  <input
                    type="radio"
                    name="report_reason"
                    value="misinformation"
                    checked={selectedReason === 'misinformation'}
                    onChange={() => setSelectedReason('misinformation')}
                    className="mt-0.5 text-rose-600 focus:ring-rose-500"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">
                      Misinformation or Falsification
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      Fabricated constitutional provisions, distorted facts, or misleading data.
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                  <input
                    type="radio"
                    name="report_reason"
                    value="abusive_language"
                    checked={selectedReason === 'abusive_language'}
                    onChange={() => setSelectedReason('abusive_language')}
                    className="mt-0.5 text-rose-600 focus:ring-rose-500"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">
                      Abusive Language or Indignity
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      Profanity, trolling, derogatory ad-hominem insults, or aggressive behavior.
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                  <input
                    type="radio"
                    name="report_reason"
                    value="adult_content"
                    checked={selectedReason === 'adult_content'}
                    onChange={() => setSelectedReason('adult_content')}
                    className="mt-0.5 text-rose-600 focus:ring-rose-500"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">
                      Adult, Inappropriate or Vulgar Content
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      Any obscene text, vulgar references, or non-academic indecency.
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                  <input
                    type="radio"
                    name="report_reason"
                    value="spam_disruption"
                    checked={selectedReason === 'spam_disruption'}
                    onChange={() => setSelectedReason('spam_disruption')}
                    className="mt-0.5 text-rose-600 focus:ring-rose-500"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">
                      Non-Academic Spam or Disruption
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      Promotional content, repeated text flooding, or non-UPSC disruption.
                    </span>
                  </div>
                </label>
              </div>
            </div>

            {/* Additional Details */}
            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">
                Contextual Details (Optional):
              </label>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Briefly state how this post violates the Officer Integrity Charter..."
                rows={2}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500/40 bg-white"
              />
            </div>

            {/* Crucial False-Reporting Warning Box */}
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/90 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-[11px] text-amber-900 leading-relaxed font-medium">
                <strong>Anti-Harassment Safeguard:</strong> Intentionally or frivolously reporting fellow aspirants is strictly penalized. Any user who files false reports will receive Disciplinary Notices. Accumulating <strong>5 notices</strong> results in immediate account hold.
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex gap-3">
              <button
                type="submit"
                className="flex-1 py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-colors shadow-sm active:scale-95"
              >
                Submit Disciplinary Report
              </button>
              <button
                type="button"
                onClick={onClose}
                className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
