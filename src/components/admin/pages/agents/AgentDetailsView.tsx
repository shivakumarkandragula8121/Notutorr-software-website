import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Cpu,
  KeyRound,
  ListChecks,
  Loader2,
  Lock,
  Plus,
  Power,
  Save,
  Settings,
  Shield,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { agentsService } from '../../../../services/agentsService';
import type {
  AgentConfiguration,
  AgentDevelopmentStatus,
  AgentGlobalSettings,
  AgentLogRecord,
  AgentOperationalStatus,
  AgentPermission,
  AgentPermissionType,
  AgentResourceOption,
  AgentTaskRecord,
  NotutorrAgent,
} from '../../../../types/agents';
import { renderAgentIcon } from './AgentFormModal';
import { CaAgentWorkspace } from './CaAgentWorkspace';
import { NotutorrProfessorWorkspace } from './professor/NotutorrProfessorWorkspace';

type DetailTab =
  | 'workspace'
  | 'overview'
  | 'responsibilities'
  | 'capabilities'
  | 'configuration'
  | 'permissions'
  | 'tasks'
  | 'logs'
  | 'settings';

const PERMISSION_TYPES: AgentPermissionType[] = ['Read', 'Write', 'Create', 'Update', 'Delete', 'Restricted'];

interface AgentDetailsViewProps {
  agent: NotutorrAgent;
  config: AgentConfiguration | null;
  permissions: AgentPermission[];
  tasks: AgentTaskRecord[];
  logs: AgentLogRecord[];
  globalSettings: AgentGlobalSettings;
  resourcesCatalog: AgentResourceOption[];
  initialTab?: DetailTab;
  onBack: () => void;
  onRefresh: () => Promise<void>;
  onDeleteAgent: (agent: NotutorrAgent) => void;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}

export const AgentDetailsView: React.FC<AgentDetailsViewProps> = ({
  agent,
  config,
  permissions,
  tasks,
  logs,
  globalSettings,
  resourcesCatalog,
  initialTab = 'overview',
  onBack,
  onRefresh,
  onDeleteAgent,
  onNotify,
}) => {
  const isCaAgent = agent.id === 'agent-01-current-affairs';
  const isProfessorAgent = agent.id === 'agent-06-notutorr-professor';
  const hasDedicatedWorkspace = isCaAgent || isProfessorAgent;
  const [tab, setTab] = useState<DetailTab>(
    initialTab === 'workspace' && !hasDedicatedWorkspace ? 'overview' : initialTab,
  );
  const [saving, setSaving] = useState(false);

  // Editable Agent + Config state
  const [name, setName] = useState(agent.name);
  const [description, setDescription] = useState(agent.description);
  const [purpose, setPurpose] = useState(agent.purpose);
  const [category, setCategory] = useState(agent.category);
  const [devStatus, setDevStatus] = useState<AgentDevelopmentStatus>(agent.developmentStatus);

  const [responsibilities, setResponsibilities] = useState<string[]>(config?.responsibilities || []);
  const [newResp, setNewResp] = useState('');
  const [capabilities, setCapabilities] = useState<string[]>(config?.capabilities || []);
  const [newCap, setNewCap] = useState('');

  const [providerPlaceholder, setProviderPlaceholder] = useState(config?.modelSettings?.providerPlaceholder || 'Not Connected');
  const [modelPlaceholder, setModelPlaceholder] = useState(config?.modelSettings?.modelPlaceholder || 'Pending Integration');
  const [apiConnectionStatus, setApiConnectionStatus] = useState(config?.modelSettings?.apiConnectionStatus || 'Placeholder Only — Secrets Managed Server-Side');
  const [maxTasksPerRun, setMaxTasksPerRun] = useState(Number(config?.executionSettings?.maxTasksPerRun || 5));
  const [timeoutSeconds, setTimeoutSeconds] = useState(Number(config?.executionSettings?.timeoutSeconds || 120));
  const [requireAdminApproval, setRequireAdminApproval] = useState(config?.executionSettings?.requireAdminApproval !== false);
  const [notifyOnError, setNotifyOnError] = useState(config?.notificationSettings?.onError !== false);
  const [notifyOnCompletion, setNotifyOnCompletion] = useState(config?.notificationSettings?.onCompletion !== false);
  const [notifyOnApproval, setNotifyOnApproval] = useState(config?.notificationSettings?.onApprovalNeeded !== false);

  // Permissions state per resource
  const [permState, setPermState] = useState<
    Record<string, { types: AgentPermissionType[]; approvalRequired: boolean }>
  >({});
  const [testResource, setTestResource] = useState<string>(resourcesCatalog[0]?.key || 'current_affairs');
  const [testAction, setTestAction] = useState<Exclude<AgentPermissionType, 'Restricted'>>('Read');
  const [testResult, setTestResult] = useState<{ allowed: boolean; reason: string } | null>(null);

  // Activation confirmation dialog
  const [showActivateConfirm, setShowActivateConfirm] = useState(false);

  useEffect(() => {
    setName(agent.name);
    setDescription(agent.description);
    setPurpose(agent.purpose);
    setCategory(agent.category);
    setDevStatus(agent.developmentStatus);
    setResponsibilities(config?.responsibilities || []);
    setCapabilities(config?.capabilities || []);
    setProviderPlaceholder(config?.modelSettings?.providerPlaceholder || 'Not Connected');
    setModelPlaceholder(config?.modelSettings?.modelPlaceholder || 'Pending Integration');
    setApiConnectionStatus(
      config?.modelSettings?.apiConnectionStatus || 'Placeholder Only — Secrets Managed Server-Side',
    );
    setMaxTasksPerRun(Number(config?.executionSettings?.maxTasksPerRun || 5));
    setTimeoutSeconds(Number(config?.executionSettings?.timeoutSeconds || 120));
    setRequireAdminApproval(config?.executionSettings?.requireAdminApproval !== false);
    setNotifyOnError(config?.notificationSettings?.onError !== false);
    setNotifyOnCompletion(config?.notificationSettings?.onCompletion !== false);
    setNotifyOnApproval(config?.notificationSettings?.onApprovalNeeded !== false);

    const map: Record<string, { types: AgentPermissionType[]; approvalRequired: boolean }> = {};
    for (const r of resourcesCatalog) {
      const matched = permissions.filter((p) => p.agentId === agent.id && p.resource === r.key);
      map[r.key] = {
        types: matched.map((m) => m.permissionType),
        approvalRequired: matched.some((m) => m.approvalRequired) || matched.length === 0,
      };
    }
    setPermState(map);
  }, [agent, config, permissions, resourcesCatalog]);

  const handleSaveAllConfig = async () => {
    setSaving(true);
    try {
      await agentsService.updateAgent(agent.id, {
        name,
        description,
        purpose,
        category,
        developmentStatus: devStatus,
        responsibilities,
        capabilities,
        modelSettings: {
          providerPlaceholder,
          modelPlaceholder,
          apiConnectionStatus,
        },
        executionSettings: {
          maxTasksPerRun,
          timeoutSeconds,
          requireAdminApproval,
        },
        notificationSettings: {
          onError: notifyOnError,
          onCompletion: notifyOnCompletion,
          onApprovalNeeded: notifyOnApproval,
        },
      });
      await onRefresh();
      onNotify('success', `Saved configuration for ${name}.`);
    } catch (err: any) {
      onNotify('error', err?.message || 'Failed to save agent configuration');
    } finally {
      setSaving(false);
    }
  };

  const handleSetOperationalStatus = async (nextStatus: AgentOperationalStatus, confirmActivation = false) => {
    setSaving(true);
    try {
      await agentsService.updateAgent(agent.id, {
        operationalStatus: nextStatus,
        confirmActivation,
      });
      setShowActivateConfirm(false);
      await onRefresh();
      onNotify('success', `${agent.name} operational status set to ${nextStatus}.`);
    } catch (err: any) {
      onNotify('error', err?.message || 'Status change rejected by server policy');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePerm = (resourceKey: string, pType: AgentPermissionType) => {
    setPermState((prev) => {
      const cur = prev[resourceKey] || { types: [], approvalRequired: true };
      let nextTypes: AgentPermissionType[];
      if (pType === 'Restricted') {
        nextTypes = cur.types.includes('Restricted') ? [] : ['Restricted'];
      } else {
        const withoutRestricted = cur.types.filter((t) => t !== 'Restricted');
        nextTypes = withoutRestricted.includes(pType)
          ? withoutRestricted.filter((t) => t !== pType)
          : [...withoutRestricted, pType];
      }
      return { ...prev, [resourceKey]: { ...cur, types: nextTypes } };
    });
  };

  const handleSavePermissions = async () => {
    setSaving(true);
    try {
      const entries: Array<{ resource: string; permissionType: AgentPermissionType; approvalRequired: boolean }> = [];
      for (const [resource, val] of Object.entries(permState)) {
        for (const permissionType of val.types) {
          entries.push({
            resource,
            permissionType,
            approvalRequired: val.approvalRequired,
          });
        }
      }
      await agentsService.savePermissions(agent.id, entries);
      await onRefresh();
      onNotify('success', `Saved ${entries.length} permission rule(s) for ${agent.name}.`);
    } catch (err: any) {
      onNotify('error', err?.message || 'Failed to save permissions');
    } finally {
      setSaving(false);
    }
  };

  const handleRunPermissionCheck = async () => {
    try {
      const result = await agentsService.checkPermission(agent.id, testResource, testAction);
      setTestResult(result);
    } catch (err: any) {
      setTestResult({ allowed: false, reason: err?.message || 'Policy check failed' });
    }
  };

  const agentTasks = tasks.filter((t) => t.agentId === agent.id);
  const agentLogs = logs.filter((l) => l.agentId === agent.id);

  const DETAIL_TABS: Array<{ id: DetailTab; label: string; Icon: React.ComponentType<any> }> = [
    ...(isCaAgent ? [{ id: 'workspace' as DetailTab, label: 'CA Execution Workspace', Icon: Sparkles }] : []),
    ...(isProfessorAgent ? [{ id: 'workspace' as DetailTab, label: 'Professor Notes Workspace', Icon: Sparkles }] : []),
    { id: 'overview', label: 'Overview', Icon: Cpu },
    { id: 'responsibilities', label: 'Responsibilities', Icon: ListChecks },
    { id: 'capabilities', label: 'Capabilities', Icon: Cpu },
    { id: 'configuration', label: 'Configuration', Icon: Settings },
    { id: 'permissions', label: 'Permissions', Icon: Shield },
    { id: 'tasks', label: `Task History (${agentTasks.length})`, Icon: ClipboardList },
    { id: 'logs', label: `Activity Logs (${agentLogs.length})`, Icon: Activity },
    { id: 'settings', label: 'Settings', Icon: Power },
  ];

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
        <div className="flex items-start gap-3.5">
          <button
            type="button"
            onClick={onBack}
            className="mt-0.5 p-2 rounded-xl bg-[#101319] border border-[#293A52] text-[#CBD5E1] hover:text-white hover:border-[#3294FF] transition"
            title="Back to Notutorr Agents"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="w-11 h-11 rounded-2xl bg-[#1677F8]/15 border border-[#1677F8]/30 text-[#38BDF8] flex items-center justify-center shrink-0">
            {renderAgentIcon(agent.icon, 'w-5 h-5')}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold font-figtree text-white">{agent.name}</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#172235] border border-[#293A52] text-[#94A3B8]">
                {agent.developmentStatus}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                  agent.operationalStatus === 'Active'
                    ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                    : agent.operationalStatus === 'Error'
                      ? 'bg-rose-500/15 border-rose-500/35 text-rose-300'
                      : 'bg-slate-500/15 border-slate-500/30 text-slate-300'
                }`}
              >
                {agent.operationalStatus}
              </span>
            </div>
            <p className="text-xs text-[#94A3B8] mt-1">{agent.purpose}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSaveAllConfig}
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold shadow-xs disabled:opacity-50 shrink-0"
        >
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
          Save Agent Configuration
        </button>
      </div>

      {/* Section Navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {DETAIL_TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border shrink-0 transition ${
              tab === id
                ? 'bg-[#1677F8] border-[#3294FF] text-white shadow-xs'
                : 'bg-[#141B26] border-[#1F2C3F] text-[#94A3B8] hover:text-white hover:border-[#293A52]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="rounded-2xl bg-[#141B26] border border-[#1F2C3F] p-5 sm:p-6">
        {tab === 'workspace' && isCaAgent && (
          <CaAgentWorkspace
            agent={agent}
            globalSettings={globalSettings}
            onRefreshParent={onRefresh}
            onNotify={onNotify}
          />
        )}

        {tab === 'workspace' && isProfessorAgent && (
          <NotutorrProfessorWorkspace
            agent={agent}
            globalSettings={globalSettings}
            onRefreshParent={onRefresh}
            onNotify={onNotify}
          />
        )}

        {tab === 'overview' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-xl bg-[#101319] border border-[#1F2C3F]">
                <div className="text-[11px] font-bold text-[#94A3B8] uppercase">Development</div>
                <div className="text-sm font-extrabold text-white mt-1">{agent.developmentStatus}</div>
              </div>
              <div className="p-4 rounded-xl bg-[#101319] border border-[#1F2C3F]">
                <div className="text-[11px] font-bold text-[#94A3B8] uppercase">Operational State</div>
                <div className="text-sm font-extrabold text-white mt-1">{agent.operationalStatus}</div>
              </div>
              <div className="p-4 rounded-xl bg-[#101319] border border-[#1F2C3F]">
                <div className="text-[11px] font-bold text-[#94A3B8] uppercase">Tasks Executed</div>
                <div className="text-sm font-extrabold text-[#38BDF8] mt-1">{agent.tasksExecutedCount}</div>
              </div>
              <div className="p-4 rounded-xl bg-[#101319] border border-[#1F2C3F]">
                <div className="text-[11px] font-bold text-[#94A3B8] uppercase">Last Activity</div>
                <div className="text-sm font-bold text-[#CBD5E1] mt-1">
                  {agent.lastActivityAt ? new Date(agent.lastActivityAt).toLocaleString() : 'Not Executed Yet'}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#101319] border border-[#1F2C3F] space-y-2">
              <div className="text-xs font-bold text-[#38BDF8] uppercase">Agent Charter & Category</div>
              <p className="text-sm text-[#E2E8F0]">{agent.description || 'No extended description provided.'}</p>
              <p className="text-xs text-[#94A3B8]">
                Category: <strong className="text-white">{agent.category}</strong> • Agent ID:{' '}
                <code className="text-[#38BDF8]">{agent.id}</code>
              </p>
            </div>

            {agent.developmentStatus === 'Not Built' && (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-xs text-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <strong>Pending Future Agent Integration:</strong> This agent is currently registered as{' '}
                  <strong>Not Built</strong>. Configuration, permissions, and audit history are ready; operational
                  activation remains blocked until development status moves to <strong>Ready for Testing</strong>.
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'responsibilities' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Assigned Responsibilities</h3>
              <span className="text-xs text-[#94A3B8]">{responsibilities.length} items</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newResp}
                onChange={(e) => setNewResp(e.target.value)}
                placeholder="Add responsibility..."
                className="flex-1 px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-xs text-white outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newResp.trim()) return;
                  setResponsibilities((r) => [...r, newResp.trim()]);
                  setNewResp('');
                }}
                className="px-4 py-2 rounded-xl bg-[#1677F8] text-white text-xs font-bold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            {responsibilities.length === 0 ? (
              <p className="text-xs text-[#94A3B8] py-4">No responsibilities configured yet.</p>
            ) : (
              <div className="space-y-2">
                {responsibilities.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] text-xs text-[#E2E8F0]"
                  >
                    <span>{item}</span>
                    <button
                      type="button"
                      onClick={() => setResponsibilities((r) => r.filter((_, i) => i !== idx))}
                      className="text-[#94A3B8] hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'capabilities' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Registered Capabilities</h3>
              <span className="text-xs text-[#94A3B8]">{capabilities.length} items</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newCap}
                onChange={(e) => setNewCap(e.target.value)}
                placeholder="Add capability..."
                className="flex-1 px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-xs text-white outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newCap.trim()) return;
                  setCapabilities((c) => [...c, newCap.trim()]);
                  setNewCap('');
                }}
                className="px-4 py-2 rounded-xl bg-[#1677F8] text-white text-xs font-bold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            {capabilities.length === 0 ? (
              <p className="text-xs text-[#94A3B8] py-4">No capabilities listed yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {capabilities.map((cap, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#CBD5E1]"
                  >
                    {cap}
                    <button
                      type="button"
                      onClick={() => setCapabilities((c) => c.filter((_, i) => i !== idx))}
                      className="text-[#94A3B8] hover:text-rose-400"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'configuration' && (
          <div className="space-y-5 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-[#CBD5E1] mb-1">Agent Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#CBD5E1] mb-1">Development Status</label>
                <select
                  value={devStatus}
                  onChange={(e) => setDevStatus(e.target.value as AgentDevelopmentStatus)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                >
                  <option value="Not Built">Not Built</option>
                  <option value="Under Development">Under Development</option>
                  <option value="Ready for Testing">Ready for Testing</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-[#CBD5E1] mb-1">Category</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#CBD5E1] mb-1">Purpose</label>
                <input
                  type="text"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-bold text-[#CBD5E1] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                />
              </div>
            </div>

            {/* AI Model & API Placeholders (no secrets in frontend!) */}
            <div className="p-4 rounded-xl bg-[#101319] border border-[#1F2C3F] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#38BDF8] flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5" /> AI Model & API Connection Placeholders
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  Credentials never stored in browser
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#94A3B8] mb-1">Provider Placeholder</label>
                  <input
                    type="text"
                    value={providerPlaceholder}
                    onChange={(e) => setProviderPlaceholder(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#141B26] border border-[#293A52] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[#94A3B8] mb-1">Model Placeholder</label>
                  <input
                    type="text"
                    value={modelPlaceholder}
                    onChange={(e) => setModelPlaceholder(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#141B26] border border-[#293A52] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[#94A3B8] mb-1">API Integration Status</label>
                  <input
                    type="text"
                    value={apiConnectionStatus}
                    onChange={(e) => setApiConnectionStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#141B26] border border-[#293A52] text-white"
                  />
                </div>
              </div>
            </div>

            {/* Execution & Notification Settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#101319] border border-[#1F2C3F] space-y-3">
                <div className="font-bold text-white">Execution Settings</div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#94A3B8] mb-1">Max Tasks / Run</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={maxTasksPerRun}
                      onChange={(e) => setMaxTasksPerRun(Number(e.target.value) || 1)}
                      className="w-full px-3 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[#94A3B8] mb-1">Timeout (sec)</label>
                    <input
                      type="number"
                      min={15}
                      max={600}
                      value={timeoutSeconds}
                      onChange={(e) => setTimeoutSeconds(Number(e.target.value) || 60)}
                      className="w-full px-3 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-[#CBD5E1] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requireAdminApproval}
                    onChange={(e) => setRequireAdminApproval(e.target.checked)}
                  />
                  Require admin approval before writing production records
                </label>
              </div>

              <div className="p-4 rounded-xl bg-[#101319] border border-[#1F2C3F] space-y-2.5">
                <div className="font-bold text-white">Notification Preferences</div>
                <label className="flex items-center gap-2 text-[#CBD5E1] cursor-pointer">
                  <input type="checkbox" checked={notifyOnError} onChange={(e) => setNotifyOnError(e.target.checked)} />
                  Notify on failure / Error state
                </label>
                <label className="flex items-center gap-2 text-[#CBD5E1] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyOnCompletion}
                    onChange={(e) => setNotifyOnCompletion(e.target.checked)}
                  />
                  Notify when task batch completes
                </label>
                <label className="flex items-center gap-2 text-[#CBD5E1] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyOnApproval}
                    onChange={(e) => setNotifyOnApproval(e.target.checked)}
                  />
                  Notify when agent requests approval
                </label>
              </div>
            </div>
          </div>
        )}

        {tab === 'permissions' && (
          <div className="space-y-5 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">Resource Permission Matrix</h3>
                <p className="text-[#94A3B8]">
                  Enforced server-side before any future agent action can touch a platform resource.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSavePermissions}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white font-bold"
              >
                <Save className="w-3.5 h-3.5" /> Save Permissions
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#1F2C3F]">
              <table className="w-full text-left">
                <thead className="bg-[#101319] text-[#94A3B8] border-b border-[#1F2C3F]">
                  <tr>
                    <th className="py-3 px-4">Resource</th>
                    {PERMISSION_TYPES.map((pt) => (
                      <th key={pt} className="py-3 px-3 text-center">
                        {pt}
                      </th>
                    ))}
                    <th className="py-3 px-3 text-center">Approval Req.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1F2C3F]">
                  {resourcesCatalog.map((res) => {
                    const row = permState[res.key] || { types: [], approvalRequired: true };
                    return (
                      <tr key={res.key} className="bg-[#141B26]">
                        <td className="py-3 px-4">
                          <div className="font-bold text-white flex items-center gap-1.5">
                            {res.label}
                            {res.sensitive && <Lock className="w-3 h-3 text-amber-400" />}
                          </div>
                          <div className="text-[11px] text-[#94A3B8]">{res.description}</div>
                        </td>
                        {PERMISSION_TYPES.map((pt) => {
                          const checked = row.types.includes(pt);
                          return (
                            <td key={pt} className="py-3 px-3 text-center">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => handleTogglePerm(res.key, pt)}
                                className="w-4 h-4 accent-[#1677F8] cursor-pointer"
                              />
                            </td>
                          );
                        })}
                        <td className="py-3 px-3 text-center">
                          <input
                            type="checkbox"
                            checked={row.approvalRequired}
                            onChange={(e) =>
                              setPermState((p) => ({
                                ...p,
                                [res.key]: { ...row, approvalRequired: e.target.checked },
                              }))
                            }
                            className="w-4 h-4 accent-amber-500 cursor-pointer"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Live Server Policy Check Tester */}
            <div className="p-4 rounded-xl bg-[#101319] border border-[#1F2C3F] flex flex-wrap items-center gap-3">
              <span className="font-bold text-[#38BDF8]">Verify Backend Enforcement:</span>
              <select
                value={testResource}
                onChange={(e) => setTestResource(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
              >
                {resourcesCatalog.map((r) => (
                  <option key={r.key} value={r.key}>
                    {r.label}
                  </option>
                ))}
              </select>
              <select
                value={testAction}
                onChange={(e) => setTestAction(e.target.value as Exclude<AgentPermissionType, 'Restricted'>)}
                className="px-2.5 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
              >
                <option value="Read">Read</option>
                <option value="Write">Write</option>
                <option value="Create">Create</option>
                <option value="Update">Update</option>
                <option value="Delete">Delete</option>
              </select>
              <button
                type="button"
                onClick={handleRunPermissionCheck}
                className="px-3 py-1.5 rounded-lg bg-[#172235] hover:bg-[#1E2E47] border border-[#293A52] text-white font-bold"
              >
                Check Policy
              </button>
              {testResult && (
                <span
                  className={`px-2.5 py-1 rounded-lg font-bold ${
                    testResult.allowed
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-rose-500/15 text-rose-300'
                  }`}
                >
                  {testResult.allowed ? 'ALLOWED' : 'BLOCKED'}: {testResult.reason}
                </span>
              )}
            </div>
          </div>
        )}

        {tab === 'tasks' && (
          <div className="space-y-3 text-xs">
            <h3 className="text-sm font-bold text-white">Task Execution History</h3>
            {agentTasks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#293A52] p-8 text-center text-[#94A3B8]">
                No tasks have been executed by {agent.name} yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="text-[#94A3B8] border-b border-[#1F2C3F]">
                    <tr>
                      <th className="py-2.5 px-3">Task ID</th>
                      <th className="py-2.5 px-3">Task Name</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Duration</th>
                      <th className="py-2.5 px-3">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1F2C3F]">
                    {agentTasks.map((t) => (
                      <tr key={t.id}>
                        <td className="py-2.5 px-3 font-mono">{t.id}</td>
                        <td className="py-2.5 px-3 font-semibold text-white">{t.taskName}</td>
                        <td className="py-2.5 px-3">{t.taskStatus}</td>
                        <td className="py-2.5 px-3">{t.executionDuration || '—'}</td>
                        <td className="py-2.5 px-3">{new Date(t.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'logs' && (
          <div className="space-y-3 text-xs">
            <h3 className="text-sm font-bold text-white">Audit & Activity Logs</h3>
            {agentLogs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#293A52] p-8 text-center text-[#94A3B8]">
                No activity events recorded for {agent.name} yet.
              </div>
            ) : (
              <div className="space-y-2">
                {agentLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3.5 rounded-xl bg-[#101319] border border-[#1F2C3F] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <span className="px-2 py-0.5 rounded bg-[#172235] text-[#38BDF8] font-mono text-[10px] mr-2">
                        {log.eventType}
                      </span>
                      <span className="text-[#E2E8F0]">{log.description}</span>
                    </div>
                    <span className="text-[11px] text-[#94A3B8] shrink-0">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'settings' && (
          <div className="space-y-5 text-xs">
            <div className="p-4 rounded-xl bg-[#101319] border border-[#1F2C3F] space-y-3">
              <div className="font-bold text-sm text-white">Operational Activation Control</div>
              <p className="text-[#94A3B8]">
                Development status (<strong className="text-white">{agent.developmentStatus}</strong>) and operational
                status (<strong className="text-white">{agent.operationalStatus}</strong>) are strictly separated.
                Activation requires <strong>Ready for Testing</strong>, explicit confirmation, and no active Emergency Stop.
              </p>
              <div className="flex flex-wrap gap-2.5">
                {agent.operationalStatus !== 'Active' ? (
                  <button
                    type="button"
                    disabled={saving || globalSettings.emergencyStopActive || agent.developmentStatus !== 'Ready for Testing'}
                    onClick={() => setShowActivateConfirm(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold disabled:opacity-40"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Activate Agent
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSetOperationalStatus('Inactive')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-bold"
                  >
                    <Power className="w-3.5 h-3.5" /> Deactivate Agent
                  </button>
                )}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 flex items-center justify-between gap-4">
              <div>
                <div className="font-bold text-rose-300">Delete Agent Record</div>
                <p className="text-[#94A3B8] mt-0.5">
                  Removes the agent configuration while preserving historical audit logs and task records.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onDeleteAgent(agent)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Agent
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Activation Confirmation Dialog */}
      {showActivateConfirm && (
        <div
          className="fixed inset-0 z-120 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setShowActivateConfirm(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#141B26] border border-[#293A52] p-6 space-y-4 text-xs"
          >
            <h4 className="text-base font-extrabold text-white">Confirm Agent Activation</h4>
            <p className="text-[#CBD5E1] leading-relaxed">
              Are you sure you want to mark <strong>{agent.name}</strong> as <strong>Active</strong>? An approval audit
              record will be logged under your administrator identity.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowActivateConfirm(false)}
                className="px-4 py-2 rounded-xl border border-[#293A52] text-[#CBD5E1] font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSetOperationalStatus('Active', true)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
              >
                Confirm Activation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
