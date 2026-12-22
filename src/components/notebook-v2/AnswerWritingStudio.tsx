import React, { useState, useEffect, useRef } from 'react';
import {
  PenTool,
  Play,
  Pause,
  RotateCcw,
  Upload,
  Camera,
  Save,
  Trash2,
  Plus,
  GitBranch,
  CheckCircle2,
} from 'lucide-react';
import { notebookSystemService } from '../../services/notebookSystemService';

interface AnswerWritingStudioProps {
  subjects: any[];
}

export const AnswerWritingStudio: React.FC<AnswerWritingStudioProps> = ({ subjects }) => {
  const [attempts, setAttempts] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [mode, setMode] = useState<'typing' | 'handwriting'>('typing');
  const [gsPaper, setGsPaper] = useState('GS Paper 1');
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || '');
  const [question, setQuestion] = useState('');
  const [examYear, setExamYear] = useState('2024');
  const [wordLimit, setWordLimit] = useState(150);
  const [contentText, setContentText] = useState('');
  const [modelAnswer, setModelAnswer] = useState('');
  const [personalFeedback, setPersonalFeedback] = useState('');
  const [teacherFeedback, setTeacherFeedback] = useState('');
  const [uploadedFileUrl, setUploadedFileUrl] = useState('');
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [compareId, setCompareId] = useState<string>('');
  const [savingMsg, setSavingMsg] = useState('');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const camInputRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    const list = await notebookSystemService.listAnswers();
    setAttempts(list);
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  const wordCount = contentText.trim() ? contentText.trim().split(/\s+/).length : 0;
  const limitRatio = Math.min(100, Math.round((wordCount / wordLimit) * 100));

  const formatTime = (secs: number) =>
    `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;

  const handleSave = async () => {
    const drawingDataUrl = canvasRef.current ? canvasRef.current.toDataURL('image/png') : '';
    const res = await notebookSystemService.saveAnswer({
      id: selectedId || undefined,
      gsPaper,
      subjectId: subjectId || null,
      question: question || 'UPSC Mains Answer Practice',
      examYear: examYear ? Number(examYear) : null,
      wordLimit,
      timeTakenSecs: seconds,
      contentHtml: contentText,
      drawingDataUrl,
      uploadedFileUrl,
      modelAnswer,
      personalFeedback,
      teacherFeedback,
      revisionStatus: 'saved',
    });
    if (res?.id) setSelectedId(res.id);
    setSavingMsg('Answer attempt saved!');
    setTimeout(() => setSavingMsg(''), 2500);
    await load();
  };

  const handleUploadSheet = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const up = await notebookSystemService.uploadFile(file.name, String(reader.result || ''), file.type);
      setUploadedFileUrl(up.fileUrl);
    };
    reader.readAsDataURL(file);
  };

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    drawingRef.current = true;
    const ctx = canvasRef.current.getContext('2d')!;
    const rect = canvasRef.current.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d')!;
    const rect = canvasRef.current.getBoundingClientRect();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const endDraw = () => {
    drawingRef.current = false;
  };

  const compareAttempt = attempts.find((a) => a.id === compareId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-white">
      {/* Left History List */}
      <div className="lg:col-span-3 bg-[#11253A] border border-[#29425B] rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase text-[#AFC2D4]">Answer History ({attempts.length})</span>
          <button
            type="button"
            onClick={() => {
              setSelectedId('');
              setQuestion('');
              setContentText('');
              setSeconds(0);
              setUploadedFileUrl('');
            }}
            className="p-1.5 rounded-lg bg-[#258FD0] text-white cursor-pointer"
            title="New Answer Sheet"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2 max-h-[540px] overflow-y-auto text-xs">
          {attempts.map((a) => (
            <div
              key={a.id}
              onClick={() => {
                setSelectedId(a.id);
                setGsPaper(a.gs_paper);
                setQuestion(a.question);
                setWordLimit(a.word_limit);
                setContentText(a.content_html || '');
                setModelAnswer(a.model_answer || '');
                setPersonalFeedback(a.personal_feedback || '');
                setTeacherFeedback(a.teacher_feedback || '');
                setUploadedFileUrl(a.uploaded_file_url || '');
                setSeconds(a.time_taken_secs || 0);
              }}
              className={`p-3 rounded-xl border cursor-pointer ${
                selectedId === a.id ? 'bg-[#17314A] border-[#55B9F0]' : 'bg-[#0B1728] border-[#29425B]'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] text-[#55B9F0] font-bold">
                <span>{a.gs_paper} · {a.word_limit}w</span>
                <button
                  type="button"
                  onClick={async (e) => {
                    e.stopPropagation();
                    await notebookSystemService.deleteAnswer(a.id);
                    await load();
                  }}
                  className="text-rose-400 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
              <p className="font-semibold text-white line-clamp-2 mt-1">{a.question}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Main Ruled Sheet Workspace */}
      <div className="lg:col-span-9 space-y-4">
        <div className="bg-[#11253A] border border-[#29425B] rounded-2xl p-4 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PenTool className="w-4 h-4 text-[#55B9F0]" />
              <span className="text-sm font-bold">UPSC Mains Answer Writing Studio</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 bg-[#0B1728] border border-[#29425B] rounded-xl px-3 py-1.5 font-mono">
                <span>{formatTime(seconds)}</span>
                <button type="button" onClick={() => setRunning((r) => !r)} className="text-[#55B9F0] cursor-pointer">
                  {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <button type="button" onClick={() => { setRunning(false); setSeconds(0); }} className="text-[#AFC2D4] cursor-pointer">
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              <button type="button" onClick={() => setMode('typing')} className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer ${mode === 'typing' ? 'bg-[#258FD0]' : 'bg-[#17314A]'}`}>Typing</button>
              <button type="button" onClick={() => setMode('handwriting')} className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer ${mode === 'handwriting' ? 'bg-[#258FD0]' : 'bg-[#17314A]'}`}>Handwriting / Stylus</button>

              <input ref={fileInputRef} type="file" accept="image/*,.pdf" className="hidden" onChange={handleUploadSheet} />
              <button type="button" onClick={() => fileInputRef.current?.click()} className="px-3 py-1.5 rounded-xl bg-[#17314A] border border-[#29425B] flex items-center gap-1 cursor-pointer"><Upload className="w-3.5 h-3.5" /> Sheet</button>

              <input ref={camInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleUploadSheet} />
              <button type="button" onClick={() => camInputRef.current?.click()} className="px-3 py-1.5 rounded-xl bg-[#17314A] border border-[#29425B] flex items-center gap-1 cursor-pointer"><Camera className="w-3.5 h-3.5" /> Camera</button>

              <button type="button" onClick={handleSave} className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1 cursor-pointer">
                <Save className="w-3.5 h-3.5" /> Save Attempt
              </button>
            </div>
          </div>

          {savingMsg && <div className="text-emerald-400 font-semibold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> {savingMsg}</div>}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <select value={gsPaper} onChange={(e) => setGsPaper(e.target.value)} className="px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]">
              <option>GS Paper 1</option>
              <option>GS Paper 2</option>
              <option>GS Paper 3</option>
              <option>GS Paper 4</option>
              <option>Essay</option>
              <option>Optional</option>
            </select>
            <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]">
              <option value="">Select Subject</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <input type="number" value={examYear} onChange={(e) => setExamYear(e.target.value)} placeholder="Year" className="px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]" />
            <select value={wordLimit} onChange={(e) => setWordLimit(Number(e.target.value))} className="px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]">
              <option value={150}>150 Words (10 Marks)</option>
              <option value={250}>250 Words (15 Marks)</option>
            </select>
          </div>

          <textarea
            rows={2}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Paste or type the UPSC Mains question..."
            className="w-full px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B] text-white font-semibold"
          />

          {/* Word Limit Indicator */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 rounded-full bg-[#0B1728] overflow-hidden">
              <div
                className={`h-full transition-all ${wordCount > wordLimit ? 'bg-rose-500' : 'bg-[#55B9F0]'}`}
                style={{ width: `${limitRatio}%` }}
              />
            </div>
            <span className={`font-mono font-bold ${wordCount > wordLimit ? 'text-rose-400' : 'text-[#55B9F0]'}`}>
              {wordCount} / {wordLimit} words
            </span>
            <button
              type="button"
              onClick={() => setContentText((c) => `${c}\n[FLOWCHART: Cause -> Trigger -> Impact -> Way Forward]\n`)}
              className="px-2.5 py-1 rounded-lg bg-[#17314A] border border-[#29425B] flex items-center gap-1 cursor-pointer"
            >
              <GitBranch className="w-3 h-3" /> + Flowchart
            </button>
          </div>
        </div>

        {/* Ruled Answer Sheet */}
        {mode === 'typing' ? (
          <textarea
            rows={14}
            value={contentText}
            onChange={(e) => setContentText(e.target.value)}
            placeholder="Write your structured UPSC Mains answer (Introduction -> Body Dimensions -> Way Forward -> Conclusion)..."
            className="w-full rounded-2xl border border-[#29425B] bg-white text-slate-900 p-6 text-sm leading-8 font-serif shadow-inner outline-none"
            style={{
              backgroundImage: 'repeating-linear-gradient(transparent, transparent 31px, #E2E8F0 31px, #E2E8F0 32px)',
            }}
          />
        ) : (
          <div className="bg-white rounded-2xl border border-[#29425B] p-2 overflow-hidden">
            <canvas
              ref={canvasRef}
              width={820}
              height={420}
              onPointerDown={startDraw}
              onPointerMove={moveDraw}
              onPointerUp={endDraw}
              className="w-full h-[420px] bg-white cursor-crosshair touch-none"
              style={{
                backgroundImage: 'repeating-linear-gradient(transparent, transparent 31px, #E2E8F0 31px, #E2E8F0 32px)',
              }}
            />
          </div>
        )}

        {uploadedFileUrl && (
          <div className="bg-[#11253A] border border-[#29425B] rounded-2xl p-3 text-xs flex items-center justify-between">
            <span>Uploaded Answer Sheet Attached</span>
            <a href={uploadedFileUrl} target="_blank" rel="noreferrer" className="text-[#55B9F0] font-bold underline">View Sheet</a>
          </div>
        )}

        {/* Model Answer, Feedback & Attempt Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <textarea rows={3} value={modelAnswer} onChange={(e) => setModelAnswer(e.target.value)} placeholder="Model Answer / Key Points" className="p-3 rounded-2xl bg-[#11253A] border border-[#29425B] text-white" />
          <textarea rows={3} value={personalFeedback} onChange={(e) => setPersonalFeedback(e.target.value)} placeholder="Personal Self-Evaluation Feedback" className="p-3 rounded-2xl bg-[#11253A] border border-[#29425B] text-white" />
          <textarea rows={3} value={teacherFeedback} onChange={(e) => setTeacherFeedback(e.target.value)} placeholder="Mentor / Teacher Feedback (AI Eval Ready)" className="p-3 rounded-2xl bg-[#11253A] border border-[#29425B] text-white" />
        </div>

        {attempts.length > 1 && (
          <div className="bg-[#11253A] border border-[#29425B] rounded-2xl p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#55B9F0]">Compare With Previous Attempt</span>
              <select value={compareId} onChange={(e) => setCompareId(e.target.value)} className="px-3 py-1.5 rounded-xl bg-[#0B1728] border border-[#29425B]">
                <option value="">Select attempt to compare</option>
                {attempts.filter((a) => a.id !== selectedId).map((a) => (
                  <option key={a.id} value={a.id}>{a.question.slice(0, 50)} ({formatTime(a.time_taken_secs || 0)})</option>
                ))}
              </select>
            </div>
            {compareAttempt && (
              <div className="p-3 rounded-xl bg-[#0B1728] border border-[#29425B] text-[#AFC2D4] whitespace-pre-wrap">
                {compareAttempt.content_html}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
