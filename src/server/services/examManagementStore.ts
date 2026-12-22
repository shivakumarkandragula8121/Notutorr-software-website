import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { db } from '../database/db';

export type ExamIconKey = 'landmark' | 'compass' | 'graduation-cap' | 'award' | 'globe' | 'book-open';

export interface ManagedExamRecord {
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
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface ManagedExamWithStats extends ManagedExamRecord {
  linkedStudentCount: number;
  linkedContentCount: number;
}

export const DEFAULT_EXAM_CATALOG: ManagedExamRecord[] = [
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
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    updatedBy: 'system',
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
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    updatedBy: 'system',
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
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    updatedBy: 'system',
  },
];

const VALID_ICONS: Set<string> = new Set([
  'landmark',
  'compass',
  'graduation-cap',
  'award',
  'globe',
  'book-open',
]);

function normalizeIcon(raw?: unknown): ExamIconKey {
  const s = String(raw || '').trim().toLowerCase();
  if (VALID_ICONS.has(s)) return s as ExamIconKey;
  return 'graduation-cap';
}

function rowToExam(row: any): ManagedExamRecord {
  return {
    id: String(row.id),
    code: String(row.code).toUpperCase(),
    name: String(row.name),
    shortLabel: String(row.short_label || row.shortLabel || row.code || ''),
    description: String(row.description || ''),
    stateName: String(row.state_name || row.stateName || 'India'),
    icon: normalizeIcon(row.icon),
    accentHex: String(row.accent_hex || row.accentHex || '#1677F8'),
    supportsOptional: Boolean(row.supports_optional ?? row.supportsOptional),
    isEnabled: row.is_enabled !== undefined ? Boolean(row.is_enabled) : row.isEnabled !== false,
    isArchived: Boolean(row.is_archived ?? row.isArchived),
    isSystemCore: Boolean(row.is_system_core ?? row.isSystemCore),
    sortOrder: Number(row.sort_order ?? row.sortOrder ?? 100),
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : row.createdAt || new Date().toISOString(),
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : row.updatedAt || new Date().toISOString(),
    updatedBy: row.updated_by || row.updatedBy || 'system',
  };
}

let examSchemaEnsured = false;
let examSchemaPromise: Promise<void> | null = null;

export async function ensureExamCatalogSchema(): Promise<void> {
  if (examSchemaEnsured || !isPostgresEnabled()) return;
  if (!examSchemaPromise) {
    examSchemaPromise = (async () => {
      try {
        await getPool().query(`
          CREATE TABLE IF NOT EXISTS public.exam_catalog (
            id TEXT PRIMARY KEY,
            code TEXT NOT NULL UNIQUE,
            name TEXT NOT NULL,
            short_label TEXT NOT NULL DEFAULT '',
            description TEXT NOT NULL DEFAULT '',
            state_name TEXT NOT NULL DEFAULT 'All India',
            icon TEXT NOT NULL DEFAULT 'graduation-cap',
            accent_hex TEXT NOT NULL DEFAULT '#1677F8',
            supports_optional BOOLEAN NOT NULL DEFAULT FALSE,
            is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
            is_archived BOOLEAN NOT NULL DEFAULT FALSE,
            is_system_core BOOLEAN NOT NULL DEFAULT FALSE,
            sort_order INTEGER NOT NULL DEFAULT 100,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_by TEXT DEFAULT 'system'
          );

          INSERT INTO public.exam_catalog (
            id, code, name, short_label, description, state_name, icon, accent_hex,
            supports_optional, is_enabled, is_archived, is_system_core, sort_order
          )
          VALUES
            ('UPSC_CSE', 'UPSC', 'Union Public Service Commission', 'UPSC CSE', 'Prepare for Civil Services Examination.', 'All India', 'landmark', '#1677F8', TRUE, TRUE, FALSE, TRUE, 1),
            ('APPSC_GROUP_1', 'APPSC', 'Andhra Pradesh Public Service Commission', 'APPSC Group I', 'Prepare for Andhra Pradesh State Public Service Commission examinations.', 'Andhra Pradesh', 'compass', '#0EA5E9', FALSE, TRUE, FALSE, TRUE, 2),
            ('TGPSC_GROUP_1', 'TGPSC', 'Telangana Public Service Commission', 'TGPSC Group I', 'Prepare for Telangana State Public Service Commission examinations.', 'Telangana', 'graduation-cap', '#10B981', FALSE, TRUE, FALSE, TRUE, 3)
          ON CONFLICT (id) DO NOTHING;

          DO $$
          BEGIN
            IF to_regclass('public.aspirant_exam_workspaces') IS NOT NULL THEN
              ALTER TABLE public.aspirant_exam_workspaces
                DROP CONSTRAINT IF EXISTS aspirant_exam_workspaces_active_exam_check,
                DROP CONSTRAINT IF EXISTS aspirant_exam_workspaces_secondary_exam_check;
            END IF;

            IF to_regclass('public.exam_study_syllabi') IS NOT NULL THEN
              ALTER TABLE public.exam_study_syllabi
                DROP CONSTRAINT IF EXISTS exam_study_syllabi_exam_id_check;
            END IF;
          END $$;

          ALTER TABLE public.exam_catalog ENABLE ROW LEVEL SECURITY;

          DROP POLICY IF EXISTS exam_catalog_public_read ON public.exam_catalog;
          CREATE POLICY exam_catalog_public_read ON public.exam_catalog
            FOR SELECT
            USING (is_archived = FALSE);
        `);
        examSchemaEnsured = true;
      } catch (err: any) {
        if (err?.code === '23505') {
          examSchemaEnsured = true;
          return;
        }
        examSchemaPromise = null;
        throw err;
      }
    })();
  }
  await examSchemaPromise;
}

function getLocalCatalog(): ManagedExamRecord[] {
  const cur = (db.get() as any)?.examCatalog;
  if (Array.isArray(cur) && cur.length > 0) {
    return cur.map(rowToExam).sort((a, b) => a.sortOrder - b.sortOrder || a.code.localeCompare(b.code));
  }
  return DEFAULT_EXAM_CATALOG.map((e) => ({ ...e }));
}

function saveLocalCatalog(records: ManagedExamRecord[]): void {
  db.update((draft: any) => {
    draft.examCatalog = records;
  });
}

function makeExamIdFromCode(code: string): string {
  const clean = code
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return clean || `EXAM_${Date.now()}`;
}

function matchesExamCodeOrId(record: ManagedExamRecord, raw: string): boolean {
  const q = raw.trim().toUpperCase();
  if (!q) return false;
  if (record.id.toUpperCase() === q) return true;
  if (record.code.toUpperCase() === q) return true;
  if (record.name.toUpperCase() === q) return true;
  if (record.shortLabel.toUpperCase() === q) return true;
  if (record.id === 'UPSC_CSE' && (q === 'UPSC CSE' || q === 'UPSC CIVIL SERVICES')) return true;
  if (record.id === 'APPSC_GROUP_1' && (q === 'APPSC GROUP I' || q === 'APPSC GROUP 1')) return true;
  if (
    record.id === 'TGPSC_GROUP_1' &&
    (q === 'TSPSC' || q === 'TGPSC GROUP I' || q === 'TGPSC GROUP 1')
  ) {
    return true;
  }
  return false;
}

function extractAspirantExamIds(a: any): string[] {
  const found = new Set<string>();
  const active = a?.examPreferences?.activeExam;
  if (active) found.add(String(active).toUpperCase());
  const enrolled = Array.isArray(a?.examPreferences?.enrolledExams) ? a.examPreferences.enrolledExams : [];
  for (const e of enrolled) {
    if (e) found.add(String(e).toUpperCase());
  }
  const legacy = String(a?.upscCseDetails?.targetExam || '').trim().toUpperCase();
  if (legacy) {
    if (legacy === 'UPSC' || legacy.includes('UPSC')) found.add('UPSC_CSE');
    else if (legacy === 'APPSC' || legacy.includes('APPSC')) found.add('APPSC_GROUP_1');
    else if (legacy === 'TGPSC' || legacy === 'TSPSC' || legacy.includes('TGPSC')) found.add('TGPSC_GROUP_1');
    else found.add(legacy);
  }
  return Array.from(found);
}

export const examManagementStore = {
  async listExams(options?: { includeDisabled?: boolean; includeArchived?: boolean }): Promise<ManagedExamRecord[]> {
    const includeDisabled = options?.includeDisabled ?? false;
    const includeArchived = options?.includeArchived ?? false;

    let items: ManagedExamRecord[];
    if (isPostgresEnabled()) {
      await ensureExamCatalogSchema();
      const res = await getPool().query(
        'SELECT * FROM public.exam_catalog ORDER BY sort_order ASC, created_at ASC'
      );
      items = res.rows.map(rowToExam);
      // Mirror Postgres catalog into local store safely so sync reads stay warm
      saveLocalCatalog(items);
    } else {
      items = getLocalCatalog();
    }

    return items.filter((item) => {
      if (!includeArchived && item.isArchived) return false;
      if (!includeDisabled && !item.isEnabled) return false;
      return true;
    });
  },

  async listAdminExamsWithCounts(): Promise<ManagedExamWithStats[]> {
    const exams = await this.listExams({ includeDisabled: true, includeArchived: true });
    const studentCounts = new Map<string, Set<string>>();
    const contentCounts = new Map<string, number>();

    const bumpStudent = (examId: string, studentId: string) => {
      const k = examId.toUpperCase();
      if (!studentCounts.has(k)) studentCounts.set(k, new Set());
      studentCounts.get(k)!.add(studentId);
    };
    const bumpContent = (examId: string, delta = 1) => {
      const k = examId.toUpperCase();
      contentCounts.set(k, (contentCounts.get(k) || 0) + delta);
    };

    if (isPostgresEnabled()) {
      const p = getPool();
      const [aspRes, wsRes, plansRes, papersRes, pyqsRes, tsRes, caRes] = await Promise.all([
        p.query('SELECT id, profile_json FROM public.aspirants').catch(() => ({ rows: [] })),
        p.query('SELECT student_id, active_exam, enrolled_exams FROM public.aspirant_exam_workspaces').catch(() => ({ rows: [] })),
        p.query('SELECT exam_id, COUNT(*)::int AS cnt FROM public.student_study_plans GROUP BY exam_id').catch(() => ({ rows: [] })),
        p.query('SELECT exam_id, COUNT(*)::int AS cnt FROM public.practice_exam_papers GROUP BY exam_id').catch(() => ({ rows: [] })),
        p.query('SELECT exam_id, COUNT(*)::int AS cnt FROM public.pyqs GROUP BY exam_id').catch(() => ({ rows: [] })),
        p.query('SELECT exam_id, COUNT(*)::int AS cnt FROM public.test_series GROUP BY exam_id').catch(() => ({ rows: [] })),
        p.query('SELECT exam_scope, COUNT(*)::int AS cnt FROM public.current_affairs GROUP BY exam_scope').catch(() => ({ rows: [] })),
      ]);

      for (const row of aspRes.rows) {
        const ids = extractAspirantExamIds(row.profile_json || {});
        for (const eid of ids) bumpStudent(eid, String(row.id));
      }
      for (const row of wsRes.rows) {
        if (row.active_exam) bumpStudent(String(row.active_exam), String(row.student_id));
        const enrolled = Array.isArray(row.enrolled_exams) ? row.enrolled_exams : [];
        for (const e of enrolled) bumpStudent(String(e), String(row.student_id));
      }
      for (const list of [plansRes.rows, papersRes.rows, pyqsRes.rows, tsRes.rows]) {
        for (const row of list) {
          if (row.exam_id) bumpContent(String(row.exam_id), Number(row.cnt || 0));
        }
      }
      for (const row of caRes.rows) {
        if (row.exam_scope && String(row.exam_scope).toUpperCase() !== 'SHARED') {
          bumpContent(String(row.exam_scope), Number(row.cnt || 0));
        }
      }
    } else {
      const data = db.get() as any;
      for (const asp of Array.isArray(data.aspirants) ? data.aspirants : []) {
        const ids = extractAspirantExamIds(asp);
        for (const eid of ids) bumpStudent(eid, String(asp.id || asp.email || Math.random()));
      }
      for (const item of [
        ...(Array.isArray(data.pyqs) ? data.pyqs : []),
        ...(Array.isArray(data.testSeries) ? data.testSeries : []),
      ]) {
        const scope = String(item?.examId || item?.examScope || 'UPSC_CSE').toUpperCase();
        bumpContent(scope, 1);
      }
      for (const ca of Array.isArray(data.currentAffairs) ? data.currentAffairs : []) {
        const scope = String(ca?.examScope || 'UPSC_CSE').toUpperCase();
        if (scope !== 'SHARED') bumpContent(scope, 1);
      }
    }

    return exams.map((exam) => {
      const idKey = exam.id.toUpperCase();
      const codeKey = exam.code.toUpperCase();
      const idsForExam = new Set<string>([
        ...(studentCounts.get(idKey) || []),
        ...(studentCounts.get(codeKey) || []),
      ]);
      const cCount = (contentCounts.get(idKey) || 0) + (idKey !== codeKey ? contentCounts.get(codeKey) || 0 : 0);
      return {
        ...exam,
        linkedStudentCount: idsForExam.size,
        linkedContentCount: cCount,
      };
    });
  },

  resolveKnownExamSync(raw?: unknown): ManagedExamRecord | null {
    const clean = String(raw || '').trim();
    if (!clean) return null;
    if (clean.toUpperCase() === 'COMBINED') return null;
    const all = getLocalCatalog();
    return all.find((e) => matchesExamCodeOrId(e, clean)) || null;
  },

  async resolveActiveExam(raw?: unknown): Promise<ManagedExamRecord | null> {
    const clean = String(raw || '').trim();
    if (!clean) return null;
    if (clean.toUpperCase() === 'COMBINED') return null;
    const all = await this.listExams({ includeDisabled: true, includeArchived: true });
    const match = all.find((e) => matchesExamCodeOrId(e, clean));
    if (!match || !match.isEnabled || match.isArchived) return null;
    return match;
  },

  async createExam(
    input: {
      name: string;
      code: string;
      description?: string;
      shortLabel?: string;
      stateName?: string;
      icon?: ExamIconKey | string;
      accentHex?: string;
      supportsOptional?: boolean;
      isEnabled?: boolean;
    },
    actor = 'admin'
  ): Promise<ManagedExamRecord> {
    const cleanName = String(input.name || '').trim();
    const cleanCode = String(input.code || '').trim().toUpperCase().replace(/\s+/g, '');
    if (!cleanName || !cleanCode) {
      const err: any = new Error('Examination Name and Examination Code are required.');
      err.status = 400;
      throw err;
    }
    if (!/^[A-Z0-9_-]{2,24}$/.test(cleanCode)) {
      const err: any = new Error('Examination Code must be 2-24 alphanumeric characters (A-Z, 0-9, _ or -).');
      err.status = 400;
      throw err;
    }

    const existing = await this.listExams({ includeDisabled: true, includeArchived: true });
    if (existing.some((e) => e.code.toUpperCase() === cleanCode)) {
      const err: any = new Error(`Examination code "${cleanCode}" already exists.`);
      err.status = 409;
      throw err;
    }

    let id = makeExamIdFromCode(cleanCode);
    if (existing.some((e) => e.id.toUpperCase() === id.toUpperCase())) {
      id = `${id}_${Date.now().toString(36).toUpperCase()}`;
    }
    const maxSort = existing.reduce((m, e) => Math.max(m, e.sortOrder || 0), 0);
    const now = new Date().toISOString();
    const record: ManagedExamRecord = {
      id,
      code: cleanCode,
      name: cleanName,
      shortLabel: String(input.shortLabel || '').trim() || cleanCode,
      description: String(input.description || '').trim() || `Prepare for ${cleanName} examinations.`,
      stateName: String(input.stateName || '').trim() || 'India',
      icon: normalizeIcon(input.icon),
      accentHex: String(input.accentHex || '#1677F8').trim() || '#1677F8',
      supportsOptional: Boolean(input.supportsOptional),
      isEnabled: input.isEnabled !== false,
      isArchived: false,
      isSystemCore: false,
      sortOrder: maxSort + 1,
      createdAt: now,
      updatedAt: now,
      updatedBy: actor,
    };

    if (isPostgresEnabled()) {
      await ensureExamCatalogSchema();
      await getPool().query(
        `INSERT INTO public.exam_catalog
           (id, code, name, short_label, description, state_name, icon, accent_hex, supports_optional, is_enabled, is_archived, is_system_core, sort_order, created_at, updated_at, updated_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
        [
          record.id,
          record.code,
          record.name,
          record.shortLabel,
          record.description,
          record.stateName,
          record.icon,
          record.accentHex,
          record.supportsOptional,
          record.isEnabled,
          record.isArchived,
          record.isSystemCore,
          record.sortOrder,
          record.createdAt,
          record.updatedAt,
          record.updatedBy,
        ]
      );
      // Seed empty study syllabus blueprint row if needed so Study Plan tab works smoothly
      await getPool()
        .query(
          `INSERT INTO public.exam_study_syllabi (exam_id, is_official_syllabus_verified, plan_version)
           VALUES ($1, FALSE, 'v2027.1') ON CONFLICT (exam_id) DO NOTHING`,
          [record.id]
        )
        .catch(() => {});
    }

    const updated = [...existing, record];
    saveLocalCatalog(updated);
    return record;
  },

  async updateExam(
    id: string,
    patch: {
      name?: string;
      code?: string;
      description?: string;
      shortLabel?: string;
      stateName?: string;
      icon?: ExamIconKey | string;
      accentHex?: string;
      supportsOptional?: boolean;
      isEnabled?: boolean;
    },
    actor = 'admin'
  ): Promise<ManagedExamRecord> {
    const existing = await this.listExams({ includeDisabled: true, includeArchived: true });
    const target = existing.find((e) => e.id === id);
    if (!target) {
      const err: any = new Error('Examination not found.');
      err.status = 404;
      throw err;
    }

    const nextCode =
      patch.code !== undefined
        ? String(patch.code || '').trim().toUpperCase().replace(/\s+/g, '')
        : target.code;
    if (!nextCode || !/^[A-Z0-9_-]{2,24}$/.test(nextCode)) {
      const err: any = new Error('Examination Code must be 2-24 alphanumeric characters.');
      err.status = 400;
      throw err;
    }
    if (existing.some((e) => e.id !== id && e.code.toUpperCase() === nextCode)) {
      const err: any = new Error(`Examination code "${nextCode}" already exists.`);
      err.status = 409;
      throw err;
    }

    const nextName = patch.name !== undefined ? String(patch.name).trim() : target.name;
    if (!nextName) {
      const err: any = new Error('Examination Name cannot be empty.');
      err.status = 400;
      throw err;
    }

    const updatedRecord: ManagedExamRecord = {
      ...target,
      code: nextCode,
      name: nextName,
      shortLabel:
        patch.shortLabel !== undefined
          ? String(patch.shortLabel).trim() || nextCode
          : target.shortLabel,
      description: patch.description !== undefined ? String(patch.description).trim() : target.description,
      stateName: patch.stateName !== undefined ? String(patch.stateName).trim() || target.stateName : target.stateName,
      icon: patch.icon !== undefined ? normalizeIcon(patch.icon) : target.icon,
      accentHex: patch.accentHex !== undefined ? String(patch.accentHex).trim() || target.accentHex : target.accentHex,
      supportsOptional:
        patch.supportsOptional !== undefined ? Boolean(patch.supportsOptional) : target.supportsOptional,
      isEnabled: patch.isEnabled !== undefined ? Boolean(patch.isEnabled) : target.isEnabled,
      updatedAt: new Date().toISOString(),
      updatedBy: actor,
    };

    if (isPostgresEnabled()) {
      await ensureExamCatalogSchema();
      await getPool().query(
        `UPDATE public.exam_catalog
         SET code = $2, name = $3, short_label = $4, description = $5, state_name = $6,
             icon = $7, accent_hex = $8, supports_optional = $9, is_enabled = $10,
             updated_at = $11, updated_by = $12
         WHERE id = $1`,
        [
          id,
          updatedRecord.code,
          updatedRecord.name,
          updatedRecord.shortLabel,
          updatedRecord.description,
          updatedRecord.stateName,
          updatedRecord.icon,
          updatedRecord.accentHex,
          updatedRecord.supportsOptional,
          updatedRecord.isEnabled,
          updatedRecord.updatedAt,
          updatedRecord.updatedBy,
        ]
      );
    }

    saveLocalCatalog(existing.map((e) => (e.id === id ? updatedRecord : e)));
    return updatedRecord;
  },

  async setExamStatus(id: string, isEnabled: boolean, actor = 'admin'): Promise<ManagedExamRecord> {
    const existing = await this.listExams({ includeDisabled: true, includeArchived: true });
    const target = existing.find((e) => e.id === id);
    if (!target) {
      const err: any = new Error('Examination not found.');
      err.status = 404;
      throw err;
    }

    const updatedRecord: ManagedExamRecord = {
      ...target,
      isEnabled: Boolean(isEnabled),
      isArchived: isEnabled ? false : target.isArchived,
      updatedAt: new Date().toISOString(),
      updatedBy: actor,
    };

    if (isPostgresEnabled()) {
      await ensureExamCatalogSchema();
      await getPool().query(
        `UPDATE public.exam_catalog
         SET is_enabled = $2, is_archived = $3, updated_at = $4, updated_by = $5
         WHERE id = $1`,
        [id, updatedRecord.isEnabled, updatedRecord.isArchived, updatedRecord.updatedAt, updatedRecord.updatedBy]
      );
    }

    saveLocalCatalog(existing.map((e) => (e.id === id ? updatedRecord : e)));
    return updatedRecord;
  },

  async restoreExam(id: string, actor = 'admin'): Promise<ManagedExamRecord> {
    const existing = await this.listExams({ includeDisabled: true, includeArchived: true });
    const target = existing.find((e) => e.id === id);
    if (!target) {
      const err: any = new Error('Examination not found.');
      err.status = 404;
      throw err;
    }

    const updatedRecord: ManagedExamRecord = {
      ...target,
      isArchived: false,
      isEnabled: true,
      updatedAt: new Date().toISOString(),
      updatedBy: actor,
    };

    if (isPostgresEnabled()) {
      await ensureExamCatalogSchema();
      await getPool().query(
        `UPDATE public.exam_catalog
         SET is_archived = FALSE, is_enabled = TRUE, updated_at = $2, updated_by = $3
         WHERE id = $1`,
        [id, updatedRecord.updatedAt, updatedRecord.updatedBy]
      );
    }

    saveLocalCatalog(existing.map((e) => (e.id === id ? updatedRecord : e)));
    return updatedRecord;
  },

  async deleteOrArchiveExam(
    id: string,
    mode: 'auto' | 'archive' | 'permanent' = 'auto',
    actor = 'admin'
  ): Promise<{
    action: 'archived' | 'deleted';
    linkedStudentCount: number;
    linkedContentCount: number;
    exam: ManagedExamRecord;
  }> {
    const list = await this.listAdminExamsWithCounts();
    const target = list.find((e) => e.id === id);
    if (!target) {
      const err: any = new Error('Examination not found.');
      err.status = 404;
      throw err;
    }

    const hasRecords = target.linkedStudentCount > 0 || target.linkedContentCount > 0 || target.isSystemCore;
    if (mode === 'permanent' && hasRecords) {
      const err: any = new Error(
        `Cannot permanently delete ${target.code}: ${target.linkedStudentCount} student records and ${target.linkedContentCount} module items are linked. Archive & deactivate instead to preserve student data.`
      );
      err.status = 409;
      throw err;
    }

    if (mode === 'archive' || hasRecords) {
      const archived: ManagedExamRecord = {
        ...target,
        isEnabled: false,
        isArchived: true,
        updatedAt: new Date().toISOString(),
        updatedBy: actor,
      };
      if (isPostgresEnabled()) {
        await ensureExamCatalogSchema();
        await getPool().query(
          `UPDATE public.exam_catalog
           SET is_enabled = FALSE, is_archived = TRUE, updated_at = $2, updated_by = $3
           WHERE id = $1`,
          [id, archived.updatedAt, archived.updatedBy]
        );
      }
      saveLocalCatalog(list.map((e) => (e.id === id ? archived : e)));
      return {
        action: 'archived',
        linkedStudentCount: target.linkedStudentCount,
        linkedContentCount: target.linkedContentCount,
        exam: archived,
      };
    }

    if (isPostgresEnabled()) {
      await ensureExamCatalogSchema();
      await getPool().query('DELETE FROM public.exam_catalog WHERE id = $1', [id]);
    }
    saveLocalCatalog(list.filter((e) => e.id !== id));
    return {
      action: 'deleted',
      linkedStudentCount: 0,
      linkedContentCount: 0,
      exam: target,
    };
  },
};
