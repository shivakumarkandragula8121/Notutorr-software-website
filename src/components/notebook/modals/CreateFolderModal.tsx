import React, { useState } from 'react';
import { X, FolderPlus } from 'lucide-react';
import { NotebookFolder } from '../../../types/notebook';

interface CreateFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  folders: NotebookFolder[];
  defaultParentFolderId?: string | null;
  folderToEdit?: NotebookFolder | null;
  onSaveFolder: (name: string, parentFolderId: string | null, icon?: string, color?: string) => void;
}

const EMOJI_OPTIONS = ['📁', '📚', '🏛️', '⚖️', '📈', '🎯', '🌍', '✒️', '📰', '📋', '📝', '🔄', '📜', '🔬', '💡', '🌿'];

const COLOR_OPTIONS = [
  { label: 'Notutorr Blue', value: '#2563EB' },
  { label: 'Emerald Green', value: '#059669' },
  { label: 'Amber Gold', value: '#D97706' },
  { label: 'Purple', value: '#7C3AED' },
  { label: 'Crimson', value: '#DC2626' },
  { label: 'Slate', value: '#64748B' },
];

export const CreateFolderModal: React.FC<CreateFolderModalProps> = ({
  isOpen,
  onClose,
  folders,
  defaultParentFolderId = null,
  folderToEdit = null,
  onSaveFolder,
}) => {
  const [name, setName] = useState(folderToEdit?.name || '');
  const [parentFolderId, setParentFolderId] = useState<string | null>(
    folderToEdit ? folderToEdit.parentFolderId : defaultParentFolderId
  );
  const [selectedIcon, setSelectedIcon] = useState(folderToEdit?.icon || '📁');
  const [selectedColor, setSelectedColor] = useState(folderToEdit?.color || '#2563EB');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSaveFolder(name.trim(), parentFolderId, selectedIcon, selectedColor);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-[#E8EDF3] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="px-5 py-4 border-b border-[#E8EDF3] flex items-center justify-between bg-[#FAFBFD]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
              <FolderPlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#172033]">
                {folderToEdit ? 'Rename / Edit Folder' : 'Create New Folder'}
              </h3>
              <p className="text-[11px] text-[#64748B]">Organise documents in your notebook</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#172033] mb-1.5">
              Folder Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Constitutional Law"
              className="w-full text-xs px-3 py-2 rounded-xl border border-[#E8EDF3] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB] transition-all"
              autoFocus
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172033] mb-1.5">
              Parent Folder (Optional)
            </label>
            <select
              value={parentFolderId || ''}
              onChange={(e) => setParentFolderId(e.target.value ? e.target.value : null)}
              className="w-full text-xs px-3 py-2 rounded-xl border border-[#E8EDF3] bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
            >
              <option value="">None (Top Level)</option>
              {folders
                .filter((f) => !folderToEdit || f.id !== folderToEdit.id)
                .map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.icon || '📁'} {f.name}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172033] mb-1.5">
              Folder Color
            </label>
            <div className="flex items-center gap-2">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  title={c.label}
                  onClick={() => setSelectedColor(c.value)}
                  style={{ backgroundColor: c.value }}
                  className={`w-6 h-6 rounded-full transition-all cursor-pointer ${
                    selectedColor === c.value ? 'ring-2 ring-offset-2 ring-slate-400 scale-110' : 'opacity-80 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172033] mb-1.5">
              Choose Icon
            </label>
            <div className="flex items-center gap-1.5 flex-wrap">
              {EMOJI_OPTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setSelectedIcon(emoji)}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-all cursor-pointer ${
                    selectedIcon === emoji
                      ? 'bg-blue-100 border border-blue-400 ring-2 ring-blue-300/40'
                      : 'hover:bg-slate-100 border border-transparent'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#E8EDF3] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl border border-[#E8EDF3] text-xs font-medium text-[#64748B] hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold transition-colors shadow-xs cursor-pointer"
            >
              {folderToEdit ? 'Save Changes' : 'Create Folder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
