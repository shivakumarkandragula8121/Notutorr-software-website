#!/usr/bin/env node
/**
 * Notutorr UPSC Course Material — Automated Pre-Publish Quality Gate
 * Usage: node scripts/audit_chapter.mjs <bundle.json> [--min-words=4000]
 * Exits 0 ONLY if all Notutorr Platinum standards pass; exits 1 otherwise.
 */
import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const bundlePath = args.find((a) => !a.startsWith('--'));
const minWordsArg = args.find((a) => a.startsWith('--min-words='));
const MIN_WORDS = minWordsArg ? Number(minWordsArg.split('=')[1]) : 4000;

if (!bundlePath || !fs.existsSync(bundlePath)) {
  console.error('Usage: node scripts/audit_chapter.mjs <path-to-bundle.json> [--min-words=4000]');
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(bundlePath, 'utf-8'));
const studyHtml = String(data.studyHtmlWeb || '');
const revHtml = String(data.revisionHtmlWeb || '');

const stripText = (html) =>
  html
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const studyWords = stripText(studyHtml).split(' ').filter(Boolean).length;
const revWords = stripText(revHtml).split(' ').filter(Boolean).length;
const photoMatches = [...studyHtml.matchAll(/<img[^>]+src=["']([^"']+)["']/gi)];
const studyImgs = photoMatches.length;
const studySvgs = (studyHtml.match(/<svg[\s>]/gi) || []).length;
const studyTables = (studyHtml.match(/<table[\s>]/gi) || []).length;
const totalVisuals = studyImgs + studySvgs + studyTables;
const revSvgs = (revHtml.match(/<svg[\s>]/gi) || []).length;

const failures = [];

if (studyWords < MIN_WORDS) {
  failures.push(`Study Material word count (${studyWords}) is below locked floor (${MIN_WORDS})`);
}
if (studyImgs < 2) {
  failures.push(`Study Material photos (${studyImgs}) < 2 curated images`);
}
if (studySvgs < 2) {
  failures.push(`Study Material inline SVG diagrams/mindmaps (${studySvgs}) < 2`);
}
if (studyTables < 2) {
  failures.push(`Study Material comparative tables (${studyTables}) < 2`);
}
if (totalVisuals < 6) {
  failures.push(`Total purposeful visuals (${totalVisuals}) < 6`);
}
if (revSvgs < 1) {
  failures.push(`In-app Revision Notes missing inline SVG visual (${revSvgs} < 1)`);
}

// Verify all referenced local images exist on disk and are > 5 KB
const pubRoot = path.resolve(process.cwd(), 'public');
for (const m of photoMatches) {
  const src = m[1];
  if (src.startsWith('/')) {
    const abs = path.join(pubRoot, src.replace(/^\//, ''));
    if (!fs.existsSync(abs) || fs.statSync(abs).size < 5000) {
      failures.push(`Missing or corrupt local image: ${src}`);
    }
  }
}

// Verify zero prohibited AI/agent strings
const prohibited = /\b(notutorr professor|ai-generated|chatgpt|antigravity|large language model)\b/i;
if (prohibited.test(studyHtml) || prohibited.test(revHtml)) {
  failures.push('Prohibited AI/agent branding text detected in notes');
}

// Verify PYQ authenticity (Skill 13: 2015-2026 ONLY; 0 PYQs allowed if chapter has none)
if (Array.isArray(data.pyqs)) {
  for (const [idx, q] of data.pyqs.entries()) {
    const yr = Number(q.year);
    if (!Number.isInteger(yr) || yr < 2015 || yr > 2026) {
      failures.push(`PYQ #${idx + 1} has invalid year (${q.year}) — strictly 2015-2026 official UPSC PYQs only`);
    }
    if (!q.questionText || String(q.questionText).trim().length < 20) {
      failures.push(`PYQ #${idx + 1} has empty/too-short questionText`);
    }
  }
}
if (Array.isArray(data.prelimsMcqs) && data.prelimsMcqs.length !== 10) {
  failures.push(`Prelims MCQs (${data.prelimsMcqs.length}) != 10`);
}
if (Array.isArray(data.mainsModels) && data.mainsModels.length !== 3) {
  failures.push(`Mains Model Questions (${data.mainsModels.length}) != 3`);
}

console.log('=== NOTUTORR QUALITY GATE REPORT ===');
console.log(`Bundle:       ${path.basename(bundlePath)}`);
console.log(`Study Words:  ${studyWords} (floor: ${MIN_WORDS})`);
console.log(`Rev Words:    ${revWords}`);
console.log(`Visuals:      ${totalVisuals} total (${studyImgs} photos, ${studySvgs} SVGs, ${studyTables} tables)`);
console.log(`Rev SVGs:     ${revSvgs}`);
console.log(`Study PDF:    ${data.studyBytes ? Math.round(data.studyBytes / 1024) + ' KB' : 'n/a'}`);
console.log(`Rev PDF:      ${data.revBytes ? Math.round(data.revBytes / 1024) + ' KB' : 'n/a'}`);

if (failures.length > 0) {
  console.error('\nQUALITY GATE FAILED:');
  failures.forEach((f, idx) => console.error(`  ${idx + 1}. ${f}`));
  process.exit(1);
}

console.log('\nQUALITY GATE PASSED (100% Notutorr Platinum Standard)');
process.exit(0);
