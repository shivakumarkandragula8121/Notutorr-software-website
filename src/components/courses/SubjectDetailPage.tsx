import React, { useState } from 'react';
import {
  BookOpen,
  Clock,
  Users,
  CheckCircle2,
  Circle,
  Play,
  ArrowLeft,
  LayoutList,
  LayoutGrid,
  Search,
  ChevronRight,
  Sparkles,
  FileText,
} from 'lucide-react';
import { CourseSubject, CourseTopic, CourseLesson } from '../../types/courses';
import { CourseStorageService } from '../../services/courseStorage';
import { CourseBanner } from './CourseBanner';

interface SubjectDetailPageProps {
  subject: CourseSubject;
  onBack: () => void;
  onSelectLesson: (lessonId: string) => void;
}

export const SubjectDetailPage: React.FC<SubjectDetailPageProps> = ({
  subject,
  onBack,
  onSelectLesson,
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [searchQuery, setSearchQuery] = useState('');

  const topics: CourseTopic[] = CourseStorageService.getTopicsBySubject(subject.id);
  const lessons: CourseLesson[] = CourseStorageService.getLessonsBySubject(subject.id);
  const progress = CourseStorageService.getStudentProgress();

  const filteredTopics = topics.filter((t) => {
    if (!searchQuery.trim()) return true;
    const matchTopic = t.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchLesson = lessons.some(
      (l) => l.topicId === t.id && l.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
    return matchTopic || matchLesson;
  });

  return (
    <div className="space-y-6 select-text animate-in fade-in duration-200">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs text-[#747B86]">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-[#2563EB] hover:underline font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All Courses</span>
        </button>
        <ChevronRight className="w-3 h-3 text-slate-300" />
        <span className="font-medium text-[#202124]">{subject.title}</span>
      </div>

      {/* 16:5 Subject Specific Cover Banner */}
      <CourseBanner
        title={subject.title}
        subtitle={subject.description}
        badge={`SUBJECT CODE: ${subject.code}`}
        tagline={`${subject.totalTopics} Topics • ${subject.totalLessons} Master Lectures`}
        imageUrl={subject.coverImage}
      />

      {/* Faculty & Subject Metadata Card */}
      <div className="bg-white rounded-2xl border border-[#E8EAF0] p-6 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Faculty Bio */}
          <div className="flex items-center gap-4">
            <img
              src={subject.facultyAvatar}
              alt={subject.faculty}
              className="w-14 h-14 rounded-full object-cover border-2 border-blue-100 shadow-xs shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#747B86] uppercase font-bold tracking-wider">
                  Course Faculty
                </span>
                <span className="px-2 py-0.5 rounded bg-blue-50 text-[#2563EB] text-[10px] font-bold">
                  Verified Mentor
                </span>
              </div>
              <h3 className="text-base font-bold text-[#202124]">{subject.faculty}</h3>
              <p className="text-xs text-[#747B86]">{subject.facultyRole}</p>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 md:pt-0 border-t md:border-t-0 border-[#F0F2F5]">
            <div className="space-y-0.5">
              <span className="text-[10px] uppercase font-bold text-[#747B86]">Hours</span>
              <div className="text-base font-extrabold text-[#202124] flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#2563EB]" />
                {subject.estimatedHours}h
              </div>
            </div>
            <div className="space-y-0.5">
              <span className="text-[10px] uppercase font-bold text-[#747B86]">Topics</span>
              <div className="text-base font-extrabold text-[#202124]">
                {subject.totalTopics}
              </div>
            </div>
            <div className="space-y-0.5">
              <span className="text-[10px] uppercase font-bold text-[#747B86]">Lectures</span>
              <div className="text-base font-extrabold text-[#202124]">
                {subject.totalLessons}
              </div>
            </div>
            <div className="space-y-0.5">
              <span className="text-[10px] uppercase font-bold text-[#747B86]">Completed</span>
              <div className="text-base font-extrabold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                {subject.completedLessons}
              </div>
            </div>
          </div>
        </div>

        {/* Syllabus Coverage Tagline */}
        <div className="mt-5 pt-4 border-t border-[#F0F2F5] flex items-center gap-2 text-xs text-[#5F6368]">
          <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
          <span className="font-medium text-[#202124]">Curriculum Coverage:</span>
          <span>{subject.syllabusCoverage}</span>
        </div>
      </div>

      {/* Index Controls Bar: Search & Dual View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#747B86] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search syllabus topics & lecture titles..."
            className="w-full text-xs pl-9 pr-4 py-2.5 bg-white border border-[#E8EAF0] rounded-xl text-[#202124] placeholder-[#9AA0A6] focus:outline-none focus:ring-1 focus:ring-[#2563EB] shadow-2xs"
          />
        </div>

        {/* Dual View Toggle */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[#E8EAF0] shadow-2xs self-start sm:self-center">
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'list'
                ? 'bg-[#2563EB] text-white shadow-2xs'
                : 'text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            <LayoutList className="w-3.5 h-3.5" />
            <span>Numbered List</span>
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'grid'
                ? 'bg-[#2563EB] text-white shadow-2xs'
                : 'text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Card View</span>
          </button>
        </div>
      </div>

      {/* Topics & Lessons Index Table of Contents */}
      <div className="space-y-6">
        {filteredTopics.map((topic, tIdx) => {
          const topicLessons = lessons.filter((l) => l.topicId === topic.id);

          return (
            <div
              key={topic.id}
              className="bg-white rounded-2xl border border-[#E8EAF0] p-6 shadow-2xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F0F2F5] pb-3">
                <div>
                  <h3 className="text-base font-bold text-[#202124]">
                    {topic.title}
                  </h3>
                  <p className="text-xs text-[#747B86] mt-0.5">
                    {topic.description}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#2563EB] px-2.5 py-1 rounded-md bg-blue-50 self-start sm:self-center">
                  {topicLessons.length} Lectures
                </span>
              </div>

              {/* LIST VIEW */}
              {viewMode === 'list' ? (
                <div className="divide-y divide-[#F0F2F5]">
                  {topicLessons.map((lesson) => {
                    const isCompleted = progress.completedLessonIds.includes(lesson.id);

                    return (
                      <div
                        key={lesson.id}
                        onClick={() => onSelectLesson(lesson.id)}
                        className="py-3.5 flex items-center justify-between gap-4 group cursor-pointer hover:bg-slate-50/70 -mx-3 px-3 rounded-xl transition-colors"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              CourseStorageService.toggleLessonCompleted(lesson.id);
                            }}
                            className="text-slate-400 group-hover:text-[#2563EB] transition-colors shrink-0"
                          >
                            {isCompleted ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-50" />
                            ) : (
                              <Play className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB]" />
                            )}
                          </button>

                          <div className="min-w-0">
                            <span className="text-xs md:text-sm font-semibold text-[#202124] group-hover:text-[#2563EB] transition-colors block truncate">
                              {lesson.title}
                            </span>
                            <div className="flex items-center gap-2 text-[11px] text-[#747B86] mt-0.5">
                              <span>Duration: {lesson.durationFormatted}</span>
                              <span>•</span>
                              <span>Faculty: {lesson.faculty}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="hidden sm:inline-block text-xs font-semibold text-[#2563EB] group-hover:underline">
                            Open Classroom
                          </span>
                          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* CARD VIEW */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
                  {topicLessons.map((lesson) => {
                    const isCompleted = progress.completedLessonIds.includes(lesson.id);

                    return (
                      <div
                        key={lesson.id}
                        onClick={() => onSelectLesson(lesson.id)}
                        className="bg-[#F8F9FA] rounded-xl border border-[#E8EAF0] p-4 flex flex-col justify-between gap-3 group cursor-pointer hover:border-blue-300 hover:bg-white transition-all shadow-2xs"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[10px] font-bold text-[#747B86] uppercase">
                              Lecture {lesson.lessonNumber}
                            </span>
                            {isCompleted && (
                              <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                Completed
                              </span>
                            )}
                          </div>
                          <h4 className="text-xs sm:text-sm font-bold text-[#202124] group-hover:text-[#2563EB] leading-snug line-clamp-2">
                            {lesson.title}
                          </h4>
                        </div>

                        <div className="pt-2 border-t border-[#E8EAF0] flex items-center justify-between text-[11px] text-[#747B86]">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {lesson.durationFormatted}
                          </span>
                          <span className="text-[#2563EB] font-bold flex items-center gap-0.5">
                            Watch <ChevronRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
