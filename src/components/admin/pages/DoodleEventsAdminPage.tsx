import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Plus,
  Save,
  Trash2,
  Upload,
  Play,
  Calendar,
  Check,
  Loader2,
  Power,
  Eye,
  Clock,
} from 'lucide-react';
import {
  DOODLE_OCCASION_OPTIONS,
  type DoodleAnimationState,
  type DoodleEvent,
  type DoodleOccasionType,
} from '../../../types/doodleEvents';
import { doodleEventsService } from '../../../services/doodleEventsService';
import { NewYearDoodle } from '../../doodle/NewYearDoodle';

function toLocalInputValue(iso: string): string {
  if (!iso) return '2027-01-01T00:00';
  return String(iso).slice(0, 16);
}

const EMPTY_DRAFT: Partial<DoodleEvent> = {
  eventName: '',
  occasionType: 'new_year',
  greetingText: 'HAPPY NEW YEAR 2027',
  subGreeting: 'Wishing every aspirant discipline & success!',
  accentPrimary: '#38BDF8',
  accentSecondary: '#F59E0B',
  glowColor: '#60A5FA',
  startAt: '2027-01-01T00:00:00+05:30',
  endAt: '2027-01-01T23:59:59+05:30',
  timezone: 'Asia/Kolkata',
  isEnabled: true,
  priority: 90,
  celebrationIntervalSeconds: 150,
  actionPreset: 'new_year_party',
  assetMode: 'mascots_3d',
  riveAssetUrl: '',
  riveStateMachine: 'State Machine 1',
  webmAssetUrl: '',
  staticFallbackUrl: '',
  effects: {
    fireworks: true,
    confetti: true,
    sparkles: true,
    partyPopper: true,
    glowingArc: true,
  },
};

export const DoodleEventsAdminPage: React.FC = () => {
  const [events, setEvents] = useState<DoodleEvent[]>([]);
  const [istNow, setIstNow] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [toast, setToast] = useState('');
  const [draft, setDraft] = useState<Partial<DoodleEvent>>(EMPTY_DRAFT);
  const [previewState, setPreviewState] = useState<DoodleAnimationState>('greeting');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadEvents = async () => {
    setLoading(true);
    try {
      const res = await doodleEventsService.adminList();
      setEvents(res.events);
      setIstNow(res.istNow);
      if (!draft.id && res.events.length > 0) {
        setDraft(res.events[0]);
      }
    } catch (err: any) {
      notify(err?.message || 'Unable to load Doodle Events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleOccasionChange = (occasion: DoodleOccasionType) => {
    const preset = DOODLE_OCCASION_OPTIONS.find((o) => o.value === occasion);
    setDraft((prev) => ({
      ...prev,
      occasionType: occasion,
      greetingText: prev.id ? prev.greetingText : preset?.defaultGreeting || prev.greetingText,
      accentPrimary: preset?.primary || prev.accentPrimary,
      accentSecondary: preset?.secondary || prev.accentSecondary,
      glowColor: preset?.glow || prev.glowColor,
      actionPreset: preset?.preset || prev.actionPreset,
    }));
  };

  const handleUpload = async (field: 'riveAssetUrl' | 'webmAssetUrl' | 'staticFallbackUrl', file?: File | null) => {
    if (!file) return;
    setUploadingField(field);
    try {
      const url = await doodleEventsService.adminUploadAsset(file);
      setDraft((prev) => ({ ...prev, [field]: url }));
      notify(`Uploaded ${file.name} cleanly.`);
    } catch (err: any) {
      notify(err?.message || 'Upload failed.');
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.eventName?.trim() || !draft.greetingText?.trim()) return;
    setSaving(true);
    try {
      const saved = await doodleEventsService.adminSave(draft);
      setDraft(saved);
      await loadEvents();
      notify(`Saved "${saved.eventName}".`);
    } catch (err: any) {
      notify(err?.message || 'Failed to save event.');
    } finally {
      setSaving(false);
    }
  };

  const handleActivateToday = () => {
    const todayIst = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    setDraft((prev) => ({
      ...prev,
      startAt: `${todayIst}T00:00:00+05:30`,
      endAt: `${todayIst}T23:59:59+05:30`,
      isEnabled: true,
    }));
    notify(`Schedule set to active today (${todayIst} IST). Click Save Event to publish.`);
  };

  const activeCount = events.filter((e) => e.computedStatus === 'active').length;
  const scheduledCount = events.filter((e) => e.computedStatus === 'scheduled').length;

  const previewEvent: DoodleEvent = {
    id: draft.id || 'preview',
    slug: draft.slug || 'preview',
    eventName: draft.eventName || 'Doodle Preview',
    occasionType: draft.occasionType || 'new_year',
    greetingText: draft.greetingText || 'HAPPY NEW YEAR 2027',
    subGreeting: draft.subGreeting || '',
    accentPrimary: draft.accentPrimary || '#38BDF8',
    accentSecondary: draft.accentSecondary || '#F59E0B',
    glowColor: draft.glowColor || '#60A5FA',
    startAt: draft.startAt || '2027-01-01T00:00:00+05:30',
    endAt: draft.endAt || '2027-01-01T23:59:59+05:30',
    timezone: 'Asia/Kolkata',
    isEnabled: true,
    priority: draft.priority || 100,
    celebrationIntervalSeconds: draft.celebrationIntervalSeconds || 150,
    actionPreset: draft.actionPreset || 'new_year_party',
    assetMode: draft.assetMode || 'mascots_3d',
    riveAssetUrl: draft.riveAssetUrl || '',
    riveStateMachine: draft.riveStateMachine || 'State Machine 1',
    webmAssetUrl: draft.webmAssetUrl || '',
    staticFallbackUrl: draft.staticFallbackUrl || '',
    effects: {
      fireworks: draft.effects?.fireworks !== false,
      confetti: draft.effects?.confetti !== false,
      sparkles: draft.effects?.sparkles !== false,
      partyPopper: draft.effects?.partyPopper !== false,
      glowingArc: draft.effects?.glowingArc !== false,
    },
    createdAt: '',
    updatedAt: '',
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Header */}
      <div className="rounded-2xl bg-[#101A2B] border border-slate-800 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-500 to-amber-500 flex items-center justify-center text-white shadow-lg">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white">Notutorr Doodle Events &amp; Permanent Mascots</h1>
            <p className="text-xs text-slate-400">
              Schedule Google Doodle-style celebrations for New Year 2027, Indian festivals, UPSC results &amp; batch welcomes (Asia/Kolkata IST).
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDraft({ ...EMPTY_DRAFT })}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold"
        >
          <Plus className="w-4 h-4" /> Create New Celebration
        </button>
      </div>

      {toast && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-4 py-2.5 text-xs font-bold text-emerald-300 flex items-center gap-2">
          <Check className="w-4 h-4" /> {toast}
        </div>
      )}

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
        <div className="rounded-2xl bg-[#101A2B] border border-slate-800 p-4">
          <p className="text-slate-400">Active Right Now (IST)</p>
          <p className="text-2xl font-extrabold text-emerald-400 mt-1">{activeCount}</p>
        </div>
        <div className="rounded-2xl bg-[#101A2B] border border-slate-800 p-4">
          <p className="text-slate-400">Scheduled Future Events</p>
          <p className="text-2xl font-extrabold text-sky-400 mt-1">{scheduledCount}</p>
        </div>
        <div className="rounded-2xl bg-[#101A2B] border border-slate-800 p-4">
          <p className="text-slate-400">Total Configured Events</p>
          <p className="text-2xl font-extrabold text-white mt-1">{events.length}</p>
        </div>
        <div className="rounded-2xl bg-[#101A2B] border border-slate-800 p-4">
          <p className="text-slate-400">Server IST Clock</p>
          <p className="text-sm font-bold text-amber-300 mt-1.5 truncate">{istNow ? istNow.replace('T', ' ').slice(0, 19) : 'Asia/Kolkata'}</p>
        </div>
      </div>

      {/* Interactive Live Preview */}
      <div className="rounded-2xl bg-[#080F1D] border border-slate-800 p-5 space-y-3 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-sky-400" />
            <h2 className="text-sm font-bold text-white">Live Dashboard Header Preview</h2>
            <span className="text-[11px] text-slate-400">(Click mascots to test interactive burst)</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['idle', 'greeting', 'celebration', 'static'] as DoodleAnimationState[]).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setPreviewState(st)}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold capitalize border transition-all ${
                  previewState === st
                    ? 'bg-sky-600 text-white border-sky-500'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-600'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Simulated Notutorr Home Header + Study Desk Edge */}
        <div className="rounded-2xl bg-[#0B1426] border border-white/10 px-6 pt-5 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="pb-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#101A2B] border border-white/10 text-[10px] text-slate-300 mb-3">
                <span className="px-2 py-0.5 rounded-full bg-[#3478F6] text-white font-bold">NEW BATCH</span>
                Prelims 2027 Foundation Batch Modules Now Live →
              </div>
              <p className="font-playfair text-2xl sm:text-3xl font-bold text-white">Hi, Shiva kumar</p>
            </div>
            <NewYearDoodle event={previewEvent} forcedState={previewState} previewMode />
          </div>
          <div className="h-12 rounded-t-2xl bg-gradient-to-r from-[#2D221B] via-[#3B2E24] to-[#1D283A] border-t border-x border-white/10 mt-[-4px] flex items-center justify-center text-[11px] text-slate-300/70">
            Existing Study Desk Hero Banner (Unmodified underneath)
          </div>
        </div>
      </div>

      {/* Main Grid: Event List + Editor Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Scheduled & Active Events List */}
        <div className="lg:col-span-5 rounded-2xl bg-[#101A2B] border border-slate-800 p-4 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-sky-400" /> All Doodle Celebrations
          </h3>
          {loading ? (
            <div className="py-10 flex items-center justify-center gap-2 text-xs text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin text-sky-400" /> Loading events...
            </div>
          ) : (
            <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {events.map((ev) => {
                const selected = draft.id === ev.id;
                return (
                  <div
                    key={ev.id}
                    onClick={() => setDraft(ev)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      selected
                        ? 'bg-sky-500/15 border-sky-500/60'
                        : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{ev.eventName}</p>
                        <p className="text-[11px] text-sky-300 font-semibold truncate">{ev.greetingText}</p>
                        <p className="text-[10px] text-slate-400 mt-1">
                          {ev.startAt.slice(0, 16).replace('T', ' ')} → {ev.endAt.slice(0, 16).replace('T', ' ')} IST
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            ev.computedStatus === 'active'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : ev.computedStatus === 'scheduled'
                              ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                              : ev.computedStatus === 'disabled'
                              ? 'bg-slate-800 text-slate-400'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {ev.computedStatus}
                        </span>
                        <span className="text-[10px] text-slate-400">Priority {ev.priority}</span>
                      </div>
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-800 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={async (e) => {
                          e.stopPropagation();
                          await doodleEventsService.adminToggle(ev.id, !ev.isEnabled);
                          await loadEvents();
                          notify(`${ev.eventName} ${!ev.isEnabled ? 'enabled' : 'disabled'}.`);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-300 hover:text-white"
                      >
                        <Power className="w-3.5 h-3.5 text-teal-400" />
                        {ev.isEnabled ? 'Disable' : 'Enable'}
                      </button>

                      {ev.id !== 'doodle-new-year-2027' && (
                        <button
                          type="button"
                          onClick={async (e) => {
                            e.stopPropagation();
                            await doodleEventsService.adminDelete(ev.id);
                            if (draft.id === ev.id) setDraft(EMPTY_DRAFT);
                            await loadEvents();
                            notify('Deleted doodle event.');
                          }}
                          className="p-1 text-rose-400 hover:text-rose-300"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Create / Edit Form */}
        <form onSubmit={handleSave} className="lg:col-span-7 rounded-2xl bg-[#101A2B] border border-slate-800 p-5 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white">
              {draft.id ? `Edit: ${draft.eventName}` : 'Create New Doodle Celebration'}
            </h3>
            <button
              type="button"
              onClick={handleActivateToday}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-200 text-[11px] font-bold hover:bg-amber-500/30"
            >
              <Play className="w-3 h-3" /> Set Active Today (IST)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 font-bold mb-1">Event Name</label>
              <input
                type="text"
                required
                value={draft.eventName || ''}
                onChange={(e) => setDraft({ ...draft, eventName: e.target.value })}
                placeholder="e.g. New Year 2027 Celebration"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1">Occasion Category</label>
              <select
                value={draft.occasionType || 'new_year'}
                onChange={(e) => handleOccasionChange(e.target.value as DoodleOccasionType)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
              >
                {DOODLE_OCCASION_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-slate-400 font-bold mb-1">Animated Greeting Text</label>
              <input
                type="text"
                required
                value={draft.greetingText || ''}
                onChange={(e) => setDraft({ ...draft, greetingText: e.target.value })}
                placeholder="HAPPY NEW YEAR 2027"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1">Start Date &amp; Time (Asia/Kolkata)</label>
              <input
                type="datetime-local"
                value={toLocalInputValue(draft.startAt || '')}
                onChange={(e) => setDraft({ ...draft, startAt: `${e.target.value}:00+05:30` })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1">End Date &amp; Time (Asia/Kolkata)</label>
              <input
                type="datetime-local"
                value={toLocalInputValue(draft.endAt || '')}
                onChange={(e) => setDraft({ ...draft, endAt: `${e.target.value}:59+05:30` })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1">Priority (Overlap Winner)</label>
              <input
                type="number"
                min={1}
                max={999}
                value={draft.priority ?? 90}
                onChange={(e) => setDraft({ ...draft, priority: Number(e.target.value) || 50 })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-sky-400" /> Celebration Frequency (sec)
              </label>
              <input
                type="number"
                min={20}
                max={1800}
                value={draft.celebrationIntervalSeconds ?? 150}
                onChange={(e) => setDraft({ ...draft, celebrationIntervalSeconds: Number(e.target.value) || 150 })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1">Animation Renderer / Asset Mode</label>
              <select
                value={draft.assetMode || 'mascots_3d'}
                onChange={(e) => setDraft({ ...draft, assetMode: e.target.value as any })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
              >
                <option value="mascots_3d">Permanent 3D Notutorr Mascots (Built-in)</option>
                <option value="rive">Rive Interactive Character (.riv)</option>
                <option value="webm">Transparent WebM Video (.webm with alpha)</option>
                <option value="static">Static Transparent Image (.png/.webp)</option>
              </select>
            </div>

            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label className="block text-slate-400 font-bold mb-1">Accent Colors</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={draft.accentPrimary || '#38BDF8'}
                    onChange={(e) => setDraft({ ...draft, accentPrimary: e.target.value })}
                    className="h-9 w-12 rounded-lg bg-slate-900 border border-slate-700 cursor-pointer"
                  />
                  <input
                    type="color"
                    value={draft.accentSecondary || '#F59E0B'}
                    onChange={(e) => setDraft({ ...draft, accentSecondary: e.target.value })}
                    className="h-9 w-12 rounded-lg bg-slate-900 border border-slate-700 cursor-pointer"
                  />
                  <input
                    type="color"
                    value={draft.glowColor || '#60A5FA'}
                    onChange={(e) => setDraft({ ...draft, glowColor: e.target.value })}
                    className="h-9 w-12 rounded-lg bg-slate-900 border border-slate-700 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Conditional Asset Uploaders */}
          {draft.assetMode === 'rive' && (
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <label className="block font-bold text-sky-300">Rive File (.riv) &amp; State Machine</label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={draft.riveAssetUrl || ''}
                  onChange={(e) => setDraft({ ...draft, riveAssetUrl: e.target.value })}
                  placeholder="/uploads/doodles/mascots.riv"
                  className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 text-white font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingField === 'riveAssetUrl' ? 'Uploading...' : 'Upload .riv'}
                  <input
                    type="file"
                    accept=".riv"
                    className="hidden"
                    onChange={(e) => handleUpload('riveAssetUrl', e.target.files?.[0])}
                  />
                </label>
              </div>
              <input
                type="text"
                value={draft.riveStateMachine || 'State Machine 1'}
                onChange={(e) => setDraft({ ...draft, riveStateMachine: e.target.value })}
                placeholder="State Machine Name (default: State Machine 1)"
                className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
              />
            </div>
          )}

          {draft.assetMode === 'webm' && (
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <label className="block font-bold text-sky-300">Transparent WebM Video (.webm with alpha)</label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={draft.webmAssetUrl || ''}
                  onChange={(e) => setDraft({ ...draft, webmAssetUrl: e.target.value })}
                  placeholder="/uploads/doodles/celebration.webm"
                  className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 text-white font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingField === 'webmAssetUrl' ? 'Uploading...' : 'Upload .webm'}
                  <input
                    type="file"
                    accept=".webm"
                    className="hidden"
                    onChange={(e) => handleUpload('webmAssetUrl', e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>
          )}

          {draft.assetMode === 'static' && (
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <label className="block font-bold text-sky-300">Static Fallback Illustration (.png / .webp / .svg)</label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={draft.staticFallbackUrl || ''}
                  onChange={(e) => setDraft({ ...draft, staticFallbackUrl: e.target.value })}
                  placeholder="/uploads/doodles/mascots.png"
                  className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 text-white font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingField === 'staticFallbackUrl' ? 'Uploading...' : 'Upload Image'}
                  <input
                    type="file"
                    accept=".png,.webp,.svg,.jpg,.jpeg"
                    className="hidden"
                    onChange={(e) => handleUpload('staticFallbackUrl', e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>
          )}

          {/* Effects Checkboxes */}
          <div className="flex flex-wrap items-center gap-4 pt-1">
            {(
              [
                ['fireworks', 'Fireworks'],
                ['confetti', 'Confetti'],
                ['sparkles', 'Sparkles'],
                ['partyPopper', 'Party Popper'],
                ['glowingArc', 'Glowing Arc'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="inline-flex items-center gap-1.5 cursor-pointer text-slate-200 font-semibold">
                <input
                  type="checkbox"
                  checked={draft.effects?.[key] !== false}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      effects: {
                        fireworks: draft.effects?.fireworks !== false,
                        confetti: draft.effects?.confetti !== false,
                        sparkles: draft.effects?.sparkles !== false,
                        partyPopper: draft.effects?.partyPopper !== false,
                        glowingArc: draft.effects?.glowingArc !== false,
                        [key]: e.target.checked,
                      },
                    })
                  }
                  className="accent-sky-500"
                />
                {label}
              </label>
            ))}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-800">
            <label className="inline-flex items-center gap-2 cursor-pointer font-bold text-white">
              <input
                type="checkbox"
                checked={draft.isEnabled !== false}
                onChange={(e) => setDraft({ ...draft, isEnabled: e.target.checked })}
                className="accent-emerald-500 w-4 h-4"
              />
              Event Enabled
            </label>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-teal-600 hover:brightness-110 text-white text-xs font-bold shadow-md disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Doodle Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
