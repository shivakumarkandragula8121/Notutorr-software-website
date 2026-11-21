import React, { useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  BookOpen,
  Info,
  Check,
  X,
  RotateCcw,
} from 'lucide-react';
import { PrelimsQuestion, PYQService } from '../../../services/pyqService';

interface QuestionAndExplanationInterfaceProps {
  questions: PrelimsQuestion[];
  year: number;
  selectedSubject: string;
}

export const QuestionAndExplanationInterface: React.FC<QuestionAndExplanationInterfaceProps> = ({
  questions,
  year,
  selectedSubject,
}) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => PYQService.getBookmarks());

  // Safe bounds check
  const activeQuestion: PrelimsQuestion | undefined = questions[currentIndex] || questions[0];

  const handleSelectOption = (optKey: 'A' | 'B' | 'C' | 'D') => {
    if (!activeQuestion) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [activeQuestion.id]: optKey,
    }));
  };

  const handleToggleBookmark = (qId: string) => {
    PYQService.toggleBookmark(qId);
    setBookmarkedIds(PYQService.getBookmarks());
  };

  const handleResetAnswer = (qId: string) => {
    setSelectedAnswers((prev) => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
  };

  if (!activeQuestion) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-[#DFE7F3] text-center space-y-2">
        <HelpCircle className="w-8 h-8 text-gray-400 mx-auto" />
        <h3 className="font-bold text-sm text-[#111B3A]">No Questions Available</h3>
        <p className="text-xs text-[#68758B]">
          No questions found for {selectedSubject} in UPSC Prelims {year}.
        </p>
      </div>
    );
  }

  const userChoice = selectedAnswers[activeQuestion.id];
  const isAnswered = Boolean(userChoice);
  const isCorrect = userChoice === activeQuestion.correctOption;
  const isBookmarked = bookmarkedIds.includes(activeQuestion.id);

  const getDifficultyBadge = (diff: string) => {
    switch (diff) {
      case 'Easy':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Medium':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Hard':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="space-y-4">
      {/* Question Header & Breadcrumbs / Metadata Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs bg-white p-4 rounded-2xl border border-[#DFE7F3] shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-md bg-[#EEF5FF] text-[#145BE8] border border-blue-100">
            GS Paper I
          </span>
          <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-md border ${getDifficultyBadge(activeQuestion.difficulty)}`}>
            {activeQuestion.difficulty}
          </span>
          <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-100">
            Prelims {year}
          </span>
          <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-800 border border-blue-100">
            {activeQuestion.subject}
          </span>
        </div>

        {/* Question Counter & Jump Navigation */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-[#68758B]">
            Question <span className="text-[#111B3A] font-extrabold">{currentIndex + 1}</span> of{' '}
            <span className="text-[#111B3A] font-extrabold">{questions.length}</span>
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              title="Previous Question"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={currentIndex >= questions.length - 1}
              onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
              className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              title="Next Question"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* TWO-COLUMN LAYOUT: Left = Question Card, Right = Explanation Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* LEFT COLUMN: QUESTION CARD */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#DFE7F3] shadow-xs space-y-5">
          {/* Card Top: Number, Subject Tag & Bookmark */}
          <div className="flex items-center justify-between border-b border-[#F0F4FA] pb-3">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-[#EEF5FF] text-[#145BE8] font-black text-sm flex items-center justify-center shadow-2xs">
                Q{currentIndex + 1}
              </span>
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-[#111B3A]">
                  Question {currentIndex + 1}
                </h3>
                <span className="text-[11px] text-[#68758B]">{activeQuestion.topic}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isAnswered && (
                <button
                  type="button"
                  onClick={() => handleResetAnswer(activeQuestion.id)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-500 hover:text-[#145BE8] px-2 py-1 rounded-lg hover:bg-gray-100 cursor-pointer"
                  title="Try Again"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleToggleBookmark(activeQuestion.id)}
                className={`p-2 rounded-xl border transition-all cursor-pointer ${
                  isBookmarked
                    ? 'border-amber-300 bg-amber-50 text-amber-600 shadow-2xs'
                    : 'border-gray-200 text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                }`}
                title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Question'}
              >
                <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>

          {/* Original Question Text */}
          <div className="text-sm sm:text-base font-semibold text-[#111B3A] leading-relaxed">
            {activeQuestion.questionText}
          </div>

          {/* Numbered Statements if applicable */}
          {activeQuestion.statements && activeQuestion.statements.length > 0 && (
            <div className="p-4 rounded-xl bg-[#F8FAFD] border border-[#DFE7F3] space-y-2 text-xs text-[#111B3A]">
              {activeQuestion.statements.map((stmt, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <span className="w-4 h-4 rounded-full bg-blue-100 text-[#145BE8] text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{stmt}</span>
                </div>
              ))}
            </div>
          )}

          {/* 4 Separate Rounded Selectable Option Rows */}
          <div className="space-y-2.5 pt-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#68758B] block">
              Select an Option:
            </span>

            {activeQuestion.options.map((opt) => {
              const isSelected = userChoice === opt.key;
              const isTheCorrectOption = opt.key === activeQuestion.correctOption;

              let rowStyle =
                'border-gray-200 bg-white hover:border-[#145BE8]/40 hover:bg-[#FAFBFD] text-[#111B3A]';

              if (isAnswered) {
                if (isTheCorrectOption) {
                  rowStyle =
                    'border-[#16A36A] bg-[#DCFCE7]/60 text-emerald-950 font-medium ring-2 ring-[#16A36A]/30 shadow-2xs';
                } else if (isSelected && !isTheCorrectOption) {
                  rowStyle =
                    'border-[#E64B4B] bg-[#FEE2E2]/60 text-red-950 ring-2 ring-[#E64B4B]/30 shadow-2xs';
                }
              }

              return (
                <div
                  key={opt.key}
                  onClick={() => handleSelectOption(opt.key)}
                  className={`p-3 rounded-xl border-2 text-xs sm:text-sm flex items-start gap-3 cursor-pointer transition-all duration-150 ${rowStyle}`}
                >
                  <span
                    className={`w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                      isAnswered && isTheCorrectOption
                        ? 'bg-[#16A36A] text-white shadow-2xs'
                        : isAnswered && isSelected && !isTheCorrectOption
                        ? 'bg-[#E64B4B] text-white shadow-2xs'
                        : isSelected
                        ? 'bg-[#145BE8] text-white'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {opt.key}
                  </span>

                  <span className="flex-1 leading-relaxed pt-0.5">{opt.text}</span>

                  {isAnswered && isTheCorrectOption && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#16A36A] shrink-0 uppercase tracking-wide bg-emerald-100/80 px-2 py-0.5 rounded-md">
                      <Check className="w-3.5 h-3.5" /> Correct Answer
                    </span>
                  )}

                  {isAnswered && isSelected && !isTheCorrectOption && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#E64B4B] shrink-0 uppercase tracking-wide bg-red-100/80 px-2 py-0.5 rounded-md">
                      <X className="w-3.5 h-3.5" /> Your Choice
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Card Feedback Status */}
          {isAnswered && (
            <div
              className={`p-3.5 rounded-xl border text-xs flex items-center justify-between ${
                isCorrect
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              <div className="flex items-center gap-2 font-bold">
                {isCorrect ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                )}
                <span>
                  {isCorrect
                    ? 'Excellent! Your selection is correct.'
                    : `Incorrect. The correct answer is Option (${activeQuestion.correctOption}).`}
                </span>
              </div>
              <span className="text-[11px] font-semibold opacity-80">See detailed analysis on right &rarr;</span>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: EXPLANATION CARD */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#DFE7F3] shadow-xs space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#F0F4FA] pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#145BE8]" />
              <h2 className="text-sm font-black uppercase tracking-wider text-[#111B3A]">
                Explanation
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#68758B]">Correct Option:</span>
              <span className="w-6 h-6 rounded-lg bg-[#16A36A] text-white font-black text-xs flex items-center justify-center shadow-xs">
                {activeQuestion.correctOption}
              </span>
            </div>
          </div>

          {/* Correct Reasoning Block (Green Indicator) */}
          <div className="p-4 rounded-xl bg-[#DCFCE7]/50 border border-emerald-200 space-y-2 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-emerald-900">
              <div className="w-3 h-3 rounded-full bg-[#16A36A] flex items-center justify-center text-white">
                <Check className="w-2 h-2" />
              </div>
              <span>Why Option ({activeQuestion.correctOption}) is Correct:</span>
            </div>
            <p className="text-emerald-950 leading-relaxed font-normal">
              {activeQuestion.correctReasoning}
            </p>
          </div>

          {/* Option-Wise Breakdown (Green & Red Indicators) */}
          <div className="space-y-2.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#68758B] block">
              Option-wise Analysis:
            </span>

            {(['A', 'B', 'C', 'D'] as const).map((key) => {
              const isThisCorrect = key === activeQuestion.correctOption;

              return (
                <div
                  key={key}
                  className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                    isThisCorrect
                      ? 'border-emerald-200 bg-[#F0FDF4]'
                      : 'border-gray-200 bg-[#FAFBFD]'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-md text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5 ${
                      isThisCorrect
                        ? 'bg-[#16A36A] text-white'
                        : 'bg-red-500 text-white'
                    }`}
                  >
                    {isThisCorrect ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                  </div>

                  <div className="flex-1 space-y-0.5">
                    <span
                      className={`font-black text-[11px] block ${
                        isThisCorrect ? 'text-emerald-900' : 'text-gray-800'
                      }`}
                    >
                      Option ({key}):
                    </span>
                    <p className="text-gray-700 leading-relaxed">
                      {activeQuestion.incorrectOptionExplanations[key]}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Relevant Context & Additional Learning Points */}
          <div className="p-4 rounded-xl bg-[#F7FAFE] border border-[#D9E6FC] space-y-2.5 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#145BE8]">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Standard Reference &amp; Context:</span>
            </div>

            <p className="text-gray-700 leading-relaxed">
              <strong>Source:</strong> {activeQuestion.staticSyllabusConnection}
            </p>

            {activeQuestion.contextNote && (
              <p className="text-gray-700 leading-relaxed pt-1 border-t border-blue-100">
                <strong>Constitutional Context:</strong> {activeQuestion.contextNote}
              </p>
            )}

            {activeQuestion.learningPoints && activeQuestion.learningPoints.length > 0 && (
              <div className="pt-1 border-t border-blue-100 space-y-1">
                <span className="font-bold text-[#145BE8] block text-[10px] uppercase tracking-wide">
                  High-Yield Revision Points:
                </span>
                <ul className="list-disc pl-4 space-y-0.5 text-gray-700 text-[11px]">
                  {activeQuestion.learningPoints.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
