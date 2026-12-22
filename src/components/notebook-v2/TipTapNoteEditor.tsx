import React, { useState, useEffect, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Highlight from '@tiptap/extension-highlight';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  List,
  ListOrdered,
  CheckSquare,
  Table as TableIcon,
  Link2,
  Image as ImageIcon,
  Undo2,
  Redo2,
  Save,
  History,
  Printer,
  FileDown,
  Star,
  Paperclip,
  Sigma,
  SeparatorHorizontal,
  X,
} from 'lucide-react';
import { notebookSystemService } from '../../services/notebookSystemService';
import { DigitalStationeryToolbar, StationeryState } from './DigitalStationeryToolbar';

interface TipTapNoteEditorProps {
  doc?: any;
  subjects: any[];
  onSaved: (savedDocId: string) => void;
  onClose?: () => void;
}

export const TipTapNoteEditor: React.FC<TipTapNoteEditorProps> = ({
  doc,
  subjects,
  onSaved,
  onClose,
}) => {
  const [docId, setDocId] = useState<string>(doc?.id || '');
  const [title, setTitle] = useState<string>(doc?.title || 'Untitled UPSC Study Note');
  const [subjectId, setSubjectId] = useState<string>(doc?.subject_id || subjects[0]?.id || '');
  const [isStarred, setIsStarred] = useState<boolean>(Boolean(doc?.is_starred));
  const [saveState, setSaveState] = useState<string>('Ready');
  const [versions, setVersions] = useState<any[]>([]);
  const [showVersions, setShowVersions] = useState<boolean>(false);
  const [stationery, setStationery] = useState<StationeryState>({
    activeTool: 'cursor',
    highlightColor: '#FEF08A',
    penColor: '#258FD0',
    strokeWidth: 3,
    penOpacity: 1,
  });
  const attachInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Highlight.configure({ multicolor: true }),
      TextStyle,
      Color,
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      TaskList,
      TaskItem.configure({ nested: true }),
      Link.configure({ openOnClick: false }),
      Image,
    ],
    content: doc?.html_content || '<p>Start writing your UPSC notes here...</p>',
  });

  useEffect(() => {
    if (editor && doc?.html_content !== undefined) {
      setDocId(doc?.id || '');
      setTitle(doc?.title || 'Untitled UPSC Study Note');
      setSubjectId(doc?.subject_id || subjects[0]?.id || '');
      setIsStarred(Boolean(doc?.is_starred));
      if (editor.getHTML() !== doc.html_content) {
        editor.commands.setContent(doc.html_content || '<p></p>');
      }
    }
  }, [doc?.id]);

  const plainText = editor?.getText() || '';
  const wordCount = plainText.trim() ? plainText.trim().split(/\s+/).length : 0;

  const handleSave = async (silent = false) => {
    if (!editor || !title.trim()) return;
    if (!silent) setSaveState('Saving...');
    try {
      const res = await notebookSystemService.saveDocument({
        id: docId || undefined,
        docType: doc?.doc_type || 'note',
        subjectId: subjectId || null,
        title: title.trim(),
        contentJson: editor.getJSON(),
        htmlContent: editor.getHTML(),
        plainText: editor.getText(),
        isStarred,
      });
      if (res?.id) setDocId(res.id);
      setSaveState(`Saved v${res?.version || 1} · ${new Date().toLocaleTimeString()}`);
      onSaved(res?.id || docId);
    } catch {
      setSaveState('Save failed');
    }
  };

  // Debounced autosave every 15s when editing existing note
  useEffect(() => {
    if (!docId || !editor) return;
    const timer = setInterval(() => {
      handleSave(true);
    }, 15000);
    return () => clearInterval(timer);
  }, [docId, editor, title, subjectId, isStarred]);

  const handleExportPdf = () => {
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win || !editor) return;
    win.document.write(`
      <html><head><title>${title}</title>
      <style>
        body { font-family: Georgia, serif; padding: 36px; color: #0F172A; line-height: 1.6; }
        table { width: 100%; border-collapse: collapse; margin: 12px 0; }
        th, td { border: 1px solid #CBD5E1; padding: 8px; }
      </style></head>
      <body>
        <h1>${title}</h1>
        ${editor.getHTML()}
        <script>window.onload = () => window.print();</script>
      </body></html>
    `);
    win.document.close();
  };

  const handleExportDocx = () => {
    if (!editor) return;
    const html = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'><head><meta charset='utf-8'><title>${title}</title></head><body><h1>${title}</h1>${editor.getHTML()}</body></html>`;
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${title.replace(/\s+/g, '_')}.doc`;
    a.click();
  };

  const handleAttachFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editor) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const up = await notebookSystemService.uploadFile(file.name, String(reader.result || ''), file.type);
      if (file.type.startsWith('image/')) {
        editor.chain().focus().setImage({ src: up.fileUrl, alt: up.fileName }).run();
      } else {
        editor.chain().focus().insertContent(`<p><a href="${up.fileUrl}" target="_blank">📎 Attachment: ${up.fileName}</a></p>`).run();
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLoadVersions = async () => {
    if (!docId) return;
    const list = await notebookSystemService.getDocumentVersions(docId);
    setVersions(list);
    setShowVersions(true);
  };

  if (!editor) return null;

  return (
    <div className="flex flex-col h-full bg-[#0B1728] text-white space-y-3">
      {/* Header Bar */}
      <div className="bg-[#11253A] border border-[#29425B] rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-1 min-w-[220px]">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="flex-1 bg-[#0B1728] border border-[#29425B] rounded-xl px-3 py-2 text-sm font-bold text-white outline-none focus:border-[#55B9F0]"
            placeholder="Note Title"
          />
          <select
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="bg-[#0B1728] border border-[#29425B] rounded-xl px-3 py-2 text-xs font-semibold text-[#AFC2D4]"
          >
            <option value="">Unassigned Subject</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[11px] text-[#AFC2D4] px-2">{wordCount} words · {saveState}</span>
          <button type="button" onClick={() => setIsStarred((s) => !s)} className={`p-2 rounded-xl border cursor-pointer ${isStarred ? 'bg-amber-500/20 border-amber-400 text-amber-300' : 'bg-[#17314A] border-[#29425B] text-[#AFC2D4]'}`}>
            <Star className="w-3.5 h-3.5" />
          </button>
          {docId && (
            <button type="button" onClick={handleLoadVersions} className="px-3 py-2 rounded-xl bg-[#17314A] border border-[#29425B] text-[#AFC2D4] hover:text-white flex items-center gap-1 cursor-pointer">
              <History className="w-3.5 h-3.5" /> Versions
            </button>
          )}
          <button type="button" onClick={handleExportPdf} className="px-3 py-2 rounded-xl bg-[#17314A] border border-[#29425B] text-[#AFC2D4] hover:text-white flex items-center gap-1 cursor-pointer">
            <Printer className="w-3.5 h-3.5" /> PDF
          </button>
          <button type="button" onClick={handleExportDocx} className="px-3 py-2 rounded-xl bg-[#17314A] border border-[#29425B] text-[#AFC2D4] hover:text-white flex items-center gap-1 cursor-pointer">
            <FileDown className="w-3.5 h-3.5" /> DOCX
          </button>
          <button type="button" onClick={() => handleSave(false)} className="px-4 py-2 rounded-xl bg-[#258FD0] hover:bg-[#55B9F0] hover:text-[#0B1728] text-white font-bold flex items-center gap-1.5 cursor-pointer">
            <Save className="w-3.5 h-3.5" /> Save
          </button>
          {onClose && (
            <button type="button" onClick={onClose} className="p-2 rounded-xl bg-[#17314A] border border-[#29425B] text-[#AFC2D4] hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Digital Stationery Floating Toolkit */}
      <DigitalStationeryToolbar
        state={stationery}
        onChange={setStationery}
        onApplyHighlight={(color) => editor.chain().focus().toggleHighlight({ color }).run()}
        onInsertSticky={(color) =>
          editor
            .chain()
            .focus()
            .insertContent(`<blockquote style="border-left:4px solid #F59E0B; background:#FEF9C3; color:#713F12; padding:8px 12px; border-radius:6px;"><strong>Sticky Note (${color}):</strong> Add reminder...</blockquote><p></p>`)
            .run()
        }
        onInsertStamp={(st) =>
          editor
            .chain()
            .focus()
            .insertContent(`<span style="display:inline-block; padding:2px 8px; border-radius:6px; background:${st.color}; color:#fff; font-weight:800; font-size:11px;">[${st.label}]</span> `)
            .run()
        }
        onAddMarker={(mType) =>
          editor
            .chain()
            .focus()
            .insertContent(`<p><strong>🔖 [${mType.toUpperCase()} MARKER]</strong></p>`)
            .run()
        }
      />

      {/* TipTap Rich Formatting Bar */}
      <div className="bg-[#11253A] border border-[#29425B] rounded-xl px-3 py-2 flex flex-wrap items-center gap-1 text-xs">
        <button type="button" onClick={() => editor.chain().focus().undo().run()} className="p-1.5 rounded hover:bg-[#17314A] cursor-pointer"><Undo2 className="w-3.5 h-3.5" /></button>
        <button type="button" onClick={() => editor.chain().focus().redo().run()} className="p-1.5 rounded hover:bg-[#17314A] cursor-pointer"><Redo2 className="w-3.5 h-3.5" /></button>
        <span className="h-4 w-px bg-[#29425B] mx-1" />
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} className={`px-2 py-1 rounded font-bold cursor-pointer ${editor.isActive('heading', { level: 1 }) ? 'bg-[#258FD0]' : 'hover:bg-[#17314A]'}`}>H1</button>
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={`px-2 py-1 rounded font-bold cursor-pointer ${editor.isActive('heading', { level: 2 }) ? 'bg-[#258FD0]' : 'hover:bg-[#17314A]'}`}>H2</button>
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className={`px-2 py-1 rounded font-bold cursor-pointer ${editor.isActive('heading', { level: 3 }) ? 'bg-[#258FD0]' : 'hover:bg-[#17314A]'}`}>H3</button>
        <span className="h-4 w-px bg-[#29425B] mx-1" />
        <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className={`p-1.5 rounded cursor-pointer ${editor.isActive('bold') ? 'bg-[#258FD0]' : 'hover:bg-[#17314A]'}`}><Bold className="w-3.5 h-3.5" /></button>
        <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className={`p-1.5 rounded cursor-pointer ${editor.isActive('italic') ? 'bg-[#258FD0]' : 'hover:bg-[#17314A]'}`}><Italic className="w-3.5 h-3.5" /></button>
        <button type="button" onClick={() => editor.chain().focus().toggleUnderline().run()} className={`p-1.5 rounded cursor-pointer ${editor.isActive('underline') ? 'bg-[#258FD0]' : 'hover:bg-[#17314A]'}`}><UnderlineIcon className="w-3.5 h-3.5" /></button>
        <button type="button" onClick={() => editor.chain().focus().toggleStrike().run()} className={`p-1.5 rounded cursor-pointer ${editor.isActive('strike') ? 'bg-[#258FD0]' : 'hover:bg-[#17314A]'}`}><Strikethrough className="w-3.5 h-3.5" /></button>
        <input type="color" onChange={(e) => editor.chain().focus().setColor(e.target.value).run()} title="Text Colour" className="w-5 h-5 bg-transparent cursor-pointer" />
        <span className="h-4 w-px bg-[#29425B] mx-1" />
        <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} className={`p-1.5 rounded cursor-pointer ${editor.isActive('bulletList') ? 'bg-[#258FD0]' : 'hover:bg-[#17314A]'}`}><List className="w-3.5 h-3.5" /></button>
        <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} className={`p-1.5 rounded cursor-pointer ${editor.isActive('orderedList') ? 'bg-[#258FD0]' : 'hover:bg-[#17314A]'}`}><ListOrdered className="w-3.5 h-3.5" /></button>
        <button type="button" onClick={() => editor.chain().focus().toggleTaskList().run()} className={`p-1.5 rounded cursor-pointer ${editor.isActive('taskList') ? 'bg-[#258FD0]' : 'hover:bg-[#17314A]'}`}><CheckSquare className="w-3.5 h-3.5" /></button>
        <span className="h-4 w-px bg-[#29425B] mx-1" />
        <button type="button" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} className="p-1.5 rounded hover:bg-[#17314A] cursor-pointer" title="Insert Table"><TableIcon className="w-3.5 h-3.5" /></button>
        <button type="button" onClick={() => { const u = window.prompt('Enter Link URL:'); if (u) editor.chain().focus().setLink({ href: u }).run(); }} className="p-1.5 rounded hover:bg-[#17314A] cursor-pointer" title="Insert Link"><Link2 className="w-3.5 h-3.5" /></button>
        <button type="button" onClick={() => { const u = window.prompt('Enter Image URL:'); if (u) editor.chain().focus().setImage({ src: u }).run(); }} className="p-1.5 rounded hover:bg-[#17314A] cursor-pointer" title="Insert Image"><ImageIcon className="w-3.5 h-3.5" /></button>
        <button type="button" onClick={() => { const m = window.prompt('Enter Math Expression (e.g. GDP = C + I + G + (X - M)):'); if (m) editor.chain().focus().insertContent(`<code>${m}</code>`).run(); }} className="p-1.5 rounded hover:bg-[#17314A] cursor-pointer" title="Math Expression"><Sigma className="w-3.5 h-3.5" /></button>
        <button type="button" onClick={() => editor.chain().focus().setHorizontalRule().run()} className="p-1.5 rounded hover:bg-[#17314A] cursor-pointer" title="Page Break / Divider"><SeparatorHorizontal className="w-3.5 h-3.5" /></button>
        <input ref={attachInputRef} type="file" className="hidden" onChange={handleAttachFile} />
        <button type="button" onClick={() => attachInputRef.current?.click()} className="p-1.5 rounded hover:bg-[#17314A] cursor-pointer" title="Attach File"><Paperclip className="w-3.5 h-3.5" /></button>
      </div>

      {/* Editor Surface */}
      <div className="flex-1 overflow-y-auto bg-white text-slate-900 rounded-2xl border border-[#29425B] p-6 sm:p-10 shadow-inner min-h-[420px]">
        <EditorContent editor={editor} className="prose prose-sm sm:prose max-w-none outline-none min-h-[360px]" />
      </div>

      {/* Version History Modal */}
      {showVersions && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#11253A] border border-[#29425B] rounded-2xl max-w-md w-full p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[#29425B] pb-2">
              <h4 className="text-sm font-bold text-white">Note Version History</h4>
              <button type="button" onClick={() => setShowVersions(false)} className="text-[#AFC2D4] cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="max-h-72 overflow-y-auto space-y-2 text-xs">
              {versions.length === 0 ? (
                <p className="text-[#AFC2D4]">No saved versions yet.</p>
              ) : (
                versions.map((v) => (
                  <div key={v.id} className="p-3 rounded-xl bg-[#17314A] border border-[#29425B] flex items-center justify-between">
                    <div>
                      <div className="font-bold text-white">v{v.version_number} · {v.title}</div>
                      <div className="text-[11px] text-[#AFC2D4]">{new Date(v.created_at).toLocaleString()}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        editor.commands.setContent(v.html_content || '');
                        setShowVersions(false);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#258FD0] text-white font-bold cursor-pointer"
                    >
                      Restore
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
