import React from 'react';
import {
  FileText,
  FilePlus2,
  File,
  PenTool,
  ClipboardList,
  CheckSquare,
  Zap,
  GitBranch,
  Table,
  StickyNote,
  Brush,
  Upload,
  Link2,
  X,
} from 'lucide-react';

export type CreateOptionId =
  | 'note'
  | 'document'
  | 'blank-page'
  | 'answer-sheet'
  | 'test-paper'
  | 'mcq-set'
  | 'revision-sheet'
  | 'mind-map'
  | 'table'
  | 'sticky-note'
  | 'drawing'
  | 'upload-file'
  | 'web-link';

interface UniversalCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (option: CreateOptionId) => void;
}

const CREATE_OPTIONS: {
  id: CreateOptionId;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'note', label: 'New Note', desc: 'Rich-text UPSC study note', icon: FileText },
  { id: 'document', label: 'New Document', desc: 'Structured dossier / brief', icon: FilePlus2 },
  { id: 'blank-page', label: 'New Blank Page', desc: 'Clean distraction-free page', icon: File },
  { id: 'answer-sheet', label: 'New Answer Sheet', desc: 'Mains ruled answer practice', icon: PenTool },
  { id: 'test-paper', label: 'New Test Paper', desc: 'Log mock test & score', icon: ClipboardList },
  { id: 'mcq-set', label: 'New MCQ Set', desc: 'Create practice MCQ bank', icon: CheckSquare },
  { id: 'revision-sheet', label: 'New Revision Sheet', desc: 'High-yield revision summary', icon: Zap },
  { id: 'mind-map', label: 'New Mind Map', desc: 'Connected visual topic nodes', icon: GitBranch },
  { id: 'table', label: 'New Table', desc: 'Comparative matrix note', icon: Table },
  { id: 'sticky-note', label: 'New Sticky Note', desc: 'Colour-coded quick reminder', icon: StickyNote },
  { id: 'drawing', label: 'New Drawing', desc: 'Rough sketch / diagram', icon: Brush },
  { id: 'upload-file', label: 'Upload File', desc: 'PDF, DOCX, Image, PPT, Audio', icon: Upload },
  { id: 'web-link', label: 'Save Web Link', desc: 'Article, PIB or YouTube link', icon: Link2 },
];

export const UniversalCreateModal: React.FC<UniversalCreateModalProps> = ({
  isOpen,
  onClose,
  onSelect,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-[#11253A] border border-[#29425B] rounded-3xl shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#29425B] flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-white">Universal Create Studio</h3>
            <p className="text-xs text-[#AFC2D4]">Choose what you want to create or add to your workspace</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-[#17314A] text-[#AFC2D4] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[75vh] overflow-y-auto">
          {CREATE_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  onSelect(opt.id);
                  onClose();
                }}
                className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#17314A] hover:bg-[#1E3D5C] border border-[#29425B] hover:border-[#55B9F0] text-left transition-all cursor-pointer"
              >
                <div className="w-9 h-9 rounded-xl bg-[#11253A] border border-[#29425B] text-[#55B9F0] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white">{opt.label}</div>
                  <div className="text-[11px] text-[#AFC2D4] truncate mt-0.5">{opt.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
