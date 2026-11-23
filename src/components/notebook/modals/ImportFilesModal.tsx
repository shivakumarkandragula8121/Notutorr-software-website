import React, { useState, useRef } from 'react';
import { X, Upload, FileText, CheckCircle2, FileUp } from 'lucide-react';
import { NotebookFolder } from '../../../types/notebook';

interface ImportFilesModalProps {
  isOpen: boolean;
  onClose: () => void;
  folders: NotebookFolder[];
  defaultFolderId?: string | null;
  onImportDocument: (file: File, folderId: string | null) => void;
}

export const ImportFilesModal: React.FC<ImportFilesModalProps> = ({
  isOpen,
  onClose,
  folders,
  defaultFolderId = null,
  onImportDocument,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetFolderId, setTargetFolderId] = useState<string | null>(defaultFolderId);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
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
    onImportDocument(selectedFile, targetFolderId);
    onClose();
  };

  const SUPPORTED_EXTS = [
    { label: 'DOCX', desc: 'Converts to editable blocks' },
    { label: 'PDF', desc: 'Embedded viewer with preview' },
    { label: 'JPG / PNG / WEBP', desc: 'Direct image canvas block' },
    { label: 'TXT / Markdown', desc: 'Formatted text blocks' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-[#E8EDF3] w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E8EDF3] flex items-center justify-between bg-[#FAFBFD]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <FileUp className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#172033]">Import into Open Canvas</h3>
              <p className="text-[11px] text-[#64748B]">
                Upload DOCX, PDF, images, or text documents
              </p>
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
          {/* Drag & Drop Area */}
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
              isDragging
                ? 'border-[#2563EB] bg-blue-50/60 ring-4 ring-blue-100'
                : selectedFile
                ? 'border-emerald-400 bg-emerald-50/40'
                : 'border-slate-300 hover:border-[#2563EB] hover:bg-[#FAFBFD]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".docx,.doc,.pdf,.txt,.md,.markdown,.jpg,.jpeg,.png,.webp"
              onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
              className="hidden"
            />

            {selectedFile ? (
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-2">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="text-xs font-semibold text-[#0F172A] truncate max-w-xs">
                  {selectedFile.name}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {(selectedFile.size / 1024).toFixed(1)} KB · Click to change file
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center mb-2">
                  <Upload className="w-5 h-5" />
                </div>
                <div className="text-xs font-semibold text-[#0F172A]">
                  Click to select or drag and drop your file
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Supported formats: DOCX, PDF, JPG, PNG, WEBP, TXT
                </div>
              </div>
            )}
          </div>

          {/* Supported Format Guide */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            {SUPPORTED_EXTS.map((ext) => (
              <div
                key={ext.label}
                className="p-2 rounded-xl border border-slate-100 bg-[#F8FAFC] flex flex-col"
              >
                <span className="font-semibold text-slate-700 text-[11px]">{ext.label}</span>
                <span className="text-[10px] text-slate-400 mt-0.5">{ext.desc}</span>
              </div>
            ))}
          </div>

          {/* Folder Destination */}
          <div>
            <label className="block text-xs font-medium text-[#172033] mb-1.5">
              Target Folder Location
            </label>
            <select
              value={targetFolderId || ''}
              onChange={(e) => setTargetFolderId(e.target.value ? e.target.value : null)}
              className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#2563EB] cursor-pointer"
            >
              <option value="">📁 Root (No folder)</option>
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.icon || '📁'} {f.name}
                </option>
              ))}
            </select>
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-[#E8EDF3] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!selectedFile}
              className="px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-semibold transition-colors shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <FileUp className="w-3.5 h-3.5" />
              <span>Import Document</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
