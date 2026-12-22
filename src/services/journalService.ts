import { apiClient } from './apiClient';
import type {
  DigitalJournal,
  DigitalJournalEntry,
  JournalBootstrapPayload,
  JournalFolder,
  JournalSettings,
  JournalThemeId,
  JournalTemplateId,
} from '../types/journal';

const CACHE_KEY = 'notutorr_digital_journal_cache_v2';
const PENDING_QUEUE_KEY = 'notutorr_digital_journal_pending_v2';

export interface JournalThemeMeta {
  id: JournalThemeId;
  name: string;
  description: string;
  paperClass: string;
  textClass: string;
  mutedClass: string;
  borderClass: string;
  accentClass: string;
}

export const JOURNAL_THEMES: JournalThemeMeta[] = [
  {
    id: 'warm-ivory',
    name: 'Warm Ivory Paper',
    description: 'Soft cream paper for calm, long-form writing',
    paperClass: 'bg-[#FAF7F2]',
    textClass: 'text-[#1E1C1A]',
    mutedClass: 'text-[#6E675F]',
    borderClass: 'border-[#E6DFD5]',
    accentClass: 'text-[#1677F8]',
  },
  {
    id: 'classic-paper',
    name: 'Classic White',
    description: 'Crisp editorial white writing surface',
    paperClass: 'bg-white',
    textClass: 'text-[#171A21]',
    mutedClass: 'text-[#64748B]',
    borderClass: 'border-[#E2E8F0]',
    accentClass: 'text-[#1677F8]',
  },
  {
    id: 'sage-mist',
    name: 'Sage Mist',
    description: 'Gentle botanical tint for mindful reflection',
    paperClass: 'bg-[#F3F7F4]',
    textClass: 'text-[#1B2620]',
    mutedClass: 'text-[#5A6E63]',
    borderClass: 'border-[#D7E3DC]',
    accentClass: 'text-[#0D9488]',
  },
  {
    id: 'midnight-navy',
    name: 'Midnight Navy',
    description: 'Low-glare dark writing canvas for night sessions',
    paperClass: 'bg-[#141B26]',
    textClass: 'text-[#F4F7FC]',
    mutedClass: 'text-[#A6B1C2]',
    borderClass: 'border-[#293A52]',
    accentClass: 'text-[#3294FF]',
  },
  {
    id: 'slate-minimal',
    name: 'Slate Minimal',
    description: 'Focused charcoal surface with clean contrast',
    paperClass: 'bg-[#181C23]',
    textClass: 'text-[#F1F5F9]',
    mutedClass: 'text-[#94A3B8]',
    borderClass: 'border-[#2D3544]',
    accentClass: 'text-[#38BDF8]',
  },
];

export const JOURNAL_TEMPLATES: Array<{
  id: JournalTemplateId;
  name: string;
  icon: string;
  description: string;
  folders: string[];
  starterTitle: string;
  starterHtml: string;
}> = [
  {
    id: 'daily-reflection',
    name: 'Daily Reflection',
    icon: '🪶',
    description: 'Structured daily check-ins with morning intentions and evening review.',
    folders: ['Morning Pages', 'Evening Review', 'Weekly Highlights'],
    starterTitle: 'First Daily Reflection',
    starterHtml:
      '<h2>Today&apos;s Intention</h2><p>What matters most today? Keep it simple and honest.</p><blockquote>&ldquo;Clarity comes from writing things down.&rdquo;</blockquote><h3>Key Moments</h3><ul><li><p>One thing I appreciated today...</p></li></ul>',
  },
  {
    id: 'gratitude-log',
    name: 'Gratitude & Mindfulness',
    icon: '🌿',
    description: 'A quiet space to notice small joys, calm moments, and perspective.',
    folders: ['Gratitude Notes', 'Quiet Moments'],
    starterTitle: 'Moments of Gratitude',
    starterHtml:
      '<h2>Three Small Things</h2><ol><li><p>A peaceful moment from today...</p></li><li><p>Someone who helped or inspired me...</p></li><li><p>Something I am looking forward to...</p></li></ol>',
  },
  {
    id: 'reading-notes',
    name: 'Reading & Ideas',
    icon: '📚',
    description: 'Capture book highlights, essays, quotes, and personal takeaways.',
    folders: ['Books', 'Essays & Articles', 'Favorite Quotes'],
    starterTitle: 'Reading Notes & Takeaways',
    starterHtml:
      '<h2>Core Idea</h2><p>Summarize the main insight in your own words.</p><blockquote>&ldquo;Paste a memorable quote here.&rdquo;</blockquote>',
  },
  {
    id: 'travel-diary',
    name: 'Travel & Solitude',
    icon: '✈️',
    description: 'Preserve places visited, itineraries, photos, and stories on the road.',
    folders: ['Trips', 'Places to Visit'],
    starterTitle: 'Journey Log',
    starterHtml:
      '<h2>Where I Went</h2><p>Describe the atmosphere, people, and small details you want to remember years from now.</p>',
  },
  {
    id: 'study-log',
    name: 'Preparation & Growth',
    icon: '🎯',
    description: 'Track personal breakthroughs, mental clarity, and long-term milestones.',
    folders: ['Milestones', 'Lessons Learned', 'Mock Reflections'],
    starterTitle: 'Preparation Mindset Note',
    starterHtml:
      '<h2>What Worked Well</h2><p>Note the habits and focus blocks that gave you momentum today.</p>',
  },
];

export const JOURNAL_COVER_PRESETS = [
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=1200&auto=format&fit=crop',
];

export const JOURNAL_ICON_PRESETS = [
  '📔', '🪶', '📚', '🌿', '✨', '🌙', '☀️', '✈️', '🎯', '💭', '🕯️', '🏡', '🎨', '🌊', '🏔️', '💖',
];

export const MOOD_OPTIONS = [
  { id: 'peaceful', emoji: '😌', label: 'Peaceful' },
  { id: 'grateful', emoji: '🙏', label: 'Grateful' },
  { id: 'inspired', emoji: '✨', label: 'Inspired' },
  { id: 'focused', emoji: '🎯', label: 'Focused' },
  { id: 'reflective', emoji: '🌙', label: 'Reflective' },
  { id: 'joyful', emoji: '☀️', label: 'Joyful' },
  { id: 'tired', emoji: '☕', label: 'Tired' },
  { id: 'calm', emoji: '🌊', label: 'Calm' },
];

function loadCache(): JournalBootstrapPayload | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveCache(payload: JournalBootstrapPayload): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage quota errors
  }
}

function createStarterWorkspace(ownerId = 'aspirant-current'): JournalBootstrapPayload {
  const now = new Date().toISOString();
  const today = now.split('T')[0];
  const jId = 'j-personal-main';
  return {
    journals: [
      {
        id: jId,
        ownerId,
        name: 'Personal Reflections',
        description: 'A quiet, private space for daily thoughts, gratitude, and life notes.',
        icon: '🪶',
        coverImage: JOURNAL_COVER_PRESETS[0],
        theme: 'warm-ivory',
        privacy: 'private',
        isFavourite: true,
        isArchived: false,
        isDeleted: false,
        lastOpenedAt: now,
        createdAt: now,
        updatedAt: now,
      },
    ],
    folders: [
      {
        id: 'jf-daily',
        journalId: jId,
        ownerId,
        parentId: null,
        name: 'Daily Pages',
        sortOrder: 0,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'jf-memories',
        journalId: jId,
        ownerId,
        parentId: null,
        name: 'Memorable Moments',
        sortOrder: 1,
        createdAt: now,
        updatedAt: now,
      },
    ],
    entries: [
      {
        id: 'je-welcome',
        journalId: jId,
        folderId: 'jf-daily',
        ownerId,
        title: 'Welcome to Your Personal Digital Library',
        entryDate: today,
        contentHtml:
          '<p>This is your private digital journal inside Notutorr. Create as many independent journals as you like, organize them with folders and tags, and write without distractions.</p><blockquote>&ldquo;A journal is a quiet conversation with yourself across time.&rdquo;</blockquote>',
        contentText:
          'This is your private digital journal inside Notutorr. Create as many independent journals as you like, organize them with folders and tags, and write without distractions.',
        mood: 'peaceful',
        reflectionSections: {
          showReflections: true,
          gratitude: 'A calm space to think clearly and preserve memories.',
          reflection: '',
          learned: '',
          memories: '',
        },
        tags: ['welcome', 'mindfulness'],
        attachments: [],
        isFavourite: true,
        isArchived: false,
        isDeleted: false,
        createdAt: now,
        updatedAt: now,
      },
    ],
    settings: {
      ownerId,
      isPinLocked: false,
      hasPin: false,
      defaultTheme: 'warm-ivory',
      showReflectionSections: true,
    },
  };
}

interface PendingEntryOp {
  entry: DigitalJournalEntry;
  queuedAt: number;
}

function getPendingQueue(): PendingEntryOp[] {
  try {
    const raw = localStorage.getItem(PENDING_QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setPendingQueue(ops: PendingEntryOp[]): void {
  try {
    localStorage.setItem(PENDING_QUEUE_KEY, JSON.stringify(ops));
  } catch {}
}

export const journalService = {
  loadLocalCache(): JournalBootstrapPayload | null {
    return loadCache();
  },

  saveLocalCache(payload: JournalBootstrapPayload): void {
    saveCache(payload);
  },

  async flushPendingSaves(): Promise<number> {
    const queue = getPendingQueue();
    if (queue.length === 0) return 0;
    const remaining: PendingEntryOp[] = [];
    let synced = 0;
    for (const op of queue) {
      try {
        await apiClient.put(`/journal/entries/${op.entry.id}`, op.entry);
        synced += 1;
      } catch {
        remaining.push(op);
      }
    }
    setPendingQueue(remaining);
    return synced;
  },

  queuePendingEntry(entry: DigitalJournalEntry): void {
    const queue = getPendingQueue().filter((item) => item.entry.id !== entry.id);
    queue.push({ entry, queuedAt: Date.now() });
    setPendingQueue(queue);
  },

  getPendingCount(): number {
    return getPendingQueue().length;
  },

  async bootstrap(): Promise<{ payload: JournalBootstrapPayload; source: 'server' | 'cache' }> {
    await this.flushPendingSaves().catch(() => 0);
    try {
      const res = await apiClient.get<{ success: boolean; source: string; data: JournalBootstrapPayload | null }>('/journal/bootstrap');
      if (res.success && res.data) {
        if (res.data.journals.length === 0 && res.data.entries.length === 0) {
          const cached = loadCache();
          if (cached && cached.journals.length > 0) {
            return { payload: cached, source: 'cache' };
          }
          const starter = createStarterWorkspace(res.data.settings.ownerId);
          saveCache(starter);
          // Seed starter journal in backend asynchronously
          await apiClient.post('/journal/journals', starter.journals[0]).catch(() => {});
          for (const f of starter.folders) {
            await apiClient.post('/journal/folders', f).catch(() => {});
          }
          for (const e of starter.entries) {
            await apiClient.put(`/journal/entries/${e.id}`, e).catch(() => {});
          }
          return { payload: starter, source: 'server' };
        }
        saveCache(res.data);
        return { payload: res.data, source: 'server' };
      }
    } catch {
      // Fallback to local cache
    }
    const cached = loadCache();
    if (cached) return { payload: cached, source: 'cache' };
    const starter = createStarterWorkspace();
    saveCache(starter);
    return { payload: starter, source: 'cache' };
  },

  async createJournal(journal: DigitalJournal): Promise<void> {
    try {
      await apiClient.post('/journal/journals', journal);
    } catch {
      // Local cache already updated by caller
    }
  },

  async updateJournal(id: string, patch: Partial<DigitalJournal> & { touchOpened?: boolean }): Promise<void> {
    try {
      await apiClient.patch(`/journal/journals/${id}`, patch);
    } catch {
      // Local cache already updated by caller
    }
  },

  async deleteJournalPermanently(id: string): Promise<void> {
    try {
      await apiClient.delete(`/journal/journals/${id}`);
    } catch {}
  },

  async createFolder(folder: JournalFolder): Promise<void> {
    try {
      await apiClient.post('/journal/folders', folder);
    } catch {}
  },

  async updateFolder(id: string, patch: Partial<JournalFolder>): Promise<void> {
    try {
      await apiClient.patch(`/journal/folders/${id}`, patch);
    } catch {}
  },

  async deleteFolder(id: string): Promise<void> {
    try {
      await apiClient.delete(`/journal/folders/${id}`);
    } catch {}
  },

  async saveEntry(entry: DigitalJournalEntry): Promise<{ synced: boolean }> {
    try {
      await apiClient.put(`/journal/entries/${entry.id}`, entry);
      const remaining = getPendingQueue().filter((q) => q.entry.id !== entry.id);
      setPendingQueue(remaining);
      return { synced: true };
    } catch {
      this.queuePendingEntry(entry);
      return { synced: false };
    }
  },

  async deleteEntryPermanently(id: string): Promise<void> {
    try {
      await apiClient.delete(`/journal/entries/${id}`);
    } catch {}
  },

  async uploadFile(file: File): Promise<{ fileName: string; fileUrl: string; mimeType: string; fileSize: number }> {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });

    try {
      const res = await apiClient.post<{
        success: boolean;
        data: { fileName: string; fileUrl: string; mimeType: string; fileSize: number };
      }>('/journal/upload', {
        fileName: file.name,
        dataUrl,
        mimeType: file.type,
      });
      if (res.success && res.data) return res.data;
    } catch {
      // Fallback to local data URL if offline
    }
    return {
      fileName: file.name,
      fileUrl: dataUrl,
      mimeType: file.type || 'application/octet-stream',
      fileSize: file.size,
    };
  },

  async updateSettings(patch: Partial<JournalSettings> & { pin?: string }): Promise<void> {
    try {
      await apiClient.patch('/journal/settings', patch);
    } catch {}
  },

  async verifyPin(pin: string): Promise<boolean> {
    try {
      const res = await apiClient.post<{ success: boolean; valid: boolean }>('/journal/verify-pin', { pin });
      return Boolean(res.valid);
    } catch {
      const localPin = localStorage.getItem('notutorr_journal_pin_fallback');
      return !localPin || localPin === pin;
    }
  },

  async exportAllData(): Promise<any> {
    try {
      const res = await apiClient.get<{ success: boolean; data: any }>('/journal/export');
      if (res.success && res.data) return res;
    } catch {}
    return {
      success: true,
      exportedAt: new Date().toISOString(),
      source: 'local-cache',
      data: loadCache(),
    };
  },

  async deleteAllAccountData(): Promise<void> {
    localStorage.removeItem(CACHE_KEY);
    localStorage.removeItem(PENDING_QUEUE_KEY);
    try {
      await apiClient.delete('/journal/account-data');
    } catch {}
  },
};
