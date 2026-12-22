import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { OsDownloadButton } from '../components/OsDownloadButton';
import {
  Briefcase,
  GraduationCap,
  Compass,
  BookMarked,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const ForAspirantsPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  const cohorts = [
    {
      id: 'working-professionals',
      icon: <Briefcase className="w-6 h-6 text-[#1677F8]" />,
      tint: 'bg-blue-50 border-blue-200',
      title: 'Working Professionals',
      subtitle: 'Maximizing focused 2–3 hour study sprints before and after office hours.',
      painPoint:
        'Only 3 to 4 hours of daily study time. Cannot afford to waste 45 minutes searching through disorganized Telegram channels or chaotic video feeds.',
      solution:
        'Notutorr gives you an instant offline study space. Open your laptop at 6:00 AM or late evening—your editorial digests, categorized PYQs, and revision binders load in under a second with zero lag.',
      benefits: [
        'Time-boxed Pomodoro focus timer with distraction blocking',
        'Concise daily current affairs digests mapped to GS papers',
        'Compact micro-topic revision cards for high-yield recall',
      ],
    },
    {
      id: 'full-time',
      icon: <GraduationCap className="w-6 h-6 text-[#007F88]" />,
      tint: 'bg-teal-50 border-teal-200',
      title: 'Full-Time Residential Scholars',
      subtitle: 'Intensive 8–12 hour daily preparation in coaching hubs or home study rooms.',
      painPoint:
        'Overwhelmed by multiple institute booklets, contradictory answer keys, and the fatigue of keeping 4 General Studies papers in active memory.',
      solution:
        'Consolidate your entire civil services lifecycle into structured syllabus binders. Cross-link PYQ trends with your lecture notes and sharpen your arguments inside Officers Space debate chambers.',
      benefits: [
        'Full 15-year past question bank with multilingual answer keys',
        'Mains answer blueprint generator with constitutional citations',
        'Peer debate chambers for articulate essay and interview preparation',
      ],
    },
    {
      id: 'beginners',
      icon: <Compass className="w-6 h-6 text-[#E87722]" />,
      tint: 'bg-amber-50 border-amber-200',
      title: 'College Beginners & 1st-Attempt Aspirants',
      subtitle: 'Building a rock-solid foundation while completing university.',
      painPoint:
        'Intimidated by the vastness of the UPSC CSE syllabus. Unsure where foundational NCERTs end and standard reference texts begin.',
      solution:
        'Our 19 Subject Classrooms lay out an unmistakable visual roadmap from basic NCERT principles to advanced texts. Professor Hoot explains constitutional doctrines in plain language.',
      benefits: [
        'Visual syllabus completion heatmap with exam countdown',
        'Standard reference books and study material reading trackers',
        'Gentle diagnostic quizzes to build early test-taking confidence',
      ],
    },
    {
      id: 'optionals',
      icon: <BookMarked className="w-6 h-6 text-[#6D28D9]" />,
      tint: 'bg-violet-50 border-violet-200',
      title: 'Optional Subject Specialists',
      subtitle: 'Mastering the decisive 500-mark Optional Paper I & II.',
      painPoint:
        'Generic study apps only cater to General Studies, neglecting the scholarly depth required for Optional Papers I and II.',
      solution:
        'Dedicated optional subject binders supporting Geography, Sociology, PSIR, Anthropology, Public Administration, and History with thinker quotes and case-study blocks.',
      benefits: [
        'Block layouts tailored for scholar quotes and empirical case studies',
        '15-year optional PYQ classification with structured keys',
        'Offline binder export to print-ready revision PDFs',
      ],
    },
  ];

  return (
    <div className="min-h-screen notutorr-site">
      <WebsiteNavbar currentPath="/for-aspirants" onNavigate={onNavigate} />

      <section className="pt-16 pb-20 bg-[#FCFBF8] border-b border-[#ECEAE3] aura-ivory-sky">
        <div className="max-w-5xl mx-auto px-6 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E7E5DF] text-xs font-mono-code font-bold text-[#1677F8]">
            <span>ASPIRANT COHORTS</span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-6xl font-semibold text-[#0B1728] tracking-tight leading-[1.08]">
            Built for every stage of the{' '}
            <span className="text-grad-sovereign">civil services journey.</span>
          </h1>
          <p className="text-base sm:text-xl text-[#526072] max-w-3xl mx-auto leading-relaxed">
            Whether you study 3 hours around a full-time job or 10 hours a day full-time, Notutorr adapts to your preparation rhythm.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => onNavigate('/app')}
              className="nt-btn-teal px-7 py-3.5 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Launch Study Space</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <OsDownloadButton size="lg" variant="outline" onNavigate={onNavigate} />
          </div>
        </div>
      </section>

      <section className="py-20 max-w-7xl mx-auto px-6 space-y-10">
        {cohorts.map((c) => (
          <div
            key={c.id}
            id={c.id}
            className="nt-card p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center scroll-mt-24"
          >
            <div className="lg:col-span-5 space-y-4">
              <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${c.tint}`}>
                {c.icon}
              </div>
              <div>
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1728]">
                  {c.title}
                </h2>
                <p className="text-xs sm:text-sm font-bold text-[#007F88] mt-1">{c.subtitle}</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#F5F3EE] border border-[#E7E5DF]">
                <div className="text-[11px] font-mono-code font-bold uppercase tracking-wider text-[#E87722] mb-1">
                  Common Bottleneck
                </div>
                <p className="text-xs sm:text-sm text-[#526072] leading-relaxed">{c.painPoint}</p>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div>
                <div className="text-xs font-mono-code font-bold uppercase tracking-wider text-[#007F88] mb-2">
                  The Notutorr Solution
                </div>
                <p className="text-sm sm:text-base text-[#0B1728] leading-relaxed">{c.solution}</p>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-[#ECEAE3]">
                {c.benefits.map((b, bIdx) => (
                  <div
                    key={bIdx}
                    className="flex items-center gap-2.5 text-xs sm:text-sm text-[#334155]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#007F88] shrink-0" />
                    <span>{b}</span>
                  </div>
                ))}
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('/app')}
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#1677F8] hover:underline cursor-pointer"
                >
                  <span>Start your tailored study plan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
