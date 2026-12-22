import fs from 'fs';
import os from 'os';
import path from 'path';
import { getPool, isPostgresEnabled } from '../../database/pgAdapter';
import type {
  ProfessorNotePackage,
  ProfessorWorkspacePayload,
  ProfessorWorkspaceSettings,
} from '../../../types/professorAgent';
import {
  getDefaultProfessorSettings,
  PROFESSOR_AGENT_ID,
  PROFESSOR_SKILLS_CATALOG,
} from './professorSkills';
import { checkAgentPermission, loadAgentsOverview, recordAgentAuditLog } from '../agents/agentsStore';

const DATA_DIR =
  process.env.NOTUTORR_DATA_DIR ||
  (process.cwd().includes('hbuilds') ? path.join(os.tmpdir(), 'notutorr-data') : path.resolve(process.cwd(), 'data'));
const PROFESSOR_LOCAL_FILE = path.join(DATA_DIR, 'notutorr_professor_local.json');

interface ProfessorLocalState {
  settings: ProfessorWorkspaceSettings;
  notes: ProfessorNotePackage[];
}

function readLocalProfessorState(): ProfessorLocalState {
  try {
    if (fs.existsSync(PROFESSOR_LOCAL_FILE)) {
      const raw = JSON.parse(fs.readFileSync(PROFESSOR_LOCAL_FILE, 'utf-8'));
      return {
        settings: { ...getDefaultProfessorSettings(), ...(raw?.settings || {}) },
        notes: Array.isArray(raw?.notes) ? raw.notes : [],
      };
    }
  } catch {
    // recreate clean state if file is corrupt
  }
  const initial: ProfessorLocalState = {
    settings: getDefaultProfessorSettings(),
    notes: [],
  };
  writeLocalProfessorState(initial);
  return initial;
}

function writeLocalProfessorState(state: ProfessorLocalState): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${PROFESSOR_LOCAL_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf-8');
  fs.renameSync(tmp, PROFESSOR_LOCAL_FILE);
}

let pgTablesVerified: boolean | null = null;

async function canUsePgProfessorTables(): Promise<boolean> {
  if (!isPostgresEnabled()) return false;
  if (pgTablesVerified !== null) return pgTablesVerified;
  try {
    const res = await getPool().query(
      `SELECT to_regclass('public.notutorr_professor_notes') AS notes_tbl,
              to_regclass('public.notutorr_professor_settings') AS settings_tbl`,
    );
    pgTablesVerified = Boolean(res.rows[0]?.notes_tbl && res.rows[0]?.settings_tbl);
  } catch {
    pgTablesVerified = false;
  }
  return pgTablesVerified;
}

export async function loadProfessorSettings(): Promise<ProfessorWorkspaceSettings> {
  if (await canUsePgProfessorTables()) {
    const res = await getPool().query(`SELECT settings_json, updated_at FROM notutorr_professor_settings WHERE id = 'default'`);
    if (res.rows[0]?.settings_json) {
      return {
        ...getDefaultProfessorSettings(),
        ...res.rows[0].settings_json,
        updatedAt: new Date(res.rows[0].updated_at || Date.now()).toISOString(),
      };
    }
    return getDefaultProfessorSettings();
  }
  return readLocalProfessorState().settings;
}

export async function saveProfessorSettings(
  patch: Partial<ProfessorWorkspaceSettings>,
  actor = 'admin',
): Promise<ProfessorWorkspaceSettings> {
  const current = await loadProfessorSettings();
  const next: ProfessorWorkspaceSettings = {
    ...current,
    ...patch,
    enabledSkills: Array.isArray(patch.enabledSkills) ? patch.enabledSkills : current.enabledSkills,
    updatedAt: new Date().toISOString(),
  };

  if (await canUsePgProfessorTables()) {
    await getPool().query(
      `INSERT INTO notutorr_professor_settings (id, settings_json, updated_at)
       VALUES ('default', $1::jsonb, NOW())
       ON CONFLICT (id) DO UPDATE SET settings_json = EXCLUDED.settings_json, updated_at = NOW()`,
      [JSON.stringify(next)],
    );
  } else {
    const local = readLocalProfessorState();
    local.settings = next;
    writeLocalProfessorState(local);
  }

  await recordAgentAuditLog({
    agentId: PROFESSOR_AGENT_ID,
    agentName: 'Notutorr Professor',
    eventType: 'professor_settings_updated',
    description: `Updated Notutorr Professor skills & pedagogy settings (${next.enabledSkills.length} active skills) by ${actor}.`,
    metadata: { actor, enabledSkillsCount: next.enabledSkills.length, defaultNoteFormat: next.defaultNoteFormat },
  });

  return next;
}

export async function listProfessorNotes(): Promise<ProfessorNotePackage[]> {
  if (await canUsePgProfessorTables()) {
    const res = await getPool().query(
      `SELECT payload_json FROM notutorr_professor_notes ORDER BY updated_at DESC LIMIT 200`,
    );
    return res.rows.map((r: any) => r.payload_json as ProfessorNotePackage);
  }
  const local = readLocalProfessorState();
  return [...local.notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getProfessorNoteById(id: string): Promise<ProfessorNotePackage | null> {
  if (await canUsePgProfessorTables()) {
    const res = await getPool().query(`SELECT payload_json FROM notutorr_professor_notes WHERE id = $1`, [id]);
    return (res.rows[0]?.payload_json as ProfessorNotePackage) || null;
  }
  const local = readLocalProfessorState();
  return local.notes.find((n) => n.id === id) || null;
}

export async function saveProfessorNote(note: ProfessorNotePackage): Promise<ProfessorNotePackage> {
  if (await canUsePgProfessorTables()) {
    await getPool().query(
      `INSERT INTO notutorr_professor_notes (id, title, subject, gs_paper, note_format, status, quality_score, payload_json, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10)
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title,
         subject = EXCLUDED.subject,
         gs_paper = EXCLUDED.gs_paper,
         note_format = EXCLUDED.note_format,
         status = EXCLUDED.status,
         quality_score = EXCLUDED.quality_score,
         payload_json = EXCLUDED.payload_json,
         updated_at = EXCLUDED.updated_at`,
      [
        note.id,
        note.title,
        note.subject,
        note.gsPaper,
        note.noteFormat,
        note.status,
        note.qualityScore,
        JSON.stringify(note),
        note.createdAt,
        note.updatedAt,
      ],
    );
    return note;
  }

  const local = readLocalProfessorState();
  const idx = local.notes.findIndex((n) => n.id === note.id);
  if (idx >= 0) local.notes[idx] = note;
  else local.notes.unshift(note);
  writeLocalProfessorState(local);
  return note;
}

export async function deleteProfessorNoteById(id: string, actor = 'admin'): Promise<void> {
  const existing = await getProfessorNoteById(id);
  if (!existing) throw Object.assign(new Error('Professor note not found'), { statusCode: 404 });

  if (await canUsePgProfessorTables()) {
    await getPool().query(`DELETE FROM notutorr_professor_notes WHERE id = $1`, [id]);
  } else {
    const local = readLocalProfessorState();
    local.notes = local.notes.filter((n) => n.id !== id);
    writeLocalProfessorState(local);
  }

  await recordAgentAuditLog({
    agentId: PROFESSOR_AGENT_ID,
    agentName: 'Notutorr Professor',
    eventType: 'professor_note_deleted',
    description: `Deleted Professor note "${existing.title}" (${existing.subject}) by ${actor}.`,
    metadata: { noteId: id, actor },
  });
}

export async function loadProfessorWorkspace(): Promise<ProfessorWorkspacePayload> {
  const [overview, settings, notes, perm] = await Promise.all([
    loadAgentsOverview(),
    loadProfessorSettings(),
    listProfessorNotes(),
    checkAgentPermission(PROFESSOR_AGENT_ID, 'study_materials', 'Create'),
  ]);

  const agent = overview.agents.find((a) => a.id === PROFESSOR_AGENT_ID) || null;
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const aiConfigured = Boolean(apiKey && apiKey !== 'none');

  const uniqueSubjects = new Set(notes.map((n) => n.subject.trim().toLowerCase()).filter(Boolean));

  return {
    agent,
    aiConfigured,
    permissionStatus: perm,
    skillsCatalog: PROFESSOR_SKILLS_CATALOG,
    settings,
    notes,
    stats: {
      totalNotes: notes.length,
      drafts: notes.filter((n) => n.status === 'Draft' || n.status === 'Revision Requested').length,
      pendingApproval: notes.filter((n) => n.status === 'Pending Approval').length,
      approved: notes.filter((n) => n.status === 'Approved').length,
      published: notes.filter((n) => n.status === 'Published').length,
      subjectsCovered: uniqueSubjects.size,
    },
  };
}
