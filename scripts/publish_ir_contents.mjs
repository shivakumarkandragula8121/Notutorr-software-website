import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import pg from 'pg';

const EDGE_EXE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SCRATCH_DIR = 'C:/Users/ACER/.gemini/antigravity/brain/264231f4-b28f-46b3-aac8-4abf54d26c3a/scratch';
const IR_BASE_DIR = 'F:/My Projects/Notutorr Dashboard/Learning Space/International Relations';
const PUB_IR_DIR = 'F:/My Projects/Notutorr Dashboard/public/learning-space/international-relations';
const LOGO_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/Notutorr%20Logo.jpg';
const COVER_ART_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/public/learning-space/international-relations/images/ir_cover_art.jpg';

fs.mkdirSync(SCRATCH_DIR, { recursive: true });
fs.mkdirSync(IR_BASE_DIR, { recursive: true });
fs.mkdirSync(PUB_IR_DIR, { recursive: true });

const chaptersToc = [
  ['1.', 'Evolution, Principles & Strategic Doctrines of India’s Foreign Policy', [
    ['1.1.', 'Objectives, Determinants & PM-wise Evolution (Nehru to Modi); Panchsheel, NAM to Multi-Alignment & Strategic Autonomy'],
    ['1.2.', 'Gujral Doctrine, Neighbourhood First, Act East, Look West, SAGAR, Nuclear Doctrine, Viksit Bharat 2047 & Soft/Critical Minerals Diplomacy'],
  ]],
  ['2.', 'India and Its Immediate Neighbourhood — I (Pakistan, China & Afghanistan)', [
    ['2.1.', 'India–Pakistan (Kashmir, Shimla, Indus Waters Treaty, Kartarpur, CPEC) & India–Afghanistan (Salma Dam, Taliban Recalibration)'],
    ['2.2.', 'India–China (LAC Sectors, Doklam, Galwan, BRI & Debt-Trap Diplomacy, String of Pearls, Trade Deficit, Taiwan & China+1)'],
  ]],
  ['3.', 'India and Its Immediate Neighbourhood — II (Bangladesh, Nepal, Bhutan, Sri Lanka, Maldives, Myanmar & Mauritius)', [
    ['3.1.', 'Bangladesh (LBA 2015, Teesta, BBIN, 2024 Transition), Nepal (1950 Treaty, Kalapani, Hydropower) & Bhutan (Doklam, Gelephu)'],
    ['3.2.', 'Sri Lanka (13th Amendment, Hambantota, Fishermen), Maldives (Maritime Reset), Myanmar (Kaladan, Trilateral Highway) & Mauritius'],
  ]],
  ['4.', 'India and Southeast Asia (ASEAN, Act East & East Asian Connectivity)', [
    ['4.1.', 'Look East to Act East, ASEAN Centrality, AITIGA, RCEP Opt-Out, East Asia Summit (EAS), ADMM-Plus & Mekong–Ganga Cooperation'],
    ['4.2.', 'Key Bilateral Ties (Singapore, Indonesia, Vietnam, Malaysia, Thailand), Strait of Malacca & South China Sea Geopolitics'],
  ]],
  ['5.', 'India and West Asia (Look West Policy, Gulf, Israel–Palestine & IMEC)', [
    ['5.1.', 'Look West, Energy Security, GCC & OIC; Bilateral Ties with UAE (CEPA), Saudi Arabia, Iran (Chabahar), Oman, Qatar, Bahrain & Yemen'],
    ['5.2.', 'India–Israel De-Hyphenation, Israel–Palestine & Gaza Crisis, I2U2, IMEC Corridor, Strait of Hormuz & Red Sea Chokepoints'],
  ]],
  ['6.', 'India and Central Asia, Eurasia & Regional Connectivity Corridors', [
    ['6.1.', 'Connect Central Asia Policy, India–Central Asia Summit; Bilateral Ties (Kazakhstan, Uzbekistan, Tajikistan, Kyrgyzstan, Turkmenistan)'],
    ['6.2.', 'INSTC (International North–South Transport Corridor), Ashgabat Agreement, Chabahar–INSTC Linkage, TAPI Pipeline & Great Game 2.0'],
  ]],
  ['7.', 'India and Major Global Powers — I (USA & Russia)', [
    ['7.1.', 'India–USA: 2+2 Dialogue, Foundational Defence Pacts (LEMOA, COMCASA, BECA), 123 Civil Nuclear Deal, iCET, INDUS-X & US–China Tech Race'],
    ['7.2.', 'India–Russia: 1971 Treaty to Privileged Partnership, S-400/BrahMos, Discounted Crude, Vladivostok–Chennai Corridor, Ukraine War & RIC'],
  ]],
  ['8.', 'India and Major Global Powers — II (Europe, Japan, Australia, South Korea & Canada)', [
    ['8.1.', 'India–EU (TTC, FTA, CBAM), India–France (Horizon 2047, Rafale), India–UK (FTA, Commonwealth), India–Germany & India–Italy'],
    ['8.2.', 'India–Japan (Shinkansen, Semiconductors, AAGC), India–Australia (ECTA, Critical Minerals), India–South Korea & India–Canada'],
  ]],
  ['9.', 'India, the Global South & Emerging Regions (Africa, Latin America & Pacific Islands)', [
    ['9.1.', 'India–Africa (IAFS, AU in G20, Lines of Credit, AAGC, India–Egypt & Suez Canal) & Voice of Global South / SSTC'],
    ['9.2.', 'India–Latin America & Caribbean (Mercosur, India–Brazil, IBSA, Lithium Triangle) & India–Pacific Island Nations (FIPIC)'],
  ]],
  ['10.', 'Indo-Pacific Geopolitics, Maritime Security & Regional/Global Groupings', [
    ['10.1.', 'Indo-Pacific, IOR, SAGAR, IPOI, IORA, Bay of Bengal, QUAD, AUKUS, IPEF & Multilateral Export Control Regimes (MTCR, NSG, Wassenaar, AG)'],
    ['10.2.', 'Regional & Global Groupings: SAARC/SAFTA, BIMSTEC, SASEC, SCO, BRICS+ & NDB, G20 (New Delhi), G7, NAM, OPEC & Paris Club'],
  ]],
  ['11.', 'United Nations, Bretton Woods & International Institutions', [
    ['11.1.', 'UN Principal Organs (UNGA, UNSC Reforms, G4 vs Coffee Club, ICJ vs ICC, UNHRC, Peacekeeping) & Specialized Agencies (WHO, UNESCO, ILO, FAO, WIPO)'],
    ['11.2.', 'WTO (TRIPS, Peace Clause), IMF, World Bank, ADB, AIIB, OECD, FATF, IAEA, Interpol, NATO, CSTO, ISA, GBA & Arctic Council'],
  ]],
  ['12.', 'Indian Diaspora, Global Governance & Contemporary Diplomatic Challenges', [
    ['12.1.', 'Indian Diaspora (PIO/OCI, Remittances, Soft Power, Pravasi Bharatiya Divas, Operations Ganga/Kaveri/Ajay, Global Talent Re-engagement)'],
    ['12.2.', 'Contemporary Geopolitics: De-dollarization, Trade Weaponization, AI & Cyber Governance, Climate Refugees, Ecocide & Rules-Based Order'],
  ]],
];

const renderChapterRows = (list) => list.map(([num, title, subs]) => `
  <div style="margin-bottom: 2.2mm;">
    <div style="display:flex; align-items:baseline; font-size:8.45pt; font-weight:700; color:#1e3a8a; margin-bottom:0.3mm;">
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
<title>Notutorr — International Relations Contents</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { margin: 0; padding: 0; font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; background: #ffffff; }
  .page { width: 210mm; height: 297mm; position: relative; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
  .cover-top-bar { height: 7mm; background: linear-gradient(90deg, #1e3a8a 0%, #1d4ed8 62%, #b45309 100%); }
  .cover-header { display:flex; justify-content:space-between; align-items:center; padding: 9mm 16mm 5mm 16mm; }
  .cover-logo { height: 15mm; width: auto; }
  .badge-pill { background:#eff6ff; color:#1e3a8a; border:1px solid #bfdbfe; font-size:8.5pt; font-weight:800; padding:1.6mm 4mm; border-radius:4px; text-transform:uppercase; letter-spacing:0.6px; }
  .badge-sub { font-size:7.6pt; color:#64748b; text-align:right; margin-top:1.5mm; font-weight:600; }
  .cover-divider { margin: 0 16mm; height: 1px; background: #cbd5e1; }
  .cover-title-block { padding: 10mm 16mm 6mm 16mm; }
  .cover-kicker { font-size:9.5pt; font-weight:800; color:#b45309; text-transform:uppercase; letter-spacing:1.6px; margin-bottom:2mm; }
  .cover-main-title { font-family: Georgia, serif; font-size: 31pt; font-weight: 700; color: #1e3a8a; margin: 0 0 3mm 0; line-height: 1.12; }
  .cover-subtitle { font-size: 10.3pt; color: #334155; margin: 0 0 4.5mm 0; line-height: 1.45; }
  .cover-accent { width: 34mm; height: 1.4mm; background: #b45309; border-radius: 2px; }
  .cover-art { flex: 1; padding: 3mm 16mm 8mm 16mm; display:flex; align-items:center; justify-content:center; }
  .cover-art img { width: 100%; max-height: 132mm; object-fit: cover; border-radius: 8px; border: 1.5px solid #cbd5e1; box-shadow: 0 4px 16px rgba(15,23,42,0.09); }
  .cover-footer { margin-top:auto; border-top:2px solid #1e3a8a; padding: 6mm 16mm 8mm 16mm; display:flex; justify-content:space-between; align-items:center; background:#f8fafc; }
  .toc-header { height:15mm; padding:0 12mm; border-bottom:1.5px solid #1e3a8a; display:flex; justify-content:space-between; align-items:center; }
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
        <div class="badge-pill">UPSC CSE &bull; GS Paper II &amp; Prelims</div>
        <div class="badge-sub">General Studies Course Material &bull; 12 Map-Rich Chapters</div>
      </div>
    </header>
    <div class="cover-divider"></div>
    <div class="cover-title-block">
      <div class="cover-kicker">UPSC Civil Services General Studies (GS Paper II &amp; Prelims)</div>
      <h1 class="cover-main-title">International Relations &amp; Global Institutions</h1>
      <p class="cover-subtitle">Complete Geopolitical &amp; Diplomatic Course Material with Country Maps, Organisation Visuals, Bilateral Treaties, Regional Groupings, UN Architecture &amp; 2025&ndash;2026 Contemporary Updates</p>
      <div class="cover-accent"></div>
    </div>
    <div class="cover-art">
      <img src="${COVER_ART_URI}" alt="International Relations Cover Illustration" />
    </div>
    <footer class="cover-footer">
      <div>
        <div style="font-weight:800; color:#1e3a8a; font-size:11pt;">NOTUTORR</div>
        <div style="font-size:8pt; color:#475569;">UPSC Civil Services Examination &mdash; General Studies Series</div>
      </div>
      <div style="text-align:right;">
        <div style="color:#b45309; font-weight:700; font-size:9.5pt;">www.notutorr.com</div>
        <div style="font-size:7.6pt; color:#64748b;">Full Study Material &bull; Every Country Map &amp; Org Visuals &bull; Verified 2015&ndash;2026 PYQs &bull; MCQs &amp; Mains</div>
      </div>
    </footer>
  </section>

  <section class="page">
    <header class="toc-header">
      <div style="display:flex; align-items:center; gap:3mm;"><img src="${LOGO_URI}" style="height:8.5mm;" alt="Notutorr" /><span style="font-size:8pt; font-weight:700; color:#475569; text-transform:uppercase;">UPSC CSE GS Course Material</span></div>
      <div style="font-size:8.5pt; font-weight:800; color:#1e3a8a; text-transform:uppercase;">International Relations</div>
    </header>
    <div class="toc-body">
      <div class="toc-main">
        <div style="font-family:Georgia,serif; font-size:13.5pt; font-weight:700; color:#1e3a8a; text-transform:uppercase;">International Relations &amp; Global Institutions</div>
        <div style="font-size:10pt; font-weight:700; color:#b45309; border-bottom:1.5px solid #e2e8f0; padding-bottom:1.2mm; margin-bottom:4mm;">Contents &mdash; Chapters 1 to 12 (Complete GS Paper II &amp; Prelims Syllabus)</div>
        ${renderChapterRows(chaptersToc)}
        <div style="margin-top:auto; border:1px solid #94a3b8; background:#f8fafc; padding:3mm 4mm; font-size:7.4pt; color:#334155;">
          <strong>Copyright &copy; by Notutorr.</strong> All rights reserved. Designed exclusively for UPSC CSE General Studies Paper II (International Relations) &amp; Prelims preparation.
        </div>
      </div>
      <aside class="toc-notes"><div style="font-size:8.2pt; font-weight:700; color:#1e3a8a; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div></aside>
    </div>
    <footer class="toc-footer">
      <div style="font-weight:700; color:#1e3a8a;">Notutorr &bull; International Relations</div>
      <div style="color:#b45309; font-weight:600;">www.notutorr.com</div>
      <div style="font-weight:700; color:#1e3a8a;">Page 2</div>
    </footer>
  </section>
</body>
</html>`;

const htmlPath = path.join(SCRATCH_DIR, 'ir_ch00_contents.html');
fs.writeFileSync(htmlPath, tocHtmlPdf, 'utf-8');
const tmpPdf = path.join(os.tmpdir(), 'notutorr-ir-toc-' + Date.now() + '.pdf');
const prof = path.join(os.tmpdir(), 'notutorr-edge-ir-toc-' + Date.now());
execFileSync(EDGE_EXE, [
  '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
  `--user-data-dir=${prof}`, `--print-to-pdf=${tmpPdf}`,
  'file:///' + htmlPath.replace(/\\/g, '/').replace(/ /g, '%20'),
], { stdio: 'pipe', timeout: 60000 });

const pdfName = '00_Contents_International_Relations.pdf';
try { fs.copyFileSync(tmpPdf, path.join(IR_BASE_DIR, pdfName)); } catch {
  fs.copyFileSync(tmpPdf, path.join(IR_BASE_DIR, '00_Contents_International_Relations_Final.pdf'));
}
try { fs.copyFileSync(tmpPdf, path.join(PUB_IR_DIR, pdfName)); } catch {}
const pdfBytes = fs.statSync(tmpPdf).size;
try { fs.unlinkSync(tmpPdf); fs.rmSync(prof, { recursive: true, force: true }); } catch {}

const webTocHtml = `<h2>International Relations &amp; Global Institutions &mdash; Complete 12-Chapter GS Paper II &amp; Prelims Syllabus</h2>
<p>100% aligned with UPSC CSE GS Paper II &amp; Prelims syllabus, featuring <strong>country &amp; regional maps for every nation discussed</strong>, official organisation headquarters &amp; diplomatic event visuals, bilateral treaties, regional/global groupings, UN architecture, and 2025&ndash;2026 geopolitical updates (flat 12-chapter layout without modules).</p>
${renderChapterRows(chaptersToc)}`;

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
try {
  await pool.query(
    `INSERT INTO ls_subjects (id, name, paper_name, paper_number, paper_code, prelims_weightage_marks, mains_weightage_marks, estimated_hours, description, sort_order, is_published, status, is_active, track, exam_scope)
     VALUES ('international-relations', 'International Relations', 'GS Paper 2', 'Paper 2', 'GS Paper 2', '~8-14 Marks', '~45-60 Marks', 42.0, 'Complete UPSC CSE GS Paper II & Prelims International Relations in 12 Map-Rich Chapters — India’s Foreign Policy, Neighbourhood, Extended Neighbourhood, Major Powers, Global South, Groupings, UN & Diaspora.', 8, TRUE, 'published', TRUE, 'study-material', 'UPSC_CSE')
     ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, status = 'published', is_published = TRUE, is_active = TRUE, updated_at = NOW()`
  );

  // Clean old default IR modules/chapters
  await pool.query(`DELETE FROM ls_chapters WHERE subject_id = 'international-relations'`);
  await pool.query(`DELETE FROM ls_modules WHERE subject_id = 'international-relations'`);

  await pool.query(
    `INSERT INTO ls_modules (id, subject_id, module_number, title, description, sort_order, status)
     VALUES ('international-relations-mod-01', 'international-relations', 1, 'International Relations & Global Institutions (Chapters 01–12)', 'Complete 12-Chapter Map-Rich International Relations Curriculum (Foreign Policy, Neighbourhood, Extended Neighbourhood, Major Powers, Groupings, UN & Diaspora).', 1, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, status = 'published', updated_at = NOW()`
  );

  await pool.query(
    `INSERT INTO ls_chapters (id, module_id, subject_id, chapter_number, title, subheading, estimated_minutes, sort_order, status)
     VALUES ('international-relations-m1-ch-00', 'international-relations-mod-01', 'international-relations', 0, 'Contents', 'International Relations & Global Institutions (GS Paper II & Prelims) — Complete 12-Chapter Syllabus Index & Cover', 10, 0, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, subheading = EXCLUDED.subheading, status = 'published', updated_at = NOW()`
  );

  await pool.query(
    `INSERT INTO ls_study_materials (id, subject_id, module_id, chapter_id, title, description, html_content, pdf_url, sort_order, status)
     VALUES ('international-relations-m1-ch00-notes', 'international-relations', 'international-relations-mod-01', 'international-relations-m1-ch-00', 'Contents: International Relations (12 Chapters)', 'Vision-style syllabus index covering Chapters 1 to 12 of International Relations & Global Institutions.', $1, $2, 1, 'published')
     ON CONFLICT (id) DO UPDATE SET html_content = EXCLUDED.html_content, pdf_url = EXCLUDED.pdf_url, status = 'published', updated_at = NOW()`,
    [webTocHtml, `/learning-space/international-relations/${pdfName}`]
  );

  await pool.query(
    `INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload)
     VALUES ('international-relations-m1-ch00-res-notes', 'international-relations-m1-ch-00', 'notes', 'free', TRUE, $1::jsonb)
     ON CONFLICT (chapter_id, resource_type) DO UPDATE SET is_available = TRUE, payload = EXCLUDED.payload, updated_at = NOW()`,
    [JSON.stringify({ pdfDataUrl: `/learning-space/international-relations/${pdfName}`, fileUrl: `/learning-space/international-relations/${pdfName}` })]
  );

  console.log(`PUBLISHED_IR_CONTENTS_OK pdfBytes=${pdfBytes}`);
} finally {
  await pool.end();
}
