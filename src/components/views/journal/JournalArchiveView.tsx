import React, { useState } from 'react';
import { RotateCcw, Trash2, Archive, BookOpen, FileText } from 'lucide-react';
import type { DigitalJournal, DigitalJournalEntry } from '../../../types/journal';

interface JournalArchiveViewProps {
  journals: DigitalJournal[];
  entries: DigitalJournalEntry[];
  onRestoreJournal: (journalId: string) => void;
  onPermanentDeleteJournal: (journalId: string) => void;
  onRestoreEntry: (entryId: string) => void;
  onPermanentDeleteEntry: (entryId: string) => void;
}

type ArchiveTab = 'archived-journals' | 'archived-entries' | 'recently-deleted';

export const JournalArchiveView: React.FC<JournalArchiveViewProps> = ({
  journals,
  entries,
  onRestoreJournal,
  onPermanentDeleteJournal,
  onRestoreEntry,
  onPermanentDeleteEntry,
}) => {
  const [tab, setTab] = useState<ArchiveTab>('archived-journals');

  const archivedJournals = journals.filter((j) => j.isArchived && !j.isDeleted);
  const archivedEntries = entries.filter((e) => e.isArchived && !e.isDeleted);
  const deletedJournals = journals.filter((j) => j.isDeleted);
  const deletedEntries = entries.filter((e) => e.isDeleted);

  return (
    <div className="flex-1 overflow-y-auto bg-[#080C13] p-5 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="bg-[#141B26] border border-[#293A52] rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#3294FF]">
              Archive &amp; Recovery
            </span>
            <h1 className="font-serif text-2xl font-bold text-[#F4F7FC] mt-0.5">
              Archive &amp; Recently Deleted
            </h1>
            <p className="text-xs text-[#A6B1C2] mt-0.5">
              Restore archived journals or entries anytime, or permanently remove them.
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setTab('archived-journals')}
            className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
              tab === 'archived-journals'
                ? 'bg-[#1677F8] text-white border-[#1677F8]'
                : 'bg-[#141B26] text-[#A6B1C2] border-[#293A52] hover:text-[#F4F7FC]'
            }`}
          >
            Archived Journals ({archivedJournals.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('archived-entries')}
            className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
              tab === 'archived-entries'
                ? 'bg-[#1677F8] text-white border-[#1677F8]'
                : 'bg-[#141B26] text-[#A6B1C2] border-[#293A52] hover:text-[#F4F7FC]'
            }`}
          >
            Archived Entries ({archivedEntries.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('recently-deleted')}
            className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
              tab === 'recently-deleted'
                ? 'bg-[#1677F8] text-white border-[#1677F8]'
                : 'bg-[#141B26] text-[#A6B1C2] border-[#293A52] hover:text-[#F4F7FC]'
            }`}
          >
            Recently Deleted ({deletedJournals.length + deletedEntries.length})
          </button>
        </div>

        {/* Content */}
        {tab === 'archived-journals' && (
          <div className="space-y-3">
            {archivedJournals.length === 0 ? (
              <div className="bg-[#141B26] border border-[#293A52] rounded-3xl p-10 text-center text-xs text-[#A6B1C2]">
                <Archive className="w-8 h-8 text-[#778397] mx-auto mb-2" />
                No archived journals.
              </div>
            ) : (
              archivedJournals.map((j) => (
                <div
                  key={j.id}
                  className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl">{j.icon}</span>
                    <div className="min-w-0">
                      <h3 className="font-serif text-sm font-bold text-[#F4F7FC] truncate">{j.name}</h3>
                      <p className="text-xs text-[#A6B1C2] truncate">{j.description || 'Archived journal'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onRestoreJournal(j.id)}
                      className="px-3 py-1.5 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-xs font-semibold text-[#3294FF] flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restore</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onPermanentDeleteJournal(j.id)}
                      className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-semibold text-rose-400 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Forever</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'archived-entries' && (
          <div className="space-y-3">
            {archivedEntries.length === 0 ? (
              <div className="bg-[#141B26] border border-[#293A52] rounded-3xl p-10 text-center text-xs text-[#A6B1C2]">
                <FileText className="w-8 h-8 text-[#778397] mx-auto mb-2" />
                No archived entries.
              </div>
            ) : (
              archivedEntries.map((e) => (
                <div
                  key={e.id}
                  className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-[#3294FF]">{e.entryDate}</span>
                    <h3 className="font-serif text-sm font-bold text-[#F4F7FC] truncate">{e.title}</h3>
                    <p className="text-xs text-[#A6B1C2] truncate">{e.contentText}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onRestoreEntry(e.id)}
                      className="px-3 py-1.5 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-xs font-semibold text-[#3294FF] flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restore</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onPermanentDeleteEntry(e.id)}
                      className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-semibold text-rose-400 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Forever</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'recently-deleted' && (
          <div className="space-y-3">
            {deletedJournals.length === 0 && deletedEntries.length === 0 ? (
              <div className="bg-[#141B26] border border-[#293A52] rounded-3xl p-10 text-center text-xs text-[#A6B1C2]">
                <Trash2 className="w-8 h-8 text-[#778397] mx-auto mb-2" />
                Trash is empty.
              </div>
            ) : (
              <>
                {deletedJournals.map((j) => (
                  <div
                    key={j.id}
                    className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <BookOpen className="w-4 h-4 text-[#3294FF] shrink-0" />
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase text-rose-400">Deleted Journal</span>
                        <h3 className="font-serif text-sm font-bold text-[#F4F7FC] truncate">
                          {j.icon} {j.name}
                        </h3>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onRestoreJournal(j.id)}
                        className="px-3 py-1.5 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-semibold text-[#3294FF] flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Restore</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onPermanentDeleteJournal(j.id)}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-semibold text-rose-400 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Forever</span>
                      </button>
                    </div>
                  </div>
                ))}

                {deletedEntries.map((e) => (
                  <div
                    key={e.id}
                    className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase text-rose-400">
                        Deleted Entry · {e.entryDate}
                      </span>
                      <h3 className="font-serif text-sm font-bold text-[#F4F7FC] truncate">{e.title}</h3>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onRestoreEntry(e.id)}
                        className="px-3 py-1.5 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-semibold text-[#3294FF] flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Restore</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onPermanentDeleteEntry(e.id)}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-semibold text-rose-400 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Forever</span>
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
