import React, { useEffect, useMemo, useState } from 'react';
import { doodleEventsService } from '../../services/doodleEventsService';
import type { DoodleEvent } from '../../types/doodleEvents';

const NewYearDoodle = React.lazy(() => import('../doodle/NewYearDoodle'));
import { motion } from 'motion/react';
import {
  ArrowRight,
  ChevronRight,
  Sun,
  Newspaper,
  HelpCircle,
  LayoutGrid,
  BookOpen,
  FileText,
  Award,
  CalendarDays,
  Download,
  Users,
  Sparkles,
  CheckCircle2,
  Circle,
  Pencil,
  Landmark,
  CheckSquare,
  Compass,
  BookMarked,
  BarChart3,
  Clock,
} from 'lucide-react';
import { AspirantProfile, NavigationModuleId, TodayTask } from '../../types';
import { hapticNotify, hapticTap } from '../../utils/mobileNative';
import officersBannerDome from '../../assets/images/officers_banner_dome.jpg';

interface MobileSprintHomeProps {
  profile: AspirantProfile;
  tasks: TodayTask[];
  onToggleTask: (id: string) => void;
  onSelectModule: (moduleId: NavigationModuleId) => void;
  onOpenPomodoro: () => void;
  onOpenPlan: () => void;
  onOpenUpgradePlan: () => void;
}

const PRELIMS_QUICK_PILLS: Array<{
  id: NavigationModuleId;
  label: string;
  icon: React.FC<{ className?: string }>;
  tileBg: string;
  circleBg: string;
}> = [
  {
    id: 'pyqs',
    label: 'PYQs',
    icon: CalendarDays,
    tileBg: 'bg-[#F0FDF4] border-[#DCFCE7]',
    circleBg: 'bg-[#16A34A]',
  },
  {
    id: 'practice-assessment',
    label: 'MCQs',
    icon: LayoutGrid,
    tileBg: 'bg-[#FDF2F8] border-[#FCE7F3]',
    circleBg: 'bg-[#C026D3]',
  },
  {
    id: 'current-affairs',
    label: 'NEWS',
    icon: Newspaper,
    tileBg: 'bg-[#FEF2F2] border-[#FEE2E2]',
    circleBg: 'bg-[#BE123C]',
  },
  {
    id: 'upsc-downloads',
    label: 'NCERT',
    icon: BookOpen,
    tileBg: 'bg-[#FFFBEB] border-[#FEF3C7]',
    circleBg: 'bg-[#EA580C]',
  },
];

const EXAM_TOOLKIT_CARDS: Array<{
  id: NavigationModuleId;
  title: string;
  highlight: string;
  highlightColor: string;
  badge?: string;
  icon: React.FC<{ className?: string }>;
  iconColor: string;
  iconBg: string;
}> = [
  {
    id: 'test-series',
    title: 'Test Series',
    highlight: 'Prelims & Mains',
    highlightColor: 'text-[#16A34A]',
    badge: 'NEW',
    icon: Award,
    iconColor: 'text-[#16A34A]',
    iconBg: 'bg-[#DCFCE7]',
  },
  {
    id: 'upsc-downloads',
    title: 'Digital Library',
    highlight: 'NCERT & PDFs',
    highlightColor: 'text-[#EA580C]',
    icon: Download,
    iconColor: 'text-[#EA580C]',
    iconBg: 'bg-[#FFEDD5]',
  },
  {
    id: 'notebook',
    title: 'My Notebook',
    highlight: 'Smart Notes',
    highlightColor: 'text-[#0284C7]',
    icon: FileText,
    iconColor: 'text-[#0284C7]',
    iconBg: 'bg-[#E0F2FE]',
  },
  {
    id: 'study-plan',
    title: 'Study Plan',
    highlight: 'Daily Roadmap',
    highlightColor: 'text-[#7C3AED]',
    icon: CalendarDays,
    iconColor: 'text-[#7C3AED]',
    iconBg: 'bg-[#EDE9FE]',
  },
  {
    id: 'group-discussions',
    title: "Officers' Space",
    highlight: 'Coming Soon',
    highlightColor: 'text-amber-600',
    icon: Users,
    iconColor: 'text-[#2563EB]',
    iconBg: 'bg-[#DBEAFE]',
  },
  {
    id: 'pyqs',
    title: 'PYQs Bank',
    highlight: 'Solved Papers',
    highlightColor: 'text-[#0D9488]',
    icon: HelpCircle,
    iconColor: 'text-[#0D9488]',
    iconBg: 'bg-[#CCFBF1]',
  },
];

export const MobileSprintHome: React.FC<MobileSprintHomeProps> = ({
  profile,
  tasks,
  onToggleTask,
  onSelectModule,
  onOpenPomodoro,
  onOpenPlan,
}) => {
  const displayName = useMemo(() => {
    const raw = (profile.name || 'Aspirant').trim();
    return raw || 'Aspirant';
  }, [profile.name]);

  const completedCount = tasks.filter((t) => t.completed).length;
  const totalTasks = Math.max(tasks.length, 1);
  const progressPct = Math.round((completedCount / totalTasks) * 100);

  const openModule = (id: NavigationModuleId) => {
    hapticTap('light');
    onSelectModule(id);
  };

  const [activeDoodle, setActiveDoodle] = useState<DoodleEvent | null>(null);
  useEffect(() => {
    let mounted = true;
    doodleEventsService.getActiveEvent().then((ev) => {
      if (mounted) setActiveDoodle(ev);
    });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="px-4 pt-4 pb-24 space-y-5 mobile-touch-surface">
      {activeDoodle && (
        <div className="rounded-[20px] bg-gradient-to-br from-[#0B1426] via-[#101C36] to-[#081021] border border-sky-500/25 px-3 pt-3 pb-1.5 flex flex-col items-center justify-center shadow-md overflow-hidden">
          <React.Suspense fallback={null}>
            <NewYearDoodle event={activeDoodle} previewMode className="!w-[235px]" />
          </React.Suspense>
        </div>
      )}

      {/* MY TARGETS HEADER + WARM SUNSHINE BANNER */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-3"
      >
        <div className="flex items-center justify-between">
          <h2 className="sprint-heading text-[20px] font-extrabold text-[#0F172A]">
            My Targets
          </h2>
          <button
            type="button"
            onClick={() => {
              hapticTap('light');
              onOpenPlan();
            }}
            className="sprint-press inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#2563EB]"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </button>
        </div>

        {/* Warm Cream Greeting Banner */}
        <button
          type="button"
          onClick={() => {
            hapticTap('light');
            onOpenPlan();
          }}
          className="sprint-press w-full rounded-[20px] bg-gradient-to-r from-[#FEF5D4] to-[#FDF0C4] border border-[#F8E29B] px-4 py-4 flex items-center gap-3.5 text-left shadow-[0_2px_8px_rgba(217,119,6,0.08)]"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FDE047]/60 text-[#D97706]">
            <Sun className="h-6 w-6 fill-[#F59E0B] text-[#D97706]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium text-[#78350F]/80 truncate">
              Hey {displayName}!
            </p>
            <p className="sprint-heading text-[17px] font-extrabold text-[#0F172A] leading-snug">
              Start your day with a target
            </p>
          </div>
        </button>

        {/* Compact Interactive Today's Targets */}
        {tasks.length > 0 && (
          <div className="mobile-card-elevated p-3.5 space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                TODAY&apos;S PROGRESS · {completedCount}/{tasks.length}
              </span>
              <span className="text-[12px] font-bold text-[#2563EB] tabular-nums">
                {progressPct}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#EEF2F6] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#3B82F6] transition-all duration-500"
                style={{ width: `${Math.max(progressPct, 4)}%` }}
              />
            </div>
            <div className="space-y-1.5 pt-1">
              {tasks.slice(0, 3).map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => {
                    hapticNotify(task.completed ? 'warning' : 'success');
                    onToggleTask(task.id);
                  }}
                  className="sprint-press flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left hover:bg-[#F8FAFC]"
                >
                  {task.completed ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#16A34A]" />
                  ) : (
                    <Circle className="h-5 w-5 shrink-0 text-[#CBD5E1]" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-[13.5px] font-semibold truncate ${
                        task.completed ? 'line-through text-[#94A3B8]' : 'text-[#0F172A]'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      {task.subject} · {task.duration}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.section>

      {/* DAILY HABITS — DAILY NEWS ANALYSIS */}
      <section className="space-y-2.5">
        <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#64748B] px-0.5">
          DAILY HABITS
        </p>
        <button
          type="button"
          onClick={() => openModule('current-affairs')}
          className="sprint-press mobile-card-elevated w-full p-4 flex items-center justify-between gap-3 text-left"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FEF2F2] border border-[#FEE2E2]">
              <Newspaper className="h-6 w-6 text-[#BE123C]" />
            </div>
            <div className="min-w-0">
              <h3 className="sprint-heading text-[16px] font-bold text-[#0F172A] truncate">
                Daily News Analysis
              </h3>
              <p className="text-[12.5px] text-[#64748B] mt-0.5 truncate">
                Editorials, GS tags &amp; Prelims pointers
              </p>
            </div>
          </div>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#2563EB] text-white shadow-[0_4px_12px_rgba(37,99,235,0.3)]">
            <ArrowRight className="h-5 w-5" />
          </div>
        </button>
      </section>

      {/* HERITAGE FEATURED CARD — DAILY PRELIMS REVISION */}
      <section>
        <button
          type="button"
          onClick={() => openModule('practice-assessment')}
          className="sprint-press relative w-full overflow-hidden rounded-[22px] border border-[#ECDCC2] bg-gradient-to-r from-[#FAF1E2] via-[#F7E8D0] to-[#EFE0C7] p-5 text-left shadow-[0_4px_14px_rgba(146,64,14,0.07)]"
        >
          <img
            src={officersBannerDome}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 h-full w-40 object-cover opacity-55 [mask-image:linear-gradient(to_left,black_55%,transparent_100%)]"
          />
          <div className="relative z-10 max-w-[68%]">
            <span className="inline-flex items-center rounded-full bg-[#6B3E26] px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-white">
              NEW
            </span>
            <h3 className="sprint-heading mt-2 text-[20px] font-extrabold text-[#1E1B18] leading-tight">
              Daily Prelims Revision
            </h3>
            <p className="mt-1.5 inline-flex items-center gap-1 text-[13.5px] font-bold text-[#7C4A2D]">
              Attempt Today&apos;s Test
              <ArrowRight className="h-4 w-4" />
            </p>
          </div>
        </button>
      </section>

      {/* 4 COLOURFUL QUICK ICON TILES (PYQs, MCQs, NEWS, NCERT) */}
      <section className="grid grid-cols-4 gap-2.5">
        {PRELIMS_QUICK_PILLS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => openModule(item.id)}
              className="sprint-press flex flex-col items-center gap-2"
            >
              <div
                className={`flex h-[68px] w-full items-center justify-center rounded-[20px] border ${item.tileBg}`}
              >
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-full text-white shadow-sm ${item.circleBg}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <span className="sprint-heading text-[12.5px] font-bold text-[#0F172A]">
                {item.label}
              </span>
            </button>
          );
        })}
      </section>

      {/* CONTINUE LEARNING CARD */}
      <section className="space-y-3">
        <h2 className="sprint-heading text-[19px] font-extrabold text-[#0F172A]">
          Continue Learning
        </h2>
        <div className="mobile-card-elevated p-4 space-y-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB]">
              <Landmark className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="text-[12.5px] font-medium text-[#64748B]">
                Learning Space · 19 Subjects
              </p>
              <h3 className="sprint-heading text-[17px] font-extrabold text-[#0F172A] truncate">
                {profile.examTarget || 'UPSC CSE'} Foundation
              </h3>
            </div>
          </div>

          <div className="h-2 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
            <div className="h-full w-1/3 rounded-full bg-[#2563EB]" />
          </div>

          <button
            type="button"
            onClick={() => openModule('notutorr-courses')}
            className="sprint-press w-full rounded-[14px] bg-[#2563EB] py-3.5 text-center sprint-heading text-[15px] font-bold text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.45)]"
          >
            Resume
          </button>
        </div>
      </section>

      {/* EXAM TOOLKIT — 2 COLUMN COLOURFUL CARDS */}
      <section className="space-y-3">
        <h2 className="sprint-heading text-[19px] font-extrabold text-[#0F172A]">
          Exam Toolkit
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {EXAM_TOOLKIT_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => openModule(card.id)}
                className="sprint-press mobile-card-elevated p-4 text-left flex flex-col justify-between min-h-[116px]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-xl ${card.iconBg} ${card.iconColor}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    {card.badge && (
                      <span className="rounded-full bg-[#16A34A] px-2 py-0.5 text-[10px] font-extrabold text-white">
                        {card.badge}
                      </span>
                    )}
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#94A3B8]" />
                </div>

                <div className="mt-3">
                  <p className="sprint-heading text-[15px] font-extrabold text-[#0F172A] leading-tight">
                    {card.title}
                  </p>
                  <p className={`text-[12.5px] font-bold mt-0.5 ${card.highlightColor}`}>
                    {card.highlight}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* PERSONAL GROWTH & FOCUS TOOLS */}
      <section className="space-y-2.5">
        <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#64748B] px-0.5">
          GROWTH &amp; FOCUS
        </p>
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: 'Focus', icon: Clock, color: 'text-[#2563EB]', bg: 'bg-[#EFF6FF]', action: onOpenPomodoro },
            { label: 'Habits', icon: CheckSquare, color: 'text-[#16A34A]', bg: 'bg-[#F0FDF4]', action: () => openModule('habits') },
            { label: 'Skills', icon: Compass, color: 'text-[#7C3AED]', bg: 'bg-[#F5F3FF]', action: () => openModule('skills') },
            { label: 'Journal', icon: BookMarked, color: 'text-[#DB2777]', bg: 'bg-[#FDF2F8]', action: () => openModule('journal') },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  hapticTap('light');
                  item.action();
                }}
                className="sprint-press mobile-card-elevated flex flex-col items-center justify-center gap-1.5 py-3 px-1.5"
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.bg} ${item.color}`}>
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <span className="text-[11.5px] font-bold text-[#334155]">{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
