import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { OsDownloadButton } from '../components/OsDownloadButton';
import { Compass, Target, Shield, HeartHandshake, Award } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const CompanyPage: React.FC<SubpageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#101319] text-[#F4F7FC]">
      <WebsiteNavbar onNavigate={onNavigate} />

      <section className="pt-36 pb-20 bg-gradient-to-b from-[#141B26] to-[#101319] border-b border-[#1F2C3F]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#008C95]/10 border border-[#008C95]/30 text-[#38BDF8] text-xs font-semibold tracking-wider uppercase mb-6">
            <Compass className="w-3.5 h-3.5" />
            Our Mission & Principles
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold font-figtree tracking-tight leading-tight mb-6">
            Building software that honors the dignity of scholarship.
          </h1>
          <p className="text-lg md:text-xl text-[#A6B1C2] leading-relaxed">
            Notutorr was founded on a simple conviction: technology for civil services preparation should foster quiet, sustained concentration — not addictive algorithmic consumption.
          </p>
        </div>
      </section>

      {/* Main Narrative */}
      <section className="py-24 max-w-5xl mx-auto px-6">
        <div className="prose prose-invert max-w-none text-base md:text-lg text-[#CBD5E1] space-y-8 leading-relaxed">
          <p className="text-xl md:text-2xl font-light text-[#F4F7FC] leading-relaxed">
            Across India, over a million young men and women dedicate years of their youth to the Union Public Service Commission examinations. They seek to serve their nation as district magistrates, foreign service diplomats, and police superintendents.
          </p>
          <p>
            Their study requires profound cognitive depth: analyzing constitutional balance, historical socioeconomic fault lines, agrarian policy, and international treaties. Yet the software available to them has historically been a byproduct of ad-driven consumer internet models — notification-heavy mobile feeds, intrusive banner ads, and chaotic video algorithms designed to maximize screen time rather than comprehension.
          </p>
          <p>
            We created Notutorr as an intentional antidote. A native desktop software product designed with the rigor of professional developer IDEs and the calm editorial elegance of high-end writing suites.
          </p>
        </div>

        {/* Company Core Values */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
            <div className="w-12 h-12 rounded-xl bg-[#1677F8]/20 flex items-center justify-center text-[#38BDF8] mb-5">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold font-figtree text-[#F4F7FC] mb-2">Cognitive Quiet</h3>
            <p className="text-xs md:text-sm text-[#A6B1C2] leading-relaxed">
              Zero advertisements, zero auto-playing media, and zero social dopamine loops. The interface recedes so your syllabus takes center stage.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
            <div className="w-12 h-12 rounded-xl bg-[#008C95]/20 flex items-center justify-center text-[#38BDF8] mb-5">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold font-figtree text-[#F4F7FC] mb-2">Data Sovereignty</h3>
            <p className="text-xs md:text-sm text-[#A6B1C2] leading-relaxed">
              Your notes, test diagnostics, and personal journals remain on your machine in open formats. We believe student thoughts belong to the student.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
            <div className="w-12 h-12 rounded-xl bg-[#F59E0B]/20 flex items-center justify-center text-[#F59E0B] mb-5">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold font-figtree text-[#F4F7FC] mb-2">Academic Integrity</h3>
            <p className="text-xs md:text-sm text-[#A6B1C2] leading-relaxed">
              Every question, model answer, and AI rubric is verified against authoritative constitutional texts, committee commissions, and UPSC standards.
            </p>
          </div>
        </div>

        {/* Leadership & Engineering */}
        <div className="mt-24 p-8 md:p-12 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
          <h2 className="text-2xl font-bold font-figtree text-[#F4F7FC] mb-4">
            Engineered with pride in Hyderabad & New Delhi
          </h2>
          <p className="text-sm md:text-base text-[#A6B1C2] leading-relaxed mb-6">
            Notutorr is built by a team of software engineers, senior former civil servants, and educational technologists passionate about empowering India’s next generation of public leaders with world-class desktop tooling.
          </p>
          <div className="flex flex-wrap items-center gap-6 pt-6 border-t border-[#1F2C3F] text-xs text-[#CBD5E1]">
            <div><span className="font-bold text-[#F4F7FC]">Product Version:</span> v2.5.0 Stable</div>
            <div><span className="font-bold text-[#F4F7FC]">Architecture:</span> Native Desktop (Electron 45 + SQLite/JSON)</div>
            <div><span className="font-bold text-[#F4F7FC]">Headquarters:</span> Hyderabad, Telangana, India</div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-[#080C13] border-t border-[#1F2C3F] text-center">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold font-figtree text-[#F4F7FC] mb-4">
            Experience our software today.
          </h2>
          <p className="text-sm text-[#A6B1C2] mb-8">
            Available as a native installation for Windows and macOS.
          </p>
          <OsDownloadButton size="lg" className="mx-auto" />
        </div>
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
