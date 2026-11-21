import React, { useState, useRef } from 'react';
import { X, Upload, FileText, Image, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { NotebookFolder } from '../../../types/notebook';

interface ImportFilesModalProps {
  isOpen: boolean;
  onClose: () => void;
  folders: NotebookFolder[];
  onImportAsNote: (file: File, folderId: string | null) => void;
  onSaveAsResource: (file: File, category: 'PDFs' | 'Documents' | 'Images') => void;
}

export const ImportFilesModal: React.FC<ImportFilesModalProps> = ({
  isOpen,
  onClose,
  folders,
  onImportAsNote,
  onSaveAsResource,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetFolderId, setTargetFolderId] = useState<string | null>(null);
  const [importDestination, setImportDestination] = useState<'note' | 'resource'>('note');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    // Auto-detect destination recommendation
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext === 'pdf' || ext === 'jpg' || ext === 'png' || ext === 'webp') {
      // User can choose, but both are available
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    if (importDestination === 'note') {
      onImportAsNote(selectedFile, targetFolderId);
    } else {
      const ext = selectedFile.name.split('.').pop()?.toLowerCase() || '';
      let category: 'PDFs' | 'Documents' | 'Images' = 'Documents';
      if (ext === 'pdf') category = 'PDFs';
      else if (['jpg', 'jpeg', 'png', 'webp'].includes(ext)) category = 'Images';

      onSaveAsResource(selectedFile, category);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-[#E8EDF3] w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="px-5 py-4 border-b border-[#E8EDF3] flex items-center justify-between bg-[#FAFBFD]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#172033]">Import Documents & Files</h3>
              <p className="text-[11px] text-[#64748B]">Upload PDFs, DOCX, images, and notes directly into your workspace</p>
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

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Drag & Drop Area */}
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
              isDragging
                ? 'border-[#2563EB] bg-blue-50/50'
                : selectedFile
                ? 'border-emerald-400 bg-emerald-50/20'
                : 'border-[#E8EDF3] hover:border-[#CBD5E1] bg-[#FAFBFD]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.doc,.txt,.md,.jpg,.jpeg,.png,.webp,.xlsx,.pptx"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileSelect(e.target.files[0]);
                }
              }}
              className="hidden"
            />

            {selectedFile ? (
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-2">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="text-xs font-semibold text-[#172033] line-clamp-1">
                  {selectedFile.name}
                </div>
                <div className="text-[11px] text-[#64748B] mt-0.5">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to import
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedFile(null);
                  }}
                  className="mt-2 text-[11px] text-red-600 hover:underline"
                >
                  Change file
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#64748B] flex items-center justify-center mb-2">
                  <Upload className="w-5 h-5 text-[#2563EB]" />
                </div>
                <div className="text-xs font-semibold text-[#172033]">
                  Click to select or drag and drop a file here
                </div>
                <p className="text-[11px] text-[#64748B] mt-1">
                  Supported formats: PDF, DOCX, DOC, XLSX, PPTX, JPG, PNG, WEBP, TXT
                </p>
              </div>
            )}
          </div>

          {/* Destination options */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#172033]">
              Import Mode
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setImportDestination('note')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  importDestination === 'note'
                    ? 'border-[#2563EB] bg-blue-50/50 ring-1 ring-[#2563EB]/20 text-[#2563EB]'
                    : 'border-[#E8EDF3] bg-white text-[#64748B] hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-1.5 font-semibold text-xs text-[#172033] mb-0.5">
                  <FileText className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Parse into Note</span>
                </div>
                <p className="text-[11px] text-[#64748B] leading-tight">
                  Converts paragraphs and headings into editable Notion-style blocks
                </p>
              </button>

              <button
                type="button"
                onClick={() => setImportDestination('resource')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  importDestination === 'resource'
                    ? 'border-[#2563EB] bg-blue-50/50 ring-1 ring-[#2563EB]/20 text-[#2563EB]'
                    : 'border-[#E8EDF3] bg-white text-[#64748B] hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-1.5 font-semibold text-xs text-[#172033] mb-0.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Save as Study Resource</span>
                </div>
                <p className="text-[11px] text-[#64748B] leading-tight">
                  Adds to your Study Resources library for quick reference & downloads
                </p>
              </button>
            </div>
          </div>

          {/* Folder target if importing as note */}
          {importDestination === 'note' && (
            <div>
              <label className="block text-xs font-medium text-[#172033] mb-1.5">
                Destination Folder
              </label>
              <select
                value={targetFolderId || ''}
                onChange={(e) => setTargetFolderId(e.target.value ? e.target.value : null)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-[#E8EDF3] bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
              >
                <option value="">UPSC Workspace (Root)</option>
                {folders.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.icon || '📁'} {f.name}
                  </option>
                ))}
              </select>
            </div>
          )}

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
              disabled={!selectedFile}
              className="px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-medium transition-colors shadow-xs"
            >
              Import Now
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
