import React, { useState } from 'react';
import {
  X,
  RotateCcw,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Calendar,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { NotebookPage, RevisionStatus } from '../../../types/notebook';

interface RevisionCentreModalProps {
  isOpen: boolean;
  onClose: () => void;
  pages: NotebookPage[];
  onSelectPage: (pageId: string) => void;
  onUpdateRevisionStatus: (pageId: string, status: RevisionStatus) => void;
}

export const RevisionCentreModal: React.FC<RevisionCentreModalProps> = ({
  isOpen,
  onClose,
  pages,
  onSelectPage,
  onUpdateRevisionStatus,
}) => {
  const [filterStatus, setFilterStatus] = useState<RevisionStatus | 'all'>('all');

  if (!isOpen) return null;

  const activePages = pages.filter((p) => !p.isTrash);
  const completedCount = activePages.filter((p) => p.revisionStatus === 'mastered').length;
  const inProgressCount = activePages.filter((p) => p.revisionStatus === 'in_progress').length;
  const pendingCount = activePages.filter(
    (p) => !p.revisionStatus || p.revisionStatus === 'not_started' || p.revisionStatus === 'due_for_revision'
  ).length;

  const total = activePages.length;
  const progressPct = total > 0 ? Math.round((completedCount / total) * 100) : 72;

  const filteredPages = activePages.filter((p) => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'not_started') {
      return !p.revisionStatus || p.revisionStatus === 'not_started' || p.revisionStatus === 'due_for_revision';
    }
    return p.revisionStatus === filterStatus;
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-[#E8EDF3] w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E8EDF3] flex items-center justify-between bg-[#FAFBFD]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <RotateCcw className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md uppercase tracking-wider">
                  UPSC CSE 2027
                </span>
                <span className="text-xs text-[#64748B]">• Spaced Repetition</span>
              </div>
              <h2 className="text-base font-bold text-[#172033] mt-0.5">Revision Centre</h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stats Summary Bar */}
        <div className="p-5 border-b border-[#E8EDF3] bg-[#FAFBFD] grid grid-cols-1 sm:grid-cols-4 gap-4 items-center">
          {/* Progress circle stat */}
          <div className="flex items-center gap-3 sm:border-r sm:border-[#E8EDF3] pr-4">
            <div className="relative w-12 h-12 flex items-center justify-center">
              <svg className="w-12 h-12 -rotate-90">
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke="#E8EDF3"
                  strokeWidth="4"
                  fill="transparent"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke="#10B981"
                  strokeWidth="4"
                  strokeDasharray="125.6"
                  strokeDashoffset={125.6 - (125.6 * progressPct) / 100}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-700"
                />
              </svg>
              <span className="absolute text-[11px] font-bold text-[#172033]">
                {progressPct}%
              </span>
            </div>
            <div>
              <div className="text-xs font-bold text-[#172033]">Revision Rate</div>
              <div className="text-[11px] text-[#64748B]">{completedCount} of {total} notes</div>
            </div>
          </div>

          {/* Completed */}
          <div className="p-2.5 rounded-xl bg-white border border-[#E8EDF3]">
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold mb-0.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Completed</span>
            </div>
            <div className="text-lg font-bold text-[#172033]">{completedCount}</div>
            <span className="text-[10px] text-[#64748B]">Mastered notes</span>
          </div>

          {/* In Progress */}
          <div className="p-2.5 rounded-xl bg-white border border-[#E8EDF3]">
            <div className="flex items-center gap-1.5 text-xs text-blue-700 font-semibold mb-0.5">
              <Clock className="w-3.5 h-3.5" />
              <span>In Progress</span>
            </div>
            <div className="text-lg font-bold text-[#172033]">{inProgressCount}</div>
            <span className="text-[10px] text-[#64748B]">Active revisions</span>
          </div>

          {/* Pending */}
          <div className="p-2.5 rounded-xl bg-white border border-[#E8EDF3]">
            <div className="flex items-center gap-1.5 text-xs text-amber-700 font-semibold mb-0.5">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Pending</span>
            </div>
            <div className="text-lg font-bold text-[#172033]">{pendingCount}</div>
            <span className="text-[10px] text-[#64748B]">Due for revision</span>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="px-5 py-2.5 border-b border-[#E8EDF3] bg-white flex items-center gap-2 overflow-x-auto">
          {[
            { id: 'all', label: 'All Notes' },
            { id: 'mastered', label: 'Completed (Mastered)' },
            { id: 'in_progress', label: 'In Progress' },
            { id: 'not_started', label: 'Pending / Due' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterStatus(tab.id as any)}
              className={`text-xs px-3 py-1 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
                filterStatus === tab.id
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-[#FAFBFD] hover:bg-slate-100 text-[#64748B] border border-[#E8EDF3]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Notes List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-2.5">
          {filteredPages.length > 0 ? (
            filteredPages.map((page) => (
              <div
                key={page.id}
                className="p-3.5 rounded-xl border border-[#E8EDF3] hover:border-[#CBD5E1] bg-white flex items-center justify-between gap-3 group transition-all"
              >
                <div
                  className="flex items-center gap-3 min-w-0 cursor-pointer flex-1"
                  onClick={() => {
                    onSelectPage(page.id);
                    onClose();
                  }}
                >
                  <div className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 text-base">
                    {page.icon || '📄'}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {page.paper && (
                        <span className="text-[10px] font-semibold text-[#2563EB] bg-blue-50 px-1.5 py-0.2 rounded">
                          {page.paper}
                        </span>
                      )}
                      {page.subject && (
                        <span className="text-[10px] text-[#64748B]">{page.subject}</span>
                      )}
                      <span className="text-[10px] text-slate-400">
                        • {page.wordCount || 800} words
                      </span>
                    </div>
                    <h4 className="text-xs sm:text-sm font-semibold text-[#172033] group-hover:text-[#2563EB] truncate mt-0.5">
                      {page.title}
                    </h4>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={page.revisionStatus || 'not_started'}
                    onChange={(e) =>
                      onUpdateRevisionStatus(page.id, e.target.value as RevisionStatus)
                    }
                    className="text-xs px-2.5 py-1 rounded-lg border border-[#E8EDF3] bg-white text-[#172033] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
                  >
                    <option value="not_started">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="mastered">Completed</option>
                    <option value="due_for_revision">Due for Revision</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectPage(page.id);
                      onClose();
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#2563EB] hover:bg-slate-50 transition-colors"
                    title="Open note in editor"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 text-center text-xs text-[#64748B]">
              No notes found matching this revision filter.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
