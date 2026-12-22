import React from 'react';
import { NavigationModuleId } from '../../types';
import learningSpaceBanner from '../../assets/images/learning_space_banner_1794028161134.jpg';
import myNotesBanner from '../../assets/images/my_notes_banner_1794025775704.jpg';
import studyPlanBanner from '../../assets/images/study_plan_banner.jpg';
import notutorrAiBanner from '../../assets/images/notutorr_ai_banner.jpg';
import officersBannerDome from '../../assets/images/officers_banner_dome.jpg';
import officersPromoPeak from '../../assets/images/officers_promo_peak.jpg';
import upscHomeBanner from '../../assets/images/upsc_home_banner_1793868188549.jpg';
import homeBanner from '../../assets/images/home_banner_1920x800_1794203720293.jpg';

interface HeroMeta {
  badge: string;
  title: string;
  subtitle: string;
  image: string;
  tint: string;
  badgeBg: string;
}

const MODULE_HERO_MAP: Partial<Record<NavigationModuleId, HeroMeta>> = {
  'notutorr-courses': {
    badge: 'LEARNING SPACE',
    title: 'Structured UPSC Subjects',
    subtitle: '19 subjects with topic notes, revision sheets & lectures',
    image: learningSpaceBanner,
    tint: 'from-[#EFF6FF] via-[#E0ECFF] to-[#DBEAFE]',
    badgeBg: 'bg-[#2563EB]',
  },
  'practice-assessment': {
    badge: 'PRELIMS PRACTICE',
    title: 'Daily MCQs & Timed Drills',
    subtitle: 'Sharpen accuracy with instant explanations & analytics',
    image: upscHomeBanner,
    tint: 'from-[#FDF2F8] via-[#FCE7F3] to-[#FBCFE8]',
    badgeBg: 'bg-[#C026D3]',
  },
  'current-affairs': {
    badge: 'DAILY NEWS',
    title: 'Editorial & News Analysis',
    subtitle: 'GS-tagged Hindu & Indian Express insights for Prelims & Mains',
    image: homeBanner,
    tint: 'from-[#FEF2F2] via-[#FEE2E2] to-[#FECACA]',
    badgeBg: 'bg-[#BE123C]',
  },
  pyqs: {
    badge: 'PYQs BANK',
    title: 'Previous Year Questions',
    subtitle: 'Topic-wise solved UPSC papers with trend breakdowns',
    image: upscHomeBanner,
    tint: 'from-[#F0FDF4] via-[#DCFCE7] to-[#BBF7D0]',
    badgeBg: 'bg-[#16A34A]',
  },
  'test-series': {
    badge: 'EXAM SIMULATOR',
    title: 'All-India Test Series',
    subtitle: 'Real Prelims negative marking & Mains AI evaluation',
    image: officersPromoPeak,
    tint: 'from-[#FFFBEB] via-[#FEF3C7] to-[#FDE68A]',
    badgeBg: 'bg-[#D97706]',
  },
  notebook: {
    badge: 'SMART NOTES',
    title: 'My Notutorr Notebook',
    subtitle: 'Organize subject binders, PDFs & revision flashcards',
    image: myNotesBanner,
    tint: 'from-[#F0F9FF] via-[#E0F2FE] to-[#BAE6FD]',
    badgeBg: 'bg-[#0284C7]',
  },
  'study-plan': {
    badge: 'ROADMAP',
    title: 'Daily Study Plan',
    subtitle: 'Stay consistent with daily targets & syllabus milestones',
    image: studyPlanBanner,
    tint: 'from-[#F5F3FF] via-[#EDE9FE] to-[#DDD6FE]',
    badgeBg: 'bg-[#7C3AED]',
  },
  'upsc-downloads': {
    badge: 'DIGITAL LIBRARY',
    title: 'NCERTs & Standard PDFs',
    subtitle: 'Curated UPSC books, toppers copies & reference packs',
    image: homeBanner,
    tint: 'from-[#FFF7ED] via-[#FFEDD5] to-[#FED7AA]',
    badgeBg: 'bg-[#EA580C]',
  },
  'ask-ai-tutor': {
    badge: 'NOTUTORR MENTOR',
    title: 'Notutorr Mentor',
    subtitle: 'Your UPSC Preparation Assistant — instant concept clarity & exam guidance',
    image: notutorrAiBanner,
    tint: 'from-[#EEF2FF] via-[#E0E7FF] to-[#C7D2FE]',
    badgeBg: 'bg-[#4F46E5]',
  },
  'group-discussions': {
    badge: "OFFICERS' SPACE",
    title: 'Aspirant Community',
    subtitle: 'Peer discussions, strategy threads & daily answer sharing',
    image: officersBannerDome,
    tint: 'from-[#FAF1E2] via-[#F7E8D0] to-[#EFE0C7]',
    badgeBg: 'bg-[#6B3E26]',
  },
  habits: {
    badge: 'CONSISTENCY',
    title: 'Daily Habit Tracker',
    subtitle: 'Build unbreakable UPSC study streaks every day',
    image: studyPlanBanner,
    tint: 'from-[#F0FDF4] via-[#DCFCE7] to-[#BBF7D0]',
    badgeBg: 'bg-[#15803D]',
  },
  skills: {
    badge: 'GROWTH',
    title: 'Skill Matrix',
    subtitle: 'Track answer writing, CSAT speed & reading mastery',
    image: learningSpaceBanner,
    tint: 'from-[#F0F9FF] via-[#E0F2FE] to-[#BAE6FD]',
    badgeBg: 'bg-[#0369A1]',
  },
  journal: {
    badge: 'REFLECTION',
    title: 'Private Study Journal',
    subtitle: 'Daily reflections, mistake logs & mindset notes',
    image: myNotesBanner,
    tint: 'from-[#FDF2F8] via-[#FCE7F3] to-[#FBCFE8]',
    badgeBg: 'bg-[#DB2777]',
  },
};

export const MobileModuleHero: React.FC<{ moduleId: NavigationModuleId }> = ({ moduleId }) => {
  const meta = MODULE_HERO_MAP[moduleId];
  if (!meta) return null;

  return (
    <div className="px-3.5 pt-3 pb-1">
      <div
        className={`relative overflow-hidden rounded-[20px] border border-[#E2E8F0] bg-gradient-to-r ${meta.tint} px-4 py-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.05)]`}
      >
        <img
          src={meta.image}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 h-full w-36 object-cover opacity-55 [mask-image:linear-gradient(to_left,black_55%,transparent_100%)]"
        />
        <div className="relative z-10 max-w-[72%]">
          <span
            className={`mobile-keep-white inline-flex items-center rounded-full px-2.5 py-0.5 text-[9.5px] font-extrabold tracking-wider text-white ${meta.badgeBg}`}
          >
            {meta.badge}
          </span>
          <h2 className="sprint-heading mt-1.5 text-[17px] font-extrabold text-[#0F172A] leading-tight">
            {meta.title}
          </h2>
          <p className="mt-0.5 text-[11.5px] font-medium text-[#334155] leading-snug line-clamp-2">
            {meta.subtitle}
          </p>
        </div>
      </div>
    </div>
  );
};
