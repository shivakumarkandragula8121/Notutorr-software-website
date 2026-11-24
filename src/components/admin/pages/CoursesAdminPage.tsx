import React, { useState } from 'react';
import { AdminCourse, AdminCourseModule } from '../../../types/admin';
import { adminService } from '../../../services/adminService';
import {
  GraduationCap,
  Plus,
  Trash2,
  Edit2,
  Video,
  FileText,
  Star,
  Users,
  ExternalLink,
  Check,
  X,
  PlayCircle,
} from 'lucide-react';

export const CoursesAdminPage: React.FC = () => {
  const [courses, setCourses] = useState<AdminCourse[]>(() => adminService.getConfig().courses);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<AdminCourse['category']>('Foundation');
  const [instructor, setInstructor] = useState('');
  const [thumbnail, setThumbnail] = useState('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80');
  const [description, setDescription] = useState('');
  const [requiredPlan, setRequiredPlan] = useState<'Free' | 'Basic' | 'Pro' | 'Premium'>('Premium');
  const [videoUrl, setVideoUrl] = useState('https://www.youtube.com/embed/dQw4w9WgXcQ');
  const [firstLectureTitle, setFirstLectureTitle] = useState('Introduction & Syllabus Orientation');
  const [firstPdfTitle, setFirstPdfTitle] = useState('Syllabus_Breakdown_Guide.pdf');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !instructor.trim()) return;

    const newModule: AdminCourseModule = {
      id: `mod-${Date.now()}`,
      title: 'Module 1: Core Syllabus & Conceptual Foundation',
      lectures: [
        {
          id: `lec-${Date.now()}`,
          title: firstLectureTitle || 'Lecture 1: Foundation Concept',
          durationMinutes: 60,
          videoUrl: videoUrl || 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          pdfTitle: firstPdfTitle || 'Lecture_Summary.pdf',
          isFreePreview: true,
        },
      ],
    };

    const created = adminService.addCourse({
      title: title.trim(),
      category,
      instructor: instructor.trim(),
      thumbnail: thumbnail || 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80',
      rating: 4.9,
      enrolledStudentsCount: 1,
      description: description.trim() || 'Comprehensive course designed for UPSC CSE aspirants.',
      requiredPlan,
      modules: [newModule],
    });

    setCourses(adminService.getConfig().courses);
    setIsAddModalOpen(false);
    showToast(`Course "${created.title}" published live!`);

    // Reset form
    setTitle('');
    setInstructor('');
    setDescription('');
  };

  const handleDeleteCourse = (id: string, courseTitle: string) => {
    if (window.confirm(`Are you sure you want to delete course "${courseTitle}"?`)) {
      adminService.deleteCourse(id);
      setCourses(adminService.getConfig().courses);
      showToast('Course removed successfully');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">🎓</span>
            <h1 className="text-xl font-bold text-[#0F172A] tracking-tight">Notutorr Courses Manager</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Manage course curriculum, video lecture URLs, attached PDF study materials, and faculty assignments.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Course</span>
        </button>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {courses.map((course) => (
          <div
            key={course.id}
            className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs hover:shadow-md transition-shadow flex flex-col"
          >
            {/* Thumbnail */}
            <div className="relative h-44 bg-slate-900 overflow-hidden">
              <img
                src={course.thumbnail}
                alt={course.title}
                className="w-full h-full object-cover opacity-90"
              />
              <div className="absolute top-3 left-3 flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/90 text-slate-800 backdrop-blur-xs">
                  {course.category}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white ${
                  course.requiredPlan === 'Premium' ? 'bg-amber-600' : course.requiredPlan === 'Pro' ? 'bg-purple-600' : 'bg-blue-600'
                }`}>
                  {course.requiredPlan} Plan
                </span>
              </div>

              <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-black/70 backdrop-blur-xs px-2 py-0.5 rounded-lg text-white text-[11px] font-medium">
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                <span>{course.rating}</span>
                <span className="text-slate-400">({course.enrolledStudentsCount})</span>
              </div>
            </div>

            {/* Content */}
            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900 line-clamp-1">{course.title}</h3>
                <p className="text-xs text-[#2563EB] font-medium mt-0.5">{course.instructor}</p>
                <p className="text-[11px] text-slate-500 line-clamp-2 mt-1.5">{course.description}</p>
              </div>

              {/* Modules breakdown */}
              <div className="p-2.5 rounded-xl bg-[#FAFBFD] border border-slate-100 space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
                  <span>Modules & Lectures</span>
                  <span>{course.modules.length} Module(s)</span>
                </div>
                {course.modules.map((m) => (
                  <div key={m.id} className="text-[11px] text-slate-700 flex items-center justify-between">
                    <span className="font-medium truncate">{m.title}</span>
                    <span className="text-slate-400 shrink-0">{m.lectures.length} lecture(s)</span>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-400">
                  Updated: {new Date(course.updatedAt).toLocaleDateString()}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleDeleteCourse(course.id, course.title)}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    title="Delete Course"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Course Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-[#FAFBFD]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
                  <Plus className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-slate-800">Add New Notutorr Course</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCourse} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Course Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Modern Indian History & National Movement"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as AdminCourse['category'])}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] bg-white cursor-pointer"
                  >
                    <option value="Foundation">Foundation</option>
                    <option value="Optional">Optional Subject</option>
                    <option value="Mains Mentorship">Mains Mentorship</option>
                    <option value="Prelims Sprint">Prelims Sprint</option>
                    <option value="Ethics & Essay">Ethics & Essay</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Required Subscription</label>
                  <select
                    value={requiredPlan}
                    onChange={(e) => setRequiredPlan(e.target.value as AdminCourse['requiredPlan'])}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] bg-white cursor-pointer"
                  >
                    <option value="Premium">Premium Plan (₹499/mo)</option>
                    <option value="Pro">Pro Plan (₹249/mo)</option>
                    <option value="Basic">Basic Plan (₹99/mo)</option>
                    <option value="Free">Free Open Course</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Senior Instructor / Faculty *</label>
                <input
                  type="text"
                  value={instructor}
                  onChange={(e) => setInstructor(e.target.value)}
                  placeholder="e.g. Dr. K. Radhakrishnan, Former Faculty"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB]"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Thumbnail Image URL</label>
                <input
                  type="text"
                  value={thumbnail}
                  onChange={(e) => setThumbnail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Course Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Key focus areas, syllabus coverage, and learning objectives..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB]"
                />
              </div>

              {/* Module & Video Lecture */}
              <div className="p-3 bg-[#FAFBFD] border border-slate-200 rounded-xl space-y-2">
                <span className="font-bold text-slate-700 block">Initial Video Lecture & PDF Attachment</span>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">First Lecture Title</label>
                  <input
                    type="text"
                    value={firstLectureTitle}
                    onChange={(e) => setFirstLectureTitle(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Video Embed URL (YouTube/Vimeo/HLS)</label>
                  <input
                    type="text"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Attached Classroom PDF Filename</label>
                  <input
                    type="text"
                    value={firstPdfTitle}
                    onChange={(e) => setFirstPdfTitle(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-semibold shadow-xs"
                >
                  Publish Course Live
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white text-xs px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 z-50 animate-in fade-in slide-in-from-bottom-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
