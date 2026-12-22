import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BookOpen,
  ClipboardCheck,
  FileText,
  History,
  LayoutDashboard,
  PenTool,
  Rocket,
  Settings,
  X,
} from 'lucide-react';
import {
  CmsAwpConfig,
  CmsAwpQuestion,
  CmsEvaluationConfig,
  CmsExamPaper,
  CmsInstructionDoc,
  CmsMainsQuestion,
  CmsOverviewStats,
  CmsPrelimsQuestion,
  CmsSystemRules,
  CmsVersionSnapshot,
} from '../../../../types/practiceCms';
import { practiceCmsService } from '../../../../services/practiceCmsService';
import { PracticeAdminSubTab, PracticeCmsOverviewTab } from './PracticeCmsOverviewTab';
import { PrelimsCmsTab } from './PrelimsCmsTab';
import { MainsCmsTab } from './MainsCmsTab';
import { DailyAwpCmsTab } from './DailyAwpCmsTab';
import { InstructionsCmsTab } from './InstructionsCmsTab';
import { ExamSettingsCmsTab } from './ExamSettingsCmsTab';
import { EvaluationSettingsCmsTab } from './EvaluationSettingsCmsTab';
import { useAdminExam } from '../../../../context/AdminExamContext';

export const PracticeAssessmentAdminPage: React.FC = () => {
  const { adminExam, adminExamLabel, isStateGroupExam } = useAdminExam();
  const [activeTab, setActiveTab] = useState<PracticeAdminSubTab>('overview');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(null);

  // Database state
  const [overview, setOverview] = useState<CmsOverviewStats | null>(null);
  const [papers, setPapers] = useState<CmsExamPaper[]>([]);
  const [prelimsQuestions, setPrelimsQuestions] = useState<CmsPrelimsQuestion[]>([]);
  const [mainsQuestions, setMainsQuestions] = useState<CmsMainsQuestion[]>([]);
  const [awpQuestions, setAwpQuestions] = useState<CmsAwpQuestion[]>([]);
  const [instructions, setInstructions] = useState<CmsInstructionDoc[]>([]);
  const [versions, setVersions] = useState<CmsVersionSnapshot[]>([]);

  const [awpConfig, setAwpConfig] = useState<CmsAwpConfig | null>(null);
  const [systemRules, setSystemRules] = useState<CmsSystemRules | null>(null);
  const [evaluationConfig, setEvaluationConfig] = useState<CmsEvaluationConfig | null>(null);

  // Publication confirmation & Version history modals
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [publishSummary, setPublishSummary] = useState('Published updated exams, timers, instructions & rubrics');
  const [publishingBundle, setPublishingBundle] = useState(false);
  const [versionDrawerOpen, setVersionDrawerOpen] = useState(false);

  const showToast = (text: string, isError = false) => {
    setToast({ text, isError });
    setTimeout(() => setToast(null), 4000);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, pps, pqs, mqs, aqs, ins, stg, vers] = await Promise.all([
        practiceCmsService.getOverview(),
        practiceCmsService.listPapers(),
        practiceCmsService.listPrelimsQuestions(),
        practiceCmsService.listMainsQuestions(),
        practiceCmsService.listAwpQuestions(),
        practiceCmsService.listInstructions(),
        practiceCmsService.getSettings(),
        practiceCmsService.listVersions(),
      ]);
      setOverview(ov);
      setPapers(pps);
      setPrelimsQuestions(pqs);
      setMainsQuestions(mqs);
      setAwpQuestions(aqs);
      setInstructions(ins);
      setAwpConfig(stg.awpConfig);
      setSystemRules(stg.systemRules);
      setEvaluationConfig(stg.evaluationConfig);
      setVersions(vers);
    } catch (err: any) {
      showToast(err?.message || 'Failed to load Practice & Assessment CMS data.', true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleConfirmPublishBundle = async () => {
    setPublishingBundle(true);
    try {
      const out = await practiceCmsService.publishAll(publishSummary);
      setPublishModalOpen(false);
      await loadAll();
      showToast(`Published Snapshot v${out.bundleVersion} is now live on Student Study Space.`);
    } catch (err: any) {
      showToast(err?.message || 'Failed to publish snapshot.', true);
    } finally {
      setPublishingBundle(false);
    }
  };

  const submenus: Array<{ id: PracticeAdminSubTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'prelims', label: 'Prelims Management', icon: ClipboardCheck },
    { id: 'mains', label: 'Mains Management', icon: BookOpen },
    { id: 'awp', label: 'Daily Answer Writing', icon: PenTool },
    { id: 'instructions', label: 'Instructions & Guidelines', icon: FileText },
    { id: 'exam-settings', label: 'Examination Settings', icon: Settings },
    { id: 'eval-settings', label: 'Evaluation Settings', icon: Activity },
  ];

  return (
    <div className="space-y-6">
      {/* Top CMS Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-[#F4F7FC] tracking-tight">
            Practice &amp; Assessment CMS
          </h1>
          <p className="text-xs text-[#A6B1C2]">
            Manage {adminExamLabel} Prelims, {isStateGroupExam ? 'Descriptive Mains Papers (No Optional)' : '9 Full-Length Mains Papers'}, Daily Answer Writing, Instructions, Timers &amp; AI Evaluation Rubrics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setVersionDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#293A52] bg-[#172235] text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
          >
            <History className="w-3.5 h-3.5 text-[#3294FF]" />
            <span>Version History ({versions.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setPublishModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold shadow-sm cursor-pointer"
          >
            <Rocket className="w-3.5 h-3.5" />
            <span>Publish Changes</span>
          </button>
        </div>
      </div>

      {toast && (
        <div
          className={`p-3 rounded-xl border text-xs font-semibold ${
            toast.isError
              ? 'bg-rose-500/10 border-rose-500/40 text-rose-300'
              : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* 7 Submenu Navigation Strip */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#293A52] pb-3">
        {submenus.map((m) => {
          const Icon = m.icon;
          const active = activeTab === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveTab(m.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                active
                  ? 'bg-[#1677F8] border-[#3294FF] text-white shadow-xs'
                  : 'bg-[#172235] border-[#293A52] text-[#A6B1C2] hover:text-[#F4F7FC]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Submenu Content */}
      {activeTab === 'overview' && (
        <PracticeCmsOverviewTab
          stats={overview}
          loading={loading}
          onRefresh={loadAll}
          onNavigateTab={setActiveTab}
          onOpenPublishModal={() => setPublishModalOpen(true)}
        />
      )}

      {activeTab === 'prelims' && (
        <PrelimsCmsTab
          papers={papers}
          questions={prelimsQuestions}
          onRefresh={loadAll}
          onToast={showToast}
        />
      )}

      {activeTab === 'mains' && (
        <MainsCmsTab
          papers={papers}
          questions={mainsQuestions}
          onRefresh={loadAll}
          onToast={showToast}
        />
      )}

      {activeTab === 'awp' && awpConfig && (
        <DailyAwpCmsTab
          awpConfig={awpConfig}
          questions={awpQuestions}
          onChangeConfig={setAwpConfig}
          onSaveConfig={async (publishNow) => {
            await practiceCmsService.saveSettings('awp_config', awpConfig, publishNow);
            await loadAll();
            showToast(publishNow ? 'AWP configuration published.' : 'AWP draft saved.');
          }}
          onRefresh={loadAll}
          onToast={showToast}
        />
      )}

      {activeTab === 'instructions' && (
        <InstructionsCmsTab docs={instructions} onRefresh={loadAll} onToast={showToast} />
      )}

      {activeTab === 'exam-settings' && awpConfig && systemRules && (
        <ExamSettingsCmsTab
          papers={papers}
          awpConfig={awpConfig}
          systemRules={systemRules}
          onChangeSystemRules={setSystemRules}
          onChangeAwpConfig={setAwpConfig}
          onRefresh={loadAll}
          onToast={showToast}
          onNavigateTab={(t) => setActiveTab(t)}
        />
      )}

      {activeTab === 'eval-settings' && evaluationConfig && (
        <EvaluationSettingsCmsTab
          config={evaluationConfig}
          onChangeConfig={setEvaluationConfig}
          onRefresh={loadAll}
          onToast={showToast}
        />
      )}

      {/* PUBLISH CONFIRMATION MODAL */}
      {publishModalOpen && (
        <div className="fixed inset-0 z-[80] bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#141B26] border border-[#293A52] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#293A52] pb-3">
              <h3 className="text-base font-bold text-[#F4F7FC]">
                Publish Practice &amp; Assessment Configuration
              </h3>
              <button type="button" onClick={() => setPublishModalOpen(false)} className="text-[#A6B1C2]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-[#172235] border border-[#293A52] text-xs space-y-1.5 text-[#A6B1C2]">
              <div className="font-bold text-[#F4F7FC]">What will update for students:</div>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>{papers.filter((p) => p.availabilityStatus === 'published').length}</strong> published Prelims/Mains paper configurations &amp; timers.</li>
                <li><strong>{overview?.publishedQuestions ?? 0}</strong> published questions (Draft questions stay hidden from students).</li>
                <li><strong>{instructions.filter((i) => i.status === 'published').length}</strong> rich-text instruction &amp; guideline documents.</li>
                <li>AWP presets, system exam rules, and AI Mains Evaluation rubrics.</li>
              </ul>
              <p className="text-[11px] text-emerald-400 pt-1">
                Historical examination attempts remain immutably preserved with their original question and scoring snapshots.
              </p>
            </div>

            <label className="block space-y-1 text-xs">
              <span className="text-[#A6B1C2] font-semibold">Release / Audit Summary</span>
              <input
                value={publishSummary}
                onChange={(e) => setPublishSummary(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPublishModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#293A52] text-xs font-semibold text-[#A6B1C2]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={publishingBundle}
                onClick={handleConfirmPublishBundle}
                className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold cursor-pointer"
              >
                {publishingBundle ? 'Publishing...' : 'Confirm & Publish Now'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VERSION HISTORY DRAWER */}
      {versionDrawerOpen && (
        <div className="fixed inset-0 z-[80] bg-black/75 flex justify-end">
          <div className="w-full max-w-md bg-[#141B26] border-l border-[#293A52] h-full p-5 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-[#293A52] pb-3">
              <h3 className="text-sm font-bold text-[#F4F7FC]">Immutable Publication Versions</h3>
              <button type="button" onClick={() => setVersionDrawerOpen(false)} className="text-[#A6B1C2]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs">
              {versions.map((v) => (
                <div key={v.id} className="p-3 rounded-xl bg-[#172235] border border-[#293A52] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#3294FF]">{v.entityType} · v{v.versionNumber}</span>
                    <span className="text-[10px] text-[#778397]">
                      {new Date(v.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-[#F4F7FC]">{v.changeSummary}</div>
                  <div className="text-[10px] text-[#778397]">Entity: {v.entityId} · by {v.publishedBy}</div>
                </div>
              ))}
              {versions.length === 0 && (
                <div className="text-center py-8 text-[#778397]">No published snapshots recorded yet.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
