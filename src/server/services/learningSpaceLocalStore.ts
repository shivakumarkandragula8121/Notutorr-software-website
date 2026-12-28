import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';

export type LearningSpaceTrack = 'study-material' | 'ncert' | 'optional';

function resolveLocalTrack(track?: string, id?: string): LearningSpaceTrack {
  if (track === 'optional' || String(id || '').startsWith('opt-')) return 'optional';
  if (track === 'ncert' || String(id || '').startsWith('ncert-')) return 'ncert';
  return 'study-material';
}

export interface LocalLsSubject {
  id: string;
  paperId?: string;
  name: string;
  paperName: string;
  paperNumber: string;
  paperCode: string;
  track?: LearningSpaceTrack;
  classRange?: string;
  prelimsWeightageMarks: string;
  mainsWeightageMarks: string;
  estimatedHours: number;
  description: string;
  sortOrder: number;
  isPublished: boolean;
  isDeleted?: boolean;
  metadata?: Record<string, any>;
}

export interface LocalLsModule {
  id: string;
  subjectId: string;
  moduleNumber: string;
  title: string;
  description: string;
  estimatedHours: number;
  sortOrder: number;
}

export type ResourceToggleMap = {
  video?: boolean;
  notes?: boolean;
  'revision-notes'?: boolean;
  pyqs?: boolean;
  mcqs?: boolean;
};

export interface LocalLsChapter {
  id: string;
  subjectId: string;
  moduleId: string;
  chapterNumber: string;
  title: string;
  description: string;
  sortOrder: number;
  resourceToggles?: ResourceToggleMap;
}

export interface LocalLsResource {
  id: string;
  chapterId: string;
  resourceType: 'video' | 'notes' | 'revision-notes' | 'pyqs' | 'mcqs';
  title: string;
  payload: Record<string, any>;
  status: 'draft' | 'published';
  updatedAt: string;
}

interface LearningSpaceLocalSchema {
  subjects: LocalLsSubject[];
  modules: LocalLsModule[];
  chapters: LocalLsChapter[];
  resources: LocalLsResource[];
}

const DATA_DIR =
  process.env.NOTUTORR_DATA_DIR ||
  (process.cwd().includes('hbuilds')
    ? path.join(os.tmpdir(), 'notutorr-data')
    : path.resolve(process.cwd(), 'data'));
const LS_DIR = path.join(DATA_DIR, 'learning-space');
const LS_FILES_DIR = path.join(LS_DIR, 'files');
const LS_FILE = path.join(LS_DIR, 'learning_space_store.json');

function ensureDir(): void {
  if (!fs.existsSync(LS_DIR)) {
    fs.mkdirSync(LS_DIR, { recursive: true });
  }
  if (!fs.existsSync(LS_FILES_DIR)) {
    fs.mkdirSync(LS_FILES_DIR, { recursive: true });
  }
}

function loadStore(): LearningSpaceLocalSchema {
  ensureDir();
  try {
    if (fs.existsSync(LS_FILE)) {
      const raw = fs.readFileSync(LS_FILE, 'utf-8').replace(/^\uFEFF/, '');
      const parsed = JSON.parse(raw);
      return {
        subjects: Array.isArray(parsed.subjects) ? parsed.subjects : [],
        modules: Array.isArray(parsed.modules) ? parsed.modules : [],
        chapters: Array.isArray(parsed.chapters) ? parsed.chapters : [],
        resources: Array.isArray(parsed.resources) ? parsed.resources : [],
      };
    }
  } catch (err) {
    console.warn('[LearningSpaceLocalStore] Failed to load, starting fresh:', err);
  }
  return { subjects: [], modules: [], chapters: [], resources: [] };
}

function saveStore(store: LearningSpaceLocalSchema): void {
  ensureDir();
  fs.writeFileSync(LS_FILE, JSON.stringify(store, null, 2), 'utf-8');
}

export const learningSpaceLocalStore = {
  saveUploadedDocument(originalName: string, buffer: Buffer): { fileId: string; storedName: string; fileUrl: string; fileType: 'docx' | 'pdf'; sizeBytes: number } {
    ensureDir();
    const extRaw = path.extname(originalName || '').toLowerCase();
    const fileType: 'docx' | 'pdf' = extRaw === '.pdf' ? 'pdf' : 'docx';
    const ext = fileType === 'pdf' ? '.pdf' : '.docx';
    const fileId = `doc-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
    const storedName = `${fileId}${ext}`;
    const fullPath = path.join(LS_FILES_DIR, storedName);
    fs.writeFileSync(fullPath, buffer);
    return {
      fileId,
      storedName,
      fileUrl: `/api/learning-space/files/${storedName}`,
      fileType,
      sizeBytes: buffer.length,
    };
  },

  resolveUploadedDocumentPath(storedName: string): string | null {
    ensureDir();
    // Strict basename check to prevent path traversal
    const safeName = path.basename(storedName || '');
    if (!safeName || !/^[a-zA-Z0-9._-]+$/.test(safeName)) return null;
    const fullPath = path.join(LS_FILES_DIR, safeName);
    if (!fs.existsSync(fullPath)) return null;
    return fullPath;
  },

  getAll() {
    return loadStore();
  },

  upsertSubject(input: Partial<LocalLsSubject> & { name: string }): LocalLsSubject {
    const store = loadStore();
    const id =
      (input.id && String(input.id).trim()) ||
      input.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') ||
      `sub-${Date.now()}`;

    const idx = store.subjects.findIndex((s) => s.id === id);
    const record: LocalLsSubject = {
      id,
      paperId: input.paperId || store.subjects[idx]?.paperId || 'gs-1',
      name: input.name.trim(),
      paperName: input.paperName || store.subjects[idx]?.paperName || 'General Studies',
      paperNumber: input.paperNumber || store.subjects[idx]?.paperNumber || 'Paper I',
      paperCode: input.paperCode || store.subjects[idx]?.paperCode || 'GS Paper 1',
      track: resolveLocalTrack(input.track || store.subjects[idx]?.track, id),
      classRange: input.classRange ?? store.subjects[idx]?.classRange ?? '',
      prelimsWeightageMarks: input.prelimsWeightageMarks || store.subjects[idx]?.prelimsWeightageMarks || '15-20 Marks',
      mainsWeightageMarks: input.mainsWeightageMarks || store.subjects[idx]?.mainsWeightageMarks || '25-35 Marks',
      estimatedHours: Number(input.estimatedHours ?? store.subjects[idx]?.estimatedHours ?? 30),
      description: input.description ?? store.subjects[idx]?.description ?? '',
      sortOrder: Number(input.sortOrder ?? store.subjects[idx]?.sortOrder ?? store.subjects.length),
      isPublished: input.isPublished !== false,
      isDeleted: false,
      metadata: input.metadata || store.subjects[idx]?.metadata || {},
    };

    if (idx !== -1) store.subjects[idx] = record;
    else store.subjects.push(record);
    saveStore(store);
    return record;
  },

  deleteSubject(id: string): void {
    const store = loadStore();
    const idx = store.subjects.findIndex((s) => s.id === id);
    if (idx !== -1) {
      store.subjects[idx].isDeleted = true;
      store.subjects[idx].isPublished = false;
    } else {
      // Track deletion of a built-in catalog subject so student Learning Space hides it too
      store.subjects.push({
        id,
        name: id,
        paperName: '',
        paperNumber: '',
        paperCode: '',
        prelimsWeightageMarks: '',
        mainsWeightageMarks: '',
        estimatedHours: 0,
        description: '',
        sortOrder: 999,
        isPublished: false,
        isDeleted: true,
      });
    }
    store.modules = store.modules.filter((m) => m.subjectId !== id);
    store.chapters = store.chapters.filter((c) => c.subjectId !== id);
    saveStore(store);
  },

  upsertModule(input: {
    id?: string;
    subjectId: string;
    moduleNumber?: string;
    title: string;
    description?: string;
    estimatedHours?: number;
    sortOrder?: number;
  }): LocalLsModule {
    const store = loadStore();
    const id = (input.id && String(input.id).trim()) || `mod-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const idx = store.modules.findIndex((m) => m.id === id);
    const sameSubCount = store.modules.filter((m) => m.subjectId === input.subjectId).length;
    const rec: LocalLsModule = {
      id,
      subjectId: input.subjectId,
      moduleNumber: input.moduleNumber || String(sameSubCount + 1).padStart(2, '0'),
      title: input.title.trim(),
      description: input.description || '',
      estimatedHours: Number(input.estimatedHours ?? 8),
      sortOrder: Number(input.sortOrder ?? sameSubCount),
    };
    if (idx !== -1) store.modules[idx] = rec;
    else store.modules.push(rec);
    saveStore(store);
    return rec;
  },

  deleteModule(id: string): void {
    const store = loadStore();
    store.modules = store.modules.filter((m) => m.id !== id);
    store.chapters = store.chapters.filter((c) => c.moduleId !== id);
    saveStore(store);
  },

  upsertChapter(input: {
    id?: string;
    subjectId: string;
    moduleId: string;
    chapterNumber?: string;
    title: string;
    description?: string;
    sortOrder?: number;
  }): LocalLsChapter {
    const store = loadStore();
    const id = (input.id && String(input.id).trim()) || `chap-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const idx = store.chapters.findIndex((c) => c.id === id);
    const sameModCount = store.chapters.filter((c) => c.moduleId === input.moduleId).length;
    const rec: LocalLsChapter = {
      id,
      subjectId: input.subjectId,
      moduleId: input.moduleId,
      chapterNumber: input.chapterNumber || `${sameModCount + 1}`,
      title: input.title.trim(),
      description: input.description || '',
      sortOrder: Number(input.sortOrder ?? sameModCount),
      resourceToggles: idx !== -1 ? store.chapters[idx].resourceToggles : undefined,
    };
    if (idx !== -1) store.chapters[idx] = rec;
    else store.chapters.push(rec);
    saveStore(store);
    return rec;
  },

  deleteChapter(id: string): void {
    const store = loadStore();
    store.chapters = store.chapters.filter((c) => c.id !== id);
    store.resources = store.resources.filter((r) => r.chapterId !== id);
    saveStore(store);
  },

  upsertResource(input: {
    id?: string;
    chapterId: string;
    resourceType: LocalLsResource['resourceType'];
    title: string;
    payload: Record<string, any>;
    status?: 'draft' | 'published';
  }): LocalLsResource {
    const store = loadStore();
    const id =
      (input.id && String(input.id).trim()) ||
      `res-${input.resourceType}-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const idx = store.resources.findIndex((r) => r.id === id);
    const rec: LocalLsResource = {
      id,
      chapterId: input.chapterId,
      resourceType: input.resourceType,
      title: input.title,
      payload: input.payload,
      status: input.status || 'published',
      updatedAt: new Date().toISOString(),
    };
    if (idx !== -1) store.resources[idx] = rec;
    else store.resources.push(rec);
    saveStore(store);
    return rec;
  },

  deleteResource(id: string): void {
    const store = loadStore();
    store.resources = store.resources.filter((r) => r.id !== id);
    saveStore(store);
  },

  getResources(filters?: {
    resourceType?: LocalLsResource['resourceType'];
    subjectId?: string;
    moduleId?: string;
    chapterId?: string;
    status?: string;
    search?: string;
  }): LocalLsResource[] {
    const store = loadStore();
    return store.resources.filter((r) => {
      if (filters?.resourceType && r.resourceType !== filters.resourceType) return false;
      if (filters?.chapterId && r.chapterId !== filters.chapterId) return false;
      if (filters?.subjectId && r.payload?.subjectId && r.payload.subjectId !== filters.subjectId) return false;
      if (filters?.moduleId && r.payload?.moduleId && r.payload.moduleId !== filters.moduleId) return false;
      if (filters?.status && r.status !== filters.status) return false;
      if (filters?.search) {
        const q = String(filters.search).toLowerCase();
        const hay = `${r.title} ${JSON.stringify(r.payload || {})}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  },

  setSubjectToggles(subjectId: string, toggles: ResourceToggleMap): ResourceToggleMap {
    const store = loadStore();
    const idx = store.subjects.findIndex((s) => s.id === subjectId);
    const current = store.subjects[idx]?.metadata?.resourceToggles || {};
    const merged: ResourceToggleMap = {
      video: current.video !== false,
      notes: current.notes !== false,
      'revision-notes': current['revision-notes'] !== false,
      pyqs: current.pyqs !== false,
      mcqs: current.mcqs !== false,
      ...toggles,
    };
    if (idx !== -1) {
      store.subjects[idx].metadata = {
        ...(store.subjects[idx].metadata || {}),
        resourceToggles: merged,
      };
      saveStore(store);
    }
    return merged;
  },

  setChapterToggles(chapterId: string, toggles: ResourceToggleMap): ResourceToggleMap {
    const store = loadStore();
    const idx = store.chapters.findIndex((c) => c.id === chapterId);
    const current = store.chapters[idx]?.resourceToggles || {};
    const merged: ResourceToggleMap = {
      video: current.video !== false,
      notes: current.notes !== false,
      'revision-notes': current['revision-notes'] !== false,
      pyqs: current.pyqs !== false,
      mcqs: current.mcqs !== false,
      ...toggles,
    };
    if (idx !== -1) {
      store.chapters[idx].resourceToggles = merged;
      saveStore(store);
    }
    return merged;
  },

  isResourceEnabled(chapterId: string, resourceType: LocalLsResource['resourceType']): boolean {
    const store = loadStore();
    const chap = store.chapters.find((c) => c.id === chapterId);
    if (!chap) return true;
    const sub = store.subjects.find((s) => s.id === chap.subjectId);
    const subOn = sub?.metadata?.resourceToggles?.[resourceType] !== false;
    const chapOn = chap.resourceToggles?.[resourceType] !== false;
    return subOn && chapOn;
  },

  seedSubjectTree(subject: any): { alreadySeeded: boolean } {
    const store = loadStore();
    if (!subject?.subjectId) return { alreadySeeded: false };
    const subId = String(subject.subjectId);
    const existingSub = store.subjects.find((s) => s.id === subId && !s.isDeleted);
    const existingMods = store.modules.filter((m) => m.subjectId === subId);
    if (existingSub && existingMods.length > 0) {
      return { alreadySeeded: true };
    }

    if (!existingSub) {
      store.subjects.push({
        id: subId,
        paperId: 'gs-1',
        name: String(subject.subjectName || subId),
        paperName: String(subject.paperName || 'General Studies'),
        paperNumber: String(subject.paperNumber || 'Paper I'),
        paperCode: String(subject.paperCode || 'GS Paper 1'),
        track: resolveLocalTrack(subject.track, subId),
        classRange: String(subject.classRange || ''),
        prelimsWeightageMarks: String(subject.prelimsWeightageMarks || subject.weightage || '15-20 Marks'),
        mainsWeightageMarks: String(subject.mainsWeightageMarks || subject.weightage || '20-30 Marks'),
        estimatedHours: Number(subject.estimatedHours || 30),
        description: String(subject.description || ''),
        sortOrder: Number(subject.sortOrder || store.subjects.length),
        isPublished: true,
        isDeleted: false,
        metadata: {
          resourceToggles: {
            video: true,
            notes: true,
            'revision-notes': true,
            pyqs: true,
            mcqs: true,
          },
        },
      });
    }

    const modules = Array.isArray(subject.modules) ? subject.modules : [];
    for (let mi = 0; mi < modules.length; mi++) {
      const mod = modules[mi];
      const modId = `${subId}__${mod.id}`;
      if (!store.modules.some((m) => m.id === modId)) {
        store.modules.push({
          id: modId,
          subjectId: subId,
          moduleNumber: String(mod.moduleNumber || String(mi + 1).padStart(2, '0')),
          title: String(mod.title || `Module ${mi + 1}`),
          description: String(mod.description || ''),
          estimatedHours: Number(mod.estimatedHours || 8),
          sortOrder: mi,
        });
      }
      const topics = Array.isArray(mod.topics) ? mod.topics : [];
      for (let ci = 0; ci < topics.length; ci++) {
        const t = topics[ci];
        const chapId = `${subId}__${t.id}`;
        if (!store.chapters.some((c) => c.id === chapId)) {
          store.chapters.push({
            id: chapId,
            subjectId: subId,
            moduleId: modId,
            chapterNumber: String(t.serialNumber || ci + 1),
            title: String(t.title || `Chapter ${ci + 1}`),
            description: String(t.subheading || ''),
            sortOrder: ci,
            resourceToggles: {
              video: true,
              notes: true,
              'revision-notes': true,
              pyqs: true,
              mcqs: true,
            },
          });
        }
      }
    }

    saveStore(store);
    return { alreadySeeded: false };
  },

  getAdminSubjectTree(subjectId: string) {
    const store = loadStore();
    const sub = store.subjects.find((s) => s.id === subjectId && !s.isDeleted);
    if (!sub) return null;
    const mods = store.modules
      .filter((m) => m.subjectId === subjectId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const chaps = store.chapters
      .filter((c) => c.subjectId === subjectId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const subTogglesRaw = sub.metadata?.resourceToggles || {};
    const resourceToggles = {
      video: subTogglesRaw.video !== false,
      notes: subTogglesRaw.notes !== false,
      'revision-notes': subTogglesRaw['revision-notes'] !== false,
      pyqs: subTogglesRaw.pyqs !== false,
      mcqs: subTogglesRaw.mcqs !== false,
    };

    return {
      id: sub.id,
      name: sub.name,
      paperName: sub.paperName,
      paperNumber: sub.paperNumber,
      paperCode: sub.paperCode,
      track: resolveLocalTrack(sub.track, sub.id),
      classRange: sub.classRange || '',
      prelimsWeightageMarks: sub.prelimsWeightageMarks,
      mainsWeightageMarks: sub.mainsWeightageMarks,
      estimatedHours: sub.estimatedHours,
      description: sub.description || '',
      sortOrder: sub.sortOrder,
      isPublished: sub.isPublished,
      resourceToggles,
      modules: mods.map((m) => ({
        id: m.id,
        subjectId: m.subjectId,
        moduleNumber: m.moduleNumber,
        title: m.title,
        description: m.description,
        estimatedHours: m.estimatedHours,
        sortOrder: m.sortOrder,
        chapters: chaps
          .filter((c) => c.moduleId === m.id)
          .map((c) => {
            const chRes = store.resources.filter((r) => r.chapterId === c.id);
            const chTogglesRaw = c.resourceToggles || {};
            const chToggles = {
              video: chTogglesRaw.video !== false,
              notes: chTogglesRaw.notes !== false,
              'revision-notes': chTogglesRaw['revision-notes'] !== false,
              pyqs: chTogglesRaw.pyqs !== false,
              mcqs: chTogglesRaw.mcqs !== false,
            };
            const resMap: Record<string, any> = {};
            for (const r of chRes) {
              resMap[r.resourceType] = {
                id: r.id,
                title: r.title,
                status: r.status,
                isAvailable: r.status === 'published',
                payload: r.payload,
              };
            }
            return {
              id: c.id,
              moduleId: c.moduleId,
              subjectId: c.subjectId,
              chapterNumber: Number(c.chapterNumber || 1),
              title: c.title,
              subheading: c.description || '',
              estimatedMinutes: 45,
              sortOrder: c.sortOrder,
              resourceToggles: chToggles,
              resources: resMap,
            };
          }),
      })),
    };
  },

  getSubjectDetail(subjectId: string) {
    const store = loadStore();
    const sub = store.subjects.find((s) => s.id === subjectId && !s.isDeleted);
    if (!sub) return null;
    const mods = store.modules
      .filter((m) => m.subjectId === subjectId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const chaps = store.chapters
      .filter((c) => c.subjectId === subjectId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const subTogglesRaw = sub.metadata?.resourceToggles || {};
    const subjectToggles = {
      video: subTogglesRaw.video !== false,
      notes: subTogglesRaw.notes !== false,
      'revision-notes': subTogglesRaw['revision-notes'] !== false,
      pyqs: subTogglesRaw.pyqs !== false,
      mcqs: subTogglesRaw.mcqs !== false,
    };

    return {
      subjectId: sub.id,
      subjectName: sub.name,
      paperName: sub.paperName,
      paperNumber: sub.paperNumber,
      paperCode: sub.paperCode,
      track: resolveLocalTrack(sub.track, sub.id),
      classRange: sub.classRange || '',
      prelimsWeightageMarks: sub.prelimsWeightageMarks,
      mainsWeightageMarks: sub.mainsWeightageMarks,
      weightage: `${sub.prelimsWeightageMarks} (Prelims) · ${sub.mainsWeightageMarks} (Mains)`,
      estimatedHours: sub.estimatedHours,
      modulesCount: mods.length,
      userProgressPercent: 0,
      description: sub.description || '',
      resourceToggles: subjectToggles,
      modules: mods.map((m) => {
        const modChaps = chaps.filter((c) => c.moduleId === m.id);
        return {
          id: m.id,
          moduleNumber: m.moduleNumber,
          title: m.title,
          description: m.description,
          topicsCount: modChaps.length,
          estimatedHours: m.estimatedHours,
          completedTopicsCount: 0,
          completionPct: 0,
          status: 'Not Started' as const,
          topics: modChaps.map((c, idx) => {
            const chTogglesRaw = c.resourceToggles || {};
            const isEnabled = (t: LocalLsResource['resourceType']) =>
              subjectToggles[t] !== false && chTogglesRaw[t] !== false;
            return {
              id: c.id,
              serialNumber: Number(c.chapterNumber || idx + 1),
              title: c.title,
              subheading: c.description || '',
              estimatedMinutes: 45,
              isCompleted: false,
              completionPct: 0,
              resourceMeta: {
                video: { resourceType: 'video', isAvailable: isEnabled('video'), requiredPlan: 'free', hasAccess: true },
                notes: { resourceType: 'notes', isAvailable: isEnabled('notes'), requiredPlan: 'free', hasAccess: true },
                'revision-notes': { resourceType: 'revision-notes', isAvailable: isEnabled('revision-notes'), requiredPlan: 'free', hasAccess: true },
                pyqs: { resourceType: 'pyqs', isAvailable: isEnabled('pyqs'), requiredPlan: 'free', hasAccess: true },
                mcqs: { resourceType: 'mcqs', isAvailable: isEnabled('mcqs'), requiredPlan: 'free', hasAccess: true },
              },
              progress: {
                chapterId: c.id,
                videoWatched: false,
                videoProgressPct: 0,
                materialCompleted: false,
                revisionCompleted: false,
                pyqPracticed: false,
                mcqPracticed: false,
                mcqBestScore: null,
                mcqTotalMarks: null,
                completionPct: 0,
                isCompleted: false,
              },
            };
          }),
        };
      }),
    };
  },
};
