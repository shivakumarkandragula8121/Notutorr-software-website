import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  CalendarCheck,
  Layers,
  Trophy,
  Crown,
  HeartHandshake,
  Sun,
  Megaphone,
  Loader2,
} from 'lucide-react';
import './fiveAmClub.css';
import { fiveAmClubService } from '../../services/fiveAmClubService';
import type { ClubDashboardPayload, WellnessPreferences } from '../../types/fiveAmClub';
import { ClubDashboardView, type FiveAmSubPage, type RevisionQuickMode } from './ClubDashboardView';
import { RevisionStudioView } from './RevisionStudioView';
import { MyRoutineView } from './MyRoutineView';
import { HeroProjectView } from './HeroProjectView';
import { LeaderboardView } from './LeaderboardView';
import { MorningWellnessCompanion } from './MorningWellnessCompanion';

interface FiveAmClubModuleProps {
  studentName: string;
  activeExamId?: string;
}

export const FiveAmClubModule: React.FC<FiveAmClubModuleProps> = ({
  studentName,
  activeExamId = 'UPSC',
}) => {
  const [subPage, setSubPage] = useState<FiveAmSubPage>('dashboard');
  const [revisionQuickMode, setRevisionQuickMode] = useState<RevisionQuickMode>('notes');
  const [dashboard, setDashboard] = useState<ClubDashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authRequired, setAuthRequired] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const data = await fiveAmClubService.getDashboard();
      setDashboard(data);
      setError(null);
      setAuthRequired(false);
    } catch (err: any) {
      const is401 = err?.status === 401 || /401|authentication required/i.test(String(err?.message || ''));
      setAuthRequired(is401);
      setError(
        is401
          ? 'Your student session has expired. Please sign in again to access The 5 AM Club.'
          : err?.message || 'Unable to load The 5 AM Club.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    // Refresh live squad counts every 30s while in The 5 AM Club
    const id = window.setInterval(() => {
      fiveAmClubService.getDashboard().then(setDashboard).catch(() => {});
    }, 30000);
    return () => window.clearInterval(id);
  }, [loadDashboard]);

  const handleNavigate = (page: FiveAmSubPage, quickMode?: RevisionQuickMode) => {
    if (quickMode) setRevisionQuickMode(quickMode);
    setSubPage(page);
  };

  if (loading) {
    return (
      <div className="five-am-club-root p-8 flex flex-col items-center justify-center min-h-[70vh] gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#5736D9]" />
        <p className="text-sm font-semibold text-[#78839F]">Opening The 5 AM Club...</p>
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="five-am-club-root p-8 flex flex-col items-center justify-center min-h-[70vh] gap-3 text-center">
        <p className="text-sm font-bold text-rose-600 max-w-md">{error || 'Unable to load module.'}</p>
        <div className="flex items-center gap-2.5">
          {authRequired && (
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('notutorr:student_auth_invalid'))}
              className="px-4 py-2 rounded-xl bg-[#5736D9] hover:bg-[#4928C8] text-white text-xs font-bold cursor-pointer"
            >
              Sign In Again
            </button>
          )}
          <button
            type="button"
            onClick={loadDashboard}
            className="px-4 py-2 rounded-xl five-am-club-btn-primary text-xs font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!dashboard.settings.moduleEnabled) {
    return (
      <div className="five-am-club-root p-8 flex flex-col items-center justify-center min-h-[70vh] text-center">
        <Sun className="w-10 h-10 text-[#FFB52E] mb-3" />
        <h2 className="text-xl font-extrabold text-[#14234D]">The 5 AM Club is Temporarily Paused</h2>
        <p className="text-xs text-[#78839F] mt-1">An administrator has temporarily paused access for maintenance.</p>
      </div>
    );
  }

  const vis = dashboard.settings.pageVisibility;
  const navItems: Array<{ id: FiveAmSubPage; label: string; icon: React.ReactNode; visible: boolean }> = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" />, visible: vis.dashboard !== false },
    { id: 'routine', label: 'My Routine', icon: <CalendarCheck className="w-4 h-4" />, visible: vis.routine !== false },
    { id: 'revision-studio', label: 'Revision Studio', icon: <Layers className="w-4 h-4" />, visible: vis.revisionStudio !== false },
    { id: 'leaderboard', label: 'Leaderboard', icon: <Trophy className="w-4 h-4" />, visible: vis.leaderboard !== false },
    { id: 'hero-project', label: 'Hall of Heroes', icon: <Crown className="w-4 h-4" />, visible: vis.heroProject !== false },
  ];

  return (
    <div className="five-am-club-root h-full overflow-y-auto p-2.5 sm:p-3.5 flex flex-col">
      <div className="max-w-7xl w-full mx-auto flex flex-col gap-2">
        {/* Top Module Header + Sub-Navigation */}
        <header className="five-am-club-card px-3.5 py-1.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FFB52E] to-[#5736D9] text-white flex items-center justify-center shadow-sm">
              <Sun className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[9px] font-bold uppercase tracking-wider text-[#78839F] leading-none">
                Officers Space &rsaquo; The 5 AM Club
              </div>
              <div className="text-xs font-extrabold text-[#14234D] mt-0.5 leading-tight">Morning Command Center</div>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1" aria-label="5 AM Club Navigation">
            {navItems
              .filter((n) => n.visible)
              .map((item) => {
                const active = subPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSubPage(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1.5 transition-all ${
                      active
                        ? 'bg-[#5736D9] text-white shadow-sm'
                        : 'bg-[#F5F7FF] text-[#78839F] hover:text-[#14234D] hover:bg-[#F0F2FF]'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}

            {dashboard.settings.wellnessEnabled && dashboard.wellnessPreferences.enabled && (
              <button
                type="button"
                onClick={() => setSubPage('wellness')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition-all ${
                  subPage === 'wellness'
                    ? 'bg-[#5736D9] text-white shadow-sm'
                    : 'bg-[#FFF4E0] text-[#D97706] border border-[#FFB52E]/40 hover:bg-[#FFEBC2]'
                }`}
              >
                <HeartHandshake className="w-3.5 h-3.5" />
                <span>Wellness</span>
              </button>
            )}
          </nav>
        </header>

        {/* Admin Announcements */}
        {dashboard.announcements.length > 0 && (
          <div className="px-3 py-1.5 rounded-xl bg-[#F0F2FF] border border-[#8B65F5]/30 flex items-center gap-2 text-[11px] text-[#14234D] shrink-0">
            <Megaphone className="w-3.5 h-3.5 text-[#5736D9] shrink-0" />
            <span className="font-bold">{dashboard.announcements[0].title}:</span>
            <span className="text-[#526082] truncate">{dashboard.announcements[0].message}</span>
          </div>
        )}

        {/* Active Sub-Page */}
        <div className="w-full">
        {subPage === 'dashboard' && (
          <ClubDashboardView
            data={dashboard}
            studentName={studentName}
            onJoinSquad={async (squadId) => {
              await fiveAmClubService.joinSquad(squadId);
              await loadDashboard();
            }}
            onCheckIn={async (squadId) => {
              await fiveAmClubService.checkin(squadId);
              await loadDashboard();
            }}
            onToggleMission={async (missionId) => {
              await fiveAmClubService.toggleMission(missionId);
              await loadDashboard();
            }}
            onNavigate={handleNavigate}
          />
        )}

        {subPage === 'routine' && (
          <MyRoutineView
            squads={dashboard.squads}
            membership={dashboard.membership}
            onSaved={loadDashboard}
          />
        )}

        {subPage === 'revision-studio' && (
          <RevisionStudioView
            key={revisionQuickMode}
            initialMode={revisionQuickMode}
            defaultExamId={activeExamId}
            streakDays={dashboard.heroProgress.currentStreakDays}
            wellnessPrefs={dashboard.wellnessPreferences}
            onRefreshDashboard={loadDashboard}
          />
        )}

        {subPage === 'leaderboard' && (
          <LeaderboardView
            squads={dashboard.squads}
            defaultState={dashboard.membership?.stateName || ''}
            defaultSquadId={dashboard.membership?.squadId || ''}
          />
        )}

        {subPage === 'hero-project' && <HeroProjectView studentName={studentName} />}

        {subPage === 'wellness' && (
          <MorningWellnessCompanion
            activities={dashboard.wellnessActivities}
            preferences={dashboard.wellnessPreferences}
            onToggleActivity={async (key, mins) => {
              await fiveAmClubService.toggleWellnessActivity(key, mins);
              await loadDashboard();
            }}
            onSavePreferences={async (prefs: Partial<WellnessPreferences>) => {
              await fiveAmClubService.updateWellnessPreferences(prefs);
              await loadDashboard();
            }}
          />
        )}
        </div>
      </div>
    </div>
  );
};
