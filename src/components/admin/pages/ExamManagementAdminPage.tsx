import React, { useCallback, useEffect, useState } from 'react';
import {
  Archive,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Edit3,
  Globe,
  GraduationCap,
  Landmark,
  Plus,
  RotateCcw,
  ShieldAlert,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  ExamIconKey,
  ManagedExam,
  examCatalogAdminApi,
} from '../../../services/examCatalogService';
import { triggerAdminSaveToast } from '../../../services/adminService';

const ICON_OPTIONS: Array<{
  key: ExamIconKey;
  label: string;
  Icon: React.FC<{ className?: string }>;
}> = [
  { key: 'graduation-cap', label: 'Graduation Cap', Icon: GraduationCap },
  { key: 'landmark', label: 'National / Institution', Icon: Landmark },
  { key: 'compass', label: 'State / Regional', Icon: Compass },
  { key: 'award', label: 'Merit / Civil Service', Icon: Award },
  { key: 'globe', label: 'All India / Global', Icon: Globe },
  { key: 'book-open', label: 'Academic Track', Icon: BookOpen },
];

const renderExamIcon = (key: ExamIconKey, isEnabled: boolean) => {
  const matched = ICON_OPTIONS.find((item) => item.key === key) || ICON_OPTIONS[0];
  const IconComp = matched.Icon;
  return (
    <IconComp
      className={`w-5 h-5 ${isEnabled ? 'text-[#3294FF]' : 'text-[#778397]'}`}
    />
  );
};

interface ExamFormState {
  name: string;
  code: string;
  description: string;
  shortLabel: string;
  stateName: string;
  icon: ExamIconKey;
  supportsOptional: boolean;
  isEnabled: boolean;
}

const EMPTY_FORM: ExamFormState = {
  name: '',
  code: '',
  description: '',
  shortLabel: '',
  stateName: 'India',
  icon: 'graduation-cap',
  supportsOptional: false,
  isEnabled: true,
};

export const ExamManagementAdminPage: React.FC = () => {
  const [exams, setExams] = useState<ManagedExam[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'success' | 'info' | 'error';
    message: string;
  } | null>(null);
  const [filterTab, setFilterTab] = useState<'active-list' | 'on' | 'off' | 'archived'>('active-list');
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Add / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<ManagedExam | null>(null);
  const [form, setForm] = useState<ExamFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [savingForm, setSavingForm] = useState(false);

  // Delete / Archive confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState<ManagedExam | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadExams = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const list = await examCatalogAdminApi.listAll();
      setExams(list);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to load examination records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExams();
  }, [loadExams]);

  const showFeedback = (type: 'success' | 'info' | 'error', message: string) => {
    setFeedbackBanner({ type, message });
    window.setTimeout(() => {
      setFeedbackBanner((cur) => (cur?.message === message ? null : cur));
    }, 5500);
  };

  const openAddModal = () => {
    setEditingExam(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (exam: ManagedExam) => {
    setEditingExam(exam);
    setForm({
      name: exam.name,
      code: exam.code,
      description: exam.description,
      shortLabel: exam.shortLabel,
      stateName: exam.stateName,
      icon: exam.icon,
      supportsOptional: exam.supportsOptional,
      isEnabled: exam.isEnabled,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const cleanName = form.name.trim();
    const cleanCode = form.code.trim().toUpperCase().replace(/\s+/g, '');

    if (!cleanName) {
      setFormError('Examination Name is required.');
      return;
    }
    if (!cleanCode || !/^[A-Z0-9_-]{2,24}$/.test(cleanCode)) {
      setFormError('Examination Code must be 2–24 letters or numbers (no spaces).');
      return;
    }

    setSavingForm(true);
    triggerAdminSaveToast('saving', editingExam ? 'Updating examination...' : 'Creating examination...');
    try {
      if (editingExam) {
        const res = await examCatalogAdminApi.update(editingExam.id, {
          ...form,
          name: cleanName,
          code: cleanCode,
        });
        triggerAdminSaveToast('saved', res.message);
        showFeedback('success', res.message);
      } else {
        const res = await examCatalogAdminApi.create({
          ...form,
          name: cleanName,
          code: cleanCode,
        });
        triggerAdminSaveToast('saved', res.message);
        showFeedback('success', res.message);
      }
      setModalOpen(false);
      await loadExams();
    } catch (err: any) {
      const msg = err?.message || 'Failed to save examination.';
      setFormError(msg);
      triggerAdminSaveToast('error', msg);
    } finally {
      setSavingForm(false);
    }
  };

  const handleToggleStatus = async (exam: ManagedExam) => {
    const nextEnabled = !exam.isEnabled;
    setTogglingId(exam.id);
    triggerAdminSaveToast('saving', `${exam.code}: switching ${nextEnabled ? 'ON' : 'OFF'}...`);
    try {
      const res = await examCatalogAdminApi.setStatus(exam.id, nextEnabled);
      setExams((prev) =>
        prev.map((item) => (item.id === exam.id ? { ...item, ...res.exam } : item))
      );
      const statusDetail = nextEnabled
        ? `${exam.code} is now ON — visible in Registration, Login Selection & Study Switcher.`
        : `${exam.code} is now OFF — removed from new student selections while keeping existing student records intact.`;
      triggerAdminSaveToast('saved', `${exam.code} turned ${nextEnabled ? 'ON' : 'OFF'}`);
      showFeedback('success', statusDetail);
    } catch (err: any) {
      const msg = err?.message || `Failed to update ${exam.code} status.`;
      triggerAdminSaveToast('error', msg);
      showFeedback('error', msg);
    } finally {
      setTogglingId(null);
    }
  };

  const handleRestore = async (exam: ManagedExam) => {
    setTogglingId(exam.id);
    try {
      const res = await examCatalogAdminApi.restore(exam.id);
      triggerAdminSaveToast('saved', res.message);
      showFeedback('success', res.message);
      await loadExams();
    } catch (err: any) {
      showFeedback('error', err?.message || 'Failed to restore examination.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDeleteOrArchive = async (mode: 'archive' | 'permanent') => {
    if (!deleteTarget) return;
    setDeleting(true);
    triggerAdminSaveToast(
      'saving',
      mode === 'archive' ? `Archiving ${deleteTarget.code}...` : `Deleting ${deleteTarget.code}...`
    );
    try {
      const res = await examCatalogAdminApi.deleteOrArchive(deleteTarget.id, mode);
      triggerAdminSaveToast(
        'saved',
        res.action === 'archived' ? `${deleteTarget.code} archived safely` : `${deleteTarget.code} deleted`
      );
      showFeedback('success', res.message);
      setDeleteTarget(null);
      await loadExams();
    } catch (err: any) {
      const msg = err?.message || 'Unable to process deletion.';
      triggerAdminSaveToast('error', msg);
      showFeedback('error', msg);
    } finally {
      setDeleting(false);
    }
  };

  const nonArchived = exams.filter((e) => !e.isArchived);
  const archivedList = exams.filter((e) => e.isArchived);
  const enabledCount = nonArchived.filter((e) => e.isEnabled).length;
  const disabledCount = nonArchived.filter((e) => !e.isEnabled).length;
  const totalLinkedStudents = exams.reduce((sum, e) => sum + (e.linkedStudentCount || 0), 0);

  const displayedExams = exams.filter((e) => {
    if (filterTab === 'archived') return e.isArchived;
    if (e.isArchived) return false;
    if (filterTab === 'on') return e.isEnabled;
    if (filterTab === 'off') return !e.isEnabled;
    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Page Header */}
      <div className="bg-[#101319] border border-[#1E293B] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#1677F8]/15 border border-[#3294FF]/30 flex items-center justify-center text-[#3294FF] shrink-0">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-bold text-[#F4F7FC] tracking-tight">
                Examination Management
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#172235] text-[#3294FF] border border-[#293A52]">
                Central Control
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#A6B1C2] mt-1">
              Manage examination categories, availability and examination-specific access across the Notutorr platform.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold rounded-xl shadow-[0_6px_18px_rgba(22,119,248,0.3)] transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Examination</span>
        </button>
      </div>

      {/* Confirmation Feedback Banner */}
      {feedbackBanner && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
            feedbackBanner.type === 'error'
              ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
              : 'bg-emerald-950/35 border-emerald-500/35 text-emerald-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedbackBanner.type === 'error' ? (
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span>{feedbackBanner.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="text-[#A6B1C2] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#101319] border border-[#1E293B] rounded-2xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#778397]">
            Total Examinations
          </div>
          <div className="text-2xl font-bold text-[#F4F7FC] mt-1">{nonArchived.length}</div>
          <div className="text-[11px] text-[#A6B1C2] mt-0.5">
            {archivedList.length > 0 ? `${archivedList.length} archived` : 'Active registry'}
          </div>
        </div>

        <div className="bg-[#101319] border border-[#1E293B] rounded-2xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#778397]">
            Active (ON)
          </div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">{enabledCount}</div>
          <div className="text-[11px] text-[#A6B1C2] mt-0.5">Open for registration & switching</div>
        </div>

        <div className="bg-[#101319] border border-[#1E293B] rounded-2xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#778397]">
            Disabled (OFF)
          </div>
          <div className="text-2xl font-bold text-[#A6B1C2] mt-1">{disabledCount}</div>
          <div className="text-[11px] text-[#778397] mt-0.5">Hidden from new selection</div>
        </div>

        <div className="bg-[#101319] border border-[#1E293B] rounded-2xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#778397]">
            Linked Aspirant Records
          </div>
          <div className="text-2xl font-bold text-[#3294FF] mt-1">{totalLinkedStudents}</div>
          <div className="text-[11px] text-[#A6B1C2] mt-0.5">Protected from accidental deletion</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#101319] border border-[#1E293B]">
          {[
            { id: 'active-list', label: `All (${nonArchived.length})` },
            { id: 'on', label: `ON (${enabledCount})` },
            { id: 'off', label: `OFF (${disabledCount})` },
            { id: 'archived', label: `Archived (${archivedList.length})` },
          ].map((tab) => {
            const active = filterTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#1677F8] text-white shadow-xs'
                    : 'text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <span className="text-[11px] text-[#778397]">
          Changes sync immediately with Registration, Sign In, Examination Switcher, Study Plan & Learning Space.
        </span>
      </div>

      {/* Examination Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-60 rounded-2xl bg-[#101319] border border-[#1E293B] animate-pulse" />
          ))}
        </div>
      ) : displayedExams.length === 0 ? (
        <div className="bg-[#101319] border border-[#1E293B] rounded-2xl p-10 text-center space-y-3">
          <GraduationCap className="w-8 h-8 text-[#778397] mx-auto" />
          <div className="text-sm font-semibold text-[#F4F7FC]">
            No examinations match this filter
          </div>
          <p className="text-xs text-[#778397]">
            Switch tabs above or click &ldquo;+ Add New Examination&rdquo; to create a new examination category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedExams.map((exam) => {
            const isToggling = togglingId === exam.id;
            return (
              <div
                key={exam.id}
                data-exam-card={exam.code}
                className={`bg-[#101319] rounded-2xl border p-5 flex flex-col justify-between transition-all ${
                  exam.isArchived
                    ? 'border-[#1E293B] opacity-80'
                    : exam.isEnabled
                    ? 'border-[#293A52] hover:border-[#3294FF]/60 shadow-[0_8px_24px_rgba(6,13,28,0.45)]'
                    : 'border-[#1E293B] bg-[#0D1118]'
                }`}
              >
                <div className="space-y-4">
                  {/* Top row: Icon + Code + ON/OFF Switch */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${
                          exam.isEnabled && !exam.isArchived
                            ? 'bg-[#1677F8]/12 border-[#3294FF]/35'
                            : 'bg-[#172235] border-[#293A52]'
                        }`}
                      >
                        {renderExamIcon(exam.icon, exam.isEnabled && !exam.isArchived)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-[#F4F7FC] tracking-wide">
                            {exam.code}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                              exam.isArchived
                                ? 'bg-[#172235] text-[#A6B1C2] border-[#293A52]'
                                : exam.isEnabled
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                                : 'bg-slate-700/30 text-slate-300 border-slate-600/40'
                            }`}
                          >
                            {exam.isArchived ? 'Archived' : exam.isEnabled ? 'ON' : 'OFF'}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#778397] truncate mt-0.5">
                          {exam.stateName}
                          {exam.supportsOptional ? ' · Optional Supported' : ''}
                        </div>
                      </div>
                    </div>

                    {/* ON / OFF Switch (Green ON / Grey OFF) */}
                    {!exam.isArchived && (
                      <button
                        type="button"
                        role="switch"
                        aria-checked={exam.isEnabled}
                        aria-label={`Toggle ${exam.code} ${exam.isEnabled ? 'OFF' : 'ON'}`}
                        disabled={isToggling}
                        onClick={() => handleToggleStatus(exam)}
                        className={`relative inline-flex h-7 w-14 shrink-0 items-center rounded-full border transition-colors cursor-pointer disabled:opacity-60 ${
                          exam.isEnabled
                            ? 'bg-emerald-600 border-emerald-400/70'
                            : 'bg-slate-700 border-slate-500/60'
                        }`}
                        title={exam.isEnabled ? 'Click to turn OFF' : 'Click to turn ON'}
                      >
                        <span
                          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                            exam.isEnabled ? 'translate-x-8' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  {/* Name & Description */}
                  <div>
                    <h3 className="text-base font-bold text-[#F4F7FC] leading-snug">
                      {exam.name}
                    </h3>
                    <p className="text-xs text-[#A6B1C2] mt-1.5 leading-relaxed line-clamp-3">
                      {exam.description}
                    </p>
                  </div>

                  {/* Linked Records Indicator */}
                  <div className="flex items-center gap-3 text-[11px] text-[#8EA2BD] pt-2 border-t border-[#1E293B]">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#3294FF]" />
                      <span>{exam.linkedStudentCount ?? 0} Students</span>
                    </span>
                    <span className="text-[#293A52]">•</span>
                    <span>{exam.linkedContentCount ?? 0} Linked Items</span>
                  </div>
                </div>

                {/* Actions Row */}
                <div className="pt-4 mt-4 border-t border-[#1E293B] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(exam)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#172235] hover:bg-[#1E2D45] border border-[#293A52] text-[#F4F7FC] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-[#3294FF]" />
                    <span>Edit</span>
                  </button>

                  {exam.isArchived ? (
                    <button
                      type="button"
                      disabled={isToggling}
                      onClick={() => handleRestore(exam)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restore</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(exam)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#172235] hover:bg-rose-950/60 border border-[#293A52] hover:border-rose-500/40 text-[#A6B1C2] hover:text-rose-300 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Examination Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#101319] border border-[#293A52] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in duration-150">
            <div className="px-6 py-4 bg-[#141B26] border-b border-[#1E293B] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <GraduationCap className="w-5 h-5 text-[#3294FF]" />
                <h2 className="text-base font-bold text-[#F4F7FC]">
                  {editingExam ? `Edit Examination — ${editingExam.code}` : 'Add New Examination'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-[#778397] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-6 space-y-4 text-xs">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-200 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#A6B1C2] mb-1.5">
                    Examination Name *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Bihar Public Service Commission"
                    required
                    className="w-full px-3.5 py-2.5 bg-[#080C13] border border-[#1E293B] rounded-xl text-[#F4F7FC] focus:outline-none focus:border-[#3294FF]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#A6B1C2] mb-1.5">
                    Examination Code *
                  </label>
                  <input
                    type="text"
                    value={form.code}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, code: e.target.value.toUpperCase().replace(/\s+/g, '') }))
                    }
                    placeholder="e.g. BPSC"
                    required
                    className="w-full px-3.5 py-2.5 bg-[#080C13] border border-[#1E293B] rounded-xl text-[#F4F7FC] font-mono uppercase focus:outline-none focus:border-[#3294FF]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#A6B1C2] mb-1.5">
                  Examination Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Describe the examination focus, stages, and preparation scope..."
                  className="w-full px-3.5 py-2.5 bg-[#080C13] border border-[#1E293B] rounded-xl text-[#F4F7FC] focus:outline-none focus:border-[#3294FF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#A6B1C2] mb-1.5">
                    Badge / Short Label
                  </label>
                  <input
                    type="text"
                    value={form.shortLabel}
                    onChange={(e) => setForm((f) => ({ ...f, shortLabel: e.target.value }))}
                    placeholder="e.g. BPSC CCE"
                    className="w-full px-3.5 py-2.5 bg-[#080C13] border border-[#1E293B] rounded-xl text-[#F4F7FC] focus:outline-none focus:border-[#3294FF]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#A6B1C2] mb-1.5">
                    Jurisdiction / State
                  </label>
                  <input
                    type="text"
                    value={form.stateName}
                    onChange={(e) => setForm((f) => ({ ...f, stateName: e.target.value }))}
                    placeholder="e.g. Bihar / All India"
                    className="w-full px-3.5 py-2.5 bg-[#080C13] border border-[#1E293B] rounded-xl text-[#F4F7FC] focus:outline-none focus:border-[#3294FF]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#A6B1C2] mb-1.5">
                  Optional Icon
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {ICON_OPTIONS.map((opt) => {
                    const active = form.icon === opt.key;
                    const IconComp = opt.Icon;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, icon: opt.key }))}
                        title={opt.label}
                        className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                          active
                            ? 'bg-[#1677F8]/20 border-[#3294FF] text-[#3294FF]'
                            : 'bg-[#080C13] border-[#1E293B] text-[#778397] hover:text-[#F4F7FC]'
                        }`}
                      >
                        <IconComp className="w-4 h-4" />
                        <span className="text-[9px] truncate w-full text-center">
                          {opt.key.split('-')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="p-3.5 rounded-xl bg-[#080C13] border border-[#1E293B] flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-[#F4F7FC]">Initial Status</div>
                    <div className="text-[11px] text-[#778397]">
                      {form.isEnabled ? 'ON — Open to students' : 'OFF — Hidden from selection'}
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={form.isEnabled}
                    onClick={() => setForm((f) => ({ ...f, isEnabled: !f.isEnabled }))}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                      form.isEnabled ? 'bg-emerald-600' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        form.isEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <label className="p-3.5 rounded-xl bg-[#080C13] border border-[#1E293B] flex items-center justify-between cursor-pointer">
                  <div>
                    <div className="font-semibold text-[#F4F7FC]">Optional Subject Track</div>
                    <div className="text-[11px] text-[#778397]">Include optional subject tabs</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.supportsOptional}
                    onChange={(e) => setForm((f) => ({ ...f, supportsOptional: e.target.checked }))}
                    className="h-4 w-4 accent-[#1677F8] cursor-pointer"
                  />
                </label>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#1E293B]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#172235] hover:bg-[#1E2D45] text-[#A6B1C2] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingForm}
                  className="px-5 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] disabled:opacity-60 text-white font-bold cursor-pointer"
                >
                  {savingForm ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Safe Deletion & Archival Confirmation Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#101319] border border-[#293A52] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in duration-150">
            <div className="px-6 py-4 bg-[#141B26] border-b border-[#1E293B] flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-amber-300">
                <Archive className="w-5 h-5" />
                <h2 className="text-base font-bold text-[#F4F7FC]">
                  Remove Examination — {deleteTarget.code}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="text-[#778397] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <p className="text-[#D6E4F8] leading-relaxed">
                Checking linked records for <strong>{deleteTarget.name}</strong> ({deleteTarget.code}):
              </p>

              <div className="p-3.5 rounded-xl bg-[#080C13] border border-[#1E293B] space-y-1.5">
                <div className="flex justify-between text-[#A6B1C2]">
                  <span>Associated Student Records:</span>
                  <strong className="text-[#F4F7FC]">{deleteTarget.linkedStudentCount ?? 0}</strong>
                </div>
                <div className="flex justify-between text-[#A6B1C2]">
                  <span>Associated Module Content:</span>
                  <strong className="text-[#F4F7FC]">{deleteTarget.linkedContentCount ?? 0}</strong>
                </div>
                <div className="flex justify-between text-[#A6B1C2]">
                  <span>System Core Examination:</span>
                  <strong className="text-[#F4F7FC]">{deleteTarget.isSystemCore ? 'Yes (Protected)' : 'Custom'}</strong>
                </div>
              </div>

              {(deleteTarget.linkedStudentCount || 0) > 0 ||
              (deleteTarget.linkedContentCount || 0) > 0 ||
              deleteTarget.isSystemCore ? (
                <div className="p-3 rounded-xl bg-amber-950/35 border border-amber-500/30 text-amber-200 leading-relaxed">
                  Existing student records, subscriptions, answer sheets, notes, and examination progress are strictly protected and will never be permanently deleted. Archiving deactivates {deleteTarget.code} safely while preserving all historical data.
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-[#172235] border border-[#293A52] text-[#A6B1C2] leading-relaxed">
                  No student records or module items are linked to {deleteTarget.code}. You may either archive it safely or permanently delete it.
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#1E293B]">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-xl bg-[#172235] hover:bg-[#1E2D45] text-[#A6B1C2] font-semibold cursor-pointer"
                >
                  Cancel
                </button>

                {!(
                  (deleteTarget.linkedStudentCount || 0) > 0 ||
                  (deleteTarget.linkedContentCount || 0) > 0 ||
                  deleteTarget.isSystemCore
                ) && (
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => handleConfirmDeleteOrArchive('permanent')}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-white font-bold cursor-pointer"
                  >
                    {deleting ? 'Deleting...' : 'Delete Permanently'}
                  </button>
                )}

                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => handleConfirmDeleteOrArchive('archive')}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-60 text-white font-bold cursor-pointer"
                >
                  {deleting ? 'Archiving...' : 'Archive & Deactivate'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
