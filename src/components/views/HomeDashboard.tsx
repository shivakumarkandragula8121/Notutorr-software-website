import React, { useState, useEffect } from 'react';
import {
  Repeat,
  Lightbulb,
  CalendarCheck2,
  BookOpen,
} from 'lucide-react';
import {
  AspirantProfile,
  TodayTask,
  NavigationModuleId,
  AdminBannerConfig,
  HabitItem,
  SkillItem,
  JournalEntry,
} from '../../types';
import {
  initialAdminBanner,
  initialHabits,
  initialSkills,
  initialJournalEntries,
} from '../../data/mockData';
import { HabitsTrackerModal } from '../home/HabitsTrackerModal';
import { SkillsManagerModal } from '../home/SkillsManagerModal';
import { TodaysPlanModal } from '../home/TodaysPlanModal';
import { PrivateJournalModal } from '../home/PrivateJournalModal';
import { HOME_BANNER_1920X800, HOME_BANNER_1920X800_PUBLIC } from '../../assets';

interface HomeDashboardProps {
  profile: AspirantProfile;
  tasks: TodayTask[];
  onToggleTask: (taskId: string) => void;
  onNavigate: (module: NavigationModuleId, detail?: string) => void;
  onOpenHabits?: () => void;
  onOpenSkills?: () => void;
  onOpenJournal?: () => void;
  onOpenPlan?: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  profile,
  tasks,
  onToggleTask,
  onNavigate,
  onOpenHabits,
  onOpenSkills,
  onOpenJournal,
  onOpenPlan,
}) => {
  // 1. DYNAMIC USER NAME
  const username = profile?.name ? profile.name.trim() : 'Shivakumar';

  // 2. BANNER IMAGE (1920x800 px)
  const [banner] = useState<AdminBannerConfig>(() => {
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
    const saved = localStorage.getItem('notutorr_admin_banner');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed?.imageUrl && parsed.imageUrl.startsWith('http') && !parsed.imageUrl.includes('unsplash') && !parsed.imageUrl.includes('logo.jpg')) {
          return parsed.imageUrl;
        }
      } catch (e) {}
    }
    return HOME_BANNER_1920X800 || HOME_BANNER_1920X800_PUBLIC;
  });


  // 3. QUOTATION AT BOTTOM
  const [quotation] = useState(() => {
    try {
      const saved = localStorage.getItem('notutorr_admin_quote');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.quote) {
          return {
            quote: parsed.quote,
            author: parsed.author || 'Notutorr Academic Council',
          };
        }
      }
    } catch (e) {}
    return {
      quote: 'Small disciplines repeated with consistency every day lead to great achievements.',
      author: 'Notutorr Academic Council',
    };
  });

  // 4. MODALS & SHARED STATE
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

  const [activeModal, setActiveModal] = useState<'habits' | 'skills' | 'plan' | 'journal' | null>(
    null
  );

  // Synchronize student data to localStorage
  useEffect(() => {
    localStorage.setItem('notutorr_user_habits', JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem('notutorr_user_skills', JSON.stringify(skills));
  }, [skills]);

  useEffect(() => {
    localStorage.setItem('notutorr_user_journal', JSON.stringify(journalEntries));
  }, [journalEntries]);

  // Habit handlers
  const handleToggleHabit = (id: string) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id === id) {
          const willComplete = !h.completedToday;
          return {
            ...h,
            completedToday: willComplete,
            streak: willComplete ? h.streak + 1 : Math.max(0, h.streak - 1),
          };
        }
        return h;
      })
    );
  };

  const handleAddHabit = (newH: Omit<HabitItem, 'id' | 'streak' | 'completedToday'>) => {
    const created: HabitItem = {
      ...newH,
      id: `h-${Date.now()}`,
      streak: 1,
      completedToday: false,
    };
    setHabits((prev) => [...prev, created]);
  };

  const handleEditHabit = (id: string, updated: Partial<HabitItem>) => {
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, ...updated } : h)));
  };

  const handleDeleteHabit = (id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
  };

  // Skill handlers
  const handleAddSkill = (newS: Omit<SkillItem, 'id'>) => {
    const created: SkillItem = { ...newS, id: `sk-${Date.now()}` };
    setSkills((prev) => [...prev, created]);
  };

  const handleEditSkill = (id: string, updated: Partial<SkillItem>) => {
    setSkills((prev) => prev.map((s) => (s.id === id ? { ...s, ...updated } : s)));
  };

  const handleDeleteSkill = (id: string) => {
    setSkills((prev) => prev.filter((s) => s.id !== id));
  };

  // Journal handlers
  const handleSaveJournalEntry = (date: string, entry: JournalEntry) => {
    setJournalEntries((prev) => ({ ...prev, [date]: entry }));
  };

  return (
    <div className="w-full h-full max-h-[calc(100vh-3.5rem)] flex flex-col justify-between max-w-6xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3.5 select-text overflow-hidden animate-in fade-in duration-200">
      <div className="flex flex-col flex-1 min-h-0 justify-start space-y-2 sm:space-y-3">
        {/* 1. TOP HEADER: "Hi, User name" + "Welcome to upsc preparation workspace." */}
        <section aria-label="Welcome Header" className="text-center shrink-0 pt-0.5">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A]">
            Hi, {username}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-0.5 font-normal">
            Welcome to upsc preparation workspace.
          </p>
        </section>

        {/* 2. 1920x800 BANNER IMAGE (EXACT 2.4:1 NOTION WORKSPACE PROPORTION, FITS VIEWPORT) */}
        <section aria-label="Preparation Workspace Banner" className="w-full flex-1 min-h-0 flex items-center justify-center">
          <div className="w-full h-full max-h-[350px] sm:max-h-[390px] lg:max-h-[430px] rounded-2xl sm:rounded-3xl overflow-hidden border border-[#E7EBF0] shadow-2xs bg-[#F7F9FC] aspect-[1920/800] relative group">
            <img
              src={imageSrc}
              onError={() => setImageSrc(HOME_BANNER_1920X800_PUBLIC)}
              alt="UPSC Preparation Workspace 1920x800 Banner"
              className="w-full h-full object-cover object-center transition-all duration-500 group-hover:scale-[1.008]"
              width={1920}
              height={800}
              loading="eager"
            />
          </div>
        </section>

        {/* 3. FOUR BUTTONS: Habits, Skills, Today's Plan, Journal (SMALL & SOFT BUTTONS) */}
        <section aria-label="Quick Action Buttons" className="w-full shrink-0 pt-0.5">
          <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
            {/* BUTTON 1: HABITS */}
            <button
              type="button"
              onClick={() => (onOpenHabits ? onOpenHabits() : setActiveModal('habits'))}
              className="h-8 px-3.5 sm:px-4 rounded-full border border-[#E7EBF0] bg-[#FAFBFD] hover:bg-white hover:border-[#10B981]/40 hover:text-emerald-700 transition-all duration-150 flex items-center gap-2 shadow-2xs cursor-pointer active:scale-[0.98] group"
              title="Track daily study habits"
            >
              <div className="w-4.5 h-4.5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Repeat className="w-2.5 h-2.5" />
              </div>
              <span className="text-xs font-semibold text-[#0F172A] group-hover:text-emerald-700 transition-colors">
                Habits
              </span>
            </button>

            {/* BUTTON 2: SKILLS */}
            <button
              type="button"
              onClick={() => (onOpenSkills ? onOpenSkills() : setActiveModal('skills'))}
              className="h-8 px-3.5 sm:px-4 rounded-full border border-[#E7EBF0] bg-[#FAFBFD] hover:bg-white hover:border-[#F59E0B]/40 hover:text-amber-700 transition-all duration-150 flex items-center gap-2 shadow-2xs cursor-pointer active:scale-[0.98] group"
              title="Manage answer writing & optional skills"
            >
              <div className="w-4.5 h-4.5 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Lightbulb className="w-2.5 h-2.5" />
              </div>
              <span className="text-xs font-semibold text-[#0F172A] group-hover:text-amber-700 transition-colors">
                Skills
              </span>
            </button>

            {/* BUTTON 3: TODAY'S PLAN */}
            <button
              type="button"
              onClick={() => (onOpenPlan ? onOpenPlan() : setActiveModal('plan'))}
              className="h-8 px-3.5 sm:px-4 rounded-full border border-[#E7EBF0] bg-[#FAFBFD] hover:bg-white hover:border-[#173B70]/40 hover:text-[#173B70] transition-all duration-150 flex items-center gap-2 shadow-2xs cursor-pointer active:scale-[0.98] group"
              title="Open scheduled study targets"
            >
              <div className="w-4.5 h-4.5 rounded-full bg-[#EDF3FA] text-[#173B70] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <CalendarCheck2 className="w-2.5 h-2.5" />
              </div>
              <span className="text-xs font-semibold text-[#0F172A] group-hover:text-[#173B70] transition-colors">
                Today&apos;s Plan
              </span>
            </button>

            {/* BUTTON 4: JOURNAL */}
            <button
              type="button"
              onClick={() => (onOpenJournal ? onOpenJournal() : setActiveModal('journal'))}
              className="h-8 px-3.5 sm:px-4 rounded-full border border-[#E7EBF0] bg-[#FAFBFD] hover:bg-white hover:border-purple-500/40 hover:text-purple-700 transition-all duration-150 flex items-center gap-2 shadow-2xs cursor-pointer active:scale-[0.98] group"
              title="Open private reflection journal"
            >
              <div className="w-4.5 h-4.5 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <BookOpen className="w-2.5 h-2.5" />
              </div>
              <span className="text-xs font-semibold text-[#0F172A] group-hover:text-purple-700 transition-colors">
                Journal
              </span>
            </button>
          </div>
        </section>
      </div>

      {/* 4. FREE SPACE (CLEAN BREATHING ROOM WITHOUT CAUSING SCROLLING) */}
      <div className="flex-1 min-h-[8px] max-h-[32px]" />

      {/* 5. LAST: A QUOTE */}
      <section aria-label="Page Ending Quotation" className="pt-1 pb-1.5 shrink-0 text-center flex flex-col items-center justify-center">
        <div className="w-8 h-0.5 bg-[#E7EBF0] rounded-full mb-1.5" />
        <p className="text-xs sm:text-sm md:text-[15px] font-bold text-[#0F172A] tracking-tight max-w-2xl leading-relaxed">
          &ldquo;Consistency and Discipline only attract success&rdquo; <span className="text-[#173B70] font-bold ml-1">— Notutorr</span>
        </p>
      </section>

      {/* Feature Modals (fallback when triggered directly) */}
      {!onOpenHabits && (
        <HabitsTrackerModal
          isOpen={activeModal === 'habits'}
          onClose={() => setActiveModal(null)}
          habits={habits}
          onToggleHabit={handleToggleHabit}
          onAddHabit={handleAddHabit}
          onEditHabit={handleEditHabit}
          onDeleteHabit={handleDeleteHabit}
        />
      )}

      {!onOpenSkills && (
        <SkillsManagerModal
          isOpen={activeModal === 'skills'}
          onClose={() => setActiveModal(null)}
          skills={skills}
          onAddSkill={handleAddSkill}
          onEditSkill={handleEditSkill}
          onDeleteSkill={handleDeleteSkill}
        />
      )}

      {!onOpenPlan && (
        <TodaysPlanModal
          isOpen={activeModal === 'plan'}
          onClose={() => setActiveModal(null)}
          tasks={tasks}
          onToggleTask={onToggleTask}
          onNavigateToStudyPlan={() => onNavigate('study-plan')}
        />
      )}

      {!onOpenJournal && (
        <PrivateJournalModal
          isOpen={activeModal === 'journal'}
          onClose={() => setActiveModal(null)}
          entries={journalEntries}
          onSaveEntry={handleSaveJournalEntry}
        />
      )}
    </div>
  );
};
