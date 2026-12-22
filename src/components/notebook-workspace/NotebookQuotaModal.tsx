import React from 'react';
import { Lock, Sparkles, ArrowRight, X, ShieldCheck } from 'lucide-react';

export interface QuotaModalInfo {
  title: string;
  message: string;
  metric?: string;
  current?: number;
  limit?: number;
  requiredPlanDisplay?: string;
}

interface NotebookQuotaModalProps {
  info: QuotaModalInfo | null;
  currentPlanDisplay: string;
  onClose: () => void;
  onUpgrade: () => void;
}

export const NotebookQuotaModal: React.FC<NotebookQuotaModalProps> = ({
  info,
  currentPlanDisplay,
  onClose,
  onUpgrade,
}) => {
  if (!info) return null;

  return (
    <div className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-[#111C2D] border border-[#293A52] rounded-2xl shadow-2xl overflow-hidden text-[#F4F7FC]">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#1677F8] to-[#3294FF]" />
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#1677F8]/15 border border-[#3294FF]/40 text-[#3294FF] flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#3294FF]">
                  {currentPlanDisplay} Limit
                </div>
                <h3 className="text-base font-bold text-[#F4F7FC] mt-0.5">{info.title}</h3>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#A6B1C2] hover:text-white hover:bg-[#1B293D] cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-[#A6B1C2] leading-relaxed">{info.message}</p>

          {info.limit !== undefined && info.current !== undefined && (
            <div className="p-3 rounded-xl bg-[#0B1320] border border-[#22324A] flex items-center justify-between text-xs">
              <span className="text-[#A6B1C2]">Current Usage</span>
              <span className="font-bold text-[#F4F7FC]">
                {info.metric === 'storage' || info.metric === 'maxFileSize'
                  ? `${(info.current / (1024 * 1024)).toFixed(1)} MB / ${(info.limit / (1024 * 1024)).toFixed(0)} MB`
                  : `${info.current} / ${info.limit}`}
              </span>
            </div>
          )}

          <div className="flex items-center gap-2 text-[11px] text-[#778397]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Your existing notes, PDFs, and attachments remain safe and accessible.</span>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#1E2D42]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-medium text-[#A6B1C2] hover:text-white cursor-pointer"
            >
              Stay on Current Plan
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onUpgrade();
              }}
              className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Upgrade to {info.requiredPlanDisplay || 'Essential Plan'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
