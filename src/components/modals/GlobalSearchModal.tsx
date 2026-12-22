import React, { useState, useEffect } from 'react';
import {
  Search,
  BookOpen,
  CalendarCheck2,
  FileQuestion,
  GraduationCap,
  Sparkles,
  ArrowRight,
  X,
} from 'lucide-react';
import { NavigationModuleId } from '../../types';
import { mockNotebookEntries, mockCourses, initialTasks } from '../../data/mockData';
import { adminService } from '../../services/adminService';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectResult: (moduleId: NavigationModuleId, detail?: string) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectResult,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Trigger open
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const trimmed = query.trim().toLowerCase();

  const matchingNotes = mockNotebookEntries.filter(
    (n) =>
      n.title.toLowerCase().includes(trimmed) ||
      n.tags.some((t) => t.toLowerCase().includes(trimmed)) ||
      n.folder.toLowerCase().includes(trimmed)
  );

  const matchingCourses = mockCourses.filter(
    (c) =>
      c.title.toLowerCase().includes(trimmed) ||
      c.category.toLowerCase().includes(trimmed) ||
      c.instructor.toLowerCase().includes(trimmed)
  );

  const matchingPYQs = adminService.getPYQs().filter(
    (p) =>
      p.subject.toLowerCase().includes(trimmed) ||
      p.topic.toLowerCase().includes(trimmed) ||
      p.questionText.toLowerCase().includes(trimmed)
  );

  const matchingTasks = initialTasks.filter(
    (t) =>
      t.subject.toLowerCase().includes(trimmed) ||
      t.topic.toLowerCase().includes(trimmed)
  );

  const totalResults =
    matchingNotes.length +
    matchingCourses.length +
    matchingPYQs.length +
    matchingTasks.length;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-24 px-4 animate-in fade-in duration-150">
      <div
        className="w-full max-w-2xl bg-[#172235] rounded-[16px] border border-[#293A52] shadow-2xl overflow-hidden flex flex-col max-h-[80vh] text-[#F4F7FC]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="p-3.5 border-b border-[#293A52] bg-[#141B26] flex items-center gap-3">
          <Search className="w-5 h-5 text-[#3294FF] shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search all notes, syllabus topics, courses, PYQs, tests..."
            className="flex-1 text-sm bg-transparent border-none focus:outline-none text-[#F4F7FC] placeholder:text-[#778397]"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded text-[#778397] hover:text-[#F4F7FC]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="px-2 py-0.5 text-[10px] font-mono text-[#778397] bg-[#172235] border border-[#293A52] rounded-[6px]">
            ESC
          </kbd>
        </div>

        {/* Results Stream */}
        <div className="flex-1 overflow-y-auto p-3 divide-y divide-[#293A52] bg-[#172235]">
          {trimmed === '' ? (
            <div className="space-y-4 py-2">
              <div className="text-xs font-semibold text-[#A6B1C2] uppercase tracking-wider px-2">
                Quick Navigation
              </div>
              <div className="grid grid-cols-2 gap-2 px-1">
                <button
                  onClick={() => {
                    onSelectResult('notebook');
                    onClose();
                  }}
                  className="flex items-center gap-2.5 p-2.5 rounded-[10px] border border-[#293A52] hover:border-[#3294FF] hover:bg-[#1B293D] bg-[#141B26] text-left transition-colors"
                >
                  <BookOpen className="w-4 h-4 text-[#3294FF]" />
                  <div>
                    <div className="text-xs font-semibold text-[#F4F7FC]">Notebook Workspace</div>
                    <div className="text-[11px] text-[#A6B1C2]">Notutorr blocks & Word docs</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    onSelectResult('study-plan');
                    onClose();
                  }}
                  className="flex items-center gap-2.5 p-2.5 rounded-[10px] border border-[#293A52] hover:border-[#3294FF] hover:bg-[#1B293D] bg-[#141B26] text-left transition-colors"
                >
                  <CalendarCheck2 className="w-4 h-4 text-[#3294FF]" />
                  <div>
                    <div className="text-xs font-semibold text-[#F4F7FC]">Study Timetable</div>
                    <div className="text-[11px] text-[#A6B1C2]">Daily targets & revision planner</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    onSelectResult('pyqs');
                    onClose();
                  }}
                  className="flex items-center gap-2.5 p-2.5 rounded-[10px] border border-[#293A52] hover:border-[#3294FF] hover:bg-[#1B293D] bg-[#141B26] text-left transition-colors"
                >
                  <FileQuestion className="w-4 h-4 text-[#3294FF]" />
                  <div>
                    <div className="text-xs font-semibold text-[#F4F7FC]">PYQ Bank</div>
                    <div className="text-[11px] text-[#A6B1C2]">Filter by year & GS paper</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    onSelectResult('ask-ai-tutor');
                    onClose();
                  }}
                  className="flex items-center gap-2.5 p-2.5 rounded-[10px] border border-[#293A52] hover:border-[#3294FF] hover:bg-[#1B293D] bg-[#141B26] text-left transition-colors"
                >
                  <Sparkles className="w-4 h-4 text-[#3294FF]" />
                  <div>
                    <div className="text-xs font-semibold text-[#F4F7FC]">Notutorr Mentor 24/7</div>
                    <div className="text-[11px] text-[#A6B1C2]">Your UPSC preparation assistant</div>
                  </div>
                </button>
              </div>
            </div>
          ) : totalResults === 0 ? (
            <div className="py-12 text-center text-sm text-[#A6B1C2]">
              No matches found for &quot;<span className="font-semibold text-[#F4F7FC]">{query}</span>&quot;.
              <div className="text-xs mt-1 text-[#778397]">
                Try searching for &quot;Polity&quot;, &quot;Article 21&quot;, &quot;Geography&quot;, or &quot;Ethics&quot;.
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-2">
              {/* Notes Results */}
              {matchingNotes.length > 0 && (
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[#778397] uppercase tracking-wider px-2 py-1">
                    Notebook Documents ({matchingNotes.length})
                  </div>
                  {matchingNotes.map((note) => (
                    <button
                      key={note.id}
                      onClick={() => {
                        onSelectResult('notebook', note.id);
                        onClose();
                      }}
                      className="w-full text-left p-2 rounded-[8px] hover:bg-[#1B293D] flex items-center justify-between group transition-colors"
                    >
                      <div className="flex items-start gap-2.5">
                        <BookOpen className="w-4 h-4 text-[#3294FF] mt-0.5 shrink-0" />
                        <div>
                          <div className="text-xs font-semibold text-[#F4F7FC] group-hover:text-[#3294FF]">
                            {note.title}
                          </div>
                          <div className="text-[11px] text-[#A6B1C2] line-clamp-1">
                            {note.folder} · {note.tags.join(', ')}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#778397] group-hover:text-[#3294FF] shrink-0" />
                    </button>
                  ))}
                </div>
              )}

              {/* Courses Results */}
              {matchingCourses.length > 0 && (
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[#778397] uppercase tracking-wider px-2 py-1">
                    Courses ({matchingCourses.length})
                  </div>
                  {matchingCourses.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        onSelectResult('notutorr-courses', c.id);
                        onClose();
                      }}
                      className="w-full text-left p-2 rounded-[8px] hover:bg-[#1B293D] flex items-center justify-between group transition-colors"
                    >
                      <div className="flex items-start gap-2.5">
                        <GraduationCap className="w-4 h-4 text-[#3294FF] mt-0.5 shrink-0" />
                        <div>
                          <div className="text-xs font-semibold text-[#F4F7FC] group-hover:text-[#3294FF]">
                            {c.title}
                          </div>
                          <div className="text-[11px] text-[#A6B1C2]">
                            {c.category} · {c.instructor}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#778397] group-hover:text-[#3294FF] shrink-0" />
                    </button>
                  ))}
                </div>
              )}

              {/* PYQ Results */}
              {matchingPYQs.length > 0 && (
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[#747B86] uppercase tracking-wider px-2 py-1">
                    Previous Year Questions ({matchingPYQs.length})
                  </div>
                  {matchingPYQs.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        onSelectResult('pyqs', p.id);
                        onClose();
                      }}
                      className="w-full text-left p-2 rounded-lg hover:bg-[#F7F8FA] flex items-center justify-between group transition-colors"
                    >
                      <div className="flex items-start gap-2.5">
                        <FileQuestion className="w-4 h-4 text-[#2563EB] mt-0.5 shrink-0" />
                        <div>
                          <div className="text-xs font-semibold text-[#F4F7FC] group-hover:text-[#3294FF]">
                            {p.category || p.examType} {p.year} · {p.subject}
                          </div>
                          <div className="text-[11px] text-[#A6B1C2] line-clamp-1">
                            {p.questionText}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#A0A6B2] group-hover:text-[#2563EB] shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-2.5 bg-[#F7F8FA] border-t border-[#E8EAF0] flex items-center justify-between text-[11px] text-[#747B86]">
          <span>Notutorr Global Search</span>
          <div className="flex items-center gap-3">
            <span>Use ↑↓ to navigate</span>
            <span>↵ to select</span>
            <span>ESC to close</span>
          </div>
        </div>
      </div>
    </div>
  );
};
