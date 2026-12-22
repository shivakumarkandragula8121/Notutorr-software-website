import React, { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle2, ClipboardList, HelpCircle, CheckSquare } from 'lucide-react';
import { notebookSystemService } from '../../services/notebookSystemService';

interface Props {
  subjects: any[];
}

export const TestPapersView: React.FC<Props> = ({ subjects }) => {
  const [papers, setPapers] = useState<any[]>([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [form, setForm] = useState({
    title: '',
    institute: 'Self / Custom',
    testType: 'Prelims',
    subjectId: subjects[0]?.id || '',
    score: '',
    maxScore: '200',
    attemptStatus: 'attempted',
    mistakes: '',
    comments: '',
  });

  const load = () => notebookSystemService.listTestPapers().then(setPapers).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await notebookSystemService.saveTestPaper({
      ...form,
      score: form.score ? Number(form.score) : undefined,
      maxScore: form.maxScore ? Number(form.maxScore) : undefined,
    });
    setForm({ ...form, title: '', score: '', mistakes: '', comments: '' });
    load();
  };

  const filtered = filterStatus ? papers.filter((p) => p.attempt_status === filterStatus) : papers;

  return (
    <div className="space-y-4 text-white text-xs">
      <div className="bg-[#11253A] border border-[#29425B] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ClipboardList className="w-4 h-4 text-[#55B9F0]" />
          <h2 className="text-sm font-bold">Test Paper Library ({papers.length})</h2>
        </div>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-1.5 rounded-xl bg-[#0B1728] border border-[#29425B]">
          <option value="">All Statuses</option>
          <option value="attempted">Attempted</option>
          <option value="unattempted">Unattempted</option>
        </select>
      </div>

      <form onSubmit={handleSave} className="bg-[#11253A] border border-[#29425B] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-2.5">
        <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Test Paper Title" className="px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]" />
        <input type="text" value={form.institute} onChange={(e) => setForm({ ...form, institute: e.target.value })} placeholder="Institute Name" className="px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]" />
        <select value={form.testType} onChange={(e) => setForm({ ...form, testType: e.target.value })} className="px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]">
          <option>Prelims</option><option>Mains</option><option>Sectional</option>
        </select>
        <div className="flex gap-2">
          <input type="number" value={form.score} onChange={(e) => setForm({ ...form, score: e.target.value })} placeholder="Score" className="w-20 px-2 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]" />
          <button type="submit" className="flex-1 px-3 py-2 rounded-xl bg-[#258FD0] text-white font-bold flex items-center justify-center gap-1 cursor-pointer"><Plus className="w-3.5 h-3.5" /> Add</button>
        </div>
        <input type="text" value={form.mistakes} onChange={(e) => setForm({ ...form, mistakes: e.target.value })} placeholder="Personal mistakes / silly errors" className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]" />
        <input type="text" value={form.comments} onChange={(e) => setForm({ ...form, comments: e.target.value })} placeholder="Revision comments" className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]" />
      </form>

      <div className="space-y-2">
        {filtered.map((p) => (
          <div key={p.id} className="bg-[#17314A] border border-[#29425B] rounded-2xl p-4 flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-[#11253A] text-[#55B9F0] font-bold">{p.test_type}</span>
                <span className="font-bold text-white text-sm">{p.title}</span>
                <span className="text-[#AFC2D4]">· {p.institute}</span>
              </div>
              {(p.mistakes || p.comments) && <p className="text-[#AFC2D4] mt-1">{p.mistakes} {p.comments}</p>}
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {p.score !== null && <span className="font-mono font-bold text-emerald-400">{p.score}/{p.max_score || 200}</span>}
              <button type="button" onClick={async () => { await notebookSystemService.deleteTestPaper(p.id); load(); }} className="p-1.5 text-rose-400 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const PyqLibraryView: React.FC<Props> = ({ subjects }) => {
  const [pyqs, setPyqs] = useState<any[]>([]);
  const [stageFilter, setStageFilter] = useState('');
  const [form, setForm] = useState({
    stage: 'prelims',
    year: 2024,
    paper: 'GS Paper 1',
    subjectId: subjects[0]?.id || '',
    statement: '',
    explanation: '',
    modelAnswer: '',
    difficulty: 'Moderate',
  });

  const load = () => notebookSystemService.listPyqs().then(setPyqs).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.statement.trim()) return;
    await notebookSystemService.savePyq(form);
    setForm({ ...form, statement: '', explanation: '', modelAnswer: '' });
    load();
  };

  const filtered = stageFilter ? pyqs.filter((q) => q.stage === stageFilter) : pyqs;

  return (
    <div className="space-y-4 text-white text-xs">
      <div className="bg-[#11253A] border border-[#29425B] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-[#55B9F0]" />
          <h2 className="text-sm font-bold">Personal PYQ Library ({pyqs.length})</h2>
        </div>
        <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} className="px-3 py-1.5 rounded-xl bg-[#0B1728] border border-[#29425B]">
          <option value="">All Stages</option>
          <option value="prelims">Prelims PYQs</option>
          <option value="mains">Mains PYQs</option>
        </select>
      </div>

      <form onSubmit={handleSave} className="bg-[#11253A] border border-[#29425B] rounded-2xl p-4 space-y-2.5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })} className="px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]">
            <option value="prelims">Prelims</option><option value="mains">Mains</option>
          </select>
          <input type="number" value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]" />
          <input type="text" value={form.paper} onChange={(e) => setForm({ ...form, paper: e.target.value })} className="px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]" />
          <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} className="px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]">
            <option>Foundational</option><option>Moderate</option><option>High-Yield</option>
          </select>
        </div>
        <textarea rows={2} required value={form.statement} onChange={(e) => setForm({ ...form, statement: e.target.value })} placeholder="Personal PYQ statement..." className="w-full px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]" />
        <div className="flex gap-2">
          <input type="text" value={form.explanation} onChange={(e) => setForm({ ...form, explanation: e.target.value })} placeholder="Personal explanation / model answer" className="flex-1 px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]" />
          <button type="submit" className="px-4 py-2 rounded-xl bg-[#258FD0] text-white font-bold flex items-center gap-1 cursor-pointer"><Plus className="w-3.5 h-3.5" /> Save PYQ</button>
        </div>
      </form>

      <div className="space-y-2">
        {filtered.map((q) => (
          <div key={q.id} className="bg-[#17314A] border border-[#29425B] rounded-2xl p-4 flex items-start justify-between gap-3">
            <div>
              <span className="px-2 py-0.5 rounded bg-[#11253A] text-[#55B9F0] font-bold uppercase mr-2">{q.stage} · {q.year}</span>
              <span className="text-[#AFC2D4]">{q.paper}</span>
              <p className="font-semibold text-white mt-1.5">{q.statement}</p>
              {q.explanation && <p className="text-[#AFC2D4] mt-1">{q.explanation}</p>}
            </div>
            <button type="button" onClick={async () => { await notebookSystemService.deletePyq(q.id); load(); }} className="p-1.5 text-rose-400 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const McqCollectionView: React.FC<Props> = ({ subjects }) => {
  const [sets, setSets] = useState<any[]>([]);
  const [newSetTitle, setNewSetTitle] = useState('');
  const [activeSetId, setActiveSetId] = useState('');
  const [qForm, setQForm] = useState({ statement: '', options: ['', '', '', ''], correctOption: 0, explanation: '' });
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const load = async () => {
    const list = await notebookSystemService.listMcqSets();
    setSets(list);
    if (!activeSetId && list[0]?.id) setActiveSetId(list[0].id);
  };
  useEffect(() => { load(); }, []);

  const activeSet = sets.find((s) => s.id === activeSetId);

  const handleCreateSet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSetTitle.trim()) return;
    const res = await notebookSystemService.saveMcqSet({ title: newSetTitle.trim(), subjectId: subjects[0]?.id || null });
    setNewSetTitle('');
    await load();
    if (res?.id) setActiveSetId(res.id);
  };

  const handleAddQ = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSetId || !qForm.statement.trim()) return;
    await notebookSystemService.saveMcqQuestion({ ...qForm, setId: activeSetId });
    setQForm({ statement: '', options: ['', '', '', ''], correctOption: 0, explanation: '' });
    load();
  };

  const handleAttemptSubmit = async () => {
    if (!activeSet) return;
    let score = 0;
    for (const q of activeSet.questions || []) {
      if (answers[q.id] === q.correct_option) score += 2;
    }
    setSubmitted(true);
    await notebookSystemService.recordMcqAttempt(activeSet.id, score);
    load();
  };

  return (
    <div className="space-y-4 text-white text-xs">
      <div className="bg-[#11253A] border border-[#29425B] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CheckSquare className="w-4 h-4 text-[#55B9F0]" />
          <h2 className="text-sm font-bold">Personal MCQ Collection ({sets.length} Sets)</h2>
        </div>
        <form onSubmit={handleCreateSet} className="flex gap-2">
          <input type="text" value={newSetTitle} onChange={(e) => setNewSetTitle(e.target.value)} placeholder="New MCQ Set Title" className="px-3 py-1.5 rounded-xl bg-[#0B1728] border border-[#29425B]" />
          <button type="submit" className="px-3 py-1.5 rounded-xl bg-[#258FD0] font-bold cursor-pointer">+ Create Set</button>
        </form>
      </div>

      {sets.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {sets.map((s) => (
            <button key={s.id} type="button" onClick={() => { setActiveSetId(s.id); setSubmitted(false); setAnswers({}); }} className={`px-3 py-1.5 rounded-xl border font-bold cursor-pointer ${activeSetId === s.id ? 'bg-[#258FD0] border-[#55B9F0]' : 'bg-[#17314A] border-[#29425B]'}`}>
              {s.title} ({(s.questions || []).length} Qs)
            </button>
          ))}
        </div>
      )}

      {activeSet && (
        <div className="space-y-4">
          <form onSubmit={handleAddQ} className="bg-[#11253A] border border-[#29425B] rounded-2xl p-4 space-y-2.5">
            <div className="font-bold text-[#55B9F0]">Add Question to &ldquo;{activeSet.title}&rdquo;</div>
            <input type="text" required value={qForm.statement} onChange={(e) => setQForm({ ...qForm, statement: e.target.value })} placeholder="MCQ Question Statement" className="w-full px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {qForm.options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input type="radio" checked={qForm.correctOption === idx} onChange={() => setQForm({ ...qForm, correctOption: idx })} />
                  <input type="text" required value={opt} onChange={(e) => { const n = [...qForm.options]; n[idx] = e.target.value; setQForm({ ...qForm, options: n }); }} placeholder={`Option ${idx + 1}`} className="flex-1 px-3 py-1.5 rounded-xl bg-[#0B1728] border border-[#29425B]" />
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input type="text" value={qForm.explanation} onChange={(e) => setQForm({ ...qForm, explanation: e.target.value })} placeholder="Explanation" className="flex-1 px-3 py-1.5 rounded-xl bg-[#0B1728] border border-[#29425B]" />
              <button type="submit" className="px-4 py-1.5 rounded-xl bg-[#258FD0] font-bold cursor-pointer">Add MCQ</button>
            </div>
          </form>

          {(activeSet.questions || []).map((q: any, idx: number) => (
            <div key={q.id} className="bg-[#17314A] border border-[#29425B] rounded-2xl p-4 space-y-2">
              <div className="font-bold text-white">{idx + 1}. {q.statement}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(q.options_json || []).map((opt: string, oi: number) => {
                  const selected = answers[q.id] === oi;
                  const isCorrect = q.correct_option === oi;
                  return (
                    <button
                      key={oi}
                      type="button"
                      onClick={() => !submitted && setAnswers({ ...answers, [q.id]: oi })}
                      className={`px-3 py-2 rounded-xl border text-left cursor-pointer ${
                        submitted
                          ? isCorrect
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                            : selected
                            ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                            : 'bg-[#0B1728] border-[#29425B]'
                          : selected
                          ? 'bg-[#258FD0] border-[#55B9F0]'
                          : 'bg-[#0B1728] border-[#29425B]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {submitted && q.explanation && <p className="text-[#AFC2D4] pt-1">{q.explanation}</p>}
            </div>
          ))}

          {(activeSet.questions || []).length > 0 && !submitted && (
            <button type="button" onClick={handleAttemptSubmit} className="px-5 py-2.5 rounded-xl bg-emerald-600 font-bold flex items-center gap-1.5 cursor-pointer">
              <CheckCircle2 className="w-4 h-4" /> Submit & Track Score
            </button>
          )}
        </div>
      )}
    </div>
  );
};
