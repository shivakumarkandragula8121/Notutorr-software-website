import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookMarked,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Cpu,
  Edit3,
  FileText,
  Filter,
  Globe,
  GraduationCap,
  History,
  Inbox,
  Layers,
  LayoutDashboard,
  Loader2,
  Pause,
  Play,
  Plus,
  Power,
  RefreshCw,
  Rss,
  Save,
  Send,
  Settings,
  Shield,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import { agentsService } from '../../../../../services/agentsService';
import { caIntelligenceService } from '../../../../../services/caIntelligenceService';
import {
  CA_PIPELINE_STAGES,
  type CaAgentFeedback,
  type CaGeneratedArticle,
  type CaHierarchyTier,
  type CaIntelligenceWorkspacePayload,
  type CaPriorityTier,
  type CaTrainingDocument,
} from '../../../../../types/caIntelligence';
import type { AgentGlobalSettings, NotutorrAgent } from '../../../../../types/agents';
import { CaPackageReviewModal } from './CaPackageReviewModal';

type CaSectionId =
  | 'overview'
  | 'sources'
  | 'queue'
  | 'screening'
  | 'analysis'
  | 'drafts'
  | 'mcqs'
  | 'mains'
  | 'pending_approval'
  | 'published'
  | 'history'
  | 'training'
  | 'settings';

const CA_NAV_ITEMS: Array<{ id: CaSectionId; label: string; Icon: React.ComponentType<any> }> = [
  { id: 'overview', label: '1. Overview', Icon: LayoutDashboard },
  { id: 'sources', label: '2. News Sources', Icon: Rss },
  { id: 'queue', label: '3. Research Queue', Icon: Inbox },
  { id: 'screening', label: '4. News Screening', Icon: Filter },
  { id: 'analysis', label: '5. AI Analysis', Icon: Compass },
  { id: 'drafts', label: '6. Content Drafts', Icon: FileText },
  { id: 'mcqs', label: '7. Prelims MCQs', Icon: CheckCircle2 },
  { id: 'mains', label: '8. Mains Questions', Icon: GraduationCap },
  { id: 'pending_approval', label: '9. Pending Approval', Icon: ClipboardCheck },
  { id: 'published', label: '10. Published Articles', Icon: Globe },
  { id: 'history', label: '11. Research History', Icon: History },
  { id: 'training', label: '12. Agent Training', Icon: BookMarked },
  { id: 'settings', label: '13. Settings', Icon: Settings },
];

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

interface CaIntelligenceWorkspaceProps {
  agent: NotutorrAgent;
  globalSettings: AgentGlobalSettings;
  onRefreshParent: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}

export const CaIntelligenceWorkspace: React.FC<CaIntelligenceWorkspaceProps> = ({
  agent,
  globalSettings,
  onRefreshParent,
  onNotify,
}) => {
  const [activeNav, setActiveNav] = useState<CaSectionId>('overview');
  const [ws, setWs] = useState<CaIntelligenceWorkspacePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [activating, setActivating] = useState(false);

  // Research launch state
  const [targetDate, setTargetDate] = useState(getTodayDateString);
  const [researchMode, setResearchMode] = useState<'feeds' | 'extract'>('feeds');
  const [manualHeadline, setManualHeadline] = useState('');
  const [manualSourceName, setManualSourceName] = useState('Press Information Bureau (PIB)');
  const [manualSourceUrl, setManualSourceUrl] = useState('');
  const [manualExtract, setManualExtract] = useState('');
  const [runningPipeline, setRunningPipeline] = useState(false);

  // New source state
  const [newSrcName, setNewSrcName] = useState('');
  const [newSrcCat, setNewSrcCat] = useState('Custom');
  const [newSrcTier, setNewSrcTier] = useState<CaHierarchyTier>('Research & International');
  const [newSrcFeedUrl, setNewSrcFeedUrl] = useState('');
  const [newSrcSiteUrl, setNewSrcSiteUrl] = useState('');

  // Training / Feedback forms
  const [trTitle, setTrTitle] = useState('');
  const [trCat, setTrCat] = useState<CaTrainingDocument['docCategory']>('Editorial Guideline');
  const [trSubject, setTrSubject] = useState('General Studies');
  const [trContent, setTrContent] = useState('');
  const [fbType, setFbType] = useState<CaAgentFeedback['feedbackType']>('Editorial Standard');
  const [fbScope, setFbScope] = useState('All Subjects');
  const [fbText, setFbText] = useState('');

  // Editable Scoring Settings
  const [settingsDraft, setSettingsDraft] = useState<CaIntelligenceWorkspacePayload['settings'] | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  // Review Modal
  const [reviewArticleId, setReviewArticleId] = useState<string | null>(null);
  const [selectedAnalysisArticleId, setSelectedAnalysisArticleId] = useState<string>('');
  const [expandedOutlineId, setExpandedOutlineId] = useState<string | null>(null);

  const loadWorkspace = async () => {
    setLoading(true);
    try {
      const payload = await caIntelligenceService.fetchWorkspace();
      setWs(payload);
      setSettingsDraft(payload.settings);
      if (!selectedAnalysisArticleId && payload.articles.length > 0) {
        setSelectedAnalysisArticleId(payload.articles[0].id);
      }
    } catch (err: any) {
      onNotify('error', err?.message || 'Failed to load CA Intelligence Workspace');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, [agent.id, agent.operationalStatus, globalSettings.emergencyStopActive]);

  const activeRunningSession = useMemo(
    () => ws?.sessions.find((s) => s.status === 'Running' || s.status === 'Paused') || null,
    [ws],
  );
  const latestSession = ws?.sessions[0] || null;
  const reviewArticle = useMemo(
    () => ws?.articles.find((a) => a.id === reviewArticleId) || null,
    [ws, reviewArticleId],
  );
  const analysisArticle = useMemo(
    () => ws?.articles.find((a) => a.id === selectedAnalysisArticleId) || ws?.articles[0] || null,
    [ws, selectedAnalysisArticleId],
  );

  const handleActivate = async () => {
    setActivating(true);
    try {
      await agentsService.updateAgent(agent.id, {
        developmentStatus: 'Ready for Testing',
        operationalStatus: 'Active',
        confirmActivation: true,
      });
      await Promise.all([onRefreshParent(), loadWorkspace()]);
      onNotify('success', 'Notutorr Senior Current Affairs Faculty activated.');
    } catch (err: any) {
      onNotify('error', err?.message || 'Activation failed');
    } finally {
      setActivating(false);
    }
  };

  const handleStartResearch = async () => {
    if (researchMode === 'extract' && manualExtract.trim().length < 25) {
      onNotify('error', 'Provide at least 25 characters of authorized source extract in Extract mode.');
      return;
    }
    setRunningPipeline(true);
    try {
      const res = await caIntelligenceService.startResearch({
        targetDate,
        ...(researchMode === 'extract'
          ? { manualHeadline, manualSourceName, manualSourceUrl, manualExtract }
          : {}),
      });
      if (researchMode === 'extract') {
        setManualHeadline('');
        setManualExtract('');
      }
      await Promise.all([onRefreshParent(), loadWorkspace()]);
      onNotify(
        'success',
        `15-Stage Pipeline complete: ${res.generatedArticleIds.length} package(s) awaiting Admin Approval.`,
      );
      if (res.generatedArticleIds.length > 0) setActiveNav('pending_approval');
    } catch (err: any) {
      await Promise.all([onRefreshParent(), loadWorkspace()]);
      onNotify('error', err?.message || 'Research pipeline failed');
    } finally {
      setRunningPipeline(false);
    }
  };

  const handlePauseToggle = async () => {
    if (!ws) return;
    const next = ws.settings.agentRunState === 'Paused' ? 'Idle' : 'Paused';
    await caIntelligenceService.setPauseResume(next);
    await loadWorkspace();
    onNotify('success', next === 'Paused' ? 'CA Agent Paused.' : 'CA Agent Resumed.');
  };

  const handleStopCurrentTask = async () => {
    if (!activeRunningSession) return;
    await caIntelligenceService.controlSession(activeRunningSession.id, 'stop');
    onNotify('success', 'Stop signal dispatched to active research session.');
  };

  if (loading && !ws) {
    return (
      <div className="flex items-center justify-center py-20 gap-2 text-xs text-[#94A3B8]">
        <Loader2 className="w-5 h-5 animate-spin text-[#1677F8]" /> Loading Notutorr Senior Current Affairs Intelligence...
      </div>
    );
  }
  if (!ws) return null;

  const weightTotal = settingsDraft
    ? Object.values(settingsDraft.weights).reduce((a, b) => a + Number(b || 0), 0)
    : 100;

  return (
    <div className="space-y-5 text-xs">
      {/* Top Senior Faculty Command Header */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#101319] border border-[#1F2C3F] flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#1677F8]/15 border border-[#1677F8]/35 text-[#38BDF8] text-[10px] font-extrabold uppercase tracking-wider">
              NOTUTORR SENIOR CURRENT AFFAIRS FACULTY
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${ws.aiConfigured ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>
              {ws.aiConfigured ? 'Server AI Ready' : 'GEMINI_API_KEY Missing'}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#172235] text-[#CBD5E1] text-[10px] font-bold">
              {ws.settings.agentRunState === 'Paused' ? 'PAUSED' : agent.operationalStatus.toUpperCase()}
            </span>
          </div>
          <p className="text-[#94A3B8] text-[11px]">
            Chief UPSC Current Affairs Researcher, Senior Faculty, Editorial Head &amp; Examination Question Setter · Mandatory Admin Approval Enforced
          </p>
        </div>

        {/* Operational Controls: Start Research | Pause/Resume | Stop | Configure Schedule */}
        <div className="flex flex-wrap items-center gap-2">
          {agent.operationalStatus !== 'Active' && (
            <button
              type="button"
              disabled={activating || globalSettings.emergencyStopActive}
              onClick={handleActivate}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold disabled:opacity-40 cursor-pointer"
            >
              <Power className="w-3.5 h-3.5" /> Activate Agent
            </button>
          )}
          <button
            type="button"
            disabled={runningPipeline || !ws.permissionStatus.allowed || !ws.aiConfigured || ws.settings.agentRunState === 'Paused'}
            onClick={handleStartResearch}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white font-extrabold disabled:opacity-40 cursor-pointer"
          >
            {runningPipeline ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            {runningPipeline ? 'Running 15-Stage Pipeline...' : 'Start Research'}
          </button>
          <button
            type="button"
            onClick={handlePauseToggle}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#172235] hover:bg-[#1E2E47] border border-[#293A52] text-white font-bold cursor-pointer"
          >
            <Pause className="w-3.5 h-3.5 text-amber-300" />
            {ws.settings.agentRunState === 'Paused' ? 'Resume Agent' : 'Pause Agent'}
          </button>
          <button
            type="button"
            disabled={!activeRunningSession}
            onClick={handleStopCurrentTask}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-950/50 border border-rose-500/35 text-rose-300 font-bold disabled:opacity-35 cursor-pointer"
          >
            <Square className="w-3 h-3" /> Stop Current Task
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('settings')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-[#CBD5E1] font-bold cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5 text-[#38BDF8]" /> Configure Schedule
          </button>
        </div>
      </div>

      {/* Section Navigation + Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* 13-Section Vertical Sidebar inside Current Affairs Agent */}
        <aside className="lg:col-span-3 rounded-2xl bg-[#101319] border border-[#1F2C3F] p-2.5 space-y-1">
          {CA_NAV_ITEMS.map(({ id, label, Icon }) => {
            const countBadge =
              id === 'pending_approval'
                ? ws.stats.pendingApproval
                : id === 'drafts'
                  ? ws.stats.draftsGenerated
                  : id === 'mcqs'
                    ? ws.stats.mcqsGenerated
                    : id === 'mains'
                      ? ws.stats.mainsQuestionsGenerated
                      : id === 'published'
                        ? ws.stats.articlesPublished
                        : null;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveNav(id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-bold text-left transition cursor-pointer ${
                  activeNav === id
                    ? 'bg-[#1677F8] text-white shadow-xs'
                    : 'text-[#94A3B8] hover:text-white hover:bg-[#172235]'
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{label}</span>
                </span>
                {countBadge !== null && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                      activeNav === id ? 'bg-white/20 text-white' : 'bg-[#141B26] text-[#CBD5E1]'
                    }`}
                  >
                    {countBadge}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Active Section Body */}
        <div className="lg:col-span-9 space-y-5 min-w-0">
          {/* 1. OVERVIEW */}
          {activeNav === 'overview' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {[
                  { label: 'News Discovered Today', val: ws.stats.newsDiscoveredToday },
                  { label: 'News Shortlisted', val: ws.stats.newsShortlisted },
                  { label: 'Priority A Articles', val: ws.stats.priorityAArticles },
                  { label: 'Priority B Articles', val: ws.stats.priorityBArticles },
                  { label: 'Drafts Generated', val: ws.stats.draftsGenerated },
                  { label: 'MCQs Generated', val: ws.stats.mcqsGenerated },
                  { label: 'Mains Qs Generated', val: ws.stats.mainsQuestionsGenerated },
                  { label: 'Pending Approval', val: ws.stats.pendingApproval },
                  { label: 'Articles Published', val: ws.stats.articlesPublished },
                  { label: 'Failed Tasks', val: ws.stats.failedTasks },
                ].map((s) => (
                  <div key={s.label} className="p-3.5 rounded-xl bg-[#101319] border border-[#1F2C3F]">
                    <div className="text-[10px] font-bold uppercase text-[#94A3B8] truncate">{s.label}</div>
                    <div className="text-2xl font-extrabold text-white mt-1">{s.val}</div>
                  </div>
                ))}
              </div>

              {/* 15-Stage Pipeline Sequence */}
              <div className="p-5 rounded-2xl bg-[#101319] border border-[#1F2C3F] space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#38BDF8]" />
                    Daily Research Pipeline Sequence ({latestSession ? latestSession.status : 'Ready'})
                  </h3>
                  <button type="button" onClick={loadWorkspace} className="text-[#38BDF8] inline-flex items-center gap-1 font-bold">
                    <RefreshCw className="w-3 h-3" /> Refresh
                  </button>
                </div>
                {latestSession?.status === 'Failed' && latestSession.errorMessage && (
                  <div className="rounded-xl bg-rose-950/35 border border-rose-500/40 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-rose-200">
                    <div>
                      <span className="font-extrabold text-rose-300">Stage Failure ({latestSession.currentStage}): </span>
                      <span>{latestSession.errorMessage}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveNav('history')}
                      className="px-2.5 py-1 rounded-lg bg-rose-600/30 border border-rose-400/40 text-white font-bold text-[11px] shrink-0 cursor-pointer"
                    >
                      Inspect Logs
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-5 gap-2">
                  {CA_PIPELINE_STAGES.map((stageName, i) => {
                    const rec = latestSession?.stages.find((s) => s.stage === stageName);
                    const st = rec?.status || 'Pending';
                    return (
                      <div
                        key={stageName}
                        className={`p-2.5 rounded-xl border text-[10px] space-y-1 ${
                          st === 'Completed'
                            ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                            : st === 'Running'
                              ? 'bg-sky-950/40 border-sky-400/50 text-sky-200'
                              : st === 'Failed'
                                ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                                : 'bg-[#141B26] border-[#1F2C3F] text-[#94A3B8]'
                        }`}
                      >
                        <div className="font-bold">
                          {i + 1}. {stageName}
                        </div>
                        <div className="opacity-80">{st}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* 2. NEWS SOURCES */}
          {activeNav === 'sources' && (
            <div className="p-5 rounded-2xl bg-[#101319] border border-[#1F2C3F] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold text-white">Authorized UPSC Research Sources</h3>
                  <p className="text-[#94A3B8]">
                    Source hierarchy: Newspapers identify developments · Government/Constitutional primary sources verify facts · Research reports add depth.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {ws.sources.map((src) => (
                  <div key={src.id} className="p-3.5 rounded-xl bg-[#141B26] border border-[#1F2C3F] flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={src.isEnabled}
                          onChange={async (e) => {
                            await caIntelligenceService.saveSource({ ...src, isEnabled: e.target.checked });
                            await loadWorkspace();
                          }}
                          className="accent-[#1677F8]"
                        />
                        <span className="font-bold text-white truncate">{src.name}</span>
                      </div>
                      <div className="text-[10px] text-[#38BDF8]">
                        {src.hierarchyTier} · {src.category}
                      </div>
                      <div className="text-[10px] text-[#778397] truncate">
                        {src.feedUrl || src.websiteUrl || 'Manual extract reference source'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await caIntelligenceService.deleteSource(src.id);
                        await loadWorkspace();
                      }}
                      className="p-1 text-[#94A3B8] hover:text-rose-400"
                      title="Remove Source"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-[#141B26] border border-[#293A52] grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={newSrcName}
                  onChange={(e) => setNewSrcName(e.target.value)}
                  placeholder="Source Name (e.g. SEBI Press Releases)"
                  className="px-3 py-2 rounded-lg bg-[#0B111C] border border-[#293A52] text-white"
                />
                <select
                  value={newSrcTier}
                  onChange={(e) => setNewSrcTier(e.target.value as CaHierarchyTier)}
                  className="px-3 py-2 rounded-lg bg-[#0B111C] border border-[#293A52] text-white"
                >
                  <option value="Primary Daily">Primary Daily</option>
                  <option value="Government & Constitutional">Government &amp; Constitutional</option>
                  <option value="Research & International">Research &amp; International</option>
                </select>
                <input
                  type="url"
                  value={newSrcFeedUrl}
                  onChange={(e) => setNewSrcFeedUrl(e.target.value)}
                  placeholder="Authorized RSS/Atom URL (optional)"
                  className="px-3 py-2 rounded-lg bg-[#0B111C] border border-[#293A52] text-white"
                />
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={newSrcSiteUrl}
                    onChange={(e) => setNewSrcSiteUrl(e.target.value)}
                    placeholder="Official Website URL"
                    className="flex-1 px-3 py-2 rounded-lg bg-[#0B111C] border border-[#293A52] text-white"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newSrcName.trim()) return;
                      await caIntelligenceService.saveSource({
                        name: newSrcName,
                        category: newSrcCat,
                        hierarchyTier: newSrcTier,
                        feedUrl: newSrcFeedUrl,
                        websiteUrl: newSrcSiteUrl,
                        isEnabled: true,
                        isAuthorized: true,
                      });
                      setNewSrcName('');
                      setNewSrcFeedUrl('');
                      setNewSrcSiteUrl('');
                      await loadWorkspace();
                    }}
                    className="px-4 py-2 rounded-lg bg-[#1677F8] text-white font-bold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 3. RESEARCH QUEUE */}
          {activeNav === 'queue' && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-[#101319] border border-[#1F2C3F] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-white">Launch Research Session</h3>
                  <div className="inline-flex rounded-xl bg-[#141B26] border border-[#293A52] p-1">
                    <button
                      type="button"
                      onClick={() => setResearchMode('feeds')}
                      className={`px-3 py-1 rounded-lg font-bold ${researchMode === 'feeds' ? 'bg-[#1677F8] text-white' : 'text-[#94A3B8]'}`}
                    >
                      Authorized RSS Feeds
                    </button>
                    <button
                      type="button"
                      onClick={() => setResearchMode('extract')}
                      className={`px-3 py-1 rounded-lg font-bold ${researchMode === 'extract' ? 'bg-[#1677F8] text-white' : 'text-[#94A3B8]'}`}
                    >
                      Authorized Source Extract
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-[#94A3B8] mb-1">Target Research Date</label>
                    <input
                      type="date"
                      value={targetDate}
                      onChange={(e) => setTargetDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                    />
                  </div>
                  {researchMode === 'extract' && (
                    <>
                      <div>
                        <label className="block font-bold text-[#94A3B8] mb-1">Original Headline</label>
                        <input
                          type="text"
                          value={manualHeadline}
                          onChange={(e) => setManualHeadline(e.target.value)}
                          placeholder="e.g. RBI MPC Holds Repo Rate"
                          className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-[#94A3B8] mb-1">Source Name</label>
                        <input
                          type="text"
                          value={manualSourceName}
                          onChange={(e) => setManualSourceName(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                        />
                      </div>
                    </>
                  )}
                </div>
                {researchMode === 'extract' && (
                  <div className="space-y-2">
                    <input
                      type="url"
                      value={manualSourceUrl}
                      onChange={(e) => setManualSourceUrl(e.target.value)}
                      placeholder="Original Official URL"
                      className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                    />
                    <textarea
                      rows={4}
                      value={manualExtract}
                      onChange={(e) => setManualExtract(e.target.value)}
                      placeholder="Paste authorized extract or official PIB/RBI press brief..."
                      className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                    />
                  </div>
                )}
                <button
                  type="button"
                  disabled={runningPipeline}
                  onClick={handleStartResearch}
                  className="px-5 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white font-extrabold inline-flex items-center gap-2 disabled:opacity-45"
                >
                  {runningPipeline ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                  Execute Full 15-Stage Pipeline
                </button>
              </div>

              <div className="p-5 rounded-2xl bg-[#101319] border border-[#1F2C3F] space-y-3">
                <h4 className="text-sm font-bold text-white">Collected Source Items ({ws.sourceArticles.length})</h4>
                {ws.sourceArticles.length === 0 ? (
                  <p className="text-[#94A3B8] py-4">No source items collected yet.</p>
                ) : (
                  <div className="space-y-2 max-h-[380px] overflow-y-auto">
                    {ws.sourceArticles.map((sa) => (
                      <div key={sa.id} className="p-3 rounded-xl bg-[#141B26] border border-[#1F2C3F] flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-[10px]">
                            <span className="font-bold text-[#38BDF8]">{sa.sourceName}</span>
                            <span className="px-1.5 py-0.5 rounded bg-[#172235]">{sa.verificationStatus}</span>
                            {sa.isDuplicate && <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">Duplicate Removed</span>}
                          </div>
                          <div className="font-bold text-white truncate mt-0.5">{sa.originalHeadline}</div>
                        </div>
                        <span className="text-[10px] text-[#94A3B8] shrink-0">{sa.researchDate}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 4. NEWS SCREENING */}
          {activeNav === 'screening' && (
            <div className="p-5 rounded-2xl bg-[#101319] border border-[#1F2C3F] space-y-3">
              <h3 className="text-sm font-extrabold text-white">100-Point UPSC Relevance Screening &amp; Priority Classification</h3>
              {ws.shortlistedNews.length === 0 ? (
                <p className="text-[#94A3B8] py-6">No screened news records yet. Run research to populate scores.</p>
              ) : (
                <div className="space-y-3">
                  {ws.shortlistedNews.map((item) => (
                    <div key={item.id} className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#1677F8]/20 text-[#38BDF8] font-extrabold">
                            Score: {item.totalScore}/100
                          </span>
                          <select
                            value={item.priorityTier}
                            onChange={async (e) => {
                              await caIntelligenceService.overridePriority(item.id, e.target.value as CaPriorityTier);
                              await loadWorkspace();
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#0B111C] border border-[#293A52] text-white font-bold"
                          >
                            <option value="Priority A">Priority A — Essential</option>
                            <option value="Priority B">Priority B — Important</option>
                            <option value="Priority C">Priority C — Background</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </div>
                        <span className="text-[11px] text-[#94A3B8]">{item.sourceName}</span>
                      </div>
                      <div className="font-extrabold text-sm text-white">{item.headline}</div>
                      <p className="text-[#CBD5E1]">{item.screeningRationale}</p>
                      <div className="grid grid-cols-2 sm:grid-cols-7 gap-1.5 text-[10px] text-center">
                        {[
                          ['Syllabus /25', item.scoreSyllabusRelevance],
                          ['Exam /20', item.scoreExamPotential],
                          ['National /15', item.scoreNationalImportance],
                          ['Concept /15', item.scoreConceptualDepth],
                          ['Current /10', item.scoreCurrentSignificance],
                          ['Static /10', item.scoreStaticConnection],
                          ['LongTerm /5', item.scoreLongTerm],
                        ].map(([lbl, v]) => (
                          <div key={String(lbl)} className="p-1.5 rounded bg-[#101319] border border-[#1F2C3F]">
                            <div className="text-[#94A3B8]">{lbl}</div>
                            <strong className="text-white">{v}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 5. AI ANALYSIS */}
          {activeNav === 'analysis' && (
            <div className="p-5 rounded-2xl bg-[#101319] border border-[#1F2C3F] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-extrabold text-white">Senior Faculty Intelligence, Static-Dynamic &amp; Exam Angles</h3>
                {ws.articles.length > 0 && (
                  <select
                    value={analysisArticle?.id || ''}
                    onChange={(e) => setSelectedAnalysisArticleId(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-white max-w-sm"
                  >
                    {ws.articles.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.title}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              {!analysisArticle ? (
                <p className="text-[#94A3B8] py-6">Generate a draft package first to inspect Static-Dynamic Mapping, Faculty Teaching Notes &amp; Exam Angles.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-2">
                    <div className="font-bold text-[#38BDF8]">UPSC Syllabus &amp; Static-Dynamic Bridge</div>
                    <p><strong>Papers:</strong> {(analysisArticle.syllabusMapping.papers || []).join(', ')}</p>
                    <p><strong>Topics:</strong> {(analysisArticle.syllabusMapping.topics || []).join(' • ')}</p>
                    <p><strong>Static Link:</strong> {analysisArticle.staticDynamic.staticSyllabusConnection}</p>
                    <p><strong>Dynamic Change:</strong> {analysisArticle.staticDynamic.dynamicDevelopment}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-2">
                    <div className="font-bold text-[#38BDF8]">Potential UPSC Examination Angles</div>
                    <p><strong>Prelims Angles:</strong> {(analysisArticle.examAngles.prelimsAngles || []).join(' • ')}</p>
                    <p><strong>Mains Angles:</strong> {(analysisArticle.examAngles.mainsAngles || []).join(' • ')}</p>
                    <p><strong>Conceptual Traps:</strong> {(analysisArticle.examAngles.conceptualTraps || []).join(' • ')}</p>
                  </div>
                  <div className="md:col-span-2 p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-2">
                    <div className="font-bold text-amber-300">Senior Faculty Classroom Explanation</div>
                    <p><strong>Underlying Concept:</strong> {analysisArticle.teachingNotes.underlyingConcept}</p>
                    <p><strong>How UPSC Frames Questions:</strong> {analysisArticle.teachingNotes.howUpscFramesQuestions}</p>
                    <p><strong>Faculty Analogy:</strong> {analysisArticle.teachingNotes.analogiesAndExamples}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 6. CONTENT DRAFTS & 9. PENDING APPROVAL */}
          {(activeNav === 'drafts' || activeNav === 'pending_approval') && (
            <div className="p-5 rounded-2xl bg-[#101319] border border-[#1F2C3F] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-white">
                    {activeNav === 'pending_approval' ? 'Pending Administrator Approval Queue' : 'All Generated Current Affairs Draft Packages'}
                  </h3>
                  <p className="text-[11px] text-[#94A3B8]">
                    Mandatory Governance Rule: Nothing publishes to Notutorr Current Affairs without explicit Admin sign-off.
                  </p>
                </div>
              </div>

              {(activeNav === 'pending_approval'
                ? ws.articles.filter((a) => a.approvalStatus !== 'Published' && a.approvalStatus !== 'Rejected')
                : ws.articles
              ).length === 0 ? (
                <div className="p-8 rounded-xl border border-dashed border-[#293A52] text-center text-[#94A3B8]">
                  No packages in this queue.
                </div>
              ) : (
                <div className="space-y-3">
                  {(activeNav === 'pending_approval'
                    ? ws.articles.filter((a) => a.approvalStatus !== 'Published' && a.approvalStatus !== 'Rejected')
                    : ws.articles
                  ).map((art) => (
                    <div key={art.id} className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[10px]">
                          <span className="px-2 py-0.5 rounded bg-[#1677F8]/20 text-[#38BDF8] font-bold">{art.priorityTier}</span>
                          <span className="px-2 py-0.5 rounded bg-[#172235] text-white font-bold">{art.gsPaper} · {art.subject}</span>
                          <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-bold">{art.approvalStatus}</span>
                          <span className="text-[#94A3B8]">v{art.versionNumber} · QA {art.qaReport?.completenessScore ?? 0}%</span>
                        </div>
                        <h4 className="text-sm font-extrabold text-white truncate">{art.title}</h4>
                        <p className="text-[11px] text-[#94A3B8] truncate">{art.sections.whyInNews}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setReviewArticleId(art.id)}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#172235] hover:bg-[#1E2E47] border border-[#293A52] text-white font-bold"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-[#38BDF8]" /> Review &amp; Edit
                        </button>
                        {art.approvalStatus !== 'Published' && (
                          <button
                            type="button"
                            onClick={async () => {
                              await caIntelligenceService.submitApproval(art.id, 'Approve and Publish', 'Quick publish after review');
                              await loadWorkspace();
                              onNotify('success', `Published "${art.title}" to Current Affairs!`);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                          >
                            <Send className="w-3.5 h-3.5" /> Approve &amp; Publish
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 7. PRELIMS MCQS */}
          {activeNav === 'mcqs' && (
            <div className="p-5 rounded-2xl bg-[#101319] border border-[#1F2C3F] space-y-3">
              <h3 className="text-sm font-extrabold text-white">Generated Prelims MCQs ({ws.mcqs.length})</h3>
              {ws.mcqs.length === 0 ? (
                <p className="text-[#94A3B8] py-6">No Prelims MCQs generated yet.</p>
              ) : (
                <div className="space-y-3">
                  {ws.mcqs.map((m) => (
                    <div key={m.id} className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-[#1677F8]/20 text-[#38BDF8] font-bold">{m.questionFormat}</span>
                          <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-bold">{m.difficultyLevel}</span>
                          <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-bold">{m.approvalStatus}</span>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await caIntelligenceService.decideQuestionApproval('mcq', m.id, 'Approved');
                            await loadWorkspace();
                          }}
                          className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold"
                        >
                          Approve MCQ
                        </button>
                      </div>
                      <p className="font-bold text-white whitespace-pre-line">{m.question}</p>
                      <p className="text-[#94A3B8]">Answer: <strong className="text-emerald-300">{m.correctAnswer}</strong> — {m.detailedExplanation}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 8. MAINS QUESTIONS */}
          {activeNav === 'mains' && (
            <div className="p-5 rounded-2xl bg-[#101319] border border-[#1F2C3F] space-y-3">
              <h3 className="text-sm font-extrabold text-white">Generated Mains Questions &amp; Model Answer Outlines ({ws.mainsQuestions.length})</h3>
              {ws.mainsQuestions.length === 0 ? (
                <p className="text-[#94A3B8] py-6">No Mains questions generated yet.</p>
              ) : (
                <div className="space-y-3">
                  {ws.mainsQuestions.map((q) => {
                    const out = ws.outlines.find((o) => o.mainsQuestionId === q.id);
                    const open = expandedOutlineId === q.id;
                    return (
                      <div key={q.id} className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                          <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold">
                            {q.marks} Marks · {q.suggestedWordLimit} Words · {q.directiveVerb}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setExpandedOutlineId(open ? null : q.id)}
                              className="px-2.5 py-1 rounded bg-[#172235] text-[#38BDF8] font-bold"
                            >
                              {open ? 'Hide Model Outline' : 'View Model Outline'}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await caIntelligenceService.decideQuestionApproval('mains', q.id, 'Approved');
                                await loadWorkspace();
                              }}
                              className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold"
                            >
                              Approve
                            </button>
                          </div>
                        </div>
                        <p className="font-bold text-white text-sm">{q.question}</p>
                        {open && out && (
                          <div className="p-3 rounded-xl bg-[#101319] border border-[#1F2C3F] space-y-1 text-[#CBD5E1]">
                            <p><strong>Intro:</strong> {out.introduction}</p>
                            <p><strong>Arguments:</strong> {(out.mainArguments || []).join(' • ')}</p>
                            <p><strong>Way Forward:</strong> {out.wayForward}</p>
                            <p><strong>Conclusion:</strong> {out.conclusion}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 10. PUBLISHED ARTICLES */}
          {activeNav === 'published' && (
            <div className="p-5 rounded-2xl bg-[#101319] border border-[#1F2C3F] space-y-3">
              <h3 className="text-sm font-extrabold text-white">Published to Notutorr Current Affairs ({ws.publishedArticles.length})</h3>
              {ws.publishedArticles.length === 0 ? (
                <p className="text-[#94A3B8] py-6">No approved packages have been published to students yet.</p>
              ) : (
                <div className="space-y-2">
                  {ws.publishedArticles.map((p) => (
                    <div key={p.id} className="p-3.5 rounded-xl bg-[#141B26] border border-[#1F2C3F] flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-white block">{p.title}</span>
                        <span className="text-[11px] text-[#94A3B8]">
                          {p.gsPaper} · {p.subject} · Capsule ID: <code>{p.currentAffairsCapsuleId}</code>
                        </span>
                      </div>
                      <span className="text-[11px] text-emerald-300 font-bold">Published {p.publishedDate} by {p.publishedBy}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 11. RESEARCH HISTORY */}
          {activeNav === 'history' && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-[#101319] border border-[#1F2C3F] space-y-3">
                <h3 className="text-sm font-extrabold text-white">Research Sessions ({ws.sessions.length})</h3>
                {ws.sessions.length === 0 ? (
                  <p className="text-[#94A3B8]">No research sessions executed yet.</p>
                ) : (
                  ws.sessions.map((ses) => (
                    <div key={ses.id} className="p-3.5 rounded-xl bg-[#141B26] border border-[#1F2C3F] flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-white">{ses.targetDate}</span> · <span className="text-[#38BDF8]">{ses.status}</span>
                        <div className="text-[11px] text-[#94A3B8]">
                          Discovered: {ses.discoveredCount} · Duplicates Removed: {ses.duplicatesRemovedCount} · Priority A: {ses.priorityACount} · Priority B: {ses.priorityBCount}
                        </div>
                      </div>
                      <span className="text-[11px] text-[#94A3B8]">{new Date(ses.startedAt).toLocaleString()}</span>
                    </div>
                  ))
                )}
              </div>

              <div className="p-5 rounded-2xl bg-[#101319] border border-[#1F2C3F] space-y-2">
                <h3 className="text-sm font-extrabold text-white">Stage Execution Logs ({ws.executionLogs.length})</h3>
                <div className="max-h-[300px] overflow-y-auto space-y-1.5">
                  {ws.executionLogs.map((l) => (
                    <div key={l.id} className="p-2.5 rounded-lg bg-[#141B26] border border-[#1F2C3F] flex justify-between gap-2">
                      <span><strong className="text-[#38BDF8]">[{l.stageName}]</strong> {l.message}</span>
                      <span className="text-[#778397] shrink-0">{new Date(l.createdAt).toLocaleTimeString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 12. AGENT TRAINING */}
          {activeNav === 'training' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-sky-950/25 border border-sky-400/25 text-sky-200">
                <strong>Retrieval &amp; Versioned Context Policy:</strong> Uploaded reference documents and administrator editorial feedback are injected dynamically as retrieved context during screening &amp; generation (they do not fine-tune base model weights).
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-[#101319] border border-[#1F2C3F] space-y-3">
                  <h3 className="text-sm font-extrabold text-white">Add Reference Library Document</h3>
                  <input
                    type="text"
                    value={trTitle}
                    onChange={(e) => setTrTitle(e.target.value)}
                    placeholder="Document Title (e.g. Official UPSC Mains GS-2 Syllabus)"
                    className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={trCat}
                      onChange={(e) => setTrCat(e.target.value as CaTrainingDocument['docCategory'])}
                      className="px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                    >
                      <option value="UPSC Syllabus">UPSC Syllabus</option>
                      <option value="Prelims PYQs">Prelims PYQs</option>
                      <option value="Mains PYQs">Mains PYQs</option>
                      <option value="Official Report">Official Report</option>
                      <option value="Government Policy">Government Policy</option>
                      <option value="Editorial Guideline">Editorial Guideline</option>
                      <option value="Approved Example">Approved Example</option>
                      <option value="Rejected Example">Rejected Example</option>
                      <option value="Reference Material">Reference Material</option>
                    </select>
                    <input
                      type="text"
                      value={trSubject}
                      onChange={(e) => setTrSubject(e.target.value)}
                      placeholder="Subject Tag"
                      className="px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                    />
                  </div>
                  <textarea
                    rows={4}
                    value={trContent}
                    onChange={(e) => setTrContent(e.target.value)}
                    placeholder="Paste syllabus extract, editorial rules, or example benchmark..."
                    className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!trContent.trim()) return;
                      await caIntelligenceService.saveTrainingDoc({ title: trTitle, docCategory: trCat, subjectTag: trSubject, contentText: trContent });
                      setTrTitle('');
                      setTrContent('');
                      await loadWorkspace();
                      onNotify('success', 'Training reference saved.');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#1677F8] text-white font-bold"
                  >
                    Save Reference Document
                  </button>
                </div>

                <div className="p-5 rounded-2xl bg-[#101319] border border-[#1F2C3F] space-y-3">
                  <h3 className="text-sm font-extrabold text-white">Store Editorial Feedback Rule</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={fbType}
                      onChange={(e) => setFbType(e.target.value as CaAgentFeedback['feedbackType'])}
                      className="px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                    >
                      <option value="Editorial Standard">Editorial Standard</option>
                      <option value="Relevance Correction">Relevance Correction</option>
                      <option value="Approval Example">Approval Example</option>
                      <option value="Rejection Example">Rejection Example</option>
                      <option value="Subject Rule">Subject Rule</option>
                    </select>
                    <input
                      type="text"
                      value={fbScope}
                      onChange={(e) => setFbScope(e.target.value)}
                      placeholder="Subject Scope"
                      className="px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                    />
                  </div>
                  <textarea
                    rows={4}
                    value={fbText}
                    onChange={(e) => setFbText(e.target.value)}
                    placeholder="e.g. Always verify RBI repo rate quotes directly against RBI press release before drafting..."
                    className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!fbText.trim()) return;
                      await caIntelligenceService.saveFeedback({ feedbackType: fbType, subjectScope: fbScope, instructionText: fbText });
                      setFbText('');
                      await loadWorkspace();
                      onNotify('success', 'Editorial feedback stored for future retrieval.');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-white font-bold"
                  >
                    Add Feedback Rule
                  </button>
                </div>
              </div>

              {/* Stored Lists */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#101319] border border-[#1F2C3F] space-y-2">
                  <div className="font-bold text-[#38BDF8]">Training Library ({ws.trainingDocs.length})</div>
                  {ws.trainingDocs.map((d) => (
                    <div key={d.id} className="p-2.5 rounded-lg bg-[#141B26] flex justify-between gap-2">
                      <div>
                        <strong className="text-white">{d.title}</strong>
                        <div className="text-[10px] text-[#94A3B8]">{d.docCategory} · {d.subjectTag}</div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await caIntelligenceService.deleteTrainingDoc(d.id);
                          await loadWorkspace();
                        }}
                        className="text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="p-4 rounded-xl bg-[#101319] border border-[#1F2C3F] space-y-2">
                  <div className="font-bold text-[#38BDF8]">Stored Editorial Feedback ({ws.feedbackList.length})</div>
                  {ws.feedbackList.map((f) => (
                    <div key={f.id} className="p-2.5 rounded-lg bg-[#141B26] flex justify-between gap-2">
                      <div>
                        <strong className="text-white">{f.feedbackType} ({f.subjectScope})</strong>
                        <div className="text-[11px] text-[#CBD5E1]">{f.instructionText}</div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await caIntelligenceService.deleteFeedback(f.id);
                          await loadWorkspace();
                        }}
                        className="text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 13. SETTINGS */}
          {activeNav === 'settings' && settingsDraft && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSavingSettings(true);
                try {
                  await caIntelligenceService.saveSettings(settingsDraft);
                  await loadWorkspace();
                  onNotify('success', 'Saved scoring weights, priority thresholds, and schedule configuration.');
                } finally {
                  setSavingSettings(false);
                }
              }}
              className="p-5 rounded-2xl bg-[#101319] border border-[#1F2C3F] space-y-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-white">Screening Matrix, Priority Thresholds &amp; Daily Schedule</h3>
                <span className={`px-2 py-0.5 rounded font-bold ${weightTotal === 100 ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>
                  Weight Total: {weightTotal}/100
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(
                  [
                    ['syllabusRelevance', 'Syllabus Relevance'],
                    ['examPotential', 'Exam Potential'],
                    ['nationalImportance', 'National Importance'],
                    ['conceptualDepth', 'Conceptual Depth'],
                    ['currentSignificance', 'Current Significance'],
                    ['staticConnection', 'Static Connection'],
                    ['longTermRelevance', 'Long-Term Relevance'],
                  ] as const
                ).map(([k, lbl]) => (
                  <div key={k}>
                    <label className="block text-[11px] text-[#94A3B8] mb-1">{lbl}</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={settingsDraft.weights[k]}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          weights: { ...settingsDraft.weights, [k]: Number(e.target.value) || 0 },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-[#94A3B8] mb-1">Priority A Cutoff (Essential)</label>
                  <input
                    type="number"
                    value={settingsDraft.thresholds.priorityAMin}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        thresholds: { ...settingsDraft.thresholds, priorityAMin: Number(e.target.value) || 75 },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#94A3B8] mb-1">Priority B Cutoff (Important)</label>
                  <input
                    type="number"
                    value={settingsDraft.thresholds.priorityBMin}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        thresholds: { ...settingsDraft.thresholds, priorityBMin: Number(e.target.value) || 55 },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#94A3B8] mb-1">Priority C Cutoff (Background)</label>
                  <input
                    type="number"
                    value={settingsDraft.thresholds.priorityCMin}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        thresholds: { ...settingsDraft.thresholds, priorityCMin: Number(e.target.value) || 35 },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                  />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-2">
                <div className="font-bold text-[#38BDF8]">Daily Research Schedule Configuration</div>
                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex items-center gap-2 text-[#CBD5E1]">
                    <input
                      type="checkbox"
                      checked={settingsDraft.scheduleEnabled}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, scheduleEnabled: e.target.checked })}
                    />
                    Schedule daily automated research window
                  </label>
                  <input
                    type="time"
                    value={settingsDraft.scheduleTimeIst}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, scheduleTimeIst: e.target.value })}
                    className="px-3 py-1 rounded-lg bg-[#0B111C] border border-[#293A52] text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white font-bold"
                >
                  <Save className="w-4 h-4" /> Save CA Intelligence Settings
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Detailed Package Editor, Teaching & Mandatory Approval Modal */}
      <CaPackageReviewModal
        article={reviewArticle}
        mcqs={ws.mcqs.filter((m) => m.articleId === reviewArticle?.id)}
        mainsQuestions={ws.mainsQuestions.filter((q) => q.articleId === reviewArticle?.id)}
        outlines={ws.outlines}
        versions={ws.draftVersions.filter((v) => v.articleId === reviewArticle?.id)}
        approvalHistory={ws.approvalHistory.filter((h) => h.articleId === reviewArticle?.id)}
        onClose={() => setReviewArticleId(null)}
        onRefresh={loadWorkspace}
        onNotify={onNotify}
      />
    </div>
  );
};
