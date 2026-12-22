import React, { useState, useEffect, useRef } from 'react';
import {
  Globe,
  Newspaper,
  Plus,
  Trash2,
  ExternalLink,
  ShieldCheck,
  Upload,
  Image as ImageIcon,
  GitBranch,
  StickyNote,
  Brush,
  Download,
  Pin,
} from 'lucide-react';
import { notebookSystemService } from '../../services/notebookSystemService';

interface Props {
  subjects: any[];
  onRefresh?: () => void;
}

// ============================================================================
// 1. CURRENT AFFAIRS & WEB BOOKMARKS
// ============================================================================

export const BookmarksAndCurrentAffairsView: React.FC<{
  mode: 'current-affairs' | 'bookmarks';
  subjects: any[];
}> = ({ mode, subjects }) => {
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState({
    title: '',
    url: '',
    source: mode === 'current-affairs' ? 'The Hindu / PIB' : 'Web / YouTube',
    subjectId: subjects[0]?.id || '',
    notes: '',
    tagsText: '',
  });

  const load = () => notebookSystemService.listBookmarks(mode).then(setItems).catch(() => {});
  useEffect(() => { load(); }, [mode]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() && !form.url.trim()) return;
    await notebookSystemService.saveBookmark({
      ...form,
      category: mode,
      tags: form.tagsText.split(',').map((t) => t.trim()).filter(Boolean),
    });
    setForm({ ...form, title: '', url: '', notes: '', tagsText: '' });
    load();
  };

  return (
    <div className="space-y-4 text-white text-xs">
      <div className="bg-[#11253A] border border-[#29425B] rounded-2xl p-4 flex items-center gap-2">
        {mode === 'current-affairs' ? <Newspaper className="w-4 h-4 text-[#55B9F0]" /> : <Globe className="w-4 h-4 text-[#55B9F0]" />}
        <h2 className="text-sm font-bold">
          {mode === 'current-affairs' ? 'Personal Current Affairs Collection' : 'Web Bookmarks & Video Links'} ({items.length})
        </h2>
      </div>

      <form onSubmit={handleSave} className="bg-[#11253A] border border-[#29425B] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Article / Video Title" className="px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]" />
        <input type="url" required value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://..." className="px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]" />
        <input type="text" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} placeholder="Source (PIB, YouTube, Editorial)" className="px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]" />
        <select value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })} className="px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]">
          <option value="">All Subjects</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <input type="text" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Personal notes / key takeaway" className="px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]" />
        <button type="submit" className="px-4 py-2 rounded-xl bg-[#258FD0] font-bold flex items-center justify-center gap-1 cursor-pointer"><Plus className="w-3.5 h-3.5" /> Save Link</button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {items.map((item) => (
          <div key={item.id} className="bg-[#17314A] border border-[#29425B] rounded-2xl p-4 flex flex-col justify-between gap-2">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded bg-[#11253A] text-[#55B9F0] font-bold text-[10px]">{item.source}</span>
                <button type="button" onClick={async () => { await notebookSystemService.deleteBookmark(item.id); load(); }} className="text-rose-400 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
              <h3 className="font-bold text-white text-sm mt-1.5">{item.title}</h3>
              {item.notes && <p className="text-[#AFC2D4] mt-1">{item.notes}</p>}
            </div>
            <a href={item.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#55B9F0] font-bold hover:underline pt-1">
              <ExternalLink className="w-3.5 h-3.5" /> Open Resource
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 2. VISUAL LIBRARY & INTERACTIVE MIND MAP EDITOR
// ============================================================================

export const VisualLibraryAndMindMapView: React.FC<Props> = ({ subjects, onRefresh }) => {
  const [visuals, setVisuals] = useState<any[]>([]);
  const [nodes, setNodes] = useState<{ id: string; label: string; x: number; y: number; parentId?: string }[]>([
    { id: 'n1', label: 'UPSC Core Topic', x: 260, y: 120 },
    { id: 'n2', label: 'Constitutional Basis', x: 80, y: 230, parentId: 'n1' },
    { id: 'n3', label: 'Current Affairs Link', x: 420, y: 230, parentId: 'n1' },
  ]);
  const [newNodeLabel, setNewNodeLabel] = useState('');
  const [dragNodeId, setDragNodeId] = useState<string | null>(null);
  const uploadRef = useRef<HTMLInputElement>(null);

  const load = () => notebookSystemService.listDocuments({ docType: 'visual' }).then(setVisuals).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleUploadVisual = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const up = await notebookSystemService.uploadFile(file.name, String(reader.result || ''), file.type);
      await notebookSystemService.saveDocument({
        docType: 'visual',
        subjectId: subjects[0]?.id || null,
        title: file.name,
        fileUrl: up.fileUrl,
        fileName: up.fileName,
        fileMime: up.fileMime,
        fileSizeBytes: up.fileSizeBytes,
      });
      load();
      onRefresh?.();
    };
    reader.readAsDataURL(file);
  };

  const handleSaveMindMap = async () => {
    await notebookSystemService.saveDocument({
      docType: 'visual',
      subjectId: subjects[0]?.id || null,
      title: `Mind Map: ${nodes[0]?.label || 'Topic'}`,
      contentJson: { nodes },
      plainText: nodes.map((n) => n.label).join(' '),
    });
    load();
    onRefresh?.();
  };

  return (
    <div className="space-y-4 text-white text-xs">
      <div className="bg-[#11253A] border border-[#29425B] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-[#55B9F0]" />
          <h2 className="text-sm font-bold">Visual Library & Mind Map Studio ({visuals.length})</h2>
        </div>
        <div className="flex gap-2">
          <input ref={uploadRef} type="file" accept=".png,.jpg,.jpeg,.svg,.webp" className="hidden" onChange={handleUploadVisual} />
          <button type="button" onClick={() => uploadRef.current?.click()} className="px-3.5 py-2 rounded-xl bg-[#258FD0] font-bold flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Upload Map / Diagram
          </button>
        </div>
      </div>

      {/* Interactive Mind Map Board */}
      <div className="bg-[#11253A] border border-[#29425B] rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-[#55B9F0] flex items-center gap-1.5"><GitBranch className="w-4 h-4" /> Interactive Mind Map Board (Drag Nodes)</span>
          <div className="flex gap-2">
            <input type="text" value={newNodeLabel} onChange={(e) => setNewNodeLabel(e.target.value)} placeholder="New node label..." className="px-3 py-1.5 rounded-xl bg-[#0B1728] border border-[#29425B]" />
            <button
              type="button"
              onClick={() => {
                if (!newNodeLabel.trim()) return;
                setNodes((prev) => [...prev, { id: `n-${Date.now()}`, label: newNodeLabel.trim(), x: 180 + prev.length * 25, y: 160, parentId: prev[0]?.id }]);
                setNewNodeLabel('');
              }}
              className="px-3 py-1.5 rounded-xl bg-[#17314A] border border-[#29425B] font-bold cursor-pointer"
            >
              + Node
            </button>
            <button type="button" onClick={handleSaveMindMap} className="px-3 py-1.5 rounded-xl bg-emerald-600 font-bold cursor-pointer">Save Mind Map</button>
          </div>
        </div>

        <div
          className="relative h-72 rounded-xl bg-[#0B1728] border border-[#29425B] overflow-hidden"
          onPointerMove={(e) => {
            if (!dragNodeId) return;
            const rect = e.currentTarget.getBoundingClientRect();
            setNodes((prev) =>
              prev.map((n) => (n.id === dragNodeId ? { ...n, x: e.clientX - rect.left - 60, y: e.clientY - rect.top - 18 } : n))
            );
          }}
          onPointerUp={() => setDragNodeId(null)}
        >
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {nodes.map((n) => {
              const parent = nodes.find((p) => p.id === n.parentId);
              if (!parent) return null;
              return <line key={n.id} x1={parent.x + 65} y1={parent.y + 18} x2={n.x + 65} y2={n.y + 18} stroke="#258FD0" strokeWidth="2" />;
            })}
          </svg>
          {nodes.map((n) => (
            <div
              key={n.id}
              onPointerDown={() => setDragNodeId(n.id)}
              style={{ left: n.x, top: n.y }}
              className="absolute px-3.5 py-2 rounded-xl bg-[#17314A] border border-[#55B9F0] text-white font-bold text-xs cursor-grab select-none shadow-md"
            >
              {n.label}
            </div>
          ))}
        </div>
      </div>

      {/* Uploaded Visuals Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {visuals.map((v) => (
          <div key={v.id} className="bg-[#17314A] border border-[#29425B] rounded-2xl p-3 space-y-2">
            {v.file_url && <img src={v.file_url} alt={v.title} className="w-full h-40 object-cover rounded-xl bg-[#0B1728]" />}
            <div className="flex items-center justify-between">
              <span className="font-bold truncate">{v.title}</span>
              <button type="button" onClick={async () => { await notebookSystemService.deleteDocument(v.id); load(); }} className="text-rose-400 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 3. PERSONAL DOCUMENT VAULT
// ============================================================================

export const DocumentVaultView: React.FC<{ onRefresh?: () => void }> = ({ onRefresh }) => {
  const [docs, setDocs] = useState<any[]>([]);
  const [category, setCategory] = useState('Hall Ticket / Admit Card');
  const uploadRef = useRef<HTMLInputElement>(null);

  const load = () => notebookSystemService.listDocuments({ docType: 'vault' }).then(setDocs).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const up = await notebookSystemService.uploadFile(file.name, String(reader.result || ''), file.type);
      await notebookSystemService.saveDocument({
        docType: 'vault',
        title: file.name,
        fileUrl: up.fileUrl,
        fileName: up.fileName,
        fileMime: up.fileMime,
        fileSizeBytes: up.fileSizeBytes,
        metadata: { vaultCategory: category },
      });
      load();
      onRefresh?.();
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4 text-white text-xs">
      <div className="bg-[#11253A] border border-[#29425B] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <div>
            <h2 className="text-sm font-bold">Personal Document Vault ({docs.length})</h2>
            <p className="text-[11px] text-[#AFC2D4]">Private storage for UPSC application forms, hall tickets, admit cards, certificates & IDs.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]">
            <option>Hall Ticket / Admit Card</option>
            <option>UPSC Application Form</option>
            <option>Examination Notification</option>
            <option>Certificate / Educational Doc</option>
            <option>Identity Document / Fee Receipt</option>
          </select>
          <input ref={uploadRef} type="file" className="hidden" onChange={handleUpload} />
          <button type="button" onClick={() => uploadRef.current?.click()} className="px-4 py-2 rounded-xl bg-[#258FD0] font-bold flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Upload Private Doc
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {docs.map((d) => (
          <div key={d.id} className="bg-[#17314A] border border-[#29425B] rounded-2xl p-4 flex items-center justify-between gap-3">
            <div>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold mr-2">
                {d.metadata?.vaultCategory || 'Private'}
              </span>
              <span className="font-bold text-white">{d.title}</span>
            </div>
            <div className="flex items-center gap-2">
              {d.file_url && <a href={d.file_url} download={d.file_name} className="px-3 py-1.5 rounded-lg bg-[#11253A] text-[#55B9F0] font-bold flex items-center gap-1"><Download className="w-3.5 h-3.5" /> Download</a>}
              <button type="button" onClick={async () => { await notebookSystemService.deleteDocument(d.id); load(); }} className="p-1.5 text-rose-400 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 4. ROUGH NOTEBOOK
// ============================================================================

export const RoughNotebookView: React.FC = () => {
  const [paperType, setPaperType] = useState<'blank' | 'ruled' | 'grid' | 'dot'>('grid');
  const [penColor, setPenColor] = useState('#258FD0');
  const [eraser, setEraser] = useState(false);
  const [roughText, setRoughText] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);

  const bgStyle: Record<string, string> = {
    blank: 'none',
    ruled: 'repeating-linear-gradient(transparent, transparent 27px, #CBD5E1 27px, #CBD5E1 28px)',
    grid: 'linear-gradient(#E2E8F0 1px, transparent 1px), linear-gradient(90deg, #E2E8F0 1px, transparent 1px)',
    dot: 'radial-gradient(#94A3B8 1.2px, transparent 1.2px)',
  };

  const handleSaveRough = async () => {
    const img = canvasRef.current?.toDataURL('image/png') || '';
    await notebookSystemService.saveDocument({
      docType: 'rough',
      title: `Rough Sheet ${new Date().toLocaleDateString()}`,
      htmlContent: roughText,
      contentJson: { paperType, drawingDataUrl: img },
    });
  };

  const handleExportPng = () => {
    if (!canvasRef.current) return;
    const a = document.createElement('a');
    a.href = canvasRef.current.toDataURL('image/png');
    a.download = `rough_work_${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="space-y-3 text-white text-xs">
      <div className="bg-[#11253A] border border-[#29425B] rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Brush className="w-4 h-4 text-[#55B9F0]" />
          <span className="text-sm font-bold">Rough Notebook</span>
          {(['blank', 'ruled', 'grid', 'dot'] as const).map((pt) => (
            <button key={pt} type="button" onClick={() => setPaperType(pt)} className={`px-2.5 py-1 rounded-lg capitalize font-bold cursor-pointer ${paperType === pt ? 'bg-[#258FD0]' : 'bg-[#17314A]'}`}>{pt}</button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input type="color" value={penColor} onChange={(e) => { setPenColor(e.target.value); setEraser(false); }} className="w-6 h-6 bg-transparent cursor-pointer" />
          <button type="button" onClick={() => setEraser((e) => !e)} className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${eraser ? 'bg-amber-500 text-slate-950' : 'bg-[#17314A]'}`}>Eraser</button>
          <button type="button" onClick={() => canvasRef.current?.getContext('2d')?.clearRect(0, 0, 900, 440)} className="px-2.5 py-1 rounded-lg bg-[#17314A] cursor-pointer">Clear</button>
          <button type="button" onClick={handleExportPng} className="px-2.5 py-1 rounded-lg bg-[#17314A] cursor-pointer">Export PNG</button>
          <button type="button" onClick={handleSaveRough} className="px-3 py-1 rounded-lg bg-emerald-600 font-bold cursor-pointer">Save Page</button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#29425B] overflow-hidden">
        <canvas
          ref={canvasRef}
          width={900}
          height={400}
          onPointerDown={(e) => {
            drawingRef.current = true;
            const ctx = canvasRef.current!.getContext('2d')!;
            const rect = canvasRef.current!.getBoundingClientRect();
            ctx.beginPath();
            ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
          }}
          onPointerMove={(e) => {
            if (!drawingRef.current) return;
            const ctx = canvasRef.current!.getContext('2d')!;
            const rect = canvasRef.current!.getBoundingClientRect();
            ctx.strokeStyle = eraser ? '#FFFFFF' : penColor;
            ctx.lineWidth = eraser ? 18 : 3;
            ctx.lineCap = 'round';
            ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
            ctx.stroke();
          }}
          onPointerUp={() => { drawingRef.current = false; }}
          className="w-full h-[380px] cursor-crosshair touch-none"
          style={{
            backgroundImage: bgStyle[paperType],
            backgroundSize: paperType === 'grid' || paperType === 'dot' ? '20px 20px' : 'auto',
          }}
        />
      </div>

      <textarea rows={3} value={roughText} onChange={(e) => setRoughText(e.target.value)} placeholder="Quick typed rough notes..." className="w-full p-3 rounded-2xl bg-[#11253A] border border-[#29425B] text-white" />
    </div>
  );
};

// ============================================================================
// 5. STICKY BOARD
// ============================================================================

export const StickyBoardView: React.FC<Props> = ({ subjects }) => {
  const [notes, setNotes] = useState<any[]>([]);
  const [form, setForm] = useState({ title: '', body: '', color: 'yellow', category: 'reminder', subjectId: subjects[0]?.id || '' });

  const load = () => notebookSystemService.listStickyNotes().then(setNotes).catch(() => {});
  useEffect(() => { load(); }, []);

  const colorClasses: Record<string, string> = {
    yellow: 'bg-yellow-200 text-yellow-950 border-yellow-400',
    pink: 'bg-pink-200 text-pink-950 border-pink-400',
    blue: 'bg-sky-200 text-sky-950 border-sky-400',
    green: 'bg-emerald-200 text-emerald-950 border-emerald-400',
    orange: 'bg-orange-200 text-orange-950 border-orange-400',
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.body.trim()) return;
    await notebookSystemService.saveStickyNote(form);
    setForm({ ...form, title: '', body: '' });
    load();
  };

  return (
    <div className="space-y-4 text-white text-xs">
      <div className="bg-[#11253A] border border-[#29425B] rounded-2xl p-4 flex items-center gap-2">
        <StickyNote className="w-4 h-4 text-yellow-300" />
        <h2 className="text-sm font-bold">Sticky Board ({notes.length})</h2>
      </div>

      <form onSubmit={handleAdd} className="bg-[#11253A] border border-[#29425B] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-5 gap-2">
        <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Sticky Title" className="px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]" />
        <input type="text" required value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} placeholder="Reminder, tough topic, study goal..." className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]" />
        <select value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="px-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B]">
          <option value="yellow">Yellow</option><option value="pink">Pink</option><option value="blue">Blue</option><option value="green">Green</option><option value="orange">Orange</option>
        </select>
        <button type="submit" className="px-4 py-2 rounded-xl bg-[#258FD0] font-bold cursor-pointer">+ Add Sticky</button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {notes.map((n) => (
          <div key={n.id} className={`rounded-2xl border p-4 space-y-2 shadow-lg ${colorClasses[n.color] || colorClasses.yellow}`}>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase opacity-70">{n.category}</span>
              <div className="flex items-center gap-1">
                <button type="button" onClick={async () => { await notebookSystemService.saveStickyNote({ ...n, isPinned: !n.is_pinned }); load(); }} className="p-1 cursor-pointer"><Pin className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={async () => { await notebookSystemService.deleteStickyNote(n.id); load(); }} className="p-1 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
            {n.title && <h4 className="font-black text-sm">{n.title}</h4>}
            <p className="text-xs font-medium whitespace-pre-wrap">{n.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
