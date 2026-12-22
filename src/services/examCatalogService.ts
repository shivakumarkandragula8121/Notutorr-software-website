import { apiClient } from './apiClient';
import { EXAM_WORKSPACES, ExamWorkspaceMeta } from '../types/examination';

export type ExamIconKey = 'landmark' | 'compass' | 'graduation-cap' | 'award' | 'globe' | 'book-open';

export interface ManagedExam {
  id: string;
  code: string;
  name: string;
  shortLabel: string;
  description: string;
  stateName: string;
  icon: ExamIconKey;
  accentHex: string;
  supportsOptional: boolean;
  isEnabled: boolean;
  isArchived: boolean;
  isSystemCore: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
  updatedBy?: string;
  linkedStudentCount?: number;
  linkedContentCount?: number;
}

export const EXAM_CATALOG_UPDATED_EVENT = 'notutorr:exam_catalog_updated';
const CATALOG_CACHE_KEY = 'notutorr_exam_catalog_cache_v1';

const DEFAULT_MANAGED_EXAMS: ManagedExam[] = [
  {
    id: 'UPSC_CSE',
    code: 'UPSC',
    name: 'Union Public Service Commission',
    shortLabel: 'UPSC CSE',
    description: 'Prepare for Civil Services Examination.',
    stateName: 'All India',
    icon: 'landmark',
    accentHex: '#1677F8',
    supportsOptional: true,
    isEnabled: true,
    isArchived: false,
    isSystemCore: true,
    sortOrder: 1,
  },
  {
    id: 'APPSC_GROUP_1',
    code: 'APPSC',
    name: 'Andhra Pradesh Public Service Commission',
    shortLabel: 'APPSC Group I',
    description: 'Prepare for Andhra Pradesh State Public Service Commission examinations.',
    stateName: 'Andhra Pradesh',
    icon: 'compass',
    accentHex: '#0EA5E9',
    supportsOptional: false,
    isEnabled: true,
    isArchived: false,
    isSystemCore: true,
    sortOrder: 2,
  },
  {
    id: 'TGPSC_GROUP_1',
    code: 'TGPSC',
    name: 'Telangana Public Service Commission',
    shortLabel: 'TGPSC Group I',
    description: 'Prepare for Telangana State Public Service Commission examinations.',
    stateName: 'Telangana',
    icon: 'graduation-cap',
    accentHex: '#10B981',
    supportsOptional: false,
    isEnabled: true,
    isArchived: false,
    isSystemCore: true,
    sortOrder: 3,
  },
];

let memoryCatalog: ManagedExam[] = loadCachedCatalog();

function loadCachedCatalog(): ManagedExam[] {
  if (typeof window === 'undefined') return DEFAULT_MANAGED_EXAMS;
  try {
    const raw = window.localStorage.getItem(CATALOG_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_MANAGED_EXAMS;
}

function saveCachedCatalog(list: ManagedExam[]): void {
  memoryCatalog = list;
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent(EXAM_CATALOG_UPDATED_EVENT, { detail: list }));
  } catch {
    // ignore storage errors
  }
}

export function toExamWorkspaceMeta(exam: ManagedExam): ExamWorkspaceMeta {
  const builtin = (EXAM_WORKSPACES as Record<string, ExamWorkspaceMeta>)[exam.id];
  return {
    id: exam.id,
    code: exam.code,
    name: builtin?.name || exam.name,
    shortLabel: exam.shortLabel || builtin?.shortLabel || exam.code,
    headerBadge:
      exam.id === 'UPSC_CSE'
        ? builtin.headerBadge
        : exam.shortLabel || exam.name || exam.code,
    stateName: exam.stateName || builtin?.stateName || 'India',
    supportsOptional: exam.supportsOptional,
    tagline: exam.description || builtin?.tagline || `${exam.name} · Prelims & Mains`,
    accentHex: exam.accentHex || builtin?.accentHex || '#1677F8',
  };
}

export function getCachedExamCatalogSync(): ManagedExam[] {
  return memoryCatalog.filter((e) => !e.isArchived);
}

export function getCachedEnabledExamsSync(): ManagedExam[] {
  return memoryCatalog.filter((e) => e.isEnabled && !e.isArchived);
}

export async function fetchPublicExamCatalog(): Promise<{
  enabledExams: ManagedExam[];
  allExams: ManagedExam[];
}> {
  try {
    const res = await apiClient.get<{
      success: boolean;
      exams: ManagedExam[];
      allExams?: ManagedExam[];
    }>('/exams');
    if (res?.success && Array.isArray(res.allExams || res.exams)) {
      const allKnown = (res.allExams && res.allExams.length > 0 ? res.allExams : res.exams) || [];
      saveCachedCatalog(allKnown);
      return {
        enabledExams: allKnown.filter((e) => e.isEnabled && !e.isArchived),
        allExams: allKnown.filter((e) => !e.isArchived),
      };
    }
  } catch {
    // fall back to cached catalog
  }
  const cachedAll = getCachedExamCatalogSync();
  return {
    enabledExams: cachedAll.filter((e) => e.isEnabled && !e.isArchived),
    allExams: cachedAll,
  };
}

export const examCatalogAdminApi = {
  async listAll(): Promise<ManagedExam[]> {
    const res = await apiClient.get<{ success: boolean; exams: ManagedExam[] }>('/exams/admin');
    if (res?.success && Array.isArray(res.exams)) {
      saveCachedCatalog(res.exams);
      return res.exams;
    }
    return memoryCatalog;
  },

  async create(payload: {
    name: string;
    code: string;
    description: string;
    shortLabel?: string;
    stateName?: string;
    icon?: ExamIconKey;
    supportsOptional?: boolean;
    isEnabled: boolean;
  }): Promise<{ exam: ManagedExam; message: string }> {
    const res = await apiClient.post<{ success: boolean; exam: ManagedExam; message: string }>(
      '/exams/admin',
      payload
    );
    await fetchPublicExamCatalog().catch(() => {});
    return { exam: res.exam, message: res.message };
  },

  async update(
    id: string,
    payload: {
      name?: string;
      code?: string;
      description?: string;
      shortLabel?: string;
      stateName?: string;
      icon?: ExamIconKey;
      supportsOptional?: boolean;
      isEnabled?: boolean;
    }
  ): Promise<{ exam: ManagedExam; message: string }> {
    const res = await apiClient.put<{ success: boolean; exam: ManagedExam; message: string }>(
      `/exams/admin/${encodeURIComponent(id)}`,
      payload
    );
    await fetchPublicExamCatalog().catch(() => {});
    return { exam: res.exam, message: res.message };
  },

  async setStatus(id: string, isEnabled: boolean): Promise<{ exam: ManagedExam; message: string }> {
    const res = await apiClient.patch<{ success: boolean; exam: ManagedExam; message: string }>(
      `/exams/admin/${encodeURIComponent(id)}/status`,
      { isEnabled }
    );
    await fetchPublicExamCatalog().catch(() => {});
    return { exam: res.exam, message: res.message };
  },

  async restore(id: string): Promise<{ exam: ManagedExam; message: string }> {
    const res = await apiClient.post<{ success: boolean; exam: ManagedExam; message: string }>(
      `/exams/admin/${encodeURIComponent(id)}/restore`,
      {}
    );
    await fetchPublicExamCatalog().catch(() => {});
    return { exam: res.exam, message: res.message };
  },

  async deleteOrArchive(
    id: string,
    mode: 'auto' | 'archive' | 'permanent' = 'auto'
  ): Promise<{
    action: 'archived' | 'deleted';
    linkedStudentCount: number;
    linkedContentCount: number;
    exam: ManagedExam;
    message: string;
  }> {
    const res = await apiClient.delete<{
      success: boolean;
      action: 'archived' | 'deleted';
      linkedStudentCount: number;
      linkedContentCount: number;
      exam: ManagedExam;
      message: string;
    }>(`/exams/admin/${encodeURIComponent(id)}?mode=${mode}`);
    await fetchPublicExamCatalog().catch(() => {});
    return res;
  },
};
