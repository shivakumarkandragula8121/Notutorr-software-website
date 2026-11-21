import React from 'react';
import {
  ChevronRight,
  ArrowLeft,
  CheckSquare,
  FileText,
  Clock,
  Award,
  AlertCircle,
  Upload,
  BookOpen,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { TestSubject, TestChapter } from '../../../services/testSeriesService';

interface ExamTypeSelectionViewProps {
  subject: TestSubject;
  chapter: TestChapter;
  onSelectExamType: (type: 'prelims' | 'mains') => void;
  onBackToChapters: () => void;
  onBackToSubjects: () => void;
}

export const ExamTypeSelectionView: React.FC<ExamTypeSelectionViewProps> = ({
  subject,
  chapter,
  onSelectExamType,
  onBackToChapters,
  onBackToSubjects,
}) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#747B86]">
        <button
          onClick={onBackToSubjects}
          className="hover:text-[#257AF3] transition-colors flex items-center gap-1 text-[#484E59] cursor-pointer"
        >
          <span>Test Series</span>
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <button
          onClick={onBackToChapters}
          className="hover:text-[#257AF3] transition-colors text-[#484E59] cursor-pointer"
        >
          {subject.title}
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-[#202124] font-bold">Chapter {chapter.chapterNumber}: {chapter.title}</span>
      </nav>

      {/* Chapter Overview Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8EAF0] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#E7EFFC] text-[#257AF3] text-[11px] font-bold mb-1">
            <span>{subject.code}</span>
            <span>•</span>
            <span>Chapter {chapter.chapterNumber}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#202124]">
            {chapter.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#747B86] mt-1">
            Select whether you want to simulate the objective Prelims examination or practice subjective Mains answer writing.
          </p>
        </div>

        <button
          onClick={onBackToChapters}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-bold text-gray-700 transition-colors cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Change Chapter</span>
        </button>
      </div>

      {/* Two Large Examination Type Cards */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8EAF0] shadow-xs space-y-6">
        <div>
          <h3 className="text-lg font-bold text-[#202124]">Choose Examination Type</h3>
          <p className="text-xs text-[#747B86] mt-0.5">
            Both exam modes align strictly with Union Public Service Commission (UPSC) examination standards.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Prelims Examination (Soft Blue Theme) */}
          <div className="group relative rounded-3xl p-6 sm:p-7 border-2 border-[#D5DCFB] hover:border-[#257AF3] bg-gradient-to-b from-[#F7FAFF] to-white shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-13 h-13 rounded-2xl bg-[#E7EFFC] text-[#257AF3] flex items-center justify-center shadow-xs">
                  <CheckSquare className="w-6 h-6" />
                </div>
                <span className="px-3 py-1 rounded-full bg-[#E7EFFC] text-[#257AF3] text-xs font-extrabold uppercase tracking-wider">
                  Objective MCQ
                </span>
              </div>

              <div>
                <h4 className="text-xl font-black text-[#202124] group-hover:text-[#257AF3] transition-colors">
                  Prelims Examination
                </h4>
                <p className="text-xs sm:text-sm text-[#5B6270] mt-1.5 leading-relaxed">
                  Real-time proctored simulator with official UPSC negative marking, countdown timer, question-jumping palette, and instant answer keys with detailed explanations.
                </p>
              </div>

              {/* Key Exam Details */}
              <div className="space-y-2.5 pt-2">
                <div className="flex items-center justify-between text-xs py-1.5 border-b border-gray-100">
                  <span className="text-[#747B86] flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-blue-500" />
                    Total Questions
                  </span>
                  <span className="font-bold text-[#202124]">{chapter.prelimsQuestionsCount} MCQs</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1.5 border-b border-gray-100">
                  <span className="text-[#747B86] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-500" />
                    Time Limit
                  </span>
                  <span className="font-bold text-[#202124]">15 Minutes</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1.5 border-b border-gray-100">
                  <span className="text-[#747B86] flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-emerald-500" />
                    Scoring Scheme
                  </span>
                  <span className="font-bold text-[#202124]">+2.00 marks / -0.66 penalty</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1.5">
                  <span className="text-[#747B86] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
                    Review Mode
                  </span>
                  <span className="font-bold text-[#202124]">Instant Score + Full Solutions</span>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <button
                type="button"
                onClick={() => onSelectExamType('prelims')}
                className="w-full py-3.5 px-5 rounded-2xl bg-[#257AF3] hover:bg-[#1E65D0] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer group-hover:scale-[1.01]"
              >
                <span>Start Prelims Test</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Card 2: Mains Examination (Soft Lavender Theme) */}
          <div className="group relative rounded-3xl p-6 sm:p-7 border-2 border-[#E7DAFA] hover:border-[#7046DC] bg-gradient-to-b from-[#FAF8FF] to-white shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-13 h-13 rounded-2xl bg-[#F0EBFC] text-[#7046DC] flex items-center justify-center shadow-xs">
                  <FileText className="w-6 h-6" />
                </div>
                <span className="px-3 py-1 rounded-full bg-[#F0EBFC] text-[#7046DC] text-xs font-extrabold uppercase tracking-wider">
                  Descriptive Writing
                </span>
              </div>

              <div>
                <h4 className="text-xl font-black text-[#202124] group-hover:text-[#7046DC] transition-colors">
                  Mains Examination
                </h4>
                <p className="text-xs sm:text-sm text-[#5B6270] mt-1.5 leading-relaxed">
                  Practice UPSC descriptive answer writing with structured directive guidelines, word-limit targets, model answer hints, and direct PDF answer sheet uploads for evaluator feedback.
                </p>
              </div>

              {/* Key Exam Details */}
              <div className="space-y-2.5 pt-2">
                <div className="flex items-center justify-between text-xs py-1.5 border-b border-purple-50">
                  <span className="text-[#747B86] flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-purple-500" />
                    Available Questions
                  </span>
                  <span className="font-bold text-[#202124]">{chapter.mainsQuestionsCount} Questions</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1.5 border-b border-purple-50">
                  <span className="text-[#747B86] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-purple-500" />
                    Suggested Time
                  </span>
                  <span className="font-bold text-[#202124]">7-10 Mins / Question</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1.5 border-b border-purple-50">
                  <span className="text-[#747B86] flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-purple-500" />
                    Marks &amp; Word Limits
                  </span>
                  <span className="font-bold text-[#202124]">10 / 15 Marks (150-250 Words)</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1.5">
                  <span className="text-[#747B86] flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5 text-purple-500" />
                    Submission Mode
                  </span>
                  <span className="font-bold text-[#202124]">Upload PDF Hand-written Copy</span>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <button
                type="button"
                onClick={() => onSelectExamType('mains')}
                className="w-full py-3.5 px-5 rounded-2xl bg-[#7046DC] hover:bg-[#5C34C5] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer group-hover:scale-[1.01]"
              >
                <span>Start Mains Writing</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
