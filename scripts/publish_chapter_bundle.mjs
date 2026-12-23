#!/usr/bin/env node
/**
 * Notutorr UPSC Course Material — Universal Audit-Gated Supabase Publisher
 * Usage: node scripts/publish_chapter_bundle.mjs <bundle.json> <chNum> [minWords] [--mod=03] [--subject=indian-history]
 * Supports Module 01 (Ancient), Module 02 (Medieval), Module 03 (Modern), and any future subject/module!
 * 1. Runs scripts/audit_chapter.mjs — HARD BLOCKS if Quality Gate fails.
 * 2. Upserts ls_chapters (if metadata in bundle), ls_study_materials, ls_revision_notes, ls_chapter_resources,
 *    and optionally ls_pyq_questions & ls_mcq_questions if provided in bundle.
 */
import 'dotenv/config';
import fs from 'fs';
import { execFileSync } from 'child_process';
import pg from 'pg';

const rawArgs = process.argv.slice(2);
const posArgs = rawArgs.filter((a) => !a.startsWith('--'));
const getFlag = (name, def) => {
  const hit = rawArgs.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.split('=')[1] : def;
};

const [bundlePath, chNumArg, minWordsArg] = posArgs;
if (!bundlePath || !chNumArg) {
  console.error('Usage: node scripts/publish_chapter_bundle.mjs <bundle.json> <chNum> [minWords] [--mod=03] [--subject=indian-history]');
  process.exit(1);
}

const chNum = Number(chNumArg);
const numStr = String(chNum).padStart(2, '0');
const minWords = minWordsArg ? Number(minWordsArg) : 4000;
const modNum = String(getFlag('mod', '03')).padStart(2, '0');
const modShort = Number(modNum);
const subjectId = getFlag('subject', 'indian-history');
const defaultModuleId = subjectId === 'art-and-culture'
  ? `art-and-culture__art-mod-${modShort}`
  : `${subjectId}-mod-${modNum}`;
const moduleId = getFlag('module-id', defaultModuleId);
const prefix = subjectId === 'indian-history'
  ? `ih-mod${modShort}`
  : subjectId === 'art-and-culture'
    ? `ac-m${modShort}`
    : `${subjectId}-m${modShort}`;

// Step 1: Mandatory Quality Gate
execFileSync('node', ['scripts/audit_chapter.mjs', bundlePath, `--min-words=${minWords}`], {
  stdio: 'inherit',
});

// Step 2: Publish to Supabase PostgreSQL
const bundle = JSON.parse(fs.readFileSync(bundlePath, 'utf-8'));
const chapterId = `${prefix}-ch-${numStr}`;
const notesId = `${prefix}-ch${numStr}-notes`;
const revId = `${prefix}-ch${numStr}-rev`;

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

try {
  // Upsert chapter row if title is provided
  if (bundle.title) {
    await pool.query(
      `INSERT INTO ls_chapters (id, module_id, subject_id, chapter_number, title, subheading, estimated_minutes, sort_order, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'published')
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title,
         subheading = EXCLUDED.subheading,
         estimated_minutes = EXCLUDED.estimated_minutes,
         sort_order = EXCLUDED.sort_order,
         status = 'published',
         updated_at = NOW()`,
      [
        chapterId,
        moduleId,
        subjectId,
        chNum,
        bundle.title,
        bundle.subheading || bundle.title,
        bundle.estimatedMinutes || 95,
        chNum + 1,
      ]
    );
  }

  // Upsert Study Material
  await pool.query(
    `INSERT INTO ls_study_materials (id, subject_id, module_id, chapter_id, title, description, html_content, pdf_url, sort_order, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 1, 'published')
     ON CONFLICT (id) DO UPDATE SET
       title = EXCLUDED.title,
       description = EXCLUDED.description,
       html_content = EXCLUDED.html_content,
       pdf_url = EXCLUDED.pdf_url,
       status = 'published',
       updated_at = NOW()`,
    [
      notesId,
      subjectId,
      moduleId,
      chapterId,
      `Chapter ${numStr}: ${bundle.title || ''}`.trim(),
      bundle.subheading || `Comprehensive UPSC CSE Study Material for Chapter ${numStr}`,
      bundle.studyHtmlWeb,
      bundle.studyPdfUrl,
    ]
  );

  // Upsert Quick Revision Notes
  await pool.query(
    `INSERT INTO ls_revision_notes (id, subject_id, module_id, chapter_id, title, summary, html_content, sort_order, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 1, 'published')
     ON CONFLICT (id) DO UPDATE SET
       title = EXCLUDED.title,
       summary = EXCLUDED.summary,
       html_content = EXCLUDED.html_content,
       status = 'published',
       updated_at = NOW()`,
    [
      revId,
      subjectId,
      moduleId,
      chapterId,
      `Quick Revision: ${bundle.title || `Chapter ${numStr}`}`,
      `High-yield visual quick revision synopsis for ${bundle.title || `Chapter ${numStr}`}`,
      bundle.revisionHtmlWeb,
    ]
  );

  // Upsert PYQs if bundled
  if (Array.isArray(bundle.pyqs)) {
    for (let i = 0; i < bundle.pyqs.length; i++) {
      const q = bundle.pyqs[i];
      const qId = q.id || `${prefix}-ch${numStr}-pyq-${i + 1}`;
      await pool.query(
        `INSERT INTO ls_pyq_questions (id, subject_id, module_id, chapter_id, paper, exam_year, exam_stage, question_type, statement, options_json, correct_option, explanation, model_answer, marks, word_limit, difficulty, tags_json, sort_order, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11,$12,$13,$14,$15,$16,$17::jsonb,$18,'published')
         ON CONFLICT (id) DO UPDATE SET
           statement = EXCLUDED.statement,
           options_json = EXCLUDED.options_json,
           correct_option = EXCLUDED.correct_option,
           explanation = EXCLUDED.explanation,
           model_answer = EXCLUDED.model_answer,
           status = 'published',
           updated_at = NOW()`,
        [
          qId, subjectId, moduleId, chapterId,
          q.paper || 'GS Paper I', q.examYear, q.examStage,
          q.examStage === 'mains' ? 'descriptive' : 'objective',
          q.statement, JSON.stringify(q.options || []),
          q.correctOption ?? null, q.explanation || null, q.modelAnswer || null,
          q.marks || (q.examStage === 'mains' ? 15 : 2), q.wordLimit || null,
          q.difficulty || 'medium', JSON.stringify(q.tags || []), i + 1,
        ]
      );
    }
  }

  // Upsert Prelims MCQs + Mains Model Questions if bundled
  if (Array.isArray(bundle.prelimsMcqs)) {
    for (let i = 0; i < bundle.prelimsMcqs.length; i++) {
      const m = bundle.prelimsMcqs[i];
      const mId = `${prefix}-ch${numStr}-mcq-${String(i + 1).padStart(2, '0')}`;
      await pool.query(
        `INSERT INTO ls_mcq_questions (id, subject_id, module_id, chapter_id, exam_stage, statement, options_json, correct_option, explanation, option_explanations_json, difficulty, tags_json, sort_order, status)
         VALUES ($1,$2,$3,$4,'prelims',$5,$6::jsonb,$7,$8,'{}'::jsonb,$9,$10::jsonb,$11,'published')
         ON CONFLICT (id) DO UPDATE SET
           statement = EXCLUDED.statement, options_json = EXCLUDED.options_json,
           correct_option = EXCLUDED.correct_option, explanation = EXCLUDED.explanation,
           status = 'published', updated_at = NOW()`,
        [mId, subjectId, moduleId, chapterId, m.statement, JSON.stringify(m.options), m.correctOption, m.explanation, m.difficulty || 'medium', JSON.stringify(m.tags || []), i + 1]
      );
    }
  }
  if (Array.isArray(bundle.mainsModels)) {
    for (let i = 0; i < bundle.mainsModels.length; i++) {
      const mm = bundle.mainsModels[i];
      const mmId = `${prefix}-ch${numStr}-mains-${String(i + 1).padStart(2, '0')}`;
      await pool.query(
        `INSERT INTO ls_mcq_questions (id, subject_id, module_id, chapter_id, exam_stage, statement, options_json, correct_option, explanation, option_explanations_json, difficulty, tags_json, sort_order, status)
         VALUES ($1,$2,$3,$4,'mains',$5,'[]'::jsonb,NULL,$6,$7::jsonb,$8,$9::jsonb,$10,'published')
         ON CONFLICT (id) DO UPDATE SET
           statement = EXCLUDED.statement, explanation = EXCLUDED.explanation,
           option_explanations_json = EXCLUDED.option_explanations_json,
           status = 'published', updated_at = NOW()`,
        [mmId, subjectId, moduleId, chapterId, mm.statement, mm.explanation || 'Structured UPSC Mains Model Answer Framework', JSON.stringify(mm.meta), mm.difficulty || 'medium', JSON.stringify(mm.tags || []), 11 + i]
      );
    }
  }

  // Upsert Chapter Resources
  await pool.query(
    `INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload)
     VALUES
       ($1, $2, 'notes', 'free', TRUE, $3::jsonb),
       ($4, $2, 'revision-notes', 'free', TRUE, $5::jsonb),
       ($6, $2, 'pyqs', 'free', TRUE, '{}'::jsonb),
       ($7, $2, 'mcqs', 'free', TRUE, '{}'::jsonb)
     ON CONFLICT (chapter_id, resource_type) DO UPDATE SET
       is_available = TRUE,
       payload = EXCLUDED.payload,
       updated_at = NOW()`,
    [
      `${prefix}-ch${numStr}-res-notes`,
      chapterId,
      JSON.stringify({ pdfDataUrl: bundle.studyPdfUrl, fileUrl: bundle.studyPdfUrl }),
      `${prefix}-ch${numStr}-res-rev`,
      JSON.stringify({ pdfDataUrl: bundle.revPdfUrl, fileUrl: bundle.revPdfUrl }),
      `${prefix}-ch${numStr}-res-pyqs`,
      `${prefix}-ch${numStr}-res-mcqs`,
    ]
  );

  console.log(`PUBLISHED_TO_SUPABASE_OK: Module ${modNum} Chapter ${numStr} (${chapterId})`);
} finally {
  await pool.end();
}
