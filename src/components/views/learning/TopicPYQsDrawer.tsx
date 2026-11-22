import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, CheckCircle, Award, BookOpen, AlertCircle, Sparkles } from 'lucide-react';
import { TopicItem } from '../../../types/learningSpace';

interface TopicPYQsDrawerProps {
  topic: TopicItem;
  subjectName: string;
}

export const TopicPYQsDrawer: React.FC<TopicPYQsDrawerProps> = ({ topic }) => {
  const [activeTab, setActiveTab] = useState<'prelims' | 'mains'>('prelims');
  const [revealedPrelimsAnswers, setRevealedPrelimsAnswers] = useState<string[]>([]);
  const [revealedMainsAnswers, setRevealedMainsAnswers] = useState<string[]>([]);

  const pyqs = topic.pyqs;
  const hasPrelims = pyqs && pyqs.prelims && pyqs.prelims.length > 0;
  const hasMains = pyqs && pyqs.mains && pyqs.mains.length > 0;
  const hasAnyPYQs = topic.hasPYQs && (hasPrelims || hasMains);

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
      <div className="w-full p-8 rounded-2xl bg-slate-50 border border-slate-200 text-center flex flex-col items-center justify-center space-y-3 animate-in fade-in duration-200">
        <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 text-slate-400 flex items-center justify-center">
          <HelpCircle className="w-6 h-6" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-slate-800">No PYQs for this topic</h4>
          <p className="text-xs text-slate-500 max-w-md mt-1">
            UPSC CSE has not featured an isolated direct question on this specific micro-topic in the last 15 years. Refer to integrated syllabus chapters and practice MCQs.
          </p>
        </div>
      </div>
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
              {pyqs.prelims.length}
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
              {pyqs.mains.length}
            </span>
          </button>
        </div>

        <div className="text-[11px] text-slate-400">
          UPSC Civil Services Examination Archives (2010 – 2024)
        </div>
      </div>

      {/* 2. PRELIMS PYQs VIEW */}
      {activeTab === 'prelims' && (
        <div className="space-y-4">
          {!hasPrelims ? (
            <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 rounded-xl">
              No Prelims PYQs recorded for this specific topic.
            </div>
          ) : (
            pyqs.prelims.map((q, idx) => {
              const isRevealed = revealedPrelimsAnswers.includes(q.id);
              return (
                <div
                  key={q.id}
                  className="p-4 sm:p-5 rounded-xl border border-slate-200/90 bg-white hover:border-slate-300 transition-all space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[11px] font-bold">
                      {q.year}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      Question {idx + 1} of {pyqs.prelims.length}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-slate-800 leading-relaxed whitespace-pre-line">
                    {q.question}
                  </p>

                  {/* Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {q.options.map((opt, oIdx) => (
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
            <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 rounded-xl">
              No Mains PYQs recorded for this specific topic.
            </div>
          ) : (
            pyqs.mains.map((mq) => {
              const isRevealed = revealedMainsAnswers.includes(mq.id);
              return (
                <div
                  key={mq.id}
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

                    <span className="text-[11px] text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      Directive: {mq.directive}
                    </span>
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

                      <div>
                        <span className="font-bold text-slate-900 block mb-1">
                          2. Multi-Dimensional Core Body Arguments:
                        </span>
                        <div className="space-y-2">
                          {mq.modelAnswerFramework.dimensions.map((dim, dIdx) => (
                            <div key={dIdx} className="bg-white p-3 rounded-lg border border-slate-200">
                              <span className="font-bold text-indigo-900 block mb-1">
                                {dim.heading}
                              </span>
                              <ul className="list-disc list-inside space-y-1 text-slate-700">
                                {dim.points.map((pt, pIdx) => (
                                  <li key={pIdx}>{pt}</li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>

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
