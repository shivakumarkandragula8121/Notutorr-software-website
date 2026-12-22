import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  CmsAwpConfig,
  CmsAwpQuestion,
} from '../../../../types/practiceCms';
import { practiceCmsService } from '../../../../services/practiceCmsService';
import { AdminRichTextEditor } from '../../components/AdminRichTextEditor';

interface DailyAwpCmsTabProps {
  awpConfig: CmsAwpConfig;
  questions: CmsAwpQuestion[];
  onChangeConfig: (next: CmsAwpConfig) => void;
  onSaveConfig: (publishNow: boolean) => Promise<void>;
  onRefresh: () => Promise<void>;
  onToast: (msg: string, isError?: boolean) => void;
}

export const DailyAwpCmsTab: React.FC<DailyAwpCmsTabProps> = ({
  awpConfig,
  questions,
  onChangeConfig,
  onSaveConfig,
  onRefresh,
  onToast,
}) => {
  const [newWordPreset, setNewWordPreset] = useState('');
  const [newMarksPreset, setNewMarksPreset] = useState('');
  const [editingQ, setEditingQ] = useState<Partial<CmsAwpQuestion> | null>(null);
  const [expectedInput, setExpectedInput] = useState('');
  const [saving, setSaving] = useState(false);

  const addWordPreset = () => {
    const n = Number(newWordPreset);
    if (!n || n < 50 || awpConfig.wordLimitPresets.includes(n)) return;
    onChangeConfig({
      ...awpConfig,
      wordLimitPresets: [...awpConfig.wordLimitPresets, n].sort((a, b) => a - b),
    });
    setNewWordPreset('');
  };

  const addMarksPreset = () => {
    const n = Number(newMarksPreset);
    if (!n || n < 5 || awpConfig.marksPresets.includes(n)) return;
    onChangeConfig({
      ...awpConfig,
      marksPresets: [...awpConfig.marksPresets, n].sort((a, b) => a - b),
    });
    setNewMarksPreset('');
  };

  const handleSaveQ = async (publishNow: boolean) => {
    if (!editingQ?.questionText?.trim()) {
      onToast('Daily question text is required.', true);
      return;
    }
    setSaving(true);
    try {
      await practiceCmsService.saveAwpQuestion({
        ...editingQ,
        status: publishNow ? 'published' : editingQ.status || 'draft',
      });
      await onRefresh();
      setEditingQ(null);
      onToast(publishNow ? 'Daily AWP question published.' : 'Daily AWP draft saved.');
    } catch (err: any) {
      onToast(err?.message || 'Failed to save Daily AWP question.', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="p-5 rounded-2xl bg-[#172235] border border-[#293A52] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#293A52] pb-3">
          <div>
            <h3 className="text-sm font-bold text-[#F4F7FC]">
              Daily Answer Writing Practice (AWP) Configuration
            </h3>
            <p className="text-[11px] text-[#778397]">
              Configure Essay, GS I–IV, Optional I–II categories, editable word-limit &amp; marks presets, separate writing vs upload timers, and session lock rules.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSaveConfig(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#293A52] bg-[#141B26] text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Draft</span>
            </button>
            <button
              type="button"
              onClick={() => onSaveConfig(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Publish AWP Config</span>
            </button>
          </div>
        </div>

        {/* Presets & Upload Window */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* Word Limit Presets */}
          <div className="p-4 rounded-xl bg-[#141B26] border border-[#293A52] space-y-3">
            <div className="font-bold text-[#F4F7FC]">Word-Limit Presets</div>
            <div className="flex flex-wrap gap-1.5">
              {awpConfig.wordLimitPresets.map((wl) => (
                <span
                  key={wl}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC] font-mono"
                >
                  {wl}w
                  <button
                    type="button"
                    onClick={() =>
                      onChangeConfig({
                        ...awpConfig,
                        wordLimitPresets: awpConfig.wordLimitPresets.filter((x) => x !== wl),
                      })
                    }
                    className="text-rose-400 hover:text-rose-300"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-1.5">
              <input
                type="number"
                value={newWordPreset}
                onChange={(e) => setNewWordPreset(e.target.value)}
                placeholder="Custom words (e.g. 300)"
                className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
              />
              <button
                type="button"
                onClick={addWordPreset}
                className="px-3 py-1.5 rounded-lg bg-[#1677F8] text-white font-bold cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          {/* Marks Presets */}
          <div className="p-4 rounded-xl bg-[#141B26] border border-[#293A52] space-y-3">
            <div className="font-bold text-[#F4F7FC]">Marks Presets</div>
            <div className="flex flex-wrap gap-1.5">
              {awpConfig.marksPresets.map((m) => (
                <span
                  key={m}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC] font-mono"
                >
                  {m}M
                  <button
                    type="button"
                    onClick={() =>
                      onChangeConfig({
                        ...awpConfig,
                        marksPresets: awpConfig.marksPresets.filter((x) => x !== m),
                      })
                    }
                    className="text-rose-400 hover:text-rose-300"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-1.5">
              <input
                type="number"
                value={newMarksPreset}
                onChange={(e) => setNewMarksPreset(e.target.value)}
                placeholder="Custom marks (e.g. 25)"
                className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
              />
              <button
                type="button"
                onClick={addMarksPreset}
                className="px-3 py-1.5 rounded-lg bg-[#1677F8] text-white font-bold cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          {/* Separate Upload Window & Session Rules */}
          <div className="p-4 rounded-xl bg-[#141B26] border border-[#293A52] space-y-2.5">
            <div className="font-bold text-[#F4F7FC] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>Upload Window &amp; Session Rules</span>
            </div>
            <label className="flex items-center justify-between gap-2">
              <span className="text-[#A6B1C2]">Upload Timer (Minutes)</span>
              <input
                type="number"
                min={1}
                value={awpConfig.uploadWindowMinutes}
                onChange={(e) =>
                  onChangeConfig({ ...awpConfig, uploadWindowMinutes: Number(e.target.value) })
                }
                className="w-20 px-2.5 py-1 rounded bg-[#172235] border border-[#293A52] text-right text-[#F4F7FC]"
              />
            </label>
            <label className="flex items-center gap-2 text-[#A6B1C2]">
              <input
                type="checkbox"
                checked={awpConfig.allowEarlyFinishToUpload}
                onChange={(e) =>
                  onChangeConfig({ ...awpConfig, allowEarlyFinishToUpload: e.target.checked })
                }
              />
              <span>Allow finishing writing early to start upload</span>
            </label>
            <label className="flex items-center gap-2 text-[#A6B1C2]">
              <input
                type="checkbox"
                checked={awpConfig.lockSessionOnExpiry}
                onChange={(e) =>
                  onChangeConfig({ ...awpConfig, lockSessionOnExpiry: e.target.checked })
                }
              />
              <span>Strictly lock session when upload expires</span>
            </label>
            <label className="flex items-center gap-2 text-[#A6B1C2]">
              <input
                type="checkbox"
                checked={awpConfig.allowLateHistoryUpload}
                onChange={(e) =>
                  onChangeConfig({ ...awpConfig, allowLateHistoryUpload: e.target.checked })
                }
              />
              <span>Allow late sheet upload in My History</span>
            </label>
          </div>
        </div>

        {/* Category Matrix & Timer Matrix */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          {/* Categories */}
          <div className="p-4 rounded-xl bg-[#141B26] border border-[#293A52] space-y-2.5">
            <div className="font-bold text-[#F4F7FC]">AWP Paper Categories Availability</div>
            <div className="space-y-2">
              {awpConfig.categories.map((cat, idx) => (
                <div key={cat.id} className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52]">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={cat.enabled}
                      onChange={(e) => {
                        const next = [...awpConfig.categories];
                        next[idx] = { ...cat, enabled: e.target.checked };
                        onChangeConfig({ ...awpConfig, categories: next });
                      }}
                    />
                    <span className="font-semibold text-[#F4F7FC]">{cat.label}</span>
                  </label>
                  <span className="text-[10px] text-[#778397]">
                    {cat.wordLimits.join('/')}w · {cat.marksOptions.join('/')}M
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Timer Matrix */}
          <div className="p-4 rounded-xl bg-[#141B26] border border-[#293A52] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#F4F7FC]">Writing Duration Matrix (Word Limit × Marks)</span>
              <button
                type="button"
                onClick={() =>
                  onChangeConfig({
                    ...awpConfig,
                    timerMatrix: [
                      ...awpConfig.timerMatrix,
                      {
                        wordLimit: awpConfig.wordLimitPresets[0] || 150,
                        marks: awpConfig.marksPresets[0] || 10,
                        writingMinutes: 9,
                      },
                    ],
                  })
                }
                className="px-2 py-1 rounded bg-[#172235] border border-[#293A52] text-[10px] font-bold text-[#3294FF] cursor-pointer"
              >
                + Add Rule
              </button>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {awpConfig.timerMatrix.map((rule, idx) => (
                <div key={idx} className="grid grid-cols-4 gap-2 items-center bg-[#172235] p-2 rounded-lg border border-[#293A52]">
                  <input
                    type="number"
                    value={rule.wordLimit}
                    onChange={(e) => {
                      const next = [...awpConfig.timerMatrix];
                      next[idx] = { ...rule, wordLimit: Number(e.target.value) };
                      onChangeConfig({ ...awpConfig, timerMatrix: next });
                    }}
                    className="px-2 py-1 rounded bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
                    title="Word limit"
                  />
                  <input
                    type="number"
                    value={rule.marks}
                    onChange={(e) => {
                      const next = [...awpConfig.timerMatrix];
                      next[idx] = { ...rule, marks: Number(e.target.value) };
                      onChangeConfig({ ...awpConfig, timerMatrix: next });
                    }}
                    className="px-2 py-1 rounded bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
                    title="Marks"
                  />
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      value={rule.writingMinutes}
                      onChange={(e) => {
                        const next = [...awpConfig.timerMatrix];
                        next[idx] = { ...rule, writingMinutes: Number(e.target.value) };
                        onChangeConfig({ ...awpConfig, timerMatrix: next });
                      }}
                      className="w-full px-2 py-1 rounded bg-[#141B26] border border-[#293A52] text-[#3294FF] font-bold"
                    />
                    <span className="text-[10px] text-[#778397]">m</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeConfig({
                        ...awpConfig,
                        timerMatrix: awpConfig.timerMatrix.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-right text-rose-400 text-[11px] font-semibold"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Scheduled Daily Questions Bank */}
      <div className="rounded-2xl bg-[#172235] border border-[#293A52] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#293A52] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#3294FF]" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4F7FC]">
              Daily Question Bank &amp; Scheduling ({questions.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              setEditingQ({
                categoryId: 'gs-1',
                subject: 'General Studies I',
                topic: '',
                questionText: '',
                wordLimit: 150,
                maxMarks: 10,
                writingDurationMinutes: 7,
                modelAnswerHtml: '',
                expectedPoints: [],
                evaluationRubric: { focus: '' },
                publishDate: new Date().toISOString().slice(0, 10),
                expiryDate: null,
                status: 'draft',
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Schedule Daily Question</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#141B26] border-b border-[#293A52] text-[10px] uppercase tracking-wider text-[#778397]">
                <th className="py-3 px-4 font-bold">Category / Subject</th>
                <th className="py-3 px-3 font-bold">Question Text</th>
                <th className="py-3 px-3 font-bold text-center">Words / Marks</th>
                <th className="py-3 px-3 font-bold text-center">Timer</th>
                <th className="py-3 px-3 font-bold">Schedule Window</th>
                <th className="py-3 px-3 font-bold">Status</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#293A52]/70">
              {questions.map((q) => (
                <tr key={q.id} className="hover:bg-[#1B293D]/60">
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#F4F7FC]">{q.subject}</div>
                    <div className="text-[10px] text-[#778397]">{q.categoryId.toUpperCase()} · {q.topic}</div>
                  </td>
                  <td className="py-3 px-3 max-w-md">
                    <p className="line-clamp-2 text-[#F4F7FC]">{q.questionText}</p>
                  </td>
                  <td className="py-3 px-3 text-center font-mono text-[#A6B1C2]">
                    {q.wordLimit}w · {q.maxMarks}M
                  </td>
                  <td className="py-3 px-3 text-center font-mono font-bold text-[#3294FF]">
                    {q.writingDurationMinutes}m
                  </td>
                  <td className="py-3 px-3 text-[11px] text-[#A6B1C2] whitespace-nowrap">
                    {q.publishDate || 'Immediate'} → {q.expiryDate || 'No Expiry'}
                  </td>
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
                          await practiceCmsService.setAwpStatus(q.id, next);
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
                          await practiceCmsService.deleteAwpQuestion(q.id);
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
            </tbody>
          </table>
        </div>
      </div>

      {/* DAILY AWP QUESTION EDITOR MODAL */}
      {editingQ && (
        <div className="fixed inset-0 z-[70] bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-2xl bg-[#141B26] border border-[#293A52] p-6 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#293A52] pb-3">
              <h3 className="text-base font-bold text-[#F4F7FC]">
                {editingQ.id ? `Edit Daily AWP (${editingQ.id})` : 'Schedule Daily Practice Question'}
              </h3>
              <button type="button" onClick={() => setEditingQ(null)} className="text-[#A6B1C2]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-[#A6B1C2]">Category</span>
                <select
                  value={editingQ.categoryId || 'gs-1'}
                  onChange={(e) => {
                    const cat = awpConfig.categories.find((c) => c.id === e.target.value);
                    setEditingQ({
                      ...editingQ,
                      categoryId: e.target.value,
                      subject: cat?.label || editingQ.subject,
                    });
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                >
                  {awpConfig.categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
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
                <span className="text-[#A6B1C2]">Writing Duration (Mins)</span>
                <input
                  type="number"
                  value={editingQ.writingDurationMinutes ?? 7}
                  onChange={(e) => setEditingQ({ ...editingQ, writingDurationMinutes: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#A6B1C2]">Word Limit</span>
                <input
                  type="number"
                  value={editingQ.wordLimit ?? 150}
                  onChange={(e) => setEditingQ({ ...editingQ, wordLimit: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#A6B1C2]">Max Marks</span>
                <input
                  type="number"
                  value={editingQ.maxMarks ?? 10}
                  onChange={(e) => setEditingQ({ ...editingQ, maxMarks: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="text-[#A6B1C2]">Publish Date</span>
                  <input
                    type="date"
                    value={editingQ.publishDate || ''}
                    onChange={(e) => setEditingQ({ ...editingQ, publishDate: e.target.value || null })}
                    className="w-full px-2 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#A6B1C2]">Expiry Date</span>
                  <input
                    type="date"
                    value={editingQ.expiryDate || ''}
                    onChange={(e) => setEditingQ({ ...editingQ, expiryDate: e.target.value || null })}
                    className="w-full px-2 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
                  />
                </label>
              </div>
            </div>

            <label className="block space-y-1 text-xs">
              <span className="text-[#A6B1C2] font-semibold">Daily Question Prompt</span>
              <textarea
                rows={4}
                value={editingQ.questionText || ''}
                onChange={(e) => setEditingQ({ ...editingQ, questionText: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
              />
            </label>

            <div className="p-3 rounded-xl bg-[#172235] border border-[#293A52] space-y-2 text-xs">
              <div className="font-bold text-[#F4F7FC]">Expected Points</div>
              <div className="flex gap-2">
                <input
                  value={expectedInput}
                  onChange={(e) => setExpectedInput(e.target.value)}
                  placeholder="Add key evaluation point..."
                  className="flex-1 px-2.5 py-1.5 rounded bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!expectedInput.trim()) return;
                    setEditingQ({
                      ...editingQ,
                      expectedPoints: [...(editingQ.expectedPoints || []), expectedInput.trim()],
                    });
                    setExpectedInput('');
                  }}
                  className="px-3 py-1.5 rounded bg-[#1677F8] text-white font-bold"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(editingQ.expectedPoints || []).map((pt, i) => (
                  <span key={i} className="px-2 py-1 rounded bg-[#141B26] border border-[#293A52] text-[#A6B1C2] inline-flex items-center gap-1.5">
                    {pt}
                    <button
                      type="button"
                      onClick={() =>
                        setEditingQ({
                          ...editingQ,
                          expectedPoints: (editingQ.expectedPoints || []).filter((_, idx) => idx !== i),
                        })
                      }
                      className="text-rose-400"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <AdminRichTextEditor
              label="Model Answer & Rubric Guidance"
              value={editingQ.modelAnswerHtml || ''}
              onChange={(html) => setEditingQ({ ...editingQ, modelAnswerHtml: html })}
              minHeight={130}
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
                onClick={() => handleSaveQ(false)}
                className="px-4 py-2 rounded-xl border border-[#293A52] bg-[#172235] text-xs font-bold text-[#F4F7FC]"
              >
                Save Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveQ(true)}
                className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold"
              >
                Schedule &amp; Publish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
