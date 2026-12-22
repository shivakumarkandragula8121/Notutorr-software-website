import React, { useState } from 'react';
import {
  ChevronRight,
  Scale,
  ScrollText,
  Landmark,
  Globe2,
  Coins,
  Leaf,
  Atom,
  Gauge,
} from 'lucide-react';
import { AspirantProfile, NavigationModuleId, TodayTask } from '../../types';
import { hapticTap } from '../../utils/mobileNative';

interface MobileProgressViewProps {
  profile: AspirantProfile;
  tasks: TodayTask[];
  onSelectModule: (id: NavigationModuleId) => void;
}

const SUBJECTS_PROGRESS = [
  { name: 'Indian Polity', done: 4, total: 35, icon: Scale, bg: 'bg-[#F3E8FF]', color: 'text-[#9333EA]' },
  { name: 'Ancient History', done: 2, total: 13, icon: ScrollText, bg: 'bg-[#FEF3C7]', color: 'text-[#D97706]' },
  { name: 'Medieval History', done: 1, total: 23, icon: Landmark, bg: 'bg-[#FFEDD5]', color: 'text-[#EA580C]' },
  { name: 'Indian & World Geography', done: 3, total: 21, icon: Globe2, bg: 'bg-[#DBEAFE]', color: 'text-[#2563EB]' },
  { name: 'Indian Economy', done: 2, total: 24, icon: Coins, bg: 'bg-[#DCFCE7]', color: 'text-[#16A34A]' },
  { name: 'Environment & Ecology', done: 2, total: 16, icon: Leaf, bg: 'bg-[#D1FAE5]', color: 'text-[#059669]' },
  { name: 'Science & Technology', done: 1, total: 14, icon: Atom, bg: 'bg-[#E0F2FE]', color: 'text-[#0284C7]' },
];

export const MobileProgressView: React.FC<MobileProgressViewProps> = ({
  profile,
  tasks,
  onSelectModule,
}) => {
  const [tab, setTab] = useState<'overview' | 'prelims' | 'mains'>('overview');
  const completedTasks = tasks.filter((t) => t.completed).length;

  const openModule = (id: NavigationModuleId) => {
    hapticTap('light');
    onSelectModule(id);
  };

  return (
    <div className="min-h-full mobile-edtech-grid pb-28">
      {/* Segmented Tabs (Overview / Prelims / Mains) */}
      <div className="sticky top-0 z-10 grid grid-cols-3 bg-white border-b border-[#E2E8F0]">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'prelims', label: 'Prelims' },
            { id: 'mains', label: 'Mains' },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                hapticTap('light');
                setTab(item.id);
              }}
              className={`py-3.5 text-center sprint-heading text-[14.5px] font-bold transition-colors border-b-2 ${
                active
                  ? 'border-[#2563EB] text-[#2563EB]'
                  : 'border-transparent text-[#64748B]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="px-4 pt-5 space-y-6">
        {/* Overall Progress 2x2 Cards */}
        <section className="space-y-3">
          <h2 className="sprint-heading text-[19px] font-extrabold text-[#0F172A]">
            {tab === 'overview'
              ? 'Overall Progress'
              : tab === 'prelims'
              ? 'Prelims Performance'
              : 'Mains Writing Progress'}
          </h2>

          <div className="grid grid-cols-2 gap-3">
            {/* Units Completed */}
            <div className="mobile-card-elevated p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="sprint-heading text-[24px] font-black text-[#0F172A] tabular-nums">
                  {15 + completedTasks}
                  <span className="text-[14px] font-semibold text-[#64748B]">/259</span>
                </p>
              </div>
              <div className="h-2 w-full rounded-full bg-[#EEF2F6] overflow-hidden">
                <div className="h-full w-1/6 rounded-full bg-[#2563EB]" />
              </div>
              <p className="text-[12.5px] font-medium text-[#475569]">Units Completed</p>
            </div>

            {/* Accuracy Card (Soft Rose Tint) */}
            <div className="rounded-[20px] border border-[#FECDD3] bg-[#FFF1F2] p-4 space-y-2.5 shadow-[0_2px_10px_rgba(225,29,72,0.05)]">
              <div className="flex items-center justify-between">
                <p className="sprint-heading text-[24px] font-black text-[#0F172A] tabular-nums">
                  {tab === 'mains' ? '68%' : '72%'}
                </p>
                <Gauge className="h-6 w-6 text-[#E11D48]" />
              </div>
              <p className="text-[12.5px] font-medium text-[#475569]">
                {tab === 'mains' ? 'Answer Quality' : 'GS Prelims Accuracy'}
              </p>
            </div>

            {/* MCQs Attempted */}
            <div className="mobile-card-elevated p-4 space-y-1.5">
              <p className="sprint-heading text-[24px] font-black text-[#0F172A] tabular-nums">
                {profile.currentStreakDays ? profile.currentStreakDays * 15 : 15}
              </p>
              <p className="text-[12.5px] font-medium text-[#475569]">GS MCQs Attempted</p>
            </div>

            {/* Mains Answers Written */}
            <div className="mobile-card-elevated p-4 space-y-1.5">
              <p className="sprint-heading text-[24px] font-black text-[#0F172A] tabular-nums">
                {completedTasks}
              </p>
              <p className="text-[12.5px] font-medium text-[#475569]">Targets Completed</p>
            </div>
          </div>
        </section>

        {/* Subject-wise Progress List */}
        <section className="space-y-3">
          <h2 className="sprint-heading text-[19px] font-extrabold text-[#0F172A]">
            Subject-wise Progress
          </h2>

          <div className="space-y-2.5">
            {SUBJECTS_PROGRESS.map((sub) => {
              const Icon = sub.icon;
              return (
                <button
                  key={sub.name}
                  type="button"
                  onClick={() => openModule('notutorr-courses')}
                  className="sprint-press mobile-card-elevated w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${sub.bg} ${sub.color}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="sprint-heading text-[15.5px] font-bold text-[#0F172A] truncate">
                        {sub.name}
                      </p>
                      <p className="text-[12.5px] font-medium text-[#64748B] tabular-nums">
                        {sub.done}/{sub.total} units completed
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4.5 w-4.5 text-[#94A3B8] shrink-0" />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => openModule('notutorr-courses')}
            className="sprint-press w-full rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] py-3.5 text-center sprint-heading text-[14.5px] font-bold text-[#2563EB]"
          >
            View All 19 Subjects &rsaquo;
          </button>
        </section>
      </div>
    </div>
  );
};
