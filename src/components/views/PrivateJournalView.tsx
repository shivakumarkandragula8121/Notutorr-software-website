import React, { useState, useEffect } from 'react';
import {
  JournalEntryFull,
  JournalEvent,
  MemoryItem,
  JournalCollection,
  JournalPreferences,
} from '../../types/journal';
import {
  JOURNAL_STORAGE_KEYS,
} from '../../utils/journalUtils';
import {
  initialJournalEntriesFull,
  initialEvents,
  initialMemories,
  initialCollections,
} from '../../data/journalData';
import { JournalSidebar, JournalSubModule } from './journal/JournalSidebar';
import { JournalDashboard } from './journal/JournalDashboard';
import { JournalEditor } from './journal/JournalEditor';
import { JournalCalendarView } from './journal/JournalCalendarView';
import { JournalEventsView } from './journal/JournalEventsView';
import { JournalMemoriesView } from './journal/JournalMemoriesView';
import { JournalArchiveView } from './journal/JournalArchiveView';
import { JournalPinLockScreen } from './journal/JournalPinLockScreen';
import { JournalPinLockModal } from './journal/JournalPinLockModal';
import { AddEditEventModal } from './journal/AddEditEventModal';
import { AddMemoryModal } from './journal/AddMemoryModal';
import { AddEditCollectionModal } from './journal/AddEditCollectionModal';
import { DeleteConfirmModal } from './skills/DeleteConfirmModal';

interface PrivateJournalViewProps {
  onSyncWithHome?: (entries: JournalEntryFull[]) => void;
}

export const PrivateJournalView: React.FC<PrivateJournalViewProps> = ({ onSyncWithHome }) => {
  // 1. Collections State
  const [collections, setCollections] = useState<JournalCollection[]>(() => {
    try {
      const saved = localStorage.getItem(JOURNAL_STORAGE_KEYS.COLLECTIONS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return initialCollections;
  });

  // 2. Entries State
  const [entries, setEntries] = useState<JournalEntryFull[]>(() => {
    try {
      const saved = localStorage.getItem(JOURNAL_STORAGE_KEYS.ENTRIES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return initialJournalEntriesFull;
  });

  // 3. Events State
  const [events, setEvents] = useState<JournalEvent[]>(() => {
    try {
      const saved = localStorage.getItem(JOURNAL_STORAGE_KEYS.EVENTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return initialEvents;
  });

  // 4. Memories State
  const [memories, setMemories] = useState<MemoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(JOURNAL_STORAGE_KEYS.MEMORIES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return initialMemories;
  });

  // 5. Preferences (PIN Lock) State
  const [preferences, setPreferences] = useState<JournalPreferences>(() => {
    try {
      const saved = localStorage.getItem(JOURNAL_STORAGE_KEYS.PREFERENCES);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...parsed,
          isUnlocked: !parsed.isPinLocked, // require PIN on fresh reload if lock is enabled
        };
      }
    } catch {}
    return {
      isPinLocked: false,
      isUnlocked: true,
      autoSaveIntervalSeconds: 2,
    };
  });

  // Persistence Effects
  useEffect(() => {
    try {
      localStorage.setItem(JOURNAL_STORAGE_KEYS.COLLECTIONS, JSON.stringify(collections));
    } catch {}
  }, [collections]);

  useEffect(() => {
    try {
      localStorage.setItem(JOURNAL_STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
      if (onSyncWithHome) onSyncWithHome(entries);
    } catch {}
  }, [entries, onSyncWithHome]);

  useEffect(() => {
    try {
      localStorage.setItem(JOURNAL_STORAGE_KEYS.EVENTS, JSON.stringify(events));
    } catch {}
  }, [events]);

  useEffect(() => {
    try {
      localStorage.setItem(JOURNAL_STORAGE_KEYS.MEMORIES, JSON.stringify(memories));
    } catch {}
  }, [memories]);

  useEffect(() => {
    try {
      localStorage.setItem(
        JOURNAL_STORAGE_KEYS.PREFERENCES,
        JSON.stringify({
          isPinLocked: preferences.isPinLocked,
          pinCode: preferences.pinCode,
        })
      );
    } catch {}
  }, [preferences]);

  // View Navigation
  const [activeSubModule, setActiveSubModule] = useState<JournalSubModule>('dashboard');
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Editor states
  const [activeEditingEntry, setActiveEditingEntry] = useState<JournalEntryFull | null>(null);
  const [editorInitialDraft, setEditorInitialDraft] = useState<string | undefined>(undefined);
  const [editorTargetDate, setEditorTargetDate] = useState<string | undefined>(undefined);

  // Modals state
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<JournalEvent | null>(null);
  const [eventDefaultDate, setEventDefaultDate] = useState<string | undefined>(undefined);

  const [isMemoryModalOpen, setIsMemoryModalOpen] = useState(false);
  const [isCollectionModalOpen, setIsCollectionModalOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState<JournalCollection | null>(null);

  const [isPinModalOpen, setIsPinModalOpen] = useState(false);

  const [deleteConfirmConfig, setDeleteConfirmConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // --- Lock Handler ---
  const handleUnlockWithPin = (enteredPin: string): boolean => {
    if (enteredPin === preferences.pinCode) {
      setPreferences((prev) => ({ ...prev, isUnlocked: true }));
      return true;
    }
    return false;
  };

  const handleSavePin = (pin: string | null) => {
    if (pin) {
      setPreferences({
        isPinLocked: true,
        pinCode: pin,
        isUnlocked: true,
        autoSaveIntervalSeconds: 2,
      });
    } else {
      setPreferences({
        isPinLocked: false,
        pinCode: undefined,
        isUnlocked: true,
        autoSaveIntervalSeconds: 2,
      });
    }
  };

  // --- Entry Handlers ---
  const handleOpenEditor = (date?: string, initialDraft?: string) => {
    setActiveEditingEntry(null);
    setEditorTargetDate(date || selectedDate);
    setEditorInitialDraft(initialDraft);
    setActiveSubModule('editor');
  };

  const handleOpenExistingEntry = (entryId: string) => {
    const found = entries.find((e) => e.id === entryId);
    if (found) {
      setActiveEditingEntry(found);
      setEditorTargetDate(found.date);
      setEditorInitialDraft(undefined);
      setActiveSubModule('editor');
    }
  };

  const handleSaveEntry = (savedEntry: JournalEntryFull) => {
    setEntries((prev) => {
      const exists = prev.some((e) => e.id === savedEntry.id);
      if (exists) {
        return prev.map((e) => (e.id === savedEntry.id ? savedEntry : e));
      }
      return [savedEntry, ...prev];
    });
  };

  const handleDuplicateEntry = (entry: JournalEntryFull) => {
    const duplicated: JournalEntryFull = {
      ...entry,
      id: `entry-${Date.now()}`,
      title: `${entry.title} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setEntries((prev) => [duplicated, ...prev]);
  };

  const handleDeleteEntry = (entryId: string) => {
    setDeleteConfirmConfig({
      isOpen: true,
      title: 'Delete Journal Entry?',
      message: 'Are you sure you want to delete this journal reflection? This cannot be undone.',
      onConfirm: () => {
        setEntries((prev) => prev.filter((e) => e.id !== entryId));
        if (activeEditingEntry?.id === entryId) {
          setActiveSubModule('dashboard');
        }
      },
    });
  };

  // --- Event Handlers ---
  const handleOpenNewEvent = (date?: string) => {
    setEditingEvent(null);
    setEventDefaultDate(date || selectedDate);
    setIsEventModalOpen(true);
  };

  const handleSaveEvent = (data: Partial<JournalEvent>) => {
    if (editingEvent) {
      setEvents((prev) =>
        prev.map((ev) => (ev.id === editingEvent.id ? ({ ...ev, ...data } as JournalEvent) : ev))
      );
    } else {
      const newEvt: JournalEvent = {
        id: `evt-${Date.now()}`,
        title: data.title || '',
        date: data.date || selectedDate,
        time: data.time,
        description: data.description,
        category: data.category || 'Other',
        coverImage: data.coverImage,
        websiteUrl: data.websiteUrl,
        reminderEnabled: data.reminderEnabled ?? true,
        createdAt: new Date().toISOString(),
      };
      setEvents((prev) => [newEvt, ...prev]);
    }
    setEditingEvent(null);
  };

  const handleDeleteEvent = (eventId: string) => {
    setDeleteConfirmConfig({
      isOpen: true,
      title: 'Delete Event?',
      message: 'Are you sure you want to remove this important event from your calendar?',
      onConfirm: () => {
        setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
      },
    });
  };

  // --- Memory Handlers ---
  const handleSaveMemory = (data: Partial<MemoryItem>) => {
    const newMem: MemoryItem = {
      id: `mem-${Date.now()}`,
      title: data.title || 'Untitled Memory',
      imageUrl: data.imageUrl || '',
      date: data.date || selectedDate,
      caption: data.caption,
      location: data.location,
      stickers: data.stickers || ['✨'],
      createdAt: new Date().toISOString(),
    };
    setMemories((prev) => [newMem, ...prev]);
  };

  const handleDeleteMemory = (memoryId: string) => {
    setDeleteConfirmConfig({
      isOpen: true,
      title: 'Delete Memory?',
      message: 'Are you sure you want to delete this photo from your memory album?',
      onConfirm: () => {
        setMemories((prev) => prev.filter((m) => m.id !== memoryId));
      },
    });
  };

  // --- Collection Handlers ---
  const handleSaveCollection = (data: { name: string; icon: string; color: string }) => {
    if (editingCollection) {
      setCollections((prev) =>
        prev.map((c) => (c.id === editingCollection.id ? { ...c, ...data } : c))
      );
    } else {
      const newCol: JournalCollection = {
        id: `col-${Date.now()}`,
        name: data.name,
        icon: data.icon,
        color: data.color,
        isCustom: true,
      };
      setCollections((prev) => [...prev, newCol]);
    }
    setEditingCollection(null);
  };

  const handleDeleteCollection = (colId: string) => {
    setDeleteConfirmConfig({
      isOpen: true,
      title: 'Delete Collection?',
      message: 'Are you sure you want to delete this collection category?',
      onConfirm: () => {
        setCollections((prev) => prev.filter((c) => c.id !== colId));
        if (selectedCollectionId === colId) {
          setSelectedCollectionId(null);
        }
      },
    });
  };

  // If locked, render lock screen
  if (preferences.isPinLocked && !preferences.isUnlocked) {
    return <JournalPinLockScreen onUnlock={handleUnlockWithPin} />;
  }

  return (
    <div className="w-full h-full flex overflow-hidden bg-[#FAF8F5]">
      {/* LEFT SIDEBAR (Fixed 3-Column Navigation) */}
      <JournalSidebar
        activeModule={activeSubModule}
        onSelectModule={(mod) => {
          if (mod === 'editor') {
            handleOpenEditor();
          } else {
            setActiveSubModule(mod);
          }
        }}
        collections={collections}
        selectedCollectionId={selectedCollectionId}
        onSelectCollection={(colId) => {
          setSelectedCollectionId(colId);
          setActiveSubModule('archive');
        }}
        onAddCollection={() => {
          setEditingCollection(null);
          setIsCollectionModalOpen(true);
        }}
        onEditCollection={(col) => {
          setEditingCollection(col);
          setIsCollectionModalOpen(true);
        }}
        onDeleteCollection={handleDeleteCollection}
        isPinLocked={preferences.isPinLocked}
        onOpenPinSettings={() => setIsPinModalOpen(true)}
      />

      {/* CENTER & RIGHT AREAS ACCORDING TO SUBMODULE */}
      <div className="flex-1 flex overflow-hidden">
        {activeSubModule === 'dashboard' && (
          <JournalDashboard
            entries={entries}
            events={events}
            memories={memories}
            collections={collections}
            onOpenEditor={handleOpenEditor}
            onOpenEntry={handleOpenExistingEntry}
            onDeleteEntry={handleDeleteEntry}
            onDuplicateEntry={handleDuplicateEntry}
            onOpenCalendar={(d) => {
              if (d) setSelectedDate(d);
              setActiveSubModule('calendar');
            }}
            onOpenEvents={() => setActiveSubModule('events')}
            onOpenMemories={() => setActiveSubModule('memories')}
            onOpenArchive={() => setActiveSubModule('archive')}
            onAddNewEvent={() => handleOpenNewEvent()}
            onSelectDate={setSelectedDate}
            selectedDate={selectedDate}
          />
        )}

        {activeSubModule === 'editor' && (
          <JournalEditor
            entry={activeEditingEntry}
            targetDate={editorTargetDate}
            initialDraft={editorInitialDraft}
            collections={collections}
            onBack={() => setActiveSubModule('dashboard')}
            onSaveEntry={handleSaveEntry}
            onDeleteEntry={handleDeleteEntry}
          />
        )}

        {activeSubModule === 'calendar' && (
          <JournalCalendarView
            entries={entries}
            events={events}
            memories={memories}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onOpenEditor={(d) => handleOpenEditor(d)}
            onOpenEntry={handleOpenExistingEntry}
            onDeleteEntry={handleDeleteEntry}
            onAddNewEvent={(d) => handleOpenNewEvent(d)}
          />
        )}

        {activeSubModule === 'events' && (
          <JournalEventsView
            events={events}
            onAddNewEvent={() => handleOpenNewEvent()}
            onEditEvent={(evt) => {
              setEditingEvent(evt);
              setIsEventModalOpen(true);
            }}
            onDeleteEvent={handleDeleteEvent}
          />
        )}

        {activeSubModule === 'memories' && (
          <JournalMemoriesView
            memories={memories}
            onAddNewMemory={() => setIsMemoryModalOpen(true)}
            onDeleteMemory={handleDeleteMemory}
          />
        )}

        {activeSubModule === 'archive' && (
          <JournalArchiveView
            entries={entries}
            collections={collections}
            selectedCollectionId={selectedCollectionId}
            onSelectCollection={setSelectedCollectionId}
            onOpenEntry={handleOpenExistingEntry}
            onDeleteEntry={handleDeleteEntry}
            onDuplicateEntry={handleDuplicateEntry}
            onOpenEditor={() => handleOpenEditor()}
          />
        )}
      </div>

      {/* MODALS */}
      <AddEditEventModal
        isOpen={isEventModalOpen}
        onClose={() => {
          setIsEventModalOpen(false);
          setEditingEvent(null);
        }}
        onSave={handleSaveEvent}
        editingEvent={editingEvent}
        defaultDate={eventDefaultDate}
      />

      <AddMemoryModal
        isOpen={isMemoryModalOpen}
        onClose={() => setIsMemoryModalOpen(false)}
        onSave={handleSaveMemory}
        defaultDate={selectedDate}
      />

      <AddEditCollectionModal
        isOpen={isCollectionModalOpen}
        onClose={() => {
          setIsCollectionModalOpen(false);
          setEditingCollection(null);
        }}
        onSave={handleSaveCollection}
        editingCollection={editingCollection}
      />

      <JournalPinLockModal
        isOpen={isPinModalOpen}
        onClose={() => setIsPinModalOpen(false)}
        onSavePin={handleSavePin}
        isCurrentlyLocked={preferences.isPinLocked}
      />

      <DeleteConfirmModal
        isOpen={deleteConfirmConfig.isOpen}
        onClose={() => setDeleteConfirmConfig((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={deleteConfirmConfig.onConfirm}
        title={deleteConfirmConfig.title}
        message={deleteConfirmConfig.message}
      />
    </div>
  );
};
