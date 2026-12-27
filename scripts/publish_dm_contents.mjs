import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import pg from 'pg';

const EDGE_EXE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SCRATCH_DIR = 'C:/Users/ACER/.gemini/antigravity/brain/264231f4-b28f-46b3-aac8-4abf54d26c3a/scratch';
const DM_BASE_DIR = 'F:/My Projects/Notutorr Dashboard/Learning Space/Disaster Management';
const PUB_DM_DIR = 'F:/My Projects/Notutorr Dashboard/public/learning-space/disaster-management';
const LOGO_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/Notutorr%20Logo.jpg';
const COVER_ART_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/public/learning-space/disaster-management/images/dm_cover_art.jpg';

fs.mkdirSync(SCRATCH_DIR, { recursive: true });
fs.mkdirSync(DM_BASE_DIR, { recursive: true });
fs.mkdirSync(PUB_DM_DIR, { recursive: true });

const chaptersToc = [
  ['1.', 'Foundations of Disaster Management, Hazard Classification & India’s Vulnerability Profile', [
    ['1.1.', 'Hazard, Vulnerability, Exposure, Capacity & Risk Equation; Natural vs. Anthropogenic & Rapid vs. Slow-Onset Disasters'],
    ['1.2.', 'Disaster Management Cycle (Pre-Disaster, Response, Build Back Better), Climate–Disaster Nexus & India’s Multi-Hazard Vulnerability Atlas'],
  ]],
  ['2.', 'Institutional, Legal & Policy Framework in India (DM Act 2005–2025, NPDM, NDMP & NDRF)', [
    ['2.1.', 'Disaster Management Act 2005 & 2025 Amendment (NDMA, NEC, SDMA, DDMA, Urban DMAs, NIDM), NDRF/SDRF & Role of Armed Forces/NGOs'],
    ['2.2.', 'NPDM 2009, NDMP 2016/2019, 2nd ARC (Crisis Management), 15th Finance Commission Funding (NDMF/SDMF) & Disaster Insurance'],
  ]],
  ['3.', 'Geological Disasters: Earthquakes, Tsunamis & Landslides (Including Land Subsidence)', [
    ['3.1.', 'Earthquakes (Seismic Zones II–V, BIS Codes, Retrofitting, NDMA Guidelines) & Tsunamis (2004, INCOIS ITEWC, Mangrove Bio-Shields)'],
    ['3.2.', 'Landslides & Land Subsidence (Himalayan vs. Western Ghats — Wayanad 2024, Joshimath, GSI National Landslide Susceptibility Mapping)'],
  ]],
  ['4.', 'Hydro-Meteorological Disasters — I: Riverine Floods, Urban Floods, Cloudbursts & GLOFs', [
    ['4.1.', 'Riverine Floods (Ganga/Brahmaputra Basins, Structural vs. Non-Structural Mitigation, CWC) & Urban Flooding (Sponge Cities, Wetlands, Drains)'],
    ['4.2.', 'Cloudbursts & Glacial Lake Outburst Floods — GLOFs (Kedarnath 2013, Sikkim South Lhonak 2023 & NDMA National GLOF Programme)'],
  ]],
  ['5.', 'Hydro-Meteorological Disasters — II: Cyclones, Droughts, Heatwaves, Cold Waves & Forest Fires', [
    ['5.1.', 'Tropical Cyclones (Bay of Bengal vs. Arabian Sea, IMD Colour Alerts, NCRMP, Odisha Model) & Droughts (Drought Manual 2016)'],
    ['5.2.', 'Heatwaves & Urban Heat Islands (Ahmedabad Heat Action Plan), Cold Waves, Lightning Strikes & Forest Fires (FSI Alerts)'],
  ]],
  ['6.', 'Anthropogenic & CBRN Disasters: Chemical, Industrial, Nuclear & Radiological Emergencies', [
    ['6.1.', 'Chemical & Industrial Disasters (Bhopal 1984, Vizag LG Polymers 2020, MAH Units, MSIHC Rules, Public Liability Insurance Act)'],
    ['6.2.', 'Nuclear & Radiological Disasters (Chernobyl, Fukushima, Mayapuri 2010, AERB/DAE Emergency Response & NDMA CBRN Guidelines)'],
  ]],
  ['7.', 'Biological Disasters, Epidemics, Pandemics & Crowd Disaster Management', [
    ['7.1.', 'Biological Disasters & Health DM (COVID-19, Nipah, Zoonotics, Bio-Terrorism, Epidemic Diseases Act, IDSP, One Health & NDMA Guidelines)'],
    ['7.2.', 'Crowd Disaster Management (Anatomy of Stampedes, FIST Model, NDMA Crowd Guidelines & Kumbh Mela AI/CCTV Best Practices)'],
  ]],
  ['8.', 'Science, Technology, Early Warning Systems & Community-Based Disaster Risk Reduction (CBDRR)', [
    ['8.1.', 'Early Warning Systems (IMD, INCOIS, CWC, GSI, SACHET/CAP, Cell Broadcast, NavIC/GIS/Drones/AI) & Mainstreaming DRR'],
    ['8.2.', 'Community-Based DRR (Aapda Mitra, Civil Defence, PRIs/ULBs, NGOs, SHGs, School Safety & Climate Change Adaptation)'],
  ]],
  ['9.', 'Global Frameworks, International Cooperation & Disaster Diplomacy', [
    ['9.1.', 'Yokohama (1994) → Hyogo (2005–15) → Sendai Framework (2015–2030: 4 Priorities, 7 Targets) & PM’s 10-Point Agenda on DRR'],
    ['9.2.', 'CDRI & IRIS, UNDRR, G20 DRR Working Group, Global Best Practices (Japan/Netherlands/Bangladesh) & India’s HADR Diplomacy (Op Dost/Maitri)'],
  ]],
  ['10.', 'Post-Disaster Relief, Rehabilitation, Social Dimensions & UPSC Mains Case Studies', [
    ['10.1.', 'Build Back Better (BBB), Post-Disaster Needs Assessment (PDNA), Social Aspects (Gender, Elderly, Children, PwDs) & Psychosocial Care'],
    ['10.2.', 'High-Scoring UPSC Mains Case Studies (Odisha Cyclone Fani, Amphan, Kerala Floods 2018, Bhuj, Sikkim GLOF 2023 & Wayanad 2024)'],
  ]],
];

const renderChapterRows = (list) => list.map(([num, title, subs]) => `
  <div style="margin-bottom: 2.5mm;">
    <div style="display:flex; align-items:baseline; font-size:8.6pt; font-weight:700; color:#991b1b; margin-bottom:0.35mm;">
      <span style="min-width:7mm; color:#d97706;">${num}</span>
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
<title>Notutorr — Disaster Management Contents</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { margin: 0; padding: 0; font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; background: #ffffff; }
  .page { width: 210mm; height: 297mm; position: relative; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
  .cover-top-bar { height: 7mm; background: linear-gradient(90deg, #991b1b 0%, #dc2626 62%, #d97706 100%); }
  .cover-header { display:flex; justify-content:space-between; align-items:center; padding: 9mm 16mm 5mm 16mm; }
  .cover-logo { height: 15mm; width: auto; }
  .badge-pill { background:#fef2f2; color:#991b1b; border:1px solid #fecaca; font-size:8.5pt; font-weight:800; padding:1.6mm 4mm; border-radius:4px; text-transform:uppercase; letter-spacing:0.6px; }
  .badge-sub { font-size:7.6pt; color:#64748b; text-align:right; margin-top:1.5mm; font-weight:600; }
  .cover-divider { margin: 0 16mm; height: 1px; background: #cbd5e1; }
  .cover-title-block { padding: 10mm 16mm 6mm 16mm; }
  .cover-kicker { font-size:9.5pt; font-weight:800; color:#d97706; text-transform:uppercase; letter-spacing:1.6px; margin-bottom:2mm; }
  .cover-main-title { font-family: Georgia, serif; font-size: 31pt; font-weight: 700; color: #991b1b; margin: 0 0 3mm 0; line-height: 1.12; }
  .cover-subtitle { font-size: 10.3pt; color: #334155; margin: 0 0 4.5mm 0; line-height: 1.45; }
  .cover-accent { width: 34mm; height: 1.4mm; background: #d97706; border-radius: 2px; }
  .cover-art { flex: 1; padding: 3mm 16mm 8mm 16mm; display:flex; align-items:center; justify-content:center; }
  .cover-art img { width: 100%; max-height: 132mm; object-fit: cover; border-radius: 8px; border: 1.5px solid #cbd5e1; box-shadow: 0 4px 16px rgba(15,23,42,0.09); }
  .cover-footer { margin-top:auto; border-top:2px solid #991b1b; padding: 6mm 16mm 8mm 16mm; display:flex; justify-content:space-between; align-items:center; background:#f8fafc; }
  .toc-header { height:15mm; padding:0 12mm; border-bottom:1.5px solid #991b1b; display:flex; justify-content:space-between; align-items:center; }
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
        <div class="badge-pill">UPSC CSE &bull; GS Paper III (Mains)</div>
        <div class="badge-sub">General Studies Course Material &bull; 10 Map-Rich Chapters</div>
      </div>
    </header>
    <div class="cover-divider"></div>
    <div class="cover-title-block">
      <div class="cover-kicker">UPSC Civil Services General Studies (GS Paper III)</div>
      <h1 class="cover-main-title">Disaster Management &amp; Resilience</h1>
      <p class="cover-subtitle">100% Aligned with NDMP 2016/2019, NPDM 2009, DM Act 2005&ndash;2025, Sendai Framework (2015&ndash;2030), CDRI, Vision IAS VAM, LotusArise &amp; Legacy IAS Case Studies</p>
      <div class="cover-accent"></div>
    </div>
    <div class="cover-art">
      <img src="${COVER_ART_URI}" alt="Disaster Management Cover Illustration" />
    </div>
    <footer class="cover-footer">
      <div>
        <div style="font-weight:800; color:#991b1b; font-size:11pt;">NOTUTORR</div>
        <div style="font-size:8pt; color:#475569;">UPSC Civil Services Examination &mdash; General Studies Series</div>
      </div>
      <div style="text-align:right;">
        <div style="color:#d97706; font-weight:700; font-size:9.5pt;">www.notutorr.com</div>
        <div style="font-size:7.6pt; color:#64748b;">Full Study Material &bull; Hazard Maps &amp; Visuals &bull; Verified 2015&ndash;2026 PYQs &bull; MCQs &amp; Mains</div>
      </div>
    </footer>
  </section>

  <section class="page">
    <header class="toc-header">
      <div style="display:flex; align-items:center; gap:3mm;"><img src="${LOGO_URI}" style="height:8.5mm;" alt="Notutorr" /><span style="font-size:8pt; font-weight:700; color:#475569; text-transform:uppercase;">UPSC CSE GS Course Material</span></div>
      <div style="font-size:8.5pt; font-weight:800; color:#991b1b; text-transform:uppercase;">Disaster Management</div>
    </header>
    <div class="toc-body">
      <div class="toc-main">
        <div style="font-family:Georgia,serif; font-size:13.5pt; font-weight:700; color:#991b1b; text-transform:uppercase;">Disaster Management &amp; Risk Reduction</div>
        <div style="font-size:10pt; font-weight:700; color:#d97706; border-bottom:1.5px solid #e2e8f0; padding-bottom:1.2mm; margin-bottom:4mm;">Contents &mdash; Chapters 1 to 10 (Complete GS Paper III Syllabus)</div>
        ${renderChapterRows(chaptersToc)}
        <div style="margin-top:auto; border:1px solid #94a3b8; background:#f8fafc; padding:3mm 4mm; font-size:7.4pt; color:#334155;">
          <strong>Copyright &copy; by Notutorr.</strong> All rights reserved. Designed exclusively for UPSC CSE General Studies Paper III (Disaster Management) preparation.
        </div>
      </div>
      <aside class="toc-notes"><div style="font-size:8.2pt; font-weight:700; color:#991b1b; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div></aside>
    </div>
    <footer class="toc-footer">
      <div style="font-weight:700; color:#991b1b;">Notutorr &bull; Disaster Management</div>
      <div style="color:#d97706; font-weight:600;">www.notutorr.com</div>
      <div style="font-weight:700; color:#991b1b;">Page 2</div>
    </footer>
  </section>
</body>
</html>`;

const htmlPath = path.join(SCRATCH_DIR, 'dm_ch00_contents.html');
fs.writeFileSync(htmlPath, tocHtmlPdf, 'utf-8');
const tmpPdf = path.join(os.tmpdir(), 'notutorr-dm-toc-' + Date.now() + '.pdf');
const prof = path.join(os.tmpdir(), 'notutorr-edge-dm-toc-' + Date.now());
execFileSync(EDGE_EXE, [
  '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
  `--user-data-dir=${prof}`, `--print-to-pdf=${tmpPdf}`,
  'file:///' + htmlPath.replace(/\\/g, '/').replace(/ /g, '%20'),
], { stdio: 'pipe', timeout: 60000 });

const pdfName = '00_Contents_Disaster_Management.pdf';
try { fs.copyFileSync(tmpPdf, path.join(DM_BASE_DIR, pdfName)); } catch {
  fs.copyFileSync(tmpPdf, path.join(DM_BASE_DIR, '00_Contents_Disaster_Management_Final.pdf'));
}
try { fs.copyFileSync(tmpPdf, path.join(PUB_DM_DIR, pdfName)); } catch {}
const pdfBytes = fs.statSync(tmpPdf).size;
try { fs.unlinkSync(tmpPdf); fs.rmSync(prof, { recursive: true, force: true }); } catch {}

const webTocHtml = `<h2>Disaster Management &amp; Resilience &mdash; Complete 10-Chapter GS Paper III Syllabus</h2>
<p>100% aligned with <strong>NDMP 2016/2019</strong>, <strong>NPDM 2009</strong>, <strong>Disaster Management Act 2005&ndash;2025</strong>, <strong>Sendai Framework (2015&ndash;2030)</strong>, <strong>CDRI</strong>, <strong>Vision IAS VAM</strong>, <strong>LotusArise</strong> &amp; <strong>Legacy IAS</strong> — featuring hazard-zone maps, early warning schematics, and flagship case studies across all 10 chapters (flat layout without modules).</p>
${renderChapterRows(chaptersToc)}`;

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
try {
  await pool.query(
    `INSERT INTO ls_subjects (id, name, paper_name, paper_number, paper_code, prelims_weightage_marks, mains_weightage_marks, estimated_hours, description, sort_order, is_published, status, is_active, track, exam_scope)
     VALUES ('disaster-management', 'Disaster management', 'GS Paper 3', 'Paper 3', 'GS Paper 3', 'Mains Focus', '~15-25 Marks', 20.0, 'Complete UPSC CSE GS Paper III Disaster Management in 10 Map-Rich Chapters — Hazard Vulnerability, DM Act 2005-2025, NDMA/NDRF, Geological & Hydro-Met Hazards, CBRN, Bio/Crowd DM, EWS/CBDRR, Sendai/CDRI & Case Studies.', 11, TRUE, 'published', TRUE, 'study-material', 'UPSC_CSE')
     ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, status = 'published', is_published = TRUE, is_active = TRUE, updated_at = NOW()`
  );

  await pool.query(`DELETE FROM ls_chapters WHERE subject_id = 'disaster-management'`);
  await pool.query(`DELETE FROM ls_modules WHERE subject_id = 'disaster-management'`);

  await pool.query(
    `INSERT INTO ls_modules (id, subject_id, module_number, title, description, sort_order, status)
     VALUES ('disaster-management-mod-01', 'disaster-management', 1, 'Disaster Management — Complete GS Paper III Course (Chapters 01–10)', 'Complete 10-Chapter UPSC Disaster Management Curriculum covering Hazard Classification, DM Act 2005–2025, NDMA/NDRF, Geological/Hydro-Met/CBRN/Bio Hazards, EWS/CBDRR, Sendai/CDRI & Mains Case Studies.', 1, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, status = 'published', updated_at = NOW()`
  );

  await pool.query(
    `INSERT INTO ls_chapters (id, module_id, subject_id, chapter_number, title, subheading, estimated_minutes, sort_order, status)
     VALUES ('disaster-management-m1-ch-00', 'disaster-management-mod-01', 'disaster-management', 0, 'Contents', 'Disaster Management (GS Paper III) — Complete 10-Chapter Syllabus Index & Cover', 10, 0, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, subheading = EXCLUDED.subheading, status = 'published', updated_at = NOW()`
  );

  await pool.query(
    `INSERT INTO ls_study_materials (id, subject_id, module_id, chapter_id, title, description, html_content, pdf_url, sort_order, status)
     VALUES ('disaster-management-m1-ch00-notes', 'disaster-management', 'disaster-management-mod-01', 'disaster-management-m1-ch-00', 'Contents: Disaster Management (10 Chapters)', 'Vision-style syllabus index covering Chapters 1 to 10 of Disaster Management.', $1, $2, 1, 'published')
     ON CONFLICT (id) DO UPDATE SET html_content = EXCLUDED.html_content, pdf_url = EXCLUDED.pdf_url, status = 'published', updated_at = NOW()`,
    [webTocHtml, `/learning-space/disaster-management/${pdfName}`]
  );

  await pool.query(
    `INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload)
     VALUES ('disaster-management-m1-ch00-res-notes', 'disaster-management-m1-ch-00', 'notes', 'free', TRUE, $1::jsonb)
     ON CONFLICT (chapter_id, resource_type) DO UPDATE SET is_available = TRUE, payload = EXCLUDED.payload, updated_at = NOW()`,
    [JSON.stringify({ pdfDataUrl: `/learning-space/disaster-management/${pdfName}`, fileUrl: `/learning-space/disaster-management/${pdfName}` })]
  );

  console.log(`PUBLISHED_DM_CONTENTS_OK pdfBytes=${pdfBytes}`);
} finally {
  await pool.end();
}
