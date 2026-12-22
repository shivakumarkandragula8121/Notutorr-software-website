export type ExamId = 'UPSC_CSE' | 'APPSC_GROUP_1' | 'TGPSC_GROUP_1' | (string & {});
export type CoreStateExamId = 'APPSC_GROUP_1' | 'TGPSC_GROUP_1';
export type ExamScope = ExamId | 'SHARED';
export type PreparationMode = 'single' | 'combined';
export type CombinedExamPair = 'UPSC_APPSC' | 'UPSC_TGPSC';

export function isCoreStateExam(id?: string | null): id is CoreStateExamId {
  return id === 'APPSC_GROUP_1' || id === 'TGPSC_GROUP_1';
}

export interface ExamWorkspaceMeta {
  id: ExamId;
  code: string;
  name: string;
  shortLabel: string;
  headerBadge: string;
  stateName: string;
  supportsOptional: boolean;
  tagline: string;
  accentHex: string;
}

export const EXAM_WORKSPACES: Record<string, ExamWorkspaceMeta> = {
  UPSC_CSE: {
    id: 'UPSC_CSE',
    code: 'UPSC',
    name: 'UPSC Civil Services',
    shortLabel: 'UPSC CSE',
    headerBadge: 'UPSC Civil Services 2027',
    stateName: 'All India',
    supportsOptional: true,
    tagline: 'Prelims · Mains · Optional · Interview',
    accentHex: '#1677F8',
  },
  APPSC_GROUP_1: {
    id: 'APPSC_GROUP_1',
    code: 'APPSC',
    name: 'APPSC Group I',
    shortLabel: 'APPSC Group I',
    headerBadge: 'APPSC Group I',
    stateName: 'Andhra Pradesh',
    supportsOptional: false,
    tagline: 'Andhra Pradesh Public Service Commission · Screening & Mains',
    accentHex: '#0EA5E9',
  },
  TGPSC_GROUP_1: {
    id: 'TGPSC_GROUP_1',
    code: 'TGPSC',
    name: 'TGPSC Group I',
    shortLabel: 'TGPSC Group I',
    headerBadge: 'TGPSC Group I',
    stateName: 'Telangana',
    supportsOptional: false,
    tagline: 'Telangana Public Service Commission · Prelims & Mains',
    accentHex: '#10B981',
  },
};

export const EXAM_ID_LIST: ExamId[] = ['UPSC_CSE', 'APPSC_GROUP_1', 'TGPSC_GROUP_1'];

export interface ExamPreferences {
  activeExam: ExamId;
  prepMode: PreparationMode;
  combinedPair?: CombinedExamPair;
  secondaryExam?: ExamId;
  enrolledExams: ExamId[];
  updatedAt?: string;
}

export function normalizeExamId(raw?: string | null): ExamId {
  const v = String(raw || '').trim().toUpperCase();
  if (!v || v === 'UPSC' || v === 'UPSC_CSE' || v === 'UPSC CSE' || v === 'UPSC CIVIL SERVICES') {
    return 'UPSC_CSE';
  }
  if (v === 'APPSC' || v === 'APPSC_GROUP_1' || v.includes('APPSC') || v.includes('ANDHRA')) {
    return 'APPSC_GROUP_1';
  }
  if (v === 'TGPSC' || v === 'TSPSC' || v === 'TGPSC_GROUP_1' || v.includes('TGPSC') || v.includes('TELANGANA')) {
    return 'TGPSC_GROUP_1';
  }
  if (v === 'COMBINED' || v === 'SHARED' || v === 'ALL' || v === 'COMMON') {
    return 'UPSC_CSE';
  }
  return v.replace(/[^A-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'UPSC_CSE';
}

export function normalizeExamScope(raw?: string | null, fallback: ExamScope = 'UPSC_CSE'): ExamScope {
  const v = String(raw || '').trim().toUpperCase();
  if (!v) return fallback;
  if (v === 'SHARED' || v === 'ALL' || v === 'COMMON') return 'SHARED';
  return normalizeExamId(v);
}

export function examIdToShortCode(examId: ExamId): string {
  if (examId === 'UPSC_CSE') return 'UPSC';
  if (examId === 'APPSC_GROUP_1') return 'APPSC';
  if (examId === 'TGPSC_GROUP_1') return 'TGPSC';
  return String(examId || 'UPSC').replace(/_/g, ' ');
}

export function shortCodeToExamId(raw?: string | null): ExamId | null {
  const v = String(raw || '').trim().toUpperCase();
  if (!v || v === 'COMBINED') return null;
  if (v === 'UPSC' || v === 'UPSC_CSE' || v === 'UPSC CSE') return 'UPSC_CSE';
  if (v === 'APPSC' || v === 'APPSC_GROUP_1' || v === 'APPSC GROUP I' || v === 'APPSC GROUP 1') {
    return 'APPSC_GROUP_1';
  }
  if (
    v === 'TGPSC' ||
    v === 'TSPSC' ||
    v === 'TGPSC_GROUP_1' ||
    v === 'TGPSC GROUP I' ||
    v === 'TGPSC GROUP 1'
  ) {
    return 'TGPSC_GROUP_1';
  }
  return v.replace(/[^A-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || null;
}

export function resolveExamPreferencesFromTarget(targetExam?: string): ExamPreferences {
  const primary = normalizeExamId(targetExam);
  return {
    activeExam: primary,
    prepMode: 'single',
    enrolledExams: [primary],
  };
}

export function matchesExamFilter(
  itemScope: string | undefined | null,
  activeExam: ExamId,
  options?: { defaultWhenMissing?: ExamScope; prepMode?: PreparationMode; secondaryExam?: ExamId }
): boolean {
  const fallback = options?.defaultWhenMissing ?? 'UPSC_CSE';
  const normalized = normalizeExamScope(itemScope, fallback);
  if (normalized === 'SHARED') return true;
  if (normalized === activeExam) return true;
  if (options?.prepMode === 'combined' && options?.secondaryExam && normalized === options.secondaryExam) {
    return true;
  }
  return false;
}
