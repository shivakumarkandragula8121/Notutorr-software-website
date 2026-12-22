import React, { useState, useEffect, useMemo } from 'react';
import {
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Flag,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Award,
  Sparkles,
  Layers,
  Check,
} from 'lucide-react';
import { PrelimsSubjectInfo, PrelimsMCQQuestion } from '../../../types/testSeries';
import { generatePrelimsQuestions } from '../../../data/testSeriesData';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { apiClient } from '../../../services/apiClient';

interface PrelimsActiveTestViewProps {
  subject: PrelimsSubjectInfo;
  onExit: () => void;
}

export const PrelimsActiveTestView: React.FC<PrelimsActiveTestViewProps> = ({
  subject,
  onExit,
}) => {
  // Load real admin-created questions if present, otherwise generate fallback questions
  const questions: PrelimsMCQQuestion[] = useMemo(() => {
    if (subject.customQuestions && subject.customQuestions.length > 0) {
      return subject.customQuestions;
    }
    return generatePrelimsQuestions(subject.id, subject.paperCategory);
  }, [subject]);

  // Current Question Index (0 to questions.length - 1)
  const [currentIndex, setCurrentIndex] = useState(0);

  // Candidate's Selected Answers: { [questionNumber]: 'A' | 'B' | 'C' | 'D' }
  const [answers, setAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});

  // Flagged / Marked for Review Questions
  const [flagged, setFlagged] = useState<number[]>([]);

  // Timer State: 120 minutes = 7200 seconds
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState(subject.durationMinutes * 60);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  // Countdown Timer
  useEffect(() => {
    if (isSubmitted) return;

    const interval = setInterval(() => {
      setTimeRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isSubmitted]);

  const persistAttempt = async (finalScore: number, correct: number, incorrect: number, unattempted: number, accuracy: number) => {
    const timeSpentSeconds = Math.max(0, subject.durationMinutes * 60 - timeRemainingSeconds);
    const payload = {
      testId: subject.id,
      testTitle: subject.name,
      category: 'Prelims',
      paperCategory: subject.paperCategory,
      score: finalScore,
      maxMarks: subject.maxMarks,
      correctCount: correct,
      incorrectCount: incorrect,
      unattemptedCount: unattempted,
      accuracyPercentage: accuracy,
      timeSpentSeconds,
      answers,
    };
    try {
      const existing = JSON.parse(localStorage.getItem('notutorr_test_series_attempts') || '[]');
      existing.unshift({ ...payload, id: `local-${Date.now()}`, createdAt: new Date().toISOString() });
      localStorage.setItem('notutorr_test_series_attempts', JSON.stringify(existing.slice(0, 50)));
    } catch {
      // ignore storage errors
    }
    try {
      const rawUser = localStorage.getItem('notutorr_student_user');
      const studentId = rawUser ? JSON.parse(rawUser)?.id : undefined;
      await apiClient.post('/test-series/attempts', { ...payload, studentId });
    } catch {
      // non-blocking
    }
  };

  const handleAutoSubmit = () => {
    setIsSubmitted(true);
    setShowSubmitModal(false);
    void persistAttempt(results.netScore, results.correct, results.incorrect, results.unattempted, results.accuracy);
  };

  // Format Timer as HH:MM:SS or MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    const hours = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hours > 0 ? hours + ':' : ''}${remMins < 10 ? '0' : ''}${remMins}:${
      secs < 10 ? '0' : ''
    }${secs}`;
  };

  const currentQ = questions[currentIndex];
  const qNum = currentQ?.questionNumber || currentIndex + 1;
  const currentAnswer = answers[qNum];
  const isCurrentFlagged = flagged.includes(qNum);

  const handleSelectOption = (key: 'A' | 'B' | 'C' | 'D') => {
    if (isSubmitted) return;
    setAnswers((prev) => ({ ...prev, [qNum]: key }));
  };

  const handleClearResponse = () => {
    if (isSubmitted) return;
    setAnswers((prev) => {
      const copy = { ...prev };
      delete copy[qNum];
      return copy;
    });
  };

  const handleToggleFlag = () => {
    if (isSubmitted) return;
    setFlagged((prev) =>
      prev.includes(qNum) ? prev.filter((n) => n !== qNum) : [...prev, qNum]
    );
  };

  // Score Calculation
  const results = useMemo(() => {
    let correct = 0;
    let incorrect = 0;
    let unattempted = 0;

    questions.forEach((q) => {
      const ans = answers[q.questionNumber];
      if (!ans) {
        unattempted++;
      } else if (ans === q.correctOption) {
        correct++;
      } else {
        incorrect++;
      }
    });

    const rawScore = correct * subject.correctMarks - incorrect * subject.negativeDeduction;
    const netScore = Math.max(0, Math.round(rawScore * 100) / 100);
    const totalAttempted = correct + incorrect;
    const accuracy =
      totalAttempted > 0 ? Math.round((correct / totalAttempted) * 100) : 0;

    return {
      correct,
      incorrect,
      unattempted,
      totalAttempted,
      netScore,
      maxMarks: subject.maxMarks,
      accuracy,
      isQualified:
        subject.paperCategory === 'csat' ? netScore >= 66.67 : netScore >= 95.0,
    };
  }, [questions, answers, subject]);

  const attemptedCount = Object.keys(answers).length;
  const flaggedCount = flagged.length;
  const unattemptedCount = questions.length - attemptedCount;

  return (
    <div className="w-full min-h-full flex flex-col justify-between select-none animate-in fade-in duration-200 bg-[#080C13] text-[#F4F7FC]">
      {/* 1. REAL-TIME EXAM HEADER BAR */}
      <header className="sticky top-0 z-30 w-full bg-[#141B26] border-b border-[#293A52] shadow-xs px-4 sm:px-6 py-3 flex items-center justify-between">
        {/* Left: Subject Info & Exit */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="p-1.5 rounded-xl hover:bg-[#1B293D] text-[#A6B1C2] hover:text-[#F4F7FC] transition-colors cursor-pointer"
            title="Exit Exam"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-xs sm:text-sm font-bold text-[#F4F7FC] tracking-tight flex items-center gap-2">
              <span>{subject.name}</span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-sky-500/15 text-[#3294FF] font-bold border border-sky-500/35">
                {questions.length} Questions
              </span>
            </h2>
            <span className="text-[10px] text-[#778397] font-medium">
              UPSC CSE 2027 Mock Test Simulator
            </span>
          </div>
        </div>

        {/* Right: Live Countdown Timer & Submit Button */}
        <div className="flex items-center gap-3">
          {/* Timer Display */}
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs sm:text-sm font-bold border transition-colors ${
              timeRemainingSeconds < 600
                ? 'bg-rose-500/15 text-rose-300 border-rose-500/40 animate-pulse'
                : 'bg-[#172235] text-[#F4F7FC] border-[#293A52]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{isSubmitted ? 'Time Up' : formatTime(timeRemainingSeconds)}</span>
          </div>

          {!isSubmitted ? (
            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs hover:shadow-md transition-all cursor-pointer active:scale-95"
            >
              Submit Exam
            </button>
          ) : (
            <button
              type="button"
              onClick={onExit}
              className="px-3.5 py-1.5 rounded-xl bg-[#1677F8] hover:bg-[#2563EB] text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
            >
              Exit to Test Series
            </button>
          )}
        </div>
      </header>

      {/* 2. SUBMIT CONFIRMATION MODAL */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#141B26] rounded-3xl p-6 shadow-2xl border border-[#293A52] animate-in zoom-in-95 duration-150 text-center">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 border border-amber-500/35 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h3 className="text-base font-bold text-[#F4F7FC] tracking-tight">
              Ready to Submit Your Exam?
            </h3>
            <p className="text-xs text-[#A6B1C2] mt-1 leading-relaxed">
              You will receive an instant official evaluation with marks, accuracy percentage, and full question explanations.
            </p>

            <div className="my-4 p-3 bg-[#172235] rounded-2xl border border-[#293A52] grid grid-cols-3 gap-2 text-xs">
              <div>
                <span className="block text-[10px] text-[#778397]">Attempted</span>
                <strong className="text-emerald-400 text-sm font-black">{attemptedCount}</strong>
              </div>
              <div>
                <span className="block text-[10px] text-[#778397]">Review</span>
                <strong className="text-amber-400 text-sm font-black">{flaggedCount}</strong>
              </div>
              <div>
                <span className="block text-[10px] text-[#778397]">Unattempted</span>
                <strong className="text-[#CBD5E1] text-sm font-black">{unattemptedCount}</strong>
              </div>
            </div>

            <div className="flex items-center gap-2 justify-center">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2 rounded-xl border border-[#293A52] text-xs font-bold text-[#CBD5E1] hover:bg-[#1B293D] cursor-pointer"
              >
                Continue Exam
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSubmitModal(false);
                  setIsSubmitted(true);
                  void persistAttempt(results.netScore, results.correct, results.incorrect, results.unattempted, results.accuracy);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                Confirm & Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. MAIN WORKSPACE */}
      {!isSubmitted ? (
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
          {/* LEFT 8 COLUMNS: QUESTION CARD & CONTROLS */}
          <div className="lg:col-span-8 flex flex-col justify-between space-y-6">
            <div className="bg-white rounded-3xl border border-[#E8E5DF] p-6 sm:p-8 shadow-[0_4px_14px_rgba(0,0,0,0.02),inset_0_2px_4px_rgba(255,255,255,0.95)]">
              {/* Question Header: Number & Marks indicator */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Question {currentIndex + 1} of {questions.length}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-50 text-purple-700">
                    {currentQ.topic}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs font-bold">
                  <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    +{currentQ.marks} Marks
                  </span>
                  <span className="text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                    -{currentQ.negativeMarks} Negative
                  </span>
                </div>
              </div>

              {/* Question Text */}
              <div className="mt-5 space-y-3">
                <p className="text-sm sm:text-base font-serif font-medium text-slate-900 leading-relaxed">
                  {currentQ.questionText}
                </p>

                {currentQ.statements && currentQ.statements.length > 0 && (
                  <ol className="list-decimal pl-5 space-y-1.5 text-xs sm:text-sm font-serif text-slate-800">
                    {currentQ.statements.map((stmt, sIdx) => (
                      <li key={sIdx}>{stmt}</li>
                    ))}
                  </ol>
                )}
              </div>

              {/* Options A, B, C, D */}
              <div className="mt-6 space-y-3">
                {currentQ.options.map((opt) => {
                  const isSelected = currentAnswer === opt.key;

                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleSelectOption(opt.key)}
                      className={`w-full p-3.5 sm:p-4 rounded-2xl border text-left flex items-start gap-3.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-sky-50/80 border-sky-500 shadow-xs ring-1 ring-sky-500'
                          : 'bg-white border-[#E8E5DF] hover:border-slate-300 hover:bg-slate-50/50'
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-sky-600 text-white'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {opt.key}
                      </div>
                      <span className="text-xs sm:text-sm text-slate-800 leading-relaxed pt-0.5">
                        {opt.text}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Actions Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleClearResponse}
                  disabled={!currentAnswer}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Clear Choice
                </button>
                <button
                  type="button"
                  onClick={handleToggleFlag}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    isCurrentFlagged
                      ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Flag className="w-3 h-3" />
                  <span>{isCurrentFlagged ? 'Flagged' : 'Mark Review'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                  disabled={currentIndex === 0}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>Prev</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))
                  }
                  disabled={currentIndex === questions.length - 1}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed shadow-xs cursor-pointer"
                >
                  <span>Next</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT 4 COLUMNS: QUESTION PALETTE */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-3xl border border-[#E8E5DF] p-4 sm:p-5 shadow-[0_4px_14px_rgba(0,0,0,0.02)]">
              {/* Palette Summary Legend */}
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide mb-3 flex items-center justify-between">
                <span>Question Palette</span>
                <span className="text-[10px] text-slate-400 font-normal">
                  {questions.length} Items
                </span>
              </h3>

              <div className="grid grid-cols-3 gap-2 pb-3 mb-3 border-b border-slate-100 text-[10px]">
                <div className="flex items-center gap-1.5 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span>{attemptedCount} Done</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span>{flaggedCount} Review</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                  <span>{unattemptedCount} Left</span>
                </div>
              </div>

              {/* Number Buttons Grid 1 to 100 (or 80) */}
              <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-5 gap-1.5 max-h-[380px] overflow-y-auto p-1">
                {questions.map((q, idx) => {
                  const num = q.questionNumber;
                  const isAnswered = !!answers[num];
                  const isFlag = flagged.includes(num);
                  const isCurrent = idx === currentIndex;

                  let btnBg = 'bg-slate-100 text-slate-600 hover:bg-slate-200';
                  if (isAnswered) btnBg = 'bg-emerald-600 text-white font-bold shadow-2xs';
                  if (isFlag) btnBg = 'bg-amber-500 text-white font-bold ring-2 ring-amber-300';
                  if (isCurrent) btnBg += ' ring-2 ring-sky-600 font-black';

                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`h-8 rounded-lg text-[11px] flex items-center justify-center transition-all cursor-pointer ${btnBg}`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* 4. OFFICIAL SCORECARD & QUESTION REVIEW REPORT */
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 flex-1">
          {/* Scorecard Hero Banner */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E8E5DF] shadow-[0_4px_20px_rgba(0,0,0,0.03),inset_0_2px_4px_rgba(255,255,255,0.95)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/80 flex items-center justify-center shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                    {subject.name} Scorecard
                  </h3>
                  <span className="text-xs text-slate-400">
                    UPSC CSE 2027 Mock Test Result
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsSubmitted(false);
                    setAnswers({});
                    setFlagged([]);
                    setCurrentIndex(0);
                    setTimeRemainingSeconds(subject.durationMinutes * 60);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retake Test</span>
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="px-4 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  Back to Test Series
                </button>
              </div>
            </div>

            {/* Scorecard Metric Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
              <div className="p-4 rounded-2xl bg-sky-50/60 border border-sky-100">
                <span className="text-[11px] font-bold text-sky-700 uppercase tracking-wider block">
                  Net Score
                </span>
                <span className="text-2xl font-black text-sky-900 block mt-1">
                  {results.netScore} <span className="text-xs text-slate-400 font-normal">/ {results.maxMarks}</span>
                </span>
                <span className="text-[10px] text-sky-600 mt-0.5 block">
                  {results.isQualified ? 'Estimated Cutoff Cleared' : 'Needs Higher Accuracy'}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100">
                <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block">
                  Correct Answers
                </span>
                <span className="text-2xl font-black text-emerald-900 block mt-1">
                  {results.correct}
                </span>
                <span className="text-[10px] text-emerald-600 mt-0.5 block">
                  +{results.correct * subject.correctMarks} Marks
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-100">
                <span className="text-[11px] font-bold text-rose-700 uppercase tracking-wider block">
                  Incorrect Answers
                </span>
                <span className="text-2xl font-black text-rose-900 block mt-1">
                  {results.incorrect}
                </span>
                <span className="text-[10px] text-rose-600 mt-0.5 block">
                  -{Math.round(results.incorrect * subject.negativeDeduction * 100) / 100} Negative
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                  Accuracy Velocity
                </span>
                <span className="text-2xl font-black text-slate-900 block mt-1">
                  {results.accuracy}%
                </span>
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  {results.unattempted} Unattempted
                </span>
              </div>
            </div>
          </div>

          {/* Question-by-Question Review List */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide px-1">
              Detailed Question Review & Official Explanations ({questions.length} Items):
            </h4>

            {questions.map((q) => {
              const candidateChoice = answers[q.questionNumber];
              const isCorrect = candidateChoice === q.correctOption;
              const isUnattempted = !candidateChoice;

              return (
                <div
                  key={q.id}
                  className={`p-5 rounded-2xl border bg-white shadow-2xs space-y-3 ${
                    isUnattempted
                      ? 'border-slate-200'
                      : isCorrect
                      ? 'border-emerald-200 bg-emerald-50/10'
                      : 'border-rose-200 bg-rose-50/10'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500">
                      Question {q.questionNumber} · {q.topic}
                    </span>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        isUnattempted
                          ? 'bg-slate-100 text-slate-600'
                          : isCorrect
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {isUnattempted
                        ? 'Unattempted (0)'
                        : isCorrect
                        ? `Correct (+${q.marks})`
                        : `Incorrect (-${q.negativeMarks})`}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm font-serif font-medium text-slate-900">
                    {q.questionText}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {q.options.map((opt) => {
                      const isCandidate = candidateChoice === opt.key;
                      const isAnswerKey = q.correctOption === opt.key;

                      let optClass = 'bg-slate-50 border-slate-200 text-slate-700';
                      if (isAnswerKey)
                        optClass = 'bg-emerald-100 border-emerald-300 text-emerald-900 font-bold';
                      if (isCandidate && !isCorrect)
                        optClass = 'bg-rose-100 border-rose-300 text-rose-900 font-bold';

                      return (
                        <div
                          key={opt.key}
                          className={`p-2.5 rounded-xl border flex items-center justify-between text-xs ${optClass}`}
                        >
                          <span>
                            <strong>({opt.key})</strong> {opt.text}
                          </span>
                          {isAnswerKey && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-700 text-white font-bold ml-1 shrink-0">
                              Official Key
                            </span>
                          )}
                          {isCandidate && !isCorrect && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-rose-700 text-white font-bold ml-1 shrink-0">
                              Your Choice
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Official Detailed Explanation */}
                  <div className="mt-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed font-sans">
                    <strong className="text-slate-900 block mb-0.5">UPSC Key Explanation:</strong>
                    {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-6"
        text={`Notutorr IAS Academy · ${subject.name} Real-Time Simulator`}
      />
    </div>
  );
};
