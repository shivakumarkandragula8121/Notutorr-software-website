import React from 'react';
import { X, History, RotateCcw, Clock, Check } from 'lucide-react';
import { NotebookRevision, NotebookBlock } from '../../types/notebook';

interface NotebookRevisionsModalProps {
  isOpen: boolean;
  revisions: NotebookRevision[];
  onClose: () => void;
  onRestoreRevision: (revision: NotebookRevision) => void;
}

export const NotebookRevisionsModal: React.FC<NotebookRevisionsModalProps> = ({
  isOpen,
  revisions,
  onClose,
  onRestoreRevision,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-2xs flex items-center justify-center p-4 antialiased animate-in fade-in duration-100 select-none">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[#E8EAF0] overflow-hidden flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="h-12 border-b border-[#E8EAF0] px-4 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#2563EB]" />
            <h3 className="text-xs font-bold text-[#0F172A]">Document Version History</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md hover:bg-[#F1F5F9] text-[#94A3B8] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {revisions.length === 0 ? (
            <div className="py-12 text-center text-[#94A3B8] space-y-2">
              <Clock className="w-8 h-8 text-[#CBD5E1] mx-auto" />
              <p className="text-xs font-medium text-[#64748B]">No snapshots recorded yet</p>
              <p className="text-[11px]">
                Snapshots are automatically saved as you write and study.
              </p>
            </div>
          ) : (
            revisions.map((rev, idx) => (
              <div
                key={rev.id}
                className="p-3 rounded-xl border border-[#E8EAF0] hover:border-[#CBD5E1] bg-white flex items-center justify-between transition-all"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#0F172A]">
                      {idx === 0 ? 'Current Working Version' : `Version ${revisions.length - idx}`}
                    </span>
                    {idx === 0 && (
                      <span className="px-1.5 py-0.2 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded">
                        LATEST
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#64748B]">
                    {new Date(rev.createdAt).toLocaleString()} · {rev.blocksSnapshot.length} blocks
                  </p>
                </div>

                {idx > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Restore this revision snapshot? Current uncommitted changes will be replaced.')) {
                        onRestoreRevision(rev);
                        onClose();
                      }
                    }}
                    className="px-2.5 py-1 text-xs font-semibold text-[#2563EB] hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Restore</span>
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
