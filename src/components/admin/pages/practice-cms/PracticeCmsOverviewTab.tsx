import React from 'react';
import {
  Activity,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileEdit,
  Layers,
  PenTool,
  Plus,
  RefreshCw,
  Rocket,
  Settings,
} from 'lucide-react';
import { CmsOverviewStats } from '../../../../types/practiceCms';

export type PracticeAdminSubTab =
  | 'overview'
  | 'prelims'
  | 'mains'
  | 'awp'
  | 'instructions'
  | 'exam-settings'
  | 'eval-settings';

interface PracticeCmsOverviewTabProps {
  stats: CmsOverviewStats | null;
  loading: boolean;
  onRefresh: () => void;
  onNavigateTab: (tab: PracticeAdminSubTab) => void;
  onOpenPublishModal: () => void;
}

export const PracticeCmsOverviewTab: React.FC<PracticeCmsOverviewTabProps> = ({
  stats,
  loading,
  onRefresh,
  onNavigateTab,
  onOpenPublishModal,
}) => {
  const metricCards = [
    { label: 'Total Prelims Questions', value: stats?.totalPrelimsQuestions ?? 0, icon: ClipboardCheck, color: 'text-[#3294FF]' },
    { label: 'Total GS Questions', value: stats?.totalGsQuestions ?? 0, icon: Layers, color: 'text-sky-400' },
    { label: 'Total CSAT Questions', value: stats?.totalCsatQuestions ?? 0, icon: Layers, color: 'text-cyan-400' },
    { label: 'Total Mains Questions', value: stats?.totalMainsQuestions ?? 0, icon: BookOpen, color: 'text-indigo-400' },
    { label: 'Total Published Papers', value: stats?.totalPublishedPapers ?? 0, icon: CheckCircle2, color: 'text-emerald-400' },
    { label: 'Total Daily AWP Questions', value: stats?.totalAwpQuestions ?? 0, icon: PenTool, color: 'text-blue-400' },
    { label: 'Draft Questions', value: stats?.draftQuestions ?? 0, icon: FileEdit, color: 'text-amber-400' },
    { label: 'Published Questions', value: stats?.publishedQuestions ?? 0, icon: CheckCircle2, color: 'text-emerald-400' },
  ];

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#F4F7FC]">Practice &amp; Assessment Overview</h2>
          <p className="text-xs text-[#A6B1C2]">
            Live database metrics across Prelims, UPSC Mains (9 papers), Daily Answer Writing, Instructions, and Rubric Settings.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#293A52] bg-[#172235] text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Metrics</span>
          </button>
          <button
            type="button"
            onClick={onOpenPublishModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold shadow-sm cursor-pointer"
          >
            <Rocket className="w-3.5 h-3.5" />
            <span>Review &amp; Publish Snapshot</span>
          </button>
        </div>
      </div>

      {/* 8 Database KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {metricCards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="p-4 rounded-2xl bg-[#172235] border border-[#293A52] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#778397]">{c.label}</span>
                <Icon className={`w-4 h-4 ${c.color}`} />
              </div>
              <div className="text-2xl font-black text-[#F4F7FC]">{c.value}</div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="p-5 rounded-2xl bg-[#172235] border border-[#293A52] space-y-3">
        <div className="text-xs font-bold uppercase tracking-wider text-[#778397]">Quick Management Actions</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[
            { label: 'Add Prelims Q', tab: 'prelims' as const, icon: Plus },
            { label: 'Configure Mains Papers', tab: 'mains' as const, icon: BookOpen },
            { label: 'Schedule Daily AWP', tab: 'awp' as const, icon: PenTool },
            { label: 'Edit Instructions', tab: 'instructions' as const, icon: FileEdit },
            { label: 'Timers & Marks Rules', tab: 'exam-settings' as const, icon: Settings },
            { label: 'Evaluation Rubrics', tab: 'eval-settings' as const, icon: Activity },
          ].map((qa) => {
            const Icon = qa.icon;
            return (
              <button
                key={qa.label}
                type="button"
                onClick={() => onNavigateTab(qa.tab)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#141B26] border border-[#293A52] hover:border-[#3294FF] text-xs font-semibold text-[#F4F7FC] transition-colors cursor-pointer"
              >
                <Icon className="w-3.5 h-3.5 text-[#3294FF] shrink-0" />
                <span className="truncate">{qa.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recently Updated Content & Recent Administrative Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[#172235] border border-[#293A52] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#293A52] flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4F7FC] flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-[#3294FF]" />
              <span>Recently Updated Content</span>
            </h3>
            <span className="text-[11px] text-[#778397]">{stats?.recentUpdates?.length || 0} items</span>
          </div>
          <div className="divide-y divide-[#293A52]/70 max-h-80 overflow-y-auto">
            {(stats?.recentUpdates || []).map((item) => (
              <div key={item.id} className="px-5 py-3 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="font-semibold text-[#F4F7FC] truncate">{item.title}</div>
                  <div className="text-[10px] text-[#778397] mt-0.5">
                    {item.kind} · <span className="font-mono">{item.id}</span>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${
                    item.status === 'published'
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))}
            {(!stats || stats.recentUpdates.length === 0) && (
              <div className="p-6 text-center text-xs text-[#778397]">No content recorded yet.</div>
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-[#172235] border border-[#293A52] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#293A52] flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4F7FC] flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-[#00B8C4]" />
              <span>Recent Administrative Activity</span>
            </h3>
            <span className="text-[11px] text-[#778397]">Audit Trail</span>
          </div>
          <div className="divide-y divide-[#293A52]/70 max-h-80 overflow-y-auto">
            {(stats?.auditLogs || []).map((log) => (
              <div key={log.id} className="px-5 py-3 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="font-bold text-[#F4F7FC]">{log.action}</div>
                  <div className="text-[10px] text-[#778397] mt-0.5 truncate">
                    {log.entityType} · {log.entityId} · by {log.adminUser}
                  </div>
                </div>
                <span className="text-[10px] text-[#778397] font-mono shrink-0">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
            {(!stats || stats.auditLogs.length === 0) && (
              <div className="p-6 text-center text-xs text-[#778397]">
                Actions such as publishing questions, updating timers, or importing CSVs appear here.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
