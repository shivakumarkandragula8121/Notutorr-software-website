import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import pg from 'pg';

const EDGE_EXE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SCRATCH_DIR = 'C:/Users/ACER/.gemini/antigravity/brain/264231f4-b28f-46b3-aac8-4abf54d26c3a/scratch';
const SOC_BASE_DIR = 'F:/My Projects/Notutorr Dashboard/Learning Space/Society & Issues and Justice';
const PUB_SOC_DIR = 'F:/My Projects/Notutorr Dashboard/public/learning-space/society-and-issues';
const LOGO_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/Notutorr%20Logo.jpg';
const COVER_ART_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/public/learning-space/society-and-issues/images/soc_cover_art.jpg';

fs.mkdirSync(SCRATCH_DIR, { recursive: true });
fs.mkdirSync(SOC_BASE_DIR, { recursive: true });
fs.mkdirSync(PUB_SOC_DIR, { recursive: true });

const chaptersToc = [
  ['1.', 'Salient Features of Indian Society, Unity in Diversity & Sociological Approaches (NCERT XII + Ram Ahuja Ch. 1)', [
    ['1.1.', 'Linguistic, Religious, Ethnic & Cultural Diversity, Caste, Kinship, Marriage, Joint-to-Nuclear Family & Village Studies'],
    ['1.2.', 'Processes of Change (Sanskritisation, Westernisation, Modernisation) & Theoretical Approaches to Social Problems'],
  ]],
  ['2.', 'Role of Women, Women’s Organisations, Safety & Violence Against Women (Ram Ahuja Ch. 9 + GS-I & II)', [
    ['2.1.', 'Patriarchy, Gender Pay Gap, Care Economy, Women’s Movements/Organisations (SEWA, SHGs) & Political Representation (106th CAA)'],
    ['2.2.', 'Violence Against Women (Domestic, Dowry, Cyber, Widows), Legal Safeguards (POSH, PWDVA, BNS) & Verma Committee'],
  ]],
  ['3.', 'Population Dynamics, Migration & Demographic Issues in India (Ram Ahuja Ch. 4 + Vision VAM)', [
    ['3.1.', 'Population Growth vs. TFR 2.0, North–South Demographic Divergence, Missing Women/Child Sex Ratio & National Population Policy'],
    ['3.2.', 'Internal & International Migration Streams, Feminisation of Agriculture, Remittances & Demographic Dividend vs. Ageing'],
  ]],
  ['4.', 'Poverty, Hunger, Malnutrition & Unemployment as Social Issues (Ram Ahuja Ch. 2–3 + Vision VAM)', [
    ['4.1.', 'Culture & Feminisation of Poverty, MPI, Hunger & Hidden Hunger (Stunting/Wasting/Anaemia — NFHS-5, GHI) & Poshan 2.0'],
    ['4.2.', 'Social Dimensions of Unemployment, Informalisation, Rural Distress, MGNREGA, NFSA/ONORC & Social Safety Nets'],
  ]],
  ['5.', 'Urbanization, Urban Planning, Slums & Urban Social Problems (Ram Ahuja Ch. 11 + Vision VAM)', [
    ['5.1.', 'Urban vs. Urbanization vs. Urbanism, Over-Urbanization, Peri-Urban Sprawl, Slums, Ghettoization & Urban Deprivation'],
    ['5.2.', 'Urban Hazards (Heat Islands, Floods, Waste, Housing) & Urban Governance (74th CAA, Smart Cities, PMAY-U, AMRUT)'],
  ]],
  ['6.', 'Effects of Globalization on Indian Society (Vision VAM + NCERT XII Cultural Change)', [
    ['6.1.', 'Impact on Family, Marriage, Caste, Women, Youth, Tribals, Elderly, Regional Languages & Consumer Culture'],
    ['6.2.', 'Glocalization, Cultural Homogenisation vs. Revivalism, Digital Divide, Social Media & Gig Economy Impact'],
  ]],
  ['7.', 'Caste, Backward Classes, Scheduled Castes, Scheduled Tribes (Xaxa Committee) & Social Empowerment (Ram Ahuja Ch. 6)', [
    ['7.1.', 'Persistence & Politicisation of Caste, Dominant Castes, Manual Scavenging, SCs/OBCs/EWS & Reservation (2024 Sub-Classification)'],
    ['7.2.', 'Tribal India: Xaxa Committee Recommendations, Displacement, PVTGs (PM-JANMAN), Fifth/Sixth Schedules, PESA & FRA 2006'],
  ]],
  ['8.', 'Communalism, Regionalism & Secularism in India (Ram Ahuja Ch. 5 + Vision VAM)', [
    ['8.1.', 'Communalism, Theories of Communal Violence, Social Media Polarisation & Police/Administrative Reforms'],
    ['8.2.', 'Regionalism (Linguistic, Sons-of-the-Soil, Secessionism, Statehood) & Indian Sarva Dharma Sambhava vs. Western Secularism'],
  ]],
  ['9.', 'Children, Youth Unrest & Juvenile Justice (Ram Ahuja Ch. 7, 8 & 13)', [
    ['9.1.', 'Child Abuse, Child Labour (CLPR Act), Child Marriage, Trafficking, POCSO Act, Juvenile Delinquency & JJ Act 2015'],
    ['9.2.', 'Youth Unrest & Agitations (Sociological Theories), Student Mental Health, Exam Stress & Youth Empowerment'],
  ]],
  ['10.', 'Vulnerable Sections, Social Justice & Role of Civil Society (GS Paper II Core)', [
    ['10.1.', 'Elderly & Silver Economy (Maintenance Act), Persons with Disabilities (RPwD Act 2016), Minorities (Sachar) & LGBTQ+/Transgender'],
    ['10.2.', 'Role of NGOs, SHGs, Pressure Groups, Corporate Social Responsibility (CSR) & Welfare Schemes Architecture'],
  ]],
  ['11.', 'Social Sector Governance: Illiteracy, Education & Healthcare in India (Ram Ahuja Ch. 10 + GS-II)', [
    ['11.1.', 'Illiteracy, Learning Outcomes (ASER), RTE Act, NEP 2020, Higher Education Quality & Digital Education Divide'],
    ['11.2.', 'Healthcare Access, OOPE, Rural–Urban Health Divide, Mental Health, Ayushman Bharat (PM-JAY), NHM & Universal Health Coverage'],
  ]],
  ['12.', 'Contemporary Social Pathologies: Crime, Substance Abuse, Terrorism & Black Money (Ram Ahuja Ch. 12, 14–17)', [
    ['12.1.', 'Sociology of Crime, Cybercrime & Bharatiya Nyaya Sanhita (BNS 2023); Alcoholism & Drug Addiction (NDPS Act, Nasha Mukt Bharat)'],
    ['12.2.', 'Sociology of Terrorism & Radicalisation; Social Effects of Black Money, Corruption & Anti-Corruption Frameworks'],
  ]],
];

const renderChapterRows = (list) => list.map(([num, title, subs]) => `
  <div style="margin-bottom: 2.2mm;">
    <div style="display:flex; align-items:baseline; font-size:8.45pt; font-weight:700; color:#4c1d95; margin-bottom:0.3mm;">
      <span style="min-width:7mm; color:#b45309;">${num}</span>
      <span>${title}</span>
    </div>
    ${subs.map(([sn, st]) => `
      <div style="display:flex; align-items:baseline; font-size:7.5pt; color:#1e293b; padding-left:6mm; margin-bottom:0.2mm;">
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
<title>Notutorr — Indian Society and Social Justice Contents</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { margin: 0; padding: 0; font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; background: #ffffff; }
  .page { width: 210mm; height: 297mm; position: relative; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
  .cover-top-bar { height: 7mm; background: linear-gradient(90deg, #4c1d95 0%, #6d28d9 62%, #b45309 100%); }
  .cover-header { display:flex; justify-content:space-between; align-items:center; padding: 9mm 16mm 5mm 16mm; }
  .cover-logo { height: 15mm; width: auto; }
  .badge-pill { background:#f5f3ff; color:#4c1d95; border:1px solid #ddd6fe; font-size:8.5pt; font-weight:800; padding:1.6mm 4mm; border-radius:4px; text-transform:uppercase; letter-spacing:0.6px; }
  .badge-sub { font-size:7.6pt; color:#64748b; text-align:right; margin-top:1.5mm; font-weight:600; }
  .cover-divider { margin: 0 16mm; height: 1px; background: #cbd5e1; }
  .cover-title-block { padding: 10mm 16mm 6mm 16mm; }
  .cover-kicker { font-size:9.5pt; font-weight:800; color:#b45309; text-transform:uppercase; letter-spacing:1.6px; margin-bottom:2mm; }
  .cover-main-title { font-family: Georgia, serif; font-size: 30pt; font-weight: 700; color: #4c1d95; margin: 0 0 3mm 0; line-height: 1.12; }
  .cover-subtitle { font-size: 10.3pt; color: #334155; margin: 0 0 4.5mm 0; line-height: 1.45; }
  .cover-accent { width: 34mm; height: 1.4mm; background: #b45309; border-radius: 2px; }
  .cover-art { flex: 1; padding: 3mm 16mm 8mm 16mm; display:flex; align-items:center; justify-content:center; }
  .cover-art img { width: 100%; max-height: 132mm; object-fit: cover; border-radius: 8px; border: 1.5px solid #cbd5e1; box-shadow: 0 4px 16px rgba(15,23,42,0.09); }
  .cover-footer { margin-top:auto; border-top:2px solid #4c1d95; padding: 6mm 16mm 8mm 16mm; display:flex; justify-content:space-between; align-items:center; background:#f8fafc; }
  .toc-header { height:15mm; padding:0 12mm; border-bottom:1.5px solid #4c1d95; display:flex; justify-content:space-between; align-items:center; }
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
        <div class="badge-pill">UPSC CSE &bull; GS Paper I &amp; II (Mains)</div>
        <div class="badge-sub">General Studies Course Material &bull; 12 Comprehensive Chapters</div>
      </div>
    </header>
    <div class="cover-divider"></div>
    <div class="cover-title-block">
      <div class="cover-kicker">UPSC Civil Services General Studies (GS Paper I &amp; II)</div>
      <h1 class="cover-main-title">Indian Society, Social Problems &amp; Social Justice</h1>
      <p class="cover-subtitle">100% Aligned with Ram Ahuja (<em>Social Problems in India</em>, Ch. 1&ndash;17), NCERT Class XI&ndash;XII Sociology, Vision IAS VAM Society &amp; Social Justice, Xaxa Committee &amp; Contemporary Welfare Jurisprudence</p>
      <div class="cover-accent"></div>
    </div>
    <div class="cover-art">
      <img src="${COVER_ART_URI}" alt="Indian Society and Social Justice Cover Illustration" />
    </div>
    <footer class="cover-footer">
      <div>
        <div style="font-weight:800; color:#4c1d95; font-size:11pt;">NOTUTORR</div>
        <div style="font-size:8pt; color:#475569;">UPSC Civil Services Examination &mdash; General Studies Series</div>
      </div>
      <div style="text-align:right;">
        <div style="color:#b45309; font-weight:700; font-size:9.5pt;">www.notutorr.com</div>
        <div style="font-size:7.6pt; color:#64748b;">Full Study Material &bull; Demographic Maps &amp; Visuals &bull; Verified 2015&ndash;2026 PYQs &bull; MCQs &amp; Mains</div>
      </div>
    </footer>
  </section>

  <section class="page">
    <header class="toc-header">
      <div style="display:flex; align-items:center; gap:3mm;"><img src="${LOGO_URI}" style="height:8.5mm;" alt="Notutorr" /><span style="font-size:8pt; font-weight:700; color:#475569; text-transform:uppercase;">UPSC CSE GS Course Material</span></div>
      <div style="font-size:8.5pt; font-weight:800; color:#4c1d95; text-transform:uppercase;">Indian Society &amp; Social Justice</div>
    </header>
    <div class="toc-body">
      <div class="toc-main">
        <div style="font-family:Georgia,serif; font-size:13.5pt; font-weight:700; color:#4c1d95; text-transform:uppercase;">Indian Society, Social Problems &amp; Social Justice</div>
        <div style="font-size:10pt; font-weight:700; color:#b45309; border-bottom:1.5px solid #e2e8f0; padding-bottom:1.2mm; margin-bottom:4mm;">Contents &mdash; Chapters 1 to 12 (Ram Ahuja Ch. 1&ndash;17 + NCERT XII Sociology + Vision VAM)</div>
        ${renderChapterRows(chaptersToc)}
        <div style="margin-top:auto; border:1px solid #94a3b8; background:#f8fafc; padding:3mm 4mm; font-size:7.4pt; color:#334155;">
          <strong>Copyright &copy; by Notutorr.</strong> All rights reserved. Designed exclusively for UPSC CSE General Studies Paper I (Indian Society) &amp; Paper II (Social Justice) preparation.
        </div>
      </div>
      <aside class="toc-notes"><div style="font-size:8.2pt; font-weight:700; color:#4c1d95; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div></aside>
    </div>
    <footer class="toc-footer">
      <div style="font-weight:700; color:#4c1d95;">Notutorr &bull; Indian Society &amp; Social Justice</div>
      <div style="color:#b45309; font-weight:600;">www.notutorr.com</div>
      <div style="font-weight:700; color:#4c1d95;">Page 2</div>
    </footer>
  </section>
</body>
</html>`;

const htmlPath = path.join(SCRATCH_DIR, 'society_ch00_contents.html');
fs.writeFileSync(htmlPath, tocHtmlPdf, 'utf-8');
const tmpPdf = path.join(os.tmpdir(), 'notutorr-soc-toc-' + Date.now() + '.pdf');
const prof = path.join(os.tmpdir(), 'notutorr-edge-soc-toc-' + Date.now());
execFileSync(EDGE_EXE, [
  '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
  `--user-data-dir=${prof}`, `--print-to-pdf=${tmpPdf}`,
  'file:///' + htmlPath.replace(/\\/g, '/').replace(/ /g, '%20'),
], { stdio: 'pipe', timeout: 60000 });

const pdfName = '00_Contents_Society_and_Social_Justice.pdf';
try { fs.copyFileSync(tmpPdf, path.join(SOC_BASE_DIR, pdfName)); } catch {
  fs.copyFileSync(tmpPdf, path.join(SOC_BASE_DIR, '00_Contents_Society_and_Social_Justice_Final.pdf'));
}
try { fs.copyFileSync(tmpPdf, path.join(PUB_SOC_DIR, pdfName)); } catch {}
const pdfBytes = fs.statSync(tmpPdf).size;
try { fs.unlinkSync(tmpPdf); fs.rmSync(prof, { recursive: true, force: true }); } catch {}

const webTocHtml = `<h2>Indian Society, Social Problems &amp; Social Justice &mdash; Complete 12-Chapter GS Paper I &amp; II Syllabus</h2>
<p>100% aligned with <strong>Ram Ahuja (<em>Social Problems in India</em>, Ch. 1&ndash;17)</strong>, <strong>NCERT Class XI&ndash;XII Sociology</strong>, <strong>Vision IAS VAM Society &amp; Social Justice</strong>, <strong>Xaxa Committee</strong> &amp; contemporary welfare jurisprudence (flat 12-chapter layout without modules).</p>
${renderChapterRows(chaptersToc)}`;

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
try {
  await pool.query(
    `INSERT INTO ls_subjects (id, name, paper_name, paper_number, paper_code, prelims_weightage_marks, mains_weightage_marks, estimated_hours, description, sort_order, is_published, status, is_active, track, exam_scope)
     VALUES ('society-and-issues', 'Society & Issues and Justice', 'GS Paper 1 & 2', 'Paper 1 & 2', 'GS Paper 1 & 2', 'Mains Focus', '~90-110 Marks', 38.0, 'Complete UPSC CSE GS Paper I (Indian Society) & Paper II (Social Justice) in 12 Chapters — 100% aligned with Ram Ahuja (Ch. 1–17), NCERT XII Sociology, Vision VAM & Xaxa Committee.', 4, TRUE, 'published', TRUE, 'study-material', 'UPSC_CSE')
     ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, status = 'published', is_published = TRUE, is_active = TRUE, updated_at = NOW()`
  );
  await pool.query(
    `INSERT INTO ls_modules (id, subject_id, module_number, title, description, sort_order, status)
     VALUES ('society-and-issues-mod-01', 'society-and-issues', 1, 'Indian Society, Social Problems & Social Justice (Chapters 01–12)', 'Complete UPSC CSE GS Paper I & II Indian Society, Social Problems (Ram Ahuja) & Social Justice.', 1, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, status = 'published', updated_at = NOW()`
  );
  await pool.query(
    `INSERT INTO ls_chapters (id, module_id, subject_id, chapter_number, title, subheading, estimated_minutes, sort_order, status)
     VALUES ('society-and-issues-m1-ch-00', 'society-and-issues-mod-01', 'society-and-issues', 0, 'Contents', 'Indian Society, Social Problems & Social Justice (GS Paper I & II) — Complete 12-Chapter Syllabus Index & Cover', 10, 0, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, subheading = EXCLUDED.subheading, status = 'published', updated_at = NOW()`
  );
  await pool.query(
    `INSERT INTO ls_study_materials (id, subject_id, module_id, chapter_id, title, description, html_content, pdf_url, sort_order, status)
     VALUES ('society-and-issues-m1-ch00-notes', 'society-and-issues', 'society-and-issues-mod-01', 'society-and-issues-m1-ch-00', 'Contents: Indian Society & Social Justice (12 Chapters)', 'Vision-style syllabus index covering Chapters 1 to 12 of Indian Society, Social Problems & Social Justice.', $1, $2, 1, 'published')
     ON CONFLICT (id) DO UPDATE SET html_content = EXCLUDED.html_content, pdf_url = EXCLUDED.pdf_url, status = 'published', updated_at = NOW()`,
    [webTocHtml, `/learning-space/society-and-issues/${pdfName}`]
  );
  await pool.query(
    `INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload)
     VALUES ('society-and-issues-m1-ch00-res-notes', 'society-and-issues-m1-ch-00', 'notes', 'free', TRUE, $1::jsonb)
     ON CONFLICT (chapter_id, resource_type) DO UPDATE SET is_available = TRUE, payload = EXCLUDED.payload, updated_at = NOW()`,
    [JSON.stringify({ pdfDataUrl: `/learning-space/society-and-issues/${pdfName}`, fileUrl: `/learning-space/society-and-issues/${pdfName}` })]
  );
  console.log('SOCIETY_12CH_CONTENTS_OK:', pdfBytes, 'bytes');
} finally {
  await pool.end();
}
