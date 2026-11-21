import React, { useState } from 'react';
import {
  Shield,
  Plus,
  Trash2,
  Archive,
  Edit2,
  Check,
  X,
  AlertTriangle,
  Layers,
  BookOpen,
  FolderTree,
  Video,
  FileText,
  RotateCcw,
} from 'lucide-react';
import {
  CoursePaper,
  CourseSubject,
  CourseTopic,
  CourseLesson,
} from '../../types/courses';
import { CourseStorageService } from '../../services/courseStorage';

interface AdminCourseManagerProps {
  isOpen: boolean;
  onClose: () => void;
  onRefreshData: () => void;
}

export const AdminCourseManager: React.FC<AdminCourseManagerProps> = ({
  isOpen,
  onClose,
  onRefreshData,
}) => {
  const [activeTab, setActiveTab] = useState<'papers' | 'subjects' | 'topics' | 'lessons'>('lessons');

  // Local state for items
  const [papers, setPapers] = useState<CoursePaper[]>(() => CourseStorageService.getPapers());
  const [subjects, setSubjects] = useState<CourseSubject[]>(() => CourseStorageService.getSubjects());
  const [topics, setTopics] = useState<CourseTopic[]>(() => CourseStorageService.getTopics());
  const [lessons, setLessons] = useState<CourseLesson[]>(() => CourseStorageService.getLessons());

  // Edit / Create Dialog states
  const [isEditingLesson, setIsEditingLesson] = useState<boolean>(false);
  const [editingLessonData, setEditingLessonData] = useState<Partial<CourseLesson>>({
    title: '',
    durationFormatted: '45 mins',
    durationMinutes: 45,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
    faculty: 'Dr. M. S. Venkatesh',
    facultyRole: 'Constitutional Jurist & Senior Mentor',
    status: 'published',
  });

  const [isEditingTopic, setIsEditingTopic] = useState<boolean>(false);
  const [editingTopicData, setEditingTopicData] = useState<Partial<CourseTopic>>({
    title: '',
    description: '',
    status: 'published',
  });

  const [isEditingSubject, setIsEditingSubject] = useState<boolean>(false);
  const [editingSubjectData, setEditingSubjectData] = useState<Partial<CourseSubject>>({
    title: '',
    code: 'POLITY',
    faculty: 'Senior Faculty',
    facultyRole: 'UPSC Faculty',
    description: '',
    status: 'published',
  });

  // Deletion safety dialog state
  const [deleteSafetyWarning, setDeleteSafetyWarning] = useState<{
    targetType: 'paper' | 'subject' | 'lesson';
    targetId: string;
    targetName: string;
    warningMessage: string;
    canHardDelete: boolean;
  } | null>(null);

  if (!isOpen) return null;

  const handleSaveLesson = () => {
    if (!editingLessonData.title || !editingLessonData.subjectId || !editingLessonData.topicId) {
      alert('Please fill in Lesson Title, Subject, and Topic.');
      return;
    }

    const newLesson: CourseLesson = {
      id: editingLessonData.id || `lesson-${Date.now()}`,
      topicId: editingLessonData.topicId,
      subjectId: editingLessonData.subjectId,
      paperId: editingLessonData.paperId || 'paper-gs2',
      title: editingLessonData.title,
      lessonNumber: editingLessonData.lessonNumber || lessons.length + 1,
      durationMinutes: editingLessonData.durationMinutes || 45,
      durationFormatted: editingLessonData.durationFormatted || '45 mins',
      videoUrl: editingLessonData.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      thumbnailUrl: editingLessonData.thumbnailUrl || 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
      faculty: editingLessonData.faculty || 'Senior Faculty',
      facultyRole: editingLessonData.facultyRole || 'UPSC Mentor',
      keyHighlights: editingLessonData.keyHighlights || ['Constitutional analysis', 'Exam insights'],
      order: editingLessonData.order || lessons.length + 1,
      status: editingLessonData.status || 'published',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    CourseStorageService.updateLesson(newLesson);
    setLessons(CourseStorageService.getLessons());
    setIsEditingLesson(false);
    onRefreshData();
  };

  const handleSaveTopic = () => {
    if (!editingTopicData.title || !editingTopicData.subjectId) {
      alert('Please fill in Topic Title and Subject.');
      return;
    }

    const newTopic: CourseTopic = {
      id: editingTopicData.id || `topic-${Date.now()}`,
      subjectId: editingTopicData.subjectId,
      paperId: editingTopicData.paperId || 'paper-gs2',
      title: editingTopicData.title,
      order: editingTopicData.order || topics.length + 1,
      description: editingTopicData.description || 'Core UPSC syllabus domain',
      status: editingTopicData.status || 'published',
    };

    CourseStorageService.updateTopic(newTopic);
    setTopics(CourseStorageService.getTopics());
    setIsEditingTopic(false);
    onRefreshData();
  };

  const handleSaveSubject = () => {
    if (!editingSubjectData.title || !editingSubjectData.paperId) {
      alert('Please fill in Subject Title and Paper.');
      return;
    }

    const newSubj: CourseSubject = {
      id: editingSubjectData.id || `subj-${Date.now()}`,
      paperId: editingSubjectData.paperId,
      code: editingSubjectData.code || 'SUBJ',
      title: editingSubjectData.title,
      faculty: editingSubjectData.faculty || 'Senior Faculty',
      facultyRole: editingSubjectData.facultyRole || 'UPSC Mentor',
      facultyAvatar:
        editingSubjectData.facultyAvatar ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      coverImage:
        editingSubjectData.coverImage ||
        'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80',
      description: editingSubjectData.description || 'Comprehensive syllabus coverage',
      syllabusCoverage: editingSubjectData.syllabusCoverage || '100% UPSC CSE syllabus aligned',
      estimatedHours: editingSubjectData.estimatedHours || 40,
      totalTopics: editingSubjectData.totalTopics || 5,
      totalLessons: editingSubjectData.totalLessons || 20,
      completedLessons: editingSubjectData.completedLessons || 0,
      status: editingSubjectData.status || 'published',
      order: editingSubjectData.order || subjects.length + 1,
    };

    CourseStorageService.updateSubject(newSubj);
    setSubjects(CourseStorageService.getSubjects());
    setIsEditingSubject(false);
    onRefreshData();
  };

  const handleAttemptDeleteSubject = (subj: CourseSubject) => {
    const safety = CourseStorageService.checkSubjectDeletionSafety(subj.id);
    if (!safety.canHardDelete) {
      setDeleteSafetyWarning({
        targetType: 'subject',
        targetId: subj.id,
        targetName: subj.title,
        warningMessage: safety.reason || 'This subject has active contents.',
        canHardDelete: false,
      });
    } else {
      CourseStorageService.archiveSubject(subj.id);
      setSubjects(CourseStorageService.getSubjects());
      onRefreshData();
    }
  };

  const handleArchiveTarget = (id: string, type: 'subject' | 'lesson') => {
    if (type === 'subject') {
      CourseStorageService.archiveSubject(id);
      setSubjects(CourseStorageService.getSubjects());
    } else if (type === 'lesson') {
      CourseStorageService.archiveLesson(id);
      setLessons(CourseStorageService.getLessons());
    }
    setDeleteSafetyWarning(null);
    onRefreshData();
  };

  const handleResetSeeds = () => {
    if (confirm('Reset all course hierarchy to official UPSC seed content?')) {
      CourseStorageService.resetToDefaultSeeds();
      setPapers(CourseStorageService.getPapers());
      setSubjects(CourseStorageService.getSubjects());
      setTopics(CourseStorageService.getTopics());
      setLessons(CourseStorageService.getLessons());
      onRefreshData();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none">
      <div className="bg-white rounded-2xl border border-[#E8EAF0] shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E8EAF0] flex items-center justify-between bg-[#F8F9FA]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-[#202124]">
                  Learning Space Course Management Admin Panel
                </h2>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                  Live DB
                </span>
              </div>
              <p className="text-xs text-[#747B86]">
                Configure Papers, Subjects, Topics, Video Lectures, and Learning Resources.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleResetSeeds}
              className="px-3 py-1.5 rounded-lg border border-[#E8EAF0] text-xs font-semibold text-[#5F6368] hover:text-[#202124] hover:bg-slate-100 flex items-center gap-1.5"
              title="Reset to default seeds"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Seeds</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-[#202124] hover:bg-slate-200/60"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 px-6 pt-4 border-b border-[#E8EAF0] text-xs">
          <button
            onClick={() => setActiveTab('lessons')}
            className={`pb-3 font-semibold border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'lessons'
                ? 'border-[#2563EB] text-[#2563EB]'
                : 'border-transparent text-[#747B86] hover:text-[#202124]'
            }`}
          >
            <Video className="w-4 h-4" />
            Lectures ({lessons.length})
          </button>
          <button
            onClick={() => setActiveTab('topics')}
            className={`pb-3 font-semibold border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'topics'
                ? 'border-[#2563EB] text-[#2563EB]'
                : 'border-transparent text-[#747B86] hover:text-[#202124]'
            }`}
          >
            <FolderTree className="w-4 h-4" />
            Topics ({topics.length})
          </button>
          <button
            onClick={() => setActiveTab('subjects')}
            className={`pb-3 font-semibold border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'subjects'
                ? 'border-[#2563EB] text-[#2563EB]'
                : 'border-transparent text-[#747B86] hover:text-[#202124]'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Subjects ({subjects.length})
          </button>
          <button
            onClick={() => setActiveTab('papers')}
            className={`pb-3 font-semibold border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'papers'
                ? 'border-[#2563EB] text-[#2563EB]'
                : 'border-transparent text-[#747B86] hover:text-[#202124]'
            }`}
          >
            <Layers className="w-4 h-4" />
            Papers ({papers.length})
          </button>
        </div>

        {/* Tab Contents */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {/* LESSONS TAB */}
          {activeTab === 'lessons' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#5F6368] font-medium">
                  Manage master video lectures, durations, and attached learning modules.
                </span>
                <button
                  onClick={() => {
                    setEditingLessonData({
                      title: '',
                      paperId: papers[1]?.id || 'paper-gs2',
                      subjectId: subjects[0]?.id || 'subj-gs2-polity',
                      topicId: topics[0]?.id || 'topic-pol-1',
                      durationFormatted: '50 mins',
                      faculty: 'Dr. M. S. Venkatesh',
                    });
                    setIsEditingLesson(true);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-blue-700 flex items-center gap-1.5 shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Lecture</span>
                </button>
              </div>

              {/* Lessons Table */}
              <div className="rounded-xl border border-[#E8EAF0] overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8F9FA] text-[#747B86] font-semibold border-b border-[#E8EAF0]">
                    <tr>
                      <th className="px-4 py-3">Lecture Title</th>
                      <th className="px-4 py-3">Subject</th>
                      <th className="px-4 py-3">Duration</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EAF0]">
                    {lessons.map((lesson) => {
                      const subj = subjects.find((s) => s.id === lesson.subjectId);
                      return (
                        <tr key={lesson.id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-semibold text-[#202124]">
                            {lesson.title}
                          </td>
                          <td className="px-4 py-3 text-[#5F6368]">
                            {subj?.code || 'GS-2'}
                          </td>
                          <td className="px-4 py-3 text-[#5F6368]">
                            {lesson.durationFormatted}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                lesson.status === 'published'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {lesson.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right space-x-1">
                            <button
                              onClick={() => {
                                setEditingLessonData(lesson);
                                setIsEditingLesson(true);
                              }}
                              className="p-1 rounded hover:bg-slate-200 text-[#2563EB]"
                              title="Edit Lesson"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleArchiveTarget(lesson.id, 'lesson')}
                              className="p-1 rounded hover:bg-slate-200 text-slate-500"
                              title="Archive Lesson"
                            >
                              <Archive className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SUBJECTS TAB */}
          {activeTab === 'subjects' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#5F6368] font-medium">
                  Manage paper disciplines, faculties, syllabus scope, and course assignments.
                </span>
                <button
                  onClick={() => {
                    setEditingSubjectData({
                      title: '',
                      paperId: papers[0]?.id || 'paper-gs2',
                      code: 'NEW',
                      faculty: 'Senior Faculty',
                      facultyRole: 'UPSC Faculty',
                      description: 'Comprehensive subject curriculum',
                      status: 'published',
                    });
                    setIsEditingSubject(true);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-blue-700 flex items-center gap-1.5 shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Subject</span>
                </button>
              </div>

              <div className="rounded-xl border border-[#E8EAF0] overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8F9FA] text-[#747B86] font-semibold border-b border-[#E8EAF0]">
                    <tr>
                      <th className="px-4 py-3">Subject Name</th>
                      <th className="px-4 py-3">Paper</th>
                      <th className="px-4 py-3">Faculty</th>
                      <th className="px-4 py-3">Lectures</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EAF0]">
                    {subjects.map((subj) => {
                      const paper = papers.find((p) => p.id === subj.paperId);
                      return (
                        <tr key={subj.id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-semibold text-[#202124]">
                            {subj.title}
                          </td>
                          <td className="px-4 py-3 text-[#2563EB] font-bold">
                            {paper?.code || subj.paperId}
                          </td>
                          <td className="px-4 py-3 text-[#5F6368]">{subj.faculty}</td>
                          <td className="px-4 py-3 text-[#5F6368]">{subj.totalLessons}</td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700">
                              {subj.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right space-x-2">
                            <button
                              onClick={() => {
                                setEditingSubjectData(subj);
                                setIsEditingSubject(true);
                              }}
                              className="text-xs text-[#2563EB] hover:underline font-semibold"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleAttemptDeleteSubject(subj)}
                              className="text-xs text-rose-600 hover:underline font-semibold"
                            >
                              Safe Archive
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PAPERS TAB */}
          {activeTab === 'papers' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {papers.map((p) => (
                  <div key={p.id} className="bg-[#F8F9FA] p-4 rounded-xl border border-[#E8EAF0] space-y-1">
                    <span className="text-[10px] font-bold text-[#2563EB] uppercase">{p.code}</span>
                    <h4 className="text-xs font-bold text-[#202124]">{p.title}</h4>
                    <p className="text-[11px] text-[#747B86]">{p.subtitle}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TOPICS TAB */}
          {activeTab === 'topics' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#5F6368] font-medium">
                  Organize syllabus topics and lecture modules.
                </span>
                <button
                  onClick={() => {
                    setEditingTopicData({
                      title: '',
                      subjectId: subjects[0]?.id || 'subj-gs2-polity',
                      paperId: subjects[0]?.paperId || 'paper-gs2',
                      description: '',
                      status: 'published',
                    });
                    setIsEditingTopic(true);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-blue-700 flex items-center gap-1.5 shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Topic</span>
                </button>
              </div>

              <div className="space-y-2">
                {topics.map((t) => {
                  const subj = subjects.find((s) => s.id === t.subjectId);
                  return (
                    <div
                      key={t.id}
                      className="p-3.5 bg-white border border-[#E8EAF0] rounded-xl text-xs space-y-1 hover:border-blue-300 transition-colors flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-[#2563EB] text-[10px] font-bold">
                            {subj?.code || 'GS'}
                          </span>
                          <span className="font-bold text-[#202124]">{t.title}</span>
                        </div>
                        <p className="text-[#747B86]">{t.description}</p>
                      </div>

                      <button
                        onClick={() => {
                          setEditingTopicData(t);
                          setIsEditingTopic(true);
                        }}
                        className="px-2.5 py-1 rounded border border-[#E8EAF0] text-[#2563EB] font-semibold hover:bg-slate-50 shrink-0 text-xs"
                      >
                        Edit
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#E8EAF0] flex justify-end bg-[#F8F9FA]">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white border border-[#E8EAF0] text-xs font-semibold text-[#202124] hover:bg-slate-50"
          >
            Close Admin Panel
          </button>
        </div>
      </div>

      {/* CREATE / EDIT LESSON MODAL */}
      {isEditingLesson && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-2xl border border-[#E8EAF0] p-6 max-w-lg w-full space-y-4 shadow-2xl animate-in zoom-in-95">
            <h3 className="text-base font-bold text-[#202124]">
              {editingLessonData.id ? 'Edit Master Lecture' : 'Add New Master Lecture'}
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#747B86] mb-1">Lecture Title</label>
                <input
                  type="text"
                  value={editingLessonData.title || ''}
                  onChange={(e) => setEditingLessonData({ ...editingLessonData, title: e.target.value })}
                  placeholder="e.g. 07. Judicial Review & Basic Structure Doctrine"
                  className="w-full p-2.5 rounded-lg border border-[#E8EAF0] text-[#202124]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-[#747B86] mb-1">Subject</label>
                  <select
                    value={editingLessonData.subjectId || subjects[0]?.id}
                    onChange={(e) => setEditingLessonData({ ...editingLessonData, subjectId: e.target.value })}
                    className="w-full p-2 rounded-lg border border-[#E8EAF0] text-[#202124]"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#747B86] mb-1">Topic</label>
                  <select
                    value={editingLessonData.topicId || topics[0]?.id}
                    onChange={(e) => setEditingLessonData({ ...editingLessonData, topicId: e.target.value })}
                    className="w-full p-2 rounded-lg border border-[#E8EAF0] text-[#202124]"
                  >
                    {topics.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#747B86] mb-1">Duration Formatted</label>
                <input
                  type="text"
                  value={editingLessonData.durationFormatted || '55 mins'}
                  onChange={(e) => setEditingLessonData({ ...editingLessonData, durationFormatted: e.target.value })}
                  className="w-full p-2 rounded-lg border border-[#E8EAF0] text-[#202124]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#747B86] mb-1">Video Stream URL</label>
                <input
                  type="text"
                  value={editingLessonData.videoUrl || ''}
                  onChange={(e) => setEditingLessonData({ ...editingLessonData, videoUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full p-2 rounded-lg border border-[#E8EAF0] text-[#202124]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E8EAF0]">
              <button
                onClick={() => setIsEditingLesson(false)}
                className="px-3 py-1.5 rounded-lg border border-[#E8EAF0] text-xs font-semibold text-[#5F6368]"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveLesson}
                className="px-4 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-bold"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE / EDIT TOPIC MODAL */}
      {isEditingTopic && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-2xl border border-[#E8EAF0] p-6 max-w-md w-full space-y-4 shadow-2xl animate-in zoom-in-95">
            <h3 className="text-base font-bold text-[#202124]">
              {editingTopicData.id ? 'Edit Topic' : 'Add New Topic'}
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#747B86] mb-1">Topic Title</label>
                <input
                  type="text"
                  value={editingTopicData.title || ''}
                  onChange={(e) => setEditingTopicData({ ...editingTopicData, title: e.target.value })}
                  placeholder="e.g. Topic 5: Emergency Provisions"
                  className="w-full p-2.5 rounded-lg border border-[#E8EAF0] text-[#202124]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#747B86] mb-1">Subject</label>
                <select
                  value={editingTopicData.subjectId || subjects[0]?.id}
                  onChange={(e) => setEditingTopicData({ ...editingTopicData, subjectId: e.target.value })}
                  className="w-full p-2 rounded-lg border border-[#E8EAF0] text-[#202124]"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#747B86] mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingTopicData.description || ''}
                  onChange={(e) => setEditingTopicData({ ...editingTopicData, description: e.target.value })}
                  placeholder="Brief syllabus scope..."
                  className="w-full p-2 rounded-lg border border-[#E8EAF0] text-[#202124]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E8EAF0]">
              <button
                onClick={() => setIsEditingTopic(false)}
                className="px-3 py-1.5 rounded-lg border border-[#E8EAF0] text-xs font-semibold text-[#5F6368]"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveTopic}
                className="px-4 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-bold"
              >
                Save Topic
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE / EDIT SUBJECT MODAL */}
      {isEditingSubject && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-2xl border border-[#E8EAF0] p-6 max-w-lg w-full space-y-4 shadow-2xl animate-in zoom-in-95">
            <h3 className="text-base font-bold text-[#202124]">
              {editingSubjectData.id ? 'Edit Subject' : 'Add New Subject'}
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#747B86] mb-1">Subject Title</label>
                <input
                  type="text"
                  value={editingSubjectData.title || ''}
                  onChange={(e) => setEditingSubjectData({ ...editingSubjectData, title: e.target.value })}
                  placeholder="e.g. Social Justice & Vulnerable Sections"
                  className="w-full p-2.5 rounded-lg border border-[#E8EAF0] text-[#202124]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-[#747B86] mb-1">Paper</label>
                  <select
                    value={editingSubjectData.paperId || papers[0]?.id}
                    onChange={(e) => setEditingSubjectData({ ...editingSubjectData, paperId: e.target.value })}
                    className="w-full p-2 rounded-lg border border-[#E8EAF0] text-[#202124]"
                  >
                    {papers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#747B86] mb-1">Code</label>
                  <input
                    type="text"
                    value={editingSubjectData.code || 'SOC-JUST'}
                    onChange={(e) => setEditingSubjectData({ ...editingSubjectData, code: e.target.value })}
                    className="w-full p-2 rounded-lg border border-[#E8EAF0] text-[#202124]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-[#747B86] mb-1">Faculty Name</label>
                  <input
                    type="text"
                    value={editingSubjectData.faculty || ''}
                    onChange={(e) => setEditingSubjectData({ ...editingSubjectData, faculty: e.target.value })}
                    placeholder="e.g. Smt. Ananya Sen"
                    className="w-full p-2 rounded-lg border border-[#E8EAF0] text-[#202124]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#747B86] mb-1">Estimated Hours</label>
                  <input
                    type="number"
                    value={editingSubjectData.estimatedHours || 35}
                    onChange={(e) =>
                      setEditingSubjectData({ ...editingSubjectData, estimatedHours: parseInt(e.target.value) || 30 })
                    }
                    className="w-full p-2 rounded-lg border border-[#E8EAF0] text-[#202124]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#747B86] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editingSubjectData.description || ''}
                  onChange={(e) => setEditingSubjectData({ ...editingSubjectData, description: e.target.value })}
                  placeholder="Subject synopsis..."
                  className="w-full p-2 rounded-lg border border-[#E8EAF0] text-[#202124]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E8EAF0]">
              <button
                onClick={() => setIsEditingSubject(false)}
                className="px-3 py-1.5 rounded-lg border border-[#E8EAF0] text-xs font-semibold text-[#5F6368]"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSubject}
                className="px-4 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-bold"
              >
                Save Subject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETION SAFETY CHECK DIALOG */}
      {deleteSafetyWarning && (
        <div className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-black/70">
          <div className="bg-white rounded-2xl border border-rose-200 p-6 max-w-md w-full space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center font-bold">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
              </div>
              <h3 className="text-base font-bold text-[#202124]">Data Protection Alert</h3>
            </div>

            <p className="text-xs text-[#3C4043] leading-relaxed">
              {deleteSafetyWarning.warningMessage}
            </p>

            <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs text-amber-900 font-medium">
              💡 <strong>Safety Recommendation:</strong> Archive this subject instead of hard deletion to protect student watch history, notes, and test records.
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E8EAF0]">
              <button
                onClick={() => setDeleteSafetyWarning(null)}
                className="px-3 py-1.5 rounded-lg border border-[#E8EAF0] text-xs font-semibold text-[#5F6368]"
              >
                Cancel
              </button>
              <button
                onClick={() => handleArchiveTarget(deleteSafetyWarning.targetId, deleteSafetyWarning.targetType as any)}
                className="px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold"
              >
                Archive Safely
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
