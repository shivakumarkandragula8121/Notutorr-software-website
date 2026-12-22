import { getAssetUrl } from '../utils/assetUrl';
import React, { useState } from 'react';
import { motion } from 'motion/react';
import { GraduationCap, CheckCircle2, ArrowRight } from 'lucide-react';

interface LearningSectionProps {
  onNavigate: (path: string) => void;
  onLaunchApp: () => void;
}

const SUBJECT_GROUPS = {
  GS: [
    'Indian Polity & Governance',
    'Modern History & Freedom Struggle',
    'Macroeconomics & Public Finance',
    'Physical & Human Geography',
    'Environment, Ecology & Climate',
    'Science & Technology Frontiers',
    'Ethics, Integrity & Case Studies',
    'Ancient & Medieval Heritage',
    'Indian Society & Social Justice',
    'International Relations & Security',
  ],
  Prelims: [
    'CSAT Quantitative Aptitude',
    'Logical & Analytical Reasoning',
    'Reading Comprehension Drills',
    'Economic Survey & Union Budget',
    'Constitutional Bodies & Acts',
  ],
  Optionals: [
    'Geography Optional (Paper I & II)',
    'Sociology Thinkers & Indian Society',
    'PSIR Political Theory & Diplomacy',
    'Anthropology & History Frameworks',
  ],
};

export const LearningSection: React.FC<LearningSectionProps> = ({
  onNavigate,
  onLaunchApp,
}) => {
  const [activeGroup, setActiveGroup] = useState<'GS' | 'Prelims' | 'Optionals'>('GS');

  return (
    <section className="py-24 sm:py-32 bg-white border-y border-[#ECEAE3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Visual */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 order-2 lg:order-1"
          >
            <div className="p-5 sm:p-7 rounded-3xl bg-teal-50/50 border border-teal-200/70">
              <div className="rounded-2xl overflow-hidden border border-[#D8D4CB] bg-[#0B1728] shadow-xl">
                <img
                  src={getAssetUrl('/assets/website/opt/learning-workspace.webp')}
                  alt="Notutorr 19 Subject Classrooms Workspace"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto object-cover"
                />
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1">
                <span className="font-hand text-xl text-[#007F88]">
                  Track chapter progress from NCERTs to Mains depth
                </span>
                <span className="text-[11px] font-mono-code font-semibold text-[#007F88] bg-white px-3 py-1 rounded-full border border-teal-200">
                  19 Structured Classrooms
                </span>
              </div>
            </div>
          </motion.div>

          {/* Right Interactive Subject Explorer */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5 space-y-6 order-1 lg:order-2"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-xs font-mono-code font-bold text-[#007F88]">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>LEARNING SPACE</span>
            </div>

            <h2 className="font-editorial font-semibold text-3xl sm:text-5xl text-[#0B1728] tracking-tight leading-[1.1]">
              19 foundational subjects.{' '}
              <span className="text-grad-emerald">Taught with scholarly depth.</span>
            </h2>

            <p className="text-base text-[#526072] leading-relaxed">
              From Article 32 remedies to monetary policy transmission, every classroom pairs micro-topic reading notes, NCERT mappings, and PYQ linkages in one calm sequence.
            </p>

            {/* Filter Pills */}
            <div className="inline-flex p-1 rounded-full bg-[#F5F3EE] border border-[#E7E5DF]">
              {(['GS', 'Prelims', 'Optionals'] as const).map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setActiveGroup(grp)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors duration-150 ${
                    activeGroup === grp
                      ? 'bg-[#007F88] !text-white shadow-xs'
                      : 'bg-transparent !text-[#334155] hover:!text-[#0B1728]'
                  }`}
                >
                  {grp === 'GS' ? 'GS 1–4' : grp === 'Prelims' ? 'CSAT & Prelims' : 'Optionals'}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SUBJECT_GROUPS[activeGroup].map((subj, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FCFBF8] border border-[#E7E5DF] text-xs font-semibold text-[#334155]"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#007F88] shrink-0" />
                  <span className="truncate">{subj}</span>
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/features#learning')}
                className="nt-btn-teal px-6 py-3 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Explore Subject Classrooms</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onLaunchApp}
                className="px-5 py-3 rounded-full border border-[#D8D4CB] bg-white hover:bg-[#F5F3EE] text-xs sm:text-sm font-bold text-[#0B1728] cursor-pointer"
              >
                Launch Workspace
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
