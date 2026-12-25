import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import pg from 'pg';

const EDGE_EXE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SCRATCH_DIR = 'C:/Users/ACER/.gemini/antigravity/brain/264231f4-b28f-46b3-aac8-4abf54d26c3a/scratch';
const PG_BASE_DIR = 'F:/My Projects/Notutorr Dashboard/Learning Space/Physical Geography';
const PUB_PG_DIR = 'F:/My Projects/Notutorr Dashboard/public/learning-space/physical-geography';
const LOGO_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/Notutorr%20Logo.jpg';
const COVER_ART_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/public/learning-space/physical-geography/images/phys_geo_cover_art.jpg';

fs.mkdirSync(SCRATCH_DIR, { recursive: true });
fs.mkdirSync(PG_BASE_DIR, { recursive: true });
fs.mkdirSync(PUB_PG_DIR, { recursive: true });

const chaptersToc = [
  ['1.', 'The Earth & Universe, Earth’s Crust, Plate Tectonics, Vulcanism & Earthquakes (G.C. Leong Ch. 1–3)', [
    ['1.1.', 'Origin of Earth, Geological Time Scale, Interior Layers (Crust, Mantle, Core) & Seismic Waves (P, S, L)'],
    ['1.2.', 'Continental Drift, Seafloor Spreading, Plate Boundaries, Fold/Block/Volcanic Mountains, Rocks, Volcanoes & Tsunamis'],
  ]],
  ['2.', 'Weathering, Mass Movement, Groundwater & Landforms of Running Water (G.C. Leong Ch. 4–5)', [
    ['2.1.', 'Endogenic vs. Exogenic Forces, Physical/Chemical/Biological Weathering, Mass Movements & Groundwater/Aquifers'],
    ['2.2.', 'Fluvial Erosional & Depositional Landforms (Valleys, Waterfalls, Meanders, Ox-Bow Lakes, Floodplains, Deltas) & Drainage Patterns'],
  ]],
  ['3.', 'Glacial, Arid/Desert, Limestone (Karst) & Coastal Landforms (G.C. Leong Ch. 6–8, 10)', [
    ['3.1.', 'Glacial Landforms (Cirque, U-Shaped Valley, Moraines, Drumlins) & Arid/Aeolian Landforms (Yardangs, Barchans, Loess)'],
    ['3.2.', 'Karst/Limestone Landforms (Sinkholes, Stalactites/Stalagmites) & Coastal Landforms (Sea Cliffs, Spits, Lagoons, Fjords)'],
  ]],
  ['4.', 'Ocean Bottom Relief, Temperature, Salinity & Lakes of the World (G.C. Leong Ch. 9, 12)', [
    ['4.1.', 'Continental Shelf, Slope, Abyssal Plain, Mid-Oceanic Ridges, Trenches, Seamounts & World Lakes Classification'],
    ['4.2.', 'Horizontal & Vertical Ocean Temperature (Thermocline) and Salinity Distribution Patterns'],
  ]],
  ['5.', 'Ocean Currents, Tides, Islands & Coral Reefs (G.C. Leong Ch. 11–12)', [
    ['5.1.', 'Warm & Cold Currents (Pacific, Atlantic, Indian; AMOC), Fishing Grounds, Desert Formation & Tides/Tidal Bores'],
    ['5.2.', 'Islands & Coral Reefs (Fringing, Barrier, Atoll), Ideal Growth Conditions & Coral Bleaching'],
  ]],
  ['6.', 'Marine Resources & UNCLOS Maritime Zones (GS Prelims & Mains Applied Oceanography)', [
    ['6.1.', 'Ocean Mineral & Energy Resources (Polymetallic Nodules, Polymetallic Sulphides, Gas Hydrates & Deep Ocean Mission)'],
    ['6.2.', 'UNCLOS 1982 Maritime Zones (Territorial Sea, Contiguous Zone, EEZ, Continental Shelf, High Seas) & ISA'],
  ]],
  ['7.', 'Latitudes, Longitudes, Earth’s Motions & Structure of the Atmosphere (G.C. Leong Ch. 13–14)', [
    ['7.1.', 'Latitudes, Longitudes, IST, International Date Line, Rotation, Revolution, Solstices, Equinoxes & Eclipses'],
    ['7.2.', 'Composition & Layers of Atmosphere, Insolation, Heat Budget, Albedo & Temperature Inversion'],
  ]],
  ['8.', 'Pressure Belts, Winds, Humidity, Clouds & Precipitation (G.C. Leong Ch. 13–14)', [
    ['8.1.', 'Coriolis Force, Global Pressure Belts, Tricellular Circulation, Planetary, Periodic & Local Winds (Foehn, Chinook, Loo)'],
    ['8.2.', 'Humidity, Condensation (Dew, Fog, Frost, Smog), Cloud Types, Rainfall Types & Thunderstorms/Tornadoes'],
  ]],
  ['9.', 'Jet Streams, Cyclones, ENSO/IOD & Air Masses (G.C. Leong Ch. 13–14 & NCERT Class 11)', [
    ['9.1.', 'Subtropical, Polar Front, Tropical Easterly & Somali Jet Streams, Rossby Waves & Polar Vortex'],
    ['9.2.', 'Tropical vs. Temperate Cyclones (BoB vs. Arabian Sea, Fronts), El Niño, La Niña, Modoki & Indian Ocean Dipole (IOD)'],
  ]],
  ['10.', 'The 11 World Climatic Regions: Climate, Natural Vegetation & Economy (G.C. Leong Ch. 15–25)', [
    ['10.1.', 'Tropical & Dry Climates: Equatorial (Af), Tropical Monsoon/Marine (Am), Savanna (Aw) & Hot/Mid-Latitude Deserts (BW)'],
    ['10.2.', 'Temperate & Polar Climates: Mediterranean (Cs), Steppe (BS), China, British, Siberian (Taiga), Laurentian & Arctic/Tundra'],
  ]],
  ['11.', 'World Physical Mapping: Mountains, Plateaus, Deserts, Rivers, Seas & Straits (Prelims Map Work)', [
    ['11.1.', 'Major Mountain Ranges, Plateaus, Deserts & River Basins across Asia, Europe, Africa, Americas & Oceania'],
    ['11.2.', 'Major World Lakes, Marginal Seas, Bays, Gulfs & Strategic Chokepoints (Hormuz, Malacca, Bab-el-Mandeb, Suez, Panama)'],
  ]],
  ['12.', 'Global Natural Resources & Location of World Industries (UPSC GS Paper I)', [
    ['12.1.', 'World Distribution of Key Natural Resources: Iron Ore, Coal, Petroleum, Natural Gas, Lithium, Cobalt & Rare Earths'],
    ['12.2.', 'Factors Responsible for Location of Primary, Secondary & Tertiary Industries across Global Industrial Regions'],
  ]],
];

const renderChapterRows = (list) => list.map(([num, title, subs]) => `
  <div style="margin-bottom: 2.3mm;">
    <div style="display:flex; align-items:baseline; font-size:8.6pt; font-weight:700; color:#0b1e47; margin-bottom:0.35mm;">
      <span style="min-width:7mm; color:#0f766e;">${num}</span>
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
<title>Notutorr — Physical and World Geography Contents</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { margin: 0; padding: 0; font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; background: #ffffff; }
  .page { width: 210mm; height: 297mm; position: relative; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
  .cover-top-bar { height: 7mm; background: linear-gradient(90deg, #134e4a 0%, #0f766e 68%, #0284c7 100%); }
  .cover-header { display:flex; justify-content:space-between; align-items:center; padding: 9mm 16mm 5mm 16mm; }
  .cover-logo { height: 15mm; width: auto; }
  .badge-pill { background:#f0fdfa; color:#0f766e; border:1px solid #99f6e4; font-size:8.5pt; font-weight:800; padding:1.6mm 4mm; border-radius:4px; text-transform:uppercase; letter-spacing:0.6px; }
  .badge-sub { font-size:7.6pt; color:#64748b; text-align:right; margin-top:1.5mm; font-weight:600; }
  .cover-divider { margin: 0 16mm; height: 1px; background: #cbd5e1; }
  .cover-title-block { padding: 10mm 16mm 6mm 16mm; }
  .cover-kicker { font-size:9.5pt; font-weight:800; color:#0f766e; text-transform:uppercase; letter-spacing:1.6px; margin-bottom:2mm; }
  .cover-main-title { font-family: Georgia, serif; font-size: 30pt; font-weight: 700; color: #0f172a; margin: 0 0 3mm 0; line-height: 1.12; }
  .cover-subtitle { font-size: 10.6pt; color: #334155; margin: 0 0 4.5mm 0; line-height: 1.45; }
  .cover-accent { width: 34mm; height: 1.4mm; background: #0f766e; border-radius: 2px; }
  .cover-art { flex: 1; padding: 3mm 16mm 8mm 16mm; display:flex; align-items:center; justify-content:center; }
  .cover-art img { width: 100%; max-height: 132mm; object-fit: cover; border-radius: 8px; border: 1.5px solid #cbd5e1; box-shadow: 0 4px 16px rgba(15,23,42,0.09); }
  .cover-footer { margin-top:auto; border-top:2px solid #134e4a; padding: 6mm 16mm 8mm 16mm; display:flex; justify-content:space-between; align-items:center; background:#f8fafc; }
  .toc-header { height:15mm; padding:0 12mm; border-bottom:1.5px solid #134e4a; display:flex; justify-content:space-between; align-items:center; }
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
        <div class="badge-pill">UPSC CSE &bull; GS Paper I &amp; Prelims</div>
        <div class="badge-sub">General Studies Course Material &bull; 12 Comprehensive Chapters</div>
      </div>
    </header>
    <div class="cover-divider"></div>
    <div class="cover-title-block">
      <div class="cover-kicker">UPSC Civil Services General Studies (Prelims &amp; Mains)</div>
      <h1 class="cover-main-title">Physical &amp; World Geography</h1>
      <p class="cover-subtitle">100% Aligned with G.C. Leong (Ch. 1&ndash;25), NCERT Class XI (Fundamentals of Physical Geography), Prelims World Mapping &amp; GS Paper I Natural Resources and Industries</p>
      <div class="cover-accent"></div>
    </div>
    <div class="cover-art">
      <img src="${COVER_ART_URI}" alt="Physical and World Geography Cover Illustration" />
    </div>
    <footer class="cover-footer">
      <div>
        <div style="font-weight:800; color:#134e4a; font-size:11pt;">NOTUTORR</div>
        <div style="font-size:8pt; color:#475569;">UPSC Civil Services Examination &mdash; General Studies Series</div>
      </div>
      <div style="text-align:right;">
        <div style="color:#0f766e; font-weight:700; font-size:9.5pt;">www.notutorr.com</div>
        <div style="font-size:7.6pt; color:#64748b;">Full Study Material &bull; Visual Revision &bull; Verified 2015&ndash;2026 PYQs &bull; MCQs &amp; Mains</div>
      </div>
    </footer>
  </section>

  <section class="page">
    <header class="toc-header">
      <div style="display:flex; align-items:center; gap:3mm;"><img src="${LOGO_URI}" style="height:8.5mm;" alt="Notutorr" /><span style="font-size:8pt; font-weight:700; color:#475569; text-transform:uppercase;">UPSC CSE GS Course Material</span></div>
      <div style="font-size:8.5pt; font-weight:800; color:#134e4a; text-transform:uppercase;">Physical &amp; World Geography</div>
    </header>
    <div class="toc-body">
      <div class="toc-main">
        <div style="font-family:Georgia,serif; font-size:13.5pt; font-weight:700; color:#134e4a; text-transform:uppercase;">Physical &amp; World Geography</div>
        <div style="font-size:10pt; font-weight:700; color:#0f766e; border-bottom:1.5px solid #e2e8f0; padding-bottom:1.2mm; margin-bottom:4mm;">Contents &mdash; Chapters 1 to 12 (G.C. Leong Ch. 1&ndash;25 + NCERT Class XI + World Mapping)</div>
        ${renderChapterRows(chaptersToc)}
        <div style="margin-top:auto; border:1px solid #94a3b8; background:#f8fafc; padding:3mm 4mm; font-size:7.4pt; color:#334155;">
          <strong>Copyright &copy; by Notutorr.</strong> All rights reserved. Designed exclusively for UPSC CSE General Studies Prelims &amp; Mains GS Paper I preparation (not Optional Geography).
        </div>
      </div>
      <aside class="toc-notes"><div style="font-size:8.2pt; font-weight:700; color:#134e4a; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div></aside>
    </div>
    <footer class="toc-footer">
      <div style="font-weight:700; color:#134e4a;">Notutorr &bull; Physical &amp; World Geography</div>
      <div style="color:#0f766e; font-weight:600;">www.notutorr.com</div>
      <div style="font-weight:700; color:#134e4a;">Page 2</div>
    </footer>
  </section>
</body>
</html>`;

const htmlPath = path.join(SCRATCH_DIR, 'phys_geo_ch00_contents.html');
fs.writeFileSync(htmlPath, tocHtmlPdf, 'utf-8');
const tmpPdf = path.join(os.tmpdir(), 'notutorr-physgeo-toc-' + Date.now() + '.pdf');
const prof = path.join(os.tmpdir(), 'notutorr-edge-physgeo-toc-' + Date.now());
execFileSync(EDGE_EXE, [
  '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
  `--user-data-dir=${prof}`, `--print-to-pdf=${tmpPdf}`,
  'file:///' + htmlPath.replace(/\\/g, '/').replace(/ /g, '%20'),
], { stdio: 'pipe', timeout: 60000 });

const pdfName = '00_Contents_Physical_Geography.pdf';
try { fs.copyFileSync(tmpPdf, path.join(PG_BASE_DIR, pdfName)); } catch {
  fs.copyFileSync(tmpPdf, path.join(PG_BASE_DIR, '00_Contents_Physical_Geography_Final.pdf'));
}
try { fs.copyFileSync(tmpPdf, path.join(PUB_PG_DIR, pdfName)); } catch {}
const pdfBytes = fs.statSync(tmpPdf).size;
try { fs.unlinkSync(tmpPdf); fs.rmSync(prof, { recursive: true, force: true }); } catch {}

const webTocHtml = `<h2>Physical &amp; World Geography &mdash; Complete 12-Chapter GS Syllabus &amp; Contents</h2>
<p>Focused strictly on <strong>UPSC CSE General Studies Prelims &amp; Mains GS Paper I</strong> (100% aligned with G.C. Leong Ch. 1&ndash;25, NCERT Class XI <em>Fundamentals of Physical Geography</em>, Prelims World Mapping &amp; GS-I Natural Resources and Industries &mdash; no multi-module split, no Optional-only fluff).</p>
${renderChapterRows(chaptersToc)}`;

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
try {
  await pool.query(
    `INSERT INTO ls_chapters (id, module_id, subject_id, chapter_number, title, subheading, estimated_minutes, sort_order, status)
     VALUES ('physical-geography-m1-ch-00', 'physical-geography-mod-01', 'physical-geography', 0, 'Contents', 'Physical & World Geography (GS Prelims & Mains) — Complete 12-Chapter Syllabus Index & Cover', 10, 0, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, subheading = EXCLUDED.subheading, status = 'published', updated_at = NOW()`
  );
  await pool.query(
    `INSERT INTO ls_study_materials (id, subject_id, module_id, chapter_id, title, description, html_content, pdf_url, sort_order, status)
     VALUES ('physical-geography-m1-ch00-notes', 'physical-geography', 'physical-geography-mod-01', 'physical-geography-m1-ch-00', 'Contents: Physical & World Geography (12 Chapters)', 'Vision-style syllabus index covering Chapters 1 to 12 of Physical & World Geography for GS Prelims & Mains.', $1, $2, 1, 'published')
     ON CONFLICT (id) DO UPDATE SET html_content = EXCLUDED.html_content, pdf_url = EXCLUDED.pdf_url, status = 'published', updated_at = NOW()`,
    [webTocHtml, `/learning-space/physical-geography/${pdfName}`]
  );
  await pool.query(
    `INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload)
     VALUES ('physical-geography-m1-ch00-res-notes', 'physical-geography-m1-ch-00', 'notes', 'free', TRUE, $1::jsonb)
     ON CONFLICT (chapter_id, resource_type) DO UPDATE SET is_available = TRUE, payload = EXCLUDED.payload, updated_at = NOW()`,
    [JSON.stringify({ pdfDataUrl: `/learning-space/physical-geography/${pdfName}`, fileUrl: `/learning-space/physical-geography/${pdfName}` })]
  );
  console.log('PHYS_GEO_12CH_CONTENTS_OK:', pdfBytes, 'bytes');
} finally {
  await pool.end();
}
