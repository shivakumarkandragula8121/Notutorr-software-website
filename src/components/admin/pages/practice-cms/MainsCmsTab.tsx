import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  CmsDifficulty,
  CmsExamPaper,
  CmsMainsQuestion,
  CmsPublishStatus,
  CmsSectionSlot,
} from '../../../../types/practiceCms';
import { practiceCmsService } from '../../../../services/practiceCmsService';
import { AdminRichTextEditor } from '../../components/AdminRichTextEditor';

interface MainsCmsTabProps {
  papers: CmsExamPaper[];
  questions: CmsMainsQuestion[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string, isError?: boolean) => void;
}

export const MainsCmsTab: React.FC<MainsCmsTabProps> = ({
  papers,
  questions,
  onRefresh,
  onToast,
}) => {
  const mainsPapers = useMemo(
    () => papers.filter((p) => p.category === 'mains').sort((a, b) => a.paperOrder - b.paperOrder),
    [papers]
  );

  const [selectedPaperId, setSelectedPaperId] = useState<string>('gs-1');
  const currentPaper = useMemo(
    () => mainsPapers.find((p) => p.id === selectedPaperId) || mainsPapers[0],
    [mainsPapers, selectedPaperId]
  );

  const [paperDraft, setPaperDraft] = useState<CmsExamPaper | null>(currentPaper || null);
  React.useEffect(() => {
    if (currentPaper) setPaperDraft(currentPaper);
  }, [currentPaper]);

  const [searchQuery, setSearchQuery] = useState('');
  const [editingQ, setEditingQ] = useState<Partial<CmsMainsQuestion> | null>(null);
  const [keyPointInput, setKeyPointInput] = useState('');
  const [subQInput, setSubQInput] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const paperQuestions = useMemo(() => {
    return questions
      .filter((q) => q.paperId === selectedPaperId)
      .filter(
        (q) =>
          !searchQuery.trim() ||
          q.questionText.toLowerCase().includes(searchQuery.toLowerCase()) ||
          q.subject.toLowerCase().includes(searchQuery.toLowerCase())
      );
  }, [questions, selectedPaperId, searchQuery]);

  const handleSavePaper = async (publishNow: boolean) => {
    if (!paperDraft) return;
    setSaving(true);
    try {
      await practiceCmsService.updatePaper(paperDraft.id, paperDraft, publishNow);
      await onRefresh();
      onToast(publishNow ? `${paperDraft.title} published.` : `${paperDraft.title} saved as draft.`);
    } catch (err: any) {
      onToast(err?.message || 'Failed to save paper settings.', true);
    } finally {
      setSaving(false);
    }
  };

  const handleAddSectionSlot = () => {
    if (!paperDraft) return;
    const next: CmsSectionSlot = {
      sectionName: `Section ${paperDraft.sectionStructure.length + 1}`,
      questionCount: 5,
      marksPerQuestion: 15,
      wordLimit: 250,
    };
    setPaperDraft({
      ...paperDraft,
      sectionStructure: [...paperDraft.sectionStructure, next],
    });
  };

  const openNewQuestion = () => {
    setEditingQ({
      paperId: selectedPaperId,
      questionNumber: questions.filter((q) => q.paperId === selectedPaperId).length + 1,
      sectionLabel: currentPaper?.sectionStructure?.[0]?.sectionName || 'Section A',
      subject: currentPaper?.title || 'General Studies',
      topic: '',
      questionText: '',
      attachments: [],
      subquestions: [],
      marks: currentPaper?.sectionStructure?.[0]?.marksPerQuestion || 15,
      wordLimit: currentPaper?.sectionStructure?.[0]?.wordLimit || 250,
      difficulty: 'Medium',
      modelAnswerHtml: '',
      expectedKeyPoints: [],
      evaluationRubric: { focus: '', directive: 'Examine' },
      status: 'draft',
    });
  };

  const handleSaveQuestion = async (publishNow: boolean) => {
    if (!editingQ?.questionText?.trim()) {
      onToast('Question text is required.', true);
      return;
    }
    setSaving(true);
    try {
      await practiceCmsService.saveMainsQuestion({
        ...editingQ,
        status: publishNow ? 'published' : editingQ.status || 'draft',
      });
      await onRefresh();
      setEditingQ(null);
      onToast(publishNow ? 'Mains question published.' : 'Mains question draft saved.');
    } catch (err: any) {
      onToast(err?.message || 'Failed to save Mains question.', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 9-Paper Selector Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {mainsPapers.map((p) => {
          const active = p.id === selectedPaperId;
          const qCount = questions.filter((q) => q.paperId === p.id).length;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedPaperId(p.id)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                active
                  ? 'bg-[#1677F8] border-[#3294FF] text-white shadow-sm'
                  : 'bg-[#172235] border-[#293A52] text-[#A6B1C2] hover:text-[#F4F7FC]'
              }`}
            >
              <div className="text-[10px] font-bold uppercase opacity-80 truncate">{p.paperCode}</div>
              <div className="text-xs font-extrabold mt-0.5 truncate">{p.title}</div>
              <div className="text-[10px] mt-1 opacity-85">
                {p.maxMarks}M · {p.durationMinutes}m · {qCount} Qs
              </div>
            </button>
          );
        })}
      </div>

      {/* Paper Independent Configuration Dashboard */}
      {paperDraft && (
        <div className="p-5 rounded-2xl bg-[#172235] border border-[#293A52] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#293A52] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#F4F7FC]">
                {paperDraft.paperCode} – Independent Paper Configuration
              </h3>
              <p className="text-[11px] text-[#778397]">
                Configure arbitrary marks, duration, question count, section structure, and word limits independently per paper.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSavePaper(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#293A52] bg-[#141B26] text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Draft</span>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSavePaper(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Publish Paper</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
            <label className="space-y-1 sm:col-span-2">
              <span className="text-[11px] font-semibold text-[#A6B1C2]">Paper Name</span>
              <input
                value={paperDraft.title}
                onChange={(e) => setPaperDraft({ ...paperDraft, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-[#A6B1C2]">Max Marks</span>
              <input
                type="number"
                value={paperDraft.maxMarks}
                onChange={(e) => setPaperDraft({ ...paperDraft, maxMarks: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-[#A6B1C2]">Duration (Mins)</span>
              <input
                type="number"
                value={paperDraft.durationMinutes}
                onChange={(e) => setPaperDraft({ ...paperDraft, durationMinutes: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-[#A6B1C2]">Question Count</span>
              <input
                type="number"
                value={paperDraft.totalQuestions}
                onChange={(e) => setPaperDraft({ ...paperDraft, totalQuestions: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-[#A6B1C2]">Availability</span>
              <select
                value={paperDraft.availabilityStatus}
                onChange={(e) => setPaperDraft({ ...paperDraft, availabilityStatus: e.target.value as CmsPublishStatus })}
                className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="unpublished">Unpublished</option>
                <option value="archived">Archived</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-[#A6B1C2]">Description</span>
              <input
                value={paperDraft.description}
                onChange={(e) => setPaperDraft({ ...paperDraft, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
              />
            </label>
            <label className="flex items-center gap-2 pt-5">
              <input
                type="checkbox"
                checked={paperDraft.usesOptionalSubject}
                onChange={(e) => setPaperDraft({ ...paperDraft, usesOptionalSubject: e.target.checked })}
              />
              <span className="text-[#A6B1C2] font-semibold">
                Bind dynamically to student’s registered Optional Subject
              </span>
            </label>
          </div>

          {/* Section Structure */}
          <div className="space-y-2 pt-2 border-t border-[#293A52]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#778397]">
                Section Structure &amp; Marks Distribution
              </span>
              <button
                type="button"
                onClick={handleAddSectionSlot}
                className="px-2.5 py-1 rounded-lg bg-[#141B26] border border-[#293A52] text-[11px] font-bold text-[#3294FF] cursor-pointer"
              >
                + Add Section
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {paperDraft.sectionStructure.map((sec, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-[#141B26] border border-[#293A52] grid grid-cols-4 gap-2 text-xs">
                  <input
                    value={sec.sectionName}
                    onChange={(e) => {
                      const next = [...paperDraft.sectionStructure];
                      next[idx] = { ...sec, sectionName: e.target.value };
                      setPaperDraft({ ...paperDraft, sectionStructure: next });
                    }}
                    placeholder="Section name"
                    className="col-span-2 px-2 py-1 rounded bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                  />
                  <input
                    type="number"
                    value={sec.marksPerQuestion}
                    onChange={(e) => {
                      const next = [...paperDraft.sectionStructure];
                      next[idx] = { ...sec, marksPerQuestion: Number(e.target.value) };
                      setPaperDraft({ ...paperDraft, sectionStructure: next });
                    }}
                    placeholder="Marks"
                    title="Marks per question"
                    className="px-2 py-1 rounded bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                  />
                  <input
                    type="number"
                    value={sec.wordLimit || 250}
                    onChange={(e) => {
                      const next = [...paperDraft.sectionStructure];
                      next[idx] = { ...sec, wordLimit: Number(e.target.value) };
                      setPaperDraft({ ...paperDraft, sectionStructure: next });
                    }}
                    placeholder="Words"
                    title="Word limit"
                    className="px-2 py-1 rounded bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mains Question Bank Table */}
      <div className="rounded-2xl bg-[#172235] border border-[#293A52] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#293A52] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4F7FC]">
              {currentPaper?.title} Question Bank ({paperQuestions.length})
            </h3>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#778397] absolute left-3 top-2" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter questions..."
                className="pl-8 pr-3 py-1 rounded-lg bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={openNewQuestion}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Mains Question</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#141B26] border-b border-[#293A52] text-[10px] uppercase tracking-wider text-[#778397]">
                <th className="py-3 px-4 font-bold">Q#</th>
                <th className="py-3 px-3 font-bold">Section &amp; Subject</th>
                <th className="py-3 px-3 font-bold">Question Text</th>
                <th className="py-3 px-3 font-bold text-center">Marks</th>
                <th className="py-3 px-3 font-bold text-center">Word Limit</th>
                <th className="py-3 px-3 font-bold">Status</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#293A52]/70">
              {paperQuestions.map((q) => (
                <tr key={q.id} className="hover:bg-[#1B293D]/60">
                  <td className="py-3 px-4 font-mono text-[#3294FF] font-bold">
                    Q{q.questionNumber}
                    <div className="text-[10px] text-[#778397] font-normal">{q.id}</div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-[#F4F7FC]">{q.subject}</div>
                    <div className="text-[10px] text-[#778397]">{q.sectionLabel} · {q.topic}</div>
                  </td>
                  <td className="py-3 px-3 max-w-md">
                    <p className="line-clamp-2 text-[#F4F7FC]">{q.questionText}</p>
                    {q.subquestions.length > 0 && (
                      <span className="text-[10px] text-[#3294FF]">{q.subquestions.length} subquestions</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-center font-mono font-bold text-[#F4F7FC]">{q.marks}M</td>
                  <td className="py-3 px-3 text-center font-mono text-[#A6B1C2]">{q.wordLimit}w</td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        q.status === 'published'
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      {q.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingQ(q)}
                        className="p-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-[#3294FF] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const next = q.status === 'published' ? 'unpublished' : 'published';
                          await practiceCmsService.setMainsStatus(q.id, next);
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
                          await practiceCmsService.deleteMainsQuestion(q.id);
                          await onRefresh();
                          onToast(`Deleted ${q.id}.`);
                        }}
                        className="p-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {paperQuestions.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-[#778397]">
                    No custom Mains questions configured for {currentPaper?.title} yet. Click “Add Mains Question” above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MAINS QUESTION EDITOR MODAL */}
      {editingQ && (
        <div className="fixed inset-0 z-[70] bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-4xl rounded-2xl bg-[#141B26] border border-[#293A52] p-6 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#293A52] pb-3">
              <h3 className="text-base font-bold text-[#F4F7FC]">
                {editingQ.id ? `Edit Mains Question (${editingQ.id})` : `Add Question to ${currentPaper?.title}`}
              </h3>
              <button type="button" onClick={() => setEditingQ(null)} className="text-[#A6B1C2]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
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
                <span className="text-[#A6B1C2]">Section Label</span>
                <input
                  value={editingQ.sectionLabel || ''}
                  onChange={(e) => setEditingQ({ ...editingQ, sectionLabel: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#A6B1C2]">Difficulty</span>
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
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="text-[#A6B1C2]">Marks</span>
                  <input
                    type="number"
                    value={editingQ.marks ?? 15}
                    onChange={(e) => setEditingQ({ ...editingQ, marks: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#A6B1C2]">Word Limit</span>
                  <input
                    type="number"
                    value={editingQ.wordLimit ?? 250}
                    onChange={(e) => setEditingQ({ ...editingQ, wordLimit: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                  />
                </label>
              </div>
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

            {/* Subquestions & Attachments */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-[#172235] border border-[#293A52] space-y-2">
                <div className="font-bold text-[#F4F7FC]">Subquestions ({editingQ.subquestions?.length || 0})</div>
                <div className="flex gap-1.5">
                  <input
                    value={subQInput}
                    onChange={(e) => setSubQInput(e.target.value)}
                    placeholder="(a) Analyze institutional impact..."
                    className="flex-1 px-2.5 py-1.5 rounded bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!subQInput.trim()) return;
                      setEditingQ({
                        ...editingQ,
                        subquestions: [...(editingQ.subquestions || []), subQInput.trim()],
                      });
                      setSubQInput('');
                    }}
                    className="px-3 py-1.5 rounded bg-[#1677F8] text-white font-bold cursor-pointer"
                  >
                    Add
                  </button>
                </div>
                <div className="space-y-1">
                  {(editingQ.subquestions || []).map((sq, i) => (
                    <div key={i} className="flex items-center justify-between gap-2 bg-[#141B26] px-2.5 py-1 rounded">
                      <span className="text-[#A6B1C2]">{sq}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingQ({
                            ...editingQ,
                            subquestions: (editingQ.subquestions || []).filter((_, idx) => idx !== i),
                          })
                        }
                        className="text-rose-400"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#172235] border border-[#293A52] space-y-2">
                <div className="font-bold text-[#F4F7FC]">Expected Key Points ({editingQ.expectedKeyPoints?.length || 0})</div>
                <div className="flex gap-1.5">
                  <input
                    value={keyPointInput}
                    onChange={(e) => setKeyPointInput(e.target.value)}
                    placeholder="Add expected value point..."
                    className="flex-1 px-2.5 py-1.5 rounded bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!keyPointInput.trim()) return;
                      setEditingQ({
                        ...editingQ,
                        expectedKeyPoints: [...(editingQ.expectedKeyPoints || []), keyPointInput.trim()],
                      });
                      setKeyPointInput('');
                    }}
                    className="px-3 py-1.5 rounded bg-[#1677F8] text-white font-bold cursor-pointer"
                  >
                    Add
                  </button>
                </div>
                <div className="space-y-1">
                  {(editingQ.expectedKeyPoints || []).map((kp, i) => (
                    <div key={i} className="flex items-center justify-between gap-2 bg-[#141B26] px-2.5 py-1 rounded">
                      <span className="text-[#A6B1C2]">{kp}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingQ({
                            ...editingQ,
                            expectedKeyPoints: (editingQ.expectedKeyPoints || []).filter((_, idx) => idx !== i),
                          })
                        }
                        className="text-rose-400"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Question Attachments & Evaluation Rubric Note */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-[#172235] border border-[#293A52] space-y-2">
                <div className="font-bold text-[#F4F7FC]">Question Attachments (Case Data / Maps)</div>
                <div className="flex gap-1.5">
                  <input
                    value={attachmentName}
                    onChange={(e) => setAttachmentName(e.target.value)}
                    placeholder="Exhibit title"
                    className="w-1/3 px-2 py-1.5 rounded bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
                  />
                  <input
                    value={attachmentUrl}
                    onChange={(e) => setAttachmentUrl(e.target.value)}
                    placeholder="File / Image URL"
                    className="flex-1 px-2 py-1.5 rounded bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!attachmentName.trim() || !attachmentUrl.trim()) return;
                      setEditingQ({
                        ...editingQ,
                        attachments: [
                          ...(editingQ.attachments || []),
                          { name: attachmentName.trim(), url: attachmentUrl.trim(), type: 'link' },
                        ],
                      });
                      setAttachmentName('');
                      setAttachmentUrl('');
                    }}
                    className="px-2.5 py-1 rounded bg-[#1677F8] text-white font-bold"
                  >
                    +
                  </button>
                </div>
                {(editingQ.attachments || []).map((att, i) => (
                  <div key={i} className="text-[11px] text-[#3294FF] flex justify-between">
                    <span>{att.name}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingQ({
                          ...editingQ,
                          attachments: (editingQ.attachments || []).filter((_, idx) => idx !== i),
                        })
                      }
                      className="text-rose-400"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <label className="p-3 rounded-xl bg-[#172235] border border-[#293A52] space-y-1">
                <span className="font-bold text-[#F4F7FC]">Evaluation Rubric Focus</span>
                <textarea
                  rows={3}
                  value={editingQ.evaluationRubric?.focus || ''}
                  onChange={(e) =>
                    setEditingQ({
                      ...editingQ,
                      evaluationRubric: { ...(editingQ.evaluationRubric || {}), focus: e.target.value },
                    })
                  }
                  placeholder="Specific scoring directives for AI Examiner (e.g. must cite Sarkaria Commission & Article 356)..."
                  className="w-full px-2.5 py-1.5 rounded bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
                />
              </label>
            </div>

            <AdminRichTextEditor
              label="Model Answer Framework"
              value={editingQ.modelAnswerHtml || ''}
              onChange={(html) => setEditingQ({ ...editingQ, modelAnswerHtml: html })}
              minHeight={140}
            />

            <div className="flex justify-end gap-2 pt-3 border-t border-[#293A52]">
              <button
                type="button"
                onClick={() => setEditingQ(null)}
                className="px-4 py-2 rounded-xl border border-[#293A52] text-xs font-semibold text-[#A6B1C2]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveQuestion(false)}
                className="px-4 py-2 rounded-xl border border-[#293A52] bg-[#172235] text-xs font-bold text-[#F4F7FC]"
              >
                Save Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveQuestion(true)}
                className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold"
              >
                Save &amp; Publish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
