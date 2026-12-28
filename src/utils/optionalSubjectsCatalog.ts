import { OPTIONAL_SUBJECTS_LIST } from '../data/learningTopicsData';
import type { SubSubjectOption } from '../types/learningSpace';

export interface MergedOptionalSubject {
  /** Backend ls_subjects.id (always prefixed with `opt-` to avoid collision with GS Geography/History) */
  id: string;
  /** Built-in base ID in OPTIONAL_SUBJECTS_LIST (e.g. `psir`, `geography`), if applicable */
  baseOptionalId?: string;
  name: string;
  shortName: string;
  paperCode: string;
  weightage: string;
  estimatedHours: number;
  description: string;
  isCustom: boolean;
  modulesCount?: number;
  chaptersCount?: number;
}

export function toOptionalBackendId(rawId: string): string {
  const clean = String(rawId || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-|-$/g, '');
  if (!clean) return `opt-${Date.now()}`;
  return clean.startsWith('opt-') ? clean : `opt-${clean}`;
}

/**
 * Merges the built-in UPSC Optional Subjects catalog (`OPTIONAL_SUBJECTS_LIST`) with
 * backend `track === 'optional'` subjects, respecting soft-deleted IDs.
 * Used identically by Admin Panel (`LearningSpaceAdminPage`) and Student Software (`LearningSubjectDetailView`).
 */
export function mergeOptionalSubjectsCatalog(
  backendSubjects: any[] = [],
  deletedIds: string[] = []
): MergedOptionalSubject[] {
  const deletedSet = new Set(deletedIds.map((d) => String(d)));
  const optionalBackend = backendSubjects.filter(
    (s) => s?.id && (s.track === 'optional' || String(s.id).startsWith('opt-'))
  );
  const byId = new Map<string, any>();
  for (const s of optionalBackend) {
    byId.set(String(s.id), s);
  }

  const merged: MergedOptionalSubject[] = [];
  const seen = new Set<string>();

  for (const base of OPTIONAL_SUBJECTS_LIST as SubSubjectOption[]) {
    const backendId = toOptionalBackendId(base.id);
    if (deletedSet.has(backendId) || deletedSet.has(base.id)) continue;
    seen.add(backendId);
    const ov = byId.get(backendId);
    merged.push({
      id: backendId,
      baseOptionalId: base.id,
      name: ov?.name || base.name,
      shortName: ov?.metadata?.shortName || base.shortName || ov?.name || base.name,
      paperCode: ov?.paperCode || base.paperCode || 'Optional Papers 1 & 2',
      weightage: ov?.mainsWeightageMarks || ov?.prelimsWeightageMarks || base.weightage || '500 Marks (250 + 250)',
      estimatedHours: Number(ov?.estimatedHours || base.estimatedHours || 90),
      description: ov?.description || base.description || '',
      isCustom: false,
      modulesCount: ov?.modulesCount ?? base.modules.length,
      chaptersCount:
        ov?.chaptersCount ?? base.modules.reduce((acc, m) => acc + (m.topics?.length || 0), 0),
    });
  }

  for (const bs of optionalBackend) {
    const id = String(bs.id);
    if (seen.has(id) || deletedSet.has(id)) continue;
    seen.add(id);
    merged.push({
      id,
      baseOptionalId: bs.metadata?.baseOptionalId || undefined,
      name: bs.name || 'Untitled Optional Subject',
      shortName: bs.metadata?.shortName || bs.name || 'Optional',
      paperCode: bs.paperCode || 'Optional Papers 1 & 2',
      weightage: bs.mainsWeightageMarks || bs.prelimsWeightageMarks || '500 Marks (250 + 250)',
      estimatedHours: Number(bs.estimatedHours || 90),
      description: bs.description || 'UPSC Optional Papers 1 & 2 comprehensive syllabus.',
      isCustom: true,
      modulesCount: Number(bs.modulesCount || 0),
      chaptersCount: Number(bs.chaptersCount || 0),
    });
  }

  return merged;
}
