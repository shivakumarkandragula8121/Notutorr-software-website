import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { getPool, isPostgresEnabled, setPostgresReachable } from '../../database/pgAdapter';

export type EvaluationStatus =
  | 'created'
  | 'uploaded'
  | 'processing_ocr'
  | 'awaiting_confirmation'
  | 'evaluating'
  | 'completed'
  | 'failed';

export type CorrectionType =
  | 'RED_UNDERLINE'
  | 'RED_CIRCLE'
  | 'RED_STRIKE_THROUGH'
  | 'RED_MARGIN_COMMENT'
  | 'RED_ARROW'
  | 'RED_INSERTION'
  | 'RED_BRACKET';

export interface AnswerEvaluationRecord {
  id: string;
  studentId: string;
  questionText: string;
  paperName: string;
  maxMarks: number;
  wordLimit: number;
  status: EvaluationStatus;
  rubricVersion: string;
  submissionHash: string;
  jobProgress: number;
  errorMessage: string;
  retryCount: number;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface AnswerUploadRecord {
  id: string;
  evaluationId: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  storagePath: string;
  sha256Hash: string;
  pageCount: number;
  createdAt: string;
}

export interface AnswerPageRecord {
  id: string;
  evaluationId: string;
  uploadId: string;
  pageNumber: number;
  mimeType: string;
  storagePath: string;
  orientationDegrees: number;
  widthPx: number;
  heightPx: number;
  ocrConfidence: number;
  createdAt: string;
}

export interface ExtractedAnswerRecord {
  id: string;
  evaluationId: string;
  detectedQuestion: string;
  extractedText: string;
  wordCount: number;
  ocrConfidence: number;
  needsConfirmation: boolean;
  confirmedByStudent: boolean;
  confirmedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CriterionScore {
  criterion: string;
  weightPercent: number;
  scoreOutOf10: number;
  weightedContribution: number;
  maxMarks?: number;
  percentageOfComponent?: number;
  applicable?: boolean;
  justification: string;
  evidence?: string;
  identifiedMistakes?: string[];
  missingContent?: string[];
  suggestedImprovement?: string;
}

export interface EvaluationScoreRecord {
  id: string;
  evaluationId: string;
  totalMarks: number;
  maxMarks: number;
  performanceBand: string;
  criteria: CriterionScore[];
  createdAt: string;
}

export interface EvaluationCorrectionRecord {
  id: string;
  evaluationId: string;
  pageNumber: number;
  correctionType: CorrectionType;
  targetText: string;
  comment: string;
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  createdAt: string;
}

export interface EvaluationReportRecord {
  id: string;
  evaluationId: string;
  reportJson: Record<string, any>;
  pdfStoragePath: string;
  pdfGeneratedAt?: string;
  rubricVersion: string;
  createdAt: string;
}

export interface EvaluationFeedbackRecord {
  id: string;
  evaluationId: string;
  studentId: string;
  rating: number;
  remarks: string;
  createdAt: string;
}

interface ExaminerLocalSchema {
  evaluations: AnswerEvaluationRecord[];
  uploads: AnswerUploadRecord[];
  pages: AnswerPageRecord[];
  extractedAnswers: ExtractedAnswerRecord[];
  scores: EvaluationScoreRecord[];
  corrections: EvaluationCorrectionRecord[];
  reports: EvaluationReportRecord[];
  feedback: EvaluationFeedbackRecord[];
}

const DATA_DIR =
  process.env.NOTUTORR_DATA_DIR ||
  (process.cwd().includes('hbuilds')
    ? path.join(os.tmpdir(), 'notutorr-data')
    : path.resolve(process.cwd(), 'data'));
const EXAMINER_DIR = path.join(DATA_DIR, 'examiner');
const FILES_DIR = path.join(EXAMINER_DIR, 'files');
const STORE_FILE = path.join(EXAMINER_DIR, 'examiner_store.json');

let pgSchemaEnsured = false;

function ensureDirs(): void {
  if (!fs.existsSync(FILES_DIR)) {
    fs.mkdirSync(FILES_DIR, { recursive: true });
  }
}

function loadLocalStore(): ExaminerLocalSchema {
  ensureDirs();
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8').replace(/^\uFEFF/, '');
      const parsed = JSON.parse(raw);
      return {
        evaluations: parsed.evaluations || [],
        uploads: parsed.uploads || [],
        pages: parsed.pages || [],
        extractedAnswers: parsed.extractedAnswers || [],
        scores: parsed.scores || [],
        corrections: parsed.corrections || [],
        reports: parsed.reports || [],
        feedback: parsed.feedback || [],
      };
    }
  } catch (err) {
    console.warn('[ExaminerStore] Failed to load local store, starting fresh:', err);
  }
  return {
    evaluations: [],
    uploads: [],
    pages: [],
    extractedAnswers: [],
    scores: [],
    corrections: [],
    reports: [],
    feedback: [],
  };
}

function saveLocalStore(store: ExaminerLocalSchema): void {
  ensureDirs();
  fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2), 'utf-8');
}

export async function ensureExaminerSchema(): Promise<boolean> {
  if (!isPostgresEnabled()) return false;
  if (pgSchemaEnsured) return true;
  try {
    const migrationPath = path.resolve(process.cwd(), 'supabase/migrations/20261207_upsc_mains_examiner.sql');
    const p = getPool();
    if (fs.existsSync(migrationPath)) {
      const sql = fs.readFileSync(migrationPath, 'utf-8');
      await p.query(sql);
    }
    pgSchemaEnsured = true;
    return true;
  } catch (err: any) {
    console.warn('[ExaminerStore] Postgres unreachable, falling back to local store:', err?.message || err);
    setPostgresReachable(false);
    return false;
  }
}

async function runPgWrite(fn: () => Promise<void>): Promise<void> {
  if (!(await ensureExaminerSchema())) return;
  try {
    await fn();
  } catch (err: any) {
    console.warn('[ExaminerStore] Postgres write fallback to local store:', err?.message || err);
    setPostgresReachable(false);
  }
}

export function saveExaminerFile(relPath: string, buffer: Buffer): string {
  ensureDirs();
  const safeRel = relPath.replace(/[^a-zA-Z0-9._/-]/g, '_');
  const fullPath = path.join(FILES_DIR, safeRel);
  const parent = path.dirname(fullPath);
  if (!fs.existsSync(parent)) {
    fs.mkdirSync(parent, { recursive: true });
  }
  fs.writeFileSync(fullPath, buffer);
  return safeRel;
}

export function readExaminerFile(relPath: string): Buffer | null {
  const safeRel = relPath.replace(/[^a-zA-Z0-9._/-]/g, '_');
  const fullPath = path.join(FILES_DIR, safeRel);
  if (!fs.existsSync(fullPath)) return null;
  return fs.readFileSync(fullPath);
}

export function sha256(buf: Buffer | string): string {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

class ExaminerStore {
  async createEvaluation(input: {
    id?: string;
    studentId: string;
    questionText?: string;
    paperName?: string;
    maxMarks?: number;
    wordLimit?: number;
    rubricVersion?: string;
    submissionHash?: string;
  }): Promise<AnswerEvaluationRecord> {
    const now = new Date().toISOString();
    const maxMarks = Math.max(5, Math.min(250, Number(input.maxMarks || 15)));
    const wordLimit = Number(input.wordLimit || (maxMarks <= 10 ? 150 : maxMarks <= 15 ? 250 : 300));
    const record: AnswerEvaluationRecord = {
      id: input.id || `eval-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      studentId: input.studentId || 'aspirant-current',
      questionText: String(input.questionText || '').trim(),
      paperName: String(input.paperName || 'Auto-Detect').trim(),
      maxMarks,
      wordLimit,
      status: 'created',
      rubricVersion: input.rubricVersion || 'notutorr-mains-v2.0',
      submissionHash: input.submissionHash || '',
      jobProgress: 5,
      errorMessage: '',
      retryCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    if (await ensureExaminerSchema()) {
      const p = getPool();
      await p.query(
        `INSERT INTO answer_evaluations (id, student_id, question_text, paper_name, max_marks, word_limit, status, rubric_version, submission_hash, job_progress)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [
          record.id,
          record.studentId,
          record.questionText,
          record.paperName,
          record.maxMarks,
          record.wordLimit,
          record.status,
          record.rubricVersion,
          record.submissionHash,
          record.jobProgress,
        ]
      );
    }

    const local = loadLocalStore();
    local.evaluations.unshift(record);
    saveLocalStore(local);
    return record;
  }

  async findDuplicateByHash(studentId: string, submissionHash: string): Promise<AnswerEvaluationRecord | null> {
    if (!submissionHash) return null;
    if (await ensureExaminerSchema()) {
      const p = getPool();
      const res = await p.query(
        `SELECT * FROM answer_evaluations
         WHERE student_id = $1 AND submission_hash = $2 AND status IN ('completed', 'evaluating', 'processing_ocr')
         ORDER BY created_at DESC LIMIT 1`,
        [studentId, submissionHash]
      );
      if (res.rows[0]) {
        const r = res.rows[0];
        return {
          id: r.id,
          studentId: r.student_id,
          questionText: r.question_text,
          paperName: r.paper_name,
          maxMarks: r.max_marks,
          wordLimit: r.word_limit,
          status: r.status,
          rubricVersion: r.rubric_version,
          submissionHash: r.submission_hash,
          jobProgress: r.job_progress,
          errorMessage: r.error_message || '',
          retryCount: r.retry_count || 0,
          createdAt: new Date(r.created_at).toISOString(),
          updatedAt: new Date(r.updated_at).toISOString(),
          completedAt: r.completed_at ? new Date(r.completed_at).toISOString() : undefined,
        };
      }
    }
    const local = loadLocalStore();
    return (
      local.evaluations.find(
        (e) =>
          e.studentId === studentId &&
          e.submissionHash === submissionHash &&
          (e.status === 'completed' || e.status === 'evaluating' || e.status === 'processing_ocr')
      ) || null
    );
  }

  async updateEvaluation(
    evaluationId: string,
    patch: Partial<AnswerEvaluationRecord>
  ): Promise<AnswerEvaluationRecord | null> {
    const now = new Date().toISOString();
    if (await ensureExaminerSchema()) {
      const p = getPool();
      await p.query(
        `UPDATE answer_evaluations SET
           question_text = COALESCE($2, question_text),
           paper_name = COALESCE($3, paper_name),
           max_marks = COALESCE($4, max_marks),
           word_limit = COALESCE($5, word_limit),
           status = COALESCE($6, status),
           submission_hash = COALESCE($7, submission_hash),
           job_progress = COALESCE($8, job_progress),
           error_message = COALESCE($9, error_message),
           retry_count = COALESCE($10, retry_count),
           completed_at = COALESCE($11, completed_at),
           updated_at = NOW()
         WHERE id = $1`,
        [
          evaluationId,
          patch.questionText ?? null,
          patch.paperName ?? null,
          patch.maxMarks ?? null,
          patch.wordLimit ?? null,
          patch.status ?? null,
          patch.submissionHash ?? null,
          patch.jobProgress ?? null,
          patch.errorMessage ?? null,
          patch.retryCount ?? null,
          patch.completedAt ?? null,
        ]
      );
    }

    const local = loadLocalStore();
    const idx = local.evaluations.findIndex((e) => e.id === evaluationId);
    if (idx === -1) return null;
    local.evaluations[idx] = {
      ...local.evaluations[idx],
      ...patch,
      updatedAt: now,
    };
    saveLocalStore(local);
    return local.evaluations[idx];
  }

  async getEvaluation(evaluationId: string): Promise<AnswerEvaluationRecord | null> {
    if (await ensureExaminerSchema()) {
      const p = getPool();
      const r = await p.query('SELECT * FROM answer_evaluations WHERE id = $1 LIMIT 1', [evaluationId]);
      if (r.rows[0]) {
        const row = r.rows[0];
        return {
          id: row.id,
          studentId: row.student_id,
          questionText: row.question_text,
          paperName: row.paper_name,
          maxMarks: row.max_marks,
          wordLimit: row.word_limit,
          status: row.status,
          rubricVersion: row.rubric_version,
          submissionHash: row.submission_hash,
          jobProgress: row.job_progress,
          errorMessage: row.error_message || '',
          retryCount: row.retry_count || 0,
          createdAt: new Date(row.created_at).toISOString(),
          updatedAt: new Date(row.updated_at).toISOString(),
          completedAt: row.completed_at ? new Date(row.completed_at).toISOString() : undefined,
        };
      }
    }
    const local = loadLocalStore();
    return local.evaluations.find((e) => e.id === evaluationId) || null;
  }

  async addUploadAndPages(
    upload: Omit<AnswerUploadRecord, 'id' | 'createdAt'>,
    pages: Array<Omit<AnswerPageRecord, 'id' | 'uploadId' | 'createdAt'>>
  ): Promise<{ upload: AnswerUploadRecord; pages: AnswerPageRecord[] }> {
    const now = new Date().toISOString();
    const uploadRec: AnswerUploadRecord = {
      ...upload,
      id: `upl-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      createdAt: now,
    };
    const pageRecs: AnswerPageRecord[] = pages.map((pg) => ({
      ...pg,
      id: `pg-${Date.now()}-${pg.pageNumber}-${crypto.randomBytes(2).toString('hex')}`,
      uploadId: uploadRec.id,
      createdAt: now,
    }));

    if (await ensureExaminerSchema()) {
      const p = getPool();
      await p.query(
        `INSERT INTO answer_uploads (id, evaluation_id, file_name, mime_type, file_size_bytes, storage_path, sha256_hash, page_count)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [
          uploadRec.id,
          uploadRec.evaluationId,
          uploadRec.fileName,
          uploadRec.mimeType,
          uploadRec.fileSizeBytes,
          uploadRec.storagePath,
          uploadRec.sha256Hash,
          uploadRec.pageCount,
        ]
      );
      for (const pg of pageRecs) {
        await p.query(
          `INSERT INTO answer_pages (id, evaluation_id, upload_id, page_number, mime_type, storage_path, orientation_degrees, width_px, height_px, ocr_confidence)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
          [
            pg.id,
            pg.evaluationId,
            pg.uploadId,
            pg.pageNumber,
            pg.mimeType,
            pg.storagePath,
            pg.orientationDegrees,
            pg.widthPx,
            pg.heightPx,
            pg.ocrConfidence,
          ]
        );
      }
    }

    const local = loadLocalStore();
    local.uploads.push(uploadRec);
    local.pages.push(...pageRecs);
    saveLocalStore(local);
    return { upload: uploadRec, pages: pageRecs };
  }

  async getUploadsAndPages(evaluationId: string): Promise<{
    uploads: AnswerUploadRecord[];
    pages: AnswerPageRecord[];
  }> {
    if (await ensureExaminerSchema()) {
      const p = getPool();
      const [uRes, pRes] = await Promise.all([
        p.query('SELECT * FROM answer_uploads WHERE evaluation_id = $1 ORDER BY created_at ASC', [evaluationId]),
        p.query('SELECT * FROM answer_pages WHERE evaluation_id = $1 ORDER BY page_number ASC', [evaluationId]),
      ]);
      return {
        uploads: uRes.rows.map((r) => ({
          id: r.id,
          evaluationId: r.evaluation_id,
          fileName: r.file_name,
          mimeType: r.mime_type,
          fileSizeBytes: r.file_size_bytes,
          storagePath: r.storage_path,
          sha256Hash: r.sha256_hash,
          pageCount: r.page_count,
          createdAt: new Date(r.created_at).toISOString(),
        })),
        pages: pRes.rows.map((r) => ({
          id: r.id,
          evaluationId: r.evaluation_id,
          uploadId: r.upload_id,
          pageNumber: r.page_number,
          mimeType: r.mime_type,
          storagePath: r.storage_path,
          orientationDegrees: r.orientation_degrees,
          widthPx: r.width_px,
          heightPx: r.height_px,
          ocrConfidence: Number(r.ocr_confidence || 0),
          createdAt: new Date(r.created_at).toISOString(),
        })),
      };
    }
    const local = loadLocalStore();
    return {
      uploads: local.uploads.filter((u) => u.evaluationId === evaluationId),
      pages: local.pages
        .filter((p) => p.evaluationId === evaluationId)
        .sort((a, b) => a.pageNumber - b.pageNumber),
    };
  }

  async saveExtractedAnswer(input: Omit<ExtractedAnswerRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<ExtractedAnswerRecord> {
    const now = new Date().toISOString();
    const rec: ExtractedAnswerRecord = {
      ...input,
      id: `ext-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      createdAt: now,
      updatedAt: now,
    };

    if (await ensureExaminerSchema()) {
      const p = getPool();
      await p.query(
        `INSERT INTO extracted_answers (id, evaluation_id, detected_question, extracted_text, word_count, ocr_confidence, needs_confirmation, confirmed_by_student, confirmed_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT (evaluation_id) DO UPDATE SET
           detected_question = EXCLUDED.detected_question,
           extracted_text = EXCLUDED.extracted_text,
           word_count = EXCLUDED.word_count,
           ocr_confidence = EXCLUDED.ocr_confidence,
           needs_confirmation = EXCLUDED.needs_confirmation,
           confirmed_by_student = EXCLUDED.confirmed_by_student,
           confirmed_at = EXCLUDED.confirmed_at,
           updated_at = NOW()`,
        [
          rec.id,
          rec.evaluationId,
          rec.detectedQuestion,
          rec.extractedText,
          rec.wordCount,
          rec.ocrConfidence,
          rec.needsConfirmation,
          rec.confirmedByStudent,
          rec.confirmedAt || null,
        ]
      );
    }

    const local = loadLocalStore();
    const idx = local.extractedAnswers.findIndex((x) => x.evaluationId === rec.evaluationId);
    if (idx !== -1) {
      local.extractedAnswers[idx] = { ...local.extractedAnswers[idx], ...rec, updatedAt: now };
    } else {
      local.extractedAnswers.push(rec);
    }
    saveLocalStore(local);
    return rec;
  }

  async getExtractedAnswer(evaluationId: string): Promise<ExtractedAnswerRecord | null> {
    if (await ensureExaminerSchema()) {
      const p = getPool();
      const res = await p.query('SELECT * FROM extracted_answers WHERE evaluation_id = $1 LIMIT 1', [evaluationId]);
      if (res.rows[0]) {
        const r = res.rows[0];
        return {
          id: r.id,
          evaluationId: r.evaluation_id,
          detectedQuestion: r.detected_question,
          extractedText: r.extracted_text,
          wordCount: r.word_count,
          ocrConfidence: Number(r.ocr_confidence || 0),
          needsConfirmation: Boolean(r.needs_confirmation),
          confirmedByStudent: Boolean(r.confirmed_by_student),
          confirmedAt: r.confirmed_at ? new Date(r.confirmed_at).toISOString() : undefined,
          createdAt: new Date(r.created_at).toISOString(),
          updatedAt: new Date(r.updated_at).toISOString(),
        };
      }
    }
    const local = loadLocalStore();
    return local.extractedAnswers.find((x) => x.evaluationId === evaluationId) || null;
  }

  async saveResults(params: {
    evaluationId: string;
    totalMarks: number;
    maxMarks: number;
    performanceBand: string;
    criteria: CriterionScore[];
    corrections: Array<Omit<EvaluationCorrectionRecord, 'id' | 'evaluationId' | 'createdAt'>>;
    reportJson: Record<string, any>;
    pdfStoragePath: string;
    rubricVersion: string;
  }): Promise<void> {
    const now = new Date().toISOString();
    const scoreId = `scr-${Date.now()}`;
    const reportId = `rpt-${Date.now()}`;
    const corrRecs: EvaluationCorrectionRecord[] = params.corrections.map((c, idx) => ({
      ...c,
      id: `cor-${Date.now()}-${idx}`,
      evaluationId: params.evaluationId,
      createdAt: now,
    }));

    if (await ensureExaminerSchema()) {
      const p = getPool();
      await p.query(
        `INSERT INTO evaluation_scores (id, evaluation_id, total_marks, max_marks, performance_band, criteria_json)
         VALUES ($1,$2,$3,$4,$5,$6::jsonb)
         ON CONFLICT (evaluation_id) DO UPDATE SET
           total_marks = EXCLUDED.total_marks,
           max_marks = EXCLUDED.max_marks,
           performance_band = EXCLUDED.performance_band,
           criteria_json = EXCLUDED.criteria_json`,
        [scoreId, params.evaluationId, params.totalMarks, params.maxMarks, params.performanceBand, JSON.stringify(params.criteria)]
      );
      await p.query('DELETE FROM evaluation_corrections WHERE evaluation_id = $1', [params.evaluationId]);
      for (const c of corrRecs) {
        await p.query(
          `INSERT INTO evaluation_corrections (id, evaluation_id, page_number, correction_type, target_text, comment, x_pct, y_pct, w_pct, h_pct)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
          [c.id, c.evaluationId, c.pageNumber, c.correctionType, c.targetText, c.comment, c.xPct, c.yPct, c.wPct, c.hPct]
        );
      }
      await p.query(
        `INSERT INTO evaluation_reports (id, evaluation_id, report_json, pdf_storage_path, pdf_generated_at, rubric_version)
         VALUES ($1,$2,$3::jsonb,$4,NOW(),$5)
         ON CONFLICT (evaluation_id) DO UPDATE SET
           report_json = EXCLUDED.report_json,
           pdf_storage_path = EXCLUDED.pdf_storage_path,
           pdf_generated_at = NOW(),
           rubric_version = EXCLUDED.rubric_version`,
        [reportId, params.evaluationId, JSON.stringify(params.reportJson), params.pdfStoragePath, params.rubricVersion]
      );
    }

    const local = loadLocalStore();
    local.scores = local.scores.filter((s) => s.evaluationId !== params.evaluationId);
    local.scores.push({
      id: scoreId,
      evaluationId: params.evaluationId,
      totalMarks: params.totalMarks,
      maxMarks: params.maxMarks,
      performanceBand: params.performanceBand,
      criteria: params.criteria,
      createdAt: now,
    });
    local.corrections = local.corrections.filter((c) => c.evaluationId !== params.evaluationId);
    local.corrections.push(...corrRecs);
    local.reports = local.reports.filter((r) => r.evaluationId !== params.evaluationId);
    local.reports.push({
      id: reportId,
      evaluationId: params.evaluationId,
      reportJson: params.reportJson,
      pdfStoragePath: params.pdfStoragePath,
      pdfGeneratedAt: now,
      rubricVersion: params.rubricVersion,
      createdAt: now,
    });
    saveLocalStore(local);
  }

  async getFullResult(evaluationId: string): Promise<{
    evaluation: AnswerEvaluationRecord;
    uploads: AnswerUploadRecord[];
    pages: AnswerPageRecord[];
    extracted: ExtractedAnswerRecord | null;
    score: EvaluationScoreRecord | null;
    corrections: EvaluationCorrectionRecord[];
    report: EvaluationReportRecord | null;
    feedback: EvaluationFeedbackRecord[];
  } | null> {
    const evaluation = await this.getEvaluation(evaluationId);
    if (!evaluation) return null;
    const { uploads, pages } = await this.getUploadsAndPages(evaluationId);
    const extracted = await this.getExtractedAnswer(evaluationId);

    if (await ensureExaminerSchema()) {
      const p = getPool();
      const [sRes, cRes, rRes, fRes] = await Promise.all([
        p.query('SELECT * FROM evaluation_scores WHERE evaluation_id = $1 LIMIT 1', [evaluationId]),
        p.query('SELECT * FROM evaluation_corrections WHERE evaluation_id = $1 ORDER BY page_number ASC, created_at ASC', [evaluationId]),
        p.query('SELECT * FROM evaluation_reports WHERE evaluation_id = $1 LIMIT 1', [evaluationId]),
        p.query('SELECT * FROM evaluation_feedback WHERE evaluation_id = $1 ORDER BY created_at DESC', [evaluationId]),
      ]);
      return {
        evaluation,
        uploads,
        pages,
        extracted,
        score: sRes.rows[0]
          ? {
              id: sRes.rows[0].id,
              evaluationId,
              totalMarks: Number(sRes.rows[0].total_marks),
              maxMarks: Number(sRes.rows[0].max_marks),
              performanceBand: sRes.rows[0].performance_band,
              criteria: sRes.rows[0].criteria_json || [],
              createdAt: new Date(sRes.rows[0].created_at).toISOString(),
            }
          : null,
        corrections: cRes.rows.map((r) => ({
          id: r.id,
          evaluationId,
          pageNumber: r.page_number,
          correctionType: r.correction_type,
          targetText: r.target_text,
          comment: r.comment,
          xPct: Number(r.x_pct),
          yPct: Number(r.y_pct),
          wPct: Number(r.w_pct),
          hPct: Number(r.h_pct),
          createdAt: new Date(r.created_at).toISOString(),
        })),
        report: rRes.rows[0]
          ? {
              id: rRes.rows[0].id,
              evaluationId,
              reportJson: rRes.rows[0].report_json || {},
              pdfStoragePath: rRes.rows[0].pdf_storage_path || '',
              pdfGeneratedAt: rRes.rows[0].pdf_generated_at
                ? new Date(rRes.rows[0].pdf_generated_at).toISOString()
                : undefined,
              rubricVersion: rRes.rows[0].rubric_version,
              createdAt: new Date(rRes.rows[0].created_at).toISOString(),
            }
          : null,
        feedback: fRes.rows.map((f) => ({
          id: f.id,
          evaluationId,
          studentId: f.student_id,
          rating: f.rating,
          remarks: f.remarks,
          createdAt: new Date(f.created_at).toISOString(),
        })),
      };
    }

    const local = loadLocalStore();
    return {
      evaluation,
      uploads,
      pages,
      extracted,
      score: local.scores.find((s) => s.evaluationId === evaluationId) || null,
      corrections: local.corrections.filter((c) => c.evaluationId === evaluationId),
      report: local.reports.find((r) => r.evaluationId === evaluationId) || null,
      feedback: local.feedback.filter((f) => f.evaluationId === evaluationId),
    };
  }

  async addFeedback(input: {
    evaluationId: string;
    studentId: string;
    rating: number;
    remarks: string;
  }): Promise<EvaluationFeedbackRecord> {
    const rec: EvaluationFeedbackRecord = {
      id: `fb-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      evaluationId: input.evaluationId,
      studentId: input.studentId,
      rating: Math.max(1, Math.min(5, Math.round(input.rating))),
      remarks: String(input.remarks || '').trim(),
      createdAt: new Date().toISOString(),
    };
    await runPgWrite(async () => {
      const p = getPool();
      await p.query(
        `INSERT INTO evaluation_feedback (id, evaluation_id, student_id, rating, remarks)
         VALUES ($1,$2,$3,$4,$5)`,
        [rec.id, rec.evaluationId, rec.studentId, rec.rating, rec.remarks]
      );
    });
    const local = loadLocalStore();
    local.feedback.unshift(rec);
    saveLocalStore(local);
    return rec;
  }

  async listHistory(studentId: string, limit = 20): Promise<
    Array<{
      evaluation: AnswerEvaluationRecord;
      score: EvaluationScoreRecord | null;
      pageCount: number;
      wordCount: number;
    }>
  > {
    if (await ensureExaminerSchema()) {
      const p = getPool();
      const res = await p.query(
        `SELECT e.*, s.total_marks, s.performance_band, s.criteria_json,
                COALESCE(ea.word_count, 0) AS word_count,
                (SELECT COUNT(*)::int FROM answer_pages ap WHERE ap.evaluation_id = e.id) AS page_count
         FROM answer_evaluations e
         LEFT JOIN evaluation_scores s ON s.evaluation_id = e.id
         LEFT JOIN extracted_answers ea ON ea.evaluation_id = e.id
         WHERE e.student_id = $1
         ORDER BY e.created_at DESC LIMIT $2`,
        [studentId, limit]
      );
      return res.rows.map((r) => ({
        evaluation: {
          id: r.id,
          studentId: r.student_id,
          questionText: r.question_text,
          paperName: r.paper_name,
          maxMarks: r.max_marks,
          wordLimit: r.word_limit,
          status: r.status,
          rubricVersion: r.rubric_version,
          submissionHash: r.submission_hash,
          jobProgress: r.job_progress,
          errorMessage: r.error_message || '',
          retryCount: r.retry_count || 0,
          createdAt: new Date(r.created_at).toISOString(),
          updatedAt: new Date(r.updated_at).toISOString(),
          completedAt: r.completed_at ? new Date(r.completed_at).toISOString() : undefined,
        },
        score: r.total_marks !== null && r.total_marks !== undefined
          ? {
              id: '',
              evaluationId: r.id,
              totalMarks: Number(r.total_marks),
              maxMarks: r.max_marks,
              performanceBand: r.performance_band,
              criteria: r.criteria_json || [],
              createdAt: '',
            }
          : null,
        pageCount: Number(r.page_count || 0),
        wordCount: Number(r.word_count || 0),
      }));
    }

    const local = loadLocalStore();
    return local.evaluations
      .filter((e) => e.studentId === studentId)
      .slice(0, limit)
      .map((e) => ({
        evaluation: e,
        score: local.scores.find((s) => s.evaluationId === e.id) || null,
        pageCount: local.pages.filter((p) => p.evaluationId === e.id).length,
        wordCount: local.extractedAnswers.find((x) => x.evaluationId === e.id)?.wordCount || 0,
      }));
  }

  async updateReportPdfPath(evaluationId: string, pdfStoragePath: string): Promise<void> {
    if (await ensureExaminerSchema()) {
      const p = getPool();
      await p.query(
        `UPDATE evaluation_reports SET pdf_storage_path = $2, pdf_generated_at = NOW() WHERE evaluation_id = $1`,
        [evaluationId, pdfStoragePath]
      );
    }
    const local = loadLocalStore();
    const idx = local.reports.findIndex((r) => r.evaluationId === evaluationId);
    if (idx !== -1) {
      local.reports[idx].pdfStoragePath = pdfStoragePath;
      local.reports[idx].pdfGeneratedAt = new Date().toISOString();
      saveLocalStore(local);
    }
  }

  async updateReportBlueprint(evaluationId: string, blueprint: any): Promise<void> {
    if (!blueprint) return;
    if (await ensureExaminerSchema()) {
      const p = getPool();
      await p.query(
        `UPDATE evaluation_reports SET report_json = jsonb_set(COALESCE(report_json, '{}'::jsonb), '{improvementBlueprint}', $2::jsonb, true) WHERE evaluation_id = $1`,
        [evaluationId, JSON.stringify(blueprint)]
      );
    }
    const local = loadLocalStore();
    const idx = local.reports.findIndex((r) => r.evaluationId === evaluationId);
    if (idx !== -1) {
      local.reports[idx].reportJson = {
        ...(local.reports[idx].reportJson || {}),
        improvementBlueprint: blueprint,
      };
      saveLocalStore(local);
    }
  }
}

export const examinerStore = new ExaminerStore();
