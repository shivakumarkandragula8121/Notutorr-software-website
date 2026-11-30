import { getAssetUrl } from '../utils/assetUrl';
import React from 'react';
import { CheckSquare, BarChart3, Database, Award, ArrowRight } from 'lucide-react';

interface PracticeSectionProps {
  onNavigate: (path: string) => void;
  onLaunchApp: () => void;
}

export const PracticeSection: React.FC<PracticeSectionProps> = ({
  onNavigate,
  onLaunchApp,
}) => {
  return (
    <section className="py-20 lg:py-28 bg-[#FDFCFC] select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-semibold">
            <CheckSquare className="w-3.5 h-3.5 text-[#008C95]" />
            <span>PRACTICE & ASSESSMENT ENGINE</span>
          </div>
          <h2 className="font-figtree font-extrabold text-3xl sm:text-5xl text-[#0B1728] tracking-tight">
            15 years of past papers. Rigorous simulated mocks.
          </h2>
          <p className="text-base sm:text-lg text-slate-600 font-inter">
            Solving past questions is non-negotiable. Notutorr turns static question papers into interactive diagnostic simulations with detailed performance metrics.
          </p>
        </div>

        {/* 3 Showcase Visual Cards Grid */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: 15-Year PYQ Bank */}
          <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-200 bg-white flex flex-col justify-between">
            <div className="p-3 bg-[#101319] border-b border-[#293A52]">
              <span className="text-[11px] font-mono text-[#00C4D0]">15-Year Searchable PYQ Bank (2011–2026)</span>
            </div>
            <div className="relative overflow-hidden bg-[#101319]">
              <img
                src={getAssetUrl('/assets/website/pyqs-practice.png')}
                alt="15-Year Searchable PYQ Bank"
                className="w-full h-52 object-cover object-top hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <Database className="w-4 h-4 text-[#008C95]" />
                <span>Micro-Thematic Classification</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Filter questions by GS Paper, subject, sub-topic, and difficulty. Bilingual model answers included for both Hindi and English.
              </p>
              <div className="text-[11px] font-mono text-[#008C95] font-semibold pt-1">
                Prelims GS + CSAT + Mains GS 1–4
              </div>
            </div>
          </div>

          {/* Card 2: Prelims Mock Scorecard */}
          <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-200 bg-white flex flex-col justify-between">
            <div className="p-3 bg-[#101319] border-b border-[#293A52]">
              <span className="text-[11px] font-mono text-[#00C4D0]">Prelims Diagnostic Scorecard & Analytics</span>
            </div>
            <div className="relative overflow-hidden bg-[#101319]">
              <img
                src={getAssetUrl('/assets/website/test-series-scorecard.png')}
                alt="Prelims Scorecard and Percentile Simulation"
                className="w-full h-52 object-cover object-top hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <BarChart3 className="w-4 h-4 text-[#008C95]" />
                <span>Real-Time Accuracy & Negative Marking</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Live countdown timer, accurate negative mark deductions (-0.66 for GS, -0.83 for CSAT), and accuracy vs attempt analysis.
              </p>
              <div className="text-[11px] font-mono text-[#008C95] font-semibold pt-1">
                National Percentile Benchmark
              </div>
            </div>
          </div>

          {/* Card 3: Mains Report Card */}
          <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-200 bg-white flex flex-col justify-between">
            <div className="p-3 bg-[#101319] border-b border-[#293A52]">
              <span className="text-[11px] font-mono text-[#00C4D0]">Mains Evaluation & Model Answer Keys</span>
            </div>
            <div className="relative overflow-hidden bg-[#101319]">
              <img
                src={getAssetUrl('/assets/website/test-series-mains.png')}
                alt="Mains Report Card with Keyword Breakdown"
                className="w-full h-52 object-cover object-top hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <Award className="w-4 h-4 text-[#008C95]" />
                <span>Structural Rubric & Model Keys</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Compare your handwritten answer structure against official UPSC keyword criteria, case law references, and model diagrams.
              </p>
              <div className="text-[11px] font-mono text-[#008C95] font-semibold pt-1">
                Intro-Body-Conclusion Evaluation
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTA Bar */}
        <div className="mt-12 text-center">
          <button
            onClick={() => onNavigate('/download')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0B1728] text-white hover:bg-[#172536] text-xs font-semibold transition-all cursor-pointer shadow-xs"
          >
            <span>Download Notutorr to Start Practicing</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#008C95]" />
          </button>
        </div>
      </div>
    </section>
  );
};
