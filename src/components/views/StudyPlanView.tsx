import React, { useState, useEffect } from 'react';
import { TodayTask } from '../../types';
import { studyPlanStorage } from '../../services/studyPlanStorage';
import { Upsc2027StudyDashboard } from '../studyPlan/Upsc2027StudyDashboard';
import { TabTenMonthsPlan } from '../studyPlan/TabTenMonthsPlan';
import { TabPersonalizedPlan } from '../studyPlan/TabPersonalizedPlan';
import { TabPyqAnalysis } from '../studyPlan/TabPyqAnalysis';
import { TabTimetable } from '../studyPlan/TabTimetable';
import { TabResourceBooklist } from '../studyPlan/TabResourceBooklist';
import {
  GraduationCap,
  Compass,
  Sliders,
  BarChart3,
  Clock,
  BookOpen,
} from 'lucide-react';

export type StudyPlanCardId =
  | 'about-upsc'
  | 'ten-months-plan'
  | 'personal-plan'
  | 'pyq-analysis'
  | 'my-timetable'
  | 'resource-booklist';

interface StudyPlanViewProps {
  tasks?: TodayTask[];
  onToggleTask?: (taskId: string) => void;
  onAddTask?: (task: Omit<TodayTask, 'id' | 'completed'>) => void;
  onOpenPomodoro?: () => void;
}

export const StudyPlanView: React.FC<StudyPlanViewProps> = ({
  onOpenPomodoro = () => {},
}) => {
  const [activeCard, setActiveCard] = useState<StudyPlanCardId>('about-upsc');
  const [completedTopicIds, setCompletedTopicIds] = useState<string[]>([]);
  const [, setBacklogsCount] = useState<number>(0);

  useEffect(() => {
    setCompletedTopicIds(studyPlanStorage.getCompletedTopicIds());
    setBacklogsCount(studyPlanStorage.getBacklogs().filter((b) => !b.resolved).length);
  }, []);

  const handleToggleRoadmapTopic = (topicId: string) => {
    const isCompleted = completedTopicIds.includes(topicId);
    const updated = studyPlanStorage.setTopicCompleted(topicId, !isCompleted);
    setCompletedTopicIds(updated);
  };

  const handleNavigateToTab = (
    tabId: StudyPlanCardId
  ) => {
    setActiveCard(tabId);
    // Smooth scroll to top of workspace content
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  // Five primary navigation cards preserved exactly as specified
  const navigationCards = [
    {
      id: 'about-upsc' as StudyPlanCardId,
      title: 'About UPSC CSE Exam',
      icon: GraduationCap,
    },
    {
      id: 'ten-months-plan' as StudyPlanCardId,
      title: 'Notutorr 10 Months Plan',
      icon: Compass,
    },
    {
      id: 'personal-plan' as StudyPlanCardId,
      title: 'My Personal Plan',
      icon: Sliders,
    },
    {
      id: 'pyq-analysis' as StudyPlanCardId,
      title: '10 Years CSE Prelims & Mains Analysis',
      icon: BarChart3,
    },
    {
      id: 'my-timetable' as StudyPlanCardId,
      title: 'My Timetable',
      icon: Clock,
    },
  ];

  return (
    <div className="w-full space-y-6 pb-20 select-text animate-in fade-in duration-200">
      {/* ============================================================== */}
      {/* 1. LARGE HORIZONTAL BANNER IMAGE AT THE TOP                   */}
      {/* ============================================================== */}
      <div className="w-full h-44 sm:h-52 md:h-60 lg:h-64 rounded-[24px] overflow-hidden border border-[#E8EBF0] shadow-[0_4px_24px_rgba(37,122,243,0.06)] relative bg-slate-900 group">
        <img
          src="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1920&q=80"
          alt="UPSC CSE Study Plan Banner"
          className="w-full h-full object-cover object-center brightness-[0.92] contrast-[1.05]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
        <div className="absolute bottom-4 left-5 sm:bottom-6 sm:left-7 text-white">
          <span className="text-[11px] font-semibold tracking-widest uppercase text-white/80">
            UPSC CIVIL SERVICES EXAMINATION
          </span>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-white drop-shadow-sm mt-0.5">
            Academic Preparation &amp; Strategy Workspace
          </h2>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. CENTRALLY ALIGNED STUDY PLAN TITLE IN BORDERED CONTAINER   */}
      {/* ============================================================== */}
      <div className="w-full bg-white rounded-[20px] border border-[#E8EBF0] py-3.5 sm:py-4 px-6 text-center shadow-[0_2px_12px_rgba(37,122,243,0.03)]">
        <h1 className="text-sm sm:text-base md:text-lg font-bold tracking-widest text-[#191919] uppercase">
          STUDY PLAN
        </h1>
      </div>

      {/* ============================================================== */}
      {/* 3. FIVE EQUALLY SIZED NAVIGATION CARDS IN ONE HORIZONTAL ROW   */}
      {/* ============================================================== */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-3.5">
        {navigationCards.map((card) => {
          const Icon = card.icon;
          const isActive = activeCard === card.id;

          return (
            <button
              key={card.id}
              onClick={() => setActiveCard(card.id)}
              className={`w-full min-h-[96px] sm:min-h-[104px] p-3.5 sm:p-4 rounded-[22px] border transition-all duration-150 flex flex-col items-center justify-center text-center gap-2 cursor-pointer shadow-[0_2px_10px_rgba(37,122,243,0.03)] hover:shadow-[0_6px_20px_rgba(37,122,243,0.08)] active:scale-[0.98] ${
                isActive
                  ? 'bg-[#257AF3] text-white border-[#257AF3] shadow-[0_4px_16px_rgba(37,122,243,0.28)]'
                  : 'bg-white text-[#858A91] hover:text-[#191919] border-[#E8EBF0] hover:border-[#257AF3]/30 hover:bg-[#FAFCFF]'
              }`}
            >
              <div
                className={`w-8.5 h-8.5 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  isActive ? 'bg-white/20 text-white' : 'bg-[#E7EFFC] text-[#257AF3]'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>

              <span className={`text-xs sm:text-[13px] font-bold leading-snug line-clamp-2 ${isActive ? 'text-white' : 'text-[#191919]'}`}>
                {card.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* ============================================================== */}
      {/* 4. DASHBOARD / CONTENT WORKSPACE IMMEDIATELY BELOW CARDS       */}
      {/* ============================================================== */}
      <div className="w-full">
        {/* Default View: UPSC CSE 2027 STUDY PLAN DASHBOARD */}
        {activeCard === 'about-upsc' && (
          <Upsc2027StudyDashboard
            onNavigateToTab={handleNavigateToTab}
            onOpenPomodoro={onOpenPomodoro}
          />
        )}

        {/* Notutorr 10 Months Plan */}
        {activeCard === 'ten-months-plan' && (
          <div className="bg-white rounded-[24px] border border-[#E8EBF0] p-6 sm:p-8 shadow-[0_4px_24px_rgba(37,122,243,0.04)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F0F1F4] pb-4 mb-6">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#191919]">
                  Notutorr 10 Months Comprehensive Preparation Roadmap
                </h3>
                <p className="text-xs text-[#858A91]">
                  Month-by-month syllabus coverage, weekly revision targets, and integrated Prelims + Mains milestones.
                </p>
              </div>
              <button
                onClick={() => setActiveCard('about-upsc')}
                className="text-xs font-bold text-[#257AF3] bg-[#E7EFFC] hover:bg-[#D7E5FA] px-3.5 py-1.5 rounded-xl transition-all self-start sm:self-auto cursor-pointer"
              >
                ← Back to Overview
              </button>
            </div>
            <TabTenMonthsPlan
              completedTopicIds={completedTopicIds}
              onToggleTopic={handleToggleRoadmapTopic}
              onOpenPomodoro={onOpenPomodoro}
            />
          </div>
        )}

        {/* My Personal Plan */}
        {activeCard === 'personal-plan' && (
          <div className="bg-white rounded-[24px] border border-[#E8EBF0] p-6 sm:p-8 shadow-[0_4px_24px_rgba(37,122,243,0.04)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F0F1F4] pb-4 mb-6">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#191919]">
                  My Personal Study Plan &amp; Backlog Manager
                </h3>
                <p className="text-xs text-[#858A91]">
                  Tailor your daily study hours, target attempt year, optional subject, and backlog catch-up sessions.
                </p>
              </div>
              <button
                onClick={() => setActiveCard('about-upsc')}
                className="text-xs font-bold text-[#257AF3] bg-[#E7EFFC] hover:bg-[#D7E5FA] px-3.5 py-1.5 rounded-xl transition-all self-start sm:self-auto cursor-pointer"
              >
                ← Back to Overview
              </button>
            </div>
            <TabPersonalizedPlan
              onBacklogCountChange={(count) => setBacklogsCount(count)}
            />
          </div>
        )}

        {/* 10 Years CSE Prelims & Mains Analysis */}
        {activeCard === 'pyq-analysis' && (
          <div className="bg-white rounded-[24px] border border-[#E8EBF0] p-6 sm:p-8 shadow-[0_4px_24px_rgba(37,122,243,0.04)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F0F1F4] pb-4 mb-6">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#191919]">
                  10 Years CSE Prelims &amp; Mains Question Analysis (2015–2024)
                </h3>
                <p className="text-xs text-[#858A91]">
                  Topic-wise weightage trends, directive word guide, and high-frequency theme decoder.
                </p>
              </div>
              <button
                onClick={() => setActiveCard('about-upsc')}
                className="text-xs font-bold text-[#257AF3] bg-[#E7EFFC] hover:bg-[#D7E5FA] px-3.5 py-1.5 rounded-xl transition-all self-start sm:self-auto cursor-pointer"
              >
                ← Back to Overview
              </button>
            </div>
            <TabPyqAnalysis />
          </div>
        )}

        {/* My Timetable */}
        {activeCard === 'my-timetable' && (
          <div className="bg-white rounded-[24px] border border-[#E8EBF0] p-6 sm:p-8 shadow-[0_4px_24px_rgba(37,122,243,0.04)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F0F1F4] pb-4 mb-6">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#191919]">
                  My Daily Timetable &amp; Focus Sessions
                </h3>
                <p className="text-xs text-[#858A91]">
                  Structured morning, afternoon, and evening preparation blocks with built-in Pomodoro deep work timers.
                </p>
              </div>
              <button
                onClick={() => setActiveCard('about-upsc')}
                className="text-xs font-bold text-[#257AF3] bg-[#E7EFFC] hover:bg-[#D7E5FA] px-3.5 py-1.5 rounded-xl transition-all self-start sm:self-auto cursor-pointer"
              >
                ← Back to Overview
              </button>
            </div>
            <TabTimetable onOpenPomodoro={onOpenPomodoro} />
          </div>
        )}

        {/* Resource & Booklist */}
        {activeCard === 'resource-booklist' && (
          <div className="bg-white rounded-[24px] border border-[#E8EBF0] p-6 sm:p-8 shadow-[0_4px_24px_rgba(37,122,243,0.04)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F0F1F4] pb-4 mb-6">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#191919]">
                  UPSC Standard Resource &amp; Booklist Tracker
                </h3>
                <p className="text-xs text-[#858A91]">
                  Authoritative reference books, Bare Acts, and official government reports mapped to UPSC papers.
                </p>
              </div>
              <button
                onClick={() => setActiveCard('about-upsc')}
                className="text-xs font-bold text-[#257AF3] bg-[#E7EFFC] hover:bg-[#D7E5FA] px-3.5 py-1.5 rounded-xl transition-all self-start sm:self-auto cursor-pointer"
              >
                ← Back to Overview
              </button>
            </div>
            <TabResourceBooklist />
          </div>
        )}
      </div>
    </div>
  );
};
