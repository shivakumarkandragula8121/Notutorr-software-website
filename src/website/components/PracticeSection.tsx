import { getAssetUrl } from '../utils/assetUrl';
import React from 'react';
import { motion } from 'motion/react';
import { CheckSquare, Database, Award, BarChart3, ArrowRight } from 'lucide-react';

interface PracticeSectionProps {
  onNavigate: (path: string) => void;
  onLaunchApp: () => void;
}

export const PracticeSection: React.FC<PracticeSectionProps> = ({
  onNavigate,
  onLaunchApp,
}) => {
  const cards = [
    {
      icon: <Database className="w-5 h-5 text-[#047857]" />,
      pill: '2011–2026 Archive',
      title: '15-Year Searchable PYQ Bank',
      desc: '4,500+ categorized Prelims (GS + CSAT) and Mains questions with bilingual model explanations.',
      image: getAssetUrl('/assets/website/opt/pyqs-practice.webp'),
      tint: 'bg-emerald-50/60 border-emerald-200/80',
    },
    {
      icon: <BarChart3 className="w-5 h-5 text-[#1677F8]" />,
      pill: 'OMR Exam Simulator',
      title: 'Prelims Diagnostic Scorecards',
      desc: 'Realistic -0.66 GS & -0.83 CSAT negative marking, accuracy heatmaps, and subject breakdowns.',
      image: getAssetUrl('/assets/website/opt/test-series-scorecard.webp'),
      tint: 'bg-blue-50/60 border-blue-200/80',
    },
    {
      icon: <Award className="w-5 h-5 text-[#D97706]" />,
      pill: 'Mains Rubric Keys',
      title: 'Mains Evaluation & Answer Keys',
      desc: 'Intro–Body–Conclusion frameworks, Supreme Court precedents, 2nd ARC insights, and diagrams.',
      image: getAssetUrl('/assets/website/opt/test-series-mains.webp'),
      tint: 'bg-amber-50/60 border-amber-200/80',
    },
  ];

  return (
    <section className="py-24 sm:py-32 bg-[#FCFBF8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="max-w-3xl mx-auto text-center space-y-4 mb-16"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-mono-code font-bold text-[#047857]">
            <CheckSquare className="w-3.5 h-3.5" />
            <span>PRACTICE & ASSESSMENT ENGINE</span>
          </div>
          <h2 className="font-editorial font-semibold text-3xl sm:text-5xl text-[#0B1728] tracking-tight leading-tight">
            15 years of past papers.{' '}
            <span className="text-grad-emerald">Rigorous simulated mocks.</span>
          </h2>
          <p className="text-base sm:text-lg text-[#526072]">
            Turn static question PDFs into diagnostic drills across 45,000+ practice questions—so every mistake becomes a permanent strength.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cards.map((card, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className={`p-6 rounded-3xl border flex flex-col justify-between gap-5 ${card.tint}`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-white border border-black/5 shadow-xs flex items-center justify-center">
                    {card.icon}
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white border border-[#E7E5DF] text-[10px] font-mono-code font-bold text-[#334155]">
                    {card.pill}
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg text-[#0B1728]">{card.title}</h3>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{card.desc}</p>
              </div>

              <div className="rounded-2xl overflow-hidden border border-[#D8D4CB] bg-white shadow-md">
                <img
                  src={card.image}
                  alt={card.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto object-cover"
                />
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onLaunchApp}
            className="nt-btn-teal px-7 py-3.5 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Start PYQ Sprint Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/features#pyqs')}
            className="px-6 py-3.5 rounded-full bg-white border border-[#D8D4CB] hover:bg-[#F5F3EE] text-sm font-bold text-[#0B1728] cursor-pointer"
          >
            View Testing Capabilities
          </button>
        </div>
      </div>
    </section>
  );
};
