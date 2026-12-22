import React, { useMemo, useState } from 'react';
import {
  Plus,
  LayoutGrid,
  List,
  Star,
  MoreVertical,
  Edit2,
  Copy,
  Archive,
  Trash2,
  Folder,
  FolderPlus,
  ChevronRight,
  ArrowLeft,
  PenTool,
  Lock,
  Search,
} from 'lucide-react';
import type { DigitalJournal, DigitalJournalEntry, JournalFolder } from '../../../types/journal';

interface MyJournalsViewProps {
  journals: DigitalJournal[];
  folders: JournalFolder[];
  entries: DigitalJournalEntry[];
  activeJournalId: string | null;
  onSelectJournal: (journalId: string | null) => void;
  onCreateJournal: () => void;
  onEditJournal: (journal: DigitalJournal) => void;
  onDuplicateJournal: (journal: DigitalJournal) => void;
  onToggleFavouriteJournal: (journalId: string) => void;
  onArchiveJournal: (journalId: string) => void;
  onDeleteJournal: (journalId: string) => void;
  onCreateFolder: (journalId: string, parentId: string | null, name: string) => void;
  onRenameFolder: (folderId: string, name: string) => void;
  onDeleteFolder: (folderId: string) => void;
  onNewEntry: (journalId: string, folderId: string | null) => void;
  onOpenEntry: (entryId: string) => void;
}

export const MyJournalsView: React.FC<MyJournalsViewProps> = ({
  journals,
  folders,
  entries,
  activeJournalId,
  onSelectJournal,
  onCreateJournal,
  onEditJournal,
  onDuplicateJournal,
  onToggleFavouriteJournal,
  onArchiveJournal,
  onDeleteJournal,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  onNewEntry,
  onOpenEntry,
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [newFolderName, setNewFolderName] = useState('');
  const [newSubfolderParentId, setNewSubfolderParentId] = useState<string | null>(null);
  const [showNewFolderInput, setShowNewFolderInput] = useState(false);

  const activeJournals = useMemo(
    () =>
      journals
        .filter((j) => !j.isArchived && !j.isDeleted)
        .filter((j) =>
          searchQuery.trim()
            ? j.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              j.description.toLowerCase().includes(searchQuery.toLowerCase())
            : true
        ),
    [journals, searchQuery]
  );

  const activeEntries = useMemo(
    () => entries.filter((e) => !e.isArchived && !e.isDeleted),
    [entries]
  );

  const selectedJournal = activeJournals.find((j) => j.id === activeJournalId) || null;

  const journalFolders = useMemo(
    () =>
      selectedJournal
        ? folders.filter((f) => f.journalId === selectedJournal.id)
        : [],
    [folders, selectedJournal]
  );

  const journalEntries = useMemo(() => {
    if (!selectedJournal) return [];
    return activeEntries
      .filter((e) => e.journalId === selectedJournal.id)
      .filter((e) => (selectedFolderId ? e.folderId === selectedFolderId : true))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [activeEntries, selectedJournal, selectedFolderId]);

  const handleAddFolderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJournal || !newFolderName.trim()) return;
    onCreateFolder(selectedJournal.id, newSubfolderParentId, newFolderName.trim());
    setNewFolderName('');
    setNewSubfolderParentId(null);
    setShowNewFolderInput(false);
  };

  // =========================================================================
  // SINGLE JOURNAL DETAIL WORKSPACE (with Folders, Subfolders & Entries)
  // =========================================================================
  if (selectedJournal) {
    const rootFolders = journalFolders.filter((f) => !f.parentId);
    const getChildren = (parentId: string) =>
      journalFolders.filter((f) => f.parentId === parentId);

    return (
      <div className="flex-1 flex flex-col overflow-hidden bg-[#080C13]">
        {/* Journal Banner Header */}
        <div className="border-b border-[#293A52] bg-[#141B26] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                setSelectedFolderId(null);
                onSelectJournal(null);
              }}
              className="w-8 h-8 rounded-xl border border-[#293A52] bg-[#101319] hover:bg-[#172235] text-[#A6B1C2] hover:text-[#F4F7FC] flex items-center justify-center shrink-0 cursor-pointer"
              title="Back to My Journals"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="text-2xl shrink-0">{selectedJournal.icon}</span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-xl font-bold text-[#F4F7FC] truncate">
                  {selectedJournal.name}
                </h1>
                <Lock className="w-3.5 h-3.5 text-[#3294FF] shrink-0" />
              </div>
              {selectedJournal.description && (
                <p className="text-xs text-[#A6B1C2] truncate">{selectedJournal.description}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onEditJournal(selectedJournal)}
              className="px-3 py-1.5 rounded-xl border border-[#293A52] bg-[#101319] hover:bg-[#172235] text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
            >
              Customize
            </button>
            <button
              type="button"
              onClick={() => onNewEntry(selectedJournal.id, selectedFolderId)}
              className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>New Entry</span>
            </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Folders & Subfolders Tree */}
          <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-[#293A52] bg-[#101319] p-4 overflow-y-auto shrink-0 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#778397]">
                Folders
              </span>
              <button
                type="button"
                onClick={() => {
                  setNewSubfolderParentId(null);
                  setShowNewFolderInput(true);
                }}
                className="p-1 rounded-lg text-[#3294FF] hover:bg-[#172235] cursor-pointer"
                title="New Folder"
              >
                <FolderPlus className="w-4 h-4" />
              </button>
            </div>

            {showNewFolderInput && (
              <form onSubmit={handleAddFolderSubmit} className="space-y-1.5 bg-[#141B26] p-2.5 rounded-xl border border-[#293A52]">
                <input
                  type="text"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder={newSubfolderParentId ? 'Subfolder name...' : 'Folder name...'}
                  className="w-full h-8 px-2.5 rounded-lg bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC] focus:outline-hidden focus:border-[#1677F8]"
                  autoFocus
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowNewFolderInput(false)}
                    className="px-2 py-1 text-[11px] text-[#A6B1C2] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-2.5 py-1 rounded-lg bg-[#1677F8] text-[11px] font-bold text-white cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </form>
            )}

            <button
              type="button"
              onClick={() => setSelectedFolderId(null)}
              className={`w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between cursor-pointer ${
                selectedFolderId === null
                  ? 'bg-[#1677F8]/15 text-[#3294FF] border border-[#1677F8]/30'
                  : 'text-[#A6B1C2] hover:bg-[#172235] hover:text-[#F4F7FC]'
              }`}
            >
              <span>All Entries</span>
              <span className="text-[10px]">
                {activeEntries.filter((e) => e.journalId === selectedJournal.id).length}
              </span>
            </button>

            <div className="space-y-1">
              {rootFolders.map((folder) => {
                const children = getChildren(folder.id);
                const isSelected = selectedFolderId === folder.id;
                return (
                  <div key={folder.id} className="space-y-0.5">
                    <div
                      className={`group flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs transition-colors ${
                        isSelected
                          ? 'bg-[#172235] text-[#F4F7FC] font-bold'
                          : 'text-[#A6B1C2] hover:bg-[#172235]/60 hover:text-[#F4F7FC]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedFolderId(folder.id)}
                        className="flex items-center gap-2 flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <Folder className="w-3.5 h-3.5 text-[#3294FF] shrink-0" />
                        <span className="truncate">{folder.name}</span>
                      </button>
                      <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setNewSubfolderParentId(folder.id);
                            setShowNewFolderInput(true);
                          }}
                          className="p-1 text-[#A6B1C2] hover:text-[#3294FF] cursor-pointer"
                          title="Add Subfolder"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = window.prompt('Rename folder:', folder.name);
                            if (next && next.trim()) onRenameFolder(folder.id, next.trim());
                          }}
                          className="p-1 text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
                          title="Rename"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteFolder(folder.id)}
                          className="p-1 text-[#A6B1C2] hover:text-rose-400 cursor-pointer"
                          title="Delete Folder"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Subfolders */}
                    {children.map((sub) => (
                      <div
                        key={sub.id}
                        className={`group flex items-center justify-between pl-6 pr-2.5 py-1.5 rounded-xl text-xs transition-colors ${
                          selectedFolderId === sub.id
                            ? 'bg-[#172235] text-[#F4F7FC] font-bold'
                            : 'text-[#A6B1C2] hover:bg-[#172235]/60 hover:text-[#F4F7FC]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedFolderId(sub.id)}
                          className="flex items-center gap-1.5 flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <ChevronRight className="w-3 h-3 text-[#778397] shrink-0" />
                          <Folder className="w-3 h-3 text-[#3294FF] shrink-0" />
                          <span className="truncate">{sub.name}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteFolder(sub.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-[#A6B1C2] hover:text-rose-400 cursor-pointer"
                          title="Delete Subfolder"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Entries in Selected Journal / Folder */}
          <div className="flex-1 overflow-y-auto p-6">
            {journalEntries.length === 0 ? (
              <div className="bg-[#141B26] border border-[#293A52] rounded-3xl p-12 text-center max-w-lg mx-auto mt-8">
                <PenTool className="w-8 h-8 text-[#3294FF] mx-auto mb-3" />
                <h3 className="font-serif text-lg font-bold text-[#F4F7FC]">No entries here yet</h3>
                <p className="text-xs text-[#A6B1C2] mt-1 mb-5">
                  Begin writing your first page in {selectedJournal.name}.
                </p>
                <button
                  type="button"
                  onClick={() => onNewEntry(selectedJournal.id, selectedFolderId)}
                  className="px-5 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white cursor-pointer"
                >
                  Write First Entry
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {journalEntries.map((entry) => (
                  <div
                    key={entry.id}
                    onClick={() => onOpenEntry(entry.id)}
                    className="bg-[#141B26] border border-[#293A52] hover:border-[#1677F8] rounded-2xl p-5 cursor-pointer transition-all flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-[#3294FF] font-semibold">
                        <span>{entry.entryDate}</span>
                        {entry.isFavourite && (
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        )}
                      </div>
                      <h4 className="font-serif text-base font-bold text-[#F4F7FC] line-clamp-1">
                        {entry.title}
                      </h4>
                      <p className="text-xs text-[#A6B1C2] line-clamp-3 leading-relaxed">
                        {entry.contentText || 'Empty entry...'}
                      </p>
                    </div>
                    {entry.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-2 border-t border-[#293A52]">
                        {entry.tags.slice(0, 3).map((t) => (
                          <span
                            key={t}
                            className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#1677F8]/15 text-[#3294FF]"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // ALL JOURNALS SHELF (GRID & LIST VIEWS)
  // =========================================================================
  return (
    <div className="flex-1 overflow-y-auto bg-[#080C13] p-5 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#141B26] border border-[#293A52] rounded-3xl p-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#3294FF]">
              Personal Library
            </span>
            <h1 className="font-serif text-2xl font-bold text-[#F4F7FC] mt-0.5">My Journals</h1>
            <p className="text-xs text-[#A6B1C2] mt-0.5">
              Create and organize independent journals for every part of your life.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#778397] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter journals..."
                className="h-9 pl-8 pr-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC] placeholder-[#778397] focus:outline-hidden focus:border-[#1677F8]"
              />
            </div>

            <div className="flex items-center bg-[#101319] border border-[#293A52] rounded-xl p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  viewMode === 'grid' ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2]'
                }`}
                title="Grid View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  viewMode === 'list' ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2]'
                }`}
                title="List View"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={onCreateJournal}
              className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Journal</span>
            </button>
          </div>
        </div>

        {activeJournals.length === 0 ? (
          <div className="bg-[#141B26] border border-[#293A52] rounded-3xl p-12 text-center">
            <p className="font-serif text-base font-bold text-[#F4F7FC]">No journals found</p>
            <p className="text-xs text-[#A6B1C2] mt-1 mb-4">
              Create your own personalized journal to begin.
            </p>
            <button
              type="button"
              onClick={onCreateJournal}
              className="px-4 py-2 rounded-xl bg-[#1677F8] text-xs font-bold text-white cursor-pointer"
            >
              Create Journal
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {activeJournals.map((journal) => {
              const count = activeEntries.filter((e) => e.journalId === journal.id).length;
              return (
                <div
                  key={journal.id}
                  onClick={() => onSelectJournal(journal.id)}
                  className="bg-[#141B26] border border-[#293A52] hover:border-[#1677F8] rounded-3xl overflow-hidden cursor-pointer transition-all group flex flex-col justify-between"
                >
                  <div>
                    {journal.coverImage ? (
                      <div className="h-32 w-full overflow-hidden relative bg-[#101319]">
                        <img
                          src={journal.coverImage}
                          alt={journal.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    ) : (
                      <div className="h-14 w-full bg-[#172235]" />
                    )}

                    <div className="p-5 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xl shrink-0">{journal.icon}</span>
                          <h3 className="font-serif text-base font-bold text-[#F4F7FC] group-hover:text-[#3294FF] truncate">
                            {journal.name}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavouriteJournal(journal.id);
                          }}
                          className="p-1 rounded-lg hover:bg-[#172235] cursor-pointer"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              journal.isFavourite
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-[#778397]'
                            }`}
                          />
                        </button>
                      </div>

                      {journal.description && (
                        <p className="text-xs text-[#A6B1C2] line-clamp-2">{journal.description}</p>
                      )}
                    </div>
                  </div>

                  <div
                    className="px-5 py-3 border-t border-[#293A52] flex items-center justify-between text-[11px] text-[#778397]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span>
                      {count} {count === 1 ? 'entry' : 'entries'} · Updated{' '}
                      {new Date(journal.updatedAt).toLocaleDateString()}
                    </span>

                    <div className="relative">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenuId(openMenuId === journal.id ? null : journal.id)
                        }
                        className="w-7 h-7 rounded-lg hover:bg-[#172235] text-[#A6B1C2] flex items-center justify-center cursor-pointer"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {openMenuId === journal.id && (
                        <div className="absolute right-0 bottom-8 w-40 bg-[#101319] border border-[#293A52] rounded-xl shadow-xl py-1 z-20">
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onEditJournal(journal);
                            }}
                            className="w-full px-3 py-1.5 text-left text-xs text-[#F4F7FC] hover:bg-[#172235] flex items-center gap-2 cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>Rename / Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onDuplicateJournal(journal);
                            }}
                            className="w-full px-3 py-1.5 text-left text-xs text-[#F4F7FC] hover:bg-[#172235] flex items-center gap-2 cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>Duplicate</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onArchiveJournal(journal.id);
                            }}
                            className="w-full px-3 py-1.5 text-left text-xs text-[#F4F7FC] hover:bg-[#172235] flex items-center gap-2 cursor-pointer"
                          >
                            <Archive className="w-3.5 h-3.5" />
                            <span>Archive</span>
                          </button>
                          <div className="h-px bg-[#293A52] my-1" />
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onDeleteJournal(journal.id);
                            }}
                            className="w-full px-3 py-1.5 text-left text-xs text-rose-400 hover:bg-rose-500/15 flex items-center gap-2 cursor-pointer font-semibold"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2.5">
            {activeJournals.map((journal) => {
              const count = activeEntries.filter((e) => e.journalId === journal.id).length;
              return (
                <div
                  key={journal.id}
                  onClick={() => onSelectJournal(journal.id)}
                  className="bg-[#141B26] border border-[#293A52] hover:border-[#1677F8] rounded-2xl p-4 cursor-pointer flex items-center justify-between gap-4 transition-all"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-[#172235] border border-[#293A52] flex items-center justify-center text-xl shrink-0">
                      {journal.icon}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-serif text-sm font-bold text-[#F4F7FC] truncate">
                        {journal.name}
                      </h3>
                      <p className="text-xs text-[#A6B1C2] truncate">
                        {journal.description || `${count} entries`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <span className="text-xs text-[#778397] hidden sm:inline">
                      {count} entries · {new Date(journal.updatedAt).toLocaleDateString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleFavouriteJournal(journal.id)}
                      className="p-1.5 rounded-lg hover:bg-[#172235] cursor-pointer"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          journal.isFavourite ? 'text-amber-400 fill-amber-400' : 'text-[#778397]'
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditJournal(journal)}
                      className="p-1.5 rounded-lg hover:bg-[#172235] text-[#A6B1C2] cursor-pointer"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteJournal(journal.id)}
                      className="p-1.5 rounded-lg hover:bg-rose-500/15 text-rose-400 cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
