import React, { useState } from 'react';
import { X, FileText, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface LegalDocsModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'terms' | 'privacy';
}

export const LegalDocsModal: React.FC<LegalDocsModalProps> = ({
  isOpen,
  onClose,
  defaultTab = 'terms',
}) => {
  const [activeTab, setActiveTab] = useState<'terms' | 'privacy'>(defaultTab);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl border border-[#E8EAF0] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-[#E8EAF0] flex items-center justify-between bg-[#FAFAFC] shrink-0">
          <div className="flex items-center gap-2">
            {activeTab === 'terms' ? (
              <FileText className="w-5 h-5 text-[#2563EB]" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
            )}
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                {activeTab === 'terms' ? 'Terms & Conditions' : 'Privacy Policy'}
              </h2>
              <p className="text-xs text-[#64748B]">
                NOTUTORR IAS Academic Platform & Aspirant Workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Tab Switcher */}
            <div className="flex items-center bg-[#EEF2F6] p-0.5 rounded-lg text-xs">
              <button
                onClick={() => setActiveTab('terms')}
                className={`px-3 py-1 rounded-md font-medium transition-all cursor-pointer ${
                  activeTab === 'terms'
                    ? 'bg-white text-[#0F172A] shadow-2xs font-semibold'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                Terms
              </button>
              <button
                onClick={() => setActiveTab('privacy')}
                className={`px-3 py-1 rounded-md font-medium transition-all cursor-pointer ${
                  activeTab === 'privacy'
                    ? 'bg-white text-[#0F172A] shadow-2xs font-semibold'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                Privacy
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer ml-1"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-[#334155] leading-relaxed select-text flex-1">
          {activeTab === 'terms' ? (
            <>
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
                  Effective Date: January 2026 · Version 2.4
                </span>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  1. Acceptance of Academic Platform Terms
                </h3>
                <p>
                  By accessing or subscribing to NOTUTORR IAS (&quot;the Platform&quot;), you agree to abide
                  by these Terms &amp; Conditions. This workspace is provided exclusively for bona fide
                  candidates preparing for the Union Public Service Commission Civil Services Examination
                  (UPSC CSE) and State PSC examinations.
                </p>
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[#0F172A]">
                  2. Intellectual Property &amp; Study Materials
                </h3>
                <p>
                  All lecture series, test papers, model answers, synopses, and AI tutor models made available
                  on NOTUTORR IAS are the intellectual property of Notutorr Academy. Unauthorized redistribution,
                  piracy, recording, or commercial resale of proprietary test series and mentorship content is
                  strictly prohibited.
                </p>
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[#0F172A]">
                  3. Peer Conduct &amp; Group Discussions
                </h3>
                <p>
                  Aspirants must maintain the highest standards of civil discourse, mutual respect, and academic
                  integrity in Group Discussions, peer review forums, and answer evaluation threads. Zero
                  tolerance is enforced for harassment, spam, or promotional material.
                </p>
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[#0F172A]">
                  4. Subscriptions, Refunds &amp; Cancellations
                </h3>
                <p>
                  Subscription fees (Starter ₹49/mo, Essential ₹99/mo, Advanced ₹249/mo) are billed on a recurring
                  monthly cycle. You may cancel your subscription anytime via Account Settings without penalty.
                  A 7-day money-back guarantee applies to new subscription activations.
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
                  Last Updated: January 2026 · Strict Student Privacy Standard
                </span>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  1. Zero Data-Selling &amp; Strict Confidentiality
                </h3>
                <p>
                  NOTUTORR IAS does not sell, rent, or monetize your personal profile data, study schedules, or
                  exam analytics to third-party ad networks. We believe an aspirant&apos;s study sanctuary must
                  remain 100% private and distraction-free.
                </p>
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[#0F172A]">
                  2. Complete Privacy for Your Daily Journal &amp; Habits
                </h3>
                <p>
                  Your daily reflections, mental wellness logs, study habit completions, and private notebooks are
                  encrypted end-to-end. Notutorr faculty and mentors cannot access your private journal entries
                  unless you explicitly share an excerpt for mentorship advice.
                </p>
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[#0F172A]">
                  3. Test Series Performance &amp; AI Evaluation Data
                </h3>
                <p>
                  Test scores and mock answer evaluations are utilized solely to generate personalized weak-area
                  diagnostics and preparation suggestions. Anonymous benchmarking is aggregated across cohorts
                  to compute percentile ranks without exposing your identity.
                </p>
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[#0F172A]">
                  4. Data Portability &amp; Right to Erasure
                </h3>
                <p>
                  You retain full ownership of your notes, journal logs, and answer drafts. You may export your
                  entire workspace data at any time or request complete account deletion via Help Desk support.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#E8EAF0] bg-[#FAFAFC] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] text-[#64748B]">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Compliant with Indian Digital Personal Data Protection (DPDP) Act</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#0F172A] hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};
