import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  BookOpen,
  Layers,
  CheckCircle2,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CustomPlanDraft,
  MyPlanSubject,
  MyPlanChapter,
  ChapterPriority,
  ChapterDifficulty,
  ExamComponentType,
} from '../../../../types/myPlan';
import {
  PREDEFINED_UPSC_SUBJECTS,
  createSampleChaptersForSubject,
  addDaysIso,
} from '../../../../services/myPlanStorage';
import { ExamId, EXAM_WORKSPACES } from '../../../../types/examination';
import { getExamStudySubjects } from '../../../../data/examStudyCatalog';
import { useExam } from '../../../../context/ExamContext';

interface CustomPlanWizardProps {
  examId?: ExamId;
  initialDraft?: CustomPlanDraft;
  submitLabel?: string;
  titlePrefix?: string;
  hideCancel?: boolean;
  onCancel: () => void;
  onGenerateSchedule: (draft: CustomPlanDraft) => void;
}

const STEPS = [
  { num: 1, label: 'Duration' },
  { num: 2, label: 'Subjects' },
  { num: 3, label: 'Chapters' },
  { num: 4, label: 'Components' },
  { num: 5, label: 'Review' },
];

const EXAM_COMPONENT_OPTIONS: Array<{
  id: ExamComponentType;
  title: string;
  desc: string;
}> = [
  { id: 'Prelims', title: 'Prelims', desc: 'GS Paper 1 + CSAT objective MCQs & negative marking drills' },
  { id: 'Mains', title: 'Mains', desc: 'GS 1–4 answer writing practice, frameworks & case studies' },
  { id: 'Essay', title: 'Essay', desc: 'Philosophical & socio-economic essay brainstorming & mocks' },
  { id: 'Optional Subject', title: 'Optional Subject', desc: 'Dedicated Paper I & Paper II optional subject slots' },
];

export const CustomPlanWizard: React.FC<CustomPlanWizardProps> = ({
  examId: propExamId,
  initialDraft,
  submitLabel = 'GENERATE MY SCHEDULE',
  titlePrefix = 'Custom Plan Builder',
  hideCancel = false,
  onCancel,
  onGenerateSchedule,
}) => {
  const { activeExam } = useExam();
  const targetExam: ExamId = initialDraft?.examId || propExamId || activeExam;
  const supportsOptional = EXAM_WORKSPACES[targetExam]?.supportsOptional ?? true;
  const predefinedSubjectPool: readonly string[] =
    targetExam === 'UPSC_CSE' ? PREDEFINED_UPSC_SUBJECTS : getExamStudySubjects(targetExam);
  const componentOptions = supportsOptional
    ? EXAM_COMPONENT_OPTIONS
    : EXAM_COMPONENT_OPTIONS.filter((opt) => opt.id !== 'Optional Subject');

  const todayIso = new Date().toISOString().split('T')[0];

  const defaultPlanTitle =
    targetExam === 'APPSC_GROUP_1'
      ? 'My Custom APPSC Group I Strategy'
      : targetExam === 'TGPSC_GROUP_1'
        ? 'My Custom TGPSC Group I Strategy'
        : 'My Custom UPSC Strategy';

  const defaultSubjectsForExam = (): MyPlanSubject[] => {
    if (targetExam === 'APPSC_GROUP_1') {
      return [
        {
          id: 'subj-appsc-gs',
          name: 'General Studies & Mental Ability',
          chapters: createSampleChaptersForSubject('General Studies & Mental Ability', undefined, targetExam),
        },
        {
          id: 'subj-appsc-hist',
          name: 'Andhra Pradesh History & Culture',
          chapters: createSampleChaptersForSubject('Andhra Pradesh History & Culture', undefined, targetExam),
        },
        {
          id: 'subj-appsc-econ',
          name: 'Andhra Pradesh Economy & Budget',
          chapters: createSampleChaptersForSubject('Andhra Pradesh Economy & Budget', undefined, targetExam),
        },
      ];
    }
    if (targetExam === 'TGPSC_GROUP_1') {
      return [
        {
          id: 'subj-tgpsc-mov',
          name: 'Telangana History and Movement',
          chapters: createSampleChaptersForSubject('Telangana History and Movement', undefined, targetExam),
        },
        {
          id: 'subj-tgpsc-econ',
          name: 'Telangana Economy & Development',
          chapters: createSampleChaptersForSubject('Telangana Economy & Development', undefined, targetExam),
        },
        {
          id: 'subj-tgpsc-geo',
          name: 'Telangana Geography',
          chapters: createSampleChaptersForSubject('Telangana Geography', undefined, targetExam),
        },
      ];
    }
    return [
      { id: 'subj-polity', name: 'Polity', chapters: createSampleChaptersForSubject('Polity') },
      { id: 'subj-history', name: 'History', chapters: createSampleChaptersForSubject('History') },
      { id: 'subj-economy', name: 'Economy', chapters: createSampleChaptersForSubject('Economy') },
    ];
  };

  const [step, setStep] = useState<number>(1);
  const [planName, setPlanName] = useState(initialDraft?.name || defaultPlanTitle);
  const [totalDays, setTotalDays] = useState<number>(initialDraft?.totalDays || 180);
  const [startDate, setStartDate] = useState<string>(initialDraft?.startDate || todayIso);

  const [subjects, setSubjects] = useState<MyPlanSubject[]>(
    initialDraft?.subjects && initialDraft.subjects.length > 0
      ? initialDraft.subjects
      : defaultSubjectsForExam()
  );
  const [customSubjectNames, setCustomSubjectNames] = useState<string[]>(() => {
    const predefinedLower = new Set(predefinedSubjectPool.map((p) => p.toLowerCase()));
    const seedList =
      initialDraft?.subjects && initialDraft.subjects.length > 0 ? initialDraft.subjects : [];
    return seedList
      .map((s) => s.name)
      .filter((name) => !predefinedLower.has(name.toLowerCase()));
  });
  const [customSubjectInput, setCustomSubjectInput] = useState('');
  const [expandedSubjectId, setExpandedSubjectId] = useState<string | null>(
    subjects[0]?.id || null
  );
  const [newChapterTitle, setNewChapterTitle] = useState<Record<string, string>>({});
  const [targetChapterInputs, setTargetChapterInputs] = useState<Record<string, string>>({});

  const predefinedLowerSet = new Set(predefinedSubjectPool.map((s) => s.toLowerCase()));
  const allAvailableSubjects = [...predefinedSubjectPool, ...customSubjectNames];

  const [examComponents, setExamComponents] = useState<ExamComponentType[]>(
    initialDraft?.examComponents && initialDraft.examComponents.length > 0
      ? initialDraft.examComponents
      : ['Prelims', 'Mains']
  );

  const endDate = addDaysIso(startDate, Math.max(1, totalDays) - 1);
  const totalWeeks = Math.ceil(Math.max(1, totalDays) / 7);
  const totalChaptersCount = subjects.reduce((acc, s) => acc + s.chapters.length, 0);

  const toggleSubjectSelection = (name: string, isCustom = false) => {
    const exists = subjects.find((s) => s.name.toLowerCase() === name.toLowerCase());
    if (exists) {
      setSubjects(subjects.filter((s) => s.id !== exists.id));
    } else {
      const created: MyPlanSubject = {
        id: `subj-${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}`,
        name,
        isCustom,
        chapters: isCustom ? [] : createSampleChaptersForSubject(name, undefined, targetExam),
      };
      setSubjects([...subjects, created]);
      setExpandedSubjectId(created.id);
    }
  };

  const removeSelectedSubject = (subjectId: string) => {
    setSubjects((prev) => prev.filter((s) => s.id !== subjectId));
  };

  const removeCustomSubjectOption = (name: string) => {
    setCustomSubjectNames((prev) => prev.filter((n) => n.toLowerCase() !== name.toLowerCase()));
    setSubjects((prev) => prev.filter((s) => s.name.toLowerCase() !== name.toLowerCase()));
  };

  const handleAddCustomSubject = () => {
    const clean = customSubjectInput.trim();
    if (!clean) return;
    const existingAvailable = allAvailableSubjects.find(
      (s) => s.toLowerCase() === clean.toLowerCase()
    );
    const canonicalName = existingAvailable || clean;

    if (!existingAvailable) {
      setCustomSubjectNames((prev) => [...prev, canonicalName]);
    }

    if (!subjects.some((s) => s.name.toLowerCase() === canonicalName.toLowerCase())) {
      const isCustom = !predefinedLowerSet.has(canonicalName.toLowerCase());
      const created: MyPlanSubject = {
        id: `subj-custom-${Date.now()}`,
        name: canonicalName,
        isCustom,
        chapters: isCustom ? [] : createSampleChaptersForSubject(canonicalName, undefined, targetExam),
      };
      setSubjects((prev) => [...prev, created]);
      setExpandedSubjectId(created.id);
    }

    setCustomSubjectInput('');
  };

  const updateSubjectChapters = (subjectId: string, chapters: MyPlanChapter[]) => {
    setSubjects(subjects.map((s) => (s.id === subjectId ? { ...s, chapters } : s)));
  };

  const handleAddChapter = (subjectId: string) => {
    const title = (newChapterTitle[subjectId] || '').trim();
    if (!title) return;
    const subj = subjects.find((s) => s.id === subjectId);
    if (!subj) return;
    const created: MyPlanChapter = {
      id: `ch-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      title,
      priority: 'Medium',
      difficulty: 'Medium',
    };
    updateSubjectChapters(subjectId, [...subj.chapters, created]);
    setNewChapterTitle({ ...newChapterTitle, [subjectId]: '' });
  };

  const handleApplyChapterCount = (subjectId: string, subjectName: string) => {
    const subj = subjects.find((s) => s.id === subjectId);
    if (!subj) return;
    const raw = targetChapterInputs[subjectId];
    const parsed = raw !== undefined ? parseInt(raw, 10) : subj.chapters.length;
    if (!Number.isFinite(parsed) || parsed < 1) return;
    const desiredCount = Math.floor(parsed);

    if (desiredCount <= subj.chapters.length) {
      updateSubjectChapters(subjectId, subj.chapters.slice(0, desiredCount));
    } else {
      const generated = createSampleChaptersForSubject(subjectName, desiredCount, targetExam);
      const merged = [...subj.chapters, ...generated.slice(subj.chapters.length)];
      updateSubjectChapters(subjectId, merged);
    }
    setTargetChapterInputs((prev) => ({ ...prev, [subjectId]: String(desiredCount) }));
  };

  const moveChapter = (subjectId: string, index: number, dir: -1 | 1) => {
    const subj = subjects.find((s) => s.id === subjectId);
    if (!subj) return;
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= subj.chapters.length) return;
    const copy = [...subj.chapters];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    updateSubjectChapters(subjectId, copy);
  };

  const toggleExamComponent = (comp: ExamComponentType) => {
    if (examComponents.includes(comp)) {
      if (examComponents.length === 1) return; // keep at least 1
      setExamComponents(examComponents.filter((c) => c !== comp));
    } else {
      setExamComponents([...examComponents, comp]);
    }
  };

  return (
    <div className="bg-[#141B26] rounded-2xl border border-[#293A52] shadow-xl overflow-hidden text-[#F4F7FC]">
      {/* Wizard Top Bar & Progress */}
      <div className="p-5 sm:p-6 border-b border-[#293A52] bg-[#101319]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#3294FF]">
            {titlePrefix} · Step {step} of 5
          </div>
          <h2 className="text-lg font-bold text-[#F4F7FC] mt-0.5">
            {STEPS[step - 1].label} Configuration
          </h2>
        </div>

        {!hideCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-1.5 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer self-start sm:self-auto"
          >
            Cancel Wizard
          </button>
        )}
      </div>

      {/* Stepper Indicator */}
      <div className="px-5 sm:px-6 py-3.5 bg-[#101319]/30 border-b border-[#293A52] grid grid-cols-5 gap-2">
        {STEPS.map((s) => {
          const isCurrent = step === s.num;
          const isDone = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => setStep(s.num)}
              className={`flex items-center justify-center gap-2 py-2 px-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                isCurrent
                  ? 'bg-[#1677F8] text-white border-[#1677F8] shadow-sm'
                  : isDone
                  ? 'bg-[#12282B] text-[#00C4D0] border-[#008C95]/40'
                  : 'bg-[#172235] text-[#778397] border-[#293A52]'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-black/20 flex items-center justify-center text-[10px] font-bold shrink-0">
                {isDone ? '✓' : s.num}
              </span>
              <span className="hidden md:inline truncate">{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Step Body */}
      <div className="p-5 sm:p-7 space-y-6">
        {/* STEP 1: PREPARATION DURATION */}
        {step === 1 && (
          <div className="space-y-5 animate-in fade-in duration-150">
            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1.5">
                Plan Name
              </label>
              <input
                type="text"
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                placeholder="e.g. UPSC CSE 2027 Target Plan"
                className="w-full px-4 py-2.5 bg-[#101319] border border-[#293A52] rounded-xl text-sm text-[#F4F7FC] focus:outline-none focus:border-[#1677F8]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#A6B1C2] mb-1.5">
                  Total Preparation Days
                </label>
                <input
                  type="number"
                  min={7}
                  max={540}
                  value={totalDays}
                  onChange={(e) => setTotalDays(Math.max(7, Math.min(540, Number(e.target.value) || 7)))}
                  className="w-full px-4 py-2.5 bg-[#101319] border border-[#293A52] rounded-xl text-sm text-[#F4F7FC] focus:outline-none focus:border-[#1677F8]"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[60, 90, 120, 180, 300].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setTotalDays(preset)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                        totalDays === preset
                          ? 'bg-[#1677F8] text-white border-[#1677F8]'
                          : 'bg-[#172235] text-[#A6B1C2] border-[#293A52] hover:text-white'
                      }`}
                    >
                      {preset} Days
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A6B1C2] mb-1.5">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#101319] border border-[#293A52] rounded-xl text-sm text-[#F4F7FC] focus:outline-none focus:border-[#1677F8]"
                />
              </div>
            </div>

            {/* Auto-calculated Duration Summary */}
            <div className="p-4 rounded-2xl bg-[#172235] border border-[#293A52] grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <span className="text-[11px] text-[#778397] uppercase font-bold block">Calculated End Date</span>
                <span className="text-sm font-bold text-[#F4F7FC] mt-0.5 block">{endDate}</span>
              </div>
              <div>
                <span className="text-[11px] text-[#778397] uppercase font-bold block">Total Weeks</span>
                <span className="text-sm font-bold text-[#3294FF] mt-0.5 block">{totalWeeks} Weeks</span>
              </div>
              <div>
                <span className="text-[11px] text-[#778397] uppercase font-bold block">Duration Summary</span>
                <span className="text-sm font-bold text-emerald-400 mt-0.5 block">
                  {totalDays} Days ({Math.round(totalDays / 30)} Months)
                </span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: ADD SUBJECTS */}
        {step === 2 && (
          <div className="space-y-5 animate-in fade-in duration-150">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <p className="text-xs text-[#A6B1C2]">
                Select the UPSC subjects you want to include in your preparation schedule ({subjects.length} selected).
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {allAvailableSubjects.map((subj) => {
                const isCustom = !predefinedLowerSet.has(subj.toLowerCase());
                const isSelected = subjects.some((s) => s.name.toLowerCase() === subj.toLowerCase());
                return (
                  <div key={subj} className="inline-flex items-center">
                    <button
                      type="button"
                      onClick={() => toggleSubjectSelection(subj, isCustom)}
                      className={`px-3.5 py-2 text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
                        isCustom ? 'rounded-l-xl border-r-0' : 'rounded-xl'
                      } ${
                        isSelected
                          ? 'bg-[#1677F8] text-white border-[#1677F8] shadow-sm'
                          : 'bg-[#172235] text-[#A6B1C2] border-[#293A52] hover:text-[#F4F7FC] hover:border-[#3294FF]/50'
                      }`}
                    >
                      <span>{isSelected ? '✓' : '+'}</span>
                      <span>{subj}</span>
                    </button>
                    {isCustom && (
                      <button
                        type="button"
                        onClick={() => removeCustomSubjectOption(subj)}
                        title={`Delete custom subject ${subj}`}
                        aria-label={`Delete custom subject ${subj}`}
                        className={`px-2 py-2 rounded-r-xl border text-xs transition-all cursor-pointer flex items-center justify-center ${
                          isSelected
                            ? 'bg-[#1677F8] text-white/85 hover:text-white border-[#1677F8] border-l-white/25'
                            : 'bg-[#172235] text-[#778397] hover:text-rose-400 border-[#293A52]'
                        }`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Selected Subjects Strip with One-Click Remove */}
            {subjects.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-[#101319]/80 border border-[#293A52] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#A6B1C2]">
                    Selected Subjects ({subjects.length})
                  </span>
                  {subjects.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setSubjects([])}
                      className="text-[11px] font-semibold text-rose-400 hover:text-rose-300 cursor-pointer"
                    >
                      Remove All
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {subjects.map((s) => (
                    <span
                      key={s.id}
                      className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-lg bg-[#172235] border border-[#293A52] text-xs font-semibold text-[#F4F7FC]"
                    >
                      <span>{s.name}</span>
                      <button
                        type="button"
                        onClick={() => removeSelectedSubject(s.id)}
                        title={`Remove ${s.name}`}
                        aria-label={`Remove ${s.name}`}
                        className="p-0.5 rounded text-[#778397] hover:text-rose-400 hover:bg-rose-500/15 transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Add Custom Subject */}
            <div className="p-4 rounded-2xl bg-[#101319] border border-[#293A52] flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={customSubjectInput}
                onChange={(e) => setCustomSubjectInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCustomSubject())}
                placeholder="Add Custom Subject (e.g. PSIR Optional Paper 1, CSAT Quantitative)"
                className="flex-1 px-3.5 py-2 bg-[#141B26] border border-[#293A52] rounded-xl text-xs text-[#F4F7FC] placeholder-[#64748B] focus:outline-none focus:border-[#1677F8]"
              />
              <button
                type="button"
                onClick={handleAddCustomSubject}
                className="px-4 py-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-xs font-semibold text-[#3294FF] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Custom Subject</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: ADD CHAPTERS */}
        {step === 3 && (
          <div className="space-y-3 animate-in fade-in duration-150">
            <p className="text-xs text-[#A6B1C2]">
              Expand each subject to set total chapters, add/edit/reorder chapters, and assign Priority & Difficulty.
            </p>

            {subjects.map((subj) => {
              const isOpen = expandedSubjectId === subj.id;
              return (
                <div
                  key={subj.id}
                  className="rounded-2xl border border-[#293A52] bg-[#101319]/60 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedSubjectId(isOpen ? null : subj.id)}
                    className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-[#172235]/60 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <BookOpen className="w-4 h-4 text-[#3294FF]" />
                      <span className="text-sm font-bold text-[#F4F7FC]">{subj.name}</span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#172235] text-[#3294FF] border border-[#293A52]">
                        {subj.chapters.length} Chapters
                      </span>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#A6B1C2]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#A6B1C2]" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="p-4 border-t border-[#293A52] space-y-3 bg-[#141B26]">
                      {/* Quick Set Total Chapters */}
                      <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-[#293A52]/70">
                        <span className="text-[11px] text-[#A6B1C2] font-semibold">Set Total Chapters:</span>
                        <input
                          type="number"
                          min={1}
                          value={targetChapterInputs[subj.id] ?? String(subj.chapters.length)}
                          onChange={(e) =>
                            setTargetChapterInputs({
                              ...targetChapterInputs,
                              [subj.id]: e.target.value,
                            })
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleApplyChapterCount(subj.id, subj.name);
                            }
                          }}
                          className="w-20 px-2.5 py-1 text-xs bg-[#101319] border border-[#293A52] rounded-lg text-[#F4F7FC]"
                        />
                        <button
                          type="button"
                          onClick={() => handleApplyChapterCount(subj.id, subj.name)}
                          className="px-3 py-1 rounded-lg bg-[#172235] border border-[#293A52] text-[11px] font-semibold text-[#3294FF] hover:bg-[#1B293D] cursor-pointer"
                        >
                          Generate Chapters
                        </button>
                      </div>

                      {/* Chapters List */}
                      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                        {subj.chapters.map((ch, cIdx) => (
                          <div
                            key={ch.id}
                            className="flex flex-wrap sm:flex-nowrap items-center gap-2 p-2 rounded-xl bg-[#101319] border border-[#293A52]"
                          >
                            <span className="text-[11px] font-mono text-[#778397] w-5 text-center">
                              {cIdx + 1}
                            </span>
                            <input
                              type="text"
                              value={ch.title}
                              onChange={(e) => {
                                const updated = subj.chapters.map((item) =>
                                  item.id === ch.id ? { ...item, title: e.target.value } : item
                                );
                                updateSubjectChapters(subj.id, updated);
                              }}
                              className="flex-1 min-w-[160px] px-2.5 py-1 text-xs bg-[#141B26] border border-[#293A52] rounded-lg text-[#F4F7FC]"
                            />
                            <select
                              value={ch.priority}
                              onChange={(e) => {
                                const updated = subj.chapters.map((item) =>
                                  item.id === ch.id
                                    ? { ...item, priority: e.target.value as ChapterPriority }
                                    : item
                                );
                                updateSubjectChapters(subj.id, updated);
                              }}
                              className="px-2 py-1 text-[11px] bg-[#141B26] border border-[#293A52] rounded-lg text-[#A6B1C2]"
                            >
                              <option value="High">High Priority</option>
                              <option value="Medium">Medium Priority</option>
                              <option value="Low">Low Priority</option>
                            </select>
                            <select
                              value={ch.difficulty}
                              onChange={(e) => {
                                const updated = subj.chapters.map((item) =>
                                  item.id === ch.id
                                    ? { ...item, difficulty: e.target.value as ChapterDifficulty }
                                    : item
                                );
                                updateSubjectChapters(subj.id, updated);
                              }}
                              className="px-2 py-1 text-[11px] bg-[#141B26] border border-[#293A52] rounded-lg text-[#A6B1C2]"
                            >
                              <option value="Easy">Easy</option>
                              <option value="Medium">Medium</option>
                              <option value="Hard">Hard</option>
                            </select>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => moveChapter(subj.id, cIdx, -1)}
                                className="p-1 text-[#778397] hover:text-[#F4F7FC] cursor-pointer"
                                title="Move Up"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveChapter(subj.id, cIdx, 1)}
                                className="p-1 text-[#778397] hover:text-[#F4F7FC] cursor-pointer"
                                title="Move Down"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateSubjectChapters(
                                    subj.id,
                                    subj.chapters.filter((item) => item.id !== ch.id)
                                  )
                                }
                                className="p-1 text-rose-400 hover:bg-rose-500/15 rounded cursor-pointer"
                                title="Delete Chapter"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Add Individual Chapter */}
                      <div className="flex gap-2 pt-1">
                        <input
                          type="text"
                          value={newChapterTitle[subj.id] || ''}
                          onChange={(e) =>
                            setNewChapterTitle({ ...newChapterTitle, [subj.id]: e.target.value })
                          }
                          onKeyDown={(e) =>
                            e.key === 'Enter' && (e.preventDefault(), handleAddChapter(subj.id))
                          }
                          placeholder={`Add chapter to ${subj.name}...`}
                          className="flex-1 px-3 py-1.5 text-xs bg-[#101319] border border-[#293A52] rounded-xl text-[#F4F7FC] placeholder-[#64748B]"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddChapter(subj.id)}
                          className="px-3 py-1.5 rounded-xl bg-[#1677F8] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* STEP 4: EXAMINATION COMPONENTS */}
        {step === 4 && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <p className="text-xs text-[#A6B1C2]">
              Select one or more {EXAM_WORKSPACES[targetExam]?.code || 'UPSC'} examination components to include in your daily schedule:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {componentOptions.map((opt) => {
                const isSelected = examComponents.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleExamComponent(opt.id)}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                      isSelected
                        ? 'bg-[#172235] border-[#1677F8] ring-1 ring-[#1677F8]/40'
                        : 'bg-[#101319] border-[#293A52] hover:border-[#3294FF]/40'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected
                          ? 'bg-[#1677F8] border-[#1677F8] text-white'
                          : 'border-[#293A52] bg-[#141B26]'
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#F4F7FC]">{opt.title}</div>
                      <div className="text-xs text-[#A6B1C2] mt-0.5">{opt.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 5: REVIEW PLAN */}
        {step === 5 && (
          <div className="space-y-5 animate-in fade-in duration-150">
            <div className="p-5 rounded-2xl bg-[#101319] border border-[#293A52] space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-[#293A52]">
                <div>
                  <span className="text-[11px] font-bold uppercase text-[#3294FF]">Plan Summary</span>
                  <h3 className="text-base font-bold text-[#F4F7FC]">{planName}</h3>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#12282B] text-[#00C4D0] border border-[#008C95]/40">
                  Ready to Generate
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-[#778397] block">Preparation Duration</span>
                  <span className="font-bold text-[#F4F7FC]">{totalDays} Days</span>
                </div>
                <div>
                  <span className="text-[#778397] block">Total Weeks</span>
                  <span className="font-bold text-[#F4F7FC]">{totalWeeks} Weeks</span>
                </div>
                <div>
                  <span className="text-[#778397] block">Total Chapters</span>
                  <span className="font-bold text-[#3294FF]">{totalChaptersCount} Chapters</span>
                </div>
                <div>
                  <span className="text-[#778397] block">Start Date</span>
                  <span className="font-bold text-[#F4F7FC]">{startDate}</span>
                </div>
                <div>
                  <span className="text-[#778397] block">End Date</span>
                  <span className="font-bold text-[#F4F7FC]">{endDate}</span>
                </div>
                <div>
                  <span className="text-[#778397] block">Exam Components</span>
                  <span className="font-bold text-[#F4F7FC]">{examComponents.join(', ')}</span>
                </div>
              </div>

              <div>
                <span className="text-[11px] text-[#778397] block mb-1.5">
                  Selected Subjects ({subjects.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {subjects.map((s) => (
                    <span
                      key={s.id}
                      className="px-2.5 py-1 rounded-lg bg-[#172235] border border-[#293A52] text-[11px] font-semibold text-[#A6B1C2]"
                    >
                      {s.name} ({s.chapters.length})
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Wizard Footer Controls */}
      <div className="px-5 sm:px-6 py-4 border-t border-[#293A52] bg-[#101319]/60 flex items-center justify-between">
        <button
          type="button"
          onClick={() => (step > 1 ? setStep(step - 1) : onCancel())}
          className="px-4 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{step === 1 ? 'Back' : 'Previous'}</span>
        </button>

        {step < 5 ? (
          <button
            type="button"
            onClick={() => setStep(step + 1)}
            disabled={step === 2 && subjects.length === 0}
            className="px-5 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <span>Next Step</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() =>
              onGenerateSchedule({
                examId: targetExam,
                name: planName.trim() || defaultPlanTitle,
                totalDays,
                startDate,
                subjects,
                examComponents: supportsOptional
                  ? examComponents
                  : examComponents.filter((c) => c !== 'Optional Subject'),
              })
            }
            className="px-6 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold flex items-center gap-2 cursor-pointer shadow-md"
          >
            <Sparkles className="w-4 h-4" />
            <span>{submitLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
};
