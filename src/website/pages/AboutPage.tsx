import { getAssetUrl } from '../utils/assetUrl';
import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { OsDownloadButton } from '../components/OsDownloadButton';
import { BookOpen, GraduationCap, Code2, Users, ArrowRight } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const AboutPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  return (
    <div className="min-h-screen notutorr-site">
      <WebsiteNavbar currentPath="/about" onNavigate={onNavigate} />

      <section className="pt-16 pb-20 bg-[#FCFBF8] border-b border-[#ECEAE3] aura-ivory-sky">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E7E5DF] text-xs font-mono-code font-bold text-[#1677F8]">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>ABOUT NOTUTORR</span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-6xl font-semibold text-[#0B1728] tracking-tight leading-[1.08]">
            A calmer, sharper way to prepare for the{' '}
            <span className="text-grad-sovereign">civil services.</span>
          </h1>
          <p className="text-base sm:text-xl text-[#526072] leading-relaxed">
            An intelligent learning ecosystem uniting structured classrooms, purposeful PYQ practice, AI mentorship, and offline-first note discipline.
          </p>
        </div>
      </section>

      <section className="py-20 max-w-5xl mx-auto px-6 space-y-16">
        <div className="nt-card p-8 sm:p-12 flex flex-col md:flex-row items-center gap-10">
          <div className="w-40 h-40 shrink-0 rounded-3xl bg-[#FCFBF8] border border-[#E7E5DF] p-3 flex items-center justify-center shadow-sm">
            <img
              src={getAssetUrl('/assets/website/opt/professor-hoot-hero.webp')}
              alt="Notutorr Owl Scholar"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-contain rounded-2xl"
            />
          </div>
          <div className="space-y-3">
            <div className="text-xs font-mono-code font-bold uppercase tracking-wider text-[#007F88]">
              The Symbol of the Owl Scholar
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1728]">
              Wisdom in learning. Discipline in preparation. Purpose in leadership.
            </h2>
            <p className="text-sm sm:text-base text-[#526072] leading-relaxed">
              Inspired by the owl—a timeless emblem of clarity, patience, and deep observation—Notutorr encourages aspirants to study thoughtfully, synthesize critically, and build lasting administrative judgment.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: <BookOpen className="w-5 h-5 text-[#1677F8]" />,
              title: '01. Pedagogical Excellence',
              desc: 'Every workspace is anchored to the UPSC syllabus, NCERT foundations, 15-year PYQs, and integrated Prelims–Mains mastery.',
            },
            {
              icon: <Code2 className="w-5 h-5 text-[#007F88]" />,
              title: '02. Local-First Technology',
              desc: 'Engineered to run offline in under 1.2 seconds across Windows and macOS while syncing seamlessly with Web Study Space.',
            },
            {
              icon: <Users className="w-5 h-5 text-[#E87722]" />,
              title: '03. Aspirant-Centred Community',
              desc: 'Connect with peers inside Officers Space for structured policy debates, editorial reviews, and constructive feedback.',
            },
          ].map((pillar, idx) => (
            <div key={idx} className="nt-card p-7 space-y-3">
              <div className="w-11 h-11 rounded-xl bg-[#F5F3EE] border border-[#E7E5DF] flex items-center justify-center">
                {pillar.icon}
              </div>
              <h3 className="font-display font-bold text-lg text-[#0B1728]">{pillar.title}</h3>
              <p className="text-xs sm:text-sm text-[#526072] leading-relaxed">{pillar.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-20 bg-white border-t border-[#ECEAE3] text-center">
        <div className="max-w-4xl mx-auto px-6 space-y-5">
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0B1728]">
            Join the Notutorr Journey.
          </h2>
          <p className="text-base text-[#526072] max-w-2xl mx-auto">
            Your UPSC preparation—organized in one intelligent ecosystem across Web, Windows, and macOS.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3.5">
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

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
