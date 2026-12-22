import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  FileSliders,
  BrainCircuit,
  Cpu,
  MessagesSquare,
  Gauge,
  Palette,
  Power,
  BarChart3,
  Eye,
  Save,
  Check,
  X,
  Lock,
  Layers,
  ShieldCheck,
  Image as ImageIcon,
  Flag,
} from 'lucide-react';
import { aiManagementApi, AiSecretStatus } from '../../../services/aiManagementApi';
import { knowledgeEngineApi } from '../../../services/knowledgeEngineApi';
import type {
  AiAdminConversationItem,
  AiAdminOverviewStats,
  AiAnalyticsReport,
  AiPageSettings,
  AiPlanKey,
  AiRuntimeConfig,
  AiSystemSettings,
} from '../../../types/aiManagement';
import type { KnowledgeAdminConfig } from '../../../types/knowledgeEngine';
import { AiOverviewSection, AiAnalyticsSection } from './ai-management/AiOverviewAndAnalytics';
import { AiConversationsTab } from './ai-management/AiConversationsTab';
import { AiKnowledgeControlTabs } from './ai-management/AiKnowledgeControlTabs';
import { AskAITutorView } from '../../views/AskAITutorView';

type AiMgmtTab =
  | 'overview'
  | 'page-settings'
  | 'ai-instructions'
  | 'model-config'
  | 'structure'
  | 'sources'
  | 'images-research'
  | 'quality'
  | 'conversations'
  | 'usage-limits'
  | 'appearance'
  | 'service-controls'
  | 'analytics';

const NAV_SECTIONS: Array<{ id: AiMgmtTab; label: string; icon: React.ComponentType<any> }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'page-settings', label: 'Page Settings', icon: FileSliders },
  { id: 'ai-instructions', label: 'AI Instructions', icon: BrainCircuit },
  { id: 'model-config', label: 'Model Config', icon: Cpu },
  { id: 'structure', label: 'Academic Structure', icon: Layers },
  { id: 'sources', label: 'Trusted Sources', icon: ShieldCheck },
  { id: 'images-research', label: 'Images & Research', icon: ImageIcon },
  { id: 'quality', label: 'Content Quality', icon: Flag },
  { id: 'conversations', label: 'Conversations', icon: MessagesSquare },
  { id: 'usage-limits', label: 'Usage & Limits', icon: Gauge },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'service-controls', label: 'Service Controls', icon: Power },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

const MODEL_OPTIONS = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.8-flash',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.5-pro',
];

const ACCENT_SWATCHES = ['#2878F0', '#1677F8', '#0EA5E9', '#10B981', '#6366F1'];

const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}> = ({ checked, onChange, label, description }) => (
  <div className="flex items-center justify-between gap-4 py-2.5">
    <div>
      <p className="text-xs font-semibold text-slate-800">{label}</p>
      {description && <p className="text-[11px] text-slate-500 mt-0.5">{description}</p>}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${
        checked ? 'bg-[#2878F0]' : 'bg-slate-300'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  </div>
);

export const NotutorrAiManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AiMgmtTab>('overview');
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const [overview, setOverview] = useState<AiAdminOverviewStats | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);

  const [pageSettings, setPageSettings] = useState<AiPageSettings | null>(null);
  const [systemSettings, setSystemSettings] = useState<AiSystemSettings | null>(null);
  const [secretStatus, setSecretStatus] = useState<AiSecretStatus>({
    geminiKeyConfigured: false,
    hasEnvKey: false,
    hasCustomServerKey: false,
    maskedKeyHint: 'Not configured',
  });
  const [newApiKeyInput, setNewApiKeyInput] = useState('');

  // Conversations filter state
  const [conversations, setConversations] = useState<AiAdminConversationItem[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [convSearch, setConvSearch] = useState('');
  const [convUser, setConvUser] = useState('');
  const [convDate, setConvDate] = useState('');
  const [convStatus, setConvStatus] = useState<'all' | 'active' | 'archived'>('all');

  // Analytics filter state
  const [analytics, setAnalytics] = useState<AiAnalyticsReport | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [analyticsRange, setAnalyticsRange] = useState('30d');
  const [analyticsFrom, setAnalyticsFrom] = useState('');
  const [analyticsTo, setAnalyticsTo] = useState('');

  // Knowledge Engine Admin Config & Quality Review
  const [knowledgeConfig, setKnowledgeConfig] = useState<KnowledgeAdminConfig | null>(null);
  const [qualityTopics, setQualityTopics] = useState<any[]>([]);

  const loadKnowledgeAdmin = useCallback(async () => {
    try {
      const res = await knowledgeEngineApi.getAdminKnowledgeConfig();
      setKnowledgeConfig(res.knowledgeConfig);
      setQualityTopics(res.qualityTopics || []);
    } catch {
      // ignore if offline
    }
  }, []);

  const notify = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const loadSettings = useCallback(async () => {
    setLoadingSettings(true);
    try {
      const data = await aiManagementApi.getSettings();
      setPageSettings(data.pageSettings);
      setSystemSettings(data.systemSettings);
      setSecretStatus(data.secretStatus);
    } catch (err: any) {
      notify('error', err?.message || 'Failed to load AI settings.');
    } finally {
      setLoadingSettings(false);
    }
  }, []);

  const loadOverview = useCallback(async () => {
    setLoadingOverview(true);
    try {
      const data = await aiManagementApi.getOverview();
      setOverview(data);
    } catch (err: any) {
      notify('error', err?.message || 'Failed to load AI overview.');
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  const loadConversations = useCallback(async () => {
    setLoadingConversations(true);
    try {
      const list = await aiManagementApi.listConversations({
        search: convSearch,
        user: convUser,
        date: convDate,
        status: convStatus,
      });
      setConversations(list);
    } catch (err: any) {
      notify('error', err?.message || 'Failed to load conversations.');
    } finally {
      setLoadingConversations(false);
    }
  }, [convSearch, convUser, convDate, convStatus]);

  const loadAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    try {
      const report = await aiManagementApi.getAnalytics({
        range: analyticsRange,
        from: analyticsFrom || undefined,
        to: analyticsTo || undefined,
      });
      setAnalytics(report);
    } catch (err: any) {
      notify('error', err?.message || 'Failed to load AI analytics.');
    } finally {
      setLoadingAnalytics(false);
    }
  }, [analyticsRange, analyticsFrom, analyticsTo]);

  useEffect(() => {
    loadSettings();
    loadOverview();
    loadKnowledgeAdmin();
  }, [loadSettings, loadOverview, loadKnowledgeAdmin]);

  useEffect(() => {
    if (activeTab === 'conversations') loadConversations();
  }, [activeTab, loadConversations]);

  useEffect(() => {
    if (activeTab === 'analytics') loadAnalytics();
  }, [activeTab, loadAnalytics]);

  const handleSavePageOrAppearance = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!pageSettings) return;
    setSaving(true);
    try {
      const updated = await aiManagementApi.savePageSettings(pageSettings);
      setPageSettings(updated);
      notify('success', 'Page & appearance settings saved and applied to Notutorr AI.');
      loadOverview();
    } catch (err: any) {
      notify('error', err?.message || 'Failed to save page settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveInstructions = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!systemSettings) return;
    setSaving(true);
    try {
      const updated = await aiManagementApi.saveSystemInstructions({
        systemPrompt: systemSettings.systemPrompt,
        responseStyle: systemSettings.responseStyle,
        languageSettings: systemSettings.languageSettings,
        answerFormat: systemSettings.answerFormat,
      });
      setSystemSettings(updated);
      notify('success', 'System instructions updated on backend for future AI responses.');
      loadOverview();
    } catch (err: any) {
      notify('error', err?.message || 'Failed to save AI instructions.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveModelConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!systemSettings) return;
    setSaving(true);
    try {
      const res = await aiManagementApi.saveModelConfig({
        modelConfiguration: systemSettings.modelConfiguration,
        ...(newApiKeyInput.trim() ? { customApiKey: newApiKeyInput.trim() } : {}),
      });
      setSystemSettings(res.systemSettings);
      setSecretStatus(res.secretStatus);
      setNewApiKeyInput('');
      notify('success', 'Model configuration updated securely on server.');
      loadOverview();
    } catch (err: any) {
      notify('error', err?.message || 'Failed to save model configuration.');
    } finally {
      setSaving(false);
    }
  };

  const handleClearCustomKey = async () => {
    if (!systemSettings) return;
    setSaving(true);
    try {
      const res = await aiManagementApi.saveModelConfig({
        modelConfiguration: systemSettings.modelConfiguration,
        clearCustomApiKey: true,
      });
      setSystemSettings(res.systemSettings);
      setSecretStatus(res.secretStatus);
      notify('success', 'Custom server API key cleared.');
      loadOverview();
    } catch (err: any) {
      notify('error', err?.message || 'Failed to clear custom API key.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveUsageLimits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!systemSettings) return;
    setSaving(true);
    try {
      const updated = await aiManagementApi.saveUsageLimits(systemSettings.usageLimits);
      setSystemSettings(updated);
      notify('success', 'Subscription plan usage limits saved.');
    } catch (err: any) {
      notify('error', err?.message || 'Failed to save usage limits.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveServiceControls = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!systemSettings) return;
    setSaving(true);
    try {
      const updated = await aiManagementApi.saveServiceControls(systemSettings.serviceControls);
      setSystemSettings(updated);
      notify('success', 'Service controls updated.');
      loadOverview();
    } catch (err: any) {
      notify('error', err?.message || 'Failed to save service controls.');
    } finally {
      setSaving(false);
    }
  };

  const buildPreviewRuntime = (): AiRuntimeConfig | undefined => {
    if (!pageSettings || !systemSettings) return undefined;
    return {
      pageSettings,
      serviceControls: systemSettings.serviceControls,
      usageStatus: {
        plan: 'Free',
        planEnabled: systemSettings.usageLimits.plans.Free.enabled,
        dailyLimit: systemSettings.usageLimits.plans.Free.dailyQuestions,
        monthlyLimit: systemSettings.usageLimits.plans.Free.monthlyQuestions,
        usedToday: 0,
        usedThisMonth: 0,
        maxInputLength: systemSettings.usageLimits.plans.Free.maxInputLength,
        allowed: true,
      },
      modelStatus: {
        provider: systemSettings.modelConfiguration.provider,
        modelName: systemSettings.modelConfiguration.modelName,
        geminiConfigured: secretStatus.geminiKeyConfigured,
        streamingEnabled:
          systemSettings.serviceControls.streamingEnabled &&
          systemSettings.modelConfiguration.streamingEnabled,
        status:
          !pageSettings.isEnabled || !systemSettings.serviceControls.aiServiceEnabled
            ? 'maintenance'
            : 'operational',
      },
    };
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Module Header */}
      <div className="border-b border-[#EAEAEA] pb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-block px-2 py-0.5 text-[11px] font-semibold bg-[#0A2540] text-white rounded mb-1.5">
            NOTUTORR MENTOR MANAGEMENT
          </span>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Notutorr Mentor Control Center
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Single source of truth for Notutorr Mentor page copy, system instructions, model parameters, subscription quotas, conversations, and analytics.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPreviewOpen(true)}
          disabled={!pageSettings || !systemSettings}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer disabled:opacity-50"
        >
          <Eye className="w-4 h-4 text-[#2878F0]" />
          Preview Page
        </button>
      </div>

      {toast && (
        <div
          className={`p-3.5 rounded-lg border text-xs font-medium flex items-center gap-2 ${
            toast.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {toast.type === 'success' ? (
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <X className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* 9-Section Navigation Strip */}
      <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-xl border border-[#EAEAEA]">
        {NAV_SECTIONS.map((sec) => {
          const Icon = sec.icon;
          const active = activeTab === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveTab(sec.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#2878F0] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {sec.label}
            </button>
          );
        })}
      </div>

      {/* SECTION 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <AiOverviewSection
          overview={overview}
          loading={loadingOverview}
          onRefresh={loadOverview}
          onJumpToTab={(tab) => setActiveTab(tab as AiMgmtTab)}
        />
      )}

      {/* SECTION 2: PAGE SETTINGS */}
      {activeTab === 'page-settings' && pageSettings && (
        <form onSubmit={handleSavePageOrAppearance} className="space-y-5">
          <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 space-y-5">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              General Page Settings
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Page Title</label>
                <input
                  type="text"
                  value={pageSettings.pageTitle}
                  onChange={(e) => setPageSettings({ ...pageSettings, pageTitle: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subtitle</label>
                <input
                  type="text"
                  value={pageSettings.subtitle}
                  onChange={(e) => setPageSettings({ ...pageSettings, subtitle: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Welcome Heading</label>
                <input
                  type="text"
                  value={pageSettings.welcomeHeading}
                  onChange={(e) => setPageSettings({ ...pageSettings, welcomeHeading: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Welcome Description</label>
                <input
                  type="text"
                  value={pageSettings.welcomeDescription}
                  onChange={(e) => setPageSettings({ ...pageSettings, welcomeDescription: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Input Placeholder</label>
                <input
                  type="text"
                  value={pageSettings.inputPlaceholder}
                  onChange={(e) => setPageSettings({ ...pageSettings, inputPlaceholder: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
            </div>

            <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
              <ToggleSwitch
                label="AI Page Visibility"
                description="Enable or disable access to the Notutorr AI page for students."
                checked={pageSettings.isEnabled}
                onChange={(val) => setPageSettings({ ...pageSettings, isEnabled: val })}
              />
              <ToggleSwitch
                label="New Chat Button"
                description="Show or hide the New Chat button in the sidebar and top bar."
                checked={pageSettings.showNewChatButton}
                onChange={(val) => setPageSettings({ ...pageSettings, showNewChatButton: val })}
              />
              <ToggleSwitch
                label="Conversation History"
                description="Enable or disable the recent conversations sidebar for students."
                checked={pageSettings.conversationHistoryEnabled}
                onChange={(val) =>
                  setPageSettings({ ...pageSettings, conversationHistoryEnabled: val })
                }
              />
              <ToggleSwitch
                label="Copy Answer Button"
                description="Show or hide the Copy Answer button on AI responses."
                checked={pageSettings.showCopyButton}
                onChange={(val) => setPageSettings({ ...pageSettings, showCopyButton: val })}
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                Preview Page
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#2878F0] hover:bg-[#1E63CC] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* SECTION 3: AI SYSTEM INSTRUCTIONS */}
      {activeTab === 'ai-instructions' && systemSettings && (
        <form onSubmit={handleSaveInstructions} className="space-y-5">
          <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 space-y-5">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              AI System Instructions & UPSC Pedagogy
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                System Prompt (Applied on Backend to All New AI Responses)
              </label>
              <textarea
                rows={6}
                value={systemSettings.systemPrompt}
                onChange={(e) =>
                  setSystemSettings({ ...systemSettings, systemPrompt: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-xs font-mono border border-slate-300 rounded-lg bg-white text-slate-900 leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  AI Personality & Response Style
                </label>
                <select
                  value={systemSettings.responseStyle}
                  onChange={(e) =>
                    setSystemSettings({ ...systemSettings, responseStyle: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                >
                  <option value="Academic & Concise">Academic & Concise</option>
                  <option value="Comprehensive UPSC Professor">Comprehensive UPSC Professor</option>
                  <option value="Exam-Focused Crisp Bullet Points">Exam-Focused Crisp Bullet Points</option>
                  <option value="Socratic Guided Explanation">Socratic Guided Explanation</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Language Preference
                </label>
                <select
                  value={systemSettings.languageSettings.primaryLanguage}
                  onChange={(e) =>
                    setSystemSettings({
                      ...systemSettings,
                      languageSettings: {
                        ...systemSettings.languageSettings,
                        primaryLanguage: e.target.value as any,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Bilingual">Bilingual (English + Hindi Terms)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Response Length
                </label>
                <select
                  value={systemSettings.answerFormat.responseLength}
                  onChange={(e) =>
                    setSystemSettings({
                      ...systemSettings,
                      answerFormat: {
                        ...systemSettings.answerFormat,
                        responseLength: e.target.value as any,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                >
                  <option value="concise">Concise (Quick Clarification)</option>
                  <option value="balanced">Balanced (Standard Exam Depth)</option>
                  <option value="detailed">Detailed (In-Depth Comprehensive)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  UPSC-Specific Instructions
                </label>
                <textarea
                  rows={3}
                  value={systemSettings.answerFormat.upscInstructions}
                  onChange={(e) =>
                    setSystemSettings({
                      ...systemSettings,
                      answerFormat: {
                        ...systemSettings.answerFormat,
                        upscInstructions: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Answer Structure
                </label>
                <textarea
                  rows={3}
                  value={systemSettings.answerFormat.answerStructure}
                  onChange={(e) =>
                    setSystemSettings({
                      ...systemSettings,
                      answerFormat: {
                        ...systemSettings.answerFormat,
                        answerStructure: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Academic Accuracy Instructions
                </label>
                <textarea
                  rows={3}
                  value={systemSettings.answerFormat.academicAccuracyInstructions}
                  onChange={(e) =>
                    setSystemSettings({
                      ...systemSettings,
                      answerFormat: {
                        ...systemSettings.answerFormat,
                        academicAccuracyInstructions: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Current Affairs Instructions
                </label>
                <textarea
                  rows={3}
                  value={systemSettings.answerFormat.currentAffairsInstructions}
                  onChange={(e) =>
                    setSystemSettings({
                      ...systemSettings,
                      answerFormat: {
                        ...systemSettings.answerFormat,
                        currentAffairsInstructions: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Prelims Answer Format
                </label>
                <textarea
                  rows={3}
                  value={systemSettings.answerFormat.prelimsFormat}
                  onChange={(e) =>
                    setSystemSettings({
                      ...systemSettings,
                      answerFormat: {
                        ...systemSettings.answerFormat,
                        prelimsFormat: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mains Answer Format
                </label>
                <textarea
                  rows={3}
                  value={systemSettings.answerFormat.mainsFormat}
                  onChange={(e) =>
                    setSystemSettings({
                      ...systemSettings,
                      answerFormat: {
                        ...systemSettings.answerFormat,
                        mainsFormat: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#2878F0] hover:bg-[#1E63CC] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : 'Save Instructions'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* SECTION 4: MODEL CONFIGURATION */}
      {activeTab === 'model-config' && systemSettings && (
        <form onSubmit={handleSaveModelConfig} className="space-y-5">
          <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 space-y-5">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              AI Model Configuration & Secure Server Secrets
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">AI Provider</label>
                <select
                  value={systemSettings.modelConfiguration.provider}
                  onChange={(e) =>
                    setSystemSettings({
                      ...systemSettings,
                      modelConfiguration: {
                        ...systemSettings.modelConfiguration,
                        provider: e.target.value as any,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                >
                  <option value="gemini">Google Gemini (Live AI Engine)</option>
                  <option value="curated-fallback">Curated UPSC Fallback Only</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Model</label>
                <select
                  value={systemSettings.modelConfiguration.modelName}
                  onChange={(e) =>
                    setSystemSettings({
                      ...systemSettings,
                      modelConfiguration: {
                        ...systemSettings.modelConfiguration,
                        modelName: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                >
                  {MODEL_OPTIONS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Fallback Model</label>
                <select
                  value={systemSettings.modelConfiguration.fallbackModel}
                  onChange={(e) =>
                    setSystemSettings({
                      ...systemSettings,
                      modelConfiguration: {
                        ...systemSettings.modelConfiguration,
                        fallbackModel: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                >
                  {MODEL_OPTIONS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Temperature ({systemSettings.modelConfiguration.temperature})
                </label>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={systemSettings.modelConfiguration.temperature}
                  onChange={(e) =>
                    setSystemSettings({
                      ...systemSettings,
                      modelConfiguration: {
                        ...systemSettings.modelConfiguration,
                        temperature: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full accent-[#2878F0] mt-2"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Max Output Tokens</label>
                <input
                  type="number"
                  min={256}
                  max={8192}
                  step={128}
                  value={systemSettings.modelConfiguration.maxOutputTokens}
                  onChange={(e) =>
                    setSystemSettings({
                      ...systemSettings,
                      modelConfiguration: {
                        ...systemSettings.modelConfiguration,
                        maxOutputTokens: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Request Timeout (sec)</label>
                <input
                  type="number"
                  min={10}
                  max={120}
                  value={systemSettings.modelConfiguration.requestTimeoutSeconds}
                  onChange={(e) =>
                    setSystemSettings({
                      ...systemSettings,
                      modelConfiguration: {
                        ...systemSettings.modelConfiguration,
                        requestTimeoutSeconds: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Global Rate Limit (/min)</label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={systemSettings.modelConfiguration.rateLimitPerMinute}
                  onChange={(e) =>
                    setSystemSettings({
                      ...systemSettings,
                      modelConfiguration: {
                        ...systemSettings.modelConfiguration,
                        rateLimitPerMinute: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <ToggleSwitch
                label="Streaming Responses"
                description="Stream tokens progressively into the student workspace as answers generate."
                checked={systemSettings.modelConfiguration.streamingEnabled}
                onChange={(val) =>
                  setSystemSettings({
                    ...systemSettings,
                    modelConfiguration: {
                      ...systemSettings.modelConfiguration,
                      streamingEnabled: val,
                    },
                  })
                }
              />
            </div>

            {/* Write-Only Server API Secret */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                  <Lock className="w-4 h-4 text-[#2878F0]" />
                  Backend Provider API Secret (Never Exposed to Browser)
                </div>
                <span className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                  Status: {secretStatus.geminiKeyConfigured ? `Configured (${secretStatus.maskedKeyHint})` : 'Not configured'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  type="password"
                  value={newApiKeyInput}
                  onChange={(e) => setNewApiKeyInput(e.target.value)}
                  placeholder="Enter new server API key to set or rotate (stored server-side only)..."
                  autoComplete="new-password"
                  className="flex-1 min-w-[240px] px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
                {secretStatus.hasCustomServerKey && (
                  <button
                    type="button"
                    onClick={handleClearCustomKey}
                    className="px-3 py-2 rounded-lg border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
                  >
                    Revert to Env Key
                  </button>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#2878F0] hover:bg-[#1E63CC] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : 'Save Model Config'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* SECTION 5: CONVERSATIONS */}
      {activeTab === 'conversations' && (
        <AiConversationsTab
          conversations={conversations}
          loading={loadingConversations}
          search={convSearch}
          userFilter={convUser}
          dateFilter={convDate}
          statusFilter={convStatus}
          onSearchChange={setConvSearch}
          onUserFilterChange={setConvUser}
          onDateFilterChange={setConvDate}
          onStatusFilterChange={setConvStatus}
          onReload={loadConversations}
        />
      )}

      {/* SECTION 6: USAGE & LIMITS */}
      {activeTab === 'usage-limits' && systemSettings && (
        <form onSubmit={handleSaveUsageLimits} className="space-y-5">
          <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 space-y-5">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              Usage Quotas & Subscription Plan Entitlements
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Global Max Input Length (chars)
                </label>
                <input
                  type="number"
                  min={200}
                  max={20000}
                  value={systemSettings.usageLimits.globalMaxInputLength}
                  onChange={(e) =>
                    setSystemSettings({
                      ...systemSettings,
                      usageLimits: {
                        ...systemSettings.usageLimits,
                        globalMaxInputLength: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Global Max Response Length (chars)
                </label>
                <input
                  type="number"
                  min={500}
                  max={40000}
                  value={systemSettings.usageLimits.globalMaxResponseLength}
                  onChange={(e) =>
                    setSystemSettings({
                      ...systemSettings,
                      usageLimits: {
                        ...systemSettings.usageLimits,
                        globalMaxResponseLength: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-3 py-2.5 font-semibold">Subscription Tier</th>
                    <th className="px-3 py-2.5 font-semibold">Access</th>
                    <th className="px-3 py-2.5 font-semibold">Daily Limit</th>
                    <th className="px-3 py-2.5 font-semibold">Monthly Limit</th>
                    <th className="px-3 py-2.5 font-semibold">Max Input</th>
                    <th className="px-3 py-2.5 font-semibold">Max Output</th>
                    <th className="px-3 py-2.5 font-semibold">Rate/Min</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(['Free', 'Basic', 'Pro', 'Premium'] as AiPlanKey[]).map((plan) => {
                    const rule = systemSettings.usageLimits.plans[plan];
                    const updatePlan = (patch: Partial<typeof rule>) => {
                      setSystemSettings({
                        ...systemSettings,
                        usageLimits: {
                          ...systemSettings.usageLimits,
                          plans: {
                            ...systemSettings.usageLimits.plans,
                            [plan]: { ...rule, ...patch },
                          },
                        },
                      });
                    };
                    return (
                      <tr key={plan}>
                        <td className="px-3 py-2.5 font-bold text-slate-900">{plan}</td>
                        <td className="px-3 py-2.5">
                          <input
                            type="checkbox"
                            checked={rule.enabled}
                            onChange={(e) => updatePlan({ enabled: e.target.checked })}
                            className="w-4 h-4 accent-[#2878F0] cursor-pointer"
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="number"
                            min={0}
                            value={rule.dailyQuestions}
                            onChange={(e) => updatePlan({ dailyQuestions: Number(e.target.value) })}
                            className="w-20 px-2 py-1 border border-slate-300 rounded bg-white text-slate-900"
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="number"
                            min={0}
                            value={rule.monthlyQuestions}
                            onChange={(e) => updatePlan({ monthlyQuestions: Number(e.target.value) })}
                            className="w-24 px-2 py-1 border border-slate-300 rounded bg-white text-slate-900"
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="number"
                            min={100}
                            value={rule.maxInputLength}
                            onChange={(e) => updatePlan({ maxInputLength: Number(e.target.value) })}
                            className="w-24 px-2 py-1 border border-slate-300 rounded bg-white text-slate-900"
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="number"
                            min={500}
                            value={rule.maxResponseLength}
                            onChange={(e) => updatePlan({ maxResponseLength: Number(e.target.value) })}
                            className="w-24 px-2 py-1 border border-slate-300 rounded bg-white text-slate-900"
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="number"
                            min={1}
                            value={rule.rateLimitPerMinute}
                            onChange={(e) => updatePlan({ rateLimitPerMinute: Number(e.target.value) })}
                            className="w-20 px-2 py-1 border border-slate-300 rounded bg-white text-slate-900"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#2878F0] hover:bg-[#1E63CC] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : 'Save Usage & Limits'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* SECTION 7: APPEARANCE */}
      {activeTab === 'appearance' && pageSettings && (
        <form onSubmit={handleSavePageOrAppearance} className="space-y-5">
          <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 space-y-5">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              Appearance & Brand Consistency Settings
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">AI Page Heading</label>
                <input
                  type="text"
                  value={pageSettings.pageTitle}
                  onChange={(e) =>
                    setPageSettings({
                      ...pageSettings,
                      pageTitle: e.target.value,
                      welcomeHeading: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subtitle</label>
                <input
                  type="text"
                  value={pageSettings.subtitle}
                  onChange={(e) =>
                    setPageSettings({
                      ...pageSettings,
                      subtitle: e.target.value,
                      welcomeDescription: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Input Placeholder</label>
                <input
                  type="text"
                  value={pageSettings.inputPlaceholder}
                  onChange={(e) =>
                    setPageSettings({ ...pageSettings, inputPlaceholder: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Primary Accent Color (Brand-Safe Palette)
                </label>
                <div className="flex flex-wrap items-center gap-2.5">
                  {ACCENT_SWATCHES.map((swatch) => (
                    <button
                      key={swatch}
                      type="button"
                      onClick={() =>
                        setPageSettings({
                          ...pageSettings,
                          appearanceSettings: {
                            ...pageSettings.appearanceSettings,
                            primaryAccentColor: swatch,
                          },
                        })
                      }
                      style={{ backgroundColor: swatch }}
                      className={`w-8 h-8 rounded-lg border-2 cursor-pointer ${
                        pageSettings.appearanceSettings.primaryAccentColor.toLowerCase() ===
                        swatch.toLowerCase()
                          ? 'border-slate-900 ring-2 ring-offset-1 ring-[#2878F0]'
                          : 'border-transparent'
                      }`}
                    />
                  ))}
                  <input
                    type="text"
                    value={pageSettings.appearanceSettings.primaryAccentColor}
                    onChange={(e) =>
                      setPageSettings({
                        ...pageSettings,
                        appearanceSettings: {
                          ...pageSettings.appearanceSettings,
                          primaryAccentColor: e.target.value,
                        },
                      })
                    }
                    className="w-24 px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg bg-white text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  User & AI Message Appearance
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['modern', 'compact', 'bordered'] as const).map((styleKey) => (
                    <button
                      key={styleKey}
                      type="button"
                      onClick={() =>
                        setPageSettings({
                          ...pageSettings,
                          appearanceSettings: {
                            ...pageSettings.appearanceSettings,
                            messageStyle: styleKey,
                          },
                        })
                      }
                      className={`py-2 px-3 rounded-lg border text-xs font-semibold capitalize cursor-pointer ${
                        pageSettings.appearanceSettings.messageStyle === styleKey
                          ? 'bg-[#2878F0] text-white border-[#2878F0]'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {styleKey}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
              <ToggleSwitch
                label="Input Visibility"
                description="Show or hide the question input box on the Notutorr AI page."
                checked={pageSettings.appearanceSettings.inputVisible}
                onChange={(val) =>
                  setPageSettings({
                    ...pageSettings,
                    appearanceSettings: { ...pageSettings.appearanceSettings, inputVisible: val },
                  })
                }
              />
              <ToggleSwitch
                label="Copy Button Visibility"
                description="Display the Copy Answer button beneath generated AI responses."
                checked={pageSettings.appearanceSettings.copyButtonVisible}
                onChange={(val) =>
                  setPageSettings({
                    ...pageSettings,
                    appearanceSettings: {
                      ...pageSettings.appearanceSettings,
                      copyButtonVisible: val,
                    },
                  })
                }
              />
              <ToggleSwitch
                label="Conversation History Visibility"
                description="Show or hide the left conversation history panel in the student workspace."
                checked={pageSettings.appearanceSettings.historyVisible}
                onChange={(val) =>
                  setPageSettings({
                    ...pageSettings,
                    appearanceSettings: { ...pageSettings.appearanceSettings, historyVisible: val },
                  })
                }
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                Preview Page
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#2878F0] hover:bg-[#1E63CC] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : 'Save Appearance'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* SECTION 8: SERVICE CONTROLS */}
      {activeTab === 'service-controls' && systemSettings && (
        <form onSubmit={handleSaveServiceControls} className="space-y-5">
          <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 space-y-5">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              AI Service Availability & Feature Switches
            </h3>

            <div className="divide-y divide-slate-100">
              <ToggleSwitch
                label="AI Service Enabled"
                description="When disabled, the student Notutorr AI workspace and API endpoints show the Maintenance Message below."
                checked={systemSettings.serviceControls.aiServiceEnabled}
                onChange={(val) =>
                  setSystemSettings({
                    ...systemSettings,
                    serviceControls: {
                      ...systemSettings.serviceControls,
                      aiServiceEnabled: val,
                    },
                  })
                }
              />
              <ToggleSwitch
                label="Enable Streaming"
                description="Stream tokens live via SSE or deliver completed answers in one response."
                checked={systemSettings.serviceControls.streamingEnabled}
                onChange={(val) =>
                  setSystemSettings({
                    ...systemSettings,
                    serviceControls: {
                      ...systemSettings.serviceControls,
                      streamingEnabled: val,
                    },
                  })
                }
              />
              <ToggleSwitch
                label="Enable Conversation History"
                description="Allow students to view and revisit past conversations in the sidebar."
                checked={systemSettings.serviceControls.conversationHistoryEnabled}
                onChange={(val) =>
                  setSystemSettings({
                    ...systemSettings,
                    serviceControls: {
                      ...systemSettings.serviceControls,
                      conversationHistoryEnabled: val,
                    },
                  })
                }
              />
              <ToggleSwitch
                label="Enable Follow-Up Questions"
                description="Allow students to send follow-up turns within the same active conversation."
                checked={systemSettings.serviceControls.followUpEnabled}
                onChange={(val) =>
                  setSystemSettings({
                    ...systemSettings,
                    serviceControls: {
                      ...systemSettings.serviceControls,
                      followUpEnabled: val,
                    },
                  })
                }
              />
              <ToggleSwitch
                label="Enable Copy Response"
                description="Allow students to copy generated AI answers with one click."
                checked={systemSettings.serviceControls.copyResponseEnabled}
                onChange={(val) =>
                  setSystemSettings({
                    ...systemSettings,
                    serviceControls: {
                      ...systemSettings.serviceControls,
                      copyResponseEnabled: val,
                    },
                  })
                }
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Maintenance Message
                </label>
                <textarea
                  rows={3}
                  value={systemSettings.serviceControls.maintenanceMessage}
                  onChange={(e) =>
                    setSystemSettings({
                      ...systemSettings,
                      serviceControls: {
                        ...systemSettings.serviceControls,
                        maintenanceMessage: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Service-Unavailable Message
                </label>
                <textarea
                  rows={3}
                  value={systemSettings.serviceControls.serviceUnavailableMessage}
                  onChange={(e) =>
                    setSystemSettings({
                      ...systemSettings,
                      serviceControls: {
                        ...systemSettings.serviceControls,
                        serviceUnavailableMessage: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#2878F0] hover:bg-[#1E63CC] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : 'Save Service Controls'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* SECTION 9: ANALYTICS & REPORTS */}
      {activeTab === 'analytics' && (
        <AiAnalyticsSection
          report={analytics}
          loading={loadingAnalytics}
          range={analyticsRange}
          fromDate={analyticsFrom}
          toDate={analyticsTo}
          onRangeChange={setAnalyticsRange}
          onFromDateChange={setAnalyticsFrom}
          onToDateChange={setAnalyticsTo}
          onRefresh={loadAnalytics}
        />
      )}

      {/* KNOWLEDGE ENGINE MANAGEMENT TABS (STRUCTURE, SOURCES, IMAGES/RESEARCH, QUALITY) */}
      {(activeTab === 'structure' ||
        activeTab === 'sources' ||
        activeTab === 'images-research' ||
        activeTab === 'quality') &&
        knowledgeConfig && (
          <AiKnowledgeControlTabs
            activeSubTab={activeTab}
            knowledgeConfig={knowledgeConfig}
            qualityTopics={qualityTopics}
            saving={saving}
            onChangeConfig={setKnowledgeConfig}
            onSaveConfig={async () => {
              setSaving(true);
              try {
                const updated = await knowledgeEngineApi.saveAdminKnowledgeConfig(knowledgeConfig);
                setKnowledgeConfig(updated);
                notify('success', 'Knowledge Engine configuration saved.');
              } catch (err: any) {
                notify('error', err?.message || 'Failed to save Knowledge configuration.');
              } finally {
                setSaving(false);
              }
            }}
            onFlagTopic={async (slug, flagged, note) => {
              try {
                await knowledgeEngineApi.flagTopicQuality(slug, flagged, note);
                await loadKnowledgeAdmin();
                notify('success', flagged ? 'Brief flagged for review.' : 'Quality flag cleared.');
              } catch (err: any) {
                notify('error', err?.message || 'Failed to update quality flag.');
              }
            }}
            onRegenerateTopic={async (slug, topic) => {
              try {
                await knowledgeEngineApi.regenerateTopic(slug, topic);
                await loadKnowledgeAdmin();
                notify('success', `Regenerated fresh academic brief for "${topic}".`);
              } catch (err: any) {
                notify('error', err?.message || 'Regeneration failed.');
              }
            }}
            onRefreshList={loadKnowledgeAdmin}
          />
        )}

      {loadingSettings && activeTab !== 'overview' && activeTab !== 'analytics' && activeTab !== 'conversations' && (
        <div className="bg-white rounded-xl border border-[#EAEAEA] p-8 text-center text-xs text-slate-500">
          Loading configuration...
        </div>
      )}

      {/* Live Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-5xl bg-[#080F20] rounded-2xl border border-[#24344F] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="px-5 py-3 bg-[#0B1426] border-b border-[#24344F] flex items-center justify-between">
              <span className="text-xs font-semibold text-[#F5F7FC]">
                Live Preview — Student View (reflects current editor settings)
              </span>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="p-1.5 rounded-lg text-[#9BAAC0] hover:text-white hover:bg-[#111D33] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <AskAITutorView previewConfig={buildPreviewRuntime()} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
