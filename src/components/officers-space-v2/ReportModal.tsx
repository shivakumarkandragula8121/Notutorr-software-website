import React, { useState } from 'react';
import { X, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { officersSpaceService } from '../../services/officersSpaceService';

const REPORT_CATEGORIES = [
  'Misinformation',
  'Abusive language',
  'Harassment',
  'Bullying',
  'Hate speech',
  'Impersonation',
  'Spam',
  'Fake identity',
  'Other',
];

interface ReportModalProps {
  target: { reportedUserId: string; postId?: string; commentId?: string; label: string } | null;
  onClose: () => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({ target, onClose }) => {
  const [category, setCategory] = useState(REPORT_CATEGORIES[0]);
  const [explanation, setExplanation] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  if (!target) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await officersSpaceService.submitReport({
        reportedUserId: target.reportedUserId,
        postId: target.postId,
        commentId: target.commentId,
        reportCategory: category,
        explanation,
      });
      setSubmitted(true);
    } catch (err: any) {
      setError(err?.message || 'Unable to submit report.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#0E2440] border border-[#234361] rounded-2xl p-5 space-y-4 text-xs text-[#F5F8FF] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#234361] pb-2.5">
          <div className="flex items-center gap-2 font-bold text-sm">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <span>Report {target.label}</span>
          </div>
          <button type="button" onClick={onClose} className="text-[#A8B8CC] cursor-pointer"><X className="w-4 h-4" /></button>
        </div>

        {submitted ? (
          <div className="py-6 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <div className="text-sm font-bold text-[#F5F8FF]">Report Submitted</div>
            <p className="text-[#A8B8CC]">Thank you for helping keep Officers Space safe and constructive. Our moderation team reviews flagged accounts.</p>
            <button type="button" onClick={onClose} className="px-5 py-2 rounded-xl bg-[#168BEE] font-bold cursor-pointer">Done</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            {error && <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-300 font-semibold">{error}</div>}
            <div>
              <label className="font-bold text-[#A8B8CC] block mb-1">Report Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-[#091B32] border border-[#234361]">
                {REPORT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="font-bold text-[#A8B8CC] block mb-1">Explanation (Optional)</label>
              <textarea rows={3} value={explanation} onChange={(e) => setExplanation(e.target.value)} placeholder="Provide context or details..." className="w-full px-3 py-2 rounded-xl bg-[#091B32] border border-[#234361]" />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl bg-[#122B49] cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 font-bold cursor-pointer">Submit Report</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
