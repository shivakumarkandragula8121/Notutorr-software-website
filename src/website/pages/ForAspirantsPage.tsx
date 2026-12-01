import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { OsDownloadButton } from '../components/OsDownloadButton';
import { Briefcase, GraduationCap, Compass, BookMarked, CheckCircle2, ArrowRight } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const ForAspirantsPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  const cohorts = [
    {
      icon: <Briefcase className="w-6 h-6 text-[#38BDF8]" />,
      title: 'Working Professionals',
      subtitle: 'Maximizing limited study windows before and after work hours.',
      painPoint: 'Only 3 to 4 hours of daily study time. Cannot afford to waste 45 minutes searching through disoriented Telegram channels or chaotic YouTube feeds.',
      solution: 'Notutorr gives you an instant offline study space. Launch your laptop during your morning commute or night hours; your daily editorial summaries, categorized PYQs, and revision binders are right there with zero load lag.',
      benefits: [
        'Time-boxed Pomodoro focus timer with distraction blocking',
        'Concise daily current affairs digests ready at 6:00 AM',
        'Compact micro-topic revision cards for high-yield recall',
      ],
    },
    {
      icon: <GraduationCap className="w-6 h-6 text-[#008C95]" />,
      title: 'Full-Time Residential Scholars',
      subtitle: 'Intensive 10-12 hour daily preparation in coaching hubs.',
      painPoint: 'Overwhelmed by multiple institute booklets, contradictory answer keys, and the mental fatigue of keeping 4 General Studies papers in active memory.',
      solution: 'Consolidate your entire civil services lifecycle into structured Notutorr binders. Cross-link PYQ trends with your lecture notes and test your analytical arguments in the Officers Space debate chambers.',
      benefits: [
        'Full 15-year past question bank with bilingual answer keys',
        'Mains answer blueprint generator with constitutional citations',
        'Peer debate chambers for articulate essay and interview preparation',
      ],
    },
    {
      icon: <Compass className="w-6 h-6 text-[#1677F8]" />,
      title: 'College Beginners & 1st-Attempt Aspirants',
      subtitle: 'Building a rock-solid foundation while in university.',
      painPoint: 'Intimidated by the vastness of the UPSC CSE syllabus. Unsure where foundational NCERTs end and standard reference texts begin.',
      solution: 'Our 19 Subject Classrooms lay out an unmistakable visual roadmap from basic NCERT principles to advanced monographs. The 24/7 AI Professor explains complex constitutional doctrine in plain terms.',
      benefits: [
        'Visual syllabus completion heatmap with exam countdown',
        'Standard reference books and study material reading trackers',
        'Gentle diagnostic quizzes to build initial test-taking confidence',
      ],
    },
    {
      icon: <BookMarked className="w-6 h-6 text-[#F59E0B]" />,
      title: 'Optional Subject Specialists',
      subtitle: 'Mastering the 500-mark game-changer paper.',
      painPoint: 'Generic study apps only cater to General Studies, completely ignoring the rigorous depth required for Optional Paper 1 and 2.',
      solution: 'Dedicated optional subject binders supporting Geography, Sociology, PSIR, Anthropology, Public Administration, and History with specialized diagram and case study blocks.',
      benefits: [
        'Block layouts tailored for scholar quotes and sociological case studies',
        '10-year optional PYQ classification with model answers',
        'Offline binder export to high-resolution revision PDFs',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#101319] text-[#F4F7FC]">
      <WebsiteNavbar onNavigate={onNavigate} />

      <section className="pt-36 pb-20 bg-gradient-to-b from-[#141B26] to-[#101319] border-b border-[#1F2C3F]">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1677F8]/10 border border-[#1677F8]/30 text-[#38BDF8] text-xs font-semibold tracking-wider uppercase mb-6">
            Aspirant Cohorts
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold font-figtree tracking-tight leading-tight mb-6">
            Developed for every stage of the civil services journey.
          </h1>
          <p className="text-lg md:text-xl text-[#A6B1C2] max-w-3xl mx-auto leading-relaxed mb-8">
            Whether you have 4 hours a day or 12, Notutorr adapts to your preparation rhythm and provides an oasis of quiet, structured discipline.
          </p>
          <OsDownloadButton size="lg" className="mx-auto" />
        </div>
      </section>

      {/* Cohort Cards */}
      <section className="py-24 max-w-7xl mx-auto px-6 space-y-16">
        {cohorts.map((c, idx) => (
          <div
            key={idx}
            className="p-8 md:p-12 rounded-2xl bg-[#141B26] border border-[#1F2C3F] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-5">
              <div className="w-12 h-12 rounded-xl bg-[#101319] border border-[#1F2C3F] flex items-center justify-center mb-4">
                {c.icon}
              </div>
              <h2 className="text-2xl md:text-3xl font-bold font-figtree text-[#F4F7FC] mb-2">
                {c.title}
              </h2>
              <p className="text-xs md:text-sm font-medium text-[#38BDF8] mb-4">
                {c.subtitle}
              </p>
              <div className="p-4 rounded-xl bg-[#080C13] border border-[#1F2C3F] mb-6">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#F59E0B] mb-1">
                  Common Challenge
                </div>
                <p className="text-xs text-[#A6B1C2] leading-relaxed">
                  {c.painPoint}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#008C95] mb-2">
                  The Notutorr Solution
                </div>
                <p className="text-sm md:text-base text-[#F4F7FC] leading-relaxed">
                  {c.solution}
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-[#1F2C3F]">
                {c.benefits.map((b, bIdx) => (
                  <div key={bIdx} className="flex items-center gap-2.5 text-xs md:text-sm text-[#CBD5E1]">
                    <CheckCircle2 className="w-4 h-4 text-[#008C95] shrink-0" />
                    <span>{b}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <button
                  onClick={() => onNavigate ? onNavigate('/download') : (window.location.href = '/download')}
                  className="inline-flex items-center gap-2 text-xs md:text-sm font-semibold text-[#1677F8] hover:text-[#3294FF]"
                >
                  Download software tailored for your preparation
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* CTA Band */}
      <section className="py-20 bg-[#080C13] border-t border-[#1F2C3F] text-center">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold font-figtree text-[#F4F7FC] mb-4">
            Join thousands of serious civil services scholars.
          </h2>
          <p className="text-sm text-[#A6B1C2] mb-8">
            Experience the peace of a dedicated desktop study space.
          </p>
          <OsDownloadButton size="lg" className="mx-auto" />
        </div>
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
