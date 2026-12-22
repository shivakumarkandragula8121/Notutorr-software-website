import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart3,
  Bookmark,
  CheckCircle2,
  Circle,
  Filter,
  Search,
  BookOpen,
  Award,
  ChevronDown,
  ChevronRight,
  TrendingUp,
  FileCheck,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import {
  DIRECTIVE_WORDS_GUIDE,
  studyPlanStorage,
} from '../../services/studyPlanStorage';
import { adminService } from '../../services/adminService';
import { PyqQuestion } from '../../types/studyPlan';

export const TabPyqAnalysis: React.FC = () => {
  const [selectedStage, setSelectedStage] = useState<'Prelims' | 'Mains'>('Prelims');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyBookmarked, setOnlyBookmarked] = useState<boolean>(false);
  const [expandedDirectiveWord, setExpandedDirectiveWord] = useState<string>('Critically Analyze / Critically Examine');

  const [pyqState, setPyqState] = useState(studyPlanStorage.getPyqState());
  const [adminTick, setAdminTick] = useState(0);

  useEffect(() => {
    const handleUpdate = () => setAdminTick((t) => t + 1);
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    void adminService.syncFromBackend();
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, []);

  const livePyqDatabase: PyqQuestion[] = useMemo(() => {
    const letters: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];
    return adminService.getPYQs().map((p): PyqQuestion => {
      const catLower = String(p.category || p.examType || '').toLowerCase();
      const stage: 'Prelims' | 'Mains' = catLower.includes('prelim') ? 'Prelims' : 'Mains';
      const pLower = String(p.paper || '').toLowerCase();
      let paper: PyqQuestion['paper'] = 'GS-1';
      if (p.prelimsType === 'CSAT' || pLower.includes('csat')) paper = 'CSAT';
      else if (pLower.includes('essay')) paper = 'Essay';
      else if (catLower.includes('optional')) paper = 'Optional';
      else if (pLower.includes('4') || pLower.includes('iv') || pLower.includes('ethics')) paper = 'GS-4';
      else if (pLower.includes('3') || pLower.includes('iii')) paper = 'GS-3';
      else if (pLower.includes('2') || pLower.includes('ii')) paper = 'GS-2';

      const opts = Array.isArray(p.options)
        ? p.options.map((text, idx) => ({ key: letters[idx] || 'A', text: String(text ?? '') }))
        : undefined;
      const officialAnswer =
        p.correctAnswer ||
        (typeof p.correctOptionIndex === 'number' ? letters[p.correctOptionIndex] : undefined);
      const diffLower = String(p.difficulty || '').toLowerCase();
      const difficulty: PyqQuestion['difficulty'] =
        diffLower === 'easy' ? 'Easy' : diffLower === 'hard' ? 'Hard' : 'Moderate';

      return {
        id: p.id,
        year: Number(p.year) || 2026,
        stage,
        paper,
        subject: p.subject || 'General Studies',
        topic: p.topic || p.heading || 'General',
        marks: p.marks,
        questionText: p.questionText,
        options: opts,
        officialAnswer,
        modelAnswerFramework: p.modelAnswerEnglish || p.explanation || p.introduction,
        difficulty,
        syllabusRef: p.topic || p.subject || 'UPSC CSE',
        solved: pyqState.solvedIds.includes(p.id),
        bookmarked: pyqState.bookmarkedIds.includes(p.id),
      };
    });
  }, [adminTick, pyqState.solvedIds, pyqState.bookmarkedIds]);

  const handleToggleSolved = (id: string) => {
    const isSolved = pyqState.solvedIds.includes(id);
    const updated = {
      ...pyqState,
      solvedIds: isSolved
        ? pyqState.solvedIds.filter((x) => x !== id)
        : [...pyqState.solvedIds, id],
    };
    setPyqState(updated);
    studyPlanStorage.savePyqState(updated);
  };

  const handleToggleBookmark = (id: string) => {
    const isBookmarked = pyqState.bookmarkedIds.includes(id);
    const updated = {
      ...pyqState,
      bookmarkedIds: isBookmarked
        ? pyqState.bookmarkedIds.filter((x) => x !== id)
        : [...pyqState.bookmarkedIds, id],
    };
    setPyqState(updated);
    studyPlanStorage.savePyqState(updated);
  };

  const filteredQuestions = livePyqDatabase.filter((q) => {
    if (q.stage !== selectedStage) return false;
    if (selectedYear !== 'all' && q.year.toString() !== selectedYear) return false;
    if (selectedSubject !== 'all' && q.subject !== selectedSubject) return false;
    if (selectedDifficulty !== 'all' && q.difficulty !== selectedDifficulty) return false;
    if (onlyBookmarked && !pyqState.bookmarkedIds.includes(q.id)) return false;

    if (searchQuery.trim()) {
      const qText = searchQuery.toLowerCase();
      const matchText =
        q.questionText.toLowerCase().includes(qText) ||
        q.topic.toLowerCase().includes(qText) ||
        q.subject.toLowerCase().includes(qText) ||
        (q.syllabusRef && q.syllabusRef.toLowerCase().includes(qText));
      if (!matchText) return false;
    }

    return true;
  });

  // 10-Year Subject Weightage Averages (Authentic UPSC CSE Prelims trends)
  const prelimsWeightageTrends = [
    { subject: 'Economy & Development', avgQs: 16, percentage: 16, trend: 'Increasing focus on Monetary policy & Agriculture' },
    { subject: 'Environment & Ecology', avgQs: 15, percentage: 15, trend: 'Species in news, national parks & climate conventions' },
    { subject: 'Indian Polity & Governance', avgQs: 14, percentage: 14, trend: 'Constitutional bodies, writs, parliamentary procedures' },
    { subject: 'Modern & Ancient History', avgQs: 13, percentage: 13, trend: 'Mauryan/Gupta inscriptions, freedom struggle terminology' },
    { subject: 'Geography & Mapping', avgQs: 12, percentage: 12, trend: 'International choke points, river systems, world resources' },
    { subject: 'Science & Technology', avgQs: 11, percentage: 11, trend: 'Space missions (ISRO), AI/Quantum, biotech & vaccines' },
    { subject: 'Current Affairs & Misc', avgQs: 19, percentage: 19, trend: 'International treaties, government schemes, indices' },
  ];

  return (
    <div className="space-y-6 select-none">
      {/* 1. Top Analytical Overview & Stage Switcher */}
      <div className="bg-white rounded-xl border border-[#E8EAF0] p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-xs">
                <BarChart3 className="w-3.5 h-3.5" />
              </span>
              <h3 className="text-sm font-bold text-[#0F172A]">
                10 Years UPSC CSE Question Analytics (2014 – 2024)
              </h3>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              Empirical question breakdown, subject weightages, directive words deconstruction, and authenticated question bank.
            </p>
          </div>

          {/* Prelims vs Mains Stage Switcher */}
          <div className="flex items-center p-1 bg-slate-100 rounded-lg text-xs font-semibold shrink-0">
            <button
              onClick={() => setSelectedStage('Prelims')}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                selectedStage === 'Prelims'
                  ? 'bg-white text-blue-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Prelims Examination
            </button>
            <button
              onClick={() => setSelectedStage('Mains')}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                selectedStage === 'Mains'
                  ? 'bg-white text-purple-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Mains Examination
            </button>
          </div>
        </div>

        {/* Prelims Weightage Bar Breakdown */}
        {selectedStage === 'Prelims' ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Average Annual Prelims Question Distribution</span>
              <span className="text-slate-500 font-mono text-[11px]">Based on 1,000+ Questions (2014 - 2024)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {prelimsWeightageTrends.map((trend, idx) => (
                <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 text-xs">
                  <div className="flex items-center justify-between font-bold text-[#0F172A]">
                    <span className="truncate">{trend.subject}</span>
                    <span className="font-mono text-blue-700 shrink-0">~{trend.avgQs} Qs/yr</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden my-1.5">
                    <div
                      className="h-full bg-blue-600 rounded-full"
                      style={{ width: `${(trend.percentage / 20) * 100}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 leading-tight truncate">
                    {trend.trend}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Mains Directive Words Masterguide */
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Mains Directive Words Masterguide (UPSC Answer Structuring)</span>
              <span className="text-purple-700 font-medium text-[11px]">Examiner Assessment Rubric</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {DIRECTIVE_WORDS_GUIDE.map((guide, idx) => {
                const isExp = expandedDirectiveWord === guide.word;
                return (
                  <div
                    key={idx}
                    className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2 cursor-pointer hover:border-purple-300 transition-colors"
                    onClick={() => setExpandedDirectiveWord(isExp ? '' : guide.word)}
                  >
                    <div className="flex items-center justify-between font-bold text-[#0F172A]">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-purple-600" />
                        <span className="text-purple-900 font-mono text-sm">{guide.word}</span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-normal">
                        {isExp ? 'Click to collapse' : 'Click to read framework'}
                      </span>
                    </div>

                    <p className="text-slate-600 leading-relaxed text-[11px]">{guide.meaning}</p>

                    {isExp && (
                      <div className="mt-2 pt-2 border-t border-slate-200/80 space-y-2 animate-in fade-in duration-150 text-[11px]">
                        <div>
                          <span className="font-bold text-slate-800">Approach: </span>
                          <span className="text-slate-600">{guide.approach}</span>
                        </div>
                        <div className="p-2 bg-white rounded-md border border-slate-200 text-slate-700">
                          <span className="font-bold text-purple-700">Recommended Skeleton: </span>
                          <span>{guide.recommendedStructure}</span>
                        </div>
                        <div className="text-[10px] text-slate-500 italic">
                          Example: “{guide.exampleQuestion}”
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 2. Interactive PYQ Filter & Search Toolbar */}
      <div className="bg-white rounded-xl border border-[#E8EAF0] p-4 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder={`Search ${selectedStage} questions by keyword (e.g. Mandamus, Subsidies, Governor, Ashoka)...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto text-xs shrink-0">
            {/* Year selector */}
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="p-2 bg-white border border-slate-200 rounded-lg text-xs"
            >
              <option value="all">All Years (2014-2024)</option>
              {['2024', '2023', '2022', '2021', '2020'].map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>

            {/* Subject selector */}
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="p-2 bg-white border border-slate-200 rounded-lg text-xs max-w-[150px] truncate"
            >
              <option value="all">All Subjects</option>
              <option value="Indian Polity & Governance">Polity</option>
              <option value="Indian Economy">Economy</option>
              <option value="Environment & Ecology">Environment</option>
              <option value="Ancient History & Culture">History & Culture</option>
              <option value="Geography">Geography</option>
              <option value="CSAT Aptitude">CSAT</option>
              <option value="Ethics, Integrity & Aptitude">Ethics (GS-4)</option>
            </select>

            {/* Bookmarked Filter */}
            <button
              onClick={() => setOnlyBookmarked(!onlyBookmarked)}
              className={`p-2 rounded-lg border text-xs flex items-center gap-1 transition-colors ${
                onlyBookmarked
                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5 text-amber-500" />
              <span>Bookmarked ({pyqState.bookmarkedIds.length})</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
          <span>Showing {filteredQuestions.length} authenticated questions</span>
          <span>{pyqState.solvedIds.length} solved so far</span>
        </div>
      </div>

      {/* 3. Question Bank Cards */}
      <div className="space-y-4">
        {filteredQuestions.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500 bg-white rounded-xl border border-slate-200">
            No questions matching your active filters. Try resetting year or keyword.
          </div>
        ) : (
          filteredQuestions.map((q) => {
            const isSolved = pyqState.solvedIds.includes(q.id);
            const isBookmarked = pyqState.bookmarkedIds.includes(q.id);

            return (
              <div
                key={q.id}
                className={`bg-white rounded-xl border border-[#E8EAF0] p-5 shadow-2xs space-y-4 transition-all hover:border-slate-300 ${
                  isSolved ? 'bg-slate-50/40' : ''
                }`}
              >
                {/* Header row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-blue-50 text-blue-700 border border-blue-200">
                      UPSC CSE {q.year}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700">
                      {q.stage} · {q.paper}
                    </span>
                    <span className="text-xs font-semibold text-slate-700">
                      {q.subject}
                    </span>
                    {q.marks && (
                      <span className="text-[10px] font-mono text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded">
                        {q.marks} Marks
                      </span>
                    )}
                    {q.directiveWord && (
                      <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                        Directive: {q.directiveWord}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleToggleBookmark(q.id)}
                      className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400 hover:text-amber-500 transition-colors"
                      title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Question'}
                    >
                      <Bookmark
                        className={`w-4 h-4 ${
                          isBookmarked ? 'text-amber-500 fill-amber-500' : ''
                        }`}
                      />
                    </button>
                    <button
                      onClick={() => handleToggleSolved(q.id)}
                      className={`p-1.5 rounded-md text-xs font-medium flex items-center gap-1 transition-colors ${
                        isSolved
                          ? 'text-emerald-700 bg-emerald-50'
                          : 'text-slate-500 hover:bg-slate-100'
                      }`}
                      title={isSolved ? 'Mark as Unsolved' : 'Mark as Solved'}
                    >
                      {isSolved ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Question Statement */}
                <div className="text-xs sm:text-sm font-medium text-[#0F172A] whitespace-pre-line leading-relaxed">
                  {q.questionText}
                </div>

                {/* Prelims Options */}
                {q.options && q.options.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                    {q.options.map((opt) => {
                      const isCorrect = isSolved && opt.key === q.officialAnswer;
                      return (
                        <div
                          key={opt.key}
                          className={`p-2.5 rounded-lg border text-xs flex items-center gap-2 ${
                            isCorrect
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold'
                              : 'bg-slate-50/60 border-slate-200 text-slate-700'
                          }`}
                        >
                          <span className="w-5 h-5 rounded-full bg-white border border-slate-300 text-[10px] font-bold flex items-center justify-center shrink-0">
                            ({opt.key})
                          </span>
                          <span>{opt.text}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Solution / Official Key or Model Framework */}
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
                    <span className="flex items-center gap-1 text-blue-700 font-bold">
                      <FileCheck className="w-3.5 h-3.5" />
                      {q.stage === 'Prelims' ? `Official UPSC Answer Key: Option (${q.officialAnswer})` : 'Model Answer Structure & Points'}
                    </span>
                    <span className="text-slate-500 font-normal">
                      Syllabus: {q.syllabusRef}
                    </span>
                  </div>

                  {q.modelAnswerFramework && (
                    <div className="text-slate-700 whitespace-pre-line text-[11px] pt-1 leading-relaxed border-t border-slate-200/80">
                      {q.modelAnswerFramework}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
