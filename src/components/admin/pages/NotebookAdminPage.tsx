import React, { useState, useEffect } from 'react';
import {
  HardDrive,
  Sliders,
  Users,
  AlertTriangle,
  FileText,
  Save,
  CheckCircle2,
  Trash2,
  Lock,
  RefreshCw,
} from 'lucide-react';
import {
  NotebookPlanConfig,
  NotebookPlanFeatureFlags,
  notebookSystemService,
} from '../../../services/notebookSystemService';

type AdminSubTab = 'quotas' | 'usage' | 'errors' | 'templates';

const FEATURE_LABELS: { key: keyof NotebookPlanFeatureFlags; label: string }[] = [
  { key: 'notebookEnabled', label: 'Notebook Enabled' },
  { key: 'richTextFull', label: 'Full Rich-Text Editing' },
  { key: 'docxImport', label: 'Word (.docx) Import' },
  { key: 'pdfViewer', label: 'PDF Upload & Viewer' },
  { key: 'imageInsert', label: 'Image Insertion' },
  { key: 'templates', label: 'Note Templates' },
  { key: 'advancedTemplates', label: 'Advanced Templates' },
  { key: 'premiumTemplates', label: 'Premium Templates' },
  { key: 'advancedSearch', label: 'Advanced Search' },
  { key: 'aiAssistanceBasic', label: 'Limited AI Note Assistance' },
  { key: 'aiAssistanceAdvanced', label: 'Advanced AI Note Assistance' },
];

export const NotebookAdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminSubTab>('quotas');
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState<NotebookPlanConfig[]>([]);
  const [selectedTier, setSelectedTier] = useState<'Free' | 'Basic' | 'Pro' | 'Premium'>('Free');
  const [draftPlan, setDraftPlan] = useState<NotebookPlanConfig | null>(null);
  const [templates, setTemplates] = useState<any[]>([]);
  const [storageSummary, setStorageSummary] = useState<any>({});
  const [studentUsage, setStudentUsage] = useState<any[]>([]);
  const [recentErrors, setRecentErrors] = useState<any[]>([]);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  const [newTemplate, setNewTemplate] = useState({
    title: '',
    category: 'Mains Answer Writing',
    description: '',
  });

  const notify = (msg: string) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(null), 3200);
  };

  const loadOverview = async () => {
    setLoading(true);
    try {
      const data = await notebookSystemService.adminGetOverview();
      if (data) {
        setPlans(data.plans || []);
        setTemplates(data.templates || []);
        setStorageSummary(data.storageSummary || {});
        setStudentUsage(data.studentUsage || []);
        setRecentErrors(data.recentErrors || []);
        const match = (data.plans || []).find((p) => p.tier === selectedTier) || data.plans?.[0];
        if (match) setDraftPlan(match);
      }
    } catch {
      // ignore load failure
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleSelectTier = (tier: 'Free' | 'Basic' | 'Pro' | 'Premium') => {
    setSelectedTier(tier);
    const found = plans.find((p) => p.tier === tier);
    if (found) setDraftPlan(found);
  };

  const handleSavePlanQuotas = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftPlan) return;
    const updated = await notebookSystemService.adminUpdatePlan(draftPlan.tier, {
      maxFolders: draftPlan.max_folders,
      maxPages: draftPlan.max_pages,
      maxStorageBytes: draftPlan.max_storage_bytes,
      maxFiles: draftPlan.max_files,
      maxFileSizeBytes: draftPlan.max_file_size_bytes,
      maxVideoLinks: draftPlan.max_video_links,
      features: draftPlan.features_json,
    });
    setPlans(updated);
    const cur = updated.find((p) => p.tier === draftPlan.tier);
    if (cur) setDraftPlan(cur);
    notify(`${draftPlan.display_name} quotas updated immediately for all users.`);
  };

  const handleAddTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTemplate.title.trim()) return;
    await notebookSystemService.adminSaveTemplate({ ...newTemplate, isActive: true });
    setNewTemplate({ title: '', category: 'Mains Answer Writing', description: '' });
    notify('Official template saved.');
    loadOverview();
  };

  const handleToggleTemplate = async (t: any) => {
    await notebookSystemService.adminSaveTemplate({
      id: t.id,
      title: t.title,
      category: t.category,
      description: t.description,
      isActive: !(t.is_active ?? t.active),
    });
    loadOverview();
  };

  const handleDeleteTemplate = async (id: string) => {
    if (!window.confirm('Delete this official template?')) return;
    await notebookSystemService.adminDeleteTemplate(id);
    loadOverview();
  };

  const totalMb = (Number(storageSummary?.total_storage_bytes || 0) / (1024 * 1024)).toFixed(2);

  return (
    <div className="space-y-6 max-w-6xl text-[#F4F7FC]">
      {/* Header */}
      <div className="border-b border-[#1E2D42] pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-[#1677F8]/20 text-[#3294FF] border border-[#3294FF]/30 rounded-full">
              Notutorr Notebook Admin
            </span>
            <span className="text-xs text-[#778397]">Live Plan Quotas, Usage & Error Monitoring</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Notebook Management Console</h2>
          <p className="text-xs text-[#A6B1C2] mt-1">
            Configure plan quotas and feature toggles without redeploying, monitor storage consumption, and track upload/save errors.
          </p>
        </div>

        <button
          type="button"
          onClick={loadOverview}
          className="px-3.5 py-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-xs font-semibold text-[#A6B1C2] hover:text-white flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Metrics
        </button>
      </div>

      {saveToast && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{saveToast}</span>
        </div>
      )}

      {/* Privacy Guarantee Notice */}
      <div className="p-4 rounded-xl bg-[#141B26] border border-[#22324A] flex items-start gap-3">
        <div className="p-2 rounded-lg bg-[#1677F8]/15 text-[#3294FF] shrink-0">
          <Lock className="w-4 h-4" />
        </div>
        <div className="text-xs text-[#A6B1C2] leading-relaxed">
          <strong className="text-[#F4F7FC]">Student Privacy Boundary:</strong> Admin analytics report aggregate counts, storage bytes, and error diagnostics only. Individual student notes and private uploads remain isolated per user account.
        </div>
      </div>

      {/* Aggregate KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Active Workspaces', val: Number(storageSummary?.total_students || 0), sub: `${Number(storageSummary?.total_pages || 0)} notes created` },
          { label: 'Total Storage Used', val: `${totalMb} MB`, sub: `${Number(storageSummary?.total_files || 0)} files · ${Number(storageSummary?.total_links || 0)} links` },
          { label: 'Failed Uploads', val: Number(storageSummary?.total_failed_uploads || 0), sub: 'Validation or size rejections' },
          { label: 'Save Errors', val: Number(storageSummary?.total_save_errors || 0), sub: 'Backend save diagnostics' },
        ].map((kpi) => (
          <div key={kpi.label} className="p-4 rounded-xl bg-[#141B26] border border-[#22324A]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#778397]">{kpi.label}</div>
            <div className="text-xl font-bold text-[#F4F7FC] mt-1">{kpi.val}</div>
            <div className="text-[11px] text-[#A6B1C2] mt-0.5">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#1E2D42] pb-3 text-xs">
        {[
          { id: 'quotas' as AdminSubTab, label: 'Plan Quotas & Features', icon: Sliders },
          { id: 'usage' as AdminSubTab, label: `Student Usage (${studentUsage.length})`, icon: Users },
          { id: 'errors' as AdminSubTab, label: `Uploads & Save Errors (${recentErrors.length})`, icon: AlertTriangle },
          { id: 'templates' as AdminSubTab, label: `Official Templates (${templates.length})`, icon: FileText },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 rounded-xl font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#1677F8] text-white'
                  : 'bg-[#141B26] border border-[#22324A] text-[#A6B1C2] hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: PLAN QUOTAS & FEATURE TOGGLES */}
      {activeTab === 'quotas' && draftPlan && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {plans.map((p) => (
              <button
                key={p.tier}
                type="button"
                onClick={() => handleSelectTier(p.tier)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedTier === p.tier
                    ? 'bg-[#172235] border-[#3294FF] ring-1 ring-[#3294FF]/40'
                    : 'bg-[#141B26] border-[#22324A] hover:border-[#293A52]'
                }`}
              >
                <div className="text-xs font-bold text-[#F4F7FC]">{p.display_name}</div>
                <div className="text-[11px] text-[#3294FF] font-semibold mt-1">
                  {Math.round(p.max_storage_bytes / (1024 * 1024))} MB · {p.max_folders} folders
                </div>
                <div className="text-[10px] text-[#778397] mt-0.5">
                  {p.max_pages} pages · {p.max_files} files
                </div>
              </button>
            ))}
          </div>

          <form onSubmit={handleSavePlanQuotas} className="p-5 sm:p-6 rounded-2xl bg-[#141B26] border border-[#22324A] space-y-5 text-xs">
            <div className="flex items-center justify-between border-b border-[#1E2D42] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#F4F7FC]">Editing {draftPlan.display_name} ({draftPlan.tier})</h3>
                <p className="text-[11px] text-[#778397]">Saved limits take effect immediately across backend checks and student UI.</p>
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Save Quotas & Features
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold text-[#A6B1C2] mb-1">Max Folders</label>
                <input
                  type="number"
                  min={0}
                  value={draftPlan.max_folders}
                  onChange={(e) => setDraftPlan({ ...draftPlan, max_folders: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-[#F4F7FC] font-semibold outline-none focus:border-[#3294FF]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#A6B1C2] mb-1">Max Pages / Notes</label>
                <input
                  type="number"
                  min={0}
                  value={draftPlan.max_pages}
                  onChange={(e) => setDraftPlan({ ...draftPlan, max_pages: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-[#F4F7FC] font-semibold outline-none focus:border-[#3294FF]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#A6B1C2] mb-1">Total Storage Quota (MB)</label>
                <input
                  type="number"
                  min={1}
                  value={Math.round(draftPlan.max_storage_bytes / (1024 * 1024))}
                  onChange={(e) =>
                    setDraftPlan({ ...draftPlan, max_storage_bytes: Number(e.target.value) * 1024 * 1024 })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-[#F4F7FC] font-semibold outline-none focus:border-[#3294FF]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#A6B1C2] mb-1">Max Uploaded Files</label>
                <input
                  type="number"
                  min={0}
                  value={draftPlan.max_files}
                  onChange={(e) => setDraftPlan({ ...draftPlan, max_files: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-[#F4F7FC] font-semibold outline-none focus:border-[#3294FF]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#A6B1C2] mb-1">Max Single File Size (MB)</label>
                <input
                  type="number"
                  min={1}
                  value={Math.round(draftPlan.max_file_size_bytes / (1024 * 1024))}
                  onChange={(e) =>
                    setDraftPlan({ ...draftPlan, max_file_size_bytes: Number(e.target.value) * 1024 * 1024 })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-[#F4F7FC] font-semibold outline-none focus:border-[#3294FF]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#A6B1C2] mb-1">Max Saved Video Links</label>
                <input
                  type="number"
                  min={0}
                  value={draftPlan.max_video_links}
                  onChange={(e) => setDraftPlan({ ...draftPlan, max_video_links: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-[#F4F7FC] font-semibold outline-none focus:border-[#3294FF]"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-[#1E2D42] space-y-2.5">
              <div className="font-bold text-[#F4F7FC]">Feature Entitlement Toggles</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {FEATURE_LABELS.map((feat) => {
                  const enabled = Boolean(draftPlan.features_json?.[feat.key]);
                  return (
                    <label
                      key={feat.key}
                      className="p-2.5 rounded-xl bg-[#0B1320] border border-[#22324A] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="text-[#E2E8F0]">{feat.label}</span>
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={(e) =>
                          setDraftPlan({
                            ...draftPlan,
                            features_json: {
                              ...draftPlan.features_json,
                              [feat.key]: e.target.checked,
                            },
                          })
                        }
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          </form>
        </div>
      )}

      {/* TAB 2: STUDENT USAGE & STORAGE CONSUMPTION */}
      {activeTab === 'usage' && (
        <div className="rounded-2xl bg-[#141B26] border border-[#22324A] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#101319] border-b border-[#1E2D42] text-[10px] uppercase tracking-wider text-[#778397]">
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Plan</th>
                  <th className="py-3 px-4">Folders</th>
                  <th className="py-3 px-4">Notes</th>
                  <th className="py-3 px-4">Files</th>
                  <th className="py-3 px-4">Links</th>
                  <th className="py-3 px-4">Storage</th>
                  <th className="py-3 px-4">Errors</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2D42]">
                {studentUsage.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-[#778397]">
                      No student Notebook activity recorded yet.
                    </td>
                  </tr>
                ) : (
                  studentUsage.map((row) => (
                    <tr key={row.user_id} className="hover:bg-[#172235]/60">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#F4F7FC]">{row.student_name}</div>
                        <div className="text-[10px] text-[#778397]">{row.student_email || row.user_id}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-md bg-[#172235] border border-[#293A52] text-[10px] font-semibold text-[#3294FF]">
                          {row.plan_tier}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#A6B1C2]">{row.folders_count}</td>
                      <td className="py-3 px-4 text-[#A6B1C2]">{row.pages_count}</td>
                      <td className="py-3 px-4 text-[#A6B1C2]">{row.files_count}</td>
                      <td className="py-3 px-4 text-[#A6B1C2]">{row.links_count}</td>
                      <td className="py-3 px-4 font-semibold text-[#F4F7FC]">
                        <span className="inline-flex items-center gap-1">
                          <HardDrive className="w-3 h-3 text-[#3294FF]" />
                          {(Number(row.storage_used_bytes || 0) / (1024 * 1024)).toFixed(2)} MB
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#A6B1C2]">
                        {Number(row.failed_uploads_count || 0) + Number(row.save_errors_count || 0)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: FAILED UPLOADS & SAVING ERRORS */}
      {activeTab === 'errors' && (
        <div className="rounded-2xl bg-[#141B26] border border-[#22324A] divide-y divide-[#1E2D42] text-xs">
          {recentErrors.length === 0 ? (
            <div className="py-10 text-center text-[#778397]">No upload failures or saving errors logged.</div>
          ) : (
            recentErrors.map((err) => (
              <div key={err.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 text-[10px] font-bold uppercase">
                      {err.event_type}
                    </span>
                    <span className="font-semibold text-[#F4F7FC]">{err.student_name || err.user_id}</span>
                    {err.target_name && <span className="text-[#778397]">· {err.target_name}</span>}
                  </div>
                  <div className="text-[#A6B1C2]">{err.error_message}</div>
                </div>
                <span className="text-[11px] text-[#778397] shrink-0">
                  {new Date(err.created_at).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: OFFICIAL WRITING TEMPLATES */}
      {activeTab === 'templates' && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-[#141B26] border border-[#22324A] p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#F4F7FC]">Published Templates ({templates.length})</h3>
            {templates.map((tmpl) => {
              const isActive = tmpl.is_active ?? tmpl.active;
              return (
                <div
                  key={tmpl.id}
                  className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                    isActive ? 'bg-[#0B1320] border-[#22324A]' : 'bg-[#080C13] border-dashed border-[#293A52] opacity-60'
                  }`}
                >
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#1677F8]/20 text-[#3294FF] text-[10px] font-semibold">
                        {tmpl.category}
                      </span>
                      <span className="font-bold text-[#F4F7FC] truncate">{tmpl.title}</span>
                    </div>
                    <p className="text-[#A6B1C2] text-[11px]">{tmpl.description}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleTemplate(tmpl)}
                      className="px-3 py-1.5 rounded-lg bg-[#172235] border border-[#293A52] text-[#A6B1C2] hover:text-white cursor-pointer"
                    >
                      {isActive ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTemplate(tmpl.id)}
                      className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleAddTemplate} className="rounded-2xl bg-[#141B26] border border-[#22324A] p-5 space-y-3 text-xs">
            <h4 className="text-sm font-bold text-[#F4F7FC]">Add Official Study Template</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={newTemplate.title}
                onChange={(e) => setNewTemplate({ ...newTemplate, title: e.target.value })}
                placeholder="Template Title (e.g. Mains GS Answer 3-Part Structure)"
                className="md:col-span-2 px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-[#F4F7FC] outline-none focus:border-[#3294FF]"
              />
              <select
                value={newTemplate.category}
                onChange={(e) => setNewTemplate({ ...newTemplate, category: e.target.value })}
                className="px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-[#F4F7FC] outline-none"
              >
                <option value="Mains Answer Writing">Mains Answer Writing</option>
                <option value="Ethics & Integrity">Ethics & Integrity</option>
                <option value="Current Affairs">Current Affairs</option>
                <option value="Optional Subject">Optional Subject</option>
                <option value="Essay Writing">Essay Writing</option>
              </select>
              <textarea
                rows={3}
                required
                value={newTemplate.description}
                onChange={(e) => setNewTemplate({ ...newTemplate, description: e.target.value })}
                placeholder="Outline headings, markers, and structure..."
                className="md:col-span-3 px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-[#F4F7FC] outline-none focus:border-[#3294FF]"
              />
            </div>
            <div className="flex justify-end">
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white font-semibold cursor-pointer">
                Publish Template
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
