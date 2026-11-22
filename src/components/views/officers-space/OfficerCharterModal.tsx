import React from 'react';
import { Shield, X, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { OFFICER_INTEGRITY_CHARTER } from '../../../data/officersSpaceData';

interface OfficerCharterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OfficerCharterModal: React.FC<OfficerCharterModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-2xl max-h-[90vh] rounded-3xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Top Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white tracking-wide uppercase">
                Officers Space Integrity Charter
              </h3>
              <p className="text-[11px] text-slate-300 font-medium">
                Mandatory Code of Dignified Conduct for India's Future Civil Servants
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

        {/* Scrollable Rules Content */}
        <div className="p-6 overflow-y-auto space-y-4">
          <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-900 font-medium leading-relaxed">
              <strong>Official Solemnity Notice:</strong> Officers Space is reserved exclusively for serious UPSC CSE aspirants preparing for top constitutional positions. Every member is expected to exhibit gentle, dignified, and intellectually rigorous behavior at all times.
            </p>
          </div>

          <div className="space-y-3">
            {OFFICER_INTEGRITY_CHARTER.map((item) => (
              <div
                key={item.number}
                className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/80 hover:bg-white hover:border-slate-300 transition-all shadow-xs"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[11px] font-black text-amber-600 bg-amber-100/70 px-2 py-0.5 rounded-md font-mono">
                    RULE {item.number}
                  </span>
                  <h4 className="text-xs font-bold text-slate-900">{item.title}</h4>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed font-medium pl-1">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-slate-900 text-white">
            <h5 className="text-xs font-bold text-amber-400 flex items-center gap-1.5 mb-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Sanction Escalation Matrix:</span>
            </h5>
            <p className="text-[11px] text-slate-300 leading-relaxed font-medium">
              • <strong>1st Tier (10 Community Reports):</strong> Instant automated suspension pending board review.<br />
              • <strong>2nd Tier (Validated Infraction):</strong> 3-month or 6-month space exclusion.<br />
              • <strong>3rd Tier (Severe Misconduct):</strong> Permanent lifetime ban from Notutorr platform.<br />
              • <strong>Frivolous Reporting:</strong> Intentionally reporting benign posts results in Disciplinary Notices. Accumulation of 5 notices places the reporter under review.
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500 font-medium">
            I pledge to uphold the dignity of India's civil services.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-sm active:scale-95"
          >
            I Acknowledge & Agree
          </button>
        </div>
      </div>
    </div>
  );
};
