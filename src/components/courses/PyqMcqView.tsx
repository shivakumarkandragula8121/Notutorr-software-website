import React, { useState, useEffect } from 'react';
import {
  FileQuestion,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Bookmark,
  Clock,
  Award,
  RotateCcw,
  ChevronRight,
  Filter,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { CourseQuestion } from '../../types/courses';
import { CourseStorageService } from '../../services/courseStorage';

interface PyqMcqViewProps {
  questions: CourseQuestion[];
  lessonTitle: string;
  onOpenAnswerWriting?: (question: CourseQuestion) => void;
}

export const PyqMcqView: React.FC<PyqMcqViewProps> = ({
  questions,
  lessonTitle,
  onOpenAnswerWriting,
}) => {
  const [activeTab, setActiveTab] = useState<'prelims_pyq' | 'mains_pyq' | 'topic_mcq' | 'practice_test'>('prelims_pyq');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [revealedExplanations, setRevealedExplanations] = useState<Record<string, boolean>>({});
  const [userSelectedOptions, setUserSelectedOptions] = useState<Record<string, number>>({});
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(() => {
    const prog = CourseStorageService.getStudentProgress();
    return new Set(prog.bookmarkedQuestionIds || []);
  });

  // Timed Test Mode State
  const [testTimeRemaining, setTestTimeRemaining] = useState<number>(600); // 10 mins
  const [testActive, setTestActive] = useState<boolean>(false);
  const [testSubmitted, setTestSubmitted] = useState<boolean>(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (testActive && !testSubmitted && testTimeRemaining > 0) {
      timer = setInterval(() => {
        setTestTimeRemaining((prev) => {
          if (prev <= 1) {
            setTestSubmitted(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [testActive, testSubmitted, testTimeRemaining]);

  const toggleBookmark = (qId: string) => {
    CourseStorageService.toggleBookmarkQuestion(qId);
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId);
      else next.add(qId);
      return next;
    });
  };

  const handleSelectOption = (questionId: string, optionIdx: number, correctIdx?: number) => {
    setUserSelectedOptions((prev) => ({ ...prev, [questionId]: optionIdx }));
    if (correctIdx !== undefined) {
      CourseStorageService.recordMcqAttempt(questionId, optionIdx, optionIdx === correctIdx);
    }
  };

  // Filtered lists
  const prelimsPyqs = questions.filter((q) => q.type === 'prelims_pyq');
  const mainsPyqs = questions.filter((q) => q.type === 'mains_pyq');
  const topicMcqs = questions.filter((q) => q.type === 'topic_mcq');
  const testQuestions = questions.filter((q) => q.type === 'practice_test' || q.type === 'topic_mcq');

  const filteredPrelims = selectedYear === 'all'
    ? prelimsPyqs
    : prelimsPyqs.filter((q) => q.year?.toString() === selectedYear);

  // Practice test scoring
  const calculateTestScore = () => {
    let correct = 0;
    let wrong = 0;
    testQuestions.forEach((q) => {
      const sel = userSelectedOptions[q.id];
      if (sel !== undefined) {
        if (sel === q.correctOptionIndex) correct++;
        else wrong++;
      }
    });
    const totalAttempted = correct + wrong;
    const score = correct * 2 - wrong * 0.66; // UPSC Prelims Marking Scheme (+2 / -0.66)
    return { correct, wrong, totalAttempted, score: Math.max(0, Number(score.toFixed(2))) };
  };

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E8EAF0] p-6 lg:p-8 space-y-7 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E8EAF0] pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200/60 text-emerald-700 text-[11px] font-semibold tracking-wide uppercase">
              Official Question Bank & Tests
            </span>
            <span className="text-xs text-[#747B86]">Past 10 Years PYQs + Analytical Practice</span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-[#202124] mt-1.5">
            PYQs & MCQs: {lessonTitle}
          </h2>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 bg-[#F8F9FA] p-1 rounded-xl border border-[#E8EAF0]">
          <button
            onClick={() => setActiveTab('prelims_pyq')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'prelims_pyq'
                ? 'bg-white text-[#2563EB] shadow-2xs'
                : 'text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            Prelims PYQs ({prelimsPyqs.length})
          </button>
          <button
            onClick={() => setActiveTab('mains_pyq')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'mains_pyq'
                ? 'bg-white text-[#2563EB] shadow-2xs'
                : 'text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            Mains PYQs ({mainsPyqs.length})
          </button>
          <button
            onClick={() => setActiveTab('topic_mcq')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'topic_mcq'
                ? 'bg-white text-[#2563EB] shadow-2xs'
                : 'text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            Topic MCQs ({topicMcqs.length})
          </button>
          <button
            onClick={() => setActiveTab('practice_test')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 ${
              activeTab === 'practice_test'
                ? 'bg-white text-[#2563EB] shadow-2xs'
                : 'text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            <Clock className="w-3 h-3" />
            Timed Test
          </button>
        </div>
      </div>

      {/* TAB 1: PRELIMS PYQs */}
      {activeTab === 'prelims_pyq' && (
        <div className="space-y-6">
          {/* Year Filter */}
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-[#5F6368] font-medium">
              Showing authentic UPSC Civil Services Examination Prelims questions
            </span>
            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-[#747B86]" />
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="text-xs bg-[#F8F9FA] border border-[#E8EAF0] rounded-lg px-2.5 py-1.5 font-medium text-[#202124]"
              >
                <option value="all">All Years (2012-2024)</option>
                <option value="2021">UPSC CSE 2021</option>
                <option value="2015">UPSC CSE 2015</option>
                <option value="2012">UPSC CSE 2012</option>
              </select>
            </div>
          </div>

          <div className="space-y-6">
            {filteredPrelims.map((q, idx) => {
              const userChoice = userSelectedOptions[q.id];
              const isRevealed = revealedExplanations[q.id];
              const isBookmarked = bookmarkedIds.has(q.id);

              return (
                <div
                  key={q.id}
                  className="bg-[#F8F9FA] rounded-2xl border border-[#E8EAF0] p-6 space-y-4 hover:border-slate-300 transition-colors"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-blue-100 text-[#2563EB] text-[10px] font-bold">
                        UPSC PRELIMS {q.year}
                      </span>
                      <span className="text-xs text-[#747B86] font-medium">
                        Tag: {q.subtopicTag}
                      </span>
                    </div>
                    <button
                      onClick={() => toggleBookmark(q.id)}
                      className="text-slate-400 hover:text-amber-500 transition-colors p-1"
                    >
                      <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-500 text-amber-500' : ''}`} />
                    </button>
                  </div>

                  <p className="text-sm font-semibold text-[#202124] leading-relaxed whitespace-pre-line">
                    Q{idx + 1}. {q.question}
                  </p>

                  {/* 4 Options */}
                  <div className="space-y-2 pt-1">
                    {q.options?.map((opt, optIdx) => {
                      const isSelected = userChoice === optIdx;
                      const isCorrect = q.correctOptionIndex === optIdx;
                      let optionClasses = 'bg-white border-[#E8EAF0] text-[#3C4043] hover:border-blue-300';

                      if (isSelected) {
                        optionClasses = isCorrect
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold'
                          : 'bg-rose-50 border-rose-500 text-rose-950 font-semibold';
                      } else if (isRevealed && isCorrect) {
                        optionClasses = 'bg-emerald-50/70 border-emerald-400 text-emerald-900 font-semibold';
                      }

                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleSelectOption(q.id, optIdx, q.correctOptionIndex)}
                          className={`w-full text-left px-4 py-3 rounded-xl border text-xs flex items-center justify-between gap-3 transition-all ${optionClasses}`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px] font-bold shrink-0">
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span>{opt}</span>
                          </div>
                          {isSelected && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                          {isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Reveal Answer Button */}
                  <div className="pt-2 flex items-center justify-between border-t border-[#E8EAF0]">
                    <button
                      onClick={() =>
                        setRevealedExplanations((prev) => ({
                          ...prev,
                          [q.id]: !prev[q.id],
                        }))
                      }
                      className="text-xs font-bold text-[#2563EB] hover:underline flex items-center gap-1.5"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      {isRevealed ? 'Hide Official Explanation' : 'View Official Key & UPSC Analysis'}
                    </button>
                    {userChoice !== undefined && (
                      <span className="text-xs font-semibold text-[#5F6368]">
                        Selected: Option {String.fromCharCode(65 + userChoice)}
                      </span>
                    )}
                  </div>

                  {/* Explanation Card */}
                  {isRevealed && (
                    <div className="bg-blue-50/60 rounded-xl border border-blue-200/60 p-4 space-y-2 animate-in fade-in duration-150">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#2563EB]">
                        <CheckCircle2 className="w-4 h-4" />
                        Correct Answer: Option {q.correctOptionIndex !== undefined ? String.fromCharCode(65 + q.correctOptionIndex) : 'N/A'}
                      </div>
                      <p className="text-xs text-[#1E293B] leading-relaxed">
                        {q.explanation}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: MAINS PYQs */}
      {activeTab === 'mains_pyq' && (
        <div className="space-y-6">
          {mainsPyqs.map((q) => (
            <div
              key={q.id}
              className="bg-white rounded-2xl border border-[#E8EAF0] p-6 space-y-6 shadow-2xs"
            >
              {/* Question Metadata Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0F2F5] pb-4">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-blue-100 text-[#2563EB] text-[10px] font-bold">
                    UPSC MAINS {q.year} (GS-2)
                  </span>
                  <span className="px-2.5 py-0.5 rounded bg-slate-100 text-[#5F6368] text-[10px] font-bold">
                    {q.marks} Marks • {q.wordLimit} Words
                  </span>
                  <span className="px-2.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold">
                    Directive: {q.directiveWord}
                  </span>
                </div>

                {onOpenAnswerWriting && (
                  <button
                    onClick={() => onOpenAnswerWriting(q)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-blue-700 transition-colors shadow-2xs"
                  >
                    <span>Practice Writing Now</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Main Question Body */}
              <div className="text-base font-bold text-[#202124] leading-relaxed">
                {q.question}
              </div>

              {/* Model Answer Breakdown */}
              {q.modelAnswer && (
                <div className="bg-[#F8F9FA] rounded-xl border border-[#E8EAF0] p-5 space-y-5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#202124] uppercase tracking-wide">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    Model Answer Framework (Ranker\'s Structure)
                  </div>

                  {/* Introduction */}
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-[#2563EB]">1. Introduction (25-30 words)</span>
                    <p className="text-xs text-[#3C4043] leading-relaxed">
                      {q.modelAnswer.introduction}
                    </p>
                  </div>

                  {/* Body Dimensions */}
                  <div className="space-y-3">
                    <span className="text-xs font-bold text-[#2563EB]">2. Body Dimensions (100 words)</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {q.modelAnswer.bodyDimensions.map((dim, idx) => (
                        <div key={idx} className="bg-white border border-[#E8EAF0] rounded-lg p-3 space-y-1.5">
                          <span className="text-xs font-semibold text-[#202124] block">
                            {dim.heading}
                          </span>
                          <ul className="space-y-1">
                            {dim.points.map((pt, pIdx) => (
                              <li key={pIdx} className="text-[11px] text-[#5F6368] flex items-start gap-1.5">
                                <span className="w-1 h-1 rounded-full bg-[#2563EB] mt-1.5 shrink-0" />
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Diagram representation */}
                  {q.modelAnswer.diagramRepresentation && (
                    <div className="p-3 bg-blue-50/60 border border-blue-200/60 rounded-lg text-xs text-[#1E40AF] font-medium">
                      💡 Value Addition: {q.modelAnswer.diagramRepresentation}
                    </div>
                  )}

                  {/* Conclusion */}
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-[#2563EB]">3. Conclusion / Forward Looking (20 words)</span>
                    <p className="text-xs text-[#3C4043] leading-relaxed">
                      {q.modelAnswer.conclusion}
                    </p>
                  </div>

                  {/* Evaluation Criteria */}
                  <div className="pt-3 border-t border-[#E8EAF0] space-y-2">
                    <span className="text-xs font-bold text-[#202124] block">
                      Evaluator\'s Marking Rubric
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.modelAnswer.evaluationRubric.map((rub, rIdx) => (
                        <div key={rIdx} className="bg-white p-2.5 rounded-lg border border-[#E8EAF0] text-xs">
                          <div className="flex items-center justify-between font-semibold text-[#202124]">
                            <span>{rub.criteria}</span>
                            <span className="text-[#2563EB]">{rub.weightage}</span>
                          </div>
                          <p className="text-[11px] text-[#747B86] mt-0.5">{rub.checklist}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: TOPIC MCQs */}
      {activeTab === 'topic_mcq' && (
        <div className="space-y-6">
          <p className="text-xs text-[#5F6368]">
            Instant practice questions targeted specifically on today\'s lecture themes.
          </p>
          <div className="space-y-6">
            {topicMcqs.map((q, idx) => {
              const userChoice = userSelectedOptions[q.id];
              return (
                <div key={q.id} className="bg-[#F8F9FA] rounded-2xl border border-[#E8EAF0] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-700 text-[10px] font-bold">
                      Concept Drill {idx + 1}
                    </span>
                    <span className="text-xs text-[#747B86]">{q.subtopicTag}</span>
                  </div>

                  <p className="text-sm font-semibold text-[#202124] leading-relaxed">
                    {q.question}
                  </p>

                  <div className="space-y-2">
                    {q.options?.map((opt, optIdx) => {
                      const isSelected = userChoice === optIdx;
                      const isCorrect = q.correctOptionIndex === optIdx;
                      let cls = 'bg-white border-[#E8EAF0] text-[#3C4043] hover:border-purple-300';
                      if (isSelected) {
                        cls = isCorrect
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold'
                          : 'bg-rose-50 border-rose-500 text-rose-950 font-semibold';
                      }

                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleSelectOption(q.id, optIdx, q.correctOptionIndex)}
                          className={`w-full text-left px-4 py-3 rounded-xl border text-xs flex items-center justify-between gap-3 transition-all ${cls}`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px] font-bold shrink-0">
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span>{opt}</span>
                          </div>
                          {isSelected && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                          {isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-600" />}
                        </button>
                      );
                    })}
                  </div>

                  {userChoice !== undefined && (
                    <div className="bg-white rounded-xl border border-[#E8EAF0] p-4 text-xs space-y-1">
                      <span className="font-bold text-[#202124] block">Conceptual Analysis:</span>
                      <p className="text-[#3C4043] leading-relaxed">{q.explanation}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: PRACTICE TEST (TIMED MODE) */}
      {activeTab === 'practice_test' && (
        <div className="space-y-6">
          {!testActive && !testSubmitted ? (
            <div className="bg-[#F8F9FA] rounded-2xl border border-[#E8EAF0] p-8 text-center space-y-4 max-w-xl mx-auto">
              <Clock className="w-10 h-10 text-[#2563EB] mx-auto" />
              <div>
                <h3 className="text-lg font-bold text-[#202124]">
                  Timed Mini-Mock Test
                </h3>
                <p className="text-xs text-[#5F6368] mt-1">
                  10 Questions • 10 Minutes • UPSC Negative Marking (+2 / -0.66)
                </p>
              </div>
              <button
                onClick={() => {
                  setTestActive(true);
                  setTestTimeRemaining(600);
                  setUserSelectedOptions({});
                }}
                className="px-6 py-2.5 bg-[#2563EB] text-white text-xs font-bold rounded-xl shadow-xs hover:bg-blue-700 transition-colors"
              >
                Start Timed Test Now
              </button>
            </div>
          ) : testSubmitted ? (
            <div className="bg-[#F8F9FA] rounded-2xl border border-[#E8EAF0] p-8 max-w-xl mx-auto text-center space-y-5 animate-in fade-in duration-200">
              <Award className="w-12 h-12 text-emerald-600 mx-auto" />
              <div>
                <h3 className="text-xl font-bold text-[#202124]">Test Completed!</h3>
                <p className="text-xs text-[#5F6368] mt-1">Here is your performance diagnostic summary</p>
              </div>

              {(() => {
                const res = calculateTestScore();
                return (
                  <div className="grid grid-cols-3 gap-3 bg-white p-4 rounded-xl border border-[#E8EAF0]">
                    <div>
                      <span className="text-[10px] text-[#747B86] uppercase font-bold">Total Score</span>
                      <div className="text-xl font-extrabold text-[#2563EB]">{res.score} / 20</div>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#747B86] uppercase font-bold">Correct</span>
                      <div className="text-xl font-extrabold text-emerald-600">{res.correct}</div>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#747B86] uppercase font-bold">Incorrect</span>
                      <div className="text-xl font-extrabold text-rose-600">{res.wrong}</div>
                    </div>
                  </div>
                );
              })()}

              <button
                onClick={() => {
                  setTestActive(false);
                  setTestSubmitted(false);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#E8EAF0] rounded-lg text-xs font-semibold text-[#202124] hover:bg-slate-50 shadow-2xs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake Test</span>
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Sticky Top Timer Bar */}
              <div className="bg-[#202124] text-white px-5 py-3 rounded-xl flex items-center justify-between sticky top-4 z-20 shadow-md">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>Time Remaining:</span>
                  <span className="font-mono text-amber-400 font-bold">{formatSeconds(testTimeRemaining)}</span>
                </div>
                <button
                  onClick={() => setTestSubmitted(true)}
                  className="px-4 py-1.5 bg-[#2563EB] text-white text-xs font-bold rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Submit Test
                </button>
              </div>

              {/* Questions */}
              <div className="space-y-6">
                {testQuestions.map((q, qIdx) => (
                  <div key={q.id} className="bg-white border border-[#E8EAF0] rounded-xl p-5 space-y-3">
                    <span className="text-xs font-bold text-[#2563EB]">Question {qIdx + 1}</span>
                    <p className="text-sm font-semibold text-[#202124]">{q.question}</p>
                    <div className="space-y-2">
                      {q.options?.map((opt, oIdx) => (
                        <button
                          key={oIdx}
                          onClick={() => handleSelectOption(q.id, oIdx)}
                          className={`w-full text-left px-4 py-2.5 rounded-lg border text-xs flex items-center gap-3 transition-colors ${
                            userSelectedOptions[q.id] === oIdx
                              ? 'bg-blue-50 border-[#2563EB] text-[#2563EB] font-semibold'
                              : 'bg-white border-[#E8EAF0] text-[#3C4043] hover:bg-slate-50'
                          }`}
                        >
                          <span className="w-4 h-4 rounded-full border border-current flex items-center justify-center text-[10px] font-bold">
                            {String.fromCharCode(65 + oIdx)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
