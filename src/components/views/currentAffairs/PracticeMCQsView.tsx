import React, { useState } from 'react';
import { Target, CheckCircle2, XCircle, RotateCcw, Sparkles, Check, X } from 'lucide-react';
import { NewsArticle, NewsMCQ } from '../../../services/currentAffairsService';

interface PracticeMCQsViewProps {
  articles: NewsArticle[];
}

export const PracticeMCQsView: React.FC<PracticeMCQsViewProps> = ({ articles }) => {
  // Aggregate all MCQs from articles
  const allMCQs: { mcq: NewsMCQ; articleHeadline: string; articleId: string }[] = [];
  articles.forEach((art) => {
    art.mcqs.forEach((m) => {
      allMCQs.push({ mcq: m, articleHeadline: art.headline, articleId: art.id });
    });
  });

  const [userAnswers, setUserAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});

  const handleSelectOption = (mcqId: string, optKey: 'A' | 'B' | 'C' | 'D') => {
    setUserAnswers((prev) => ({
      ...prev,
      [mcqId]: optKey,
    }));
  };

  const handleResetAll = () => {
    setUserAnswers({});
  };

  const answeredCount = Object.keys(userAnswers).length;
  const correctCount = allMCQs.filter((item) => userAnswers[item.mcq.id] === item.mcq.correctOption).length;

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#DFE7F3] shadow-xs space-y-6 animate-in fade-in duration-200">
      {/* Top Header & Score Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F0F4FA] pb-5">
        <div>
          <div className="flex items-center gap-2 text-[#145BE8]">
            <Target className="w-5 h-5" />
            <h2 className="text-xl sm:text-2xl font-black text-[#111B3A]">
              Daily Current Affairs Practice MCQs
            </h2>
          </div>
          <p className="text-xs text-[#68758B] mt-1">
            Simulate real UPSC Prelims statement-based questions derived straight from today’s editorial analysis.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-[#FAFBFD] px-4 py-2 rounded-2xl border border-[#DFE7F3] text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">Score</span>
            <span className="text-sm font-black text-[#111B3A]">
              {correctCount * 2} Marks ({correctCount}/{allMCQs.length} Correct)
            </span>
          </div>

          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleResetAll}
              className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              title="Reset All Answers"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* MCQs List */}
      <div className="space-y-6">
        {allMCQs.map(({ mcq, articleHeadline }, idx) => {
          const userChoice = userAnswers[mcq.id];
          const isAnswered = Boolean(userChoice);
          const isCorrect = userChoice === mcq.correctOption;

          return (
            <div
              key={mcq.id}
              className="p-5 sm:p-6 rounded-2xl border border-[#DFE7F3] bg-white hover:border-[#145BE8]/40 shadow-2xs space-y-4"
            >
              {/* Question Header */}
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-xl bg-[#EEF5FF] text-[#145BE8] font-black text-xs flex items-center justify-center">
                    Q{idx + 1}
                  </span>
                  <span className="text-xs font-bold text-[#111B3A]">
                    Current Affairs Prelims Drill
                  </span>
                </div>
                <span className="text-[10px] text-gray-400 font-medium truncate max-w-xs">
                  Source: {articleHeadline}
                </span>
              </div>

              {/* Question Statement */}
              <p className="text-xs sm:text-sm font-semibold text-[#111B3A] leading-relaxed whitespace-pre-line">
                {mcq.question}
              </p>

              {/* Options */}
              <div className="space-y-2.5 pt-1">
                {mcq.options.map((opt) => {
                  const isSelected = userChoice === opt.key;
                  const isTheCorrect = opt.key === mcq.correctOption;

                  let optStyle = 'border-gray-200 bg-white hover:border-[#145BE8]/40 text-[#111B3A]';

                  if (isAnswered) {
                    if (isTheCorrect) {
                      optStyle = 'border-emerald-500 bg-emerald-50/70 text-emerald-950 font-medium ring-1 ring-emerald-400/40';
                    } else if (isSelected && !isTheCorrect) {
                      optStyle = 'border-red-400 bg-red-50/70 text-red-950 ring-1 ring-red-300/40';
                    }
                  }

                  return (
                    <div
                      key={opt.key}
                      onClick={() => handleSelectOption(mcq.id, opt.key)}
                      className={`p-3 rounded-xl border-2 text-xs flex items-start gap-3 cursor-pointer transition-all ${optStyle}`}
                    >
                      <span
                        className={`w-5 h-5 rounded-md text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                          isAnswered && isTheCorrect
                            ? 'bg-emerald-600 text-white'
                            : isAnswered && isSelected && !isTheCorrect
                            ? 'bg-red-500 text-white'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {opt.key}
                      </span>

                      <span className="flex-1 leading-relaxed pt-0.5">{opt.text}</span>

                      {isAnswered && isTheCorrect && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-700 shrink-0 uppercase tracking-wider bg-emerald-100/70 px-1.5 py-0.5 rounded">
                          <Check className="w-3 h-3" /> Correct Key
                        </span>
                      )}

                      {isAnswered && isSelected && !isTheCorrect && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-red-600 shrink-0 uppercase tracking-wider bg-red-100/70 px-1.5 py-0.5 rounded">
                          <X className="w-3 h-3" /> Your Pick
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Solution / Explanation after answered */}
              {isAnswered && (
                <div className="p-4 rounded-xl bg-[#F0F5FE] border border-[#CDE0FD] text-xs space-y-1.5 mt-2 animate-in fade-in">
                  <div className="flex items-center gap-1.5 font-bold text-[#145BE8]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Official UPSC Explanation:</span>
                  </div>
                  <p className="text-[#334155] leading-relaxed whitespace-pre-line font-normal">
                    {mcq.explanation}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
