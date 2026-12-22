import React, { useState, useEffect } from 'react';
import { Trophy, Flame, Shield } from 'lucide-react';
import { fiveAmClubService } from '../../services/fiveAmClubService';
import type { ClubSquad, LeaderboardEntry } from '../../types/fiveAmClub';

interface LeaderboardViewProps {
  squads: ClubSquad[];
  defaultState?: string;
  defaultSquadId?: string | null;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  squads,
  defaultState = '',
  defaultSquadId = '',
}) => {
  const [scope, setScope] = useState<'all-india' | 'state' | 'squad'>('all-india');
  const [stateFilter, setStateFilter] = useState(defaultState);
  const [squadFilter, setSquadFilter] = useState(defaultSquadId || squads[0]?.id || '');
  const [rows, setRows] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const filter = scope === 'state' ? stateFilter : scope === 'squad' ? squadFilter : undefined;
    fiveAmClubService
      .getLeaderboard(scope, filter)
      .then(setRows)
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [scope, stateFilter, squadFilter]);

  return (
    <div className="space-y-5">
      <div className="five-am-club-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#FFF4E0] flex items-center justify-center">
            <Trophy className="w-6 h-6 text-[#D97706]" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#14234D]">India Morning League Leaderboard</h2>
            <p className="text-xs text-[#78839F]">
              Ranked by verified consistency: valid check-in days, streak, missions &amp; balanced revision.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['all-india', 'state', 'squad'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setScope(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize border ${
                scope === tab
                  ? 'bg-[#5736D9] text-white border-[#5736D9]'
                  : 'bg-[#F5F7FF] text-[#14234D] border-[#E3E8F5]'
              }`}
            >
              {tab.replace('-', ' ')}
            </button>
          ))}

          {scope === 'state' && (
            <input
              type="text"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              placeholder="Filter by state..."
              className="px-3 py-1.5 rounded-xl border border-[#E3E8F5] text-xs"
            />
          )}

          {scope === 'squad' && (
            <select
              value={squadFilter}
              onChange={(e) => setSquadFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-[#E3E8F5] text-xs font-semibold"
            >
              {squads.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className="five-am-club-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F7FF] border-b border-[#E3E8F5] text-[#78839F] uppercase text-[10px] font-extrabold">
              <tr>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Aspirant</th>
                <th className="px-4 py-3">Squad</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3">Streak</th>
                <th className="px-4 py-3">Valid Days</th>
                <th className="px-4 py-3 text-right">Consistency Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E8F5]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#78839F]">
                    Loading leaderboard...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#78839F]">
                    No participants yet in this view. Join a squad and check in!
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.studentId} className="hover:bg-[#F5F7FF]/70">
                    <td className="px-4 py-3 font-extrabold text-[#5736D9]">#{r.rank}</td>
                    <td className="px-4 py-3 font-bold text-[#14234D]">{r.displayName}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F0F2FF] text-[#5736D9] font-semibold text-[11px]">
                        <Shield className="w-3 h-3" />
                        {r.squadName}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#78839F]">{r.stateName}</td>
                    <td className="px-4 py-3 font-bold text-[#F59E0B] inline-flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5" />
                      {r.currentStreakDays}d
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#14234D]">{r.totalValidDays}</td>
                    <td className="px-4 py-3 text-right font-extrabold text-[#16B978]">{r.consistencyScore}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
