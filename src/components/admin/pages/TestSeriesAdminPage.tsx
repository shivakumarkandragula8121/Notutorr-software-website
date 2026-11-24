import React, { useState } from 'react';
import { AdminMockTest, AdminMockQuestion } from '../../../types/admin';
import { adminService } from '../../../services/adminService';
import {
  FileCheck,
  Plus,
  Trash2,
  Clock,
  Award,
  Calendar,
  Check,
  X,
  HelpCircle,
} from 'lucide-react';

export const TestSeriesAdminPage: React.FC = () => {
  const [tests, setTests] = useState<AdminMockTest[]>(() => adminService.getConfig().testSeries);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [paperType, setPaperType] = useState<AdminMockTest['paperType']>('Prelims GS-1');
  const [totalQuestions, setTotalQuestions] = useState(50);
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [totalMarks, setTotalMarks] = useState(100);
  const [negativeMarks, setNegativeMarks] = useState(0.66);
  const [requiredPlan, setRequiredPlan] = useState<'Free' | 'Basic' | 'Pro' | 'Premium'>('Pro');
  const [scheduledDate, setScheduledDate] = useState('2026-11-29');

  // Initial Question builder
  const [qText, setQText] = useState('Which constitutional amendment introduced the Goods and Services Tax (GST) in India?');
  const [opt0, setOpt0] = useState('99th Constitutional Amendment Act');
  const [opt1, setOpt1] = useState('100th Constitutional Amendment Act');
  const [opt2, setOpt2] = useState('101st Constitutional Amendment Act');
  const [opt3, setOpt3] = useState('102nd Constitutional Amendment Act');
  const [correctOpt, setCorrectOpt] = useState(2);
  const [qExplanation, setQExplanation] = useState('The 101st Constitutional Amendment Act, 2016 paved the way for the introduction of the Goods and Services Tax (GST) in India.');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleCreateTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !qText.trim()) return;

    const initialQ: AdminMockQuestion = {
      id: `q-${Date.now()}`,
      questionNumber: 1,
      questionText: qText.trim(),
      options: [opt0.trim(), opt1.trim(), opt2.trim(), opt3.trim()],
      correctOptionIndex: correctOpt,
      explanation: qExplanation.trim(),
      subject: 'Indian Polity & Governance',
      difficulty: 'medium',
    };

    const created = adminService.addMockTest({
      title: title.trim(),
      paperType,
      totalQuestions: Number(totalQuestions),
      durationMinutes: Number(durationMinutes),
      totalMarks: Number(totalMarks),
      negativeMarksPerWrong: Number(negativeMarks),
      requiredPlan,
      scheduledDate,
      isLive: true,
      questions: [initialQ],
    });

    setTests(adminService.getConfig().testSeries);
    setIsAddModalOpen(false);
    showToast(`Mock test "${created.title}" published live!`);

    // Reset
    setTitle('');
  };

  const handleDelete = (id: string, itemTitle: string) => {
    if (window.confirm(`Delete mock test "${itemTitle}"?`)) {
      adminService.deleteMockTest(id);
      setTests(adminService.getConfig().testSeries);
      showToast('Mock test deleted');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">✍️</span>
            <h1 className="text-xl font-bold text-[#0F172A] tracking-tight">Test Series & Exam Manager</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Create, schedule and manage simulated Prelims MCQs and Mains answer writing test papers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Test Paper</span>
        </button>
      </div>

      {/* Tests Grid */}
      <div className="space-y-3">
        {tests.map((test) => (
          <div
            key={test.id}
            className="p-5 bg-white border border-slate-200 rounded-2xl shadow-2xs hover:shadow-sm transition-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-2 min-w-0">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                  {test.paperType}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white ${
                  test.requiredPlan === 'Premium' ? 'bg-amber-600' : 'bg-purple-600'
                }`}>
                  {test.requiredPlan} Plan
                </span>
                <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  Scheduled: {test.scheduledDate}
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900">{test.title}</h3>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                  {test.totalQuestions} Questions ({test.questions.length} created)
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {test.durationMinutes} Minutes
                </span>
                <span className="flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-slate-400" />
                  {test.totalMarks} Marks (-{test.negativeMarksPerWrong})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-200 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Live in Test Series
              </span>
              <button
                type="button"
                onClick={() => handleDelete(test.id, test.title)}
                className="p-1.5 text-red-500 hover:bg-red-50 rounded-xl cursor-pointer"
                title="Delete Test"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Test Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-[#FAFBFD]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
                  <FileCheck className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-slate-800">Create New Mock Test & Question Paper</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTest} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Test Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. All-India Mock 2: Modern Indian History & Art"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Paper Type</label>
                  <select
                    value={paperType}
                    onChange={(e) => setPaperType(e.target.value as AdminMockTest['paperType'])}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] bg-white cursor-pointer"
                  >
                    <option value="Prelims GS-1">Prelims GS-1 (General Studies)</option>
                    <option value="CSAT Paper-2">CSAT Paper-2 (Aptitude)</option>
                    <option value="Mains GS-1">Mains GS-1</option>
                    <option value="Mains GS-2">Mains GS-2</option>
                    <option value="Mains GS-3">Mains GS-3</option>
                    <option value="Mains GS-4">Mains GS-4 (Ethics)</option>
                    <option value="Essay">Mains Essay Paper</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Required Subscription</label>
                  <select
                    value={requiredPlan}
                    onChange={(e) => setRequiredPlan(e.target.value as AdminMockTest['requiredPlan'])}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] bg-white cursor-pointer"
                  >
                    <option value="Pro">Pro Plan (₹249/mo)</option>
                    <option value="Premium">Premium Plan (₹499/mo)</option>
                    <option value="Basic">Basic Plan (₹99/mo)</option>
                    <option value="Free">Free Open Mock</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Total Questions</label>
                  <input
                    type="number"
                    value={totalQuestions}
                    onChange={(e) => setTotalQuestions(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Duration (Mins)</label>
                  <input
                    type="number"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Total Marks</label>
                  <input
                    type="number"
                    value={totalMarks}
                    onChange={(e) => setTotalMarks(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              {/* Initial Question Builder */}
              <div className="p-3 bg-[#FAFBFD] border border-slate-200 rounded-xl space-y-3">
                <span className="font-bold text-slate-800 block text-xs">
                  Initial Question 1 (MCQ & Answer Key)
                </span>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Question Stem *</label>
                  <textarea
                    rows={2}
                    value={qText}
                    onChange={(e) => setQText(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] text-slate-500">Options & Correct Answer Radio</label>
                  {[
                    { val: opt0, set: setOpt0, idx: 0, label: 'A' },
                    { val: opt1, set: setOpt1, idx: 1, label: 'B' },
                    { val: opt2, set: setOpt2, idx: 2, label: 'C' },
                    { val: opt3, set: setOpt3, idx: 3, label: 'D' },
                  ].map((o) => (
                    <div key={o.idx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="correctOpt"
                        checked={correctOpt === o.idx}
                        onChange={() => setCorrectOpt(o.idx)}
                        className="accent-[#2563EB] cursor-pointer"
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

                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Conceptual Explanation Key</label>
                  <textarea
                    rows={2}
                    value={qExplanation}
                    onChange={(e) => setQExplanation(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-semibold shadow-xs cursor-pointer"
                >
                  Publish Test Live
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
