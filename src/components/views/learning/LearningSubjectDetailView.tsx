import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  GraduationCap,
  Layers,
  Award,
  Clock,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Languages as LanguagesIcon,
  CheckCircle2,
  BarChart3,
  Target,
  Sparkles,
  LucideIcon,
} from 'lucide-react';
import {
  LearningSubjectItem,
  SubjectDetailedData,
  SubjectModule,
  SubSubjectOption,
  TopicItem,
  ResourceTypeKey,
} from '../../../types/learningSpace';
import { LearningSpaceService } from '../../../services/learningSpaceService';
import {
  OPTIONAL_SUBJECTS_LIST,
  LANGUAGES_LIST,
  getOptionalSubjectDetailedData,
  getLanguageDetailedData,
} from '../../../data/learningTopicsData';
import { apiClient } from '../../../services/apiClient';
import {
  mergeOptionalSubjectsCatalog,
  toOptionalBackendId,
} from '../../../utils/optionalSubjectsCatalog';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { TopicRowItem, DrawerType } from './TopicRowItem';
import { UpgradeRequiredModal, UpgradeModalContext } from './UpgradeRequiredModal';
import {
  PlanTier,
  getPlanDisplayName,
  getRequiredPlanForLearningResource,
  normalizePlanTier,
} from '../../../services/subscriptionService';

interface LearningSubjectDetailViewProps {
  subject: LearningSubjectItem;
  subjectIcon: LucideIcon;
  onBack: () => void;
  userPlan?: string;
  onOpenUpgradePlan?: () => void;
  onInstantUnlock?: (tier: PlanTier) => void;
}

const RESOURCE_LABELS: Record<ResourceTypeKey, string> = {
  video: 'Video Lecture',
  notes: 'Study Material',
  'revision-notes': 'Quick Revision Notes',
  pyqs: 'Topic-wise Prelims & Mains PYQs',
  mcqs: 'Topic-wise Prelims & Mains MCQs',
};

export const LearningSubjectDetailView: React.FC<LearningSubjectDetailViewProps> = ({
  subject,
  subjectIcon: SubjectIcon,
  onBack,
  userPlan = 'Free',
  onOpenUpgradePlan,
}) => {
  const isOptionalPage = subject.id === 'optional-subjects';
  const isLanguagesPage = subject.id === 'languages';
  const hasSubSubjectSelector = isOptionalPage || isLanguagesPage;

  const [selectedSubSubjectId, setSelectedSubSubjectId] = useState<string>(() => {
    if (isOptionalPage) return 'opt-psir';
    if (isLanguagesPage) return 'english';
    return '';
  });
  const [optionalCatalog, setOptionalCatalog] = useState<SubSubjectOption[]>(() =>
    mergeOptionalSubjectsCatalog([], []).map((o) => ({
      id: o.id,
      name: o.name,
      shortName: o.shortName,
      paperCode: o.paperCode,
      weightage: o.weightage,
      estimatedHours: o.estimatedHours,
      description: o.description,
      modules: [],
    }))
  );
  const [isSubSubjectDropdownOpen, setIsSubSubjectDropdownOpen] = useState(false);
  const subSubjectDropdownRef = useRef<HTMLDivElement>(null);

  // Sync dynamic Optional Subjects list from Admin Panel (added, edited, or deleted optionals)
  useEffect(() => {
    if (!isOptionalPage) return;
    let cancelled = false;
    const loadOptionals = async () => {
      try {
        const res = await apiClient.get<{ success?: boolean; data?: any[]; deletedIds?: string[] }>(
          '/learning-space/subjects?track=optional'
        );
        if (!cancelled && res?.success) {
          const merged = mergeOptionalSubjectsCatalog(res.data || [], res.deletedIds || []);
          const mapped: SubSubjectOption[] = merged.map((o) => ({
            id: o.id,
            name: o.name,
            shortName: o.shortName,
            paperCode: o.paperCode,
            weightage: o.weightage,
            estimatedHours: o.estimatedHours,
            description: o.description,
            modules: [],
          }));
          setOptionalCatalog(mapped);
          if (mapped.length > 0 && !mapped.some((m) => m.id === selectedSubSubjectId)) {
            setSelectedSubSubjectId(mapped[0].id);
          }
        }
      } catch {
        // keep default merged catalog
      }
    };
    loadOptionals();
    window.addEventListener('notutorr:learning_space_updated', loadOptionals);
    window.addEventListener('notutorr:admin_updated', loadOptionals);
    return () => {
      cancelled = true;
      window.removeEventListener('notutorr:learning_space_updated', loadOptionals);
      window.removeEventListener('notutorr:admin_updated', loadOptionals);
    };
  }, [isOptionalPage]);

  const subSubjectList: SubSubjectOption[] = isOptionalPage
    ? optionalCatalog
    : isLanguagesPage
    ? LANGUAGES_LIST
    : [];
  const activeSubSubject =
    subSubjectList.find((s) => s.id === selectedSubSubjectId) || subSubjectList[0];

  const [subjectData, setSubjectData] = useState<SubjectDetailedData>(() =>
    LearningSpaceService.getSubjectData(
      subject.id,
      subject.name,
      subject.paperCode,
      subject.weightage,
      subject.estimatedHours
    )
  );
  const [effectivePlan, setEffectivePlan] = useState<string>(userPlan);
  const [isLoadingSubject, setIsLoadingSubject] = useState<boolean>(true);

  // Selected module ID (defaults to first module with chapters, or first module)
  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(
    subjectData.modules.find((m) => (m.topics?.length || 0) > 0)?.id ||
      subjectData.modules[0]?.id ||
      null
  );
  const [isModuleDropdownOpen, setIsModuleDropdownOpen] = useState(false);
  const moduleDropdownRef = useRef<HTMLDivElement>(null);

  // One open resource panel per chapter
  const [activeDrawers, setActiveDrawers] = useState<Record<string, DrawerType | null>>({});
  const [loadingResources, setLoadingResources] = useState<Record<string, DrawerType | null>>({});
  const [resourcePayloads, setResourcePayloads] = useState<Record<string, any>>({});

  // Contextual Upgrade Modal
  const [upgradeModal, setUpgradeModal] = useState<UpgradeModalContext | null>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        subSubjectDropdownRef.current &&
        !subSubjectDropdownRef.current.contains(event.target as Node)
      ) {
        setIsSubSubjectDropdownOpen(false);
      }
      if (
        moduleDropdownRef.current &&
        !moduleDropdownRef.current.contains(event.target as Node)
      ) {
        setIsModuleDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Load dynamic DB-backed subject data
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setIsLoadingSubject(true);
      if (isOptionalPage) {
        const optId = toOptionalBackendId(selectedSubSubjectId || optionalCatalog[0]?.id || 'psir');
        const baseId = optId.replace(/^opt-/, '');
        const optMeta = optionalCatalog.find((o) => o.id === optId);
        // Prefer live DB-backed modules/chapters edited in Admin Panel; fall back to built-in catalog if not yet seeded
        let data: SubjectDetailedData | null = null;
        try {
          const fetched = await LearningSpaceService.fetchSubjectData(
            optId,
            optMeta?.name || 'Optional Subject',
            optMeta?.paperCode || 'Optional Papers 1 & 2',
            optMeta?.weightage || '500 Marks (250 + 250)',
            optMeta?.estimatedHours || 90,
            optMeta?.description || '',
            0,
            'optional'
          );
          if (fetched && Array.isArray(fetched.modules) && fetched.modules.length > 0) {
            data = fetched;
          }
        } catch {
          // fallback below
        }
        if (!data) {
          const hasBuiltIn = OPTIONAL_SUBJECTS_LIST.some((o) => o.id === baseId);
          data = hasBuiltIn
            ? getOptionalSubjectDetailedData(baseId)
            : {
                subjectId: optId,
                subjectName: optMeta?.name || 'Optional Subject',
                paperCode: optMeta?.paperCode || 'Optional Papers 1 & 2',
                weightage: optMeta?.weightage || '500 Marks (250 + 250)',
                estimatedHours: optMeta?.estimatedHours || 90,
                overallCompletionPct: 0,
                modules: [],
              };
        }
        if (!cancelled) {
          setSubjectData(data);
          setExpandedModuleId(data.modules[0]?.id || null);
          setIsLoadingSubject(false);
        }
        return;
      }
      if (isLanguagesPage) {
        const data = getLanguageDetailedData(selectedSubSubjectId || 'english');
        if (!cancelled) {
          setSubjectData(data);
          setExpandedModuleId(data.modules[0]?.id || null);
          setIsLoadingSubject(false);
        }
        return;
      }

      const data = await LearningSpaceService.fetchSubjectData(
        subject.id,
        subject.name,
        subject.paperCode,
        subject.weightage,
        subject.estimatedHours,
        subject.description,
        0,
        subject.track,
        subject.classRange
      );
      if (!cancelled) {
        setSubjectData(data);
        setExpandedModuleId((prev) =>
          prev && data.modules.some((m) => m.id === prev)
            ? prev
            : data.modules.find((m) => (m.topics?.length || 0) > 0)?.id ||
              data.modules[0]?.id ||
              null
        );
        setIsLoadingSubject(false);
      }
    };
    load();
    const handleSync = () => {
      setResourcePayloads({});
      load();
    };
    window.addEventListener('notutorr:learning_space_updated', handleSync);
    return () => {
      cancelled = true;
      window.removeEventListener('notutorr:learning_space_updated', handleSync);
    };
  }, [subject.id, selectedSubSubjectId, isOptionalPage, isLanguagesPage]);

  useEffect(() => {
    setEffectivePlan(userPlan);
  }, [userPlan]);

  // Handle resource click with backend entitlement enforcement
  const handleSelectResource = async (topic: TopicItem, type: DrawerType) => {
    // Toggle close if already open
    if (activeDrawers[topic.id] === type) {
      setActiveDrawers((prev) => ({ ...prev, [topic.id]: null }));
      return;
    }

    const cacheKey = `${topic.id}::${type}`;
    if (resourcePayloads[cacheKey]) {
      setActiveDrawers((prev) => ({ ...prev, [topic.id]: type }));
      return;
    }

    setLoadingResources((prev) => ({ ...prev, [topic.id]: type }));
    const res = await LearningSpaceService.fetchChapterResource(topic.id, type);
    setLoadingResources((prev) => ({ ...prev, [topic.id]: null }));

    if (res.locked) {
      const reqPlan = res.requiredPlan || getRequiredPlanForLearningResource(type);
      setUpgradeModal({
        resourceLabel: `${RESOURCE_LABELS[type]} — ${topic.title}`,
        requiredPlan: reqPlan,
        requiredPlanDisplay: res.requiredPlanDisplay || getPlanDisplayName(reqPlan),
        currentPlan: res.currentPlan || effectivePlan,
        benefits: res.benefits,
        message: res.message,
      });
      return;
    }

    if (res.ok) {
      const payload = res.data || null;
      if (payload && typeof payload === 'object' && Object.keys(payload).length > 0) {
        setResourcePayloads((prev) => ({ ...prev, [cacheKey]: payload }));
      }
      setActiveDrawers((prev) => ({ ...prev, [topic.id]: type }));
    } else {
      // Fallback check using normalized plan if offline
      const reqPlan = getRequiredPlanForLearningResource(type);
      const currTier = normalizePlanTier(effectivePlan);
      const ranks: Record<PlanTier, number> = { Free: 0, Basic: 1, Pro: 2, Premium: 3 };
      if (ranks[currTier] < ranks[reqPlan]) {
        setUpgradeModal({
          resourceLabel: `${RESOURCE_LABELS[type]} — ${topic.title}`,
          requiredPlan: reqPlan,
          requiredPlanDisplay: getPlanDisplayName(reqPlan),
          currentPlan: effectivePlan,
        });
      } else {
        setActiveDrawers((prev) => ({ ...prev, [topic.id]: type }));
      }
    }
  };

  // Handle activity completion and recompute 3-level progress
  const handleActivityUpdate = async (
    topic: TopicItem,
    update: {
      videoWatched?: boolean;
      videoProgressPct?: number;
      materialCompleted?: boolean;
      revisionCompleted?: boolean;
      pyqPracticed?: boolean;
      mcqPracticed?: boolean;
      mcqBestScore?: number;
      mcqTotalMarks?: number;
    }
  ) => {
    const mod = subjectData.modules.find((m) => m.topics.some((t) => t.id === topic.id));
    if (!mod) return;

    // Optimistic local update
    const prevProg = topic.progress || {
      chapterId: topic.id,
      videoWatched: false,
      videoProgressPct: 0,
      materialCompleted: false,
      revisionCompleted: false,
      pyqPracticed: false,
      mcqPracticed: false,
      completionPct: 0,
      isCompleted: false,
    };

    const mergedProg = {
      ...prevProg,
      ...update,
      videoWatched: update.videoWatched ?? prevProg.videoWatched,
      materialCompleted: update.materialCompleted ?? prevProg.materialCompleted,
      revisionCompleted: update.revisionCompleted ?? prevProg.revisionCompleted,
      pyqPracticed: update.pyqPracticed ?? prevProg.pyqPracticed,
      mcqPracticed: update.mcqPracticed ?? prevProg.mcqPracticed,
    };

    const doneCount = [
      mergedProg.videoWatched,
      mergedProg.materialCompleted,
      mergedProg.revisionCompleted,
      mergedProg.pyqPracticed,
      mergedProg.mcqPracticed,
    ].filter(Boolean).length;
    const optimisticPct = Math.round((doneCount / 5) * 100);
    mergedProg.completionPct = optimisticPct;
    mergedProg.isCompleted = optimisticPct >= 100;

    setSubjectData((prev) => {
      const nextModules = prev.modules.map((m) => {
        if (m.id !== mod.id) return m;
        const nextTopics = m.topics.map((t) =>
          t.id === topic.id
            ? {
                ...t,
                progress: mergedProg,
                completionPct: mergedProg.completionPct,
                isCompleted: mergedProg.isCompleted,
              }
            : t
        );
        const modPct =
          nextTopics.length > 0
            ? Math.round(
                nextTopics.reduce((a, b) => a + (b.completionPct ?? 0), 0) / nextTopics.length
              )
            : 0;
        const completedTopicsCount = nextTopics.filter((t) => t.isCompleted).length;
        const status: SubjectModule['status'] =
          modPct <= 0 ? 'Not Started' : modPct >= 100 ? 'Completed' : 'In Progress';
        return {
          ...m,
          topics: nextTopics,
          completionPct: modPct,
          completedTopicsCount,
          status,
        };
      });
      const allTopics = nextModules.flatMap((m) => m.topics);
      const overallPct =
        allTopics.length > 0
          ? Math.round(
              allTopics.reduce((a, b) => a + (b.completionPct ?? 0), 0) / allTopics.length
            )
          : 0;
      return {
        ...prev,
        modules: nextModules,
        userProgressPercent: overallPct,
      };
    });

    // Persist to Supabase
    const saved = await LearningSpaceService.saveChapterProgress({
      subjectId: subjectData.subjectId,
      moduleId: mod.id,
      chapterId: topic.id,
      ...update,
    });
    if (saved) {
      setSubjectData((prev) => {
        const nextModules = prev.modules.map((m) => {
          if (m.id !== mod.id) return m;
          const nextTopics = m.topics.map((t) =>
            t.id === topic.id
              ? {
                  ...t,
                  progress: saved,
                  completionPct: saved.completionPct,
                  isCompleted: saved.isCompleted,
                }
              : t
          );
          const modPct =
            nextTopics.length > 0
              ? Math.round(
                  nextTopics.reduce((a, b) => a + (b.completionPct ?? 0), 0) / nextTopics.length
                )
              : 0;
          const completedTopicsCount = nextTopics.filter((t) => t.isCompleted).length;
          const status: SubjectModule['status'] =
            modPct <= 0 ? 'Not Started' : modPct >= 100 ? 'Completed' : 'In Progress';
          return {
            ...m,
            topics: nextTopics,
            completionPct: modPct,
            completedTopicsCount,
            status,
          };
        });
        const allTopics = nextModules.flatMap((m) => m.topics);
        const overallPct =
          allTopics.length > 0
            ? Math.round(
                allTopics.reduce((a, b) => a + (b.completionPct ?? 0), 0) / allTopics.length
              )
            : 0;
        return { ...prev, modules: nextModules, userProgressPercent: overallPct };
      });
    }
  };

  // Derived analytics
  const totalModules = subjectData.modulesCount ?? subjectData.modules.length;
  const totalChapters = subjectData.modules.reduce((acc, m) => acc + (m.topics?.length || m.topicsCount || 0), 0);
  const completedChapters = subjectData.modules.reduce(
    (acc, m) => acc + m.topics.filter((t) => t.isCompleted).length,
    0
  );
  const overallProgress = subjectData.userProgressPercent ?? 0;

  const paperLabel =
    subjectData.paperName && subjectData.paperNumber
      ? `${subjectData.paperName} · ${subjectData.paperNumber}`
      : subjectData.paperCode;

  const prelimsMarks = subjectData.prelimsWeightageMarks || subjectData.weightage || '—';
  const mainsMarks = subjectData.mainsWeightageMarks || subjectData.weightage || '—';

  return (
    <div className="w-full min-h-full flex flex-col bg-[#080C13] pb-10">
      {/* TOP DARK NAVY NAVIGATION BAR */}
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-3 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="group inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#141B26] hover:bg-[#1B2638] text-[#F4F7FC] text-xs font-bold border border-[#293A52] transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#3294FF] transition-transform group-hover:-translate-x-0.5" />
          <span>Back to Learning Space</span>
        </button>

        {hasSubSubjectSelector && (
          <div className="relative" ref={subSubjectDropdownRef}>
            <button
              type="button"
              onClick={() => setIsSubSubjectDropdownOpen((o) => !o)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-bold cursor-pointer"
            >
              {isOptionalPage ? (
                <GraduationCap className="w-4 h-4 text-amber-400" />
              ) : (
                <LanguagesIcon className="w-4 h-4 text-amber-400" />
              )}
              <span>{activeSubSubject?.shortName || 'Select'}</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {isSubSubjectDropdownOpen && (
              <div className="absolute right-0 mt-2 z-40 w-72 bg-[#141F33] border border-[#293D5E] rounded-2xl shadow-2xl p-1.5 max-h-80 overflow-y-auto">
                {subSubjectList.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => {
                      setSelectedSubSubjectId(sub.id);
                      setIsSubSubjectDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      sub.id === selectedSubSubjectId
                        ? 'bg-[#1677F8]/20 text-[#60B0FF] border border-[#3294FF]/40'
                        : 'text-[#CBD5E1] hover:bg-[#1C2B45] hover:text-white'
                    }`}
                  >
                    {sub.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* PREMIUM DARK LEARNING WORKSPACE */}
      <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 flex-1">
        <div className="w-full rounded-3xl bg-[#0D1526] border border-[#223450] shadow-2xl p-4 sm:p-6 lg:p-7 space-y-6">
          {/* ================================================================ */}
          {/* B. SUBJECT HEADER AND ANALYTICS                                  */}
          {/* ================================================================ */}
          <section
            aria-label="Subject Header and Analytics"
            className="bg-[#121D32] rounded-2xl border border-[#243857] shadow-lg p-5 sm:p-6 space-y-5"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#1677F8]/15 border border-[#3294FF]/40 text-[#38BDF8] flex items-center justify-center shrink-0 shadow-inner">
                  <SubjectIcon className="w-6 h-6" />
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#1677F8]/15 border border-[#3294FF]/35 text-[#60B0FF] text-[11px] font-bold uppercase tracking-wider mb-1.5">
                    <Sparkles className="w-3 h-3" />
                    <span>{paperLabel}</span>
                  </div>
                  <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#F4F7FC] tracking-tight">
                    {hasSubSubjectSelector && activeSubSubject
                      ? `${subject.name} · ${activeSubSubject.shortName}`
                      : subjectData.subjectName}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#94A8C4] mt-1 max-w-2xl leading-relaxed">
                    {hasSubSubjectSelector && activeSubSubject
                      ? activeSubSubject.description
                      : subject.description}
                  </p>
                </div>
              </div>

              {/* Overall Subject Progress Indicator */}
              <div className="w-full lg:w-72 rounded-2xl bg-[#0B1220] border border-[#243857] p-4 space-y-2.5 shrink-0">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8FA4C2]">
                    Overall Subject Progress
                  </span>
                  <span
                    className={`text-sm font-black tabular-nums ${
                      overallProgress >= 100
                        ? 'text-emerald-400'
                        : overallProgress > 0
                        ? 'text-[#38BDF8]'
                        : 'text-[#F4F7FC]'
                    }`}
                  >
                    {overallProgress}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#1E2E47] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      overallProgress >= 100
                        ? 'bg-emerald-500'
                        : 'bg-gradient-to-r from-[#1677F8] to-[#38BDF8]'
                    }`}
                    style={{ width: `${Math.max(0, Math.min(100, overallProgress))}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#8FA4C2] font-medium">
                  <span>
                    {completedChapters} of {totalChapters} chapters completed
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#1677F8]/15 border border-[#3294FF]/30 text-[#60B0FF] font-bold text-[10px]">
                    {getPlanDisplayName(normalizePlanTier(effectivePlan))}
                  </span>
                </div>
              </div>
            </div>

            {/* 5 Analytics Stat Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-1">
              <div className="rounded-xl bg-[#0E1729] border border-[#243857] hover:border-[#3294FF]/45 transition-colors p-3.5">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8FA4C2]">
                  <BookOpen className="w-3.5 h-3.5 text-[#38BDF8]" />
                  <span>Paper</span>
                </div>
                <div className="text-sm font-bold text-[#F4F7FC] mt-1.5 truncate">
                  {subjectData.paperCode}
                </div>
              </div>

              <div className="rounded-xl bg-[#0E1729] border border-[#243857] hover:border-amber-400/45 transition-colors p-3.5">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8FA4C2]">
                  <Target className="w-3.5 h-3.5 text-amber-400" />
                  <span>Prelims Weightage</span>
                </div>
                <div className="text-sm font-bold text-[#F4F7FC] mt-1.5 truncate">
                  {prelimsMarks}
                </div>
              </div>

              <div className="rounded-xl bg-[#0E1729] border border-[#243857] hover:border-indigo-400/45 transition-colors p-3.5">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8FA4C2]">
                  <Award className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Mains Weightage</span>
                </div>
                <div className="text-sm font-bold text-[#F4F7FC] mt-1.5 truncate">
                  {mainsMarks}
                </div>
              </div>

              <div className="rounded-xl bg-[#0E1729] border border-[#243857] hover:border-[#3294FF]/45 transition-colors p-3.5">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8FA4C2]">
                  <Layers className="w-3.5 h-3.5 text-[#3294FF]" />
                  <span>Total Modules</span>
                </div>
                <div className="text-sm font-bold text-[#F4F7FC] mt-1.5">
                  {totalModules} {totalModules === 1 ? 'Module' : 'Modules'}
                </div>
              </div>

              <div className="rounded-xl bg-[#0E1729] border border-[#243857] hover:border-emerald-400/45 transition-colors p-3.5 col-span-2 sm:col-span-1">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8FA4C2]">
                  <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Est. Completion</span>
                </div>
                <div className="text-sm font-bold text-[#F4F7FC] mt-1.5">
                  {subjectData.estimatedHours} Hours
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================ */}
          {/* C & D. MODULE DROPDOWN SELECTOR + SELECTED MODULE CHAPTERS       */}
          {/* ================================================================ */}
          <section aria-label="Course Modules" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#38BDF8]" />
                <h2 className="text-sm sm:text-base font-bold text-[#F4F7FC]">
                  Curriculum Modules ({subjectData.modules.length})
                </h2>
                {isLoadingSubject && (
                  <span className="text-xs text-[#8FA4C2] font-medium ml-1">
                    Syncing...
                  </span>
                )}
              </div>

              {/* MODULE SELECTOR DROPDOWN BUTTON */}
              {subjectData.modules.length > 0 && (() => {
                const selectedMod =
                  subjectData.modules.find((m) => m.id === expandedModuleId) ||
                  subjectData.modules[0];
                return (
                  <div className="relative w-full sm:w-auto sm:min-w-[300px]" ref={moduleDropdownRef}>
                    <button
                      type="button"
                      onClick={() => setIsModuleDropdownOpen((o) => !o)}
                      className="w-full inline-flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#15243E] hover:bg-[#1A2D4D] border border-[#3294FF]/55 text-[#F4F7FC] text-xs sm:text-sm font-bold shadow-md shadow-blue-950/30 transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="px-2 py-0.5 rounded-md bg-[#1677F8] text-white font-mono text-[10px] font-black shrink-0">
                          MOD {selectedMod.moduleNumber}
                        </span>
                        <span className="truncate">{selectedMod.title}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-semibold text-[#8FA4C2] hidden sm:inline">
                          {selectedMod.topics?.length || 0} Ch.
                        </span>
                        {isModuleDropdownOpen ? (
                          <ChevronUp className="w-4 h-4 text-[#38BDF8]" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#38BDF8]" />
                        )}
                      </div>
                    </button>

                    {isModuleDropdownOpen && (
                      <div className="absolute right-0 mt-2 z-40 w-full sm:w-[360px] bg-[#101B30] border border-[#2B4266] rounded-2xl shadow-2xl p-1.5 space-y-1 max-h-80 overflow-y-auto animate-in fade-in duration-150">
                        {subjectData.modules.map((mod) => {
                          const isSelected = mod.id === selectedMod.id;
                          const chCount = mod.topics?.length || 0;
                          const modDone = (mod.topics || []).filter((t) => t.isCompleted).length;
                          return (
                            <button
                              key={mod.id}
                              type="button"
                              onClick={() => {
                                setExpandedModuleId(mod.id);
                                setIsModuleDropdownOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2.5 rounded-xl transition-all flex items-center justify-between gap-3 cursor-pointer ${
                                isSelected
                                  ? 'bg-[#1677F8]/20 border border-[#3294FF]/50 text-white'
                                  : 'text-[#CBD5E1] hover:bg-[#182844] hover:text-white border border-transparent'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-black shrink-0 ${
                                    isSelected
                                      ? 'bg-[#1677F8] text-white'
                                      : 'bg-[#192842] text-[#60B0FF]'
                                  }`}
                                >
                                  MOD {mod.moduleNumber}
                                </span>
                                <div className="min-w-0">
                                  <div className="text-xs font-bold truncate">{mod.title}</div>
                                  <div className="text-[10px] text-[#8FA4C2] mt-0.5">
                                    {chCount} {chCount === 1 ? 'Chapter' : 'Chapters'} · {mod.estimatedHours} Hours
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="text-[10px] font-bold text-[#60B0FF] tabular-nums">
                                  {modDone}/{chCount}
                                </span>
                                {isSelected && <CheckCircle2 className="w-4 h-4 text-[#38BDF8]" />}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            {subjectData.modules.length === 0 ? (
              <div className="p-10 text-center text-xs text-[#8FA4C2] bg-[#111B2E] rounded-2xl border border-[#243857]">
                No modules have been published for this subject yet.
              </div>
            ) : (() => {
              const mod =
                subjectData.modules.find((m) => m.id === expandedModuleId) ||
                subjectData.modules[0];
              const modTopics = mod.topics || [];
              const modCompletedCount = modTopics.filter((t) => t.isCompleted).length;
              const modPct =
                mod.completionPct !== undefined
                  ? mod.completionPct
                  : modTopics.length > 0
                  ? Math.round(
                      modTopics.reduce(
                        (a, t) => a + (t.completionPct ?? (t.isCompleted ? 100 : 0)),
                        0
                      ) / modTopics.length
                    )
                  : 0;
              const modStatus: SubjectModule['status'] =
                mod.status ||
                (modPct <= 0 ? 'Not Started' : modPct >= 100 ? 'Completed' : 'In Progress');

              return (
                <div
                  key={mod.id}
                  className="rounded-2xl border bg-[#121D32] border-[#3294FF]/55 shadow-[0_8px_28px_rgba(22,119,248,0.14)] overflow-hidden"
                >
                  {/* Selected Module Header */}
                  <div className="p-5 sm:p-6 bg-[#15243E] border-b border-[#243857] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-start gap-4 min-w-0 flex-1">
                      <div className="px-3 py-2 rounded-xl font-mono text-xs font-black shrink-0 border bg-[#1677F8] text-white border-[#3294FF] shadow-md shadow-blue-900/40">
                        MOD {mod.moduleNumber}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                              modStatus === 'Completed'
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                                : modStatus === 'In Progress'
                                ? 'bg-[#1677F8]/15 text-[#60B0FF] border-[#3294FF]/35'
                                : 'bg-[#1A2942] text-[#94A8C4] border-[#2B4266]'
                            }`}
                          >
                            {modStatus === 'Completed' && <CheckCircle2 className="w-3 h-3" />}
                            {modStatus}
                          </span>

                          <span className="text-xs text-[#8FA4C2] font-medium">
                            {modTopics.length} {modTopics.length === 1 ? 'Chapter' : 'Chapters'} · {mod.estimatedHours} Hours
                          </span>
                        </div>

                        <h3 className="text-base sm:text-lg font-bold text-[#F4F7FC] tracking-tight">
                          {mod.title}
                        </h3>

                        {mod.description && (
                          <p className="text-xs text-[#94A8C4] mt-1 leading-relaxed">
                            {mod.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Module Progress */}
                    <div className="w-full sm:w-52 space-y-1.5 shrink-0">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#8FA4C2] font-medium">
                          {modCompletedCount}/{modTopics.length} done
                        </span>
                        <span
                          className={`font-bold tabular-nums ${
                            modPct >= 100
                              ? 'text-emerald-400'
                              : modPct > 0
                              ? 'text-[#38BDF8]'
                              : 'text-[#8FA4C2]'
                          }`}
                        >
                          {modPct}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#1E2E47] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            modPct >= 100 ? 'bg-emerald-500' : 'bg-[#1677F8]'
                          }`}
                          style={{ width: `${Math.max(0, Math.min(100, modPct))}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Chapters Directly Underneath Selected Module */}
                  <div className="p-4 sm:p-5 bg-[#0C1424] space-y-2.5 animate-in fade-in duration-150">
                    {modTopics.length === 0 ? (
                      <div className="p-8 text-center text-xs text-[#8FA4C2] bg-[#121D32] rounded-2xl border border-[#243857]">
                        No chapters added to this module yet.
                      </div>
                    ) : (
                      modTopics.map((topic) => (
                        <TopicRowItem
                          key={topic.id}
                          topic={topic}
                          subjectName={subjectData.subjectName}
                          activeDrawer={activeDrawers[topic.id] || null}
                          loadingResource={loadingResources[topic.id] || null}
                          loadedResourceData={
                            activeDrawers[topic.id]
                              ? resourcePayloads[`${topic.id}::${activeDrawers[topic.id]}`]
                              : null
                          }
                          onSelectResource={handleSelectResource}
                          onCloseDrawer={() =>
                            setActiveDrawers((prev) => ({ ...prev, [topic.id]: null }))
                          }
                          onActivityUpdate={handleActivityUpdate}
                          userPlan={effectivePlan}
                          subjectResourceToggles={(subjectData as any).resourceToggles}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })()}
          </section>
        </div>
      </div>

      {/* Contextual Upgrade Modal */}
      <UpgradeRequiredModal
        context={upgradeModal}
        onClose={() => setUpgradeModal(null)}
        onUpgradeNow={() => onOpenUpgradePlan?.()}
      />

      <div className="mt-8">
        <NotutorrWatermarkFooter text="Notutorr IAS Academy · Subject Learning Ecosystem" />
      </div>
    </div>
  );
};
