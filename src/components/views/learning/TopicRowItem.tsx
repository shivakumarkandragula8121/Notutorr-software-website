import React from 'react';
import {
  Play,
  FileText,
  Zap,
  HelpCircle,
  CheckSquare,
  Lock,
  CheckCircle2,
  X,
  ChevronDown,
} from 'lucide-react';
import { TopicItem } from '../../../types/learningSpace';
import { TopicVideoDrawer } from './TopicVideoDrawer';
import { TopicNotesDocumentDrawer } from './TopicNotesDocumentDrawer';
import { TopicRevisionNotesDrawer } from './TopicRevisionNotesDrawer';
import { TopicPYQsDrawer } from './TopicPYQsDrawer';
import { TopicMCQsDrawer } from './TopicMCQsDrawer';

export type DrawerType = 'video' | 'notes' | 'revision-notes' | 'pyqs' | 'mcqs';

interface TopicRowItemProps {
  topic: TopicItem;
  subjectName: string;
  activeDrawer: DrawerType | null;
  onToggleDrawer: (type: DrawerType) => void;
}

export const TopicRowItem: React.FC<TopicRowItemProps> = ({
  topic,
  subjectName,
  activeDrawer,
  onToggleDrawer,
}) => {
  const serialStr =
    topic.serialNumber < 10 ? `0${topic.serialNumber}` : `${topic.serialNumber}`;

  return (
    <div className="w-full flex flex-col rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-all hover:border-slate-300">
      {/* --- MAIN ROW: SERIAL NUMBER + TOPIC NAME (LEFT) & 5 ICONS (RIGHT) --- */}
      <div className="w-full px-4 sm:px-6 py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        {/* Left Side: Serial Number + Topic Name */}
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 font-mono text-xs sm:text-sm font-bold shadow-2xs ${
              topic.isCompleted
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-slate-100 text-slate-700 border border-slate-200'
            }`}
          >
            {serialStr}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 tracking-tight truncate">
                {topic.title}
              </h3>
              {topic.isCompleted && (
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3" />
                  Completed
                </span>
              )}
            </div>
            {topic.subheading && (
              <p className="text-[11px] text-slate-500 truncate max-w-xl mt-0.5">
                {topic.subheading}
              </p>
            )}
          </div>
        </div>

        {/* Right Side: Exactly 5 Icons in the Same Row */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 self-end sm:self-center">
          {/* 1. Media Play Button */}
          <button
            type="button"
            onClick={() => onToggleDrawer('video')}
            title={
              topic.video.hasAccess
                ? `Watch Video Lecture (${topic.video.duration})`
                : 'Video Access Restricted'
            }
            className={`group flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl border transition-all cursor-pointer relative ${
              activeDrawer === 'video'
                ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-xs ring-2 ring-amber-300'
                : topic.video.hasAccess
                ? 'bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-200 hover:scale-105'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-400 border-slate-200'
            }`}
          >
            <Play className={`w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current ${activeDrawer === 'video' ? 'text-slate-950' : ''}`} />
            {!topic.video.hasAccess && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-slate-700 text-white flex items-center justify-center">
                <Lock className="w-2 h-2" />
              </span>
            )}
          </button>

          {/* 2. Notes Button */}
          <button
            type="button"
            onClick={() => onToggleDrawer('notes')}
            title="Open Comprehensive Notes (Protected Word Doc)"
            className={`group flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl border transition-all cursor-pointer ${
              activeDrawer === 'notes'
                ? 'bg-blue-600 text-white border-blue-700 shadow-xs ring-2 ring-blue-300'
                : 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200 hover:scale-105'
            }`}
          >
            <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          {/* 3. Revision Notes Button */}
          <button
            type="button"
            onClick={() => onToggleDrawer('revision-notes')}
            title="Open Revision Notes Synopsis (PDF Downloadable)"
            className={`group flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl border transition-all cursor-pointer ${
              activeDrawer === 'revision-notes'
                ? 'bg-amber-600 text-white border-amber-700 shadow-xs ring-2 ring-amber-300'
                : 'bg-orange-50 hover:bg-orange-100 text-orange-700 border-orange-200 hover:scale-105'
            }`}
          >
            <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          {/* 4. PYQs Button */}
          <button
            type="button"
            onClick={() => onToggleDrawer('pyqs')}
            title={
              topic.hasPYQs
                ? 'View Previous Years Questions (Prelims & Mains)'
                : 'No PYQs for this topic'
            }
            className={`group flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl border transition-all cursor-pointer relative ${
              activeDrawer === 'pyqs'
                ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs ring-2 ring-indigo-300'
                : topic.hasPYQs
                ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200 hover:scale-105'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-400 border-slate-200'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            {topic.hasPYQs && (
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-indigo-500" />
            )}
          </button>

          {/* 5. MCQs Practice Button */}
          <button
            type="button"
            onClick={() => onToggleDrawer('mcqs')}
            title="Practice MCQs & Test Engine (Prelims & Mains)"
            className={`group flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl border transition-all cursor-pointer ${
              activeDrawer === 'mcqs'
                ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs ring-2 ring-emerald-300'
                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200 hover:scale-105'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>

      {/* --- EXPANDABLE INLINE CONTENT DRAWER DIRECTLY UNDER THIS ROW --- */}
      {activeDrawer && (
        <div className="w-full border-t border-[#E8E5DF] bg-[#FBF9F5] p-3 sm:p-5 rounded-b-2xl relative animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Close Tray Button */}
          <button
            type="button"
            onClick={() => onToggleDrawer(activeDrawer)}
            className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 w-7 h-7 rounded-full bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-800 border border-slate-200 flex items-center justify-center shadow-xs transition-colors cursor-pointer"
            title="Collapse drawer"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          {/* Render Active Feature */}
          {activeDrawer === 'video' && (
            <TopicVideoDrawer topic={topic} subjectName={subjectName} />
          )}

          {activeDrawer === 'notes' && (
            <TopicNotesDocumentDrawer topic={topic} subjectName={subjectName} />
          )}

          {activeDrawer === 'revision-notes' && (
            <TopicRevisionNotesDrawer topic={topic} subjectName={subjectName} />
          )}

          {activeDrawer === 'pyqs' && (
            <TopicPYQsDrawer topic={topic} subjectName={subjectName} />
          )}

          {activeDrawer === 'mcqs' && (
            <TopicMCQsDrawer topic={topic} subjectName={subjectName} />
          )}
        </div>
      )}
    </div>
  );
};
