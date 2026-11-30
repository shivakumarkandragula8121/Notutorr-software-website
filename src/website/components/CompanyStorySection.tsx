import React from 'react';
import { Compass, Cpu, Feather, Terminal } from 'lucide-react';

export const CompanyStorySection: React.FC = () => {
  return (
    <section className="py-24 bg-[#080C13] border-t border-[#1F2C3F] relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
          {/* Left Column: Editorial Narrative */}
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#008C95]/10 border border-[#008C95]/30 text-[#38BDF8] text-xs font-semibold tracking-wider uppercase mb-5">
              <Compass className="w-3.5 h-3.5" />
              The Notutorr Story
            </div>
            <h2 className="text-3xl md:text-5xl font-bold font-figtree text-[#F4F7FC] tracking-tight leading-tight mb-6">
              Why we built desktop software instead of another website.
            </h2>
            <div className="space-y-4 text-base text-[#A6B1C2] leading-relaxed">
              <p>
                The Union Public Service Commission civil services examination demands hundreds of hours of intense synthesis, critical reflection, and multi-disciplinary answer drafting. Yet modern preparation is trapped in a maze of algorithmic feeds, endless Telegram group forwards, and clunky web portals.
              </p>
              <p>
                Every notification, recommended video, and open browser tab fractures an aspirant’s focus. We believed that India's future administrators deserve a sanctuary — a dedicated, beautiful, offline-capable desktop operating space built strictly for study.
              </p>
              <p>
                Notutorr combines the structured discipline of Notutorr binders, the depth of 15 years of categorized past questions, the daily rigor of national newspaper editorials, and a 24/7 AI mentor tuned specifically to the UPSC syllabus.
              </p>
            </div>

            <div className="mt-8 pt-8 border-t border-[#1F2C3F] grid grid-cols-2 gap-6">
              <div>
                <div className="text-2xl font-bold font-figtree text-[#F4F7FC]">Built for Depth</div>
                <p className="text-xs text-[#778397] mt-1">Zero advertisements, zero distractions, zero algorithmic engagement loops.</p>
              </div>
              <div>
                <div className="text-2xl font-bold font-figtree text-[#008C95]">Engineered in India</div>
                <p className="text-xs text-[#778397] mt-1">Tailored expressly to the rigorous demands of civil services scholars.</p>
              </div>
            </div>
          </div>

          {/* Right Column: Architectural Principles Cards */}
          <div className="space-y-4">
            <div className="bg-[#101319] border border-[#1F2C3F] p-6 rounded-2xl">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-lg bg-[#1677F8]/20 flex items-center justify-center text-[#38BDF8]">
                  <Feather className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-semibold text-[#F4F7FC]">Distraction-Free Desktop Architecture</h4>
              </div>
              <p className="text-xs text-[#A6B1C2] leading-relaxed">
                By packaging Notutorr as a native desktop application, you can disconnect Wi-Fi and study in complete isolation. Your notes, past papers, and study schedules remain 100% accessible offline.
              </p>
            </div>

            <div className="bg-[#101319] border border-[#1F2C3F] p-6 rounded-2xl">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-lg bg-[#008C95]/20 flex items-center justify-center text-[#38BDF8]">
                  <Cpu className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-semibold text-[#F4F7FC]">Pedagogical AI, Not Generic Chat</h4>
              </div>
              <p className="text-xs text-[#A6B1C2] leading-relaxed">
                Our AI Professor doesn’t just output random text. It evaluates answers against UPSC marking standards, structures essays into Introduction-Body-Conclusion format, and recommends constitutional articles.
              </p>
            </div>

            <div className="bg-[#101319] border border-[#1F2C3F] p-6 rounded-2xl">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-lg bg-[#3294FF]/20 flex items-center justify-center text-[#3294FF]">
                  <Terminal className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-semibold text-[#F4F7FC]">Privacy & Data Sovereignty</h4>
              </div>
              <p className="text-xs text-[#A6B1C2] leading-relaxed">
                Your notes, journals, test scores, and candid self-reflections are stored locally in your own application directory. Your thoughts remain private to you.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
