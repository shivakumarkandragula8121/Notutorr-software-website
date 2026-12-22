import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Bot,
  CheckCircle2,
  ClipboardList,
  Clock,
  Edit3,
  Eye,
  Filter,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  Shield,
  ShieldAlert,
  Sliders,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { agentsService } from '../../../services/agentsService';
import type {
  AgentGlobalSettings,
  AgentsOverviewPayload,
  AgentTaskRecord,
  AgentTaskStatus,
  NotutorrAgent,
} from '../../../types/agents';
import { AgentFormModal, renderAgentIcon } from './agents/AgentFormModal';
import { AgentDetailsView } from './agents/AgentDetailsView';

type MainSection = 'workforce' | 'permissions' | 'logs' | 'settings';

function getDevBadgeClass(status: string): string {
  switch (status) {
    case 'Ready for Testing':
      return 'bg-sky-500/15 border-sky-400/35 text-sky-300';
    case 'Under Development':
      return 'bg-amber-500/15 border-amber-400/35 text-amber-300';
    default:
      return 'bg-slate-500/15 border-slate-400/30 text-slate-300';
  }
}

function getOpBadgeClass(status: string): string {
  switch (status) {
    case 'Active':
      return 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300';
    case 'Error':
      return 'bg-rose-500/15 border-rose-400/35 text-rose-300';
    default:
      return 'bg-slate-700/40 border-slate-600/50 text-slate-300';
  }
}

export const NotutorrAgentsAdminPage: React.FC = () => {
  const [section, setSection] = useState<MainSection>('workforce');
  const [data, setData] = useState<AgentsOverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  // Selected Agent Details Page state
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [selectedInitialTab, setSelectedInitialTab] = useState<'workspace' | 'overview' | 'configuration' | 'permissions'>('overview');

  // Add / Edit Modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState<NotutorrAgent | null>(null);
  const [savingForm, setSavingForm] = useState(false);

  // Delete Confirmation Modal
  const [deleteTarget, setDeleteTarget] = useState<NotutorrAgent | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Emergency Stop Confirmation Modal
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [togglingEmergency, setTogglingEmergency] = useState(false);

  // Activity & Task Logs filters
  const [logSearch, setLogSearch] = useState('');
  const [filterAgentId, setFilterAgentId] = useState('all');
  const [filterTaskStatus, setFilterTaskStatus] = useState<'all' | AgentTaskStatus>('all');
  const [filterDate, setFilterDate] = useState('');
  const [selectedTaskDetail, setSelectedTaskDetail] = useState<AgentTaskRecord | null>(null);

  // Global Settings Draft
  const [settingsDraft, setSettingsDraft] = useState<AgentGlobalSettings | null>(null);
  const [savingGlobalSettings, setSavingGlobalSettings] = useState(false);

  const notify = (type: 'success' | 'error', msg: string) => {
    setFeedback({ type, msg });
    setTimeout(() => setFeedback(null), 4500);
  };

  const loadOverview = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const payload = await agentsService.fetchOverview();
      setData(payload);
      setSettingsDraft(payload.globalSettings);
    } catch (err: any) {
      const msg = err?.message || 'Failed to load Notutorr Agents dashboard';
      setLoadError(msg);
      notify('error', msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const selectedAgent = useMemo(
    () => data?.agents.find((a) => a.id === selectedAgentId) || null,
    [data, selectedAgentId],
  );

  const filteredTasks = useMemo(() => {
    const list = data?.tasks || [];
    const q = logSearch.trim().toLowerCase();
    return list.filter((t) => {
      if (filterAgentId !== 'all' && t.agentId !== filterAgentId) return false;
      if (filterTaskStatus !== 'all' && t.taskStatus !== filterTaskStatus) return false;
      if (filterDate && !t.createdAt.startsWith(filterDate)) return false;
      if (
        q &&
        !t.taskName.toLowerCase().includes(q) &&
        !t.agentName.toLowerCase().includes(q) &&
        !t.id.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [data, logSearch, filterAgentId, filterTaskStatus, filterDate]);

  const filteredLogs = useMemo(() => {
    const list = data?.logs || [];
    const q = logSearch.trim().toLowerCase();
    return list.filter((l) => {
      if (filterAgentId !== 'all' && l.agentId !== filterAgentId) return false;
      if (filterDate && !l.createdAt.startsWith(filterDate)) return false;
      if (
        q &&
        !l.description.toLowerCase().includes(q) &&
        !l.agentName.toLowerCase().includes(q) &&
        !l.eventType.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [data, logSearch, filterAgentId, filterDate]);

  const handleSaveAgentModal = async (payload: any) => {
    setSavingForm(true);
    try {
      if (editingAgent) {
        await agentsService.updateAgent(editingAgent.id, payload);
        notify('success', `Updated agent "${payload.name}".`);
      } else {
        await agentsService.createAgent(payload);
        notify('success', `Registered new agent "${payload.name}".`);
      }
      setFormOpen(false);
      setEditingAgent(null);
      await loadOverview();
    } catch (err: any) {
      notify('error', err?.message || 'Failed to save agent');
    } finally {
      setSavingForm(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await agentsService.deleteAgent(deleteTarget.id);
      if (selectedAgentId === deleteTarget.id) setSelectedAgentId(null);
      notify('success', `Deleted "${deleteTarget.name}". Audit trail & historical task records preserved.`);
      setDeleteTarget(null);
      await loadOverview();
    } catch (err: any) {
      notify('error', err?.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const handleEmergencyAction = async () => {
    setTogglingEmergency(true);
    try {
      if (data?.globalSettings.emergencyStopActive) {
        await agentsService.clearEmergencyStop();
        notify('success', 'Emergency Stop cleared. Agents remain Inactive until individually activated.');
      } else {
        await agentsService.triggerEmergencyStop();
        notify('success', 'EMERGENCY STOP ALL AGENTS activated. Active agents deactivated & queued tasks halted.');
      }
      setShowEmergencyModal(false);
      await loadOverview();
    } catch (err: any) {
      notify('error', err?.message || 'Emergency control failed');
    } finally {
      setTogglingEmergency(false);
    }
  };

  const handleSaveGlobalSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsDraft) return;
    setSavingGlobalSettings(true);
    try {
      await agentsService.updateGlobalSettings(settingsDraft);
      await loadOverview();
      notify('success', 'Global agent settings saved.');
    } catch (err: any) {
      notify('error', err?.message || 'Failed to save global settings');
    } finally {
      setSavingGlobalSettings(false);
    }
  };

  return (
    <div className="space-y-6 text-[#F4F7FC]">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#1677F8]/15 border border-[#1677F8]/35 text-[#38BDF8] flex items-center justify-center shrink-0">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold font-figtree tracking-tight text-white">
                Notutorr Agents
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-[#172235] border border-[#293A52] text-[10px] font-bold uppercase tracking-wider text-[#38BDF8]">
                Workforce Command Centre
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#A6B1C2] mt-1">
              Manage, configure and monitor your intelligent AI workforce from one command centre.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowEmergencyModal(true)}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              data?.globalSettings.emergencyStopActive
                ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/30'
                : 'bg-rose-600/20 border-rose-500/40 text-rose-300 hover:bg-rose-600/30'
            }`}
          >
            <AlertOctagon className="w-4 h-4" />
            {data?.globalSettings.emergencyStopActive ? 'Emergency Stop Active · Resume' : 'Emergency Stop All Agents'}
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingAgent(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold shadow-md shadow-[#1677F8]/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> + Add New Agent
          </button>
        </div>
      </div>

      {/* Emergency Stop Banner when active */}
      {data?.globalSettings.emergencyStopActive && (
        <div className="rounded-xl bg-rose-950/40 border border-rose-500/40 px-4 py-3 flex items-center justify-between gap-3 text-xs text-rose-200">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
            <span>
              <strong>EMERGENCY STOP ENGAGED:</strong> All agent activations and future execution hooks are halted
              {data.globalSettings.emergencyStoppedBy ? ` (by ${data.globalSettings.emergencyStoppedBy})` : ''}.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowEmergencyModal(true)}
            className="px-3 py-1 rounded-lg bg-rose-600 text-white font-bold shrink-0"
          >
            Manage Lock
          </button>
        </div>
      )}

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`rounded-xl px-4 py-3 text-xs font-bold border flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
          }`}
        >
          <span>{feedback.msg}</span>
          <button type="button" onClick={() => setFeedback(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Sub-navigation when not inside Individual Agent Details */}
      {!selectedAgent && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'workforce', label: 'AI Workforce Dashboard', Icon: Bot },
                { id: 'permissions', label: 'Permissions & Security', Icon: Shield },
                { id: 'logs', label: 'Activity & Task Logs', Icon: Activity },
                { id: 'settings', label: 'Global Settings', Icon: Sliders },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setSection(id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  section === id
                    ? 'bg-[#1677F8] border-[#3294FF] text-white'
                    : 'bg-[#141B26] border-[#1F2C3F] text-[#A6B1C2] hover:text-white hover:border-[#293A52]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={loadOverview}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#141B26] border border-[#1F2C3F] text-xs font-semibold text-[#94A3B8] hover:text-white"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      )}

      {loading && !data ? (
        <div className="flex items-center justify-center py-20 gap-2 text-sm text-[#94A3B8]">
          <Loader2 className="w-5 h-5 animate-spin text-[#1677F8]" /> Loading Notutorr Agents command centre...
        </div>
      ) : selectedAgent && data ? (
        <AgentDetailsView
          agent={selectedAgent}
          config={data.configurations.find((c) => c.agentId === selectedAgent.id) || null}
          permissions={data.permissions.filter((p) => p.agentId === selectedAgent.id)}
          tasks={data.tasks}
          logs={data.logs}
          globalSettings={data.globalSettings}
          resourcesCatalog={data.resourcesCatalog}
          initialTab={selectedInitialTab}
          onBack={() => setSelectedAgentId(null)}
          onRefresh={loadOverview}
          onDeleteAgent={(ag) => setDeleteTarget(ag)}
          onNotify={notify}
        />
      ) : data && section === 'workforce' ? (
        <>
          {/* 4 Summary Cards (live DB values, 0 when empty) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Agents', value: data.stats.totalAgents, Icon: Users, accent: 'text-[#38BDF8]' },
              { label: 'Active Agents', value: data.stats.activeAgents, Icon: CheckCircle2, accent: 'text-emerald-400' },
              { label: 'Total Tasks Executed', value: data.stats.totalTasksExecuted, Icon: ClipboardList, accent: 'text-indigo-400' },
              {
                label: 'Agents Requiring Attention',
                value: data.stats.agentsRequiringAttention,
                Icon: AlertTriangle,
                accent: data.stats.agentsRequiringAttention > 0 ? 'text-amber-400' : 'text-[#94A3B8]',
              },
            ].map((card) => (
              <div
                key={card.label}
                className="p-5 rounded-2xl bg-[#141B26] border border-[#1F2C3F] flex items-center justify-between"
              >
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
                    {card.label}
                  </div>
                  <div className="text-3xl font-extrabold font-figtree text-white mt-1.5">{card.value}</div>
                </div>
                <div className={`w-11 h-11 rounded-2xl bg-[#101319] border border-[#1F2C3F] flex items-center justify-center ${card.accent}`}>
                  <card.Icon className="w-5 h-5" />
                </div>
              </div>
            ))}
          </div>

          {/* Your AI Workforce */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold font-figtree text-white">Your AI Workforce</h2>
              <span className="text-xs text-[#94A3B8]">
                Each agent operates independently with explicit permissions &amp; audit logging
              </span>
            </div>

            {data.agents.length === 0 ? (
              <div className="p-10 rounded-2xl border border-dashed border-[#293A52] bg-[#141B26] text-center space-y-2">
                <Bot className="w-8 h-8 mx-auto text-[#94A3B8]" />
                <p className="text-sm font-bold text-white">No AI Agents Registered</p>
                <p className="text-xs text-[#94A3B8]">Click + Add New Agent to register an agent profile.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {data.agents.map((agent) => (
                  <div
                    key={agent.id}
                    className="rounded-2xl bg-[#141B26] border border-[#1F2C3F] hover:border-[#293A52] p-5 flex flex-col justify-between gap-4 transition"
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-11 h-11 rounded-2xl bg-[#101319] border border-[#293A52] text-[#38BDF8] flex items-center justify-center shrink-0">
                            {renderAgentIcon(agent.icon, 'w-5 h-5')}
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-sm font-extrabold text-white truncate">{agent.name}</h3>
                            <span className="text-[11px] text-[#94A3B8]">{agent.category}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingAgent(agent);
                              setFormOpen(true);
                            }}
                            className="p-1.5 rounded-lg bg-[#101319] border border-[#1F2C3F] text-[#94A3B8] hover:text-white"
                            title="Edit Agent"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(agent)}
                            className="p-1.5 rounded-lg bg-[#101319] border border-[#1F2C3F] text-[#94A3B8] hover:text-rose-400"
                            title="Delete Agent"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-[#A6B1C2] leading-relaxed line-clamp-2">
                        {agent.purpose || agent.description}
                      </p>

                      {/* Separate Development Status vs Operational Status */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${getDevBadgeClass(agent.developmentStatus)}`}>
                          Dev: {agent.developmentStatus}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${getOpBadgeClass(agent.operationalStatus)}`}>
                          Status: {agent.operationalStatus}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#1F2C3F] text-[11px]">
                        <div className="p-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F]">
                          <span className="text-[#778397] block">Last Activity</span>
                          <span className="font-semibold text-[#CBD5E1] flex items-center gap-1 mt-0.5 truncate">
                            <Clock className="w-3 h-3 text-[#38BDF8] shrink-0" />
                            {agent.lastActivityAt
                              ? new Date(agent.lastActivityAt).toLocaleDateString()
                              : 'No runs yet'}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F]">
                          <span className="text-[#778397] block">Tasks Executed</span>
                          <span className="font-extrabold text-white mt-0.5 block">{agent.tasksExecutedCount}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedInitialTab('configuration');
                          setSelectedAgentId(agent.id);
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#172235] hover:bg-[#1E2E47] border border-[#293A52] text-xs font-bold text-white transition cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5 text-[#38BDF8]" /> Configure
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedInitialTab(
                            agent.id === 'agent-01-current-affairs' || agent.id === 'agent-06-notutorr-professor'
                              ? 'workspace'
                              : 'overview',
                          );
                          setSelectedAgentId(agent.id);
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-xs font-bold text-white transition cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />{' '}
                        {agent.id === 'agent-01-current-affairs'
                          ? 'Open CA Agent'
                          : agent.id === 'agent-06-notutorr-professor'
                            ? 'Open Professor'
                            : 'View Details'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      ) : data && section === 'permissions' ? (
        <div className="space-y-6">
          {/* Per-agent permission overview */}
          <div className="rounded-2xl bg-[#141B26] border border-[#1F2C3F] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-white">Centralized Agent Permissions &amp; Security Policy</h2>
                <p className="text-xs text-[#94A3B8]">
                  Permissions are enforced by backend policy validation before any future execution engine runs.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#1F2C3F]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#101319] text-[#94A3B8] border-b border-[#1F2C3F]">
                  <tr>
                    <th className="py-3 px-4">Agent</th>
                    <th className="py-3 px-4">Resource Access Summary</th>
                    <th className="py-3 px-4">Restricted Resources</th>
                    <th className="py-3 px-4 text-right">Manage Matrix</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1F2C3F]">
                  {data.agents.map((ag) => {
                    const perms = data.permissions.filter((p) => p.agentId === ag.id);
                    const restricted = perms.filter((p) => p.permissionType === 'Restricted');
                    const granted = perms.filter((p) => p.permissionType !== 'Restricted');
                    return (
                      <tr key={ag.id} className="bg-[#141B26]">
                        <td className="py-3 px-4 font-bold text-white">{ag.name}</td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-1.5">
                            {granted.length === 0 ? (
                              <span className="text-[#778397]">None granted</span>
                            ) : (
                              granted.map((g) => (
                                <span
                                  key={g.id}
                                  className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-400/25 text-sky-200 text-[10px]"
                                >
                                  {g.resource}: {g.permissionType}
                                  {g.approvalRequired ? ' (Approval)' : ''}
                                </span>
                              ))
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-1">
                            {restricted.map((r) => (
                              <span
                                key={r.id}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/15 border border-rose-400/30 text-rose-300 text-[10px]"
                              >
                                <Lock className="w-2.5 h-2.5" /> {r.resource}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedInitialTab('permissions');
                              setSelectedAgentId(ag.id);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#172235] hover:bg-[#1E2E47] border border-[#293A52] text-white font-bold"
                          >
                            Edit Permissions
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Admin Approvals Queue */}
          <div className="rounded-2xl bg-[#141B26] border border-[#1F2C3F] p-5 space-y-3">
            <h3 className="text-sm font-bold text-white">Admin Approvals &amp; Activation Confirmations</h3>
            {data.approvals.length === 0 ? (
              <p className="text-xs text-[#94A3B8] py-4">No approval requests or activation confirmations logged yet.</p>
            ) : (
              <div className="space-y-2 text-xs">
                {data.approvals.map((ap) => (
                  <div
                    key={ap.id}
                    className="p-3.5 rounded-xl bg-[#101319] border border-[#1F2C3F] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <span className="font-bold text-white">{ap.agentName}</span>
                      <span className="text-[#94A3B8] mx-2">•</span>
                      <span className="text-[#CBD5E1]">{ap.action}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#172235] text-[#38BDF8] font-bold">
                        {ap.approvalStatus}
                      </span>
                      {ap.approvalStatus === 'Pending' && (
                        <>
                          <button
                            type="button"
                            onClick={async () => {
                              await agentsService.decideApproval(ap.id, 'Approved');
                              await loadOverview();
                            }}
                            className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await agentsService.decideApproval(ap.id, 'Rejected');
                              await loadOverview();
                            }}
                            className="px-2.5 py-1 rounded bg-rose-600 text-white font-bold"
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : data && section === 'logs' ? (
        <div className="space-y-5">
          {/* Filters */}
          <div className="rounded-2xl bg-[#141B26] border border-[#1F2C3F] p-4 flex flex-wrap items-center gap-3 text-xs">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-[#778397] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                placeholder="Search tasks, task ID, agent name or audit log..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-[#94A3B8]" />
              <select
                value={filterAgentId}
                onChange={(e) => setFilterAgentId(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
              >
                <option value="all">All Agents</option>
                {data.agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <select
              value={filterTaskStatus}
              onChange={(e) => setFilterTaskStatus(e.target.value as 'all' | AgentTaskStatus)}
              className="px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
            >
              <option value="all">All Task Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Running">Running</option>
              <option value="Successful">Successful</option>
              <option value="Failed">Failed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
            />
          </div>

          {/* Task Executions Table */}
          <div className="rounded-2xl bg-[#141B26] border border-[#1F2C3F] p-5 space-y-3 text-xs">
            <h2 className="text-sm font-bold text-white">Executed Agent Tasks</h2>
            {filteredTasks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#293A52] p-8 text-center text-[#94A3B8]">
                No tasks have been executed yet. Historical executions will appear here once built agents run.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-[#101319] text-[#94A3B8] border-b border-[#1F2C3F]">
                    <tr>
                      <th className="py-2.5 px-3">Task ID</th>
                      <th className="py-2.5 px-3">Agent Name</th>
                      <th className="py-2.5 px-3">Task Name</th>
                      <th className="py-2.5 px-3">Execution Date</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Duration</th>
                      <th className="py-2.5 px-3 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1F2C3F]">
                    {filteredTasks.map((t) => (
                      <tr key={t.id}>
                        <td className="py-2.5 px-3 font-mono">{t.id}</td>
                        <td className="py-2.5 px-3 font-bold text-white">{t.agentName}</td>
                        <td className="py-2.5 px-3">{t.taskName}</td>
                        <td className="py-2.5 px-3">{new Date(t.createdAt).toLocaleString()}</td>
                        <td className="py-2.5 px-3">{t.taskStatus}</td>
                        <td className="py-2.5 px-3">{t.executionDuration || '—'}</td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedTaskDetail(t)}
                            className="px-2.5 py-1 rounded bg-[#172235] text-[#38BDF8] font-bold"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Persistent Audit Logs Feed */}
          <div className="rounded-2xl bg-[#141B26] border border-[#1F2C3F] p-5 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-white">Administrative Audit &amp; Activity Logs ({filteredLogs.length})</h3>
            {filteredLogs.length === 0 ? (
              <p className="text-[#94A3B8] py-4">No matching audit log events found.</p>
            ) : (
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {filteredLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl bg-[#101319] border border-[#1F2C3F] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-bold text-white mr-2">{log.agentName}</span>
                      <span className="px-2 py-0.5 rounded bg-[#172235] text-[#38BDF8] font-mono text-[10px] mr-2">
                        {log.eventType}
                      </span>
                      <span className="text-[#CBD5E1]">{log.description}</span>
                    </div>
                    <span className="text-[11px] text-[#94A3B8] shrink-0">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : data && section === 'settings' && settingsDraft ? (
        <form onSubmit={handleSaveGlobalSettings} className="space-y-5 text-xs">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-2xl bg-[#141B26] border border-[#1F2C3F] p-5 space-y-3">
              <h3 className="text-sm font-bold text-white">Default Agent Preferences</h3>
              <label className="flex items-center gap-2 text-[#CBD5E1]">
                <input
                  type="checkbox"
                  checked={settingsDraft.defaultPreferences.requireApprovalBeforeActivation}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      defaultPreferences: {
                        ...settingsDraft.defaultPreferences,
                        requireApprovalBeforeActivation: e.target.checked,
                      },
                    })
                  }
                />
                Require explicit admin confirmation before activating any agent
              </label>
              <label className="flex items-center gap-2 text-[#CBD5E1]">
                <input
                  type="checkbox"
                  checked={settingsDraft.defaultPreferences.autoPauseOnError}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      defaultPreferences: { ...settingsDraft.defaultPreferences, autoPauseOnError: e.target.checked },
                    })
                  }
                />
                Automatically pause agent on repeated task errors
              </label>
              <div>
                <label className="block text-[#94A3B8] mb-1">Audit Log Retention (Days)</label>
                <input
                  type="number"
                  min={30}
                  max={3650}
                  value={settingsDraft.defaultPreferences.retainAuditLogsDays}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      defaultPreferences: {
                        ...settingsDraft.defaultPreferences,
                        retainAuditLogsDays: Number(e.target.value) || 365,
                      },
                    })
                  }
                  className="w-36 px-3 py-1.5 rounded-lg bg-[#0B111C] border border-[#293A52] text-white"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-[#141B26] border border-[#1F2C3F] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">AI Model &amp; API Integration Foundations</h3>
                <span className="px-2 py-0.5 rounded bg-slate-800 text-[#94A3B8] text-[10px]">
                  {settingsDraft.modelConfig.integrationStatus}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#94A3B8] mb-1">Default AI Provider Placeholder</label>
                  <input
                    type="text"
                    value={settingsDraft.modelConfig.defaultProvider}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        modelConfig: { ...settingsDraft.modelConfig, defaultProvider: e.target.value },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg bg-[#0B111C] border border-[#293A52] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[#94A3B8] mb-1">Default Model Placeholder</label>
                  <input
                    type="text"
                    value={settingsDraft.modelConfig.defaultModel}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        modelConfig: { ...settingsDraft.modelConfig, defaultModel: e.target.value },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg bg-[#0B111C] border border-[#293A52] text-white"
                  />
                </div>
              </div>
              <p className="text-[11px] text-[#778397]">
                API credentials are intentionally excluded from frontend management screens and will only live in secure server environment configuration when individual agents are built.
              </p>
            </div>

            <div className="rounded-2xl bg-[#141B26] border border-[#1F2C3F] p-5 space-y-3">
              <h3 className="text-sm font-bold text-white">Execution Preferences &amp; Usage Monitoring</h3>
              <div className="p-3 rounded-xl bg-[#101319] border border-[#1F2C3F] flex justify-between">
                <span className="text-[#94A3B8]">Execution Engine Status:</span>
                <strong className="text-[#38BDF8]">{settingsDraft.executionPreferences.executionEngineStatus}</strong>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#94A3B8] mb-1">Max Concurrent Agents</label>
                  <input
                    type="number"
                    min={1}
                    max={25}
                    value={settingsDraft.executionPreferences.maxConcurrentAgents}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        executionPreferences: {
                          ...settingsDraft.executionPreferences,
                          maxConcurrentAgents: Number(e.target.value) || 3,
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg bg-[#0B111C] border border-[#293A52] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[#94A3B8] mb-1">Default Timeout (sec)</label>
                  <input
                    type="number"
                    min={15}
                    max={900}
                    value={settingsDraft.executionPreferences.defaultTimeoutSeconds}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        executionPreferences: {
                          ...settingsDraft.executionPreferences,
                          defaultTimeoutSeconds: Number(e.target.value) || 120,
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg bg-[#0B111C] border border-[#293A52] text-white"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#141B26] border border-[#1F2C3F] p-5 space-y-2.5">
              <h3 className="text-sm font-bold text-white">Security &amp; Notification Policies</h3>
              <label className="flex items-center gap-2 text-[#CBD5E1]">
                <input
                  type="checkbox"
                  checked={settingsDraft.securitySettings.enforceResourcePermissions}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      securitySettings: {
                        ...settingsDraft.securitySettings,
                        enforceResourcePermissions: e.target.checked,
                      },
                    })
                  }
                />
                Strictly enforce per-resource agent permissions on backend
              </label>
              <label className="flex items-center gap-2 text-[#CBD5E1]">
                <input
                  type="checkbox"
                  checked={settingsDraft.securitySettings.restrictBillingAndSecrets}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      securitySettings: {
                        ...settingsDraft.securitySettings,
                        restrictBillingAndSecrets: e.target.checked,
                      },
                    })
                  }
                />
                Lock payments, billing &amp; secret keys as Restricted by default
              </label>
              <label className="flex items-center gap-2 text-[#CBD5E1]">
                <input
                  type="checkbox"
                  checked={settingsDraft.notificationSettings.notifyOnEmergencyStop}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      notificationSettings: {
                        ...settingsDraft.notificationSettings,
                        notifyOnEmergencyStop: e.target.checked,
                      },
                    })
                  }
                />
                Alert administrators immediately when Emergency Stop is triggered
              </label>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingGlobalSettings}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white font-bold"
            >
              {savingGlobalSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Global Agent Settings
            </button>
          </div>
        </form>
      ) : !data ? (
        <div className="p-8 rounded-2xl border border-rose-500/35 bg-[#141B26] text-center space-y-3">
          <AlertTriangle className="w-8 h-8 mx-auto text-rose-400" />
          <p className="text-sm font-bold text-white">Unable to Load Notutorr Agents</p>
          <p className="text-xs text-[#94A3B8] max-w-md mx-auto">
            {loadError || 'Admin session may have expired or the backend could not be reached.'}
          </p>
          <button
            type="button"
            onClick={loadOverview}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry Loading Agents
          </button>
        </div>
      ) : null}

      {/* Add / Edit Agent Modal */}
      <AgentFormModal
        isOpen={formOpen}
        editingAgent={editingAgent}
        editingConfig={
          editingAgent ? data?.configurations.find((c) => c.agentId === editingAgent.id) || null : null
        }
        existingPermissions={data?.permissions || []}
        resourcesCatalog={data?.resourcesCatalog || []}
        saving={savingForm}
        onClose={() => {
          setFormOpen(false);
          setEditingAgent(null);
        }}
        onSubmit={handleSaveAgentModal}
      />

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-120 flex items-center justify-center bg-black/75 p-4"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#141B26] border border-[#293A52] p-6 space-y-4 text-xs"
          >
            <h4 className="text-base font-extrabold text-white">Confirm Delete Agent</h4>
            <p className="text-[#CBD5E1] leading-relaxed">
              Delete <strong>{deleteTarget.name}</strong>? Its configuration and permission rules will be removed, while
              historical task executions and audit log entries remain permanently preserved.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#293A52] text-[#CBD5E1] font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Emergency Stop Confirmation Modal */}
      {showEmergencyModal && (
        <div
          className="fixed inset-0 z-120 flex items-center justify-center bg-black/75 p-4"
          onClick={() => !togglingEmergency && setShowEmergencyModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#141B26] border border-rose-500/40 p-6 space-y-4 text-xs"
          >
            <h4 className="text-base font-extrabold text-white flex items-center gap-2">
              <AlertOctagon className="w-5 h-5 text-rose-400" />
              {data?.globalSettings.emergencyStopActive ? 'Clear Emergency Stop Lock' : 'Emergency Stop All Agents'}
            </h4>
            <p className="text-[#CBD5E1] leading-relaxed">
              {data?.globalSettings.emergencyStopActive
                ? 'Clearing the Emergency Stop lock allows individually tested agents to be re-activated manually. No agent will turn on automatically.'
                : 'This immediately sets every Active agent to Inactive, cancels any Pending/Running queued tasks on the backend, and blocks any new execution until cleared.'}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowEmergencyModal(false)}
                className="px-4 py-2 rounded-xl border border-[#293A52] text-[#CBD5E1] font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={togglingEmergency}
                onClick={handleEmergencyAction}
                className={`px-4 py-2 rounded-xl text-white font-bold ${
                  data?.globalSettings.emergencyStopActive
                    ? 'bg-emerald-600 hover:bg-emerald-500'
                    : 'bg-rose-600 hover:bg-rose-500'
                }`}
              >
                {togglingEmergency
                  ? 'Applying...'
                  : data?.globalSettings.emergencyStopActive
                    ? 'Confirm Resume Lock'
                    : 'Confirm Emergency Stop'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Task Details Drawer */}
      {selectedTaskDetail && (
        <div
          className="fixed inset-0 z-120 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setSelectedTaskDetail(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-[#141B26] border border-[#293A52] p-6 space-y-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-extrabold text-white">Task Execution Details</h4>
              <button type="button" onClick={() => setSelectedTaskDetail(null)}>
                <X className="w-4 h-4 text-[#94A3B8]" />
              </button>
            </div>
            <div className="space-y-1.5 text-[#CBD5E1]">
              <p><strong>Task ID:</strong> <code>{selectedTaskDetail.id}</code></p>
              <p><strong>Agent:</strong> {selectedTaskDetail.agentName}</p>
              <p><strong>Task:</strong> {selectedTaskDetail.taskName}</p>
              <p><strong>Status:</strong> {selectedTaskDetail.taskStatus}</p>
              <p><strong>Duration:</strong> {selectedTaskDetail.executionDuration || '—'}</p>
              {selectedTaskDetail.errorDetails && (
                <p className="text-rose-300"><strong>Error:</strong> {selectedTaskDetail.errorDetails}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
