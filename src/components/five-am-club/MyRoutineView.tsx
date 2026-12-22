import React, { useState, useEffect } from 'react';
import { Clock, Plus, Trash2, CheckCircle2, Calendar, Shield, Save } from 'lucide-react';
import { fiveAmClubService } from '../../services/fiveAmClubService';
import type { ClubMembership, ClubSquad } from '../../types/fiveAmClub';

interface MyRoutineViewProps {
  squads: ClubSquad[];
  membership: ClubMembership | null;
  onSaved: () => void;
}

const DEFAULT_SLOTS = [
  { id: 'slot-1', time: '05:00 AM', title: 'Hydration & Morning Check-in', category: 'wellness' as const, durationMin: 10 },
  { id: 'slot-2', time: '05:15 AM', title: 'Core Subject Revision Block', category: 'revision' as const, durationMin: 40 },
  { id: 'slot-3', time: '06:00 AM', title: 'In-Topic Flashcards & MCQs', category: 'mcq' as const, durationMin: 20 },
  { id: 'slot-4', time: '06:25 AM', title: 'Outdoor Walk / Light Exercise', category: 'wellness' as const, durationMin: 20 },
];

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const MyRoutineView: React.FC<MyRoutineViewProps> = ({ squads, membership, onSaved }) => {
  const [squadId, setSquadId] = useState(membership?.squadId || squads[0]?.id || '');
  const [wakeUpTime, setWakeUpTime] = useState(membership?.wakeUpTime || '05:00');
  const [revisionDurationMin, setRevisionDurationMin] = useState(membership?.revisionDurationMin || 40);
  const [dailyRoutine, setDailyRoutine] = useState(
    membership?.dailyRoutine && membership.dailyRoutine.length > 0 ? membership.dailyRoutine : DEFAULT_SLOTS
  );
  const [weeklyRoutine, setWeeklyRoutine] = useState<Record<string, string[]>>(
    membership?.weeklyRoutine || {
      Mon: ['Polity'],
      Tue: ['Economy'],
      Wed: ['History'],
      Thu: ['Geography'],
      Fri: ['Environment'],
      Sat: ['Spaced Revision'],
      Sun: ['Weekly Review'],
    }
  );
  const [privacyPublic, setPrivacyPublic] = useState(membership?.privacyPublicLeaderboard ?? true);
  const [displayAlias, setDisplayAlias] = useState(membership?.displayAlias || '');
  const [stateName, setStateName] = useState(membership?.stateName || '');
  const [recentCheckins, setRecentCheckins] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const [newTime, setNewTime] = useState('06:45 AM');
  const [newTitle, setNewTitle] = useState('');
  const [newDur, setNewDur] = useState(30);

  useEffect(() => {
    fiveAmClubService
      .getRoutine()
      .then((res) => {
        if (res.data?.recentCheckins) setRecentCheckins(res.data.recentCheckins);
      })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setSavedMsg('');
    try {
      await fiveAmClubService.saveRoutine({
        squadId,
        wakeUpTime,
        revisionDurationMin,
        dailyRoutine,
        weeklyRoutine,
        privacyPublicLeaderboard: privacyPublic,
        displayAlias,
        stateName,
      });
      setSavedMsg('Your routine & preferences have been saved.');
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  const addSlot = () => {
    if (!newTitle.trim()) return;
    setDailyRoutine((prev) => [
      ...prev,
      {
        id: `slot-${Date.now()}`,
        time: newTime,
        title: newTitle.trim(),
        category: 'revision',
        durationMin: Number(newDur) || 30,
      },
    ]);
    setNewTitle('');
  };

  return (
    <div className="space-y-2.5">
      <div className="five-am-club-card px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-extrabold text-[#14234D]">My Morning Routine</h2>
          <p className="text-[11px] text-[#78839F]">
            Design a sustainable, restorative morning schedule — consistency grows with proper sleep and recovery.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="px-3.5 py-1.5 rounded-xl five-am-club-btn-primary text-[11px] font-bold inline-flex items-center gap-1.5"
        >
          <Save className="w-3.5 h-3.5" />
          {saving ? 'Saving...' : 'Save Routine'}
        </button>
      </div>

      {savedMsg && (
        <div className="px-3 py-1.5 rounded-xl bg-[#16B978]/12 border border-[#16B978]/30 text-[11px] font-semibold text-[#16B978]">
          {savedMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-stretch">
        {/* Preferences & Squad */}
        <div className="lg:col-span-5 five-am-club-card p-3.5 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-2 text-[11px]">
            <h3 className="text-xs font-bold text-[#14234D] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#5736D9]" />
              Squad & Sleep-Healthy Timing
            </h3>

            <div>
              <label className="block font-semibold text-[#78839F] mb-0.5">Preferred Morning Squad</label>
              <select
                value={squadId}
                onChange={(e) => setSquadId(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl border border-[#E3E8F5] text-[11px] font-semibold"
              >
                {squads.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.timeSlot})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-[#78839F] mb-0.5">Target Wake-Up</label>
                <input
                  type="time"
                  value={wakeUpTime}
                  onChange={(e) => setWakeUpTime(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-[#E3E8F5] text-[11px] font-semibold"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#78839F] mb-0.5">Focus Block (min)</label>
                <input
                  type="number"
                  min={20}
                  max={90}
                  value={revisionDurationMin}
                  onChange={(e) => setRevisionDurationMin(Number(e.target.value) || 40)}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-[#E3E8F5] text-[11px] font-semibold"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-[#E3E8F5] space-y-1.5">
              <div className="font-bold text-[#14234D] flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-[#5736D9]" />
                Leaderboard Privacy & Profile
              </div>
              <label className="flex items-center justify-between">
                <span className="text-[#526082]">Show my name on public leaderboards</span>
                <input
                  type="checkbox"
                  checked={privacyPublic}
                  onChange={(e) => setPrivacyPublic(e.target.checked)}
                  className="accent-[#5736D9]"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={displayAlias}
                  onChange={(e) => setDisplayAlias(e.target.value)}
                  placeholder="Optional alias"
                  className="px-2.5 py-1.5 rounded-xl border border-[#E3E8F5] text-[11px]"
                />
                <input
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="State (e.g. Telangana)"
                  className="px-2.5 py-1.5 rounded-xl border border-[#E3E8F5] text-[11px]"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-[#E3E8F5]">
            <h4 className="text-[11px] font-bold text-[#78839F] mb-1">Recent Check-in History ({recentCheckins.length})</h4>
            <div className="flex flex-wrap gap-1">
              {recentCheckins.slice(0, 10).map((c, i) => (
                <span
                  key={i}
                  className="px-1.5 py-0.5 rounded-md bg-[#16B978]/12 text-[#16B978] text-[10px] font-bold inline-flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {String(c.checkin_date).slice(5, 10)}
                </span>
              ))}
              {recentCheckins.length === 0 && (
                <span className="text-[11px] text-[#78839F]">Check in from the Dashboard to start your history.</span>
              )}
            </div>
          </div>
        </div>

        {/* Daily Schedule + Weekly Focus */}
        <div className="lg:col-span-7 space-y-2.5 flex flex-col justify-between">
          <div className="five-am-club-card p-3.5 space-y-2">
            <h3 className="text-xs font-bold text-[#14234D]">Daily Morning Schedule</h3>
            <div className="space-y-1 max-h-[165px] overflow-y-auto pr-0.5">
              {dailyRoutine.map((slot) => (
                <div
                  key={slot.id}
                  className="px-2.5 py-1.5 rounded-xl border border-[#E3E8F5] bg-[#F5F7FF]/60 flex items-center justify-between gap-2 text-[11px]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-2 py-0.5 rounded-md fac-light-surface border border-[#E3E8F5] font-bold text-[#5736D9] shrink-0">
                      {slot.time}
                    </span>
                    <span className="font-bold text-[#14234D] truncate">{slot.title}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[#78839F] font-semibold">{slot.durationMin}m</span>
                    <button
                      type="button"
                      onClick={() => setDailyRoutine((p) => p.filter((x) => x.id !== slot.id))}
                      className="text-[#78839F] hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1 pr-10">
              <input
                type="text"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-20 px-2 py-1.5 rounded-xl border border-[#E3E8F5] text-[11px]"
                placeholder="06:45 AM"
              />
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-xl border border-[#E3E8F5] text-[11px]"
                placeholder="Add study or wellness block..."
              />
              <input
                type="number"
                value={newDur}
                onChange={(e) => setNewDur(Number(e.target.value))}
                className="w-14 px-2 py-1.5 rounded-xl border border-[#E3E8F5] text-[11px]"
              />
              <button
                type="button"
                onClick={addSlot}
                className="px-3 py-1.5 rounded-xl bg-[#F0F2FF] text-[#5736D9] text-[11px] font-bold inline-flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                Add
              </button>
            </div>
          </div>

          <div className="five-am-club-card p-3.5 space-y-2">
            <h3 className="text-xs font-bold text-[#14234D] flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#5736D9]" />
              Weekly Subject Allocation
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5 pr-10">
              {WEEKDAYS.map((day) => (
                <div key={day} className="p-2 rounded-xl bg-[#F5F7FF] border border-[#E3E8F5] space-y-1">
                  <div className="text-[10px] font-extrabold text-[#5736D9]">{day}</div>
                  <input
                    type="text"
                    value={(weeklyRoutine[day] || []).join(', ')}
                    onChange={(e) =>
                      setWeeklyRoutine((prev) => ({
                        ...prev,
                        [day]: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                      }))
                    }
                    className="w-full px-1.5 py-1 rounded-lg border border-[#E3E8F5] text-[11px] text-[#14234D]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
