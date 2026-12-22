import React, { useState, useEffect } from 'react';
import {
  Droplets,
  Wind,
  BookOpen,
  Footprints,
  CheckCircle2,
  Circle,
  SlidersHorizontal,
  HeartHandshake,
  Save,
} from 'lucide-react';
import type { WellnessActivity, WellnessPreferences } from '../../types/fiveAmClub';

interface MorningWellnessCompanionProps {
  activities: WellnessActivity[];
  preferences: WellnessPreferences;
  onToggleActivity: (activityKey: string, durationMinutes: number) => Promise<void>;
  onSavePreferences: (prefs: Partial<WellnessPreferences>) => Promise<void>;
}

const getWellnessIcon = (iconName: string) => {
  switch (iconName) {
    case 'Droplets':
      return <Droplets className="w-4 h-4 text-[#2563EB]" />;
    case 'Wind':
      return <Wind className="w-4 h-4 text-[#5736D9]" />;
    case 'BookOpen':
      return <BookOpen className="w-4 h-4 text-[#F59E0B]" />;
    default:
      return <Footprints className="w-4 h-4 text-[#16B978]" />;
  }
};

export const MorningWellnessCompanion: React.FC<MorningWellnessCompanionProps> = ({
  activities,
  preferences,
  onToggleActivity,
  onSavePreferences,
}) => {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [localPrefs, setLocalPrefs] = useState(preferences);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    setLocalPrefs(preferences);
  }, [preferences]);

  const completedCount = activities.filter((a) => a.completedToday).length;

  const handleToggle = async (act: WellnessActivity) => {
    setBusyKey(act.activityKey);
    try {
      await onToggleActivity(act.activityKey, act.suggestedMinutes);
    } finally {
      setBusyKey(null);
    }
  };

  const handleSavePrefs = async () => {
    setSaving(true);
    setSavedMsg('');
    try {
      await onSavePreferences(localPrefs);
      setSavedMsg('Wellness preferences saved.');
      window.setTimeout(() => setSavedMsg(''), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="five-am-club-card px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#FFF4E0] flex items-center justify-center shrink-0">
            <HeartHandshake className="w-5 h-5 text-[#D97706]" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#14234D] leading-tight">Your Morning Wellness</h2>
            <p className="text-[11px] text-[#78839F]">Small habits. A stronger mind and body.</p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#16B978]/15 text-[#16B978] text-xs font-bold">
          Daily Care Progress: {completedCount}/{activities.length}
        </span>
      </div>

      {savedMsg && (
        <div className="px-3.5 py-2 rounded-xl bg-[#16B978]/12 border border-[#16B978]/30 text-xs font-semibold text-[#16B978]">
          {savedMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* Left: Daily Wellness Checklist */}
        <section className="lg:col-span-7 five-am-club-card p-4 space-y-2.5">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#78839F]">
            Daily Morning Wellness Checklist
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {activities.map((act) => (
              <div
                key={act.id}
                onClick={() => !busyKey && handleToggle(act)}
                className={`p-3 rounded-xl border transition-all flex items-start gap-2.5 cursor-pointer ${
                  act.completedToday
                    ? 'bg-[#16B978]/10 border-[#16B978]/35'
                    : 'fac-light-surface border-[#E3E8F5] hover:border-[#8B65F5]'
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-[#F0F2FF] flex items-center justify-center shrink-0 mt-0.5">
                  {getWellnessIcon(act.iconName)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#14234D]">{act.title}</span>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#F0F2FF] text-[#5736D9] shrink-0">
                      {act.suggestedMinutes} min
                    </span>
                  </div>
                  <p className="text-[11px] text-[#78839F] leading-snug mt-1">{act.description}</p>
                </div>
                <button
                  type="button"
                  disabled={busyKey === act.activityKey}
                  aria-label={act.completedToday ? 'Completed' : 'Mark Complete'}
                  className="shrink-0 mt-0.5 text-[#5736D9]"
                >
                  {act.completedToday ? (
                    <CheckCircle2 className="w-5 h-5 text-[#16B978]" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#CBD5E1]" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Wellness & Break Preferences */}
        <section className="lg:col-span-5 five-am-club-card p-4 flex flex-col justify-between space-y-3">
          <div className="space-y-2.5 text-xs">
            <div className="font-bold text-[#14234D] flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4 text-[#5736D9]" />
              <span>Wellness &amp; Revision Break Preferences</span>
            </div>

            <label className="flex items-center justify-between gap-2 py-1 border-b border-[#E3E8F5]/60">
              <span className="text-[#14234D]">Morning Wellness Reminders</span>
              <input
                type="checkbox"
                checked={localPrefs.morningReminders}
                onChange={(e) => setLocalPrefs({ ...localPrefs, morningReminders: e.target.checked })}
                className="accent-[#5736D9]"
              />
            </label>
            <label className="flex items-center justify-between gap-2 py-1 border-b border-[#E3E8F5]/60">
              <span className="text-[#14234D]">Meditation &amp; Reading Reminders</span>
              <input
                type="checkbox"
                checked={localPrefs.meditationReadingReminders}
                onChange={(e) => setLocalPrefs({ ...localPrefs, meditationReadingReminders: e.target.checked })}
                className="accent-[#5736D9]"
              />
            </label>
            <label className="flex items-center justify-between gap-2 py-1 border-b border-[#E3E8F5]/60">
              <span className="text-[#14234D]">Post-Revision Walk Reminder</span>
              <input
                type="checkbox"
                checked={localPrefs.postRevisionReminders}
                onChange={(e) => setLocalPrefs({ ...localPrefs, postRevisionReminders: e.target.checked })}
                className="accent-[#5736D9]"
              />
            </label>
            <label className="flex items-center justify-between gap-2 py-1 border-b border-[#E3E8F5]/60">
              <span className="text-[#14234D]">Weekend Reminders</span>
              <input
                type="checkbox"
                checked={localPrefs.weekendMode}
                onChange={(e) => setLocalPrefs({ ...localPrefs, weekendMode: e.target.checked })}
                className="accent-[#5736D9]"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div>
                <span className="text-[11px] text-[#78839F] block mb-1">Revision Interval (min)</span>
                <input
                  type="number"
                  min={15}
                  max={90}
                  value={localPrefs.revisionIntervalMinutes}
                  onChange={(e) =>
                    setLocalPrefs({ ...localPrefs, revisionIntervalMinutes: Math.max(15, Number(e.target.value) || 40) })
                  }
                  className="w-full px-2.5 py-1.5 rounded-xl border border-[#E3E8F5] text-xs font-semibold"
                />
              </div>
              <div>
                <span className="text-[11px] text-[#78839F] block mb-1">Break Duration (min)</span>
                <input
                  type="number"
                  min={2}
                  max={20}
                  value={localPrefs.breakDurationMinutes}
                  onChange={(e) =>
                    setLocalPrefs({ ...localPrefs, breakDurationMinutes: Math.max(2, Number(e.target.value) || 5) })
                  }
                  className="w-full px-2.5 py-1.5 rounded-xl border border-[#E3E8F5] text-xs font-semibold"
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handleSavePrefs}
            className="w-full py-2 rounded-xl five-am-club-btn-primary text-xs font-bold inline-flex items-center justify-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Wellness Preferences'}
          </button>
        </section>
      </div>
    </div>
  );
};
