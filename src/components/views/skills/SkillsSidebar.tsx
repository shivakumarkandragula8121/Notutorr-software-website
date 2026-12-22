import React from 'react';
import {
  LayoutDashboard,
  Layers,
  Compass,
  Route,
  Timer,
  FolderOpen,
  BarChart3,
  Plus,
  Bell,
  Sparkles,
} from 'lucide-react';

export type SkillsNavSection =
  | 'overview'
  | 'my-skills'
  | 'explore'
  | 'paths'
  | 'practice'
  | 'resources'
  | 'analytics';

interface SkillsSidebarProps {
  activeSection: SkillsNavSection;
  onSelectSection: (section: SkillsNavSection) => void;
  onCreateSkill: () => void;
  activeReminderCount: number;
  onOpenReminders: () => void;
}

export const SkillsSidebar: React.FC<SkillsSidebarProps> = ({
  activeSection,
  onSelectSection,
  onCreateSkill,
  activeReminderCount,
  onOpenReminders,
}) => {
  const navItems: Array<{
    id: SkillsNavSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'my-skills', label: 'My Skills', icon: Layers },
    { id: 'explore', label: 'Explore Skills', icon: Compass },
    { id: 'paths', label: 'Learning Paths', icon: Route },
    { id: 'practice', label: 'Daily Practice', icon: Timer },
    { id: 'resources', label: 'My Resources', icon: FolderOpen },
    { id: 'analytics', label: 'Progress & Analytics', icon: BarChart3 },
  ];

  return (
    <aside className="w-64 bg-[#101319] border-r border-[#293A52] flex flex-col justify-between shrink-0 select-none h-full overflow-y-auto">
      <div className="p-4 space-y-5">
        {/* Workspace Header */}
        <div className="px-1">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#172235] border border-[#293A52] flex items-center justify-center text-[#3294FF] shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-[#F4F7FC] truncate">Skill Workspace</h2>
              <p className="text-[10px] text-[#2DD4BF] font-medium truncate">
                Learn. Practise. Master.
              </p>
            </div>
          </div>
        </div>

        {/* Create New Skill CTA */}
        <button
          type="button"
          onClick={onCreateSkill}
          className="w-full h-10 px-3.5 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Skill</span>
        </button>

        {/* Internal Navigation */}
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

      {/* Bottom Reminders Control */}
      <div className="p-3 border-t border-[#293A52] bg-[#080C13]/60">
        <button
          type="button"
          onClick={onOpenReminders}
          className="w-full h-9 px-3 rounded-xl text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235] flex items-center justify-between transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Bell className="w-3.5 h-3.5 text-[#2DD4BF]" />
            <span>Reminders</span>
          </span>
          {activeReminderCount > 0 && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#1677F8]/20 text-[#3294FF]">
              {activeReminderCount}
            </span>
          )}
        </button>
      </div>
    </aside>
  );
};
