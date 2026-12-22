import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Clock,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Lock,
  CheckCircle2,
  Send,
  AlertTriangle,
  Grid,
  FileText,
  Sun,
  Moon,
  X,
} from 'lucide-react';
import {
  CandidateInfo,
  OptionLetter,
  PracticeExamType,
  PracticeQuestion,
  PRACTICE_EXAM_CONFIG,
  generatePracticeQuestions,
} from '../../../data/practiceAssessmentData';
import { CmsExamPaper, CmsPrelimsQuestion, CmsSystemRules } from '../../../types/practiceCms';
import { NOTUTORR_LOGO, NOTUTORR_LOGO_FALLBACK } from '../../../assets';

interface LiveExaminationViewProps {
  examType: PracticeExamType;
  cmsPaper?: CmsExamPaper;
  cmsQuestions?: CmsPrelimsQuestion[];
  systemRules?: CmsSystemRules;
  candidateInfo: CandidateInfo;
  onExitExam?: () => void;
  onSubmitAttempt: (params: {
    questions: PracticeQuestion[];
    lockedAnswers: Record<number, OptionLetter>;
    timeTakenMinutes: number;
  }) => void;
}

export const LiveExaminationView: React.FC<LiveExaminationViewProps> = ({
  examType,
  cmsPaper,
  cmsQuestions,
  systemRules,
  candidateInfo,
  onExitExam,
  onSubmitAttempt,
}) => {
  const baseCfg = PRACTICE_EXAM_CONFIG[examType];
  const cfg = useMemo(
    () =>
      cmsPaper
        ? {
            ...baseCfg,
            title: cmsPaper.title,
            totalQuestions: cmsPaper.totalQuestions,
            totalMarks: cmsPaper.maxMarks,
            durationMinutes: cmsPaper.durationMinutes,
            sectionSize: Math.max(
              1,
              cmsPaper.questionsPerSection || Math.ceil(cmsPaper.totalQuestions / (cmsPaper.sectionCount || 4))
            ),
            sectionCount: Math.max(1, cmsPaper.sectionCount || 4),
            marksPerCorrect: cmsPaper.marksPerCorrect,
            negativePerWrong: cmsPaper.negativeMarks,
          }
        : { ...baseCfg, sectionCount: 4 },
    [baseCfg, cmsPaper]
  );

  const questions = useMemo(() => {
    const generated = generatePracticeQuestions(examType);
    const totalNeeded = cfg.totalQuestions;
    const cmsMapped: PracticeQuestion[] = (cmsQuestions || []).map((cq, idx) => {
      const qNum = idx + 1;
      const secSize = cfg.sectionSize || 25;
      const secNum = (Math.min(4, Math.max(1, Math.ceil(qNum / secSize)))) as 1 | 2 | 3 | 4;
      const optMap: Record<OptionLetter, string> = { A: '', B: '', C: '', D: '' };
      cq.options.forEach((o) => {
        if (o.key === 'A' || o.key === 'B' || o.key === 'C' || o.key === 'D') {
          optMap[o.key] = o.text;
        }
      });
      return {
        id: cq.id,
        questionNumber: qNum,
        sectionNumber: secNum,
        sectionTitle: `Section ${secNum}`,
        subject: cq.subject || 'General Studies',
        topic: cq.topic || 'General',
        questionText: cq.questionText,
        options: optMap,
        // Answer keys are never sent live; placeholder replaced by server scoring on submit
        correctOption: 'A',
        explanationOfMistake: '',
        recommendedImprovement: '',
      };
    });

    const combined: PracticeQuestion[] = [...cmsMapped];
    for (let i = combined.length; i < totalNeeded; i++) {
      const fb = generated[i % generated.length];
      const qNum = i + 1;
      const secSize = cfg.sectionSize || 25;
      const secNum = Math.min(4, Math.max(1, Math.ceil(qNum / secSize))) as 1 | 2 | 3 | 4;
      combined.push({ ...fb, questionNumber: qNum, sectionNumber: secNum });
    }
    return combined.slice(0, totalNeeded);
  }, [examType, cmsQuestions, cfg.totalQuestions, cfg.sectionSize]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [visitedNums, setVisitedNums] = useState<Set<number>>(() => new Set([1]));
  const [lockedAnswers, setLockedAnswers] = useState<Record<number, OptionLetter>>({});
  const [pendingSelection, setPendingSelection] = useState<{ qNum: number; option: OptionLetter } | null>(null);

  const [collapsedSections, setCollapsedSections] = useState<Record<number, boolean>>({
    1: false,
    2: true,
    3: true,
    4: true,
  });

  const totalDurationSec = cfg.durationMinutes * 60;
  const [remainingSeconds, setRemainingSeconds] = useState(totalDurationSec);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);

  // Mobile responsive view toggles
  const [mobilePanel, setMobilePanel] = useState<'paper' | 'omr'>('paper');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Sync light/dark theme class on <html>
  const [isLightTheme, setIsLightTheme] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('light-theme') : false
  );

  const toggleTheme = () => {
    const next = !isLightTheme;
    setIsLightTheme(next);
    if (next) document.documentElement.classList.add('light-theme');
    else document.documentElement.classList.remove('light-theme');
    try {
      localStorage.setItem('notutorr_theme', next ? 'light' : 'dark');
    } catch {}
  };

  const lockedRef = useRef(lockedAnswers);
  lockedRef.current = lockedAnswers;
  const remainingRef = useRef(remainingSeconds);
  remainingRef.current = remainingSeconds;
  const submittedRef = useRef(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          if (!submittedRef.current && systemRules?.autoSubmitOnTimerExpiry !== false) {
            submittedRef.current = true;
            onSubmitAttempt({
              questions,
              lockedAnswers: lockedRef.current,
              timeTakenMinutes: cfg.durationMinutes,
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [cfg.durationMinutes, onSubmitAttempt, questions]);

  const currentQuestion = questions[currentIndex];
  const currentQNum = currentQuestion.questionNumber;
  const currentLocked = lockedAnswers[currentQNum];

  // Auto-expand active section when navigating
  useEffect(() => {
    setCollapsedSections((prev) => ({
      ...prev,
      [currentQuestion.sectionNumber]: false,
    }));
  }, [currentQuestion.sectionNumber]);

  const goToQuestion = (qNum: number) => {
    if (qNum < 1 || qNum > cfg.totalQuestions) return;
    setVisitedNums((prev) => {
      const next = new Set(prev);
      next.add(qNum);
      return next;
    });
    setCurrentIndex(qNum - 1);
    setPendingSelection(null);
    setMobileNavOpen(false);
  };

  const handleSelectDraftOption = (qNum: number, opt: OptionLetter) => {
    if (lockedAnswers[qNum]) return; // Irreversible once locked
    if (qNum !== currentQNum) {
      goToQuestion(qNum);
    }
    setPendingSelection({ qNum, option: opt });
  };

  const handleConfirmLock = () => {
    if (!pendingSelection) return;
    const { qNum, option } = pendingSelection;
    if (lockedAnswers[qNum]) return;
    setLockedAnswers((prev) => ({ ...prev, [qNum]: option }));
    setVisitedNums((prev) => {
      const next = new Set(prev);
      next.add(qNum);
      return next;
    });
    setPendingSelection(null);
  };

  const handleConfirmSubmit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    const elapsedMinutes = Math.max(1, Math.round((totalDurationSec - remainingRef.current) / 60));
    onSubmitAttempt({
      questions,
      lockedAnswers,
      timeTakenMinutes: elapsedMinutes,
    });
  };

  const formatClock = (secs: number) => {
    const hrs = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    const totalMins = hrs * 60 + mins;
    return `${String(totalMins).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const isLowTimeCritical = remainingSeconds <= 300; // < 5 mins
  const isLowTimeWarn = remainingSeconds <= 900 && remainingSeconds > 300; // < 15 mins

  const answeredCount = Object.keys(lockedAnswers).length;
  const visitedUnansweredCount = Array.from(visitedNums).filter((n) => !lockedAnswers[n]).length;
  const notVisitedCount = Math.max(0, cfg.totalQuestions - answeredCount - visitedUnansweredCount);

  const sectionRanges = useMemo(() => {
    const size = cfg.sectionSize;
    const count = Math.max(1, Math.ceil(cfg.totalQuestions / size));
    return Array.from({ length: count }, (_, idx) => {
      const sec = idx + 1;
      const start = idx * size + 1;
      const end = Math.min(cfg.totalQuestions, sec * size);
      return { sec, start, end, label: `Section ${sec}: Questions ${start}–${end}` };
    });
  }, [cfg.sectionSize, cfg.totalQuestions]);

  const omrListRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = omrListRef.current?.querySelector(`[data-omr-row="${currentQNum}"]`) as HTMLElement | null;
    if (row) {
      row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [currentQNum]);

  const activeDraftOption =
    pendingSelection && pendingSelection.qNum === currentQNum ? pendingSelection.option : null;

  const content = (
    <div className="fixed inset-0 z-[80] h-screen w-screen overflow-hidden flex flex-col bg-[#080C13] text-[#F4F7FC] select-none">
      {/* 1. EXAMINATION HEADER */}
      <header className="shrink-0 h-14 sm:h-16 bg-[#141B26] border-b border-[#293A52] px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Back + Logo + Candidate + Paper */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          {onExitExam && (
            <button
              type="button"
              onClick={() => {
                if (answeredCount > 0) {
                  setIsExitModalOpen(true);
                } else {
                  onExitExam();
                }
              }}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-xs font-bold text-[#CBD5E1] hover:text-white transition-colors shrink-0 cursor-pointer"
              title="Back to Examination Papers"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          )}
          <div className="flex items-center gap-2 shrink-0">
            <img
              src={NOTUTORR_LOGO}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = NOTUTORR_LOGO_FALLBACK;
              }}
              alt="Notutorr"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-cover border border-[#293A52]"
            />
            <span className="font-playfair font-black text-sm sm:text-base tracking-tight text-[#F4F7FC] hidden sm:inline">
              NOTUTORR
            </span>
          </div>

          <div className="h-6 w-px bg-[#293A52] hidden sm:block" />

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-[#F4F7FC] truncate">
                {cfg.title}
              </span>
              <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-bold text-emerald-400 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>LIVE EXAMINATION</span>
              </span>
            </div>
            <p className="text-[10px] sm:text-[11px] text-[#A6B1C2] truncate">
              Candidate: <strong className="text-[#F4F7FC]">{candidateInfo.candidateName}</strong>
              {candidateInfo.district ? ` · ${candidateInfo.district}` : ''}
            </p>
          </div>
        </div>

        {/* Right: Countdown Timer + Theme Toggle + Submit */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div
            className={`px-2.5 sm:px-3.5 py-1.5 rounded-xl border flex items-center gap-2 font-mono text-xs sm:text-sm font-black transition-colors ${
              isLowTimeCritical
                ? 'bg-rose-500/20 border-rose-500/60 text-rose-400 animate-pulse'
                : isLowTimeWarn
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                  : 'bg-[#172235] border-[#293A52] text-[#3294FF]'
            }`}
            title="Remaining Examination Time"
          >
            <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>{formatClock(remainingSeconds)}</span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            title={isLightTheme ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            className="p-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-[#A6B1C2] hover:text-[#F4F7FC] transition-colors cursor-pointer hidden sm:flex"
          >
            {isLightTheme ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setIsSubmitModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Submit Examination</span>
            <span className="sm:hidden">Submit</span>
          </button>
        </div>
      </header>

      {/* MOBILE / TABLET SWITCH BAR */}
      <div className="lg:hidden shrink-0 bg-[#141B26] border-b border-[#293A52] px-3 py-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#172235] border border-[#293A52] text-xs font-bold text-[#F4F7FC] cursor-pointer"
        >
          <Grid className="w-3.5 h-3.5 text-[#3294FF]" />
          <span>Questions ({answeredCount}/{cfg.totalQuestions})</span>
        </button>

        <div className="flex items-center gap-1 bg-[#080C13] p-1 rounded-lg border border-[#293A52]">
          <button
            type="button"
            onClick={() => setMobilePanel('paper')}
            className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
              mobilePanel === 'paper' ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2]'
            }`}
          >
            Question Paper
          </button>
          <button
            type="button"
            onClick={() => setMobilePanel('omr')}
            className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
              mobilePanel === 'omr' ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2]'
            }`}
          >
            OMR Sheet
          </button>
        </div>
      </div>

      {/* 2. THREE-PANEL FIXED BODY */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* LEFT PANEL – QUESTION NAVIGATION */}
        <aside className="hidden lg:flex w-64 xl:w-72 shrink-0 bg-[#141B26] border-r border-[#293A52] flex-col overflow-hidden">
          <div className="p-3.5 border-b border-[#293A52]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#A6B1C2]">
                Question Navigator
              </span>
              <span className="text-[11px] font-mono font-bold text-[#3294FF]">
                {answeredCount}/{cfg.totalQuestions} Locked
              </span>
            </div>

            {/* Legend */}
            <div className="grid grid-cols-3 gap-1.5 text-[10px] font-semibold">
              <div className="flex items-center gap-1 text-[#A6B1C2]">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                <span>Answered</span>
              </div>
              <div className="flex items-center gap-1 text-[#A6B1C2]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1677F8] shrink-0" />
                <span>Unanswered</span>
              </div>
              <div className="flex items-center gap-1 text-[#A6B1C2]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#293A52] shrink-0" />
                <span>Not Visited</span>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
            {sectionRanges.map(({ sec, start, end, label }) => {
              const isCollapsed = Boolean(collapsedSections[sec]);
              const secNums = Array.from({ length: end - start + 1 }, (_, idx) => start + idx);
              const secAnswered = secNums.filter((n) => Boolean(lockedAnswers[n])).length;

              return (
                <div
                  key={sec}
                  className="rounded-xl bg-[#172235] border border-[#293A52] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedSections((prev) => ({ ...prev, [sec]: !prev[sec] }))
                    }
                    className="w-full px-3 py-2.5 flex items-center justify-between text-left hover:bg-[#1B293D] transition-colors cursor-pointer"
                  >
                    <div>
                      <span className="block text-xs font-bold text-[#F4F7FC]">{label}</span>
                      <span className="text-[10px] text-[#778397]">
                        {secAnswered}/{secNums.length} Answered
                      </span>
                    </div>
                    {isCollapsed ? (
                      <ChevronRight className="w-4 h-4 text-[#A6B1C2]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#3294FF]" />
                    )}
                  </button>

                  {!isCollapsed && (
                    <div className="p-2.5 pt-1 grid grid-cols-5 gap-1.5 border-t border-[#293A52]/70">
                      {secNums.map((num) => {
                        const isAnswered = Boolean(lockedAnswers[num]);
                        const isVisited = visitedNums.has(num);
                        const isCurrent = num === currentQNum;

                        let pillClass = 'bg-[#141B26] border border-[#293A52] text-[#778397] hover:text-[#F4F7FC]';
                        if (isAnswered) {
                          pillClass = 'bg-emerald-600 text-white border border-emerald-500';
                        } else if (isVisited) {
                          pillClass = 'bg-[#1677F8] text-white border border-[#3294FF]';
                        }

                        return (
                          <button
                            key={num}
                            type="button"
                            onClick={() => goToQuestion(num)}
                            className={`w-8 h-8 rounded-full text-[11px] font-bold flex items-center justify-center transition-all cursor-pointer ${pillClass} ${
                              isCurrent ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-[#172235] scale-105' : ''
                            }`}
                          >
                            {num}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* CENTER PANEL – QUESTION PAPER */}
        <section
          className={`flex-1 min-w-0 flex-col bg-[#080C13] overflow-hidden ${
            mobilePanel === 'paper' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Question Paper Subheader */}
          <div className="shrink-0 px-4 sm:px-7 py-3 bg-[#141B26]/70 border-b border-[#293A52] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-1 rounded-lg bg-[#1677F8] text-white text-xs font-bold">
                Question {currentQNum} / {cfg.totalQuestions}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#172235] border border-[#293A52] text-[11px] font-semibold text-[#A6B1C2]">
                {currentQuestion.sectionTitle}
              </span>
              <span className="hidden sm:inline-block px-2.5 py-1 rounded-lg bg-[#172235] border border-[#293A52] text-[11px] font-semibold text-[#3294FF]">
                {currentQuestion.subject}
              </span>
            </div>

            <div className="flex items-center gap-2 text-[11px]">
              {currentLocked ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 font-bold">
                  <Lock className="w-3 h-3" />
                  <span>Locked: Option {currentLocked}</span>
                </span>
              ) : (
                <span className="text-[#778397] font-medium">
                  +{cfg.marksPerCorrect} / -{cfg.negativePerWrong.toFixed(2)} marks
                </span>
              )}
            </div>
          </div>

          {/* Scrollable Question + Options Area */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
            <div className="max-w-3xl mx-auto space-y-6 select-text">
              {/* Question Stem */}
              <div className="p-5 sm:p-6 rounded-2xl bg-[#172235] border border-[#293A52] shadow-sm">
                <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#293A52]/70">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#3294FF] flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    <span>{currentQuestion.subject} · {currentQuestion.topic}</span>
                  </span>
                </div>
                <p className="text-sm sm:text-[15px] text-[#F4F7FC] leading-relaxed whitespace-pre-line font-medium">
                  {currentQuestion.questionText}
                </p>
              </div>

              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-[#293A52]" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#778397]">
                  Select Option (Click &amp; Lock on OMR)
                </span>
                <div className="h-px flex-1 bg-[#293A52]" />
              </div>

              {/* 4 Answer Choices */}
              <div className="space-y-2.5">
                {(['A', 'B', 'C', 'D'] as OptionLetter[]).map((letter) => {
                  const isLockedChoice = currentLocked === letter;
                  const isDraftChoice = activeDraftOption === letter;
                  const isDisabled = Boolean(currentLocked);

                  return (
                    <button
                      key={letter}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => handleSelectDraftOption(currentQNum, letter)}
                      className={`w-full p-3.5 sm:p-4 rounded-xl border text-left flex items-start gap-3.5 transition-all ${
                        isLockedChoice
                          ? 'bg-emerald-500/15 border-emerald-500 text-[#F4F7FC] ring-1 ring-emerald-500/40'
                          : isDraftChoice
                            ? 'bg-[#1677F8]/15 border-[#3294FF] text-[#F4F7FC] ring-1 ring-[#3294FF]/40'
                            : isDisabled
                              ? 'bg-[#141B26]/60 border-[#293A52]/60 text-[#778397] cursor-not-allowed opacity-70'
                              : 'bg-[#172235] border-[#293A52] hover:border-[#3294FF]/70 hover:bg-[#1B293D] text-[#F4F7FC] cursor-pointer'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 border ${
                          isLockedChoice
                            ? 'bg-emerald-600 border-emerald-500 text-white'
                            : isDraftChoice
                              ? 'bg-[#1677F8] border-[#3294FF] text-white'
                              : 'bg-[#141B26] border-[#293A52] text-[#A6B1C2]'
                        }`}
                      >
                        {letter}
                      </span>
                      <span className="text-xs sm:text-sm leading-relaxed pt-0.5 flex-1">
                        {currentQuestion.options[letter]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Inline Answer-Lock Confirmation Banner (Accessible right under choices too) */}
              {activeDraftOption && !currentLocked && (
                <div className="p-4 rounded-xl bg-[#1677F8]/15 border border-[#3294FF] flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-150">
                  <div className="flex items-start gap-2.5 text-xs">
                    <Lock className="w-4 h-4 text-[#3294FF] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-[#F4F7FC]">
                        Lock Option [{activeDraftOption}] for Question {currentQNum}?
                      </p>
                      <p className="text-[#A6B1C2] text-[11px]">
                        Once locked on the OMR sheet, this answer cannot be changed.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPendingSelection(null)}
                      className="px-3 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
                    >
                      Change
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmLock}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Lock Answer</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Center Footer: Previous & Next Navigation */}
          <div className="shrink-0 px-4 sm:px-7 py-3 bg-[#141B26] border-t border-[#293A52] flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentQNum <= 1}
              onClick={() => goToQuestion(currentQNum - 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] disabled:opacity-40 disabled:cursor-not-allowed border border-[#293A52] text-xs font-bold text-[#F4F7FC] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Question</span>
            </button>

            <span className="text-[11px] font-mono text-[#778397] hidden sm:inline">
              Q.{currentQNum} of {cfg.totalQuestions}
            </span>

            <button
              type="button"
              disabled={currentQNum >= cfg.totalQuestions}
              onClick={() => goToQuestion(currentQNum + 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <span>Next Question</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* RIGHT PANEL – DIGITAL OMR ANSWER SHEET */}
        <aside
          className={`w-full lg:w-72 xl:w-80 shrink-0 bg-[#141B26] border-l border-[#293A52] flex-col overflow-hidden ${
            mobilePanel === 'omr' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="p-3.5 border-b border-[#293A52] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#F4F7FC]">
                Digital OMR Sheet
              </span>
              <span className="text-[10px] font-mono font-bold text-emerald-400">
                {answeredCount} Marked
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#172235] overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${Math.round((answeredCount / cfg.totalQuestions) * 100)}%` }}
              />
            </div>
            <p className="text-[10px] text-[#778397]">
              Click A/B/C/D bubble and confirm Answer Lock. Locked bubbles cannot be changed.
            </p>
          </div>

          {/* Pending Lock Bar inside OMR Sheet */}
          {pendingSelection && !lockedAnswers[pendingSelection.qNum] && (
            <div className="p-3 bg-[#1677F8]/15 border-b border-[#3294FF] space-y-2 shrink-0">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#F4F7FC]">
                  Q.{pendingSelection.qNum} → Option [{pendingSelection.option}]
                </span>
                <span className="text-[10px] text-[#3294FF] font-semibold">Pending Lock</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleConfirmLock}
                  className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                >
                  <Lock className="w-3 h-3" />
                  <span>Confirm &amp; Lock</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPendingSelection(null)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#172235] border border-[#293A52] text-[11px] font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {/* OMR Bubbles Rows */}
          <div ref={omrListRef} className="flex-1 overflow-y-auto p-2.5 space-y-1">
            {questions.map((q) => {
              const qNum = q.questionNumber;
              const lockedOpt = lockedAnswers[qNum];
              const pendingOpt = pendingSelection?.qNum === qNum ? pendingSelection.option : null;
              const isCurrentRow = qNum === currentQNum;

              return (
                <div
                  key={qNum}
                  data-omr-row={qNum}
                  onClick={() => goToQuestion(qNum)}
                  className={`px-2.5 py-1.5 rounded-lg flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isCurrentRow
                      ? 'bg-[#1B293D] border border-[#3294FF]/70'
                      : 'hover:bg-[#172235] border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-1.5 w-14 shrink-0">
                    <span
                      className={`text-[11px] font-mono font-bold ${
                        isCurrentRow ? 'text-[#3294FF]' : 'text-[#A6B1C2]'
                      }`}
                    >
                      {String(qNum).padStart(3, '0')}
                    </span>
                    {lockedOpt && <Lock className="w-2.5 h-2.5 text-emerald-400" />}
                  </div>

                  <div className="flex items-center gap-2">
                    {(['A', 'B', 'C', 'D'] as OptionLetter[]).map((letter) => {
                      const isFilledLocked = lockedOpt === letter;
                      const isFilledPending = !lockedOpt && pendingOpt === letter;

                      return (
                        <button
                          key={letter}
                          type="button"
                          disabled={Boolean(lockedOpt)}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectDraftOption(qNum, letter);
                          }}
                          title={
                            lockedOpt
                              ? `Q.${qNum} locked at Option ${lockedOpt}`
                              : `Select Option ${letter} for Q.${qNum}`
                          }
                          className={`w-7 h-7 rounded-full text-[11px] font-bold flex items-center justify-center transition-all ${
                            isFilledLocked
                              ? 'bg-emerald-500 text-white border border-emerald-400 shadow-xs'
                              : isFilledPending
                                ? 'bg-[#1677F8] text-white border border-[#3294FF] ring-2 ring-[#3294FF]/40'
                                : lockedOpt
                                  ? 'bg-[#080C13] text-[#778397]/50 border border-[#293A52]/50 cursor-not-allowed'
                                  : 'bg-[#141B26] text-[#A6B1C2] border border-[#293A52] hover:border-[#3294FF] hover:text-[#F4F7FC] cursor-pointer'
                          }`}
                        >
                          {letter}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>

      {/* MOBILE QUESTION NAVIGATOR DRAWER */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-[90] bg-black/75 flex lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        >
          <div
            className="w-80 max-w-[88vw] h-full bg-[#141B26] border-r border-[#293A52] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-[#293A52] flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#F4F7FC]">
                Questions ({answeredCount}/{cfg.totalQuestions})
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-1 rounded-lg text-[#A6B1C2]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
              {sectionRanges.map(({ sec, start, end, label }) => {
                const secNums = Array.from({ length: end - start + 1 }, (_, idx) => start + idx);
                return (
                  <div key={sec} className="rounded-xl bg-[#172235] border border-[#293A52] p-3">
                    <div className="text-xs font-bold text-[#F4F7FC] mb-2">{label}</div>
                    <div className="grid grid-cols-5 gap-2">
                      {secNums.map((num) => {
                        const isAnswered = Boolean(lockedAnswers[num]);
                        const isVisited = visitedNums.has(num);
                        return (
                          <button
                            key={num}
                            type="button"
                            onClick={() => goToQuestion(num)}
                            className={`h-9 rounded-full text-xs font-bold flex items-center justify-center ${
                              isAnswered
                                ? 'bg-emerald-600 text-white'
                                : isVisited
                                  ? 'bg-[#1677F8] text-white'
                                  : 'bg-[#141B26] border border-[#293A52] text-[#778397]'
                            }`}
                          >
                            {num}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* EXIT CONFIRMATION MODAL */}
      {isExitModalOpen && onExitExam && (
        <div
          className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsExitModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#141B26] border border-[#293A52] p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#F4F7FC]">Exit Examination?</h3>
                <p className="text-xs text-[#A6B1C2] mt-0.5">
                  You have {answeredCount} locked answer{answeredCount === 1 ? '' : 's'}. Exiting without submitting will discard this live attempt.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#293A52]">
              <button
                type="button"
                onClick={() => setIsExitModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-xs font-bold text-[#A6B1C2] cursor-pointer"
              >
                Continue Exam
              </button>
              <button
                type="button"
                onClick={onExitExam}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUBMIT CONFIRMATION MODAL */}
      {isSubmitModalOpen && (
        <div
          className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsSubmitModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#141B26] border border-[#293A52] p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#F4F7FC]">Submit Examination?</h3>
                <p className="text-xs text-[#A6B1C2] mt-0.5">
                  Confirm final submission of {cfg.title}. Unlocked draft selections will not be counted.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded-xl bg-[#172235] border border-[#293A52]">
                <span className="block text-[10px] text-emerald-400 font-bold uppercase">Answered</span>
                <span className="text-lg font-black text-[#F4F7FC]">{answeredCount}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#172235] border border-[#293A52]">
                <span className="block text-[10px] text-[#3294FF] font-bold uppercase">Unanswered</span>
                <span className="text-lg font-black text-[#F4F7FC]">{visitedUnansweredCount}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#172235] border border-[#293A52]">
                <span className="block text-[10px] text-[#778397] font-bold uppercase">Not Visited</span>
                <span className="text-lg font-black text-[#F4F7FC]">{notVisitedCount}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#293A52]">
              <button
                type="button"
                onClick={() => setIsSubmitModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-xs font-bold text-[#A6B1C2] cursor-pointer"
              >
                Continue Exam
              </button>
              <button
                type="button"
                onClick={handleConfirmSubmit}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Confirm &amp; Submit</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};
