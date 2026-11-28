import React from 'react';
import { BookOpen, Newspaper, Database, CheckSquare, Sparkles, Shield, ArrowRight } from 'lucide-react';

interface EcosystemSectionProps {
  onNavigate: (path: string) => void;
}

export const EcosystemSection: React.FC<EcosystemSectionProps> = ({ onNavigate }) => {
  const pillars = [
    {
      id: 'notebook',
      icon: <BookOpen className="w-5 h-5 text-[#008C95]" />,
      title: 'Smart Notebook',
      tagline: 'Notion-style binders mapped to GS 1–4',
      description: 'Capture revision dossiers, paste editorial extracts, and maintain structured syllabus binders without leaving the desktop software.',
      metric: '1.2M+ Notes Written',
    },
    {
      id: 'current-affairs',
      icon: <Newspaper className="w-5 h-5 text-[#008C95]" />,
      title: 'Daily Editorial Engine',
      tagline: 'Bilingual news with official watermarks',
      description: 'Daily synthesized editorial capsules mapped to GS Paper 1–4 syllabus tags. Word-doc export ready for offline study.',
      metric: '100% Syllabus Mapped',
    },
    {
      id: 'pyqs',
      icon: <Database className="w-5 h-5 text-[#008C95]" />,
      title: '15-Year PYQ Intelligence',
      tagline: 'Prelims & Mains searchable archive',
      description: 'Every past civil services question categorized by subject, year, and micro-theme with verified multilingual model answers.',
      metric: '2011–2026 Archive',
    },
    {
      id: 'test-series',
      icon: <CheckSquare className="w-5 h-5 text-[#008C95]" />,
      title: 'Simulated Test Series',
      tagline: 'Full-length Prelims & Mains mocks',
      description: 'Timed exam conditions, negative marking calculation, national percentile simulation, and question-level diagnostic cards.',
      metric: '45,000+ Questions',
    },
    {
      id: 'ai-tutor',
      icon: <Sparkles className="w-5 h-5 text-[#1677F8]" />,
      title: '24/7 AI Professor',
      tagline: 'Civil service mentor & answer evaluator',
      description: 'Trained exclusively on official UPSC standards. Clarifies constitutional doctrines, quotes 2nd ARC reports, and structures model answers.',
      metric: 'Instant Response',
    },
    {
      id: 'officers-space',
      icon: <Shield className="w-5 h-5 text-amber-500" />,
      title: 'Officers Space',
      tagline: 'Peer debate chambers & lecture classes',
      description: 'Exclusive community operating under the Officer Charter. Participate in live debate rooms and access 19 subject video courses.',
      metric: 'Officer Standing',
    },
  ];

  return (
    <section className="py-20 lg:py-28 bg-[#F3F6F6] border-y border-slate-200 select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <div className="text-xs font-mono font-bold tracking-wider text-[#008C95] uppercase">
            Unified Architecture
          </div>
          <h2 className="font-figtree font-extrabold text-3xl sm:text-5xl text-[#0B1728] tracking-tight">
            Six interconnected engines. One focused desktop space.
          </h2>
          <p className="text-base sm:text-lg text-slate-600 font-inter">
            Rather than juggling fragmented study apps, Telegram channels, and chaotic browser bookmarks, Notutorr harmonizes your entire preparation into an intelligent workflow.
          </p>
        </div>

        {/* The 6 Pillar Cards Grid */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pillars.map((p) => (
            <div
              key={p.id}
              onClick={() => onNavigate(`/features#${p.id}`)}
              className="group bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-[#008C95]/40 transition-all duration-200 cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 group-hover:bg-[#008C95]/10 group-hover:scale-105 transition-all">
                    {p.icon}
                  </div>
                  <span className="text-[11px] font-mono font-bold text-slate-400 group-hover:text-[#008C95] transition-colors">
                    {p.metric}
                  </span>
                </div>

                <div>
                  <h3 className="font-figtree font-bold text-lg text-slate-900 group-hover:text-[#008C95] transition-colors">
                    {p.title}
                  </h3>
                  <div className="text-xs font-medium text-slate-500 mt-0.5">
                    {p.tagline}
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {p.description}
                </p>
              </div>

              <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#008C95] group-hover:translate-x-0.5 transition-transform">
                <span>Explore capability</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
