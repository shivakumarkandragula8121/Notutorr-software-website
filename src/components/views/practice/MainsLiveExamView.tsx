import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Send,
  AlertTriangle,
  CheckCircle2,
  FileText,
  UploadCloud,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Grid,
  X,
} from 'lucide-react';
import { CandidateInfo } from '../../../data/practiceAssessmentData';
import {
  MainsExamQuestionConfig,
  MainsPaperConfig,
  MainsQuestionAttemptState,
  createInitialMainsQuestionStates,
  generatePaperQuestions,
} from '../../../data/mainsPracticeData';
import { NOTUTORR_LOGO, NOTUTORR_LOGO_FALLBACK } from '../../../assets';
import { MainsExaminerModal } from '../../examiner/MainsExaminerModal';
import { CmsMainsQuestion } from '../../../types/practiceCms';

interface MainsLiveExamViewProps {
  paper: MainsPaperConfig;
  cmsQuestions?: CmsMainsQuestion[];
  candidateInfo: CandidateInfo;
  onExitExam?: () => void;
  onCompleteExam: (params: {
    questions: MainsExamQuestionConfig[];
    questionStates: Record<number, MainsQuestionAttemptState>;
    timeTakenMinutes: number;
  }) => void;
}

export const MainsLiveExamView: React.FC<MainsLiveExamViewProps> = ({
  paper,
  cmsQuestions,
  candidateInfo,
  onExitExam,
  onCompleteExam,
}) => {
  const questions = useMemo(() => {
    const generated = generatePaperQuestions(paper);
    const cmsList = (cmsQuestions || []).map((mq, idx) => ({
      questionNumber: mq.questionNumber || idx + 1,
      sectionLabel: mq.sectionLabel || 'Section A',
      subject: mq.subject || paper.name,
      questionText: mq.questionText,
      marks: Number(mq.marks || 15),
      wordLimit: Number(mq.wordLimit || 250),
    }));
    if (cmsList.length === 0) return generated;
    const totalCount = Math.max(paper.defaultQuestionCount, cmsList.length);
    const merged: MainsExamQuestionConfig[] = [...cmsList];
    for (let i = merged.length; i < totalCount; i++) {
      const fb = generated[i % generated.length];
      merged.push({ ...fb, questionNumber: i + 1 });
    }
    return merged.slice(0, paper.defaultQuestionCount);
  }, [paper, cmsQuestions]);
  const [questionStates, setQuestionStates] = useState<Record<number, MainsQuestionAttemptState>>(() =>
    createInitialMainsQuestionStates(questions)
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);

  const totalDurationSec = paper.durationMinutes * 60; // 180 mins = 10800s (02:59:59 countdown)
  const [remainingSeconds, setRemainingSeconds] = useState(totalDurationSec - 1);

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

  const statesRef = useRef(questionStates);
  statesRef.current = questionStates;
  const remainingRef = useRef(remainingSeconds);
  remainingRef.current = remainingSeconds;
  const submittedRef = useRef(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          if (!submittedRef.current) {
            submittedRef.current = true;
            onCompleteExam({
              questions,
              questionStates: statesRef.current,
              timeTakenMinutes: paper.durationMinutes,
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [onCompleteExam, paper.durationMinutes, questions]);

  const formatHMS = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const activeQuestion = questions[currentIdx];
  const activeState = questionStates[activeQuestion.questionNumber];

  const allStates = Object.values(questionStates);
  const uploadedCount = allStates.filter((s) => s.status === 'uploaded').length;
  const pendingCount = allStates.filter((s) => s.status === 'pending-upload').length;
  const notAttemptedCount = allStates.filter((s) => s.status === 'not-attempted').length;

  const isCritical = remainingSeconds <= 300;
  const isWarn = remainingSeconds <= 900 && remainingSeconds > 300;

  const markQuestionStatus = (qNum: number, status: MainsQuestionAttemptState['status']) => {
    setQuestionStates((prev) => {
      const existing = prev[qNum];
      if (!existing || existing.status === 'uploaded') return prev;
      return {
        ...prev,
        [qNum]: { ...existing, status },
      };
    });
  };

  const handleConfirmSubmit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    const elapsedMinutes = Math.max(1, Math.round((totalDurationSec - remainingRef.current) / 60));
    onCompleteExam({
      questions,
      questionStates,
      timeTakenMinutes: elapsedMinutes,
    });
  };

  const getStatusBadge = (st: MainsQuestionAttemptState['status']) => {
    if (st === 'uploaded') {
      return {
        dot: 'bg-emerald-500',
        label: 'Uploaded',
        pill: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
      };
    }
    if (st === 'pending-upload') {
      return {
        dot: 'bg-[#1677F8]',
        label: 'Pending Upload',
        pill: 'bg-[#1677F8]/15 text-[#3294FF] border-[#1677F8]/35',
      };
    }
    return {
      dot: 'bg-[#778397]',
      label: 'Not Attempted',
      pill: 'bg-[#141B26] text-[#778397] border-[#293A52]',
    };
  };

  const content = (
    <div className="fixed inset-0 z-[80] h-screen w-screen overflow-hidden flex flex-col bg-[#080C13] text-[#F4F7FC] select-none">
      {/* TOP HEADER */}
      <header className="shrink-0 h-14 sm:h-16 bg-[#141B26] border-b border-[#293A52] px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          {onExitExam && (
            <button
              type="button"
              onClick={() => {
                if (uploadedCount > 0 || pendingCount > 0) {
                  setIsExitModalOpen(true);
                } else {
                  onExitExam();
                }
              }}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-xs font-bold text-[#CBD5E1] hover:text-white transition-colors shrink-0 cursor-pointer"
              title="Back to Mains Schedule"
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
            <span className="font-playfair font-black text-sm sm:text-base text-[#F4F7FC] hidden sm:inline">
              NOTUTORR
            </span>
          </div>

          <div className="h-6 w-px bg-[#293A52] hidden sm:block" />

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-[#F4F7FC] truncate">
                {paper.name}
              </span>
              <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-bold text-emerald-400 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>LIVE</span>
              </span>
            </div>
            <p className="text-[10px] sm:text-[11px] text-[#A6B1C2] truncate">
              Candidate: <strong className="text-[#F4F7FC]">{candidateInfo.candidateName}</strong>
              {candidateInfo.district ? ` · ${candidateInfo.district}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div
            className={`px-2.5 sm:px-3.5 py-1.5 rounded-xl border flex items-center gap-2 font-mono text-xs sm:text-sm font-black ${
              isCritical
                ? 'bg-rose-500/20 border-rose-500/60 text-rose-400 animate-pulse'
                : isWarn
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                  : 'bg-[#172235] border-[#293A52] text-[#3294FF]'
            }`}
            title="Prescribed 3-Hour Countdown Timer"
          >
            <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>{formatHMS(remainingSeconds)}</span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            title={isLightTheme ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            className="p-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer hidden sm:flex"
          >
            {isLightTheme ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setIsSubmitModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold shadow-sm cursor-pointer active:scale-95"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Submit Examination</span>
            <span className="sm:hidden">Submit</span>
          </button>
        </div>
      </header>

      {/* MOBILE BAR */}
      <div className="lg:hidden shrink-0 bg-[#141B26] border-b border-[#293A52] px-3 py-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#172235] border border-[#293A52] text-xs font-bold text-[#F4F7FC] cursor-pointer"
        >
          <Grid className="w-3.5 h-3.5 text-[#3294FF]" />
          <span>Questions ({uploadedCount}/{questions.length} Uploaded)</span>
        </button>

        <span className="text-[11px] font-mono text-[#A6B1C2]">
          Q.{activeQuestion.questionNumber}/{questions.length}
        </span>
      </div>

      {/* MAIN TWO-PANEL FIXED VIEWPORT */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* LEFT PANEL – QUESTION NAVIGATION */}
        <aside
          className={`hidden lg:flex shrink-0 bg-[#141B26] border-r border-[#293A52] flex-col overflow-hidden transition-all duration-200 ${
            sidebarCollapsed ? 'w-16' : 'w-72 xl:w-80'
          }`}
        >
          <div className="p-3 border-b border-[#293A52] flex items-center justify-between gap-2">
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#3294FF] truncate">
                  {paper.name}
                </span>
                <span className="text-[11px] text-[#A6B1C2]">Question Navigator</span>
              </div>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              title={sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'}
              className="p-1.5 rounded-lg bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer mx-auto"
            >
              {sidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
          </div>

          {/* Summary Counts */}
          {!sidebarCollapsed && (
            <div className="p-3 border-b border-[#293A52] grid grid-cols-2 gap-2 text-[10px]">
              <div className="p-2 rounded-lg bg-[#172235] border border-[#293A52] flex items-center justify-between">
                <span className="text-[#A6B1C2]">Total Qs</span>
                <strong className="text-[#F4F7FC] font-mono">{questions.length}</strong>
              </div>
              <div className="p-2 rounded-lg bg-[#172235] border border-[#293A52] flex items-center justify-between">
                <span className="text-emerald-400">Uploaded</span>
                <strong className="text-emerald-400 font-mono">{uploadedCount}</strong>
              </div>
              <div className="p-2 rounded-lg bg-[#172235] border border-[#293A52] flex items-center justify-between">
                <span className="text-[#3294FF]">Pending</span>
                <strong className="text-[#3294FF] font-mono">{pendingCount}</strong>
              </div>
              <div className="p-2 rounded-lg bg-[#172235] border border-[#293A52] flex items-center justify-between">
                <span className="text-[#778397]">Unattempted</span>
                <strong className="text-[#A6B1C2] font-mono">{notAttemptedCount}</strong>
              </div>
            </div>
          )}

          {/* Question List */}
          <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
            {questions.map((q, idx) => {
              const st = questionStates[q.questionNumber]?.status || 'not-attempted';
              const badge = getStatusBadge(st);
              const isCurrent = idx === currentIdx;

              if (sidebarCollapsed) {
                return (
                  <button
                    key={q.questionNumber}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    title={`Question ${q.questionNumber} (${badge.label})`}
                    className={`w-10 h-10 mx-auto rounded-xl text-xs font-bold flex items-center justify-center border transition-all cursor-pointer ${
                      st === 'uploaded'
                        ? 'bg-emerald-600 text-white border-emerald-500'
                        : st === 'pending-upload'
                          ? 'bg-[#1677F8] text-white border-[#3294FF]'
                          : 'bg-[#172235] text-[#A6B1C2] border-[#293A52]'
                    } ${isCurrent ? 'ring-2 ring-amber-400' : ''}`}
                  >
                    {q.questionNumber}
                  </button>
                );
              }

              return (
                <button
                  key={q.questionNumber}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`w-full px-3 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-[#1B293D] border-[#3294FF] ring-1 ring-[#3294FF]/40'
                      : 'bg-[#172235] border-[#293A52] hover:bg-[#1B293D]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${badge.dot}`} />
                    <div className="min-w-0">
                      <span className="block text-xs font-bold text-[#F4F7FC] truncate">
                        Question {q.questionNumber}
                      </span>
                      <span className="block text-[10px] text-[#778397] truncate">
                        {q.marks} Marks · {q.wordLimit} Words
                      </span>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border shrink-0 ${badge.pill}`}>
                    {badge.label}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* RIGHT PANEL – QUESTION PROMPT + REUSED EVALUATE MAINS ANSWER UPLOAD WORKSPACE */}
        <main className="flex-1 min-w-0 flex flex-col bg-[#080C13] overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            <div className="max-w-4xl mx-auto space-y-5">
              {/* Question Header Card */}
              <div className="p-5 sm:p-6 rounded-2xl bg-[#172235] border border-[#293A52] shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#293A52] pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-lg bg-[#1677F8] text-white text-xs font-bold">
                      Question {activeQuestion.questionNumber} of {questions.length}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#141B26] border border-[#293A52] text-[11px] font-semibold text-[#A6B1C2]">
                      {activeQuestion.sectionLabel}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#141B26] border border-[#293A52] text-[11px] font-semibold text-[#3294FF]">
                      {activeQuestion.subject}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-bold">
                    <span className="px-2.5 py-1 rounded-lg bg-[#141B26] border border-[#293A52] text-emerald-400">
                      {activeQuestion.marks} Marks
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#141B26] border border-[#293A52] text-[#A6B1C2]">
                      {activeQuestion.wordLimit} Words
                    </span>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-[#F4F7FC] leading-relaxed font-medium select-text whitespace-pre-line">
                  {activeQuestion.questionText}
                </p>

                {/* Status quick action when written physically & pending scan upload */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#293A52]/70">
                  <span className="text-[11px] text-[#A6B1C2] flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#3294FF]" />
                    <span>Write on physical answer sheet and upload scanned pages below.</span>
                  </span>

                  {activeState?.status !== 'uploaded' && (
                    <button
                      type="button"
                      onClick={() =>
                        markQuestionStatus(
                          activeQuestion.questionNumber,
                          activeState?.status === 'pending-upload' ? 'not-attempted' : 'pending-upload'
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                        activeState?.status === 'pending-upload'
                          ? 'bg-[#1677F8]/20 border-[#3294FF] text-[#3294FF]'
                          : 'bg-[#141B26] border-[#293A52] text-[#A6B1C2] hover:text-[#F4F7FC]'
                      }`}
                    >
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>
                        {activeState?.status === 'pending-upload'
                          ? 'Marked Pending Upload'
                          : 'Mark Written (Upload Later)'}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* REUSED EXISTING EVALUATE MAINS ANSWER INTERFACE IN EXAMINATION MODE */}
              <MainsExaminerModal
                key={`examiner-q-${activeQuestion.questionNumber}`}
                open={true}
                onClose={() => {}}
                embedded={true}
                examMode={true}
                lockInputs={true}
                initialQuestion={activeQuestion.questionText}
                initialPaperName={paper.name}
                initialMaxMarks={activeQuestion.marks}
                initialWordLimit={activeQuestion.wordLimit}
                initialEvaluationId={activeState?.evaluationId || null}
                initialAnswerText={activeState?.extractedText || ''}
                initialFiles={(activeState?.files || []).map((f) => ({ ...f, base64Data: '' }))}
                onAnswerUploaded={({ evaluationId, files, answerText, wordCount }) => {
                  setQuestionStates((prev) => ({
                    ...prev,
                    [activeQuestion.questionNumber]: {
                      ...prev[activeQuestion.questionNumber],
                      questionNumber: activeQuestion.questionNumber,
                      status: 'uploaded',
                      evaluationId,
                      files: files.map(({ fileName, mimeType, previewUrl, sizeKb }) => ({
                        fileName,
                        mimeType,
                        previewUrl,
                        sizeKb,
                      })),
                      extractedText: answerText,
                      wordCount,
                      evaluationStatus: 'not-evaluated',
                      maxMarks: activeQuestion.marks,
                    },
                  }));
                }}
              />
            </div>
          </div>

          {/* Bottom Question Navigation Strip */}
          <div className="shrink-0 px-4 sm:px-6 py-3 bg-[#141B26] border-t border-[#293A52] flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIdx <= 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] disabled:opacity-40 disabled:cursor-not-allowed border border-[#293A52] text-xs font-bold text-[#F4F7FC] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Question</span>
            </button>

            <span className="text-[11px] font-mono text-[#778397]">
              Question {activeQuestion.questionNumber} / {questions.length}
            </span>

            <button
              type="button"
              disabled={currentIdx >= questions.length - 1}
              onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold cursor-pointer"
            >
              <span>Next Question</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </main>
      </div>

      {/* MOBILE DRAWER FOR QUESTION NAVIGATOR */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        >
          <div
            className="w-80 max-w-[88vw] h-full bg-[#141B26] border-r border-[#293A52] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-[#293A52] flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-[#F4F7FC]">{paper.name}</span>
              <button type="button" onClick={() => setMobileNavOpen(false)} className="text-[#A6B1C2]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {questions.map((q, idx) => {
                const st = questionStates[q.questionNumber]?.status || 'not-attempted';
                const badge = getStatusBadge(st);
                return (
                  <button
                    key={q.questionNumber}
                    type="button"
                    onClick={() => {
                      setCurrentIdx(idx);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full px-3 py-2.5 rounded-xl border text-left flex items-center justify-between ${
                      idx === currentIdx
                        ? 'bg-[#1B293D] border-[#3294FF]'
                        : 'bg-[#172235] border-[#293A52]'
                    }`}
                  >
                    <span className="text-xs font-bold text-[#F4F7FC]">Question {q.questionNumber}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.pill}`}>
                      {badge.label}
                    </span>
                  </button>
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
                <h3 className="text-base font-bold text-[#F4F7FC]">Exit Mains Examination?</h3>
                <p className="text-xs text-[#A6B1C2] mt-0.5">
                  Leaving before submitting will discard your current live exam session and return to the Mains schedule.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#293A52]">
              <button
                type="button"
                onClick={() => setIsExitModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-bold text-[#A6B1C2] cursor-pointer"
              >
                Continue Writing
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
                <h3 className="text-base font-bold text-[#F4F7FC]">Finish Mains Examination?</h3>
                <p className="text-xs text-[#A6B1C2] mt-0.5">
                  Unuploaded answers will be recorded as pending/not attempted. You can upload missing sheets later from My History without restarting the timer.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-3 rounded-xl bg-[#172235] border border-[#293A52]">
                <span className="block text-[10px] text-emerald-400 font-bold uppercase">Uploaded</span>
                <span className="text-lg font-black text-[#F4F7FC]">{uploadedCount}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#172235] border border-[#293A52]">
                <span className="block text-[10px] text-[#3294FF] font-bold uppercase">Pending</span>
                <span className="text-lg font-black text-[#F4F7FC]">{pendingCount}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#172235] border border-[#293A52]">
                <span className="block text-[10px] text-[#778397] font-bold uppercase">Unattempted</span>
                <span className="text-lg font-black text-[#F4F7FC]">{notAttemptedCount}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#293A52]">
              <button
                type="button"
                onClick={() => setIsSubmitModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-bold text-[#A6B1C2] cursor-pointer"
              >
                Continue Writing
              </button>
              <button
                type="button"
                onClick={handleConfirmSubmit}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Submit &amp; Record Session</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};
