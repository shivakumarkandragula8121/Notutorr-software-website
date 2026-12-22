import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  BookOpenCheck,
  PenTool,
  History,
  Landmark,
  Brain,
  Clock,
  CheckSquare,
  Square,
  Flag,
  LayoutGrid,
  X,
  CheckCircle2,
  XCircle,
  MinusCircle,
  AlertTriangle,
  Award,
  BarChart3,
  FileText,
} from 'lucide-react';
import { AspirantProfile } from '../../../types';
import { PublicPracticeBundle } from '../../../types/practiceCms';
import { practiceCmsService } from '../../../services/practiceCmsService';
import { useExam } from '../../../context/ExamContext';
import { normalizeExamId } from '../../../types/examination';
import {
  OptionLetter,
  PRACTICE_EXAM_CONFIG,
  PracticeAttemptRecord,
  PracticeExamType,
  PracticeQuestion,
  evaluatePracticeAttempt,
  generatePracticeQuestions,
  loadPracticeHistory,
  savePracticeAttempt,
} from '../../../data/practiceAssessmentData';
import {
  MainsFullLengthAttemptRecord,
  loadMainsExamHistory,
  saveMainsExamHistoryList,
} from '../../../data/mainsPracticeData';
import { MobileMainsPracticeView } from './MobileMainsPracticeView';
import { MobilePracticeHistoryView } from './MobilePracticeHistoryView';
import { hapticNotify, hapticTap } from '../../../utils/mobileNative';

type MobilePracticeRoute =
  | 'landing'
  | 'prelims-select'
  | 'paper-list'
  | 'instructions'
  | 'live-exam'
  | 'results'
  | 'mains'
  | 'history';

interface MobilePracticeAssessmentViewProps {
  profile: AspirantProfile;
  onFullScreenChange?: (fullScreen: boolean) => void;
}

const OPTIONS: OptionLetter[] = ['A', 'B', 'C', 'D'];

function formatHms(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export const MobilePracticeAssessmentView: React.FC<MobilePracticeAssessmentViewProps> = ({
  profile,
  onFullScreenChange,
}) => {
  const { activeExam } = useExam();
  const [route, setRoute] = useState<MobilePracticeRoute>('landing');

  // CMS & History
  const [cmsBundle, setCmsBundle] = useState<PublicPracticeBundle | null>(null);
  const [prelimsHistory, setPrelimsHistory] = useState<PracticeAttemptRecord[]>(() =>
    loadPracticeHistory(profile.name)
  );
  const [mainsHistory, setMainsHistory] = useState<MainsFullLengthAttemptRecord[]>(() =>
    loadMainsExamHistory(profile.name, profile.optionalSubject)
  );

  // Selected Prelims track & paper
  const [examType, setExamType] = useState<PracticeExamType>('gs');
  const [instructionsConfirmed, setInstructionsConfirmed] = useState(false);

  // Live Examination State (Single source of truth for Question Paper + OMR!)
  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, OptionLetter>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<number, boolean>>({});
  const [visited, setVisited] = useState<Record<number, boolean>>({ 1: true });
  const [examSubTab, setExamSubTab] = useState<'paper' | 'omr'>('paper');
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isSubmitSheetOpen, setIsSubmitSheetOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const hasSubmittedRef = useRef(false);

  // Results State
  const [activeResult, setActiveResult] = useState<PracticeAttemptRecord | null>(null);
  const [resultTab, setResultTab] = useState<'overview' | 'solutions'>('overview');

  useEffect(() => {
    practiceCmsService
      .getPublicBundle()
      .then((bundle) => setCmsBundle(bundle))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setRoute('landing');
  }, [activeExam]);

  useEffect(() => {
    const isFull = route === 'live-exam';
    onFullScreenChange?.(isFull);
    return () => {
      if (isFull) onFullScreenChange?.(false);
    };
  }, [route, onFullScreenChange]);

  const paperId = examType === 'gs' ? 'prelims-gs' : 'prelims-csat';
  const cmsPaper = cmsBundle?.papers?.find((p) => p.id === paperId);
  const baseConfig = PRACTICE_EXAM_CONFIG[examType];

  const activePaperMeta = useMemo(
    () => ({
      id: paperId,
      title: cmsPaper?.title || baseConfig.title,
      shortTitle: examType === 'gs' ? 'GS Paper I' : 'CSAT Paper II',
      totalQuestions: cmsPaper?.totalQuestions || baseConfig.totalQuestions,
      durationMinutes: cmsPaper?.durationMinutes || baseConfig.durationMinutes,
      maxMarks: cmsPaper?.maxMarks || baseConfig.totalMarks,
      marksPerCorrect: cmsPaper?.marksPerCorrect ?? baseConfig.marksPerCorrect,
      negativePerWrong: cmsPaper?.negativeMarks ?? baseConfig.negativePerWrong,
    }),
    [paperId, cmsPaper, baseConfig, examType]
  );

  // Build questions list from CMS + fallback bank
  const buildQuestionsForActivePaper = (): PracticeQuestion[] => {
    const generated = generatePracticeQuestions(examType);
    const cmsQuestions = cmsBundle?.prelimsQuestions?.[paperId] || [];
    if (cmsQuestions.length === 0) {
      return generated.slice(0, activePaperMeta.totalQuestions);
    }
    const mappedCms: PracticeQuestion[] = cmsQuestions.map((cq, idx) => ({
      id: cq.id,
      questionNumber: idx + 1,
      sectionNumber: (Math.min(4, Math.floor(idx / 25) + 1) as 1 | 2 | 3 | 4),
      sectionTitle: `Section ${Math.min(4, Math.floor(idx / 25) + 1)}`,
      subject: cq.subject || (examType === 'gs' ? 'General Studies' : 'CSAT'),
      topic: cq.topic || 'Core Syllabus',
      questionText: cq.questionHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
      options: {
        A: cq.optionA,
        B: cq.optionB,
        C: cq.optionC,
        D: cq.optionD,
      },
      correctOption: 'A',
      explanationOfMistake: 'Review official solution and standard reference material.',
      recommendedImprovement: 'Revise related syllabus concepts and PYQs.',
    }));
    if (mappedCms.length >= activePaperMeta.totalQuestions) {
      return mappedCms.slice(0, activePaperMeta.totalQuestions);
    }
    const padCount = activePaperMeta.totalQuestions - mappedCms.length;
    const padded = generated.slice(0, padCount).map((q, i) => ({
      ...q,
      questionNumber: mappedCms.length + i + 1,
    }));
    return [...mappedCms, ...padded];
  };

  // Start Examination
  const handleStartExam = () => {
    hapticNotify('success');
    const qs = buildQuestionsForActivePaper();
    hasSubmittedRef.current = false;
    setQuestions(qs);
    setCurrentIndex(0);
    setAnswers({});
    setMarkedForReview({});
    setVisited({ 1: true });
    setExamSubTab('paper');
    setSecondsLeft(activePaperMeta.durationMinutes * 60);
    setIsPaletteOpen(false);
    setIsSubmitSheetOpen(false);
    setRoute('live-exam');
  };

  // Countdown Timer
  useEffect(() => {
    if (route !== 'live-exam') return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [route]);

  // Auto-submit when timer hits zero
  useEffect(() => {
    if (route === 'live-exam' && secondsLeft === 0 && questions.length > 0 && !hasSubmittedRef.current) {
      handleFinalizeSubmission();
    }
  }, [route, secondsLeft, questions.length]);

  const handleSelectOption = (qNum: number, opt: OptionLetter) => {
    hapticTap('light');
    setAnswers((prev) => ({ ...prev, [qNum]: opt }));
    setVisited((prev) => ({ ...prev, [qNum]: true }));
  };

  const handleClearOption = (qNum: number) => {
    hapticTap('light');
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[qNum];
      return next;
    });
  };

  const handleToggleReview = (qNum: number) => {
    hapticTap('light');
    setMarkedForReview((prev) => ({ ...prev, [qNum]: !prev[qNum] }));
  };

  const jumpToQuestion = (idx: number) => {
    const safeIdx = Math.max(0, Math.min(questions.length - 1, idx));
    const qNum = questions[safeIdx]?.questionNumber;
    if (qNum) {
      setVisited((prev) => ({ ...prev, [qNum]: true }));
    }
    setCurrentIndex(safeIdx);
    setExamSubTab('paper');
    setIsPaletteOpen(false);
  };

  const handleFinalizeSubmission = async () => {
    if (hasSubmittedRef.current || isSubmitting) return;
    hasSubmittedRef.current = true;
    setIsSubmitting(true);
    setIsSubmitSheetOpen(false);

    let resolvedQuestions = questions;
    const cmsIds = new Set((cmsBundle?.prelimsQuestions?.[paperId] || []).map((q) => q.id));
    if (cmsIds.size > 0) {
      const answerById: Record<string, string> = {};
      questions.forEach((q) => {
        if (cmsIds.has(q.id) && answers[q.questionNumber]) {
          answerById[q.id] = answers[q.questionNumber];
        }
      });
      try {
        const scored = await practiceCmsService.scorePrelims(paperId, answerById);
        resolvedQuestions = questions.map((q) => {
          const hit = scored.results?.[q.id];
          if (!hit) return q;
          return {
            ...q,
            correctOption: (hit.correctOption as OptionLetter) || q.correctOption,
            explanationOfMistake: hit.explanationHtml
              ? hit.explanationHtml.replace(/<[^>]+>/g, ' ').trim()
              : q.explanationOfMistake,
          };
        });
      } catch {
        // Safe offline fallback
      }
    }

    const timeTakenMinutes = Math.max(
      1,
      Math.round((activePaperMeta.durationMinutes * 60 - secondsLeft) / 60)
    );

    const record: PracticeAttemptRecord = {
      ...evaluatePracticeAttempt({
        examType,
        candidateInfo: {
          candidateName: profile.name || 'Aspirant',
          paperTitle: activePaperMeta.title,
          state: profile.state || 'India',
          district: 'New Delhi',
          pinCode: '110001',
        },
        questions: resolvedQuestions,
        lockedAnswers: answers,
        timeTakenMinutes,
        overrideConfig: {
          title: activePaperMeta.title,
          totalQuestions: activePaperMeta.totalQuestions,
          totalMarks: activePaperMeta.maxMarks,
          marksPerCorrect: activePaperMeta.marksPerCorrect,
          negativePerWrong: activePaperMeta.negativePerWrong,
        },
      }),
      examId: activeExam,
    };

    const nextHistory = savePracticeAttempt(record);
    setPrelimsHistory(nextHistory);
    setActiveResult(record);
    setResultTab('overview');
    setIsSubmitting(false);
    hapticNotify('success');
    setRoute('results');
  };

  const filteredPrelimsHistory = useMemo(
    () => prelimsHistory.filter((h) => normalizeExamId(h.examId) === activeExam),
    [prelimsHistory, activeExam]
  );
  const filteredMainsHistory = useMemo(
    () => mainsHistory.filter((h) => normalizeExamId(h.examId) === activeExam),
    [mainsHistory, activeExam]
  );

  const examLabelPrefix =
    activeExam === 'APPSC_GROUP_1'
      ? 'APPSC'
      : activeExam === 'TGPSC_GROUP_1'
      ? 'TGPSC'
      : 'UPSC';

  // =========================================================================
  // ROUTE: MAINS PRACTICE
  // =========================================================================
  if (route === 'mains') {
    return (
      <MobileMainsPracticeView
        profile={profile}
        activeExam={activeExam}
        onBack={() => setRoute('landing')}
        onFullScreenChange={onFullScreenChange}
        onSaveAttempt={(record) => {
          const next = [record, ...mainsHistory];
          saveMainsExamHistoryList(next);
          setMainsHistory(next);
        }}
      />
    );
  }

  // =========================================================================
  // ROUTE: MY HISTORY
  // =========================================================================
  if (route === 'history') {
    return (
      <MobilePracticeHistoryView
        prelimsHistory={filteredPrelimsHistory}
        mainsHistory={filteredMainsHistory}
        onBack={() => setRoute('landing')}
        onViewPrelimsResult={(rec) => {
          setActiveResult(rec);
          setResultTab('overview');
          setRoute('results');
        }}
      />
    );
  }

  // =========================================================================
  // ROUTE: LIVE EXAMINATION INTERFACE (FULLSCREEN, STICKY TIMER + SYNCED OMR)
  // =========================================================================
  if (route === 'live-exam' && questions.length > 0) {
    const q = questions[currentIndex];
    const selectedOpt = answers[q.questionNumber];
    const isMarked = Boolean(markedForReview[q.questionNumber]);
    const answeredCount = Object.keys(answers).length;
    const markedCount = Object.values(markedForReview).filter(Boolean).length;
    const visitedCount = Object.keys(visited).length;
    const notVisitedCount = Math.max(0, questions.length - visitedCount);
    const unansweredCount = Math.max(0, questions.length - answeredCount);
    const isWarningTime = secondsLeft <= 900 && secondsLeft > 300;
    const isCriticalTime = secondsLeft <= 300;
    const negLabel = activePaperMeta.negativePerWrong.toFixed(2);

    return (
      <div className="flex flex-col h-[100dvh] w-full bg-[#F8FAFC] text-[#17264A] overflow-hidden select-none">
        {/* A. FIXED STICKY EXAMINATION HEADER */}
        <header className="pt-safe shrink-0 z-30 bg-white border-b border-[#E2E8F0] px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-2xs">
          <div className="min-w-0 flex-1">
            <p className="sprint-heading text-[13.5px] font-extrabold text-[#17264A] truncate">
              {activePaperMeta.shortTitle}
            </p>
            <p className="text-[11px] font-medium text-[#64748B] truncate">
              {profile.name || 'Aspirant'}
            </p>
          </div>

          {/* Always-visible Countdown Timer */}
          <div
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[12.5px] font-extrabold tabular-nums shrink-0 border ${
              isCriticalTime
                ? 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA] animate-pulse'
                : isWarningTime
                ? 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]'
                : 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            {formatHms(secondsLeft)}
          </div>

          <button
            type="button"
            onClick={() => {
              hapticTap('medium');
              setIsSubmitSheetOpen(true);
            }}
            className="mobile-keep-white sprint-press shrink-0 rounded-xl bg-[#17264A] px-3 py-1.5 text-[12px] font-bold text-white"
          >
            Submit
          </button>
        </header>

        {/* B. SEGMENTED QUESTION PAPER | OMR SHEET + PROGRESS STRIP */}
        <div className="shrink-0 bg-white border-b border-[#E2E8F0] px-3.5 pt-2 pb-2.5 space-y-2">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#EEF2F6] p-1">
            <button
              type="button"
              onClick={() => {
                hapticTap('light');
                setExamSubTab('paper');
              }}
              className={`rounded-lg py-1.5 text-[12px] font-extrabold tracking-wide transition-colors ${
                examSubTab === 'paper'
                  ? 'bg-white text-[#17264A] shadow-2xs'
                  : 'text-[#64748B]'
              }`}
            >
              QUESTION PAPER
            </button>
            <button
              type="button"
              onClick={() => {
                hapticTap('light');
                setExamSubTab('omr');
              }}
              className={`rounded-lg py-1.5 text-[12px] font-extrabold tracking-wide transition-colors ${
                examSubTab === 'omr'
                  ? 'bg-white text-[#17264A] shadow-2xs'
                  : 'text-[#64748B]'
              }`}
            >
              OMR SHEET ({answeredCount}/{questions.length})
            </button>
          </div>

          <div className="flex items-center justify-between text-[12px] font-bold">
            <span className="text-[#17264A] tabular-nums">
              Question {String(q.questionNumber).padStart(2, '0')} / {questions.length}
            </span>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-bold text-[#475569] tabular-nums">
                +{activePaperMeta.marksPerCorrect} / -{negLabel}
              </span>
              <button
                type="button"
                onClick={() => {
                  hapticTap('light');
                  setIsPaletteOpen(true);
                }}
                aria-label="Open Question Palette"
                className="sprint-press inline-flex items-center gap-1 rounded-md bg-[#EFF6FF] border border-[#BFDBFE] px-2 py-0.5 text-[11px] font-bold text-[#2563EB]"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Palette
              </button>
            </div>
          </div>
        </div>

        {/* C. MAIN EXAM CONTENT (QUESTION PAPER OR OMR SHEET) */}
        {examSubTab === 'paper' ? (
          <div className="flex-1 overflow-y-auto overflow-x-hidden mobile-scroll px-4 py-4 space-y-4">
            {/* Subject / Topic + Status Pills */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-lg bg-[#EFF6FF] border border-[#DBEAFE] px-2.5 py-1 text-[11.5px] font-bold text-[#2563EB]">
                {q.subject} · {q.topic}
              </span>
              {isMarked && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] px-2 py-0.5 text-[11px] font-bold text-[#D97706]">
                  <Flag className="h-3 w-3" />
                  Marked
                </span>
              )}
            </div>

            {/* Question Stem */}
            <div className="rounded-[18px] border border-[#E2E8F0] bg-white p-4 shadow-2xs">
              <p className="text-[15.5px] font-semibold leading-[1.68] text-[#17264A] whitespace-pre-line">
                <span className="font-extrabold text-[#2563EB] mr-1.5">Q{q.questionNumber}.</span>
                {q.questionText}
              </p>
            </div>

            {/* Large Touch-Friendly Options A, B, C, D */}
            <div className="space-y-2.5">
              {OPTIONS.map((opt) => {
                const isSelected = selectedOpt === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectOption(q.questionNumber, opt)}
                    className={`sprint-press flex w-full items-start gap-3 rounded-[16px] border p-3.5 text-left transition-colors ${
                      isSelected
                        ? 'border-[#2563EB] bg-[#EFF6FF] ring-2 ring-[#2563EB]/20'
                        : 'border-[#E2E8F0] bg-white'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold ${
                        isSelected
                          ? 'mobile-keep-white bg-[#2563EB] text-white'
                          : 'bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1]'
                      }`}
                    >
                      {opt}
                    </span>
                    <span
                      className={`text-[14.5px] leading-relaxed ${
                        isSelected ? 'font-bold text-[#17264A]' : 'font-medium text-[#334155]'
                      }`}
                    >
                      {q.options[opt]}
                    </span>
                  </button>
                );
              })}

              {selectedOpt && (
                <button
                  type="button"
                  onClick={() => handleClearOption(q.questionNumber)}
                  className="text-[12.5px] font-bold text-[#64748B] px-1 pt-1"
                >
                  Clear Response
                </button>
              )}
            </div>
          </div>
        ) : (
          /* D. RESPONSIVE MOBILE OMR ANSWER SHEET (ZERO HORIZONTAL OVERFLOW) */
          <div className="flex-1 overflow-y-auto overflow-x-hidden mobile-scroll px-3.5 py-3 space-y-2">
            <div className="grid grid-cols-[52px_1fr_1fr_1fr_1fr] items-center px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
              <span>Q.No</span>
              <span className="text-center">A</span>
              <span className="text-center">B</span>
              <span className="text-center">C</span>
              <span className="text-center">D</span>
            </div>

            {questions.map((item, idx) => {
              const ans = answers[item.questionNumber];
              const marked = Boolean(markedForReview[item.questionNumber]);
              return (
                <div
                  key={item.id}
                  className={`grid grid-cols-[52px_1fr_1fr_1fr_1fr] items-center rounded-2xl border px-3 py-2.5 ${
                    ans
                      ? 'border-[#BFDBFE] bg-white'
                      : 'border-[#E2E8F0] bg-white/80'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => jumpToQuestion(idx)}
                    className="flex items-center gap-1.5 text-left"
                  >
                    <span className="text-[13px] font-extrabold text-[#17264A] tabular-nums">
                      {String(item.questionNumber).padStart(2, '0')}
                    </span>
                    {marked && <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />}
                  </button>

                  {OPTIONS.map((opt) => {
                    const checked = ans === opt;
                    return (
                      <div key={opt} className="flex justify-center">
                        <button
                          type="button"
                          onClick={() => handleSelectOption(item.questionNumber, opt)}
                          aria-label={`Question ${item.questionNumber} Option ${opt}`}
                          className={`sprint-press flex h-10 w-10 items-center justify-center rounded-full text-[13px] font-extrabold transition-all ${
                            checked
                              ? 'mobile-keep-white bg-[#17264A] text-white shadow-sm scale-105'
                              : 'border-2 border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]'
                          }`}
                        >
                          {opt}
                        </button>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}

        {/* E. FIXED BOTTOM EXAMINATION CONTROLS */}
        <footer className="pb-safe shrink-0 z-20 bg-white border-t border-[#E2E8F0] px-3 py-2.5">
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => {
                hapticTap('light');
                jumpToQuestion(currentIndex - 1);
              }}
              className="sprint-press rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 text-[13px] font-bold text-[#17264A] disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              onClick={() => handleToggleReview(q.questionNumber)}
              className={`sprint-press inline-flex items-center justify-center gap-1 rounded-xl border py-2.5 text-[12.5px] font-bold ${
                isMarked
                  ? 'border-[#F59E0B] bg-[#FFFBEB] text-[#B45309]'
                  : 'border-[#E2E8F0] bg-white text-[#475569]'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              {isMarked ? 'Marked' : 'Review'}
            </button>

            <button
              type="button"
              onClick={() => {
                hapticTap('light');
                if (currentIndex < questions.length - 1) {
                  jumpToQuestion(currentIndex + 1);
                } else {
                  setIsSubmitSheetOpen(true);
                }
              }}
              className="mobile-keep-white sprint-press rounded-xl bg-[#2563EB] py-2.5 text-[13px] font-bold text-white"
            >
              {currentIndex < questions.length - 1 ? 'Next' : 'Finish'}
            </button>
          </div>
        </footer>

        {/* F. QUESTION PALETTE BOTTOM SHEET */}
        <AnimatePresence>
          {isPaletteOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsPaletteOpen(false)}
                className="fixed inset-0 z-40 bg-[#17264A]/45 backdrop-blur-xs"
              />
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', stiffness: 360, damping: 34 }}
                className="pb-safe fixed bottom-0 left-0 right-0 z-50 max-h-[78dvh] flex flex-col rounded-t-3xl bg-white shadow-2xl"
              >
                <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#E2E8F0]">
                  <h3 className="sprint-heading text-[16px] font-extrabold text-[#17264A]">
                    Question Palette
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsPaletteOpen(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F9] text-[#475569]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Status Legend */}
                <div className="grid grid-cols-2 gap-2 px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11.5px] font-semibold text-[#475569]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" />
                    Answered ({answeredCount})
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
                    Review ({markedCount})
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" />
                    Unanswered ({Math.max(0, visitedCount - answeredCount)})
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                    Not Visited ({notVisitedCount})
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto mobile-scroll p-4">
                  <div className="grid grid-cols-5 gap-2">
                    {questions.map((item, idx) => {
                      const qNum = item.questionNumber;
                      const isAns = Boolean(answers[qNum]);
                      const isRev = Boolean(markedForReview[qNum]);
                      const isVis = Boolean(visited[qNum]);
                      const isCurr = idx === currentIndex;

                      let style = 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]';
                      if (isRev) style = 'bg-[#FEF3C7] text-[#B45309] border-[#F59E0B]';
                      else if (isAns) style = 'bg-[#DCFCE7] text-[#15803D] border-[#22C55E]';
                      else if (isVis) style = 'bg-[#FEE2E2] text-[#B91C1C] border-[#F87171]';

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => jumpToQuestion(idx)}
                          className={`sprint-press h-11 rounded-xl border text-[13px] font-extrabold tabular-nums ${style} ${
                            isCurr ? 'ring-2 ring-[#2563EB] ring-offset-1' : ''
                          }`}
                        >
                          {qNum}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* G. SUBMISSION CONFIRMATION SHEET */}
        <AnimatePresence>
          {isSubmitSheetOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsSubmitSheetOpen(false)}
                className="fixed inset-0 z-40 bg-[#17264A]/45 backdrop-blur-xs"
              />
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', stiffness: 360, damping: 34 }}
                className="pb-safe fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl bg-white p-5 shadow-2xl space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="sprint-heading text-[18px] font-extrabold text-[#17264A]">
                    Submit Examination?
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsSubmitSheetOpen(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F9] text-[#475569]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] p-3">
                    <p className="sprint-heading text-[20px] font-black text-[#15803D] tabular-nums">
                      {answeredCount}
                    </p>
                    <p className="text-[12px] font-semibold text-[#166534]">Answered</p>
                  </div>
                  <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-3">
                    <p className="sprint-heading text-[20px] font-black text-[#DC2626] tabular-nums">
                      {unansweredCount}
                    </p>
                    <p className="text-[12px] font-semibold text-[#991B1B]">Unanswered</p>
                  </div>
                  <div className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-3">
                    <p className="sprint-heading text-[20px] font-black text-[#D97706] tabular-nums">
                      {markedCount}
                    </p>
                    <p className="text-[12px] font-semibold text-[#92400E]">Marked for Review</p>
                  </div>
                  <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">
                    <p className="sprint-heading text-[20px] font-black text-[#475569] tabular-nums">
                      {notVisitedCount}
                    </p>
                    <p className="text-[12px] font-semibold text-[#64748B]">Not Visited</p>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-3 text-[12px] font-medium text-[#92400E]">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#D97706]" />
                  <span>
                    Submitting locks your OMR sheet permanently and calculates your final score.
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsSubmitSheetOpen(false)}
                    className="sprint-press rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] py-3.5 text-[14px] font-bold text-[#17264A]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleFinalizeSubmission}
                    className="mobile-keep-white sprint-press rounded-2xl bg-[#2563EB] py-3.5 text-[14px] font-bold text-white disabled:opacity-60"
                  >
                    {isSubmitting ? 'Scoring...' : 'Submit Examination'}
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // =========================================================================
  // ROUTE: RESULTS & SOLUTIONS SCREEN (SECTION 9)
  // =========================================================================
  if (route === 'results' && activeResult) {
    const pct = Math.max(0, Math.round((activeResult.finalScore / Math.max(1, activeResult.maxMarks)) * 100));

    return (
      <div className="min-h-full bg-[#F8FAFC] px-4 pt-3 pb-28 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setRoute('landing')}
              className="sprint-press flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-[#E2E8F0] text-[#17264A]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h1 className="sprint-heading text-[18px] font-extrabold text-[#17264A] truncate">
              Examination Results
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setRoute('history')}
            className="text-[13px] font-bold text-[#2563EB]"
          >
            My History
          </button>
        </div>

        {/* Score Summary Card */}
        <div className="rounded-[22px] border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#2563EB]">
                {activeResult.examinationName}
              </p>
              <p className="sprint-heading mt-1 text-[32px] font-black text-[#17264A] tabular-nums leading-none">
                {activeResult.finalScore.toFixed(2)}
                <span className="text-[16px] font-semibold text-[#64748B]">
                  {' '}/ {activeResult.maxMarks}
                </span>
              </p>
            </div>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#2563EB]">
              <Award className="h-6 w-6" />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[12px] font-bold">
              <span className="text-[#475569]">Score Percentage: {pct}%</span>
              <span className="text-[#2563EB]">Accuracy: {Math.round(activeResult.accuracy)}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#EEF2F6] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2563EB] transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(4, pct))}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] p-2.5 text-center">
              <p className="sprint-heading text-[18px] font-black text-[#15803D] tabular-nums">
                {activeResult.correct}
              </p>
              <p className="text-[11px] font-semibold text-[#166534]">Correct</p>
            </div>
            <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-2.5 text-center">
              <p className="sprint-heading text-[18px] font-black text-[#DC2626] tabular-nums">
                {activeResult.incorrect}
              </p>
              <p className="text-[11px] font-semibold text-[#991B1B]">Incorrect</p>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-2.5 text-center">
              <p className="sprint-heading text-[18px] font-black text-[#475569] tabular-nums">
                {activeResult.unanswered}
              </p>
              <p className="text-[11px] font-semibold text-[#64748B]">Unanswered</p>
            </div>
          </div>
        </div>

        {/* Results Sub-Navigation Tabs */}
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#EEF2F6] p-1">
          <button
            type="button"
            onClick={() => setResultTab('overview')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13px] font-bold ${
              resultTab === 'overview' ? 'bg-white text-[#17264A] shadow-2xs' : 'text-[#64748B]'
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            Subject Analysis
          </button>
          <button
            type="button"
            onClick={() => setResultTab('solutions')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13px] font-bold ${
              resultTab === 'solutions' ? 'bg-white text-[#17264A] shadow-2xs' : 'text-[#64748B]'
            }`}
          >
            <FileText className="h-4 w-4" />
            View Solutions
          </button>
        </div>

        {resultTab === 'overview' ? (
          <div className="space-y-2.5">
            {activeResult.subjectAnalysis.map((sub) => (
              <div
                key={sub.subject}
                className="rounded-[18px] border border-[#E2E8F0] bg-white p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <p className="sprint-heading text-[14.5px] font-bold text-[#17264A]">
                    {sub.subject}
                  </p>
                  <span className="text-[12.5px] font-extrabold text-[#2563EB] tabular-nums">
                    {Math.round(sub.accuracy)}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#EEF2F6] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#2563EB]"
                    style={{ width: `${Math.min(100, Math.round(sub.accuracy))}%` }}
                  />
                </div>
                <p className="text-[11.5px] font-medium text-[#64748B] tabular-nums">
                  Correct: {sub.correct} · Incorrect: {sub.incorrect} · Total: {sub.total}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2.5">
            {activeResult.questionRecords.map((qr) => (
              <div
                key={qr.questionNumber}
                className="rounded-[18px] border border-[#E2E8F0] bg-white p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-extrabold text-[#17264A]">
                    Q{qr.questionNumber} · {qr.subject}
                  </span>
                  {qr.result === 'Correct' ? (
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#16A34A]">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                    </span>
                  ) : qr.result === 'Incorrect' ? (
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#DC2626]">
                      <XCircle className="h-3.5 w-3.5" /> Incorrect
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#64748B]">
                      <MinusCircle className="h-3.5 w-3.5" /> Skipped
                    </span>
                  )}
                </div>
                <p className="text-[12px] font-semibold text-[#475569]">
                  Your Answer: <strong className="text-[#17264A]">{qr.studentAnswer || '—'}</strong> ·
                  Correct: <strong className="text-[#16A34A]">{qr.correctAnswer}</strong>
                </p>
                {qr.explanationOfMistake && (
                  <p className="text-[12.5px] leading-relaxed text-[#475569] pt-0.5">
                    {qr.explanationOfMistake}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // ROUTE: EXAMINATION INSTRUCTIONS (SECTION 5)
  // =========================================================================
  if (route === 'instructions') {
    return (
      <div className="min-h-full bg-[#F8FAFC] px-4 pt-3 pb-28 space-y-4">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setRoute('paper-list')}
            className="sprint-press flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-[#E2E8F0] text-[#17264A]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h1 className="sprint-heading text-[20px] font-extrabold text-[#17264A]">
            Examination Instructions
          </h1>
        </div>

        {/* Essential Specs Card */}
        <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-4 shadow-xs space-y-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#2563EB]">
              {examLabelPrefix} PRELIMS
            </p>
            <h2 className="sprint-heading text-[17px] font-extrabold text-[#17264A] mt-0.5">
              {activePaperMeta.title}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-[12.5px]">
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-2.5">
              <p className="text-[#64748B] font-medium">Candidate</p>
              <p className="font-bold text-[#17264A] truncate">{profile.name || 'Aspirant'}</p>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-2.5">
              <p className="text-[#64748B] font-medium">Duration</p>
              <p className="font-bold text-[#17264A]">{activePaperMeta.durationMinutes} Minutes</p>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-2.5">
              <p className="text-[#64748B] font-medium">Questions / Marks</p>
              <p className="font-bold text-[#17264A]">
                {activePaperMeta.totalQuestions} Qs · {activePaperMeta.maxMarks} Marks
              </p>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-2.5">
              <p className="text-[#64748B] font-medium">Marking Scheme</p>
              <p className="font-bold text-[#17264A]">
                +{activePaperMeta.marksPerCorrect} / -{activePaperMeta.negativePerWrong.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Essential Rules */}
        <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-4 shadow-xs space-y-2 text-[13px] leading-relaxed text-[#334155]">
          <p className="sprint-heading text-[14px] font-extrabold text-[#17264A]">
            Important Instructions
          </p>
          <ul className="list-disc pl-4 space-y-1.5">
            <li>Each question carries +{activePaperMeta.marksPerCorrect} marks for a correct answer and -{activePaperMeta.negativePerWrong.toFixed(2)} for an incorrect answer.</li>
            <li>You can switch freely between the Question Paper and OMR Sheet — both remain synchronized.</li>
            <li>The countdown timer runs continuously and submits the paper automatically at 00:00:00.</li>
            <li>Submitting locks the OMR sheet permanently and generates your detailed score report.</li>
          </ul>
        </div>

        {/* Confirmation Checkbox */}
        <button
          type="button"
          onClick={() => {
            hapticTap('light');
            setInstructionsConfirmed((v) => !v);
          }}
          className="sprint-press flex w-full items-start gap-3 rounded-[18px] border border-[#E2E8F0] bg-white p-4 text-left"
        >
          {instructionsConfirmed ? (
            <CheckSquare className="h-5 w-5 shrink-0 text-[#2563EB] mt-0.5" />
          ) : (
            <Square className="h-5 w-5 shrink-0 text-[#94A3B8] mt-0.5" />
          )}
          <span className="text-[13.5px] font-semibold text-[#17264A] leading-snug">
            I have read and understood all examination instructions and am ready to begin.
          </span>
        </button>

        {/* Start Examination CTA */}
        <button
          type="button"
          disabled={!instructionsConfirmed}
          onClick={handleStartExam}
          className="mobile-keep-white sprint-press w-full rounded-2xl bg-[#2563EB] py-4 sprint-heading text-[15.5px] font-bold text-white shadow-[0_8px_20px_-4px_rgba(37,99,235,0.45)] disabled:opacity-45"
        >
          Start Examination
        </button>
      </div>
    );
  }

  // =========================================================================
  // ROUTE: PAPER SELECTION LIST (SECTION 4)
  // =========================================================================
  if (route === 'paper-list') {
    return (
      <div className="min-h-full bg-[#F8FAFC] px-4 pt-3 pb-28 space-y-4">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setRoute('prelims-select')}
            className="sprint-press flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-[#E2E8F0] text-[#17264A]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h1 className="sprint-heading text-[20px] font-extrabold text-[#17264A]">
            {examType === 'gs' ? 'GS Paper I' : 'CSAT Paper II'}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            hapticTap('light');
            setInstructionsConfirmed(false);
            setRoute('instructions');
          }}
          className="sprint-press w-full rounded-[20px] border border-[#E2E8F0] bg-white p-4 text-left shadow-[0_2px_10px_rgba(15,23,42,0.04)] space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="sprint-heading text-[16.5px] font-extrabold text-[#17264A]">
              {activePaperMeta.title}
            </h2>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#2563EB]" />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold text-[#475569]">
            <span className="rounded-lg bg-[#F1F5F9] px-2.5 py-1">
              {activePaperMeta.totalQuestions} Questions
            </span>
            <span className="rounded-lg bg-[#F1F5F9] px-2.5 py-1">
              {activePaperMeta.durationMinutes} min
            </span>
            <span className="rounded-lg bg-[#F1F5F9] px-2.5 py-1">
              {activePaperMeta.maxMarks} Marks
            </span>
            <span className="rounded-lg bg-[#FEF2F2] text-[#B91C1C] px-2.5 py-1">
              -{activePaperMeta.negativePerWrong.toFixed(2)} Negative
            </span>
          </div>
        </button>
      </div>
    );
  }

  // =========================================================================
  // ROUTE: UPSC PRELIMS PRACTICE SELECTION — EXACTLY 2 CARDS (SECTION 3)
  // =========================================================================
  if (route === 'prelims-select') {
    return (
      <div className="min-h-full bg-[#F8FAFC] px-4 pt-3 pb-28 space-y-5">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setRoute('landing')}
            className="sprint-press flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-[#E2E8F0] text-[#17264A]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h1 className="sprint-heading text-[20px] font-extrabold text-[#17264A]">
            {examLabelPrefix} Prelims Practice
          </h1>
        </div>

        <div className="space-y-3.5">
          {/* CARD 1: GS */}
          <button
            type="button"
            onClick={() => {
              hapticTap('light');
              setExamType('gs');
              setRoute('paper-list');
            }}
            className="sprint-press w-full rounded-[20px] border border-[#E2E8F0] bg-white px-5 py-5 flex items-center justify-between gap-4 text-left shadow-[0_2px_10px_rgba(15,23,42,0.04)]"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#2563EB]">
                <Landmark className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="sprint-heading text-[18px] font-extrabold text-[#17264A]">GS</p>
                <p className="text-[12.5px] font-medium text-[#64748B]">General Studies Paper I</p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#94A3B8]" />
          </button>

          {/* CARD 2: CSAT */}
          <button
            type="button"
            onClick={() => {
              hapticTap('light');
              setExamType('csat');
              setRoute('paper-list');
            }}
            className="sprint-press w-full rounded-[20px] border border-[#E2E8F0] bg-white px-5 py-5 flex items-center justify-between gap-4 text-left shadow-[0_2px_10px_rgba(15,23,42,0.04)]"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F5F3FF] text-[#7C3AED]">
                <Brain className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="sprint-heading text-[18px] font-extrabold text-[#17264A]">CSAT</p>
                <p className="text-[12.5px] font-medium text-[#64748B]">
                  Civil Services Aptitude Test Paper II
                </p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#94A3B8]" />
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // ROUTE: PRACTICE & ASSESSMENT MAIN SCREEN — BANNER + EXACTLY 3 CARDS (SECTION 2)
  // =========================================================================
  return (
    <div className="min-h-full bg-[#F8FAFC] px-4 pt-4 pb-28 space-y-5">
      {/* Clean Top Banner */}
      <div className="rounded-[20px] bg-[#17264A] px-5 py-6 shadow-xs">
        <h1 className="mobile-keep-white sprint-heading text-[22px] font-extrabold text-white tracking-tight">
          Practice &amp; Assessment
        </h1>
      </div>

      {/* Exactly THREE Large Clickable Navigation Cards — Icon + Title + Right Arrow ONLY */}
      <div className="space-y-3.5">
        <button
          type="button"
          onClick={() => {
            hapticTap('light');
            setRoute('prelims-select');
          }}
          className="sprint-press w-full rounded-[20px] border border-[#E2E8F0] bg-white px-5 py-5 flex items-center justify-between gap-4 text-left shadow-[0_2px_10px_rgba(15,23,42,0.04)]"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#2563EB]">
              <BookOpenCheck className="h-6 w-6" />
            </div>
            <span className="sprint-heading text-[17px] font-extrabold text-[#17264A]">
              Prelims Practice
            </span>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-[#94A3B8]" />
        </button>

        <button
          type="button"
          onClick={() => {
            hapticTap('light');
            setRoute('mains');
          }}
          className="sprint-press w-full rounded-[20px] border border-[#E2E8F0] bg-white px-5 py-5 flex items-center justify-between gap-4 text-left shadow-[0_2px_10px_rgba(15,23,42,0.04)]"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F5F3FF] text-[#7C3AED]">
              <PenTool className="h-6 w-6" />
            </div>
            <span className="sprint-heading text-[17px] font-extrabold text-[#17264A]">
              Mains Practice
            </span>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-[#94A3B8]" />
        </button>

        <button
          type="button"
          onClick={() => {
            hapticTap('light');
            setRoute('history');
          }}
          className="sprint-press w-full rounded-[20px] border border-[#E2E8F0] bg-white px-5 py-5 flex items-center justify-between gap-4 text-left shadow-[0_2px_10px_rgba(15,23,42,0.04)]"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F0FDF4] text-[#16A34A]">
              <History className="h-6 w-6" />
            </div>
            <span className="sprint-heading text-[17px] font-extrabold text-[#17264A]">
              My History
            </span>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-[#94A3B8]" />
        </button>
      </div>
    </div>
  );
};
