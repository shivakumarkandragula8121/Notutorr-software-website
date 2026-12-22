import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Circle,
  BookOpen,
  Sparkles,
  CreditCard,
  Brain,
  CalendarClock,
  BarChart3,
  Play,
  Pause,
  Square,
  Bookmark,
  RotateCcw,
  Plus,
  Clock,
  Flame,
  Coffee,
  Footprints,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { fiveAmClubService } from '../../services/fiveAmClubService';
import type {
  RevisionSubject,
  RevisionTopic,
  RevisionContent,
  RevisionFlashcard,
  RevisionTechnique,
  RevisionHistoryItem,
  RevisionScheduleItem,
  WellnessPreferences,
} from '../../types/fiveAmClub';
import type { RevisionQuickMode } from './ClubDashboardView';

interface RevisionStudioViewProps {
  initialMode?: RevisionQuickMode;
  defaultExamId?: string;
  streakDays: number;
  wellnessPrefs: WellnessPreferences;
  onRefreshDashboard: () => void;
}

type CenterTab = 'notes' | 'keypoints' | 'mindmap' | 'pyqs' | 'mcqs' | 'flashcards' | 'spaced' | 'analytics';

interface PersistedTimerState {
  sessionId: string | null;
  subjectId: string;
  topicId: string;
  techniqueSlug: string;
  status: 'idle' | 'running' | 'paused';
  accumulatedActiveMs: number;
  accumulatedPausedMs: number;
  lastTickMs: number;
  breakTriggeredCount: number;
}

const TIMER_STORAGE_KEY = 'notutorr_5am_revision_timer_v1';

function formatSeconds(totalSecs: number): string {
  const s = Math.max(0, Math.floor(totalSecs));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) return `${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function normalizeExamId(raw?: string): string {
  const up = String(raw || 'UPSC').toUpperCase();
  if (up.startsWith('APPSC')) return 'APPSC';
  if (up.startsWith('TGPSC')) return 'TGPSC';
  return 'UPSC';
}

export const RevisionStudioView: React.FC<RevisionStudioViewProps> = ({
  initialMode = 'notes',
  defaultExamId = 'UPSC',
  streakDays,
  wellnessPrefs,
  onRefreshDashboard,
}) => {
  const [examId, setExamId] = useState<string>(() => normalizeExamId(defaultExamId));
  const [subjects, setSubjects] = useState<RevisionSubject[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [topics, setTopics] = useState<RevisionTopic[]>([]);
  const [selectedTopicId, setSelectedTopicId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [topicDetail, setTopicDetail] = useState<RevisionTopic | null>(null);
  const [content, setContent] = useState<RevisionContent | null>(null);
  const [flashcards, setFlashcards] = useState<RevisionFlashcard[]>([]);
  const [techniques, setTechniques] = useState<RevisionTechnique[]>([]);
  const [history, setHistory] = useState<RevisionHistoryItem[]>([]);
  const [schedules, setSchedules] = useState<RevisionScheduleItem[]>([]);
  const [analyticsData, setAnalyticsData] = useState<any>(null);

  const [centerTab, setCenterTab] = useState<CenterTab>(
    initialMode === 'flashcards'
      ? 'flashcards'
      : initialMode === 'spaced'
        ? 'spaced'
        : initialMode === 'analytics'
          ? 'analytics'
          : 'notes'
  );

  // Flashcards state
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  // MCQs interactive state
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [mcqSubmitted, setMcqSubmitted] = useState(false);

  // AI Smart Revision state
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiDraftPreview, setAiDraftPreview] = useState<any>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Technique state
  const [selectedTechniqueSlug, setSelectedTechniqueSlug] = useState('active-recall');
  const [techniqueNotes, setTechniqueNotes] = useState('');

  // Timer & Break Reminder state (persisted across refreshes)
  const [timerState, setTimerState] = useState<PersistedTimerState>(() => {
    try {
      const raw = localStorage.getItem(TIMER_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return {
      sessionId: null,
      subjectId: '',
      topicId: '',
      techniqueSlug: 'active-recall',
      status: 'idle',
      accumulatedActiveMs: 0,
      accumulatedPausedMs: 0,
      lastTickMs: Date.now(),
      breakTriggeredCount: 0,
    };
  });
  const [displayActiveSecs, setDisplayActiveSecs] = useState(0);
  const [breakModal, setBreakModal] = useState<'none' | 'prompt' | 'active_break' | 'resume_prompt'>('none');
  const [breakSecondsLeft, setBreakSecondsLeft] = useState(0);
  const [postRevisionModal, setPostRevisionModal] = useState(false);
  const lastBreakThresholdRef = useRef<number>(0);

  // Load subjects when examId changes
  useEffect(() => {
    let mounted = true;
    fiveAmClubService
      .getSubjects(examId)
      .then((list) => {
        if (!mounted) return;
        setSubjects(list);
        if (list.length > 0) {
          setSelectedSubjectId((prev) => (list.some((s) => s.id === prev) ? prev : list[0].id));
        } else {
          setSelectedSubjectId('');
          setTopics([]);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [examId]);

  // Load topics when subject changes
  useEffect(() => {
    if (!selectedSubjectId) return;
    let mounted = true;
    fiveAmClubService
      .getTopics(selectedSubjectId)
      .then((list) => {
        if (!mounted) return;
        setTopics(list);
        if (list.length > 0) {
          setSelectedTopicId((prev) => (list.some((t) => t.id === prev) ? prev : list[0].id));
        } else {
          setSelectedTopicId('');
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [selectedSubjectId]);

  const loadTopicWorkspace = async (topicId: string) => {
    if (!topicId) return;
    setWorkspaceLoading(true);
    try {
      const res = await fiveAmClubService.getTopicWorkspace(topicId);
      const d = res.data;
      setTopicDetail(d.topic);
      setContent(d.content);
      setFlashcards(d.flashcards || []);
      setTechniques(d.techniques || []);
      setHistory(d.history || []);
      setSchedules(d.schedules || []);
      setCardIndex(0);
      setCardFlipped(false);
      setMcqAnswers({});
      setMcqSubmitted(false);
      setAiDraftPreview(null);
    } finally {
      setWorkspaceLoading(false);
    }
  };

  useEffect(() => {
    if (selectedTopicId) {
      loadTopicWorkspace(selectedTopicId);
    }
  }, [selectedTopicId]);

  useEffect(() => {
    if (centerTab === 'analytics' || centerTab === 'spaced') {
      fiveAmClubService
        .getRevisionAnalytics()
        .then((res) => setAnalyticsData(res.data))
        .catch(() => {});
    }
  }, [centerTab]);

  // Sync timer to localStorage & tick every second without hitting Supabase every second
  useEffect(() => {
    try {
      localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(timerState));
    } catch {
      // ignore
    }
  }, [timerState]);

  useEffect(() => {
    const updateTick = () => {
      const now = Date.now();
      let activeMs = timerState.accumulatedActiveMs;
      if (timerState.status === 'running') {
        activeMs += Math.max(0, now - timerState.lastTickMs);
      }
      const activeSecs = Math.floor(activeMs / 1000);
      setDisplayActiveSecs(activeSecs);

      // Wellness break reminder check (only active time, no duplicates)
      const intervalSec = Math.max(60, (wellnessPrefs.revisionIntervalMinutes || 40) * 60);
      const thresholdIndex = Math.floor(activeSecs / intervalSec);
      if (
        wellnessPrefs.enabled &&
        timerState.status === 'running' &&
        activeSecs >= intervalSec &&
        thresholdIndex > lastBreakThresholdRef.current &&
        thresholdIndex > timerState.breakTriggeredCount &&
        breakModal === 'none'
      ) {
        lastBreakThresholdRef.current = thresholdIndex;
        setBreakModal('prompt');
        fiveAmClubService.logWellnessReminderEvent('break', 'shown').catch(() => {});
      }
    };

    updateTick();
    const id = window.setInterval(updateTick, 1000);
    return () => window.clearInterval(id);
  }, [timerState, wellnessPrefs, breakModal]);

  // Break countdown timer
  useEffect(() => {
    if (breakModal !== 'active_break') return;
    const id = window.setInterval(() => {
      setBreakSecondsLeft((prev) => {
        if (prev <= 1) {
          setBreakModal('resume_prompt');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [breakModal]);

  const handleStartTimer = async () => {
    if (!selectedSubjectId || !selectedTopicId) return;
    const now = Date.now();
    try {
      const res = await fiveAmClubService.startSession({
        subjectId: selectedSubjectId,
        topicId: selectedTopicId,
        techniqueSlug: selectedTechniqueSlug,
      });
      setTimerState({
        sessionId: res.sessionId,
        subjectId: selectedSubjectId,
        topicId: selectedTopicId,
        techniqueSlug: selectedTechniqueSlug,
        status: 'running',
        accumulatedActiveMs: 0,
        accumulatedPausedMs: 0,
        lastTickMs: now,
        breakTriggeredCount: 0,
      });
      lastBreakThresholdRef.current = 0;
    } catch (e: any) {
      setStatusBanner(e?.message || 'Could not start session');
    }
  };

  const handlePauseTimer = () => {
    const now = Date.now();
    setTimerState((prev) => ({
      ...prev,
      status: 'paused',
      accumulatedActiveMs: prev.accumulatedActiveMs + Math.max(0, now - prev.lastTickMs),
      lastTickMs: now,
    }));
    if (timerState.sessionId) {
      fiveAmClubService.logSessionEvent(timerState.sessionId, 'pause').catch(() => {});
    }
  };

  const handleResumeTimer = () => {
    const now = Date.now();
    setTimerState((prev) => ({
      ...prev,
      status: 'running',
      accumulatedPausedMs: prev.accumulatedPausedMs + Math.max(0, now - prev.lastTickMs),
      lastTickMs: now,
    }));
    if (timerState.sessionId) {
      fiveAmClubService.logSessionEvent(timerState.sessionId, 'resume').catch(() => {});
    }
  };

  const handleFinishSession = async (markAsRevised = true) => {
    const now = Date.now();
    const activeMs =
      timerState.status === 'running'
        ? timerState.accumulatedActiveMs + Math.max(0, now - timerState.lastTickMs)
        : timerState.accumulatedActiveMs;
    const pausedMs =
      timerState.status === 'paused'
        ? timerState.accumulatedPausedMs + Math.max(0, now - timerState.lastTickMs)
        : timerState.accumulatedPausedMs;

    const activeSeconds = Math.max(10, Math.floor(activeMs / 1000));
    const pausedSeconds = Math.floor(pausedMs / 1000);

    const mcqsList = content?.mcqs || [];
    const mcqTotal = mcqSubmitted ? mcqsList.length : undefined;
    const mcqScore = mcqSubmitted
      ? mcqsList.filter((q) => mcqAnswers[q.id] === q.correctIndex).length
      : undefined;

    await fiveAmClubService.finishSession({
      sessionId: timerState.sessionId,
      subjectId: timerState.subjectId || selectedSubjectId,
      topicId: timerState.topicId || selectedTopicId,
      activeSeconds,
      pausedSeconds,
      techniqueSlug: selectedTechniqueSlug,
      markAsRevised,
      mcqScore,
      mcqTotal,
    });

    setTimerState({
      sessionId: null,
      subjectId: '',
      topicId: '',
      techniqueSlug: selectedTechniqueSlug,
      status: 'idle',
      accumulatedActiveMs: 0,
      accumulatedPausedMs: 0,
      lastTickMs: Date.now(),
      breakTriggeredCount: 0,
    });
    setStatusBanner('Revision session saved & spaced repetition scheduled (Day 1, 3, 7, 15, 30).');
    await loadTopicWorkspace(selectedTopicId);
    const updatedTopics = await fiveAmClubService.getTopics(selectedSubjectId);
    setTopics(updatedTopics);
    onRefreshDashboard();

    // Post-revision wellness reminder only for meaningful sessions (>= 10 min)
    if (wellnessPrefs.enabled && wellnessPrefs.postRevisionReminders && activeSeconds >= 600) {
      setPostRevisionModal(true);
    }
  };

  const handleFlashcardRate = async (rating: 'known' | 'difficult' | 'again') => {
    const card = flashcards[cardIndex];
    if (!card) return;
    await fiveAmClubService.reviewFlashcard({
      flashcardId: card.id,
      topicId: selectedTopicId,
      rating,
      bookmarked: card.bookmarked,
    });
    setFlashcards((prev) => prev.map((c, i) => (i === cardIndex ? { ...c, rating } : c)));
    setCardFlipped(false);
    if (cardIndex < flashcards.length - 1) {
      setCardIndex((i) => i + 1);
    }
  };

  const handleFlashcardBookmark = async () => {
    const card = flashcards[cardIndex];
    if (!card) return;
    const nextBm = !card.bookmarked;
    await fiveAmClubService.reviewFlashcard({
      flashcardId: card.id,
      topicId: selectedTopicId,
      bookmarked: nextBm,
    });
    setFlashcards((prev) => prev.map((c, i) => (i === cardIndex ? { ...c, bookmarked: nextBm } : c)));
  };

  const handleAiGenerate = async () => {
    if (!selectedTopicId) return;
    setAiGenerating(true);
    setStatusBanner(null);
    try {
      const res = await fiveAmClubService.aiGenerateTopicNotes(selectedTopicId);
      setAiDraftPreview(res.data);
      setStatusBanner(res.note || 'AI Smart Revision generated.');
    } catch (e: any) {
      setStatusBanner(e?.message || 'AI generation failed');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSaveTechnique = async () => {
    const tech = techniques.find((t) => t.slug === selectedTechniqueSlug);
    if (!tech || !selectedTopicId) return;
    await fiveAmClubService.saveTechniqueSession({
      topicId: selectedTopicId,
      techniqueId: tech.id,
      notesText: techniqueNotes,
    });
    setTechniqueNotes('');
    setStatusBanner(`${tech.name} reflection saved.`);
    onRefreshDashboard();
  };

  const currentSubject = subjects.find((s) => s.id === selectedSubjectId);
  const filteredTopics = topics.filter((t) =>
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.subtopicGroup.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const groupedTopics = filteredTopics.reduce<Record<string, RevisionTopic[]>>((acc, t) => {
    const g = t.subtopicGroup || 'Core Topics';
    if (!acc[g]) acc[g] = [];
    acc[g].push(t);
    return acc;
  }, {});

  const displayContent: Partial<RevisionContent> | null = aiDraftPreview
    ? {
        overview: aiDraftPreview.overview,
        notesMd: aiDraftPreview.notesMd,
        keyPoints: aiDraftPreview.keyPoints || [],
        mindMap: aiDraftPreview.mindMap || { center: topicDetail?.title || '', branches: [] },
        oneMinSummary: aiDraftPreview.oneMinSummary || '',
        memoryTriggers: aiDraftPreview.memoryTriggers || [],
        sourceReferences: aiDraftPreview.sourceReferences || [],
        mcqs: aiDraftPreview.mcqs || [],
        pyqs: content?.pyqs || [],
      }
    : content;

  const currentCard = flashcards[cardIndex];
  const activeTechnique = techniques.find((t) => t.slug === selectedTechniqueSlug) || techniques[0];

  return (
    <div className="space-y-2.5 pb-12">
      {/* TOP SUMMARY BAR */}
      <div className="five-am-club-card px-3.5 py-2 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={examId}
            onChange={(e) => setExamId(e.target.value)}
            aria-label="Select Examination"
            className="px-3 py-1.5 rounded-xl border border-[#E3E8F5] bg-[#F5F7FF] text-xs font-bold text-[#14234D]"
          >
            <option value="UPSC">UPSC CSE</option>
            <option value="APPSC">APPSC Group I</option>
            <option value="TGPSC">TGPSC Group I</option>
          </select>

          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            aria-label="Select Subject"
            className="px-3 py-1.5 rounded-xl border border-[#E3E8F5] bg-white text-xs font-bold text-[#14234D]"
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#16B978]" />
            <span className="text-[#78839F]">Topics:</span>
            <strong className="text-[#14234D]">
              {currentSubject?.revisedCount || 0}/{currentSubject?.topicCount || 0}
            </strong>
          </div>
          <div className="flex items-center gap-1.5">
            <RotateCcw className="w-4 h-4 text-[#5736D9]" />
            <span className="text-[#78839F]">Sessions:</span>
            <strong className="text-[#14234D]">{currentSubject?.totalSessions || 0}</strong>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#2563EB]" />
            <span className="text-[#78839F]">Active Time:</span>
            <strong className="text-[#14234D]">{formatSeconds(currentSubject?.totalActiveSeconds || 0)}</strong>
          </div>
          <div className="flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-[#F59E0B]" />
            <strong className="text-[#14234D]">{streakDays}d streak</strong>
          </div>
          <div className="px-2.5 py-1 rounded-full bg-[#F0F2FF] text-[#5736D9] font-bold">
            Mastery: {currentSubject?.masteryPercent || 0}%
          </div>
        </div>
      </div>

      {statusBanner && (
        <div className="px-4 py-2.5 rounded-xl bg-[#F0F2FF] border border-[#8B65F5]/40 text-xs font-medium text-[#14234D] flex items-center justify-between">
          <span>{statusBanner}</span>
          <button type="button" onClick={() => setStatusBanner(null)} className="text-[#5736D9] font-bold ml-3">
            OK
          </button>
        </div>
      )}

      {/* 3-COLUMN WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        {/* LEFT COLUMN — TOPIC EXPLORER */}
        <aside className="lg:col-span-3 five-am-club-card p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-[#78839F]">Topic Explorer</h3>
            <span className="text-[11px] font-bold text-[#5736D9]">{topics.length} topics</span>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#78839F] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-[#E3E8F5] text-xs text-[#14234D] focus:outline-none focus:border-[#5736D9]"
            />
          </div>

          <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
            {Object.entries(groupedTopics).map(([groupName, groupList]) => {
              const isCollapsed = collapsedGroups[groupName];
              return (
                <div key={groupName} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => setCollapsedGroups((p) => ({ ...p, [groupName]: !isCollapsed }))}
                    className="w-full flex items-center justify-between px-2 py-1 text-[11px] font-bold text-[#78839F] hover:text-[#14234D]"
                  >
                    <span>{groupName}</span>
                    {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                  {!isCollapsed &&
                    groupList.map((t) => {
                      const active = t.id === selectedTopicId;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSelectedTopicId(t.id)}
                          className={`w-full p-2.5 rounded-xl border text-left transition-all ${
                            active
                              ? 'bg-[#F0F2FF] border-[#5736D9] shadow-sm'
                              : 'bg-white border-[#E3E8F5] hover:bg-[#F5F7FF]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-bold text-[#14234D] leading-snug">{t.title}</span>
                            {t.isMarkedRevised ? (
                              <CheckCircle2 className="w-4 h-4 text-[#16B978] shrink-0 mt-0.5" />
                            ) : (
                              <Circle className="w-4 h-4 text-[#CBD5E1] shrink-0 mt-0.5" />
                            )}
                          </div>
                          <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#78839F]">
                            <span>
                              {t.revisionCount > 0 ? `${t.revisionCount} revisions` : 'Not revised'}
                            </span>
                            <span className="font-bold text-[#5736D9]">{t.masteryPercent}%</span>
                          </div>
                        </button>
                      );
                    })}
                </div>
              );
            })}
            {filteredTopics.length === 0 && (
              <p className="text-xs text-[#78839F] text-center py-6">No topics match your search.</p>
            )}
          </div>
        </aside>

        {/* CENTER COLUMN — TOPIC WORKSPACE */}
        <main className="lg:col-span-6 five-am-club-card p-4 space-y-3 min-h-[440px] max-h-[520px] overflow-y-auto">
          {workspaceLoading ? (
            <div className="flex flex-col items-center justify-center py-24 text-[#78839F] gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-[#5736D9]" />
              <span className="text-xs font-medium">Loading topic workspace...</span>
            </div>
          ) : !topicDetail ? (
            <div className="text-center py-24 text-xs text-[#78839F]">Select a topic from the explorer to begin.</div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#E3E8F5]">
                <div>
                  <span className="text-[11px] font-bold text-[#5736D9] uppercase tracking-wider">
                    {topicDetail.subtopicGroup}
                  </span>
                  <h2 className="text-lg font-extrabold text-[#14234D] mt-0.5">{topicDetail.title}</h2>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#78839F] mt-1">
                    <span>Revisions: <strong className="text-[#14234D]">{topicDetail.revisionCount}</strong></span>
                    <span>Time: <strong className="text-[#14234D]">{formatSeconds(topicDetail.totalActiveSeconds)}</strong></span>
                    <span>Mastery: <strong className="text-[#16B978]">{topicDetail.masteryPercent}%</strong></span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={aiGenerating}
                  onClick={handleAiGenerate}
                  className="px-3.5 py-2 rounded-xl five-am-club-btn-primary text-xs font-bold inline-flex items-center gap-1.5"
                >
                  {aiGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  <span>{aiGenerating ? 'Generating...' : 'AI Smart Revision'}</span>
                </button>
              </div>

              {/* Segmented Tabs */}
              <div className="flex flex-wrap gap-1.5 bg-[#F5F7FF] p-1.5 rounded-xl border border-[#E3E8F5]">
                {[
                  { id: 'notes', label: 'Revision Notes' },
                  { id: 'keypoints', label: 'Key Points' },
                  { id: 'mindmap', label: 'Mind Map' },
                  { id: 'pyqs', label: 'PYQs' },
                  { id: 'mcqs', label: 'MCQs' },
                  { id: 'flashcards', label: `Flashcards (${flashcards.length})` },
                  { id: 'spaced', label: 'Spaced Revision' },
                  { id: 'analytics', label: 'Progress' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCenterTab(tab.id as CenterTab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      centerTab === tab.id
                        ? 'bg-white text-[#5736D9] shadow-sm border border-[#E3E8F5]'
                        : 'text-[#78839F] hover:text-[#14234D]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* TAB CONTENT */}
              {centerTab === 'notes' && (
                <div className="space-y-4 text-xs leading-relaxed text-[#14234D]">
                  {!displayContent ? (
                    <div className="p-6 rounded-xl bg-[#F5F7FF] border border-[#E3E8F5] text-center space-y-2">
                      <BookOpen className="w-6 h-6 text-[#5736D9] mx-auto" />
                      <p className="font-semibold">No published notes for this topic yet.</p>
                      <p className="text-[#78839F]">Use AI Smart Revision above to generate structured notes immediately.</p>
                    </div>
                  ) : (
                    <>
                      {displayContent.overview && (
                        <div className="p-3.5 rounded-xl bg-[#F0F2FF] border border-[#E3E8F5]">
                          <div className="text-[11px] font-bold text-[#5736D9] uppercase mb-1">Topic Overview</div>
                          <p className="text-[#14234D] font-medium">{displayContent.overview}</p>
                        </div>
                      )}
                      <div className="space-y-2 whitespace-pre-line font-normal text-[#1E293B]">
                        {displayContent.notesMd}
                      </div>
                      {displayContent.oneMinSummary && (
                        <div className="p-3.5 rounded-xl bg-[#FFF8EB] border border-[#FFB52E]/40">
                          <div className="text-[11px] font-bold text-[#D97706] uppercase mb-1">One-Minute Summary</div>
                          <p className="font-semibold text-[#14234D]">{displayContent.oneMinSummary}</p>
                        </div>
                      )}
                      {displayContent.sourceReferences && displayContent.sourceReferences.length > 0 && (
                        <div className="pt-2 border-t border-[#E3E8F5] text-[11px] text-[#78839F]">
                          <strong>Sources:</strong> {displayContent.sourceReferences.join(' • ')}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {centerTab === 'keypoints' && (
                <div className="space-y-3">
                  <h3 className="text-xs font-extrabold uppercase text-[#78839F]">High-Yield Exam Points</h3>
                  <ul className="space-y-2">
                    {(displayContent?.keyPoints || []).map((kp, i) => (
                      <li key={i} className="p-3 rounded-xl bg-[#F5F7FF] border border-[#E3E8F5] text-xs font-medium flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-[#5736D9] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                          {i + 1}
                        </span>
                        <span>{kp}</span>
                      </li>
                    ))}
                  </ul>
                  {displayContent?.memoryTriggers && displayContent.memoryTriggers.length > 0 && (
                    <div className="pt-2">
                      <h4 className="text-xs font-extrabold uppercase text-[#D97706] mb-2">Memory Triggers</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {displayContent.memoryTriggers.map((mt, idx) => (
                          <div key={idx} className="p-2.5 rounded-xl bg-[#FFF8EB] border border-[#FFB52E]/35 text-xs font-semibold text-[#14234D]">
                            {mt}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {centerTab === 'mindmap' && (
                <div className="space-y-4">
                  <div className="p-3 rounded-xl bg-[#5736D9] text-white text-center font-extrabold text-sm">
                    {displayContent?.mindMap?.center || topicDetail.title}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(displayContent?.mindMap?.branches || []).map((b, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-[#F5F7FF] border border-[#E3E8F5] space-y-2">
                        <div className="text-xs font-extrabold text-[#5736D9] border-b border-[#E3E8F5] pb-1.5">
                          {b.title}
                        </div>
                        <ul className="space-y-1 text-xs text-[#14234D]">
                          {b.items.map((item, j) => (
                            <li key={j} className="flex items-start gap-1.5">
                              <span className="text-[#8B65F5]">&bull;</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {centerTab === 'pyqs' && (
                <div className="space-y-3">
                  {(displayContent?.pyqs || []).length === 0 ? (
                    <p className="text-xs text-[#78839F] py-8 text-center">No verified PYQs mapped to this topic yet.</p>
                  ) : (
                    (displayContent?.pyqs || []).map((p, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-[#F5F7FF] border border-[#E3E8F5] space-y-2">
                        <span className="inline-block px-2 py-0.5 rounded bg-[#5736D9]/10 text-[#5736D9] text-[10px] font-extrabold">
                          UPSC {p.year}
                        </span>
                        <p className="text-xs font-bold text-[#14234D]">{p.question}</p>
                        <p className="text-xs text-[#16B978] font-semibold">Answer: {p.answer}</p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {centerTab === 'mcqs' && (
                <div className="space-y-4">
                  {(displayContent?.mcqs || []).map((q, qIdx) => {
                    const chosen = mcqAnswers[q.id];
                    return (
                      <div key={q.id || qIdx} className="p-4 rounded-xl bg-[#F5F7FF] border border-[#E3E8F5] space-y-2.5">
                        <p className="text-xs font-bold text-[#14234D]">
                          Q{qIdx + 1}. {q.question}
                        </p>
                        <div className="space-y-1.5">
                          {q.options.map((opt, oIdx) => {
                            const isSelected = chosen === oIdx;
                            const isCorrect = q.correctIndex === oIdx;
                            let cls = 'bg-white border-[#E3E8F5] text-[#14234D]';
                            if (mcqSubmitted) {
                              if (isCorrect) cls = 'bg-[#16B978]/15 border-[#16B978] text-[#14234D] font-bold';
                              else if (isSelected) cls = 'bg-rose-50 border-rose-400 text-rose-800';
                            } else if (isSelected) {
                              cls = 'bg-[#F0F2FF] border-[#5736D9] text-[#5736D9] font-bold';
                            }
                            return (
                              <button
                                key={oIdx}
                                type="button"
                                disabled={mcqSubmitted}
                                onClick={() => setMcqAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                                className={`w-full px-3 py-2 rounded-lg border text-left text-xs transition-all ${cls}`}
                              >
                                {String.fromCharCode(65 + oIdx)}. {opt}
                              </button>
                            );
                          })}
                        </div>
                        {mcqSubmitted && (
                          <p className="text-[11px] text-[#526082] bg-white p-2.5 rounded-lg border border-[#E3E8F5]">
                            <strong>Explanation:</strong> {q.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                  {(displayContent?.mcqs || []).length > 0 && !mcqSubmitted && (
                    <button
                      type="button"
                      onClick={async () => {
                        setMcqSubmitted(true);
                        const list = displayContent?.mcqs || [];
                        const score = list.filter((q) => mcqAnswers[q.id] === q.correctIndex).length;
                        await fiveAmClubService.recordMcqAttempt({
                          topicId: selectedTopicId,
                          subjectId: selectedSubjectId,
                          score,
                          total: list.length,
                        });
                        onRefreshDashboard();
                      }}
                      className="px-5 py-2.5 rounded-xl five-am-club-btn-primary text-xs font-bold"
                    >
                      Check Answers & Save Score
                    </button>
                  )}
                </div>
              )}

              {/* IN-TOPIC FLASHCARDS (never downloadable as separate files) */}
              {centerTab === 'flashcards' && (
                <div className="space-y-4">
                  {flashcards.length === 0 ? (
                    <p className="text-xs text-[#78839F] text-center py-10">No flashcards mapped to this topic yet.</p>
                  ) : (
                    <>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#78839F]">
                          Card {cardIndex + 1} / {flashcards.length}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleFlashcardBookmark}
                            className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 ${
                              currentCard?.bookmarked
                                ? 'bg-[#FFF8EB] border-[#FFB52E] text-[#D97706]'
                                : 'bg-white border-[#E3E8F5] text-[#78839F]'
                            }`}
                          >
                            <Bookmark className="w-3.5 h-3.5" />
                            {currentCard?.bookmarked ? 'Bookmarked' : 'Bookmark'}
                          </button>
                        </div>
                      </div>

                      <div
                        className="fac-perspective cursor-pointer select-none"
                        onClick={() => setCardFlipped((f) => !f)}
                      >
                        <div className={`fac-flip-inner relative min-h-[210px] ${cardFlipped ? 'is-flipped' : ''}`}>
                          <div className="fac-flip-face absolute inset-0 rounded-2xl border-2 border-[#E3E8F5] bg-gradient-to-br from-[#FFFFFF] to-[#F0F2FF] p-6 flex flex-col items-center justify-center text-center shadow-sm">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5736D9] mb-2">
                              Question (Click to Flip)
                            </span>
                            <p className="text-sm font-bold text-[#14234D]">{currentCard?.frontText}</p>
                            {currentCard?.hint && (
                              <span className="mt-3 text-[11px] text-[#78839F]">Hint: {currentCard.hint}</span>
                            )}
                          </div>
                          <div className="fac-flip-face fac-flip-back absolute inset-0 rounded-2xl border-2 border-[#5736D9]/40 bg-gradient-to-br from-[#5736D9] to-[#8B65F5] text-white p-6 flex flex-col items-center justify-center text-center shadow-md">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#FFB52E] mb-2">
                              Answer
                            </span>
                            <p className="text-sm font-bold leading-relaxed">{currentCard?.backText}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={cardIndex === 0}
                            onClick={() => {
                              setCardFlipped(false);
                              setCardIndex((i) => Math.max(0, i - 1));
                            }}
                            className="px-3 py-1.5 rounded-lg border border-[#E3E8F5] text-xs font-bold disabled:opacity-40"
                          >
                            Previous
                          </button>
                          <button
                            type="button"
                            disabled={cardIndex >= flashcards.length - 1}
                            onClick={() => {
                              setCardFlipped(false);
                              setCardIndex((i) => Math.min(flashcards.length - 1, i + 1));
                            }}
                            className="px-3 py-1.5 rounded-lg border border-[#E3E8F5] text-xs font-bold disabled:opacity-40"
                          >
                            Next
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleFlashcardRate('again')}
                            className="px-3 py-1.5 rounded-lg bg-[#F0F2FF] text-[#5736D9] text-xs font-bold"
                          >
                            Review Again
                          </button>
                          <button
                            type="button"
                            onClick={() => handleFlashcardRate('difficult')}
                            className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold"
                          >
                            Difficult
                          </button>
                          <button
                            type="button"
                            onClick={() => handleFlashcardRate('known')}
                            className="px-3 py-1.5 rounded-lg bg-[#16B978] text-white text-xs font-bold"
                          >
                            Known
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* SPACED REVISION */}
              {centerTab === 'spaced' && (
                <div className="space-y-4">
                  <h3 className="text-xs font-extrabold uppercase text-[#78839F]">
                    Spaced Revision Schedule (Day 1, 3, 7, 15, 30)
                  </h3>
                  <div className="space-y-2">
                    {(analyticsData?.schedules || schedules).length === 0 ? (
                      <p className="text-xs text-[#78839F] py-6 text-center">
                        Finish & Save a revision session to generate your spaced repetition checkpoints.
                      </p>
                    ) : (
                      (analyticsData?.schedules || schedules).map((sc: any) => (
                        <div
                          key={sc.id}
                          className="p-3 rounded-xl border border-[#E3E8F5] bg-[#F5F7FF] flex items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <div className="font-bold text-[#14234D]">
                              {sc.topic_title || topicDetail.title} &bull; Day {sc.interval_day}
                            </div>
                            <div className="text-[11px] text-[#78839F]">
                              Scheduled: {String(sc.scheduled_date || sc.scheduledDate).slice(0, 10)}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                sc.status === 'completed'
                                  ? 'bg-[#16B978]/15 text-[#16B978]'
                                  : 'bg-[#FFB52E]/20 text-[#D97706]'
                              }`}
                            >
                              {sc.status}
                            </span>
                            {sc.status !== 'completed' && (
                              <button
                                type="button"
                                onClick={async () => {
                                  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
                                  await fiveAmClubService.rescheduleRevision(sc.id, tomorrow);
                                  const res = await fiveAmClubService.getRevisionAnalytics();
                                  setAnalyticsData(res.data);
                                }}
                                className="px-2 py-1 rounded-lg bg-white border border-[#E3E8F5] text-[10px] font-bold text-[#5736D9]"
                              >
                                +1 Day
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* PROGRESS ANALYTICS */}
              {centerTab === 'analytics' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="p-3 rounded-xl bg-[#F5F7FF] border border-[#E3E8F5]">
                      <div className="text-[10px] text-[#78839F] font-bold">Topics Revised</div>
                      <div className="text-lg font-extrabold text-[#14234D]">
                        {analyticsData?.topicsRevised || 0}/{analyticsData?.totalTopics || 0}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F5F7FF] border border-[#E3E8F5]">
                      <div className="text-[10px] text-[#78839F] font-bold">Total Sessions</div>
                      <div className="text-lg font-extrabold text-[#5736D9]">{analyticsData?.totalSessions || 0}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F5F7FF] border border-[#E3E8F5]">
                      <div className="text-[10px] text-[#78839F] font-bold">Active Time</div>
                      <div className="text-lg font-extrabold text-[#14234D]">
                        {formatSeconds(analyticsData?.totalActiveSeconds || 0)}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F5F7FF] border border-[#E3E8F5]">
                      <div className="text-[10px] text-[#78839F] font-bold">Cards Known</div>
                      <div className="text-lg font-extrabold text-[#16B978]">
                        {analyticsData?.cardStats?.known || 0}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-extrabold uppercase text-[#78839F] mb-2">Recent Revision History</h4>
                    <div className="space-y-1.5 max-h-[220px] overflow-y-auto">
                      {(analyticsData?.history || history).map((h: any) => (
                        <div
                          key={h.id}
                          className="px-3 py-2 rounded-xl border border-[#E3E8F5] bg-white flex items-center justify-between text-xs"
                        >
                          <span className="font-semibold text-[#14234D]">{h.topic_title || topicDetail.title}</span>
                          <span className="text-[#78839F]">
                            {formatSeconds(h.active_seconds || h.activeSeconds)} &bull; {h.technique_slug || h.techniqueSlug}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>

        {/* RIGHT COLUMN — REVISION TIMER & TECHNIQUES */}
        <aside className="lg:col-span-3 space-y-4">
          {/* Timer Card */}
          <div className="five-am-club-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#78839F]">Revision Timer</h3>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  timerState.status === 'running'
                    ? 'bg-[#16B978]/15 text-[#16B978]'
                    : timerState.status === 'paused'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-[#F0F2FF] text-[#78839F]'
                }`}
              >
                {timerState.status.toUpperCase()}
              </span>
            </div>

            <div className="py-4 rounded-2xl bg-[#F5F7FF] border border-[#E3E8F5] text-center">
              <div className="text-3xl font-extrabold tracking-tight text-[#14234D] tabular-nums">
                {formatSeconds(displayActiveSecs)}
              </div>
              <div className="text-[10px] text-[#78839F] mt-1">
                Active study time (paused time excluded)
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {timerState.status === 'idle' && (
                <button
                  type="button"
                  disabled={!selectedTopicId}
                  onClick={handleStartTimer}
                  className="col-span-2 py-2.5 rounded-xl five-am-club-btn-primary text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Start Revision
                </button>
              )}
              {timerState.status === 'running' && (
                <>
                  <button
                    type="button"
                    onClick={handlePauseTimer}
                    className="py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold inline-flex items-center justify-center gap-1"
                  >
                    <Pause className="w-3.5 h-3.5" />
                    Pause
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFinishSession(true)}
                    className="py-2 rounded-xl bg-[#16B978] text-white text-xs font-bold inline-flex items-center justify-center gap-1"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                    Finish & Save
                  </button>
                </>
              )}
              {timerState.status === 'paused' && (
                <>
                  <button
                    type="button"
                    onClick={handleResumeTimer}
                    className="py-2 rounded-xl five-am-club-btn-primary text-xs font-bold inline-flex items-center justify-center gap-1"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Resume
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFinishSession(true)}
                    className="py-2 rounded-xl bg-[#16B978] text-white text-xs font-bold inline-flex items-center justify-center gap-1"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                    Finish & Save
                  </button>
                </>
              )}
            </div>

            <div className="pt-2 border-t border-[#E3E8F5] flex flex-col gap-2">
              <button
                type="button"
                disabled={!selectedTopicId}
                onClick={() => fiveAmClubService.toggleRevisionPlan(selectedTopicId, selectedSubjectId).then(() => loadTopicWorkspace(selectedTopicId))}
                className="w-full py-2 rounded-xl border border-[#E3E8F5] bg-[#F5F7FF] hover:border-[#5736D9] text-xs font-bold text-[#14234D] inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5 text-[#5736D9]" />
                {topicDetail?.inRevisionPlan ? 'In Revision Plan' : 'Add to Revision Plan'}
              </button>
            </div>
          </div>

          {/* Revision Techniques Panel */}
          <div className="five-am-club-card p-4 space-y-3">
            <div className="flex items-center gap-1.5">
              <Brain className="w-4 h-4 text-[#5736D9]" />
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#78839F]">Revision Technique</h3>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {techniques.map((tech) => (
                <button
                  key={tech.id}
                  type="button"
                  onClick={() => setSelectedTechniqueSlug(tech.slug)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                    selectedTechniqueSlug === tech.slug
                      ? 'bg-[#5736D9] text-white border-[#5736D9]'
                      : 'bg-[#F5F7FF] text-[#14234D] border-[#E3E8F5]'
                  }`}
                >
                  {tech.name}
                </button>
              ))}
            </div>

            {activeTechnique && (
              <div className="p-3 rounded-xl bg-[#F5F7FF] border border-[#E3E8F5] space-y-1.5 text-[11px]">
                <p className="font-semibold text-[#14234D]">{activeTechnique.description}</p>
                <ul className="space-y-1 text-[#526082]">
                  {activeTechnique.instructions.map((ins, i) => (
                    <li key={i}>
                      {i + 1}. {ins}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <textarea
              rows={3}
              value={techniqueNotes}
              onChange={(e) => setTechniqueNotes(e.target.value)}
              placeholder="Write your recall / Feynman reflection here..."
              className="w-full p-2.5 rounded-xl border border-[#E3E8F5] bg-white text-xs text-[#14234D] focus:outline-none focus:border-[#5736D9]"
            />
            <button
              type="button"
              disabled={!techniqueNotes.trim()}
              onClick={handleSaveTechnique}
              className="w-full py-2 rounded-xl bg-[#F0F2FF] text-[#5736D9] text-xs font-bold disabled:opacity-40"
            >
              Log Technique Reflection
            </button>
          </div>
        </aside>
      </div>

      {/* WELLNESS BREAK REMINDER MODAL */}
      {breakModal !== 'none' && (
        <div className="fixed inset-0 z-50 bg-[#14234D]/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-sm w-full rounded-2xl bg-white border border-[#E3E8F5] p-5 shadow-2xl space-y-4 text-[#14234D]">
            {breakModal === 'prompt' && (
              <>
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#FFF4E0] flex items-center justify-center">
                    <Coffee className="w-5 h-5 text-[#D97706]" />
                  </div>
                  <div>
                    <h4 className="text-base font-extrabold">Time for a short break!</h4>
                    <p className="text-xs text-[#78839F]">
                      You&apos;ve completed {wellnessPrefs.revisionIntervalMinutes} minutes of active revision.
                    </p>
                  </div>
                </div>
                <ul className="text-xs space-y-1 text-[#526082] bg-[#F5F7FF] p-3 rounded-xl">
                  <li>&bull; Stand up and stretch your shoulders</li>
                  <li>&bull; Rest your eyes away from the screen</li>
                  <li>&bull; Drink a glass of water</li>
                </ul>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      handlePauseTimer();
                      setBreakSecondsLeft((wellnessPrefs.breakDurationMinutes || 5) * 60);
                      setBreakModal('active_break');
                      fiveAmClubService.logWellnessReminderEvent('break', 'started').catch(() => {});
                    }}
                    className="w-full py-2.5 rounded-xl five-am-club-btn-primary text-xs font-bold"
                  >
                    Start {wellnessPrefs.breakDurationMinutes || 5}-Minute Break
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerState((p) => ({ ...p, breakTriggeredCount: p.breakTriggeredCount + 1 }));
                      setBreakModal('none');
                    }}
                    className="w-full py-2 rounded-xl border border-[#E3E8F5] text-xs font-bold text-[#78839F]"
                  >
                    Dismiss
                  </button>
                </div>
              </>
            )}

            {breakModal === 'active_break' && (
              <div className="text-center space-y-3 py-2">
                <Coffee className="w-8 h-8 text-[#5736D9] mx-auto" />
                <h4 className="text-base font-extrabold">Refreshing Break</h4>
                <div className="text-3xl font-extrabold text-[#5736D9] tabular-nums">
                  {formatSeconds(breakSecondsLeft)}
                </div>
                <p className="text-xs text-[#78839F]">Break time is never counted as study time.</p>
                <button
                  type="button"
                  onClick={() => {
                    handleResumeTimer();
                    setBreakModal('none');
                  }}
                  className="w-full py-2.5 rounded-xl five-am-club-btn-primary text-xs font-bold"
                >
                  Resume Revision Early
                </button>
              </div>
            )}

            {breakModal === 'resume_prompt' && (
              <div className="text-center space-y-3 py-2">
                <AlertCircle className="w-8 h-8 text-[#16B978] mx-auto" />
                <h4 className="text-base font-extrabold">Ready to continue your revision?</h4>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleResumeTimer();
                      setBreakModal('none');
                    }}
                    className="flex-1 py-2.5 rounded-xl five-am-club-btn-primary text-xs font-bold"
                  >
                    Resume Revision
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBreakSecondsLeft((wellnessPrefs.breakDurationMinutes || 5) * 60);
                      setBreakModal('active_break');
                    }}
                    className="flex-1 py-2.5 rounded-xl border border-[#E3E8F5] text-xs font-bold text-[#78839F]"
                  >
                    Another Break
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* POST-REVISION PHYSICAL WELLNESS REMINDER */}
      {postRevisionModal && (
        <div className="fixed inset-0 z-50 bg-[#14234D]/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-sm w-full rounded-2xl bg-white border border-[#E3E8F5] p-5 shadow-2xl space-y-4 text-[#14234D]">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                <Footprints className="w-5 h-5 text-[#16B978]" />
              </div>
              <div>
                <h4 className="text-base font-extrabold">Revision complete. Time to move!</h4>
                <p className="text-xs text-[#78839F]">Suggested: 15–20 min outdoor walk or light stretching.</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  await fiveAmClubService.toggleWellnessActivity('physical', 20);
                  setPostRevisionModal(false);
                  onRefreshDashboard();
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#16B978] text-white text-xs font-bold"
              >
                Mark Walk Done
              </button>
              <button
                type="button"
                onClick={() => setPostRevisionModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-[#E3E8F5] text-xs font-bold text-[#78839F]"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
