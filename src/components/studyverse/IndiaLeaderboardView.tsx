import React, { useEffect, useState } from 'react';
import { Trophy, MapPin, Shield, Loader2, Check } from 'lucide-react';
import type { LeaderboardResponse } from '../../types/studyverse';
import { studyverseService } from '../../services/studyverseService';

export const IndiaLeaderboardView: React.FC = () => {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPublic, setShowPublic] = useState(true);
  const [alias, setAlias] = useState('');
  const [stateName, setStateName] = useState('');
  const [savingPriv, setSavingPriv] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const load = async (p: 'daily' | 'weekly' | 'monthly') => {
    setLoading(true);
    try {
      const res = await studyverseService.getLeaderboard(p);
      setData(res);
      setShowPublic(res.myPrivacy.showOnLeaderboard);
      setAlias(res.myPrivacy.displayAlias);
      setStateName(res.myPrivacy.stateName);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(period);
  }, [period]);

  const handleSavePrivacy = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPriv(true);
    try {
      await studyverseService.updatePrivacy({
        showOnLeaderboard: showPublic,
        displayAlias: alias,
        stateName,
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
      await load(period);
    } finally {
      setSavingPriv(false);
    }
  };

  return (
    <div className="lg:h-full lg:min-h-0 flex flex-col gap-3.5">
      <div className="shrink-0 bg-white rounded-2xl border border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#14234D] flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" /> India Study Leaderboard
          </h2>
          <p className="text-xs text-slate-500">
            Recognising consistency &amp; verified sessions (all hours capped &amp; server-validated).
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200">
          {(['daily', 'weekly', 'monthly'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                period === p ? 'bg-white text-[#14234D] shadow-xs' : 'text-slate-600 hover:text-[#14234D]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="lg:flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col lg:min-h-0 overflow-hidden">
          {loading ? (
            <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-sky-600" /> Loading rankings...
            </div>
          ) : !data || data.entries.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500 space-y-1">
              <p className="font-bold text-[#14234D]">No verified sessions ranked yet for this period</p>
              <p>Complete a Study Room session to appear on the India Leaderboard.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 overflow-y-auto flex-1 min-h-0 pr-1">
              {data.entries.map((e) => (
                <div
                  key={e.studentId}
                  className={`py-3 px-3 rounded-xl flex items-center justify-between gap-3 text-xs sm:text-sm ${
                    e.isCurrentUser ? 'bg-sky-50 border border-sky-200' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center font-extrabold text-xs shrink-0 ${
                        e.rank === 1
                          ? 'bg-amber-100 text-amber-800'
                          : e.rank === 2
                          ? 'bg-slate-200 text-slate-800'
                          : e.rank === 3
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      #{e.rank}
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-[#14234D] truncate">
                        {e.displayName} {e.isCurrentUser ? '(You)' : ''}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {e.stateName} • {e.streakDays} active day{e.streakDays > 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-extrabold text-teal-700">{e.studyHours} hrs</p>
                    <p className="text-[11px] text-slate-500">{e.consistencyScore} consistency pts</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-5">
          {/* Privacy Settings */}
          <form onSubmit={handleSavePrivacy} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-[#14234D] flex items-center gap-2">
              <Shield className="w-4 h-4 text-teal-600" /> Leaderboard Privacy
            </h3>
            <label className="flex items-center justify-between text-xs font-medium text-slate-700 cursor-pointer">
              <span>Show my rank publicly</span>
              <input
                type="checkbox"
                checked={showPublic}
                onChange={(e) => setShowPublic(e.target.checked)}
                className="w-4 h-4 accent-teal-600 rounded"
              />
            </label>
            <input
              type="text"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              placeholder="Optional display alias (e.g. IAS_2027)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-[#14234D]"
            />
            <input
              type="text"
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              placeholder="State / UT (e.g. Telangana, Delhi)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-[#14234D]"
            />
            <button
              type="submit"
              disabled={savingPriv}
              className="w-full py-2 rounded-xl bg-[#14234D] hover:bg-sky-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              {savedNotice ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : null}
              {savedNotice ? 'Privacy Saved' : savingPriv ? 'Saving...' : 'Save Privacy'}
            </button>
          </form>

          {/* State Participation */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-[#14234D] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-sky-600" /> State-Wise Participation
            </h3>
            {!data || data.stateParticipation.length === 0 ? (
              <p className="text-xs text-slate-500">Save your state above &amp; complete a session to represent your state!</p>
            ) : (
              <div className="space-y-2">
                {data.stateParticipation.slice(0, 8).map((s) => (
                  <div key={s.stateName} className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-lg bg-slate-50">
                    <span className="font-bold text-[#14234D]">{s.stateName}</span>
                    <span className="text-slate-600 font-semibold">
                      {s.aspirantsCount} aspirant{s.aspirantsCount > 1 ? 's' : ''} • {s.totalHours}h
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
