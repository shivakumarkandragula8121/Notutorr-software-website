import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Newspaper,
  BookOpen,
  ListChecks,
  Filter,
  Download,
} from 'lucide-react';
import { DailyCurrentAffairsCollection, DailyCurrentAffairsTopic } from '../../../types/currentAffairs';
import type { AdminNewsCapsule } from '../../../types/admin';
import type { CaSynopsisTopic, StudentCaSynopsisPayload } from '../../../types/caSynopsis';
import { getDailyCurrentAffairsCollection } from '../../../data/currentAffairsDailyData';
import { CurrentAffairsTopicRow } from './CurrentAffairsTopicRow';
import { downloadFullDayCurrentAffairsPDF } from '../../../utils/currentAffairsPdfDownload';
import { CurrentAffairsCalendarModal } from './CurrentAffairsCalendarModal';
import { TodayCaSynopsisPanel } from './TodayCaSynopsisPanel';
import { HOME_BANNER_1920X800, HOME_BANNER_1920X800_PUBLIC } from '../../../assets';
import { adminService } from '../../../services/adminService';
import { getApiBase } from '../../../services/apiClient';
import { CurrentAffairsService } from '../../../services/currentAffairsService';
import { useExam } from '../../../context/ExamContext';
import { matchesExamFilter } from '../../../types/examination';
import { getStateSpecificCurrentAffairsTopics } from '../../../data/stateCurrentAffairsData';

interface CurrentAffairsDateViewProps {
  selectedDate: string; // YYYY-MM-DD
  onBack: () => void;
  onChangeDate: (newDateStr: string) => void;
}

const ARTICLES_PER_PAGE = 10;

function normalizeTitleMatch(t: string): string {
  return String(t || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function mapAdminCapsuleToDailyTopic(
  c: AdminNewsCapsule,
  fallbackSerialNumber: number
): DailyCurrentAffairsTopic {
  const contentParagraphs = c.articleContent
    ? c.articleContent.split('\n\n').filter((p) => p.trim().length > 0)
    : [c.editorialAnalysis || c.summary];

  const prelimsItems: Array<{ title: string; explanation: string }> = [];
  const structuredMcq =
    c.prelimsMcq && c.prelimsMcq.question
      ? {
          question: c.prelimsMcq.question,
          options: c.prelimsMcq.options || ['Option A', 'Option B', 'Option C', 'Option D'],
          correctAnswer: (c.prelimsMcq.correctAnswer || 'A').trim().toUpperCase(),
          explanation: c.prelimsMcq.explanation || '',
        }
      : undefined;

  const mainsQuestionText =
    c.mainsPracticeQuestion?.question ||
    `Examine the strategic and governance ramifications of "${c.title}". Suggest actionable policy measures. (${c.mainsPracticeQuestion?.marks || 15} Marks, ${c.mainsPracticeQuestion?.wordLimit || 250} Words)`;

  const mainsFrameworkIntro =
    c.mainsPracticeQuestion?.modelFramework ||
    'Introduce the core topic with contemporary background and constitutional/statutory backing.';

  const attributionText =
    c.sourceWatermark?.attributionText || `${c.source || 'The Hindu'}`;

  const imageLinks: Array<{ url: string; caption?: string }> =
    Array.isArray(c.imageLinks) && c.imageLinks.length > 0
      ? c.imageLinks.filter((img) => img && img.url)
      : c.imageUrl
      ? [{ url: c.imageUrl, caption: c.source ? `Source: ${c.source}` : undefined }]
      : [];

  const analysisParagraphs = (c.editorialAnalysis || '')
    .split(/\n{2,}|\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const hasCustomMains = Boolean(c.mainsPracticeQuestion?.question);

  return {
    id: c.id,
    serialNo: c.serialNumber
      ? String(c.serialNumber).padStart(2, '0')
      : String(fallbackSerialNumber).padStart(2, '0'),
    date: c.date,
    displayDate: c.date,
    topicName: c.title,
    paperName: c.gsPaper,
    paperTag: `${c.gsPaper} · ${c.subject || (c.tags || []).slice(0, 2).join(' & ')}`,
    subjectName: c.subject || c.gsPaper,
    source: c.source || 'The Hindu',
    sourceCitation: attributionText,
    tags: c.tags || [],
    summary: c.summary,
    wordDocument: {
      title: c.title,
      subtitle: '',
      readTime: '',
      lastUpdated: '',
      sourceCitation: attributionText,
      sourceEdition: c.sourceWatermark?.edition || `${c.source || 'The Hindu'}`,
      pdfFileName: `Notutorr_CA_${c.id}.pdf`,
      imageLinks,
      syllabusMapping: [
        {
          paper: c.gsPaper,
          topic: `${c.subject ? c.subject + ' · ' : ''}${(c.tags || []).join(', ')}`,
          relevanceType: 'Both',
        },
      ],
      context: c.summary,
      keyHighlights: c.keyFacts && c.keyFacts.length > 0 ? c.keyFacts : [],
      detailedAnalysis: analysisParagraphs.length > 0
        ? [
            {
              heading: 'Detailed Analysis',
              paragraphs: analysisParagraphs,
            },
          ]
        : [],
      prelimsPointers: prelimsItems,
      prelimsMcq: structuredMcq,
      mainsPracticeQuestion: hasCustomMains
        ? {
            question: mainsQuestionText,
            marks: c.mainsPracticeQuestion?.marks || 15,
            wordLimit: c.mainsPracticeQuestion?.wordLimit || 250,
            framework: {
              introduction: mainsFrameworkIntro,
              bodyDimensions: [],
              conclusion: '',
            },
          }
        : undefined,
      sourcesAttribution: attributionText,
    },
  };
}

export const CurrentAffairsDateView: React.FC<CurrentAffairsDateViewProps> = ({
  selectedDate,
  onBack,
  onChangeDate,
}) => {
  const { activeExam, activeMeta, prepMode, secondaryExam } = useExam();
  const [regionFilter, setRegionFilter] = useState<'all' | 'national' | 'state'>('all');
  const [gsFilter, setGsFilter] = useState<string>('all');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => CurrentAffairsService.getBookmarkedIds());
  const [currentPage, setCurrentPage] = useState(1);

  const [bannerUrl, setBannerUrl] = useState<string>(() => {
    return adminService.getConfig().pageBanners?.currentAffairs || HOME_BANNER_1920X800;
  });

  const [adminSyncTick, setAdminSyncTick] = useState<number>(0);

  // Synopsis state (right 40% panel)
  const [synopsisPayload, setSynopsisPayload] = useState<StudentCaSynopsisPayload | null>(null);
  const [synopsisLoading, setSynopsisLoading] = useState<boolean>(true);
  const [synopsisRefreshing, setSynopsisRefreshing] = useState<boolean>(false);
  const [mobileSynopsisOpen, setMobileSynopsisOpen] = useState<boolean>(false);

  // Articles dynamically fetched via synopsis articleId link when not in local day list
  const [fetchedLinkedTopics, setFetchedLinkedTopics] = useState<DailyCurrentAffairsTopic[]>([]);
  const [expandedTopicIds, setExpandedTopicIds] = useState<string[]>([]);
  const [highlightedTopicId, setHighlightedTopicId] = useState<string | null>(null);
  const [missingNotice, setMissingNotice] = useState<string | null>(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const loadSynopsis = useCallback(async (isRefresh = false) => {
    if (isRefresh) setSynopsisRefreshing(true);
    else setSynopsisLoading(true);
    try {
      const res = await fetch(
        `${getApiBase()}/current-affairs/synopsis?date=${encodeURIComponent(selectedDate)}`,
        { cache: 'no-store' }
      );
      if (res.ok) {
        const json = await res.json();
        if (json?.success && json.data) {
          setSynopsisPayload(json.data);
        }
      }
      if (isRefresh) {
        await adminService.syncFromBackend().catch(() => {});
        setAdminSyncTick((t) => t + 1);
      }
    } catch {
      // Keep graceful state offline
    } finally {
      setSynopsisLoading(false);
      setSynopsisRefreshing(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadSynopsis(false);
  }, [loadSynopsis]);

  useEffect(() => {
    setCurrentPage(1);
    setFetchedLinkedTopics([]);
    setMissingNotice(null);
  }, [selectedDate]);

  useEffect(() => {
    const handleUpdate = () => {
      const cfg = adminService.getConfig();
      setBannerUrl(cfg.pageBanners?.currentAffairs || HOME_BANNER_1920X800);
      setAdminSyncTick((t) => t + 1);
      loadSynopsis(false);
    };
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    window.addEventListener('notutorr:sync_pulse', handleUpdate);
    return () => {
      window.removeEventListener('notutorr:admin_updated', handleUpdate);
      window.removeEventListener('notutorr:sync_pulse', handleUpdate);
    };
  }, [loadSynopsis]);

  const baseCollection: DailyCurrentAffairsCollection = useMemo(
    () => getDailyCurrentAffairsCollection(selectedDate),
    [selectedDate]
  );

  // Merge admin published news capsules filtered by active exam
  const mergedTopics = useMemo(() => {
    const adminCapsules = (adminService.getConfig().currentAffairs || []).filter((c) =>
      matchesExamFilter(c.examScope, activeExam, {
        defaultWhenMissing: 'SHARED',
        prepMode,
        secondaryExam,
      })
    );
    const dateSpecificAdminCapsules = adminCapsules.filter(
      (c) => c.isPublished !== false && c.date === selectedDate
    );
    const relevantAdminCapsules = dateSpecificAdminCapsules;

    const adminMappedTopics: DailyCurrentAffairsTopic[] = relevantAdminCapsules.map((c, idx) =>
      mapAdminCapsuleToDailyTopic(c, baseCollection.topics.length + idx + 1)
    );

    const stateTopics = [
      ...(activeExam === 'APPSC_GROUP_1' || (prepMode === 'combined' && secondaryExam === 'APPSC_GROUP_1')
        ? getStateSpecificCurrentAffairsTopics('APPSC_GROUP_1', selectedDate)
        : []),
      ...(activeExam === 'TGPSC_GROUP_1' || (prepMode === 'combined' && secondaryExam === 'TGPSC_GROUP_1')
        ? getStateSpecificCurrentAffairsTopics('TGPSC_GROUP_1', selectedDate)
        : []),
    ];

    const existingIds = new Set(baseCollection.topics.map((t) => t.id));
    const merged: DailyCurrentAffairsTopic[] = [...stateTopics, ...baseCollection.topics];

    adminMappedTopics.forEach((at) => {
      if (!existingIds.has(at.id) && !merged.some((t) => t.id === at.id)) {
        merged.push(at);
      }
    });

    fetchedLinkedTopics.forEach((ft) => {
      if (!merged.some((t) => t.id === ft.id)) {
        merged.unshift(ft);
      }
    });

    return merged;
  }, [
    activeExam,
    prepMode,
    secondaryExam,
    selectedDate,
    baseCollection,
    fetchedLinkedTopics,
    adminSyncTick,
  ]);

  // Expand first topic smoothly on initial load if none expanded
  useEffect(() => {
    if (mergedTopics.length > 0 && expandedTopicIds.length === 0) {
      setExpandedTopicIds([mergedTopics[0].id]);
    }
  }, [mergedTopics]);

  const isStateTopic = (t: DailyCurrentAffairsTopic) =>
    t.id.includes('appsc') ||
    t.id.includes('tgpsc') ||
    t.tags.some((tg) => /andhra|telangana|state|budget|schemes/i.test(tg));

  const availableGsPapers = useMemo(() => {
    const set = new Set<string>();
    mergedTopics.forEach((t) => {
      if (/gs\s*1|gs-1|paper\s*1/i.test(t.paperName)) set.add('GS-1');
      if (/gs\s*2|gs-2|paper\s*2/i.test(t.paperName)) set.add('GS-2');
      if (/gs\s*3|gs-3|paper\s*3/i.test(t.paperName)) set.add('GS-3');
      if (/gs\s*4|gs-4|paper\s*4/i.test(t.paperName)) set.add('GS-4');
    });
    return ['all', ...Array.from(set).sort()];
  }, [mergedTopics]);

  const filteredTopics = useMemo(() => {
    return mergedTopics.filter((t) => {
      if (regionFilter === 'state' && !isStateTopic(t)) return false;
      if (regionFilter === 'national' && (t.id.includes('appsc') || t.id.includes('tgpsc'))) return false;
      if (gsFilter !== 'all') {
        const num = gsFilter.replace('GS-', '');
        const matchPattern = new RegExp(`gs[-\\s]*${num}|paper\\s*${num}`, 'i');
        if (!matchPattern.test(t.paperName)) return false;
      }
      if (bookmarkedOnly && !bookmarkedIds.includes(t.id)) return false;
      return true;
    });
  }, [mergedTopics, regionFilter, gsFilter, bookmarkedOnly, bookmarkedIds]);

  const totalPages = Math.max(1, Math.ceil(filteredTopics.length / ARTICLES_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedTopics = useMemo(() => {
    const start = (safePage - 1) * ARTICLES_PER_PAGE;
    return filteredTopics.slice(start, start + ARTICLES_PER_PAGE);
  }, [filteredTopics, safePage]);

  const collection: DailyCurrentAffairsCollection = {
    ...baseCollection,
    topics: filteredTopics,
  };

  const toggleTopic = (id: string) => {
    setExpandedTopicIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleBookmark = (id: string) => {
    CurrentAffairsService.toggleBookmark(id);
    setBookmarkedIds(CurrentAffairsService.getBookmarkedIds());
  };

  const handleShiftDate = (days: number) => {
    const [y0, m0, d0] = selectedDate.split('-').map(Number);
    const utc = new Date(Date.UTC(y0, (m0 || 1) - 1, d0 || 1));
    utc.setUTCDate(utc.getUTCDate() + days);
    const y = utc.getUTCFullYear();
    const m = String(utc.getUTCMonth() + 1).padStart(2, '0');
    const d = String(utc.getUTCDate()).padStart(2, '0');
    onChangeDate(`${y}-${m}-${d}`);
  };

  const focusAndScrollToTopic = (topicId: string, fullListForPageCalc: DailyCurrentAffairsTopic[]) => {
    const idx = fullListForPageCalc.findIndex((t) => t.id === topicId);
    if (idx >= 0) {
      const targetPage = Math.floor(idx / ARTICLES_PER_PAGE) + 1;
      setCurrentPage(targetPage);
    }
    setExpandedTopicIds((prev) => (prev.includes(topicId) ? prev : [...prev, topicId]));
    setHighlightedTopicId(topicId);
    setMobileSynopsisOpen(false);
    setMissingNotice(null);

    window.setTimeout(() => {
      const el = document.getElementById(`ca-topic-row-${topicId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 90);

    window.setTimeout(() => {
      setHighlightedTopicId((cur) => (cur === topicId ? null : cur));
    }, 2600);
  };

  const handleSelectSynopsisTopic = async (
    synTopic: Omit<CaSynopsisTopic, 'originalSource'>
  ) => {
    setMissingNotice(null);
    // 1. Try direct ID match or normalized headline match in currently loaded feed
    let matched =
      (synTopic.articleId ? mergedTopics.find((t) => t.id === synTopic.articleId) : undefined) ||
      mergedTopics.find((t) => normalizeTitleMatch(t.topicName) === normalizeTitleMatch(synTopic.topicTitle));

    // 2. If not in current day feed, check all admin capsules or fetch directly from backend API
    if (!matched && synTopic.articleId) {
      const localCap = (adminService.getConfig().currentAffairs || []).find(
        (c) => c.id === synTopic.articleId && c.isPublished !== false
      );
      if (localCap) {
        matched = mapAdminCapsuleToDailyTopic(localCap, 1);
        setFetchedLinkedTopics((prev) =>
          prev.some((p) => p.id === matched!.id) ? prev : [matched!, ...prev]
        );
      } else {
        try {
          const res = await fetch(
            `${getApiBase()}/current-affairs/${encodeURIComponent(synTopic.articleId)}`,
            { cache: 'no-store' }
          );
          if (res.ok) {
            const json = await res.json();
            if (json?.success && json.data && json.data.isPublished !== false) {
              matched = mapAdminCapsuleToDailyTopic(json.data as AdminNewsCapsule, 1);
              setFetchedLinkedTopics((prev) =>
                prev.some((p) => p.id === matched!.id) ? prev : [matched!, ...prev]
              );
            }
          }
        } catch {
          // ignore network miss
        }
      }
    }

    if (!matched) {
      setMissingNotice(
        `"${synTopic.topicTitle}" does not currently have a linked published article for ${selectedDate}.`
      );
      return;
    }

    // Clear restrictive left-pane filters so the target article is guaranteed visible
    if (regionFilter !== 'all' || gsFilter !== 'all' || bookmarkedOnly) {
      setRegionFilter('all');
      setGsFilter('all');
      setBookmarkedOnly(false);
    }

    const listAfterClear = mergedTopics.some((t) => t.id === matched!.id)
      ? mergedTopics
      : [matched, ...mergedTopics];

    focusAndScrollToTopic(matched.id, listAfterClear);
  };

  const synopsisCount = synopsisPayload?.totalTopics ?? 0;

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#080C13] text-[#F4F7FC]">
      {/* 1. COMPACT HERO BANNER */}
      <section
        aria-label="Current Affairs Header Banner"
        className="w-full shrink-0 relative min-h-[155px] sm:h-[150px] overflow-hidden border-b border-[#293A52] bg-[#141B26]"
      >
        <img
          src={bannerUrl}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = HOME_BANNER_1920X800_PUBLIC;
          }}
          alt="Current Affairs Banner"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-80"
          width={1920}
          height={800}
          loading="eager"
        />

        <div className="relative z-10 min-h-[155px] sm:h-full bg-gradient-to-t from-[#080C13] via-[#080C13]/65 to-black/35 flex flex-col items-center justify-end sm:justify-center text-center pt-12 pb-4 px-4 sm:p-6 select-none mobile-keep-white">
          <div className="absolute top-3 left-3 sm:top-4 sm:left-6">
            <button
              type="button"
              onClick={onBack}
              className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0B1220]/90 hover:bg-[#1B293D] border border-white/15 text-[#F4F7FC] text-xs font-semibold shadow-sm transition-all duration-200 cursor-pointer backdrop-blur-md active:scale-95 mobile-keep-white"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5 text-[#3294FF]" />
              <span className="hidden sm:inline">Calendar Overview</span>
              <span className="sm:hidden">Overview</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#0B1220]/90 border border-white/15 backdrop-blur-md shadow-xs text-[#60A5FA] text-[11px] font-bold mb-1.5 mobile-keep-white">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3294FF] animate-pulse" />
            <Newspaper className="w-3 h-3 text-[#3294FF]" />
            <span>
              {activeExam === 'UPSC_CSE'
                ? `Daily Current Affairs · ${collection.formattedDate}`
                : `${activeMeta.headerBadge} · ${collection.formattedDate}`}
            </span>
          </div>

          <h1 className="font-playfair text-xl sm:text-3xl font-black text-[#F4F7FC] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] tracking-tight">
            {collection.displayDate}
          </h1>

          <p className="text-[11px] sm:text-xs text-[#CBD5E1] font-medium max-w-xl mt-1 drop-shadow-xs">
            Curated daily analysis from The Hindu, The Indian Express &amp; PIB alongside Today&apos;s CA Synopsis.
          </p>
        </div>
      </section>

      {/* 2. MOBILE & TABLET COLLAPSIBLE SYNOPSIS BAR (< lg) */}
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 pt-4 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileSynopsisOpen((prev) => !prev)}
          className="w-full px-4 py-3 rounded-2xl bg-[#101A2B] border border-[#293A52] hover:border-[#3478F6] flex items-center justify-between gap-3 shadow-sm cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#1677F8]/15 border border-[#3478F6]/35 text-[#3294FF] flex items-center justify-center shrink-0">
              <ListChecks className="w-4 h-4" />
            </div>
            <div className="text-left min-w-0">
              <div className="text-xs sm:text-sm font-bold text-[#F4F7FC] truncate">
                Today&apos;s CA Synopsis
              </div>
              <div className="text-[11px] text-[#94A3B8] truncate">
                All important news and topics at a glance
              </div>
            </div>
          </div>

          <span className="shrink-0 px-2.5 py-1 rounded-lg bg-[#1677F8] text-white text-[11px] font-bold">
            {mobileSynopsisOpen ? 'Hide' : `View (${synopsisCount})`}
          </span>
        </button>

        {mobileSynopsisOpen && (
          <div className="mt-3 animate-in fade-in slide-in-from-top-2 duration-200">
            <TodayCaSynopsisPanel
              selectedDate={selectedDate}
              formattedDate={collection.formattedDate}
              commonNews={synopsisPayload?.commonNews || []}
              keyTopics={synopsisPayload?.keyTopics || []}
              isAvailable={Boolean(synopsisPayload?.synopsis)}
              loading={synopsisLoading}
              refreshing={synopsisRefreshing}
              activeTopicArticleId={highlightedTopicId || expandedTopicIds[expandedTopicIds.length - 1] || null}
              onRefresh={() => loadSynopsis(true)}
              onSelectTopic={handleSelectSynopsisTopic}
              onCloseMobileDrawer={() => setMobileSynopsisOpen(false)}
            />
          </div>
        )}
      </div>

      {/* 3. TWO-COLUMN DESKTOP WORKSPACE (60% LEFT DAILY CA | 40% RIGHT TODAY'S CA SYNOPSIS) */}
      <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 pt-4 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,60%)_minmax(0,40%)] gap-6 items-start">
          {/* LEFT COLUMN (60%): DATE SWITCHER, FILTERS & DAILY CA ARTICLES */}
          <div className="min-w-0 space-y-4">
            {/* Date Switcher & Filter Bar */}
            <div className="w-full p-3 sm:px-4 rounded-2xl bg-[#101A2B]/90 border border-[#293A52] shadow-sm space-y-3 text-[#F4F7FC]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Date Switcher Controls */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleShiftDate(-1)}
                    className="p-2 rounded-xl border border-[#293A52] bg-[#141B26] hover:bg-[#1B293D] text-[#A6B1C2] hover:text-[#F4F7FC] transition-colors cursor-pointer"
                    title="Previous Day"
                    aria-label="Previous Day"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsCalendarOpen(true)}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#141B26] hover:bg-[#1B293D] border border-[#293A52] text-xs font-bold text-[#F4F7FC] transition-colors cursor-pointer"
                    title="Open calendar picker"
                  >
                    <CalendarDays className="w-4 h-4 text-[#3294FF]" />
                    <span>{collection.displayDate}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleShiftDate(1)}
                    className="p-2 rounded-xl border border-[#293A52] bg-[#141B26] hover:bg-[#1B293D] text-[#A6B1C2] hover:text-[#F4F7FC] transition-colors cursor-pointer"
                    title="Next Day"
                    aria-label="Next Day"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Topic Count & Bookmark Filter */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBookmarkedOnly((prev) => !prev);
                      setCurrentPage(1);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-colors cursor-pointer ${
                      bookmarkedOnly
                        ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                        : 'bg-[#141B26] border-[#293A52] text-[#A6B1C2] hover:text-white'
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${bookmarkedOnly ? 'fill-current' : ''}`} />
                    <span>Bookmarked</span>
                  </button>

                  <button
                    type="button"
                    disabled={mergedTopics.length === 0}
                    onClick={() =>
                      downloadFullDayCurrentAffairsPDF(collection.displayDate, mergedTopics)
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors ${
                      mergedTopics.length === 0
                        ? 'bg-rose-900/30 text-rose-300/40 border border-rose-500/15 cursor-not-allowed'
                        : 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs cursor-pointer'
                    }`}
                    title="Compile and download all articles of the day as one PDF"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Full Day CA PDF</span>
                  </button>

                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1677F8]/15 text-[#60A5FA] font-bold text-[11px] border border-[#3478F6]/35">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{collection.topics.length} Editorial Articles</span>
                  </span>
                </div>
              </div>

              {/* GS Paper & Region Filter Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#22324B]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#778397] mr-1">
                    <Filter className="w-3 h-3" />
                    GS:
                  </span>
                  {availableGsPapers.map((gs) => (
                    <button
                      key={gs}
                      type="button"
                      onClick={() => {
                        setGsFilter(gs);
                        setCurrentPage(1);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                        gsFilter === gs
                          ? 'bg-[#1677F8] text-white'
                          : 'bg-[#141B26] border border-[#293A52] text-[#94A3B8] hover:text-white'
                      }`}
                    >
                      {gs === 'all' ? 'All Papers' : gs}
                    </button>
                  ))}
                </div>

                {(activeExam !== 'UPSC_CSE' || prepMode === 'combined') && (
                  <div className="inline-flex items-center gap-1 bg-[#141B26] border border-[#293A52] rounded-xl p-1">
                    {([
                      { id: 'all', label: 'All Affairs' },
                      { id: 'national', label: 'National & Global' },
                      { id: 'state', label: `${activeMeta.stateName} & Schemes` },
                    ] as const).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setRegionFilter(tab.id);
                          setCurrentPage(1);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                          regionFilter === tab.id
                            ? 'bg-[#1677F8] text-white'
                            : 'text-[#A6B1C2] hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {missingNotice && (
              <div className="px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/35 text-xs text-amber-200 flex items-center justify-between gap-2">
                <span>{missingNotice}</span>
                <button
                  type="button"
                  onClick={() => setMissingNotice(null)}
                  className="text-amber-300 font-bold hover:underline cursor-pointer shrink-0"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Daily CA Article Cards */}
            {paginatedTopics.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#101A2B] border border-[#293A52] text-center space-y-2">
                <p className="text-sm font-semibold text-[#E2E8F0]">
                  No articles match the selected filters.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBookmarkedOnly(false);
                    setGsFilter('all');
                    setRegionFilter('all');
                  }}
                  className="px-4 py-1.5 rounded-xl bg-[#1677F8] text-white text-xs font-bold cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                {paginatedTopics.map((topic) => (
                  <CurrentAffairsTopicRow
                    key={topic.id}
                    topic={topic}
                    isExpanded={expandedTopicIds.includes(topic.id)}
                    isBookmarked={bookmarkedIds.includes(topic.id)}
                    isHighlighted={highlightedTopicId === topic.id}
                    onToggle={() => toggleTopic(topic.id)}
                    onToggleBookmark={handleToggleBookmark}
                  />
                ))}
              </div>
            )}

            {/* Pagination Footer */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-3 pt-2 px-3 py-2.5 rounded-xl bg-[#101A2B] border border-[#293A52] text-xs">
                <span className="text-[#94A3B8]">
                  Showing {(safePage - 1) * ARTICLES_PER_PAGE + 1}–
                  {Math.min(safePage * ARTICLES_PER_PAGE, filteredTopics.length)} of {filteredTopics.length}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1 rounded-lg bg-[#141B26] border border-[#293A52] text-[#CBD5E1] disabled:opacity-40 cursor-pointer"
                  >
                    Prev
                  </button>
                  <span className="px-2 font-mono text-[#CBD5E1]">
                    {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="px-3 py-1 rounded-lg bg-[#141B26] border border-[#293A52] text-[#CBD5E1] disabled:opacity-40 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN (40%): STICKY TODAY'S CA SYNOPSIS PANEL */}
          <div className="hidden lg:block lg:sticky lg:top-4 min-w-0">
            <TodayCaSynopsisPanel
              selectedDate={selectedDate}
              formattedDate={collection.formattedDate}
              commonNews={synopsisPayload?.commonNews || []}
              keyTopics={synopsisPayload?.keyTopics || []}
              isAvailable={Boolean(synopsisPayload?.synopsis)}
              loading={synopsisLoading}
              refreshing={synopsisRefreshing}
              activeTopicArticleId={highlightedTopicId || expandedTopicIds[expandedTopicIds.length - 1] || null}
              onRefresh={() => loadSynopsis(true)}
              onSelectTopic={handleSelectSynopsisTopic}
            />
          </div>
        </div>
      </main>

      {/* Calendar Modal */}
      <CurrentAffairsCalendarModal
        isOpen={isCalendarOpen}
        selectedDate={selectedDate}
        onClose={() => setIsCalendarOpen(false)}
        onSelectDate={(newDate) => {
          onChangeDate(newDate);
          setIsCalendarOpen(false);
        }}
      />
    </div>
  );
};
