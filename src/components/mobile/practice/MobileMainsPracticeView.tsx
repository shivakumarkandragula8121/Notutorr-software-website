import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Upload,
  CheckCircle2,
  Save,
  BookOpen,
  AlertCircle,
} from 'lucide-react';
import { AspirantProfile } from '../../../types';
import { ExamId } from '../../../types/examination';
import {
  MainsExamQuestionConfig,
  MainsFullLengthAttemptRecord,
  MainsPaperConfig,
  MainsQuestionAttemptState,
  createInitialMainsQuestionStates,
  generatePaperQuestions,
  getMainsPapersSchedule,
  summarizeMainsAttempt,
} from '../../../data/mainsPracticeData';
import { hapticNotify, hapticTap } from '../../../utils/mobileNative';

interface MobileMainsPracticeViewProps {
  profile: AspirantProfile;
  activeExam: ExamId;
  onBack: () => void;
  onSaveAttempt: (record: MainsFullLengthAttemptRecord) => void;
  onFullScreenChange?: (fullScreen: boolean) => void;
}

function formatHms(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export const MobileMainsPracticeView: React.FC<MobileMainsPracticeViewProps> = ({
  profile,
  activeExam,
  onBack,
  onSaveAttempt,
  onFullScreenChange,
}) => {
  const papers = useMemo(
    () => getMainsPapersSchedule(profile.optionalSubject, activeExam),
    [profile.optionalSubject, activeExam]
  );

  const [selectedPaper, setSelectedPaper] = useState<MainsPaperConfig | null>(null);
  const [questions, setQuestions] = useState<MainsExamQuestionConfig[]>([]);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [answersText, setAnswersText] = useState<Record<number, string>>({});
  const [uploadedFiles, setUploadedFiles] = useState<Record<number, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [autosaveStatus, setAutosaveStatus] = useState<'saved' | 'saving'>('saved');
  const [submittedRecord, setSubmittedRecord] = useState<MainsFullLengthAttemptRecord | null>(null);

  useEffect(() => {
    const inLive = Boolean(selectedPaper && !submittedRecord);
    onFullScreenChange?.(inLive);
    return () => onFullScreenChange?.(false);
  }, [selectedPaper, submittedRecord, onFullScreenChange]);

  // Countdown timer
  useEffect(() => {
    if (!selectedPaper || submittedRecord) return;
    const t = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [selectedPaper, submittedRecord]);

  // Auto-submit on timer zero
  useEffect(() => {
    if (selectedPaper && !submittedRecord && secondsLeft === 0 && questions.length > 0) {
      handleSubmitPaper();
    }
  }, [secondsLeft]);

  const handleStartPaper = (paper: MainsPaperConfig) => {
    hapticTap('light');
    const qs = generatePaperQuestions(paper);
    setSelectedPaper(paper);
    setQuestions(qs);
    setQuestionIdx(0);
    setAnswersText({});
    setUploadedFiles({});
    setSecondsLeft(paper.durationMinutes * 60);
    setSubmittedRecord(null);
  };

  const handleTextChange = (qNum: number, val: string) => {
    setAutosaveStatus('saving');
    setAnswersText((prev) => ({ ...prev, [qNum]: val }));
    window.setTimeout(() => setAutosaveStatus('saved'), 450);
  };

  const handleFileAttach = (qNum: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFiles((prev) => ({ ...prev, [qNum]: file.name }));
    hapticNotify('success');
    e.target.value = '';
  };

  const handleSubmitPaper = () => {
    if (!selectedPaper) return;
    hapticNotify('success');
    const baseStates = createInitialMainsQuestionStates(questions);
    const mergedStates: Record<number, MainsQuestionAttemptState> = { ...baseStates };

    questions.forEach((q) => {
      const text = (answersText[q.questionNumber] || '').trim();
      const fileName = uploadedFiles[q.questionNumber];
      const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
      if (text || fileName) {
        mergedStates[q.questionNumber] = {
          ...mergedStates[q.questionNumber],
          status: 'uploaded',
          extractedText: text || undefined,
          wordCount: words,
          files: fileName
            ? [{ fileName, mimeType: 'application/octet-stream', sizeKb: 120 }]
            : [],
          maxMarks: q.marks,
        };
      }
    });

    const elapsedMin = Math.max(
      1,
      Math.round((selectedPaper.durationMinutes * 60 - secondsLeft) / 60)
    );
    const now = new Date();
    const draft: MainsFullLengthAttemptRecord = {
      id: `mains-mobile-${Date.now()}`,
      examId: activeExam,
      paperId: selectedPaper.id,
      paperName: selectedPaper.name,
      candidateName: profile.name || 'Aspirant',
      state: profile.state,
      dateISO: now.toISOString(),
      dateFormatted: now.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      durationMinutes: selectedPaper.durationMinutes,
      timeTakenMinutes: elapsedMin,
      questionsConfigured: questions,
      questionStates: mergedStates,
      answersUploadedCount: 0,
      pendingUploadsCount: 0,
      notAttemptedCount: questions.length,
      evaluationStatus: 'Pending Evaluation',
      maxMarks: selectedPaper.maxMarks,
    };

    const summarized = summarizeMainsAttempt(draft);
    onSaveAttempt(summarized);
    setSubmittedRecord(summarized);
  };

  // COMPLETION SCREEN
  if (submittedRecord) {
    return (
      <div className="min-h-full bg-[#F8FAFC] px-4 pt-6 pb-28 space-y-5">
        <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-6 text-center shadow-xs space-y-3">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DCFCE7] text-[#16A34A]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="sprint-heading text-[20px] font-extrabold text-[#17264A]">
            Mains Paper Submitted
          </h2>
          <p className="text-[13.5px] font-medium text-[#64748B]">
            {submittedRecord.paperName}
          </p>
          <div className="grid grid-cols-3 gap-2 pt-2">
            <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">
              <p className="sprint-heading text-[18px] font-black text-[#17264A]">
                {submittedRecord.answersUploadedCount}
              </p>
              <p className="text-[11px] font-medium text-[#64748B]">Answered</p>
            </div>
            <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">
              <p className="sprint-heading text-[18px] font-black text-[#17264A]">
                {submittedRecord.questionsConfigured.length}
              </p>
              <p className="text-[11px] font-medium text-[#64748B]">Total Qs</p>
            </div>
            <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">
              <p className="sprint-heading text-[18px] font-black text-[#17264A]">
                {submittedRecord.timeTakenMinutes}m
              </p>
              <p className="text-[11px] font-medium text-[#64748B]">Time</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedPaper(null);
              setSubmittedRecord(null);
            }}
            className="mobile-keep-white sprint-press mt-3 w-full rounded-2xl bg-[#2563EB] py-3.5 text-[14.5px] font-bold text-white"
          >
            Back to Mains Papers
          </button>
        </div>
      </div>
    );
  }

  // LIVE WRITING SCREEN
  if (selectedPaper && questions.length > 0) {
    const q = questions[questionIdx];
    const currentText = answersText[q.questionNumber] || '';
    const wordCount = currentText.trim() ? currentText.trim().split(/\s+/).filter(Boolean).length : 0;
    const isLowTime = secondsLeft <= 900;

    return (
      <div className="flex flex-col h-[100dvh] w-full bg-[#F8FAFC] text-[#17264A] overflow-hidden">
        {/* Fixed Sticky Exam Header */}
        <header className="pt-safe shrink-0 bg-white border-b border-[#E2E8F0] px-3.5 py-2.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="sprint-heading text-[13.5px] font-extrabold text-[#17264A] truncate">
              {selectedPaper.name}
            </p>
            <p className="text-[11px] font-medium text-[#64748B]">
              Q {String(q.questionNumber).padStart(2, '0')} / {questions.length} · {q.marks} Marks
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[12px] font-extrabold tabular-nums ${
                isLowTime
                  ? 'bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]'
                  : 'bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              {formatHms(secondsLeft)}
            </span>
            <button
              type="button"
              onClick={handleSubmitPaper}
              className="mobile-keep-white sprint-press rounded-xl bg-[#17264A] px-3 py-1.5 text-[12px] font-bold text-white"
            >
              Submit
            </button>
          </div>
        </header>

        {/* Scrollable Question + Answer Composer */}
        <div className="flex-1 overflow-y-auto mobile-scroll px-4 py-4 space-y-3.5">
          <div className="rounded-[18px] border border-[#E2E8F0] bg-white p-4 shadow-xs space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-lg bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-bold text-[#2563EB]">
                {q.subject}
              </span>
              <span className="text-[11.5px] font-bold text-[#64748B]">
                {q.wordLimit} words · {q.marks}M
              </span>
            </div>
            <p className="text-[15px] font-semibold leading-[1.6] text-[#17264A]">
              Q{q.questionNumber}. {q.questionText}
            </p>
          </div>

          <div className="rounded-[18px] border border-[#E2E8F0] bg-white p-3.5 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#64748B]">
                <Save className="h-3.5 w-3.5 text-[#16A34A]" />
                {autosaveStatus === 'saving' ? 'Saving...' : 'Autosaved'}
              </span>
              <span
                className={`text-[12px] font-bold tabular-nums ${
                  wordCount > q.wordLimit ? 'text-[#DC2626]' : 'text-[#2563EB]'
                }`}
              >
                {wordCount} / {q.wordLimit} words
              </span>
            </div>

            <textarea
              rows={9}
              value={currentText}
              onChange={(e) => handleTextChange(q.questionNumber, e.target.value)}
              placeholder="Write your structured UPSC Mains answer here (Introduction, Body points, Conclusion)..."
              className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-3 text-[14.5px] leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />

            <label className="sprint-press flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] py-2.5 text-[12.5px] font-bold text-[#334155]">
              <Upload className="h-4 w-4 text-[#2563EB]" />
              {uploadedFiles[q.questionNumber]
                ? `Attached: ${uploadedFiles[q.questionNumber]}`
                : 'Upload Handwritten Answer Photo / PDF'}
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => handleFileAttach(q.questionNumber, e)}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Fixed Bottom Navigation */}
        <footer className="pb-safe shrink-0 bg-white border-t border-[#E2E8F0] px-4 py-2.5 flex items-center justify-between gap-2.5">
          <button
            type="button"
            disabled={questionIdx === 0}
            onClick={() => {
              hapticTap('light');
              setQuestionIdx((i) => Math.max(0, i - 1));
            }}
            className="sprint-press flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 text-[13.5px] font-bold text-[#17264A] disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => {
              hapticTap('light');
              if (questionIdx < questions.length - 1) {
                setQuestionIdx((i) => i + 1);
              } else {
                handleSubmitPaper();
              }
            }}
            className="mobile-keep-white sprint-press flex-1 rounded-xl bg-[#2563EB] py-2.5 text-[13.5px] font-bold text-white"
          >
            {questionIdx < questions.length - 1 ? 'Next Question' : 'Finish & Submit'}
          </button>
        </footer>
      </div>
    );
  }

  // MAINS PAPER SELECTION LIST
  return (
    <div className="min-h-full bg-[#F8FAFC] px-4 pt-3 pb-28 space-y-4">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            hapticTap('light');
            onBack();
          }}
          className="sprint-press flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-[#E2E8F0] text-[#17264A]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h1 className="sprint-heading text-[20px] font-extrabold text-[#17264A]">
          Mains Practice
        </h1>
      </div>

      <div className="space-y-3">
        {papers.map((paper) => (
          <div
            key={paper.id}
            className="rounded-[20px] border border-[#E2E8F0] bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#2563EB]">
                  {paper.paperCode}
                </span>
                <h2 className="sprint-heading text-[16px] font-extrabold text-[#17264A] mt-0.5">
                  {paper.name}
                </h2>
              </div>
              <BookOpen className="h-5 w-5 shrink-0 text-[#64748B]" />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold text-[#475569]">
              <span className="rounded-lg bg-[#F1F5F9] px-2.5 py-1">
                {paper.defaultQuestionCount} Questions
              </span>
              <span className="rounded-lg bg-[#F1F5F9] px-2.5 py-1">
                {paper.durationMinutes} min
              </span>
              <span className="rounded-lg bg-[#F1F5F9] px-2.5 py-1">
                {paper.maxMarks} Marks
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleStartPaper(paper)}
              className="mobile-keep-white sprint-press flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] py-3 text-[14px] font-bold text-white"
            >
              <FileText className="h-4 w-4" />
              Start Writing
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        ))}

        {papers.length === 0 && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center text-[13.5px] text-[#64748B]">
            <AlertCircle className="mx-auto mb-2 h-6 w-6 text-[#94A3B8]" />
            No Mains papers configured for this examination track.
          </div>
        )}
      </div>
    </div>
  );
};
