#!/usr/bin/env node
/**
 * Notutorr UPSC Course Material — Audit-Gated Supabase Publisher
 * Usage: node scripts/publish_chapter_bundle.mjs <bundle.json> <chNum> [minWords]
 * 1. Runs scripts/audit_chapter.mjs — HARD BLOCKS if Quality Gate fails.
 * 2. Syncs studyHtmlWeb, revisionHtmlWeb, and PDF URLs to Supabase PostgreSQL via DATABASE_URL.
 */
import 'dotenv/config';
import fs from 'fs';
import { execFileSync } from 'child_process';
import pg from 'pg';

const [bundlePath, chNumArg, minWordsArg] = process.argv.slice(2);
if (!bundlePath || !chNumArg) {
  console.error('Usage: node scripts/publish_chapter_bundle.mjs <bundle.json> <chNum> [minWords]');
  process.exit(1);
}

const chNum = Number(chNumArg);
const numStr = String(chNum).padStart(2, '0');
const minWords = minWordsArg ? Number(minWordsArg) : 4000;

// Step 1: Mandatory Quality Gate
execFileSync('node', ['scripts/audit_chapter.mjs', bundlePath, `--min-words=${minWords}`], {
  stdio: 'inherit',
});

// Step 2: Publish to Supabase PostgreSQL
const bundle = JSON.parse(fs.readFileSync(bundlePath, 'utf-8'));
const chapterId = `ih-mod3-ch-${numStr}`;
const notesId = `ih-mod3-ch${numStr}-notes`;
const revId = `ih-mod3-ch${numStr}-rev`;

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

try {
  await pool.query(
    `UPDATE ls_study_materials
     SET html_content = $1, pdf_url = $2, status = 'published', updated_at = NOW()
     WHERE id = $3`,
    [bundle.studyHtmlWeb, bundle.studyPdfUrl, notesId]
  );

  await pool.query(
    `UPDATE ls_revision_notes
     SET html_content = $1, status = 'published', updated_at = NOW()
     WHERE id = $2`,
    [bundle.revisionHtmlWeb, revId]
  );

  await pool.query(
    `INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload)
     VALUES
       ($1, $2, 'notes', 'free', TRUE, $3::jsonb),
       ($4, $2, 'revision-notes', 'free', TRUE, $5::jsonb)
     ON CONFLICT (chapter_id, resource_type) DO UPDATE SET
       is_available = TRUE,
       payload = EXCLUDED.payload,
       updated_at = NOW()`,
    [
      `ih-mod3-ch${numStr}-res-notes`,
      chapterId,
      JSON.stringify({ pdfDataUrl: bundle.studyPdfUrl, fileUrl: bundle.studyPdfUrl }),
      `ih-mod3-ch${numStr}-res-rev`,
      JSON.stringify({ pdfDataUrl: bundle.revPdfUrl, fileUrl: bundle.revPdfUrl }),
    ]
  );

  console.log(`PUBLISHED_TO_SUPABASE_OK: Chapter ${numStr} (${chapterId})`);
} finally {
  await pool.end();
}
