import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  GraduationCap,
  Layers,
  Award,
  FolderTree,
  ChevronDown,
  Clock,
  CheckCircle2,
  LucideIcon,
  Sparkles,
  BookOpen,
  Languages as LanguagesIcon,
} from 'lucide-react';
import {
  LearningSubjectItem,
  SubjectDetailedData,
  SubjectModule,
  SubSubjectOption,
} from '../../../types/learningSpace';
import { ModuleHeaderBanner } from '../../layout/ModuleHeaderBanner';
import { LEARNING_SPACE_BANNER, LEARNING_SPACE_BANNER_PUBLIC } from '../../../assets';
import { LearningSpaceService } from '../../../services/learningSpaceService';
import {
  OPTIONAL_SUBJECTS_LIST,
  LANGUAGES_LIST,
  getOptionalSubjectDetailedData,
  getLanguageDetailedData,
} from '../../../data/learningTopicsData';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { TopicRowItem, DrawerType } from './TopicRowItem';
import { PlanTier } from '../../../services/subscriptionService';

interface LearningSubjectDetailViewProps {
  subject: LearningSubjectItem;
  subjectIcon: LucideIcon;
  onBack: () => void;
  userPlan?: string;
  onOpenUpgradePlan?: () => void;
  onInstantUnlock?: (tier: PlanTier) => void;
}

export const LearningSubjectDetailView: React.FC<LearningSubjectDetailViewProps> = ({
  subject,
  subjectIcon: SubjectIcon,
  onBack,
  userPlan = 'Free',
  onOpenUpgradePlan,
  onInstantUnlock,
}) => {
  // Check if current subject is "Optional Subjects" or "Languages"
  const isOptionalPage = subject.id === 'optional-subjects';
  const isLanguagesPage = subject.id === 'languages';
  const hasSubSubjectSelector = isOptionalPage || isLanguagesPage;

  // Sub-subject selection state (for Optionals or Languages)
  const [selectedSubSubjectId, setSelectedSubSubjectId] = useState<string>(() => {
    if (isOptionalPage) return 'psir';
    if (isLanguagesPage) return 'english';
    return '';
  });

  const [isSubSubjectDropdownOpen, setIsSubSubjectDropdownOpen] = useState(false);
  const subSubjectDropdownRef = useRef<HTMLDivElement>(null);

  // Compute active sub-subject catalog
  const subSubjectList: SubSubjectOption[] = isOptionalPage
    ? OPTIONAL_SUBJECTS_LIST
    : isLanguagesPage
    ? LANGUAGES_LIST
    : [];

  const activeSubSubject =
    subSubjectList.find((s) => s.id === selectedSubSubjectId) || subSubjectList[0];

  // Resolve detailed subject data
  const getInitialSubjectData = (): SubjectDetailedData => {
    if (isOptionalPage) {
      return getOptionalSubjectDetailedData(selectedSubSubjectId || 'psir');
    }
    if (isLanguagesPage) {
      return getLanguageDetailedData(selectedSubSubjectId || 'english');
    }
    return LearningSpaceService.getSubjectData(
      subject.id,
      subject.name,
      subject.paperCode,
      subject.weightage,
      subject.estimatedHours
    );
  };

  const [subjectData, setSubjectData] = useState<SubjectDetailedData>(getInitialSubjectData);

  // Active Module State (Button 3)
  const [activeModuleId, setActiveModuleId] = useState<string>(
    subjectData.modules[0]?.id || 'mod-1'
  );
  const [isModuleDropdownOpen, setIsModuleDropdownOpen] = useState(false);
  const moduleDropdownRef = useRef<HTMLDivElement>(null);

  // Active topic drawer state (which row and which of the 5 icons is open)
  const [activeDrawerState, setActiveDrawerState] = useState<{
    topicId: string;
    drawer: DrawerType;
  } | null>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        moduleDropdownRef.current &&
        !moduleDropdownRef.current.contains(event.target as Node)
      ) {
        setIsModuleDropdownOpen(false);
      }
      if (
        subSubjectDropdownRef.current &&
        !subSubjectDropdownRef.current.contains(event.target as Node)
      ) {
        setIsSubSubjectDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handler: When user selects an Optional Subject or Language
  const handleSelectSubSubject = (subId: string) => {
    setSelectedSubSubjectId(subId);
    const newData = isOptionalPage
      ? getOptionalSubjectDetailedData(subId)
      : getLanguageDetailedData(subId);

    setSubjectData(newData);
    setActiveModuleId(newData.modules[0]?.id || 'mod-1');
    setIsSubSubjectDropdownOpen(false);
    setActiveDrawerState(null); // collapse any open drawer
  };

  // Find currently active module
  const activeModule =
    subjectData.modules.find((m) => m.id === activeModuleId) || subjectData.modules[0];

  const topics = activeModule?.topics || [];
  const hasMultipleModules = subjectData.modules && subjectData.modules.length > 1;

  // Toggle drawer for a specific topic
  const handleToggleDrawer = (topicId: string, drawer: DrawerType) => {
    setActiveDrawerState((prev) => {
      if (prev && prev.topicId === topicId && prev.drawer === drawer) {
        return null; // close if clicking the same open icon
      }
      return { topicId, drawer };
    });
  };

  // Performance calculation
  const completedCount = topics.filter((t) => t.isCompleted).length;
  const performancePercent =
    topics.length > 0 ? Math.round((completedCount / topics.length) * 100) : 0;

  return (
    <div className="w-full min-h-full flex flex-col select-none animate-in fade-in duration-200 bg-[#FAF8F5] pb-16">
      {/* 1. TOP ATTACHED 175PX HERO BANNER WITH INTEGRATED BACK BUTTON */}
      <div className="relative w-full shrink-0">
        <ModuleHeaderBanner
          title={
            hasSubSubjectSelector && activeSubSubject
              ? `${subject.name} · ${activeSubSubject.shortName}`
              : subject.name
          }
          badgeText={`UPSC CSE 2027 · ${subjectData.paperCode}`}
          badgeIcon={SubjectIcon || GraduationCap}
          badgeBgColor="bg-amber-50/95"
          badgeTextColor="text-amber-800"
          subtitle={
            hasSubSubjectSelector && activeSubSubject
              ? activeSubSubject.description
              : subject.description
          }
          bannerImage={LEARNING_SPACE_BANNER}
          fallbackImage={LEARNING_SPACE_BANNER_PUBLIC}
          imageAlt={`${subject.name} Lecture Banner`}
        />

        {/* Back to Learning Space Return Navigation Button */}
        <div className="absolute top-4 left-4 sm:top-5 sm:left-6 z-10">
          <button
            type="button"
            onClick={onBack}
            className="group flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 hover:bg-white text-slate-700 hover:text-slate-900 text-xs font-bold shadow-md hover:shadow-lg border border-white/80 backdrop-blur-md transition-all cursor-pointer active:scale-95"
            title="Return to Learning Space"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5 text-slate-600 group-hover:text-slate-900" />
            <span>Back to Learning Space</span>
          </button>
        </div>
      </div>

      {/* 2. MAIN SUBJECT WORKSPACE */}
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-6 space-y-6">
        {/* --- CONTROL BUTTONS NAVIGATION (5 BUTTONS + EXTRA SELECTOR FOR OPTIONALS/LANGUAGES) --- */}
        <section
          aria-label="Subject Control Navigation"
          className={`w-full grid gap-2.5 sm:gap-3 ${
            hasSubSubjectSelector
              ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6'
              : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
          }`}
        >
          {/* EXTRA BUTTON: Select Subject (Optional Subjects) or Select Language (Languages) */}
          {hasSubSubjectSelector && (
            <div className="relative col-span-2 sm:col-span-1" ref={subSubjectDropdownRef}>
              <button
                type="button"
                onClick={() => setIsSubSubjectDropdownOpen(!isSubSubjectDropdownOpen)}
                className="w-full h-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl sm:rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 border-2 border-amber-500/50 hover:border-amber-500 text-left shadow-[0_2px_10px_rgba(245,158,11,0.12)] transition-all cursor-pointer active:scale-[0.98]"
                title={`Click to choose ${isOptionalPage ? 'Optional Subject' : 'Language Paper'}`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-lg sm:rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 shadow-2xs font-bold">
                    {isOptionalPage ? (
                      <GraduationCap className="w-4 h-4" />
                    ) : (
                      <LanguagesIcon className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] font-black text-amber-900 uppercase tracking-wider block">
                      {isOptionalPage ? 'Select Subject' : 'Select Language'}
                    </span>
                    <span className="text-xs font-black text-slate-900 truncate block">
                      {activeSubSubject?.shortName || 'Choose'}
                    </span>
                  </div>
                </div>

                <ChevronDown
                  className={`w-4 h-4 text-amber-800 shrink-0 transition-transform duration-200 ${
                    isSubSubjectDropdownOpen ? 'rotate-180 text-amber-950' : ''
                  }`}
                />
              </button>

              {/* Sub-Subject Dropdown Menu */}
              {isSubSubjectDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 z-40 w-72 sm:w-80 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden p-1.5 space-y-1 animate-in fade-in zoom-in-95 duration-150 max-h-80 overflow-y-auto">
                  <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 flex items-center justify-between">
                    <span>
                      {isOptionalPage
                        ? 'Select Optional Subject:'
                        : 'Select Language Paper:'}
                    </span>
                    <span className="text-amber-700 font-bold">{subSubjectList.length} Options</span>
                  </div>

                  {subSubjectList.map((item) => {
                    const isSelected = selectedSubSubjectId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectSubSubject(item.id)}
                        className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-100 text-amber-950 font-bold border border-amber-300 shadow-2xs'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <span className="text-xs font-bold text-slate-900 truncate block">
                            {item.name}
                          </span>
                          <span className="text-[10px] text-slate-500 block">
                            {item.paperCode} · {item.weightage}
                          </span>
                        </div>
                        {isSelected && (
                          <span className="w-2 h-2 rounded-full bg-amber-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Button 1 - Paper */}
          <div
            title={`Subject Paper: ${subjectData.paperCode}`}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl sm:rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_2px_8px_rgba(0,0,0,0.03)]"
          >
            <div className="w-8 h-8 rounded-lg sm:rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0 shadow-2xs">
              <Layers className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Paper
              </span>
              <span className="text-xs font-bold text-slate-800 truncate block">
                {subjectData.paperCode}
              </span>
            </div>
          </div>

          {/* Button 2 - Marks and Weightage */}
          <div
            title={`Syllabus Weightage: ${subjectData.weightage}`}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl sm:rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_2px_8px_rgba(0,0,0,0.03)]"
          >
            <div className="w-8 h-8 rounded-lg sm:rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0 shadow-2xs">
              <Award className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Weightage
              </span>
              <span className="text-xs font-bold text-slate-800 truncate block">
                {subjectData.weightage}
              </span>
            </div>
          </div>

          {/* Button 3 - Modules (with dropdown if modules exist) */}
          <div className="relative" ref={moduleDropdownRef}>
            <button
              type="button"
              onClick={() => {
                if (hasMultipleModules) {
                  setIsModuleDropdownOpen(!isModuleDropdownOpen);
                }
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl sm:rounded-2xl bg-white border transition-all shadow-[0_2px_8px_rgba(0,0,0,0.03)] text-left ${
                hasMultipleModules
                  ? 'border-indigo-200 hover:border-indigo-400 cursor-pointer active:scale-[0.98]'
                  : 'border-[#E8E5DF] cursor-default'
              }`}
              title={
                hasMultipleModules
                  ? 'Click to switch syllabus modules'
                  : 'Core Module Curriculum'
              }
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg sm:rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0 shadow-2xs">
                  <FolderTree className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Modules
                  </span>
                  <span className="text-xs font-bold text-slate-800 truncate block">
                    {hasMultipleModules
                      ? `Module ${activeModule?.moduleNumber || '01'}`
                      : 'Module: Core'}
                  </span>
                </div>
              </div>

              {/* Dropdown Chevron: only appears if modules exist */}
              {hasMultipleModules && (
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                    isModuleDropdownOpen ? 'rotate-180 text-indigo-600' : ''
                  }`}
                />
              )}
            </button>

            {/* Dropdown Menu */}
            {hasMultipleModules && isModuleDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-2 z-30 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden p-1.5 space-y-1 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                  Select Syllabus Module ({subjectData.modules.length}):
                </div>
                {subjectData.modules.map((mod) => (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => {
                      setActiveModuleId(mod.id);
                      setIsModuleDropdownOpen(false);
                      setActiveDrawerState(null); // reset open drawer on module change
                    }}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                      activeModuleId === mod.id
                        ? 'bg-indigo-50 text-indigo-950 font-bold'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <span className="text-[11px] text-indigo-600 font-mono font-bold block">
                        Module {mod.moduleNumber}
                      </span>
                      <span className="text-xs font-semibold truncate block">
                        {mod.title}
                      </span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0">
                      {mod.topicsCount} Topics
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Button 4 - Est. Duration Hours */}
          <div
            title={`Estimated Duration: ${activeModule?.estimatedHours || subjectData.estimatedHours} Hours`}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl sm:rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_2px_8px_rgba(0,0,0,0.03)]"
          >
            <div className="w-8 h-8 rounded-lg sm:rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0 shadow-2xs">
              <Clock className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Est. Duration
              </span>
              <span className="text-xs font-bold text-slate-800 truncate block">
                {activeModule?.estimatedHours || subjectData.estimatedHours} Hours
              </span>
            </div>
          </div>

          {/* Button 5 - Performance */}
          <div
            title={`User Performance: ${performancePercent}% Completed`}
            className="col-span-2 sm:col-span-1 flex items-center gap-2.5 px-3 py-2.5 rounded-xl sm:rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_2px_8px_rgba(0,0,0,0.03)]"
          >
            <div className="w-8 h-8 rounded-lg sm:rounded-xl bg-purple-50 text-purple-600 border border-purple-100 flex items-center justify-center shrink-0 shadow-2xs">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Performance
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-800">
                  {performancePercent}%
                </span>
                <div className="flex-1 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-purple-600 h-full rounded-full transition-all duration-300"
                    style={{ width: `${performancePercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* --- SUBJECT / MODULE MAIN HEADING --- */}
        <section
          aria-label="Module Main Header"
          className="pt-2 pb-1 border-b border-slate-200/80 flex flex-wrap items-end justify-between gap-3"
        >
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-200/80 text-slate-700 text-[11px] font-bold mb-1">
              <Sparkles className="w-3 h-3 text-amber-600" />
              <span>
                {hasSubSubjectSelector && activeSubSubject
                  ? `${subject.name} · ${activeSubSubject.shortName}`
                  : subject.name}{' '}
                · Module {activeModule?.moduleNumber || '01'}
              </span>
            </div>
            <h2 className="font-playfair text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {activeModule?.title || subject.name}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 max-w-2xl">
              {activeModule?.description || subject.description}
            </p>
          </div>

          <div className="text-[11px] text-slate-400 font-semibold">
            Showing all {topics.length} Syllabus Topics
          </div>
        </section>

        {/* --- TOPICS IN ROWS (WITH 5 ICONS & EXPANDABLE DRAWERS) --- */}
        <section
          aria-label="Syllabus Topics List"
          className="space-y-2.5 sm:space-y-3"
        >
          {topics.map((topicItem) => {
            const isTopicDrawerActive =
              activeDrawerState?.topicId === topicItem.id;
            const currentDrawer = isTopicDrawerActive
              ? activeDrawerState.drawer
              : null;

            return (
              <TopicRowItem
                key={topicItem.id}
                topic={topicItem}
                subjectName={
                  hasSubSubjectSelector && activeSubSubject
                    ? `${subject.name} (${activeSubSubject.shortName})`
                    : subject.name
                }
                activeDrawer={currentDrawer}
                onToggleDrawer={(drawerType) =>
                  handleToggleDrawer(topicItem.id, drawerType)
                }
                userPlan={userPlan}
                onOpenUpgradePlan={onOpenUpgradePlan}
                onInstantUnlock={onInstantUnlock}
              />
            );
          })}
        </section>
      </div>

      {/* NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-8"
        text={`Notutorr IAS Academy · ${subject.name} Syllabus Archive`}
      />
    </div>
  );
};
