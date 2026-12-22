import React from 'react';
import { CheckCircle2, Save, Shield } from 'lucide-react';
import {
  CmsAwpConfig,
  CmsExamPaper,
  CmsSystemRules,
} from '../../../../types/practiceCms';
import { practiceCmsService } from '../../../../services/practiceCmsService';

interface ExamSettingsCmsTabProps {
  papers: CmsExamPaper[];
  awpConfig: CmsAwpConfig;
  systemRules: CmsSystemRules;
  onChangeSystemRules: (next: CmsSystemRules) => void;
  onChangeAwpConfig: (next: CmsAwpConfig) => void;
  onRefresh: () => Promise<void>;
  onToast: (msg: string, isError?: boolean) => void;
  onNavigateTab: (tab: 'prelims' | 'mains' | 'awp') => void;
}

export const ExamSettingsCmsTab: React.FC<ExamSettingsCmsTabProps> = ({
  papers,
  awpConfig,
  systemRules,
  onChangeSystemRules,
  onChangeAwpConfig,
  onRefresh,
  onToast,
  onNavigateTab,
}) => {
  const prelimsPapers = papers.filter((p) => p.category === 'prelims');
  const mainsPapers = papers.filter((p) => p.category === 'mains');

  const handleSaveRules = async (publishNow: boolean) => {
    try {
      await practiceCmsService.saveSettings('system_rules', systemRules, publishNow);
      await practiceCmsService.saveSettings('awp_config', awpConfig, publishNow);
      await onRefresh();
      onToast(
        publishNow
          ? 'Central examination settings published (only affects newly started exams; historical attempts unchanged).'
          : 'Central examination settings draft saved.'
      );
    } catch (err: any) {
      onToast(err?.message || 'Failed to save system rules.', true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-[#172235] border border-[#293A52] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#F4F7FC]">Central Examination Settings</h3>
          <p className="text-[11px] text-[#778397]">
            Manage global timing, marking rules, upload deadlines, and live navigation constraints. Active/completed attempts retain their start-time snapshot.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSaveRules(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#293A52] bg-[#141B26] text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            onClick={() => handleSaveRules(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Publish Rules</span>
          </button>
        </div>
      </div>

      {/* System Rules */}
      <div className="p-5 rounded-2xl bg-[#172235] border border-[#293A52] space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#3294FF]">
          <Shield className="w-4 h-4" />
          <span>System Examination &amp; Integrity Rules</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {[
            { key: 'prelimsAnswerLocking', label: 'Require OMR answer-lock confirmation (Prelims)' },
            { key: 'autoSubmitOnTimerExpiry', label: 'Auto-submit & close exam on countdown 00:00' },
            { key: 'preventTimerReset', label: 'Strictly prohibit timer pause/reset/extension' },
            { key: 'enforceUploadDeadline', label: 'Strictly enforce AWP upload window expiry' },
            { key: 'allowSectionJumping', label: 'Allow jumping across question sections' },
            { key: 'allowPreviousNextNav', label: 'Enable Previous / Next sequential navigation' },
            { key: 'mainsRequireFilePerQuestionToAttempt', label: 'Count Mains Q attempted only when uploaded' },
          ].map((rule) => (
            <label
              key={rule.key}
              className="flex items-center gap-2.5 p-3 rounded-xl bg-[#141B26] border border-[#293A52] text-[#F4F7FC] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={Boolean((systemRules as any)[rule.key])}
                onChange={(e) =>
                  onChangeSystemRules({ ...systemRules, [rule.key]: e.target.checked })
                }
              />
              <span>{rule.label}</span>
            </label>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
          <label className="space-y-1">
            <span className="text-[#A6B1C2] font-semibold">Max Upload File Size (MB)</span>
            <input
              type="number"
              min={1}
              max={100}
              value={systemRules.maxUploadFileSizeMb}
              onChange={(e) =>
                onChangeSystemRules({ ...systemRules, maxUploadFileSizeMb: Number(e.target.value) })
              }
              className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[#A6B1C2] font-semibold">Allowed Answer Upload Formats</span>
            <input
              value={systemRules.allowedUploadFormats.join(', ')}
              onChange={(e) =>
                onChangeSystemRules({
                  ...systemRules,
                  allowedUploadFormats: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                })
              }
              className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
            />
          </label>
        </div>
      </div>

      {/* Snapshot Summary of Prelims, Mains & Daily AWP Durations/Marks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
        <div className="p-5 rounded-2xl bg-[#172235] border border-[#293A52] space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#F4F7FC]">PRELIMS PARAMETERS</span>
            <button
              type="button"
              onClick={() => onNavigateTab('prelims')}
              className="text-[#3294FF] font-bold hover:underline cursor-pointer"
            >
              Configure →
            </button>
          </div>
          {prelimsPapers.map((p) => (
            <div key={p.id} className="p-3 rounded-xl bg-[#141B26] border border-[#293A52] space-y-1">
              <div className="font-bold text-[#F4F7FC]">{p.title}</div>
              <div className="text-[#A6B1C2]">
                {p.durationMinutes}m · {p.totalQuestions} Qs ({p.sectionCount} sections × {p.questionsPerSection}) · {p.maxMarks} Marks
              </div>
              <div className="text-[#778397]">
                +{p.marksPerCorrect} correct / -{p.negativeMarks} wrong
              </div>
            </div>
          ))}
        </div>

        <div className="p-5 rounded-2xl bg-[#172235] border border-[#293A52] space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#F4F7FC]">MAINS PAPERS (9)</span>
            <button
              type="button"
              onClick={() => onNavigateTab('mains')}
              className="text-[#3294FF] font-bold hover:underline cursor-pointer"
            >
              Configure →
            </button>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {mainsPapers.map((p) => (
              <div key={p.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52]">
                <span className="font-semibold text-[#F4F7FC] truncate">{p.title}</span>
                <span className="font-mono text-[11px] text-[#3294FF] shrink-0">
                  {p.durationMinutes}m · {p.maxMarks}M · {p.totalQuestions}Q
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#172235] border border-[#293A52] space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#F4F7FC]">DAILY AWP PARAMETERS</span>
            <button
              type="button"
              onClick={() => onNavigateTab('awp')}
              className="text-[#3294FF] font-bold hover:underline cursor-pointer"
            >
              Configure →
            </button>
          </div>
          <div className="p-3 rounded-xl bg-[#141B26] border border-[#293A52] space-y-2">
            <div>
              <span className="text-[#778397]">Word Limits:</span>{' '}
              <span className="font-bold text-[#F4F7FC]">{awpConfig.wordLimitPresets.join(', ')}</span>
            </div>
            <div>
              <span className="text-[#778397]">Marks Presets:</span>{' '}
              <span className="font-bold text-[#F4F7FC]">{awpConfig.marksPresets.join(', ')}</span>
            </div>
            <label className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[#778397]">Upload Deadline Window</span>
              <input
                type="number"
                value={awpConfig.uploadWindowMinutes}
                onChange={(e) =>
                  onChangeAwpConfig({ ...awpConfig, uploadWindowMinutes: Number(e.target.value) })
                }
                className="w-16 px-2 py-1 rounded bg-[#172235] border border-[#293A52] text-right text-[#F4F7FC]"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
