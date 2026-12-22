import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  Eye,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CmsDifficulty,
  CmsExamPaper,
  CmsPrelimsOption,
  CmsPrelimsQuestion,
  CmsPublishStatus,
} from '../../../../types/practiceCms';
import { practiceCmsService } from '../../../../services/practiceCmsService';
import { AdminRichTextEditor } from '../../components/AdminRichTextEditor';

interface PrelimsCmsTabProps {
  papers: CmsExamPaper[];
  questions: CmsPrelimsQuestion[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string, isError?: boolean) => void;
}

const DEFAULT_CSV_TEMPLATE = `question_number,section_number,subject,topic,subtopic,difficulty,marks,negative_marks,question_text,option_a,option_b,option_c,option_d,correct_option,explanation
1,1,Indian Polity,Fundamental Rights,Article 21,Medium,2,0.6667,"Which Article guarantees Protection of Life and Personal Liberty?","Article 14","Article 19","Article 21","Article 32",C,"Article 21 safeguards life and personal liberty."`;

export const PrelimsCmsTab: React.FC<PrelimsCmsTabProps> = ({
  papers,
  questions,
  onRefresh,
  onToast,
}) => {
  const [activePaperId, setActivePaperId] = useState<'prelims-gs' | 'prelims-csat'>('prelims-gs');
  const currentPaper = useMemo(
    () => papers.find((p) => p.id === activePaperId) || papers.find((p) => p.category === 'prelims'),
    [papers, activePaperId]
  );

  // Paper Settings State
  const [paperDraft, setPaperDraft] = useState<CmsExamPaper | null>(currentPaper || null);
  React.useEffect(() => {
    if (currentPaper) setPaperDraft(currentPaper);
  }, [currentPaper]);

  // Question Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | CmsPublishStatus>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | CmsDifficulty>('all');

  // Editor & Modals State
  const [editingQ, setEditingQ] = useState<Partial<CmsPrelimsQuestion> | null>(null);
  const [previewQ, setPreviewQ] = useState<CmsPrelimsQuestion | null>(null);
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvText, setCsvText] = useState('');
  const [csvAutoPublish, setCsvAutoPublish] = useState(false);
  const [csvReport, setCsvReport] = useState<{
    totalRows: number;
    importedCount: number;
    failedCount: number;
    errors: Array<{ rowNumber: number; message: string }>;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const paperQuestions = useMemo(() => {
    return questions
      .filter((q) => q.paperId === activePaperId)
      .filter((q) => {
        if (statusFilter !== 'all' && q.status !== statusFilter) return false;
        if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
        if (
          searchQuery.trim() &&
          !q.questionText.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !q.subject.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !q.id.toLowerCase().includes(searchQuery.toLowerCase())
        ) {
          return false;
        }
        return true;
      });
  }, [questions, activePaperId, statusFilter, difficultyFilter, searchQuery]);

  const handleSavePaperConfig = async (publishNow: boolean) => {
    if (!paperDraft) return;
    setSaving(true);
    try {
      await practiceCmsService.updatePaper(paperDraft.id, paperDraft, publishNow);
      await onRefresh();
      onToast(publishNow ? 'Prelims paper configuration published.' : 'Prelims paper draft saved.');
    } catch (err: any) {
      onToast(err?.message || 'Failed to update paper configuration.', true);
    } finally {
      setSaving(false);
    }
  };

  const openNewQuestion = () => {
    setEditingQ({
      paperId: activePaperId,
      questionNumber: questions.filter((q) => q.paperId === activePaperId).length + 1,
      sectionNumber: 1,
      questionText: '',
      questionImageUrl: '',
      options: [
        { key: 'A', text: '' },
        { key: 'B', text: '' },
        { key: 'C', text: '' },
        { key: 'D', text: '' },
      ],
      correctOption: 'A',
      explanationHtml: '',
      subject: activePaperId === 'prelims-gs' ? 'Indian Polity' : 'Reading Comprehension',
      topic: 'General',
      subtopic: '',
      difficulty: 'Medium',
      marks: paperDraft?.marksPerCorrect ?? (activePaperId === 'prelims-csat' ? 2.5 : 2),
      negativeMarks: paperDraft?.negativeMarks ?? (activePaperId === 'prelims-csat' ? 0.8333 : 0.6667),
      status: 'draft',
    });
  };

  const handleSaveQuestion = async (publishNow = false) => {
    if (!editingQ?.questionText?.trim()) {
      onToast('Question text cannot be empty.', true);
      return;
    }
    setSaving(true);
    try {
      await practiceCmsService.savePrelimsQuestion({
        ...editingQ,
        status: publishNow ? 'published' : editingQ.status || 'draft',
      });
      await onRefresh();
      setEditingQ(null);
      onToast(publishNow ? 'Prelims question saved & published.' : 'Prelims question saved.');
    } catch (err: any) {
      onToast(err?.message || 'Failed to save question.', true);
    } finally {
      setSaving(false);
    }
  };

  const handleAddOption = () => {
    if (!editingQ) return;
    const cur = editingQ.options || [];
    const nextLetter = String.fromCharCode(65 + cur.length);
    if (cur.length >= 6) return;
    setEditingQ({ ...editingQ, options: [...cur, { key: nextLetter, text: '' }] });
  };

  const handleRemoveOption = (key: string) => {
    if (!editingQ) return;
    const cur = (editingQ.options || []).filter((o) => o.key !== key);
    if (cur.length < 2) return;
    const reindexed = cur.map((o, idx) => ({ ...o, key: String.fromCharCode(65 + idx) }));
    setEditingQ({
      ...editingQ,
      options: reindexed,
      correctOption: reindexed.some((o) => o.key === editingQ.correctOption) ? editingQ.correctOption : 'A',
    });
  };

  const handleDownloadCsvTemplate = () => {
    const blob = new Blob([DEFAULT_CSV_TEMPLATE], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `notutorr-${activePaperId}-import-template.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBulkCsvUpload = async () => {
    if (!csvText.trim()) return;
    setSaving(true);
    try {
      const report = await practiceCmsService.bulkImportPrelimsCsv(activePaperId, csvText, csvAutoPublish);
      setCsvReport(report);
      await onRefresh();
      onToast(`Imported ${report.importedCount} of ${report.totalRows} rows.`);
    } catch (err: any) {
      onToast(err?.message || 'Bulk CSV import failed.', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Paper Selector Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {[
            { id: 'prelims-gs' as const, label: 'A. General Studies Paper I' },
            { id: 'prelims-csat' as const, label: 'B. CSAT Paper II' },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActivePaperId(p.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                activePaperId === p.id
                  ? 'bg-[#1677F8] border-[#3294FF] text-white'
                  : 'bg-[#172235] border-[#293A52] text-[#A6B1C2] hover:text-[#F4F7FC]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setCsvReport(null);
              setCsvModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#293A52] bg-[#172235] text-xs font-semibold text-[#F4F7FC] hover:border-[#3294FF] cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#3294FF]" />
            <span>Bulk CSV Import</span>
          </button>
          <button
            type="button"
            onClick={openNewQuestion}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Prelims Question</span>
          </button>
        </div>
      </div>

      {/* Paper Configuration Form */}
      {paperDraft && (
        <div className="p-5 rounded-2xl bg-[#172235] border border-[#293A52] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#293A52] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#F4F7FC]">{paperDraft.title} · Paper Configuration</h3>
              <p className="text-[11px] text-[#778397]">
                Published Version v{paperDraft.publishedVersion} · Changes take effect immediately for new exams once published.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSavePaperConfig(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#293A52] bg-[#141B26] text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Draft</span>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSavePaperConfig(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Publish Paper Config</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-[#A6B1C2]">Paper Title</span>
              <input
                value={paperDraft.title}
                onChange={(e) => setPaperDraft({ ...paperDraft, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-[#A6B1C2]">Total Questions</span>
              <input
                type="number"
                value={paperDraft.totalQuestions}
                onChange={(e) => setPaperDraft({ ...paperDraft, totalQuestions: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-[#A6B1C2]">Maximum Marks</span>
              <input
                type="number"
                value={paperDraft.maxMarks}
                onChange={(e) => setPaperDraft({ ...paperDraft, maxMarks: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-[#A6B1C2]">Duration (Minutes)</span>
              <input
                type="number"
                value={paperDraft.durationMinutes}
                onChange={(e) => setPaperDraft({ ...paperDraft, durationMinutes: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-[#A6B1C2]">Marks / Correct Answer</span>
              <input
                type="number"
                step="0.1"
                value={paperDraft.marksPerCorrect}
                onChange={(e) => setPaperDraft({ ...paperDraft, marksPerCorrect: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-[#A6B1C2]">Negative Marks / Wrong</span>
              <input
                type="number"
                step="0.01"
                value={paperDraft.negativeMarks}
                onChange={(e) => setPaperDraft({ ...paperDraft, negativeMarks: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-[#A6B1C2]">Number of Sections</span>
              <input
                type="number"
                value={paperDraft.sectionCount}
                onChange={(e) => setPaperDraft({ ...paperDraft, sectionCount: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-[#A6B1C2]">Availability Status</span>
              <select
                value={paperDraft.availabilityStatus}
                onChange={(e) => setPaperDraft({ ...paperDraft, availabilityStatus: e.target.value as CmsPublishStatus })}
                className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
              >
                <option value="published">Published (Live)</option>
                <option value="draft">Draft (Hidden)</option>
                <option value="unpublished">Unpublished</option>
                <option value="archived">Archived</option>
              </select>
            </label>
          </div>

          <label className="block space-y-1 text-xs">
            <span className="text-[11px] font-semibold text-[#A6B1C2]">Paper Description &amp; Questions Per Section ({paperDraft.questionsPerSection}/section)</span>
            <input
              value={paperDraft.description}
              onChange={(e) => setPaperDraft({ ...paperDraft, description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
            />
          </label>
        </div>
      )}

      {/* Question Bank Filter + Table */}
      <div className="rounded-2xl bg-[#172235] border border-[#293A52] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#293A52] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#778397] absolute left-3 top-2.5" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, question, subject..."
                className="pl-8 pr-3 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
            >
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="unpublished">Unpublished</option>
              <option value="archived">Archived</option>
            </select>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as any)}
              className="px-3 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
            >
              <option value="all">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
          <span className="text-[11px] text-[#778397]">{paperQuestions.length} Questions</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#141B26] border-b border-[#293A52] text-[10px] uppercase tracking-wider text-[#778397]">
                <th className="py-3 px-4 font-bold">Question ID</th>
                <th className="py-3 px-3 font-bold">Question Text</th>
                <th className="py-3 px-3 font-bold">Subject / Topic</th>
                <th className="py-3 px-3 font-bold text-center">Sec</th>
                <th className="py-3 px-3 font-bold">Difficulty</th>
                <th className="py-3 px-3 font-bold text-center">Answer</th>
                <th className="py-3 px-3 font-bold text-center">Marks</th>
                <th className="py-3 px-3 font-bold">Status</th>
                <th className="py-3 px-3 font-bold">Updated</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#293A52]/70">
              {paperQuestions.map((q) => (
                <tr key={q.id} className="hover:bg-[#1B293D]/60 transition-colors">
                  <td className="py-3 px-4 font-mono text-[11px] text-[#3294FF] whitespace-nowrap">
                    <div>{q.id}</div>
                    <div className="text-[10px] text-[#778397]">Q#{q.questionNumber}</div>
                  </td>
                  <td className="py-3 px-3 max-w-xs">
                    <p className="line-clamp-2 text-[#F4F7FC]">{q.questionText}</p>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-[#F4F7FC]">{q.subject}</div>
                    <div className="text-[10px] text-[#778397]">{q.topic}</div>
                  </td>
                  <td className="py-3 px-3 text-center font-mono text-[#A6B1C2]">S{q.sectionNumber}</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded bg-[#141B26] border border-[#293A52] text-[10px] font-semibold text-[#A6B1C2]">
                      {q.difficulty}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center font-mono font-bold text-emerald-400">
                    {q.correctOption}
                  </td>
                  <td className="py-3 px-3 text-center font-mono text-[#F4F7FC]">
                    +{q.marks} / -{q.negativeMarks}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        q.status === 'published'
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : q.status === 'draft'
                            ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                            : 'bg-[#141B26] text-[#778397] border border-[#293A52]'
                      }`}
                    >
                      {q.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-[10px] text-[#778397] whitespace-nowrap">
                    {new Date(q.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setPreviewQ(q)}
                        title="Preview"
                        className="p-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingQ(q)}
                        title="Edit"
                        className="p-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-[#3294FF] hover:border-[#3294FF] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await practiceCmsService.duplicatePrelimsQuestion(q.id);
                          await onRefresh();
                          onToast(`Duplicated ${q.id}`);
                        }}
                        title="Duplicate"
                        className="p-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const next = q.status === 'published' ? 'unpublished' : 'published';
                          await practiceCmsService.setPrelimsStatus(q.id, next);
                          await onRefresh();
                          onToast(`${q.id} marked ${next}.`);
                        }}
                        className="px-2 py-1 rounded-lg bg-[#1677F8]/15 border border-[#1677F8]/40 text-[10px] font-bold text-[#3294FF] cursor-pointer"
                      >
                        {q.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await practiceCmsService.setPrelimsStatus(q.id, 'archived');
                          await onRefresh();
                          onToast(`${q.id} archived.`);
                        }}
                        title="Archive"
                        className="p-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-amber-400 cursor-pointer"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await practiceCmsService.deletePrelimsQuestion(q.id);
                          await onRefresh();
                          onToast(`Deleted ${q.id}.`);
                        }}
                        title="Delete"
                        className="p-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* PRELIMS QUESTION EDITOR MODAL */}
      {editingQ && (
        <div className="fixed inset-0 z-[70] bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-4xl rounded-2xl bg-[#141B26] border border-[#293A52] p-6 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#293A52] pb-3">
              <h3 className="text-base font-bold text-[#F4F7FC]">
                {editingQ.id ? `Edit Prelims Question (${editingQ.id})` : 'Add New Prelims Question'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingQ(null)}
                className="p-1.5 rounded-lg text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-[#A6B1C2]">Question Number</span>
                <input
                  type="number"
                  value={editingQ.questionNumber || 1}
                  onChange={(e) => setEditingQ({ ...editingQ, questionNumber: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#A6B1C2]">Section Assignment</span>
                <input
                  type="number"
                  min={1}
                  value={editingQ.sectionNumber || 1}
                  onChange={(e) => setEditingQ({ ...editingQ, sectionNumber: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#A6B1C2]">Subject</span>
                <input
                  value={editingQ.subject || ''}
                  onChange={(e) => setEditingQ({ ...editingQ, subject: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#A6B1C2]">Topic</span>
                <input
                  value={editingQ.topic || ''}
                  onChange={(e) => setEditingQ({ ...editingQ, topic: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#A6B1C2]">Subtopic</span>
                <input
                  value={editingQ.subtopic || ''}
                  onChange={(e) => setEditingQ({ ...editingQ, subtopic: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#A6B1C2]">Difficulty Level</span>
                <select
                  value={editingQ.difficulty || 'Medium'}
                  onChange={(e) => setEditingQ({ ...editingQ, difficulty: e.target.value as CmsDifficulty })}
                  className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[#A6B1C2]">Marks</span>
                <input
                  type="number"
                  step="0.1"
                  value={editingQ.marks ?? 2}
                  onChange={(e) => setEditingQ({ ...editingQ, marks: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#A6B1C2]">Negative Marks</span>
                <input
                  type="number"
                  step="0.01"
                  value={editingQ.negativeMarks ?? 0.6667}
                  onChange={(e) => setEditingQ({ ...editingQ, negativeMarks: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                />
              </label>
            </div>

            <label className="block space-y-1 text-xs">
              <span className="text-[#A6B1C2] font-semibold">Question Text</span>
              <textarea
                rows={4}
                value={editingQ.questionText || ''}
                onChange={(e) => setEditingQ({ ...editingQ, questionText: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
              />
            </label>

            <div className="space-y-1 text-xs">
              <span className="text-[#A6B1C2] font-semibold">Question Image (Optional URL or Upload)</span>
              <div className="flex flex-wrap gap-2">
                <input
                  value={editingQ.questionImageUrl || ''}
                  onChange={(e) => setEditingQ({ ...editingQ, questionImageUrl: e.target.value })}
                  placeholder="https://... or upload image"
                  className="flex-1 px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const reader = new FileReader();
                    reader.onload = () => setEditingQ({ ...editingQ, questionImageUrl: String(reader.result || '') });
                    reader.readAsDataURL(f);
                  }}
                  className="text-[11px] text-[#A6B1C2]"
                />
              </div>
            </div>

            {/* Dynamic Options A..F + Correct Answer */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#A6B1C2]">Answer Options &amp; Correct Choice</span>
                <button
                  type="button"
                  onClick={handleAddOption}
                  className="px-2.5 py-1 rounded-lg bg-[#172235] border border-[#293A52] text-[11px] font-bold text-[#3294FF] cursor-pointer"
                >
                  + Add Option
                </button>
              </div>
              <div className="space-y-2">
                {(editingQ.options || []).map((opt: CmsPrelimsOption, idx: number) => (
                  <div key={opt.key} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="correctOpt"
                      checked={editingQ.correctOption === opt.key}
                      onChange={() => setEditingQ({ ...editingQ, correctOption: opt.key })}
                    />
                    <span className="w-6 text-xs font-mono font-bold text-[#3294FF]">{opt.key}.</span>
                    <input
                      value={opt.text}
                      onChange={(e) => {
                        const next = [...(editingQ.options || [])];
                        next[idx] = { ...opt, text: e.target.value };
                        setEditingQ({ ...editingQ, options: next });
                      }}
                      placeholder={`Option ${opt.key} text`}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-[#172235] border border-[#293A52] text-xs text-[#F4F7FC]"
                    />
                    {(editingQ.options?.length || 0) > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveOption(opt.key)}
                        className="p-1 text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <AdminRichTextEditor
              label="Detailed Explanation (Rich Text)"
              value={editingQ.explanationHtml || ''}
              onChange={(html) => setEditingQ({ ...editingQ, explanationHtml: html })}
              minHeight={140}
            />

            <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-[#293A52]">
              <button
                type="button"
                onClick={() => setEditingQ(null)}
                className="px-4 py-2 rounded-xl border border-[#293A52] text-xs font-semibold text-[#A6B1C2] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveQuestion(false)}
                className="px-4 py-2 rounded-xl border border-[#293A52] bg-[#172235] text-xs font-bold text-[#F4F7FC] cursor-pointer"
              >
                Save Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveQuestion(true)}
                className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold cursor-pointer"
              >
                Save &amp; Publish Question
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PREVIEW MODAL */}
      {previewQ && (
        <div className="fixed inset-0 z-[70] bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-[#141B26] border border-[#293A52] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#293A52] pb-2">
              <span className="text-xs font-bold text-[#3294FF]">
                Preview · {previewQ.id} · Q#{previewQ.questionNumber}
              </span>
              <button type="button" onClick={() => setPreviewQ(null)} className="text-[#A6B1C2]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#F4F7FC] whitespace-pre-line">{previewQ.questionText}</p>
            {previewQ.questionImageUrl && (
              <img src={previewQ.questionImageUrl} alt="Question diagram" className="max-h-56 rounded-xl border border-[#293A52]" />
            )}
            <div className="space-y-2">
              {previewQ.options.map((o) => (
                <div
                  key={o.key}
                  className={`p-2.5 rounded-xl border text-xs ${
                    o.key === previewQ.correctOption
                      ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
                      : 'border-[#293A52] bg-[#172235] text-[#A6B1C2]'
                  }`}
                >
                  <strong>{o.key}.</strong> {o.text}
                </div>
              ))}
            </div>
            {previewQ.explanationHtml && (
              <div
                className="p-3 rounded-xl bg-[#172235] border border-[#293A52] text-xs text-[#A6B1C2]"
                dangerouslySetInnerHTML={{ __html: previewQ.explanationHtml }}
              />
            )}
          </div>
        </div>
      )}

      {/* BULK CSV IMPORT MODAL */}
      {csvModalOpen && (
        <div className="fixed inset-0 z-[70] bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-3xl rounded-2xl bg-[#141B26] border border-[#293A52] p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#293A52] pb-3">
              <h3 className="text-sm font-bold text-[#F4F7FC]">
                Bulk CSV / Spreadsheet Question Import ({activePaperId})
              </h3>
              <button type="button" onClick={() => setCsvModalOpen(false)} className="text-[#A6B1C2]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={handleDownloadCsvTemplate}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#172235] border border-[#293A52] text-[#3294FF] font-bold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download CSV Import Template</span>
              </button>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  file.text().then(setCsvText);
                }}
                className="text-xs text-[#A6B1C2]"
              />
            </div>

            <textarea
              rows={7}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="Paste CSV rows here or choose a .csv file above..."
              className="w-full p-3 rounded-xl bg-[#172235] border border-[#293A52] font-mono text-[11px] text-[#F4F7FC]"
            />

            <label className="flex items-center gap-2 text-xs text-[#A6B1C2]">
              <input
                type="checkbox"
                checked={csvAutoPublish}
                onChange={(e) => setCsvAutoPublish(e.target.checked)}
              />
              <span>Automatically publish imported valid questions (unchecked = save as Draft)</span>
            </label>

            {csvReport && (
              <div className="p-3 rounded-xl bg-[#172235] border border-[#293A52] space-y-2 text-xs">
                <div className="font-bold text-[#F4F7FC]">
                  Import Summary: {csvReport.importedCount} imported · {csvReport.failedCount} failed (out of {csvReport.totalRows} rows)
                </div>
                {csvReport.errors.length > 0 && (
                  <div className="space-y-1 max-h-32 overflow-y-auto text-rose-300 text-[11px]">
                    {csvReport.errors.map((err, i) => (
                      <div key={i} className="flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>Row {err.rowNumber}: {err.message}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCsvModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#293A52] text-xs font-semibold text-[#A6B1C2] cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                disabled={saving || !csvText.trim()}
                onClick={handleBulkCsvUpload}
                className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Validating & Importing...' : 'Validate & Import CSV'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
