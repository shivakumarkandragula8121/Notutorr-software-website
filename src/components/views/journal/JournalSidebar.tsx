import React from 'react';
import {
  Feather,
  BookOpen,
  PenTool,
  Calendar,
  Sparkles,
  Camera,
  Archive,
  Search,
  Lock,
  Unlock,
  Settings,
  Plus,
  MoreVertical,
  Trash2,
  Edit2,
  Folder,
} from 'lucide-react';
import { JournalCollection } from '../../../types/journal';

export type JournalSubModule =
  | 'dashboard'
  | 'editor'
  | 'calendar'
  | 'events'
  | 'memories'
  | 'archive';

interface JournalSidebarProps {
  activeModule: JournalSubModule;
  onSelectModule: (module: JournalSubModule) => void;
  collections: JournalCollection[];
  selectedCollectionId: string | null;
  onSelectCollection: (colId: string | null) => void;
  onAddCollection: () => void;
  onEditCollection: (col: JournalCollection) => void;
  onDeleteCollection: (colId: string) => void;
  isPinLocked: boolean;
  onOpenPinSettings: () => void;
}

export const JournalSidebar: React.FC<JournalSidebarProps> = ({
  activeModule,
  onSelectModule,
  collections,
  selectedCollectionId,
  onSelectCollection,
  onAddCollection,
  onEditCollection,
  onDeleteCollection,
  isPinLocked,
  onOpenPinSettings,
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Home', icon: BookOpen },
    { id: 'editor', label: 'Write Journal', icon: PenTool },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'events', label: 'Important Events', icon: Sparkles },
    { id: 'memories', label: 'Memories', icon: Camera },
    { id: 'archive', label: 'Archive', icon: Archive },
  ] as const;

  return (
    <aside className="w-60 bg-[#FAF8F5] border-r border-[#EAE5E0] flex flex-col justify-between shrink-0 select-none h-full overflow-y-auto">
      {/* Top Header */}
      <div className="p-4 space-y-4">
        {/* Logo & Space Indicator */}
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="w-10 h-10 rounded-2xl bg-[#EDE0D4] border border-[#EAE5E0] flex items-center justify-center text-[#80563E] shrink-0 shadow-2xs">
            <Feather className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-serif text-base font-bold text-[#262321] leading-tight">
              My Journal
            </h2>
            <div className="flex items-center gap-1 text-[10px] text-[#80563E] font-medium mt-0.5">
              <Lock className="w-2.5 h-2.5" />
              <span>Private Space</span>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => {
                  onSelectCollection(null);
                  onSelectModule(item.id);
                }}
                className={`w-full h-9 px-3 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#EDE0D4] text-[#80563E] font-bold shadow-2xs'
                    : 'text-[#89837D] hover:bg-white hover:text-[#262321]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#80563E]' : 'text-[#89837D]'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Collections Section */}
        <div className="pt-3 border-t border-[#EAE5E0]">
          <div className="flex items-center justify-between px-2 mb-1.5">
            <span className="text-[10px] font-bold text-[#89837D] uppercase tracking-wider">
              Collections
            </span>
            <button
              type="button"
              onClick={onAddCollection}
              className="w-5 h-5 rounded-md text-[#80563E] hover:bg-white flex items-center justify-center transition-colors cursor-pointer"
              title="Add Collection"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-0.5">
            {collections.map((col) => {
              const isSelected = selectedCollectionId === col.id;
              return (
                <div
                  key={col.id}
                  className={`w-full group rounded-xl px-2.5 py-1.5 text-xs flex items-center justify-between transition-colors ${
                    isSelected ? 'bg-white font-bold text-[#262321] shadow-2xs' : 'text-[#89837D] hover:bg-white/70'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCollection(col.id);
                      onSelectModule('archive');
                    }}
                    className="flex items-center gap-2 flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <span className="text-sm shrink-0">{col.icon}</span>
                    <span className="truncate">{col.name}</span>
                  </button>

                  {col.isCustom && (
                    <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5 transition-opacity">
                      <button
                        type="button"
                        onClick={() => onEditCollection(col)}
                        className="w-5 h-5 rounded text-[#89837D] hover:text-[#262321] flex items-center justify-center cursor-pointer"
                        title="Rename"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCollection(col.id)}
                        className="w-5 h-5 rounded text-rose-500 hover:text-rose-700 flex items-center justify-center cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Settings & Lock Status */}
      <div className="p-3 border-t border-[#EAE5E0] bg-[#F4EFEA]/60">
        <button
          type="button"
          onClick={onOpenPinSettings}
          className="w-full h-8 px-3 rounded-xl text-xs font-semibold text-[#89837D] hover:text-[#262321] hover:bg-white flex items-center justify-between transition-all cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Settings className="w-3.5 h-3.5 text-[#80563E]" />
            <span>Journal Privacy</span>
          </div>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#EDE0D4] text-[#80563E]">
            {isPinLocked ? 'PIN ON' : 'Unlocked'}
          </span>
        </button>
      </div>
    </aside>
  );
};
