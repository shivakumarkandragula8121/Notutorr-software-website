import React, { useState, useEffect } from 'react';
import {
  X,
  Shield,
  FileText,
  ShieldCheck,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  RotateCcw,
  CheckCircle2,
  Save,
  AlertTriangle,
} from 'lucide-react';
import {
  legalDocsService,
  DEFAULT_LEGAL_DOCS,
} from '../../services/legalDocsService';
import { LegalDocsConfig, LegalDocument, LegalSection } from '../../types/legalDocs';

interface AdminLegalDocsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const AdminLegalDocsModal: React.FC<AdminLegalDocsModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<'terms' | 'privacy'>('terms');
  const [config, setConfig] = useState<LegalDocsConfig>(() => legalDocsService.getLegalDocs());
  const [isSavedToast, setIsSavedToast] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setConfig(legalDocsService.getLegalDocs());
      setIsSavedToast(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentDoc: LegalDocument = activeTab === 'terms' ? config.terms : config.privacy;

  // --- Handlers for Document Properties ---
  const handleUpdateDocProp = (key: keyof Omit<LegalDocument, 'sections'>, value: string) => {
    setConfig((prev) => ({
      ...prev,
      [activeTab]: {
        ...prev[activeTab],
        [key]: value,
      },
    }));
  };

  // --- Handlers for Sections ---
  const handleAddSection = () => {
    const nextNum = currentDoc.sections.length + 1;
    const newSection: LegalSection = {
      id: `${activeTab}-${Date.now()}`,
      title: `${nextNum}. New Section Title`,
      content: 'Enter the legal terms or privacy clause content here...',
    };

    setConfig((prev) => ({
      ...prev,
      [activeTab]: {
        ...prev[activeTab],
        sections: [...prev[activeTab].sections, newSection],
      },
    }));
  };

  const handleUpdateSection = (sectionId: string, field: 'title' | 'content', value: string) => {
    setConfig((prev) => ({
      ...prev,
      [activeTab]: {
        ...prev[activeTab],
        sections: prev[activeTab].sections.map((s) =>
          s.id === sectionId ? { ...s, [field]: value } : s
        ),
      },
    }));
  };

  const handleDeleteSection = (sectionId: string) => {
    setConfig((prev) => ({
      ...prev,
      [activeTab]: {
        ...prev[activeTab],
        sections: prev[activeTab].sections.filter((s) => s.id !== sectionId),
      },
    }));
  };

  const handleMoveSection = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= currentDoc.sections.length) return;

    const newSections = [...currentDoc.sections];
    const temp = newSections[index];
    newSections[index] = newSections[targetIdx];
    newSections[targetIdx] = temp;

    setConfig((prev) => ({
      ...prev,
      [activeTab]: {
        ...prev[activeTab],
        sections: newSections,
      },
    }));
  };

  const handleResetDefaults = () => {
    if (window.confirm('Reset legal documents to academy default policies?')) {
      const reset = legalDocsService.resetToDefaults();
      setConfig(reset);
    }
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    legalDocsService.saveLegalDocs(config);
    setIsSavedToast(true);
    if (onSuccess) onSuccess();
    setTimeout(() => {
      onClose();
    }, 800);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-3xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] my-6 animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600/30 border border-blue-400/30 flex items-center justify-center text-blue-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-white tracking-tight">
                  Notutorr Admin Panel · Legal Policies &amp; Compliance Manager
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Admin Control
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Update Terms &amp; Conditions and Privacy Policy. All changes publish live to users.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Bar: Terms vs Privacy */}
        <div className="px-6 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between shrink-0 select-none">
          <div className="flex items-center bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
            <button
              type="button"
              onClick={() => setActiveTab('terms')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'terms'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Terms &amp; Conditions</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20">
                {config.terms.sections.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('privacy')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'privacy'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Privacy Policy</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20">
                {config.privacy.sections.length}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleResetDefaults}
            className="text-[11px] font-semibold text-slate-500 hover:text-rose-600 flex items-center gap-1 cursor-pointer transition-colors"
            title="Reset to default policies"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset to Academy Defaults</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handlePublish} className="p-6 overflow-y-auto space-y-5 flex-1 select-text">
          {isSavedToast && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Policy updates successfully published across Notutorr IAS!</span>
            </div>
          )}

          {/* Document Metadata (Version, Effective Date, Compliance) */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Version Tag
              </label>
              <input
                type="text"
                value={currentDoc.version}
                onChange={(e) => handleUpdateDocProp('version', e.target.value)}
                placeholder="e.g. Version 2.5"
                className="w-full h-8 px-2.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Effective / Last Updated Date
              </label>
              <input
                type="text"
                value={currentDoc.effectiveDate}
                onChange={(e) => handleUpdateDocProp('effectiveDate', e.target.value)}
                placeholder="e.g. November 2026"
                className="w-full h-8 px-2.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Compliance Notice
              </label>
              <input
                type="text"
                value={currentDoc.complianceNotice}
                onChange={(e) => handleUpdateDocProp('complianceNotice', e.target.value)}
                placeholder="e.g. Compliant with DPDP Act 2023"
                className="w-full h-8 px-2.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Policy Sections Manager */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  {activeTab === 'terms' ? 'Terms & Conditions Clauses' : 'Privacy Policy Clauses'}
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Drag, edit, add or reorder numbered clauses.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddSection}
                className="px-3 py-1.5 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Clause</span>
              </button>
            </div>

            {/* Section list */}
            <div className="space-y-3">
              {currentDoc.sections.map((section, idx) => (
                <div
                  key={section.id}
                  className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors shadow-2xs space-y-2 group"
                >
                  <div className="flex items-center justify-between gap-3">
                    <input
                      type="text"
                      value={section.title}
                      onChange={(e) => handleUpdateSection(section.id, 'title', e.target.value)}
                      placeholder="Clause heading..."
                      className="flex-1 text-xs font-bold text-slate-900 border border-slate-200 rounded-lg px-2.5 py-1 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMoveSection(idx, 'up')}
                        disabled={idx === 0}
                        className="w-6 h-6 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-20 flex items-center justify-center cursor-pointer"
                        title="Move Up"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveSection(idx, 'down')}
                        disabled={idx === currentDoc.sections.length - 1}
                        className="w-6 h-6 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-20 flex items-center justify-center cursor-pointer"
                        title="Move Down"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSection(section.id)}
                        className="w-6 h-6 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                        title="Delete Clause"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <textarea
                    rows={3}
                    value={section.content}
                    onChange={(e) => handleUpdateSection(section.id, 'content', e.target.value)}
                    placeholder="Enter the full legal language for this clause..."
                    className="w-full text-xs text-slate-700 leading-relaxed border border-slate-200 rounded-lg p-2.5 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Footer Controls */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">
              Published across platform without requiring app restart.
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Publish Updates</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
