import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Landmark,
  Loader2,
  MapPin,
  Medal,
  Search,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { toppersService } from '../../../services/toppersService';
import {
  ExamResultStatus,
  TopperCandidate,
  TopperExamYear,
  ToppersSearchMatch,
  UpscDocumentType,
  UpscResultDocument,
} from '../../../types/toppers';
import { ToppersPdfViewerModal } from './ToppersPdfViewerModal';

interface UPSCToppersViewProps {
  onBack?: () => void;
}

const BASELINE_YEARS = Array.from({ length: 12 }, (_, idx) => 2015 + idx); // 2015..2026

const OFFICIAL_PDF_SLOTS: Array<{
  type: UpscDocumentType;
  label: string;
  defaultTitle: (year: number) => string;
  description: string;
}> = [
  {
    type: 'prelims_result',
    label: 'Prelims Results',
    defaultTitle: (year) => `Prelims Result ${year}`,
    description: 'UPSC Civil Services Preliminary Examination Result',
  },
  {
    type: 'mains_result',
    label: 'Mains Results',
    defaultTitle: (year) => `Mains Result ${year}`,
    description: 'UPSC Civil Services Main Examination Result',
  },
  {
    type: 'selected_candidates',
    label: 'Selected Candidates List',
    defaultTitle: (year) => `Selected Candidates List ${year}`,
    description: 'Final List of Selected Candidates',
  },
];

function getStatusBadgeClasses(status: ExamResultStatus): string {
  switch (status) {
    case 'Final Result Declared':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35';
    case 'Mains Result Declared':
      return 'bg-sky-500/15 text-sky-300 border-sky-400/35';
    case 'Prelims Result Declared':
      return 'bg-amber-500/15 text-amber-300 border-amber-400/35';
    default:
      return 'bg-slate-500/15 text-slate-300 border-slate-400/35';
  }
}

function getRankTheme(rank: number) {
  if (rank === 1) {
    return {
      cardBorder: 'border-amber-400/70 shadow-[0_12px_36px_-10px_rgba(245,158,11,0.35)]',
      topStripe: 'from-amber-400 via-yellow-300 to-amber-500',
      badge: 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 shadow-amber-500/30',
      avatarBorder: 'border-amber-400/80',
      accentText: 'text-amber-300',
      label: 'AIR 1 • Gold Ranker',
    };
  }
  if (rank === 2) {
    return {
      cardBorder: 'border-sky-300/60 shadow-[0_12px_32px_-12px_rgba(56,189,248,0.3)]',
      topStripe: 'from-slate-200 via-sky-300 to-blue-400',
      badge: 'bg-gradient-to-r from-slate-200 to-sky-300 text-slate-950',
      avatarBorder: 'border-sky-300/80',
      accentText: 'text-sky-300',
      label: 'AIR 2 • Silver Ranker',
    };
  }
  if (rank === 3) {
    return {
      cardBorder: 'border-orange-400/60 shadow-[0_12px_32px_-12px_rgba(251,146,60,0.28)]',
      topStripe: 'from-orange-400 via-amber-500 to-orange-600',
      badge: 'bg-gradient-to-r from-orange-400 to-amber-500 text-slate-950',
      avatarBorder: 'border-orange-400/80',
      avatarBg: 'bg-orange-500/10',
      accentText: 'text-orange-300',
      label: 'AIR 3 • Bronze Ranker',
    };
  }
  return {
    cardBorder: 'border-sky-400/20',
    topStripe: 'from-sky-500 to-blue-600',
    badge: 'bg-[#168BEE] text-white',
    avatarBorder: 'border-sky-400/40',
    accentText: 'text-sky-300',
    label: `AIR ${rank}`,
  };
}

function getInitials(name: string): string {
  return String(name || 'UT')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export const UPSCToppersView: React.FC<UPSCToppersViewProps> = ({ onBack }) => {
  const [years, setYears] = useState<TopperExamYear[]>([]);
  const [candidates, setCandidates] = useState<TopperCandidate[]>([]);
  const [documents, setDocuments] = useState<UpscResultDocument[]>([]);
  const [selectedYearNum, setSelectedYearNum] = useState<number>(2025);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchMatches, setSearchMatches] = useState<ToppersSearchMatch[] | null>(null);

  const [activeCandidateModal, setActiveCandidateModal] = useState<TopperCandidate | null>(null);
  const [activePdfDoc, setActivePdfDoc] = useState<UpscResultDocument | null>(null);
  const [downloadingDocId, setDownloadingDocId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await toppersService.fetchPublishedToppers();
        if (cancelled) return;
        const loadedYears = res.years || [];
        setYears(loadedYears);
        setCandidates(res.candidates || []);
        setDocuments(res.documents || []);

        const defaultYr =
          loadedYears.find((y) => y.id === res.defaultYearId)?.year ??
          loadedYears[0]?.year ??
          2025;
        setSelectedYearNum(defaultYr);
      } catch (err: any) {
        if (!cancelled) {
          setError(err?.message || 'Unable to load UPSC Toppers archive right now.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // Debounced live search against DB across candidate name, AIR rank, state, and year
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchMatches(null);
      setSearchLoading(false);
      return;
    }

    let cancelled = false;
    setSearchLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await toppersService.searchToppers(q);
        if (!cancelled) {
          setSearchMatches(res.matches || []);
        }
      } catch {
        // Local fallback search over loaded published data if transient network issue
        if (!cancelled) {
          const ql = q.toLowerCase();
          const rankNum = ql.replace(/^air\s*/i, '').trim();
          const yearMap = new Map(years.map((y) => [y.id, y]));
          const fallbackMatches: ToppersSearchMatch[] = candidates
            .filter((c) => {
              const yr = yearMap.get(c.yearId)?.year;
              return (
                c.name.toLowerCase().includes(ql) ||
                c.homeState.toLowerCase().includes(ql) ||
                String(yr || '').includes(ql) ||
                `air ${c.airRank}`.includes(ql) ||
                (rankNum && /^\d+$/.test(rankNum) && String(c.airRank) === rankNum)
              );
            })
            .map((c) => ({
              type: 'candidate',
              yearId: c.yearId,
              year: yearMap.get(c.yearId)?.year || selectedYearNum,
              candidate: c,
            }));
          setSearchMatches(fallbackMatches);
        }
      } finally {
        if (!cancelled) setSearchLoading(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, years, candidates, selectedYearNum]);

  const selectableYearNumbers = useMemo(() => {
    const set = new Set<number>(BASELINE_YEARS);
    years.forEach((y) => set.add(y.year));
    return Array.from(set).sort((a, b) => a - b);
  }, [years]);

  const activeYearRecord = useMemo(
    () => years.find((y) => y.year === selectedYearNum) || null,
    [years, selectedYearNum],
  );

  const yearCandidates = useMemo(() => {
    if (!activeYearRecord) return [];
    return candidates
      .filter((c) => c.yearId === activeYearRecord.id)
      .sort((a, b) => a.airRank - b.airRank);
  }, [candidates, activeYearRecord]);

  const topThreeCandidates = useMemo(() => yearCandidates.slice(0, 3), [yearCandidates]);
  const additionalCandidates = useMemo(() => yearCandidates.slice(3), [yearCandidates]);

  const yearDocumentsMap = useMemo(() => {
    const map = new Map<UpscDocumentType, UpscResultDocument>();
    if (!activeYearRecord) return map;
    documents
      .filter((d) => d.examYearId === activeYearRecord.id)
      .forEach((d) => map.set(d.documentType, d));
    return map;
  }, [documents, activeYearRecord]);

  const handleDownloadPdf = async (doc: UpscResultDocument) => {
    setDownloadingDocId(doc.id);
    try {
      await toppersService.triggerDocumentDownload(doc, false);
    } catch (err) {
      console.error('[UPSCToppersView] Download failed:', err);
    } finally {
      setDownloadingDocId(null);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Top Navigation */}
      {onBack && (
        <div className="flex items-center justify-between flex-wrap gap-3">
          <button
            type="button"
            onClick={onBack}
            className="group flex items-center gap-2 px-4 py-2 rounded-full bg-[#0A1B38] border border-sky-400/25 text-xs font-bold text-slate-200 hover:text-white hover:border-sky-400/60 hover:bg-[#10284F] shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to Study Plan</span>
          </button>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-400/15 text-amber-300 border border-amber-400/30">
            Official UPSC Merit Archive (2015–2026)
          </span>
        </div>
      )}

      {/* Premium UPSC Toppers Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-sky-400/25 bg-gradient-to-br from-[#061329] via-[#0B1E3D] to-[#081630] p-6 sm:p-8 text-white shadow-xl">
        {/* Subtle Academic & Indian Governance Dome Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-full md:w-2/3 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 80% 35%, rgba(250, 204, 21, 0.25), transparent 55%), radial-gradient(circle at 30% 80%, rgba(22, 139, 238, 0.3), transparent 55%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:flex items-center justify-center absolute -right-4 -bottom-6 opacity-10 text-amber-200"
        >
          <Landmark size={210} strokeWidth={1} />
        </div>

        <div className="relative z-10 flex flex-col gap-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-amber-400/25 to-yellow-500/10 border border-amber-400/40 flex items-center justify-center text-amber-300 shadow-lg shrink-0">
                <Trophy size={26} />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-200 text-[11px] font-bold uppercase tracking-wider mb-2">
                  <Sparkles size={11} /> Official UPSC Merit Archive (2015–2026)
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  UPSC Toppers
                </h1>
                <p className="text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
                  Explore UPSC Civil Services Examination toppers, year-wise achievements, marks and official results.
                </p>
              </div>
            </div>

            {/* Search Bar */}
            <div className="w-full lg:w-[390px] shrink-0">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sky-300 pointer-events-none"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search candidate, AIR rank, state or year..."
                  aria-label="Search UPSC toppers"
                  className="w-full pl-10 pr-9 py-3 rounded-2xl bg-[#071429]/90 border border-sky-400/30 focus:border-sky-400 text-sm text-white placeholder:text-slate-400 focus:outline-none shadow-inner transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
                    title="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Search Results Panel */}
      {searchQuery.trim() && (
        <div className="rounded-2xl border border-sky-400/25 bg-[#091933] p-5 text-white shadow-lg space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-sky-200 flex items-center gap-2">
              <Search size={15} />
              Search Results for &ldquo;{searchQuery.trim()}&rdquo;
            </h2>
            {searchLoading && (
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                <Loader2 size={13} className="animate-spin text-sky-400" /> Searching archive...
              </span>
            )}
          </div>

          {!searchLoading && searchMatches && searchMatches.length === 0 ? (
            <p className="text-sm text-slate-400 py-2">
              No published topper profiles matched your search across the archive.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {(searchMatches || []).map((match) => (
                <button
                  key={match.candidate.id}
                  type="button"
                  onClick={() => {
                    setSelectedYearNum(match.year);
                    setActiveCandidateModal(match.candidate);
                  }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-[#0D2142] hover:bg-[#132C57] border border-sky-400/20 text-left transition group"
                >
                  {match.candidate.photoUrl ? (
                    <img
                      src={match.candidate.photoUrl}
                      alt={match.candidate.name}
                      className="w-11 h-11 rounded-xl object-cover border border-sky-400/30 shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-xs font-extrabold text-sky-200 shrink-0">
                      {getInitials(match.candidate.name)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded-md bg-amber-400/20 text-amber-300 text-[10px] font-extrabold">
                        AIR {match.candidate.airRank}
                      </span>
                      <span className="text-[11px] font-bold text-sky-300">CSE {match.year}</span>
                    </div>
                    <p className="text-sm font-bold text-white truncate group-hover:text-sky-200 mt-0.5">
                      {match.candidate.name}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {match.candidate.homeState || 'India'} • {match.candidate.totalMarks}/{match.candidate.maximumMarks}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Year Selection Bar: 2015 | 2016 | ... | 2026 */}
      <div className="rounded-2xl border border-sky-400/20 bg-[#091933] p-4 sm:p-5 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
            <Calendar size={14} className="text-[#38BDF8]" />
            Select Examination Year
          </div>
          <span className="text-[11px] font-semibold text-slate-400">
            2015 – {selectableYearNumbers[selectableYearNumbers.length - 1]}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectableYearNumbers.map((yr) => {
            const isSelected = yr === selectedYearNum;
            const yearMeta = years.find((y) => y.year === yr);
            const hasPublishedData =
              Boolean(yearMeta) &&
              (candidates.some((c) => c.yearId === yearMeta?.id) ||
                documents.some((d) => d.examYearId === yearMeta?.id));

            return (
              <button
                key={yr}
                type="button"
                onClick={() => setSelectedYearNum(yr)}
                className={`relative shrink-0 px-3.5 py-2 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#168BEE] text-white border-[#38BDF8] shadow-md'
                    : 'bg-[#0E2244] hover:bg-[#14305E] text-slate-200 border-sky-400/25'
                }`}
              >
                <span>{yr}</span>
                {hasPublishedData && (
                  <span
                    className={`ml-1.5 inline-block w-1.5 h-1.5 rounded-full align-middle ${
                      isSelected ? 'bg-amber-300' : 'bg-emerald-500'
                    }`}
                    title="Results / Toppers Published"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Skeleton Loader */}
      {loading ? (
        <div className="space-y-6 animate-pulse">
          <div className="h-20 rounded-2xl bg-slate-200 dark:bg-[#0B1D3B]" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-72 rounded-2xl bg-slate-200 dark:bg-[#0B1D3B]" />
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-44 rounded-2xl bg-slate-200 dark:bg-[#0B1D3B]" />
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-300 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-950/30 p-6 text-center">
          <p className="text-sm font-bold text-rose-700 dark:text-rose-200">{error}</p>
        </div>
      ) : (
        <>
          {/* Examination Information Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-sky-400/20 bg-[#0A1B38] px-5 py-4 shadow-sm">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white">
                UPSC Civil Services Examination – {selectedYearNum}
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Official merit rankers, marks &amp; examination PDFs for CSE {selectedYearNum}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 self-start sm:self-auto px-3.5 py-1.5 rounded-full border text-xs font-bold ${getStatusBadgeClasses(
                activeYearRecord?.resultStatus || 'Awaiting Results',
              )}`}
            >
              <CheckCircle2 size={14} />
              {activeYearRecord?.resultStatus || 'Awaiting Results'}
            </span>
          </div>

          {/* Section 6: Top 3 Rank Holders */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-amber-400/15 border border-amber-400/30 text-amber-500 dark:text-amber-300">
                  <Trophy size={17} />
                </span>
                🏆 Top 3 Rank Holders – {selectedYearNum}
              </h3>
              {yearCandidates.length > 0 && (
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Click any rank holder for detailed marks & profile
                </span>
              )}
            </div>

            {topThreeCandidates.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-sky-400/25 bg-slate-50/80 dark:bg-[#091832] p-8 text-center">
                <Award size={32} className="mx-auto text-slate-400 dark:text-sky-400/60 mb-2" />
                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">
                  No Toppers Published for UPSC CSE {selectedYearNum}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                  Top rank holder profiles will appear here as soon as verified data for {selectedYearNum} is published.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {topThreeCandidates.map((cand) => {
                  const theme = getRankTheme(cand.airRank);
                  return (
                    <button
                      key={cand.id}
                      type="button"
                      onClick={() => setActiveCandidateModal(cand)}
                      className={`group text-left rounded-2xl overflow-hidden border bg-[#0A1D3D] text-white transition-all hover:-translate-y-1 cursor-pointer ${theme.cardBorder}`}
                    >
                      <div className={`h-1.5 w-full bg-gradient-to-r ${theme.topStripe}`} />
                      <div className="p-5 space-y-4">
                        {/* Photo + Name + AIR */}
                        <div className="flex items-start gap-3.5">
                          {cand.photoUrl ? (
                            <img
                              src={cand.photoUrl}
                              alt={cand.name}
                              className={`w-16 h-16 rounded-2xl object-cover border-2 shrink-0 bg-slate-900 ${theme.avatarBorder}`}
                            />
                          ) : (
                            <div
                              className={`w-16 h-16 rounded-2xl border-2 flex items-center justify-center text-lg font-extrabold text-white bg-[#102954] shrink-0 ${theme.avatarBorder}`}
                            >
                              {getInitials(cand.name)}
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${theme.badge}`}
                            >
                              <Medal size={11} /> AIR {cand.airRank}
                            </span>
                            <h4 className="text-base font-extrabold text-white truncate mt-1.5 group-hover:text-sky-200 transition">
                              {cand.name}
                            </h4>
                            <p className="text-xs text-slate-300 flex items-center gap-1 mt-0.5 truncate">
                              <MapPin size={12} className="text-sky-300 shrink-0" />
                              {cand.homeState || 'India'}
                            </p>
                          </div>
                        </div>

                        {/* Marks Breakdown Grid */}
                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                          <div className="rounded-xl bg-[#07152D] border border-white/10 px-3 py-2">
                            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                              Written Marks
                            </p>
                            <p className="text-sm font-extrabold text-white mt-0.5">
                              {cand.writtenMarks || cand.marks?.mainsWrittenTotal || 0}
                            </p>
                          </div>
                          <div className="rounded-xl bg-[#07152D] border border-white/10 px-3 py-2">
                            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                              Interview Marks
                            </p>
                            <p className="text-sm font-extrabold text-white mt-0.5">
                              {cand.interviewMarks || cand.marks?.interviewMarks || 0}
                            </p>
                          </div>
                          <div className="col-span-2 rounded-xl bg-[#0E2752] border border-sky-400/25 px-3 py-2.5 flex items-center justify-between">
                            <div>
                              <p className="text-[10px] uppercase tracking-wider text-sky-200 font-bold">
                                Total / Maximum Marks
                              </p>
                              <p className={`text-base font-extrabold ${theme.accentText}`}>
                                {cand.totalMarks}{' '}
                                <span className="text-xs font-semibold text-slate-300">
                                  / {cand.maximumMarks || 2025}
                                </span>
                              </p>
                            </div>
                            <span className="text-[11px] font-bold text-sky-200 group-hover:underline">
                              View Profile →
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Additional Ranks (AIR 4+) if Admin published more than 3 */}
            {additionalCandidates.length > 0 && (
              <div className="pt-2 space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                  Additional Merit List Rank Holders ({additionalCandidates.length})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {additionalCandidates.map((cand) => (
                    <button
                      key={cand.id}
                      type="button"
                      onClick={() => setActiveCandidateModal(cand)}
                      className="flex items-center gap-3 p-3.5 rounded-2xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0A1D3D] hover:border-sky-400/50 text-left transition cursor-pointer"
                    >
                      {cand.photoUrl ? (
                        <img
                          src={cand.photoUrl}
                          alt={cand.name}
                          className="w-12 h-12 rounded-xl object-cover border border-sky-400/30 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-[#102954] text-white flex items-center justify-center text-sm font-bold shrink-0">
                          {getInitials(cand.name)}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-sky-500/15 text-[#168BEE] dark:text-sky-300 text-[11px] font-extrabold">
                            AIR {cand.airRank}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {cand.homeState || 'India'}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
                          {cand.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-300">
                          {cand.totalMarks} / {cand.maximumMarks || 2025} Marks
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Section 7: Results & Official PDFs */}
          <section className="space-y-4">
            <h3 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-400/30 text-[#168BEE] dark:text-sky-300">
                <FileText size={17} />
              </span>
              Results & Official PDFs – {selectedYearNum}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {OFFICIAL_PDF_SLOTS.map((slot) => {
                const doc = yearDocumentsMap.get(slot.type);
                const formattedDate = doc?.uploadDate
                  ? new Date(doc.uploadDate).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })
                  : '';

                return (
                  <div
                    key={slot.type}
                    className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition ${
                      doc
                        ? 'bg-[#0A1D3D] border-sky-400/25 shadow-sm'
                        : 'bg-[#08152B] border-sky-400/15'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                            doc
                              ? 'bg-[#168BEE]/15 text-[#168BEE] dark:text-sky-300 border border-[#168BEE]/25'
                              : 'bg-slate-200/70 dark:bg-white/5 text-slate-400'
                          }`}
                        >
                          <FileText size={20} />
                        </div>
                        {doc ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                            Official PDF
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-200/80 dark:bg-white/10 text-slate-600 dark:text-slate-400 text-[11px] font-semibold">
                            Document Not Available
                          </span>
                        )}
                      </div>

                      <div>
                        <h4 className="text-base font-extrabold text-white">
                          {doc?.documentTitle || slot.defaultTitle(selectedYearNum)}
                        </h4>
                        <p className="text-xs text-slate-300 mt-1">
                          {slot.description}
                        </p>
                      </div>

                      {doc && (
                        <div className="rounded-xl bg-slate-50 dark:bg-[#071326] border border-slate-200/70 dark:border-white/10 px-3 py-2 text-[11px] text-slate-600 dark:text-slate-300 space-y-1">
                          <p className="truncate font-semibold text-slate-800 dark:text-slate-200">
                            {doc.originalFilename || 'official-upsc-document.pdf'}
                          </p>
                          <p className="text-slate-500 dark:text-slate-400">
                            {doc.fileSize} • Uploaded {formattedDate}
                          </p>
                        </div>
                      )}
                    </div>

                    {doc ? (
                      <div className="grid grid-cols-2 gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => setActivePdfDoc(doc)}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#081B38] hover:bg-[#0F2C59] dark:bg-[#168BEE] dark:hover:bg-sky-500 text-white text-xs font-bold transition cursor-pointer"
                        >
                          <Eye size={14} /> View PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadPdf(doc)}
                          disabled={downloadingDocId === doc.id}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-300 dark:border-sky-400/30 bg-white dark:bg-[#0E2447] hover:bg-slate-100 dark:hover:bg-[#163466] text-slate-800 dark:text-sky-200 text-xs font-bold transition cursor-pointer disabled:opacity-60"
                        >
                          {downloadingDocId === doc.id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Download size={14} />
                          )}
                          Download PDF
                        </button>
                      </div>
                    ) : (
                      <div className="py-2 text-center rounded-xl border border-dashed border-slate-300 dark:border-white/10 text-xs font-semibold text-slate-400">
                        Document Not Available
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {/* Candidate Detail Modal */}
      {activeCandidateModal && (
        <div
          className="fixed inset-0 z-110 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
          onClick={() => setActiveCandidateModal(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#091A36] border border-sky-400/25 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 p-6 border-b border-white/10 bg-[#0B2042]">
              <div className="flex items-center gap-4">
                {activeCandidateModal.photoUrl ? (
                  <img
                    src={activeCandidateModal.photoUrl}
                    alt={activeCandidateModal.name}
                    className="w-20 h-20 rounded-2xl object-cover border-2 border-amber-400/70 shrink-0"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-[#112B59] border-2 border-amber-400/70 flex items-center justify-center text-2xl font-extrabold text-amber-300 shrink-0">
                    {getInitials(activeCandidateModal.name)}
                  </div>
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold">
                      AIR {activeCandidateModal.airRank}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-200 text-xs font-bold">
                      {activeCandidateModal.serviceAllotted || 'IAS'}
                    </span>
                    <span className="text-xs text-slate-300 font-semibold">
                      UPSC CSE {selectedYearNum}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-white mt-1.5">
                    {activeCandidateModal.name}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5 flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={12} className="text-sky-300" />
                      {activeCandidateModal.homeState || 'India'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <BookOpen size={12} className="text-sky-300" />
                      Optional: {activeCandidateModal.optionalSubject || 'N/A'}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveCandidateModal(null)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 transition"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Main Marks Trio */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl bg-[#0D2347] border border-sky-400/20 p-4">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                    Written Marks
                  </p>
                  <p className="text-2xl font-extrabold text-white mt-1">
                    {activeCandidateModal.writtenMarks}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#0D2347] border border-sky-400/20 p-4">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                    Interview Marks
                  </p>
                  <p className="text-2xl font-extrabold text-white mt-1">
                    {activeCandidateModal.interviewMarks}
                  </p>
                </div>
                <div className="rounded-2xl bg-gradient-to-br from-amber-500/20 to-sky-500/10 border border-amber-400/40 p-4">
                  <p className="text-[11px] uppercase tracking-wider text-amber-200 font-bold">
                    Total Marks
                  </p>
                  <p className="text-2xl font-extrabold text-amber-300 mt-1">
                    {activeCandidateModal.totalMarks}{' '}
                    <span className="text-sm font-semibold text-slate-300">
                      / {activeCandidateModal.maximumMarks || 2025}
                    </span>
                  </p>
                </div>
              </div>

              {/* Paper-wise Marks if Entered */}
              {activeCandidateModal.marks &&
                [
                  activeCandidateModal.marks.essay,
                  activeCandidateModal.marks.gs1,
                  activeCandidateModal.marks.gs2,
                  activeCandidateModal.marks.gs3,
                  activeCandidateModal.marks.gs4,
                  activeCandidateModal.marks.optionalPaper1,
                  activeCandidateModal.marks.optionalPaper2,
                ].some((v) => Number(v) > 0) && (
                  <div className="rounded-2xl bg-[#07152D] border border-white/10 p-4 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-sky-300">
                      Paper-wise Marks Breakdown
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                      {[
                        ['Essay', activeCandidateModal.marks.essay],
                        ['GS Paper I', activeCandidateModal.marks.gs1],
                        ['GS Paper II', activeCandidateModal.marks.gs2],
                        ['GS Paper III', activeCandidateModal.marks.gs3],
                        ['GS Paper IV', activeCandidateModal.marks.gs4],
                        ['Optional I', activeCandidateModal.marks.optionalPaper1],
                        ['Optional II', activeCandidateModal.marks.optionalPaper2],
                        ['Prelims GS I', activeCandidateModal.marks.prelimsGs1],
                      ]
                        .filter(([, val]) => Number(val) > 0)
                        .map(([label, val]) => (
                          <div key={String(label)} className="rounded-xl bg-[#0D2142] px-3 py-2">
                            <span className="text-slate-400 block text-[10px]">{label}</span>
                            <span className="font-bold text-white text-sm">{val}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

              {/* Additional Verified Achievements */}
              {activeCandidateModal.additionalInformation && (
                <div className="rounded-2xl bg-[#07152D] border border-white/10 p-4 space-y-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-sky-300">
                    Verified Achievements & Academic Background
                  </h4>
                  <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                    {activeCandidateModal.additionalInformation}
                  </p>
                </div>
              )}

              {/* Verification Source */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs text-slate-400">
                <span>
                  Attempt: #{activeCandidateModal.attemptNumber || 1} • Source:{' '}
                  {activeCandidateModal.verificationSource || 'UPSC Official Gazette'}
                </span>
                {activeCandidateModal.verificationUrl && (
                  <a
                    href={activeCandidateModal.verificationUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-sky-300 hover:underline font-semibold"
                  >
                    Official Gazette <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Integrated Official PDF Viewer */}
      <ToppersPdfViewerModal
        doc={activePdfDoc}
        isAdminPreview={false}
        onClose={() => setActivePdfDoc(null)}
      />
    </div>
  );
};
