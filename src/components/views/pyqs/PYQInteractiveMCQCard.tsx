import React, { useState } from 'react';
import { CheckCircle2, XCircle, HelpCircle, BookOpen, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { PYQPrelimsMCQ } from '../../../types/pyqs';
import { SUBJECT_COLOR_PALETTE } from '../../../data/pyqQuestionsData';

interface PYQInteractiveMCQCardProps {
  question: PYQPrelimsMCQ;
}

export const PYQInteractiveMCQCard: React.FC<PYQInteractiveMCQCardProps> = ({ question }) => {
  const [selectedOption, setSelectedOption] = useState<'A' | 'B' | 'C' | 'D' | null>(null);
  const [showExplanation, setShowExplanation] = useState<boolean>(false);

  const subjectColor = SUBJECT_COLOR_PALETTE[question.subject] || '#0284C7';

  const handleSelect = (key: 'A' | 'B' | 'C' | 'D') => {
    setSelectedOption(key);
  };

  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === question.correctOption;

  return (
    <div className="w-full bg-white rounded-3xl p-5 sm:p-6 border border-[#E8E5DF] shadow-[0_4px_16px_rgba(0,0,0,0.03),inset_0_2px_4px_rgba(255,255,255,0.95)] transition-all">
      {/* 1. CARD HEADER STRIP */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-slate-100 mb-4">
        <div className="flex items-center gap-2">
          {/* Serial Number */}
          <div className="w-8 h-8 rounded-xl bg-slate-100 font-black text-xs text-slate-800 flex items-center justify-center shrink-0">
            {question.serialNo}
          </div>

          {/* Subject Badge */}
          <span
            className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white shadow-2xs"
            style={{ backgroundColor: subjectColor }}
          >
            {question.subject}
          </span>

          {/* Topic Badge */}
          <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold border border-slate-200">
            {question.topic}
          </span>
        </div>

        {/* Difficulty Badge */}
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
            question.difficulty === 'Easy'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : question.difficulty === 'Medium'
              ? 'bg-amber-50 text-amber-700 border border-amber-200'
              : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}
        >
          {question.difficulty}
        </span>
      </div>

      {/* 2. QUESTION STATEMENT */}
      <div className="mb-4">
        <p className="text-xs sm:text-sm font-serif text-slate-900 leading-relaxed font-semibold">
          {question.questionText}
        </p>

        {/* Optional Multi-Statements */}
        {question.statements && question.statements.length > 0 && (
          <div className="mt-2.5 pl-3 border-l-2 border-slate-200 space-y-1.5">
            {question.statements.map((stmt, idx) => (
              <p key={idx} className="text-xs font-serif text-slate-800 leading-normal">
                {idx + 1}. {stmt}
              </p>
            ))}
          </div>
        )}
      </div>

      {/* 3. OPTIONS A, B, C, D */}
      <div className="space-y-2 mb-4">
        {question.options.map((opt) => {
          const isThisSelected = selectedOption === opt.key;
          const isThisCorrect = opt.key === question.correctOption;

          let optionStyle = 'bg-slate-50/70 border-slate-200 text-slate-800 hover:bg-slate-100 hover:border-slate-300';

          if (isAnswered) {
            if (isThisCorrect) {
              optionStyle = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold shadow-xs';
            } else if (isThisSelected) {
              optionStyle = 'bg-rose-50 border-rose-300 text-rose-950';
            } else {
              optionStyle = 'bg-slate-50/50 border-slate-200 text-slate-400 opacity-60';
            }
          }

          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => handleSelect(opt.key)}
              disabled={isAnswered}
              className={`w-full text-left p-3 rounded-2xl border text-xs sm:text-[13px] flex items-center justify-between gap-3 transition-all cursor-pointer ${optionStyle}`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-6 h-6 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 ${
                    isAnswered && isThisCorrect
                      ? 'bg-emerald-600 text-white'
                      : isThisSelected
                      ? 'bg-rose-600 text-white'
                      : 'bg-white border border-slate-300 text-slate-700'
                  }`}
                >
                  {opt.key}
                </span>
                <span className="font-serif leading-normal">{opt.text}</span>
              </div>

              {isAnswered && isThisCorrect && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              )}
              {isAnswered && isThisSelected && !isThisCorrect && (
                <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* 4. ACTIONS: REVEAL EXPLANATION & STATUS */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
        <div>
          {isAnswered && (
            <span
              className={`text-xs font-bold inline-flex items-center gap-1.5 ${
                isCorrect ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {isCorrect ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Correct! (+2.0 Marks)</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-rose-500" />
                  <span>Incorrect (-0.66 Marks). Correct key: Option {question.correctOption}</span>
                </>
              )}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowExplanation((prev) => !prev)}
          className="group/exp inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-slate-500" />
          <span>{showExplanation ? 'Hide Solution' : 'View Explanation'}</span>
          {showExplanation ? (
            <ChevronUp className="w-3.5 h-3.5 text-slate-500" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          )}
        </button>
      </div>

      {/* 5. DETAILED EXPLANATION EXPANSION */}
      {showExplanation && (
        <div className="mt-4 p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 animate-in fade-in duration-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-sky-800 uppercase tracking-wider">
              UPSC Official Answer Key: Option ({question.correctOption})
            </span>
          </div>

          <div className="text-xs sm:text-[13px] font-serif text-slate-700 leading-relaxed whitespace-pre-line mb-3">
            {question.explanation}
          </div>

          {question.staticLinkage && (
            <div className="pt-2 border-t border-slate-200/80 text-[11px] text-slate-500 flex items-center gap-1.5">
              <strong className="text-slate-700">Static Reference:</strong>
              <span>{question.staticLinkage}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
