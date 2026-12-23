import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import pg from 'pg';
import { MOD1_DIR, PUB_MOD1_DIR, SCRATCH_DIR, LOGO_URI } from 'file:///C:/Users/ACER/.gemini/antigravity/brain/264231f4-b28f-46b3-aac8-4abf54d26c3a/scratch/ancient_pdf_engine.mjs';

const EDGE_EXE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const chapters = [
  ['1.', 'Sources of Ancient Indian History & Historiography', [
    ['1.1.', 'Archaeological Sources: Inscriptions (Epigraphy), Numismatics & Excavations'],
    ['1.2.', 'Literary Sources: Vedic, Buddhist, Jain, Secular & Foreign Accounts'],
    ['1.3.', 'Historiography: Colonial, Nationalist, Marxist & Subaltern Perspectives'],
  ]],
  ['2.', 'Pre-Historic Period: Stone Age & Chalcolithic Cultures', [
    ['2.1.', 'Palaeolithic Age (Lower, Middle, Upper) & Mesolithic Microlithic Transition'],
    ['2.2.', 'Neolithic Revolution (Mehrgarh, Burzahom, Chirand) & Rock Art (Bhimbetka)'],
    ['2.3.', 'Chalcolithic Cultures (Ahar, Malwa, Jorwe) & Megalithic South India'],
  ]],
  ['3.', 'Indus Valley Civilization (Harappan Culture, c. 2600â€“1900 BCE)', [
    ['3.1.', 'Origin, Chronology, Geographical Extent & Major Harappan Sites'],
    ['3.2.', 'Town Planning, Drainage, Water Management (Dholavira) & Craft Economy'],
    ['3.3.', 'Society, Seals, Script, Religion, Trade & Theories of Decline'],
  ]],
  ['4.', 'The Vedic Age: Early & Later Vedic Period (c. 1500â€“600 BCE)', [
    ['4.1.', 'Aryan Migration Debate, Vedic Literature (Samhitas, Brahmanas, Upanishads)'],
    ['4.2.', 'Rigvedic Polity (Sabha/Samiti), Pastoral Economy & Society'],
    ['4.3.', 'Later Vedic Iron Transition, Territorial Kingdoms, Varna & Ashrama'],
  ]],
  ['5.', 'Mahajanapadas, Rise of Magadha & Foreign Invasions (600â€“321 BCE)', [
    ['5.1.', 'Second Urbanization, 16 Mahajanapadas & Gana-Sanghas (Republics)'],
    ['5.2.', 'Rise of Magadha: Haryanka, Shishunaga & Nanda Dynasties'],
    ['5.3.', 'Persian (Achaemenid) & Macedonian (Alexander) Invasions and Impact'],
  ]],
  ['6.', 'Religious Movements: Buddhism, Jainism & Heterodox Sects', [
    ['6.1.', 'Socio-Economic Causes of 6th-Century BCE Shramana Awakening'],
    ['6.2.', 'Buddhism: Life of Buddha, Philosophy, Councils, Hinayana/Mahayana & Decline'],
    ['6.3.', 'Jainism: Tirthankaras, Mahavira, Anekantavada, Councils & Ajivikas/Charvaka'],
  ]],
  ['7.', 'The Mauryan Empire (321â€“185 BCE)', [
    ['7.1.', 'Chandragupta Maurya, Kautilyaâ€™s Arthashastra & Megasthenesâ€™ Indica'],
    ['7.2.', 'Ashoka the Great: Kalinga War, Edicts, Dhamma Policy & Cultural Legacy'],
    ['7.3.', 'Mauryan Administration, Economy, Art (Pillars, Stupas, Caves) & Decline'],
  ]],
  ['8.', 'Post-Mauryan Period (200 BCEâ€“300 CE)', [
    ['8.1.', 'Indigenous Dynasties: Shungas, Kanvas, Chedis (Kharavela) & Satavahanas'],
    ['8.2.', 'Central Asian Contacts: Indo-Greeks, Shakas, Parthians & Kushanas (Kanishka)'],
    ['8.3.', 'Indo-Roman Trade, Guilds (Shrenis), Gandhara/Mathura/Amaravati Art Schools'],
  ]],
  ['9.', 'The Sangam Age & Early South Indian Kingdoms (300 BCEâ€“300 CE)', [
    ['9.1.', 'Three Sangams, Sangam Literature (Ettuthokai, Pattupattu, Epics) & Tinai'],
    ['9.2.', 'Cheras, Cholas & Pandyas: Polity, Warfare (Vattakirutal) & Administration'],
    ['9.3.', 'Maritime Trade, Ports (Muziris, Poompuhar, Korkai), Economy & Society'],
  ]],
  ['10.', 'The Gupta Empire: The "Classical Age" (c. 319â€“550 CE)', [
    ['10.1.', 'Political Consolidation: Chandragupta I, Samudragupta, Chandragupta II & Skandagupta'],
    ['10.2.', 'Gupta Administration, Land Grants (Agrahara), Vishti & Economic Trends'],
    ['10.3.', 'Literature (Kalidasa), Science (Aryabhata), Art (Ajanta/Deogarh) & Golden Age Debate'],
  ]],
  ['11.', 'Post-Gupta Period & Harshavardhana (c. 550â€“650 CE)', [
    ['11.1.', 'Regional Polities After Guptas: Pushyabhutis, Maukharis, Maitrakas & Vakatakas'],
    ['11.2.', 'Harshavardhana: Conquests, Kannauj Assembly, Administration & Hiuen Tsang'],
    ['11.3.', 'Nalanda Mahavihara, Feudalization Debate, Hundis & Legal Schools (Mitakshara/Dayabhaga)'],
  ]],
  ['12.', 'Early Medieval Deccan & South India: Chalukyas, Pallavas & Cultural Synthesis (550â€“750 CE)', [
    ['12.1.', 'Chalukyas of Badami (Pulakeshin II) & Pallavas of Kanchipuram (Narasimhavarman I)'],
    ['12.2.', 'Temple Architecture Revolution: Nagara, Dravida (Mahabalipuram) & Vesara (Pattadakal)'],
    ['12.3.', 'Bhakti Roots (Alvars & Nayanars), Ghatikas, Agrarian Expansion & Transition to Medieval Era'],
  ]],
];

const tocRows = (slice) => slice.map(([num, title, subs]) => `
  <div style="margin-bottom: 3.2mm;">
    <div style="display:flex; align-items:baseline; font-size:9.3pt; font-weight:700; color:#0b1e47; margin-bottom:0.7mm;">
      <span style="min-width:7mm; color:#0047b3;">${num}</span>
      <span>${title}</span>
    </div>
    ${subs.map(([sn, st]) => `
      <div style="display:flex; align-items:baseline; font-size:8.4pt; color:#1e293b; padding-left:5.5mm; margin-bottom:0.4mm;">
        <span style="min-width:8.5mm; color:#475569; font-weight:600;">${sn}</span>
        <span>${st}</span>
      </div>
    `).join('')}
  </div>
`).join('');

const tocHtmlPdf = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Notutorr â€” Ancient Indian History Contents</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { margin: 0; padding: 0; font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; background: #ffffff; }
  .page { width: 210mm; height: 297mm; position: relative; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
  .cover-top-bar { height: 7mm; background: linear-gradient(90deg, #0b1e47 0%, #0047b3 72%, #ea580c 100%); }
  .cover-header { display:flex; justify-content:space-between; align-items:center; padding: 10mm 16mm 6mm 16mm; }
  .cover-logo { height: 15mm; width: auto; }
  .badge-pill { background:#eff6ff; color:#0047b3; border:1px solid #bfdbfe; font-size:8.5pt; font-weight:800; padding:1.6mm 4mm; border-radius:4px; text-transform:uppercase; letter-spacing:0.6px; }
  .badge-sub { font-size:7.6pt; color:#64748b; text-align:right; margin-top:1.5mm; font-weight:600; }
  .cover-divider { margin: 0 16mm; height: 1px; background: #cbd5e1; }
  .cover-title-block { padding: 14mm 16mm 8mm 16mm; }
  .cover-kicker { font-size:9.5pt; font-weight:800; color:#ea580c; text-transform:uppercase; letter-spacing:1.6px; margin-bottom:2.5mm; }
  .cover-main-title { font-family: Georgia, serif; font-size: 32pt; font-weight: 700; color: #0b1e47; margin: 0 0 3mm 0; line-height: 1.12; }
  .cover-subtitle { font-size: 11.5pt; color: #334155; margin: 0 0 5mm 0; line-height: 1.45; }
  .cover-accent { width: 32mm; height: 1.4mm; background: #0047b3; border-radius: 2px; }
  .cover-art { flex: 1; padding: 4mm 16mm 10mm 16mm; display:flex; align-items:center; justify-content:center; }
  .cover-svg-frame { width:100%; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 10mm; background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 50%, #fff7ed 100%); text-align:center; }
  .cover-footer { margin-top:auto; border-top:2px solid #0b1e47; padding: 6mm 16mm 8mm 16mm; display:flex; justify-content:space-between; align-items:center; background:#f8fafc; }
  .toc-header { height:18mm; padding:0 12mm; border-bottom:1.5px solid #0b1e47; display:flex; justify-content:space-between; align-items:center; }
  .toc-body { display:flex; flex:1; }
  .toc-main { width:85%; padding:6mm 6mm 4mm 12mm; display:flex; flex-direction:column; }
  .toc-notes { width:15%; border-left:1px solid #94a3b8; padding:6mm 4mm; }
  .toc-footer { height:12mm; padding:0 12mm; border-top:1px solid #cbd5e1; display:flex; justify-content:space-between; align-items:center; font-size:7.8pt; color:#475569; }
</style>
</head>
<body>
  <section class="page">
    <div class="cover-top-bar"></div>
    <header class="cover-header">
      <img class="cover-logo" src="${LOGO_URI}" alt="Notutorr" />
      <div><div class="badge-pill">UPSC CSE &bull; GS Paper I</div><div class="badge-sub">Module 01 &bull; Prelims &amp; Mains Integrated</div></div>
    </header>
    <div class="cover-divider"></div>
    <div class="cover-title-block">
      <div class="cover-kicker">Comprehensive Course Material</div>
      <h1 class="cover-main-title">Ancient Indian History</h1>
      <p class="cover-subtitle">From Pre-Historic Stone Ages &amp; Indus Valley Civilization to the Gupta Classical Age &amp; Early Medieval South India (Prehistory &ndash; 750 CE)</p>
      <div class="cover-accent"></div>
    </div>
    <div class="cover-art">
      <div class="cover-svg-frame">
        <svg viewBox="0 0 600 220" width="100%" xmlns="http://www.w3.org/2000/svg">
          <rect x="20" y="20" width="170" height="180" rx="8" fill="#ffffff" stroke="#0b1e47" stroke-width="1.5"/>
          <text x="105" y="55" text-anchor="middle" fill="#ea580c" font-size="11" font-weight="800">2600&ndash;600 BCE</text>
          <text x="105" y="85" text-anchor="middle" fill="#0b1e47" font-size="14" font-weight="800" font-family="Georgia">HARAPPA &amp;</text>
          <text x="105" y="105" text-anchor="middle" fill="#0b1e47" font-size="14" font-weight="800" font-family="Georgia">VEDIC ROOTS</text>
          <text x="105" y="138" text-anchor="middle" fill="#475569" font-size="10">Urban Town Planning</text>
          <text x="105" y="155" text-anchor="middle" fill="#475569" font-size="10">Rigveda &amp; Upanishads</text>
          <text x="105" y="172" text-anchor="middle" fill="#475569" font-size="10">16 Mahajanapadas</text>

          <rect x="215" y="20" width="170" height="180" rx="8" fill="#0b1e47"/>
          <text x="300" y="55" text-anchor="middle" fill="#facc15" font-size="11" font-weight="800">600 BCE&ndash;300 CE</text>
          <text x="300" y="85" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="800" font-family="Georgia">SHRAMANA &amp;</text>
          <text x="300" y="105" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="800" font-family="Georgia">MAURYAN ERA</text>
          <text x="300" y="138" text-anchor="middle" fill="#cbd5e1" font-size="10">Buddhism &amp; Jainism</text>
          <text x="300" y="155" text-anchor="middle" fill="#cbd5e1" font-size="10">Ashoka's Dhamma</text>
          <text x="300" y="172" text-anchor="middle" fill="#cbd5e1" font-size="10">Kushanas &amp; Sangam Age</text>

          <rect x="410" y="20" width="170" height="180" rx="8" fill="#ffffff" stroke="#0047b3" stroke-width="1.5"/>
          <text x="495" y="55" text-anchor="middle" fill="#0047b3" font-size="11" font-weight="800">319&ndash;750 CE</text>
          <text x="495" y="85" text-anchor="middle" fill="#0b1e47" font-size="14" font-weight="800" font-family="Georgia">CLASSICAL</text>
          <text x="495" y="105" text-anchor="middle" fill="#0b1e47" font-size="14" font-weight="800" font-family="Georgia">SYNTHESIS</text>
          <text x="495" y="138" text-anchor="middle" fill="#475569" font-size="10">Gupta Golden Age</text>
          <text x="495" y="155" text-anchor="middle" fill="#475569" font-size="10">Harsha &amp; Nalanda</text>
          <text x="495" y="172" text-anchor="middle" fill="#475569" font-size="10">Chalukyas &amp; Pallavas</text>
        </svg>
      </div>
    </div>
    <footer class="cover-footer">
      <div><div style="font-weight:800; color:#0b1e47; font-size:11pt;">NOTUTORR</div><div style="font-size:8pt; color:#475569;">UPSC Civil Services Examination &mdash; Course Material Series</div></div>
      <div style="text-align:right;"><div style="color:#0047b3; font-weight:700; font-size:9.5pt;">www.notutorr.com</div><div style="font-size:7.6pt; color:#64748b;">12 Full Chapters &bull; Visual Revision &bull; 2015&ndash;2026 PYQs &bull; MCQs &amp; Mains</div></div>
    </footer>
  </section>

  <section class="page">
    <header class="toc-header">
      <div style="display:flex; align-items:center; gap:3mm;"><img src="${LOGO_URI}" style="height:8.5mm;" alt="Notutorr" /><span style="font-size:8pt; font-weight:700; color:#475569; text-transform:uppercase;">UPSC CSE Course Material</span></div>
      <div style="font-size:8.5pt; font-weight:800; color:#0b1e47; text-transform:uppercase;">Ancient Indian History</div>
    </header>
    <div class="toc-body">
      <div class="toc-main">
        <div style="font-family:Georgia,serif; font-size:14pt; font-weight:700; color:#0b1e47; text-transform:uppercase;">Ancient Indian History</div>
        <div style="font-size:11pt; font-weight:700; color:#0047b3; border-bottom:1.5px solid #e2e8f0; padding-bottom:2mm; margin-bottom:4mm;">Contents &mdash; Module 01 (Chapters 1 to 12)</div>
        ${tocRows(chapters)}
        <div style="margin-top:auto; border:1px solid #94a3b8; background:#f8fafc; padding:3mm 4mm; font-size:7.4pt; color:#334155;">
          <strong>Copyright &copy; by Notutorr.</strong> All rights reserved. Designed exclusively for UPSC CSE Prelims &amp; Mains GS Paper I preparation.
        </div>
      </div>
      <aside class="toc-notes"><div style="font-size:8.5pt; font-weight:700; color:#0b1e47; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div></aside>
    </div>
    <footer class="toc-footer">
      <div style="font-weight:700; color:#0b1e47;">Notutorr &bull; Ancient Indian History</div>
      <div style="color:#0047b3; font-weight:600;">www.notutorr.com</div>
      <div style="font-weight:700; color:#0b1e47;">Page 2</div>
    </footer>
  </section>
</body>
</html>`;

const htmlPath = path.join(SCRATCH_DIR, 'anc_ch00_contents.html');
fs.writeFileSync(htmlPath, tocHtmlPdf, 'utf-8');
const tmpPdf = path.join(os.tmpdir(), 'notutorr-anc-toc-' + Date.now() + '.pdf');
const prof = path.join(os.tmpdir(), 'notutorr-edge-anc-toc-' + Date.now());
execFileSync(EDGE_EXE, [
  '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
  `--user-data-dir=${prof}`, `--print-to-pdf=${tmpPdf}`,
  'file:///' + htmlPath.replace(/\\/g, '/').replace(/ /g, '%20'),
], { stdio: 'pipe', timeout: 60000 });

const pdfName = '00_Contents_Ancient_Indian_History.pdf';
fs.copyFileSync(tmpPdf, path.join(MOD1_DIR, pdfName));
fs.copyFileSync(tmpPdf, path.join(PUB_MOD1_DIR, pdfName));
const pdfBytes = fs.statSync(tmpPdf).size;
try { fs.unlinkSync(tmpPdf); fs.rmSync(prof, { recursive: true, force: true }); } catch {}

const webTocHtml = `<h2>Ancient Indian History &mdash; Module 01 Syllabus &amp; Contents</h2>
<p>Complete 12-chapter UPSC CSE Prelims &amp; Mains GS Paper I curriculum aligned with Old &amp; New NCERTs, R.S. Sharma, and Romila Thapar â€” each chapter carrying Full Explanatory Study Material, Visual Quick Revision Notes, Verified 2015â€“2026 UPSC PYQs, 10 UPSC-Pattern Prelims MCQs, and 3 Mains Model Answers.</p>
${tocRows(chapters)}`;

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
try {
  await pool.query(
    `INSERT INTO ls_chapters (id, module_id, subject_id, chapter_number, title, subheading, estimated_minutes, sort_order, status)
     VALUES ('ih-mod1-ch-00', 'indian-history-mod-01', 'indian-history', 0, 'Contents', 'Ancient Indian History â€” Complete 12-Chapter Syllabus Index & Cover', 10, 1, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, subheading = EXCLUDED.subheading, status = 'published', updated_at = NOW()`
  );
  await pool.query(
    `INSERT INTO ls_study_materials (id, subject_id, module_id, chapter_id, title, description, html_content, pdf_url, sort_order, status)
     VALUES ('ih-mod1-ch00-notes', 'indian-history', 'indian-history-mod-01', 'ih-mod1-ch-00', 'Contents: Ancient Indian History (Module 01)', 'Vision-style syllabus index covering Chapters 01 to 12 of Ancient Indian History.', $1, $2, 1, 'published')
     ON CONFLICT (id) DO UPDATE SET html_content = EXCLUDED.html_content, pdf_url = EXCLUDED.pdf_url, status = 'published', updated_at = NOW()`,
    [webTocHtml, `/learning-space/ancient-history/${pdfName}`]
  );
  await pool.query(
    `INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload)
     VALUES ('ih-mod1-ch00-res-notes', 'ih-mod1-ch-00', 'notes', 'free', TRUE, $1::jsonb)
     ON CONFLICT (chapter_id, resource_type) DO UPDATE SET is_available = TRUE, payload = EXCLUDED.payload, updated_at = NOW()`,
    [JSON.stringify({ pdfDataUrl: `/learning-space/ancient-history/${pdfName}`, fileUrl: `/learning-space/ancient-history/${pdfName}` })]
  );
  console.log('ANC_CH00_CONTENTS_OK:', pdfBytes, 'bytes');
} finally {
  await pool.end();
}

