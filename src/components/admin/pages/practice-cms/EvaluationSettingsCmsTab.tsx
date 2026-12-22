import React, { useState } from 'react';
import { CheckCircle2, FileText, Save, Sparkles } from 'lucide-react';
import { CmsEvaluationConfig } from '../../../../types/practiceCms';
import { practiceCmsService } from '../../../../services/practiceCmsService';

interface EvaluationSettingsCmsTabProps {
  config: CmsEvaluationConfig;
  onChangeConfig: (next: CmsEvaluationConfig) => void;
  onRefresh: () => Promise<void>;
  onToast: (msg: string, isError?: boolean) => void;
}

export const EvaluationSettingsCmsTab: React.FC<EvaluationSettingsCmsTabProps> = ({
  config,
  onChangeConfig,
  onRefresh,
  onToast,
}) => {
  const [newSubjectKey, setNewSubjectKey] = useState('');
  const [newSubjectRubric, setNewSubjectRubric] = useState('');
  const [saving, setSaving] = useState(false);

  const totalWeight = config.criteria.reduce((s, c) => s + Number(c.weightPercent || 0), 0);

  const handleSave = async (publishNow: boolean) => {
    if (Math.abs(totalWeight - 100) > 0.5) {
      onToast(`Criteria weights must sum to 100% (currently ${totalWeight}%).`, true);
      return;
    }
    setSaving(true);
    try {
      await practiceCmsService.saveSettings('evaluation_config', config, publishNow);
      await onRefresh();
      onToast(
        publishNow
          ? 'Evaluation settings published cleanly into Evaluate Mains Answer AI engine.'
          : 'Evaluation rubric draft saved.'
      );
    } catch (err: any) {
      onToast(err?.message || 'Failed to save evaluation config.', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-[#172235] border border-[#293A52] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#F4F7FC] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#3294FF]" />
            <span>Evaluate Mains Answer · Rubric &amp; PDF Controls</span>
          </h3>
          <p className="text-[11px] text-[#778397]">
            Directly configures the existing Evaluate Mains Answer OCR + AI evaluation + Red-Pen Annotated PDF system without duplicating the engine.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#293A52] bg-[#141B26] text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Publish Evaluation Settings</span>
          </button>
        </div>
      </div>

      {/* Evaluation Criteria & Marks Distribution */}
      <div className="p-5 rounded-2xl bg-[#172235] border border-[#293A52] space-y-4 text-xs">
        <div className="flex items-center justify-between">
          <div className="font-bold uppercase tracking-wider text-[#F4F7FC]">
            Evaluation Criteria &amp; Marks Distribution
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-full font-mono font-bold ${
              Math.abs(totalWeight - 100) <= 0.5
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
            }`}
          >
            Total Weight: {totalWeight}% (Target: 100%)
          </span>
        </div>

        <div className="space-y-2.5">
          {config.criteria.map((c, idx) => (
            <div key={c.key} className="p-3 rounded-xl bg-[#141B26] border border-[#293A52] grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
              <input
                value={c.label}
                onChange={(e) => {
                  const next = [...config.criteria];
                  next[idx] = { ...c, label: e.target.value };
                  onChangeConfig({ ...config, criteria: next });
                }}
                className="md:col-span-4 px-2.5 py-1.5 rounded bg-[#172235] border border-[#293A52] font-bold text-[#F4F7FC]"
              />
              <div className="md:col-span-2 flex items-center gap-1.5">
                <input
                  type="number"
                  value={c.weightPercent}
                  onChange={(e) => {
                    const next = [...config.criteria];
                    next[idx] = { ...c, weightPercent: Number(e.target.value) };
                    onChangeConfig({ ...config, criteria: next });
                  }}
                  className="w-full px-2.5 py-1.5 rounded bg-[#172235] border border-[#293A52] font-mono text-[#3294FF] font-bold"
                />
                <span className="text-[#778397]">%</span>
              </div>
              <input
                value={c.description}
                onChange={(e) => {
                  const next = [...config.criteria];
                  next[idx] = { ...c, description: e.target.value };
                  onChangeConfig({ ...config, criteria: next });
                }}
                className="md:col-span-6 px-2.5 py-1.5 rounded bg-[#172235] border border-[#293A52] text-[#A6B1C2]"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Subject-Specific Rubrics */}
      <div className="p-5 rounded-2xl bg-[#172235] border border-[#293A52] space-y-4 text-xs">
        <div className="font-bold uppercase tracking-wider text-[#F4F7FC]">
          Subject-Specific Rubrics
        </div>
        <div className="space-y-2.5">
          {Object.entries(config.subjectRubrics).map(([subj, rubric]) => (
            <div key={subj} className="p-3 rounded-xl bg-[#141B26] border border-[#293A52] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#3294FF]">{subj}</span>
                <button
                  type="button"
                  onClick={() => {
                    const next = { ...config.subjectRubrics };
                    delete next[subj];
                    onChangeConfig({ ...config, subjectRubrics: next });
                  }}
                  className="text-rose-400 text-[11px]"
                >
                  Remove
                </button>
              </div>
              <textarea
                rows={2}
                value={rubric}
                onChange={(e) =>
                  onChangeConfig({
                    ...config,
                    subjectRubrics: { ...config.subjectRubrics, [subj]: e.target.value },
                  })
                }
                className="w-full px-2.5 py-1.5 rounded bg-[#172235] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-2 pt-2 border-t border-[#293A52]">
          <input
            value={newSubjectKey}
            onChange={(e) => setNewSubjectKey(e.target.value)}
            placeholder="Paper / Subject (e.g. Sociology)"
            className="md:col-span-4 px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
          />
          <input
            value={newSubjectRubric}
            onChange={(e) => setNewSubjectRubric(e.target.value)}
            placeholder="Subject evaluation expectation directive..."
            className="md:col-span-6 px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
          />
          <button
            type="button"
            onClick={() => {
              if (!newSubjectKey.trim() || !newSubjectRubric.trim()) return;
              onChangeConfig({
                ...config,
                subjectRubrics: {
                  ...config.subjectRubrics,
                  [newSubjectKey.trim()]: newSubjectRubric.trim(),
                },
              });
              setNewSubjectKey('');
              setNewSubjectRubric('');
            }}
            className="md:col-span-2 px-3 py-2 rounded-lg bg-[#1677F8] text-white font-bold cursor-pointer"
          >
            + Add Rubric
          </button>
        </div>
      </div>

      {/* Assessment Toggles + Feedback Tone + PDF Report Template */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        <div className="p-5 rounded-2xl bg-[#172235] border border-[#293A52] space-y-3">
          <div className="font-bold uppercase tracking-wider text-[#F4F7FC]">
            Assessment Checkpoints &amp; Word Limit Tolerance
          </div>
          <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#141B26] border border-[#293A52]">
            <span className="text-[#A6B1C2]">Word-Limit Tolerance (%)</span>
            <input
              type="number"
              value={config.wordLimitTolerancePercent}
              onChange={(e) =>
                onChangeConfig({ ...config, wordLimitTolerancePercent: Number(e.target.value) })
              }
              className="w-20 px-2 py-1 rounded bg-[#172235] border border-[#293A52] text-right text-[#F4F7FC]"
            />
          </label>
          {[
            { key: 'penalizeExcessWords', label: 'Penalize excessive over-writing beyond tolerance' },
            { key: 'strictFactualAccuracyCheck', label: 'Strict factual accuracy & statutory citation verification' },
            { key: 'checkIntroAndConclusion', label: 'Evaluate Introduction & Balanced Way-Forward Conclusion' },
            { key: 'checkStructureAndPresentation', label: 'Score structure, sub-headings & micro-diagrams' },
            { key: 'includeModelAnswerInFeedback', label: 'Generate improved Model Answer in report' },
            { key: 'includeRedPenAnnotations', label: 'Generate Red-Pen Margin Annotations on scanned answer' },
          ].map((chk) => (
            <label key={chk.key} className="flex items-center gap-2 text-[#A6B1C2] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean((config as any)[chk.key])}
                onChange={(e) => onChangeConfig({ ...config, [chk.key]: e.target.checked })}
              />
              <span>{chk.label}</span>
            </label>
          ))}
        </div>

        <div className="p-5 rounded-2xl bg-[#172235] border border-[#293A52] space-y-3">
          <div className="font-bold uppercase tracking-wider text-[#F4F7FC] flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#3294FF]" />
            <span>Feedback Style &amp; PDF Report Template</span>
          </div>
          <label className="block space-y-1">
            <span className="text-[#A6B1C2]">Examiner Feedback Tone</span>
            <select
              value={config.feedbackTone}
              onChange={(e) => onChangeConfig({ ...config, feedbackTone: e.target.value as any })}
              className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
            >
              <option value="strict_upsc">Strict UPSC Marking (Realistic Examiner)</option>
              <option value="balanced_mentor">Balanced Mentor Critique</option>
              <option value="encouraging">Constructive Practice Mode</option>
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-[#A6B1C2]">PDF Report Header Title</span>
            <input
              value={config.pdfHeaderTitle}
              onChange={(e) => onChangeConfig({ ...config, pdfHeaderTitle: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[#A6B1C2]">PDF Report Footer Note</span>
            <input
              value={config.pdfFooterNote}
              onChange={(e) => onChangeConfig({ ...config, pdfFooterNote: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
            />
          </label>
        </div>
      </div>
    </div>
  );
};
