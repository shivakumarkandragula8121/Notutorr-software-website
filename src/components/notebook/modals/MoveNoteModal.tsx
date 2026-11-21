import React, { useState } from 'react';
import { X, FolderInput, Folder, Check } from 'lucide-react';
import { NotebookFolder, NotebookPage } from '../../../types/notebook';

interface MoveNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  page: NotebookPage | null;
  folders: NotebookFolder[];
  onMovePage: (pageId: string, targetFolderId: string | null) => void;
}

export const MoveNoteModal: React.FC<MoveNoteModalProps> = ({
  isOpen,
  onClose,
  page,
  folders,
  onMovePage,
}) => {
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(
    page?.folderId || null
  );

  if (!isOpen || !page) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onMovePage(page.id, selectedFolderId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-[#E8EDF3] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="px-5 py-4 border-b border-[#E8EDF3] flex items-center justify-between bg-[#FAFBFD]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <FolderInput className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#172033]">Move Note to Folder</h3>
              <p className="text-[11px] text-[#64748B] line-clamp-1">{page.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3">
          <div className="max-h-60 overflow-y-auto space-y-1 pr-1">
            <button
              type="button"
              onClick={() => setSelectedFolderId(null)}
              className={`w-full p-2.5 rounded-xl border text-left text-xs flex items-center justify-between transition-colors cursor-pointer ${
                selectedFolderId === null
                  ? 'bg-blue-50/70 border-[#2563EB] text-[#2563EB] font-semibold'
                  : 'bg-white border-[#E8EDF3] text-[#172033] hover:bg-slate-50'
              }`}
            >
              <span>UPSC Workspace (No Folder)</span>
              {selectedFolderId === null && <Check className="w-4 h-4 text-[#2563EB]" />}
            </button>

            {folders.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedFolderId(f.id)}
                className={`w-full p-2.5 rounded-xl border text-left text-xs flex items-center justify-between transition-colors cursor-pointer ${
                  selectedFolderId === f.id
                    ? 'bg-blue-50/70 border-[#2563EB] text-[#2563EB] font-semibold'
                    : 'bg-white border-[#E8EDF3] text-[#172033] hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <span>{f.icon || '📁'}</span>
                  <span className="truncate">{f.name}</span>
                </div>
                {selectedFolderId === f.id && <Check className="w-4 h-4 text-[#2563EB]" />}
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-[#E8EDF3] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl border border-[#E8EDF3] text-xs font-medium text-[#64748B] hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-medium transition-colors shadow-xs"
            >
              Move Note
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
