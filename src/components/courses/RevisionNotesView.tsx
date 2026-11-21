import React, { useState, useEffect } from 'react';
import {
  FileText,
  Search,
  Bookmark,
  Calendar,
  Users,
  CheckCircle2,
  Table as TableIcon,
  GitBranch,
  Target,
  Sparkles,
  BookOpen,
  Check,
  Scale,
  Printer,
  NotebookPen,
  Copy,
  Download,
  Save,
  PlusCircle,
} from 'lucide-react';
import { CourseRevisionNotes } from '../../types/courses';
import { CourseStorageService } from '../../services/courseStorage';

interface RevisionNotesViewProps {
  notes: CourseRevisionNotes;
  lessonTitle: string;
  lessonId?: string;
}

export const RevisionNotesView: React.FC<RevisionNotesViewProps> = ({
  notes,
  lessonTitle,
  lessonId = notes.lessonId || 'lesson-pol-101',
}) => {
  const [activeMainMode, setActiveMainMode] = useState<'instructor' | 'personal'>('instructor');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSectionTab, setActiveSectionTab] = useState<string>('all');
  const [bookmarkedKeys, setBookmarkedKeys] = useState<Set<string>>(new Set());

  // Personal notes state
  const [personalNoteText, setPersonalNoteText] = useState<string>(() =>
    CourseStorageService.getPersonalNotes(lessonId)
  );
  const [isCopied, setIsCopied] = useState(false);
  const [isNoteSaved, setIsNoteSaved] = useState(false);

  useEffect(() => {
    setPersonalNoteText(CourseStorageService.getPersonalNotes(lessonId));
  }, [lessonId]);

  const handlePersonalNoteChange = (text: string) => {
    setPersonalNoteText(text);
    CourseStorageService.savePersonalNotes(lessonId, text);
    setIsNoteSaved(true);
    const t = setTimeout(() => setIsNoteSaved(false), 1500);
    return () => clearTimeout(t);
  };

  const handleCopyPersonalNotes = () => {
    navigator.clipboard.writeText(personalNoteText);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleExportPersonalNotes = () => {
    const blob = new Blob([personalNoteText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Notutorr_Notes_${lessonId}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleInsertTemplate = (template: string) => {
    const updated = personalNoteText ? `${personalNoteText}\n\n${template}` : template;
    handlePersonalNoteChange(updated);
  };

  const toggleBookmark = (key: string) => {
    setBookmarkedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const sectionsList = [
    { id: 'all', label: 'All 11 Sections' },
    { id: 'summary', label: '1. Quick Summary' },
    { id: 'facts', label: '2. Important Facts' },
    { id: 'definitions', label: '3. Definitions' },
    { id: 'timeline', label: '4. Timeline' },
    { id: 'personalities', label: '5. Personalities' },
    { id: 'comparison', label: '6. Comparison Table' },
    { id: 'mindmap', label: '7. Mind Maps' },
    { id: 'prelims', label: '8. Prelims Yield' },
    { id: 'mains', label: '9. Mains Analytical' },
    { id: 'articles', label: '10. Articles & Cases' },
    { id: 'checklist', label: '11. Last-Minute Checklist' },
  ];

  const matchesSearch = (text: string) => {
    if (!searchQuery.trim()) return true;
    return text.toLowerCase().includes(searchQuery.toLowerCase());
  };

  const handlePrint = () => {
    window.print();
  };

  const wordCount = personalNoteText.trim() ? personalNoteText.trim().split(/\s+/).length : 0;
  const charCount = personalNoteText.length;

  return (
    <div className="bg-white rounded-2xl border border-[#E8EAF0] p-6 lg:p-8 space-y-7 animate-in fade-in duration-200">
      {/* Top Header & Dual Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E8EAF0] pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-purple-50 border border-purple-200/60 text-purple-700 text-[11px] font-semibold tracking-wide uppercase">
              Lesson Knowledge Notes
            </span>
            <span className="text-xs text-[#747B86]">
              {activeMainMode === 'instructor'
                ? '11 Structured High-Yield Revision Modules'
                : 'Personal Aspirant Study Notepad (Auto-saved)'}
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-[#202124] mt-1.5">
            {lessonTitle}
          </h2>
        </div>

        {/* Dual Mode Switcher: Instructor vs Personal */}
        <div className="flex items-center gap-1 bg-[#F8F9FA] p-1 rounded-xl border border-[#E8EAF0] shrink-0 self-start md:self-center">
          <button
            onClick={() => setActiveMainMode('instructor')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeMainMode === 'instructor'
                ? 'bg-white text-[#2563EB] shadow-2xs'
                : 'text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Instructor Notes</span>
          </button>
          <button
            onClick={() => setActiveMainMode('personal')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeMainMode === 'personal'
                ? 'bg-white text-[#2563EB] shadow-2xs'
                : 'text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            <NotebookPen className="w-3.5 h-3.5" />
            <span>Personal Notes</span>
            {isNoteSaved && (
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            )}
          </button>
        </div>
      </div>

      {/* MODE 1: PERSONAL STUDENT NOTES WORKSPACE */}
      {activeMainMode === 'personal' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F8F9FA] p-3 rounded-xl border border-[#E8EAF0]">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#202124]">Personal Notes Editor</span>
              <span className="text-xs text-[#747B86]">•</span>
              <span className="text-xs text-[#747B86] font-mono">
                {wordCount} words ({charCount} chars)
              </span>
              {isNoteSaved && (
                <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                  <Check className="w-3 h-3" /> Auto-saved
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyPersonalNotes}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-[#E8EAF0] text-[#202124] hover:bg-slate-50 transition-colors shadow-2xs"
              >
                {isCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#747B86]" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              <button
                onClick={handleExportPersonalNotes}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#2563EB] text-white hover:bg-blue-700 transition-colors shadow-2xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export (.md)</span>
              </button>
            </div>
          </div>

          {/* Quick Insert Templates */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[11px] font-bold text-[#747B86] uppercase tracking-wider">
              Quick Insert:
            </span>
            <button
              onClick={() => handleInsertTemplate('### 📌 Key Concept / Definition:\n- \n- ')}
              className="px-2.5 py-1 bg-white border border-[#E8EAF0] rounded-lg text-[#5F6368] hover:text-[#2563EB] hover:border-blue-300 font-medium transition-colors"
            >
              + Key Concept
            </button>
            <button
              onClick={() => handleInsertTemplate('### ⚖️ Constitutional Article / Landmark Judgement:\n- **Article / Case:** \n- **Significance:** ')}
              className="px-2.5 py-1 bg-white border border-[#E8EAF0] rounded-lg text-[#5F6368] hover:text-[#2563EB] hover:border-blue-300 font-medium transition-colors"
            >
              + Case Law
            </button>
            <button
              onClick={() => handleInsertTemplate('### ⚠️ Prelims Trap to Remember:\n- ')}
              className="px-2.5 py-1 bg-white border border-[#E8EAF0] rounded-lg text-[#5F6368] hover:text-rose-600 hover:border-rose-300 font-medium transition-colors"
            >
              + Prelims Trap
            </button>
            <button
              onClick={() => handleInsertTemplate('### ✍️ Mains Analytical Dimension:\n- **Pros:** \n- **Challenges:** \n- **Way Forward:** ')}
              className="px-2.5 py-1 bg-white border border-[#E8EAF0] rounded-lg text-[#5F6368] hover:text-emerald-700 hover:border-emerald-300 font-medium transition-colors"
            >
              + Mains Framework
            </button>
          </div>

          <textarea
            rows={14}
            value={personalNoteText}
            onChange={(e) => handlePersonalNoteChange(e.target.value)}
            placeholder="Type your personal reflections, bullet points, revision traps, or mnemonic summaries for this lecture here. All notes are saved automatically to your profile..."
            className="w-full p-4 rounded-xl border border-[#E8EAF0] text-sm text-[#202124] placeholder-[#9AA0A6] focus:outline-none focus:ring-2 focus:ring-[#2563EB] leading-relaxed font-sans bg-white shadow-inner resize-y"
          />
        </div>
      )}

      {/* MODE 2: INSTRUCTOR 11-SECTION HIGH-YIELD NOTES */}
      {activeMainMode === 'instructor' && (
        <div className="space-y-6">
          {/* Search & Print Controls */}
          <div className="flex items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 text-[#747B86] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search across all 11 revision sections..."
                className="w-full text-xs pl-8 pr-3 py-2 bg-[#F8F9FA] border border-[#E8EAF0] rounded-lg text-[#202124] placeholder-[#9AA0A6] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
              />
            </div>
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[#E8EAF0] bg-white text-[#202124] hover:bg-slate-50 transition-colors shadow-2xs shrink-0"
              title="Print Revision Sheet"
            >
              <Printer className="w-3.5 h-3.5 text-[#747B86]" />
              <span className="hidden sm:inline">Print Sheet</span>
            </button>
          </div>

          {/* Horizontal Section Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-[#F0F2F5] text-xs">
            {sectionsList.map((sec) => (
              <button
                key={sec.id}
                onClick={() => setActiveSectionTab(sec.id)}
                className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
                  activeSectionTab === sec.id
                    ? 'bg-[#2563EB] text-white shadow-2xs'
                    : 'bg-[#F8F9FA] text-[#5F6368] hover:bg-slate-200/60 hover:text-[#202124]'
                }`}
              >
                {sec.label}
              </button>
            ))}
          </div>

      {/* 11 STRUCTURED SECTIONS */}
      <div className="space-y-8 select-text">
        {/* SECTION 1: Quick Revision Summary */}
        {(activeSectionTab === 'all' || activeSectionTab === 'summary') &&
          matchesSearch(notes.quickSummary) && (
            <div className="bg-blue-50/40 rounded-xl border border-blue-100 p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#2563EB] uppercase tracking-wide flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  1. Quick Revision Summary
                </span>
                <button
                  onClick={() => toggleBookmark('summary')}
                  className="text-slate-400 hover:text-amber-500"
                >
                  <Bookmark
                    className={`w-4 h-4 ${
                      bookmarkedKeys.has('summary') ? 'fill-amber-500 text-amber-500' : ''
                    }`}
                  />
                </button>
              </div>
              <p className="text-xs md:text-sm text-[#202124] leading-relaxed">
                {notes.quickSummary}
              </p>
            </div>
          )}

        {/* SECTION 2: Important Facts & Data */}
        {(activeSectionTab === 'all' || activeSectionTab === 'facts') && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#202124] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              2. Important Facts & Historical Data
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {notes.importantFacts
                .filter((f) => matchesSearch(f.label + ' ' + f.value))
                .map((fact, idx) => (
                  <div
                    key={idx}
                    className="bg-[#F8F9FA] border border-[#E8EAF0] rounded-xl p-3 space-y-1 hover:border-blue-300 transition-colors"
                  >
                    <div className="text-[10px] uppercase font-bold text-[#747B86] tracking-wide">
                      {fact.label}
                    </div>
                    <div className="text-xs font-semibold text-[#202124] leading-tight">
                      {fact.value}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* SECTION 3: Key Definitions & Concepts */}
        {(activeSectionTab === 'all' || activeSectionTab === 'definitions') && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#202124] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#2563EB]" />
              3. Key Definitions & Concepts
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {notes.keyDefinitions
                .filter((d) => matchesSearch(d.term + ' ' + d.definition))
                .map((def, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-[#E8EAF0] rounded-xl p-4 space-y-1.5 shadow-2xs"
                  >
                    <span className="text-xs font-bold text-[#2563EB] block">
                      {def.term}
                    </span>
                    <p className="text-xs text-[#3C4043] leading-relaxed">
                      {def.definition}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* SECTION 4: Important Dates & Timeline */}
        {(activeSectionTab === 'all' || activeSectionTab === 'timeline') && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#202124] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-600" />
              4. Chronological Timeline & Key Milestones
            </h3>
            <div className="relative border-l-2 border-slate-200 ml-3 pl-4 space-y-4">
              {notes.timelineDates
                .filter((t) => matchesSearch(t.year + ' ' + t.event + ' ' + t.significance))
                .map((item, idx) => (
                  <div key={idx} className="relative group">
                    <span className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-emerald-600 border-2 border-white" />
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                      <span className="text-xs font-bold text-emerald-700 font-mono">
                        {item.year}
                      </span>
                      <span className="text-xs font-semibold text-[#202124]">
                        {item.event}
                      </span>
                    </div>
                    <p className="text-xs text-[#5F6368] mt-0.5 leading-relaxed">
                      {item.significance}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* SECTION 5: Personalities & Thinkers */}
        {(activeSectionTab === 'all' || activeSectionTab === 'personalities') && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#202124] flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600" />
              5. Key Personalities & Thinkers
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {notes.personalities
                .filter((p) => matchesSearch(p.name + ' ' + p.role + ' ' + p.contribution))
                .map((p, idx) => (
                  <div
                    key={idx}
                    className="bg-[#F8F9FA] border border-[#E8EAF0] rounded-xl p-3.5 space-y-1"
                  >
                    <div className="text-xs font-bold text-[#202124]">{p.name}</div>
                    <div className="text-[11px] font-medium text-indigo-600">{p.role}</div>
                    <p className="text-[11px] text-[#5F6368] leading-snug pt-1">
                      {p.contribution}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* SECTION 6: Comparison Tables */}
        {(activeSectionTab === 'all' || activeSectionTab === 'comparison') && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#202124] flex items-center gap-2">
              <TableIcon className="w-4 h-4 text-[#2563EB]" />
              6. Comparison Matrix: {notes.comparisonTable.title}
            </h3>
            <div className="overflow-x-auto rounded-xl border border-[#E8EAF0]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F1F3F5] text-[#202124] font-semibold border-b border-[#E8EAF0]">
                  <tr>
                    <th className="px-4 py-2.5">Feature</th>
                    <th className="px-4 py-2.5">{notes.comparisonTable.col1Header}</th>
                    <th className="px-4 py-2.5">{notes.comparisonTable.col2Header}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EAF0] bg-white">
                  {notes.comparisonTable.rows
                    .filter((r) => matchesSearch(r.feature + ' ' + r.col1Val + ' ' + r.col2Val))
                    .map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3 font-semibold text-[#202124]">{row.feature}</td>
                        <td className="px-4 py-3 text-[#3C4043]">{row.col1Val}</td>
                        <td className="px-4 py-3 text-[#3C4043]">{row.col2Val}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SECTION 7: Mind Maps & Flowcharts */}
        {(activeSectionTab === 'all' || activeSectionTab === 'mindmap') && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#202124] flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-cyan-600" />
              7. Mind Maps & Conceptual Schema
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {notes.mindMapNodes.map((node) => (
                <div
                  key={node.id}
                  className="bg-cyan-50/40 border border-cyan-200/60 rounded-xl p-4 space-y-2.5"
                >
                  <div className="text-xs font-bold text-cyan-900 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-cyan-600" />
                    {node.title}
                  </div>
                  <div className="space-y-1.5 pl-3 border-l-2 border-cyan-300">
                    {node.subitems.map((sub, sIdx) => (
                      <div key={sIdx} className="text-xs text-cyan-950 font-medium">
                        • {sub}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 8: Prelims High-Yield Points */}
        {(activeSectionTab === 'all' || activeSectionTab === 'prelims') && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#202124] flex items-center gap-2">
              <Target className="w-4 h-4 text-rose-600" />
              8. Prelims High-Yield Traps & Direct Exam Pointers
            </h3>
            <div className="space-y-2">
              {notes.prelimsHighYield
                .filter((p) => matchesSearch(p))
                .map((point, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl text-xs text-rose-950 flex items-start gap-2.5 font-medium"
                  >
                    <span className="w-4 h-4 rounded-full bg-rose-200 text-rose-800 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      P
                    </span>
                    <span>{point}</span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* SECTION 9: Mains Analytical Points */}
        {(activeSectionTab === 'all' || activeSectionTab === 'mains') && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#202124] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#2563EB]" />
              9. Mains Analytical Arguments & Critical Perspectives
            </h3>
            <div className="space-y-2.5">
              {notes.mainsAnalyticalPoints
                .filter((p) => matchesSearch(p))
                .map((point, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-slate-50 border border-[#E8EAF0] rounded-xl text-xs text-[#202124] leading-relaxed flex items-start gap-2.5 font-normal"
                  >
                    <span className="w-4 h-4 rounded-full bg-blue-100 text-[#2563EB] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      M
                    </span>
                    <span>{point}</span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* SECTION 10: Key Articles / Case Laws / Formulas */}
        {(activeSectionTab === 'all' || activeSectionTab === 'articles') && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#202124] flex items-center gap-2">
              <Scale className="w-4 h-4 text-amber-600" />
              10. Key Articles, Landmark Judgements & Statues
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {notes.keyArticlesAndCases
                .filter((a) => matchesSearch(a.reference + ' ' + a.summary))
                .map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-amber-50/40 border border-amber-200/60 rounded-xl space-y-1"
                  >
                    <span className="text-xs font-bold text-amber-900 block font-mono">
                      {item.reference}
                    </span>
                    <p className="text-xs text-amber-950 leading-relaxed font-medium">
                      {item.summary}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* SECTION 11: Last-Minute Revision Checklist */}
        {(activeSectionTab === 'all' || activeSectionTab === 'checklist') && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#202124] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              11. Last-Minute 5-Minute Exam Hall Checklist
            </h3>
            <div className="bg-[#F8F9FA] rounded-xl border border-[#E8EAF0] p-4 space-y-2">
              {notes.lastMinuteChecklist
                .filter((c) => matchesSearch(c))
                .map((chk, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-xs text-[#202124]">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{chk}</span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )}
</div>
);
};
