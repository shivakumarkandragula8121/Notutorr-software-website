import React, { useState, useEffect } from 'react';
import {
  FileText,
  Calculator,
  Brain,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  BarChart2,
  Calendar,
  RotateCcw,
  Check,
  X,
} from 'lucide-react';
import { PYQService, CSATQuestion } from '../../../services/pyqService';
import { adminService } from '../../../services/adminService';

interface CSATDashboardProps {
  selectedYear: number | 'all';
  onYearChange: (year: number | 'all') => void;
  availableYears: (number | 'all')[];
}

export const CSATDashboard: React.FC<CSATDashboardProps> = ({
  selectedYear,
  onYearChange,
  availableYears,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<string>('all');
  const [userAnswers, setUserAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});
  const [adminTick, setAdminTick] = useState(0);

  useEffect(() => {
    const handleUpdate = () => setAdminTick((t) => t + 1);
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    void adminService.syncFromBackend();
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, []);

  const allCSATQuestions = PYQService.getCSATQuestions(selectedYear);
  const csatCount = (topicTitle: string) =>
    allCSATQuestions.filter((q) => q.topic === topicTitle).length;

  const filteredQuestions = allCSATQuestions.filter((q) => {
    if (selectedTopic !== 'all' && q.topic !== selectedTopic) return false;
    return true;
  });

  const handleSelectOption = (qId: string, optKey: 'A' | 'B' | 'C' | 'D') => {
    setUserAnswers((prev) => ({ ...prev, [qId]: optKey }));
  };

  const toggleSolution = (qId: string) => {
    setExpandedSolutions((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  return (
    <div className="space-y-6">
      {/* Top Heading & Year Bar */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#DFE7F3] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EEF5FF] text-[#145BE8] text-[11px] font-bold mb-1">
            <span>UPSC CSE Prelims Paper-II</span>
            <span>•</span>
            <span>Qualifying (33% / 66 Marks)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#111B3A]">
            UPSC CSE Prelims CSAT Previous Year Questions
          </h2>
          <p className="text-xs text-[#68758B] mt-0.5">
            Comprehension passages, logical deduction, data interpretation, and quantitative aptitude modules.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="csat-year-select" className="text-xs font-bold text-[#68758B] flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-[#145BE8]" />
            <span>Cycle:</span>
          </label>
          <select
            id="csat-year-select"
            value={selectedYear}
            onChange={(e) => {
              const val = e.target.value === 'all' ? 'all' : Number(e.target.value);
              onYearChange(val);
            }}
            className="text-xs font-bold bg-[#F7F9FD] border border-[#DFE7F3] text-[#111B3A] rounded-xl px-3 py-1.5 focus:outline-hidden focus:border-[#145BE8] cursor-pointer"
          >
            {availableYears.map((y) => (
              <option key={String(y)} value={y}>
                {y === 'all' ? 'All CSAT Cycles' : `CSAT ${y}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* CSAT Topic Distribution Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          {
            title: 'Reading Comprehension',
            icon: <FileText className="w-4 h-4 text-blue-600" />,
            count: csatCount('Reading Comprehension'),
            bg: 'bg-blue-50/60',
          },
          {
            title: 'Logical Reasoning & Analytical Ability',
            icon: <Brain className="w-4 h-4 text-purple-600" />,
            count: csatCount('Logical Reasoning & Analytical Ability'),
            bg: 'bg-purple-50/60',
          },
          {
            title: 'Quantitative Aptitude & Basic Numeracy',
            icon: <Calculator className="w-4 h-4 text-emerald-600" />,
            count: csatCount('Quantitative Aptitude & Basic Numeracy'),
            bg: 'bg-emerald-50/60',
          },
          {
            title: 'Data Interpretation',
            icon: <BarChart2 className="w-4 h-4 text-amber-600" />,
            count: csatCount('Data Interpretation'),
            bg: 'bg-amber-50/60',
          },
          {
            title: 'Decision Making & Problem Solving',
            icon: <CheckCircle2 className="w-4 h-4 text-teal-600" />,
            count: csatCount('Decision Making & Problem Solving'),
            bg: 'bg-teal-50/60',
          },
        ].map((topic) => {
          const isSelected = selectedTopic === topic.title;

          return (
            <button
              key={topic.title}
              type="button"
              onClick={() => setSelectedTopic(isSelected ? 'all' : topic.title)}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer shadow-2xs hover:shadow-xs flex flex-col justify-between space-y-2 ${
                isSelected
                  ? 'border-[#145BE8] bg-[#EEF5FF] ring-2 ring-[#145BE8]/20'
                  : `border-[#DFE7F3] ${topic.bg} hover:border-[#145BE8]/50`
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="w-7 h-7 rounded-lg bg-white flex items-center justify-center shadow-2xs">
                  {topic.icon}
                </div>
                <span className="text-[10px] font-bold text-[#68758B]">
                  {topic.count} Qs
                </span>
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#111B3A] line-clamp-1">
                  {topic.title}
                </h4>
                <p className="text-[10px] text-[#68758B] mt-0.5">
                  {topic.count} Questions
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* CSAT Questions List */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#DFE7F3] shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-[#F0F4FA] pb-3">
          <div>
            <h3 className="text-base font-black text-[#111B3A]">
              CSAT Practice Questions with Step-by-Step Logic
            </h3>
            <p className="text-xs text-[#68758B] mt-0.5">
              Select an option to test your deduction, or expand the step-by-step breakdown.
            </p>
          </div>

          {selectedTopic !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedTopic('all')}
              className="text-xs font-bold text-[#145BE8] hover:underline cursor-pointer"
            >
              Clear Topic Filter
            </button>
          )}
        </div>

        <div className="space-y-4">
          {filteredQuestions.length === 0 ? (
            <div className="p-8 sm:p-10 rounded-2xl border border-[#DFE7F3] bg-[#F8FAFC] text-center space-y-2">
              <Calculator className="w-8 h-8 text-[#145BE8] mx-auto opacity-80" />
              <h4 className="text-sm font-bold text-[#111B3A]">No CSAT Questions Uploaded Yet</h4>
              <p className="text-xs text-[#68758B] max-w-md mx-auto">
                CSAT questions uploaded from the Admin Panel PYQ Manager will appear here immediately.
              </p>
            </div>
          ) : (
            filteredQuestions.map((q) => {
            const userChoice = userAnswers[q.id];
            const isAnswered = Boolean(userChoice);
            const isExpanded = Boolean(expandedSolutions[q.id]);
            const isCorrect = userChoice === q.correctOption;

            return (
              <div
                key={q.id}
                className="p-5 rounded-2xl border border-[#DFE7F3] bg-white hover:border-[#145BE8]/40 shadow-2xs space-y-4"
              >
                {/* Meta Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-[#EEF5FF] text-[#145BE8] font-black text-xs flex items-center justify-center">
                      Q{q.questionNumber}
                    </span>
                    <span className="text-xs font-bold text-[#111B3A]">
                      UPSC CSAT {q.year}
                    </span>
                    <span className="text-[10px] text-gray-400">• {q.topic}</span>
                  </div>

                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
                    {q.difficulty}
                  </span>
                </div>

                {/* Comprehension Passage if present */}
                {q.passage && (
                  <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-xs text-[#111B3A] italic leading-relaxed">
                    <strong className="not-italic text-[#68758B] block text-[10px] uppercase font-bold mb-1">
                      Read the following passage carefully:
                    </strong>
                    &ldquo;{q.passage}&rdquo;
                  </div>
                )}

                {/* Question Statement */}
                <p className="text-xs sm:text-sm font-semibold text-[#111B3A] leading-relaxed whitespace-pre-line">
                  {q.questionText}
                </p>

                {/* Options A, B, C, D */}
                <div className="space-y-2 pt-1">
                  {q.options.map((opt) => {
                    const isSelected = userChoice === opt.key;
                    const isTheCorrectOption = opt.key === q.correctOption;

                    let optStyle =
                      'border-gray-200 bg-white hover:border-gray-300 hover:bg-[#FAFBFD] text-[#111B3A]';

                    if (isAnswered) {
                      if (isTheCorrectOption) {
                        optStyle =
                          'border-emerald-500 bg-emerald-50 text-emerald-950 font-medium ring-1 ring-emerald-400/40';
                      } else if (isSelected && !isTheCorrectOption) {
                        optStyle =
                          'border-red-400 bg-red-50 text-red-950 ring-1 ring-red-300/40';
                      }
                    }

                    return (
                      <div
                        key={opt.key}
                        onClick={() => handleSelectOption(q.id, opt.key)}
                        className={`p-2.5 rounded-xl border text-xs flex items-start gap-2.5 cursor-pointer transition-all ${optStyle}`}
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
                            <X className="w-3 h-3" /> Incorrect
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Bottom Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-[#68758B]">
                      Correct Answer:
                    </span>
                    <span className="w-5 h-5 rounded-md bg-emerald-600 text-white font-extrabold text-xs flex items-center justify-center">
                      {q.correctOption}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleSolution(q.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EEF5FF] hover:bg-blue-100 text-[#145BE8] text-xs font-bold transition-colors cursor-pointer"
                  >
                    <span>{isExpanded ? 'Hide Step-by-Step Logic' : 'View Step-by-Step Logic'}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {/* Expanded Step-by-Step Logic */}
                {isExpanded && (
                  <div className="p-4 rounded-xl bg-[#F8FAFD] border border-[#DFE7F3] space-y-3 text-xs animate-in fade-in duration-150">
                    <div className="flex items-center gap-1.5 font-bold text-[#145BE8]">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Derivation &amp; Logical Deduction:</span>
                    </div>

                    <div className="space-y-1.5 pl-2">
                      {q.stepByStepSolution.map((step, idx) => (
                        <p key={idx} className="text-[#111B3A] leading-relaxed">
                          {step}
                        </p>
                      ))}
                    </div>

                    {q.tipsAndShortcuts && (
                      <div className="p-2.5 rounded-lg bg-amber-50/80 border border-amber-200 text-amber-900 text-[11px] flex items-start gap-1.5">
                        <span className="font-bold shrink-0">Shortcut Tip:</span>
                        <span>{q.tipsAndShortcuts}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
          )}
        </div>
      </div>
    </div>
  );
};
