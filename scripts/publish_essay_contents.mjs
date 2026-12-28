import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import pg from 'pg';

const EDGE_EXE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SCRATCH_DIR = 'C:/Users/ACER/.gemini/antigravity/brain/264231f4-b28f-46b3-aac8-4abf54d26c3a/scratch';
const ESSAY_BASE_DIR = 'F:/My Projects/Notutorr Dashboard/Learning Space/Essay';
const PUB_ESSAY_DIR = 'F:/My Projects/Notutorr Dashboard/public/learning-space/essay';
const LOGO_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/Notutorr%20Logo.jpg';
const COVER_ART_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/public/learning-space/essay/images/ess_cover_art.jpg';

fs.mkdirSync(SCRATCH_DIR, { recursive: true });
fs.mkdirSync(ESSAY_BASE_DIR, { recursive: true });
fs.mkdirSync(PUB_ESSAY_DIR, { recursive: true });

const chaptersToc = [
  ['1.', 'Anatomy of a 150+ UPSC Essay: Topic Selection, Brainstorming & Structural Craft', [
    ['1.1.', 'Decoding Metaphors & Dual-Clause Prompts; PESTLE, Temporal & Spatial Brainstorming Frameworks'],
    ['1.2.', '6 High-Impact Introductions, Cohesive Body Transitions, Antithesis Paragraph & 7 Types of Conclusions'],
  ]],
  ['2.', 'Philosophical Essays — I: Happiness, Reality, Perception, Wisdom & the Good Life', [
    ['2.1.', 'Theme Guides: Nature of Happiness, Reality vs. Ideal, Perception, Simplicity, Gratitude & Harmony'],
    ['2.2.', 'Philosophical Toolkit (Gita, Buddha, Socrates, Aristotle, Kant, Stoics, Gandhi) & 2 Full Solved Essays'],
  ]],
  ['3.', 'Philosophical Essays — II: Change, Identity, Individual vs. Society & Adversity', [
    ['3.1.', 'Theme Guides: Change & Permanence, From Being to Becoming, Individual vs. Society, Loss & Means vs. Ends'],
    ['3.2.', 'Historical & Literary Anchors + 2 Full Solved Section A Philosophical Essays'],
  ]],
  ['4.', 'Society, Women Empowerment, Social Justice & Socio-Cultural Diversity', [
    ['4.1.', 'Women Empowerment (Patriarchy to Women-Led Development, Care Economy, 106th CAA) & Socio-Cultural Diversity'],
    ['4.2.', 'Social Justice, Inclusion, Natural vs. Social Disasters & High-Scoring Model Essay Blueprints'],
  ]],
  ['5.', 'Education, Healthcare & Human Capital Development in India', [
    ['5.1.', 'Education (Nalanda to NEP 2020, Values vs. Employability, Digital Divide) & Healthcare (UHC, Mental Health)'],
    ['5.2.', 'Youth Demographic Dividend, Skill Transformation & High-Scoring Model Essay Blueprints'],
  ]],
  ['6.', 'Economy, Agriculture, Poverty, Inequality & Reverse Globalisation', [
    ['6.1.', 'Poverty & Inequality (Lending a Hand vs. Dole, Amartya Sen’s Capabilities) & Agriculture/Rural Transformation'],
    ['6.2.', 'Reverse Globalisation, Supply Chains, Innovation, Tourism in India & Model Essay Blueprints'],
  ]],
  ['7.', 'Technology, Artificial Intelligence, Automation & Social Media', [
    ['7.1.', 'AI, Automation & Human Dignity (Can Technology Replace Manpower?), Future of Work & India’s DPI'],
    ['7.2.', 'Social Media’s Dual Edge (Amplifying Human Intent), Echo Chambers, Disinformation & Model Essay Blueprints'],
  ]],
  ['8.', 'Environment, Climate Crisis, Water Security & Sustainable Civilisation', [
    ['8.1.', 'Climate Crisis, Anthropocene, Climate Justice (CBDR), Mission LiFE & Net Zero 2070'],
    ['8.2.', 'Water Scarcity & Water Wars, Development vs. Ecology, Gandhian Sustainability & Model Essay Blueprints'],
  ]],
  ['9.', 'Democracy, Governance, Civilisational Identity & International Relations', [
    ['9.1.', 'India’s Democracy & Nationhood (Too Much Democracy?), Constitutional Morality & Lessons from History'],
    ['9.2.', 'International Relations (Economic Interests vs. Vasudhaiva Kutumbakam), Peace & Model Essay Blueprints'],
  ]],
  ['10.', 'Master Enrichment Bank: 20 Book Summaries, Quotes, Anecdotes & Full Model Essays', [
    ['10.1.', 'Curated Book Summaries (Sapiens, Discovery of India, Annihilation of Caste, Silent Spring, Development as Freedom, etc.)'],
    ['10.2.', 'Theme-Wise Quotes, Data Points, Real-Life Indian Anecdotes & 4 Full Topper-Grade Solved Model Essays'],
  ]],
];

const renderChapterRows = (list) => list.map(([num, title, subs]) => `
  <div style="margin-bottom: 2.5mm;">
    <div style="display:flex; align-items:baseline; font-size:8.6pt; font-weight:700; color:#312e81; margin-bottom:0.35mm;">
      <span style="min-width:7mm; color:#b45309;">${num}</span>
      <span>${title}</span>
    </div>
    ${subs.map(([sn, st]) => `
      <div style="display:flex; align-items:baseline; font-size:7.65pt; color:#1e293b; padding-left:6mm; margin-bottom:0.25mm;">
        <span style="min-width:8mm; color:#475569; font-weight:600;">${sn}</span>
        <span>${st}</span>
      </div>
    `).join('')}
  </div>
`).join('');

const tocHtmlPdf = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Notutorr — UPSC Essay Mastery Contents</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { margin: 0; padding: 0; font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; background: #ffffff; }
  .page { width: 210mm; height: 297mm; position: relative; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
  .cover-top-bar { height: 7mm; background: linear-gradient(90deg, #312e81 0%, #4338ca 62%, #b45309 100%); }
  .cover-header { display:flex; justify-content:space-between; align-items:center; padding: 9mm 16mm 5mm 16mm; }
  .cover-logo { height: 15mm; width: auto; }
  .badge-pill { background:#eef2ff; color:#312e81; border:1px solid #c7d2fe; font-size:8.5pt; font-weight:800; padding:1.6mm 4mm; border-radius:4px; text-transform:uppercase; letter-spacing:0.6px; }
  .badge-sub { font-size:7.6pt; color:#64748b; text-align:right; margin-top:1.5mm; font-weight:600; }
  .cover-divider { margin: 0 16mm; height: 1px; background: #cbd5e1; }
  .cover-title-block { padding: 10mm 16mm 6mm 16mm; }
  .cover-kicker { font-size:9.5pt; font-weight:800; color:#b45309; text-transform:uppercase; letter-spacing:1.6px; margin-bottom:2mm; }
  .cover-main-title { font-family: Georgia, serif; font-size: 31pt; font-weight: 700; color: #312e81; margin: 0 0 3mm 0; line-height: 1.12; }
  .cover-subtitle { font-size: 10.3pt; color: #334155; margin: 0 0 4.5mm 0; line-height: 1.45; }
  .cover-accent { width: 34mm; height: 1.4mm; background: #b45309; border-radius: 2px; }
  .cover-art { flex: 1; padding: 3mm 16mm 8mm 16mm; display:flex; align-items:center; justify-content:center; }
  .cover-art img { width: 100%; max-height: 132mm; object-fit: cover; border-radius: 8px; border: 1.5px solid #cbd5e1; box-shadow: 0 4px 16px rgba(15,23,42,0.09); }
  .cover-footer { margin-top:auto; border-top:2px solid #312e81; padding: 6mm 16mm 8mm 16mm; display:flex; justify-content:space-between; align-items:center; background:#f8fafc; }
  .toc-header { height:15mm; padding:0 12mm; border-bottom:1.5px solid #312e81; display:flex; justify-content:space-between; align-items:center; }
  .toc-body { display:flex; flex:1; }
  .toc-main { width:85%; padding:5mm 6mm 3.5mm 12mm; display:flex; flex-direction:column; }
  .toc-notes { width:15%; border-left:1px solid #94a3b8; padding:5mm 4mm; }
  .toc-footer { height:10mm; padding:0 12mm; border-top:1px solid #cbd5e1; display:flex; justify-content:space-between; align-items:center; font-size:7.8pt; color:#475569; }
</style>
</head>
<body>
  <section class="page">
    <div class="cover-top-bar"></div>
    <header class="cover-header">
      <img class="cover-logo" src="${LOGO_URI}" alt="Notutorr" />
      <div>
        <div class="badge-pill">UPSC CSE &bull; Mains Paper I (250 Marks)</div>
        <div class="badge-sub">Essay Mastery Course Material &bull; 10 Chapters</div>
      </div>
    </header>
    <div class="cover-divider"></div>
    <div class="cover-title-block">
      <div class="cover-kicker">UPSC Civil Services Mains Paper I (250 Marks)</div>
      <h1 class="cover-main-title">Essay Mastery &amp; Thematic Compendium</h1>
      <p class="cover-subtitle">Complete 150+ Score Architecture — Structural Craft, Philosophical Essays (Section A), Socio-Economic &amp; Governance Themes (Section B), 20 Book Summaries, Quotes, Anecdotes &amp; Solved Model Essays</p>
      <div class="cover-accent"></div>
    </div>
    <div class="cover-art">
      <img src="${COVER_ART_URI}" alt="UPSC Essay Mastery Cover Illustration" />
    </div>
    <footer class="cover-footer">
      <div>
        <div style="font-weight:800; color:#312e81; font-size:11pt;">NOTUTORR</div>
        <div style="font-size:8pt; color:#475569;">UPSC Civil Services Examination &mdash; General Studies Series</div>
      </div>
      <div style="text-align:right;">
        <div style="color:#b45309; font-weight:700; font-size:9.5pt;">www.notutorr.com</div>
        <div style="font-size:7.6pt; color:#64748b;">Craft &bull; Philosophical &amp; Thematic Guides &bull; Verified 2015&ndash;2026 Essay PYQs &bull; Full Solved Essays</div>
      </div>
    </footer>
  </section>

  <section class="page">
    <header class="toc-header">
      <div style="display:flex; align-items:center; gap:3mm;"><img src="${LOGO_URI}" style="height:8.5mm;" alt="Notutorr" /><span style="font-size:8pt; font-weight:700; color:#475569; text-transform:uppercase;">UPSC CSE Mains Paper I</span></div>
      <div style="font-size:8.5pt; font-weight:800; color:#312e81; text-transform:uppercase;">Essay Mastery</div>
    </header>
    <div class="toc-body">
      <div class="toc-main">
        <div style="font-family:Georgia,serif; font-size:13.5pt; font-weight:700; color:#312e81; text-transform:uppercase;">Essay Mastery &amp; Thematic Compendium</div>
        <div style="font-size:10pt; font-weight:700; color:#b45309; border-bottom:1.5px solid #e2e8f0; padding-bottom:1.2mm; margin-bottom:4mm;">Contents &mdash; Chapters 1 to 10 (Section A Philosophical + Section B Socio-Economic &amp; Model Essays)</div>
        ${renderChapterRows(chaptersToc)}
        <div style="margin-top:auto; border:1px solid #94a3b8; background:#f8fafc; padding:3mm 4mm; font-size:7.4pt; color:#334155;">
          <strong>Copyright &copy; by Notutorr.</strong> All rights reserved. Designed exclusively for UPSC CSE Mains Paper I (Essay — 250 Marks) preparation.
        </div>
      </div>
      <aside class="toc-notes"><div style="font-size:8.2pt; font-weight:700; color:#312e81; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div></aside>
    </div>
    <footer class="toc-footer">
      <div style="font-weight:700; color:#312e81;">Notutorr &bull; UPSC Essay Mastery</div>
      <div style="color:#b45309; font-weight:600;">www.notutorr.com</div>
      <div style="font-weight:700; color:#312e81;">Page 2</div>
    </footer>
  </section>
</body>
</html>`;

const htmlPath = path.join(SCRATCH_DIR, 'ess_ch00_contents.html');
fs.writeFileSync(htmlPath, tocHtmlPdf, 'utf-8');
const tmpPdf = path.join(os.tmpdir(), 'notutorr-ess-toc-' + Date.now() + '.pdf');
const prof = path.join(os.tmpdir(), 'notutorr-edge-ess-toc-' + Date.now());
execFileSync(EDGE_EXE, [
  '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
  `--user-data-dir=${prof}`, `--print-to-pdf=${tmpPdf}`,
  'file:///' + htmlPath.replace(/\\/g, '/').replace(/ /g, '%20'),
], { stdio: 'pipe', timeout: 60000 });

const pdfName = '00_Contents_Essay.pdf';
try { fs.copyFileSync(tmpPdf, path.join(ESSAY_BASE_DIR, pdfName)); } catch {
  fs.copyFileSync(tmpPdf, path.join(ESSAY_BASE_DIR, '00_Contents_Essay_Final.pdf'));
}
try { fs.copyFileSync(tmpPdf, path.join(PUB_ESSAY_DIR, pdfName)); } catch {}
const pdfBytes = fs.statSync(tmpPdf).size;
try { fs.unlinkSync(tmpPdf); fs.rmSync(prof, { recursive: true, force: true }); } catch {}

const webTocHtml = `<h2>Essay Mastery &amp; Thematic Compendium &mdash; Complete 10-Chapter Mains Paper I (250 Marks)</h2>
<p>100% aligned with UPSC CSE Mains Paper I — covering <strong>Essay Craft &amp; Structure</strong>, <strong>Section A Philosophical Mastery</strong>, <strong>Section B Socio-Economic/Governance/Tech/Climate Themes</strong> (10 Vision VAM booklets + Legacy IAS), <strong>20 Book Summaries &amp; Anecdote Bank</strong>, and <strong>Full Solved Topper-Grade Model Essays</strong> (flat layout without modules).</p>
${renderChapterRows(chaptersToc)}`;

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
try {
  await pool.query(
    `INSERT INTO ls_subjects (id, name, paper_name, paper_number, paper_code, prelims_weightage_marks, mains_weightage_marks, estimated_hours, description, sort_order, is_published, status, is_active, track, exam_scope)
     VALUES ('essay', 'Essay', 'Essay Paper', 'Paper 1', 'Essay Paper', 'Mains Only', '250 Marks', 30.0, 'Complete UPSC CSE Mains Paper I (Essay — 250 Marks) in 10 Chapters — Structural Craft, Philosophical Themes, Socio-Economic/Tech/Climate/Democracy Compendium, 20 Book Summaries, Quotes, Anecdotes & Full Solved Essays.', 15, TRUE, 'published', TRUE, 'study-material', 'UPSC_CSE')
     ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, status = 'published', is_published = TRUE, is_active = TRUE, updated_at = NOW()`
  );

  await pool.query(`DELETE FROM ls_chapters WHERE subject_id = 'essay'`);
  await pool.query(`DELETE FROM ls_modules WHERE subject_id = 'essay'`);

  await pool.query(
    `INSERT INTO ls_modules (id, subject_id, module_number, title, description, sort_order, status)
     VALUES ('essay-mod-01', 'essay', 1, 'Essay Mastery — Complete Mains Paper I Course (Chapters 01–10)', 'Complete 10-Chapter UPSC Essay Course covering Craft, Philosophical Essays (Section A), Thematic Compendium (Section B), Book Summaries, Anecdotes & Solved Model Essays.', 1, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, status = 'published', updated_at = NOW()`
  );

  await pool.query(
    `INSERT INTO ls_chapters (id, module_id, subject_id, chapter_number, title, subheading, estimated_minutes, sort_order, status)
     VALUES ('essay-m1-ch-00', 'essay-mod-01', 'essay', 0, 'Contents', 'Essay Mastery (Mains Paper I — 250 Marks) — Complete 10-Chapter Syllabus Index & Cover', 10, 0, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, subheading = EXCLUDED.subheading, status = 'published', updated_at = NOW()`
  );

  await pool.query(
    `INSERT INTO ls_study_materials (id, subject_id, module_id, chapter_id, title, description, html_content, pdf_url, sort_order, status)
     VALUES ('essay-m1-ch00-notes', 'essay', 'essay-mod-01', 'essay-m1-ch-00', 'Contents: UPSC Essay Mastery (10 Chapters)', 'Vision-style syllabus index covering Chapters 1 to 10 of UPSC Essay Mastery.', $1, $2, 1, 'published')
     ON CONFLICT (id) DO UPDATE SET html_content = EXCLUDED.html_content, pdf_url = EXCLUDED.pdf_url, status = 'published', updated_at = NOW()`,
    [webTocHtml, `/learning-space/essay/${pdfName}`]
  );

  await pool.query(
    `INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload)
     VALUES ('essay-m1-ch00-res-notes', 'essay-m1-ch-00', 'notes', 'free', TRUE, $1::jsonb)
     ON CONFLICT (chapter_id, resource_type) DO UPDATE SET is_available = TRUE, payload = EXCLUDED.payload, updated_at = NOW()`,
    [JSON.stringify({ pdfDataUrl: `/learning-space/essay/${pdfName}`, fileUrl: `/learning-space/essay/${pdfName}` })]
  );

  console.log(`PUBLISHED_ESSAY_CONTENTS_OK pdfBytes=${pdfBytes}`);
} finally {
  await pool.end();
}
