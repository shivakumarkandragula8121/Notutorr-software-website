import React, { useState } from 'react';
import {
  PenTool,
  Landmark,
  Scale,
  TrendingUp,
  Compass,
  Languages,
  GraduationCap,
  Users,
  BookOpen,
  ArrowRight,
  Search,
  SlidersHorizontal,
  Shield,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { CoursePaper, CourseSubject } from '../../types/courses';
import { CourseStorageService } from '../../services/courseStorage';
import { CourseBanner } from './CourseBanner';

interface CourseHomepageProps {
  onSelectPaper: (paperId: string) => void;
  onSelectSubject: (subject: CourseSubject) => void;
  onOpenClassroom: (paperId?: string, subjectId?: string, lessonId?: string) => void;
  onOpenAdminManager: () => void;
}

export const CourseHomepage: React.FC<CourseHomepageProps> = ({
  onSelectPaper,
  onSelectSubject,
  onOpenClassroom,
  onOpenAdminManager,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const papers: CoursePaper[] = CourseStorageService.getPapers();
  const allSubjects: CourseSubject[] = CourseStorageService.getSubjects();

  const getPaperIcon = (code: string) => {
    const props = { className: 'w-5 h-5 text-[#2563EB]' };
    switch (code) {
      case 'ESSAY':
        return <PenTool {...props} />;
      case 'GS-1':
        return <Landmark {...props} />;
      case 'GS-2':
        return <Scale {...props} />;
      case 'GS-3':
        return <TrendingUp {...props} />;
      case 'GS-4':
        return <Compass {...props} />;
      case 'LANGUAGES':
        return <Languages {...props} />;
      case 'OPTIONAL':
      case 'OPTIONAL SUBJECTS':
        return <GraduationCap {...props} />;
      default:
        return <BookOpen {...props} />;
    }
  };

  const filteredPapers = papers.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const matchPaper =
      p.title.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q);
    const matchSubject = allSubjects.some(
      (s) => s.paperId === p.id && s.title.toLowerCase().includes(q)
    );
    return matchPaper || matchSubject;
  });

  return (
    <div className="space-y-7 select-text animate-in fade-in duration-200">
      {/* 16:5 Aspect Ratio Cover Image Banner */}
      <CourseBanner
        title="EXPLORE YOUR COURSES"
        subtitle="Complete UPSC CSE Syllabus Coverage: 7 Core Curriculums, 30+ Subjects, and 800+ Master Lectures"
        badge="UPSC CSE 2027 CURRICULUM"
        tagline="Standard Academic Knowledge Architecture"
        imageUrl="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1600&q=80"
      />

      {/* Action Bar: Search, Quick Classroom Entry & Admin Management */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#747B86] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search papers, subjects, or lecture themes..."
            className="w-full text-xs pl-9 pr-4 py-2.5 bg-white border border-[#E8EAF0] rounded-xl text-[#202124] placeholder-[#9AA0A6] focus:outline-none focus:ring-1 focus:ring-[#2563EB] shadow-2xs"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 self-start sm:self-center">
          <button
            onClick={() => onOpenClassroom('paper-gs2', 'subj-gs2-polity', 'lesson-pol-101')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 transition-colors shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Open Active Classroom</span>
          </button>

          <button
            onClick={onOpenAdminManager}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E8EAF0] text-[#5F6368] hover:text-[#202124] hover:bg-slate-50 text-xs font-semibold transition-colors shadow-2xs"
            title="Manage courses, topics, and lectures"
          >
            <Shield className="w-3.5 h-3.5 text-amber-600" />
            <span>Course Manager</span>
          </button>
        </div>
      </div>

      {/* 7 MAIN CATEGORY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredPapers.map((paper) => {
          const paperSubjects = allSubjects.filter(
            (s) => s.paperId === paper.id && s.status !== 'archived'
          );
          const percent = Math.round(
            (paper.completedLessons / Math.max(1, paper.totalLessons)) * 100
          );

          return (
            <div
              key={paper.id}
              className="bg-white rounded-2xl border border-[#E8EAF0] p-6 flex flex-col justify-between hover:border-blue-300 hover:shadow-sm transition-all group shadow-2xs"
            >
              <div>
                {/* Header: Minimal Icon + Status Tag */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50/80 border border-blue-100 flex items-center justify-center">
                    {getPaperIcon(paper.code)}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                      Published
                    </span>
                    <span className="text-[11px] font-mono font-bold text-[#747B86]">
                      {paper.paperNumber}
                    </span>
                  </div>
                </div>

                {/* Title & Subtitle */}
                <h3 className="text-base font-extrabold text-[#202124] group-hover:text-[#2563EB] transition-colors leading-snug">
                  {paper.title}
                </h3>
                <p className="text-xs text-[#5F6368] mt-1.5 line-clamp-2 leading-relaxed">
                  {paper.subtitle}
                </p>

                {/* Key Statistics */}
                <div className="mt-5 grid grid-cols-2 gap-2 text-xs bg-[#F8F9FA] p-3 rounded-xl border border-[#E8EAF0]">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-[#747B86] uppercase font-bold">
                      Subjects
                    </span>
                    <div className="text-xs font-bold text-[#202124]">
                      {paperSubjects.length} Disciplines
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-[#747B86] uppercase font-bold">
                      Lectures
                    </span>
                    <div className="text-xs font-bold text-[#202124]">
                      {paper.totalLessons} Sessions
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-[#747B86]">Course Progress</span>
                    <span className="text-[#2563EB]">{percent}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#EEF0F4] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB] rounded-full transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                {/* Enrolled Students */}
                <div className="mt-4 flex items-center gap-1.5 text-xs text-[#747B86]">
                  <Users className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>{paper.enrolledStudentsCount.toLocaleString()} enrolled aspirants</span>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="mt-6 pt-4 border-t border-[#F0F2F5] flex items-center justify-between gap-2">
                <button
                  onClick={() => {
                    if (paperSubjects.length > 0) {
                      onSelectSubject(paperSubjects[0]);
                    } else {
                      onOpenClassroom(paper.id);
                    }
                  }}
                  className="text-xs font-bold text-[#2563EB] hover:underline flex items-center gap-1"
                >
                  <span>Explore Subjects</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => onOpenClassroom(paper.id)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-[#2563EB] hover:text-white text-xs font-semibold text-[#202124] transition-all flex items-center gap-1.5 shadow-2xs"
                >
                  <span>Watch Lessons</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
