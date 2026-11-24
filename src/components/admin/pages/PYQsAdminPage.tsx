import React, { useState } from 'react';
import { AdminPYQItem } from '../../../types/admin';
import { adminService } from '../../../services/adminService';
import {
  BookOpen,
  Plus,
  Trash2,
  Languages,
  Check,
  X,
  Calendar,
  Layers,
} from 'lucide-react';

export const PYQsAdminPage: React.FC = () => {
  const [pyqs, setPyqs] = useState<AdminPYQItem[]>(() => adminService.getConfig().pyqs);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form states
  const [year, setYear] = useState(2024);
  const [examType, setExamType] = useState<'Prelims' | 'Mains'>('Prelims');
  const [paper, setPaper] = useState('GS-1');
  const [subject, setSubject] = useState('Polity');
  const [topic, setTopic] = useState('Preamble & Fundamental Rights');
  const [questionText, setQuestionText] = useState('');
  const [opt0, setOpt0] = useState('');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [opt3, setOpt3] = useState('');
  const [correctOpt, setCorrectOpt] = useState(0);
  const [answerEn, setAnswerEn] = useState('');
  const [answerTe, setAnswerTe] = useState('');
  const [answerHi, setAnswerHi] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleAddPYQ = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim() || !answerEn.trim()) return;

    const created = adminService.addPYQ({
      year: Number(year),
      examType,
      paper,
      subject,
      topic,
      questionText: questionText.trim(),
      options: examType === 'Prelims' ? [opt0.trim(), opt1.trim(), opt2.trim(), opt3.trim()] : undefined,
      correctOptionIndex: examType === 'Prelims' ? correctOpt : undefined,
      modelAnswerEnglish: answerEn.trim(),
      modelAnswerTelugu: answerTe.trim() || undefined,
      modelAnswerHindi: answerHi.trim() || undefined,
    });

    setPyqs(adminService.getConfig().pyqs);
    setIsAddModalOpen(false);
    showToast(`PYQ Question (${year}) added to archives!`);

    // Reset
    setQuestionText('');
    setAnswerEn('');
    setAnswerTe('');
    setAnswerHi('');
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this PYQ question?')) {
      adminService.deletePYQ(id);
      setPyqs(adminService.getConfig().pyqs);
      showToast('PYQ deleted');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">🏛️</span>
            <h1 className="text-xl font-bold text-[#0F172A] tracking-tight">PYQ Archives Manager</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Manage 10–15 years of Prelims & Mains UPSC questions with official explanations and multilingual solutions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add PYQ Question</span>
        </button>
      </div>

      {/* Questions List */}
      <div className="space-y-3">
        {pyqs.map((q) => (
          <div
            key={q.id}
            className="p-5 bg-white border border-slate-200 rounded-2xl shadow-2xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                  UPSC {q.year} {q.examType}
                </span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700">
                  {q.paper} · {q.subject}
                </span>
                <span className="text-xs text-slate-400 font-medium truncate max-w-xs">
                  {q.topic}
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleDelete(q.id)}
                className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm font-semibold text-slate-900 leading-relaxed whitespace-pre-line">
              {q.questionText}
            </p>

            {/* Prelims Options */}
            {q.options && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {q.options.map((opt, i) => (
                  <div
                    key={i}
                    className={`p-2 rounded-xl border ${
                      q.correctOptionIndex === i
                        ? 'border-emerald-300 bg-emerald-50/70 font-semibold text-emerald-900'
                        : 'border-slate-200 bg-[#FAFBFD] text-slate-700'
                    }`}
                  >
                    <span className="font-bold mr-1.5">{String.fromCharCode(65 + i)}.</span>
                    {opt}
                    {q.correctOptionIndex === i && (
                      <span className="ml-2 text-[10px] text-emerald-700 font-bold">✓ Key</span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Multilingual Model Answers */}
            <div className="p-3 bg-[#FAFBFD] border border-slate-100 rounded-xl space-y-2 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-slate-800 text-[11px]">
                <Languages className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Model Answer & Official Explanations</span>
              </div>
              <div className="text-slate-700">
                <span className="font-semibold text-slate-900 block text-[10px] uppercase">English:</span>
                <p className="mt-0.5 leading-relaxed">{q.modelAnswerEnglish}</p>
              </div>
              {q.modelAnswerTelugu && (
                <div className="text-slate-700 pt-1 border-t border-slate-200/50">
                  <span className="font-semibold text-slate-900 block text-[10px] uppercase">Telugu (తెలుగు):</span>
                  <p className="mt-0.5 leading-relaxed font-sans">{q.modelAnswerTelugu}</p>
                </div>
              )}
              {q.modelAnswerHindi && (
                <div className="text-slate-700 pt-1 border-t border-slate-200/50">
                  <span className="font-semibold text-slate-900 block text-[10px] uppercase">Hindi (हिंदी):</span>
                  <p className="mt-0.5 leading-relaxed font-sans">{q.modelAnswerHindi}</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add PYQ Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-[#FAFBFD]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
                  <BookOpen className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-slate-800">Add Question to PYQ Archives</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddPYQ} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Year</label>
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    min={2010}
                    max={2026}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Exam Type</label>
                  <select
                    value={examType}
                    onChange={(e) => setExamType(e.target.value as 'Prelims' | 'Mains')}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Prelims">Prelims (MCQ)</option>
                    <option value="Mains">Mains (Descriptive)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Paper</label>
                  <select
                    value={paper}
                    onChange={(e) => setPaper(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="GS-1">GS-1</option>
                    <option value="GS-2">GS-2</option>
                    <option value="GS-3">GS-3</option>
                    <option value="GS-4">GS-4</option>
                    <option value="CSAT">CSAT</option>
                    <option value="Essay">Essay</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Topic</label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Question Stem *</label>
                <textarea
                  rows={2}
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              {examType === 'Prelims' && (
                <div className="space-y-1.5 p-3 bg-[#FAFBFD] rounded-xl border border-slate-200">
                  <label className="block font-semibold text-slate-700">Options (Select Correct Radio)</label>
                  {[
                    { val: opt0, set: setOpt0, idx: 0, label: 'A' },
                    { val: opt1, set: setOpt1, idx: 1, label: 'B' },
                    { val: opt2, set: setOpt2, idx: 2, label: 'C' },
                    { val: opt3, set: setOpt3, idx: 3, label: 'D' },
                  ].map((o) => (
                    <div key={o.idx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="correctOptPYQ"
                        checked={correctOpt === o.idx}
                        onChange={() => setCorrectOpt(o.idx)}
                        className="accent-[#2563EB]"
                      />
                      <span className="font-bold text-slate-400 w-4">{o.label}.</span>
                      <input
                        type="text"
                        value={o.val}
                        onChange={(e) => o.set(e.target.value)}
                        className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded-lg bg-white"
                        required
                      />
                    </div>
                  ))}
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Model Answer / Explanation (English) *</label>
                <textarea
                  rows={2}
                  value={answerEn}
                  onChange={(e) => setAnswerEn(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Model Answer (Telugu - Optional)</label>
                <textarea
                  rows={2}
                  value={answerTe}
                  onChange={(e) => setAnswerTe(e.target.value)}
                  placeholder="తెలుగు వివరణ..."
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Model Answer (Hindi - Optional)</label>
                <textarea
                  rows={2}
                  value={answerHi}
                  onChange={(e) => setAnswerHi(e.target.value)}
                  placeholder="हिंदी व्याख्या..."
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-semibold shadow-xs"
                >
                  Save PYQ Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white text-xs px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 z-50 animate-in fade-in slide-in-from-bottom-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
