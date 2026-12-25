import React, { useState } from 'react';
import { History, ChevronDown, ChevronUp, CheckCircle } from 'lucide-react';
import { TopicItem } from '../../../types/learningSpace';
import { TopicResourceEmptyState } from './TopicResourceEmptyState';

interface TopicPYQsDrawerProps {
  topic: TopicItem;
  subjectName: string;
  isPracticed?: boolean;
  onMarkPracticed?: () => void;
}

export const TopicPYQsDrawer: React.FC<TopicPYQsDrawerProps> = ({
  topic,
  isPracticed = false,
  onMarkPracticed,
}) => {
  const pyqs = topic.pyqs;
  const prelimsList = Array.isArray(pyqs?.prelims) ? pyqs!.prelims : [];
  const mainsList = Array.isArray(pyqs?.mains) ? pyqs!.mains : [];
  const hasPrelims = prelimsList.length > 0;
  const hasMains = mainsList.length > 0;
  const hasAnyPYQs = hasPrelims || hasMains;

  const [activeTab, setActiveTab] = useState<'prelims' | 'mains'>(
    hasPrelims || !hasMains ? 'prelims' : 'mains'
  );
  const [revealedPrelimsAnswers, setRevealedPrelimsAnswers] = useState<string[]>([]);
  const [revealedMainsAnswers, setRevealedMainsAnswers] = useState<string[]>([]);

  // Toggle reveal for prelims question
  const togglePrelimsReveal = (id: string) => {
    setRevealedPrelimsAnswers((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Toggle reveal for mains question
  const toggleMainsReveal = (id: string) => {
    setRevealedMainsAnswers((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Empty State handling: When no PYQs exist for this topic
  if (!hasAnyPYQs) {
    return (
      <TopicResourceEmptyState
        icon={History}
        title="No UPSC PYQs (2015–2026) on This Chapter"
        description="No direct UPSC CSE Prelims or Mains questions (2015–2026) were asked from this chapter. Use the Prelims & Mains Practice MCQs tab to test your mastery."
      />
    );
  }

  return (
    <div className="w-full bg-white rounded-2xl border border-[#E8E5DF] p-4 sm:p-6 shadow-xs space-y-5 animate-in fade-in duration-200">
      {/* 1. PRELIMS / MAINS SUB-NAVIGATION TOGGLE */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('prelims')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'prelims'
                ? 'bg-amber-500 text-slate-950 shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span>Prelims PYQs</span>
            <span className="px-1.5 py-0.2 rounded-full bg-black/10 text-[10px]">
              {prelimsList.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('mains')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'mains'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span>Mains PYQs</span>
            <span className="px-1.5 py-0.2 rounded-full bg-black/10 text-[10px]">
              {mainsList.length}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11px] text-slate-400">
            UPSC Civil Services Examination Archives
          </span>
          {onMarkPracticed && (
            <button
              type="button"
              onClick={onMarkPracticed}
              disabled={isPracticed}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isPracticed
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                  : 'bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-200 hover:border-emerald-200'
              }`}
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{isPracticed ? 'PYQs Practiced' : 'Mark Practiced'}</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. PRELIMS PYQs VIEW */}
      {activeTab === 'prelims' && (
        <div className="space-y-4">
          {!hasPrelims ? (
            <TopicResourceEmptyState
              icon={History}
              title="No Result"
              description="No Prelims PYQs have been uploaded for this chapter yet."
              compact
            />
          ) : (
            prelimsList.map((q, idx) => {
              const isRevealed = revealedPrelimsAnswers.includes(q.id);
              const options = Array.isArray(q.options) ? q.options : [];
              return (
                <div
                  key={q.id || idx}
                  className="p-4 sm:p-5 rounded-xl border border-slate-200/90 bg-white hover:border-slate-300 transition-all space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[11px] font-bold">
                      {q.year}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      Question {idx + 1} of {prelimsList.length}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-slate-800 leading-relaxed whitespace-pre-line">
                    {q.question}
                  </p>

                  {/* Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {options.map((opt, oIdx) => (
                      <div
                        key={oIdx}
                        className={`p-2.5 rounded-lg border text-xs font-medium transition-all ${
                          isRevealed && oIdx === q.correctOption
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
                            : 'bg-slate-50/70 border-slate-200 text-slate-700'
                        }`}
                      >
                        {opt}
                      </div>
                    ))}
                  </div>

                  {/* Show Answer Toggle */}
                  <div className="pt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => togglePrelimsReveal(q.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-800 transition-colors cursor-pointer"
                    >
                      <span>{isRevealed ? 'Hide Official UPSC Solution' : 'Show Answer & UPSC Analysis'}</span>
                      {isRevealed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  {/* Revealed Explanation */}
                  {isRevealed && (
                    <div className="mt-2 p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-950 space-y-1.5 animate-in fade-in duration-150">
                      <div className="font-bold flex items-center gap-1.5 text-emerald-800">
                        <CheckCircle className="w-4 h-4 text-emerald-600" />
                        <span>Correct Answer: Option {String.fromCharCode(65 + q.correctOption)}</span>
                      </div>
                      <p className="leading-relaxed text-slate-700 pl-5.5">
                        {q.explanation}
                      </p>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* 3. MAINS PYQs VIEW */}
      {activeTab === 'mains' && (
        <div className="space-y-4">
          {!hasMains ? (
            <TopicResourceEmptyState
              icon={History}
              title="No Result"
              description="No Mains PYQs have been uploaded for this chapter yet."
              compact
            />
          ) : (
            mainsList.map((mq, mIdx) => {
              const isRevealed = revealedMainsAnswers.includes(mq.id);
              const dimensions = Array.isArray(mq.modelAnswerFramework?.dimensions)
                ? mq.modelAnswerFramework!.dimensions
                : [];
              return (
                <div
                  key={mq.id || mIdx}
                  className="p-4 sm:p-5 rounded-xl border border-slate-200/90 bg-white hover:border-slate-300 transition-all space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-indigo-100 text-indigo-900 text-[11px] font-bold">
                        {mq.year}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
                        {mq.marks} · {mq.wordLimit}
                      </span>
                    </div>

                    {mq.directive && (
                      <span className="text-[11px] text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                        Directive: {mq.directive}
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-bold text-slate-800 leading-relaxed">
                    {mq.question}
                  </p>

                  {/* Toggle Framework */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => toggleMainsReveal(mq.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors cursor-pointer"
                    >
                      <span>{isRevealed ? 'Hide Model Answer Framework' : 'View Model Answer Structure & Key Dimensions'}</span>
                      {isRevealed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  {/* Model Framework */}
                  {isRevealed && mq.modelAnswerFramework && (
                    <div className="mt-3 p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4 text-xs animate-in fade-in duration-150">
                      <div>
                        <span className="font-bold text-slate-900 block mb-1">
                          1. Introduction Strategy (20-30 Words):
                        </span>
                        <p className="text-slate-700 leading-relaxed bg-white p-2.5 rounded-lg border border-slate-200">
                          {mq.modelAnswerFramework.introduction}
                        </p>
                      </div>

                      {dimensions.length > 0 && (
                        <div>
                          <span className="font-bold text-slate-900 block mb-1">
                            2. Multi-Dimensional Core Body Arguments:
                          </span>
                          <div className="space-y-2">
                            {dimensions.map((dim, dIdx) => (
                              <div key={dIdx} className="bg-white p-3 rounded-lg border border-slate-200">
                                <span className="font-bold text-indigo-900 block mb-1">
                                  {dim.heading}
                                </span>
                                <ul className="list-disc list-inside space-y-1 text-slate-700">
                                  {(Array.isArray(dim.points) ? dim.points : []).map((pt, pIdx) => (
                                    <li key={pIdx}>{pt}</li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {mq.modelAnswerFramework.valueAddition && (
                        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
                          <span className="font-bold block mb-0.5">Value Addition Tip:</span>
                          <span>{mq.modelAnswerFramework.valueAddition}</span>
                        </div>
                      )}

                      <div>
                        <span className="font-bold text-slate-900 block mb-1">
                          3. Way Forward & Conclusion:
                        </span>
                        <p className="text-slate-700 leading-relaxed bg-white p-2.5 rounded-lg border border-slate-200">
                          {mq.modelAnswerFramework.conclusion}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
