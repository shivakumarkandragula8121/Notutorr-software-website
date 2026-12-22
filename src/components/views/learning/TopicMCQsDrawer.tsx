import React, { useState } from 'react';
import {
  CheckSquare,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  PenTool,
  AlertCircle,
  HelpCircle,
  FileCheck2,
} from 'lucide-react';
import { TopicItem } from '../../../types/learningSpace';
import { LearningSpaceService } from '../../../services/learningSpaceService';
import { TopicResourceEmptyState } from './TopicResourceEmptyState';

interface TopicMCQsDrawerProps {
  topic: TopicItem;
  subjectName: string;
  onMcqCompleted?: (score: number, maxScore: number) => void;
}

export const TopicMCQsDrawer: React.FC<TopicMCQsDrawerProps> = ({ topic, onMcqCompleted }) => {
  const prelimsQuestions = Array.isArray(topic.mcqs?.prelimsQuestions)
    ? topic.mcqs!.prelimsQuestions
    : [];
  const rawMainsList = Array.isArray((topic.mcqs as any)?.mainsQuestions)
    ? ((topic.mcqs as any).mainsQuestions as any[]).filter((q) => q && String(q.question || '').trim())
    : [];
  const fallbackSingleMains =
    topic.mcqs?.mainsPractice && String(topic.mcqs.mainsPractice.question || '').trim()
      ? [topic.mcqs.mainsPractice]
      : [];
  const mainsList = rawMainsList.length > 0 ? rawMainsList : fallbackSingleMains;
  const [selectedMainsIdx, setSelectedMainsIdx] = useState<number>(0);
  const mainsPractice = mainsList[selectedMainsIdx] || mainsList[0] || null;
  const hasAnyMCQs = prelimsQuestions.length > 0 || mainsList.length > 0;

  const [activeTab, setActiveTab] = useState<'prelims' | 'mains'>(
    prelimsQuestions.length > 0 || !mainsPractice ? 'prelims' : 'mains'
  );

  // Prelims Quiz Engine State
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [userSelectedOptions, setUserSelectedOptions] = useState<Record<number, number>>({});
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [userDraftAnswer, setUserDraftAnswer] = useState<string>('');

  if (!hasAnyMCQs) {
    return (
      <TopicResourceEmptyState
        icon={CheckSquare}
        title="No Result"
        description="No Prelims or Mains MCQs have been uploaded for this chapter yet."
      />
    );
  }

  const totalQuestions = prelimsQuestions.length;
  const attemptedCount = Object.keys(userSelectedOptions).length;
  const isAllAttempted = totalQuestions > 0 && attemptedCount === totalQuestions;

  // Option selection
  const handleSelectOption = (optionIndex: number) => {
    if (isSubmitted) return;
    setUserSelectedOptions((prev) => ({
      ...prev,
      [currentQuestionIndex]: optionIndex,
    }));
  };

  // Submission Calculation following official UPSC CSE marking:
  // Correct = +2.0 Marks, Wrong = -0.66 Marks (-1/3rd of 2 marks)
  const calculateScore = () => {
    let correct = 0;
    let wrong = 0;

    prelimsQuestions.forEach((q, idx) => {
      const selected = userSelectedOptions[idx];
      if (selected !== undefined) {
        if (selected === q.correctOption) {
          correct += 1;
        } else {
          wrong += 1;
        }
      }
    });

    const rawScore = correct * 2.0 - wrong * (2.0 / 3.0);
    const finalScore = Math.max(0, parseFloat(rawScore.toFixed(2)));
    const maxScore = totalQuestions * 2.0;

    return {
      correct,
      wrong,
      finalScore,
      maxScore,
      accuracy: totalQuestions > 0 ? Math.round((correct / totalQuestions) * 100) : 0,
    };
  };

  const scoreResult = isSubmitted ? calculateScore() : null;

  const handleSubmitQuiz = () => {
    if (!isAllAttempted) return;
    setIsSubmitted(true);
    const res = calculateScore();
    LearningSpaceService.recordQuizAttempt(
      topic.id,
      res.finalScore,
      res.maxScore,
      res.correct,
      res.wrong
    );
    onMcqCompleted?.(res.finalScore, res.maxScore);
  };

  const handleResetQuiz = () => {
    setUserSelectedOptions({});
    setIsSubmitted(false);
    setCurrentQuestionIndex(0);
  };

  const currentQ = prelimsQuestions[currentQuestionIndex];

  return (
    <div className="w-full bg-white rounded-2xl border border-[#E8E5DF] p-4 sm:p-6 shadow-xs space-y-5 animate-in fade-in duration-200">
      {/* 1. PRELIMS / MAINS TOGGLE */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('prelims')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'prelims'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Prelims Practice Test</span>
            <span className="px-1.5 py-0.2 rounded-full bg-black/20 text-[10px]">
              {totalQuestions} MCQs
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('mains')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'mains'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>Mains Practice Question</span>
          </button>
        </div>

        <div className="text-[11px] text-slate-400 font-medium">
          Official UPSC CSE Marking Scheme: <span className="text-emerald-600 font-bold">+2.0</span> Correct · <span className="text-rose-600 font-bold">-0.66</span> Negative
        </div>
      </div>

      {/* 2. PRELIMS TEST MODE */}
      {activeTab === 'prelims' && (
        <div className="space-y-5">
          {totalQuestions === 0 || !currentQ ? (
            <TopicResourceEmptyState
              icon={CheckSquare}
              title="No Result"
              description="No Prelims practice MCQs have been uploaded for this chapter yet."
              compact
            />
          ) : !isSubmitted ? (
            /* --- ACTIVE QUIZ QUESTION SCREEN --- */
            <div className="space-y-4">
              {/* Question Navigation Tracker */}
              <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800">
                    Question {currentQuestionIndex + 1} of {totalQuestions}
                  </span>
                  {currentQ.difficulty && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                      {currentQ.difficulty}
                    </span>
                  )}
                </div>

                {/* Question Dots */}
                <div className="flex items-center gap-1.5">
                  {prelimsQuestions.map((_, idx) => {
                    const isAttempted = userSelectedOptions[idx] !== undefined;
                    const isCurrent = idx === currentQuestionIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCurrentQuestionIndex(idx)}
                        className={`w-6 h-6 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          isCurrent
                            ? 'ring-2 ring-emerald-500 bg-emerald-600 text-white'
                            : isAttempted
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-100'
                        }`}
                        title={`Go to Question ${idx + 1}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Question Statement */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3">
                <p className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed whitespace-pre-line">
                  {currentQ.question}
                </p>

                {/* Multiple Choice Options */}
                <div className="space-y-2 pt-2">
                  {currentQ.options.map((opt, oIdx) => {
                    const isSelected = userSelectedOptions[currentQuestionIndex] === oIdx;
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => handleSelectOption(oIdx)}
                        className={`w-full p-3 rounded-xl border text-left text-xs sm:text-sm font-medium transition-all flex items-start gap-3 cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-950 shadow-2xs ring-1 ring-emerald-300'
                            : 'bg-slate-50/60 hover:bg-slate-100/80 border-slate-200 text-slate-700'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-xs font-bold mt-0.5 border ${
                            isSelected
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white text-slate-500 border-slate-300'
                          }`}
                        >
                          {String.fromCharCode(65 + oIdx)}
                        </span>
                        <span className="leading-snug">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Control Actions (Previous, Next, Submit) */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  disabled={currentQuestionIndex === 0}
                  onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>

                {/* Status Indicator */}
                <div className="text-xs font-semibold text-slate-500">
                  Attempted: <span className="text-slate-900 font-bold">{attemptedCount}</span> / {totalQuestions}
                  {!isAllAttempted && (
                    <span className="text-amber-600 text-[11px] block text-center sm:inline sm:ml-2">
                      (Attempt all to enable Submit)
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {currentQuestionIndex < totalQuestions - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentQuestionIndex((prev) => Math.min(totalQuestions - 1, prev + 1))}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 transition-all cursor-pointer"
                    >
                      <span>Next</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : null}

                  {/* SUBMIT BUTTON: Strictly active ONLY after attempting all questions */}
                  <button
                    type="button"
                    disabled={!isAllAttempted}
                    onClick={handleSubmitQuiz}
                    title={
                      !isAllAttempted
                        ? `Please attempt all questions (${attemptedCount}/${totalQuestions} answered)`
                        : 'Submit test and calculate official UPSC score'
                    }
                    className={`flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                      isAllAttempted
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md hover:shadow-lg cursor-pointer active:scale-95 animate-pulse'
                        : 'bg-slate-200 text-slate-400 border border-slate-300 cursor-not-allowed opacity-60'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Submit Test</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* --- POST-SUBMISSION RESULTS & REVIEW SCREEN --- */
            scoreResult && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Result Hero Scorecard */}
                <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-white shadow-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
                      <Award className="w-3.5 h-3.5" />
                      <span>UPSC Practice Test Evaluated</span>
                    </div>

                    <h3 className="text-2xl sm:text-3xl font-black font-serif text-white tracking-tight">
                      Score: {scoreResult.finalScore} / {scoreResult.maxScore} Marks
                    </h3>

                    <p className="text-xs text-slate-300">
                      Calculated using official UPSC CSE marking: <span className="text-emerald-400 font-bold">+2.0</span> per correct, <span className="text-rose-400 font-bold">-0.66</span> per incorrect.
                    </p>
                  </div>

                  {/* KPI Badges */}
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-center min-w-[70px]">
                      <div className="text-lg font-bold text-emerald-400">{scoreResult.correct}</div>
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">Correct</div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-center min-w-[70px]">
                      <div className="text-lg font-bold text-rose-400">{scoreResult.wrong}</div>
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">Wrong</div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-center min-w-[70px]">
                      <div className="text-lg font-bold text-amber-400">{scoreResult.accuracy}%</div>
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">Accuracy</div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    <button
                      type="button"
                      onClick={handleResetQuiz}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-900 text-xs font-bold shadow-md transition-all cursor-pointer active:scale-95"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Re-attempt Test</span>
                    </button>
                  </div>
                </div>

                {/* Question-by-Question Review */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <FileCheck2 className="w-4 h-4 text-emerald-600" />
                    <span>Detailed Question-by-Question Review & Explanations:</span>
                  </h4>

                  {prelimsQuestions.map((q, idx) => {
                    const userSelected = userSelectedOptions[idx];
                    const isCorrect = userSelected === q.correctOption;

                    return (
                      <div
                        key={q.id}
                        className={`p-4 sm:p-5 rounded-xl border space-y-3 ${
                          isCorrect
                            ? 'bg-emerald-50/40 border-emerald-200'
                            : 'bg-rose-50/40 border-rose-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-700">
                            Question {idx + 1}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              isCorrect
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : 'bg-rose-100 text-rose-800 border border-rose-300'
                            }`}
                          >
                            {isCorrect ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" /> +2.0 Marks (Correct)
                              </>
                            ) : (
                              <>
                                <XCircle className="w-3.5 h-3.5" /> -0.66 Marks (Incorrect)
                              </>
                            )}
                          </span>
                        </div>

                        <p className="text-sm font-medium text-slate-900 whitespace-pre-line leading-relaxed">
                          {q.question}
                        </p>

                        {/* Options */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                          {q.options.map((opt, oIdx) => {
                            const isUserChoice = userSelected === oIdx;
                            const isCorrectChoice = q.correctOption === oIdx;

                            return (
                              <div
                                key={oIdx}
                                className={`p-2.5 rounded-lg border flex items-center justify-between ${
                                  isCorrectChoice
                                    ? 'bg-emerald-100/80 border-emerald-300 text-emerald-950 font-bold'
                                    : isUserChoice
                                    ? 'bg-rose-100/80 border-rose-300 text-rose-950 font-semibold'
                                    : 'bg-white border-slate-200 text-slate-600'
                                }`}
                              >
                                <span>{opt}</span>
                                {isCorrectChoice && (
                                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-200/80 px-1.5 py-0.2 rounded ml-2">
                                    Correct Answer
                                  </span>
                                )}
                                {isUserChoice && !isCorrectChoice && (
                                  <span className="text-[10px] font-bold text-rose-700 bg-rose-200/80 px-1.5 py-0.2 rounded ml-2">
                                    Your Choice
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Official UPSC Explanation */}
                        <div className="p-3 rounded-lg bg-white border border-slate-200/80 text-xs text-slate-700 leading-relaxed">
                          <span className="font-bold text-slate-900 block mb-1">
                            Explanation:
                          </span>
                          {q.explanation}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )
          )}
        </div>
      )}

      {/* 3. MAINS PRACTICE MODE */}
      {activeTab === 'mains' && (
        <div className="space-y-5">
          {!mainsPractice ? (
            <TopicResourceEmptyState
              icon={CheckSquare}
              title="No Result"
              description="No Mains practice question has been uploaded for this chapter yet."
              compact
            />
          ) : (
            <div className="space-y-4">
              {/* Multi-Question Selector for 3 Mains Model Questions */}
              {mainsList.length > 1 && (
                <div className="flex flex-wrap items-center gap-2">
                  {mainsList.map((mq: any, idx: number) => (
                    <button
                      key={mq.id || idx}
                      type="button"
                      onClick={() => {
                        setSelectedMainsIdx(idx);
                        setUserDraftAnswer('');
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                        selectedMainsIdx === idx
                          ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                          : 'bg-white text-purple-900 border-purple-200 hover:bg-purple-50'
                      }`}
                    >
                      Mains Model Q{idx + 1} ({mq.marks || '15 Marks'})
                    </button>
                  ))}
                </div>
              )}

              {/* Prompt Card */}
              <div className="p-5 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-200/80 text-purple-900 text-xs font-bold">
                    <PenTool className="w-3.5 h-3.5" />
                    <span>UPSC Mains Model Practice Prompt {mainsList.length > 1 ? `(${selectedMainsIdx + 1} of ${mainsList.length})` : ''}</span>
                  </div>

                  <span className="text-xs font-bold text-purple-900 bg-purple-100 px-2.5 py-1 rounded-lg border border-purple-300">
                    {mainsPractice.marks} · {mainsPractice.wordLimit}
                  </span>
                </div>

                <h4 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  {mainsPractice.question}
                </h4>

                {/* Evaluation Criteria Checklist */}
                {mainsPractice.evaluationCriteria && (
                  <div className="pt-2">
                    <span className="text-xs font-bold text-purple-950 uppercase tracking-wide block mb-1.5">
                      UPSC Examiner Evaluation Benchmark:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {mainsPractice.evaluationCriteria.map((crit, cIdx) => (
                        <div key={cIdx} className="flex items-center gap-2 text-xs text-slate-700 bg-white p-2 rounded-lg border border-purple-100">
                          <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                          <span>{crit}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Student Practice Writing Workspace */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>Student Answer Drafting Canvas:</span>
                  <span className="text-slate-400 font-normal">
                    Word count: {userDraftAnswer.trim() ? userDraftAnswer.trim().split(/\s+/).length : 0} / 250 words
                  </span>
                </div>
                <textarea
                  value={userDraftAnswer}
                  onChange={(e) => setUserDraftAnswer(e.target.value)}
                  placeholder="Structure your answer here (Introduction -> Multi-dimensional Body with sub-headings & diagrams -> Value addition -> Conclusion)..."
                  rows={6}
                  className="w-full p-4 rounded-xl border border-slate-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none text-xs sm:text-sm font-sans text-slate-800 placeholder-slate-400 resize-y"
                />
              </div>

              {/* Model Framework Solution */}
              {mainsPractice.modelFramework && (
                <div className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4 text-xs">
                  <div className="font-bold text-sm text-slate-900 border-b border-slate-200 pb-2">
                    Official Model Answer Blueprint & Key Dimensions:
                  </div>

                  <div>
                    <span className="font-bold text-purple-900 block mb-1">
                      1. Strategic Introduction:
                    </span>
                    <p className="text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200 leading-relaxed">
                      {mainsPractice.modelFramework.introduction}
                    </p>
                  </div>

                  <div>
                    <span className="font-bold text-purple-900 block mb-1">
                      2. Core Analytical Arguments:
                    </span>
                    <ul className="list-disc list-inside space-y-1.5 text-slate-700 bg-white p-3 rounded-lg border border-slate-200">
                      {mainsPractice.modelFramework.coreArguments.map((arg, aIdx) => (
                        <li key={aIdx} className="leading-relaxed">
                          {arg}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {mainsPractice.modelFramework.valueAdditionTip && (
                    <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
                      <span className="font-bold block mb-0.5">Value Addition Secret:</span>
                      <span>{mainsPractice.modelFramework.valueAdditionTip}</span>
                    </div>
                  )}

                  <div>
                    <span className="font-bold text-purple-900 block mb-1">
                      3. High-Scoring Conclusion:
                    </span>
                    <p className="text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200 leading-relaxed">
                      {mainsPractice.modelFramework.conclusion}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
