import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Eye,
  Printer,
  Save,
  CheckCircle2,
  Zap,
  Sparkles,
  X,
} from 'lucide-react';
import { learningSpaceCmsService } from '../../../../services/learningSpaceCmsService';

interface RevisionSection {
  heading: string;
  subheading?: string;
  content: string[];
  keyTakeaway?: string;
  imageUrl?: string;
  table?: { headers: string[]; rows: string[][] };
}

interface RevisionNotesEditorProps {
  initialNote?: any;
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

export const RevisionNotesEditor: React.FC<RevisionNotesEditorProps> = ({
  initialNote,
  subjects,
  modules,
  chapters,
  onSaved,
  onCancel,
}) => {
  const [noteId, setNoteId] = useState<string>(initialNote?.id || '');
  const [title, setTitle] = useState<string>(initialNote?.title || '');
  const [summary, setSummary] = useState<string>(initialNote?.summary || '');
  const [subjectId, setSubjectId] = useState<string>(initialNote?.subject_id || subjects[0]?.id || '');
  const [moduleId, setModuleId] = useState<string>(initialNote?.module_id || '');
  const [chapterId, setChapterId] = useState<string>(initialNote?.chapter_id || '');
  const [status, setStatus] = useState<string>(initialNote?.status || 'draft');
  const [allowedPlans, setAllowedPlans] = useState<string[]>(
    Array.isArray(initialNote?.allowed_plans) ? initialNote.allowed_plans : ['Pro', 'Premium']
  );
  const [sections, setSections] = useState<RevisionSection[]>(
    Array.isArray(initialNote?.sections_json) && initialNote.sections_json.length > 0
      ? initialNote.sections_json
      : [
          {
            heading: 'Core Facts & Key Points',
            subheading: 'High-yield Prelims & Mains pointers',
            content: ['Key fact 1...', 'Important constitutional / historical pointer...'],
            keyTakeaway: '',
          },
        ]
  );
  const [previewMode, setPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);

  const filteredModules = modules.filter((m) => m.subject_id === subjectId);
  const filteredChapters = chapters.filter((c) => c.module_id === moduleId);

  useEffect(() => {
    if (!moduleId && filteredModules.length > 0) setModuleId(filteredModules[0].id);
  }, [subjectId, filteredModules, moduleId]);

  useEffect(() => {
    if (!chapterId && filteredChapters.length > 0) setChapterId(filteredChapters[0].id);
  }, [moduleId, filteredChapters, chapterId]);

  const addSection = () => {
    setSections((prev) => [
      ...prev,
      { heading: 'New Revision Section', subheading: '', content: ['Point 1'], keyTakeaway: '' },
    ]);
  };

  const updateSection = (idx: number, patch: Partial<RevisionSection>) => {
    setSections((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  const removeSection = (idx: number) => {
    setSections((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async (targetStatus?: string) => {
    if (!title.trim() || !subjectId || !moduleId || !chapterId) {
      alert('Please enter a title and select Subject, Module, and Chapter.');
      return;
    }
    setSaving(true);
    try {
      const res = await learningSpaceCmsService.saveRevisionNote({
        id: noteId || undefined,
        subjectId,
        moduleId,
        chapterId,
        title: title.trim(),
        summary,
        sections,
        status: targetStatus || status,
        allowedPlans,
      });
      if (res?.id) setNoteId(res.id);
      if (targetStatus) setStatus(targetStatus);
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  const handleExportPdf = () => {
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) return;
    const sectionsHtml = sections
      .map(
        (s) => `
        <div style="margin-bottom:18px; padding:12px; border:1px solid #E2E8F0; border-radius:8px;">
          <h3 style="margin:0 0 4px; color:#0F172A;">${s.heading}</h3>
          ${s.subheading ? `<p style="margin:0 0 8px; font-size:12px; color:#64748B;">${s.subheading}</p>` : ''}
          <ul>${s.content.map((c) => `<li>${c}</li>`).join('')}</ul>
          ${s.keyTakeaway ? `<div style="background:#FEF3C7; padding:8px; border-radius:6px; font-size:12px;"><strong>Key Highlight:</strong> ${s.keyTakeaway}</div>` : ''}
        </div>`
      )
      .join('');
    win.document.write(`
      <html><head><title>${title}</title></head>
      <body style="font-family:sans-serif; padding:32px;">
        <h1 style="margin-top:0;">${title}</h1>
        <p style="color:#475569;">${summary}</p>
        ${sectionsHtml}
        <script>window.onload = () => window.print();</script>
      </body></html>
    `);
    win.document.close();
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      <div className="px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-400" />
          <span className="text-sm font-bold">Quick Revision Notes Editor</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setPreviewMode((p) => !p)} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
            <Eye className="w-3.5 h-3.5" />
            <span>{previewMode ? 'Edit' : 'Preview'}</span>
          </button>
          <button type="button" onClick={handleExportPdf} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
            <Printer className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export PDF</span>
          </button>
          <button type="button" disabled={saving} onClick={() => handleSave('draft')} className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <Save className="w-3.5 h-3.5" />
            <span>Save Draft</span>
          </button>
          <button type="button" disabled={saving} onClick={() => handleSave('published')} className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Publish</span>
          </button>
          <button type="button" onClick={onCancel} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
      </div>

      <div className="p-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Revision Note Title" className="px-3 py-2 rounded-xl border border-slate-200 font-semibold" />
          <select value={subjectId} onChange={(e) => { setSubjectId(e.target.value); setModuleId(''); setChapterId(''); }} className="px-3 py-2 rounded-xl border border-slate-200">
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select value={moduleId} onChange={(e) => { setModuleId(e.target.value); setChapterId(''); }} className="px-3 py-2 rounded-xl border border-slate-200">
            {filteredModules.map((m) => <option key={m.id} value={m.id}>Mod {m.module_number}: {m.title}</option>)}
          </select>
          <select value={chapterId} onChange={(e) => setChapterId(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200">
            {filteredChapters.map((c) => <option key={c.id} value={c.id}>Ch {c.chapter_number}: {c.title}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <input type="text" value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Revision Summary (1-2 lines)" className="md:col-span-2 px-3 py-2 rounded-xl border border-slate-200" />
          <div className="flex flex-wrap items-center gap-2">
            {PLAN_OPTIONS.map((p) => (
              <label key={p.id} className="flex items-center gap-1 bg-slate-50 px-2 py-1.5 rounded-lg border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowedPlans.includes(p.id)}
                  onChange={() =>
                    setAllowedPlans((prev) =>
                      prev.includes(p.id) ? prev.filter((x) => x !== p.id) : [...prev, p.id]
                    )
                  }
                />
                <span className="text-[11px] font-semibold">{p.label}</span>
              </label>
            ))}
          </div>
        </div>

        {previewMode ? (
          <div className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-200">
            <h2 className="text-lg font-bold text-slate-900">{title || 'Untitled Revision Note'}</h2>
            {summary && <p className="text-xs text-slate-600">{summary}</p>}
            {sections.map((s, idx) => (
              <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  {s.heading}
                </h3>
                {s.subheading && <p className="text-xs text-slate-500">{s.subheading}</p>}
                <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                  {s.content.map((c, ci) => <li key={ci}>{c}</li>)}
                </ul>
                {s.imageUrl && <img src={s.imageUrl} alt={s.heading} className="max-h-56 rounded-lg border border-slate-200" />}
                {s.keyTakeaway && (
                  <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
                    <strong>Highlight:</strong> {s.keyTakeaway}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {sections.map((s, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-500 uppercase">Section {idx + 1}</span>
                  <button type="button" onClick={() => removeSection(idx)} className="text-red-600 hover:bg-red-50 p-1 rounded cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input type="text" value={s.heading} onChange={(e) => updateSection(idx, { heading: e.target.value })} placeholder="Heading" className="px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold" />
                  <input type="text" value={s.subheading || ''} onChange={(e) => updateSection(idx, { subheading: e.target.value })} placeholder="Subheading (optional)" className="px-3 py-2 rounded-xl border border-slate-200 bg-white" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Key Points / Bullet List (one per line)</label>
                  <textarea
                    rows={4}
                    value={s.content.join('\n')}
                    onChange={(e) => updateSection(idx, { content: e.target.value.split('\n') })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input type="text" value={s.keyTakeaway || ''} onChange={(e) => updateSection(idx, { keyTakeaway: e.target.value })} placeholder="Highlighted Info / Key Takeaway" className="px-3 py-2 rounded-xl border border-slate-200 bg-white" />
                  <input type="text" value={s.imageUrl || ''} onChange={(e) => updateSection(idx, { imageUrl: e.target.value })} placeholder="Image / Diagram URL (optional)" className="px-3 py-2 rounded-xl border border-slate-200 bg-white" />
                </div>
              </div>
            ))}
            <button type="button" onClick={addSection} className="px-4 py-2 rounded-xl border border-dashed border-blue-400 text-blue-700 bg-blue-50/50 hover:bg-blue-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer">
              <Plus className="w-3.5 h-3.5" />
              <span>Add Revision Section</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
