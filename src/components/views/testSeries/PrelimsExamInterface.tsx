import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  XCircle,
  AlertCircle,
  Check,
  Send,
  Timer,
  Info,
} from 'lucide-react';
import {
  TestSubject,
  TestChapter,
  PrelimsQuestion,
  PrelimsAttemptResult,
} from '../../../services/testSeriesService';

interface PrelimsExamInterfaceProps {
  subject: TestSubject;
  chapter: TestChapter;
  questions: PrelimsQuestion[];
  onCompleteTest: (result: PrelimsAttemptResult) => void;
  onExitTest: () => void;
}

export const PrelimsExamInterface: React.FC<PrelimsExamInterfaceProps> = ({
  subject,
  chapter,
  questions,
  onCompleteTest,
  onExitTest,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D' | null>>({});
  const [submittedQuestions, setSubmittedQuestions] = useState<Record<string, boolean>>({});
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  const isCSAT = subject.category === 'CSAT';
  const posMark = isCSAT ? 2.5 : 2.0;
  const negMark = isCSAT ? 2.5 / 3 : 2.0 / 3;

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!questions || questions.length === 0) {
    return (
      <div className="p-12 text-center bg-white rounded-3xl border border-[#E7EBF0] space-y-4">
        <AlertCircle className="w-8 h-8 text-[#D99A28] mx-auto" />
        <h3 className="text-base font-bold text-[#172033]">No questions found for this chapter</h3>
        <p className="text-xs text-[#788397]">Please choose another chapter or add questions from the Admin Console.</p>
        <button
          type="button"
          onClick={onExitTest}
          className="px-4 py-2 bg-[#173B70] text-white rounded-xl text-xs font-bold cursor-pointer"
        >
          Return to Chapters
        </button>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const currentSelected = selectedAnswers[currentQ.id] || null;
  const isCurrentSubmitted = Boolean(submittedQuestions[currentQ.id]);

  const handleSelectOption = (key: 'A' | 'B' | 'C' | 'D') => {
    if (isCurrentSubmitted) return; // Locked after submitting this question
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQ.id]: key,
    }));
  };

  const handleSubmitCurrentAnswer = () => {
    if (!currentSelected) return;
    setSubmittedQuestions((prev) => ({
      ...prev,
      [currentQ.id]: true,
    }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  // Final Test Submission & Score Calculation
  const handleFinalSubmit = () => {
    let attempted = 0;
    let correctCount = 0;
    let wrongCount = 0;

    questions.forEach((q) => {
      const chosen = selectedAnswers[q.id];
      if (chosen) {
        attempted += 1;
        if (chosen === q.correctOption) {
          correctCount += 1;
        } else {
          wrongCount += 1;
        }
      }
    });

    const notAttempted = questions.length - attempted;
    const positiveMarks = parseFloat((correctCount * posMark).toFixed(2));
    const negativeMarks = parseFloat((wrongCount * negMark).toFixed(2));
    const finalScore = parseFloat((positiveMarks - negativeMarks).toFixed(2));
    const maxMarks = parseFloat((questions.length * posMark).toFixed(2));
    const accuracy = attempted > 0 ? parseFloat(((correctCount / attempted) * 100).toFixed(1)) : 0;
    const percentage = maxMarks > 0 ? parseFloat((Math.max(0, (finalScore / maxMarks) * 100)).toFixed(1)) : 0;

    const result: PrelimsAttemptResult = {
      id: `attempt_${Date.now()}`,
      chapterId: chapter.id,
      subjectId: subject.id,
      subjectTitle: subject.title,
      isCSAT,
      timestamp: new Date().toISOString(),
      totalQuestions: questions.length,
      attempted,
      notAttempted,
      correctAnswers: correctCount,
      wrongAnswers: wrongCount,
      positiveMarks,
      negativeMarks,
      finalScore,
      maxMarks,
      accuracy,
      percentage,
      timeSpentSeconds: secondsElapsed,
      responses: selectedAnswers,
    };

    onCompleteTest(result);
  };

  const formatTimer = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Questions Attempted Count
  const attemptedCount = Object.values(selectedAnswers).filter(Boolean).length;
  const unattemptedCount = questions.length - attemptedCount;

  return (
    <div className="space-y-5">
      {/* 1. TEST HEADER BAR */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#E7EBF0] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExitTest}
            className="p-2 rounded-xl border border-[#E7EBF0] hover:bg-[#F7F9FC] text-[#788397] hover:text-[#172033] transition-colors cursor-pointer"
            title="Exit Test"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2 text-xs text-[#788397]">
              <span className="font-bold text-[#173B70]">{subject.code}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium">{subject.title}</span>
              <span aria-hidden="true">·</span>
              <span>Chapter {chapter.chapterNumber}</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-[#172033] truncate max-w-xl">
              {chapter.title}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3 self-end md:self-auto">
          {/* Marking scheme badge */}
          <div className="px-3 py-1.5 rounded-xl bg-[#EDF3FA] text-[#173B70] text-xs font-bold border border-[#E7EBF0]">
            {isCSAT ? '+2.5 / -0.83' : '+2.0 / -0.66'} Marking
          </div>

          {/* Time Elapsed */}
          <div className="px-3 py-1.5 rounded-xl bg-[#F7F9FC] text-[#172033] text-xs font-bold border border-[#E7EBF0] flex items-center gap-1.5 font-mono">
            <Timer className="w-3.5 h-3.5 text-[#315F96]" />
            <span>{formatTimer(secondsElapsed)}</span>
          </div>

          {/* Submit Chapter Test Button */}
          <button
            type="button"
            onClick={handleFinalSubmit}
            className="px-4 py-1.5 rounded-xl bg-[#21865A] hover:bg-[#1B6D49] text-white text-xs font-bold transition-all shadow-2xs cursor-pointer flex items-center gap-1.5 active:scale-98"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Submit Chapter Test</span>
          </button>
        </div>
      </div>

      {/* 2. MAIN SPLIT LAYOUT: Question Area (Left) + Question Palette (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Question Display & Answer Area (8 of 12) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E7EBF0] shadow-2xs space-y-6">
            {/* Question Number & Status */}
            <div className="flex items-center justify-between pb-4 border-b border-[#F7F9FC]">
              <span className="text-xs font-bold tracking-wider text-[#315F96] uppercase">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <div className="flex items-center gap-2">
                {isCurrentSubmitted ? (
                  <span className="text-xs font-bold text-[#21865A] flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" />
                    Submitted
                  </span>
                ) : currentSelected ? (
                  <span className="text-xs font-semibold text-[#315F96]">
                    Option Selected (Click Submit Answer to lock)
                  </span>
                ) : (
                  <span className="text-xs text-[#788397]">
                    Not Attempted
                  </span>
                )}
              </div>
            </div>

            {/* Question Text */}
            <div className="text-sm sm:text-base font-semibold text-[#172033] leading-relaxed whitespace-pre-line">
              {currentQ.questionText}
            </div>

            {/* 4 Selectable Options */}
            <div className="space-y-3 pt-2">
              {currentQ.options.map((opt) => {
                const isSelected = currentSelected === opt.key;
                const isCorrect = currentQ.correctOption === opt.key;

                // Visual styling based on submission state
                let optionClasses = 'border-[#E7EBF0] bg-white hover:border-[#315F96] hover:bg-[#F7F9FC] text-[#172033]';
                let indicatorClasses = 'border-[#E7EBF0] text-[#788397] bg-white';

                if (isSelected && !isCurrentSubmitted) {
                  optionClasses = 'border-[#173B70] bg-[#EDF3FA] text-[#173B70] ring-1 ring-[#173B70]';
                  indicatorClasses = 'bg-[#173B70] text-white border-[#173B70]';
                }

                if (isCurrentSubmitted) {
                  if (isCorrect) {
                    optionClasses = 'border-[#21865A] bg-[#EDFBF4] text-[#1B6D49] font-medium';
                    indicatorClasses = 'bg-[#21865A] text-white border-[#21865A]';
                  } else if (isSelected && !isCorrect) {
                    optionClasses = 'border-[#D94A4A] bg-[#FDF2F2] text-[#B02A2A]';
                    indicatorClasses = 'bg-[#D94A4A] text-white border-[#D94A4A]';
                  } else {
                    optionClasses = 'border-[#E7EBF0] bg-white opacity-60 text-[#788397]';
                    indicatorClasses = 'border-[#E7EBF0] text-gray-400 bg-white';
                  }
                }

                return (
                  <div
                    key={opt.key}
                    onClick={() => handleSelectOption(opt.key)}
                    className={`p-4 rounded-2xl border transition-all duration-150 flex items-start gap-3.5 ${optionClasses} ${
                      isCurrentSubmitted ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${indicatorClasses}`}
                    >
                      {opt.key}
                    </span>
                    <span className="text-xs sm:text-sm leading-relaxed flex-1">
                      {opt.text}
                    </span>
                    {isCurrentSubmitted && isCorrect && (
                      <Check className="w-4 h-4 text-[#21865A] shrink-0 mt-0.5" />
                    )}
                    {isCurrentSubmitted && isSelected && !isCorrect && (
                      <XCircle className="w-4 h-4 text-[#D94A4A] shrink-0 mt-0.5" />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Answer Feedback & Detailed Explanation */}
            {isCurrentSubmitted && (
              <div className="p-5 rounded-2xl bg-[#F7F9FC] border border-[#E7EBF0] space-y-2.5 animate-in fade-in duration-200">
                <div className="flex items-center gap-2">
                  {currentSelected === currentQ.correctOption ? (
                    <span className="text-xs font-bold text-[#21865A] flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4" />
                      Correct Answer! (+{posMark} Marks)
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-[#D94A4A] flex items-center gap-1.5">
                      <XCircle className="w-4 h-4" />
                      Incorrect. Correct Option is {currentQ.correctOption} (-{negMark.toFixed(2)} Marks)
                    </span>
                  )}
                </div>

                <div className="text-xs font-bold text-[#172033] uppercase tracking-wider flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#315F96]" />
                  <span>UPSC Standard Explanation:</span>
                </div>

                <p className="text-xs text-[#172033] leading-relaxed whitespace-pre-line pl-5 border-l-2 border-[#173B70]">
                  {currentQ.explanation}
                </p>
              </div>
            )}

            {/* Bottom Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#F7F9FC]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={currentIndex === 0}
                  className="px-4 py-2 rounded-xl border border-[#E7EBF0] hover:bg-[#F7F9FC] disabled:opacity-40 disabled:hover:bg-white text-xs font-bold text-[#172033] transition-colors cursor-pointer flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={currentIndex === questions.length - 1}
                  className="px-4 py-2 rounded-xl border border-[#E7EBF0] hover:bg-[#F7F9FC] disabled:opacity-40 disabled:hover:bg-white text-xs font-bold text-[#172033] transition-colors cursor-pointer flex items-center gap-1"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {!isCurrentSubmitted && (
                <button
                  type="button"
                  onClick={handleSubmitCurrentAnswer}
                  disabled={!currentSelected}
                  className="px-5 py-2 rounded-xl bg-[#173B70] hover:bg-[#112D55] disabled:opacity-40 disabled:hover:bg-[#173B70] text-white text-xs font-bold transition-all shadow-2xs cursor-pointer flex items-center gap-1.5 self-end sm:self-auto active:scale-98"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Submit Answer</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Question Palette (4 of 12) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E7EBF0] shadow-2xs space-y-5">
            <div>
              <h3 className="text-sm font-bold text-[#172033]">Question Navigation Palette</h3>
              <p className="text-[11px] text-[#788397] mt-0.5">Click any number to navigate instantly</p>
            </div>

            {/* Color Legend (Per Specification: Green = Attempted, Grey = Unattempted, Blue = Current) */}
            <div className="grid grid-cols-3 gap-2 p-3 bg-[#F7F9FC] rounded-2xl border border-[#E7EBF0] text-[11px] text-[#788397]">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-[#21865A]" />
                <span className="font-semibold text-[#172033]">{attemptedCount}</span> Attempted
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-[#E7EBF0]" />
                <span className="font-semibold text-[#172033]">{unattemptedCount}</span> Blank
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-[#173B70]" />
                <span>Current</span>
              </div>
            </div>

            {/* Question Palette Buttons Grid */}
            <div className="grid grid-cols-5 gap-2.5">
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const isAttempted = Boolean(selectedAnswers[q.id]);

                let buttonClass = 'bg-[#F7F9FC] text-[#788397] border-[#E7EBF0] hover:border-[#315F96]';

                if (isAttempted) {
                  buttonClass = 'bg-[#21865A] text-white border-[#21865A] font-bold shadow-2xs';
                }

                if (isCurrent) {
                  buttonClass = 'bg-[#173B70] text-white border-[#173B70] font-bold ring-2 ring-[#173B70]/30 shadow-2xs';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-10 rounded-xl border text-xs flex items-center justify-center transition-all cursor-pointer ${buttonClass}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Test Summary & Final Submit Action */}
            <div className="pt-4 border-t border-[#F7F9FC] space-y-3">
              <div className="flex items-center justify-between text-xs text-[#788397]">
                <span>Progress:</span>
                <span className="font-bold text-[#172033]">
                  {attemptedCount} of {questions.length} questions attempted
                </span>
              </div>
              <div className="w-full h-1.5 bg-[#F7F9FC] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#173B70] rounded-full transition-all duration-300"
                  style={{ width: `${(attemptedCount / questions.length) * 100}%` }}
                />
              </div>

              <button
                type="button"
                onClick={handleFinalSubmit}
                className="w-full py-2.5 rounded-xl bg-[#21865A] hover:bg-[#1B6D49] text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2 mt-2"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Chapter Test</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
