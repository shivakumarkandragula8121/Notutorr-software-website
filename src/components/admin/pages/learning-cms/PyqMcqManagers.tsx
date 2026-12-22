import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  Copy,
  Upload,
  Download,
  Search,
  CheckCircle2,
  AlertCircle,
  Save,
} from 'lucide-react';
import { learningSpaceCmsService } from '../../../../services/learningSpaceCmsService';

interface QuestionManagersProps {
  mode: 'pyqs' | 'mcqs';
  subjects: any[];
  modules: any[];
  chapters: any[];
  onNotify: (msg: string) => void;
}

export const PyqMcqManagers: React.FC<QuestionManagersProps> = ({
  mode,
  subjects,
  modules,
  chapters,
  onNotify,
}) => {
  const [items, setItems] = useState<any[]>([]);
  const [stageFilter, setStageFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [showEditor, setShowEditor] = useState<boolean>(false);

  // Bulk CSV Import state (for MCQs)
  const csvInputRef = useRef<HTMLInputElement>(null);
  const [csvPreviewRows, setCsvPreviewRows] = useState<any[]>([]);
  const [csvErrors, setCsvErrors] = useState<string[]>([]);

  // Form state
  const [form, setForm] = useState<any>({
    id: '',
    subjectId: subjects[0]?.id || '',
    moduleId: '',
    chapterId: '',
    paper: 'GS Paper 1',
    examYear: 2024,
    examStage: 'prelims',
    questionType: 'objective',
    statement: '',
    options: ['Option A', 'Option B', 'Option C', 'Option D'],
    correctOption: 0,
    explanation: '',
    optionExplanations: ['', '', '', ''],
    modelAnswer: '',
    marks: 2,
    wordLimit: 150,
    difficulty: 'Moderate',
    tagsText: '',
    status: 'draft',
  });

  const filteredModules = modules.filter((m) => m.subject_id === form.subjectId);
  const filteredChapters = chapters.filter((c) => c.module_id === form.moduleId);

  useEffect(() => {
    if (!form.subjectId && subjects[0]?.id) setForm((f: any) => ({ ...f, subjectId: subjects[0].id }));
  }, [subjects, form.subjectId]);

  useEffect(() => {
    if (!form.moduleId && filteredModules[0]?.id) setForm((f: any) => ({ ...f, moduleId: filteredModules[0].id }));
  }, [form.subjectId, filteredModules, form.moduleId]);

  useEffect(() => {
    if (!form.chapterId && filteredChapters[0]?.id) setForm((f: any) => ({ ...f, chapterId: filteredChapters[0].id }));
  }, [form.moduleId, filteredChapters, form.chapterId]);

  const load = async () => {
    const params: Record<string, string> = {};
    if (stageFilter) params.examStage = stageFilter;
    if (statusFilter) params.status = statusFilter;
    if (search.trim()) params.search = search.trim();
    const list =
      mode === 'pyqs'
        ? await learningSpaceCmsService.listPyqs(params)
        : await learningSpaceCmsService.listMcqs(params);
    setItems(list);
  };

  useEffect(() => {
    load();
  }, [mode, stageFilter, statusFilter, search]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.statement.trim() || !form.subjectId || !form.moduleId || !form.chapterId) {
      alert('Please fill Statement and select Subject, Module, Chapter.');
      return;
    }
    const tags = String(form.tagsText || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (mode === 'pyqs') {
      await learningSpaceCmsService.savePyq({ ...form, tags });
      onNotify('PYQ saved!');
    } else {
      await learningSpaceCmsService.saveMcq({ ...form, tags });
      onNotify('MCQ saved!');
    }
    setShowEditor(false);
    setForm((f: any) => ({ ...f, id: '', statement: '', explanation: '', modelAnswer: '' }));
    await load();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this question?')) return;
    if (mode === 'pyqs') await learningSpaceCmsService.deletePyq(id);
    else await learningSpaceCmsService.deleteMcq(id);
    onNotify('Question deleted');
    await load();
  };

  const handleDuplicate = (item: any) => {
    setForm({
      id: '',
      subjectId: item.subject_id,
      moduleId: item.module_id,
      chapterId: item.chapter_id,
      paper: item.paper || 'GS Paper 1',
      examYear: item.exam_year || 2024,
      examStage: item.exam_stage || 'prelims',
      questionType: item.question_type || 'objective',
      statement: `${item.statement} (Copy)`,
      options: Array.isArray(item.options_json) ? item.options_json : ['A', 'B', 'C', 'D'],
      correctOption: Number(item.correct_option || 0),
      explanation: item.explanation || '',
      optionExplanations: Array.isArray(item.option_explanations_json) ? item.option_explanations_json : ['', '', '', ''],
      modelAnswer: item.model_answer || '',
      marks: Number(item.marks || 2),
      wordLimit: Number(item.word_limit || 150),
      difficulty: item.difficulty || 'Moderate',
      tagsText: Array.isArray(item.tags_json) ? item.tags_json.join(', ') : '',
      status: 'draft',
    });
    setShowEditor(true);
  };

  const handleEdit = (item: any) => {
    setForm({
      id: item.id,
      subjectId: item.subject_id,
      moduleId: item.module_id,
      chapterId: item.chapter_id,
      paper: item.paper || 'GS Paper 1',
      examYear: item.exam_year || 2024,
      examStage: item.exam_stage || 'prelims',
      questionType: item.question_type || 'objective',
      statement: item.statement,
      options: Array.isArray(item.options_json) ? item.options_json : ['A', 'B', 'C', 'D'],
      correctOption: Number(item.correct_option || 0),
      explanation: item.explanation || '',
      optionExplanations: Array.isArray(item.option_explanations_json) ? item.option_explanations_json : ['', '', '', ''],
      modelAnswer: item.model_answer || '',
      marks: Number(item.marks || 2),
      wordLimit: Number(item.word_limit || 150),
      difficulty: item.difficulty || 'Moderate',
      tagsText: Array.isArray(item.tags_json) ? item.tags_json.join(', ') : '',
      status: item.status || 'draft',
    });
    setShowEditor(true);
  };

  // CSV Template Download & Upload (MCQ Bulk Import)
  const downloadCsvTemplate = () => {
    const csv =
      'statement,optionA,optionB,optionC,optionD,correctIndex(0-3),explanation,examStage(prelims|mains),difficulty,tags\n' +
      '"Which Harappan site is known for its tidal dockyard?","Harappa","Mohenjo-Daro","Lothal","Dholavira",2,"Lothal in Gujarat had the earliest tidal dockyard.","prelims","Moderate","IVC,Architecture"\n';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'notutorr_mcq_import_template.csv';
    a.click();
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) {
        setCsvErrors(['CSV must contain a header row and at least one question row.']);
        return;
      }
      const parsed: any[] = [];
      const errs: string[] = [];
      for (let i = 1; i < lines.length; i++) {
        // Simple CSV line splitter respecting quotes
        const cols = lines[i].match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g)?.map((c) => c.replace(/^"|"$/g, '').trim()) || [];
        if (cols.length < 6) {
          errs.push(`Row ${i + 1}: Expected at least 6 columns (statement, 4 options, correctIndex).`);
          continue;
        }
        const correctIdx = Number(cols[5]);
        if (Number.isNaN(correctIdx) || correctIdx < 0 || correctIdx > 3) {
          errs.push(`Row ${i + 1}: correctIndex must be 0, 1, 2, or 3.`);
          continue;
        }
        parsed.push({
          subjectId: form.subjectId,
          moduleId: form.moduleId,
          chapterId: form.chapterId,
          statement: cols[0],
          options: [cols[1], cols[2], cols[3], cols[4]],
          correctOption: correctIdx,
          explanation: cols[6] || '',
          examStage: cols[7] === 'mains' ? 'mains' : 'prelims',
          difficulty: cols[8] || 'Moderate',
          tags: cols[9] ? cols[9].split('|').map((t) => t.trim()) : [],
          status: 'draft',
        });
      }
      setCsvPreviewRows(parsed);
      setCsvErrors(errs);
    };
    reader.readAsText(file);
  };

  const handleConfirmBulkImport = async () => {
    if (csvPreviewRows.length === 0) return;
    const res = await learningSpaceCmsService.bulkImportMcqs(csvPreviewRows);
    onNotify(`Imported ${res.inserted} MCQs as drafts!`);
    setCsvPreviewRows([]);
    setCsvErrors([]);
    await load();
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${mode.toUpperCase()}...`}
              className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 w-56"
            />
          </div>
          <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50">
            <option value="">All Stages (Prelims & Mains)</option>
            <option value="prelims">Prelims Only</option>
            <option value="mains">Mains Only</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50">
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'mcqs' && (
            <>
              <button type="button" onClick={downloadCsvTemplate} className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                <Download className="w-3.5 h-3.5" />
                <span>CSV Template</span>
              </button>
              <input ref={csvInputRef} type="file" accept=".csv" className="hidden" onChange={handleCsvUpload} />
              <button type="button" onClick={() => csvInputRef.current?.click()} className="px-3 py-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Bulk Import CSV</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setShowEditor((s) => !s)}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showEditor ? 'Close Editor' : `Add ${mode === 'pyqs' ? 'PYQ' : 'MCQ'}`}</span>
          </button>
        </div>
      </div>

      {/* CSV Bulk Import Preview */}
      {(csvPreviewRows.length > 0 || csvErrors.length > 0) && (
        <div className="bg-white border border-blue-200 rounded-2xl p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-900">
              CSV Import Preview ({csvPreviewRows.length} valid rows)
            </span>
            <div className="flex gap-2">
              <button type="button" onClick={() => { setCsvPreviewRows([]); setCsvErrors([]); }} className="px-3 py-1 rounded-lg border border-slate-200 cursor-pointer">Cancel</button>
              <button type="button" onClick={handleConfirmBulkImport} className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">Import All</button>
            </div>
          </div>
          {csvErrors.map((err, i) => (
            <div key={i} className="flex items-center gap-1.5 text-red-600 font-medium">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{err}</span>
            </div>
          ))}
          <div className="max-h-40 overflow-y-auto space-y-1">
            {csvPreviewRows.map((r, i) => (
              <div key={i} className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span className="truncate font-medium">{r.statement}</span>
                <span className="text-[10px] font-bold text-emerald-700 shrink-0 ml-2">Valid · {r.examStage}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Question Editor Form */}
      {showEditor && (
        <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 text-xs">
          <h3 className="text-sm font-bold text-slate-900">
            {form.id ? `Edit ${mode.toUpperCase()}` : `Create ${mode.toUpperCase()}`}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value, moduleId: '', chapterId: '' })} className="px-3 py-2 rounded-xl border border-slate-200">
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select value={form.moduleId} onChange={(e) => setForm({ ...form, moduleId: e.target.value, chapterId: '' })} className="px-3 py-2 rounded-xl border border-slate-200">
              {filteredModules.map((m) => <option key={m.id} value={m.id}>Mod {m.module_number}: {m.title}</option>)}
            </select>
            <select value={form.chapterId} onChange={(e) => setForm({ ...form, chapterId: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200">
              {filteredChapters.map((c) => <option key={c.id} value={c.id}>Ch {c.chapter_number}: {c.title}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <select value={form.examStage} onChange={(e) => setForm({ ...form, examStage: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200">
              <option value="prelims">Prelims</option>
              <option value="mains">Mains</option>
            </select>
            {mode === 'pyqs' && (
              <>
                <select value={form.questionType} onChange={(e) => setForm({ ...form, questionType: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200">
                  <option value="objective">Objective</option>
                  <option value="descriptive">Descriptive</option>
                </select>
                <input type="number" value={form.examYear} onChange={(e) => setForm({ ...form, examYear: Number(e.target.value) })} placeholder="Year" className="px-3 py-2 rounded-xl border border-slate-200" />
                <input type="text" value={form.paper} onChange={(e) => setForm({ ...form, paper: e.target.value })} placeholder="Paper" className="px-3 py-2 rounded-xl border border-slate-200" />
              </>
            )}
            <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200">
              <option value="Foundational">Foundational</option>
              <option value="Moderate">Moderate</option>
              <option value="High-Yield">High-Yield</option>
            </select>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 font-bold">
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Question Statement</label>
            <textarea rows={3} required value={form.statement} onChange={(e) => setForm({ ...form, statement: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>

          {(form.examStage === 'prelims' || form.questionType === 'objective') && (
            <div className="space-y-2">
              <label className="font-semibold text-slate-700 block">Answer Options & Correct Answer</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(form.options || []).map((opt: string, idx: number) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="correctOpt"
                      checked={form.correctOption === idx}
                      onChange={() => setForm({ ...form, correctOption: idx })}
                    />
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const next = [...form.options];
                        next[idx] = e.target.value;
                        setForm({ ...form, options: next });
                      }}
                      placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="font-semibold text-slate-700 block mb-1">
              {form.examStage === 'mains' ? 'Question Demand & Explanation' : 'Detailed Explanation'}
            </label>
            <textarea rows={2} value={form.explanation} onChange={(e) => setForm({ ...form, explanation: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>

          {mode === 'pyqs' && form.examStage === 'mains' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <textarea rows={2} value={form.modelAnswer} onChange={(e) => setForm({ ...form, modelAnswer: e.target.value })} placeholder="Model Answer Framework" className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200" />
              <div className="space-y-2">
                <input type="number" value={form.marks} onChange={(e) => setForm({ ...form, marks: Number(e.target.value) })} placeholder="Marks" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                <input type="number" value={form.wordLimit} onChange={(e) => setForm({ ...form, wordLimit: Number(e.target.value) })} placeholder="Word Limit" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <input type="text" value={form.tagsText} onChange={(e) => setForm({ ...form, tagsText: e.target.value })} placeholder="Tags (comma separated)" className="flex-1 px-3 py-2 rounded-xl border border-slate-200" />
            <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-1.5 cursor-pointer">
              <Save className="w-3.5 h-3.5" />
              <span>Save {mode === 'pyqs' ? 'PYQ' : 'MCQ'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Questions List */}
      <div className="space-y-2.5">
        {items.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-xs text-slate-500">
            No {mode.toUpperCase()} found matching the current filters.
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${item.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                    {item.status}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold uppercase">
                    {item.exam_stage}
                  </span>
                  {item.exam_year && <span className="font-mono text-[11px] font-bold text-slate-500">{item.exam_year}</span>}
                  <span className="text-[11px] text-slate-400">{item.difficulty}</span>
                </div>
                <p className="font-semibold text-slate-900 line-clamp-2">{item.statement}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button type="button" onClick={() => handleEdit(item)} className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer" title="Edit"><Edit2 className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => handleDuplicate(item)} className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer" title="Duplicate"><Copy className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => handleDelete(item.id)} className="p-2 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 cursor-pointer" title="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
