import React, { useEffect, useState } from 'react';
import { Menu, Plus, X, Loader2 } from 'lucide-react';
import type {
  DigitalJournal,
  DigitalJournalEntry,
  JournalFolder,
  JournalPrivacyMode,
  JournalSettings,
  JournalTemplateId,
  JournalThemeId,
} from '../../types/journal';
import { JOURNAL_TEMPLATES, journalService } from '../../services/journalService';
import { JournalSidebar, type JournalNavModule } from './journal/JournalSidebar';
import { JournalDashboard } from './journal/JournalDashboard';
import { MyJournalsView } from './journal/MyJournalsView';
import { JournalEditor } from './journal/JournalEditor';
import { JournalCalendarView } from './journal/JournalCalendarView';
import { JournalExploreView } from './journal/JournalExploreView';
import { JournalArchiveView } from './journal/JournalArchiveView';
import { CreateEditJournalModal } from './journal/CreateEditJournalModal';
import { JournalSettingsModal } from './journal/JournalSettingsModal';
import { JournalPinLockScreen } from './journal/JournalPinLockScreen';
import { DeleteConfirmModal } from './skills/DeleteConfirmModal';

export const PrivateJournalView: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [journals, setJournals] = useState<DigitalJournal[]>([]);
  const [folders, setFolders] = useState<JournalFolder[]>([]);
  const [entries, setEntries] = useState<DigitalJournalEntry[]>([]);
  const [settings, setSettings] = useState<JournalSettings>({
    ownerId: 'aspirant-current',
    isPinLocked: false,
    hasPin: false,
    defaultTheme: 'warm-ivory',
    showReflectionSections: true,
  });

  const [isUnlocked, setIsUnlocked] = useState(true);
  const [activeModule, setActiveModule] = useState<JournalNavModule>('home');
  const [activeJournalId, setActiveJournalId] = useState<string | null>(null);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals
  const [isJournalModalOpen, setIsJournalModalOpen] = useState(false);
  const [editingJournal, setEditingJournal] = useState<DigitalJournal | null>(null);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({ isOpen: false, title: '', message: '', onConfirm: () => {} });

  // Bootstrap data
  useEffect(() => {
    let mounted = true;
    (async () => {
      const { payload } = await journalService.bootstrap();
      if (!mounted) return;
      setJournals(payload.journals);
      setFolders(payload.folders);
      setEntries(payload.entries);
      setSettings(payload.settings);
      setIsUnlocked(!payload.settings.isPinLocked);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Persist local cache whenever state changes
  useEffect(() => {
    if (loading) return;
    journalService.saveLocalCache({ journals, folders, entries, settings });
  }, [journals, folders, entries, settings, loading]);

  const handleUnlockPin = (enteredPin: string): boolean => {
    // Synchronous check for PinLockScreen UX + async server verification
    const localPin = localStorage.getItem('notutorr_journal_pin_fallback');
    if (localPin && localPin !== enteredPin) {
      return false;
    }
    journalService.verifyPin(enteredPin).then((valid) => {
      if (!valid) {
        setIsUnlocked(false);
      }
    });
    setIsUnlocked(true);
    return true;
  };

  // =========================================================================
  // JOURNAL CRUD
  // =========================================================================
  const handleSaveJournal = async (data: {
    name: string;
    description: string;
    icon: string;
    coverImage: string;
    theme: JournalThemeId;
    privacy: JournalPrivacyMode;
    creationMode: 'blank' | 'template';
    templateId?: JournalTemplateId;
  }) => {
    const now = new Date().toISOString();

    if (editingJournal) {
      const updated: DigitalJournal = {
        ...editingJournal,
        name: data.name,
        description: data.description,
        icon: data.icon,
        coverImage: data.coverImage,
        theme: data.theme,
        privacy: data.privacy,
        updatedAt: now,
      };
      setJournals((prev) => prev.map((j) => (j.id === editingJournal.id ? updated : j)));
      await journalService.updateJournal(editingJournal.id, updated);
      setEditingJournal(null);
      return;
    }

    const newJournal: DigitalJournal = {
      id: `j-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ownerId: settings.ownerId,
      name: data.name,
      description: data.description,
      icon: data.icon,
      coverImage: data.coverImage,
      theme: data.theme,
      privacy: data.privacy,
      isFavourite: false,
      isArchived: false,
      isDeleted: false,
      lastOpenedAt: now,
      createdAt: now,
      updatedAt: now,
    };

    setJournals((prev) => [newJournal, ...prev]);
    await journalService.createJournal(newJournal);

    if (data.creationMode === 'template' && data.templateId) {
      const tpl = JOURNAL_TEMPLATES.find((t) => t.id === data.templateId);
      if (tpl) {
        let firstFolderId: string | null = null;
        for (let i = 0; i < tpl.folders.length; i++) {
          const f: JournalFolder = {
            id: `jf-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 5)}`,
            journalId: newJournal.id,
            ownerId: settings.ownerId,
            parentId: null,
            name: tpl.folders[i],
            sortOrder: i,
            createdAt: now,
            updatedAt: now,
          };
          if (i === 0) firstFolderId = f.id;
          setFolders((prev) => [...prev, f]);
          await journalService.createFolder(f);
        }

        const starterEntry: DigitalJournalEntry = {
          id: `je-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          journalId: newJournal.id,
          folderId: firstFolderId,
          ownerId: settings.ownerId,
          title: tpl.starterTitle,
          entryDate: now.split('T')[0],
          contentHtml: tpl.starterHtml,
          contentText: tpl.starterTitle,
          mood: '',
          reflectionSections: { showReflections: settings.showReflectionSections },
          tags: [],
          attachments: [],
          isFavourite: false,
          isArchived: false,
          isDeleted: false,
          createdAt: now,
          updatedAt: now,
        };
        setEntries((prev) => [starterEntry, ...prev]);
        await journalService.saveEntry(starterEntry);
      }
    }

    setActiveJournalId(newJournal.id);
    setActiveModule('journals');
  };

  const handleOpenJournal = (journalId: string) => {
    const now = new Date().toISOString();
    setJournals((prev) =>
      prev.map((j) => (j.id === journalId ? { ...j, lastOpenedAt: now } : j))
    );
    journalService.updateJournal(journalId, { touchOpened: true });
    setActiveJournalId(journalId);
    setEditingEntryId(null);
    setActiveModule('journals');
    setMobileMenuOpen(false);
  };

  const handleDuplicateJournal = async (journal: DigitalJournal) => {
    const now = new Date().toISOString();
    const copy: DigitalJournal = {
      ...journal,
      id: `j-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${journal.name} (Copy)`,
      isFavourite: false,
      lastOpenedAt: now,
      createdAt: now,
      updatedAt: now,
    };
    setJournals((prev) => [copy, ...prev]);
    await journalService.createJournal(copy);
  };

  const handleToggleFavouriteJournal = async (journalId: string) => {
    const target = journals.find((j) => j.id === journalId);
    if (!target) return;
    const nextFav = !target.isFavourite;
    setJournals((prev) =>
      prev.map((j) => (j.id === journalId ? { ...j, isFavourite: nextFav } : j))
    );
    await journalService.updateJournal(journalId, { isFavourite: nextFav });
  };

  const handleArchiveJournal = async (journalId: string) => {
    setJournals((prev) =>
      prev.map((j) => (j.id === journalId ? { ...j, isArchived: true } : j))
    );
    if (activeJournalId === journalId) setActiveJournalId(null);
    await journalService.updateJournal(journalId, { isArchived: true });
  };

  const handleSoftDeleteJournal = async (journalId: string) => {
    setJournals((prev) =>
      prev.map((j) => (j.id === journalId ? { ...j, isDeleted: true } : j))
    );
    if (activeJournalId === journalId) setActiveJournalId(null);
    await journalService.updateJournal(journalId, { isDeleted: true });
  };

  const handleRestoreJournal = async (journalId: string) => {
    setJournals((prev) =>
      prev.map((j) =>
        j.id === journalId ? { ...j, isArchived: false, isDeleted: false } : j
      )
    );
    await journalService.updateJournal(journalId, { isArchived: false, isDeleted: false });
  };

  const handlePermanentDeleteJournal = (journalId: string) => {
    setConfirmState({
      isOpen: true,
      title: 'Delete Journal Permanently?',
      message: 'This will permanently delete the journal and all of its entries. This cannot be undone.',
      onConfirm: async () => {
        setJournals((prev) => prev.filter((j) => j.id !== journalId));
        setFolders((prev) => prev.filter((f) => f.journalId !== journalId));
        setEntries((prev) => prev.filter((e) => e.journalId !== journalId));
        await journalService.deleteJournalPermanently(journalId);
      },
    });
  };

  // =========================================================================
  // FOLDER CRUD
  // =========================================================================
  const handleCreateFolder = async (journalId: string, parentId: string | null, name: string) => {
    const now = new Date().toISOString();
    const folder: JournalFolder = {
      id: `jf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      journalId,
      ownerId: settings.ownerId,
      parentId,
      name,
      sortOrder: folders.length,
      createdAt: now,
      updatedAt: now,
    };
    setFolders((prev) => [...prev, folder]);
    await journalService.createFolder(folder);
  };

  const handleRenameFolder = async (folderId: string, name: string) => {
    setFolders((prev) => prev.map((f) => (f.id === folderId ? { ...f, name } : f)));
    await journalService.updateFolder(folderId, { name });
  };

  const handleDeleteFolder = async (folderId: string) => {
    setFolders((prev) => prev.filter((f) => f.id !== folderId && f.parentId !== folderId));
    setEntries((prev) =>
      prev.map((e) => (e.folderId === folderId ? { ...e, folderId: null } : e))
    );
    await journalService.deleteFolder(folderId);
  };

  // =========================================================================
  // ENTRY CRUD
  // =========================================================================
  const createAndOpenEntry = async (
    journalId: string,
    folderId: string | null = null,
    dateOverride?: string,
    initialTitle?: string,
    initialText?: string
  ) => {
    const now = new Date().toISOString();
    const newEntry: DigitalJournalEntry = {
      id: `je-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      journalId,
      folderId,
      ownerId: settings.ownerId,
      title: initialTitle || 'Untitled Entry',
      entryDate: dateOverride || now.split('T')[0],
      contentHtml: initialText ? `<p>${initialText}</p>` : '<p></p>',
      contentText: initialText || '',
      mood: '',
      reflectionSections: { showReflections: settings.showReflectionSections },
      tags: [],
      attachments: [],
      isFavourite: false,
      isArchived: false,
      isDeleted: false,
      createdAt: now,
      updatedAt: now,
    };
    setEntries((prev) => [newEntry, ...prev]);
    await journalService.saveEntry(newEntry);
    if (!initialText) {
      setEditingEntryId(newEntry.id);
    }
  };

  const handleSaveEntry = async (updated: DigitalJournalEntry): Promise<{ synced: boolean }> => {
    setEntries((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    return journalService.saveEntry(updated);
  };

  const handleArchiveEntry = async (entryId: string) => {
    const target = entries.find((e) => e.id === entryId);
    if (!target) return;
    const next = { ...target, isArchived: true, updatedAt: new Date().toISOString() };
    setEntries((prev) => prev.map((e) => (e.id === entryId ? next : e)));
    if (editingEntryId === entryId) setEditingEntryId(null);
    await journalService.saveEntry(next);
  };

  const handleSoftDeleteEntry = async (entryId: string) => {
    const target = entries.find((e) => e.id === entryId);
    if (!target) return;
    const next = { ...target, isDeleted: true, updatedAt: new Date().toISOString() };
    setEntries((prev) => prev.map((e) => (e.id === entryId ? next : e)));
    if (editingEntryId === entryId) setEditingEntryId(null);
    await journalService.saveEntry(next);
  };

  const handleRestoreEntry = async (entryId: string) => {
    const target = entries.find((e) => e.id === entryId);
    if (!target) return;
    const next = {
      ...target,
      isArchived: false,
      isDeleted: false,
      updatedAt: new Date().toISOString(),
    };
    setEntries((prev) => prev.map((e) => (e.id === entryId ? next : e)));
    await journalService.saveEntry(next);
  };

  const handlePermanentDeleteEntry = (entryId: string) => {
    setConfirmState({
      isOpen: true,
      title: 'Delete Entry Permanently?',
      message: 'This entry will be permanently erased and cannot be recovered.',
      onConfirm: async () => {
        setEntries((prev) => prev.filter((e) => e.id !== entryId));
        await journalService.deleteEntryPermanently(entryId);
      },
    });
  };

  // =========================================================================
  // SETTINGS, EXPORT & ACCOUNT DELETION
  // =========================================================================
  const handleSavePin = async (pin: string | null) => {
    if (pin) {
      localStorage.setItem('notutorr_journal_pin_fallback', pin);
      setSettings((s) => ({ ...s, isPinLocked: true, hasPin: true }));
      await journalService.updateSettings({ isPinLocked: true, pin });
    } else {
      localStorage.removeItem('notutorr_journal_pin_fallback');
      setSettings((s) => ({ ...s, isPinLocked: false, hasPin: false }));
      await journalService.updateSettings({ isPinLocked: false });
    }
  };

  const handleExportData = async () => {
    const payload = await journalService.exportAllData();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `notutorr-journal-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteAllAccountData = async () => {
    await journalService.deleteAllAccountData();
    setJournals([]);
    setFolders([]);
    setEntries([]);
    setActiveJournalId(null);
    setEditingEntryId(null);
  };

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-transparent text-[#A6B1C2] gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-[#3294FF]" />
        <span className="text-xs font-semibold">Opening your personal journal library...</span>
      </div>
    );
  }

  if (settings.isPinLocked && !isUnlocked) {
    return <JournalPinLockScreen onUnlock={handleUnlockPin} />;
  }

  const editingEntry = editingEntryId ? entries.find((e) => e.id === editingEntryId) || null : null;

  return (
    <div className="w-full h-full flex flex-col md:flex-row overflow-hidden bg-transparent text-[#F4F7FC]">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 border-b border-[#293A52] bg-[#101319] shrink-0">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 rounded-xl bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
          aria-label="Open Journal Navigation"
        >
          <Menu className="w-4 h-4" />
        </button>
        <span className="font-serif text-sm font-bold text-[#F4F7FC]">Personal Journal</span>
        <button
          type="button"
          onClick={() => {
            setEditingJournal(null);
            setIsJournalModalOpen(true);
          }}
          className="p-2 rounded-xl bg-[#1677F8] text-white"
          aria-label="Create Journal"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex h-full shrink-0">
        <JournalSidebar
          activeModule={activeModule}
          onSelectModule={(mod) => {
            setEditingEntryId(null);
            if (mod !== 'journals') setActiveJournalId(null);
            setActiveModule(mod);
          }}
          journals={journals}
          activeJournalId={activeJournalId}
          onOpenJournal={handleOpenJournal}
          onCreateJournal={() => {
            setEditingJournal(null);
            setIsJournalModalOpen(true);
          }}
          isPinLocked={settings.isPinLocked}
          onOpenSettings={() => setIsSettingsModalOpen(true)}
        />
      </div>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden bg-black/60 backdrop-blur-xs flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="relative h-full" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-3 right-3 z-10 w-7 h-7 rounded-lg bg-[#141B26] text-[#A6B1C2] flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <JournalSidebar
              activeModule={activeModule}
              onSelectModule={(mod) => {
                setEditingEntryId(null);
                if (mod !== 'journals') setActiveJournalId(null);
                setActiveModule(mod);
                setMobileMenuOpen(false);
              }}
              journals={journals}
              activeJournalId={activeJournalId}
              onOpenJournal={handleOpenJournal}
              onCreateJournal={() => {
                setEditingJournal(null);
                setIsJournalModalOpen(true);
                setMobileMenuOpen(false);
              }}
              isPinLocked={settings.isPinLocked}
              onOpenSettings={() => {
                setIsSettingsModalOpen(true);
                setMobileMenuOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {editingEntry ? (
          <JournalEditor
            key={editingEntry.id}
            entry={editingEntry}
            journals={journals}
            folders={folders}
            onBack={() => setEditingEntryId(null)}
            onSaveEntry={handleSaveEntry}
            onArchiveEntry={handleArchiveEntry}
            onDeleteEntry={handleSoftDeleteEntry}
          />
        ) : (
          <>
            {activeModule === 'home' && (
              <JournalDashboard
                journals={journals}
                entries={entries}
                onCreateJournal={() => {
                  setEditingJournal(null);
                  setIsJournalModalOpen(true);
                }}
                onContinueWriting={(id) => setEditingEntryId(id)}
                onOpenJournal={handleOpenJournal}
                onOpenEntry={(id) => setEditingEntryId(id)}
                onOpenCalendar={(dateStr) => {
                  if (dateStr) setSelectedDate(dateStr);
                  setActiveModule('calendar');
                }}
                onOpenExplore={() => setActiveModule('explore')}
                onOpenMyJournals={() => {
                  setActiveJournalId(null);
                  setActiveModule('journals');
                }}
                onQuickCapture={(jId, t, body) => createAndOpenEntry(jId, null, undefined, t, body)}
              />
            )}

            {activeModule === 'journals' && (
              <MyJournalsView
                journals={journals}
                folders={folders}
                entries={entries}
                activeJournalId={activeJournalId}
                onSelectJournal={(id) => setActiveJournalId(id)}
                onCreateJournal={() => {
                  setEditingJournal(null);
                  setIsJournalModalOpen(true);
                }}
                onEditJournal={(j) => {
                  setEditingJournal(j);
                  setIsJournalModalOpen(true);
                }}
                onDuplicateJournal={handleDuplicateJournal}
                onToggleFavouriteJournal={handleToggleFavouriteJournal}
                onArchiveJournal={handleArchiveJournal}
                onDeleteJournal={handleSoftDeleteJournal}
                onCreateFolder={handleCreateFolder}
                onRenameFolder={handleRenameFolder}
                onDeleteFolder={handleDeleteFolder}
                onNewEntry={(jId, fId) => createAndOpenEntry(jId, fId)}
                onOpenEntry={(id) => setEditingEntryId(id)}
              />
            )}

            {activeModule === 'calendar' && (
              <JournalCalendarView
                journals={journals}
                entries={entries}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                onOpenEntry={(id) => setEditingEntryId(id)}
                onNewEntry={(jId, d) => createAndOpenEntry(jId, null, d)}
              />
            )}

            {activeModule === 'explore' && (
              <JournalExploreView
                journals={journals}
                entries={entries}
                onOpenEntry={(id) => setEditingEntryId(id)}
              />
            )}

            {activeModule === 'archive' && (
              <JournalArchiveView
                journals={journals}
                entries={entries}
                onRestoreJournal={handleRestoreJournal}
                onPermanentDeleteJournal={handlePermanentDeleteJournal}
                onRestoreEntry={handleRestoreEntry}
                onPermanentDeleteEntry={handlePermanentDeleteEntry}
              />
            )}
          </>
        )}
      </div>

      {/* Modals */}
      <CreateEditJournalModal
        isOpen={isJournalModalOpen}
        onClose={() => {
          setIsJournalModalOpen(false);
          setEditingJournal(null);
        }}
        editingJournal={editingJournal}
        onSave={handleSaveJournal}
      />

      <JournalSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        settings={settings}
        onSavePin={handleSavePin}
        onExportData={handleExportData}
        onDeleteAllData={handleDeleteAllAccountData}
      />

      <DeleteConfirmModal
        isOpen={confirmState.isOpen}
        onClose={() => setConfirmState((s) => ({ ...s, isOpen: false }))}
        onConfirm={confirmState.onConfirm}
        title={confirmState.title}
        message={confirmState.message}
      />
    </div>
  );
};
