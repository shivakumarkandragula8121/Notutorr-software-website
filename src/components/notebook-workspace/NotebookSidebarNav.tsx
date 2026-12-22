import React, { useState } from 'react';
import {
  Folder,
  FolderPlus,
  ChevronRight,
  ChevronDown,
  BookOpen,
  Star,
  Clock,
  Trash2,
  HardDrive,
  MoreHorizontal,
  Edit3,
  FolderInput,
  Sparkles,
  X,
  PanelLeftClose,
} from 'lucide-react';
import { NotebookFolderItem, NotebookQuotaBundle } from '../../services/notebookSystemService';

export type NotebookSmartView = 'all' | 'starred' | 'recent' | 'trash';

interface NotebookSidebarNavProps {
  folders: NotebookFolderItem[];
  smartView: NotebookSmartView;
  selectedFolderId: string | null;
  quota: NotebookQuotaBundle | null;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onCollapseDesktop: () => void;
  onSelectSmartView: (view: NotebookSmartView) => void;
  onSelectFolder: (folderId: string | null) => void;
  onCreateFolder: (parentId: string | null) => void;
  onRenameFolder: (folder: NotebookFolderItem) => void;
  onDeleteFolder: (folder: NotebookFolderItem) => void;
  onMoveFolderPrompt: (folder: NotebookFolderItem) => void;
  onDropItemIntoFolder: (payload: { kind: 'folder' | 'document' | 'link'; id: string }, targetFolderId: string | null) => void;
  onOpenUpgrade: () => void;
}

function formatStorage(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 MB';
  const mb = bytes / (1024 * 1024);
  if (mb < 1024) return `${mb.toFixed(mb < 10 ? 1 : 0)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

export const NotebookSidebarNav: React.FC<NotebookSidebarNavProps> = ({
  folders,
  smartView,
  selectedFolderId,
  quota,
  mobileOpen,
  onCloseMobile,
  onCollapseDesktop,
  onSelectSmartView,
  onSelectFolder,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  onMoveFolderPrompt,
  onDropItemIntoFolder,
  onOpenUpgrade,
}) => {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [folderMenuId, setFolderMenuId] = useState<string | null>(null);
  const [dragOverFolderId, setDragOverFolderId] = useState<string | null>(null);

  const toggleExpand = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDragOverTarget = (e: React.DragEvent, targetId: string | null) => {
    if (e.dataTransfer.types.includes('application/x-notutorr-item')) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      setDragOverFolderId(targetId ?? '__root__');
    }
  };

  const handleDropTarget = (e: React.DragEvent, targetId: string | null) => {
    setDragOverFolderId(null);
    const raw = e.dataTransfer.getData('application/x-notutorr-item');
    if (!raw) return;
    e.preventDefault();
    try {
      const parsed = JSON.parse(raw);
      if (parsed?.kind && parsed?.id) {
        onDropItemIntoFolder(parsed, targetId);
      }
    } catch {
      // ignore invalid drag payload
    }
  };

  const renderTree = (parentId: string | null = null, depth = 0) => {
    const children = folders.filter((f) => (f.parent_id || null) === parentId);
    if (children.length === 0) return null;

    return children.map((folder) => {
      const hasKids = folders.some((x) => x.parent_id === folder.id);
      const isExpanded = Boolean(expandedIds[folder.id]);
      const isActive = smartView === 'all' && selectedFolderId === folder.id;
      const isDragOver = dragOverFolderId === folder.id;

      return (
        <div key={folder.id}>
          <div
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('application/x-notutorr-item', JSON.stringify({ kind: 'folder', id: folder.id }));
              e.dataTransfer.effectAllowed = 'move';
            }}
            onDragOver={(e) => handleDragOverTarget(e, folder.id)}
            onDragLeave={() => setDragOverFolderId(null)}
            onDrop={(e) => handleDropTarget(e, folder.id)}
            onClick={() => {
              onSelectFolder(folder.id);
              onCloseMobile();
            }}
            style={{ paddingLeft: `${10 + depth * 14}px` }}
            className={`group relative flex items-center gap-1.5 pr-2 py-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
              isDragOver
                ? 'bg-[#1677F8]/25 border border-[#3294FF] text-white'
                : isActive
                ? 'bg-[#1B293D] text-[#F4F7FC] font-semibold border border-[#293A52]'
                : 'text-[#A6B1C2] hover:bg-[#172235] hover:text-[#F4F7FC] border border-transparent'
            }`}
          >
            <button
              type="button"
              onClick={(e) => toggleExpand(folder.id, e)}
              className={`p-0.5 rounded hover:bg-[#22344D] shrink-0 ${hasKids ? 'opacity-90' : 'opacity-0 pointer-events-none'}`}
              aria-label={isExpanded ? 'Collapse folder' : 'Expand folder'}
            >
              {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            </button>

            <Folder className="w-3.5 h-3.5 shrink-0" style={{ color: folder.color || '#3294FF' }} />
            <span className="truncate flex-1">{folder.name}</span>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setFolderMenuId((prev) => (prev === folder.id ? null : folder.id));
              }}
              className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-[#22344D] text-[#A6B1C2] hover:text-white shrink-0"
              title="Folder options"
            >
              <MoreHorizontal className="w-3.5 h-3.5" />
            </button>

            {folderMenuId === folder.id && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-2 top-8 z-50 w-40 bg-[#141B26] border border-[#293A52] rounded-xl shadow-2xl py-1 text-[11px] text-[#F4F7FC]"
              >
                <button
                  type="button"
                  onClick={() => {
                    setFolderMenuId(null);
                    setExpandedIds((prev) => ({ ...prev, [folder.id]: true }));
                    onCreateFolder(folder.id);
                  }}
                  className="w-full px-3 py-1.5 hover:bg-[#1B293D] flex items-center gap-2 text-left cursor-pointer"
                >
                  <FolderPlus className="w-3.5 h-3.5 text-[#3294FF]" /> New Subfolder
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFolderMenuId(null);
                    onRenameFolder(folder);
                  }}
                  className="w-full px-3 py-1.5 hover:bg-[#1B293D] flex items-center gap-2 text-left cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#A6B1C2]" /> Rename
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFolderMenuId(null);
                    onMoveFolderPrompt(folder);
                  }}
                  className="w-full px-3 py-1.5 hover:bg-[#1B293D] flex items-center gap-2 text-left cursor-pointer"
                >
                  <FolderInput className="w-3.5 h-3.5 text-[#A6B1C2]" /> Move Folder
                </button>
                <div className="my-1 border-t border-[#1E2D42]" />
                <button
                  type="button"
                  onClick={() => {
                    setFolderMenuId(null);
                    onDeleteFolder(folder);
                  }}
                  className="w-full px-3 py-1.5 hover:bg-rose-500/15 text-rose-400 flex items-center gap-2 text-left cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Move to Bin
                </button>
              </div>
            )}
          </div>

          {isExpanded && renderTree(folder.id, depth + 1)}
        </div>
      );
    });
  };

  const usedBytes = quota?.usage?.storageUsedBytes || 0;
  const maxBytes = quota?.plan?.max_storage_bytes || 100 * 1024 * 1024;
  const storagePct = Math.min(100, Math.round((usedBytes / Math.max(1, maxBytes)) * 100));

  const sidebarBody = (
    <div className="h-full flex flex-col bg-[#141B26] border-r border-[#1E2D42] select-none">
      {/* Header */}
      <div className="px-3.5 py-3 border-b border-[#1E2D42] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#1677F8]/15 border border-[#3294FF]/30 flex items-center justify-center text-[#3294FF]">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#F4F7FC] tracking-tight">Notutorr Notebook</div>
            <div className="text-[10px] text-[#778397]">Personal Study Space</div>
          </div>
        </div>
        <button
          type="button"
          onClick={mobileOpen ? onCloseMobile : onCollapseDesktop}
          className="p-1.5 rounded-lg text-[#778397] hover:text-[#F4F7FC] hover:bg-[#1B293D] cursor-pointer"
          title="Collapse Sidebar"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>
      </div>

      {/* Primary Navigation */}
      <div className="p-2.5 space-y-0.5 text-xs">
        <button
          type="button"
          onDragOver={(e) => handleDragOverTarget(e, null)}
          onDragLeave={() => setDragOverFolderId(null)}
          onDrop={(e) => handleDropTarget(e, null)}
          onClick={() => {
            onSelectSmartView('all');
            onSelectFolder(null);
            onCloseMobile();
          }}
          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left cursor-pointer transition-colors ${
            dragOverFolderId === '__root__'
              ? 'bg-[#1677F8]/25 border border-[#3294FF] text-white'
              : smartView === 'all' && selectedFolderId === null
              ? 'bg-[#1677F8]/15 text-[#3294FF] font-semibold border border-[#3294FF]/30'
              : 'text-[#A6B1C2] hover:bg-[#172235] hover:text-[#F4F7FC] border border-transparent'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span className="flex-1">My Notebook</span>
        </button>

        {[
          { id: 'starred' as NotebookSmartView, label: 'Starred Items', icon: Star },
          { id: 'recent' as NotebookSmartView, label: 'Recently Opened', icon: Clock },
          { id: 'trash' as NotebookSmartView, label: 'Recycle Bin', icon: Trash2 },
        ].map((item) => {
          const Icon = item.icon;
          const active = smartView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSmartView(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left cursor-pointer transition-colors ${
                active
                  ? 'bg-[#1677F8]/15 text-[#3294FF] font-semibold border border-[#3294FF]/30'
                  : 'text-[#A6B1C2] hover:bg-[#172235] hover:text-[#F4F7FC] border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Folder Hierarchy */}
      <div className="flex-1 overflow-y-auto px-2.5 py-2 border-t border-[#1E2D42] space-y-1 custom-scrollbar">
        <div className="px-2 py-1 flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#778397]">Folders</span>
          <button
            type="button"
            onClick={() => onCreateFolder(null)}
            className="p-1 rounded-md text-[#A6B1C2] hover:text-[#3294FF] hover:bg-[#1B293D] cursor-pointer"
            title="New Root Folder"
          >
            <FolderPlus className="w-3.5 h-3.5" />
          </button>
        </div>

        {folders.length === 0 ? (
          <div className="px-2.5 py-3 rounded-xl bg-[#101319]/60 border border-dashed border-[#293A52] text-[11px] text-[#778397] space-y-2">
            <p>No folders yet. Organize GS papers, Optional, or Current Affairs.</p>
            <button
              type="button"
              onClick={() => onCreateFolder(null)}
              className="text-[#3294FF] font-semibold hover:underline cursor-pointer"
            >
              + Create first folder
            </button>
          </div>
        ) : (
          <div className="space-y-0.5">{renderTree(null, 0)}</div>
        )}
      </div>

      {/* Storage Usage Footer */}
      <div className="p-3 border-t border-[#1E2D42] bg-[#101319]/70 space-y-2.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="flex items-center gap-1.5 font-semibold text-[#F4F7FC]">
            <HardDrive className="w-3.5 h-3.5 text-[#3294FF]" />
            Storage Usage
          </span>
          <span className="text-[10px] font-semibold text-[#A6B1C2]">
            {quota?.plan?.display_name || 'Free Plan'}
          </span>
        </div>

        <div className="space-y-1">
          <div className="h-1.5 w-full rounded-full bg-[#1B293D] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                storagePct >= 90 ? 'bg-rose-500' : storagePct >= 75 ? 'bg-amber-400' : 'bg-[#1677F8]'
              }`}
              style={{ width: `${Math.max(2, storagePct)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-[#778397]">
            <span>{formatStorage(usedBytes)} of {formatStorage(maxBytes)}</span>
            <span>{storagePct}%</span>
          </div>
        </div>

        {quota && (
          <div className="grid grid-cols-2 gap-1.5 text-[10px] text-[#A6B1C2]">
            <div className="px-2 py-1 rounded-lg bg-[#172235] border border-[#22324A] flex justify-between">
              <span>Folders</span>
              <span className="font-semibold text-[#F4F7FC]">
                {quota.usage.foldersCount}/{quota.plan.max_folders}
              </span>
            </div>
            <div className="px-2 py-1 rounded-lg bg-[#172235] border border-[#22324A] flex justify-between">
              <span>Notes</span>
              <span className="font-semibold text-[#F4F7FC]">
                {quota.usage.pagesCount}/{quota.plan.max_pages}
              </span>
            </div>
          </div>
        )}

        {quota?.tier !== 'Premium' && (
          <button
            type="button"
            onClick={onOpenUpgrade}
            className="w-full py-1.5 px-2.5 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-[11px] font-semibold text-[#3294FF] flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3 h-3" />
            Upgrade Storage & Limits
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside className="hidden lg:block w-64 h-full shrink-0">{sidebarBody}</aside>

      {/* Mobile Slide-Out Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-[110] flex">
          <div className="fixed inset-0 bg-black/65" onClick={onCloseMobile} />
          <div className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">{sidebarBody}</div>
        </div>
      )}
    </>
  );
};
