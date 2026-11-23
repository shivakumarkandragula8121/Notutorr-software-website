import React, { useState, useEffect } from 'react';
import { X, FileText, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { legalDocsService, LEGAL_DOCS_UPDATED_EVENT } from '../../services/legalDocsService';
import { LegalDocsConfig } from '../../types/legalDocs';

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
  const [legalData, setLegalData] = useState<LegalDocsConfig>(() => legalDocsService.getLegalDocs());

  // Keep defaultTab in sync when opened
  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab, isOpen]);

  // Subscribe to live admin panel updates
  useEffect(() => {
    const handleUpdate = () => {
      setLegalData(legalDocsService.getLegalDocs());
    };

    window.addEventListener(LEGAL_DOCS_UPDATED_EVENT, handleUpdate);
    return () => window.removeEventListener(LEGAL_DOCS_UPDATED_EVENT, handleUpdate);
  }, []);

  if (!isOpen) return null;

  const currentDoc = activeTab === 'terms' ? legalData.terms : legalData.privacy;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl border border-[#E8EAF0] shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-[#E8EAF0] flex items-center justify-between bg-[#FAFAFC] shrink-0">
          <div className="flex items-center gap-2.5">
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
                NOTUTORR IAS Academic Platform &amp; Aspirant Workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Tab Switcher */}
            <div className="flex items-center bg-[#EEF2F6] p-0.5 rounded-lg text-xs">
              <button
                type="button"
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
                type="button"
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
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer ml-1"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body (Dynamic Sections from Admin Panel) */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-[#334155] leading-relaxed select-text flex-1">
          <div className="pb-1 border-b border-slate-100 flex items-center justify-between text-[11px] text-[#94A3B8]">
            <span className="font-semibold uppercase tracking-wider">
              {currentDoc.effectiveDate}
            </span>
            <span className="font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
              {currentDoc.version}
            </span>
          </div>

          {currentDoc.sections.map((section) => (
            <div key={section.id} className="space-y-1.5">
              <h3 className="text-sm font-bold text-[#0F172A]">{section.title}</h3>
              <p className="whitespace-pre-line leading-relaxed text-[#334155]">
                {section.content}
              </p>
            </div>
          ))}
        </div>

        {/* Footer: DPDP Compliance notice & Close button (No admin button here) */}
        <div className="p-4 border-t border-[#E8EAF0] bg-[#FAFAFC] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] text-[#64748B] truncate mr-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">{currentDoc.complianceNotice}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-[#0F172A] hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};
