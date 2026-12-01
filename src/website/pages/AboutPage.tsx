import { getAssetUrl } from '../utils/assetUrl';
import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { OsDownloadButton } from '../components/OsDownloadButton';
import { BookOpen, GraduationCap, Code2, Users, Sparkles, ArrowRight } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const AboutPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  return (
    <div className="min-h-screen bg-[#101319] text-[#F4F7FC]">
      <WebsiteNavbar onNavigate={onNavigate} />

      <section className="pt-36 pb-20 bg-gradient-to-b from-[#141B26] to-[#101319] border-b border-[#1F2C3F]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1677F8]/10 border border-[#1677F8]/30 text-[#38BDF8] text-xs font-semibold tracking-wider uppercase mb-6">
            <GraduationCap className="w-3.5 h-3.5" />
            About Notutorr
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold font-figtree tracking-tight leading-tight mb-6">
            A smarter way to prepare for the civil services.
          </h1>
          <p className="text-lg md:text-xl text-[#A6B1C2] leading-relaxed">
            An intelligent learning ecosystem combining structured courses, expert mentorship, purposeful practice and personalised learning to help aspirants prepare with clarity and confidence.
          </p>
        </div>
      </section>

      {/* Narrative & Owl Scholar Story */}
      <section className="py-24 max-w-5xl mx-auto px-6 space-y-20">
        <div className="flex flex-col md:flex-row items-center gap-12 p-8 md:p-12 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
          <div className="w-36 h-36 shrink-0 rounded-2xl bg-[#101319] border border-[#008C95]/40 p-3 shadow-2xl flex items-center justify-center">
            <img
              src={getAssetUrl('/assets/website/notutorr-logo.png')}
              alt="Notutorr Owl Scholar"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#38BDF8] mb-2">
              The Symbol of the Owl Scholar
            </div>
            <h2 className="text-2xl md:text-3xl font-bold font-figtree text-[#F4F7FC] mb-4">
              Wisdom in Learning. Discipline in Preparation. Purpose in Leadership.
            </h2>
            <p className="text-sm md:text-base text-[#A6B1C2] leading-relaxed">
              Inspired by the owl, a timeless symbol of wisdom, awareness and knowledge, Notutorr represents the spirit of thoughtful learning and intellectual curiosity. Just as the owl observes with patience and clarity, we encourage aspirants to learn deeply, think critically and prepare with purpose.
            </p>
          </div>
        </div>

        {/* The 3 Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
            <div className="w-10 h-10 rounded-xl bg-[#1677F8]/20 flex items-center justify-center text-[#38BDF8] mb-4">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold font-figtree text-[#F4F7FC] mb-2">01. Pedagogical Excellence</h3>
            <p className="text-xs text-[#A6B1C2] leading-relaxed">
              Every learning experience is structured around the UPSC syllabus, NCERT foundations, previous years&apos; question papers and integrated Prelims–Mains preparation. Built to develop conceptual clarity, analytical thinking and answer-writing skills.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
            <div className="w-10 h-10 rounded-xl bg-[#008C95]/20 flex items-center justify-center text-[#38BDF8] mb-4">
              <Code2 className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold font-figtree text-[#F4F7FC] mb-2">02. Intelligent Learning Technology</h3>
            <p className="text-xs text-[#A6B1C2] leading-relaxed">
              Powered by modern technology, Notutorr brings structured courses, personalised learning, practice modules and performance insights into one integrated digital learning ecosystem.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
            <div className="w-10 h-10 rounded-xl bg-[#F59E0B]/20 flex items-center justify-center text-[#F59E0B] mb-4">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold font-figtree text-[#F4F7FC] mb-2">03. Aspirant-Centred Community</h3>
            <p className="text-xs text-[#A6B1C2] leading-relaxed">
              Connect with serious aspirants through collaborative learning, expert mentorship, meaningful discussions and a shared commitment to intellectual growth.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-[#080C13] border-t border-[#1F2C3F] text-center">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold font-figtree text-[#F4F7FC] mb-2">
            Join the Notutorr Journey.
          </h2>
          <p className="text-base md:text-lg font-medium text-[#38BDF8] mb-3">
            Your UPSC preparation. One intelligent ecosystem.
          </p>
          <p className="text-sm text-[#A6B1C2] max-w-2xl mx-auto leading-relaxed mb-8">
            Take your preparation beyond the classroom. Access structured learning, practice resources, mentorship and progress tracking through the Notutorr desktop experience.
          </p>
          <OsDownloadButton size="lg" className="mx-auto" />
        </div>
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
