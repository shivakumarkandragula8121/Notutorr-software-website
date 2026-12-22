import React, { useState } from 'react';
import {
  Flame,
  Target,
  Award,
  ChevronRight,
  Mountain,
  Zap,
  Sun,
  Crown,
  CheckCircle2,
  Circle,
  Play,
  Layers,
  CreditCard,
  Brain,
  CalendarClock,
  BarChart3,
  Trophy,
  Sparkles,
} from 'lucide-react';
import type { ClubDashboardPayload, ClubSquad } from '../../types/fiveAmClub';

export type FiveAmSubPage = 'dashboard' | 'routine' | 'revision-studio' | 'leaderboard' | 'hero-project' | 'wellness';
export type RevisionQuickMode = 'notes' | 'flashcards' | 'techniques' | 'spaced' | 'analytics';

interface ClubDashboardViewProps {
  data: ClubDashboardPayload;
  studentName: string;
  onJoinSquad: (squadId: string) => Promise<void>;
  onCheckIn: (squadId?: string) => Promise<void>;
  onToggleMission: (missionId: string) => Promise<void>;
  onNavigate: (page: FiveAmSubPage, quickMode?: RevisionQuickMode) => void;
}

function getDynamicGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function getSquadIcon(iconName: string, color: string) {
  const style = { color };
  switch (iconName) {
    case 'Mountain':
      return <Mountain className="w-6 h-6" style={style} />;
    case 'Zap':
      return <Zap className="w-6 h-6" style={style} />;
    case 'Sun':
      return <Sun className="w-6 h-6" style={style} />;
    default:
      return <Crown className="w-6 h-6" style={style} />;
  }
}

export const ClubDashboardView: React.FC<ClubDashboardViewProps> = ({
  data,
  studentName,
  onJoinSquad,
  onCheckIn,
  onToggleMission,
  onNavigate,
}) => {
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const { settings, activeBanner, squads, membership, todayCheckin, missions, heroProgress, milestones } = data;
  const sections = settings.dashboardSections;
  const greeting = getDynamicGreeting();
  const firstName = studentName || 'Aspirant';
  const heroPct = Math.min(100, Math.round((heroProgress.totalValidDays / 365) * 100));

  const currentStage =
    milestones.filter((m) => m.stageNumber <= heroProgress.currentStageNumber).slice(-1)[0] || null;
  const nextMilestone =
    milestones.find((m) => m.daysRequired > heroProgress.totalValidDays) || milestones[milestones.length - 1];

  const mySquad: ClubSquad | undefined = squads.find((s) => s.id === membership?.squadId);
  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const handleJoin = async (squadId: string) => {
    setActionError(null);
    setBusyAction(`join-${squadId}`);
    try {
      await onJoinSquad(squadId);
    } catch (e: any) {
      setActionError(e?.message || 'Could not join squad');
    } finally {
      setBusyAction(null);
    }
  };

  const handleCheckIn = async () => {
    setActionError(null);
    setBusyAction('checkin');
    try {
      await onCheckIn(membership?.squadId || undefined);
    } catch (e: any) {
      setActionError(e?.message || 'Could not complete check-in');
    } finally {
      setBusyAction(null);
    }
  };

  const handleMissionToggle = async (id: string) => {
    setBusyAction(`mission-${id}`);
    try {
      await onToggleMission(id);
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="flex flex-col gap-2.5">
      {actionError && (
        <div className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-medium flex items-center justify-between">
          <span>{actionError}</span>
          <button type="button" onClick={() => setActionError(null)} className="underline ml-3">
            Dismiss
          </button>
        </div>
      )}

      {/* A. MORNING HERO BANNER */}
      {sections.heroBanner && (
        <section className="relative rounded-2xl overflow-hidden border border-[#E3E8F5] shadow-sm h-[90px] flex items-center">
          <img
            src={activeBanner?.imageUrl || '/assets/5am-club/hero-sunrise-1.jpg'}
            alt={activeBanner?.title || 'The 5 AM Club Dawn'}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(255,250,242,0.96) 0%, rgba(255,250,242,0.88) 42%, rgba(20,35,77,0.14) 76%, rgba(20,35,77,0.34) 100%)',
            }}
          />
          <div className="relative z-10 w-full px-5 py-2 flex items-center justify-between gap-3">
            <div className="max-w-xl">
              <div
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#FFB52E]/50 text-[10px] font-bold mb-0.5 shadow-xs"
                style={{ backgroundColor: 'rgba(255,255,255,0.92)', color: '#14234D' }}
              >
                <Sun className="w-3 h-3 text-[#F59E0B]" />
                <span>The 5 AM Club</span>
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#14234D] leading-tight">
                {greeting}, {firstName}
              </h1>
              <p className="text-[11px] font-medium text-[#526082] tracking-wide">
                Discipline &bull; Revision &bull; Consistency &bull; Transformation
              </p>
            </div>
            <div className="hidden sm:block text-right max-w-xs">
              <p className="text-xs sm:text-sm font-bold italic text-white drop-shadow-[0_2px_8px_rgba(20,35,77,0.7)] leading-snug">
                &ldquo;{activeBanner?.quote || 'Train Like a Hero. Rise Like an Officer.'}&rdquo;
              </p>
            </div>
          </div>
        </section>
      )}

      {/* B. STUDENT PROGRESS SUMMARY */}
      {sections.progressSummary && (
        <section className="five-am-club-card px-4 py-2 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E3E8F5] gap-2 md:gap-0">
          <div className="flex items-center gap-3 md:pr-4">
            <div className="w-8 h-8 rounded-xl bg-[#FFF4E0] flex items-center justify-center shrink-0">
              <Flame className="w-4 h-4 text-[#F59E0B]" />
            </div>
            <div>
              <div className="text-base font-extrabold text-[#14234D] leading-none">
                {heroProgress.currentStreakDays}
              </div>
              <div className="text-[10px] font-semibold text-[#78839F] mt-0.5">Day Streak</div>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1.5 md:pt-0 md:px-5">
            <div className="w-8 h-8 rounded-xl bg-[#F0F2FF] flex items-center justify-center shrink-0">
              <Target className="w-4 h-4 text-[#5736D9]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-extrabold text-[#14234D]">
                  {heroProgress.totalValidDays} <span className="text-[11px] font-semibold text-[#78839F]">/ 365</span>
                </span>
                <span className="text-[10px] font-bold text-[#5736D9]">{heroPct}%</span>
              </div>
              <div className="text-[10px] font-medium text-[#78839F] mb-1">Hero Project Progress</div>
              <div className="h-1.5 w-full rounded-full bg-[#F0F2FF] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${heroPct}%`,
                    background: 'linear-gradient(90deg, #FFB52E 0%, #5736D9 100%)',
                  }}
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('hero-project')}
            className="flex items-center justify-between gap-2 pt-1.5 md:pt-0 md:pl-5 text-left group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#FFF8E6] border border-[#FFB52E]/30 flex items-center justify-center shrink-0">
                <Award className="w-4 h-4 text-[#D97706]" />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-extrabold text-[#14234D] leading-tight">
                  {currentStage ? `Stage ${currentStage.stageNumber}: ${currentStage.stageTitle}` : 'Stage 0: Starter'}
                </div>
                <div className="text-[10px] text-[#78839F]">
                  Next: {nextMilestone?.stageTitle} ({nextMilestone?.daysRequired}d)
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#78839F] group-hover:text-[#5736D9] group-hover:translate-x-0.5 transition-all" />
          </button>
        </section>
      )}

      {/* C & D. INDIA MORNING LEAGUE + TODAY'S MISSION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-stretch">
        {/* C. India Morning League */}
        {sections.morningLeague && (
          <section className="lg:col-span-7 five-am-club-card p-3.5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-flex flex-col w-5 h-3.5 rounded-[2px] overflow-hidden border border-[#E3E8F5] shrink-0"
                    aria-hidden="true"
                  >
                    <span className="h-1/3 w-full bg-[#FF9933]" />
                    <span className="h-1/3 w-full bg-white" />
                    <span className="h-1/3 w-full bg-[#138808]" />
                  </span>
                  <div>
                    <h2 className="text-xs sm:text-sm font-bold text-[#14234D] leading-tight">India Morning League</h2>
                    <p className="text-[10px] text-[#78839F]">Live squad check-ins across India</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#16B978]/12 text-[#16B978] text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#16B978] animate-pulse" />
                  Live Now
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {squads.map((squad) => {
                  const isMine = membership?.squadId === squad.id;
                  return (
                    <button
                      key={squad.id}
                      type="button"
                      disabled={busyAction === `join-${squad.id}`}
                      onClick={() => handleJoin(squad.id)}
                      className={`p-2 rounded-xl border text-center transition-all flex flex-col items-center justify-between gap-1 cursor-pointer ${
                        isMine
                          ? 'fac-light-surface-active border-[#5736D9] ring-2 ring-[#5736D9]/20 shadow-xs'
                          : 'fac-light-surface border-[#E3E8F5] hover:border-[#8B65F5]/60'
                      }`}
                    >
                      <div className="w-7 h-7 rounded-lg bg-[#F5F7FF] flex items-center justify-center">
                        {getSquadIcon(squad.iconName, squad.accentColor)}
                      </div>
                      <div>
                        <div className="text-[11px] font-bold text-[#14234D] leading-tight">{squad.name}</div>
                        <div className="text-[9px] text-[#78839F] mt-0.5">{squad.timeSlot}</div>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] font-extrabold text-[#14234D]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#16B978]" />
                        <span>{squad.liveActiveCount.toLocaleString('en-IN')}</span>
                      </div>
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          isMine ? 'bg-[#5736D9] text-white' : 'bg-[#F0F2FF] text-[#5736D9]'
                        }`}
                      >
                        {isMine ? 'My Squad' : 'Join Squad'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-2 pt-2 border-t border-[#E3E8F5] flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] text-[#78839F]">
                {mySquad ? (
                  <>
                    Squad: <strong className="text-[#14234D]">{mySquad.name}</strong> ({mySquad.timeSlot}) &bull;{' '}
                    {mySquad.totalMembersCount} registered
                  </>
                ) : (
                  'Select any squad above to join the India Morning League.'
                )}
              </div>
              <button
                type="button"
                disabled={Boolean(todayCheckin) || busyAction === 'checkin'}
                onClick={handleCheckIn}
                className={`px-3.5 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 ${
                  todayCheckin
                    ? 'bg-[#16B978]/15 text-[#16B978] cursor-default'
                    : 'five-am-club-btn-primary'
                }`}
              >
                {todayCheckin ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Checked In Today
                  </>
                ) : (
                  <>
                    <span>{busyAction === 'checkin' ? 'Checking in...' : 'Check In Now'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </section>
        )}

        {/* D. Today's Mission */}
        {sections.todaysMission && (
          <section className="lg:col-span-5 five-am-club-card p-3.5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-[#F59E0B]" />
                  <h2 className="text-xs sm:text-sm font-bold text-[#14234D]">Today&apos;s Mission</h2>
                </div>
                <span className="px-2 py-0.5 rounded-lg bg-[#F0F2FF] text-[#5736D9] text-[10px] font-semibold">
                  {todayFormatted}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1">
                {missions.map((mission) => (
                  <button
                    key={mission.id}
                    type="button"
                    disabled={busyAction === `mission-${mission.id}`}
                    onClick={() => handleMissionToggle(mission.id)}
                    className={`w-full px-2.5 py-1 rounded-lg border text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                      mission.completedToday
                        ? 'bg-[#16B978]/10 border-[#16B978]/30'
                        : 'fac-light-surface border-[#E3E8F5] hover:border-[#8B65F5]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {mission.completedToday ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#16B978] shrink-0" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-[#CBD5E1] shrink-0" />
                      )}
                      <span
                        className={`text-[11px] font-semibold truncate ${
                          mission.completedToday ? 'text-[#14234D] line-through opacity-80' : 'text-[#14234D]'
                        }`}
                      >
                        {mission.title}
                      </span>
                    </div>
                    {mission.targetMinutes > 0 && (
                      <span className="text-[10px] font-semibold text-[#78839F] shrink-0">
                        {mission.targetMinutes}m
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('revision-studio', 'notes')}
              className="mt-2 w-full py-1.5 rounded-xl five-am-club-btn-gold text-[11px] font-bold inline-flex items-center justify-center gap-1.5"
            >
              <Play className="w-3 h-3 fill-current" />
              Start Mission in Revision Studio
            </button>
          </section>
        )}
      </div>

      {/* E & F. QUICK REVISION + HERO PROJECT BANNER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
        {sections.quickRevision && (
          <section className="lg:col-span-8 five-am-club-card p-3">
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#FFB52E]" />
              <h2 className="text-xs sm:text-sm font-bold text-[#14234D]">Quick Revision</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                {
                  label: 'Revision Studio',
                  mode: 'notes' as RevisionQuickMode,
                  icon: <Layers className="w-4 h-4 text-[#5736D9]" />,
                  bg: 'bg-[#F0F2FF]',
                },
                {
                  label: 'Flashcards',
                  mode: 'flashcards' as RevisionQuickMode,
                  icon: <CreditCard className="w-4 h-4 text-[#EC4899]" />,
                  bg: 'bg-pink-50',
                },
                {
                  label: 'Techniques',
                  mode: 'techniques' as RevisionQuickMode,
                  icon: <Brain className="w-4 h-4 text-[#F59E0B]" />,
                  bg: 'bg-amber-50',
                },
                {
                  label: 'Spaced Revision',
                  mode: 'spaced' as RevisionQuickMode,
                  icon: <CalendarClock className="w-4 h-4 text-[#2563EB]" />,
                  bg: 'bg-blue-50',
                },
                {
                  label: 'My Progress',
                  mode: 'analytics' as RevisionQuickMode,
                  icon: <BarChart3 className="w-4 h-4 text-[#16B978]" />,
                  bg: 'bg-emerald-50',
                },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onNavigate('revision-studio', item.mode)}
                  className="p-2 rounded-xl border border-[#E3E8F5] fac-light-surface hover:border-[#8B65F5] hover:shadow-xs transition-all flex flex-col items-center justify-center gap-1 text-center cursor-pointer"
                >
                  <div className={`w-7 h-7 rounded-lg ${item.bg} flex items-center justify-center`}>
                    {item.icon}
                  </div>
                  <span className="text-[11px] font-bold text-[#14234D] leading-tight">{item.label}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {sections.heroProjectBanner && (
          <section
            className="lg:col-span-4 rounded-2xl p-3 text-white flex flex-col justify-between shadow-sm cursor-pointer relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #5736D9 0%, #8B65F5 60%, #FFB52E 140%)',
            }}
            onClick={() => onNavigate('hero-project')}
          >
            <div>
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-bold mb-1">
                <Trophy className="w-3 h-3 text-[#FFB52E]" />
                <span>365 Days Challenge</span>
              </div>
              <h3 className="text-sm font-extrabold leading-tight">Hero Project</h3>
              <p className="text-[11px] text-white/85 mt-0.5">
                {heroProgress.totalValidDays} / 365 days completed &bull; Next: {nextMilestone?.stageTitle}
              </p>
            </div>
            <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#FFB52E]">
              <span>View Journey</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
