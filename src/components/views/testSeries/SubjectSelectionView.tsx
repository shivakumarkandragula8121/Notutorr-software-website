import React from 'react';
import {
  Landmark,
  Scale,
  TrendingUp,
  HeartHandshake,
  Globe,
  FileText,
  Calculator,
  ChevronRight,
  BookOpen,
  ArrowRight,
} from 'lucide-react';
import { TestSubject } from '../../../services/testSeriesService';

interface SubjectSelectionViewProps {
  subjects: TestSubject[];
  onSelectSubject: (subject: TestSubject) => void;
}

export const SubjectSelectionView: React.FC<SubjectSelectionViewProps> = ({
  subjects,
  onSelectSubject,
}) => {
  const getSubjectIcon = (iconName: string) => {
    switch (iconName) {
      case 'Landmark':
        return <Landmark className="w-6 h-6 text-[#257AF3]" />;
      case 'Scale':
        return <Scale className="w-6 h-6 text-[#7046DC]" />;
      case 'TrendingUp':
        return <TrendingUp className="w-6 h-6 text-[#E18D30]" />;
      case 'HeartHandshake':
        return <HeartHandshake className="w-6 h-6 text-[#A43B4C]" />;
      case 'Globe':
        return <Globe className="w-6 h-6 text-[#27A6B4]" />;
      case 'FileText':
        return <FileText className="w-6 h-6 text-[#79B44B]" />;
      case 'Calculator':
        return <Calculator className="w-6 h-6 text-[#257AF3]" />;
      default:
        return <BookOpen className="w-6 h-6 text-[#257AF3]" />;
    }
  };

  const getSubjectColorStyles = (code: string) => {
    switch (code) {
      case 'GS-1':
        return { bg: 'bg-[#E7EFFC]', border: 'hover:border-[#257AF3]/40', bar: 'bg-[#257AF3]' };
      case 'GS-2':
        return { bg: 'bg-[#F0EBFC]', border: 'hover:border-[#7046DC]/40', bar: 'bg-[#7046DC]' };
      case 'GS-3':
        return { bg: 'bg-[#FFF3E3]', border: 'hover:border-[#E18D30]/40', bar: 'bg-[#E18D30]' };
      case 'GS-4':
        return { bg: 'bg-[#FFEAEA]', border: 'hover:border-[#A43B4C]/40', bar: 'bg-[#A43B4C]' };
      case 'OPT-GEO':
        return { bg: 'bg-[#E7F5F4]', border: 'hover:border-[#27A6B4]/40', bar: 'bg-[#27A6B4]' };
      case 'ESSAY':
        return { bg: 'bg-[#EFF6E9]', border: 'hover:border-[#79B44B]/40', bar: 'bg-[#79B44B]' };
      default:
        return { bg: 'bg-[#E7EFFC]', border: 'hover:border-[#257AF3]/40', bar: 'bg-[#257AF3]' };
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-[#E8EBF0] p-6 sm:p-8 shadow-sm space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E8EBF0] pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-[#172554] tracking-tight">
            Choose a Subject
          </h2>
          <p className="text-xs sm:text-sm text-[#858A91] mt-0.5">
            Select a subject module to access chapter-wise Prelims MCQs and Mains answer writing.
          </p>
        </div>

        <span className="text-xs font-bold text-[#858A91] font-mono self-start sm:self-auto bg-[#FAFCFF] px-3 py-1.5 rounded-xl border border-[#E8EBF0]">
          7 Subjects Available
        </span>
      </div>

      {/* Grid of Subject Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {subjects.map((sub) => {
          const style = getSubjectColorStyles(sub.code);
          return (
            <div
              key={sub.id}
              onClick={() => onSelectSubject(sub)}
              className={`p-5 rounded-2xl border border-[#E8EBF0] ${style.border} bg-[#FAFCFF] hover:bg-white transition-all duration-200 cursor-pointer shadow-2xs hover:shadow-md hover:-translate-y-0.5 space-y-4 flex flex-col justify-between group`}
            >
              {/* Top Row: Icon & Code Badge */}
              <div className="flex items-start justify-between">
                <div className={`w-12 h-12 rounded-2xl ${style.bg} flex items-center justify-center transition-transform group-hover:scale-105 shadow-2xs`}>
                  {getSubjectIcon(sub.iconName)}
                </div>

                <span className="text-[11px] font-mono font-extrabold text-[#858A91] bg-white border border-[#E8EBF0] px-2 py-0.5 rounded-lg group-hover:text-[#172554] transition-colors">
                  {sub.code}
                </span>
              </div>

              {/* Title & Description */}
              <div className="space-y-1.5">
                <h3 className="text-base font-extrabold text-[#172554] group-hover:text-[#257AF3] transition-colors">
                  {sub.title}
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed line-clamp-2">
                  {sub.description}
                </p>
              </div>

              {/* Chapter and Test Counts */}
              <div className="flex items-center justify-between text-xs text-[#858A91] pt-1">
                <span>{sub.chaptersCount} Chapters</span>
                <span className="font-mono">
                  {sub.totalPrelimsTests > 0 ? `${sub.totalPrelimsTests} Prelims` : ''}
                  {sub.totalPrelimsTests > 0 && (sub.totalMainsTests ?? 0) > 0 ? ' • ' : ''}
                  {(sub.totalMainsTests ?? 0) > 0 ? `${sub.totalMainsTests} Mains` : ''}
                </span>
              </div>

              {/* Progress Bar & Footer */}
              <div className="space-y-1.5 pt-2 border-t border-[#E8EBF0]/70">
                <div className="flex items-center justify-between text-[11px] text-[#858A91]">
                  <span>Syllabus Covered</span>
                  <span className="font-mono font-bold text-[#172554]">{sub.completionPercentage}%</span>
                </div>

                <div className="w-full h-1.5 bg-[#F0F1F4] rounded-full overflow-hidden">
                  <div
                    className={`h-full ${style.bar} rounded-full transition-all duration-500`}
                    style={{ width: `${sub.completionPercentage}%` }}
                  />
                </div>

                <div className="pt-2 flex items-center justify-end text-xs font-bold text-[#257AF3] group-hover:translate-x-1 transition-transform">
                  <span className="mr-1">View Chapters</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
