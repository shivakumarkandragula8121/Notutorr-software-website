import React from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  Calendar,
  BarChart3,
  Library,
  Settings,
  Plus,
  Flame,
} from 'lucide-react';

export type HabitsNavSection =
  | 'overview'
  | 'my-habits'
  | 'calendar'
  | 'analytics'
  | 'library'
  | 'settings';

interface HabitsSidebarProps {
  activeSection: HabitsNavSection;
  onSelectSection: (section: HabitsNavSection) => void;
  onCreateHabit: () => void;
  activeCount: number;
}

export const HabitsSidebar: React.FC<HabitsSidebarProps> = ({
  activeSection,
  onSelectSection,
  onCreateHabit,
  activeCount,
}) => {
  const navItems: Array<{
    id: HabitsNavSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'my-habits', label: 'My Habits', icon: CheckSquare },
    { id: 'calendar', label: 'Habit Calendar', icon: Calendar },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'library', label: 'Habit Library', icon: Library },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-[#101319] border-r border-[#293A52] flex flex-col justify-between shrink-0 select-none h-full overflow-y-auto">
      <div className="p-4 space-y-5">
        <div className="flex items-center gap-2.5 px-1">
          <div className="w-9 h-9 rounded-xl bg-[#172235] border border-[#293A52] flex items-center justify-center text-[#2DD4BF] shrink-0">
            <Flame className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-[#F4F7FC] truncate">Notutorr Habits</h2>
            <p className="text-[10px] text-[#2DD4BF] font-medium truncate">
              Small actions. Daily mastery.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCreateHabit}
          className="w-full h-10 px-3.5 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Habit</span>
        </button>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => onSelectSection(item.id)}
                className={`w-full h-9 px-3 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#1677F8]/15 text-[#3294FF] border border-[#1677F8]/30 font-bold'
                    : 'text-[#A6B1C2] hover:bg-[#172235] hover:text-[#F4F7FC] border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#3294FF]' : 'text-[#A6B1C2]'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-[#293A52] bg-[#080C13]/60 text-[11px] text-[#A6B1C2]">
        <div className="flex items-center justify-between">
          <span>Active routines</span>
          <span className="font-bold text-[#F4F7FC]">{activeCount}</span>
        </div>
      </div>
    </aside>
  );
};
