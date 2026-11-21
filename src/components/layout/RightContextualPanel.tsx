import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  Circle,
  Calendar,
  Sparkles,
  FileText,
  Send,
  Flame,
  ArrowRight,
} from 'lucide-react';
import { mockUpcomingEvents } from '../../data/mockData';
import { TodayTask, NavigationModuleId } from '../../types';

interface RightContextualPanelProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: TodayTask[];
  onToggleTask: (taskId: string) => void;
  onNavigateToModule: (moduleId: NavigationModuleId) => void;
}

export const RightContextualPanel: React.FC<RightContextualPanelProps> = ({
  isOpen,
  onClose,
  tasks,
  onToggleTask,
  onNavigateToModule,
}) => {
  const [activeTab, setActiveTab] = useState<'tasks' | 'scratchpad' | 'events' | 'ai'>('tasks');
  const [scratchpadText, setScratchpadText] = useState(() => {
    return localStorage.getItem('notutorr_scratchpad') || 
      '• Revise Article 32 vs 226 for Mains GS-2\n• Complete 20 CSAT permutation questions\n• Check PIB summary on critical minerals policy';
  });
  const [quickQuestion, setQuickQuestion] = useState('');
  const [aiAnswers, setAiAnswers] = useState<Array<{ q: string; a: string }>>([
    {
      q: 'What is the doctrine of pith and substance?',
      a: 'A constitutional doctrine stating that if a law substantially falls within a legislature’s jurisdiction, incidental encroachment into another list does not invalidate it (Prafulla Kumar Mukherjee case).',
    },
  ]);

  useEffect(() => {
    localStorage.setItem('notutorr_scratchpad', scratchpadText);
  }, [scratchpadText]);

  if (!isOpen) return null;

  const completedCount = tasks.filter((t) => t.completed).length;

  const handleQuickAiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickQuestion.trim()) return;
    const newQ = quickQuestion.trim();
    setQuickQuestion('');
    setAiAnswers((prev) => [
      ...prev,
      {
        q: newQ,
        a: `Key UPSC Analysis for "${newQ}": When writing GS answers on this topic, ensure you structure with 1) Constitutional or statutory basis, 2) Relevant Supreme Court rulings or government committee reports (e.g. 2nd ARC / Sarkaria), 3) Current challenges, and 4) Forward-looking Way Forward.`,
      },
    ]);
  };

  return (
    <aside
      className="w-[300px] xl:w-[320px] h-[calc(100vh-3.5rem)] border-l border-[#E8EAF0] bg-[#FFFFFF] flex flex-col shrink-0 select-none sticky top-14 z-10 animate-in slide-in-from-right-4 duration-200"
      aria-label="Contextual Assistant Panel"
    >
      {/* Header */}
      <div className="p-3 border-b border-[#E8EAF0] flex items-center justify-between">
        <div className="flex items-center gap-1 p-0.5 bg-[#F7F8FA] rounded-md border border-[#E8EAF0] text-xs">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`px-2 py-1 rounded font-medium transition-colors ${
              activeTab === 'tasks' ? 'bg-white text-[#202124] shadow-xs' : 'text-[#747B86] hover:text-[#202124]'
            }`}
          >
            Tasks
          </button>
          <button
            onClick={() => setActiveTab('scratchpad')}
            className={`px-2 py-1 rounded font-medium transition-colors ${
              activeTab === 'scratchpad' ? 'bg-white text-[#202124] shadow-xs' : 'text-[#747B86] hover:text-[#202124]'
            }`}
          >
            Notes
          </button>
          <button
            onClick={() => setActiveTab('events')}
            className={`px-2 py-1 rounded font-medium transition-colors ${
              activeTab === 'events' ? 'bg-white text-[#202124] shadow-xs' : 'text-[#747B86] hover:text-[#202124]'
            }`}
          >
            Events
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={`px-2 py-1 rounded font-medium transition-colors ${
              activeTab === 'ai' ? 'bg-white text-[#2563EB] shadow-xs' : 'text-[#747B86] hover:text-[#202124]'
            }`}
          >
            AI Ask
          </button>
        </div>

        <button
          onClick={onClose}
          className="p-1 rounded text-[#747B86] hover:text-[#202124] hover:bg-[#F7F8FA] transition-colors"
          title="Close panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-3 text-sm">
        {/* TAB: TASKS */}
        {activeTab === 'tasks' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-[#747B86]">
              <span>Today&apos;s Targets</span>
              <span className="font-semibold text-[#202124] tabular-nums">
                {completedCount} / {tasks.length} Completed
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1.5 bg-[#F7F8FA] rounded-full overflow-hidden border border-[#E8EAF0]">
              <div
                className="h-full bg-[#2563EB] transition-all duration-300"
                style={{ width: `${(completedCount / tasks.length) * 100}%` }}
              />
            </div>

            <div className="space-y-2 mt-3">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => onToggleTask(task.id)}
                  className={`p-2.5 rounded-lg border transition-all cursor-pointer ${
                    task.completed
                      ? 'bg-[#F7F8FA] border-[#E8EAF0] opacity-75'
                      : 'bg-white border-[#E8EAF0] hover:border-blue-300 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <button
                      className="mt-0.5 text-blue-600 shrink-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleTask(task.id);
                      }}
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Circle className="w-4 h-4 text-[#A0A6B2] hover:text-[#2563EB]" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-xs font-medium leading-snug ${
                          task.completed ? 'line-through text-[#747B86]' : 'text-[#202124]'
                        }`}
                      >
                        {task.topic}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-[#747B86]">
                        <span>{task.paper}</span>
                        <span>·</span>
                        <span>{task.timeSlot}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => onNavigateToModule('study-plan')}
              className="w-full mt-2 py-1.5 text-xs font-medium text-[#2563EB] hover:bg-blue-50 rounded-md border border-blue-100 flex items-center justify-center gap-1.5 transition-colors"
            >
              Open Full Study Timetable
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* TAB: SCRATCHPAD */}
        {activeTab === 'scratchpad' && (
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between text-xs text-[#747B86] mb-2">
              <span className="flex items-center gap-1.5 font-medium text-[#202124]">
                <FileText className="w-3.5 h-3.5 text-[#2563EB]" />
                Quick Notion Scratchpad
              </span>
              <span className="text-[10px] text-emerald-600">Auto-saved</span>
            </div>
            <textarea
              value={scratchpadText}
              onChange={(e) => setScratchpadText(e.target.value)}
              placeholder="Jot down quick thoughts, formulas, article links, or questions during your study session..."
              className="w-full flex-1 p-2.5 text-xs text-[#202124] bg-[#F7F8FA] border border-[#E8EAF0] rounded-lg focus:outline-none focus:border-[#2563EB] focus:bg-white resize-none font-sans leading-relaxed transition-colors min-h-[300px]"
            />
            <p className="text-[10px] text-[#747B86] mt-2">
              Syncs seamlessly with your primary Notebook module.
            </p>
          </div>
        )}

        {/* TAB: EVENTS */}
        {activeTab === 'events' && (
          <div className="space-y-3">
            <div className="text-xs font-medium text-[#202124] flex items-center gap-1.5 mb-2">
              <Calendar className="w-3.5 h-3.5 text-[#2563EB]" />
              Upcoming Test & Mentorship
            </div>
            <div className="space-y-2.5">
              {mockUpcomingEvents.map((evt) => (
                <div key={evt.id} className="p-2.5 rounded-lg border border-[#E8EAF0] bg-white">
                  <div className="text-[11px] font-semibold text-[#2563EB] uppercase tracking-wider">
                    {evt.type}
                  </div>
                  <div className="text-xs font-semibold text-[#202124] mt-0.5 leading-snug">
                    {evt.title}
                  </div>
                  <div className="text-[11px] text-[#747B86] mt-1">
                    {evt.date} · {evt.time}
                  </div>
                  <div className="text-[10px] text-[#A0A6B2] mt-0.5">{evt.instructor}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: AI QUICK ASK */}
        {activeTab === 'ai' && (
          <div className="flex flex-col h-full space-y-3">
            <div className="text-xs font-medium text-[#202124] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
              UPSC AI Study Assistant
            </div>
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 max-h-[340px]">
              {aiAnswers.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="p-2 rounded-lg bg-[#F7F8FA] border border-[#E8EAF0] text-xs font-medium text-[#202124]">
                    {item.q}
                  </div>
                  <div className="p-2.5 rounded-lg bg-blue-50/50 border border-blue-100 text-xs text-[#202124] leading-relaxed">
                    {item.a}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleQuickAiSubmit} className="mt-auto pt-2">
              <div className="relative">
                <input
                  type="text"
                  value={quickQuestion}
                  onChange={(e) => setQuickQuestion(e.target.value)}
                  placeholder="Ask any UPSC concept, article or term..."
                  className="w-full text-xs pr-8 pl-2.5 py-2 border border-[#E8EAF0] rounded-lg focus:outline-none focus:border-[#2563EB] bg-[#F7F8FA]"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 text-[#2563EB] hover:bg-blue-50 rounded"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Footer Streak indicator */}
      <div className="p-2.5 border-t border-[#E8EAF0] bg-[#F7F8FA] flex items-center justify-between text-xs text-[#747B86]">
        <div className="flex items-center gap-1.5">
          <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
          <span className="font-semibold text-[#202124]">28 Day Streak</span>
        </div>
        <span>Target: CSE 2027</span>
      </div>
    </aside>
  );
};
