import React, { useState, useRef } from 'react';
import { FileUp, X, Loader2, CheckCircle2, FileText } from 'lucide-react';
import { notebookSystemService } from '../../services/notebookSystemService';

interface DocxImportModalProps {
  isOpen: boolean;
  folderId: string | null;
  onClose: () => void;
  onConfirmedNote: (payload: {
    title: string;
    htmlContent: string;
    plainText: string;
    wordCount: number;
    originalAttachment: any;
    folderId: string | null;
  }) => Promise<void>;
  onQuotaOrFeatureError: (err: any) => void;
}

export const DocxImportModal: React.FC<DocxImportModalProps> = ({
  isOpen,
  folderId,
  onClose,
  onConfirmedNote,
  onQuotaOrFeatureError,
}) => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [keepOriginal, setKeepOriginal] = useState(true);
  const [preview, setPreview] = useState<{
    title: string;
    htmlContent: string;
    plainText: string;
    wordCount: number;
    warnings: string[];
    originalAttachment?: any;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFile = (file: File) => {
    setErrorMsg(null);
    setLoading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await notebookSystemService.previewDocxImport(
          file.name,
          String(reader.result || ''),
          keepOriginal
        );
        setPreview(res);
      } catch (err: any) {
        if (err?.status === 403) {
          onClose();
          onQuotaOrFeatureError(err);
          return;
        }
        setErrorMsg(err?.message || 'Failed to parse Word document.');
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleConfirm = async () => {
    if (!preview) return;
    setSaving(true);
    try {
      await onConfirmedNote({
        title: preview.title,
        htmlContent: preview.htmlContent,
        plainText: preview.plainText,
        wordCount: preview.wordCount,
        originalAttachment: preview.originalAttachment,
        folderId,
      });
      setPreview(null);
      onClose();
    } catch (err: any) {
      if (err?.status === 403) {
        onClose();
        onQuotaOrFeatureError(err);
      } else {
        setErrorMsg(err?.message || 'Failed to save imported note.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[115] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#111C2D] border border-[#293A52] rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden text-[#F4F7FC] shadow-2xl">
        <div className="px-5 py-3.5 border-b border-[#1E2D42] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileUp className="w-5 h-5 text-[#3294FF]" />
            <div>
              <h3 className="text-sm font-bold">Import Word Document (.docx)</h3>
              <p className="text-[11px] text-[#778397]">
                Converts headings, paragraphs, lists, tables & images into editable Notebook notes
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setPreview(null);
              setErrorMsg(null);
              onClose();
            }}
            className="p-1.5 rounded-lg text-[#A6B1C2] hover:text-white hover:bg-[#1B293D] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
            e.target.value = '';
          }}
        />

        <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200">
              {errorMsg}
            </div>
          )}

          {!preview ? (
            <div className="space-y-4">
              <label className="flex items-center gap-2 text-xs text-[#A6B1C2] cursor-pointer">
                <input
                  type="checkbox"
                  checked={keepOriginal}
                  onChange={(e) => setKeepOriginal(e.target.checked)}
                />
                <span>Keep original .docx file attached for download</span>
              </label>

              <div
                onClick={() => !loading && fileRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f) handleFile(f);
                }}
                className="border-2 border-dashed border-[#293A52] hover:border-[#3294FF] rounded-2xl p-10 text-center cursor-pointer transition-colors bg-[#0B1320]/60 space-y-2.5"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-8 h-8 animate-spin text-[#3294FF] mx-auto" />
                    <div className="text-xs font-semibold">Extracting headings, tables & images...</div>
                  </>
                ) : (
                  <>
                    <FileText className="w-9 h-9 text-[#3294FF] mx-auto" />
                    <div className="text-sm font-semibold">Click or drop a .docx file here</div>
                    <div className="text-xs text-[#778397]">
                      You will see a full preview before saving it into your Notebook.
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#141B26] border border-[#22324A] text-xs">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>
                    Preview Ready · <strong>{preview.wordCount} words</strong>
                  </span>
                </div>
                <input
                  type="text"
                  value={preview.title}
                  onChange={(e) => setPreview({ ...preview, title: e.target.value })}
                  className="px-3 py-1 rounded-lg bg-[#080C13] border border-[#293A52] text-xs font-bold text-white outline-none focus:border-[#3294FF] min-w-[220px]"
                  placeholder="Note Title"
                />
              </div>

              <div
                className="p-5 rounded-xl bg-[#0D1524] border border-[#22324A] max-h-[45vh] overflow-y-auto text-sm leading-relaxed text-[#E2E8F0] notutorr-tiptap-editor"
                dangerouslySetInnerHTML={{ __html: preview.htmlContent }}
              />
            </div>
          )}
        </div>

        {preview && (
          <div className="px-5 py-3.5 border-t border-[#1E2D42] flex items-center justify-between bg-[#101319]">
            <button
              type="button"
              onClick={() => setPreview(null)}
              className="px-4 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-xs text-[#A6B1C2] hover:text-white cursor-pointer"
            >
              Choose Another File
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleConfirm}
              className="px-5 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Confirm & Save Editable Note</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
