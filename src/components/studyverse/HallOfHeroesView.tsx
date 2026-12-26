import React, { useEffect, useState } from 'react';
import { Award, Flame, ShieldCheck, Clock, Trophy, Timer, BookOpen, Lock, CheckCircle2, Loader2 } from 'lucide-react';
import type { AchievementBadge } from '../../types/studyverse';
import { studyverseService } from '../../services/studyverseService';

function getBadgeIcon(iconName: string, className = 'w-6 h-6') {
  switch (iconName) {
    case 'Flame':
      return <Flame className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'Clock':
      return <Clock className={className} />;
    case 'Trophy':
      return <Trophy className={className} />;
    case 'Timer':
      return <Timer className={className} />;
    case 'BookOpen':
      return <BookOpen className={className} />;
    default:
      return <Award className={className} />;
  }
}

export const HallOfHeroesView: React.FC = () => {
  const [badges, setBadges] = useState<AchievementBadge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    studyverseService
      .getBadges()
      .then((res) => {
        if (mounted) setBadges(res);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 flex items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin text-sky-600" /> Loading Hall of Heroes...
      </div>
    );
  }

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className="lg:h-full lg:min-h-0 flex flex-col gap-3.5">
      <div className="shrink-0 bg-white rounded-2xl border border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#14234D]">Hall of Heroes</h2>
          <p className="text-xs text-slate-500">
            Milestones earned purely from real discipline, reading blocks, focus cycles, and consistency.
          </p>
        </div>
        <span className="px-3.5 py-1 rounded-xl bg-teal-50 border border-teal-200 text-xs font-extrabold text-teal-800">
          {unlockedCount} / {badges.length} Unlocked
        </span>
      </div>

      <div className="lg:flex-1 lg:min-h-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 content-start">
        {badges.map((b) => {
          const pct = Math.min(100, Math.round((b.currentProgress / Math.max(1, b.targetValue)) * 100));
          return (
            <div
              key={b.id}
              className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all ${
                b.unlocked
                  ? 'bg-gradient-to-br from-white via-sky-50/40 to-teal-50/50 border-teal-300 shadow-sm'
                  : 'bg-white border-slate-200 opacity-90'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                  style={{
                    backgroundColor: b.unlocked ? `${b.accentColor}15` : '#F8FAFC',
                    borderColor: b.unlocked ? `${b.accentColor}40` : '#E2E8F0',
                    color: b.unlocked ? b.accentColor : '#94A3B8',
                  }}
                >
                  {getBadgeIcon(b.iconName, 'w-5 h-5')}
                </div>
                {b.unlocked ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    <CheckCircle2 className="w-3 h-3" /> Unlocked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-semibold">
                    <Lock className="w-3 h-3" /> In Progress
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-sm font-extrabold text-[#14234D]">{b.title}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-snug line-clamp-2">{b.description}</p>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-bold text-slate-600">
                  <span>Progress</span>
                  <span>
                    {Math.min(b.currentProgress, b.targetValue)} / {b.targetValue} {b.unit}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: b.accentColor }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
