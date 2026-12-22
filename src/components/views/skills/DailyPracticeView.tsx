import React, { useEffect, useMemo, useState } from 'react';
import { Play, Pause, Square, CheckCircle2, Flame, Clock, Timer } from 'lucide-react';
import type { PracticeSession, SkillItem } from '../../../types/skillsWorkspace';

interface DailyPracticeViewProps {
  skills: SkillItem[];
  practiceSessions: PracticeSession[];
  userId: string;
  onLogPractice: (session: PracticeSession) => void;
}

export const DailyPracticeView: React.FC<DailyPracticeViewProps> = ({
  skills,
  practiceSessions,
  userId,
  onLogPractice,
}) => {
  const activeSkills = useMemo(() => skills.filter((s) => !s.isArchived), [skills]);
  const [selectedSkillId, setSelectedSkillId] = useState<string>(() => activeSkills[0]?.id || '');
  const [activity, setActivity] = useState('');
  const [plannedMins, setPlannedMins] = useState(25);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timerState, setTimerState] = useState<'idle' | 'running' | 'paused' | 'finishing'>('idle');
  const [learned, setLearned] = useState('');
  const [rating, setRating] = useState(4);

  const effectiveSkillId = activeSkills.some((s) => s.id === selectedSkillId)
    ? selectedSkillId
    : activeSkills[0]?.id || '';

  useEffect(() => {
    if (timerState !== 'running') return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [timerState]);

  const todayStr = new Date().toISOString().split('T')[0];

  const todaySessions = useMemo(
    () => practiceSessions.filter((s) => s.practiceDate === todayStr),
    [practiceSessions, todayStr]
  );

  // Current practice streak
  const currentStreak = useMemo(() => {
    const dates = new Set(practiceSessions.map((s) => s.practiceDate));
    let streak = 0;
    const d = new Date();
    while (true) {
      const key = d.toISOString().split('T')[0];
      if (dates.has(key)) {
        streak += 1;
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }, [practiceSessions]);

  // 28-day heatmap
  const heatmapDays = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of practiceSessions) {
      map[s.practiceDate] = (map[s.practiceDate] || 0) + s.durationMinutes;
    }
    return Array.from({ length: 28 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (27 - i));
      const key = d.toISOString().split('T')[0];
      return { dateStr: key, mins: map[key] || 0 };
    });
  }, [practiceSessions]);

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleCompleteSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveSkillId) return;
    const mins = Math.max(1, Math.round(elapsedSec / 60) || plannedMins);
    onLogPractice({
      id: `ps-${Date.now()}`,
      skillId: effectiveSkillId,
      userId,
      practiceDate: todayStr,
      durationMinutes: mins,
      activity: activity.trim() || 'Focused Practice Session',
      learned: learned.trim(),
      difficulties: '',
      selfRating: rating,
      notes: '',
      evidence: [],
      createdAt: new Date().toISOString(),
    });
    setActivity('');
    setLearned('');
    setElapsedSec(0);
    setTimerState('idle');
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#080C13] p-5 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2DD4BF]">
              Daily Routine
            </span>
            <h1 className="text-2xl font-bold text-[#F4F7FC] mt-0.5">Daily Practice Center</h1>
            <p className="text-xs text-[#A6B1C2] mt-0.5">
              Practice at your own pace, track sessions, and reflect on progress.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-xl bg-[#101319] border border-[#293A52] flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#2DD4BF]" />
              <span className="text-xs font-bold text-[#F4F7FC]">{currentStreak} day streak</span>
            </div>
          </div>
        </div>

        {activeSkills.length === 0 ? (
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-12 text-center space-y-2">
            <Timer className="w-9 h-9 text-[#3294FF] mx-auto" />
            <h3 className="text-base font-bold text-[#F4F7FC]">
              Your practice journey starts here
            </h3>
            <p className="text-xs text-[#A6B1C2]">
              Add a skill first, then complete your first focused practice session today.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Practice Timer & Session Recorder */}
            <div className="lg:col-span-2 bg-[#141B26] border border-[#293A52] rounded-2xl p-6 space-y-5">
              <h2 className="text-base font-bold text-[#F4F7FC]">Today&apos;s Practice</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#A6B1C2] mb-1">
                    Select Skill
                  </label>
                  <select
                    value={effectiveSkillId}
                    onChange={(e) => setSelectedSkillId(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs font-semibold text-[#F4F7FC]"
                  >
                    {activeSkills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.icon} {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#A6B1C2] mb-1">
                    Target Duration (mins)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={180}
                    value={plannedMins}
                    onChange={(e) => setPlannedMins(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#A6B1C2] mb-1">
                  Practice Activity
                </label>
                <input
                  type="text"
                  value={activity}
                  onChange={(e) => setActivity(e.target.value)}
                  placeholder="What are you practising in this session?"
                  className="w-full h-10 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                />
              </div>

              {/* Timer Box */}
              <div className="p-6 rounded-2xl bg-[#101319] border border-[#293A52] flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase text-[#3294FF]">
                    Session Timer
                  </span>
                  <div className="text-4xl font-mono font-bold text-[#F4F7FC] mt-1">
                    {formatClock(elapsedSec)}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {timerState === 'idle' && (
                    <button
                      type="button"
                      onClick={() => setTimerState('running')}
                      className="px-4 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-4 h-4" />
                      <span>Start Practice</span>
                    </button>
                  )}
                  {timerState === 'running' && (
                    <>
                      <button
                        type="button"
                        onClick={() => setTimerState('paused')}
                        className="px-4 py-2.5 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-bold text-[#F4F7FC] flex items-center gap-1.5 cursor-pointer"
                      >
                        <Pause className="w-4 h-4" />
                        <span>Pause</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setTimerState('finishing')}
                        className="px-4 py-2.5 rounded-xl bg-[#2DD4BF] text-[#080C13] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Square className="w-3.5 h-3.5" />
                        <span>Complete</span>
                      </button>
                    </>
                  )}
                  {timerState === 'paused' && (
                    <>
                      <button
                        type="button"
                        onClick={() => setTimerState('running')}
                        className="px-4 py-2.5 rounded-xl bg-[#1677F8] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-4 h-4" />
                        <span>Resume</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setTimerState('finishing')}
                        className="px-4 py-2.5 rounded-xl bg-[#2DD4BF] text-[#080C13] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Square className="w-3.5 h-3.5" />
                        <span>Finish</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {timerState === 'finishing' && (
                <form
                  onSubmit={handleCompleteSession}
                  className="p-4 rounded-2xl bg-[#172235] border border-[#1677F8]/40 space-y-3"
                >
                  <h4 className="text-xs font-bold text-[#F4F7FC]">Session Reflection</h4>
                  <input
                    type="text"
                    value={learned}
                    onChange={(e) => setLearned(e.target.value)}
                    placeholder="What did you learn or improve during this session?"
                    className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                  />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-[#A6B1C2]">
                      <span>Self-rating:</span>
                      <select
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                        className="h-8 px-2 rounded-lg bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
                      >
                        {[5, 4, 3, 2, 1].map((r) => (
                          <option key={r} value={r}>
                            {r} / 5
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#1677F8] text-xs font-bold text-white cursor-pointer"
                    >
                      Save Session
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Today's Completed & Monthly Heatmap */}
            <div className="space-y-6">
              <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-[#F4F7FC]">
                  Today&apos;s Completed ({todaySessions.length})
                </h3>
                {todaySessions.length === 0 ? (
                  <p className="text-xs text-[#778397]">No sessions completed today yet.</p>
                ) : (
                  <div className="space-y-2">
                    {todaySessions.map((s) => {
                      const sk = skills.find((x) => x.id === s.skillId);
                      return (
                        <div
                          key={s.id}
                          className="p-3 rounded-xl bg-[#101319] border border-[#293A52] flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#F4F7FC] truncate">
                              {sk ? `${sk.icon} ${sk.name}` : 'Skill'}
                            </div>
                            <div className="text-[11px] text-[#A6B1C2] truncate">{s.activity}</div>
                          </div>
                          <span className="text-xs font-bold text-[#2DD4BF] flex items-center gap-1 shrink-0">
                            <Clock className="w-3 h-3" /> {s.durationMinutes}m
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#F4F7FC]">28-Day Practice Heatmap</h3>
                  <CheckCircle2 className="w-4 h-4 text-[#2DD4BF]" />
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {heatmapDays.map((d) => (
                    <div
                      key={d.dateStr}
                      title={`${d.dateStr}: ${d.mins} mins`}
                      className={`h-6 rounded-md ${
                        d.mins === 0
                          ? 'bg-[#101319] border border-[#293A52]'
                          : d.mins < 30
                          ? 'bg-[#1677F8]/40'
                          : d.mins < 60
                          ? 'bg-[#1677F8]/75'
                          : 'bg-[#1677F8]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
