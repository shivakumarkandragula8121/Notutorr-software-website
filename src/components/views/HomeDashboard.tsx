import React, { useState, useEffect } from 'react';
import {
  CalendarCheck2,
  BookOpen,
  CheckCircle2,
  Circle,
  Plus,
  Play,
  Pause,
  RotateCcw,
  Headphones,
  Flame,
  Clock,
  Sparkles,
  ArrowRight,
  GraduationCap,
  FileQuestion,
  Newspaper,
  Repeat,
  Lightbulb,
  BookMarked,
  ShieldAlert,
} from 'lucide-react';
import {
  AspirantProfile,
  TodayTask,
  NavigationModuleId,
  HabitItem,
  SkillItem,
  JournalEntry,
} from '../../types';
import {
  initialHabits,
  initialSkills,
  initialJournalEntries,
} from '../../data/mockData';
import { HabitsTrackerModal } from '../home/HabitsTrackerModal';
import { SkillsManagerModal } from '../home/SkillsManagerModal';
import { TodaysPlanModal } from '../home/TodaysPlanModal';
import { PrivateJournalModal } from '../home/PrivateJournalModal';
import { PixarOwlMascot } from '../home/PixarOwlMascot';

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
  tasks: initialTaskList,
  onToggleTask,
  onNavigate,
  onOpenHabits,
  onOpenSkills,
  onOpenJournal,
  onOpenPlan,
}) => {
  const username = profile?.name ? profile.name.trim() : 'Shivakumar';

  // Task list local state with fallback sample UPSC tasks
  const [tasks, setTasks] = useState<TodayTask[]>(() => {
    if (initialTaskList && initialTaskList.length > 0) return initialTaskList;
    return [
      {
        id: 't-1',
        subject: 'Indian Polity',
        paper: 'GS-2',
        topic: 'Laxmikanth Ch 7: Fundamental Rights & Article 32 Writs',
        timeSlot: '08:00 AM - 10:30 AM',
        estimatedMinutes: 150,
        completed: true,
        priority: 'high',
      },
      {
        id: 't-2',
        subject: 'Current Affairs',
        paper: 'GS-2',
        topic: 'The Hindu & Indian Express Editorial Mindmaps',
        timeSlot: '11:00 AM - 12:30 PM',
        estimatedMinutes: 90,
        completed: true,
        priority: 'high',
      },
      {
        id: 't-3',
        subject: 'Indian Economy',
        paper: 'GS-3',
        topic: 'Ramesh Singh: Monetary Policy & Inflation Targeting',
        timeSlot: '02:30 PM - 04:30 PM',
        estimatedMinutes: 120,
        completed: false,
        priority: 'medium',
      },
      {
        id: 't-4',
        subject: 'Prelims PYQs',
        paper: 'GS-1',
        topic: 'Solve 25 Topic-Wise MCQs on Modern Indian History',
        timeSlot: '05:00 PM - 06:15 PM',
        estimatedMinutes: 75,
        completed: false,
        priority: 'medium',
      },
    ];
  });

  const handleTaskToggle = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
    if (onToggleTask) onToggleTask(id);
  };

  const completedCount = tasks.filter((t) => t.completed).length;
  const progressPercent = Math.round((completedCount / (tasks.length || 1)) * 100);

  // Local Pomodoro Desk Clock State
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);
  const [isFocusActive, setIsFocusActive] = useState(false);
  const [ambientSound, setAmbientSound] = useState<'rain' | 'cafe' | 'forest'>('rain');

  useEffect(() => {
    let timer: any = null;
    if (isFocusActive && focusSeconds > 0) {
      timer = setInterval(() => {
        setFocusSeconds((prev) => prev - 1);
      }, 1000);
    } else if (focusSeconds === 0) {
      setIsFocusActive(false);
    }
    return () => clearInterval(timer);
  }, [isFocusActive, focusSeconds]);

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Modals & Shared State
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

  return (
    <div className="w-full flex flex-col gap-6 max-w-7xl mx-auto px-4 sm:px-6 py-4 select-text">
      {/* 1. WELCOME AMBIENT BAR WITH PIXAR SOFT CAPSULES */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-gradient-to-r from-amber-50/70 via-white to-blue-50/60 p-4 rounded-3xl border border-[#EBE7DF] shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),0_6px_20px_rgba(0,0,0,0.02)]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">☀️</span>
            <h1 className="text-lg sm:text-xl font-black text-slate-800 tracking-tight">
              Good day, {username}!
            </h1>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Your UPSC 2027 preparation operating system is ready. Keep going!
          </p>
        </div>

        {/* Squishy Status Pills */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Streak Flame Pill */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-bold shadow-[0_4px_12px_rgba(245,158,11,0.3),inset_0_1.5px_2px_rgba(255,255,255,0.4)]">
            <Flame className="w-4 h-4 fill-white" />
            <span>{profile?.currentStreakDays || 14} Days Streak</span>
          </div>

          {/* Prelims Countdown Pill */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 text-xs font-bold shadow-2xs">
            <Clock className="w-3.5 h-3.5 text-blue-500" />
            <span>184 Days to Prelims 2027</span>
          </div>

          {/* Daily Progress Pill */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold shadow-2xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>{progressPercent}% Today's Goal</span>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. LAYER 1: THE STUDY REALM (3-COLUMN PIXAR SOFT BUBBLE BENTO)            */}
      {/* ========================================================================= */}
      <section aria-label="Study Realm" className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* POD 1: TODAY'S MISSIONS (5 Cols) */}
        <div className="lg:col-span-4 rounded-3xl p-5 bg-white border-2 border-white shadow-[0_12px_28px_-6px_rgba(59,130,246,0.12),inset_0_2px_4px_rgba(255,255,255,0.95)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs shadow-2xs">
                  🎯
                </div>
                <h2 className="text-sm font-black text-slate-800 tracking-tight">
                  Today's Missions
                </h2>
              </div>

              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                {completedCount}/{tasks.length} Done
              </span>
            </div>

            {/* Checklist */}
            <div className="space-y-2 mt-2">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => handleTaskToggle(task.id)}
                  className={`group flex items-start gap-3 p-2.5 rounded-2xl border transition-all duration-200 cursor-pointer select-none active:scale-[0.99] ${
                    task.completed
                      ? 'bg-slate-50 border-slate-200 text-slate-400'
                      : 'bg-white border-slate-100 hover:border-blue-200 hover:shadow-xs text-slate-800'
                  }`}
                >
                  <button
                    type="button"
                    className="mt-0.5 shrink-0 transition-transform group-hover:scale-110"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-emerald-100" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-300 group-hover:text-blue-500" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-blue-50 text-blue-600 border border-blue-100">
                        {task.paper}
                      </span>
                      <span
                        className={`text-xs font-semibold truncate ${
                          task.completed ? 'line-through text-slate-400' : 'text-slate-800'
                        }`}
                      >
                        {task.topic}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
                      {task.timeSlot}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Add Button */}
          <button
            onClick={() => (onOpenPlan ? onOpenPlan() : setActiveModal('plan'))}
            className="w-full mt-3 py-2 px-3 rounded-full border border-dashed border-blue-200 bg-blue-50/50 hover:bg-blue-50 text-blue-600 text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Customize Today's Timetable</span>
          </button>
        </div>

        {/* POD 2: 3D PIXAR OWL MASCOT ("PROFESSOR HOOT") (4 Cols) */}
        <div className="lg:col-span-5">
          <PixarOwlMascot
            studentName={username}
            currentStreakDays={profile?.currentStreakDays || 14}
            isPomodoroActive={isFocusActive}
            onAskDoubt={() => onNavigate('ask-ai-tutor')}
            onOpenStudyPlan={() => onNavigate('study-plan')}
          />
        </div>

        {/* POD 3: FOCUS BUBBLE & POMODORO CLOCK (3 Cols) */}
        <div className="lg:col-span-3 rounded-3xl p-5 bg-gradient-to-br from-rose-50/70 via-white to-pink-50/40 border-2 border-white shadow-[0_12px_28px_-6px_rgba(244,63,94,0.12),inset_0_2px_4px_rgba(255,255,255,0.95)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-base">⏱️</span>
                <h2 className="text-sm font-black text-slate-800 tracking-tight">
                  Focus Realm
                </h2>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                25m Pomodoro
              </span>
            </div>

            {/* Squishy Clock Display */}
            <div className="my-3 py-3 rounded-2xl bg-white border border-rose-100 shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)] text-center">
              <span className="text-3xl font-black font-mono tracking-tight text-slate-800 tabular-nums">
                {formatClock(focusSeconds)}
              </span>
              <p className="text-[10px] font-semibold text-rose-500 uppercase tracking-wider mt-0.5">
                {isFocusActive ? 'Deep Study Session' : 'Ready to Focus'}
              </p>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2 justify-center">
              <button
                onClick={() => setIsFocusActive((prev) => !prev)}
                className={`flex-1 py-2 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer active:scale-95 ${
                  isFocusActive
                    ? 'bg-amber-500 text-white hover:bg-amber-600'
                    : 'bg-gradient-to-r from-rose-500 to-pink-500 text-white hover:from-rose-600 hover:to-pink-600'
                }`}
              >
                {isFocusActive ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Start Focus</span>
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  setIsFocusActive(false);
                  setFocusSeconds(25 * 60);
                }}
                className="w-8 h-8 rounded-full bg-white border border-rose-200 text-slate-400 hover:text-slate-700 flex items-center justify-center active:scale-95 transition-all cursor-pointer"
                title="Reset Clock"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Ambient Sound Selector */}
          <div className="mt-3 pt-2.5 border-t border-rose-100 flex items-center justify-between text-[11px] font-semibold text-slate-600">
            <span className="flex items-center gap-1 text-slate-500">
              <Headphones className="w-3 h-3 text-rose-500" />
              Ambiance:
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setAmbientSound('rain')}
                className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                  ambientSound === 'rain'
                    ? 'bg-rose-500 text-white font-bold'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                🌧️ Rain
              </button>
              <button
                onClick={() => setAmbientSound('cafe')}
                className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                  ambientSound === 'cafe'
                    ? 'bg-rose-500 text-white font-bold'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                ☕ Cafe
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. LAYER 2: LEARNING PLACE & PREP MODULES                                 */}
      {/* ========================================================================= */}
      <section aria-label="Learning Place Modules" className="space-y-4">
        {/* Section Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold shadow-2xs">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-800 tracking-tight">
                Learning Place & Courses
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Structured Prelims + Mains syllabus foundation
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigate('notutorr-courses')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-amber-400 text-xs font-bold text-slate-700 hover:text-amber-700 shadow-2xs transition-all active:scale-95 cursor-pointer"
          >
            <span>View All Courses</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Featured Continue Watching Banner */}
        <div className="group relative overflow-hidden rounded-3xl p-5 sm:p-6 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-[0_14px_30px_-6px_rgba(79,70,229,0.35),inset_0_2px_4px_rgba(255,255,255,0.4)] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative z-10 max-w-xl">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-bold backdrop-blur-xs mb-2">
              <Sparkles className="w-3 h-3 text-yellow-300" />
              Active Lecture in Progress
            </span>
            <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">
              Indian Polity: Lecture 14 — Writs & Article 32 Jurisprudence
            </h3>
            <p className="text-xs text-blue-100 mt-1">
              Habeas Corpus, Mandamus, Quo-Warranto, Certiorari & Prohibition comparative analysis with landmark Supreme Court judgments.
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigate('notutorr-courses', 'polity-lec-14')}
              className="px-5 py-2.5 rounded-full bg-white hover:bg-amber-50 text-blue-700 font-black text-xs shadow-md flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-blue-700" />
              <span>Resume Lecture (42m)</span>
            </button>
          </div>
        </div>

        {/* 3D Soft-Bubble Subject Cards Shelf */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Card 1: Polity */}
          <div
            onClick={() => onNavigate('notutorr-courses', 'polity')}
            className="group rounded-3xl p-4 bg-white border border-[#EBE7DF] shadow-[0_8px_20px_rgba(0,0,0,0.04),inset_0_2px_4px_rgba(255,255,255,0.9)] hover:scale-[1.02] hover:shadow-[0_14px_28px_rgba(59,130,246,0.15)] transition-all duration-200 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">🏛️</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                14/28 Lectures
              </span>
            </div>
            <h4 className="text-sm font-black text-slate-800 tracking-tight group-hover:text-blue-600 transition-colors">
              Indian Polity & Governance
            </h4>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">
              M. Laxmikanth + Constitutional Case Laws
            </p>
            {/* Progress Bar */}
            <div className="mt-3">
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full w-1/2" />
              </div>
              <span className="text-[10px] font-bold text-slate-400 mt-1 block text-right">
                50% Completed
              </span>
            </div>
          </div>

          {/* Card 2: Modern History */}
          <div
            onClick={() => onNavigate('notutorr-courses', 'history')}
            className="group rounded-3xl p-4 bg-white border border-[#EBE7DF] shadow-[0_8px_20px_rgba(0,0,0,0.04),inset_0_2px_4px_rgba(255,255,255,0.9)] hover:scale-[1.02] hover:shadow-[0_14px_28px_rgba(245,158,11,0.15)] transition-all duration-200 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">📜</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                9/22 Lectures
              </span>
            </div>
            <h4 className="text-sm font-black text-slate-800 tracking-tight group-hover:text-amber-600 transition-colors">
              Modern Indian History
            </h4>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">
              Spectrum Series & National Movement
            </p>
            <div className="mt-3">
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full w-[41%]" />
              </div>
              <span className="text-[10px] font-bold text-slate-400 mt-1 block text-right">
                41% Completed
              </span>
            </div>
          </div>

          {/* Card 3: Geography */}
          <div
            onClick={() => onNavigate('notutorr-courses', 'geography')}
            className="group rounded-3xl p-4 bg-white border border-[#EBE7DF] shadow-[0_8px_20px_rgba(0,0,0,0.04),inset_0_2px_4px_rgba(255,255,255,0.9)] hover:scale-[1.02] hover:shadow-[0_14px_28px_rgba(16,185,129,0.15)] transition-all duration-200 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">🌍</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                18/25 Lectures
              </span>
            </div>
            <h4 className="text-sm font-black text-slate-800 tracking-tight group-hover:text-emerald-600 transition-colors">
              Geography & Ecology
            </h4>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">
              Physical, Human & Mapping Essentials
            </p>
            <div className="mt-3">
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-400 to-teal-600 rounded-full w-[72%]" />
              </div>
              <span className="text-[10px] font-bold text-slate-400 mt-1 block text-right">
                72% Completed
              </span>
            </div>
          </div>

          {/* Card 4: Economy */}
          <div
            onClick={() => onNavigate('notutorr-courses', 'economy')}
            className="group rounded-3xl p-4 bg-white border border-[#EBE7DF] shadow-[0_8px_20px_rgba(0,0,0,0.04),inset_0_2px_4px_rgba(255,255,255,0.9)] hover:scale-[1.02] hover:shadow-[0_14px_28px_rgba(139,92,246,0.15)] transition-all duration-200 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">📈</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                4/19 Lectures
              </span>
            </div>
            <h4 className="text-sm font-black text-slate-800 tracking-tight group-hover:text-purple-600 transition-colors">
              Indian Economy & Budget
            </h4>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">
              Ramesh Singh + Economic Survey
            </p>
            <div className="mt-3">
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-purple-400 to-indigo-600 rounded-full w-[21%]" />
              </div>
              <span className="text-[10px] font-bold text-slate-400 mt-1 block text-right">
                21% Completed
              </span>
            </div>
          </div>

          {/* Card 5: Ethics GS-4 */}
          <div
            onClick={() => onNavigate('notutorr-courses', 'ethics')}
            className="group rounded-3xl p-4 bg-white border border-[#EBE7DF] shadow-[0_8px_20px_rgba(0,0,0,0.04),inset_0_2px_4px_rgba(255,255,255,0.9)] hover:scale-[1.02] hover:shadow-[0_14px_28px_rgba(236,72,153,0.15)] transition-all duration-200 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">⚖️</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-pink-50 text-pink-700 border border-pink-200">
                7/16 Lectures
              </span>
            </div>
            <h4 className="text-sm font-black text-slate-800 tracking-tight group-hover:text-pink-600 transition-colors">
              Ethics, Integrity & Aptitude
            </h4>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">
              Case Studies & Moral Philosophers
            </p>
            <div className="mt-3">
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-pink-400 to-rose-600 rounded-full w-[44%]" />
              </div>
              <span className="text-[10px] font-bold text-slate-400 mt-1 block text-right">
                44% Completed
              </span>
            </div>
          </div>

          {/* Card 6: CSAT */}
          <div
            onClick={() => onNavigate('notutorr-courses', 'csat')}
            className="group rounded-3xl p-4 bg-white border border-[#EBE7DF] shadow-[0_8px_20px_rgba(0,0,0,0.04),inset_0_2px_4px_rgba(255,255,255,0.9)] hover:scale-[1.02] hover:shadow-[0_14px_28px_rgba(14,165,233,0.15)] transition-all duration-200 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">🔢</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
                12/20 Lectures
              </span>
            </div>
            <h4 className="text-sm font-black text-slate-800 tracking-tight group-hover:text-cyan-600 transition-colors">
              CSAT Quantitative & Reasoning
            </h4>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">
              Speed Techniques & Reading Comprehension
            </p>
            <div className="mt-3">
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyan-400 to-sky-600 rounded-full w-[60%]" />
              </div>
              <span className="text-[10px] font-bold text-slate-400 mt-1 block text-right">
                60% Completed
              </span>
            </div>
          </div>
        </div>

        {/* Quick Action Smart Pills for Habits, Skills, Journal */}
        <div className="pt-2 flex items-center justify-center gap-3 flex-wrap">
          <button
            onClick={() => (onOpenHabits ? onOpenHabits() : setActiveModal('habits'))}
            className="px-4 py-2 rounded-full bg-white border border-slate-200 hover:border-emerald-400 text-xs font-bold text-slate-700 hover:text-emerald-700 flex items-center gap-2 shadow-2xs transition-all active:scale-95 cursor-pointer"
          >
            <Repeat className="w-3.5 h-3.5 text-emerald-600" />
            <span>Habits Tracker</span>
          </button>

          <button
            onClick={() => (onOpenSkills ? onOpenSkills() : setActiveModal('skills'))}
            className="px-4 py-2 rounded-full bg-white border border-slate-200 hover:border-amber-400 text-xs font-bold text-slate-700 hover:text-amber-700 flex items-center gap-2 shadow-2xs transition-all active:scale-95 cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
            <span>Skills Manager</span>
          </button>

          <button
            onClick={() => (onOpenJournal ? onOpenJournal() : setActiveModal('journal'))}
            className="px-4 py-2 rounded-full bg-white border border-slate-200 hover:border-indigo-400 text-xs font-bold text-slate-700 hover:text-indigo-700 flex items-center gap-2 shadow-2xs transition-all active:scale-95 cursor-pointer"
          >
            <BookMarked className="w-3.5 h-3.5 text-indigo-600" />
            <span>Private Journal</span>
          </button>
        </div>
      </section>

      {/* MODALS */}
      {activeModal === 'habits' && (
        <HabitsTrackerModal
          isOpen={true}
          onClose={() => setActiveModal(null)}
          habits={habits}
          onToggleHabit={(id) => {
            setHabits((prev) =>
              prev.map((h) =>
                h.id === id ? { ...h, completedToday: !h.completedToday } : h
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
          tasks={tasks}
          onToggleTask={handleTaskToggle}
          onNavigateToStudyPlan={() => {
            setActiveModal(null);
            onNavigate('study-plan');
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
