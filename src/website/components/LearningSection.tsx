import { getAssetUrl } from '../utils/assetUrl';
import React from 'react';
import { GraduationCap, BookMarked, Video, FileCheck, ArrowRight } from 'lucide-react';

interface LearningSectionProps {
  onNavigate: (path: string) => void;
  onLaunchApp: () => void;
}

export const LearningSection: React.FC<LearningSectionProps> = ({
  onNavigate,
  onLaunchApp,
}) => {
  const subjects = [
    'Indian Polity & Governance',
    'Modern History & Freedom Struggle',
    'Macroeconomics & Public Finance',
    'Physical & Human Geography',
    'Environment, Ecology & Climate',
    'Science & Technology Frontiers',
    'Ethics, Integrity & Case Studies',
    'Ancient & Medieval India',
    'Indian Society & Social Justice',
    'International Relations & Security',
    'Internal Security & Disaster Mgmt',
    'Essay Strategy & Argumentation',
    'Compulsory English Qualifying',
    'Compulsory Indian Language (Hindi/Regional)',
    'PSIR Optional Classrooms',
    'Sociology Optional Classrooms',
    'Geography Optional Classrooms',
    'Public Administration Classrooms',
    'History & Literature Optionals',
  ];

  return (
    <section className="py-20 lg:py-28 bg-[#F3F6F6] border-y border-slate-200 select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Real Software Screenshot */}
          <div className="lg:col-span-7 order-2 lg:order-1 space-y-4">
            <div className="rounded-2xl overflow-hidden border border-slate-300 shadow-xl bg-[#101319] relative group">
              <div className="p-3 bg-[#141B26] border-b border-[#293A52] flex items-center justify-between text-xs text-slate-400">
                <span className="font-mono text-[11px] text-[#00C4D0]">19 Core Civil Services Classrooms</span>
                <span className="text-[10px] bg-[#172235] px-2 py-0.5 rounded text-slate-300">Curated Syllabus</span>
              </div>
              <img
                src={getAssetUrl('/assets/website/learning-workspace.png')}
                alt="19 Subject Classrooms and Lecture Workspace"
                className="w-full h-auto object-cover"
              />
            </div>

            {/* Quick Pill Grid of 19 Subjects */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <div className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-3">
                Complete Syllabus Coverage (GS 1–4, Essay & Optionals)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {subjects.slice(0, 10).map((sub, i) => (
                  <span
                    key={i}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-[#008C95]/10 hover:text-[#008C95] transition-colors"
                  >
                    {sub}
                  </span>
                ))}
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#008C95]/15 text-[#008C95]">
                  +9 More Specialized Disciplines
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Narrative */}
          <div className="lg:col-span-5 order-1 lg:order-2 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-800 text-xs font-semibold shadow-xs">
              <GraduationCap className="w-3.5 h-3.5 text-[#008C95]" />
              <span>ACADEMIC CLASSROOMS</span>
            </div>

            <h2 className="font-figtree font-extrabold text-3xl sm:text-5xl text-[#0B1728] tracking-tight leading-tight">
              19 foundational subjects. Taught with scholarly depth.
            </h2>

            <p className="text-base text-slate-600 leading-relaxed font-inter">
              From Article 32 constitutional remedies to monetary policy transmission, Notutorr organizes every micro-topic with verified reading dossiers, reference diagrams, and lecture archives.
            </p>

            <div className="space-y-3 pt-2">
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs flex items-start gap-3">
                <BookMarked className="w-4 h-4 text-[#008C95] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-900">High-Yield Subject Dossiers</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Crisp topic summaries highlighting keywords that evaluators look for in Mains answer sheets.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs flex items-start gap-3">
                <Video className="w-4 h-4 text-[#008C95] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Distraction-Free Video Classroom</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Zero side-recommendations, zero algorithmic clickbait. Focused lecture player built strictly for learning.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs flex items-start gap-3">
                <FileCheck className="w-4 h-4 text-[#008C95] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Instant Practice Linkage</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Jump from reading a Polity concept directly to solving the last 15 years of Prelims questions on that exact topic.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-4">
              <button
                onClick={() => onNavigate('/features#learning')}
                className="px-5 py-2.5 rounded-xl bg-[#008C95] hover:bg-[#00747C] text-white text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-xs"
              >
                <span>Explore Subject Classrooms</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
