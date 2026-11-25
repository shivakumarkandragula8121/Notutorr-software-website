import React, { useState, useEffect } from 'react';
import {
  Repeat,
  Lightbulb,
  CalendarCheck2,
  BookMarked,
} from 'lucide-react';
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
import { HOME_BANNER_1920X800, HOME_BANNER_1920X800_PUBLIC } from '../../assets';
import { adminService } from '../../services/adminService';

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

  const [imageSrc, setImageSrc] = useState<string>(() => {
    try {
      const adminCfg = adminService.getConfig();
      if (adminCfg?.homePage?.heroBannerUrl) {
        return adminCfg.homePage.heroBannerUrl;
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
    return HOME_BANNER_1920X800 || HOME_BANNER_1920X800_PUBLIC;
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

  // Listen for live updates from Academy Admin Panel
  useEffect(() => {
    const handleAdminSync = () => {
      try {
        const adminCfg = adminService.getConfig();
        if (adminCfg?.homePage?.heroBannerUrl) {
          setImageSrc(adminCfg.homePage.heroBannerUrl);
        }
        if (adminCfg?.homePage?.headline) {
          setHeadlineTemplate(adminCfg.homePage.headline);
        }
        if (adminCfg?.homePage?.quoteOfTheDay) {
          setQuotation({
            quote: adminCfg.homePage.quoteOfTheDay,
            author: adminCfg.homePage.quoteAuthor || '',
            updatedAt: new Date().toISOString(),
          });
        }
        if (adminCfg?.homePage) {
          setAnnouncement({
            isActive: adminCfg.homePage.isAnnouncementActive,
            badge: adminCfg.homePage.announcementBadge,
            text: adminCfg.homePage.announcementPillText,
          });
        }
      } catch (e) {}
    };
    window.addEventListener('notutorr:admin_updated', handleAdminSync);
    return () => window.removeEventListener('notutorr:admin_updated', handleAdminSync);
  }, []);

  return (
    <div className="w-full h-full max-h-[calc(100vh-4rem)] flex flex-col items-center overflow-hidden px-4 select-none animate-in fade-in duration-200">
      {/* 1. TOP BREATHING ROOM: Creates airy headroom above greeting, moving hero section downward */}
      <div
        style={{ flex: '1.3 1 0px', minHeight: '2rem' }}
        className="w-full shrink-0 pointer-events-none"
        aria-hidden="true"
      />

      {/* 2. HERO STACK: GREETING -> BANNER -> 4 BUTTONS (DIRECTLY UNDER BANNER) */}
      <div className="w-full max-w-4xl flex flex-col items-center shrink-0">
        {/* Main Heading in Font Playfair Display */}
        <section aria-label="Welcome Greeting" className="text-center mb-3 sm:mb-4">
          {announcement?.isActive && announcement.text && (
            <div className="mb-2 sm:mb-2.5 inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50/95 border border-blue-200/80 text-[#0052CC] text-xs font-semibold shadow-2xs animate-in fade-in">
              <span className="px-1.5 py-0.5 rounded-full bg-[#0052CC] text-white text-[9px] font-black uppercase tracking-wider">
                {announcement.badge}
              </span>
              <span className="truncate max-w-sm sm:max-w-md">{announcement.text}</span>
            </div>
          )}

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-800">
            {formatGreeting(headlineTemplate, currentUsername)}
          </h1>
        </section>

        {/* Daily Advertising Banner (Placed under main heading) */}
        <section
          aria-label="Daily Advertising Banner"
          className="w-full"
        >
          <div className="w-full max-h-[220px] sm:max-h-[250px] lg:max-h-[275px] aspect-[21/9] sm:aspect-[2.4/1] rounded-3xl overflow-hidden border-2 border-white shadow-[0_10px_25px_-5px_rgba(100,116,139,0.12),inset_0_2px_4px_rgba(255,255,255,0.95)] bg-[#F8FAFC] transition-all duration-300">
            <img
              src={imageSrc}
              onError={() => setImageSrc(HOME_BANNER_1920X800_PUBLIC)}
              alt="Daily Advertising Banner"
              className="w-full h-full object-cover object-center"
              width={1920}
              height={800}
              loading="eager"
            />
          </div>
        </section>

        {/* 4 BUTTONS DIRECTLY UNDER BANNER */}
        <section aria-label="Quick Actions" className="w-full shrink-0 pt-3.5 sm:pt-4.5">
          <div className="flex items-center justify-center gap-2.5 sm:gap-4 flex-wrap">
            {/* ICON 1: HABITS */}
            <button
              type="button"
              onClick={() => setActiveModal('habits')}
              className="group flex items-center gap-2 px-4 py-2 sm:py-2.5 rounded-full bg-white border border-[#E8E5DF] shadow-[0_4px_14px_rgba(0,0,0,0.04),inset_0_2px_4px_rgba(255,255,255,0.95)] hover:border-emerald-300 hover:shadow-[0_8px_20px_rgba(16,185,129,0.15)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
              title="1. Track daily UPSC habits"
            >
              <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:rotate-12 transition-transform">
                <Repeat className="w-4 h-4" />
              </div>
              <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-emerald-700 transition-colors">
                Habits
              </span>
            </button>

            {/* ICON 2: SKILLS */}
            <button
              type="button"
              onClick={() => setActiveModal('skills')}
              className="group flex items-center gap-2 px-4 py-2 sm:py-2.5 rounded-full bg-white border border-[#E8E5DF] shadow-[0_4px_14px_rgba(0,0,0,0.04),inset_0_2px_4px_rgba(255,255,255,0.95)] hover:border-amber-300 hover:shadow-[0_8px_20px_rgba(245,158,11,0.15)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
              title="2. Manage UPSC skills & answer writing"
            >
              <div className="w-7 h-7 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:rotate-12 transition-transform">
                <Lightbulb className="w-4 h-4" />
              </div>
              <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-amber-700 transition-colors">
                Skills
              </span>
            </button>

            {/* ICON 3: TODAY PLAN */}
            <button
              type="button"
              onClick={() => setActiveModal('plan')}
              className="group flex items-center gap-2 px-4 py-2 sm:py-2.5 rounded-full bg-white border border-[#E8E5DF] shadow-[0_4px_14px_rgba(0,0,0,0.04),inset_0_2px_4px_rgba(255,255,255,0.95)] hover:border-blue-300 hover:shadow-[0_8px_20px_rgba(59,130,246,0.15)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
              title="3. View and organize today's study plan"
            >
              <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:rotate-12 transition-transform">
                <CalendarCheck2 className="w-4 h-4" />
              </div>
              <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-blue-700 transition-colors">
                Today plan
              </span>
            </button>

            {/* ICON 4: JOURNAL */}
            <button
              type="button"
              onClick={() => setActiveModal('journal')}
              className="group flex items-center gap-2 px-4 py-2 sm:py-2.5 rounded-full bg-white border border-[#E8E5DF] shadow-[0_4px_14px_rgba(0,0,0,0.04),inset_0_2px_4px_rgba(255,255,255,0.95)] hover:border-indigo-300 hover:shadow-[0_8px_20px_rgba(99,102,241,0.15)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
              title="4. Private encrypted student reflection journal"
            >
              <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:rotate-12 transition-transform">
                <BookMarked className="w-4 h-4" />
              </div>
              <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-indigo-700 transition-colors">
                Journal
              </span>
            </button>
          </div>
        </section>
      </div>

      {/* 3. BALANCED MIDDLE SPACE: Eliminates excessive whitespace below 4 shortcut buttons */}
      <div
        style={{ flex: '1.7 1 0px', minHeight: '2rem' }}
        className="w-full shrink-0 pointer-events-none"
        aria-hidden="true"
      />

      {/* 4. MOTIVATIONAL QUOTE: More readable and visually prominent, centered and responsive */}
      <section aria-label="Motivational Quote" className="w-full shrink-0 text-center px-4">
        <p className="text-base sm:text-lg md:text-xl font-bold text-slate-800 tracking-tight max-w-3xl mx-auto leading-relaxed">
          &ldquo;{quotation.quote}&rdquo;
        </p>
      </section>

      {/* 5. BALANCED BOTTOM SPACE: Keeps quote beautifully elevated from screen bottom */}
      <div
        style={{ flex: '1.2 1 0px', minHeight: '1.5rem' }}
        className="w-full shrink-0 pointer-events-none"
        aria-hidden="true"
      />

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
