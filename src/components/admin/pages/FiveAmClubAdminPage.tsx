import React, { useState, useEffect } from 'react';
import {
  Sun,
  Users,
  Image as ImageIcon,
  HeartHandshake,
  Target,
  BookOpen,
  Award,
  Shield,
  Download,
  Plus,
  Trash2,
  Save,
  Upload,
} from 'lucide-react';
import { fiveAmClubService, getFiveAmAdminHeaders } from '../../../services/fiveAmClubService';
import { resolveApiUrl } from '../../../services/apiClient';

type AdminTab =
  | 'overview'
  | 'pages'
  | 'banners'
  | 'wellness'
  | 'squads'
  | 'missions'
  | 'content'
  | 'hero'
  | 'roles';

export const FiveAmClubAdminPage: React.FC = () => {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<any>(null);
  const [missions, setMissions] = useState<any[]>([]);
  const [wellnessList, setWellnessList] = useState<any[]>([]);
  const [revisionData, setRevisionData] = useState<any>(null);
  const [rolesData, setRolesData] = useState<any>(null);
  const [msg, setMsg] = useState<string>('');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Forms
  const [newBanner, setNewBanner] = useState({ title: '', imageUrl: '', quote: 'Train Like a Hero. Rise Like an Officer.' });
  const [newMission, setNewMission] = useState({ title: '', description: '', missionType: 'custom', targetMinutes: 20, targetCount: 1 });
  const [newSubj, setNewSubj] = useState({ examId: 'UPSC', name: '', description: '' });
  const [newTopic, setNewTopic] = useState({ subjectId: '', title: '', subtopicGroup: 'Core Concepts', estimatedMinutes: 30 });
  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [topicEditor, setTopicEditor] = useState({ status: 'published', overview: '', notesMd: '', oneMinSummary: '' });
  const [newCard, setNewCard] = useState({ frontText: '', backText: '', hint: '' });
  const [newRole, setNewRole] = useState({ adminUsername: '', role: 'Content Manager' });

  const loadAll = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [ov, ms, wl, rv, rl] = await Promise.all([
        fiveAmClubService.adminGetOverview(),
        fiveAmClubService.adminGetMissions(),
        fiveAmClubService.adminGetWellness(),
        fiveAmClubService.adminGetRevisionContent(),
        fiveAmClubService.adminGetRoles(),
      ]);
      setOverview(ov.data);
      setMissions(ms.data || []);
      setWellnessList(wl.data || []);
      setRevisionData(rv.data);
      setRolesData(rl.data);
      if (rv.data?.subjects?.[0] && !newTopic.subjectId) {
        setNewTopic((p) => ({ ...p, subjectId: rv.data.subjects[0].id }));
      }
      if (rv.data?.topics?.[0] && !selectedTopicId) {
        const t0 = rv.data.topics[0].id;
        setSelectedTopicId(t0);
        const c0 = (rv.data.content || []).find((c: any) => c.topic_id === t0);
        if (c0) {
          setTopicEditor({
            status: c0.status || 'published',
            overview: c0.overview || '',
            notesMd: c0.notes_md || '',
            oneMinSummary: c0.one_min_summary || '',
          });
        }
      }
    } catch (err: any) {
      setLoadError(err?.message || 'Failed to load 5 AM Club Admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const flash = (text: string) => {
    setMsg(text);
    window.setTimeout(() => setMsg(''), 3500);
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const res = await fiveAmClubService.adminUploadImage(String(reader.result || ''), file.name);
      setNewBanner((p) => ({ ...p, imageUrl: res.url }));
      flash('Banner image uploaded.');
    };
    reader.readAsDataURL(file);
  };

  const handleExportCsv = async () => {
    try {
      const res = await fetch(resolveApiUrl('/api/five-am-club/admin/analytics/export'), {
        credentials: 'include',
        headers: getFiveAmAdminHeaders(),
      });
      if (!res.ok) {
        throw new Error(`Export failed (${res.status})`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'notutorr-5am-club-analytics.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      flash(err?.message || 'Unable to export analytics CSV.');
    }
  };

  if (loading) {
    return <div className="p-6 text-sm text-[#A6B1C2]">Loading 5 AM Club Admin Management...</div>;
  }

  if (loadError || !overview) {
    return (
      <div className="p-6 rounded-2xl bg-[#141B26] border border-rose-500/40 text-sm space-y-3">
        <div className="font-bold text-rose-300">{loadError || 'Unable to load 5 AM Club Admin Management.'}</div>
        <button
          type="button"
          onClick={loadAll}
          className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const settings = overview.settings;

  return (
    <div className="space-y-5 text-[#F4F7FC]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#141B26] border border-[#293A52] rounded-2xl p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FFB52E] to-[#5736D9] flex items-center justify-center text-white">
            <Sun className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold">The 5 AM Club — Admin Control Center</h2>
            <p className="text-xs text-[#A6B1C2]">
              Manage visibility, banners, squads, missions, wellness, revision studio, hero gifts &amp; RBAC.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="px-3.5 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Export Analytics CSV
        </button>
      </div>

      {msg && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold">
          {msg}
        </div>
      )}

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-[#141B26] p-1.5 rounded-xl border border-[#293A52]">
        {[
          { id: 'overview', label: 'Overview', icon: <Sun className="w-3.5 h-3.5" /> },
          { id: 'pages', label: 'Pages & Settings', icon: <Shield className="w-3.5 h-3.5" /> },
          { id: 'banners', label: 'Hero Images', icon: <ImageIcon className="w-3.5 h-3.5" /> },
          { id: 'wellness', label: 'Wellness', icon: <HeartHandshake className="w-3.5 h-3.5" /> },
          { id: 'squads', label: 'Squads', icon: <Users className="w-3.5 h-3.5" /> },
          { id: 'missions', label: 'Missions', icon: <Target className="w-3.5 h-3.5" /> },
          { id: 'content', label: 'Revision Content', icon: <BookOpen className="w-3.5 h-3.5" /> },
          { id: 'hero', label: 'Hero Gifts', icon: <Award className="w-3.5 h-3.5" /> },
          { id: 'roles', label: 'RBAC & Audit', icon: <Shield className="w-3.5 h-3.5" /> },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as AdminTab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
              tab === t.id ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2] hover:text-white hover:bg-[#1B293D]'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { label: 'Registered Members', val: overview.stats.registeredMembers },
            { label: "Today's Valid Check-ins", val: overview.stats.todayValidCheckins },
            { label: "Today's Missions Done", val: overview.stats.todayMissionsCompleted },
            { label: 'Completed Sessions', val: overview.stats.totalRevisionSessions },
            { label: 'Total Revision Mins', val: overview.stats.totalRevisionMinutes },
          ].map((c) => (
            <div key={c.label} className="p-4 rounded-xl bg-[#1B293D] border border-[#293A52]">
              <div className="text-[11px] text-[#A6B1C2]">{c.label}</div>
              <div className="text-2xl font-extrabold text-white mt-1">{c.val}</div>
            </div>
          ))}
        </div>
      )}

      {/* PAGES & SETTINGS */}
      {tab === 'pages' && (
        <div className="p-5 rounded-2xl bg-[#1B293D] border border-[#293A52] space-y-4 text-xs">
          <h3 className="text-sm font-bold">Module &amp; Section Visibility</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center justify-between p-3 rounded-xl bg-[#141B26] border border-[#293A52]">
              <span>Enable 5 AM Club Module</span>
              <input
                type="checkbox"
                checked={settings.moduleEnabled}
                onChange={async (e) => {
                  await fiveAmClubService.adminUpdateSettings({ moduleEnabled: e.target.checked });
                  await loadAll();
                  flash('Module status updated.');
                }}
              />
            </label>
            <label className="flex items-center justify-between p-3 rounded-xl bg-[#141B26] border border-[#293A52]">
              <span>Enable Morning Wellness Companion</span>
              <input
                type="checkbox"
                checked={settings.wellnessEnabled}
                onChange={async (e) => {
                  await fiveAmClubService.adminUpdateSettings({ wellnessEnabled: e.target.checked });
                  await loadAll();
                  flash('Wellness setting updated.');
                }}
              />
            </label>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {Object.entries(settings.pageVisibility || {}).map(([k, v]) => (
              <label key={k} className="flex items-center justify-between p-2.5 rounded-xl bg-[#141B26] border border-[#293A52]">
                <span className="capitalize">{k}</span>
                <input
                  type="checkbox"
                  checked={Boolean(v)}
                  onChange={async (e) => {
                    await fiveAmClubService.adminUpdateSettings({
                      pageVisibility: { ...settings.pageVisibility, [k]: e.target.checked },
                    });
                    await loadAll();
                    flash('Page visibility saved.');
                  }}
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {/* BANNERS */}
      {tab === 'banners' && (
        <div className="p-5 rounded-2xl bg-[#1B293D] border border-[#293A52] space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-bold">Morning Hero Artwork Library</h3>
            <select
              value={settings.heroRotationMode}
              onChange={async (e) => {
                await fiveAmClubService.adminUpdateSettings({ heroRotationMode: e.target.value });
                await loadAll();
                flash('Rotation mode updated.');
              }}
              className="px-3 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52]"
            >
              <option value="active">Active Banner</option>
              <option value="daily">Daily Rotation</option>
              <option value="date">Date-Based Rotation</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              value={newBanner.title}
              onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })}
              placeholder="Banner Title"
              className="px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52]"
            />
            <input
              value={newBanner.imageUrl}
              onChange={(e) => setNewBanner({ ...newBanner, imageUrl: e.target.value })}
              placeholder="Image URL or upload..."
              className="px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52]"
            />
            <div className="flex gap-2">
              <label className="px-3 py-2 rounded-lg bg-[#293A52] cursor-pointer inline-flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" />
                Upload
                <input type="file" accept="image/*" onChange={handleBannerUpload} className="hidden" />
              </label>
              <button
                type="button"
                onClick={async () => {
                  if (!newBanner.title || !newBanner.imageUrl) return;
                  await fiveAmClubService.adminCreateBanner(newBanner);
                  setNewBanner({ title: '', imageUrl: '', quote: 'Train Like a Hero. Rise Like an Officer.' });
                  await loadAll();
                  flash('Banner added.');
                }}
                className="px-4 py-2 rounded-lg bg-[#1677F8] font-bold"
              >
                Add Banner
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(overview.banners || []).map((b: any) => (
              <div key={b.id} className="rounded-xl overflow-hidden bg-[#141B26] border border-[#293A52]">
                <img src={b.image_url} alt={b.title} className="w-full h-28 object-cover" />
                <div className="p-3 flex items-center justify-between">
                  <div>
                    <div className="font-bold">{b.title}</div>
                    <div className="text-[11px] text-[#A6B1C2]">{b.is_active ? 'Active' : 'Disabled'}</div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        await fiveAmClubService.adminUpdateBanner(b.id, { isActive: !b.is_active });
                        await loadAll();
                      }}
                      className="px-2 py-1 rounded bg-[#293A52] text-[10px]"
                    >
                      {b.is_active ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fiveAmClubService.adminDeleteBanner(b.id);
                        await loadAll();
                      }}
                      className="p-1 text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* WELLNESS */}
      {tab === 'wellness' && (
        <div className="p-5 rounded-2xl bg-[#1B293D] border border-[#293A52] space-y-4 text-xs">
          <h3 className="text-sm font-bold">Wellness Activities &amp; Break Defaults</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {wellnessList.map((w) => (
              <div key={w.id} className="p-3.5 rounded-xl bg-[#141B26] border border-[#293A52] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold">{w.title}</span>
                  <span className="text-[#FFB52E]">{w.suggested_minutes} min</span>
                </div>
                <p className="text-[#A6B1C2]">{w.description}</p>
                <button
                  type="button"
                  onClick={async () => {
                    await fiveAmClubService.adminUpdateWellnessActivity(w.id, { isPublished: !w.is_published });
                    await loadAll();
                    flash('Wellness activity updated.');
                  }}
                  className="px-2.5 py-1 rounded bg-[#293A52] text-[11px]"
                >
                  {w.is_published ? 'Published (Click to Unpublish)' : 'Unpublished (Click to Publish)'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SQUADS */}
      {tab === 'squads' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {(overview.squads || []).map((s: any) => (
            <div key={s.id} className="p-4 rounded-xl bg-[#1B293D] border border-[#293A52] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm">{s.name}</span>
                <span className="text-[#A6B1C2]">{s.time_slot}</span>
              </div>
              <div className="text-[#A6B1C2]">Capacity: {s.capacity} &bull; Check-in Window: {s.checkin_window_minutes}m</div>
              <button
                type="button"
                onClick={async () => {
                  await fiveAmClubService.adminUpdateSquad(s.id, { isActive: !s.is_active });
                  await loadAll();
                  flash('Squad status updated.');
                }}
                className="px-3 py-1 rounded bg-[#141B26] border border-[#293A52]"
              >
                {s.is_active ? 'Active' : 'Disabled'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* MISSIONS */}
      {tab === 'missions' && (
        <div className="p-5 rounded-2xl bg-[#1B293D] border border-[#293A52] space-y-4 text-xs">
          <div className="flex flex-wrap gap-2">
            <input
              value={newMission.title}
              onChange={(e) => setNewMission({ ...newMission, title: e.target.value })}
              placeholder="New mission title"
              className="flex-1 min-w-[180px] px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52]"
            />
            <input
              value={newMission.description}
              onChange={(e) => setNewMission({ ...newMission, description: e.target.value })}
              placeholder="Description"
              className="flex-1 min-w-[180px] px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52]"
            />
            <button
              type="button"
              onClick={async () => {
                if (!newMission.title) return;
                await fiveAmClubService.adminCreateMission(newMission);
                setNewMission({ title: '', description: '', missionType: 'custom', targetMinutes: 20, targetCount: 1 });
                await loadAll();
                flash('Mission created.');
              }}
              className="px-4 py-2 rounded-lg bg-[#1677F8] font-bold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Mission
            </button>
          </div>
          <div className="space-y-2">
            {missions.map((m) => (
              <div key={m.id} className="p-3 rounded-xl bg-[#141B26] border border-[#293A52] flex items-center justify-between">
                <div>
                  <div className="font-bold">{m.title}</div>
                  <div className="text-[#A6B1C2]">{m.description}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await fiveAmClubService.adminUpdateMission(m.id, { isPublished: !m.is_published });
                      await loadAll();
                    }}
                    className="px-2.5 py-1 rounded bg-[#293A52]"
                  >
                    {m.is_published ? 'Published' : 'Draft'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await fiveAmClubService.adminDeleteMission(m.id);
                      await loadAll();
                    }}
                    className="p-1 text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REVISION CONTENT */}
      {tab === 'content' && revisionData && (
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#1B293D] border border-[#293A52] space-y-2">
              <div className="font-bold">Create Subject</div>
              <div className="flex gap-2">
                <select
                  value={newSubj.examId}
                  onChange={(e) => setNewSubj({ ...newSubj, examId: e.target.value })}
                  className="px-2 py-1.5 rounded bg-[#141B26] border border-[#293A52]"
                >
                  <option value="UPSC">UPSC</option>
                  <option value="APPSC">APPSC</option>
                  <option value="TGPSC">TGPSC</option>
                </select>
                <input
                  value={newSubj.name}
                  onChange={(e) => setNewSubj({ ...newSubj, name: e.target.value })}
                  placeholder="Subject Name"
                  className="flex-1 px-2.5 py-1.5 rounded bg-[#141B26] border border-[#293A52]"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!newSubj.name) return;
                    await fiveAmClubService.adminCreateSubject(newSubj);
                    setNewSubj({ examId: 'UPSC', name: '', description: '' });
                    await loadAll();
                    flash('Subject added.');
                  }}
                  className="px-3 py-1.5 rounded bg-[#1677F8] font-bold"
                >
                  Add
                </button>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#1B293D] border border-[#293A52] space-y-2">
              <div className="font-bold">Create Topic</div>
              <div className="flex gap-2">
                <select
                  value={newTopic.subjectId}
                  onChange={(e) => setNewTopic({ ...newTopic, subjectId: e.target.value })}
                  className="px-2 py-1.5 rounded bg-[#141B26] border border-[#293A52]"
                >
                  {(revisionData.subjects || []).map((s: any) => (
                    <option key={s.id} value={s.id}>
                      {s.exam_id}: {s.name}
                    </option>
                  ))}
                </select>
                <input
                  value={newTopic.title}
                  onChange={(e) => setNewTopic({ ...newTopic, title: e.target.value })}
                  placeholder="Topic Title"
                  className="flex-1 px-2.5 py-1.5 rounded bg-[#141B26] border border-[#293A52]"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!newTopic.title || !newTopic.subjectId) return;
                    await fiveAmClubService.adminCreateTopic(newTopic);
                    setNewTopic((p) => ({ ...p, title: '' }));
                    await loadAll();
                    flash('Topic added.');
                  }}
                  className="px-3 py-1.5 rounded bg-[#1677F8] font-bold"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#1B293D] border border-[#293A52] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <select
                value={selectedTopicId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedTopicId(id);
                  const found = (revisionData.content || []).find((c: any) => c.topic_id === id);
                  setTopicEditor({
                    status: found?.status || 'published',
                    overview: found?.overview || '',
                    notesMd: found?.notes_md || '',
                    oneMinSummary: found?.one_min_summary || '',
                  });
                }}
                className="px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] font-semibold"
              >
                {(revisionData.topics || []).map((t: any) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
              <select
                value={topicEditor.status}
                onChange={(e) => setTopicEditor({ ...topicEditor, status: e.target.value })}
                className="px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52]"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <input
              value={topicEditor.overview}
              onChange={(e) => setTopicEditor({ ...topicEditor, overview: e.target.value })}
              placeholder="Topic Overview"
              className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52]"
            />
            <textarea
              rows={5}
              value={topicEditor.notesMd}
              onChange={(e) => setTopicEditor({ ...topicEditor, notesMd: e.target.value })}
              placeholder="Markdown Revision Notes..."
              className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52]"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={async () => {
                  await fiveAmClubService.adminSaveTopicContent(selectedTopicId, topicEditor);
                  await loadAll();
                  flash('Topic content saved.');
                }}
                className="px-4 py-2 rounded-lg bg-[#1677F8] font-bold inline-flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                Save &amp; Apply Status
              </button>
            </div>

            {/* In-Topic Flashcards */}
            <div className="pt-3 border-t border-[#293A52] space-y-2">
              <div className="font-bold">Add Flashcard to Selected Topic</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  value={newCard.frontText}
                  onChange={(e) => setNewCard({ ...newCard, frontText: e.target.value })}
                  placeholder="Front (Question)"
                  className="px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52]"
                />
                <input
                  value={newCard.backText}
                  onChange={(e) => setNewCard({ ...newCard, backText: e.target.value })}
                  placeholder="Back (Answer)"
                  className="px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52]"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!newCard.frontText || !newCard.backText) return;
                    await fiveAmClubService.adminCreateFlashcard({ topicId: selectedTopicId, ...newCard });
                    setNewCard({ frontText: '', backText: '', hint: '' });
                    await loadAll();
                    flash('Flashcard added.');
                  }}
                  className="px-4 py-2 rounded-lg bg-[#16B978] text-white font-bold"
                >
                  Add Flashcard
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* HERO GIFT CLAIMS */}
      {tab === 'hero' && (
        <div className="p-5 rounded-2xl bg-[#1B293D] border border-[#293A52] space-y-3 text-xs">
          <h3 className="text-sm font-bold">365-Day Gift Claims Verification &amp; Dispatch</h3>
          {(overview.giftClaims || []).length === 0 ? (
            <p className="text-[#A6B1C2]">No gift claims submitted yet.</p>
          ) : (
            (overview.giftClaims || []).map((c: any) => (
              <div key={c.id} className="p-3 rounded-xl bg-[#141B26] border border-[#293A52] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold">{c.full_name} ({c.phone})</div>
                  <div className="text-[#A6B1C2]">{c.address_line1}, {c.city}, {c.state} - {c.pincode}</div>
                </div>
                <select
                  value={c.status}
                  onChange={async (e) => {
                    await fiveAmClubService.adminUpdateGiftClaim(c.id, { status: e.target.value });
                    await loadAll();
                    flash('Gift claim status updated.');
                  }}
                  className="px-2.5 py-1.5 rounded bg-[#1B293D] border border-[#293A52]"
                >
                  <option value="pending">Pending</option>
                  <option value="verified">Verified</option>
                  <option value="dispatched">Dispatched</option>
                  <option value="delivered">Delivered</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            ))
          )}
        </div>
      )}

      {/* RBAC & AUDIT */}
      {tab === 'roles' && rolesData && (
        <div className="p-5 rounded-2xl bg-[#1B293D] border border-[#293A52] space-y-4 text-xs">
          <h3 className="text-sm font-bold">Role-Based Access Control</h3>
          <div className="flex flex-wrap gap-2">
            <input
              value={newRole.adminUsername}
              onChange={(e) => setNewRole({ ...newRole, adminUsername: e.target.value })}
              placeholder="Admin username"
              className="px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52]"
            />
            <select
              value={newRole.role}
              onChange={(e) => setNewRole({ ...newRole, role: e.target.value })}
              className="px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52]"
            >
              <option value="Super Admin">Super Admin</option>
              <option value="Admin">Admin</option>
              <option value="Content Manager">Content Manager</option>
              <option value="Mentor">Mentor</option>
            </select>
            <button
              type="button"
              onClick={async () => {
                if (!newRole.adminUsername) return;
                await fiveAmClubService.adminSaveRole(newRole);
                setNewRole({ adminUsername: '', role: 'Content Manager' });
                await loadAll();
                flash('Role saved.');
              }}
              className="px-4 py-2 rounded-lg bg-[#1677F8] font-bold"
            >
              Save Role
            </button>
          </div>

          <div className="space-y-1.5 max-h-[240px] overflow-y-auto">
            {(rolesData.auditLogs || []).map((l: any) => (
              <div key={l.id} className="p-2.5 rounded-lg bg-[#141B26] border border-[#293A52] flex justify-between">
                <span>
                  <strong>{l.admin_actor}</strong> ({l.admin_role}) &bull; {l.action} &bull; {l.target_type}
                </span>
                <span className="text-[#A6B1C2]">{String(l.created_at).slice(0, 16).replace('T', ' ')}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
