import React, { useEffect, useState } from 'react';
import {
  Compass,
  Plus,
  Trash2,
  Save,
  ShieldAlert,
  Users,
  MessageSquare,
  Sparkles,
  Award,
  Megaphone,
  Loader2,
  Check,
  UserX,
  Pin,
} from 'lucide-react';
import type {
  DailyMotivationItem,
  StudyRoom,
  StudyVersePlanTier,
  StudyVerseSettings,
} from '../../../types/studyverse';
import { studyverseService } from '../../../services/studyverseService';

type AdminTab = 'rooms' | 'moderation' | 'motivations' | 'permissions' | 'analytics';

export const StudyVerseAdminPage: React.FC = () => {
  const [tab, setTab] = useState<AdminTab>('rooms');
  const [bundle, setBundle] = useState<any>(null);
  const [settings, setSettings] = useState<StudyVerseSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  // Room form
  const [editingRoom, setEditingRoom] = useState<Partial<StudyRoom> | null>(null);

  // Motivation form
  const [newMot, setNewMot] = useState<Partial<DailyMotivationItem>>({
    title: '',
    quote: '',
    author: '',
    theme: 'Discipline',
    imageUrl: '/assets/studyverse/motivation-1.svg',
    isActive: true,
  });

  // Announcement form
  const [annTitle, setAnnTitle] = useState('');
  const [annMsg, setAnnMsg] = useState('');
  const [annBadge, setAnnBadge] = useState('STUDYVERSE');

  // Badge form
  const [badgeTitle, setBadgeTitle] = useState('');
  const [badgeDesc, setBadgeDesc] = useState('');
  const [badgeTarget, setBadgeTarget] = useState(50);
  const [badgeUnit, setBadgeUnit] = useState('hours');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const load = async () => {
    setLoading(true);
    try {
      const res = await studyverseService.getAdminOverview();
      setBundle(res);
      setSettings(res.settings);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading && !bundle) {
    return (
      <div className="p-12 flex items-center justify-center gap-2 text-sm text-slate-400">
        <Loader2 className="w-5 h-5 animate-spin text-sky-400" /> Loading StudyVerse Admin Console...
      </div>
    );
  }

  const handleSaveSettings = async () => {
    if (!settings) return;
    const saved = await studyverseService.updateSettings(settings);
    setSettings(saved);
    showToast('StudyVerse settings & plan permissions saved.');
  };

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRoom?.name) return;
    await studyverseService.saveRoom(editingRoom);
    setEditingRoom(null);
    await load();
    showToast('Study room schedule saved.');
  };

  const handleSaveMotivation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMot.quote?.trim()) return;
    await studyverseService.saveMotivation(newMot);
    setNewMot({
      title: '',
      quote: '',
      author: '',
      theme: 'Discipline',
      imageUrl: '/assets/studyverse/motivation-1.svg',
      isActive: true,
    });
    await load();
    showToast('Daily motivation published.');
  };

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annMsg.trim()) return;
    await studyverseService.saveAnnouncement({ title: annTitle || 'Announcement', message: annMsg, badgeText: annBadge, isActive: true });
    setAnnTitle('');
    setAnnMsg('');
    await load();
    showToast('Announcement published.');
  };

  const handleSaveBadge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!badgeTitle.trim()) return;
    await studyverseService.saveBadge({
      title: badgeTitle,
      description: badgeDesc || `Reach ${badgeTarget} ${badgeUnit}.`,
      category: 'hours',
      iconName: 'Award',
      targetValue: badgeTarget,
      unit: badgeUnit,
      accentColor: '#0284C7',
    });
    setBadgeTitle('');
    setBadgeDesc('');
    await load();
    showToast('Achievement milestone saved.');
  };

  const updatePlanToggle = (tier: StudyVersePlanTier, key: string, val: boolean | number) => {
    if (!settings) return;
    setSettings({
      ...settings,
      planPermissions: {
        ...settings.planPermissions,
        [tier]: {
          ...settings.planPermissions[tier],
          [key]: val,
        },
      },
    });
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Header */}
      <div className="rounded-2xl bg-[#101A2B] border border-slate-800 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-500 to-teal-500 flex items-center justify-center text-white">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white">Notutorr StudyVerse — Admin Control</h1>
            <p className="text-xs text-slate-400">
              Manage IST study rooms, chat moderation, daily motivations, subscription entitlements &amp; milestones.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {settings && (
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={settings.moduleEnabled}
                onChange={(e) => setSettings({ ...settings, moduleEnabled: e.target.checked })}
                className="accent-teal-400"
              />
              StudyVerse Enabled
            </label>
          )}
          <button
            type="button"
            onClick={handleSaveSettings}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold"
          >
            <Save className="w-4 h-4" /> Save Settings
          </button>
        </div>
      </div>

      {toast && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-4 py-2.5 text-xs font-bold text-emerald-300 flex items-center gap-2">
          <Check className="w-4 h-4" /> {toast}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'rooms', label: 'Study Rooms (8+)', Icon: Compass },
            { id: 'moderation', label: 'Participants & Moderation', Icon: ShieldAlert },
            { id: 'motivations', label: 'Daily Motivation & Notices', Icon: Sparkles },
            { id: 'permissions', label: 'Settings & Subscription Rules', Icon: Users },
            { id: 'analytics', label: 'Analytics & Milestones', Icon: Award },
          ] as const
        ).map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
              tab === id
                ? 'bg-sky-600 text-white border-sky-500'
                : 'bg-[#101A2B] text-slate-300 border-slate-800 hover:border-slate-700'
            }`}
          >
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {/* TAB 1: ROOMS */}
      {tab === 'rooms' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-200">Configured Study Rooms (Asia/Kolkata IST)</h2>
            <button
              type="button"
              onClick={() =>
                setEditingRoom({
                  name: '',
                  tagline: '',
                  description: '',
                  startTimeIst: '14:00',
                  endTimeIst: '15:00',
                  artworkUrl: '/assets/studyverse/room-captain-studyforce.svg',
                  roomOrder: (bundle?.rooms?.length || 8) + 1,
                  isEnabled: true,
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold"
            >
              <Plus className="w-4 h-4" /> Add Study Room
            </button>
          </div>

          {editingRoom && (
            <form onSubmit={handleSaveRoom} className="rounded-2xl bg-[#101A2B] border border-sky-500/40 p-5 space-y-3">
              <h3 className="text-sm font-bold text-white">{editingRoom.id ? 'Edit Room' : 'New Study Room'}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <input
                  type="text"
                  required
                  value={editingRoom.name || ''}
                  onChange={(e) => setEditingRoom({ ...editingRoom, name: e.target.value })}
                  placeholder="Room Name"
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                />
                <input
                  type="text"
                  value={editingRoom.description || ''}
                  onChange={(e) => setEditingRoom({ ...editingRoom, description: e.target.value })}
                  placeholder="Short description"
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                />
                <input
                  type="time"
                  value={editingRoom.startTimeIst || '06:00'}
                  onChange={(e) => setEditingRoom({ ...editingRoom, startTimeIst: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                />
                <input
                  type="time"
                  value={editingRoom.endTimeIst || '08:00'}
                  onChange={(e) => setEditingRoom({ ...editingRoom, endTimeIst: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                />
                <input
                  type="text"
                  value={editingRoom.artworkUrl || ''}
                  onChange={(e) => setEditingRoom({ ...editingRoom, artworkUrl: e.target.value })}
                  placeholder="Artwork URL (/assets/studyverse/... or https://...)"
                  className="md:col-span-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingRoom(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-bold">
                  Save Room
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {(bundle?.rooms || []).map((r: StudyRoom) => (
              <div key={r.id} className="rounded-2xl bg-[#101A2B] border border-slate-800 p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={r.artworkUrl} alt={r.name} className="w-16 h-12 rounded-xl object-cover border border-slate-700 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">
                      {r.name} {r.crossesMidnight ? <span className="text-[10px] text-amber-300">(Night Crossing)</span> : null}
                    </p>
                    <p className="text-xs text-sky-400">{r.scheduleLabel} • {r.status}</p>
                    <p className="text-[11px] text-slate-400 truncate">{r.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingRoom(r)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white"
                  >
                    Edit
                  </button>
                  {!r.isDefault && (
                    <button
                      type="button"
                      onClick={async () => {
                        await studyverseService.deleteRoom(r.id);
                        await load();
                      }}
                      className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/30"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: PARTICIPANTS & CHAT MODERATION */}
      {tab === 'moderation' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-2xl bg-[#101A2B] border border-slate-800 p-5 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-teal-400" /> Live Room Participants ({bundle?.activeParticipants?.length || 0})
            </h3>
            {(bundle?.activeParticipants || []).length === 0 ? (
              <p className="text-xs text-slate-400">No active sessions right now.</p>
            ) : (
              <div className="space-y-2">
                {bundle.activeParticipants.map((p: any) => (
                  <div key={p.sessionId} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-white">{p.displayName}</p>
                      <p className="text-slate-400">{p.roomName} • {p.subject} ({p.activityMode})</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await studyverseService.kickParticipant(p.sessionId);
                        await load();
                        showToast('Participant session removed.');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 font-semibold"
                    >
                      <UserX className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-[#101A2B] border border-slate-800 p-5 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400" /> Reported Messages Queue ({bundle?.reports?.length || 0})
            </h3>
            {(bundle?.reports || []).length === 0 ? (
              <p className="text-xs text-slate-400">Zero flagged chat reports.</p>
            ) : (
              <div className="space-y-2">
                {bundle.reports.map((rep: any) => (
                  <div key={rep.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="font-bold text-amber-300">{rep.roomName} • {rep.status}</span>
                      <span className="text-slate-500">By {rep.reporterName}</span>
                    </div>
                    <p className="text-slate-300">&ldquo;{rep.messageContent}&rdquo;</p>
                    <p className="text-[11px] text-slate-400">Reason: {rep.reason}</p>
                    {rep.status === 'open' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await studyverseService.resolveReport(rep.id, 'resolved', 'Deleted by admin', true);
                            await load();
                          }}
                          className="px-2.5 py-1 rounded bg-rose-600 text-white font-semibold"
                        >
                          Delete Message &amp; Resolve
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await studyverseService.resolveReport(rep.id, 'dismissed', 'Dismissed', false);
                            await load();
                          }}
                          className="px-2.5 py-1 rounded bg-slate-700 text-slate-200 font-semibold"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <h4 className="text-xs font-bold uppercase text-slate-400 pt-2">Recent Messages</h4>
            <div className="space-y-1.5 max-h-56 overflow-y-auto">
              {(bundle?.recentMessages || []).map((m: any) => (
                <div key={m.id} className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <span className="font-bold text-sky-300 mr-2">{m.senderName}:</span>
                    <span className="text-slate-200 break-words">{m.content}</span>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        await studyverseService.moderateMessage(m.id, 'pin');
                        await load();
                      }}
                      className="p-1 text-slate-400 hover:text-amber-300"
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await studyverseService.moderateMessage(m.id, 'delete');
                        await load();
                      }}
                      className="p-1 text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MOTIVATIONS & ANNOUNCEMENTS */}
      {tab === 'motivations' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <form onSubmit={handleSaveMotivation} className="rounded-2xl bg-[#101A2B] border border-slate-800 p-5 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-400" /> Publish Daily Motivation
            </h3>
            <input
              type="text"
              required
              value={newMot.title || ''}
              onChange={(e) => setNewMot({ ...newMot, title: e.target.value })}
              placeholder="Motivation Title"
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
            <textarea
              required
              rows={3}
              value={newMot.quote || ''}
              onChange={(e) => setNewMot({ ...newMot, quote: e.target.value })}
              placeholder="Inspirational UPSC quote..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={newMot.author || ''}
                onChange={(e) => setNewMot({ ...newMot, author: e.target.value })}
                placeholder="Author / Desk"
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
              />
              <select
                value={newMot.theme || 'Discipline'}
                onChange={(e) => setNewMot({ ...newMot, theme: e.target.value as any })}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
              >
                {['UPSC Preparation', 'Discipline', 'Consistency', 'Public Service', 'Leadership', 'Resilience', 'Time Management'].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <input
              type="text"
              value={newMot.imageUrl || ''}
              onChange={(e) => setNewMot({ ...newMot, imageUrl: e.target.value })}
              placeholder="Image URL"
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold">
              Add Motivation
            </button>

            <div className="pt-3 border-t border-slate-800 space-y-2 max-h-60 overflow-y-auto">
              {(bundle?.motivations || []).map((m: DailyMotivationItem) => (
                <div key={m.id} className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">{m.title} ({m.theme})</p>
                    <p className="text-slate-400 truncate">{m.quote}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await studyverseService.deleteMotivation(m.id);
                      await load();
                    }}
                    className="p-1 text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </form>

          <form onSubmit={handleSaveAnnouncement} className="rounded-2xl bg-[#101A2B] border border-slate-800 p-5 space-y-3 text-xs h-fit">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-sky-400" /> StudyVerse Announcement Banner
            </h3>
            <input
              type="text"
              value={annBadge}
              onChange={(e) => setAnnBadge(e.target.value)}
              placeholder="Badge text (e.g. STUDYVERSE LIVE)"
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
            <input
              type="text"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Title"
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
            <textarea
              required
              rows={2}
              value={annMsg}
              onChange={(e) => setAnnMsg(e.target.value)}
              placeholder="Announcement message shown across student dashboards..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-sky-600 text-white font-bold">
              Publish Announcement
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: SUBSCRIPTION PERMISSIONS & VALIDATION SETTINGS */}
      {tab === 'permissions' && settings && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-[#101A2B] border border-slate-800 p-5 grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-400 mb-1">Inactivity Pause (min)</label>
              <input
                type="number"
                value={settings.inactivityTimeoutMinutes}
                onChange={(e) => setSettings({ ...settings, inactivityTimeoutMinutes: Number(e.target.value) || 10 })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-400 mb-1">Max Hours / Single Session</label>
              <input
                type="number"
                value={settings.maxSessionHoursPerEntry}
                onChange={(e) => setSettings({ ...settings, maxSessionHoursPerEntry: Number(e.target.value) || 6 })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-400 mb-1">Chat Rate Limit (sec)</label>
              <input
                type="number"
                value={settings.chatRateLimitSeconds}
                onChange={(e) => setSettings({ ...settings, chatRateLimitSeconds: Number(e.target.value) || 2 })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
              />
            </div>
            <div className="flex flex-col justify-center gap-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.leaderboardEnabled}
                  onChange={(e) => setSettings({ ...settings, leaderboardEnabled: e.target.checked })}
                />
                Leaderboard Enabled
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.publicChatEnabled}
                  onChange={(e) => setSettings({ ...settings, publicChatEnabled: e.target.checked })}
                />
                Group Chat Enabled
              </label>
            </div>
          </div>

          <div className="rounded-2xl bg-[#101A2B] border border-slate-800 p-5 overflow-x-auto">
            <h3 className="text-sm font-bold text-white mb-3">Subscription Feature Permissions</h3>
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 pr-3">Plan Tier</th>
                  <th className="py-2 px-2">Join Rooms</th>
                  <th className="py-2 px-2">Group Chat</th>
                  <th className="py-2 px-2">Pomodoro</th>
                  <th className="py-2 px-2">Analytics</th>
                  <th className="py-2 px-2">Leaderboard</th>
                  <th className="py-2 px-2">Daily Sessions Limit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {(['Free', 'Basic', 'Pro', 'Premium'] as StudyVersePlanTier[]).map((tier) => {
                  const row = settings.planPermissions[tier];
                  return (
                    <tr key={tier}>
                      <td className="py-3 pr-3 font-bold text-white">
                        {tier === 'Basic' ? 'Basic / Essential' : tier === 'Pro' ? 'Pro Scholar' : tier === 'Premium' ? 'Premium Officer' : 'Free'}
                      </td>
                      {(['canJoinRooms', 'canUseGroupChat', 'canUsePomodoro', 'canViewAnalytics', 'canViewLeaderboard'] as const).map((k) => (
                        <td key={k} className="py-3 px-2">
                          <input
                            type="checkbox"
                            checked={row[k]}
                            onChange={(e) => updatePlanToggle(tier, k, e.target.checked)}
                            className="accent-teal-400"
                          />
                        </td>
                      ))}
                      <td className="py-3 px-2">
                        <input
                          type="number"
                          min={1}
                          max={999}
                          value={row.maxDailyRoomSessions}
                          onChange={(e) => updatePlanToggle(tier, 'maxDailyRoomSessions', Number(e.target.value) || 3)}
                          className="w-20 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-white"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: COMMUNITY ANALYTICS & MILESTONES */}
      {tab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-2xl bg-[#101A2B] border border-slate-800 p-5 space-y-4">
            <h3 className="text-sm font-bold text-white">Community Telemetry Summary</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                <p className="text-slate-400">Live Studying Now</p>
                <p className="text-2xl font-extrabold text-emerald-400 mt-1">{bundle?.communityStats?.totalStudying || 0}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                <p className="text-slate-400">Total Completed Sessions</p>
                <p className="text-2xl font-extrabold text-sky-400 mt-1">{bundle?.totalSessionsCompleted || 0}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                <p className="text-slate-400">Verified Total Study Hours</p>
                <p className="text-2xl font-extrabold text-teal-400 mt-1">{bundle?.totalHistoricalHours || 0}h</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                <p className="text-slate-400">Active States / UTs</p>
                <p className="text-2xl font-extrabold text-indigo-400 mt-1">{bundle?.communityStats?.statesCount || 0}</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSaveBadge} className="rounded-2xl bg-[#101A2B] border border-slate-800 p-5 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" /> Configure Study Milestones
            </h3>
            <input
              type="text"
              required
              value={badgeTitle}
              onChange={(e) => setBadgeTitle(e.target.value)}
              placeholder="Milestone Title (e.g. 500 Study Hours)"
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
            <input
              type="text"
              value={badgeDesc}
              onChange={(e) => setBadgeDesc(e.target.value)}
              placeholder="Description"
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={badgeTarget}
                onChange={(e) => setBadgeTarget(Number(e.target.value) || 50)}
                placeholder="Target value"
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
              />
              <input
                type="text"
                value={badgeUnit}
                onChange={(e) => setBadgeUnit(e.target.value)}
                placeholder="Unit (hours / days / sessions)"
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
              />
            </div>
            <button type="submit" className="px-4 py-2 rounded-xl bg-amber-600 text-white font-bold">
              Add Milestone Badge
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
