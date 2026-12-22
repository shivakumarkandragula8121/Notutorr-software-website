import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Flame,
  Globe,
  Info,
  Loader2,
  Play,
  Receipt,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import type {
  LiveTestAttempt,
  LiveTestDisplayStatus,
  LiveTestEvent,
  LiveTestLeaderboardEntry,
  LiveTestQuestionItem,
  LiveTestRegistration,
  LiveTestResult,
  LiveTestsDashboardBundle,
} from '../../../types/allIndiaLiveTests';
import { allIndiaLiveTestsService } from '../../../services/allIndiaLiveTestsService';
import { AllIndiaExamRunner } from './AllIndiaExamRunner';
import { useExam } from '../../../context/ExamContext';

type MainTab =
  | 'upcoming'
  | 'weekly'
  | 'scholarship'
  | 'daily_series'
  | 'pre_final_grand'
  | 'my_tests';

type MyTestsSubTab =
  | 'upcoming'
  | 'registered'
  | 'available_start'
  | 'completed'
  | 'results';

interface AllIndiaLiveTestsDashboardProps {
  onBackToTestSeries: () => void;
}

const STATUS_BADGE: Record<LiveTestDisplayStatus, string> = {
  'Registration Open': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
  'Registration Closing Soon': 'bg-amber-500/15 text-amber-300 border-amber-500/35',
  Upcoming: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
  Live: 'bg-rose-500/20 text-rose-300 border-rose-500/45 animate-pulse',
  Completed: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
};

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}

export const AllIndiaLiveTestsDashboard: React.FC<AllIndiaLiveTestsDashboardProps> = ({
  onBackToTestSeries,
}) => {
  const { activeExam, activeMeta } = useExam();
  const [bundle, setBundle] = useState<LiveTestsDashboardBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<MainTab>('upcoming');
  const [mySubTab, setMySubTab] = useState<MyTestsSubTab>('registered');

  // Detail & Payment Modal State
  const [selectedTest, setSelectedTest] = useState<(LiveTestEvent & { computedStatus: LiveTestDisplayStatus }) | null>(null);
  const [candName, setCandName] = useState('');
  const [candEmail, setCandEmail] = useState('');
  const [candState, setCandState] = useState('');
  const [candDistrict, setCandDistrict] = useState('');
  const [candPin, setCandPin] = useState('');
  const [paying, setPaying] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Instructions Modal before Exam Start
  const [startTarget, setStartTarget] = useState<{
    test: LiveTestEvent;
    registration: LiveTestRegistration;
  } | null>(null);
  const [ackInstructions, setAckInstructions] = useState(false);
  const [startingExam, setStartingExam] = useState(false);

  // Active Exam Runner Session
  const [activeRunner, setActiveRunner] = useState<{
    test: LiveTestEvent;
    registration: LiveTestRegistration;
    attempt: LiveTestAttempt;
    questions: LiveTestQuestionItem[];
  } | null>(null);

  // Result & National Leaderboard Modal
  const [leaderboardModal, setLeaderboardModal] = useState<{
    test: LiveTestEvent;
    result?: LiveTestResult | null;
    published: boolean;
    entries: LiveTestLeaderboardEntry[];
    message?: string;
    loading: boolean;
  } | null>(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await allIndiaLiveTestsService.getDashboard(activeExam);
      setBundle(data);
    } catch (err: any) {
      setError(err?.message || 'Unable to load Live Test Series.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    try {
      const profRaw = localStorage.getItem('notutorr_aspirant_profile_v2') || localStorage.getItem('aspirantProfile');
      if (profRaw) {
        const p = JSON.parse(profRaw);
        if (p?.name) setCandName(String(p.name));
        if (p?.email) setCandEmail(String(p.email));
      }
    } catch {}
  }, [activeExam]);

  const regByTest = useMemo(() => {
    const map = new Map<string, LiveTestRegistration>();
    for (const r of bundle?.myRegistrations || []) {
      if (r.status === 'paid') map.set(r.testId, r);
    }
    return map;
  }, [bundle]);

  const attemptByTest = useMemo(() => {
    const map = new Map<string, LiveTestAttempt>();
    for (const a of bundle?.myAttempts || []) {
      map.set(a.testId, a);
    }
    return map;
  }, [bundle]);

  const resultByTest = useMemo(() => {
    const map = new Map<string, LiveTestResult>();
    for (const r of bundle?.myResults || []) {
      map.set(r.testId, r);
    }
    return map;
  }, [bundle]);

  const openTestModal = (test: LiveTestEvent & { computedStatus: LiveTestDisplayStatus }) => {
    setSelectedTest(test);
    setPaymentMessage(null);
  };

  const handleRegisterAndPay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTest) return;
    if (!candName.trim() || !candState.trim() || !candDistrict.trim()) {
      setPaymentMessage({ type: 'err', text: 'Please fill Candidate Name, State, and District.' });
      return;
    }
    setPaying(true);
    setPaymentMessage(null);
    try {
      const res = await allIndiaLiveTestsService.registerAndPay({
        test: selectedTest,
        candidateName: candName.trim(),
        candidateEmail: candEmail.trim(),
        state: candState.trim(),
        district: candDistrict.trim(),
        pinCode: candPin.trim(),
      });
      setPaymentMessage({
        type: 'ok',
        text: `${res.message} Receipt: ${res.registration.receiptNumber}`,
      });
      await loadDashboard();
    } catch (err: any) {
      setPaymentMessage({
        type: 'err',
        text: err?.message || 'Registration payment failed. You can retry safely.',
      });
    } finally {
      setPaying(false);
    }
  };

  const handleConfirmStartExam = async () => {
    if (!startTarget || !ackInstructions) return;
    setStartingExam(true);
    setError('');
    try {
      const started = await allIndiaLiveTestsService.startTest(startTarget.test.id);
      setActiveRunner({
        test: started.test,
        registration: startTarget.registration,
        attempt: started.attempt,
        questions: started.questions,
      });
      setStartTarget(null);
      setAckInstructions(false);
    } catch (err: any) {
      setError(err?.message || 'Unable to start scheduled examination.');
      setStartTarget(null);
    } finally {
      setStartingExam(false);
    }
  };

  const openLeaderboardView = async (test: LiveTestEvent, result?: LiveTestResult | null) => {
    setLeaderboardModal({
      test,
      result: result ?? resultByTest.get(test.id) ?? null,
      published: false,
      entries: [],
      loading: true,
    });
    try {
      const res = await allIndiaLiveTestsService.getLeaderboard(test.id);
      setLeaderboardModal((prev) =>
        prev
          ? {
              ...prev,
              published: res.published,
              entries: res.entries || [],
              message: res.message,
              loading: false,
            }
          : null
      );
    } catch {
      setLeaderboardModal((prev) => (prev ? { ...prev, loading: false, message: 'Failed to load rankings.' } : null));
    }
  };

  const allTests = bundle?.tests || [];
  const programCfg = bundle?.programConfig;

  const filteredTests = useMemo(() => {
    if (activeTab === 'weekly') return allTests.filter((t) => t.sectionType === 'weekly');
    if (activeTab === 'scholarship') return allTests.filter((t) => t.sectionType === 'scholarship');
    if (activeTab === 'daily_series') return allTests.filter((t) => t.sectionType === 'daily_series');
    if (activeTab === 'pre_final_grand') return allTests.filter((t) => t.sectionType === 'pre_final_grand');
    return allTests;
  }, [allTests, activeTab]);

  const myTabTests = useMemo(() => {
    return allTests.filter((t) => {
      const reg = regByTest.get(t.id);
      const att = attemptByTest.get(t.id);
      const isSubmitted = att && att.status !== 'in_progress';
      if (mySubTab === 'upcoming') return t.computedStatus !== 'Completed';
      if (mySubTab === 'registered') return Boolean(reg);
      if (mySubTab === 'available_start') return Boolean(reg) && t.computedStatus === 'Live' && !isSubmitted;
      if (mySubTab === 'completed') return Boolean(isSubmitted);
      if (mySubTab === 'results') return Boolean(isSubmitted) || t.resultsPublished;
      return true;
    });
  }, [allTests, regByTest, attemptByTest, mySubTab]);

  if (activeRunner) {
    return (
      <AllIndiaExamRunner
        test={activeRunner.test}
        registration={activeRunner.registration}
        attempt={activeRunner.attempt}
        questions={activeRunner.questions}
        onCancelBack={() => setActiveRunner(null)}
        onCompleted={async (outcome) => {
          const finishedTest = activeRunner.test;
          setActiveRunner(null);
          await loadDashboard();
          await openLeaderboardView(finishedTest, outcome.result);
        }}
      />
    );
  }

  const renderTestCard = (t: LiveTestEvent & { computedStatus: LiveTestDisplayStatus }) => {
    const reg = regByTest.get(t.id);
    const att = attemptByTest.get(t.id);
    const res = resultByTest.get(t.id);
    const isSubmitted = Boolean(att && att.status !== 'in_progress');
    const regClosed = Date.now() > new Date(t.registrationDeadlineIso).getTime();

    return (
      <div
        key={t.id}
        className="rounded-2xl bg-[#141B26] border border-[#293A52] hover:border-[#3294FF]/60 p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all"
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#172235] border border-[#293A52] text-[10.5px] font-bold text-[#3294FF] uppercase tracking-wide">
              {t.category}{t.optionalSubjectName ? ` · ${t.optionalSubjectName}` : ''}
            </span>
            <span className={`px-2.5 py-0.5 rounded-full border text-[10.5px] font-bold ${STATUS_BADGE[t.computedStatus]}`}>
              {t.computedStatus}
            </span>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#F4F7FC] leading-snug">{t.title}</h3>
            {t.seriesLabel && (
              <div className="text-[11px] font-semibold text-amber-300 mt-0.5">{t.seriesLabel}</div>
            )}
            <p className="text-xs text-[#A6B1C2] mt-1 line-clamp-2">{t.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-[#CBD5E1]">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#3294FF] shrink-0" />
              <span>{t.examDate} · {t.startTime} IST</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#3294FF] shrink-0" />
              <span>{t.durationMinutes} Mins</span>
            </div>
            <div className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[#3294FF] shrink-0" />
              <span>{t.totalQuestions} Qs · {t.maxMarks} Marks</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#3294FF] shrink-0" />
              <span>{t.language}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#293A52]/80 text-[11px]">
            <span className="text-[#A6B1C2]">
              Reg. closes: <strong className="text-[#E2E8F0]">{new Date(t.registrationDeadlineIso).toLocaleDateString()}</strong>
            </span>
            <span className="inline-flex items-center gap-1 text-[#A6B1C2]">
              <Users className="w-3.5 h-3.5 text-[#3294FF]" />
              <span>{t.registeredCount ?? 0} Registered</span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="text-sm font-black text-[#F4F7FC]">
            {t.feeInr > 0 ? `₹${t.feeInr}` : 'FREE'}
            {reg && (
              <span className="ml-2 text-[10.5px] font-bold text-emerald-400">
                ✓ Registered
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openTestModal(t)}
              className="px-3 py-1.5 rounded-xl bg-[#172235] hover:bg-[#1E2C43] border border-[#293A52] text-xs font-semibold text-[#E2E8F0] cursor-pointer"
            >
              Details
            </button>

            {reg ? (
              isSubmitted ? (
                <button
                  type="button"
                  onClick={() => openLeaderboardView(t, res)}
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#1677F8] to-[#2563EB] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span>{t.resultsPublished ? 'Results & Rank' : 'Submitted'}</span>
                </button>
              ) : t.computedStatus === 'Live' ? (
                <button
                  type="button"
                  onClick={() => {
                    setAckInstructions(false);
                    setStartTarget({ test: t, registration: reg });
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Start Examination</span>
                </button>
              ) : (
                <span className="px-3 py-1.5 rounded-xl bg-[#172235] border border-emerald-500/35 text-emerald-300 text-xs font-bold">
                  {t.computedStatus === 'Completed' ? 'Window Closed' : 'Ready on Exam Day'}
                </span>
              )
            ) : (
              <button
                type="button"
                disabled={regClosed || t.computedStatus === 'Completed'}
                onClick={() => openTestModal(t)}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#1677F8] to-[#2563EB] hover:brightness-110 disabled:opacity-45 text-white text-xs font-bold cursor-pointer shadow-sm"
              >
                {regClosed ? 'Registration Closed' : `Register ${t.feeInr > 0 ? `· ₹${t.feeInr}` : ''}`}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full h-full flex flex-col bg-transparent text-[#F4F7FC] overflow-y-auto">
      {/* Top Banner Header */}
      <div className="border-b border-[#293A52] bg-gradient-to-r from-[#0B1424] via-[#111E35] to-[#0B1424] px-4 sm:px-6 py-5 shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={onBackToTestSeries}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3294FF] hover:underline cursor-pointer mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Test Series</span>
            </button>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#1677F8]/15 border border-[#1677F8]/40 text-[#3294FF] flex items-center justify-center">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#F4F7FC]">
                  {activeExam === 'APPSC_GROUP_1'
                    ? 'Andhra Pradesh Group I Live Test Series'
                    : activeExam === 'TGPSC_GROUP_1'
                      ? 'Telangana Group I Live Test Series'
                      : 'All India Live Test Series'}
                </h1>
                <p className="text-xs text-[#A6B1C2]">
                  {activeExam === 'UPSC_CSE'
                    ? 'Compete with aspirants across India. Scheduled examinations, verified registrations & national rankings.'
                    : `Compete with ${activeMeta.stateName} aspirants. Scheduled Group I live exams, verified registrations & state rankings.`}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="px-3 py-2 rounded-xl bg-[#141B26] border border-[#293A52]">
              <span className="text-[#A6B1C2]">My Registrations:</span>{' '}
              <strong className="text-[#3294FF]">{regByTest.size}</strong>
            </div>
            <div className="px-3 py-2 rounded-xl bg-[#141B26] border border-[#293A52]">
              <span className="text-[#A6B1C2]">Attempted:</span>{' '}
              <strong className="text-emerald-400">
                {(bundle?.myAttempts || []).filter((a) => a.status !== 'in_progress').length}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-4 space-y-5">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'upcoming' as MainTab, label: 'All Upcoming Tests', icon: Calendar },
            { id: 'weekly' as MainTab, label: 'Weekly All India Tests', icon: Flame },
            { id: 'scholarship' as MainTab, label: 'Monthly Scholarship Tests', icon: Award },
            { id: 'daily_series' as MainTab, label: 'Daily Exam Series', icon: Sparkles },
            { id: 'pre_final_grand' as MainTab, label: 'Pre-Final Grand Tests', icon: Trophy },
            { id: 'my_tests' as MainTab, label: 'My Live Tests', icon: Receipt },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#1677F8] to-[#2563EB] text-white border-[#3294FF] shadow-sm'
                    : 'bg-[#141B26] border-[#293A52] text-[#A6B1C2] hover:text-white hover:border-[#3294FF]/40'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200 flex items-center justify-between">
            <span>{error}</span>
            <button type="button" onClick={() => setError('')} className="ml-3 text-rose-300 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Section-specific Highlights */}
        {activeTab === 'scholarship' && programCfg && (
          <div className="rounded-2xl bg-gradient-to-r from-[#13233D] via-[#192D4E] to-[#13233D] border border-[#2C558F] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                  MONTHLY MERIT SCHOLARSHIP
                </span>
                <h2 className="text-lg font-bold text-[#F4F7FC]">{programCfg.scholarshipTitle}</h2>
                <p className="text-xs text-[#CBD5E1] mt-0.5">
                  Schedule: {programCfg.scholarshipMonthlySchedule} · Eligibility: {programCfg.scholarshipEligibility}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {programCfg.scholarshipDefaultPrizes.map((tier, idx) => (
                <div key={idx} className="rounded-xl bg-[#0D1626]/90 border border-[#293A52] p-3">
                  <div className="text-xs font-black text-amber-300">{tier.rankRange}</div>
                  <div className="text-[11px] text-[#E2E8F0] mt-0.5">{tier.rewardLabel}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'daily_series' && programCfg && (
          <div className="rounded-2xl bg-[#141B26] border border-[#293A52] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#3294FF]">
                INTENSIVE DAILY REVISION SERIES
              </span>
              <h2 className="text-lg font-bold text-[#F4F7FC]">{programCfg.dailySeriesTitle}</h2>
              <p className="text-xs text-[#A6B1C2] mt-0.5">
                Active Window: <strong className="text-white">{programCfg.dailySeriesActiveFrom}</strong> to{' '}
                <strong className="text-white">{programCfg.dailySeriesActiveTo}</strong> ({programCfg.dailySeriesDurationDays} Days) · Per-Test Fee: ₹{programCfg.dailySeriesPerTestFeeInr}
              </p>
            </div>
            <span className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${programCfg.dailySeriesEnabled ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300' : 'bg-slate-500/15 border-slate-500/30 text-slate-300'}`}>
              {programCfg.dailySeriesEnabled ? 'Series Active' : 'Paused'}
            </span>
          </div>
        )}

        {activeTab === 'weekly' && programCfg && (
          <div className="rounded-2xl bg-[#141B26] border border-[#293A52] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#CBD5E1]">
              Weekly All India Tests cover <strong className="text-white">Prelims GS, CSAT, Mains GS, Essay & Optionals</strong>. Default fee: <strong className="text-[#3294FF]">₹{programCfg.weeklyDefaultFeeInr}</strong> per test.
            </span>
          </div>
        )}

        {activeTab === 'pre_final_grand' && programCfg && (
          <div className="rounded-2xl bg-[#141B26] border border-[#293A52] px-5 py-3.5 text-xs text-[#CBD5E1]">
            <strong className="text-white">{programCfg.grandSeriesTitle}:</strong> {programCfg.grandSeriesDescription}
          </div>
        )}

        {/* Loading vs My Live Tests vs Category Grid */}
        {loading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-xs text-[#A6B1C2]">
            <Loader2 className="w-4 h-4 animate-spin text-[#3294FF]" />
            <span>Loading All India Live Test schedules...</span>
          </div>
        ) : activeTab === 'my_tests' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'registered' as MyTestsSubTab, label: 'Registered Tests' },
                { id: 'available_start' as MyTestsSubTab, label: 'Available to Start' },
                { id: 'upcoming' as MyTestsSubTab, label: 'Upcoming Tests' },
                { id: 'completed' as MyTestsSubTab, label: 'Completed Tests' },
                { id: 'results' as MyTestsSubTab, label: 'Results & Rankings' },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setMySubTab(st.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    mySubTab === st.id
                      ? 'bg-[#172235] border-[#3294FF] text-[#3294FF]'
                      : 'bg-[#141B26] border-[#293A52] text-[#A6B1C2] hover:text-white'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            {myTabTests.length === 0 ? (
              <div className="rounded-2xl bg-[#141B26] border border-[#293A52] p-10 text-center space-y-2">
                <p className="text-sm font-bold text-[#F4F7FC]">No tests in this section yet</p>
                <p className="text-xs text-[#A6B1C2]">
                  Register for an upcoming Weekly, Scholarship, Daily Series, or Pre-Final Grand Test to track it here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {myTabTests.map((t) => renderTestCard(t))}
              </div>
            )}

            {/* Payment Receipts List */}
            {(bundle?.myRegistrations || []).length > 0 && (
              <div className="rounded-2xl bg-[#141B26] border border-[#293A52] p-4 space-y-3">
                <h3 className="text-sm font-bold text-[#F4F7FC] flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-[#3294FF]" /> Verified Registration Receipts
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="text-[#A6B1C2] border-b border-[#293A52]">
                      <tr>
                        <th className="py-2 pr-4">Receipt No.</th>
                        <th className="py-2 pr-4">Examination</th>
                        <th className="py-2 pr-4">Transaction ID</th>
                        <th className="py-2 pr-4">Amount</th>
                        <th className="py-2">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#293A52]/60">
                      {(bundle?.myRegistrations || []).map((r) => {
                        const t = allTests.find((x) => x.id === r.testId);
                        return (
                          <tr key={r.id}>
                            <td className="py-2 pr-4 font-mono text-[#3294FF]">{r.receiptNumber}</td>
                            <td className="py-2 pr-4 font-semibold text-white">{t?.title || r.testId}</td>
                            <td className="py-2 pr-4 font-mono text-[#A6B1C2]">{r.paymentId}</td>
                            <td className="py-2 pr-4 font-bold text-emerald-400">₹{r.amountPaidInr}</td>
                            <td className="py-2 text-[#A6B1C2]">{new Date(r.registeredAt).toLocaleDateString()}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ) : filteredTests.length === 0 ? (
          <div className="rounded-2xl bg-[#141B26] border border-[#293A52] p-10 text-center space-y-2">
            <p className="text-sm font-bold text-[#F4F7FC]">No scheduled tests in this category yet</p>
            <p className="text-xs text-[#A6B1C2]">Scheduled nationwide examinations published by the administrator will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTests.map((t) => renderTestCard(t))}
          </div>
        )}
      </div>

      {/* Test Details + Razorpay Registration Modal */}
      {selectedTest && (
        <div onClick={() => setSelectedTest(null)} className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-[#141B26] border border-[#293A52] rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="px-5 py-4 border-b border-[#293A52] flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#3294FF]">
                  {selectedTest.category} · {selectedTest.mode.toUpperCase()}
                </span>
                <h3 className="text-base font-bold text-white">{selectedTest.title}</h3>
              </div>
              <button type="button" onClick={() => setSelectedTest(null)} className="p-1.5 rounded-lg text-[#A6B1C2] hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 rounded-xl bg-[#0B121D] border border-[#293A52]">
                  <div className="text-[#A6B1C2]">Exam Date</div>
                  <div className="font-bold text-white mt-0.5">{selectedTest.examDate}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#0B121D] border border-[#293A52]">
                  <div className="text-[#A6B1C2]">Duration</div>
                  <div className="font-bold text-white mt-0.5">{selectedTest.durationMinutes} Mins</div>
                </div>
                <div className="p-3 rounded-xl bg-[#0B121D] border border-[#293A52]">
                  <div className="text-[#A6B1C2]">Marks / Questions</div>
                  <div className="font-bold text-white mt-0.5">{selectedTest.maxMarks} ({selectedTest.totalQuestions} Qs)</div>
                </div>
                <div className="p-3 rounded-xl bg-[#0B121D] border border-[#293A52]">
                  <div className="text-[#A6B1C2]">Participation Fee</div>
                  <div className="font-bold text-[#3294FF] mt-0.5">
                    {selectedTest.feeInr > 0 ? `₹${selectedTest.feeInr}` : 'FREE'}
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0B121D] border border-[#293A52] space-y-1.5">
                <div className="font-bold text-white flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#3294FF]" /> Eligibility & Examination Instructions
                </div>
                <p className="text-[#A6B1C2]">Eligibility: {selectedTest.eligibilityCriteria}</p>
                {selectedTest.instructionsHtml ? (
                  <div
                    className="text-[#CBD5E1] leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: selectedTest.instructionsHtml }}
                  />
                ) : null}
              </div>

              {selectedTest.scholarshipTiers && selectedTest.scholarshipTiers.length > 0 && (
                <div className="p-3.5 rounded-xl bg-[#0B121D] border border-amber-500/35 space-y-2">
                  <div className="font-bold text-amber-300 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5" /> Scholarship Prizes
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {selectedTest.scholarshipTiers.map((tier, idx) => (
                      <div key={idx} className="p-2 rounded-lg bg-[#141B26] border border-[#293A52]">
                        <div className="font-bold text-white">{tier.rankRange}</div>
                        <div className="text-[11px] text-[#A6B1C2]">{tier.rewardLabel}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {regByTest.has(selectedTest.id) ? (
                <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-300 font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Registration Confirmed · Receipt {regByTest.get(selectedTest.id)?.receiptNumber}</span>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRegisterAndPay} className="space-y-3 border-t border-[#293A52] pt-4">
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-[#3294FF]" /> Candidate Registration & Verification
                  </div>
                  {paymentMessage && (
                    <div
                      className={`p-3 rounded-xl border font-semibold ${
                        paymentMessage.type === 'ok'
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                      }`}
                    >
                      {paymentMessage.text}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={candName}
                      onChange={(e) => setCandName(e.target.value)}
                      placeholder="Candidate Full Name"
                      className="px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white outline-none focus:border-[#1677F8]"
                    />
                    <input
                      type="email"
                      value={candEmail}
                      onChange={(e) => setCandEmail(e.target.value)}
                      placeholder="Email Address (for receipt)"
                      className="px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white outline-none focus:border-[#1677F8]"
                    />
                    <input
                      type="text"
                      required
                      value={candState}
                      onChange={(e) => setCandState(e.target.value)}
                      placeholder="State (e.g. Delhi, Telangana)"
                      className="px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white outline-none focus:border-[#1677F8]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={candDistrict}
                        onChange={(e) => setCandDistrict(e.target.value)}
                        placeholder="District"
                        className="px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white outline-none focus:border-[#1677F8]"
                      />
                      <input
                        type="text"
                        value={candPin}
                        onChange={(e) => setCandPin(e.target.value)}
                        placeholder="PIN Code"
                        className="px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-white outline-none focus:border-[#1677F8]"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedTest(null)}
                      className="px-4 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-[#A6B1C2] font-bold cursor-pointer"
                    >
                      Close
                    </button>
                    <button
                      type="submit"
                      disabled={paying || Date.now() > new Date(selectedTest.registrationDeadlineIso).getTime()}
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#1677F8] to-[#2563EB] hover:brightness-110 disabled:opacity-50 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      {paying && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>
                        {paying
                          ? 'Verifying Payment...'
                          : selectedTest.feeInr > 0
                            ? `Register & Pay ₹${selectedTest.feeInr}`
                            : 'Confirm Free Registration'}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Pre-Start Examination Instructions Confirmation Modal */}
      {startTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-4 text-xs shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#293A52] pb-2.5">
              <div className="font-bold text-sm text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Examination Instructions — {startTarget.test.title}</span>
              </div>
              <button type="button" onClick={() => setStartTarget(null)} className="text-[#A6B1C2] hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-[#CBD5E1] leading-relaxed">
              <p>Candidate: <strong className="text-white">{startTarget.registration.candidateName}</strong> ({startTarget.registration.state}, {startTarget.registration.district})</p>
              <p>Duration: <strong className="text-white">{startTarget.test.durationMinutes} Minutes</strong> · Marks: <strong className="text-white">{startTarget.test.maxMarks}</strong> · Negative Marking: <strong className="text-rose-300">-{startTarget.test.negativeMarks}</strong></p>
              {startTarget.test.instructionsHtml && (
                <div className="p-3 rounded-xl bg-[#0B121D] border border-[#293A52]" dangerouslySetInnerHTML={{ __html: startTarget.test.instructionsHtml }} />
              )}
            </div>
            <label className="flex items-center gap-2 bg-[#0B121D] p-3 rounded-xl border border-[#293A52] cursor-pointer">
              <input
                type="checkbox"
                checked={ackInstructions}
                onChange={(e) => setAckInstructions(e.target.checked)}
              />
              <span className="text-[#F4F7FC] font-medium">
                I have read the examination rules and understand the timer starts immediately.
              </span>
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setStartTarget(null)}
                className="px-4 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-[#A6B1C2] font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!ackInstructions || startingExam}
                onClick={handleConfirmStartExam}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 text-white font-bold flex items-center gap-1.5 cursor-pointer"
              >
                {startingExam && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Begin Live Examination</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Results & National Leaderboard Modal */}
      {leaderboardModal && (
        <div onClick={() => setLeaderboardModal(null)} className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-[#141B26] border border-[#293A52] rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="px-5 py-4 border-b border-[#293A52] flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm text-white">
                <Trophy className="w-4 h-4 text-amber-400" />
                <span>All India Results & Rankings — {leaderboardModal.test.title}</span>
              </div>
              <button type="button" onClick={() => setLeaderboardModal(null)} className="text-[#A6B1C2] hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              {leaderboardModal.result && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    <div className="p-3 rounded-xl bg-[#0B121D] border border-[#293A52]">
                      <div className="text-[#A6B1C2]">Score</div>
                      <div className="text-base font-black text-[#3294FF]">{leaderboardModal.result.score} / {leaderboardModal.result.maxMarks}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#0B121D] border border-[#293A52]">
                      <div className="text-[#A6B1C2]">National Rank</div>
                      <div className="text-base font-black text-amber-300">
                        {leaderboardModal.published && leaderboardModal.result.nationalRank
                          ? `#${leaderboardModal.result.nationalRank} / ${leaderboardModal.result.totalParticipants}`
                          : 'Pending'}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#0B121D] border border-[#293A52]">
                      <div className="text-[#A6B1C2]">Accuracy</div>
                      <div className="text-base font-black text-emerald-400">{leaderboardModal.result.accuracyPercent}%</div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#0B121D] border border-[#293A52]">
                      <div className="text-[#A6B1C2]">Correct / Wrong</div>
                      <div className="text-base font-black text-white">
                        {leaderboardModal.result.correctCount} / {leaderboardModal.result.incorrectCount}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#0B121D] border border-[#293A52]">
                      <div className="text-[#A6B1C2]">Time Taken</div>
                      <div className="text-base font-black text-white">{formatDuration(leaderboardModal.result.timeTakenSeconds)}</div>
                    </div>
                  </div>

                  {leaderboardModal.result.subjectAnalysis?.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-[#0B121D] border border-[#293A52] space-y-2">
                      <div className="font-bold text-white">Subject-Wise Accuracy Breakdown</div>
                      <div className="space-y-2">
                        {leaderboardModal.result.subjectAnalysis.map((s) => (
                          <div key={s.subject} className="space-y-1">
                            <div className="flex justify-between text-[11px]">
                              <span className="font-semibold text-[#E2E8F0]">{s.subject}</span>
                              <span className="text-[#A6B1C2]">{s.correct}/{s.total} correct ({s.accuracyPercent}%)</span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-[#172235] overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-[#1677F8] to-[#20C7E8]"
                                style={{ width: `${Math.min(100, s.accuracyPercent)}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="rounded-xl bg-[#0B121D] border border-[#293A52] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-white">Verified National Leaderboard</span>
                  <span className="text-[10.5px] text-[#A6B1C2]">
                    Tie-Breaker: Higher Score → Higher Accuracy % → Faster Time
                  </span>
                </div>

                {leaderboardModal.loading ? (
                  <div className="py-6 text-center text-[#A6B1C2]">Loading verified national rankings...</div>
                ) : !leaderboardModal.published ? (
                  <div className="py-6 text-center text-[#A6B1C2]">
                    {leaderboardModal.message || 'Results have not been published by the administrator yet.'}
                  </div>
                ) : leaderboardModal.entries.length === 0 ? (
                  <div className="py-6 text-center text-[#A6B1C2]">No completed participant attempts recorded yet.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="text-[#A6B1C2] border-b border-[#293A52]">
                        <tr>
                          <th className="py-2 pr-3">Rank</th>
                          <th className="py-2 pr-3">Candidate</th>
                          <th className="py-2 pr-3">Score</th>
                          <th className="py-2 pr-3">Accuracy</th>
                          <th className="py-2">Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#293A52]/60">
                        {leaderboardModal.entries.map((e) => (
                          <tr key={e.rank} className={e.isCurrentUser ? 'bg-[#1677F8]/15' : ''}>
                            <td className="py-2 pr-3 font-black text-amber-300">#{e.rank}</td>
                            <td className="py-2 pr-3 font-semibold text-white">
                              {e.candidateName} {e.isCurrentUser && <span className="text-[10px] text-[#3294FF]">(You)</span>}
                            </td>
                            <td className="py-2 pr-3 font-bold text-[#3294FF]">{e.score} / {e.maxMarks}</td>
                            <td className="py-2 pr-3 text-emerald-400">{e.accuracyPercent}%</td>
                            <td className="py-2 text-[#A6B1C2]">{formatDuration(e.timeTakenSeconds)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
