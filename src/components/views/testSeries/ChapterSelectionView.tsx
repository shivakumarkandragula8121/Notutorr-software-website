import React from 'react';
import {
  ChevronRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ArrowLeft,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { TestSubject, TestChapter } from '../../../services/testSeriesService';

interface ChapterSelectionViewProps {
  subject: TestSubject;
  chapters: TestChapter[];
  onSelectChapter: (chapter: TestChapter) => void;
  onBackToSubjects: () => void;
}

export const ChapterSelectionView: React.FC<ChapterSelectionViewProps> = ({
  subject,
  chapters,
  onSelectChapter,
  onBackToSubjects,
}) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Breadcrumb Bar */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-semibold text-[#747B86]">
        <button
          onClick={onBackToSubjects}
          className="hover:text-[#257AF3] transition-colors flex items-center gap-1 text-[#484E59] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Test Series</span>
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-[#202124] font-bold">{subject.title}</span>
      </nav>

      {/* Subject Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8EAF0] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-13 h-13 rounded-2xl bg-[#E7EFFC] flex items-center justify-center text-[#257AF3] shrink-0 font-black text-sm tracking-wide">
            {subject.code}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-[#202124]">{subject.title}</h2>
              <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#E7EFFC] text-[#257AF3]">
                {subject.chaptersCount} Chapters
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#747B86] mt-1 max-w-2xl">{subject.description}</p>
          </div>
        </div>

        {/* Aggregate Stats */}
        <div className="flex items-center gap-4 bg-[#F8FAFC] px-4 py-3 rounded-2xl border border-[#EDF1F7] shrink-0">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#747B86]">Available Tests</p>
            <p className="text-sm font-black text-[#202124]">
              {subject.totalPrelimsTests} Prelims • {subject.totalMainsTests} Mains
            </p>
          </div>
          <div className="w-px h-8 bg-gray-200" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#747B86]">Coverage</p>
            <p className="text-sm font-black text-emerald-600">{subject.completionPercentage}% Done</p>
          </div>
        </div>
      </div>

      {/* Chapter List Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8EAF0] shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F0F2F6] pb-4">
          <div>
            <h3 className="text-lg font-bold text-[#202124]">Select a Chapter</h3>
            <p className="text-xs text-[#747B86] mt-0.5">
              Choose a specific module to practice topic-wise Prelims MCQs and Mains answer writing.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#257AF3] bg-[#E7EFFC]/60 px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5 text-[#257AF3]" />
            <span>Updated with CSE 2024–2026 Trends</span>
          </div>
        </div>

        {/* Chapters Grid / Horizontal Cards */}
        <div className="space-y-3.5">
          {chapters.map((chapter) => (
            <div
              key={chapter.id}
              onClick={() => onSelectChapter(chapter)}
              className="group p-5 rounded-2xl border border-[#E8EAF0] hover:border-[#257AF3] bg-white hover:bg-[#F9FBFF] shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              {/* Left Details */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#F0F4FD] group-hover:bg-[#257AF3] text-[#257AF3] group-hover:text-white flex flex-col items-center justify-center font-bold text-xs shrink-0 transition-colors">
                  <span className="text-[9px] uppercase font-semibold text-gray-500 group-hover:text-blue-100">CH</span>
                  <span className="text-sm font-black leading-tight">
                    {String(chapter.chapterNumber).padStart(2, '0')}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h4 className="text-base font-bold text-[#202124] group-hover:text-[#257AF3] transition-colors">
                    {chapter.title}
                  </h4>

                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#747B86]">
                    <span className="inline-flex items-center gap-1 bg-blue-50 text-[#257AF3] font-semibold px-2.5 py-0.5 rounded-md text-[11px]">
                      <CheckCircle2 className="w-3 h-3" />
                      {chapter.prelimsQuestionsCount} Prelims MCQs
                    </span>
                    <span className="inline-flex items-center gap-1 bg-purple-50 text-[#7046DC] font-semibold px-2.5 py-0.5 rounded-md text-[11px]">
                      <GraduationCap className="w-3 h-3" />
                      {chapter.mainsQuestionsCount} Mains Questions
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-gray-500">
                      <Clock className="w-3 h-3 text-gray-400" />
                      ~25 mins total
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Side: Progress & Take Test Button */}
              <div className="flex items-center justify-between md:justify-end gap-5 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-gray-100">
                <div className="text-right min-w-[90px]">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#747B86] mb-1 gap-2">
                    <span>Progress</span>
                    <span className="font-bold text-[#202124]">{chapter.completionPercentage}%</span>
                  </div>
                  <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#257AF3] rounded-full transition-all duration-300"
                      style={{ width: `${chapter.completionPercentage}%` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#257AF3] text-white text-xs font-bold shadow-xs hover:bg-[#1E65D0] group-hover:scale-105 transition-all cursor-pointer"
                >
                  <span>Select Test</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
