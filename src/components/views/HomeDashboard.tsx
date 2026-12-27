import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Lightbulb,
  Calendar,
  BookText,
  BookOpen,
  Sparkles,
  Target,
  Newspaper,
  Globe,
  ArrowRight,
} from 'lucide-react';
import { HomeQuickWidget } from '../../types/admin';
import {
  AspirantProfile,
  TodayTask,
  NavigationModuleId,
  AdminBannerConfig,
  AdminQuoteConfig,
  HabitItem,
  SkillItem,
  JournalEntry,
} from '../../types';
import {
  initialAdminBanner,
  initialAdminQuote,
  initialHabits,
  initialSkills,
  initialJournalEntries,
} from '../../data/mockData';
import { HabitsTrackerModal } from '../home/HabitsTrackerModal';
import { SkillsManagerModal } from '../home/SkillsManagerModal';
import { TodaysPlanModal } from '../home/TodaysPlanModal';
import { PrivateJournalModal } from '../home/PrivateJournalModal';
import { HOME_HERO_DESK, HOME_BANNER_1920X800, HOME_BANNER_1920X800_PUBLIC } from '../../assets';
import { adminService } from '../../services/adminService';
import { getApiBase } from '../../services/apiClient';
import { SeasonalCelebrationEngine } from '../celebrations/SeasonalCelebrationEngine';
import type { CelebrationEvent } from '../../types/celebrations';
import { doodleEventsService } from '../../services/doodleEventsService';
import type { DoodleEvent } from '../../types/doodleEvents';

const NewYearDoodle = React.lazy(() => import('../doodle/NewYearDoodle'));

interface HomeDashboardProps {
  profile?: AspirantProfile;
  tasks?: TodayTask[];
  onToggleTask?: (taskId: string) => void;
  onNavigate?: (module: NavigationModuleId, detail?: string) => void;
  onOpenHabits?: () => void;
  onOpenSkills?: () => void;
  onOpenJournal?: () => void;
  onOpenPlan?: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  profile,
  tasks: initialTaskList = [],
  onToggleTask,
  onNavigate,
}) => {
  // 1. DYNAMIC USER NAME
  const username = profile?.name ? profile.name.trim() : 'Shivakumar';

  const [currentUsername, setCurrentUsername] = useState<string>(() => {
    if (profile?.name) return profile.name.trim();
    try {
      const saved = localStorage.getItem('notutorr_user_profile');
      if (saved) {
        const p = JSON.parse(saved);
        if (p?.name) return p.name.trim();
      }
    } catch (e) {}
    return 'Shivakumar';
  });

  useEffect(() => {
    if (profile?.name) {
      setCurrentUsername(profile.name.trim());
    }
  }, [profile?.name]);

  useEffect(() => {
    const handleProfileSync = () => {
      try {
        const saved = localStorage.getItem('notutorr_user_profile');
        if (saved) {
          const p = JSON.parse(saved);
          if (p?.name) setCurrentUsername(p.name.trim());
        }
      } catch (e) {}
    };
    window.addEventListener('notutorr:profile_updated', handleProfileSync);
    window.addEventListener('storage', handleProfileSync);
    return () => {
      window.removeEventListener('notutorr:profile_updated', handleProfileSync);
      window.removeEventListener('storage', handleProfileSync);
    };
  }, []);

  // Dynamic Greeting Headline template from Admin Panel
  const [headlineTemplate, setHeadlineTemplate] = useState<string>(() => {
    try {
      const adminCfg = adminService.getConfig();
      return adminCfg?.homePage?.headline || 'Hi, {userName}';
    } catch (e) {
      return 'Hi, {userName}';
    }
  });

  const formatGreeting = (template: string, name: string) => {
    const cleanName = name ? name.trim() : 'Shivakumar';
    if (!template) return `Hi, ${cleanName}`;
    if (template.includes('{userName}')) return template.replace(/{userName}/g, cleanName);
    if (template.includes('{name}')) return template.replace(/{name}/g, cleanName);
    if (template.includes('{username}')) return template.replace(/{username}/g, cleanName);
    if (template.includes('[User Name]')) return template.replace(/\[User Name\]/g, cleanName);
    if (template.includes('[Candidate Name]')) return template.replace(/\[Candidate Name\]/g, cleanName);
    if (/^hi,?\s*$/i.test(template.trim())) return `Hi, ${cleanName}`;
    if (/^welcome\s*(back)?,?\s*$/i.test(template.trim())) return `Hi, ${cleanName}`;
    if (/^hi,?\s+/i.test(template.trim())) {
      return `Hi, ${cleanName}`;
    }
    return `${template} ${cleanName}`;
  };

  // 2. DAILY ADVERTISING BANNER (Changed from Admin Panel)
  const [banner, setBanner] = useState<AdminBannerConfig>(() => {
    const saved = localStorage.getItem('notutorr_admin_banner');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed?.imageUrl) return parsed;
      } catch (e) {}
    }
    return initialAdminBanner;
  });

  const resolveHeroBanner = (configuredUrl?: string): string => {
    const clean = String(configuredUrl || '').trim();
    if (!clean || clean === HOME_BANNER_1920X800 || clean.includes('home_banner_1920x800')) {
      return HOME_HERO_DESK;
    }
    return clean;
  };

  const [imageSrc, setImageSrc] = useState<string>(() => {
    try {
      const adminCfg = adminService.getConfig();
      if (adminCfg?.homePage?.heroBannerUrl) {
        return resolveHeroBanner(adminCfg.homePage.heroBannerUrl);
      }
    } catch (e) {}

    const saved = localStorage.getItem('notutorr_admin_banner');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (
          parsed?.imageUrl &&
          parsed.imageUrl.startsWith('http') &&
          !parsed.imageUrl.includes('unsplash') &&
          !parsed.imageUrl.includes('logo.jpg')
        ) {
          return parsed.imageUrl;
        }
      } catch (e) {}
    }
    return HOME_HERO_DESK;
  });

  // 3. DAILY MOTIVATIONAL QUOTE (Changed from Admin Panel, Bold text only on canvas)
  const [quotation, setQuotation] = useState<AdminQuoteConfig>(() => {
    try {
      const adminCfg = adminService.getConfig();
      if (adminCfg?.homePage?.quoteOfTheDay) {
        return {
          quote: adminCfg.homePage.quoteOfTheDay,
          author: adminCfg.homePage.quoteAuthor || 'Marcus Aurelius',
          updatedAt: new Date().toISOString(),
        };
      }
    } catch (e) {}

    const saved = localStorage.getItem('notutorr_admin_quote');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed?.quote) return parsed;
      } catch (e) {}
    }
    return initialAdminQuote;
  });

  // 4. SHARED STATE FOR MODALS (Habits, Skills, Plan, Journal, Admin Panel)
  const [habits, setHabits] = useState<HabitItem[]>(() => {
    const saved = localStorage.getItem('notutorr_user_habits');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return initialHabits;
  });

  const [skills, setSkills] = useState<SkillItem[]>(() => {
    const saved = localStorage.getItem('notutorr_user_skills');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return initialSkills;
  });

  const [journalEntries, setJournalEntries] = useState<Record<string, JournalEntry>>(() => {
    const saved = localStorage.getItem('notutorr_user_journal');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return initialJournalEntries;
  });

  const [activeModal, setActiveModal] = useState<
    'habits' | 'skills' | 'plan' | 'journal' | null
  >(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('notutorr_user_habits', JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem('notutorr_user_skills', JSON.stringify(skills));
  }, [skills]);

  useEffect(() => {
    localStorage.setItem('notutorr_user_journal', JSON.stringify(journalEntries));
  }, [journalEntries]);

  const [announcement, setAnnouncement] = useState<{
    isActive: boolean;
    badge: string;
    text: string;
  }>(() => {
    try {
      const cfg = adminService.getConfig().homePage;
      return {
        isActive: cfg.isAnnouncementActive,
        badge: cfg.announcementBadge || 'NEW BATCH',
        text: cfg.announcementPillText || '',
      };
    } catch (e) {
      return { isActive: true, badge: 'NEW BATCH', text: 'Prelims 2027 Foundation Batch Live' };
    }
  });

  const DEFAULT_WIDGETS: HomeQuickWidget[] = [
    { id: 'w-habits', label: 'Habits', actionType: 'modal', target: 'habits', iconName: 'Repeat', accentColor: 'teal', isEnabled: true },
    { id: 'w-skills', label: 'Skills', actionType: 'modal', target: 'skills', iconName: 'Lightbulb', accentColor: 'amber', isEnabled: true },
    { id: 'w-plan', label: 'Today plan', actionType: 'modal', target: 'plan', iconName: 'CalendarCheck2', accentColor: 'blue', isEnabled: true },
    { id: 'w-journal', label: 'Journal', actionType: 'modal', target: 'journal', iconName: 'BookMarked', accentColor: 'indigo', isEnabled: true },
  ];

  const [quickWidgets, setQuickWidgets] = useState<HomeQuickWidget[]>(() => {
    try {
      const w = adminService.getConfig().homePage?.quickWidgets;
      return w && w.length > 0 ? w : DEFAULT_WIDGETS;
    } catch {
      return DEFAULT_WIDGETS;
    }
  });

  const [activeCelebration, setActiveCelebration] = useState<CelebrationEvent | null>(null);
  const [activeDoodle, setActiveDoodle] = useState<DoodleEvent | null>(null);

  // Lazy-fetch active Doodle Event (Asia/Kolkata scheduled; cached so zero unnecessary DB requests)
  useEffect(() => {
    let mounted = true;
    const loadDoodle = async (force = false) => {
      const ev = await doodleEventsService.getActiveEvent(force);
      if (mounted) setActiveDoodle(ev);
    };
    loadDoodle(false);
    const onRefresh = () => loadDoodle(true);
    window.addEventListener('notutorr:admin_updated', onRefresh);
    window.addEventListener('notutorr:sync_pulse', onRefresh);
    return () => {
      mounted = false;
      window.removeEventListener('notutorr:admin_updated', onRefresh);
      window.removeEventListener('notutorr:sync_pulse', onRefresh);
    };
  }, []);

  // Evaluate published seasonal celebration & subscribe to real-time updates
  useEffect(() => {
    let active = true;
    const fetchActiveCelebration = async () => {
      try {
        const res = await fetch(`${getApiBase()}/celebrations/active`, { cache: 'no-store' });
        if (!res.ok) return;
        const json = await res.json();
        if (active && json?.success) {
          setActiveCelebration(json.data?.activeEvent || null);
        }
      } catch {
        // Offline or unreachable -> gracefully retain default hero desk banner
      }
    };

    fetchActiveCelebration();
    const timer = window.setInterval(fetchActiveCelebration, 60_000);
    window.addEventListener('notutorr:admin_updated', fetchActiveCelebration);
    window.addEventListener('notutorr:sync_pulse', fetchActiveCelebration);
    window.addEventListener('online', fetchActiveCelebration);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener('notutorr:admin_updated', fetchActiveCelebration);
      window.removeEventListener('notutorr:sync_pulse', fetchActiveCelebration);
      window.removeEventListener('online', fetchActiveCelebration);
    };
  }, []);

  // Listen for live updates from Academy Admin Panel
  useEffect(() => {
    const handleAdminSync = () => {
      try {
        const adminCfg = adminService.getConfig();
        if (adminCfg?.homePage?.heroBannerUrl) {
          setImageSrc(resolveHeroBanner(adminCfg.homePage.heroBannerUrl));
        }
        if (adminCfg?.homePage?.headline) {
          setHeadlineTemplate(adminCfg.homePage.headline);
        }
        if (adminCfg?.homePage?.quoteOfTheDay) {
          setQuotation((prev) => ({
            ...prev,
            quote: adminCfg.homePage.quoteOfTheDay,
            author: adminCfg.homePage.quoteAuthor || '',
          }));
        }
        if (adminCfg?.homePage) {
          setAnnouncement({
            isActive: adminCfg.homePage.isAnnouncementActive,
            badge: adminCfg.homePage.announcementBadge,
            text: adminCfg.homePage.announcementPillText,
          });
          if (adminCfg.homePage.quickWidgets) {
            setQuickWidgets(adminCfg.homePage.quickWidgets);
          }
        }
      } catch (e) {}
    };
    window.addEventListener('notutorr:admin_updated', handleAdminSync);
    return () => window.removeEventListener('notutorr:admin_updated', handleAdminSync);
  }, []);

  return (
    <div className="w-full h-full overflow-y-auto overflow-x-hidden select-none animate-in fade-in duration-200">
      <div className="w-full max-w-[1060px] min-h-full mx-auto px-4 sm:px-8 lg:px-10 py-6 sm:py-8 flex flex-col justify-center">
        {/* 1. COMPACT CLICKABLE ANNOUNCEMENT BANNER (LEFT-ALIGNED) */}
        {announcement?.isActive && announcement.text && (
          <div className="w-full flex justify-start mb-4 sm:mb-5">
            <button
              type="button"
              onClick={() => {
                const lower = announcement.text.toLowerCase();
                if (lower.includes('test') || lower.includes('mock')) {
                  onNavigate?.('test-series');
                } else if (lower.includes('learning') || lower.includes('course')) {
                  onNavigate?.('notutorr-courses');
                } else {
                  onNavigate?.('study-plan');
                }
              }}
              className="group inline-flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-full bg-[#101A2B]/85 backdrop-blur-md border border-white/[0.08] hover:border-[#3478F6]/50 hover:bg-[#142138] transition-all duration-200 max-w-full cursor-pointer shadow-sm"
            >
              <span className="px-2.5 py-0.5 rounded-full bg-[#3478F6] text-white text-[10px] font-bold uppercase tracking-wider shrink-0">
                {announcement.badge || 'NEW BATCH'}
              </span>
              <span className="truncate text-xs sm:text-[13px] font-medium text-[#E2E8F0] group-hover:text-white transition-colors">
                {announcement.text}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>
          </div>
        )}

        {/* 2. PERSONALIZED SERIF GREETING */}
        <section aria-label="Welcome Greeting" className="w-full text-left mb-5 sm:mb-6">
          <h1 className="font-playfair text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#F4F7FC] leading-[1.15]">
            {formatGreeting(headlineTemplate, currentUsername)}
          </h1>
        </section>

        {/* 3. MAIN HERO BANNER (~16:5, AUTOMATIC SEASONAL CELEBRATION ENGINE OR SERENE STUDY DESK) */}
        <section aria-label={activeCelebration ? activeCelebration.eventName : 'Main Hero Study Desk Banner'} className="w-full relative">
          {activeDoodle && (
            <React.Suspense fallback={null}>
              <NewYearDoodle event={activeDoodle} />
            </React.Suspense>
          )}
          <div className="w-full aspect-[16/6] sm:aspect-[16/5] min-h-[168px] max-h-[340px] rounded-[18px] overflow-hidden border border-white/[0.09] bg-[#101A2B] shadow-[0_18px_45px_-16px_rgba(2,8,22,0.75)] transition-all duration-300 relative">
            {activeCelebration && activeCelebration.isHomepageEnabled ? (
              <SeasonalCelebrationEngine event={activeCelebration} mode="live" />
            ) : (
              <img
                src={imageSrc}
                onError={() => {
                  if (imageSrc !== HOME_HERO_DESK) {
                    setImageSrc(HOME_HERO_DESK);
                  } else {
                    setImageSrc(HOME_BANNER_1920X800_PUBLIC);
                  }
                }}
                alt="Peaceful sunlit wooden study desk"
                className="w-full h-full object-cover object-center"
                width={1600}
                height={621}
                loading="eager"
              />
            )}
          </div>
        </section>

        {/* 4. FOUR EQUAL-WIDTH QUICK ACCESS MODULES */}
        <section aria-label="Quick Actions" className="w-full mt-5 sm:mt-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 w-full">
            {quickWidgets
              .filter((w) => w.isEnabled)
              .map((w) => {
                const iconMap: Record<HomeQuickWidget['iconName'], React.ReactNode> = {
                  Repeat: <CheckCircle2 className="w-4 h-4 shrink-0" />,
                  Lightbulb: <Lightbulb className="w-4 h-4 shrink-0" />,
                  CalendarCheck2: <Calendar className="w-4 h-4 shrink-0" />,
                  BookMarked: <BookText className="w-4 h-4 shrink-0" />,
                  BookOpen: <BookOpen className="w-4 h-4 shrink-0" />,
                  Sparkles: <Sparkles className="w-4 h-4 shrink-0" />,
                  Target: <Target className="w-4 h-4 shrink-0" />,
                  Newspaper: <Newspaper className="w-4 h-4 shrink-0" />,
                  Globe: <Globe className="w-4 h-4 shrink-0" />,
                };
                const isActive = activeModal !== null && w.actionType === 'modal' && activeModal === w.target;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      if (w.actionType === 'modal') {
                        setActiveModal(w.target as any);
                      } else if (w.actionType === 'module') {
                        onNavigate?.(w.target as NavigationModuleId);
                      } else if (w.actionType === 'url' && w.target) {
                        window.open(w.target, '_blank', 'noopener,noreferrer');
                      }
                    }}
                    className={`group w-full h-[50px] sm:h-[52px] px-4 rounded-[14px] backdrop-blur-md border flex items-center justify-center gap-2.5 text-[13px] sm:text-sm font-medium transition-all duration-200 cursor-pointer active:scale-[0.98] ${
                      isActive
                        ? 'bg-[#172844] border-[#3478F6] text-white shadow-[0_6px_22px_-8px_rgba(52,120,246,0.5)]'
                        : 'bg-[#101A2B]/80 border-white/[0.08] text-[#E2E8F0] hover:bg-[#15243C]/95 hover:border-[#3478F6]/55 hover:text-white hover:shadow-[0_6px_22px_-8px_rgba(52,120,246,0.35)]'
                    }`}
                  >
                    <span className="text-[#E2E8F0] group-hover:text-white transition-colors flex items-center justify-center">
                      {iconMap[w.iconName] || <Sparkles className="w-4 h-4 shrink-0" />}
                    </span>
                    <span className="truncate">{w.label}</span>
                  </button>
                );
              })}
          </div>
        </section>

        {/* 5. INSPIRATIONAL QUOTE (CENTERED ITALIC SERIF, MUTED BLUE-GREY, NO CARD) */}
        <section aria-label="Motivational Quote" className="w-full text-center mt-8 sm:mt-10 pt-1 px-2">
          <p className="font-playfair italic text-sm sm:text-base md:text-[17px] text-[#8E9FB9] tracking-normal max-w-2xl mx-auto leading-relaxed">
            &ldquo;{quotation.quote}&rdquo;
          </p>
        </section>
      </div>

      {/* ========================================================================= */}
      {/* MODALS: HABITS, SKILLS, PLAN, JOURNAL, AND ADMIN BANNER/QUOTE EDITOR     */}
      {/* ========================================================================= */}
      {activeModal === 'habits' && (
        <HabitsTrackerModal
          isOpen={true}
          onClose={() => setActiveModal(null)}
          habits={habits}
          onToggleHabit={(id) => {
            setHabits((prev) =>
              prev.map((h) =>
                h.id === id
                  ? {
                      ...h,
                      completedToday: !h.completedToday,
                      streak: !h.completedToday ? h.streak + 1 : Math.max(0, h.streak - 1),
                    }
                  : h
              )
            );
          }}
          onAddHabit={(newH) => {
            const created: HabitItem = { ...newH, id: `h-${Date.now()}`, streak: 1, completedToday: false };
            setHabits((prev) => [...prev, created]);
          }}
          onEditHabit={(id, upd) => {
            setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, ...upd } : h)));
          }}
          onDeleteHabit={(id) => {
            setHabits((prev) => prev.filter((h) => h.id !== id));
          }}
        />
      )}

      {activeModal === 'skills' && (
        <SkillsManagerModal
          isOpen={true}
          onClose={() => setActiveModal(null)}
          skills={skills}
          onAddSkill={(newS) => {
            const created: SkillItem = { ...newS, id: `sk-${Date.now()}` };
            setSkills((prev) => [...prev, created]);
          }}
          onEditSkill={(id, upd) => {
            setSkills((prev) => prev.map((s) => (s.id === id ? { ...s, ...upd } : s)));
          }}
          onDeleteSkill={(id) => {
            setSkills((prev) => prev.filter((s) => s.id !== id));
          }}
        />
      )}

      {activeModal === 'plan' && (
        <TodaysPlanModal
          isOpen={true}
          onClose={() => setActiveModal(null)}
          tasks={initialTaskList}
          onToggleTask={(id) => {
            if (onToggleTask) onToggleTask(id);
          }}
          onNavigateToStudyPlan={() => {
            setActiveModal(null);
            if (onNavigate) onNavigate('study-plan');
          }}
        />
      )}

      {activeModal === 'journal' && (
        <PrivateJournalModal
          isOpen={true}
          onClose={() => setActiveModal(null)}
          entries={journalEntries}
          onSaveEntry={(date, entry) => {
            setJournalEntries((prev) => ({ ...prev, [date]: entry }));
          }}
        />
      )}
    </div>
  );
};
