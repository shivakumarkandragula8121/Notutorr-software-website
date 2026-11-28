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
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-2xl bg-[#172235] rounded-[16px] border border-[#293A52] shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150 text-[#F4F7FC]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-[#293A52] flex items-center justify-between bg-[#141B26] shrink-0">
          <div className="flex items-center gap-2.5">
            {activeTab === 'terms' ? (
              <FileText className="w-5 h-5 text-[#3294FF]" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-[#00C4D0]" />
            )}
            <div>
              <h2 className="text-base font-bold text-[#F4F7FC]">
                {activeTab === 'terms' ? 'Terms & Conditions' : 'Privacy Policy'}
              </h2>
              <p className="text-xs text-[#A6B1C2]">
                NOTUTORR IAS Academic Platform &amp; Aspirant Workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Tab Switcher */}
            <div className="flex items-center bg-[#172235] border border-[#293A52] p-0.5 rounded-[8px] text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('terms')}
                className={`px-3 py-1 rounded-[6px] font-medium transition-all cursor-pointer ${
                  activeTab === 'terms'
                    ? 'bg-[#1677F8] text-white font-semibold shadow-xs'
                    : 'text-[#A6B1C2] hover:text-[#F4F7FC]'
                }`}
              >
                Terms
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('privacy')}
                className={`px-3 py-1 rounded-[6px] font-medium transition-all cursor-pointer ${
                  activeTab === 'privacy'
                    ? 'bg-[#1677F8] text-white font-semibold shadow-xs'
                    : 'text-[#A6B1C2] hover:text-[#F4F7FC]'
                }`}
              >
                Privacy
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#778397] hover:text-[#F4F7FC] hover:bg-[#1B293D] transition-colors cursor-pointer ml-1"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body (Dynamic Sections from Admin Panel) */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-[#A6B1C2] leading-relaxed select-text flex-1 bg-[#172235]">
          <div className="pb-1 border-b border-[#293A52] flex items-center justify-between text-[11px] text-[#778397]">
            <span className="font-semibold uppercase tracking-wider">
              {currentDoc.effectiveDate}
            </span>
            <span className="font-bold text-[#3294FF] bg-[#141B26] border border-[#293A52] px-2 py-0.5 rounded-full">
              {currentDoc.version}
            </span>
          </div>

          {currentDoc.sections.map((section) => (
            <div key={section.id} className="space-y-1.5">
              <h3 className="text-sm font-bold text-[#F4F7FC]">{section.title}</h3>
              <p className="whitespace-pre-line leading-relaxed text-[#A6B1C2]">
                {section.content}
              </p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#293A52] bg-[#141B26] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] text-[#A6B1C2] truncate mr-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#00C4D0] shrink-0" />
            <span className="truncate">{currentDoc.complianceNotice}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-[#1677F8] hover:bg-[#3294FF] text-white rounded-[8px] text-xs font-semibold transition-all cursor-pointer shrink-0 shadow-sm"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};
