import fs from 'fs';
import path from 'path';
import { getPool, isPostgresEnabled, setPostgresReachable } from '../database/pgAdapter';
import {
  CmsAuditLogEntry,
  CmsAwpConfig,
  CmsAwpQuestion,
  CmsEvaluationConfig,
  CmsExamPaper,
  CmsInstructionDoc,
  CmsMainsQuestion,
  CmsOverviewStats,
  CmsPrelimsQuestion,
  CmsPublishStatus,
  CmsSystemRules,
  CmsVersionSnapshot,
  PublicPracticeBundle,
} from '../../types/practiceCms';
import {
  buildDefaultAwpConfig,
  buildDefaultEvaluationConfig,
  buildDefaultInstructions,
  buildDefaultPapers,
  buildDefaultSystemRules,
  buildStarterAwpQuestions,
  buildStarterMainsQuestions,
  buildStarterPrelimsQuestions,
} from './practiceCmsDefaults';

interface LocalCmsState {
  bundleVersion: number;
  papers: CmsExamPaper[];
  prelimsQuestions: CmsPrelimsQuestion[];
  mainsQuestions: CmsMainsQuestion[];
  awpQuestions: CmsAwpQuestion[];
  instructions: CmsInstructionDoc[];
  awpConfig: { draft: CmsAwpConfig; published: CmsAwpConfig; version: number };
  systemRules: { draft: CmsSystemRules; published: CmsSystemRules; version: number };
  evaluationConfig: { draft: CmsEvaluationConfig; published: CmsEvaluationConfig; version: number };
  versions: CmsVersionSnapshot[];
  auditLogs: CmsAuditLogEntry[];
  attempts: Array<Record<string, any>>;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const LOCAL_CMS_FILE = path.join(DATA_DIR, 'practice-cms-db.json');

let pgSeeded = false;

function readLocalState(): LocalCmsState {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(LOCAL_CMS_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(LOCAL_CMS_FILE, 'utf8'));
      if (parsed && Array.isArray(parsed.papers) && parsed.papers.length > 0) {
        return parsed as LocalCmsState;
      }
    } catch {
      // Fall through to re-seed defaults cleanly
    }
  }
  const defAwp = buildDefaultAwpConfig();
  const defRules = buildDefaultSystemRules();
  const defEval = buildDefaultEvaluationConfig();
  const initial: LocalCmsState = {
    bundleVersion: 1,
    papers: buildDefaultPapers(),
    prelimsQuestions: buildStarterPrelimsQuestions(),
    mainsQuestions: buildStarterMainsQuestions(),
    awpQuestions: buildStarterAwpQuestions(),
    instructions: buildDefaultInstructions(),
    awpConfig: { draft: defAwp, published: defAwp, version: 1 },
    systemRules: { draft: defRules, published: defRules, version: 1 },
    evaluationConfig: { draft: defEval, published: defEval, version: 1 },
    versions: [],
    auditLogs: [],
    attempts: [],
  };
  fs.writeFileSync(LOCAL_CMS_FILE, JSON.stringify(initial, null, 2), 'utf8');
  return initial;
}

function writeLocalState(state: LocalCmsState): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(LOCAL_CMS_FILE, JSON.stringify(state, null, 2), 'utf8');
}

async function ensurePgSeeded(): Promise<boolean> {
  if (!isPostgresEnabled()) return false;
  if (pgSeeded) return true;
  try {
    const p = getPool();
    const res = await p.query('SELECT COUNT(*)::int AS cnt FROM public.practice_exam_papers');
    if (Number(res.rows[0]?.cnt || 0) === 0) {
      const papers = buildDefaultPapers();
      for (const paper of papers) {
        await p.query(
          `INSERT INTO public.practice_exam_papers (
            id, category, paper_order, paper_code, title, description,
            total_questions, max_marks, marks_per_correct, negative_marks,
            duration_minutes, section_count, questions_per_section,
            section_structure, default_word_limits, uses_optional_subject,
            availability_status, instructions_html, published_version, published_snapshot_json
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb,$15::jsonb,$16,$17,$18,$19,$20::jsonb)
          ON CONFLICT (id) DO NOTHING`,
          [
            paper.id, paper.category, paper.paperOrder, paper.paperCode, paper.title, paper.description,
            paper.totalQuestions, paper.maxMarks, paper.marksPerCorrect, paper.negativeMarks,
            paper.durationMinutes, paper.sectionCount, paper.questionsPerSection,
            JSON.stringify(paper.sectionStructure), JSON.stringify(paper.defaultWordLimits),
            paper.usesOptionalSubject, paper.availabilityStatus, paper.instructionsHtml,
            paper.publishedVersion, JSON.stringify(paper),
          ]
        );
      }

      for (const q of buildStarterPrelimsQuestions()) {
        await p.query(
          `INSERT INTO public.practice_prelims_questions (
            id, paper_id, question_number, section_number, question_text, question_image_url,
            options_json, correct_option, explanation_html, subject, topic, subtopic,
            difficulty, marks, negative_marks, status, version
          ) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
          ON CONFLICT (id) DO NOTHING`,
          [
            q.id, q.paperId, q.questionNumber, q.sectionNumber, q.questionText, q.questionImageUrl,
            JSON.stringify(q.options), q.correctOption, q.explanationHtml || '', q.subject, q.topic, q.subtopic,
            q.difficulty, q.marks, q.negativeMarks, q.status, q.version,
          ]
        );
      }

      for (const m of buildStarterMainsQuestions()) {
        await p.query(
          `INSERT INTO public.practice_mains_questions (
            id, paper_id, question_number, section_label, subject, topic, question_text,
            attachments_json, subquestions_json, marks, word_limit, difficulty,
            model_answer_html, expected_key_points, evaluation_rubric_json, status, version
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb,$10,$11,$12,$13,$14::jsonb,$15::jsonb,$16,$17)
          ON CONFLICT (id) DO NOTHING`,
          [
            m.id, m.paperId, m.questionNumber, m.sectionLabel, m.subject, m.topic, m.questionText,
            JSON.stringify(m.attachments), JSON.stringify(m.subquestions), m.marks, m.wordLimit, m.difficulty,
            m.modelAnswerHtml || '', JSON.stringify(m.expectedKeyPoints || []),
            JSON.stringify(m.evaluationRubric || {}), m.status, m.version,
          ]
        );
      }

      for (const a of buildStarterAwpQuestions()) {
        await p.query(
          `INSERT INTO public.practice_awp_questions (
            id, category_id, subject, topic, question_text, word_limit, max_marks,
            writing_duration_minutes, model_answer_html, expected_points,
            evaluation_rubric_json, publish_date, expiry_date, status, version
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11::jsonb,$12,$13,$14,$15)
          ON CONFLICT (id) DO NOTHING`,
          [
            a.id, a.categoryId, a.subject, a.topic, a.questionText, a.wordLimit, a.maxMarks,
            a.writingDurationMinutes, a.modelAnswerHtml || '', JSON.stringify(a.expectedPoints || []),
            JSON.stringify(a.evaluationRubric || {}), a.publishDate, a.expiryDate, a.status, a.version,
          ]
        );
      }

      for (const doc of buildDefaultInstructions()) {
        await p.query(
          `INSERT INTO public.practice_cms_instructions (slug, title, draft_html, published_html, status, version)
           VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (slug) DO NOTHING`,
          [doc.slug, doc.title, doc.draftHtml, doc.publishedHtml, doc.status, doc.version]
        );
      }

      const settingPairs: Array<[string, any]> = [
        ['awp_config', buildDefaultAwpConfig()],
        ['system_rules', buildDefaultSystemRules()],
        ['evaluation_config', buildDefaultEvaluationConfig()],
      ];
      for (const [k, v] of settingPairs) {
        await p.query(
          `INSERT INTO public.practice_cms_settings (key, draft_json, published_json, published_version)
           VALUES ($1,$2::jsonb,$2::jsonb,1) ON CONFLICT (key) DO NOTHING`,
          [k, JSON.stringify(v)]
        );
      }
    }
    pgSeeded = true;
    return true;
  } catch (err) {
    console.warn('[PracticeCMS] Falling back to local store:', (err as Error).message);
    setPostgresReachable(false);
    return false;
  }
}

function mapPaperRow(r: any): CmsExamPaper {
  return {
    id: r.id,
    category: r.category,
    paperOrder: Number(r.paper_order || 1),
    paperCode: r.paper_code,
    title: r.title,
    description: r.description || '',
    totalQuestions: Number(r.total_questions || 20),
    maxMarks: Number(r.max_marks || 200),
    marksPerCorrect: Number(r.marks_per_correct || 2),
    negativeMarks: Number(r.negative_marks || 0),
    durationMinutes: Number(r.duration_minutes || 120),
    sectionCount: Number(r.section_count || 1),
    questionsPerSection: Number(r.questions_per_section || 10),
    sectionStructure: Array.isArray(r.section_structure) ? r.section_structure : [],
    defaultWordLimits: Array.isArray(r.default_word_limits) ? r.default_word_limits : [],
    usesOptionalSubject: Boolean(r.uses_optional_subject),
    availabilityStatus: r.availability_status || 'published',
    instructionsHtml: r.instructions_html || '',
    publishedVersion: Number(r.published_version || 1),
    publishedSnapshotJson: r.published_snapshot_json || null,
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
  };
}

function mapPrelimsRow(r: any): CmsPrelimsQuestion {
  return {
    id: r.id,
    paperId: r.paper_id,
    questionNumber: Number(r.question_number || 1),
    sectionNumber: Number(r.section_number || 1),
    questionText: r.question_text || '',
    questionImageUrl: r.question_image_url || '',
    options: Array.isArray(r.options_json) ? r.options_json : [],
    correctOption: r.correct_option || 'A',
    explanationHtml: r.explanation_html || '',
    subject: r.subject || 'General Studies',
    topic: r.topic || 'General',
    subtopic: r.subtopic || '',
    difficulty: r.difficulty || 'Medium',
    marks: Number(r.marks || 2),
    negativeMarks: Number(r.negative_marks || 0),
    status: r.status || 'draft',
    version: Number(r.version || 1),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
  };
}

function mapMainsRow(r: any): CmsMainsQuestion {
  return {
    id: r.id,
    paperId: r.paper_id,
    questionNumber: Number(r.question_number || 1),
    sectionLabel: r.section_label || 'Section A',
    subject: r.subject || '',
    topic: r.topic || '',
    questionText: r.question_text || '',
    attachments: Array.isArray(r.attachments_json) ? r.attachments_json : [],
    subquestions: Array.isArray(r.subquestions_json) ? r.subquestions_json : [],
    marks: Number(r.marks || 15),
    wordLimit: Number(r.word_limit || 250),
    difficulty: r.difficulty || 'Medium',
    modelAnswerHtml: r.model_answer_html || '',
    expectedKeyPoints: Array.isArray(r.expected_key_points) ? r.expected_key_points : [],
    evaluationRubric: r.evaluation_rubric_json || {},
    status: r.status || 'draft',
    version: Number(r.version || 1),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
  };
}

function mapAwpRow(r: any): CmsAwpQuestion {
  return {
    id: r.id,
    categoryId: r.category_id,
    subject: r.subject || '',
    topic: r.topic || '',
    questionText: r.question_text || '',
    wordLimit: Number(r.word_limit || 150),
    maxMarks: Number(r.max_marks || 10),
    writingDurationMinutes: Number(r.writing_duration_minutes || 7),
    modelAnswerHtml: r.model_answer_html || '',
    expectedPoints: Array.isArray(r.expected_points) ? r.expected_points : [],
    evaluationRubric: r.evaluation_rubric_json || {},
    publishDate: r.publish_date ? String(r.publish_date).slice(0, 10) : null,
    expiryDate: r.expiry_date ? String(r.expiry_date).slice(0, 10) : null,
    status: r.status || 'draft',
    version: Number(r.version || 1),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
  };
}

export async function recordCmsAudit(
  adminUser: string,
  action: string,
  entityType: string,
  entityId: string,
  details: Record<string, any> = {}
): Promise<void> {
  const id = `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const entry: CmsAuditLogEntry = {
    id,
    adminUser: adminUser || 'admin',
    action,
    entityType,
    entityId,
    detailsJson: details,
    createdAt: new Date().toISOString(),
  };

  if (await ensurePgSeeded()) {
    await getPool().query(
      `INSERT INTO public.practice_admin_audit_logs (id, admin_user, action, entity_type, entity_id, details_json)
       VALUES ($1,$2,$3,$4,$5,$6::jsonb)`,
      [entry.id, entry.adminUser, entry.action, entry.entityType, entry.entityId, JSON.stringify(entry.detailsJson)]
    );
    return;
  }

  const local = readLocalState();
  local.auditLogs = [entry, ...local.auditLogs].slice(0, 200);
  writeLocalState(local);
}

export async function saveVersionSnapshot(
  entityType: string,
  entityId: string,
  versionNumber: number,
  snapshotJson: Record<string, any>,
  changeSummary: string,
  publishedBy: string
): Promise<CmsVersionSnapshot> {
  const snap: CmsVersionSnapshot = {
    id: `ver-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    entityType,
    entityId,
    versionNumber,
    snapshotJson,
    changeSummary,
    publishedBy: publishedBy || 'admin',
    createdAt: new Date().toISOString(),
  };

  if (await ensurePgSeeded()) {
    await getPool().query(
      `INSERT INTO public.practice_cms_versions (id, entity_type, entity_id, version_number, snapshot_json, change_summary, published_by)
       VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7)`,
      [snap.id, snap.entityType, snap.entityId, snap.versionNumber, JSON.stringify(snap.snapshotJson), snap.changeSummary, snap.publishedBy]
    );
    return snap;
  }

  const local = readLocalState();
  local.versions = [snap, ...local.versions].slice(0, 250);
  writeLocalState(local);
  return snap;
}

export const practiceCmsStore = {
  async getOverview(): Promise<CmsOverviewStats> {
    if (await ensurePgSeeded()) {
      const p = getPool();
      const [prelimsRes, mainsRes, awpRes, papersRes, auditsRes] = await Promise.all([
        p.query('SELECT id, paper_id, question_text, status, updated_at FROM public.practice_prelims_questions'),
        p.query('SELECT id, paper_id, question_text, status, updated_at FROM public.practice_mains_questions'),
        p.query('SELECT id, subject, question_text, status, updated_at FROM public.practice_awp_questions'),
        p.query('SELECT id, title, availability_status, updated_at FROM public.practice_exam_papers'),
        p.query('SELECT * FROM public.practice_admin_audit_logs ORDER BY created_at DESC LIMIT 25'),
      ]);

      const pq = prelimsRes.rows;
      const mq = mainsRes.rows;
      const aq = awpRes.rows;
      const all = [
        ...pq.map((r: any) => ({ id: r.id, kind: r.paper_id === 'prelims-csat' ? 'CSAT Question' : 'GS Question', title: String(r.question_text || '').slice(0, 90), status: r.status, updatedAt: new Date(r.updated_at).toISOString() })),
        ...mq.map((r: any) => ({ id: r.id, kind: `Mains (${r.paper_id})`, title: String(r.question_text || '').slice(0, 90), status: r.status, updatedAt: new Date(r.updated_at).toISOString() })),
        ...aq.map((r: any) => ({ id: r.id, kind: `Daily AWP (${r.subject})`, title: String(r.question_text || '').slice(0, 90), status: r.status, updatedAt: new Date(r.updated_at).toISOString() })),
      ].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

      const allStatus = [...pq, ...mq, ...aq];
      return {
        totalPrelimsQuestions: pq.length,
        totalGsQuestions: pq.filter((q: any) => q.paper_id === 'prelims-gs').length,
        totalCsatQuestions: pq.filter((q: any) => q.paper_id === 'prelims-csat').length,
        totalMainsQuestions: mq.length,
        totalPublishedPapers: papersRes.rows.filter((r: any) => r.availability_status === 'published').length,
        totalAwpQuestions: aq.length,
        draftQuestions: allStatus.filter((q: any) => q.status === 'draft').length,
        publishedQuestions: allStatus.filter((q: any) => q.status === 'published').length,
        recentUpdates: all.slice(0, 12),
        auditLogs: auditsRes.rows.map((r: any) => ({
          id: r.id,
          adminUser: r.admin_user,
          action: r.action,
          entityType: r.entity_type,
          entityId: r.entity_id,
          detailsJson: r.details_json || {},
          createdAt: new Date(r.created_at).toISOString(),
        })),
      };
    }

    const st = readLocalState();
    const all = [
      ...st.prelimsQuestions.map((q) => ({ id: q.id, kind: q.paperId === 'prelims-csat' ? 'CSAT Question' : 'GS Question', title: q.questionText.slice(0, 90), status: q.status, updatedAt: q.updatedAt })),
      ...st.mainsQuestions.map((q) => ({ id: q.id, kind: `Mains (${q.paperId})`, title: q.questionText.slice(0, 90), status: q.status, updatedAt: q.updatedAt })),
      ...st.awpQuestions.map((q) => ({ id: q.id, kind: `Daily AWP (${q.subject})`, title: q.questionText.slice(0, 90), status: q.status, updatedAt: q.updatedAt })),
    ].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

    const allQ = [...st.prelimsQuestions, ...st.mainsQuestions, ...st.awpQuestions];
    return {
      totalPrelimsQuestions: st.prelimsQuestions.length,
      totalGsQuestions: st.prelimsQuestions.filter((q) => q.paperId === 'prelims-gs').length,
      totalCsatQuestions: st.prelimsQuestions.filter((q) => q.paperId === 'prelims-csat').length,
      totalMainsQuestions: st.mainsQuestions.length,
      totalPublishedPapers: st.papers.filter((p) => p.availabilityStatus === 'published').length,
      totalAwpQuestions: st.awpQuestions.length,
      draftQuestions: allQ.filter((q) => q.status === 'draft').length,
      publishedQuestions: allQ.filter((q) => q.status === 'published').length,
      recentUpdates: all.slice(0, 12),
      auditLogs: st.auditLogs.slice(0, 25),
    };
  },

  async listPapers(): Promise<CmsExamPaper[]> {
    if (await ensurePgSeeded()) {
      const res = await getPool().query('SELECT * FROM public.practice_exam_papers ORDER BY category ASC, paper_order ASC');
      return res.rows.map(mapPaperRow);
    }
    return readLocalState().papers;
  },

  async updatePaper(id: string, patch: Partial<CmsExamPaper>, publishNow: boolean, adminUser: string): Promise<CmsExamPaper | null> {
    const papers = await this.listPapers();
    const existing = papers.find((p) => p.id === id);
    if (!existing) return null;

    const nextVersion = publishNow ? existing.publishedVersion + 1 : existing.publishedVersion;
    const updated: CmsExamPaper = {
      ...existing,
      ...patch,
      id: existing.id,
      publishedVersion: nextVersion,
      availabilityStatus: publishNow ? 'published' : patch.availabilityStatus || existing.availabilityStatus,
      updatedAt: new Date().toISOString(),
    };
    if (publishNow) {
      updated.publishedSnapshotJson = { ...updated };
    }

    if (await ensurePgSeeded()) {
      await getPool().query(
        `UPDATE public.practice_exam_papers SET
           title=$2, description=$3, total_questions=$4, max_marks=$5,
           marks_per_correct=$6, negative_marks=$7, duration_minutes=$8,
           section_count=$9, questions_per_section=$10, section_structure=$11::jsonb,
           default_word_limits=$12::jsonb, uses_optional_subject=$13,
           availability_status=$14, instructions_html=$15,
           published_version=$16, published_snapshot_json=$17::jsonb, updated_at=NOW()
         WHERE id=$1`,
        [
          updated.id, updated.title, updated.description, updated.totalQuestions, updated.maxMarks,
          updated.marksPerCorrect, updated.negativeMarks, updated.durationMinutes,
          updated.sectionCount, updated.questionsPerSection, JSON.stringify(updated.sectionStructure),
          JSON.stringify(updated.defaultWordLimits), updated.usesOptionalSubject,
          updated.availabilityStatus, updated.instructionsHtml,
          updated.publishedVersion, JSON.stringify(updated.publishedSnapshotJson || updated),
        ]
      );
    } else {
      const st = readLocalState();
      st.papers = st.papers.map((p) => (p.id === id ? updated : p));
      if (publishNow) st.bundleVersion += 1;
      writeLocalState(st);
    }

    if (publishNow) {
      await saveVersionSnapshot('paper', updated.id, nextVersion, updated, `Published paper ${updated.title}`, adminUser);
    }
    await recordCmsAudit(adminUser, publishNow ? 'PUBLISH_PAPER' : 'UPDATE_PAPER', 'paper', updated.id, { title: updated.title, version: nextVersion });
    return updated;
  },

  async listPrelimsQuestions(paperId?: string): Promise<CmsPrelimsQuestion[]> {
    if (await ensurePgSeeded()) {
      const sql = paperId
        ? 'SELECT * FROM public.practice_prelims_questions WHERE paper_id=$1 ORDER BY section_number ASC, question_number ASC, created_at DESC'
        : 'SELECT * FROM public.practice_prelims_questions ORDER BY paper_id ASC, section_number ASC, question_number ASC';
      const res = await getPool().query(sql, paperId ? [paperId] : []);
      return res.rows.map(mapPrelimsRow);
    }
    const all = readLocalState().prelimsQuestions;
    return paperId ? all.filter((q) => q.paperId === paperId) : all;
  },

  async upsertPrelimsQuestion(input: Partial<CmsPrelimsQuestion>, adminUser: string): Promise<CmsPrelimsQuestion> {
    const now = new Date().toISOString();
    const list = await this.listPrelimsQuestions();
    const existing = input.id ? list.find((q) => q.id === input.id) : undefined;
    const id = existing?.id || `PRE-${input.paperId === 'prelims-csat' ? 'CSAT' : 'GS'}-${Date.now().toString().slice(-6)}`;
    const record: CmsPrelimsQuestion = {
      id,
      paperId: input.paperId || existing?.paperId || 'prelims-gs',
      questionNumber: Number(input.questionNumber ?? existing?.questionNumber ?? list.filter((q) => q.paperId === (input.paperId || 'prelims-gs')).length + 1),
      sectionNumber: Number(input.sectionNumber ?? existing?.sectionNumber ?? 1),
      questionText: String(input.questionText ?? existing?.questionText ?? '').trim(),
      questionImageUrl: String(input.questionImageUrl ?? existing?.questionImageUrl ?? ''),
      options: Array.isArray(input.options) ? input.options : existing?.options || [
        { key: 'A', text: '' },
        { key: 'B', text: '' },
        { key: 'C', text: '' },
        { key: 'D', text: '' },
      ],
      correctOption: String(input.correctOption ?? existing?.correctOption ?? 'A'),
      explanationHtml: String(input.explanationHtml ?? existing?.explanationHtml ?? ''),
      subject: String(input.subject ?? existing?.subject ?? 'Indian Polity'),
      topic: String(input.topic ?? existing?.topic ?? 'General'),
      subtopic: String(input.subtopic ?? existing?.subtopic ?? ''),
      difficulty: (input.difficulty ?? existing?.difficulty ?? 'Medium') as any,
      marks: Number(input.marks ?? existing?.marks ?? (input.paperId === 'prelims-csat' ? 2.5 : 2)),
      negativeMarks: Number(input.negativeMarks ?? existing?.negativeMarks ?? (input.paperId === 'prelims-csat' ? 0.8333 : 0.6667)),
      status: (input.status ?? existing?.status ?? 'draft') as CmsPublishStatus,
      version: existing ? existing.version + 1 : 1,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };

    if (await ensurePgSeeded()) {
      await getPool().query(
        `INSERT INTO public.practice_prelims_questions (
          id, paper_id, question_number, section_number, question_text, question_image_url,
          options_json, correct_option, explanation_html, subject, topic, subtopic,
          difficulty, marks, negative_marks, status, version, created_at, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,NOW())
        ON CONFLICT (id) DO UPDATE SET
          paper_id=EXCLUDED.paper_id, question_number=EXCLUDED.question_number, section_number=EXCLUDED.section_number,
          question_text=EXCLUDED.question_text, question_image_url=EXCLUDED.question_image_url,
          options_json=EXCLUDED.options_json, correct_option=EXCLUDED.correct_option, explanation_html=EXCLUDED.explanation_html,
          subject=EXCLUDED.subject, topic=EXCLUDED.topic, subtopic=EXCLUDED.subtopic,
          difficulty=EXCLUDED.difficulty, marks=EXCLUDED.marks, negative_marks=EXCLUDED.negative_marks,
          status=EXCLUDED.status, version=EXCLUDED.version, updated_at=NOW()`,
        [
          record.id, record.paperId, record.questionNumber, record.sectionNumber, record.questionText, record.questionImageUrl,
          JSON.stringify(record.options), record.correctOption, record.explanationHtml || '', record.subject, record.topic, record.subtopic,
          record.difficulty, record.marks, record.negativeMarks, record.status, record.version, record.createdAt,
        ]
      );
    } else {
      const st = readLocalState();
      const idx = st.prelimsQuestions.findIndex((q) => q.id === record.id);
      if (idx >= 0) st.prelimsQuestions[idx] = record;
      else st.prelimsQuestions.unshift(record);
      writeLocalState(st);
    }

    await recordCmsAudit(adminUser, existing ? 'UPDATE_PRELIMS_Q' : 'CREATE_PRELIMS_Q', 'prelims_question', record.id, { paperId: record.paperId, status: record.status });
    return record;
  },

  async setPrelimsStatus(id: string, status: CmsPublishStatus, adminUser: string): Promise<CmsPrelimsQuestion | null> {
    const list = await this.listPrelimsQuestions();
    const q = list.find((item) => item.id === id);
    if (!q) return null;
    const saved = await this.upsertPrelimsQuestion({ ...q, status }, adminUser);
    if (status === 'published') {
      await saveVersionSnapshot('prelims_question', saved.id, saved.version, saved, `Published ${saved.id}`, adminUser);
    }
    return saved;
  },

  async deletePrelimsQuestion(id: string, adminUser: string): Promise<void> {
    if (await ensurePgSeeded()) {
      await getPool().query('DELETE FROM public.practice_prelims_questions WHERE id=$1', [id]);
    } else {
      const st = readLocalState();
      st.prelimsQuestions = st.prelimsQuestions.filter((q) => q.id !== id);
      writeLocalState(st);
    }
    await recordCmsAudit(adminUser, 'DELETE_PRELIMS_Q', 'prelims_question', id);
  },

  async listMainsQuestions(paperId?: string): Promise<CmsMainsQuestion[]> {
    if (await ensurePgSeeded()) {
      const sql = paperId
        ? 'SELECT * FROM public.practice_mains_questions WHERE paper_id=$1 ORDER BY question_number ASC, created_at DESC'
        : 'SELECT * FROM public.practice_mains_questions ORDER BY paper_id ASC, question_number ASC';
      const res = await getPool().query(sql, paperId ? [paperId] : []);
      return res.rows.map(mapMainsRow);
    }
    const all = readLocalState().mainsQuestions;
    return paperId ? all.filter((q) => q.paperId === paperId) : all;
  },

  async upsertMainsQuestion(input: Partial<CmsMainsQuestion>, adminUser: string): Promise<CmsMainsQuestion> {
    const now = new Date().toISOString();
    const list = await this.listMainsQuestions();
    const existing = input.id ? list.find((q) => q.id === input.id) : undefined;
    const paperId = input.paperId || existing?.paperId || 'gs-1';
    const id = existing?.id || `MAINS-${paperId.toUpperCase()}-${Date.now().toString().slice(-6)}`;
    const record: CmsMainsQuestion = {
      id,
      paperId,
      questionNumber: Number(input.questionNumber ?? existing?.questionNumber ?? list.filter((q) => q.paperId === paperId).length + 1),
      sectionLabel: String(input.sectionLabel ?? existing?.sectionLabel ?? 'Section A'),
      subject: String(input.subject ?? existing?.subject ?? ''),
      topic: String(input.topic ?? existing?.topic ?? ''),
      questionText: String(input.questionText ?? existing?.questionText ?? '').trim(),
      attachments: Array.isArray(input.attachments) ? input.attachments : existing?.attachments || [],
      subquestions: Array.isArray(input.subquestions) ? input.subquestions : existing?.subquestions || [],
      marks: Number(input.marks ?? existing?.marks ?? 15),
      wordLimit: Number(input.wordLimit ?? existing?.wordLimit ?? 250),
      difficulty: (input.difficulty ?? existing?.difficulty ?? 'Medium') as any,
      modelAnswerHtml: String(input.modelAnswerHtml ?? existing?.modelAnswerHtml ?? ''),
      expectedKeyPoints: Array.isArray(input.expectedKeyPoints) ? input.expectedKeyPoints : existing?.expectedKeyPoints || [],
      evaluationRubric: input.evaluationRubric ?? existing?.evaluationRubric ?? {},
      status: (input.status ?? existing?.status ?? 'draft') as CmsPublishStatus,
      version: existing ? existing.version + 1 : 1,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };

    if (await ensurePgSeeded()) {
      await getPool().query(
        `INSERT INTO public.practice_mains_questions (
          id, paper_id, question_number, section_label, subject, topic, question_text,
          attachments_json, subquestions_json, marks, word_limit, difficulty,
          model_answer_html, expected_key_points, evaluation_rubric_json, status, version, created_at, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb,$10,$11,$12,$13,$14::jsonb,$15::jsonb,$16,$17,$18,NOW())
        ON CONFLICT (id) DO UPDATE SET
          paper_id=EXCLUDED.paper_id, question_number=EXCLUDED.question_number, section_label=EXCLUDED.section_label,
          subject=EXCLUDED.subject, topic=EXCLUDED.topic, question_text=EXCLUDED.question_text,
          attachments_json=EXCLUDED.attachments_json, subquestions_json=EXCLUDED.subquestions_json,
          marks=EXCLUDED.marks, word_limit=EXCLUDED.word_limit, difficulty=EXCLUDED.difficulty,
          model_answer_html=EXCLUDED.model_answer_html, expected_key_points=EXCLUDED.expected_key_points,
          evaluation_rubric_json=EXCLUDED.evaluation_rubric_json, status=EXCLUDED.status,
          version=EXCLUDED.version, updated_at=NOW()`,
        [
          record.id, record.paperId, record.questionNumber, record.sectionLabel, record.subject, record.topic, record.questionText,
          JSON.stringify(record.attachments), JSON.stringify(record.subquestions), record.marks, record.wordLimit, record.difficulty,
          record.modelAnswerHtml || '', JSON.stringify(record.expectedKeyPoints || []),
          JSON.stringify(record.evaluationRubric || {}), record.status, record.version, record.createdAt,
        ]
      );
    } else {
      const st = readLocalState();
      const idx = st.mainsQuestions.findIndex((q) => q.id === record.id);
      if (idx >= 0) st.mainsQuestions[idx] = record;
      else st.mainsQuestions.unshift(record);
      writeLocalState(st);
    }

    await recordCmsAudit(adminUser, existing ? 'UPDATE_MAINS_Q' : 'CREATE_MAINS_Q', 'mains_question', record.id, { paperId: record.paperId, status: record.status });
    return record;
  },

  async setMainsStatus(id: string, status: CmsPublishStatus, adminUser: string): Promise<CmsMainsQuestion | null> {
    const list = await this.listMainsQuestions();
    const q = list.find((item) => item.id === id);
    if (!q) return null;
    const saved = await this.upsertMainsQuestion({ ...q, status }, adminUser);
    if (status === 'published') {
      await saveVersionSnapshot('mains_question', saved.id, saved.version, saved, `Published ${saved.id}`, adminUser);
    }
    return saved;
  },

  async deleteMainsQuestion(id: string, adminUser: string): Promise<void> {
    if (await ensurePgSeeded()) {
      await getPool().query('DELETE FROM public.practice_mains_questions WHERE id=$1', [id]);
    } else {
      const st = readLocalState();
      st.mainsQuestions = st.mainsQuestions.filter((q) => q.id !== id);
      writeLocalState(st);
    }
    await recordCmsAudit(adminUser, 'DELETE_MAINS_Q', 'mains_question', id);
  },

  async listAwpQuestions(categoryId?: string): Promise<CmsAwpQuestion[]> {
    if (await ensurePgSeeded()) {
      const sql = categoryId
        ? 'SELECT * FROM public.practice_awp_questions WHERE category_id=$1 ORDER BY publish_date DESC NULLS LAST, created_at DESC'
        : 'SELECT * FROM public.practice_awp_questions ORDER BY publish_date DESC NULLS LAST, created_at DESC';
      const res = await getPool().query(sql, categoryId ? [categoryId] : []);
      return res.rows.map(mapAwpRow);
    }
    const all = readLocalState().awpQuestions;
    return categoryId ? all.filter((q) => q.categoryId === categoryId) : all;
  },

  async upsertAwpQuestion(input: Partial<CmsAwpQuestion>, adminUser: string): Promise<CmsAwpQuestion> {
    const now = new Date().toISOString();
    const list = await this.listAwpQuestions();
    const existing = input.id ? list.find((q) => q.id === input.id) : undefined;
    const id = existing?.id || `AWP-Q-${Date.now().toString().slice(-6)}`;
    const record: CmsAwpQuestion = {
      id,
      categoryId: input.categoryId || existing?.categoryId || 'gs-1',
      subject: String(input.subject ?? existing?.subject ?? 'General Studies I'),
      topic: String(input.topic ?? existing?.topic ?? 'General'),
      questionText: String(input.questionText ?? existing?.questionText ?? '').trim(),
      wordLimit: Number(input.wordLimit ?? existing?.wordLimit ?? 150),
      maxMarks: Number(input.maxMarks ?? existing?.maxMarks ?? 10),
      writingDurationMinutes: Number(input.writingDurationMinutes ?? existing?.writingDurationMinutes ?? 7),
      modelAnswerHtml: String(input.modelAnswerHtml ?? existing?.modelAnswerHtml ?? ''),
      expectedPoints: Array.isArray(input.expectedPoints) ? input.expectedPoints : existing?.expectedPoints || [],
      evaluationRubric: input.evaluationRubric ?? existing?.evaluationRubric ?? {},
      publishDate: input.publishDate !== undefined ? input.publishDate : existing?.publishDate || now.slice(0, 10),
      expiryDate: input.expiryDate !== undefined ? input.expiryDate : existing?.expiryDate || null,
      status: (input.status ?? existing?.status ?? 'draft') as CmsPublishStatus,
      version: existing ? existing.version + 1 : 1,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };

    if (await ensurePgSeeded()) {
      await getPool().query(
        `INSERT INTO public.practice_awp_questions (
          id, category_id, subject, topic, question_text, word_limit, max_marks,
          writing_duration_minutes, model_answer_html, expected_points,
          evaluation_rubric_json, publish_date, expiry_date, status, version, created_at, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11::jsonb,$12,$13,$14,$15,$16,NOW())
        ON CONFLICT (id) DO UPDATE SET
          category_id=EXCLUDED.category_id, subject=EXCLUDED.subject, topic=EXCLUDED.topic,
          question_text=EXCLUDED.question_text, word_limit=EXCLUDED.word_limit, max_marks=EXCLUDED.max_marks,
          writing_duration_minutes=EXCLUDED.writing_duration_minutes, model_answer_html=EXCLUDED.model_answer_html,
          expected_points=EXCLUDED.expected_points, evaluation_rubric_json=EXCLUDED.evaluation_rubric_json,
          publish_date=EXCLUDED.publish_date, expiry_date=EXCLUDED.expiry_date,
          status=EXCLUDED.status, version=EXCLUDED.version, updated_at=NOW()`,
        [
          record.id, record.categoryId, record.subject, record.topic, record.questionText,
          record.wordLimit, record.maxMarks, record.writingDurationMinutes,
          record.modelAnswerHtml || '', JSON.stringify(record.expectedPoints || []),
          JSON.stringify(record.evaluationRubric || {}), record.publishDate, record.expiryDate,
          record.status, record.version, record.createdAt,
        ]
      );
    } else {
      const st = readLocalState();
      const idx = st.awpQuestions.findIndex((q) => q.id === record.id);
      if (idx >= 0) st.awpQuestions[idx] = record;
      else st.awpQuestions.unshift(record);
      writeLocalState(st);
    }

    await recordCmsAudit(adminUser, existing ? 'UPDATE_AWP_Q' : 'CREATE_AWP_Q', 'awp_question', record.id, { categoryId: record.categoryId, status: record.status });
    return record;
  },

  async setAwpStatus(id: string, status: CmsPublishStatus, adminUser: string): Promise<CmsAwpQuestion | null> {
    const list = await this.listAwpQuestions();
    const q = list.find((item) => item.id === id);
    if (!q) return null;
    const saved = await this.upsertAwpQuestion({ ...q, status }, adminUser);
    if (status === 'published') {
      await saveVersionSnapshot('awp_question', saved.id, saved.version, saved, `Published AWP ${saved.id}`, adminUser);
    }
    return saved;
  },

  async deleteAwpQuestion(id: string, adminUser: string): Promise<void> {
    if (await ensurePgSeeded()) {
      await getPool().query('DELETE FROM public.practice_awp_questions WHERE id=$1', [id]);
    } else {
      const st = readLocalState();
      st.awpQuestions = st.awpQuestions.filter((q) => q.id !== id);
      writeLocalState(st);
    }
    await recordCmsAudit(adminUser, 'DELETE_AWP_Q', 'awp_question', id);
  },

  async listInstructions(): Promise<CmsInstructionDoc[]> {
    if (await ensurePgSeeded()) {
      const res = await getPool().query('SELECT * FROM public.practice_cms_instructions ORDER BY title ASC');
      return res.rows.map((r: any) => ({
        slug: r.slug,
        title: r.title,
        draftHtml: r.draft_html || '',
        publishedHtml: r.published_html || '',
        status: r.status || 'published',
        version: Number(r.version || 1),
        updatedAt: new Date(r.updated_at).toISOString(),
      }));
    }
    return readLocalState().instructions;
  },

  async saveInstruction(slug: string, draftHtml: string, publishNow: boolean, adminUser: string): Promise<CmsInstructionDoc | null> {
    const all = await this.listInstructions();
    const existing = all.find((d) => d.slug === slug);
    if (!existing) return null;
    const nextVersion = publishNow ? existing.version + 1 : existing.version;
    const updated: CmsInstructionDoc = {
      ...existing,
      draftHtml,
      publishedHtml: publishNow ? draftHtml : existing.publishedHtml,
      status: publishNow ? 'published' : existing.status,
      version: nextVersion,
      updatedAt: new Date().toISOString(),
    };

    if (await ensurePgSeeded()) {
      await getPool().query(
        `UPDATE public.practice_cms_instructions SET draft_html=$2, published_html=$3, status=$4, version=$5, updated_at=NOW() WHERE slug=$1`,
        [updated.slug, updated.draftHtml, updated.publishedHtml, updated.status, updated.version]
      );
    } else {
      const st = readLocalState();
      st.instructions = st.instructions.map((d) => (d.slug === slug ? updated : d));
      writeLocalState(st);
    }

    if (publishNow) {
      await saveVersionSnapshot('instruction', slug, nextVersion, updated, `Published instructions: ${updated.title}`, adminUser);
    }
    await recordCmsAudit(adminUser, publishNow ? 'PUBLISH_INSTRUCTION' : 'SAVE_INSTRUCTION_DRAFT', 'instruction', slug);
    return updated;
  },

  async getSettings(): Promise<{
    awpConfig: CmsAwpConfig;
    systemRules: CmsSystemRules;
    evaluationConfig: CmsEvaluationConfig;
    awpVersion: number;
    rulesVersion: number;
    evalVersion: number;
  }> {
    if (await ensurePgSeeded()) {
      const res = await getPool().query('SELECT * FROM public.practice_cms_settings');
      const map: Record<string, any> = {};
      for (const r of res.rows) map[r.key] = r;
      return {
        awpConfig: map.awp_config?.draft_json || buildDefaultAwpConfig(),
        systemRules: map.system_rules?.draft_json || buildDefaultSystemRules(),
        evaluationConfig: map.evaluation_config?.draft_json || buildDefaultEvaluationConfig(),
        awpVersion: Number(map.awp_config?.published_version || 1),
        rulesVersion: Number(map.system_rules?.published_version || 1),
        evalVersion: Number(map.evaluation_config?.published_version || 1),
      };
    }
    const st = readLocalState();
    return {
      awpConfig: st.awpConfig.draft,
      systemRules: st.systemRules.draft,
      evaluationConfig: st.evaluationConfig.draft,
      awpVersion: st.awpConfig.version,
      rulesVersion: st.systemRules.version,
      evalVersion: st.evaluationConfig.version,
    };
  },

  async saveSettings(
    key: 'awp_config' | 'system_rules' | 'evaluation_config',
    payload: Record<string, any>,
    publishNow: boolean,
    adminUser: string
  ): Promise<{ version: number }> {
    if (await ensurePgSeeded()) {
      const p = getPool();
      const cur = await p.query('SELECT published_version FROM public.practice_cms_settings WHERE key=$1', [key]);
      const curVer = Number(cur.rows[0]?.published_version || 1);
      const nextVer = publishNow ? curVer + 1 : curVer;
      await p.query(
        `INSERT INTO public.practice_cms_settings (key, draft_json, published_json, published_version, updated_at)
         VALUES ($1,$2::jsonb,$2::jsonb,$3,NOW())
         ON CONFLICT (key) DO UPDATE SET
           draft_json = EXCLUDED.draft_json,
           published_json = CASE WHEN $4 THEN EXCLUDED.draft_json ELSE public.practice_cms_settings.published_json END,
           published_version = $3,
           updated_at = NOW()`,
        [key, JSON.stringify(payload), nextVer, publishNow]
      );
      if (publishNow) {
        await saveVersionSnapshot('settings', key, nextVer, payload, `Published ${key} v${nextVer}`, adminUser);
      }
      await recordCmsAudit(adminUser, publishNow ? `PUBLISH_${key.toUpperCase()}` : `SAVE_${key.toUpperCase()}`, 'settings', key, { version: nextVer });
      return { version: nextVer };
    }

    const st = readLocalState();
    const bucket = key === 'awp_config' ? st.awpConfig : key === 'system_rules' ? st.systemRules : st.evaluationConfig;
    bucket.draft = payload as any;
    if (publishNow) {
      bucket.published = JSON.parse(JSON.stringify(payload));
      bucket.version += 1;
      st.bundleVersion += 1;
    }
    writeLocalState(st);
    if (publishNow) {
      await saveVersionSnapshot('settings', key, bucket.version, payload, `Published ${key} v${bucket.version}`, adminUser);
    }
    await recordCmsAudit(adminUser, publishNow ? `PUBLISH_${key.toUpperCase()}` : `SAVE_${key.toUpperCase()}`, 'settings', key, { version: bucket.version });
    return { version: bucket.version };
  },

  async listVersions(limit = 40): Promise<CmsVersionSnapshot[]> {
    if (await ensurePgSeeded()) {
      const res = await getPool().query('SELECT * FROM public.practice_cms_versions ORDER BY created_at DESC LIMIT $1', [limit]);
      return res.rows.map((r: any) => ({
        id: r.id,
        entityType: r.entity_type,
        entityId: r.entity_id,
        versionNumber: Number(r.version_number || 1),
        snapshotJson: r.snapshot_json || {},
        changeSummary: r.change_summary || '',
        publishedBy: r.published_by || 'admin',
        createdAt: new Date(r.created_at).toISOString(),
      }));
    }
    return readLocalState().versions.slice(0, limit);
  },

  async publishAllChanges(changeSummary: string, adminUser: string): Promise<{ bundleVersion: number }> {
    if (await ensurePgSeeded()) {
      const p = getPool();
      await p.query(`UPDATE public.practice_exam_papers SET published_version = published_version + 1, published_snapshot_json = to_jsonb(practice_exam_papers), updated_at = NOW() WHERE availability_status = 'published'`);
      await p.query(`UPDATE public.practice_cms_instructions SET published_html = draft_html, version = version + 1, updated_at = NOW() WHERE status = 'published'`);
      await p.query(`UPDATE public.practice_cms_settings SET published_json = draft_json, published_version = published_version + 1, updated_at = NOW()`);
    } else {
      const st = readLocalState();
      st.bundleVersion += 1;
      st.papers = st.papers.map((p) =>
        p.availabilityStatus === 'published'
          ? { ...p, publishedVersion: p.publishedVersion + 1, publishedSnapshotJson: { ...p } }
          : p
      );
      st.instructions = st.instructions.map((d) =>
        d.status === 'published' ? { ...d, publishedHtml: d.draftHtml, version: d.version + 1 } : d
      );
      st.awpConfig.published = JSON.parse(JSON.stringify(st.awpConfig.draft));
      st.awpConfig.version += 1;
      st.systemRules.published = JSON.parse(JSON.stringify(st.systemRules.draft));
      st.systemRules.version += 1;
      st.evaluationConfig.published = JSON.parse(JSON.stringify(st.evaluationConfig.draft));
      st.evaluationConfig.version += 1;
      writeLocalState(st);
    }

    const bundle = await this.getPublicBundle();
    await saveVersionSnapshot('full_publish_bundle', 'practice-cms', bundle.bundleVersion, { bundleVersion: bundle.bundleVersion, summary: changeSummary }, changeSummary || 'Published Practice & Assessment Configuration', adminUser);
    await recordCmsAudit(adminUser, 'PUBLISH_BUNDLE', 'full_publish_bundle', 'practice-cms', { summary: changeSummary, bundleVersion: bundle.bundleVersion });
    return { bundleVersion: bundle.bundleVersion };
  },

  /**
   * Public student-facing bundle:
   * - Includes ONLY published papers, instructions, and settings.
   * - Strips unpublished questions, answer keys (`correctOption`), explanations, and admin-only model answers.
   */
  async getPublicBundle(): Promise<PublicPracticeBundle> {
    const today = new Date().toISOString().slice(0, 10);
    let papers: CmsExamPaper[];
    let prelimsAll: CmsPrelimsQuestion[];
    let mainsAll: CmsMainsQuestion[];
    let awpAll: CmsAwpQuestion[];
    let instructionsList: CmsInstructionDoc[];
    let awpConfig: CmsAwpConfig;
    let systemRules: CmsSystemRules;
    let evaluationConfig: CmsEvaluationConfig;
    let bundleVersion = 1;

    if (await ensurePgSeeded()) {
      const p = getPool();
      const [pRes, pqRes, mqRes, aqRes, insRes, setRes] = await Promise.all([
        p.query("SELECT * FROM public.practice_exam_papers WHERE availability_status='published' ORDER BY category ASC, paper_order ASC"),
        p.query("SELECT * FROM public.practice_prelims_questions WHERE status='published' ORDER BY section_number ASC, question_number ASC"),
        p.query("SELECT * FROM public.practice_mains_questions WHERE status='published' ORDER BY question_number ASC"),
        p.query("SELECT * FROM public.practice_awp_questions WHERE status='published' ORDER BY publish_date DESC NULLS LAST"),
        p.query("SELECT * FROM public.practice_cms_instructions WHERE status='published'"),
        p.query('SELECT * FROM public.practice_cms_settings'),
      ]);

      papers = pRes.rows.map((r: any) => (r.published_snapshot_json ? { ...mapPaperRow(r), ...r.published_snapshot_json } : mapPaperRow(r)));
      prelimsAll = pqRes.rows.map(mapPrelimsRow);
      mainsAll = mqRes.rows.map(mapMainsRow);
      awpAll = aqRes.rows.map(mapAwpRow);
      instructionsList = insRes.rows.map((r: any) => ({
        slug: r.slug,
        title: r.title,
        draftHtml: '',
        publishedHtml: r.published_html || '',
        status: r.status,
        version: Number(r.version || 1),
        updatedAt: new Date(r.updated_at).toISOString(),
      }));

      const setMap: Record<string, any> = {};
      for (const r of setRes.rows) setMap[r.key] = r;
      awpConfig = setMap.awp_config?.published_json || buildDefaultAwpConfig();
      systemRules = setMap.system_rules?.published_json || buildDefaultSystemRules();
      evaluationConfig = setMap.evaluation_config?.published_json || buildDefaultEvaluationConfig();
      bundleVersion =
        Number(setMap.awp_config?.published_version || 1) +
        Number(setMap.system_rules?.published_version || 1) +
        papers.reduce((s, x) => s + x.publishedVersion, 0);
    } else {
      const st = readLocalState();
      papers = st.papers.filter((p) => p.availabilityStatus === 'published').map((p) => (p.publishedSnapshotJson ? ({ ...p, ...p.publishedSnapshotJson } as CmsExamPaper) : p));
      prelimsAll = st.prelimsQuestions.filter((q) => q.status === 'published');
      mainsAll = st.mainsQuestions.filter((q) => q.status === 'published');
      awpAll = st.awpQuestions.filter((q) => q.status === 'published');
      instructionsList = st.instructions.filter((d) => d.status === 'published');
      awpConfig = st.awpConfig.published;
      systemRules = st.systemRules.published;
      evaluationConfig = st.evaluationConfig.published;
      bundleVersion = st.bundleVersion;
    }

    // Strip answer keys & secret rubrics from live exam questions
    const prelimsQuestions: Record<string, CmsPrelimsQuestion[]> = {};
    for (const q of prelimsAll) {
      const sanitized: CmsPrelimsQuestion = {
        ...q,
        correctOption: undefined,
        explanationHtml: undefined,
      };
      if (!prelimsQuestions[q.paperId]) prelimsQuestions[q.paperId] = [];
      prelimsQuestions[q.paperId].push(sanitized);
    }

    const mainsQuestions: Record<string, CmsMainsQuestion[]> = {};
    for (const m of mainsAll) {
      const sanitized: CmsMainsQuestion = {
        ...m,
        modelAnswerHtml: undefined,
        expectedKeyPoints: undefined,
        evaluationRubric: undefined,
      };
      if (!mainsQuestions[m.paperId]) mainsQuestions[m.paperId] = [];
      mainsQuestions[m.paperId].push(sanitized);
    }

    const activeAwpQuestions = awpAll
      .filter((a) => (!a.publishDate || a.publishDate <= today) && (!a.expiryDate || a.expiryDate >= today))
      .map((a) => ({
        ...a,
        modelAnswerHtml: undefined,
        expectedPoints: undefined,
        evaluationRubric: undefined,
      }));

    const instructions: Record<string, string> = {};
    for (const ins of instructionsList) {
      instructions[ins.slug] = ins.publishedHtml;
    }

    return {
      bundleVersion,
      papers,
      prelimsQuestions,
      mainsQuestions,
      awpQuestions: activeAwpQuestions,
      instructions,
      awpConfig,
      systemRules,
      evaluationConfig,
    };
  },

  /**
   * Server-side authoritative scoring for CMS Prelims questions + immutable attempt archival.
   */
  async scorePrelimsQuestions(paperId: string, answers: Record<string, string>): Promise<{
    results: Record<string, { correctOption: string; explanationHtml: string; isCorrect: boolean }>;
  }> {
    const all = await this.listPrelimsQuestions(paperId);
    const results: Record<string, { correctOption: string; explanationHtml: string; isCorrect: boolean }> = {};
    for (const q of all) {
      if (q.status !== 'published') continue;
      const chosen = answers[q.id];
      results[q.id] = {
        correctOption: q.correctOption || 'A',
        explanationHtml: q.explanationHtml || '',
        isCorrect: Boolean(chosen && chosen === q.correctOption),
      };
    }
    return { results };
  },

  async saveStudentAttemptSnapshot(attempt: {
    id: string;
    studentId: string;
    attemptKind: 'prelims' | 'mains' | 'awp';
    paperId: string;
    configVersion: number;
    questionSnapshotJson: Record<string, any>;
    submissionJson: Record<string, any>;
    scoreObtained?: number | null;
    maxMarks: number;
    status?: string;
  }): Promise<void> {
    if (await ensurePgSeeded()) {
      await getPool().query(
        `INSERT INTO public.practice_student_attempts (
          id, student_id, attempt_kind, paper_id, config_version,
          question_snapshot_json, submission_json, score_obtained, max_marks, status
        ) VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8,$9,$10)
        ON CONFLICT (id) DO UPDATE SET
          submission_json=EXCLUDED.submission_json,
          score_obtained=EXCLUDED.score_obtained,
          status=EXCLUDED.status`,
        [
          attempt.id, attempt.studentId, attempt.attemptKind, attempt.paperId, attempt.configVersion,
          JSON.stringify(attempt.questionSnapshotJson || {}), JSON.stringify(attempt.submissionJson || {}),
          attempt.scoreObtained ?? null, attempt.maxMarks, attempt.status || 'completed',
        ]
      );
      return;
    }

    const st = readLocalState();
    const idx = st.attempts.findIndex((a) => a.id === attempt.id);
    if (idx >= 0) st.attempts[idx] = { ...attempt, createdAt: st.attempts[idx].createdAt };
    else st.attempts.unshift({ ...attempt, createdAt: new Date().toISOString() });
    writeLocalState(st);
  },
};
