import React, { useState } from 'react';
import {
  CheckCircle,
  XCircle,
  HelpCircle,
  RotateCcw,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Award,
  BookOpen,
} from 'lucide-react';
import {
  TestSubject,
  TestChapter,
  PrelimsQuestion,
  PrelimsAttemptResult,
} from '../../../services/testSeriesService';

interface PrelimsResultDashboardProps {
  subject: TestSubject;
  chapter: TestChapter;
  questions: PrelimsQuestion[];
  result: PrelimsAttemptResult;
  onRetest: () => void;
  onBackToChapters: () => void;
  onBackToSubjects: () => void;
}

export const PrelimsResultDashboard: React.FC<PrelimsResultDashboardProps> = ({
  subject,
  chapter,
  questions,
  result,
  onRetest,
  onBackToChapters,
  onBackToSubjects,
}) => {
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null);

  const formatTimer = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="space-y-6">
      {/* 1. TOP HEADER & BREADCRUMBS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E7EBF0]">
        <div className="flex items-center gap-2 text-xs text-[#788397]">
          <button
            type="button"
            onClick={onBackToSubjects}
            className="hover:text-[#173B70] transition-colors cursor-pointer font-medium"
          >
            Prelims
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={onBackToChapters}
            className="hover:text-[#173B70] transition-colors cursor-pointer font-medium"
          >
            {subject.title}
          </button>
          <span aria-hidden="true">/</span>
          <span className="font-bold text-[#172033]">
            Scoreboard · Chapter {chapter.chapterNumber}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRetest}
            className="px-3.5 py-1.5 rounded-xl border border-[#E7EBF0] hover:bg-[#F7F9FC] text-xs font-bold text-[#172033] transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retest Chapter</span>
          </button>
          <button
            type="button"
            onClick={onBackToChapters}
            className="px-4 py-1.5 rounded-xl bg-[#173B70] hover:bg-[#112D55] text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Return to Chapters</span>
          </button>
        </div>
      </div>

      {/* 2. AUTOMATIC SCOREBOARD OVERVIEW CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Net Final Score */}
        <div className="bg-white rounded-2xl p-5 border border-[#E7EBF0] shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#788397]">
              Final Score
            </span>
            <Award className="w-4 h-4 text-[#173B70]" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#172033]">
            {result.finalScore}
            <span className="text-xs font-bold text-[#788397] ml-1.5">
              / {result.maxMarks}
            </span>
          </div>
          <p className="text-[11px] text-[#788397]">
            {result.isCSAT ? 'CSAT Paper II Scheme' : 'UPSC GS Prelims Scheme'}
          </p>
        </div>

        {/* Accuracy */}
        <div className="bg-white rounded-2xl p-5 border border-[#E7EBF0] shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#788397]">
              Accuracy Rate
            </span>
            <CheckCircle className="w-4 h-4 text-[#21865A]" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#21865A]">
            {result.accuracy}%
          </div>
          <p className="text-[11px] text-[#788397]">
            {result.correctAnswers} of {result.attempted} attempted
          </p>
        </div>

        {/* Attempted vs Unattempted */}
        <div className="bg-white rounded-2xl p-5 border border-[#E7EBF0] shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#788397]">
              Attempted Ratio
            </span>
            <HelpCircle className="w-4 h-4 text-[#315F96]" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#172033]">
            {result.attempted}
            <span className="text-xs font-bold text-[#788397] ml-1.5">
              / {result.totalQuestions}
            </span>
          </div>
          <p className="text-[11px] text-[#788397]">
            {result.notAttempted} questions left unattempted
          </p>
        </div>

        {/* Time Spent */}
        <div className="bg-white rounded-2xl p-5 border border-[#E7EBF0] shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#788397]">
              Time Elapsed
            </span>
            <span className="text-xs font-bold text-[#788397]">Speed</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#172033]">
            {formatTimer(result.timeSpentSeconds)}
          </div>
          <p className="text-[11px] text-[#788397]">
            Avg {Math.round(result.timeSpentSeconds / Math.max(1, result.attempted))}s per question
          </p>
        </div>
      </div>

      {/* 3. DETAILED SCOREBOARD BREAKDOWN TABLE */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E7EBF0] shadow-2xs space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-[#F7F9FC]">
          <div>
            <h3 className="text-base font-bold text-[#172033]">Official UPSC Scorecard</h3>
            <p className="text-xs text-[#788397] mt-0.5">
              Comprehensive marking metrics computed strictly according to UPSC negative evaluation norms.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#173B70] px-3 py-1 bg-[#EDF3FA] rounded-xl">
            {result.isCSAT ? 'CSAT (+2.5, -0.83)' : 'GS (+2.0, -0.66)'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 text-center">
          <div className="p-3 bg-[#F7F9FC] rounded-2xl border border-[#E7EBF0]">
            <div className="text-[11px] font-bold text-[#788397]">Total Questions</div>
            <div className="text-lg font-extrabold text-[#172033] mt-1">{result.totalQuestions}</div>
          </div>
          <div className="p-3 bg-[#F7F9FC] rounded-2xl border border-[#E7EBF0]">
            <div className="text-[11px] font-bold text-[#788397]">Attempted</div>
            <div className="text-lg font-extrabold text-[#172033] mt-1">{result.attempted}</div>
          </div>
          <div className="p-3 bg-[#F7F9FC] rounded-2xl border border-[#E7EBF0]">
            <div className="text-[11px] font-bold text-[#788397]">Unattempted</div>
            <div className="text-lg font-extrabold text-[#788397] mt-1">{result.notAttempted}</div>
          </div>
          <div className="p-3 bg-[#EDFBF4] rounded-2xl border border-[#21865A]/20">
            <div className="text-[11px] font-bold text-[#21865A]">Correct</div>
            <div className="text-lg font-extrabold text-[#21865A] mt-1">{result.correctAnswers}</div>
          </div>
          <div className="p-3 bg-[#FDF2F2] rounded-2xl border border-[#D94A4A]/20">
            <div className="text-[11px] font-bold text-[#D94A4A]">Incorrect</div>
            <div className="text-lg font-extrabold text-[#D94A4A] mt-1">{result.wrongAnswers}</div>
          </div>
          <div className="p-3 bg-[#EDFBF4] rounded-2xl border border-[#21865A]/20">
            <div className="text-[11px] font-bold text-[#21865A]">Positive Marks</div>
            <div className="text-lg font-extrabold text-[#21865A] mt-1">+{result.positiveMarks}</div>
          </div>
          <div className="p-3 bg-[#FDF2F2] rounded-2xl border border-[#D94A4A]/20">
            <div className="text-[11px] font-bold text-[#D94A4A]">Negative Marks</div>
            <div className="text-lg font-extrabold text-[#D94A4A] mt-1">-{result.negativeMarks}</div>
          </div>
          <div className="p-3 bg-[#EDF3FA] rounded-2xl border border-[#173B70]/30">
            <div className="text-[11px] font-bold text-[#173B70]">Final Score</div>
            <div className="text-lg font-extrabold text-[#173B70] mt-1">{result.finalScore}</div>
          </div>
        </div>
      </div>

      {/* 4. QUESTION-BY-QUESTION SOLUTIONS REVIEW */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E7EBF0] shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#F7F9FC]">
          <div>
            <h3 className="text-base font-bold text-[#172033]">Detailed Solutions &amp; Analytical Explanations</h3>
            <p className="text-xs text-[#788397] mt-0.5">
              Review correct answers, explanations, and your recorded choices for every question.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#788397]">
            {questions.length} Questions Review
          </span>
        </div>

        <div className="space-y-3">
          {questions.map((q, idx) => {
            const userChoice = result.responses[q.id];
            const isCorrect = userChoice === q.correctOption;
            const isAttempted = Boolean(userChoice);
            const isExpanded = expandedQuestionId === q.id;

            return (
              <div
                key={q.id}
                className="rounded-2xl border border-[#E7EBF0] overflow-hidden transition-all duration-150"
              >
                <button
                  type="button"
                  onClick={() => setExpandedQuestionId(isExpanded ? null : q.id)}
                  className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-[#F7F9FC] transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-3 pr-4">
                    <span className="w-6 h-6 rounded-md bg-[#EDF3FA] text-[#173B70] flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div className="space-y-0.5">
                      <div className="text-xs sm:text-sm font-semibold text-[#172033] line-clamp-1">
                        {q.questionText}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-[#788397]">
                        <span>Your Response: <strong>{userChoice || 'Unattempted'}</strong></span>
                        <span aria-hidden="true">·</span>
                        <span>Correct Answer: <strong>{q.correctOption}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {!isAttempted ? (
                      <span className="text-xs font-semibold text-[#788397] px-2.5 py-1 bg-[#F7F9FC] rounded-lg">
                        Unattempted (0)
                      </span>
                    ) : isCorrect ? (
                      <span className="text-xs font-bold text-[#21865A] px-2.5 py-1 bg-[#EDFBF4] rounded-lg flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        Correct (+{result.isCSAT ? '2.5' : '2.0'})
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-[#D94A4A] px-2.5 py-1 bg-[#FDF2F2] rounded-lg flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5" />
                        Wrong (-{result.isCSAT ? '0.83' : '0.66'})
                      </span>
                    )}
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-[#788397]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#788397]" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="p-5 pt-3 border-t border-[#F7F9FC] bg-[#F7F9FC]/60 space-y-4">
                    <div className="text-xs font-semibold text-[#172033] leading-relaxed whitespace-pre-line">
                      {q.questionText}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {q.options.map((opt) => {
                        const isThisCorrect = q.correctOption === opt.key;
                        const isThisUserChoice = userChoice === opt.key;

                        let style = 'bg-white border-[#E7EBF0] text-[#788397]';
                        if (isThisCorrect) {
                          style = 'bg-[#EDFBF4] border-[#21865A] text-[#1B6D49] font-semibold';
                        } else if (isThisUserChoice && !isThisCorrect) {
                          style = 'bg-[#FDF2F2] border-[#D94A4A] text-[#B02A2A]';
                        }

                        return (
                          <div
                            key={opt.key}
                            className={`p-3 rounded-xl border flex items-start gap-2.5 ${style}`}
                          >
                            <span className="font-bold">{opt.key}.</span>
                            <span>{opt.text}</span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="p-4 rounded-xl bg-white border border-[#E7EBF0] space-y-1.5">
                      <div className="text-xs font-bold text-[#173B70] flex items-center gap-1.5 uppercase tracking-wider">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Explanation &amp; Reference:</span>
                      </div>
                      <p className="text-xs text-[#172033] leading-relaxed whitespace-pre-line">
                        {q.explanation}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
