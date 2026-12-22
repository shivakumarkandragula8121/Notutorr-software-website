import React from 'react';
import {
  Video,
  BookOpen,
  Zap,
  History,
  CheckSquare,
  CheckCircle2,
  Loader2,
  X,
} from 'lucide-react';
import { TopicItem, ResourceTypeKey } from '../../../types/learningSpace';
import { TopicVideoDrawer } from './TopicVideoDrawer';
import { TopicNotesDocumentDrawer } from './TopicNotesDocumentDrawer';
import { TopicRevisionNotesDrawer } from './TopicRevisionNotesDrawer';
import { TopicPYQsDrawer } from './TopicPYQsDrawer';
import { TopicMCQsDrawer } from './TopicMCQsDrawer';
import { TopicResourceEmptyState } from './TopicResourceEmptyState';
import {
  hasPlanAccess,
  getRequiredPlanForLearningResource,
  getPlanDisplayName,
} from '../../../services/subscriptionService';

class DrawerErrorBoundary extends React.Component<
  { resetKey: string; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { resetKey: string; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }
  render() {
    if (this.state.hasError) {
      return (
        <TopicResourceEmptyState
          icon={BookOpen}
          title="No Result"
          description="Content for this resource is currently unavailable."
        />
      );
    }
    return this.props.children;
  }
}

export type DrawerType = ResourceTypeKey;

interface TopicRowItemProps {
  topic: TopicItem;
  subjectName: string;
  activeDrawer: DrawerType | null;
  loadingResource?: DrawerType | null;
  loadedResourceData?: any;
  onSelectResource: (topic: TopicItem, type: DrawerType) => void;
  onCloseDrawer: () => void;
  onActivityUpdate: (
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
  ) => void;
  userPlan?: string;
  subjectResourceToggles?: Partial<Record<ResourceTypeKey, boolean>>;
}

const RESOURCE_BUTTONS: {
  type: DrawerType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { type: 'video', label: 'Video Lecture', icon: Video },
  { type: 'notes', label: 'Study Material', icon: BookOpen },
  { type: 'revision-notes', label: 'Quick Revision Notes', icon: Zap },
  { type: 'pyqs', label: 'Prelims & Mains PYQs', icon: History },
  { type: 'mcqs', label: 'Prelims & Mains MCQs', icon: CheckSquare },
];

export const TopicRowItem: React.FC<TopicRowItemProps> = ({
  topic,
  subjectName,
  activeDrawer,
  loadingResource,
  loadedResourceData,
  onSelectResource,
  onCloseDrawer,
  onActivityUpdate,
  userPlan = 'Free',
  subjectResourceToggles,
}) => {
  const serialStr =
    topic.serialNumber < 10 ? `0${topic.serialNumber}` : `${topic.serialNumber}`;

  const progress = topic.progress;
  const visibleButtons = RESOURCE_BUTTONS.filter(
    (b) =>
      subjectResourceToggles?.[b.type] !== false &&
      topic.resourceMeta?.[b.type]?.isAvailable !== false
  );

  const isResourceDone = (type: DrawerType): boolean => {
    if (!progress) return false;
    switch (type) {
      case 'video':
        return progress.videoWatched;
      case 'notes':
        return progress.materialCompleted;
      case 'revision-notes':
        return progress.revisionCompleted;
      case 'pyqs':
        return progress.pyqPracticed;
      case 'mcqs':
        return progress.mcqPracticed;
      default:
        return false;
    }
  };

  const completedActivitiesCount = visibleButtons.filter((b) =>
    isResourceDone(b.type)
  ).length;
  const computedFromVisible =
    visibleButtons.length > 0
      ? Math.round((completedActivitiesCount / visibleButtons.length) * 100)
      : 0;
  const completionPct =
    progress && visibleButtons.length > 0
      ? Math.max(topic.completionPct ?? progress.completionPct ?? 0, computedFromVisible)
      : topic.completionPct ?? progress?.completionPct ?? (topic.isCompleted ? 100 : 0);
  const isChapterCompleted = completionPct >= 100 || Boolean(topic.isCompleted);

  // Build merged topic object with backend-loaded resource payload when open
  const mergedTopic: TopicItem = (() => {
    if (!activeDrawer || !loadedResourceData) return topic;
    if (activeDrawer === 'video') return { ...topic, video: loadedResourceData };
    if (activeDrawer === 'notes') return { ...topic, notes: loadedResourceData };
    if (activeDrawer === 'revision-notes') return { ...topic, revisionNotes: loadedResourceData };
    if (activeDrawer === 'pyqs') {
      return {
        ...topic,
        hasPYQs: loadedResourceData.hasPYQs !== false,
        pyqs: {
          prelims: loadedResourceData.prelims || [],
          mains: loadedResourceData.mains || [],
        },
      };
    }
    if (activeDrawer === 'mcqs') return { ...topic, mcqs: loadedResourceData };
    return topic;
  })();

  return (
    <div
      className={`w-full flex flex-col rounded-2xl bg-[#131F35] border transition-all duration-150 ${
        activeDrawer
          ? 'border-[#3294FF]/70 shadow-lg ring-1 ring-[#3294FF]/25'
          : 'border-[#243857] hover:border-[#3294FF]/45 hover:bg-[#16243D]'
      }`}
    >
      {/* --- MAIN CHAPTER ROW --- */}
      <div className="w-full px-4 sm:px-5 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        {/* Left: Chapter Number + Name + Subheading */}
        <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-mono text-xs font-bold border transition-colors ${
              isChapterCompleted
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                : completionPct > 0
                ? 'bg-[#1677F8]/15 text-[#60B0FF] border-[#3294FF]/35'
                : 'bg-[#0D1627] text-[#8FA4C2] border-[#243857]'
            }`}
          >
            {serialStr}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-sm font-bold text-[#F4F7FC] tracking-tight truncate">
                {topic.title}
              </h4>
              {isChapterCompleted && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-bold border border-emerald-500/35">
                  <CheckCircle2 className="w-3 h-3" />
                  Completed
                </span>
              )}
            </div>
            {topic.subheading && (
              <p className="text-xs text-[#94A8C4] truncate max-w-2xl mt-0.5">
                {topic.subheading}
              </p>
            )}
          </div>
        </div>

        {/* Middle + Right: Chapter Progress Bar & 5 Compact Outline Resource Icons */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between lg:justify-end gap-3 sm:gap-5 shrink-0">
          {/* Chapter Completion Progress Bar */}
          <div className="flex items-center gap-2.5 min-w-[140px]">
            <div className="flex-1 sm:w-24 h-1.5 rounded-full bg-[#1E2E47] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isChapterCompleted
                    ? 'bg-emerald-500'
                    : completionPct > 0
                    ? 'bg-[#3294FF]'
                    : 'bg-[#2B4266]'
                }`}
                style={{ width: `${Math.max(0, Math.min(100, completionPct))}%` }}
              />
            </div>
            <span
              className={`text-[11px] font-bold tabular-nums shrink-0 ${
                isChapterCompleted
                  ? 'text-emerald-400'
                  : completionPct > 0
                  ? 'text-[#38BDF8]'
                  : 'text-[#8FA4C2]'
              }`}
              title={`${completedActivitiesCount} of 5 learning activities completed`}
            >
              {completionPct}%
            </span>
          </div>

          {/* Enabled Resource Icons (respects Subject Master & Per-Chapter ON/OFF switches) */}
          <div
            className="flex items-center gap-1.5"
            role="toolbar"
            aria-label={`Resources for ${topic.title}`}
          >
            {visibleButtons.length === 0 ? (
              <span className="text-[11px] font-medium text-[#8FA4C2] px-2.5 py-1 rounded-lg bg-[#0D1627] border border-[#243857]">
                Coming Soon
              </span>
            ) : (
            visibleButtons.map(({ type, label, icon: Icon }) => {
              const meta = topic.resourceMeta?.[type];
              const reqTier = getRequiredPlanForLearningResource(type, meta?.requiredPlan);
              const hasAccess =
                meta?.hasAccess !== undefined
                  ? meta.hasAccess
                  : hasPlanAccess(userPlan, reqTier);
              const isActive = activeDrawer === type;
              const isLoading = loadingResource === type;
              const isDone = isResourceDone(type);

              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => onSelectResource(topic, type)}
                  title={
                    hasAccess
                      ? `${label}${isDone ? ' (Completed)' : ''}`
                      : `${label} · Requires ${getPlanDisplayName(reqTier)}`
                  }
                  aria-label={`${label} for ${topic.title}`}
                  aria-pressed={isActive}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-[#1677F8] text-white border-[#3294FF] shadow-md shadow-blue-950/50'
                      : isDone
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35 hover:bg-emerald-500/25'
                      : hasAccess
                      ? 'bg-[#0D1627] text-[#CBD5E1] border-[#243857] hover:bg-[#1677F8]/20 hover:text-[#60B0FF] hover:border-[#3294FF]/50'
                      : 'bg-amber-500/10 text-amber-300 border-amber-500/30 hover:bg-amber-500/20 hover:text-amber-200 hover:border-amber-400/50'
                  }`}
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                </button>
              );
            })
            )}
          </div>
        </div>
      </div>

      {/* --- EXPANDABLE INLINE RESOURCE PANEL (ONE PER CHAPTER AT A TIME) --- */}
      {activeDrawer && (
        <div className="border-t border-[#243857] bg-[#0B1220] px-4 sm:px-6 py-5 rounded-b-2xl animate-in fade-in slide-in-from-top-1 duration-150">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#94A8C4]">
              <span className="px-2 py-0.5 rounded-md bg-[#142036] border border-[#243857] text-[#60B0FF]">
                Chapter {serialStr}
              </span>
              <span className="text-[#4E6485]">·</span>
              <span className="text-[#F4F7FC]">
                {RESOURCE_BUTTONS.find((b) => b.type === activeDrawer)?.label}
              </span>
            </div>

            <button
              type="button"
              onClick={onCloseDrawer}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#142036] hover:bg-[#1C2C47] text-[#CBD5E1] hover:text-white border border-[#243857] text-xs font-semibold transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Close</span>
            </button>
          </div>

          <DrawerErrorBoundary resetKey={`${topic.id}::${activeDrawer}`}>
            {activeDrawer === 'video' && (
              <TopicVideoDrawer
                topic={mergedTopic}
                subjectName={subjectName}
                isWatched={Boolean(progress?.videoWatched)}
                onMarkWatched={(pct) =>
                  onActivityUpdate(topic, { videoWatched: true, videoProgressPct: pct ?? 100 })
                }
              />
            )}

            {activeDrawer === 'notes' && (
              <TopicNotesDocumentDrawer
                topic={mergedTopic}
                subjectName={subjectName}
                isCompleted={Boolean(progress?.materialCompleted)}
                onMarkCompleted={() => onActivityUpdate(topic, { materialCompleted: true })}
              />
            )}

            {activeDrawer === 'revision-notes' && (
              <TopicRevisionNotesDrawer
                topic={mergedTopic}
                subjectName={subjectName}
                isCompleted={Boolean(progress?.revisionCompleted)}
                onMarkCompleted={() => onActivityUpdate(topic, { revisionCompleted: true })}
              />
            )}

            {activeDrawer === 'pyqs' && (
              <TopicPYQsDrawer
                topic={mergedTopic}
                subjectName={subjectName}
                isPracticed={Boolean(progress?.pyqPracticed)}
                onMarkPracticed={() => onActivityUpdate(topic, { pyqPracticed: true })}
              />
            )}

            {activeDrawer === 'mcqs' && (
              <TopicMCQsDrawer
                topic={mergedTopic}
                subjectName={subjectName}
                onMcqCompleted={(score, maxScore) =>
                  onActivityUpdate(topic, {
                    mcqPracticed: true,
                    mcqBestScore: score,
                    mcqTotalMarks: maxScore,
                  })
                }
              />
            )}
          </DrawerErrorBoundary>
        </div>
      )}
    </div>
  );
};
