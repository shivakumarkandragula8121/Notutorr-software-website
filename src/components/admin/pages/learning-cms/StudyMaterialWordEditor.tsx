import React, { useState, useRef, useEffect } from 'react';
import {
  FileUp,
  Save,
  CheckCircle2,
  X,
  FileText,
  UploadCloud,
  Trash2,
  Loader2,
  Edit3,
  Eye,
} from 'lucide-react';
import { learningSpaceCmsService } from '../../../../services/learningSpaceCmsService';
import { ExactDocumentViewer } from '../../../views/learning/ExactDocumentViewer';

interface StudyMaterialWordEditorProps {
  initialDoc?: any;
  subjects: any[];
  modules: any[];
  chapters: any[];
  onSaved: () => void;
  onCancel: () => void;
}

const PLAN_OPTIONS = [
  { id: 'Free', label: 'Free' },
  { id: 'Basic', label: 'Essential' },
  { id: 'Pro', label: 'Pro Scholar' },
  { id: 'Premium', label: 'Premium Officer' },
];

export const StudyMaterialWordEditor: React.FC<StudyMaterialWordEditorProps> = ({
  initialDoc,
  subjects,
  modules,
  chapters,
  onSaved,
  onCancel,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  const existingFileUrl: string = initialDoc?.pdf_url || initialDoc?.fileUrl || '';
  const existingFileType: 'docx' | 'pdf' = existingFileUrl.toLowerCase().endsWith('.pdf') ? 'pdf' : 'docx';

  const [mode, setMode] = useState<'upload' | 'manual'>(() =>
    !existingFileUrl && initialDoc?.html_content ? 'manual' : 'upload'
  );
  const [docId, setDocId] = useState<string>(initialDoc?.id || '');
  const [title, setTitle] = useState<string>(initialDoc?.title || '');
  const [subjectId, setSubjectId] = useState<string>(initialDoc?.subject_id || subjects[0]?.id || '');
  const [moduleId, setModuleId] = useState<string>(initialDoc?.module_id || '');
  const [chapterId, setChapterId] = useState<string>(initialDoc?.chapter_id || '');
  const [description, setDescription] = useState<string>(initialDoc?.description || '');
  const [keywords, setKeywords] = useState<string>(initialDoc?.keywords || '');
  const [status, setStatus] = useState<string>(initialDoc?.status || 'published');
  const [allowedPlans, setAllowedPlans] = useState<string[]>(
    Array.isArray(initialDoc?.allowed_plans) ? initialDoc.allowed_plans : ['Free', 'Basic', 'Pro', 'Premium']
  );

  // Uploaded MS Word (.docx) or PDF file state
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string>(existingFileUrl);
  const [uploadedFileType, setUploadedFileType] = useState<'docx' | 'pdf'>(existingFileType);
  const [sourceFileName, setSourceFileName] = useState<string>(initialDoc?.source_docx_name || '');
  const [localPreviewBuffer, setLocalPreviewBuffer] = useState<ArrayBuffer | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const [statusLabel, setStatusLabel] = useState<string>('Ready');

  const filteredModules = modules.filter((m) => m.subject_id === subjectId);
  const filteredChapters = chapters.filter((c) => c.module_id === moduleId);

  useEffect(() => {
    if (filteredModules.length > 0 && !filteredModules.some((m) => m.id === moduleId)) {
      setModuleId(filteredModules[0].id);
    }
  }, [subjectId, filteredModules, moduleId]);

  useEffect(() => {
    if (filteredChapters.length > 0 && !filteredChapters.some((c) => c.id === chapterId)) {
      setChapterId(filteredChapters[0].id);
    }
  }, [moduleId, filteredChapters, chapterId]);

  useEffect(() => {
    if (mode === 'manual' && editorRef.current && initialDoc?.html_content && !editorRef.current.innerHTML) {
      editorRef.current.innerHTML = initialDoc.html_content;
    }
  }, [mode, initialDoc]);

  const processSelectedFile = async (file: File) => {
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.docx') && !lower.endsWith('.pdf')) {
      setUploadError('Please upload an MS Word (.docx) or PDF (.pdf) file.');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setUploadError('File is larger than 25 MB. Please keep study materials under 25 MB.');
      return;
    }

    setUploadError(null);
    setUploading(true);
    setStatusLabel('Uploading document...');

    try {
      const arrayBuffer = await file.arrayBuffer();
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read file.'));
        reader.readAsDataURL(file);
      });

      const res = await learningSpaceCmsService.uploadMaterialFile(file.name, dataUrl);
      if (!res?.success || !res.fileUrl) {
        throw new Error('Upload failed. Please try again.');
      }

      setUploadedFileUrl(res.fileUrl);
      setUploadedFileType(res.fileType);
      setSourceFileName(file.name);
      setLocalPreviewBuffer(arrayBuffer);
      if (!title.trim()) {
        setTitle(file.name.replace(/\.(docx|pdf)$/i, ''));
      }
      setStatusLabel('Uploaded — Exact As-Is Preview Ready');
    } catch (err: any) {
      setUploadError(err?.message || 'Failed to upload file.');
      setStatusLabel('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processSelectedFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) processSelectedFile(file);
  };

  const handleSave = async (targetStatus: 'draft' | 'published') => {
    if (!title.trim() || !subjectId || !moduleId || !chapterId) {
      alert('Please enter a Title and select Subject, Module, and Chapter.');
      return;
    }
    if (mode === 'upload' && !uploadedFileUrl) {
      alert('Please upload an MS Word (.docx) or PDF file first.');
      return;
    }
    setSaving(true);
    setStatusLabel('Saving...');
    try {
      const htmlContent = mode === 'manual' ? editorRef.current?.innerHTML || '' : '';
      const res = await learningSpaceCmsService.saveMaterial({
        id: docId || undefined,
        subjectId,
        moduleId,
        chapterId,
        title: title.trim(),
        description,
        keywords,
        htmlContent,
        pdfUrl: mode === 'upload' ? uploadedFileUrl : '',
        fileUrl: mode === 'upload' ? uploadedFileUrl : '',
        fileType: mode === 'upload' ? uploadedFileType : undefined,
        sourceDocxName: sourceFileName,
        status: targetStatus,
        allowedPlans,
      });
      if (res?.id) setDocId(res.id);
      setStatus(targetStatus);
      setStatusLabel(`Saved (${targetStatus})`);
      onSaved();
    } catch (err: any) {
      alert(err?.message || 'Failed to save study material.');
      setStatusLabel('Save failed');
    } finally {
      setSaving(false);
    }
  };

  const togglePlan = (planId: string) => {
    setAllowedPlans((prev) =>
      prev.includes(planId) ? prev.filter((p) => p !== planId) : [...prev, planId]
    );
  };

  return (
    <div className="rounded-2xl border border-[#293A52] bg-[#0B111C] overflow-hidden shadow-2xl">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#111927] border-b border-[#223047]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#3294FF]/15 border border-[#3294FF]/40 text-[#3294FF] flex items-center justify-center">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-white">Study Material Uploader</h3>
              <span className="px-2 py-0.5 rounded-full bg-[#172235] border border-[#293A52] text-[10px] font-bold text-[#A6B1C2]">
                {statusLabel}
              </span>
            </div>
            <p className="text-[11px] text-[#8E9BB0]">
              Edit in MS Word, upload <strong className="text-white">.docx</strong> or <strong className="text-white">.pdf</strong> — displays 100% as-is in Learning Space.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-[#0B111C] border border-[#293A52] p-0.5">
            <button
              type="button"
              onClick={() => setMode('upload')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                mode === 'upload' ? 'bg-[#3294FF] text-white' : 'text-[#8E9BB0] hover:text-white'
              }`}
            >
              <Eye className="w-3 h-3" />
              MS Word / PDF (As-Is)
            </button>
            <button
              type="button"
              onClick={() => setMode('manual')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                mode === 'manual' ? 'bg-[#3294FF] text-white' : 'text-[#8E9BB0] hover:text-white'
              }`}
            >
              <Edit3 className="w-3 h-3" />
              Manual Editor
            </button>
          </div>

          <button
            type="button"
            disabled={saving || uploading}
            onClick={() => handleSave('draft')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#172235] hover:bg-[#1E2D45] border border-[#293A52] text-xs font-bold text-[#F4F7FC] cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving || uploading}
            onClick={() => handleSave('published')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#3294FF] hover:bg-[#1E7CE8] text-xs font-bold text-white shadow-sm cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {saving ? 'Publishing...' : 'Publish'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-lg text-[#8E9BB0] hover:text-white hover:bg-[#172235] cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Split Area: Document Preview/Upload (Left) + Properties (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-9 p-5 bg-[#0D1420] border-r border-[#223047]">
          <input
            ref={fileInputRef}
            type="file"
            accept=".docx,.pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />

          {mode === 'upload' ? (
            <div className="space-y-4">
              {/* Upload / Replace Dropzone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className="rounded-2xl border-2 border-dashed border-[#3294FF]/45 bg-[#111927] hover:border-[#3294FF] transition-colors p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#3294FF]/15 border border-[#3294FF]/40 text-[#3294FF] flex items-center justify-center shrink-0">
                    {uploading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <UploadCloud className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-white truncate">
                      {sourceFileName
                        ? `Uploaded: ${sourceFileName}`
                        : 'Drop your MS Word (.docx) or PDF (.pdf) file here'}
                    </div>
                    <div className="text-[11px] text-[#8E9BB0] mt-0.5">
                      Preserves exact MS Word formatting, tables, colors, boxes, images, and page layout — displays identically in Student Learning Space.
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3294FF] hover:bg-[#1E7CE8] text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    <FileUp className="w-4 h-4" />
                    {uploadedFileUrl ? 'Replace File' : 'Upload .DOCX / .PDF'}
                  </button>
                  {uploadedFileUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setUploadedFileUrl('');
                        setSourceFileName('');
                        setLocalPreviewBuffer(null);
                      }}
                      className="p-2 rounded-xl bg-[#172235] border border-[#293A52] text-[#A6B1C2] hover:text-rose-400 cursor-pointer"
                      title="Remove File"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {uploadError && (
                <div className="px-4 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-semibold">
                  {uploadError}
                </div>
              )}

              {/* Exact As-Is Live Preview */}
              {uploadedFileUrl ? (
                <div className="rounded-2xl overflow-hidden border border-[#293A52]">
                  <ExactDocumentViewer
                    fileUrl={localPreviewBuffer ? undefined : uploadedFileUrl}
                    localBuffer={localPreviewBuffer}
                    fileType={uploadedFileType}
                    fileName={sourceFileName || title}
                    protectCopy={false}
                  />
                </div>
              ) : (
                <div className="rounded-2xl border border-[#223047] bg-[#111927]/70 p-12 text-center">
                  <FileText className="w-10 h-10 text-[#3294FF]/50 mx-auto mb-3" />
                  <h4 className="text-sm font-bold text-white">No document uploaded yet</h4>
                  <p className="text-xs text-[#8E9BB0] mt-1 max-w-md mx-auto">
                    Design your notes comfortably in Microsoft Word, then upload the <strong className="text-white">.docx</strong> file (or Save As <strong className="text-white">.pdf</strong>) above. A live exact preview will appear here immediately.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl p-6 text-slate-900 min-h-[460px]">
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                className="min-h-[420px] outline-none prose prose-sm max-w-none"
              />
            </div>
          )}
        </div>

        {/* Right Sidebar: Document Properties */}
        <div className="lg:col-span-3 p-4 bg-[#111927] space-y-3.5 text-xs">
          <div className="text-[11px] font-black uppercase tracking-wider text-[#8E9BB0]">
            Document Properties
          </div>

          <div>
            <label className="block text-[#A6B1C2] font-bold mb-1">Title *</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Historical Background — Study Material"
              className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
            />
          </div>

          <div>
            <label className="block text-[#A6B1C2] font-bold mb-1">Subject *</label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[#A6B1C2] font-bold mb-1">Module *</label>
            <select
              value={moduleId}
              onChange={(e) => setModuleId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
            >
              {filteredModules.length === 0 && <option value="">No modules in subject</option>}
              {filteredModules.map((m) => (
                <option key={m.id} value={m.id}>
                  Mod {m.module_number || '01'}: {m.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[#A6B1C2] font-bold mb-1">Chapter *</label>
            <select
              value={chapterId}
              onChange={(e) => setChapterId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
            >
              {filteredChapters.length === 0 && <option value="">No chapters in module</option>}
              {filteredChapters.map((c) => (
                <option key={c.id} value={c.id}>
                  Ch {c.chapter_number || 1}: {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[#A6B1C2] font-bold mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short overview for students..."
              className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
            />
          </div>

          <div>
            <label className="block text-[#A6B1C2] font-bold mb-1">Keywords</label>
            <input
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="e.g. Polity, 1773 Act, GS2"
              className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
            />
          </div>

          <div>
            <label className="block text-[#A6B1C2] font-bold mb-1.5">Allowed Plans</label>
            <div className="grid grid-cols-2 gap-1.5">
              {PLAN_OPTIONS.map((p) => {
                const active = allowedPlans.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => togglePlan(p.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border text-left cursor-pointer ${
                      active
                        ? 'bg-[#3294FF]/20 border-[#3294FF] text-[#60B0FF]'
                        : 'bg-[#0B111C] border-[#293A52] text-[#8E9BB0]'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
