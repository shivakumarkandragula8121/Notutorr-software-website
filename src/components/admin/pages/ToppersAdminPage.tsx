import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Edit3,
  Eye,
  FileCheck2,
  FilePlus2,
  FileText,
  FileWarning,
  Globe,
  Loader2,
  Medal,
  Plus,
  Save,
  Sparkles,
  Star,
  Trash2,
  Trophy,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { toppersService } from '../../../services/toppersService';
import {
  ExamResultStatus,
  TopperCandidate,
  TopperExamYear,
  ToppersAdminStats,
  TopperMarks,
  UpscDocumentType,
  UpscResultDocument,
} from '../../../types/toppers';
import { ToppersPdfViewerModal } from '../../views/study-plan/ToppersPdfViewerModal';

const EMPTY_MARKS: TopperMarks = {
  prelimsGs1: 0,
  prelimsCsat: 0,
  qualifyingIndianLang: 0,
  qualifyingEnglish: 0,
  essay: 0,
  gs1: 0,
  gs2: 0,
  gs3: 0,
  gs4: 0,
  optionalPaper1: 0,
  optionalPaper2: 0,
  mainsWrittenTotal: 0,
  interviewMarks: 0,
  finalTotal: 0,
};

const RESULT_STATUS_OPTIONS: ExamResultStatus[] = [
  'Final Result Declared',
  'Mains Result Declared',
  'Prelims Result Declared',
  'Awaiting Results',
];

const PDF_SLOTS: Array<{
  type: UpscDocumentType;
  label: string;
  defaultTitle: (yr: number) => string;
  hint: string;
}> = [
  {
    type: 'prelims_result',
    label: 'Prelims Results PDF',
    defaultTitle: (yr) => `Prelims Result ${yr}`,
    hint: 'Official UPSC Preliminary Examination Roll List / Cutoff PDF',
  },
  {
    type: 'mains_result',
    label: 'Mains Results PDF',
    defaultTitle: (yr) => `Mains Result ${yr}`,
    hint: 'Official UPSC Civil Services Main Examination Written Result PDF',
  },
  {
    type: 'selected_candidates',
    label: 'Selected Candidates List PDF',
    defaultTitle: (yr) => `Selected Candidates List ${yr}`,
    hint: 'Final Merit Order / Recommended Candidates Gazette PDF',
  },
];

function createEmptyCandidate(yearId: string, nextRank = 1): Partial<TopperCandidate> {
  return {
    yearId,
    airRank: nextRank,
    name: '',
    photoUrl: '',
    photoStorageKey: '',
    photoStorageProvider: 'local',
    optionalSubject: 'PSIR',
    category: 'General',
    serviceAllotted: 'IAS',
    attemptNumber: 1,
    homeState: '',
    writtenMarks: 0,
    interviewMarks: 0,
    totalMarks: 0,
    maximumMarks: 2025,
    additionalInformation: '',
    isPublished: true,
    status: 'published',
    verificationSource: 'UPSC Official Merit Gazette',
    verificationUrl: 'https://upsc.gov.in',
    marks: { ...EMPTY_MARKS },
  };
}

export const ToppersAdminPage: React.FC = () => {
  const [years, setYears] = useState<TopperExamYear[]>([]);
  const [candidates, setCandidates] = useState<TopperCandidate[]>([]);
  const [documents, setDocuments] = useState<UpscResultDocument[]>([]);
  const [stats, setStats] = useState<ToppersAdminStats>({
    totalYears: 0,
    totalToppers: 0,
    totalDocuments: 0,
    publishedYears: 0,
    draftYears: 0,
    missingDocuments: 0,
  });

  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  // Navigation between Overview Dashboard & Year Workspace
  const [managedYearId, setManagedYearId] = useState<string | null>(null);

  // Add Year modal/bar state
  const [showAddYearModal, setShowAddYearModal] = useState(false);
  const [newYearNum, setNewYearNum] = useState('2026');
  const [newYearTitle, setNewYearTitle] = useState('');
  const [newYearStatus, setNewYearStatus] = useState<ExamResultStatus>('Final Result Declared');
  const [newYearPublished, setNewYearPublished] = useState(true);
  const [newYearDefault, setNewYearDefault] = useState(false);
  const [savingYear, setSavingYear] = useState(false);
  const [seedingYears, setSeedingYears] = useState(false);

  // Year Settings Form inside Workspace
  const [yearEditTitle, setYearEditTitle] = useState('');
  const [yearEditStatus, setYearEditStatus] = useState<ExamResultStatus>('Final Result Declared');
  const [yearEditPublished, setYearEditPublished] = useState(true);
  const [yearEditDefault, setYearEditDefault] = useState(false);

  // Candidate Form State
  const [showCandidateForm, setShowCandidateForm] = useState(false);
  const [candForm, setCandForm] = useState<Partial<TopperCandidate>>(() => createEmptyCandidate('', 1));
  const [showPaperMarks, setShowPaperMarks] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [savingCandidate, setSavingCandidate] = useState(false);
  const [showPreviewCard, setShowPreviewCard] = useState(true);

  // PDF Slot State
  const [docTitles, setDocTitles] = useState<Record<UpscDocumentType, string>>({
    prelims_result: '',
    mains_result: '',
    selected_candidates: '',
  });
  const [docProgress, setDocProgress] = useState<Partial<Record<UpscDocumentType, number>>>({});
  const [dragHoverSlot, setDragHoverSlot] = useState<UpscDocumentType | null>(null);
  const [previewPdfDoc, setPreviewPdfDoc] = useState<UpscResultDocument | null>(null);
  const pdfInputRefs = useRef<Partial<Record<UpscDocumentType, HTMLInputElement | null>>>({});

  const flash = (type: 'success' | 'error', msg: string) => {
    setFeedback({ type, msg });
    setTimeout(() => setFeedback(null), 4500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await toppersService.fetchAdminToppers();
      setYears(data.years || []);
      setCandidates(data.candidates || []);
      setDocuments(data.documents || []);
      setStats(
        data.stats || {
          totalYears: 0,
          totalToppers: 0,
          totalDocuments: 0,
          publishedYears: 0,
          draftYears: 0,
          missingDocuments: 0,
        },
      );
    } catch (err: any) {
      flash('error', err?.message || 'Failed to load UPSC Toppers CMS');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const managedYear = useMemo(
    () => years.find((y) => y.id === managedYearId) || null,
    [years, managedYearId],
  );

  // Sync workspace inputs whenever managedYear changes
  useEffect(() => {
    if (!managedYear) return;
    setYearEditTitle(managedYear.title || '');
    setYearEditStatus(managedYear.resultStatus || 'Final Result Declared');
    setYearEditPublished(managedYear.isPublished);
    setYearEditDefault(managedYear.isDefault);

    const existingDocs = documents.filter((d) => d.examYearId === managedYear.id);
    const getT = (type: UpscDocumentType, fallback: string) =>
      existingDocs.find((d) => d.documentType === type)?.documentTitle || fallback;
    setDocTitles({
      prelims_result: getT('prelims_result', `Prelims Result ${managedYear.year}`),
      mains_result: getT('mains_result', `Mains Result ${managedYear.year}`),
      selected_candidates: getT('selected_candidates', `Selected Candidates List ${managedYear.year}`),
    });
  }, [managedYear, documents]);

  const yearCandidates = useMemo(() => {
    if (!managedYear) return [];
    return candidates
      .filter((c) => c.yearId === managedYear.id)
      .sort((a, b) => a.airRank - b.airRank);
  }, [candidates, managedYear]);

  const handleCreateYear = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(newYearNum);
    if (!Number.isInteger(num) || num < 2000 || num > 2100) {
      flash('error', 'Enter a valid exam year (2000–2100)');
      return;
    }
    setSavingYear(true);
    try {
      const res = await toppersService.createYear({
        year: num,
        title: newYearTitle.trim() || `UPSC CSE ${num} Toppers & Final Merit Archive`,
        resultStatus: newYearStatus,
        isPublished: newYearPublished,
        isDefault: newYearDefault,
      });
      flash('success', `Examination year ${num} created.`);
      setShowAddYearModal(false);
      await loadData();
      if (res?.id) setManagedYearId(res.id);
    } catch (err: any) {
      flash('error', err?.message || `Failed to add ${num}`);
    } finally {
      setSavingYear(false);
    }
  };

  const handleSeedYears2015to2026 = async () => {
    setSeedingYears(true);
    try {
      const res = await toppersService.seedDefaultYears(2015, 2026, true);
      if (res.created.length === 0) {
        flash('success', 'All 2015–2026 examination years already exist.');
      } else {
        flash('success', `Initialized ${res.created.length} exam year(s): ${res.created.join(', ')}`);
      }
      await loadData();
    } catch (err: any) {
      flash('error', err?.message || 'Failed to initialize years');
    } finally {
      setSeedingYears(false);
    }
  };

  const handleSaveYearSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!managedYear) return;
    setSavingYear(true);
    try {
      await toppersService.updateYear(managedYear.id, {
        title: yearEditTitle.trim() || `UPSC CSE ${managedYear.year} Toppers & Final Merit Archive`,
        resultStatus: yearEditStatus,
        isPublished: yearEditPublished,
        isDefault: yearEditDefault,
      });
      flash('success', `Saved UPSC CSE ${managedYear.year} settings.`);
      await loadData();
    } catch (err: any) {
      flash('error', err?.message || 'Failed to update year settings');
    } finally {
      setSavingYear(false);
    }
  };

  const handleDeleteYear = async (yr: TopperExamYear) => {
    if (
      !window.confirm(
        `Delete UPSC CSE ${yr.year} along with all its topper profiles and uploaded PDF documents? This cannot be undone.`,
      )
    ) {
      return;
    }
    try {
      await toppersService.deleteYear(yr.id);
      flash('success', `Deleted examination year ${yr.year}.`);
      if (managedYearId === yr.id) setManagedYearId(null);
      await loadData();
    } catch (err: any) {
      flash('error', err?.message || 'Delete failed');
    }
  };

  const handlePhotoUpload = async (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      flash('error', 'Please select a valid image file (JPG, PNG, WEBP).');
      return;
    }
    setUploadingPhoto(true);
    try {
      const res = await toppersService.uploadPhoto(
        file,
        candForm.photoStorageKey,
        candForm.photoStorageProvider,
      );
      setCandForm((prev) => ({
        ...prev,
        photoUrl: res.url,
        photoStorageKey: res.storageKey,
        photoStorageProvider: res.storageProvider,
      }));
      flash('success', 'Candidate photo uploaded.');
    } catch (err: any) {
      flash('error', err?.message || 'Photo upload failed');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const updateMarksSummary = (field: 'writtenMarks' | 'interviewMarks' | 'maximumMarks' | 'totalMarks', val: number) => {
    setCandForm((prev) => {
      const nextWritten = field === 'writtenMarks' ? val : Number(prev.writtenMarks || 0);
      const nextInterview = field === 'interviewMarks' ? val : Number(prev.interviewMarks || 0);
      const autoSum = Math.round((nextWritten + nextInterview) * 100) / 100;
      const nextTotal = field === 'totalMarks' ? val : autoSum;
      return {
        ...prev,
        writtenMarks: nextWritten,
        interviewMarks: nextInterview,
        maximumMarks: field === 'maximumMarks' ? val : Number(prev.maximumMarks || 2025),
        totalMarks: nextTotal,
        marks: {
          ...(prev.marks || EMPTY_MARKS),
          mainsWrittenTotal: nextWritten,
          interviewMarks: nextInterview,
          finalTotal: nextTotal,
        },
      };
    });
  };

  const handleSaveCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!managedYear || !candForm.name?.trim()) {
      flash('error', 'Candidate full name is required.');
      return;
    }
    setSavingCandidate(true);
    try {
      await toppersService.saveCandidate({
        ...candForm,
        yearId: managedYear.id,
        status: candForm.isPublished ? 'published' : 'draft',
      });
      flash('success', candForm.id ? 'Topper profile updated.' : 'Topper profile added.');
      setShowCandidateForm(false);
      await loadData();
    } catch (err: any) {
      flash('error', err?.message || 'Failed to save topper');
    } finally {
      setSavingCandidate(false);
    }
  };

  const handleToggleCandidatePublish = async (cand: TopperCandidate) => {
    try {
      const next = !cand.isPublished;
      await toppersService.saveCandidate({
        ...cand,
        isPublished: next,
        status: next ? 'published' : 'draft',
      });
      flash('success', `${cand.name} marked as ${next ? 'Published' : 'Draft'}.`);
      await loadData();
    } catch (err: any) {
      flash('error', err?.message || 'Status update failed');
    }
  };

  const handleDeleteCandidate = async (cand: TopperCandidate) => {
    if (!window.confirm(`Remove AIR ${cand.airRank} (${cand.name})?`)) return;
    try {
      await toppersService.deleteCandidate(cand.id);
      flash('success', `Removed ${cand.name}.`);
      await loadData();
    } catch (err: any) {
      flash('error', err?.message || 'Delete failed');
    }
  };

  const handleUploadSlotPdf = async (docType: UpscDocumentType, file?: File | null) => {
    if (!managedYear || !file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      flash('error', 'Only valid PDF documents (.pdf) are allowed.');
      return;
    }
    setDocProgress((p) => ({ ...p, [docType]: 1 }));
    try {
      await toppersService.uploadResultDocumentBinary({
        examYearId: managedYear.id,
        documentType: docType,
        documentTitle: docTitles[docType],
        file,
        isPublished: true,
        onProgress: (pct) => setDocProgress((p) => ({ ...p, [docType]: pct })),
      });
      flash('success', `Uploaded ${docTitles[docType] || file.name}.`);
      await loadData();
    } catch (err: any) {
      flash('error', err?.message || 'PDF upload failed');
    } finally {
      setDocProgress((p) => {
        const copy = { ...p };
        delete copy[docType];
        return copy;
      });
    }
  };

  const handleToggleDocumentPublish = async (doc: UpscResultDocument) => {
    try {
      await toppersService.updateResultDocument(doc.id, {
        isPublished: !doc.isPublished,
      });
      flash('success', `${doc.documentTitle} is now ${!doc.isPublished ? 'Published' : 'Draft'}.`);
      await loadData();
    } catch (err: any) {
      flash('error', err?.message || 'Failed to toggle PDF visibility');
    }
  };

  const handleSaveDocumentTitle = async (doc: UpscResultDocument, title: string) => {
    try {
      await toppersService.updateResultDocument(doc.id, { documentTitle: title });
      flash('success', 'Document title saved.');
      await loadData();
    } catch (err: any) {
      flash('error', err?.message || 'Failed to update title');
    }
  };

  const handleDeleteDocument = async (doc: UpscResultDocument) => {
    if (!window.confirm(`Delete PDF "${doc.documentTitle}" permanently?`)) return;
    try {
      await toppersService.deleteResultDocument(doc.id);
      flash('success', `Deleted ${doc.documentTitle}.`);
      await loadData();
    } catch (err: any) {
      flash('error', err?.message || 'Failed to delete document');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
        <div className="flex items-center gap-3.5">
          {managedYear ? (
            <button
              type="button"
              onClick={() => {
                setManagedYearId(null);
                setShowCandidateForm(false);
              }}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              title="Back to All Exam Years"
            >
              <ArrowLeft size={18} />
            </button>
          ) : (
            <div className="w-11 h-11 rounded-2xl bg-[#0B1E3D] text-amber-300 flex items-center justify-center shrink-0">
              <Trophy size={22} />
            </div>
          )}
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              {managedYear
                ? `UPSC Civil Services Examination – ${managedYear.year}`
                : 'UPSC Toppers Management (2015–2026)'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {managedYear
                ? 'Manage year status, Top 3 rank holder profiles, and the 3 official UPSC PDF documents.'
                : 'Control year-wise UPSC Toppers, marks breakdowns, default exam year, and official result PDFs.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!managedYear && (
            <button
              type="button"
              onClick={handleSeedYears2015to2026}
              disabled={seedingYears}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition disabled:opacity-60"
            >
              {seedingYears ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              Initialize 2015–2026 Years
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAddYearModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1E3D] hover:bg-[#143366] text-white text-xs font-bold shadow-xs transition"
          >
            <Plus size={14} /> Add Exam Year
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`rounded-xl px-4 py-3 text-xs font-bold border flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <span>{feedback.msg}</span>
          <button type="button" onClick={() => setFeedback(null)} className="opacity-70 hover:opacity-100">
            <X size={14} />
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-500 gap-2 text-sm font-medium">
          <Loader2 size={20} className="animate-spin text-blue-600" /> Loading UPSC Toppers CMS...
        </div>
      ) : !managedYear ? (
        <>
          {/* Admin Overview Statistics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {[
              { label: 'Exam Years', value: stats.totalYears, icon: Calendar, tone: 'text-blue-700 bg-blue-50 border-blue-200' },
              { label: 'Topper Profiles', value: stats.totalToppers, icon: Users, tone: 'text-amber-700 bg-amber-50 border-amber-200' },
              { label: 'Uploaded PDFs', value: stats.totalDocuments, icon: FileCheck2, tone: 'text-indigo-700 bg-indigo-50 border-indigo-200' },
              { label: 'Published Years', value: stats.publishedYears, icon: Globe, tone: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
              { label: 'Draft Years', value: stats.draftYears, icon: FileWarning, tone: 'text-slate-700 bg-slate-100 border-slate-200' },
              { label: 'Missing PDFs', value: stats.missingDocuments, icon: FileText, tone: 'text-rose-700 bg-rose-50 border-rose-200' },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className={`rounded-2xl border p-4 ${stat.tone}`}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider opacity-80">{stat.label}</span>
                    <Icon size={15} />
                  </div>
                  <p className="text-2xl font-extrabold">{stat.value}</p>
                </div>
              );
            })}
          </div>

          {/* Year-wise Completion Table */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">Year-wise Completion & Publication Matrix</h3>
              <span className="text-xs text-slate-500">Click Manage to configure toppers & official PDFs</span>
            </div>

            {years.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <Calendar size={32} className="mx-auto text-slate-300" />
                <p className="text-sm font-bold text-slate-700">No examination years configured yet</p>
                <p className="text-xs text-slate-500">
                  Click &ldquo;Initialize 2015–2026 Years&rdquo; or &ldquo;Add Exam Year&rdquo; to begin.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-3 px-4 font-bold">Year</th>
                      <th className="py-3 px-4 font-bold">Toppers</th>
                      <th className="py-3 px-4 font-bold">Prelims PDF</th>
                      <th className="py-3 px-4 font-bold">Mains PDF</th>
                      <th className="py-3 px-4 font-bold">Final List PDF</th>
                      <th className="py-3 px-4 font-bold">Result & Visibility</th>
                      <th className="py-3 px-4 font-bold text-right">Manage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {years.map((yr) => {
                      const candsCount = candidates.filter((c) => c.yearId === yr.id).length;
                      const yearDocs = documents.filter((d) => d.examYearId === yr.id);
                      const hasDoc = (type: UpscDocumentType) => yearDocs.find((d) => d.documentType === type);

                      return (
                        <tr key={yr.id} className="hover:bg-slate-50/70 transition">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-extrabold text-slate-900">{yr.year}</span>
                              {yr.isDefault && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold">
                                  <Star size={10} /> Default
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full font-bold ${
                                candsCount >= 3
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : candsCount > 0
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {Math.min(candsCount, 3)}/3{candsCount > 3 ? ` (+${candsCount - 3})` : ''}
                            </span>
                          </td>
                          {(['prelims_result', 'mains_result', 'selected_candidates'] as UpscDocumentType[]).map(
                            (slot) => {
                              const doc = hasDoc(slot);
                              return (
                                <td key={slot} className="py-3.5 px-4">
                                  {doc ? (
                                    <span
                                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold ${
                                        doc.isPublished
                                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                                      }`}
                                    >
                                      <CheckCircle2 size={11} />
                                      {doc.isPublished ? 'Uploaded' : 'Draft PDF'}
                                    </span>
                                  ) : (
                                    <span className="text-slate-400 font-medium">Missing</span>
                                  )}
                                </td>
                              );
                            },
                          )}
                          <td className="py-3.5 px-4">
                            <div className="flex flex-col gap-1">
                              <span className="font-semibold text-slate-700">{yr.resultStatus}</span>
                              <span
                                className={`inline-flex w-fit px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  yr.isPublished
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-slate-200 text-slate-700'
                                }`}
                              >
                                {yr.isPublished ? 'Published' : 'Draft'}
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setManagedYearId(yr.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0B1E3D] hover:bg-blue-700 text-white font-bold transition"
                              >
                                <Edit3 size={12} /> Manage
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteYear(yr)}
                                className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 transition"
                                title={`Delete ${yr.year}`}
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        /* ---------- YEAR WORKSPACE ---------- */
        <div className="space-y-6">
          {/* Quick Year Switcher Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {years.map((y) => (
              <button
                key={y.id}
                type="button"
                onClick={() => {
                  setManagedYearId(y.id);
                  setShowCandidateForm(false);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border shrink-0 transition ${
                  y.id === managedYear.id
                    ? 'bg-[#0B1E3D] text-white border-[#0B1E3D]'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {y.year} {!y.isPublished ? '(Draft)' : ''}
              </button>
            ))}
          </div>

          {/* 1. Year Settings & Status Controls */}
          <form
            onSubmit={handleSaveYearSettings}
            className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">Year Configuration & Publication Status</h3>
              <button
                type="submit"
                disabled={savingYear}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition disabled:opacity-60"
              >
                {savingYear ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                Save Year Settings
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1">Examination Heading / Subtitle</label>
                <input
                  type="text"
                  value={yearEditTitle}
                  onChange={(e) => setYearEditTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Result Status</label>
                <select
                  value={yearEditStatus}
                  onChange={(e) => setYearEditStatus(e.target.value as ExamResultStatus)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-500 bg-white"
                >
                  {RESULT_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={yearEditPublished}
                  onChange={(e) => setYearEditPublished(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600"
                />
                Published to Students (Visible in Student Study Plan)
              </label>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={yearEditDefault}
                  onChange={(e) => setYearEditDefault(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-amber-500"
                />
                Set as Default Selected Year
              </label>
            </div>
          </form>

          {/* 2. Top 3 (+ Additional) Toppers Manager */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Top Rank Holders – {managedYear.year} ({yearCandidates.length} configured)
                </h3>
                <p className="text-xs text-slate-500">
                  AIR 1, AIR 2 and AIR 3 appear prominently as horizontal showcase cards.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const nextRank = yearCandidates.length
                    ? Math.max(...yearCandidates.map((c) => c.airRank)) + 1
                    : 1;
                  setCandForm(createEmptyCandidate(managedYear.id, nextRank));
                  setShowPaperMarks(false);
                  setShowCandidateForm(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1E3D] hover:bg-blue-700 text-white text-xs font-bold transition"
              >
                <Plus size={14} /> Add Topper Profile
              </button>
            </div>

            {/* Existing Candidate Cards */}
            {yearCandidates.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
                No toppers added for {managedYear.year} yet. Click &ldquo;Add Topper Profile&rdquo; to add AIR 1, AIR 2, and AIR 3.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {yearCandidates.map((cand) => (
                  <div
                    key={cand.id}
                    className={`rounded-2xl border p-4 space-y-3 ${
                      cand.isPublished ? 'border-slate-200 bg-slate-50/60' : 'border-amber-200 bg-amber-50/40'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {cand.photoUrl ? (
                        <img
                          src={cand.photoUrl}
                          alt={cand.name}
                          className="w-14 h-14 rounded-xl object-cover border border-slate-300 shrink-0"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-xl bg-[#0B1E3D] text-white flex items-center justify-center font-extrabold text-sm shrink-0">
                          AIR {cand.airRank}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-extrabold">
                            <Medal size={10} /> AIR {cand.airRank}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              cand.isPublished
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {cand.isPublished ? 'Published' : 'Draft'}
                          </span>
                        </div>
                        <h4 className="text-sm font-extrabold text-slate-900 truncate mt-1">{cand.name}</h4>
                        <p className="text-xs text-slate-500 truncate">
                          {cand.homeState || 'India'} • {cand.optionalSubject}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center bg-white border border-slate-200 rounded-xl p-2 text-[11px]">
                      <div>
                        <span className="text-slate-400 block">Written</span>
                        <strong className="text-slate-800">{cand.writtenMarks}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Interview</span>
                        <strong className="text-slate-800">{cand.interviewMarks}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Total</span>
                        <strong className="text-blue-700">
                          {cand.totalMarks}/{cand.maximumMarks || 2025}
                        </strong>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => handleToggleCandidatePublish(cand)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-[11px] font-bold text-slate-700"
                      >
                        {cand.isPublished ? 'Unpublish' : 'Publish'}
                      </button>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setCandForm({ ...cand, marks: { ...EMPTY_MARKS, ...(cand.marks || {}) } });
                            setShowCandidateForm(true);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold"
                        >
                          <Edit3 size={11} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCandidate(cand)}
                          className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                          title="Delete Candidate"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add / Edit Candidate Drawer + Live Card Preview */}
            {showCandidateForm && (
              <form
                onSubmit={handleSaveCandidate}
                className="mt-4 rounded-2xl border-2 border-blue-200 bg-slate-50/70 p-5 space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-slate-900">
                    {candForm.id ? `Edit ${candForm.name}` : `New Topper Profile – ${managedYear.year}`}
                  </h4>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowPreviewCard((p) => !p)}
                      className="px-3 py-1 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700"
                    >
                      {showPreviewCard ? 'Hide Preview' : 'Show Preview'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCandidateForm(false)}
                      className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>

                <div className={`grid grid-cols-1 ${showPreviewCard ? 'lg:grid-cols-3' : ''} gap-6`}>
                  <div className={`${showPreviewCard ? 'lg:col-span-2' : ''} space-y-4`}>
                    {/* Photo Upload */}
                    <div className="flex flex-wrap items-center gap-4 bg-white border border-slate-200 rounded-xl p-3.5">
                      {candForm.photoUrl ? (
                        <img
                          src={candForm.photoUrl}
                          alt="Candidate preview"
                          className="w-16 h-16 rounded-xl object-cover border border-slate-300"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-xs font-bold text-slate-400">
                          Photo
                        </div>
                      )}
                      <div className="space-y-1.5">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B1E3D] text-white text-xs font-bold cursor-pointer hover:bg-blue-700 transition">
                          {uploadingPhoto ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
                          {candForm.photoUrl ? 'Replace Photo' : 'Upload Photo'}
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/gif"
                            className="hidden"
                            onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
                          />
                        </label>
                        <p className="text-[11px] text-slate-500">
                          JPG, PNG or WEBP (max 10 MB). Replacing cleans up previous file automatically.
                        </p>
                      </div>
                    </div>

                    {/* Basic Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">All India Rank *</label>
                        <input
                          type="number"
                          min={1}
                          required
                          value={candForm.airRank || 1}
                          onChange={(e) => setCandForm((p) => ({ ...p, airRank: Number(e.target.value) || 1 }))}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-600 mb-1">Full Name *</label>
                        <input
                          type="text"
                          required
                          value={candForm.name || ''}
                          onChange={(e) => setCandForm((p) => ({ ...p, name: e.target.value }))}
                          placeholder="e.g. Shakti Dubey"
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">State</label>
                        <input
                          type="text"
                          value={candForm.homeState || ''}
                          onChange={(e) => setCandForm((p) => ({ ...p, homeState: e.target.value }))}
                          placeholder="e.g. Uttar Pradesh"
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Optional Subject</label>
                        <input
                          type="text"
                          value={candForm.optionalSubject || ''}
                          onChange={(e) => setCandForm((p) => ({ ...p, optionalSubject: e.target.value }))}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Service Allotted</label>
                        <input
                          type="text"
                          value={candForm.serviceAllotted || 'IAS'}
                          onChange={(e) => setCandForm((p) => ({ ...p, serviceAllotted: e.target.value }))}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                        />
                      </div>
                    </div>

                    {/* Marks Trio + Max */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white border border-slate-200 rounded-xl p-3.5">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Written Marks</label>
                        <input
                          type="number"
                          step="0.5"
                          value={candForm.writtenMarks ?? 0}
                          onChange={(e) => updateMarksSummary('writtenMarks', Number(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Interview Marks</label>
                        <input
                          type="number"
                          step="0.5"
                          value={candForm.interviewMarks ?? 0}
                          onChange={(e) => updateMarksSummary('interviewMarks', Number(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-blue-700 mb-1">Total (Auto)</label>
                        <input
                          type="number"
                          step="0.5"
                          value={candForm.totalMarks ?? 0}
                          onChange={(e) => updateMarksSummary('totalMarks', Number(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-blue-300 bg-blue-50/50 text-sm font-extrabold text-blue-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Max Marks</label>
                        <input
                          type="number"
                          value={candForm.maximumMarks ?? 2025}
                          onChange={(e) => updateMarksSummary('maximumMarks', Number(e.target.value) || 2025)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm font-bold"
                        />
                      </div>
                    </div>

                    {/* Additional Verified Achievements */}
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        Additional Verified Achievements & Academic Notes
                      </label>
                      <textarea
                        rows={3}
                        value={candForm.additionalInformation || ''}
                        onChange={(e) => setCandForm((p) => ({ ...p, additionalInformation: e.target.value }))}
                        placeholder="Education background, previous attempts, fellowships, or verified UPSC achievements..."
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                      />
                    </div>

                    {/* Optional Detailed Paper Marks */}
                    <div>
                      <button
                        type="button"
                        onClick={() => setShowPaperMarks((s) => !s)}
                        className="text-xs font-bold text-blue-700 hover:underline"
                      >
                        {showPaperMarks ? '▾ Hide Paper-wise Marks Breakdown' : '▸ Add Optional Paper-wise Marks (Essay, GS I–IV, Optional I–II)'}
                      </button>
                      {showPaperMarks && (
                        <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-white border border-slate-200 rounded-xl p-3">
                          {(
                            [
                              ['essay', 'Essay'],
                              ['gs1', 'GS I'],
                              ['gs2', 'GS II'],
                              ['gs3', 'GS III'],
                              ['gs4', 'GS IV'],
                              ['optionalPaper1', 'Optional I'],
                              ['optionalPaper2', 'Optional II'],
                              ['prelimsGs1', 'Prelims GS I'],
                            ] as Array<[keyof TopperMarks, string]>
                          ).map(([k, lbl]) => (
                            <div key={k}>
                              <label className="block text-[10px] font-bold text-slate-500">{lbl}</label>
                              <input
                                type="number"
                                step="0.5"
                                value={Number(candForm.marks?.[k] ?? 0)}
                                onChange={(e) =>
                                  setCandForm((p) => ({
                                    ...p,
                                    marks: { ...(p.marks || EMPTY_MARKS), [k]: Number(e.target.value) || 0 },
                                  }))
                                }
                                className="w-full px-2 py-1 rounded-lg border border-slate-300 text-xs"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={candForm.isPublished !== false}
                          onChange={(e) => setCandForm((p) => ({ ...p, isPublished: e.target.checked }))}
                          className="w-4 h-4 rounded border-slate-300 text-blue-600"
                        />
                        Published (Visible to Students)
                      </label>
                      <button
                        type="submit"
                        disabled={savingCandidate}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition disabled:opacity-60"
                      >
                        {savingCandidate ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                        {candForm.id ? 'Update Candidate' : 'Save Candidate'}
                      </button>
                    </div>
                  </div>

                  {/* Live Student Card Preview */}
                  {showPreviewCard && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Student Card Preview
                      </p>
                      <div className="rounded-2xl overflow-hidden border border-amber-400/70 bg-[#0A1D3D] text-white p-5 space-y-4 shadow-lg">
                        <div className="flex items-start gap-3">
                          {candForm.photoUrl ? (
                            <img
                              src={candForm.photoUrl}
                              alt="Preview"
                              className="w-14 h-14 rounded-xl object-cover border-2 border-amber-400 shrink-0"
                            />
                          ) : (
                            <div className="w-14 h-14 rounded-xl bg-[#102954] border-2 border-amber-400 flex items-center justify-center font-bold text-sm shrink-0">
                              AIR {candForm.airRank || 1}
                            </div>
                          )}
                          <div className="min-w-0">
                            <span className="inline-block px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold">
                              AIR {candForm.airRank || 1}
                            </span>
                            <h5 className="text-sm font-extrabold truncate mt-1">
                              {candForm.name || 'Candidate Name'}
                            </h5>
                            <p className="text-xs text-slate-300 truncate">{candForm.homeState || 'State'}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="rounded-xl bg-[#07152D] px-3 py-2">
                            <span className="text-[10px] text-slate-400 block">Written</span>
                            <strong>{candForm.writtenMarks || 0}</strong>
                          </div>
                          <div className="rounded-xl bg-[#07152D] px-3 py-2">
                            <span className="text-[10px] text-slate-400 block">Interview</span>
                            <strong>{candForm.interviewMarks || 0}</strong>
                          </div>
                          <div className="col-span-2 rounded-xl bg-[#0E2752] px-3 py-2 flex justify-between items-center">
                            <span className="text-[10px] text-sky-200 uppercase font-bold">Total</span>
                            <strong className="text-amber-300">
                              {candForm.totalMarks || 0} / {candForm.maximumMarks || 2025}
                            </strong>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </form>
            )}
          </div>

          {/* 3. Three Official Result PDF Upload Zones */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Official Result PDFs – {managedYear.year}
              </h3>
              <p className="text-xs text-slate-500">
                Upload, title, preview, replace or publish each official UPSC examination document separately.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {PDF_SLOTS.map((slot) => {
                const existingDoc = documents.find(
                  (d) => d.examYearId === managedYear.id && d.documentType === slot.type,
                );
                const progress = docProgress[slot.type];
                const isUploading = typeof progress === 'number';
                const isDragActive = dragHoverSlot === slot.type;

                return (
                  <div
                    key={slot.type}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragHoverSlot(slot.type);
                    }}
                    onDragLeave={() => setDragHoverSlot(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragHoverSlot(null);
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleUploadSlotPdf(slot.type, file);
                    }}
                    className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 transition ${
                      isDragActive
                        ? 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-200'
                        : 'border-slate-200 bg-slate-50/50'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-extrabold text-slate-900">{slot.label}</h4>
                          <p className="text-[11px] text-slate-500">{slot.hint}</p>
                        </div>
                        {existingDoc && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                              existingDoc.isPublished
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {existingDoc.isPublished ? 'Published' : 'Draft'}
                          </span>
                        )}
                      </div>

                      {/* Custom Title Input */}
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={docTitles[slot.type]}
                          onChange={(e) => setDocTitles((t) => ({ ...t, [slot.type]: e.target.value }))}
                          placeholder={slot.defaultTitle(managedYear.year)}
                          className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-800"
                        />
                        {existingDoc && docTitles[slot.type] !== existingDoc.documentTitle && (
                          <button
                            type="button"
                            onClick={() => handleSaveDocumentTitle(existingDoc, docTitles[slot.type])}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-white text-[11px] font-bold"
                          >
                            Save
                          </button>
                        )}
                      </div>

                      {/* Current File Info or Empty Dropzone */}
                      {existingDoc ? (
                        <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-1">
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                            <FileText size={14} className="text-blue-600 shrink-0" />
                            <span className="truncate">{existingDoc.originalFilename}</span>
                          </div>
                          <p className="text-[11px] text-slate-500">
                            {existingDoc.fileSize} • Uploaded{' '}
                            {new Date(existingDoc.uploadDate).toLocaleDateString('en-IN')}
                          </p>
                        </div>
                      ) : (
                        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center">
                          <FilePlus2 size={20} className="mx-auto text-slate-400 mb-1" />
                          <p className="text-[11px] font-semibold text-slate-600">
                            Drag & drop PDF here or click Upload
                          </p>
                          <p className="text-[10px] text-slate-400">PDF up to 50 MB</p>
                        </div>
                      )}

                      {/* Upload Progress Bar */}
                      {isUploading && (
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] font-bold text-blue-700">
                            <span>Uploading PDF...</span>
                            <span>{progress}%</span>
                          </div>
                          <div className="h-2 rounded-full bg-blue-100 overflow-hidden">
                            <div
                              className="h-full bg-blue-600 transition-all"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <input
                      ref={(el) => {
                        pdfInputRefs.current[slot.type] = el;
                      }}
                      type="file"
                      accept="application/pdf,.pdf"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        if (f) handleUploadSlotPdf(slot.type, f);
                      }}
                    />

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isUploading}
                        onClick={() => pdfInputRefs.current[slot.type]?.click()}
                        className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-[#0B1E3D] hover:bg-blue-700 text-white text-xs font-bold transition disabled:opacity-60"
                      >
                        <Upload size={13} />
                        {existingDoc ? 'Replace PDF' : 'Upload PDF'}
                      </button>

                      {existingDoc && (
                        <>
                          <button
                            type="button"
                            onClick={() => setPreviewPdfDoc(existingDoc)}
                            className="p-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700"
                            title="Preview PDF"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleDocumentPublish(existingDoc)}
                            className="px-2.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-[11px] font-bold text-slate-700"
                          >
                            {existingDoc.isPublished ? 'Unpublish' : 'Publish'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteDocument(existingDoc)}
                            className="p-2 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-600"
                            title="Delete PDF"
                          >
                            <Trash2 size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Add Exam Year Modal */}
      {showAddYearModal && (
        <div
          className="fixed inset-0 z-110 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setShowAddYearModal(false)}
        >
          <form
            onSubmit={handleCreateYear}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Add UPSC Examination Year</h3>
              <button
                type="button"
                onClick={() => setShowAddYearModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Examination Year *</label>
                <input
                  type="number"
                  min={2000}
                  max={2100}
                  required
                  value={newYearNum}
                  onChange={(e) => setNewYearNum(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Display Title</label>
                <input
                  type="text"
                  value={newYearTitle}
                  onChange={(e) => setNewYearTitle(e.target.value)}
                  placeholder={`UPSC CSE ${newYearNum || '2026'} Toppers & Final Merit Archive`}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Result Status</label>
                <select
                  value={newYearStatus}
                  onChange={(e) => setNewYearStatus(e.target.value as ExamResultStatus)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {RESULT_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newYearPublished}
                  onChange={(e) => setNewYearPublished(e.target.checked)}
                />
                Publish immediately to Student View
              </label>
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newYearDefault}
                  onChange={(e) => setNewYearDefault(e.target.checked)}
                />
                Set as Default Selected Year
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddYearModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingYear}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1E3D] hover:bg-blue-700 text-white text-xs font-bold disabled:opacity-60"
              >
                {savingYear ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                Create Year
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Admin Preview Modal for Uploaded PDFs (including drafts) */}
      <ToppersPdfViewerModal
        doc={previewPdfDoc}
        isAdminPreview={true}
        onClose={() => setPreviewPdfDoc(null)}
      />
    </div>
  );
};
