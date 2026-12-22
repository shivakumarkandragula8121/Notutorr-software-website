import React, { useState } from 'react';
import {
  FolderTree,
  Plus,
  Trash2,
  Edit2,
  Star,
  Copy,
  Link2,
  Sparkles,
  FileText,
  ChevronRight,
} from 'lucide-react';
import { notebookSystemService } from '../../services/notebookSystemService';

interface SubjectsWorkspaceViewProps {
  subjects: any[];
  topics: any[];
  documents: any[];
  onRefresh: () => void;
  onOpenDocument: (doc: any) => void;
}

export const SubjectsWorkspaceView: React.FC<SubjectsWorkspaceViewProps> = ({
  subjects,
  topics,
  documents,
  onRefresh,
  onOpenDocument,
}) => {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(subjects[0]?.id || '');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('');
  const [newSubName, setNewSubName] = useState('');
  const [newSubPaper, setNewSubPaper] = useState('GS Paper 1');
  const [newTopicName, setNewTopicName] = useState('');
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  const [linkTargetSubId, setLinkTargetSubId] = useState<string>('');

  const activeSubject = subjects.find((s) => s.id === selectedSubjectId) || subjects[0];
  const subjectTopics = topics.filter((t) => t.subject_id === activeSubject?.id);
  const subjectDocs = documents.filter((d) => {
    if (!activeSubject) return false;
    if (selectedTopicId) return d.subject_id === activeSubject.id && d.topic_id === selectedTopicId;
    return d.subject_id === activeSubject.id;
  });

  const handleSeedUpsc = async () => {
    await notebookSystemService.seedUpscSubjects();
    onRefresh();
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName.trim()) return;
    const res = await notebookSystemService.saveSubject({
      name: newSubName.trim(),
      paperGroup: newSubPaper,
    });
    setNewSubName('');
    onRefresh();
    if (res?.id) setSelectedSubjectId(res.id);
  };

  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSubject || !newTopicName.trim()) return;
    await notebookSystemService.saveTopic({
      subjectId: activeSubject.id,
      parentTopicId: selectedTopicId || null,
      name: newTopicName.trim(),
    });
    setNewTopicName('');
    onRefresh();
  };

  const toggleSelectDoc = (id: string) => {
    setSelectedDocIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleBulkDelete = async () => {
    for (const id of selectedDocIds) {
      await notebookSystemService.deleteDocument(id);
    }
    setSelectedDocIds([]);
    onRefresh();
  };

  const handleCrossLink = async (docId: string) => {
    if (!linkTargetSubId) return;
    await notebookSystemService.linkDocument(docId, { targetSubjectId: linkTargetSubId });
    setLinkTargetSubId('');
    alert('Document linked to target subject without duplicating!');
  };

  return (
    <div className="space-y-4 text-white text-xs">
      {/* Top Bar */}
      <div className="bg-[#11253A] border border-[#29425B] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FolderTree className="w-4 h-4 text-[#55B9F0]" />
          <h2 className="text-sm font-bold">My Subjects & Topic Workspaces ({subjects.length})</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSeedUpsc}
            className="px-3 py-1.5 rounded-xl bg-[#17314A] hover:bg-[#1E3D5C] border border-[#29425B] text-[#55B9F0] font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" /> Load UPSC GS 1–4 Structure
          </button>

          <form onSubmit={handleAddSubject} className="flex items-center gap-1.5">
            <select value={newSubPaper} onChange={(e) => setNewSubPaper(e.target.value)} className="px-2.5 py-1.5 rounded-xl bg-[#0B1728] border border-[#29425B]">
              <option>GS Paper 1</option><option>GS Paper 2</option><option>GS Paper 3</option><option>GS Paper 4</option><option>Additional</option><option>Custom</option>
            </select>
            <input type="text" value={newSubName} onChange={(e) => setNewSubName(e.target.value)} placeholder="New Subject..." className="px-3 py-1.5 rounded-xl bg-[#0B1728] border border-[#29425B]" />
            <button type="submit" className="px-3 py-1.5 rounded-xl bg-[#258FD0] font-bold cursor-pointer">+ Add</button>
          </form>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Subjects List */}
        <div className="lg:col-span-4 bg-[#11253A] border border-[#29425B] rounded-2xl p-4 space-y-2 max-h-[560px] overflow-y-auto">
          {subjects.length === 0 ? (
            <div className="text-center py-8 text-[#AFC2D4]">
              No subjects yet. Click &ldquo;Load UPSC GS 1–4 Structure&rdquo; or add a custom subject.
            </div>
          ) : (
            subjects.map((s) => (
              <div
                key={s.id}
                onClick={() => { setSelectedSubjectId(s.id); setSelectedTopicId(''); }}
                className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between gap-2 ${
                  activeSubject?.id === s.id ? 'bg-[#17314A] border-[#55B9F0]' : 'bg-[#0B1728] border-[#29425B]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-[#55B9F0]">{s.paper_group}</div>
                  <div className="font-bold text-white truncate">{s.name}</div>
                </div>
                <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={async () => {
                      const renamed = window.prompt('Rename subject:', s.name);
                      if (renamed) { await notebookSystemService.saveSubject({ ...s, name: renamed }); onRefresh(); }
                    }}
                    className="p-1 text-[#AFC2D4] hover:text-white cursor-pointer"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (window.confirm(`Delete subject "${s.name}"?`)) { await notebookSystemService.deleteSubject(s.id); onRefresh(); }
                    }}
                    className="p-1 text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right: Subject Workspace (Nested Topic Folders + Linked Documents) */}
        <div className="lg:col-span-8 bg-[#11253A] border border-[#29425B] rounded-2xl p-4 space-y-4">
          {activeSubject ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#29425B] pb-3">
                <div>
                  <span className="text-[10px] font-bold text-[#55B9F0] uppercase">{activeSubject.paper_group}</span>
                  <h3 className="text-base font-black text-white">{activeSubject.name}</h3>
                </div>
                <form onSubmit={handleAddTopic} className="flex gap-1.5">
                  <input type="text" value={newTopicName} onChange={(e) => setNewTopicName(e.target.value)} placeholder="New topic / subfolder..." className="px-3 py-1.5 rounded-xl bg-[#0B1728] border border-[#29425B]" />
                  <button type="submit" className="px-3 py-1.5 rounded-xl bg-[#258FD0] font-bold flex items-center gap-1 cursor-pointer"><Plus className="w-3.5 h-3.5" /> Topic</button>
                </form>
              </div>

              {/* Topic Folders */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedTopicId('')}
                  className={`px-3 py-1.5 rounded-xl border font-bold cursor-pointer ${!selectedTopicId ? 'bg-[#258FD0] border-[#55B9F0]' : 'bg-[#17314A] border-[#29425B]'}`}
                >
                  All Topics
                </button>
                {subjectTopics.map((t) => (
                  <div key={t.id} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border ${selectedTopicId === t.id ? 'bg-[#258FD0] border-[#55B9F0]' : 'bg-[#17314A] border-[#29425B]'}`}>
                    <button type="button" onClick={() => setSelectedTopicId(t.id)} className="font-bold flex items-center gap-1 cursor-pointer">
                      <ChevronRight className="w-3 h-3" /> {t.name}
                    </button>
                    <button type="button" onClick={async () => { await notebookSystemService.deleteTopic(t.id); onRefresh(); }} className="text-rose-300 hover:text-rose-100 cursor-pointer">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Multi-select Bar */}
              {selectedDocIds.length > 0 && (
                <div className="p-2.5 rounded-xl bg-[#17314A] border border-[#55B9F0] flex items-center justify-between">
                  <span className="font-bold">{selectedDocIds.length} selected</span>
                  <button type="button" onClick={handleBulkDelete} className="px-3 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">Move to Recently Deleted</button>
                </div>
              )}

              {/* Documents Inside Subject/Topic */}
              <div className="space-y-2">
                {subjectDocs.length === 0 ? (
                  <div className="p-8 text-center text-[#AFC2D4] bg-[#0B1728] rounded-xl border border-[#29425B]">
                    No notes or files in this subject/topic yet. Use &ldquo;+ Create New&rdquo; to add notes, PDFs, or answers.
                  </div>
                ) : (
                  subjectDocs.map((d) => (
                    <div key={d.id} className="p-3 rounded-xl bg-[#17314A] border border-[#29425B] flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input type="checkbox" checked={selectedDocIds.includes(d.id)} onChange={() => toggleSelectDoc(d.id)} />
                        <FileText className="w-4 h-4 text-[#55B9F0] shrink-0" />
                        <button type="button" onClick={() => onOpenDocument(d)} className="font-bold text-white hover:text-[#55B9F0] truncate text-left cursor-pointer">
                          {d.title}
                        </button>
                        <span className="px-2 py-0.5 rounded bg-[#11253A] text-[10px] uppercase text-[#AFC2D4]">{d.doc_type}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <select value={linkTargetSubId} onChange={(e) => setLinkTargetSubId(e.target.value)} className="px-2 py-1 rounded bg-[#0B1728] border border-[#29425B] text-[10px] max-w-[110px]">
                          <option value="">Link to...</option>
                          {subjects.filter((x) => x.id !== activeSubject.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                        </select>
                        <button type="button" onClick={() => handleCrossLink(d.id)} title="Cross-link to another subject" className="p-1.5 rounded bg-[#11253A] text-[#55B9F0] cursor-pointer"><Link2 className="w-3 h-3" /></button>
                        <button type="button" onClick={async () => { await notebookSystemService.saveDocument({ ...d, isStarred: !d.is_starred, saveVersion: false }); onRefresh(); }} className={`p-1.5 rounded bg-[#11253A] cursor-pointer ${d.is_starred ? 'text-yellow-300' : 'text-[#AFC2D4]'}`}><Star className="w-3 h-3" /></button>
                        <button type="button" onClick={async () => { await notebookSystemService.duplicateDocument(d.id); onRefresh(); }} className="p-1.5 rounded bg-[#11253A] text-[#AFC2D4] cursor-pointer" title="Duplicate"><Copy className="w-3 h-3" /></button>
                        <button type="button" onClick={async () => { await notebookSystemService.deleteDocument(d.id); onRefresh(); }} className="p-1.5 rounded bg-[#11253A] text-rose-400 cursor-pointer" title="Delete"><Trash2 className="w-3 h-3" /></button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-[#AFC2D4]">Select a subject on the left to open its workspace.</div>
          )}
        </div>
      </div>
    </div>
  );
};
