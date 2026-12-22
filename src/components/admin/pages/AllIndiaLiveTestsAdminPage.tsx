import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Globe,
  Plus,
  Save,
  Trash2,
  Trophy,
  Upload,
} from 'lucide-react';
import type {
  LiveTestCategory,
  LiveTestEvent,
  LiveTestLeaderboardEntry,
  LiveTestMode,
  LiveTestQuestionItem,
  LiveTestRegistration,
  LiveTestSectionType,
  LiveTestSeriesProgramConfig,
} from '../../../types/allIndiaLiveTests';
import { allIndiaLiveTestsService } from '../../../services/allIndiaLiveTestsService';
import { useAdminExam } from '../../../context/AdminExamContext';
import { ExamScope, matchesExamFilter } from '../../../types/examination';

type AdminTab = 'tests' | 'questions' | 'programs' | 'registrations' | 'rankings';

export const AllIndiaLiveTestsAdminPage: React.FC = () => {
  const { adminExam } = useAdminExam();
  const [tab, setTab] = useState<AdminTab>('tests');
  const [tests, setTests] = useState<LiveTestEvent[]>([]);
  const [programConfig, setProgramConfig] = useState<LiveTestSeriesProgramConfig | null>(null);
  const [registrations, setRegistrations] = useState<LiveTestRegistration[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  // Create / Edit Test Drawer
  const [editingTest, setEditingTest] = useState<Partial<LiveTestEvent> | null>(null);

  // Question Manager State
  const [qTestId, setQTestId] = useState('');
  const [questions, setQuestions] = useState<LiveTestQuestionItem[]>([]);
  const [bulkText, setBulkText] = useState('');
  const [savingQuestions, setSavingQuestions] = useState(false);

  // Rankings Viewer State
  const [rankTestId, setRankTestId] = useState('');
  const [leaderboard, setLeaderboard] = useState<LiveTestLeaderboardEntry[]>([]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const ov = await allIndiaLiveTestsService.adminGetOverview();
      setTests(ov.tests || []);
      setProgramConfig(ov.programConfig);
      setRegistrations(ov.registrations || []);
      setPayments(ov.payments || []);
      if (!qTestId && ov.tests?.[0]?.id) setQTestId(ov.tests[0].id);
      if (!rankTestId && ov.tests?.[0]?.id) setRankTestId(ov.tests[0].id);
    } catch (err: any) {
      setNotice(err?.message || 'Failed to load All India Live Tests management data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (tab === 'questions' && qTestId) {
      allIndiaLiveTestsService.adminGetQuestions(qTestId).then(setQuestions).catch(() => {});
    }
  }, [tab, qTestId]);

  useEffect(() => {
    if (tab === 'rankings' && rankTestId) {
      allIndiaLiveTestsService.adminGetLeaderboard(rankTestId).then(setLeaderboard).catch(() => {});
    }
  }, [tab, rankTestId]);

  const paidRegs = registrations.filter((r) => r.status === 'paid');
  const totalRevenue = paidRegs.reduce((sum, r) => sum + Number(r.amountPaidInr || 0), 0);

  const openNewTest = () => {
    const today = new Date().toISOString().slice(0, 10);
    setEditingTest({
      examId: adminExam,
      title: '',
      description: '',
      sectionType: 'weekly',
      mode: 'prelims',
      category: 'Prelims GS',
      examDate: today,
      startTime: '09:30',
      durationMinutes: 120,
      totalQuestions: 100,
      maxMarks: 200,
      marksPerCorrect: 2,
      negativeMarks: 0.66,
      language: 'English / Hindi',
      feeInr: programConfig?.weeklyDefaultFeeInr ?? 49,
      eligibilityCriteria: 'Open to all UPSC CSE aspirants.',
      instructionsHtml: '<p>Read every question carefully before locking answers.</p>',
      isPublished: true,
      resultsPublished: false,
    });
  };

  const handleSaveTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTest?.title?.trim()) return;
    await allIndiaLiveTestsService.adminSaveTest(editingTest);
    setEditingTest(null);
    setNotice('Live examination schedule saved.');
    await loadAll();
  };

  const handleAddEmptyQuestion = () => {
    const t = tests.find((x) => x.id === qTestId);
    const nextNum = questions.length + 1;
    setQuestions((prev) => [
      ...prev,
      {
        id: `lq-new-${Date.now()}-${nextNum}`,
        questionNumber: nextNum,
        subject: 'General Studies',
        topic: t?.category || 'Prelims GS',
        questionText: '',
        options:
          t?.mode === 'prelims'
            ? [
                { key: 'A', text: '' },
                { key: 'B', text: '' },
                { key: 'C', text: '' },
                { key: 'D', text: '' },
              ]
            : [],
        correctOption: 'A',
        explanation: '',
        marks: t?.marksPerCorrect ?? 2,
        negativeMarks: t?.negativeMarks ?? 0.66,
        wordLimit: 250,
      },
    ]);
  };

  const handleBulkCsvImport = () => {
    // Expected simple CSV rows: questionText | optA | optB | optC | optD | correctOption(A-D) | subject | topic
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    const t = tests.find((x) => x.id === qTestId);
    const startNum = questions.length;
    const imported: LiveTestQuestionItem[] = lines.map((line, i) => {
      const cols = line.split('|').map((c) => c.trim());
      return {
        id: `lq-imp-${Date.now()}-${i}`,
        questionNumber: startNum + i + 1,
        questionText: cols[0] || line,
        options: [
          { key: 'A', text: cols[1] || 'Option A' },
          { key: 'B', text: cols[2] || 'Option B' },
          { key: 'C', text: cols[3] || 'Option C' },
          { key: 'D', text: cols[4] || 'Option D' },
        ],
        correctOption: (['A', 'B', 'C', 'D'].includes((cols[5] || '').toUpperCase())
          ? cols[5].toUpperCase()
          : 'A') as 'A' | 'B' | 'C' | 'D',
        subject: cols[6] || 'General Studies',
        topic: cols[7] || 'UPSC Live Test',
        explanation: cols[8] || '',
        marks: t?.marksPerCorrect ?? 2,
        negativeMarks: t?.negativeMarks ?? 0.66,
      };
    });
    setQuestions((prev) => [...prev, ...imported]);
    setBulkText('');
    setNotice(`Staged ${imported.length} imported questions. Click "Save Question Paper" to persist.`);
  };

  const handleSaveQuestions = async () => {
    if (!qTestId) return;
    setSavingQuestions(true);
    try {
      const saved = await allIndiaLiveTestsService.adminSaveQuestions(qTestId, questions);
      setQuestions(saved);
      setNotice(`Saved ${saved.length} questions for this All India Live Test.`);
    } finally {
      setSavingQuestions(false);
    }
  };

  const handleSavePrograms = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!programConfig) return;
    const saved = await allIndiaLiveTestsService.adminSaveProgramConfig(programConfig);
    setProgramConfig(saved);
    setNotice('Weekly, Scholarship & Daily Series settings saved.');
  };

  return (
    <div className="space-y-5 text-xs text-[#F4F7FC]">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#141B26] border border-[#293A52] rounded-2xl p-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1677F8]/15 border border-[#1677F8]/40 text-[#3294FF] flex items-center justify-center">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-black text-white">ALL INDIA LIVE TEST SERIES MANAGEMENT</h1>
            <p className="text-[#A6B1C2]">
              Schedule Weekly, Monthly Scholarship, Daily Revision & Pre-Final Grand Tests independently of Practice CMS.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openNewTest}
          className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2563EB] text-white font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule New Live Test</span>
        </button>
      </div>

      {notice && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-semibold flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> {notice}
          </span>
          <button type="button" onClick={() => setNotice('')} className="underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Overview Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-[#141B26] border border-[#293A52]">
          <div className="text-[#A6B1C2]">Total Live Tests</div>
          <div className="text-xl font-black text-white mt-1">{tests.length}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#141B26] border border-[#293A52]">
          <div className="text-[#A6B1C2]">Published Tests</div>
          <div className="text-xl font-black text-[#3294FF] mt-1">{tests.filter((t) => t.isPublished).length}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#141B26] border border-[#293A52]">
          <div className="text-[#A6B1C2]">Verified Registrations</div>
          <div className="text-xl font-black text-emerald-400 mt-1">{paidRegs.length}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#141B26] border border-[#293A52]">
          <div className="text-[#A6B1C2]">Registration Revenue</div>
          <div className="text-xl font-black text-amber-300 mt-1">₹{totalRevenue}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'tests' as AdminTab, label: 'Tests & Schedules' },
          { id: 'questions' as AdminTab, label: 'Question Bank' },
          { id: 'programs' as AdminTab, label: 'Weekly / Scholarship / Daily Config' },
          { id: 'registrations' as AdminTab, label: 'Registrations & Payments' },
          { id: 'rankings' as AdminTab, label: 'Results & National Rankings' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl font-bold border cursor-pointer ${
              tab === t.id
                ? 'bg-[#1677F8] border-[#3294FF] text-white'
                : 'bg-[#141B26] border-[#293A52] text-[#A6B1C2] hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-8 text-center text-[#A6B1C2]">Loading Live Tests configuration...</div>
      ) : tab === 'tests' ? (
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#0B121D] text-[#A6B1C2] border-b border-[#293A52]">
                <tr>
                  <th className="p-3">Test Title</th>
                  <th className="p-3">Program / Mode</th>
                  <th className="p-3">Schedule</th>
                  <th className="p-3">Fee</th>
                  <th className="p-3">Registered</th>
                  <th className="p-3">Visibility</th>
                  <th className="p-3">Results</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#293A52]/70">
                {tests
                  .filter((t) =>
                    adminExam === 'SHARED'
                      ? true
                      : matchesExamFilter(t.examId || 'UPSC_CSE', adminExam)
                  )
                  .map((t) => (
                  <tr key={t.id} className="hover:bg-[#172235]/60">
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#1677F8]/20 text-[#3294FF] border border-[#1677F8]/30">
                          {t.examId === 'APPSC_GROUP_1' ? 'APPSC' : t.examId === 'TGPSC_GROUP_1' ? 'TGPSC' : t.examId === 'SHARED' ? 'SHARED' : 'UPSC'}
                        </span>
                        <span className="font-bold text-white">{t.title}</span>
                      </div>
                      <div className="text-[11px] text-[#A6B1C2]">{t.category} · {t.totalQuestions} Qs / {t.maxMarks} Marks</div>
                    </td>
                    <td className="p-3 capitalize">
                      <span className="px-2 py-0.5 rounded bg-[#172235] border border-[#293A52] text-[#3294FF] font-semibold">
                        {t.sectionType.replace('_', ' ')} ({t.mode})
                      </span>
                    </td>
                    <td className="p-3 text-[#CBD5E1]">
                      <div>{t.examDate} · {t.startTime} IST</div>
                      <div className="text-[10.5px] text-[#A6B1C2]">{t.durationMinutes} Mins</div>
                    </td>
                    <td className="p-3 font-bold text-white">₹{t.feeInr}</td>
                    <td className="p-3 font-bold text-emerald-400">{t.registeredCount ?? 0}</td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={async () => {
                          await allIndiaLiveTestsService.adminSaveTest({ id: t.id, isPublished: !t.isPublished });
                          loadAll();
                        }}
                        className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 cursor-pointer ${
                          t.isPublished ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-600/20 text-slate-300'
                        }`}
                      >
                        {t.isPublished ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        <span>{t.isPublished ? 'Published' : 'Draft'}</span>
                      </button>
                    </td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={async () => {
                          await allIndiaLiveTestsService.adminPublishResults(t.id, !t.resultsPublished);
                          loadAll();
                        }}
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                          t.resultsPublished ? 'bg-[#1677F8]/20 text-[#3294FF]' : 'bg-[#0B121D] text-[#A6B1C2]'
                        }`}
                      >
                        {t.resultsPublished ? 'Published' : 'Hidden'}
                      </button>
                    </td>
                    <td className="p-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setQTestId(t.id);
                            setTab('questions');
                          }}
                          className="p-1.5 rounded-lg bg-[#172235] border border-[#293A52] text-[#3294FF] cursor-pointer"
                          title="Manage Questions"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingTest(t)}
                          className="p-1.5 rounded-lg bg-[#172235] border border-[#293A52] text-white cursor-pointer"
                          title="Edit Test"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!confirm(`Delete "${t.title}"?`)) return;
                            await allIndiaLiveTestsService.adminDeleteTest(t.id);
                            loadAll();
                          }}
                          className="p-1.5 rounded-lg bg-[#172235] border border-[#293A52] text-rose-400 cursor-pointer"
                          title="Delete Test"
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
      ) : tab === 'questions' ? (
        <div className="space-y-4">
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#A6B1C2]">Select Live Test:</span>
              <select
                value={qTestId}
                onChange={(e) => setQTestId(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white font-semibold"
              >
                {tests.map((t) => (
                  <option key={t.id} value={t.id}>{t.title} ({t.mode})</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAddEmptyQuestion}
                className="px-3 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-white font-bold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Question
              </button>
              <button
                type="button"
                disabled={savingQuestions}
                onClick={handleSaveQuestions}
                className="px-4 py-2 rounded-xl bg-[#1677F8] text-white font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> {savingQuestions ? 'Saving...' : 'Save Question Paper'}
              </button>
            </div>
          </div>

          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 space-y-2">
            <div className="font-bold text-white flex items-center gap-1.5">
              <Upload className="w-4 h-4 text-[#3294FF]" /> Bulk Pipe-Delimited Import (Question | OptA | OptB | OptC | OptD | Correct(A-D) | Subject | Topic)
            </div>
            <textarea
              rows={3}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder="Which Article guarantees Constitutional Remedies?|Art 14|Art 21|Art 32|Art 51|C|Polity|Fundamental Rights"
              className="w-full p-3 rounded-xl bg-[#080C13] border border-[#293A52] text-white font-mono text-[11px]"
            />
            <button
              type="button"
              onClick={handleBulkCsvImport}
              className="px-3.5 py-1.5 rounded-lg bg-[#172235] border border-[#293A52] text-[#3294FF] font-bold cursor-pointer"
            >
              Parse & Append Questions
            </button>
          </div>

          <div className="space-y-3">
            {questions.map((q, idx) => (
              <div key={q.id} className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#3294FF]">Question {q.questionNumber}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={q.subject}
                      onChange={(e) => {
                        const val = e.target.value;
                        setQuestions((prev) => prev.map((x, i) => (i === idx ? { ...x, subject: val } : x)));
                      }}
                      placeholder="Subject"
                      className="px-2.5 py-1 rounded-lg bg-[#080C13] border border-[#293A52] text-white w-36"
                    />
                    <button
                      type="button"
                      onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-rose-400 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={q.questionText}
                  onChange={(e) => {
                    const val = e.target.value;
                    setQuestions((prev) => prev.map((x, i) => (i === idx ? { ...x, questionText: val } : x)));
                  }}
                  placeholder="Enter question statement..."
                  className="w-full p-2.5 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
                />
                {q.options && q.options.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => (
                      <div key={opt.key} className="flex items-center gap-2">
                        <span className="font-bold text-[#A6B1C2] w-4">{opt.key}.</span>
                        <input
                          type="text"
                          value={opt.text}
                          onChange={(e) => {
                            const val = e.target.value;
                            setQuestions((prev) =>
                              prev.map((x, i) =>
                                i === idx
                                  ? {
                                      ...x,
                                      options: (x.options || []).map((o, oi) => (oi === oIdx ? { ...o, text: val } : o)),
                                    }
                                  : x
                              )
                            );
                          }}
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#080C13] border border-[#293A52] text-white"
                        />
                      </div>
                    ))}
                    <div className="flex items-center gap-2 sm:col-span-2">
                      <span className="font-bold text-[#A6B1C2]">Correct Key:</span>
                      <select
                        value={q.correctOption || 'A'}
                        onChange={(e) => {
                          const val = e.target.value as 'A' | 'B' | 'C' | 'D';
                          setQuestions((prev) => prev.map((x, i) => (i === idx ? { ...x, correctOption: val } : x)));
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#080C13] border border-[#293A52] text-white font-bold"
                      >
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                        <option value="D">D</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : tab === 'programs' && programConfig ? (
        <form onSubmit={handleSavePrograms} className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-4">
          <div className="font-bold text-sm text-white flex items-center gap-2 border-b border-[#293A52] pb-2.5">
            <Award className="w-4 h-4 text-amber-400" /> Weekly, Scholarship & Daily Series Settings
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[#A6B1C2] font-bold mb-1">Weekly Default Participation Fee (₹)</label>
              <input
                type="number"
                value={programConfig.weeklyDefaultFeeInr}
                onChange={(e) => setProgramConfig({ ...programConfig, weeklyDefaultFeeInr: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-bold mb-1">Monthly Scholarship Schedule</label>
              <input
                type="text"
                value={programConfig.scholarshipMonthlySchedule}
                onChange={(e) => setProgramConfig({ ...programConfig, scholarshipMonthlySchedule: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[#A6B1C2] font-bold mb-1">Scholarship Eligibility Criteria</label>
              <input
                type="text"
                value={programConfig.scholarshipEligibility}
                onChange={(e) => setProgramConfig({ ...programConfig, scholarshipEligibility: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-bold mb-1">Daily Series Title</label>
              <input
                type="text"
                value={programConfig.dailySeriesTitle}
                onChange={(e) => setProgramConfig({ ...programConfig, dailySeriesTitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Daily Active From</label>
                <input
                  type="date"
                  value={programConfig.dailySeriesActiveFrom}
                  onChange={(e) => setProgramConfig({ ...programConfig, dailySeriesActiveFrom: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
                />
              </div>
              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Daily Active To</label>
                <input
                  type="date"
                  value={programConfig.dailySeriesActiveTo}
                  onChange={(e) => setProgramConfig({ ...programConfig, dailySeriesActiveTo: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
                />
              </div>
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={programConfig.dailySeriesEnabled}
              onChange={(e) => setProgramConfig({ ...programConfig, dailySeriesEnabled: e.target.checked })}
            />
            <span className="font-bold text-white">Daily Examination Series Active</span>
          </label>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2563EB] text-white font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save Program Settings
          </button>
        </form>
      ) : tab === 'registrations' ? (
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 space-y-3">
          <div className="font-bold text-white">All Live Test Registrations & Payment Records ({registrations.length} registrations, {payments.length} orders)</div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-[#293A52] text-[#A6B1C2]">
                <tr>
                  <th className="py-2 pr-3">Receipt</th>
                  <th className="py-2 pr-3">Candidate</th>
                  <th className="py-2 pr-3">State / District</th>
                  <th className="py-2 pr-3">Test</th>
                  <th className="py-2 pr-3">Transaction ID</th>
                  <th className="py-2 pr-3">Fee</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#293A52]/60">
                {registrations.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2 pr-3 font-mono text-[#3294FF]">{r.receiptNumber}</td>
                    <td className="py-2 pr-3 font-bold text-white">{r.candidateName}</td>
                    <td className="py-2 pr-3 text-[#A6B1C2]">{r.state} / {r.district}</td>
                    <td className="py-2 pr-3 text-[#E2E8F0]">{tests.find((x) => x.id === r.testId)?.title || r.testId}</td>
                    <td className="py-2 pr-3 font-mono text-[#A6B1C2]">{r.paymentId}</td>
                    <td className="py-2 pr-3 font-bold text-emerald-400">₹{r.amountPaidInr}</td>
                    <td className="py-2 uppercase font-bold text-emerald-300">{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              <select
                value={rankTestId}
                onChange={(e) => setRankTestId(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white font-semibold"
              >
                {tests.map((t) => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </div>
            {rankTestId && (
              <div className="flex items-center gap-2">
                <a
                  href={allIndiaLiveTestsService.getAdminExportCsvUrl(rankTestId)}
                  className="px-3.5 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-[#3294FF] font-bold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Export CSV Report
                </a>
              </div>
            )}
          </div>
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 overflow-x-auto">
            {leaderboard.length === 0 ? (
              <div className="py-6 text-center text-[#A6B1C2]">No completed participant attempts recorded for this test yet.</div>
            ) : (
              <table className="w-full text-left">
                <thead className="border-b border-[#293A52] text-[#A6B1C2]">
                  <tr>
                    <th className="py-2 pr-3">National Rank</th>
                    <th className="py-2 pr-3">Candidate</th>
                    <th className="py-2 pr-3">Score</th>
                    <th className="py-2 pr-3">Accuracy</th>
                    <th className="py-2">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#293A52]/60">
                  {leaderboard.map((e) => (
                    <tr key={e.rank}>
                      <td className="py-2 pr-3 font-black text-amber-300">#{e.rank}</td>
                      <td className="py-2 pr-3 font-bold text-white">{e.candidateName}</td>
                      <td className="py-2 pr-3 text-[#3294FF] font-bold">{e.score} / {e.maxMarks}</td>
                      <td className="py-2 pr-3 text-emerald-400">{e.accuracyPercent}%</td>
                      <td className="py-2 text-[#A6B1C2]">{new Date(e.submittedAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Create / Edit Test Modal */}
      {editingTest && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveTest}
            className="w-full max-w-2xl bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-3.5 max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#293A52] pb-2.5">
              <h3 className="text-sm font-bold text-white">
                {editingTest.id ? 'Edit Live Test' : 'Create New All India Live Test'}
              </h3>
              <button type="button" onClick={() => setEditingTest(null)} className="text-[#A6B1C2] hover:text-white cursor-pointer">
                Close
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-[#A6B1C2] mb-1">Examination Workspace</label>
                <select
                  value={editingTest.examId || 'UPSC_CSE'}
                  onChange={(e) => setEditingTest({ ...editingTest, examId: e.target.value as ExamScope })}
                  className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
                >
                  <option value="UPSC_CSE">UPSC Civil Services</option>
                  <option value="APPSC_GROUP_1">APPSC Group I</option>
                  <option value="TGPSC_GROUP_1">TGPSC Group I</option>
                  <option value="SHARED">Shared Across Exams</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-[#A6B1C2] mb-1">Test Title</label>
                <input
                  required
                  type="text"
                  value={editingTest.title || ''}
                  onChange={(e) => setEditingTest({ ...editingTest, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#A6B1C2] mb-1">Program Section</label>
                <select
                  value={editingTest.sectionType || 'weekly'}
                  onChange={(e) => setEditingTest({ ...editingTest, sectionType: e.target.value as LiveTestSectionType })}
                  className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
                >
                  <option value="weekly">Weekly All India Test</option>
                  <option value="scholarship">Monthly Scholarship Test</option>
                  <option value="daily_series">Daily Exam Series</option>
                  <option value="pre_final_grand">Pre-Final Grand Test</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-[#A6B1C2] mb-1">Exam Mode & Category</label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={editingTest.mode || 'prelims'}
                    onChange={(e) => setEditingTest({ ...editingTest, mode: e.target.value as LiveTestMode })}
                    className="px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
                  >
                    <option value="prelims">Prelims</option>
                    <option value="mains">Mains</option>
                    <option value="optional">Optional</option>
                  </select>
                  <select
                    value={editingTest.category || 'Prelims GS'}
                    onChange={(e) => setEditingTest({ ...editingTest, category: e.target.value as LiveTestCategory })}
                    className="px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
                  >
                    <option value="Prelims GS">Prelims GS</option>
                    <option value="CSAT">CSAT</option>
                    <option value="Mains GS">Mains GS</option>
                    <option value="Essay">Essay</option>
                    <option value="Subject-Specific">Subject-Specific</option>
                    <option value="Optional">Optional</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-[#A6B1C2] mb-1">Exam Date & Start Time</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={editingTest.examDate || ''}
                    onChange={(e) => setEditingTest({ ...editingTest, examDate: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
                  />
                  <input
                    type="time"
                    value={editingTest.startTime || '09:30'}
                    onChange={(e) => setEditingTest({ ...editingTest, startTime: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold text-[#A6B1C2] mb-1">Fee (₹)</label>
                  <input
                    type="number"
                    value={editingTest.feeInr ?? 49}
                    onChange={(e) => setEditingTest({ ...editingTest, feeInr: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#A6B1C2] mb-1">Duration (m)</label>
                  <input
                    type="number"
                    value={editingTest.durationMinutes ?? 120}
                    onChange={(e) => setEditingTest({ ...editingTest, durationMinutes: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#A6B1C2] mb-1">Questions</label>
                  <input
                    type="number"
                    value={editingTest.totalQuestions ?? 100}
                    onChange={(e) => setEditingTest({ ...editingTest, totalQuestions: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                <div>
                  <label className="block font-bold text-[#A6B1C2] mb-1">Max Marks</label>
                  <input
                    type="number"
                    value={editingTest.maxMarks ?? 200}
                    onChange={(e) => setEditingTest({ ...editingTest, maxMarks: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#A6B1C2] mb-1">+Marks / Q</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editingTest.marksPerCorrect ?? 2}
                    onChange={(e) => setEditingTest({ ...editingTest, marksPerCorrect: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#A6B1C2] mb-1">Negative Marks</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingTest.negativeMarks ?? 0.66}
                    onChange={(e) => setEditingTest({ ...editingTest, negativeMarks: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-[#A6B1C2] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editingTest.description || ''}
                  onChange={(e) => setEditingTest({ ...editingTest, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white"
                />
              </div>
            </div>
            <div className="flex items-center gap-5 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingTest.isPublished)}
                  onChange={(e) => setEditingTest({ ...editingTest, isPublished: e.target.checked })}
                />
                <span>Published to Students</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingTest.resultsPublished)}
                  onChange={(e) => setEditingTest({ ...editingTest, resultsPublished: e.target.checked })}
                />
                <span>Results & National Rank Published</span>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingTest(null)}
                className="px-4 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-[#A6B1C2] font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2563EB] text-white font-bold cursor-pointer"
              >
                Save Live Test
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
