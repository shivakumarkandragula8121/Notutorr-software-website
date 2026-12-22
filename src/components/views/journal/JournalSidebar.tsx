import React from 'react';
import {
  Feather,
  Home,
  BookOpen,
  Calendar,
  Compass,
  Archive,
  Plus,
  Lock,
  Shield,
  Star,
} from 'lucide-react';
import type { DigitalJournal } from '../../../types/journal';

export type JournalNavModule =
  | 'home'
  | 'journals'
  | 'calendar'
  | 'explore'
  | 'archive';

interface JournalSidebarProps {
  activeModule: JournalNavModule;
  onSelectModule: (module: JournalNavModule) => void;
  journals: DigitalJournal[];
  activeJournalId: string | null;
  onOpenJournal: (journalId: string) => void;
  onCreateJournal: () => void;
  isPinLocked: boolean;
  onOpenSettings: () => void;
}

export const JournalSidebar: React.FC<JournalSidebarProps> = ({
  activeModule,
  onSelectModule,
  journals,
  activeJournalId,
  onOpenJournal,
  onCreateJournal,
  isPinLocked,
  onOpenSettings,
}) => {
  const navItems: Array<{ id: JournalNavModule; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'journals', label: 'My Journals', icon: BookOpen },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'explore', label: 'Explore Entries', icon: Compass },
    { id: 'archive', label: 'Archive', icon: Archive },
  ];

  const activeJournals = journals
    .filter((j) => !j.isArchived && !j.isDeleted)
    .sort((a, b) => Number(b.isFavourite) - Number(a.isFavourite))
    .slice(0, 8);

  return (
    <aside className="w-64 bg-[#101319] border-r border-[#293A52] flex flex-col justify-between shrink-0 select-none h-full overflow-y-auto">
      <div className="p-4 space-y-5">
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-1">
          <div className="w-10 h-10 rounded-2xl bg-[#172235] border border-[#293A52] flex items-center justify-center text-[#3294FF] shrink-0">
            <Feather className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-serif text-base font-bold text-[#F4F7FC] leading-tight truncate">
              Personal Journal
            </h2>
            <div className="flex items-center gap-1 text-[10px] text-[#3294FF] font-medium mt-0.5">
              <Lock className="w-2.5 h-2.5 shrink-0" />
              <span>Private Digital Library</span>
            </div>
          </div>
        </div>

        {/* Prominent Create Journal CTA */}
        <button
          type="button"
          onClick={onCreateJournal}
          className="w-full h-10 px-3.5 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Journal</span>
        </button>

        {/* Main Navigation */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => onSelectModule(item.id)}
                className={`w-full h-9 px-3 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#1677F8]/15 text-[#3294FF] border border-[#1677F8]/30 font-bold'
                    : 'text-[#A6B1C2] hover:bg-[#172235] hover:text-[#F4F7FC] border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#3294FF]' : 'text-[#A6B1C2]'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Quick Shelf: My Journals */}
        <div className="pt-3 border-t border-[#293A52]">
          <div className="flex items-center justify-between px-2 mb-2">
            <span className="text-[10px] font-bold text-[#778397] uppercase tracking-wider">
              My Journals
            </span>
            <span className="text-[10px] text-[#778397] font-semibold">{activeJournals.length}</span>
          </div>

          <div className="space-y-0.5">
            {activeJournals.map((journal) => {
              const isSelected = activeJournalId === journal.id && activeModule === 'journals';
              return (
                <button
                  type="button"
                  key={journal.id}
                  onClick={() => onOpenJournal(journal.id)}
                  className={`w-full rounded-xl px-2.5 py-1.5 text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#172235] text-[#F4F7FC] font-bold'
                      : 'text-[#A6B1C2] hover:bg-[#172235]/70 hover:text-[#F4F7FC]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="text-sm shrink-0">{journal.icon}</span>
                    <span className="truncate">{journal.name}</span>
                  </span>
                  {journal.isFavourite && (
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Privacy & Data Controls */}
      <div className="p-3 border-t border-[#293A52] bg-[#080C13]/60">
        <button
          type="button"
          onClick={onOpenSettings}
          className="w-full h-9 px-3 rounded-xl text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235] flex items-center justify-between transition-all cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-[#3294FF]" />
            <span>Privacy &amp; Data</span>
          </span>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#1677F8]/15 text-[#3294FF]">
            {isPinLocked ? 'PIN ON' : 'Private'}
          </span>
        </button>
      </div>
    </aside>
  );
};
