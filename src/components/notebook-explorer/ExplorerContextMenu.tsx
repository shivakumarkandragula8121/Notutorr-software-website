import React from 'react';
import {
  FolderOpen,
  ExternalLink,
  FolderPlus,
  Edit2,
  FolderInput,
  Copy,
  Star,
  Palette,
  Trash2,
  Eye,
  Download,
  Share2,
  Files,
} from 'lucide-react';

export interface ContextMenuState {
  x: number;
  y: number;
  kind: 'folder' | 'document';
  item: any;
}

interface ExplorerContextMenuProps {
  menu: ContextMenuState | null;
  onClose: () => void;
  onFolderAction: (action: string, folder: any) => void;
  onDocAction: (action: string, doc: any) => void;
}

const FOLDER_COLORS = ['#258FD0', '#E11D48', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#64748B'];

export const ExplorerContextMenu: React.FC<ExplorerContextMenuProps> = ({
  menu,
  onClose,
  onFolderAction,
  onDocAction,
}) => {
  if (!menu) return null;

  const style: React.CSSProperties = {
    top: Math.min(menu.y, typeof window !== 'undefined' ? window.innerHeight - 360 : menu.y),
    left: Math.min(menu.x, typeof window !== 'undefined' ? window.innerWidth - 230 : menu.x),
  };

  return (
    <div className="fixed inset-0 z-50" onClick={onClose} onContextMenu={(e) => { e.preventDefault(); onClose(); }}>
      <div
        style={style}
        onClick={(e) => e.stopPropagation()}
        className="fixed w-56 bg-[#11253A] border border-[#29425B] rounded-xl shadow-2xl py-1.5 text-xs text-white"
      >
        {menu.kind === 'folder' ? (
          <>
            {[
              { id: 'open', label: 'Open', icon: FolderOpen },
              { id: 'open-tab', label: 'Open in New Tab', icon: ExternalLink },
              { id: 'new-folder', label: 'New Folder', icon: FolderPlus },
              { id: 'rename', label: 'Rename', icon: Edit2 },
              { id: 'move', label: 'Move to...', icon: FolderInput },
              { id: 'copy', label: 'Copy', icon: Copy },
              { id: 'duplicate', label: 'Duplicate', icon: Files },
              { id: 'star', label: menu.item.is_starred ? 'Unstar' : 'Star', icon: Star },
            ].map((act) => {
              const Icon = act.icon;
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => { onFolderAction(act.id, menu.item); onClose(); }}
                  className="w-full px-3.5 py-2 hover:bg-[#17314A] flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <Icon className="w-3.5 h-3.5 text-[#55B9F0]" />
                  <span>{act.label}</span>
                </button>
              );
            })}

            <div className="px-3.5 py-2 border-t border-[#29425B] mt-1">
              <div className="flex items-center gap-1.5 text-[10px] text-[#AFC2D4] mb-1.5">
                <Palette className="w-3 h-3" /> Change Colour
              </div>
              <div className="flex flex-wrap gap-1.5">
                {FOLDER_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => { onFolderAction(`color:${c}`, menu.item); onClose(); }}
                    className="w-4 h-4 rounded-full border border-white/40 cursor-pointer hover:scale-110"
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => { onFolderAction('delete', menu.item); onClose(); }}
              className="w-full px-3.5 py-2 border-t border-[#29425B] mt-1 hover:bg-rose-500/20 text-rose-300 flex items-center gap-2.5 text-left cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </>
        ) : (
          <>
            {[
              { id: 'open', label: 'Open', icon: FolderOpen },
              { id: 'preview', label: 'Preview', icon: Eye },
              { id: 'rename', label: 'Rename', icon: Edit2 },
              { id: 'move', label: 'Move to...', icon: FolderInput },
              { id: 'copy', label: 'Copy', icon: Copy },
              { id: 'download', label: 'Download', icon: Download },
              { id: 'share', label: 'Share', icon: Share2 },
              { id: 'star', label: menu.item.is_starred ? 'Unstar' : 'Star', icon: Star },
            ].map((act) => {
              const Icon = act.icon;
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => { onDocAction(act.id, menu.item); onClose(); }}
                  className="w-full px-3.5 py-2 hover:bg-[#17314A] flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <Icon className="w-3.5 h-3.5 text-[#55B9F0]" />
                  <span>{act.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => { onDocAction('delete', menu.item); onClose(); }}
              className="w-full px-3.5 py-2 border-t border-[#29425B] mt-1 hover:bg-rose-500/20 text-rose-300 flex items-center gap-2.5 text-left cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
