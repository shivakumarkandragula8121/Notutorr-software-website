import React from 'react';
import { Compass, BookOpen, Target, Award, ArrowRight } from 'lucide-react';

interface JourneySectionProps {
  onNavigate: (path: string) => void;
  onLaunchApp: () => void;
}

export const JourneySection: React.FC<JourneySectionProps> = ({
  onNavigate,
  onLaunchApp,
}) => {
  const steps = [
    {
      step: '01',
      title: 'Foundation & Syllabus Architecture',
      duration: 'Months 1 – 4',
      icon: <Compass className="w-5 h-5 text-[#008C95]" />,
      description: 'Break down the exhaustive official syllabus into micro-themes. Map NCERT textbooks directly into digital binders and establish a disciplined 5-day habit streak.',
      features: ['Syllabus micro-taxonomy', 'NCERT foundational notes', 'Daily study task scheduler'],
    },
    {
      step: '02',
      title: 'Advanced GS 1–4 & Optional Deepening',
      duration: 'Months 5 – 8',
      icon: <BookOpen className="w-5 h-5 text-[#008C95]" />,
      description: 'Master the 19 core disciplines through curated reading dossiers. Consolidate daily editorial capsules with GS tags and build comprehensive Optional paper notes.',
      features: ['19 Subject Classrooms', 'Daily editorial synthesis', 'Notion-style binders'],
    },
    {
      step: '03',
      title: 'PYQ Intelligence & Prelims Sprint',
      duration: 'Months 9 – 11',
      icon: <Target className="w-5 h-5 text-[#008C95]" />,
      description: 'Solve 15 years of past Prelims questions with micro-thematic filters. Run timed full-length CSAT and GS-1 mock tests with automated negative mark diagnostics.',
      features: ['15-Year searchable archive', 'Timed mock exam conditions', 'Accuracy vs speed analytics'],
    },
    {
      step: '04',
      title: 'Mains Answer Writing & Peer Debate',
      duration: 'Months 12+',
      icon: <Award className="w-5 h-5 text-[#008C95]" />,
      description: 'Refine introduction-body-conclusion answer frameworks with the 24/7 AI Professor. Engage in live debate rooms under the Officer Charter.',
      features: ['Model answer evaluation', 'Officers Space live debates', 'Comprehensive revision dossiers'],
    },
  ];

  return (
    <section className="py-20 lg:py-28 bg-[#F3F6F6] border-y border-slate-200 select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <div className="text-xs font-mono font-bold tracking-wider text-[#008C95] uppercase">
            Systematic Roadmap
          </div>
          <h2 className="font-figtree font-extrabold text-3xl sm:text-5xl text-[#0B1728] tracking-tight">
            The complete journey from aspirant to officer.
          </h2>
          <p className="text-base sm:text-lg text-slate-600 font-inter">
            A civil services preparation takes 12 to 18 months of sustained mental stamina. Notutorr provides the procedural structure to guide you through every phase without burning out.
          </p>
        </div>

        {/* 4-Step Timeline Grid */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {steps.map((st, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-xs hover:shadow-xl transition-all duration-200 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                    {st.icon}
                  </div>
                  <span className="font-mono text-2xl font-black text-slate-200">
                    {st.step}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] font-mono font-bold text-[#008C95] uppercase tracking-wider">
                    {st.duration}
                  </span>
                  <h3 className="font-figtree font-bold text-base text-slate-900 mt-1">
                    {st.title}
                  </h3>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {st.description}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                  Engine Modules:
                </div>
                {st.features.map((f, j) => (
                  <div key={j} className="text-[11px] text-slate-700 font-medium flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#008C95]" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
