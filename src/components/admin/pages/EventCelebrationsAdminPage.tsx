import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Plus,
  Calendar,
  Layers,
  Eye,
  Play,
  Pause,
  RotateCcw,
  Trash2,
  Upload,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sliders,
  Monitor,
  Tablet,
  Smartphone,
  Wand2,
  ArrowUp,
  ArrowDown,
  Save,
  Radio,
  PauseCircle,
  Square,
  LayoutDashboard,
  FileImage,
  Volume2,
  Loader2,
  ChevronRight,
} from 'lucide-react';
import { getApiBase, ADMIN_TOKEN_KEY } from '../../../services/apiClient';
import { SeasonalCelebrationEngine } from '../../celebrations/SeasonalCelebrationEngine';
import {
  CELEBRATION_ANIMATION_PRESETS,
  CELEBRATION_CATEGORIES,
  DEFAULT_LAYER_ANIMATION_CONFIG,
  getPresetDefaults,
} from '../../celebrations/animationPresets';
import type {
  AnimationPresetType,
  CelebrationAsset,
  CelebrationAssetType,
  CelebrationEvent,
  CelebrationsAdminSummary,
  SegmentedObjectSuggestion,
} from '../../../types/celebrations';

function getAuthHeaders(withJson = true): Record<string, string> {
  const token = typeof window !== 'undefined' ? window.localStorage.getItem(ADMIN_TOKEN_KEY) : null;
  const adminRole =
    typeof window !== 'undefined'
      ? window.localStorage.getItem('notutorr_admin_role') || 'Super Admin'
      : 'Super Admin';
  return {
    ...(withJson ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    'X-Admin-Role': adminRole,
  };
}

type CelebrationSubView = 'dashboard' | 'create' | 'editor' | 'schedule' | 'preview';

function toLocalDatetimeInput(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function createBlankEvent(): CelebrationEvent {
  const now = new Date();
  const startIso = now.toISOString();
  const endIso = new Date(now.getTime() + 2 * 86400_000).toISOString();
  const id = `celeb-${Date.now()}`;
  return {
    id,
    eventName: '',
    description: '',
    category: 'diwali',
    eventDate: startIso.slice(0, 10),
    startAt: startIso,
    endAt: endIso,
    timezone: 'Asia/Kolkata',
    status: 'draft',
    priority: 50,
    isPublished: false,
    isHomepageEnabled: true,
    homepagePlacement: 'hero_banner',
    workflowMode: 'multi_layer',
    recurringYearly: false,
    soundEffectUrl: '',
    assets: [],
    sceneConfig: {
      id: `scene-${id}`,
      eventId: id,
      sceneName: 'Primary Seasonal Scene',
      desktopConfig: { aspectRatio: '16 / 5', objectPosition: 'center center', scaleMultiplier: 1 },
      tabletConfig: { aspectRatio: '16 / 5', objectPosition: 'center center', scaleMultiplier: 1 },
      mobileConfig: { aspectRatio: '16 / 6', objectPosition: 'center center', scaleMultiplier: 1.05 },
      backgroundConfig: {
        baseColor: '#081229',
        overlayOpacity: 0.08,
        blendMode: 'normal',
        animationSpeed: 1,
        showOccasionTag: false,
        occasionBadgeText: '',
      },
      animationDuration: 14,
      loopEnabled: true,
    },
    schedule: {
      id: `sched-${id}`,
      eventId: id,
      startAt: startIso,
      endAt: endIso,
      timezone: 'Asia/Kolkata',
      recurrenceRule: 'none',
      isEnabled: true,
    },
    createdAt: startIso,
    updatedAt: startIso,
  };
}

export const EventCelebrationsAdminPage: React.FC = () => {
  const [subView, setSubView] = useState<CelebrationSubView>('dashboard');
  const [events, setEvents] = useState<CelebrationEvent[]>([]);
  const [summary, setSummary] = useState<CelebrationsAdminSummary>({
    activeCount: 0,
    upcomingCount: 0,
    scheduledCount: 0,
    draftCount: 0,
    completedCount: 0,
    totalAssetsCount: 0,
  });
  const [statusFilter, setStatusFilter] = useState<'all' | CelebrationEvent['status']>('all');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Active editing celebration & Scene Editor state
  const [draftEvent, setDraftEvent] = useState<CelebrationEvent>(() => createBlankEvent());
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [uploadingAssetType, setUploadingAssetType] = useState<CelebrationAssetType>('character');
  const [uploadingBusy, setUploadingBusy] = useState(false);

  // AI segmentation helper state (Workflow A)
  const [segmentBusy, setSegmentBusy] = useState(false);
  const [segmentNote, setSegmentNote] = useState<string | null>(null);
  const [segmentSuggestions, setSegmentSuggestions] = useState<SegmentedObjectSuggestion[]>([]);

  // Live Preview & Timeline playback state
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [previewPlaying, setPreviewPlaying] = useState(true);
  const [scrubSeconds, setScrubSeconds] = useState<number | null>(null);
  const [previewReplayKey, setPreviewReplayKey] = useState(0);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const soundInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4200);
  };

  const fetchDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${getApiBase()}/celebrations/admin`, {
        headers: getAuthHeaders(false),
        cache: 'no-store',
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to load celebrations.');
      }
      const list: CelebrationEvent[] = json.data?.events || [];
      setEvents(list);
      if (json.data?.summary) setSummary(json.data.summary);

      // Keep draftEvent synced cleanly on initial load
      if (list.length > 0 && !draftEvent.eventName) {
        setDraftEvent(list[0]);
        setSelectedLayerId(list[0].assets?.[0]?.id || null);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load Event Celebrations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleSaveDraft = async (goToNext?: CelebrationSubView): Promise<CelebrationEvent | null> => {
    if (!draftEvent.eventName.trim()) {
      setError('Please enter an Event Name before saving.');
      return null;
    }
    setSaving(true);
    setError(null);
    try {
      const isExisting = events.some((e) => e.id === draftEvent.id);
      const url = isExisting
        ? `${getApiBase()}/celebrations/admin/events/${encodeURIComponent(draftEvent.id)}`
        : `${getApiBase()}/celebrations/admin/events`;
      const res = await fetch(url, {
        method: isExisting ? 'PUT' : 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify(draftEvent),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to save celebration.');
      }
      const saved: CelebrationEvent = json.data;
      setDraftEvent(saved);
      showToast(`Saved "${saved.eventName}" cleanly.`);
      await fetchDashboard();
      if (goToNext) setSubView(goToNext);
      return saved;
    } catch (err: any) {
      setError(err?.message || 'Save failed.');
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handlePublishEvent = async (eventId: string, activateNow: boolean) => {
    setSaving(true);
    setError(null);
    try {
      // Ensure latest unsaved edits on draftEvent are saved first if publishing active draft
      if (draftEvent.id === eventId) {
        const saved = await handleSaveDraft();
        if (!saved) {
          setSaving(false);
          return;
        }
      }
      const res = await fetch(`${getApiBase()}/celebrations/admin/events/${encodeURIComponent(eventId)}/publish`, {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify({ activateNow }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Publish failed.');
      }
      if (draftEvent.id === eventId && json.data) {
        setDraftEvent(json.data);
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('notutorr:admin_updated'));
      }
      showToast(json.message || 'Celebration published!');
      await fetchDashboard();
    } catch (err: any) {
      setError(err?.message || 'Unable to publish event.');
    } finally {
      setSaving(false);
    }
  };

  const handlePauseToggle = async (ev: CelebrationEvent, paused: boolean) => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`${getApiBase()}/celebrations/admin/events/${encodeURIComponent(ev.id)}/pause`, {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify({ paused }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || 'Action failed.');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('notutorr:admin_updated'));
      }
      showToast(paused ? `Paused "${ev.eventName}".` : `Resumed "${ev.eventName}".`);
      await fetchDashboard();
    } catch (err: any) {
      setError(err?.message || 'Failed to update status.');
    } finally {
      setSaving(false);
    }
  };

  const handleStopEvent = async (ev: CelebrationEvent) => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`${getApiBase()}/celebrations/admin/events/${encodeURIComponent(ev.id)}/stop`, {
        method: 'POST',
        headers: getAuthHeaders(true),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || 'Stop failed.');
      if (draftEvent.id === ev.id && json.data) {
        setDraftEvent(json.data);
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('notutorr:admin_updated'));
      }
      showToast(json.message || `Stopped "${ev.eventName}" on the homescreen.`);
      await fetchDashboard();
    } catch (err: any) {
      setError(err?.message || 'Failed to stop celebration.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEvent = async (ev: CelebrationEvent) => {
    if (!window.confirm(`Delete "${ev.eventName}" and its scene layout?`)) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`${getApiBase()}/celebrations/admin/events/${encodeURIComponent(ev.id)}`, {
        method: 'DELETE',
        headers: getAuthHeaders(false),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || 'Delete failed.');
      showToast(`Deleted "${ev.eventName}".`);
      if (draftEvent.id === ev.id) {
        setDraftEvent(createBlankEvent());
      }
      await fetchDashboard();
    } catch (err: any) {
      setError(err?.message || 'Delete failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadAssetFile = async (file: File | undefined, targetType: CelebrationAssetType) => {
    if (!file) return;
    setUploadingBusy(true);
    setError(null);
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read selected file.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch(`${getApiBase()}/celebrations/admin/upload`, {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type,
          base64Data,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Asset upload failed.');
      }

      if (targetType === 'audio') {
        setDraftEvent((prev) => ({ ...prev, soundEffectUrl: json.storageUrl }));
        showToast(`Uploaded audio track "${file.name}".`);
        return;
      }

      const defaultPreset: AnimationPresetType =
        targetType === 'background'
          ? 'none'
          : targetType === 'main_scene'
          ? 'parallax'
          : targetType === 'character'
          ? 'fly_across'
          : targetType === 'particles'
          ? 'falling_snow'
          : 'float';

      const nextLayerOrder =
        targetType === 'background' || targetType === 'main_scene'
          ? 1
          : targetType === 'particles'
          ? 8
          : (draftEvent.assets.reduce((m, a) => Math.max(m, a.layerOrder || 1), 1) + 1);

      const newAsset: CelebrationAsset = {
        id: `asset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        eventId: draftEvent.id,
        assetName: file.name.replace(/\.[^.]+$/, ''),
        assetType: targetType,
        assetFormat: json.assetFormat || 'png',
        storageUrl: json.storageUrl,
        naturalWidth: json.width,
        naturalHeight: json.height,
        layerOrder: nextLayerOrder,
        positionX: 50,
        positionY: targetType === 'character' ? 58 : 50,
        width: targetType === 'background' || targetType === 'main_scene' ? 100 : 38,
        height: targetType === 'background' || targetType === 'main_scene' ? 100 : 48,
        opacity: 1,
        rotation: 0,
        scale: 1,
        blendMode: 'normal',
        animationPreset: defaultPreset,
        animationConfig: {
          ...DEFAULT_LAYER_ANIMATION_CONFIG,
          ...getPresetDefaults(defaultPreset),
          startX: defaultPreset === 'fly_across' ? -28 : 50,
          endX: defaultPreset === 'fly_across' ? 128 : 50,
          startY: targetType === 'character' ? 58 : 50,
          endY: targetType === 'character' ? 55 : 50,
        },
        visibleOnDesktop: true,
        visibleOnMobile: true,
      };

      setDraftEvent((prev) => ({
        ...prev,
        assets:
          targetType === 'main_scene'
            ? [newAsset, ...prev.assets.filter((a) => a.assetType !== 'main_scene' && a.assetType !== 'background')]
            : [...prev.assets, newAsset],
      }));
      setSelectedLayerId(newAsset.id);
      showToast(
        `Uploaded "${file.name}"${json.width && json.height ? ` (${json.width}×${json.height}px)` : ''}.`
      );
    } catch (err: any) {
      setError(err?.message || 'Upload failed.');
    } finally {
      setUploadingBusy(false);
    }
  };

  const handleRunSegmentation = async () => {
    const mainAsset =
      draftEvent.assets.find((a) => a.assetType === 'main_scene' || a.assetType === 'background') ||
      draftEvent.assets[0];
    if (!mainAsset) {
      setError('Upload a main seasonal artwork image first to run segmentation analysis.');
      return;
    }
    setSegmentBusy(true);
    setError(null);
    setSegmentNote(null);
    try {
      const res = await fetch(`${getApiBase()}/celebrations/admin/segment`, {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          imageUrl: mainAsset.storageUrl,
          eventName: draftEvent.eventName,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || 'Segmentation failed.');
      setSegmentSuggestions(json.suggestions || []);
      setSegmentNote(json.note || null);
    } catch (err: any) {
      setError(err?.message || 'Segmentation failed.');
    } finally {
      setSegmentBusy(false);
    }
  };

  const handleAddParticleLayer = (preset: 'falling_snow' | 'falling_confetti' | 'sparkle', name: string) => {
    const particleLayer: CelebrationAsset = {
      id: `asset-pt-${Date.now()}`,
      eventId: draftEvent.id,
      assetName: name,
      assetType: 'particles',
      assetFormat: 'png',
      storageUrl: '',
      layerOrder: preset === 'sparkle' ? 3 : 9,
      positionX: 50,
      positionY: 50,
      width: 100,
      height: 100,
      opacity: 0.92,
      rotation: 0,
      scale: 1,
      blendMode: 'normal',
      animationPreset: preset,
      animationConfig: {
        ...DEFAULT_LAYER_ANIMATION_CONFIG,
        ...getPresetDefaults(preset),
      },
      visibleOnDesktop: true,
      visibleOnMobile: true,
    };
    setDraftEvent((prev) => ({ ...prev, assets: [...prev.assets, particleLayer] }));
    setSelectedLayerId(particleLayer.id);
    showToast(`Added "${name}" particle layer.`);
  };

  const updateSelectedAsset = (patch: Partial<CelebrationAsset>) => {
    if (!selectedLayerId) return;
    setDraftEvent((prev) => ({
      ...prev,
      assets: prev.assets.map((a) => (a.id === selectedLayerId ? { ...a, ...patch } : a)),
    }));
  };

  const moveLayerOrder = (layerId: string, dir: -1 | 1) => {
    setDraftEvent((prev) => {
      const sorted = [...prev.assets].sort((a, b) => a.layerOrder - b.layerOrder);
      const idx = sorted.findIndex((a) => a.id === layerId);
      const targetIdx = idx + dir;
      if (idx === -1 || targetIdx < 0 || targetIdx >= sorted.length) return prev;
      const curOrder = sorted[idx].layerOrder;
      sorted[idx] = { ...sorted[idx], layerOrder: sorted[targetIdx].layerOrder };
      sorted[targetIdx] = { ...sorted[targetIdx], layerOrder: curOrder };
      return { ...prev, assets: sorted };
    });
  };

  const selectedLayer = draftEvent.assets.find((a) => a.id === selectedLayerId) || null;
  const filteredEvents = events.filter((e) => (statusFilter === 'all' ? true : e.status === statusFilter));

  // Detect overlapping scheduled/active date windows for conflict awareness
  const overlappingPairs: string[] = [];
  const pubSorted = [...events].filter((e) => e.isPublished && e.status !== 'paused' && e.status !== 'completed');
  for (let i = 0; i < pubSorted.length; i++) {
    for (let j = i + 1; j < pubSorted.length; j++) {
      const aS = Date.parse(pubSorted[i].startAt);
      const aE = Date.parse(pubSorted[i].endAt);
      const bS = Date.parse(pubSorted[j].startAt);
      const bE = Date.parse(pubSorted[j].endAt);
      if (!Number.isNaN(aS) && !Number.isNaN(bS) && aS <= bE && bS <= aE) {
        const winner = (pubSorted[i].priority || 0) >= (pubSorted[j].priority || 0) ? pubSorted[i] : pubSorted[j];
        overlappingPairs.push(
          `"${pubSorted[i].eventName}" (P${pubSorted[i].priority}) overlaps with "${pubSorted[j].eventName}" (P${pubSorted[j].priority}) — Winner: ${winner.eventName}`
        );
      }
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 text-[#F4F7FC]">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#1F2C3F]">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#3478F6]/15 text-[#38BDF8] text-xs font-semibold mb-2 border border-[#3478F6]/30">
            <Sparkles className="w-3.5 h-3.5" />
            Google Doodle-Style Motion Engine
          </div>
          <h1 className="text-2xl font-bold font-figtree">Event Celebrations Manager</h1>
          <p className="text-xs text-[#A6B1C2] mt-0.5">
            Design, layer, animate, schedule, and preview seasonal stories that transform the Notutorr homepage hero automatically without touching code.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const blank = createBlankEvent();
              setDraftEvent(blank);
              setSelectedLayerId(null);
              setSubView('create');
            }}
            className="px-4 py-2.5 rounded-xl bg-[#3478F6] hover:bg-[#4987F8] text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-[#3478F6]/25 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Celebration</span>
          </button>
          <button
            type="button"
            onClick={fetchDashboard}
            disabled={loading}
            className="p-2.5 rounded-xl bg-[#141B26] hover:bg-[#1B293D] border border-[#1F2C3F] text-[#A6B1C2] hover:text-white cursor-pointer"
            title="Refresh celebrations"
          >
            <RotateCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Status Alerts */}
      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-xs underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Sub-navigation tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1F2C3F] pb-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'dashboard', label: 'Celebrations Dashboard', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
              { id: 'create', label: 'Create / Configure', icon: <FileImage className="w-3.5 h-3.5" /> },
              { id: 'editor', label: 'Scene Editor & Timeline', icon: <Layers className="w-3.5 h-3.5" /> },
              { id: 'schedule', label: 'Scheduling & Priority', icon: <Calendar className="w-3.5 h-3.5" /> },
              { id: 'preview', label: 'Responsive Live Preview', icon: <Eye className="w-3.5 h-3.5" /> },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubView(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                subView === tab.id
                  ? 'bg-[#3478F6] text-white shadow-md shadow-[#3478F6]/20'
                  : 'bg-[#141B26] text-[#A6B1C2] hover:text-white border border-[#1F2C3F]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {draftEvent.eventName && subView !== 'dashboard' && (
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-[#94A3B8]">
              Editing: <strong className="text-white">{draftEvent.eventName}</strong>
            </span>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveDraft()}
              className="px-3.5 py-1.5 rounded-lg bg-[#172235] hover:bg-[#1E2E47] border border-[#293A52] text-xs font-bold text-[#38BDF8] flex items-center gap-1.5 cursor-pointer"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>Save</span>
            </button>
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* VIEW A: CELEBRATIONS DASHBOARD */}
      {/* ===================================================================== */}
      {subView === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {[
              { label: 'Active Now', val: summary.activeCount, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
              { label: 'Upcoming', val: summary.upcomingCount, color: 'text-sky-400', bg: 'bg-sky-500/10' },
              { label: 'Scheduled', val: summary.scheduledCount, color: 'text-blue-400', bg: 'bg-blue-500/10' },
              { label: 'Drafts', val: summary.draftCount, color: 'text-amber-400', bg: 'bg-amber-500/10' },
              { label: 'Completed', val: summary.completedCount, color: 'text-slate-300', bg: 'bg-slate-500/10' },
              { label: 'Uploaded Assets', val: summary.totalAssetsCount, color: 'text-purple-400', bg: 'bg-purple-500/10' },
            ].map((kpi) => (
              <div key={kpi.label} className="p-4 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#778397]">
                  {kpi.label}
                </div>
                <div className={`text-2xl font-extrabold mt-1 ${kpi.color}`}>{kpi.val}</div>
              </div>
            ))}
          </div>

          {/* Filter Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'active', 'scheduled', 'draft', 'paused', 'completed'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold capitalize cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#3478F6] text-white'
                      : 'bg-[#141B26] text-[#A6B1C2] border border-[#1F2C3F] hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <span className="text-xs text-[#778397]">
              Showing {filteredEvents.length} of {events.length} celebration{events.length === 1 ? '' : 's'}
            </span>
          </div>

          {/* Event Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredEvents.map((ev) => {
              const catInfo = CELEBRATION_CATEGORIES.find((c) => c.id === ev.category);
              return (
                <div
                  key={ev.id}
                  className="rounded-2xl bg-[#141B26] border border-[#1F2C3F] overflow-hidden flex flex-col justify-between"
                >
                  {/* Mini animated stage preview */}
                  <div className="w-full aspect-[16/5] bg-[#080F1D] border-b border-[#1F2C3F] relative">
                    {ev.assets.length > 0 ? (
                      <SeasonalCelebrationEngine event={ev} mode="preview" playing={true} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-[#64748B]">
                        No scene artwork uploaded yet
                      </div>
                    )}
                    <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase backdrop-blur-md ${
                          ev.status === 'active'
                            ? 'bg-emerald-500/85 text-white'
                            : ev.status === 'scheduled'
                            ? 'bg-blue-500/85 text-white'
                            : ev.status === 'paused'
                            ? 'bg-amber-500/85 text-black'
                            : 'bg-slate-800/90 text-slate-200 border border-white/10'
                        }`}
                      >
                        {ev.status === 'active' ? 'Live on Homepage' : ev.status}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-black/60 text-white border border-white/10">
                        Priority {ev.priority}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#38BDF8]">
                          {catInfo?.label || ev.category} {ev.recurringYearly ? '· Annual Recurring' : ''}
                        </div>
                        <h3 className="text-base font-bold text-white mt-0.5">{ev.eventName}</h3>
                        <p className="text-xs text-[#94A3B8] line-clamp-2 mt-1">{ev.description}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-[#A6B1C2] p-3 rounded-xl bg-[#101319] border border-[#1F2C3F]">
                      <div>
                        <span className="text-[#778397] block">Start ({ev.timezone})</span>
                        <span className="font-semibold text-[#E2E8F0]">
                          {new Date(ev.startAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#778397] block">End ({ev.assets.length} layers)</span>
                        <span className="font-semibold text-[#E2E8F0]">
                          {new Date(ev.endAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDraftEvent(ev);
                          setSelectedLayerId(ev.assets?.[0]?.id || null);
                          setSubView('editor');
                        }}
                        className="px-3 py-2 rounded-xl bg-[#172235] hover:bg-[#1E2E47] border border-[#293A52] text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                      >
                        <Layers className="w-3.5 h-3.5 text-[#38BDF8]" />
                        <span>Scene Editor</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setDraftEvent(ev);
                          setSelectedLayerId(ev.assets?.[0]?.id || null);
                          setSubView('preview');
                        }}
                        className="px-3 py-2 rounded-xl bg-[#172235] hover:bg-[#1E2E47] border border-[#293A52] text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#38BDF8]" />
                        <span>Live Preview</span>
                      </button>

                      {ev.status === 'active' ? (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handlePauseToggle(ev, true)}
                          className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-xs font-bold text-amber-300 flex items-center gap-1.5 cursor-pointer"
                        >
                          <PauseCircle className="w-3.5 h-3.5" />
                          <span>Pause</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handlePublishEvent(ev.id, true)}
                          className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                        >
                          <Radio className="w-3.5 h-3.5" />
                          <span>Activate Now</span>
                        </button>
                      )}

                      {(ev.status === 'active' || ev.status === 'paused' || ev.isPublished || ev.isHomepageEnabled) && (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleStopEvent(ev)}
                          title="Stop showing this celebration image on the homescreen"
                          className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-xs font-bold text-rose-300 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Square className="w-3 h-3 fill-current" />
                          <span>Stop</span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleDeleteEvent(ev)}
                        className="ml-auto p-2 rounded-xl text-[#778397] hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                        title="Delete celebration"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEW B: CREATE / CONFIGURE CELEBRATION */}
      {/* ===================================================================== */}
      {subView === 'create' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Form: Basic Info + Homepage Display */}
          <div className="lg:col-span-7 space-y-5">
            <div className="p-6 rounded-2xl bg-[#141B26] border border-[#1F2C3F] space-y-4">
              <h2 className="text-sm font-bold text-[#38BDF8] uppercase tracking-wider">
                1. Basic Celebration Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="sm:col-span-2">
                  <label className="block text-[#A6B1C2] font-semibold mb-1">Event Name</label>
                  <input
                    type="text"
                    value={draftEvent.eventName}
                    onChange={(e) => setDraftEvent({ ...draftEvent, eventName: e.target.value })}
                    placeholder="e.g. Republic Day Celebration 2027"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] text-white outline-none focus:border-[#3478F6]"
                  />
                </div>

                <div>
                  <label className="block text-[#A6B1C2] font-semibold mb-1">Occasion Category</label>
                  <select
                    value={draftEvent.category}
                    onChange={(e) =>
                      setDraftEvent({ ...draftEvent, category: e.target.value as CelebrationEvent['category'] })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] text-white outline-none focus:border-[#3478F6]"
                  >
                    {CELEBRATION_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[#A6B1C2] font-semibold mb-1">Event Date</label>
                  <input
                    type="date"
                    value={draftEvent.eventDate}
                    onChange={(e) => setDraftEvent({ ...draftEvent, eventDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] text-white outline-none focus:border-[#3478F6]"
                  />
                </div>

                <div>
                  <label className="block text-[#A6B1C2] font-semibold mb-1">Start Date & Time</label>
                  <input
                    type="datetime-local"
                    value={toLocalDatetimeInput(draftEvent.startAt)}
                    onChange={(e) =>
                      e.target.value &&
                      setDraftEvent({ ...draftEvent, startAt: new Date(e.target.value).toISOString() })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] text-white outline-none focus:border-[#3478F6]"
                  />
                </div>

                <div>
                  <label className="block text-[#A6B1C2] font-semibold mb-1">End Date & Time</label>
                  <input
                    type="datetime-local"
                    value={toLocalDatetimeInput(draftEvent.endAt)}
                    onChange={(e) =>
                      e.target.value &&
                      setDraftEvent({ ...draftEvent, endAt: new Date(e.target.value).toISOString() })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] text-white outline-none focus:border-[#3478F6]"
                  />
                </div>

                <div>
                  <label className="block text-[#A6B1C2] font-semibold mb-1">Timezone</label>
                  <select
                    value={draftEvent.timezone}
                    onChange={(e) => setDraftEvent({ ...draftEvent, timezone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] text-white outline-none focus:border-[#3478F6]"
                  >
                    <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">America/New_York</option>
                    <option value="Europe/London">Europe/London</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#A6B1C2] font-semibold mb-1">
                    Overlap Priority (Higher Wins)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={draftEvent.priority}
                    onChange={(e) => setDraftEvent({ ...draftEvent, priority: Number(e.target.value) || 10 })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] text-white outline-none focus:border-[#3478F6]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[#A6B1C2] font-semibold mb-1">Story Description</label>
                  <textarea
                    rows={2}
                    value={draftEvent.description}
                    onChange={(e) => setDraftEvent({ ...draftEvent, description: e.target.value })}
                    placeholder="Short story description shown inside Admin management..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] text-white outline-none focus:border-[#3478F6]"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-[#CBD5E1] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftEvent.recurringYearly}
                    onChange={(e) => setDraftEvent({ ...draftEvent, recurringYearly: e.target.checked })}
                  />
                  <span>Recurring Annual Celebration</span>
                </label>

                <label className="flex items-center gap-2 text-xs text-[#CBD5E1] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftEvent.isHomepageEnabled}
                    onChange={(e) => setDraftEvent({ ...draftEvent, isHomepageEnabled: e.target.checked })}
                  />
                  <span>Enable Homepage Display</span>
                </label>
              </div>
            </div>

            {/* Homepage Display & Visual Blending */}
            <div className="p-6 rounded-2xl bg-[#141B26] border border-[#1F2C3F] space-y-4">
              <h2 className="text-sm font-bold text-[#38BDF8] uppercase tracking-wider">
                2. Homepage Blending & Playback Speed
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-[#A6B1C2] font-semibold mb-1">
                    Overlay Scrim Opacity ({Math.round((draftEvent.sceneConfig.backgroundConfig.overlayOpacity || 0) * 100)}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={0.7}
                    step={0.02}
                    value={draftEvent.sceneConfig.backgroundConfig.overlayOpacity}
                    onChange={(e) =>
                      setDraftEvent({
                        ...draftEvent,
                        sceneConfig: {
                          ...draftEvent.sceneConfig,
                          backgroundConfig: {
                            ...draftEvent.sceneConfig.backgroundConfig,
                            overlayOpacity: Number(e.target.value),
                          },
                        },
                      })
                    }
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-[#A6B1C2] font-semibold mb-1">
                    Animation Speed ({draftEvent.sceneConfig.backgroundConfig.animationSpeed}x)
                  </label>
                  <input
                    type="range"
                    min={0.5}
                    max={2}
                    step={0.1}
                    value={draftEvent.sceneConfig.backgroundConfig.animationSpeed}
                    onChange={(e) =>
                      setDraftEvent({
                        ...draftEvent,
                        sceneConfig: {
                          ...draftEvent.sceneConfig,
                          backgroundConfig: {
                            ...draftEvent.sceneConfig.backgroundConfig,
                            animationSpeed: Number(e.target.value),
                          },
                        },
                      })
                    }
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-[#A6B1C2] font-semibold mb-1">Blend Mode</label>
                  <select
                    value={draftEvent.sceneConfig.backgroundConfig.blendMode}
                    onChange={(e) =>
                      setDraftEvent({
                        ...draftEvent,
                        sceneConfig: {
                          ...draftEvent.sceneConfig,
                          backgroundConfig: {
                            ...draftEvent.sceneConfig.backgroundConfig,
                            blendMode: e.target.value as any,
                          },
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#101319] border border-[#1F2C3F] text-white"
                  >
                    <option value="normal">Normal</option>
                    <option value="screen">Screen Glow</option>
                    <option value="overlay">Soft Overlay</option>
                    <option value="soft-light">Soft Light</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form: Dual Asset Upload Workflows */}
          <div className="lg:col-span-5 space-y-5">
            <div className="p-6 rounded-2xl bg-[#141B26] border border-[#1F2C3F] space-y-4">
              <h2 className="text-sm font-bold text-[#38BDF8] uppercase tracking-wider">
                3. Artwork Upload Workflow
              </h2>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDraftEvent({ ...draftEvent, workflowMode: 'single' })}
                  className={`p-3 rounded-xl border text-left text-xs cursor-pointer ${
                    draftEvent.workflowMode === 'single'
                      ? 'bg-[#3478F6]/15 border-[#3478F6] text-white'
                      : 'bg-[#101319] border-[#1F2C3F] text-[#A6B1C2]'
                  }`}
                >
                  <div className="font-bold">Workflow A: Single Image</div>
                  <div className="text-[10.5px] opacity-80 mt-0.5">
                    One complete scene + particle effects & optional AI object suggestions
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setDraftEvent({ ...draftEvent, workflowMode: 'multi_layer' })}
                  className={`p-3 rounded-xl border text-left text-xs cursor-pointer ${
                    draftEvent.workflowMode === 'multi_layer'
                      ? 'bg-[#3478F6]/15 border-[#3478F6] text-white'
                      : 'bg-[#101319] border-[#1F2C3F] text-[#A6B1C2]'
                  }`}
                >
                  <div className="font-bold">Workflow B: Multi-Layer</div>
                  <div className="text-[10.5px] opacity-80 mt-0.5">
                    Separate stationary backdrop & independent animated PNG/SVG/WebP/Video characters
                  </div>
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".png,.svg,.webp,.gif,.mp4,.webm,.jpg,.jpeg"
                className="hidden"
                onChange={(e) => {
                  handleUploadAssetFile(e.target.files?.[0], uploadingAssetType);
                  e.target.value = '';
                }}
              />

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-[#A6B1C2] font-semibold mb-1.5">Layer Role to Upload</label>
                  <select
                    value={uploadingAssetType}
                    onChange={(e) => setUploadingAssetType(e.target.value as CelebrationAssetType)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] text-white"
                  >
                    {draftEvent.workflowMode === 'single' ? (
                      <option value="main_scene">Main Scene Artwork (PNG/SVG/WebP/GIF/MP4)</option>
                    ) : (
                      <>
                        <option value="background">Stationary Background Layer</option>
                        <option value="foreground">Foreground Landscape</option>
                        <option value="character">Main Character (Transparent PNG/SVG/WebP)</option>
                        <option value="supporting_character">Supporting Character</option>
                        <option value="decoration">Decorative Object / Emblem / Lights</option>
                      </>
                    )}
                  </select>
                </div>

                <button
                  type="button"
                  disabled={uploadingBusy}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full p-5 rounded-xl border-2 border-dashed border-[#293A52] hover:border-[#3478F6] bg-[#101319] text-center cursor-pointer transition-colors"
                >
                  {uploadingBusy ? (
                    <Loader2 className="w-6 h-6 text-[#38BDF8] mx-auto animate-spin mb-1.5" />
                  ) : (
                    <Upload className="w-6 h-6 text-[#38BDF8] mx-auto mb-1.5" />
                  )}
                  <div className="font-semibold text-white">
                    {uploadingBusy ? 'Uploading & validating asset...' : 'Click to Upload Seasonal Asset'}
                  </div>
                  <div className="text-[10.5px] text-[#778397] mt-1">
                    Supports transparent PNG, SVG, WebP, GIF, MP4/WebM (max 25 MB)
                  </div>
                </button>

                {/* Optional Sound FX Upload */}
                <input
                  ref={soundInputRef}
                  type="file"
                  accept=".mp3,.wav,.ogg"
                  className="hidden"
                  onChange={(e) => {
                    handleUploadAssetFile(e.target.files?.[0], 'audio');
                    e.target.value = '';
                  }}
                />
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#101319] border border-[#1F2C3F]">
                  <div className="flex items-center gap-2 text-[11px] text-[#A6B1C2] truncate">
                    <Volume2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
                    <span className="truncate">
                      {draftEvent.soundEffectUrl ? 'Audio track attached (opt-in mute toggle)' : 'Optional Ambient Sound (.mp3/.wav)'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => soundInputRef.current?.click()}
                    className="px-2.5 py-1 rounded-lg bg-[#172235] hover:bg-[#1E2E47] text-[11px] font-semibold text-[#38BDF8] shrink-0 cursor-pointer"
                  >
                    Upload Audio
                  </button>
                </div>

                {/* Quick Add Particle Effects */}
                <div className="pt-1">
                  <div className="text-[11px] font-semibold text-[#A6B1C2] mb-1.5">
                    Quick Add Particle / Effect Layer
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleAddParticleLayer('falling_snow', 'Falling Snowfall')}
                      className="px-2.5 py-2 rounded-lg bg-[#101319] hover:bg-[#1B293D] border border-[#1F2C3F] text-[11px] font-semibold cursor-pointer"
                    >
                      + Snow
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddParticleLayer('falling_confetti', 'Falling Confetti')}
                      className="px-2.5 py-2 rounded-lg bg-[#101319] hover:bg-[#1B293D] border border-[#1F2C3F] text-[11px] font-semibold cursor-pointer"
                    >
                      + Confetti
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddParticleLayer('sparkle', 'Twinkle Sparkles')}
                      className="px-2.5 py-2 rounded-lg bg-[#101319] hover:bg-[#1B293D] border border-[#1F2C3F] text-[11px] font-semibold cursor-pointer"
                    >
                      + Sparkles
                    </button>
                  </div>
                </div>

                {/* Workflow A AI-Assisted Segmentation Helper */}
                {draftEvent.workflowMode === 'single' && (
                  <div className="p-3.5 rounded-xl bg-[#0F172A] border border-[#293A52] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#38BDF8] flex items-center gap-1.5">
                        <Wand2 className="w-3.5 h-3.5" />
                        AI-Assisted Foreground Analysis
                      </span>
                      <button
                        type="button"
                        disabled={segmentBusy}
                        onClick={handleRunSegmentation}
                        className="px-2.5 py-1 rounded-lg bg-[#3478F6] text-white text-[11px] font-bold cursor-pointer"
                      >
                        {segmentBusy ? 'Analyzing...' : 'Analyze Artwork'}
                      </button>
                    </div>
                    {segmentNote && <p className="text-[11px] text-[#94A3B8] leading-relaxed">{segmentNote}</p>}
                    {segmentSuggestions.map((s) => (
                      <div key={s.id} className="text-[11px] p-2 rounded-lg bg-[#141B26] border border-[#1F2C3F] flex justify-between">
                        <span>{s.label}</span>
                        <span className="text-[#38BDF8] font-mono">{s.suggestedPreset}</span>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveDraft('editor')}
                  className="w-full py-2.5 rounded-xl bg-[#3478F6] hover:bg-[#4987F8] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Save & Open Scene Editor</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEW C: VISUAL SCENE EDITOR & TIMELINE */}
      {/* ===================================================================== */}
      {subView === 'editor' && (
        <div className="space-y-5">
          {/* Interactive 16:5 Homepage Canvas */}
          <div className="p-5 rounded-2xl bg-[#141B26] border border-[#1F2C3F] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#38BDF8]" />
                  Interactive Homepage Hero Stage (Drag Objects to Position)
                </h2>
                <p className="text-[11px] text-[#94A3B8]">
                  Paused layers or scrub positions let you drag characters & objects directly across the 16:5 banner.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setScrubSeconds(null);
                    setPreviewPlaying((p) => !p);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#172235] hover:bg-[#1E2E47] border border-[#293A52] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  {previewPlaying && scrubSeconds === null ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{previewPlaying && scrubSeconds === null ? 'Pause' : 'Play Loop'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setScrubSeconds(null);
                    setPreviewPlaying(true);
                    setPreviewReplayKey((k) => k + 1);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#172235] hover:bg-[#1E2E47] border border-[#293A52] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Replay</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveDraft()}
                  disabled={saving}
                  className="px-3.5 py-1.5 rounded-lg bg-[#3478F6] hover:bg-[#4987F8] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Scene</span>
                </button>
              </div>
            </div>

            <div className="w-full max-w-4xl mx-auto aspect-[16/5] rounded-[18px] overflow-hidden border border-white/15 shadow-2xl bg-[#080F1D]">
              <SeasonalCelebrationEngine
                key={previewReplayKey}
                event={draftEvent}
                mode="editor"
                playing={previewPlaying}
                scrubSeconds={scrubSeconds}
                selectedLayerId={selectedLayerId}
                onSelectLayer={setSelectedLayerId}
                onDragLayer={(layerId, x, y) => {
                  setDraftEvent((prev) => ({
                    ...prev,
                    assets: prev.assets.map((a) =>
                      a.id === layerId ? { ...a, positionX: x, positionY: y } : a
                    ),
                  }));
                }}
              />
            </div>

            {/* Timeline Scrubber */}
            <div className="flex items-center gap-3 pt-1 max-w-4xl mx-auto text-xs">
              <span className="font-mono text-[#94A3B8] shrink-0">
                Timeline: {scrubSeconds !== null ? `${scrubSeconds.toFixed(1)}s` : previewPlaying ? 'Playing' : 'Paused'}
              </span>
              <input
                type="range"
                min={0}
                max={draftEvent.sceneConfig.animationDuration || 14}
                step={0.2}
                value={scrubSeconds ?? 0}
                onChange={(e) => {
                  setPreviewPlaying(false);
                  setScrubSeconds(Number(e.target.value));
                }}
                className="flex-1"
              />
              {scrubSeconds !== null && (
                <button
                  type="button"
                  onClick={() => {
                    setScrubSeconds(null);
                    setPreviewPlaying(true);
                  }}
                  className="text-[11px] text-[#38BDF8] underline cursor-pointer shrink-0"
                >
                  Resume Live
                </button>
              )}
            </div>
          </div>

          {/* Layer Stack + Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Layer Order List */}
            <div className="lg:col-span-5 p-5 rounded-2xl bg-[#141B26] border border-[#1F2C3F] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#A6B1C2]">
                  Scene Layers ({draftEvent.assets.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setSubView('create')}
                  className="text-[11px] text-[#38BDF8] hover:underline cursor-pointer"
                >
                  + Add / Upload Layer
                </button>
              </div>
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {[...draftEvent.assets]
                  .sort((a, b) => a.layerOrder - b.layerOrder)
                  .map((layer) => (
                    <div
                      key={layer.id}
                      onClick={() => setSelectedLayerId(layer.id)}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        selectedLayerId === layer.id
                          ? 'bg-[#3478F6]/15 border-[#3478F6]'
                          : 'bg-[#101319] border-[#1F2C3F] hover:border-[#293A52]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{layer.assetName}</div>
                        <div className="text-[10.5px] text-[#94A3B8]">
                          {layer.assetType} · Order {layer.layerOrder} · <span className="text-[#38BDF8]">{layer.animationPreset}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => moveLayerOrder(layer.id, -1)}
                          className="p-1 rounded bg-[#172235] hover:bg-[#1E2E47] text-[#A6B1C2]"
                          title="Move layer back"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveLayerOrder(layer.id, 1)}
                          className="p-1 rounded bg-[#172235] hover:bg-[#1E2E47] text-[#A6B1C2]"
                          title="Move layer forward"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftEvent((prev) => ({
                              ...prev,
                              assets: prev.assets.filter((a) => a.id !== layer.id),
                            }))
                          }
                          className="p-1 rounded text-[#778397] hover:text-rose-400"
                          title="Remove layer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Selected Layer Transform & Animation Config */}
            <div className="lg:col-span-7 p-5 rounded-2xl bg-[#141B26] border border-[#1F2C3F] space-y-4">
              {selectedLayer ? (
                <>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#38BDF8] flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5" />
                      Layer Animation & Placement: {selectedLayer.assetName}
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        updateSelectedAsset({
                          positionX: 50,
                          positionY: 50,
                          rotation: 0,
                          scale: 1,
                        })
                      }
                      className="text-[11px] text-[#94A3B8] hover:text-white underline cursor-pointer"
                    >
                      Reset Position
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <label className="block text-[10.5px] text-[#94A3B8] mb-1">Animation Preset</label>
                      <select
                        value={selectedLayer.animationPreset}
                        onChange={(e) => {
                          const preset = e.target.value as AnimationPresetType;
                          updateSelectedAsset({
                            animationPreset: preset,
                            animationConfig: {
                              ...selectedLayer.animationConfig,
                              ...getPresetDefaults(preset),
                            },
                          });
                        }}
                        className="w-full px-2.5 py-2 rounded-lg bg-[#101319] border border-[#1F2C3F] text-white"
                      >
                        <option value="none">Static (None)</option>
                        {CELEBRATION_ANIMATION_PRESETS.map((p) => (
                          <option key={p.id} value={p.presetType}>
                            {p.presetName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-[#94A3B8] mb-1">Duration (s)</label>
                      <input
                        type="number"
                        step={0.5}
                        min={0.5}
                        value={selectedLayer.animationConfig?.duration ?? 12}
                        onChange={(e) =>
                          updateSelectedAsset({
                            animationConfig: {
                              ...selectedLayer.animationConfig,
                              duration: Number(e.target.value) || 10,
                            },
                          })
                        }
                        className="w-full px-2.5 py-2 rounded-lg bg-[#101319] border border-[#1F2C3F] text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-[#94A3B8] mb-1">Delay (s)</label>
                      <input
                        type="number"
                        step={0.2}
                        min={0}
                        value={selectedLayer.animationConfig?.delay ?? 0}
                        onChange={(e) =>
                          updateSelectedAsset({
                            animationConfig: {
                              ...selectedLayer.animationConfig,
                              delay: Number(e.target.value) || 0,
                            },
                          })
                        }
                        className="w-full px-2.5 py-2 rounded-lg bg-[#101319] border border-[#1F2C3F] text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-[#94A3B8] mb-1">Direction</label>
                      <select
                        value={selectedLayer.animationConfig?.direction || 'ltr'}
                        onChange={(e) =>
                          updateSelectedAsset({
                            animationConfig: {
                              ...selectedLayer.animationConfig,
                              direction: e.target.value as any,
                            },
                          })
                        }
                        className="w-full px-2.5 py-2 rounded-lg bg-[#101319] border border-[#1F2C3F] text-white"
                      >
                        <option value="ltr">Left → Right</option>
                        <option value="rtl">Right → Left</option>
                        <option value="normal">Normal</option>
                        <option value="alternate">Alternate</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10.5px] text-[#94A3B8] mb-1">Pos X (%)</label>
                      <input
                        type="number"
                        value={selectedLayer.positionX}
                        onChange={(e) => updateSelectedAsset({ positionX: Number(e.target.value) })}
                        className="w-full px-2.5 py-2 rounded-lg bg-[#101319] border border-[#1F2C3F] text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-[#94A3B8] mb-1">Pos Y (%)</label>
                      <input
                        type="number"
                        value={selectedLayer.positionY}
                        onChange={(e) => updateSelectedAsset({ positionY: Number(e.target.value) })}
                        className="w-full px-2.5 py-2 rounded-lg bg-[#101319] border border-[#1F2C3F] text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-[#94A3B8] mb-1">Width (%)</label>
                      <input
                        type="number"
                        min={5}
                        max={140}
                        value={selectedLayer.width}
                        onChange={(e) => updateSelectedAsset({ width: Number(e.target.value) || 40 })}
                        className="w-full px-2.5 py-2 rounded-lg bg-[#101319] border border-[#1F2C3F] text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-[#94A3B8] mb-1">Scale</label>
                      <input
                        type="number"
                        step={0.05}
                        min={0.2}
                        max={2.5}
                        value={selectedLayer.scale}
                        onChange={(e) => updateSelectedAsset({ scale: Number(e.target.value) || 1 })}
                        className="w-full px-2.5 py-2 rounded-lg bg-[#101319] border border-[#1F2C3F] text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[10.5px] text-[#94A3B8] mb-1">Start X (%)</label>
                      <input
                        type="number"
                        value={selectedLayer.animationConfig?.startX ?? -30}
                        onChange={(e) =>
                          updateSelectedAsset({
                            animationConfig: {
                              ...selectedLayer.animationConfig,
                              startX: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full px-2.5 py-2 rounded-lg bg-[#101319] border border-[#1F2C3F] text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-[#94A3B8] mb-1">End X (%)</label>
                      <input
                        type="number"
                        value={selectedLayer.animationConfig?.endX ?? 130}
                        onChange={(e) =>
                          updateSelectedAsset({
                            animationConfig: {
                              ...selectedLayer.animationConfig,
                              endX: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full px-2.5 py-2 rounded-lg bg-[#101319] border border-[#1F2C3F] text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-[#94A3B8] mb-1">Opacity</label>
                      <input
                        type="number"
                        step={0.05}
                        min={0}
                        max={1}
                        value={selectedLayer.opacity}
                        onChange={(e) => updateSelectedAsset({ opacity: Number(e.target.value) })}
                        className="w-full px-2.5 py-2 rounded-lg bg-[#101319] border border-[#1F2C3F] text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-[#94A3B8] mb-1">Trigger</label>
                      <select
                        value={selectedLayer.animationConfig?.trigger || 'loop'}
                        onChange={(e) =>
                          updateSelectedAsset({
                            animationConfig: {
                              ...selectedLayer.animationConfig,
                              trigger: e.target.value as any,
                            },
                          })
                        }
                        className="w-full px-2.5 py-2 rounded-lg bg-[#101319] border border-[#1F2C3F] text-white"
                      >
                        <option value="loop">Continuous Loop</option>
                        <option value="on_load">On Load</option>
                        <option value="on_hover">On Hover</option>
                      </select>
                    </div>
                  </div>
                </>
              ) : (
                <div className="h-44 flex items-center justify-center text-xs text-[#778397]">
                  Select a layer on the left or click an object on the canvas to configure its motion preset & timing.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEW D: SCHEDULING & PRIORITY */}
      {/* ===================================================================== */}
      {subView === 'schedule' && (
        <div className="space-y-5">
          {overlappingPairs.length > 0 && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/35 text-xs text-amber-200 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>Priority Conflict Resolution Active</span>
              </div>
              {overlappingPairs.map((msg, i) => (
                <div key={i} className="text-[11px]">
                  {msg}
                </div>
              ))}
            </div>
          )}

          <div className="rounded-2xl bg-[#141B26] border border-[#1F2C3F] overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#101319] text-[10.5px] uppercase tracking-wider text-[#778397] border-b border-[#1F2C3F]">
                <tr>
                  <th className="p-3.5">Event</th>
                  <th className="p-3.5">Start ({`Asia/Kolkata`})</th>
                  <th className="p-3.5">End</th>
                  <th className="p-3.5">Recurrence</th>
                  <th className="p-3.5">Priority</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F2C3F]/70">
                {events.map((ev) => (
                  <tr key={ev.id} className="hover:bg-[#101319]/40">
                    <td className="p-3.5 font-bold text-white">{ev.eventName}</td>
                    <td className="p-3.5 text-[#CBD5E1]">{new Date(ev.startAt).toLocaleString('en-IN')}</td>
                    <td className="p-3.5 text-[#CBD5E1]">{new Date(ev.endAt).toLocaleString('en-IN')}</td>
                    <td className="p-3.5 text-[#38BDF8]">
                      {ev.recurringYearly ? 'Annual Yearly' : 'One-Time'}
                    </td>
                    <td className="p-3.5 font-mono font-bold">{ev.priority}</td>
                    <td className="p-3.5 uppercase font-bold text-[11px]">{ev.status}</td>
                    <td className="p-3.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDraftEvent(ev);
                          setSubView('create');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#172235] text-[#38BDF8] cursor-pointer"
                      >
                        Edit
                      </button>
                      {ev.status === 'active' ? (
                        <button
                          type="button"
                          onClick={() => handlePauseToggle(ev, true)}
                          className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 cursor-pointer"
                        >
                          Pause
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handlePublishEvent(ev.id, true)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white cursor-pointer"
                        >
                          Activate Now
                        </button>
                      )}
                      {(ev.status === 'active' || ev.status === 'paused' || ev.isPublished || ev.isHomepageEnabled) && (
                        <button
                          type="button"
                          onClick={() => handleStopEvent(ev)}
                          className="px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-500/35 text-rose-300 cursor-pointer"
                        >
                          Stop
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEW E: RESPONSIVE LIVE PREVIEW & PUBLISH CONFIRMATION */}
      {/* ===================================================================== */}
      {subView === 'preview' && (
        <div className="space-y-5">
          <div className="p-5 rounded-2xl bg-[#141B26] border border-[#1F2C3F] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {(
                [
                  { id: 'desktop', label: 'Desktop', icon: <Monitor className="w-3.5 h-3.5" /> },
                  { id: 'tablet', label: 'Tablet', icon: <Tablet className="w-3.5 h-3.5" /> },
                  { id: 'mobile', label: 'Mobile', icon: <Smartphone className="w-3.5 h-3.5" /> },
                ] as const
              ).map((vp) => (
                <button
                  key={vp.id}
                  type="button"
                  onClick={() => setPreviewViewport(vp.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    previewViewport === vp.id
                      ? 'bg-[#3478F6] text-white'
                      : 'bg-[#101319] text-[#A6B1C2] border border-[#1F2C3F]'
                  }`}
                >
                  {vp.icon}
                  <span>{vp.label}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setScrubSeconds(null);
                  setPreviewPlaying((p) => !p);
                }}
                className="ml-2 px-3 py-1.5 rounded-lg bg-[#172235] border border-[#293A52] text-xs font-semibold cursor-pointer"
              >
                {previewPlaying ? 'Pause' : 'Play'}
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={saving}
                onClick={() => handlePublishEvent(draftEvent.id, false)}
                className="px-4 py-2 rounded-xl bg-[#172235] hover:bg-[#1E2E47] border border-[#293A52] text-xs font-bold text-[#38BDF8] cursor-pointer"
              >
                Confirm & Schedule
              </button>
              {(draftEvent.status === 'active' || draftEvent.isPublished || draftEvent.isHomepageEnabled) && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleStopEvent(draftEvent)}
                  className="px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Square className="w-3 h-3 fill-current" />
                  <span>Stop on Homepage</span>
                </button>
              )}
              <button
                type="button"
                disabled={saving}
                onClick={() => handlePublishEvent(draftEvent.id, true)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-600/20"
              >
                <Radio className="w-3.5 h-3.5" />
                <span>Confirm & Publish Live Now</span>
              </button>
            </div>
          </div>

          {/* Exact Homepage Mock Frame Surrounding the Animated Seasonal Hero */}
          <div
            className={`mx-auto rounded-2xl border border-[#293A52] bg-[#080F1D] p-6 sm:p-8 transition-all duration-300 space-y-5 ${
              previewViewport === 'mobile'
                ? 'max-w-[390px]'
                : previewViewport === 'tablet'
                ? 'max-w-[680px]'
                : 'max-w-[1040px]'
            }`}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#101A2B] border border-white/10 text-[11px] text-[#E2E8F0]">
              <span className="px-2 py-0.5 rounded-full bg-[#3478F6] text-white text-[9px] font-bold">NEW BATCH</span>
              <span className="truncate">Prelims 2027 Foundation Batch Modules & Test Series Now Live →</span>
            </div>

            <div className="font-playfair text-2xl sm:text-3xl font-bold text-white">Hi, Shiva kumar</div>

            <div
              className={`w-full rounded-[18px] overflow-hidden border border-white/10 shadow-2xl ${
                previewViewport === 'mobile' ? 'aspect-[16/6]' : 'aspect-[16/5]'
              }`}
            >
              <SeasonalCelebrationEngine
                key={previewReplayKey}
                event={draftEvent}
                mode="preview"
                viewport={previewViewport}
                playing={previewPlaying}
                scrubSeconds={null}
              />
            </div>

            <div
              className={`grid gap-3 ${
                previewViewport === 'mobile' ? 'grid-cols-2' : 'grid-cols-4'
              }`}
            >
              {['Habits', 'Skills', 'Today plan', 'Journal'].map((lbl) => (
                <div
                  key={lbl}
                  className="h-11 rounded-[12px] bg-[#101A2B] border border-white/10 flex items-center justify-center text-xs font-medium text-[#E2E8F0]"
                >
                  {lbl}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
