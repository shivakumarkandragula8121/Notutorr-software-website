import React, { useState, useEffect } from 'react';
import { legalDocsService, LEGAL_DOCS_UPDATED_EVENT } from '../../../services/legalDocsService';
import { LegalDocsConfig, LegalSection } from '../../../types/legalDocs';

export const LegalAdminPage: React.FC = () => {
  const [legalDocs, setLegalDocs] = useState<LegalDocsConfig>(() => legalDocsService.getLegalDocs());
  const [activeTab, setActiveTab] = useState<'terms' | 'privacy'>('terms');
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  useEffect(() => {
    const handleUpdate = () => {
      setLegalDocs(legalDocsService.getLegalDocs());
    };
    window.addEventListener(LEGAL_DOCS_UPDATED_EVENT, handleUpdate);
    return () => window.removeEventListener(LEGAL_DOCS_UPDATED_EVENT, handleUpdate);
  }, []);

  const doc = activeTab === 'terms' ? legalDocs.terms : legalDocs.privacy;

  const handleUpdateMeta = (field: 'version' | 'effectiveDate' | 'complianceNotice', value: string) => {
    setLegalDocs((prev) => ({
      ...prev,
      [activeTab]: {
        ...prev[activeTab],
        [field]: value,
      },
    }));
  };

  const handleSectionChange = (index: number, field: 'title' | 'content', value: string) => {
    setLegalDocs((prev) => {
      const currentDoc = prev[activeTab];
      const newSections = [...currentDoc.sections];
      newSections[index] = {
        ...newSections[index],
        [field]: value,
      };
      return {
        ...prev,
        [activeTab]: {
          ...currentDoc,
          sections: newSections,
        },
      };
    });
  };

  const handleAddSection = () => {
    const newSection: LegalSection = {
      id: `${activeTab}-${Date.now()}`,
      title: `${doc.sections.length + 1}. New Clause / Provision`,
      content: 'Enter the legal terms, conditions, or data governance policy text here...',
    };
    setLegalDocs((prev) => ({
      ...prev,
      [activeTab]: {
        ...prev[activeTab],
        sections: [...prev[activeTab].sections, newSection],
      },
    }));
  };

  const handleDeleteSection = (index: number) => {
    if (confirm('Are you sure you want to delete this legal section?')) {
      setLegalDocs((prev) => {
        const currentDoc = prev[activeTab];
        const newSections = currentDoc.sections.filter((_, i) => i !== index);
        return {
          ...prev,
          [activeTab]: {
            ...currentDoc,
            sections: newSections,
          },
        };
      });
    }
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    legalDocsService.saveLegalDocs(legalDocs);
    setSaveStatus(
      `Successfully published ${activeTab === 'terms' ? 'Terms & Conditions' : 'Privacy Policy'} live to the platform!`
    );
    setTimeout(() => setSaveStatus(null), 3500);
  };

  const handleResetDefaults = () => {
    if (confirm('Reset legal documents to default Indian DPDP Act compliant templates?')) {
      legalDocsService.resetToDefaults();
      setLegalDocs(legalDocsService.getLegalDocs());
      setSaveStatus('Reset to standard legal templates.');
      setTimeout(() => setSaveStatus(null), 3000);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="border-b border-[#EAEAEA] pb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[11px] font-semibold bg-[#0A2540] text-white rounded">
              GOVERNANCE & COMPLIANCE
            </span>
            <span className="text-[12px] text-[#6B7280]">DPDP Act 2023 · IT Act 2000</span>
          </div>
          <h2 className="text-2xl font-bold text-[#0A2540] tracking-tight">Legal Policies & Compliance Editor</h2>
          <p className="text-[13px] text-[#6B7280] mt-1">
            Update Terms & Conditions and Privacy Policy. Student interface reflects these edits live without exposing admin controls.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3.5 py-2 text-[12px] font-medium text-[#6B7280] hover:text-[#1E293B] hover:bg-slate-100 rounded-lg transition-all"
          >
            Reset to Defaults
          </button>
          <button
            type="button"
            onClick={() => handleSave()}
            className="inline-flex items-center gap-2 px-5 py-2 bg-[#0052CC] hover:bg-[#0747A6] text-white text-[13px] font-medium rounded-lg shadow-sm transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Publish Updates Live
          </button>
        </div>
      </div>

      {saveStatus && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-[13px] flex items-center gap-2">
          <svg className="w-4 h-4 text-emerald-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span>{saveStatus}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-[#EAEAEA] gap-8">
        <button
          onClick={() => setActiveTab('terms')}
          className={`pb-3 text-[14px] font-semibold transition-all relative ${
            activeTab === 'terms' ? 'text-[#0052CC]' : 'text-[#6B7280] hover:text-[#1E293B]'
          }`}
        >
          Terms & Conditions
          {activeTab === 'terms' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0052CC] rounded-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('privacy')}
          className={`pb-3 text-[14px] font-semibold transition-all relative ${
            activeTab === 'privacy' ? 'text-[#0052CC]' : 'text-[#6B7280] hover:text-[#1E293B]'
          }`}
        >
          Privacy Policy & DPDP
          {activeTab === 'privacy' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0052CC] rounded-full" />
          )}
        </button>
      </div>

      {/* Meta Box */}
      <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 shadow-xs space-y-4">
        <h3 className="text-[15px] font-semibold text-[#0A2540]">
          {activeTab === 'terms' ? 'Terms & Conditions Metadata' : 'Privacy Policy Metadata'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-[11px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
              Version Identifier
            </label>
            <input
              type="text"
              value={doc.version}
              onChange={(e) => handleUpdateMeta('version', e.target.value)}
              className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white font-mono"
              placeholder="e.g. Version 2.5"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
              Effective Date / Note
            </label>
            <input
              type="text"
              value={doc.effectiveDate}
              onChange={(e) => handleUpdateMeta('effectiveDate', e.target.value)}
              className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white"
              placeholder="e.g. February 2026"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
              Statutory Compliance Notice
            </label>
            <input
              type="text"
              value={doc.complianceNotice}
              onChange={(e) => handleUpdateMeta('complianceNotice', e.target.value)}
              className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white text-[12px]"
              placeholder="e.g. Compliant with DPDP Act 2023"
            />
          </div>
        </div>
      </div>

      {/* Sections List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[15px] font-semibold text-[#0A2540]">
            Legal Clauses ({doc.sections.length} Active Articles)
          </h3>
          <button
            type="button"
            onClick={handleAddSection}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#0052CC] bg-[#EBF3FF] hover:bg-[#DEEBFF] rounded-lg transition-all"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add New Clause
          </button>
        </div>

        {doc.sections.map((section, idx) => (
          <div key={section.id || idx} className="bg-white rounded-xl border border-[#EAEAEA] p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <label className="block text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider mb-1">
                  Article / Clause Heading
                </label>
                <input
                  type="text"
                  value={section.title}
                  onChange={(e) => handleSectionChange(idx, 'title', e.target.value)}
                  className="w-full px-3 py-1.5 text-[14px] font-semibold text-[#0A2540] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white"
                />
              </div>

              <button
                type="button"
                onClick={() => handleDeleteSection(idx)}
                className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-all self-end"
                title="Delete this section"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider mb-1">
                Full Legal Text / Terms
              </label>
              <textarea
                rows={4}
                value={section.content}
                onChange={(e) => handleSectionChange(idx, 'content', e.target.value)}
                className="w-full px-3 py-2 text-[13px] text-[#374151] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white leading-relaxed"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end pt-4">
        <button
          type="button"
          onClick={() => handleSave()}
          className="px-6 py-2.5 bg-[#0052CC] hover:bg-[#0747A6] text-white text-[13px] font-medium rounded-lg shadow-sm transition-all"
        >
          Publish All Legal Policies
        </button>
      </div>
    </div>
  );
};
