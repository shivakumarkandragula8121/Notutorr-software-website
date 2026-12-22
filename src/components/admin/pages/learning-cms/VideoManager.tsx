import React, { useState, useEffect } from 'react';
import {
  Video,
  Plus,
  Trash2,
  Edit2,
  Eye,
  Search,
  Save,
  X,
} from 'lucide-react';
import { learningSpaceCmsService } from '../../../../services/learningSpaceCmsService';

interface VideoManagerProps {
  subjects: any[];
  modules: any[];
  chapters: any[];
  onNotify: (msg: string) => void;
}

const PLANS = [
  { id: 'Free', label: 'Free' },
  { id: 'Basic', label: 'Essential' },
  { id: 'Pro', label: 'Pro Scholar' },
  { id: 'Premium', label: 'Premium Officer' },
];

export const VideoManager: React.FC<VideoManagerProps> = ({
  subjects,
  modules,
  chapters,
  onNotify,
}) => {
  const [videos, setVideos] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [previewVideo, setPreviewVideo] = useState<any | null>(null);

  const [form, setForm] = useState<any>({
    id: '',
    subjectId: subjects[0]?.id || '',
    moduleId: '',
    chapterId: '',
    title: '',
    description: '',
    faculty: 'Notutorr IAS Faculty',
    duration: '45:00',
    thumbnailUrl: '',
    videoSource: '',
    storageKey: '',
    sortOrder: 0,
    status: 'draft',
    allowedPlans: ['Premium'],
  });

  const filteredModules = modules.filter((m) => m.subject_id === form.subjectId);
  const filteredChapters = chapters.filter((c) => c.module_id === form.moduleId);

  useEffect(() => {
    if (!form.subjectId && subjects[0]?.id) setForm((f: any) => ({ ...f, subjectId: subjects[0].id }));
  }, [subjects, form.subjectId]);

  useEffect(() => {
    if (!form.moduleId && filteredModules[0]?.id) setForm((f: any) => ({ ...f, moduleId: filteredModules[0].id }));
  }, [form.subjectId, filteredModules, form.moduleId]);

  useEffect(() => {
    if (!form.chapterId && filteredChapters[0]?.id) setForm((f: any) => ({ ...f, chapterId: filteredChapters[0].id }));
  }, [form.moduleId, filteredChapters, form.chapterId]);

  const load = async () => {
    const params: Record<string, string> = {};
    if (statusFilter) params.status = statusFilter;
    if (search.trim()) params.search = search.trim();
    const list = await learningSpaceCmsService.listVideos(params);
    setVideos(list);
  };

  useEffect(() => {
    load();
  }, [statusFilter, search]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.subjectId || !form.moduleId || !form.chapterId) {
      alert('Title, Subject, Module, and Chapter are required.');
      return;
    }
    await learningSpaceCmsService.saveVideo(form);
    onNotify('Video lecture saved!');
    setShowForm(false);
    setForm((f: any) => ({ ...f, id: '', title: '', description: '', videoSource: '', storageKey: '' }));
    await load();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this video lecture?')) return;
    await learningSpaceCmsService.deleteVideo(id);
    onNotify('Video deleted');
    await load();
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search video lectures..."
              className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 w-56"
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50">
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showForm ? 'Close Form' : 'Add Video Lecture'}</span>
        </button>
      </div>

      {/* Add / Edit Video Form */}
      {showForm && (
        <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 text-xs">
          <h3 className="text-sm font-bold text-slate-900">
            {form.id ? 'Edit Video Lecture' : 'Add Video Lecture'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value, moduleId: '', chapterId: '' })} className="px-3 py-2 rounded-xl border border-slate-200">
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select value={form.moduleId} onChange={(e) => setForm({ ...form, moduleId: e.target.value, chapterId: '' })} className="px-3 py-2 rounded-xl border border-slate-200">
              {filteredModules.map((m) => <option key={m.id} value={m.id}>Mod {m.module_number}: {m.title}</option>)}
            </select>
            <select value={form.chapterId} onChange={(e) => setForm({ ...form, chapterId: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200">
              {filteredChapters.map((c) => <option key={c.id} value={c.id}>Ch {c.chapter_number}: {c.title}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Video Lecture Title" className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 font-semibold" />
            <input type="text" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="Duration (e.g. 42:15)" className="px-3 py-2 rounded-xl border border-slate-200" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input type="text" value={form.videoSource} onChange={(e) => setForm({ ...form, videoSource: e.target.value })} placeholder="Protected Video URL (Embed / MP4)" className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200" />
            <input type="text" value={form.storageKey} onChange={(e) => setForm({ ...form, storageKey: e.target.value })} placeholder="Supabase Storage Key (optional)" className="px-3 py-2 rounded-xl border border-slate-200" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input type="text" value={form.faculty} onChange={(e) => setForm({ ...form, faculty: e.target.value })} placeholder="Faculty Name" className="px-3 py-2 rounded-xl border border-slate-200" />
            <input type="text" value={form.thumbnailUrl} onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })} placeholder="Thumbnail URL (optional)" className="px-3 py-2 rounded-xl border border-slate-200" />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} placeholder="Seq" className="px-3 py-2 rounded-xl border border-slate-200" />
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 font-bold">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Lecture description" className="w-full px-3 py-2 rounded-xl border border-slate-200" />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-600">Access Plans:</span>
              {PLANS.map((p) => (
                <label key={p.id} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={(form.allowedPlans || []).includes(p.id)}
                    onChange={() => {
                      const curr = form.allowedPlans || [];
                      setForm({
                        ...form,
                        allowedPlans: curr.includes(p.id)
                          ? curr.filter((x: string) => x !== p.id)
                          : [...curr, p.id],
                      });
                    }}
                  />
                  <span>{p.label}</span>
                </label>
              ))}
            </div>
            <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-1.5 cursor-pointer">
              <Save className="w-3.5 h-3.5" />
              <span>Save Video</span>
            </button>
          </div>
        </form>
      )}

      {/* Videos List */}
      <div className="space-y-2.5">
        {videos.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-xs text-slate-500">
            No video lectures added yet. Click &ldquo;Add Video Lecture&rdquo; to upload or link a lecture.
          </div>
        ) : (
          videos.map((v) => (
            <div key={v.id} className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Video className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${v.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                      {v.status}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">{v.duration}</span>
                    <span className="text-[11px] text-slate-400">Seq #{v.sort_order}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 truncate mt-0.5">{v.title}</h4>
                  <p className="text-[11px] text-slate-500 truncate">{v.faculty}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {v.video_source && (
                  <button type="button" onClick={() => setPreviewVideo(v)} className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer" title="Preview">
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      id: v.id,
                      subjectId: v.subject_id,
                      moduleId: v.module_id,
                      chapterId: v.chapter_id,
                      title: v.title,
                      description: v.description || '',
                      faculty: v.faculty || 'Notutorr IAS Faculty',
                      duration: v.duration || '45:00',
                      thumbnailUrl: v.thumbnail_url || '',
                      videoSource: v.video_source || '',
                      storageKey: v.storage_key || '',
                      sortOrder: v.sort_order || 0,
                      status: v.status || 'draft',
                      allowedPlans: Array.isArray(v.allowed_plans) ? v.allowed_plans : ['Premium'],
                    });
                    setShowForm(true);
                  }}
                  className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                  title="Edit"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => handleDelete(v.id)} className="p-2 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 cursor-pointer" title="Delete">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Preview Modal */}
      {previewVideo && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-slate-900 text-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold">{previewVideo.title}</span>
              <button type="button" onClick={() => setPreviewVideo(null)} className="p-1 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="aspect-video bg-black flex items-center justify-center">
              {previewVideo.video_source?.includes('youtube') || previewVideo.video_source?.includes('vimeo') ? (
                <iframe src={previewVideo.video_source} className="w-full h-full border-0" allowFullScreen />
              ) : (
                <video src={previewVideo.video_source} controls className="w-full h-full" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
