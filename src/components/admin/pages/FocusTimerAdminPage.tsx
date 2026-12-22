import React, { useState, useEffect } from 'react';
import {
  Timer,
  Save,
  RotateCcw,
  Plus,
  Edit3,
  Trash2,
  Check,
  X,
  Eye,
  EyeOff,
} from 'lucide-react';
import { focusTimerApi } from '../../../services/focusTimerApi';
import type { FocusTimerAdminConfig, FocusTimerPreset } from '../../../types/focusTimer';

export const FocusTimerAdminPage: React.FC = () => {
  const [config, setConfig] = useState<FocusTimerAdminConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // Preset editor modal state
  const [editingPreset, setEditingPreset] = useState<FocusTimerPreset | null>(null);
  const [isAddingPreset, setIsAddingPreset] = useState(false);

  const notify = (type: 'success' | 'error', text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 3800);
  };

  useEffect(() => {
    let active = true;
    focusTimerApi
      .getAdminConfig()
      .then((cfg) => {
        if (active) setConfig(cfg);
      })
      .catch((err) => notify('error', err?.message || 'Failed to load Focus Timer settings.'))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!config) return;
    setSaving(true);
    try {
      const saved = await focusTimerApi.saveAdminConfig(config);
      setConfig(saved);
      notify('success', 'Focus Timer defaults, limits, and presets saved live.');
    } catch (err: any) {
      notify('error', err?.message || 'Failed to save Focus Timer configuration.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    setSaving(true);
    try {
      const reset = await focusTimerApi.resetAdminConfig();
      setConfig(reset);
      setConfirmResetOpen(false);
      notify('success', 'Focus Timer configuration reset to system defaults.');
    } catch (err: any) {
      notify('error', err?.message || 'Failed to reset Focus Timer configuration.');
    } finally {
      setSaving(false);
    }
  };

  const openAddPreset = () => {
    setIsAddingPreset(true);
    setEditingPreset({
      id: `preset-${Date.now()}`,
      label: 'Custom Focus Block',
      studyMinutes: 45,
      shortBreakMinutes: 8,
      longBreakMinutes: 20,
      sessionsBeforeLongBreak: 4,
      isPublished: true,
    });
  };

  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!config || !editingPreset) return;
    const cleanLabel = editingPreset.label.trim() || 'Study Preset';
    const nextPreset: FocusTimerPreset = { ...editingPreset, label: cleanLabel };
    const nextList = isAddingPreset
      ? [...config.presets, nextPreset]
      : config.presets.map((p) => (p.id === nextPreset.id ? nextPreset : p));
    setConfig({ ...config, presets: nextList });
    setEditingPreset(null);
    setIsAddingPreset(false);
  };

  const handleDeletePreset = (id: string) => {
    if (!config) return;
    setConfig({
      ...config,
      presets: config.presets.filter((p) => p.id !== id),
    });
  };

  const handleTogglePresetPublished = (id: string) => {
    if (!config) return;
    setConfig({
      ...config,
      presets: config.presets.map((p) =>
        p.id === id ? { ...p, isPublished: !p.isPublished } : p
      ),
    });
  };

  if (loading || !config) {
    return (
      <div className="bg-white rounded-xl border border-[#EAEAEA] p-8 text-center text-xs text-slate-500">
        Loading Study Tools · Focus Timer settings...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="border-b border-[#EAEAEA] pb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[11px] font-semibold bg-[#0A2540] text-white rounded">
              STUDY TOOLS &rarr; FOCUS TIMER
            </span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Timer className="w-5 h-5 text-[#2878F0]" />
            Deep Focus Study Timer Management
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Configure system defaults, allowed duration ranges, student customization rules, notifications, and published presets.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to System Defaults
          </button>
          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#2878F0] hover:bg-[#1E63CC] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`p-3.5 rounded-lg border text-xs font-medium flex items-center gap-2 ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <X className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Global Switches & Default Notification Behavior */}
        <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2.5">
            Feature Enablement &amp; Default Behavior
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex items-center justify-between gap-3 p-3.5 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-slate-800">Enable Focus Timer</p>
                <p className="text-[11px] text-slate-500">Show/hide Focus Timer in the student dashboard</p>
              </div>
              <input
                type="checkbox"
                checked={config.isEnabled}
                onChange={(e) => setConfig({ ...config, isEnabled: e.target.checked })}
                className="w-4 h-4 accent-[#2878F0]"
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-3.5 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-slate-800">Allow Student Customization</p>
                <p className="text-[11px] text-slate-500">Let students customize durations &amp; preferences</p>
              </div>
              <input
                type="checkbox"
                checked={config.allowStudentCustomization}
                onChange={(e) =>
                  setConfig({ ...config, allowStudentCustomization: e.target.checked })
                }
                className="w-4 h-4 accent-[#2878F0]"
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-3.5 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-slate-800">Default Sound Notification</p>
                <p className="text-[11px] text-slate-500">Play gentle completion chime by default</p>
              </div>
              <input
                type="checkbox"
                checked={config.defaultSettings.soundEnabled}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    defaultSettings: {
                      ...config.defaultSettings,
                      soundEnabled: e.target.checked,
                    },
                  })
                }
                className="w-4 h-4 accent-[#2878F0]"
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-3.5 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-slate-800">Default Browser Notifications</p>
                <p className="text-[11px] text-slate-500">Enable desktop alert when session completes</p>
              </div>
              <input
                type="checkbox"
                checked={config.defaultSettings.browserNotificationsEnabled}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    defaultSettings: {
                      ...config.defaultSettings,
                      browserNotificationsEnabled: e.target.checked,
                    },
                  })
                }
                className="w-4 h-4 accent-[#2878F0]"
              />
            </label>
          </div>
        </div>

        {/* Default Timer Values */}
        <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2.5">
            Default Timer Configuration
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Study Hours (0–5)
              </label>
              <input
                type="number"
                min={0}
                max={5}
                value={config.defaultSettings.studyHours}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    defaultSettings: {
                      ...config.defaultSettings,
                      studyHours: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Study Minutes (0–59)
              </label>
              <input
                type="number"
                min={config.defaultSettings.studyHours === 0 ? 1 : 0}
                max={59}
                value={config.defaultSettings.studyMinutes}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    defaultSettings: {
                      ...config.defaultSettings,
                      studyMinutes: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Short Break (min)
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={config.defaultSettings.shortBreakMinutes}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    defaultSettings: {
                      ...config.defaultSettings,
                      shortBreakMinutes: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Long Break (min)
              </label>
              <input
                type="number"
                min={1}
                max={60}
                value={config.defaultSettings.longBreakMinutes}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    defaultSettings: {
                      ...config.defaultSettings,
                      longBreakMinutes: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Long Break Every
              </label>
              <select
                value={config.defaultSettings.sessionsBeforeLongBreak}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    defaultSettings: {
                      ...config.defaultSettings,
                      sessionsBeforeLongBreak: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
              >
                {[2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} sessions
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Default Cycles
              </label>
              <input
                type="number"
                min={1}
                max={24}
                disabled={config.defaultSettings.isIndefinite}
                value={config.defaultSettings.totalSessions}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    defaultSettings: {
                      ...config.defaultSettings,
                      totalSessions: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 disabled:opacity-50"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-5 pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={config.defaultSettings.isIndefinite}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    defaultSettings: {
                      ...config.defaultSettings,
                      isIndefinite: e.target.checked,
                    },
                  })
                }
                className="w-4 h-4 accent-[#2878F0]"
              />
              Continue Indefinitely by Default
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={config.defaultSettings.autoTransition}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    defaultSettings: {
                      ...config.defaultSettings,
                      autoTransition: e.target.checked,
                    },
                  })
                }
                className="w-4 h-4 accent-[#2878F0]"
              />
              Auto-Transition Between Study &amp; Break
            </label>
          </div>
        </div>

        {/* Min/Max Allowed Durations */}
        <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2.5">
            Minimum &amp; Maximum Allowed Durations
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 space-y-2">
              <p className="text-xs font-bold text-slate-800">Study Duration Bounds (min)</p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-500">Min</label>
                  <input
                    type="number"
                    min={1}
                    max={359}
                    value={config.durationLimits.minStudyMinutes}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        durationLimits: {
                          ...config.durationLimits,
                          minStudyMinutes: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500">Max (up to 359)</label>
                  <input
                    type="number"
                    min={1}
                    max={359}
                    value={config.durationLimits.maxStudyMinutes}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        durationLimits: {
                          ...config.durationLimits,
                          maxStudyMinutes: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white text-slate-900"
                  />
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 space-y-2">
              <p className="text-xs font-bold text-slate-800">Short Break Bounds (min)</p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-500">Min</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={config.durationLimits.minShortBreakMinutes}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        durationLimits: {
                          ...config.durationLimits,
                          minShortBreakMinutes: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500">Max (up to 30)</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={config.durationLimits.maxShortBreakMinutes}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        durationLimits: {
                          ...config.durationLimits,
                          maxShortBreakMinutes: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white text-slate-900"
                  />
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 space-y-2">
              <p className="text-xs font-bold text-slate-800">Long Break Bounds (min)</p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-500">Min</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={config.durationLimits.minLongBreakMinutes}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        durationLimits: {
                          ...config.durationLimits,
                          minLongBreakMinutes: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500">Max (up to 60)</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={config.durationLimits.maxLongBreakMinutes}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        durationLimits: {
                          ...config.durationLimits,
                          maxLongBreakMinutes: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white text-slate-900"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Preset Management */}
        <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Timer Presets Management</h3>
              <p className="text-[11px] text-slate-500">
                Create, edit, publish/unpublish, or remove study presets shown in the student Focus Timer. Click Save Configuration above to publish changes.
              </p>
            </div>
            <button
              type="button"
              onClick={openAddPreset}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#2878F0] hover:bg-[#1E63CC] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              New Preset
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">Preset Name</th>
                  <th className="px-3 py-2.5 font-semibold">Study</th>
                  <th className="px-3 py-2.5 font-semibold">Short Break</th>
                  <th className="px-3 py-2.5 font-semibold">Long Break</th>
                  <th className="px-3 py-2.5 font-semibold">Long Break Every</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {config.presets.map((preset) => (
                  <tr key={preset.id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5 font-semibold text-slate-800">{preset.label}</td>
                    <td className="px-3 py-2.5 text-slate-700">{preset.studyMinutes}m</td>
                    <td className="px-3 py-2.5 text-slate-700">{preset.shortBreakMinutes}m</td>
                    <td className="px-3 py-2.5 text-slate-700">{preset.longBreakMinutes}m</td>
                    <td className="px-3 py-2.5 text-slate-700">{preset.sessionsBeforeLongBreak} sessions</td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          preset.isPublished
                            ? 'bg-emerald-500/15 text-emerald-600'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {preset.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => handleTogglePresetPublished(preset.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                        title={preset.isPublished ? 'Unpublish' : 'Publish'}
                      >
                        {preset.isPublished ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        {preset.isPublished ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingPreset(false);
                          setEditingPreset({ ...preset });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePreset(preset.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </form>

      {/* Preset Modal */}
      {editingPreset && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSavePreset}
            className="max-w-md w-full bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">
                {isAddingPreset ? 'Create Timer Preset' : 'Edit Timer Preset'}
              </h4>
              <button
                type="button"
                onClick={() => setEditingPreset(null)}
                className="p-1 text-slate-500 hover:bg-slate-100 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Preset Label</label>
              <input
                type="text"
                required
                value={editingPreset.label}
                onChange={(e) => setEditingPreset({ ...editingPreset, label: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Study (min)</label>
                <input
                  type="number"
                  min={1}
                  max={359}
                  value={editingPreset.studyMinutes}
                  onChange={(e) =>
                    setEditingPreset({ ...editingPreset, studyMinutes: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Short Break (min)</label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={editingPreset.shortBreakMinutes}
                  onChange={(e) =>
                    setEditingPreset({ ...editingPreset, shortBreakMinutes: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Long Break (min)</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={editingPreset.longBreakMinutes}
                  onChange={(e) =>
                    setEditingPreset({ ...editingPreset, longBreakMinutes: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Long Break Every</label>
                <select
                  value={editingPreset.sessionsBeforeLongBreak}
                  onChange={(e) =>
                    setEditingPreset({
                      ...editingPreset,
                      sessionsBeforeLongBreak: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                >
                  {[2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} sessions
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={editingPreset.isPublished}
                onChange={(e) =>
                  setEditingPreset({ ...editingPreset, isPublished: e.target.checked })
                }
                className="w-4 h-4 accent-[#2878F0]"
              />
              Published (Visible to students)
            </label>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingPreset(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#2878F0] text-white text-xs font-semibold cursor-pointer"
              >
                Apply Preset
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirm Reset Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="max-w-sm w-full bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-2xl">
            <h4 className="text-sm font-bold text-slate-900">Reset Timer Configuration?</h4>
            <p className="text-xs text-slate-600">
              This will restore default Focus Timer durations, limits, notifications, and presets to system defaults.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetDefaults}
                className="px-3.5 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
