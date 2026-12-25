import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import pg from 'pg';

const EDGE_EXE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SCRATCH_DIR = 'C:/Users/ACER/.gemini/antigravity/brain/264231f4-b28f-46b3-aac8-4abf54d26c3a/scratch';
const IG_BASE_DIR = 'F:/My Projects/Notutorr Dashboard/Learning Space/Indian Geography';
const PUB_IG_DIR = 'F:/My Projects/Notutorr Dashboard/public/learning-space/indian-geography';
const LOGO_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/Notutorr%20Logo.jpg';
const COVER_ART_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/public/learning-space/indian-geography/images/indian_geo_cover_art.jpg';

fs.mkdirSync(SCRATCH_DIR, { recursive: true });
fs.mkdirSync(IG_BASE_DIR, { recursive: true });
fs.mkdirSync(PUB_IG_DIR, { recursive: true });

const chaptersToc = [
  ['1.', 'India: Location, Frontiers, Geological Structure & Rock Systems', [
    ['1.1.', 'Latitudinal/Longitudinal Extent, IST (82.5°E), Tropic of Cancer, Land & Maritime Frontiers (LAC, LoC, Sir Creek)'],
    ['1.2.', 'Geological Evolution & Rock Systems of India: Archaean, Dharwar, Cuddapah, Vindhyan, Gondwana, Deccan Traps & Tertiary'],
  ]],
  ['2.', 'Physiography of India — I: The Himalayas & Northern Plains', [
    ['2.1.', 'Trans-Himalayas, Greater/Lesser/Shiwalik Himalayas, Purvanchal Hills, Regional Divisions, Karewas, Duns & Major Passes'],
    ['2.2.', 'Indo-Gangetic-Brahmaputra Plains: Bhabar, Terai, Bhangar, Khadar & Regional Plains (Punjab, Ganga, Brahmaputra, Rajasthan)'],
  ]],
  ['3.', 'Physiography of India — II: Peninsular Plateau, Indian Desert, Coastal Plains & Islands', [
    ['3.1.', 'Central Highlands (Aravalli, Malwa, Vindhya, Satpura, Chotanagpur), Deccan Plateau, Western & Eastern Ghats & Meghalaya Plateau'],
    ['3.2.', 'Thar Desert, Western vs. Eastern Coastal Plains & Islands (Andaman-Nicobar 10° Channel, Lakshadweep 8°/9° Channels)'],
  ]],
  ['4.', 'Drainage System of India — I: The Himalayan Rivers', [
    ['4.1.', 'Drainage Patterns, Antecedent Rivers & Indus Basin (Indus, Jhelum, Chenab, Ravi, Beas, Sutlej & Indus Waters Treaty)'],
    ['4.2.', 'Ganga System (Panch Prayag, Yamuna, Ghaghara, Gandak, Kosi, Son, Damodar) & Brahmaputra System (Tsangpo, Subansiri, Teesta, Majuli)'],
  ]],
  ['5.', 'Drainage System of India — II: Peninsular Rivers, Lakes, Interlinking & Water Resources', [
    ['5.1.', 'East-Flowing (Mahanadi, Godavari, Krishna, Kaveri) vs. West-Flowing (Narmada, Tapi, Mahi, Luni, Periyar) Rivers & Lakes'],
    ['5.2.', 'Inter-State River Disputes (Cauvery, Krishna, Mahadayi), Interlinking of Rivers (Ken-Betwa), Groundwater & Irrigation'],
  ]],
  ['6.', 'Climate of India & The Indian Monsoon Mechanism', [
    ['6.1.', 'Monsoon Mechanism: ITCZ, Subtropical & Tropical Easterly Jets, Tibetan Plateau, Mascarene High, Somali Jet, ENSO, IOD & MJO'],
    ['6.2.', 'Four Seasons, Western Disturbances, Pre-Monsoon Storms, SW & NE Monsoon Branches, Köppen Zones & Monsoon Vagaries'],
  ]],
  ['7.', 'Natural Vegetation & Soils of India', [
    ['7.1.', 'Forest Types (Evergreen, Deciduous, Thorn, Montane/Shola, Mangroves — Sundarbans/Bhitarkanika), ISFR Trends & Forest Fires'],
    ['7.2.', 'ICAR 8-Fold Soil Classification (Alluvial, Black, Red, Laterite, Arid, Saline, Peaty, Mountain), Soil Erosion & Conservation'],
  ]],
  ['8.', 'Indian Agriculture, Cropping Patterns & Agro-Climatic Regions', [
    ['8.1.', 'Kharif/Rabi/Zaid Crops (Rice, Wheat, Millets, Pulses, Sugarcane, Cotton, Jute, Tea, Coffee, Spices) & 15 Agro-Climatic Regions'],
    ['8.2.', 'Green & Evergreen Revolutions, Dryland Farming, Crop Diversification, Natural Farming (ZBNF) & Micro-Irrigation (PMKSY)'],
  ]],
  ['9.', 'Mineral & Energy Resources of India', [
    ['9.1.', 'Mineral Belts (Chotanagpur, SW, NW): Iron Ore, Manganese, Bauxite, Copper, Mica, Lithium (Reasi), Rare Earths & Uranium/Thorium'],
    ['9.2.', 'Coal (Gondwana vs. Tertiary), Petroleum & Natural Gas (Bombay High, KG Basin), Nuclear, Hydro, Solar, Wind & Green Hydrogen'],
  ]],
  ['10.', 'Manufacturing Industries & Industrial Regions of India', [
    ['10.1.', 'Location & Spatial Shifts: Iron & Steel, Cotton/Jute Textiles, Sugar (North-to-South Shift), Aluminium, Fertilizers, Auto & IT/Semiconductors'],
    ['10.2.', '8 Major Industrial Regions, Industrial Corridors (DMIC, CBIC, VCIC), SEZs, PLI Scheme & Make in India'],
  ]],
  ['11.', 'Transport, Communication, Ports & Trade Infrastructure of India', [
    ['11.1.', 'Roadways (Bharatmala, Expressways, BRO Tunnels), Railways (DFCs, Chenab Bridge, MAHSR) & Pipelines (HVJ, Urja Ganga)'],
    ['11.2.', 'National Waterways (NW-1 to NW-5), 13 Major Ports + Vadhavan/Vizhinjam, Sagarmala, UDAN & PM Gati Shakti'],
  ]],
  ['12.', 'Population, Human Settlements, Urbanization & Natural Hazards of India', [
    ['12.1.', 'Census 2011 & NFHS-5 Demographics: Density, Growth Phases, Demographic Dividend, TFR, Tribes/PVTGs & Migration Streams'],
    ['12.2.', 'Rural/Urban Settlements, Smart Cities, Urban Heat Islands/Floods & Natural Hazards (Earthquakes, Landslides, GLOFs, Cyclones)'],
  ]],
];

const renderChapterRows = (list) => list.map(([num, title, subs]) => `
  <div style="margin-bottom: 2.3mm;">
    <div style="display:flex; align-items:baseline; font-size:8.6pt; font-weight:700; color:#1e3a5f; margin-bottom:0.35mm;">
      <span style="min-width:7mm; color:#c2410c;">${num}</span>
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
<title>Notutorr — Indian Geography Contents</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { margin: 0; padding: 0; font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; background: #ffffff; }
  .page { width: 210mm; height: 297mm; position: relative; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
  .cover-top-bar { height: 7mm; background: linear-gradient(90deg, #1e3a5f 0%, #0f766e 62%, #c2410c 100%); }
  .cover-header { display:flex; justify-content:space-between; align-items:center; padding: 9mm 16mm 5mm 16mm; }
  .cover-logo { height: 15mm; width: auto; }
  .badge-pill { background:#fff7ed; color:#9a3412; border:1px solid #fed7aa; font-size:8.5pt; font-weight:800; padding:1.6mm 4mm; border-radius:4px; text-transform:uppercase; letter-spacing:0.6px; }
  .badge-sub { font-size:7.6pt; color:#64748b; text-align:right; margin-top:1.5mm; font-weight:600; }
  .cover-divider { margin: 0 16mm; height: 1px; background: #cbd5e1; }
  .cover-title-block { padding: 10mm 16mm 6mm 16mm; }
  .cover-kicker { font-size:9.5pt; font-weight:800; color:#c2410c; text-transform:uppercase; letter-spacing:1.6px; margin-bottom:2mm; }
  .cover-main-title { font-family: Georgia, serif; font-size: 32pt; font-weight: 700; color: #1e3a5f; margin: 0 0 3mm 0; line-height: 1.12; }
  .cover-subtitle { font-size: 10.4pt; color: #334155; margin: 0 0 4.5mm 0; line-height: 1.45; }
  .cover-accent { width: 34mm; height: 1.4mm; background: #c2410c; border-radius: 2px; }
  .cover-art { flex: 1; padding: 3mm 16mm 8mm 16mm; display:flex; align-items:center; justify-content:center; }
  .cover-art img { width: 100%; max-height: 132mm; object-fit: cover; border-radius: 8px; border: 1.5px solid #cbd5e1; box-shadow: 0 4px 16px rgba(15,23,42,0.09); }
  .cover-footer { margin-top:auto; border-top:2px solid #1e3a5f; padding: 6mm 16mm 8mm 16mm; display:flex; justify-content:space-between; align-items:center; background:#f8fafc; }
  .toc-header { height:15mm; padding:0 12mm; border-bottom:1.5px solid #1e3a5f; display:flex; justify-content:space-between; align-items:center; }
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
        <div class="badge-pill">UPSC CSE &bull; GS Paper I, III &amp; Prelims</div>
        <div class="badge-sub">General Studies Course Material &bull; 12 Comprehensive Chapters</div>
      </div>
    </header>
    <div class="cover-divider"></div>
    <div class="cover-title-block">
      <div class="cover-kicker">UPSC Civil Services General Studies (Prelims &amp; Mains)</div>
      <h1 class="cover-main-title">Indian Geography</h1>
      <p class="cover-subtitle">100% Aligned with NCERT Class XI (<em>India: Physical Environment</em>), NCERT Class XII (<em>India: People and Economy</em>), Prelims India Map Work, Indian Monsoon, Resources, Agriculture &amp; Infrastructure</p>
      <div class="cover-accent"></div>
    </div>
    <div class="cover-art">
      <img src="${COVER_ART_URI}" alt="Indian Geography Cover Illustration" />
    </div>
    <footer class="cover-footer">
      <div>
        <div style="font-weight:800; color:#1e3a5f; font-size:11pt;">NOTUTORR</div>
        <div style="font-size:8pt; color:#475569;">UPSC Civil Services Examination &mdash; General Studies Series</div>
      </div>
      <div style="text-align:right;">
        <div style="color:#c2410c; font-weight:700; font-size:9.5pt;">www.notutorr.com</div>
        <div style="font-size:7.6pt; color:#64748b;">Full Study Material &bull; NCERT Maps &amp; Visuals &bull; Verified 2015&ndash;2026 PYQs &bull; MCQs &amp; Mains</div>
      </div>
    </footer>
  </section>

  <section class="page">
    <header class="toc-header">
      <div style="display:flex; align-items:center; gap:3mm;"><img src="${LOGO_URI}" style="height:8.5mm;" alt="Notutorr" /><span style="font-size:8pt; font-weight:700; color:#475569; text-transform:uppercase;">UPSC CSE GS Course Material</span></div>
      <div style="font-size:8.5pt; font-weight:800; color:#1e3a5f; text-transform:uppercase;">Indian Geography</div>
    </header>
    <div class="toc-body">
      <div class="toc-main">
        <div style="font-family:Georgia,serif; font-size:13.5pt; font-weight:700; color:#1e3a5f; text-transform:uppercase;">Indian Geography</div>
        <div style="font-size:10pt; font-weight:700; color:#c2410c; border-bottom:1.5px solid #e2e8f0; padding-bottom:1.2mm; margin-bottom:4mm;">Contents &mdash; Chapters 1 to 12 (NCERT Class XI &amp; XII + Prelims Map Work + GS-I &amp; GS-III)</div>
        ${renderChapterRows(chaptersToc)}
        <div style="margin-top:auto; border:1px solid #94a3b8; background:#f8fafc; padding:3mm 4mm; font-size:7.4pt; color:#334155;">
          <strong>Copyright &copy; by Notutorr.</strong> All rights reserved. Designed exclusively for UPSC CSE General Studies Prelims &amp; Mains GS Paper I &amp; III preparation.
        </div>
      </div>
      <aside class="toc-notes"><div style="font-size:8.2pt; font-weight:700; color:#1e3a5f; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div></aside>
    </div>
    <footer class="toc-footer">
      <div style="font-weight:700; color:#1e3a5f;">Notutorr &bull; Indian Geography</div>
      <div style="color:#c2410c; font-weight:600;">www.notutorr.com</div>
      <div style="font-weight:700; color:#1e3a5f;">Page 2</div>
    </footer>
  </section>
</body>
</html>`;

const htmlPath = path.join(SCRATCH_DIR, 'indian_geo_ch00_contents.html');
fs.writeFileSync(htmlPath, tocHtmlPdf, 'utf-8');
const tmpPdf = path.join(os.tmpdir(), 'notutorr-indgeo-toc-' + Date.now() + '.pdf');
const prof = path.join(os.tmpdir(), 'notutorr-edge-indgeo-toc-' + Date.now());
execFileSync(EDGE_EXE, [
  '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
  `--user-data-dir=${prof}`, `--print-to-pdf=${tmpPdf}`,
  'file:///' + htmlPath.replace(/\\/g, '/').replace(/ /g, '%20'),
], { stdio: 'pipe', timeout: 60000 });

const pdfName = '00_Contents_Indian_Geography.pdf';
try { fs.copyFileSync(tmpPdf, path.join(IG_BASE_DIR, pdfName)); } catch {
  fs.copyFileSync(tmpPdf, path.join(IG_BASE_DIR, '00_Contents_Indian_Geography_Final.pdf'));
}
try { fs.copyFileSync(tmpPdf, path.join(PUB_IG_DIR, pdfName)); } catch {}
const pdfBytes = fs.statSync(tmpPdf).size;
try { fs.unlinkSync(tmpPdf); fs.rmSync(prof, { recursive: true, force: true }); } catch {}

const webTocHtml = `<h2>Indian Geography &mdash; Complete 12-Chapter GS Syllabus &amp; Contents</h2>
<p>Focused strictly on <strong>UPSC CSE General Studies Prelims &amp; Mains GS Paper I &amp; III</strong> (100% aligned with NCERT Class XI <em>India: Physical Environment</em>, NCERT Class XII <em>India: People and Economy</em>, Prelims India Map Work, Indian Monsoon, Resources, Agriculture, Industries &amp; Infrastructure &mdash; flat 12-chapter layout without modules).</p>
${renderChapterRows(chaptersToc)}`;

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
try {
  await pool.query(
    `INSERT INTO ls_subjects (id, name, paper_name, paper_number, paper_code, prelims_weightage_marks, mains_weightage_marks, estimated_hours, description, sort_order, is_published, status, is_active, track, exam_scope)
     VALUES ('indian-geography', 'Indian Geography', 'GS Paper 1', 'Paper 1', 'GS Paper 1', '~35-45 Marks', '~35-45 Marks', 42.0, 'Complete GS Prelims & Mains Indian Geography in 12 Chapters (100% NCERT Class XI & XII + Physiography, Drainage, Monsoon, Vegetation, Soils, Agriculture, Minerals, Industries, Transport & Population).', 1, TRUE, 'published', TRUE, 'study-material', 'UPSC_CSE')
     ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, status = 'published', is_published = TRUE, is_active = TRUE, updated_at = NOW()`
  );
  await pool.query(
    `INSERT INTO ls_modules (id, subject_id, module_number, title, description, sort_order, status)
     VALUES ('indian-geography-mod-01', 'indian-geography', 1, 'Indian Geography (Chapters 01–12)', 'Complete UPSC CSE General Studies Indian Geography — Physiography, Drainage, Monsoon, Vegetation, Soils, Agriculture, Minerals, Industries, Transport & Population.', 1, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, status = 'published', updated_at = NOW()`
  );
  await pool.query(
    `INSERT INTO ls_chapters (id, module_id, subject_id, chapter_number, title, subheading, estimated_minutes, sort_order, status)
     VALUES ('indian-geography-m1-ch-00', 'indian-geography-mod-01', 'indian-geography', 0, 'Contents', 'Indian Geography (GS Prelims & Mains) — Complete 12-Chapter Syllabus Index & Cover', 10, 0, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, subheading = EXCLUDED.subheading, status = 'published', updated_at = NOW()`
  );
  await pool.query(
    `INSERT INTO ls_study_materials (id, subject_id, module_id, chapter_id, title, description, html_content, pdf_url, sort_order, status)
     VALUES ('indian-geography-m1-ch00-notes', 'indian-geography', 'indian-geography-mod-01', 'indian-geography-m1-ch-00', 'Contents: Indian Geography (12 Chapters)', 'Vision-style syllabus index covering Chapters 1 to 12 of Indian Geography for GS Prelims & Mains.', $1, $2, 1, 'published')
     ON CONFLICT (id) DO UPDATE SET html_content = EXCLUDED.html_content, pdf_url = EXCLUDED.pdf_url, status = 'published', updated_at = NOW()`,
    [webTocHtml, `/learning-space/indian-geography/${pdfName}`]
  );
  await pool.query(
    `INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload)
     VALUES ('indian-geography-m1-ch00-res-notes', 'indian-geography-m1-ch-00', 'notes', 'free', TRUE, $1::jsonb)
     ON CONFLICT (chapter_id, resource_type) DO UPDATE SET is_available = TRUE, payload = EXCLUDED.payload, updated_at = NOW()`,
    [JSON.stringify({ pdfDataUrl: `/learning-space/indian-geography/${pdfName}`, fileUrl: `/learning-space/indian-geography/${pdfName}` })]
  );
  console.log('INDIAN_GEO_12CH_CONTENTS_OK:', pdfBytes, 'bytes');
} finally {
  await pool.end();
}
