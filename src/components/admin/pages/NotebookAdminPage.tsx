import React, { useState } from 'react';

export const NotebookAdminPage: React.FC = () => {
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  const [templates, setTemplates] = useState([
    {
      id: 'tmpl-1',
      title: 'UPSC Mains GS Standard 15-Marker Answer Framework',
      category: 'Mains Answer Writing',
      description: 'Introduction (Constitutional / Contextual definition) -> Body (Dimensions: Political, Economic, Social, Environmental) -> Way Forward -> Conclusion.',
      active: true,
    },
    {
      id: 'tmpl-2',
      title: 'Ethics GS-4 Case Study 7-Step Resolution Model',
      category: 'Ethics & Integrity',
      description: 'Facts of Case -> Stakeholders Involved -> Ethical Dilemmas -> Available Options with Pros & Cons -> Justified Course of Action -> Long-term Institutional Safeguards.',
      active: true,
    },
    {
      id: 'tmpl-3',
      title: 'Current Affairs Issue-360 Dossier Template',
      category: 'Current Affairs',
      description: 'Historical Background -> Constitutional / Legal Provisions -> Current Trigger / Judgments -> International Comparisons -> Critical Arguments -> Committee Recommendations.',
      active: true,
    },
  ]);

  const [newTemplate, setNewTemplate] = useState({
    title: '',
    category: 'Mains Answer Writing',
    description: '',
  });

  const handleAddTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTemplate.title) return;
    setTemplates((prev) => [
      ...prev,
      {
        id: `tmpl-${Date.now()}`,
        ...newTemplate,
        active: true,
      },
    ]);
    setNewTemplate({ title: '', category: 'Mains Answer Writing', description: '' });
    setSaveStatus('New official notebook template added to student gallery!');
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const handleToggleTemplate = (id: string) => {
    setTemplates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, active: !t.active } : t))
    );
  };

  const handleDeleteTemplate = (id: string) => {
    if (confirm('Delete this official template?')) {
      setTemplates((prev) => prev.filter((t) => t.id !== id));
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="border-b border-[#EAEAEA] pb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[11px] font-semibold bg-[#0A2540] text-white rounded">
              OPEN CANVAS NOTEBOOK MANAGEMENT
            </span>
            <span className="text-[12px] text-[#6B7280]">Official Templates & Storage Quotas</span>
          </div>
          <h2 className="text-2xl font-bold text-[#0A2540] tracking-tight">Notebook & Document Workspace Controls</h2>
          <p className="text-[13px] text-[#6B7280] mt-1">
            Distribute official academic templates, configure import formats, and review privacy architecture.
          </p>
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

      {/* Privacy Notice Banner */}
      <div className="bg-amber-50/60 border border-amber-200/80 rounded-xl p-5 flex items-start gap-4">
        <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0 text-amber-800 mt-0.5">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <div className="space-y-1">
          <h4 className="text-[14px] font-bold text-amber-900">Student Privacy Boundary Architecture</h4>
          <p className="text-[13px] text-amber-800/90 leading-relaxed">
            Per Notutorr core security policy, individual student notebook documents, drafts, folder hierarchies, and private study notes are client-encrypted.
            Admin accounts cannot inspect or tamper with private student drafts. Admin controls are strictly focused on publishing official curriculum templates and storage rules.
          </p>
        </div>
      </div>

      {/* Official Templates Manager */}
      <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 shadow-xs space-y-6">
        <div className="border-b border-[#F0F0F0] pb-3 flex items-center justify-between">
          <div>
            <h3 className="text-[15px] font-semibold text-[#0A2540]">Academy Official Writing Templates</h3>
            <p className="text-[12px] text-[#6B7280]">
              These templates are provided directly in the student's notebook "Insert Template" palette.
            </p>
          </div>
          <span className="text-[11px] font-semibold text-[#0052CC] bg-[#EBF3FF] px-2.5 py-1 rounded">
            {templates.length} Published Templates
          </span>
        </div>

        {/* Existing Templates */}
        <div className="space-y-3">
          {templates.map((tmpl) => (
            <div
              key={tmpl.id}
              className={`p-4 rounded-xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                tmpl.active ? 'border-[#EAEAEA] bg-white' : 'border-dashed border-[#D1D5DB] bg-slate-50 opacity-60'
              }`}
            >
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-blue-100 text-[#0052CC] rounded">
                    {tmpl.category}
                  </span>
                  <h4 className="text-[13px] font-bold text-[#0A2540]">{tmpl.title}</h4>
                </div>
                <p className="text-[12px] text-[#4B5563] font-mono leading-relaxed bg-[#F8FAFC] p-2 rounded border border-[#EDF2F7]">
                  {tmpl.description}
                </p>
              </div>

              <div className="flex items-center gap-2 self-end md:self-center">
                <button
                  type="button"
                  onClick={() => handleToggleTemplate(tmpl.id)}
                  className={`px-3 py-1.5 text-[12px] font-medium rounded-lg border transition-all ${
                    tmpl.active
                      ? 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                  }`}
                >
                  {tmpl.active ? 'Disable' : 'Enable'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteTemplate(tmpl.id)}
                  className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add Template Form */}
        <form onSubmit={handleAddTemplate} className="border-t border-[#F0F0F0] pt-5 space-y-4">
          <h4 className="text-[13px] font-semibold text-[#0A2540]">Add New Academic Template</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-[11px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1">
                Template Title
              </label>
              <input
                type="text"
                required
                value={newTemplate.title}
                onChange={(e) => setNewTemplate({ ...newTemplate, title: e.target.value })}
                placeholder="e.g. UPSC Mains Essay 4-Quadrant Framework"
                className="w-full px-3 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white font-medium"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={newTemplate.category}
                onChange={(e) => setNewTemplate({ ...newTemplate, category: e.target.value })}
                className="w-full px-3 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white"
              >
                <option value="Mains Answer Writing">Mains Answer Writing</option>
                <option value="Ethics & Integrity">Ethics & Integrity</option>
                <option value="Current Affairs">Current Affairs</option>
                <option value="Optional Subject">Optional Subject</option>
                <option value="Essay Writing">Essay Writing</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <label className="block text-[11px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1">
                Framework Guidance / Outline
              </label>
              <textarea
                rows={3}
                required
                value={newTemplate.description}
                onChange={(e) => setNewTemplate({ ...newTemplate, description: e.target.value })}
                placeholder="Outline headings, sub-headings, key markers, and step-by-step layout..."
                className="w-full px-3 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 bg-[#0052CC] hover:bg-[#0747A6] text-white text-[13px] font-medium rounded-lg shadow-sm transition-all"
            >
              Add Template to Student Workspace
            </button>
          </div>
        </form>
      </div>

      {/* Storage & Import Config */}
      <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 shadow-xs space-y-4">
        <h3 className="text-[15px] font-semibold text-[#0A2540]">Storage Quotas & Supported Import Types</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <span className="text-[11px] font-semibold text-slate-500 uppercase">Free Plan Quota</span>
            <div className="text-[16px] font-bold text-[#0A2540] mt-1">50 MB</div>
            <span className="text-[11px] text-slate-500">Local Cache Storage</span>
          </div>
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <span className="text-[11px] font-semibold text-slate-500 uppercase">Basic Plan Quota</span>
            <div className="text-[16px] font-bold text-[#0A2540] mt-1">500 MB</div>
            <span className="text-[11px] text-slate-500">Cloud Synced Notes</span>
          </div>
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <span className="text-[11px] font-semibold text-slate-500 uppercase">Pro Plan Quota</span>
            <div className="text-[16px] font-bold text-[#0A2540] mt-1">2 GB</div>
            <span className="text-[11px] text-slate-500">DOCX & PDF Imports</span>
          </div>
          <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-lg">
            <span className="text-[11px] font-semibold text-[#0052CC] uppercase">Premium Tier</span>
            <div className="text-[16px] font-bold text-[#0A2540] mt-1">Unlimited</div>
            <span className="text-[11px] text-[#0052CC]">Full Canvas & OCR Archives</span>
          </div>
        </div>
      </div>
    </div>
  );
};
