import React, { useState, useEffect } from 'react';
import {
  FileText,
  Calendar,
  Award,
  Sparkles,
  BookOpen,
  ChevronRight,
  ArrowLeft,
  Share2,
  CheckCircle2,
  X,
  Layers,
  FileCheck,
} from 'lucide-react';
import { PYQService, MainsQuestion } from '../../../services/pyqService';
import { adminService } from '../../../services/adminService';

interface MainsDashboardViewProps {
  selectedYear: number | 'all';
  onYearChange: (year: number | 'all') => void;
  availableYears: (number | 'all')[];
}

type MainsPaper =
  | 'All Papers'
  | 'GS Paper I'
  | 'GS Paper II'
  | 'GS Paper III'
  | 'GS Paper IV'
  | 'Essay'
  | 'Languages'
  | 'Optional Subjects';

export const MainsDashboardView: React.FC<MainsDashboardViewProps> = ({
  selectedYear,
  onYearChange,
  availableYears,
}) => {
  const [selectedPaper, setSelectedPaper] = useState<MainsPaper>('All Papers');
  const [activeModelAnswer, setActiveModelAnswer] = useState<MainsQuestion | null>(null);
  const [adminTick, setAdminTick] = useState(0);

  useEffect(() => {
    const handleUpdate = () => setAdminTick((t) => t + 1);
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    void adminService.syncFromBackend();
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, []);

  const allMainsQuestions = PYQService.getMainsQuestions({ year: selectedYear, paper: 'all' });
  const mainsQuestions =
    selectedPaper === 'All Papers'
      ? allMainsQuestions
      : PYQService.getMainsQuestions({ year: selectedYear, paper: selectedPaper });

  const countForPaper = (paperName: string) =>
    allMainsQuestions.filter((q) => q.paper.toLowerCase().includes(paperName.toLowerCase())).length;

  const papersList: { id: MainsPaper; name: string; syllabus: string; count: number }[] = [
    { id: 'GS Paper I', name: 'GS Paper I', syllabus: 'Indian Heritage, History & Geography of the World and Society', count: countForPaper('GS Paper I') },
    { id: 'GS Paper II', name: 'GS Paper II', syllabus: 'Governance, Constitution, Polity, Social Justice and IR', count: countForPaper('GS Paper II') },
    { id: 'GS Paper III', name: 'GS Paper III', syllabus: 'Technology, Economic Development, Biodiversity, Security & DM', count: countForPaper('GS Paper III') },
    { id: 'GS Paper IV', name: 'GS Paper IV', syllabus: 'Ethics, Integrity, Aptitude and Case Studies', count: countForPaper('GS Paper IV') },
    { id: 'Essay', name: 'Essay', syllabus: 'Section A & Section B Philosophical & Governance Themes', count: countForPaper('Essay') },
    { id: 'Languages', name: 'Languages', syllabus: 'Compulsory English & Scheduled Indian Languages', count: countForPaper('Languages') },
    { id: 'Optional Subjects', name: 'Optional Subjects', syllabus: 'Paper I & Paper II Discipline Specific', count: countForPaper('Optional') },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header & Year Selector */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#DFE7F3] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EEF5FF] text-[#145BE8] text-[11px] font-bold mb-1">
            <span>UPSC CSE Mains Question Archive</span>
            <span>•</span>
            <span>1,750 Marks Stage</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#111B3A]">
            UPSC CSE Mains Previous Year Questions
          </h2>
          <p className="text-xs text-[#68758B] mt-0.5">
            Subjective papers with question demand analysis, structured body paragraphs &amp; model solutions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="mains-year-select" className="text-xs font-bold text-[#68758B] flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-[#145BE8]" />
            <span>Select Year:</span>
          </label>
          <select
            id="mains-year-select"
            value={selectedYear}
            onChange={(e) => {
              const val = e.target.value === 'all' ? 'all' : Number(e.target.value);
              onYearChange(val);
            }}
            className="text-xs font-bold bg-[#F7F9FD] border border-[#DFE7F3] text-[#111B3A] rounded-xl px-3 py-1.5 focus:outline-hidden focus:border-[#145BE8] cursor-pointer"
          >
            {availableYears.map((y) => (
              <option key={String(y)} value={y}>
                {y === 'all' ? 'All Mains Cycles' : `UPSC Mains ${y}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 7 Paper Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        {papersList.map((p) => {
          const isSelected = selectedPaper === p.id;

          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedPaper(isSelected ? 'All Papers' : p.id)}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer shadow-2xs hover:shadow-xs flex flex-col justify-between space-y-2 ${
                isSelected
                  ? 'border-[#145BE8] bg-[#EEF5FF] ring-2 ring-[#145BE8]/20'
                  : 'border-[#DFE7F3] bg-white hover:border-[#145BE8]/50 hover:bg-[#FAFBFD]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md ${
                    isSelected
                      ? 'bg-[#145BE8] text-white'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {p.id.replace('Paper ', 'P-')}
                </span>
              </div>
              <div>
                <h4
                  className={`text-xs font-bold truncate ${
                    isSelected ? 'text-[#145BE8]' : 'text-[#111B3A]'
                  }`}
                >
                  {p.name}
                </h4>
                <p className="text-[10px] text-[#68758B] mt-0.5 line-clamp-1">
                  {p.syllabus}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Mains Questions List */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#DFE7F3] shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F0F4FA] pb-3">
          <div>
            <h3 className="text-base font-black text-[#111B3A]">
              Mains Questions Archive ({mainsQuestions.length})
            </h3>
            <p className="text-xs text-[#68758B] mt-0.5">
              Filtered by: <strong>{selectedPaper}</strong> • Year:{' '}
              <strong>{selectedYear === 'all' ? 'All Years' : selectedYear}</strong>
            </p>
          </div>

          {selectedPaper !== 'All Papers' && (
            <button
              type="button"
              onClick={() => setSelectedPaper('All Papers')}
              className="text-xs font-bold text-[#145BE8] hover:underline cursor-pointer"
            >
              View All Papers
            </button>
          )}
        </div>

        <div className="space-y-4">
          {mainsQuestions.length === 0 ? (
            <div className="p-8 sm:p-10 rounded-2xl border border-[#DFE7F3] bg-[#F8FAFC] text-center space-y-2">
              <FileText className="w-8 h-8 text-[#145BE8] mx-auto opacity-80" />
              <h4 className="text-sm font-bold text-[#111B3A]">No Mains Questions Uploaded Yet</h4>
              <p className="text-xs text-[#68758B] max-w-md mx-auto">
                Mains questions uploaded from the Admin Panel PYQ Manager will appear here immediately.
              </p>
            </div>
          ) : (
            mainsQuestions.map((q) => (
            <div
              key={q.id}
              className="p-5 rounded-2xl border border-[#DFE7F3] bg-white hover:border-[#145BE8]/40 shadow-2xs space-y-4"
            >
              {/* Question Meta Tags */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EEF5FF] text-[#145BE8] font-black text-xs flex items-center justify-center">
                    Q{q.questionNumber}
                  </span>
                  <span className="text-xs font-bold text-[#111B3A]">
                    UPSC CSE Mains {q.year}
                  </span>
                  <span className="text-[10px] text-gray-400">• {q.paper}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-[#145BE8]">
                    {q.subject}
                  </span>
                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700">
                    {q.marks} Marks ({q.wordLimit} Words)
                  </span>
                </div>
              </div>

              {/* Question Text */}
              <p className="text-sm sm:text-base font-medium text-[#111B3A] leading-relaxed">
                &ldquo;{q.questionText}&rdquo;
              </p>

              {/* Action Button */}
              <div className="pt-1 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setActiveModelAnswer(q)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#145BE8] hover:bg-[#0F47B8] text-white text-xs font-bold shadow-xs hover:shadow-md transition-all cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>View Model Answer</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
          )}
        </div>
      </div>

      {/* FULL MODEL ANSWER MODAL (With all 10 standard components) */}
      {activeModelAnswer && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Top Bar */}
            <div className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#EEF5FF] text-[#145BE8] flex items-center justify-center font-bold text-xs">
                  {activeModelAnswer.paper.replace('GS Paper ', 'GS-')}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#145BE8]">
                      UPSC Mains {activeModelAnswer.year} • Q{activeModelAnswer.questionNumber}
                    </span>
                    <span className="text-[10px] font-semibold text-gray-400">• {activeModelAnswer.subject}</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-[#111B3A]">
                    Official Model Answer Framework
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-full">
                  {activeModelAnswer.wordCount} Words / {activeModelAnswer.wordLimit} Limit
                </span>
                <button
                  type="button"
                  onClick={() => setActiveModelAnswer(null)}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-6 text-xs sm:text-sm">
              {/* Question Banner */}
              <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#DFE7F3] space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#68758B]">
                  Original UPSC Question Statement
                </span>
                <p className="font-bold text-[#111B3A] text-sm leading-relaxed">
                  &ldquo;{activeModelAnswer.questionText}&rdquo;
                </p>
              </div>

              {/* 1. Demand Analysis */}
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-100 text-xs text-blue-950 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-[#145BE8]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>1. Question Demand &amp; Directive Analysis</span>
                </div>
                <p className="leading-relaxed font-normal">{activeModelAnswer.demandAnalysis}</p>
              </div>

              {/* 2. Introduction */}
              <div className="space-y-1.5">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#145BE8] flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-[#145BE8] text-white text-[10px] flex items-center justify-center font-bold">
                    2
                  </span>
                  <span>Introduction (~35-45 Words)</span>
                </h4>
                <p className="text-gray-800 leading-relaxed pl-5 font-normal">
                  {activeModelAnswer.introduction}
                </p>
              </div>

              {/* 3. Structured Main Body */}
              <div className="space-y-3">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#145BE8] flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-[#145BE8] text-white text-[10px] flex items-center justify-center font-bold">
                    3
                  </span>
                  <span>Structured Main Body Paragraphs</span>
                </h4>

                <div className="space-y-3 pl-5">
                  {activeModelAnswer.mainBody.map((section, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-gray-50/80 border border-gray-200/80 space-y-2">
                      <h5 className="font-bold text-xs text-[#111B3A]">{section.heading}</h5>
                      <ul className="space-y-1.5 pl-4 list-disc text-gray-700 text-xs">
                        {section.points.map((pt, pIdx) => (
                          <li key={pIdx} className="leading-relaxed">
                            {pt}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Facts, Articles & Case Laws */}
              <div className="space-y-1.5">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#145BE8] flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-[#145BE8] text-white text-[10px] flex items-center justify-center font-bold">
                    4
                  </span>
                  <span>Relevant Facts, Constitutional Articles &amp; Precedents</span>
                </h4>
                <div className="pl-5 grid grid-cols-1 gap-1.5">
                  {activeModelAnswer.factsAndArticles.map((fact, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-100 text-xs text-emerald-900 flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{fact}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5. Diagram / Flowchart representation if available */}
              {activeModelAnswer.diagramOrFlowchart && (
                <div className="space-y-1.5">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-[#145BE8] flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full bg-[#145BE8] text-white text-[10px] flex items-center justify-center font-bold">
                      5
                    </span>
                    <span>Conceptual Flowchart / Schematic Representation</span>
                  </h4>
                  <pre className="pl-5 p-3 rounded-xl bg-slate-900 text-emerald-400 font-mono text-[11px] overflow-x-auto leading-relaxed whitespace-pre">
                    {activeModelAnswer.diagramOrFlowchart}
                  </pre>
                </div>
              )}

              {/* 6. Critical Analysis */}
              {activeModelAnswer.criticalAnalysis && (
                <div className="space-y-1.5">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-[#145BE8] flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full bg-[#145BE8] text-white text-[10px] flex items-center justify-center font-bold">
                      6
                    </span>
                    <span>Critical Scrutiny &amp; Counter-perspective</span>
                  </h4>
                  <p className="text-gray-800 leading-relaxed pl-5 font-normal">
                    {activeModelAnswer.criticalAnalysis}
                  </p>
                </div>
              )}

              {/* 7. Way Forward */}
              {activeModelAnswer.wayForward && (
                <div className="space-y-1.5">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-[#145BE8] flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full bg-[#145BE8] text-white text-[10px] flex items-center justify-center font-bold">
                      7
                    </span>
                    <span>Actionable Way Forward</span>
                  </h4>
                  <p className="text-gray-800 leading-relaxed pl-5 font-normal">
                    {activeModelAnswer.wayForward}
                  </p>
                </div>
              )}

              {/* 8. Conclusion */}
              <div className="space-y-1.5">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#145BE8] flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-[#145BE8] text-white text-[10px] flex items-center justify-center font-bold">
                    8
                  </span>
                  <span>Conclusion (~25-35 Words)</span>
                </h4>
                <p className="text-gray-800 leading-relaxed pl-5 font-normal">
                  {activeModelAnswer.conclusion}
                </p>
              </div>

              {/* 9 & 10. Answer Writing Strategy & Word Count */}
              <div className="p-4 rounded-xl bg-purple-50/70 border border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-purple-950">
                <div className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-purple-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">9. Answer-Writing Strategy &amp; Time Management:</span>
                    <span className="text-purple-900">{activeModelAnswer.strategyNotes}</span>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <span className="block text-[10px] uppercase font-bold text-purple-600">10. Exact Word Count</span>
                  <span className="font-black text-sm text-purple-900">{activeModelAnswer.wordCount} Words</span>
                </div>
              </div>
            </div>

            {/* Modal Bottom Close */}
            <div className="p-4 border-t border-gray-100 flex items-center justify-end bg-gray-50 shrink-0">
              <button
                type="button"
                onClick={() => setActiveModelAnswer(null)}
                className="px-5 py-2 rounded-xl bg-[#145BE8] text-white text-xs font-bold hover:bg-[#0F47B8] transition-colors cursor-pointer"
              >
                Close Model Answer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
