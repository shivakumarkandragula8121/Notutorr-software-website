import React, { useState } from 'react';
import {
  X,
  Flag,
  AlertCircle,
  ShieldCheck,
  Check,
} from 'lucide-react';
import {
  DiscussionService,
  PublicAvatar,
  REPORT_REASONS,
} from '../../../services/discussionService';

interface ReportContentModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetContent: {
    id: string;
    type: 'discussion' | 'reply' | 'profile';
    snippet: string;
    author: PublicAvatar;
  } | null;
  onReportSubmitted: (caseId: string) => void;
}

export const ReportContentModal: React.FC<ReportContentModalProps> = ({
  isOpen,
  onClose,
  targetContent,
  onReportSubmitted,
}) => {
  const [selectedReason, setSelectedReason] = useState(REPORT_REASONS[0]);
  const [explanation, setExplanation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alreadyReported, setAlreadyReported] = useState(false);

  if (!isOpen || !targetContent) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const result = DiscussionService.submitReport({
      contentId: targetContent.id,
      contentType: targetContent.type,
      contentSnippet: targetContent.snippet,
      contentAuthor: targetContent.author,
      reason: selectedReason,
      reporterExplanation: explanation.trim() || undefined,
    });

    setIsSubmitting(false);
    onReportSubmitted(result.caseId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-3xl border border-[#E8EBF0] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-5 border-b border-[#E8EBF0] flex items-center justify-between bg-[#FAFCFF]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold">
              <Flag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#191919]">Report Academic Content</h3>
              <p className="text-[11px] text-[#858A91]">Flagging content for moderator evaluation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#858A91] hover:text-[#191919] hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Target Content Snippet Preview */}
          <div className="p-3.5 rounded-2xl bg-[#FAFCFF] border border-[#E8EBF0] text-xs space-y-1">
            <span className="text-[10px] font-bold text-[#858A91] uppercase">
              Reporting {targetContent.type} by {targetContent.author.username}
            </span>
            <p className="text-[#334155] italic line-clamp-2">"{targetContent.snippet}"</p>
          </div>

          {/* Reason Selection */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#191919]">
              Select Reason for Academic Misconduct <span className="text-red-500">*</span>
            </label>
            <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
              {REPORT_REASONS.map((reason) => (
                <label
                  key={reason}
                  className={`flex items-center gap-2.5 p-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                    selectedReason === reason
                      ? 'border-[#257AF3] bg-[#E7EFFC] text-[#257AF3] font-bold'
                      : 'border-[#E8EBF0] hover:bg-slate-50 text-[#191919]'
                  }`}
                >
                  <input
                    type="radio"
                    name="reportReason"
                    value={reason}
                    checked={selectedReason === reason}
                    onChange={() => setSelectedReason(reason)}
                    className="text-[#257AF3] focus:ring-[#257AF3]"
                  />
                  <span>{reason}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Optional Explanation */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-[#191919]">
              Additional Context / Explanation <span className="text-[#858A91] font-normal">(Optional)</span>
            </label>
            <textarea
              rows={2}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Provide specific details or references that will assist the moderation team..."
              className="w-full text-xs p-3 rounded-xl border border-[#E8EBF0] focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3] resize-none"
            />
          </div>

          {/* Privacy Note */}
          <div className="p-3 rounded-xl bg-slate-50 text-[11px] text-[#858A91] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Anonymous Report • Your identity will never be disclosed to the author.</span>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E8EBF0]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#858A91] hover:text-[#191919] hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Submit Report</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
