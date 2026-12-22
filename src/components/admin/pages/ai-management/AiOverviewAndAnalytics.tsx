import React from 'react';
import { RefreshCw, Activity, Clock, MessageSquare, Users, AlertTriangle, CheckCircle2, Cpu } from 'lucide-react';
import type { AiAdminOverviewStats, AiAnalyticsReport } from '../../../../types/aiManagement';

interface OverviewSectionProps {
  overview: AiAdminOverviewStats | null;
  loading: boolean;
  onRefresh: () => void;
  onJumpToTab: (tab: string) => void;
}

export const AiOverviewSection: React.FC<OverviewSectionProps> = ({
  overview,
  loading,
  onRefresh,
  onJumpToTab,
}) => {
  if (!overview && loading) {
    return (
      <div className="bg-white rounded-xl border border-[#EAEAEA] p-8 text-center text-sm text-slate-500">
        Loading live Notutorr AI telemetry...
      </div>
    );
  }

  const stats = overview || {
    totalConversations: 0,
    activeConversations: 0,
    archivedConversations: 0,
    totalQuestions: 0,
    activeUsers: 0,
    responsesGenerated: 0,
    failedRequests: 0,
    avgResponseTimeMs: 0,
    serviceStatus: 'operational' as const,
    provider: 'gemini',
    modelName: 'gemini-2.5-flash',
    geminiConfigured: false,
    recentAuditLogs: [],
  };

  const statusBadge =
    stats.serviceStatus === 'operational'
      ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
      : stats.serviceStatus === 'maintenance'
        ? 'bg-amber-500/15 text-amber-500 border-amber-500/30'
        : 'bg-rose-500/15 text-rose-500 border-rose-500/30';

  const statusLabel =
    stats.serviceStatus === 'operational'
      ? 'Operational'
      : stats.serviceStatus === 'maintenance'
        ? 'Maintenance Mode'
        : 'API Key / Model Unavailable';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-xl border border-[#EAEAEA] p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="text-base font-bold text-slate-900">AI Service Health</h3>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusBadge}`}>
              {statusLabel}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Provider: <strong className="text-slate-700 uppercase">{stats.provider}</strong> · Model:{' '}
            <strong className="text-slate-700 font-mono">{stats.modelName}</strong> · Conversations:{' '}
            <strong className="text-slate-700">{stats.activeConversations} active</strong> / {stats.archivedConversations} archived
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Stats
        </button>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-[#EAEAEA] p-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Total AI Conversations</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalConversations}</p>
          </div>
          <MessageSquare className="w-5 h-5 text-[#2878F0]" />
        </div>

        <div className="bg-white rounded-xl border border-[#EAEAEA] p-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Total AI Questions</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalQuestions}</p>
          </div>
          <Activity className="w-5 h-5 text-[#2878F0]" />
        </div>

        <div className="bg-white rounded-xl border border-[#EAEAEA] p-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Active AI Users</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.activeUsers}</p>
          </div>
          <Users className="w-5 h-5 text-[#2878F0]" />
        </div>

        <div className="bg-white rounded-xl border border-[#EAEAEA] p-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">AI Responses Generated</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.responsesGenerated}</p>
          </div>
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
        </div>

        <div className="bg-white rounded-xl border border-[#EAEAEA] p-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Average Response Time</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {stats.avgResponseTimeMs > 0 ? `${(stats.avgResponseTimeMs / 1000).toFixed(2)}s` : '—'}
            </p>
          </div>
          <Clock className="w-5 h-5 text-[#2878F0]" />
        </div>

        <div className="bg-white rounded-xl border border-[#EAEAEA] p-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Failed Requests</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.failedRequests}</p>
          </div>
          <AlertTriangle className="w-5 h-5 text-amber-500" />
        </div>
      </div>

      {/* Quick Actions & Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white rounded-xl border border-[#EAEAEA] p-5 space-y-3">
          <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#2878F0]" />
            Quick Administration
          </h4>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              ['page-settings', 'Page Settings'],
              ['ai-instructions', 'AI Instructions'],
              ['model-config', 'Model Config'],
              ['usage-limits', 'Usage & Limits'],
              ['service-controls', 'Service Controls'],
              ['analytics', 'Analytics Reports'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => onJumpToTab(id)}
                className="px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 text-left cursor-pointer"
              >
                {label} →
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-xl border border-[#EAEAEA] p-5 space-y-3">
          <h4 className="text-sm font-bold text-slate-900">Recent Admin Audit Trail</h4>
          {stats.recentAuditLogs.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No administrative actions logged yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
              {stats.recentAuditLogs.map((log) => (
                <div key={log.id} className="py-2 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-slate-800">{log.action.replace(/_/g, ' ')}</p>
                    <p className="text-slate-500">
                      By {log.adminActor}
                      {log.reason ? ` · Reason: ${log.reason}` : ''}
                    </p>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {log.createdAt ? new Date(log.createdAt).toLocaleString() : ''}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface AnalyticsSectionProps {
  report: AiAnalyticsReport | null;
  loading: boolean;
  range: string;
  fromDate: string;
  toDate: string;
  onRangeChange: (val: string) => void;
  onFromDateChange: (val: string) => void;
  onToDateChange: (val: string) => void;
  onRefresh: () => void;
}

export const AiAnalyticsSection: React.FC<AnalyticsSectionProps> = ({
  report,
  loading,
  range,
  fromDate,
  toDate,
  onRangeChange,
  onFromDateChange,
  onToDateChange,
  onRefresh,
}) => {
  const maxDaily = Math.max(1, ...(report?.dailyUsage || []).map((d) => d.questions));
  const maxSubject = Math.max(1, ...(report?.topSubjects || []).map((s) => s.count));

  return (
    <div className="space-y-6">
      {/* Filter Controls */}
      <div className="bg-white rounded-xl border border-[#EAEAEA] p-4 flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            ['7d', 'Last 7 Days'],
            ['30d', 'Last 30 Days'],
            ['90d', 'Last 90 Days'],
            ['all', 'All Time'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => onRangeChange(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                range === key
                  ? 'bg-[#2878F0] text-white border-[#2878F0]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => onFromDateChange(e.target.value)}
            className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-700"
          />
          <span className="text-xs text-slate-400">to</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => onToDateChange(e.target.value)}
            className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-700"
          />
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2878F0] text-white text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Apply
          </button>
        </div>
      </div>

      {!report ? (
        <div className="bg-white rounded-xl border border-[#EAEAEA] p-8 text-center text-sm text-slate-500">
          Loading real database analytics...
        </div>
      ) : (
        <>
          {/* Summary Row */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white rounded-xl border border-[#EAEAEA] p-4">
              <p className="text-xs text-slate-500">Questions Asked</p>
              <p className="text-xl font-bold text-slate-900 mt-1">{report.totalQuestions}</p>
            </div>
            <div className="bg-white rounded-xl border border-[#EAEAEA] p-4">
              <p className="text-xs text-slate-500">Active Users</p>
              <p className="text-xl font-bold text-slate-900 mt-1">{report.activeUsers}</p>
            </div>
            <div className="bg-white rounded-xl border border-[#EAEAEA] p-4">
              <p className="text-xs text-slate-500">Avg Response Time</p>
              <p className="text-xl font-bold text-slate-900 mt-1">
                {report.avgResponseTimeMs > 0 ? `${(report.avgResponseTimeMs / 1000).toFixed(2)}s` : '—'}
              </p>
            </div>
            <div className="bg-white rounded-xl border border-[#EAEAEA] p-4">
              <p className="text-xs text-slate-500">Failed Requests</p>
              <p className="text-xl font-bold text-slate-900 mt-1">{report.failedRequests}</p>
            </div>
            <div className="bg-white rounded-xl border border-[#EAEAEA] p-4">
              <p className="text-xs text-slate-500">Est. Token Usage</p>
              <p className="text-xl font-bold text-slate-900 mt-1">
                {report.totalTokensEstimated.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Daily Question Volume Bar Chart */}
          <div className="bg-white rounded-xl border border-[#EAEAEA] p-5 space-y-3">
            <h4 className="text-sm font-bold text-slate-900">Daily AI Questions</h4>
            {report.dailyUsage.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                No recorded AI queries in this date range yet.
              </p>
            ) : (
              <div className="flex items-end gap-2 h-40 pt-4 overflow-x-auto">
                {report.dailyUsage.slice(-24).map((d) => {
                  const pct = Math.max(6, Math.round((d.questions / maxDaily) * 100));
                  return (
                    <div key={d.date} className="flex-1 min-w-[26px] flex flex-col items-center gap-1.5">
                      <span className="text-[10px] font-semibold text-slate-600">{d.questions}</span>
                      <div className="w-full h-24 bg-slate-100 rounded-md flex items-end overflow-hidden">
                        <div
                          style={{ height: `${pct}%` }}
                          className="w-full bg-[#2878F0] rounded-t-md"
                          title={`${d.date}: ${d.questions} questions (${d.failed} failed)`}
                        />
                      </div>
                      <span className="text-[10px] text-slate-400 truncate max-w-full">
                        {d.date.slice(5)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Subjects & Subscription Plan Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white rounded-xl border border-[#EAEAEA] p-5 space-y-3">
              <h4 className="text-sm font-bold text-slate-900">Most Frequently Asked UPSC Subjects</h4>
              {report.topSubjects.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">No subject telemetry recorded yet.</p>
              ) : (
                <div className="space-y-3">
                  {report.topSubjects.map((s) => (
                    <div key={`${s.paper}-${s.subject}`} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-800">
                          {s.subject} <span className="text-slate-400">({s.paper})</span>
                        </span>
                        <span className="font-semibold text-slate-700">{s.count}</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          style={{ width: `${Math.round((s.count / maxSubject) * 100)}%` }}
                          className="h-full bg-[#2878F0] rounded-full"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-[#EAEAEA] p-5 space-y-4">
              <h4 className="text-sm font-bold text-slate-900">Usage by Subscription Plan</h4>
              {report.usageByPlan.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">No plan breakdown recorded yet.</p>
              ) : (
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 font-semibold">Plan</th>
                      <th className="py-2 font-semibold">Questions</th>
                      <th className="py-2 font-semibold">Users</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {report.usageByPlan.map((p) => (
                      <tr key={p.plan}>
                        <td className="py-2 font-semibold text-slate-800">{p.plan}</td>
                        <td className="py-2 text-slate-700">{p.questions}</td>
                        <td className="py-2 text-slate-700">{p.users}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="font-semibold text-slate-700 mb-1">Weekly Volume</p>
                  {report.weeklyUsage.slice(-4).map((w) => (
                    <div key={w.week} className="flex justify-between text-slate-600 py-0.5">
                      <span>{w.week}</span>
                      <span className="font-semibold">{w.questions}</span>
                    </div>
                  ))}
                  {report.weeklyUsage.length === 0 && <span className="text-slate-400">No weekly data</span>}
                </div>
                <div>
                  <p className="font-semibold text-slate-700 mb-1">Monthly Volume</p>
                  {report.monthlyUsage.slice(-4).map((m) => (
                    <div key={m.month} className="flex justify-between text-slate-600 py-0.5">
                      <span>{m.month}</span>
                      <span className="font-semibold">{m.questions}</span>
                    </div>
                  ))}
                  {report.monthlyUsage.length === 0 && <span className="text-slate-400">No monthly data</span>}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
