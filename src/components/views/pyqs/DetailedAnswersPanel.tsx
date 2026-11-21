import React, { useState } from 'react';
import {
  Filter,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Sparkles,
  Link2,
  Check,
  X,
  RotateCcw,
} from 'lucide-react';
import {
  PrelimsQuestion,
  PYQ_SUBJECTS_LIST,
  QuestionDifficulty,
  QuestionType,
} from '../../../services/pyqService';

interface DetailedAnswersPanelProps {
  questions: PrelimsQuestion[];
  selectedYear: number | 'all';
  onYearChange: (y: number | 'all') => void;
  selectedSubject: string | 'all';
  onSubjectChange: (s: string | 'all') => void;
  selectedType: string | 'all';
  onTypeChange: (t: string | 'all') => void;
  availableYears: (number | 'all')[];
}

export const DetailedAnswersPanel: React.FC<DetailedAnswersPanelProps> = ({
  questions,
  selectedYear,
  onYearChange,
  selectedSubject,
  onSubjectChange,
  selectedType,
  onTypeChange,
  availableYears,
}) => {
  // Local state for user's interactive answer selection and expanded explanations
  const [userAnswers, setUserAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [expandedAnswers, setExpandedAnswers] = useState<Record<string, boolean>>({});

  const handleSelectOption = (qId: string, optionKey: 'A' | 'B' | 'C' | 'D') => {
    setUserAnswers((prev) => ({
      ...prev,
      [qId]: optionKey,
    }));
  };

  const toggleExpand = (qId: string) => {
    setExpandedAnswers((prev) => ({
      ...prev,
      [qId]: !prev[qId],
    }));
  };

  const handleResetFilters = () => {
    onYearChange('all');
    onSubjectChange('all');
    onTypeChange('all');
  };

  const getDifficultyBadge = (diff: string) => {
    switch (diff) {
      case 'Easy':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Medium':
      case 'Moderate':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Hard':
      case 'Difficult':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#DFE7F3] shadow-xs flex flex-col h-full max-h-[920px]">
      {/* Header */}
      <div className="border-b border-[#F0F4FA] pb-4 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-black text-[#111B3A] tracking-tight">
              PYQs with Detailed Answers
            </h2>
            <p className="text-xs text-[#68758B] mt-0.5">
              Verified UPSC keys, line-by-line option rationales &amp; syllabus linkages.
            </p>
          </div>

          <span className="text-[11px] font-extrabold bg-[#EEF5FF] text-[#145BE8] px-2.5 py-1 rounded-full shrink-0">
            {questions.length} Questions
          </span>
        </div>

        {/* 3 Top Dropdown Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-4">
          {/* Filter 1: Year */}
          <div>
            <label htmlFor="filter-year" className="block text-[10px] font-bold uppercase tracking-wider text-[#68758B] mb-1">
              Year
            </label>
            <select
              id="filter-year"
              value={selectedYear}
              onChange={(e) => {
                const val = e.target.value === 'all' ? 'all' : Number(e.target.value);
                onYearChange(val);
              }}
              className="w-full text-xs font-semibold bg-[#F7F9FD] border border-[#DFE7F3] text-[#111B3A] rounded-xl px-2.5 py-1.5 focus:outline-hidden focus:border-[#145BE8] cursor-pointer"
            >
              {availableYears.map((y) => (
                <option key={String(y)} value={y}>
                  {y === 'all' ? 'All Years' : y}
                </option>
              ))}
            </select>
          </div>

          {/* Filter 2: Subject */}
          <div>
            <label htmlFor="filter-subject" className="block text-[10px] font-bold uppercase tracking-wider text-[#68758B] mb-1">
              Subject
            </label>
            <select
              id="filter-subject"
              value={selectedSubject}
              onChange={(e) => onSubjectChange(e.target.value)}
              className="w-full text-xs font-semibold bg-[#F7F9FD] border border-[#DFE7F3] text-[#111B3A] rounded-xl px-2.5 py-1.5 focus:outline-hidden focus:border-[#145BE8] cursor-pointer"
            >
              <option value="all">All Subjects</option>
              {PYQ_SUBJECTS_LIST.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Filter 3: Question Type */}
          <div>
            <label htmlFor="filter-type" className="block text-[10px] font-bold uppercase tracking-wider text-[#68758B] mb-1">
              Question Type
            </label>
            <select
              id="filter-type"
              value={selectedType}
              onChange={(e) => onTypeChange(e.target.value)}
              className="w-full text-xs font-semibold bg-[#F7F9FD] border border-[#DFE7F3] text-[#111B3A] rounded-xl px-2.5 py-1.5 focus:outline-hidden focus:border-[#145BE8] cursor-pointer"
            >
              <option value="all">All Types</option>
              <option value="Factual">Factual</option>
              <option value="Conceptual">Conceptual</option>
              <option value="Analytical">Analytical</option>
              <option value="Application-based">Application-based</option>
            </select>
          </div>
        </div>
      </div>

      {/* Independently Scrollable Question Cards List */}
      <div className="flex-1 overflow-y-auto space-y-4 pt-4 pr-1">
        {questions.length === 0 ? (
          <div className="text-center py-12 px-4 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
              <Filter className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-[#111B3A]">No questions matched your filters</p>
            <p className="text-xs text-[#68758B] max-w-xs mx-auto">
              Try adjusting the year, subject or question type filters to view available UPSC questions.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EEF5FF] text-[#145BE8] text-xs font-bold hover:bg-blue-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          </div>
        ) : (
          questions.map((q) => {
            const userChoice = userAnswers[q.id];
            const isAnswered = Boolean(userChoice);
            const isCorrect = userChoice === q.correctOption;
            const isExpanded = Boolean(expandedAnswers[q.id]);

            return (
              <div
                key={q.id}
                className="p-4 sm:p-5 rounded-2xl border border-[#DFE7F3] bg-white hover:border-[#145BE8]/40 shadow-2xs hover:shadow-xs transition-all space-y-4"
              >
                {/* Question Header & Meta Tags */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-[#EEF5FF] text-[#145BE8] font-black text-xs flex items-center justify-center">
                      Q{q.questionNumber}
                    </span>
                    <span className="text-xs font-bold text-[#111B3A]">
                      UPSC CSE Prelims {q.year}
                    </span>
                    <span className="text-[10px] text-gray-400">• GS Paper I</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-[#145BE8]">
                      {q.subject}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${getDifficultyBadge(
                        q.difficulty
                      )}`}
                    >
                      {q.difficulty}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-50 text-purple-700">
                      {q.questionType}
                    </span>
                  </div>
                </div>

                {/* Original Question Text */}
                <p className="text-xs sm:text-sm font-semibold text-[#111B3A] leading-relaxed whitespace-pre-line">
                  {q.questionText}
                </p>

                {/* 4 Multiple Choice Options */}
                <div className="space-y-2 pt-1">
                  {q.options.map((opt) => {
                    const isSelected = userChoice === opt.key;
                    const isTheCorrectOption = opt.key === q.correctOption;

                    let optionStyle =
                      'border-gray-200 bg-white hover:border-gray-300 hover:bg-[#FAFBFD] text-[#111B3A]';

                    if (isAnswered) {
                      if (isTheCorrectOption) {
                        optionStyle =
                          'border-emerald-500 bg-emerald-50/70 text-emerald-950 font-medium ring-1 ring-emerald-400/40';
                      } else if (isSelected && !isTheCorrectOption) {
                        optionStyle =
                          'border-red-400 bg-red-50/70 text-red-950 ring-1 ring-red-300/40';
                      }
                    }

                    return (
                      <div
                        key={opt.key}
                        onClick={() => handleSelectOption(q.id, opt.key)}
                        className={`p-2.5 rounded-xl border text-xs flex items-start gap-2.5 cursor-pointer transition-all ${optionStyle}`}
                      >
                        <span
                          className={`w-5 h-5 rounded-md text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                            isAnswered && isTheCorrectOption
                              ? 'bg-emerald-600 text-white'
                              : isAnswered && isSelected && !isTheCorrectOption
                              ? 'bg-red-500 text-white'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {opt.key}
                        </span>

                        <span className="flex-1 leading-relaxed pt-0.5">{opt.text}</span>

                        {isAnswered && isTheCorrectOption && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-700 shrink-0 uppercase tracking-wider bg-emerald-100/70 px-1.5 py-0.5 rounded">
                            <Check className="w-3 h-3" /> Correct Key
                          </span>
                        )}

                        {isAnswered && isSelected && !isTheCorrectOption && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-red-600 shrink-0 uppercase tracking-wider bg-red-100/70 px-1.5 py-0.5 rounded">
                            <X className="w-3 h-3" /> Your Pick
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Bottom Bar: Correct Indicator & View Detailed Answer Button */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-[#68758B]">
                      Correct Answer:
                    </span>
                    <span className="w-5 h-5 rounded-md bg-emerald-600 text-white font-extrabold text-xs flex items-center justify-center shadow-2xs">
                      {q.correctOption}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleExpand(q.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EEF5FF] hover:bg-blue-100 text-[#145BE8] text-xs font-bold transition-colors cursor-pointer"
                  >
                    <span>{isExpanded ? 'Hide Detailed Answer' : 'View Detailed Answer'}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {/* Expanded Detailed Solution Section */}
                {isExpanded && (
                  <div className="p-4 rounded-xl bg-[#F7FAFE] border border-[#D9E6FC] space-y-3.5 text-xs animate-in fade-in duration-150">
                    {/* Primary Explanation */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-[#145BE8]">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Official UPSC Solution Rationale:</span>
                      </div>
                      <p className="text-[#111B3A] leading-relaxed whitespace-pre-line font-normal">
                        {q.explanation}
                      </p>
                    </div>

                    {/* Breakdown of Each Option */}
                    <div className="space-y-1.5 pt-1 border-t border-blue-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#68758B]">
                        Option-by-Option Scrutiny:
                      </span>
                      {(['A', 'B', 'C', 'D'] as const).map((key) => (
                        <div key={key} className="flex items-start gap-2 text-[11px]">
                          <span
                            className={`font-black shrink-0 ${
                              key === q.correctOption ? 'text-emerald-700' : 'text-gray-500'
                            }`}
                          >
                            Option ({key}):
                          </span>
                          <span className="text-gray-700 leading-relaxed">
                            {q.incorrectOptionExplanations[key]}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Static Syllabus & Current Affairs Linkage */}
                    <div className="pt-2 border-t border-blue-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-1.5 text-gray-600">
                        <BookOpen className="w-3.5 h-3.5 text-[#145BE8] shrink-0" />
                        <span>
                          <strong>Standard Source:</strong> {q.staticSyllabusConnection}
                        </span>
                      </div>

                      {q.currentAffairsConnection && (
                        <div className="flex items-center gap-1.5 text-[#145BE8]">
                          <Link2 className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            <strong>Context:</strong> {q.currentAffairsConnection}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
