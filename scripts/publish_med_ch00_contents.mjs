import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import pg from 'pg';
import { MOD2_DIR, PUB_MOD2_DIR, SCRATCH_DIR, LOGO_URI } from 'file:///C:/Users/ACER/.gemini/antigravity/brain/264231f4-b28f-46b3-aac8-4abf54d26c3a/scratch/medieval_pdf_engine.mjs';

const EDGE_EXE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const chapters = [
  ['1.', 'Early Medieval India: Tripartite Struggle, Rajputs & Chola Empire (c. 750–1200 CE)', [
    ['1.1.', 'The Tripartite Struggle for Kannauj: Palas, Gurjara-Pratiharas & Rashtrakutas'],
    ['1.2.', 'Rajput Polities (Chahamanas, Chandelas, Paramaras), Feudalism & Agrarian Trends'],
    ['1.3.', 'Imperial Cholas (Rajaraja I, Rajendra I): Local Self-Government, Navy & Chola Art'],
  ]],
  ['2.', 'Turkish Invasions & Establishment of the Delhi Sultanate (c. 1000–1290 CE)', [
    ['2.1.', 'Ghaznavid (Mahmud) & Ghurid (Muhammad Ghori) Invasions: Tarain & Causes of Rajput Defeat'],
    ['2.2.', 'Mamluk / Slave Dynasty: Qutb-ud-din Aibak, Iltutmish (Iqta, Chahalgani, Silver Tanka) & Razia'],
    ['2.3.', 'Balban’s Theory of Kingship (Zill-i-Ilahi), Blood & Iron Policy & Mongol Frontier Defence'],
  ]],
  ['3.', 'Expansion & Reforms of the Delhi Sultanate: Khaljis & Tughlaqs (1290–1414 CE)', [
    ['3.1.', 'Alauddin Khalji: Market Reforms (Diwan-i-Riyasat), Agrarian Measurement & Deccan Campaigns'],
    ['3.2.', 'Muhammad bin Tughlaq: Five Ambitious Experiments, Ibn Battuta & Regional Rebellions'],
    ['3.3.', 'Firoz Shah Tughlaq: Welfare Canals, Hereditary Iqtas, Jizya, Slavery & Timur’s Invasion (1398)'],
  ]],
  ['4.', 'Sayyids, Lodis & Delhi Sultanate Administration, Economy & Society (1206–1526 CE)', [
    ['4.1.', 'Sayyids (Kulah-Daran) & Lodi Afghans (Bahlul, Sikandar, Ibrahim Lodi & First Battle of Panipat)'],
    ['4.2.', 'Central & Provincial Administration: Wazir, Diwan-i-Arz, Iqta System, Shiq & Pargana'],
    ['4.3.', 'Sultanate Economy (Araghatta, Paper, Karkhanas, Banjaras), Urbanization & Composite Society'],
  ]],
  ['5.', 'Provincial Kingdoms: Vijayanagara Empire & Bahmani Sultanate (1336–1646 CE)', [
    ['5.1.', 'Vijayanagara Empire: Sangama, Saluva, Tuluva (Krishnadevaraya) & Aravidu Dynasties'],
    ['5.2.', 'Amara-Nayaka System, Agrarian Taxation, Foreign Travellers (Paes, Nuniz, Conti) & Hampi Art'],
    ['5.3.', 'Bahmani Sultanate (Mahmud Gawan) & Five Deccan Sultanates (Bijapur, Golconda, Ahmadnagar)'],
  ]],
  ['6.', 'Bhakti & Sufi Movements: Socio-Religious Synthesis in Medieval India', [
    ['6.1.', 'Philosophical Roots (Shankara, Ramanuja, Madhva, Nimbarka, Vallabha) & Virashaiva/Siddha Traditions'],
    ['6.2.', 'Nirguna (Kabir, Guru Nanak, Ravidas) & Saguna (Tulsidas, Surdas, Mirabai, Chaitanya) Bhakti'],
    ['6.3.', 'Sufi Silsilahs (Chishti, Suhrawardi, Naqshbandi, Qadiri), Khanqahs & Composite Culture'],
  ]],
  ['7.', 'Establishment of the Mughal Empire: Babur, Humayun & Sher Shah Suri (1526–1556 CE)', [
    ['7.1.', 'Babur: Panipat, Khanwa, Ghaghra, Tulughma & Artillery Tactics, Tuzuk-i-Baburi'],
    ['7.2.', 'Humayun’s Struggles with Bahadur Shah & Sher Shah, Exile in Persia & Restoration (1555)'],
    ['7.3.', 'Sher Shah Suri: Rupiya, Patta-Qabuliyat, Grand Trunk Road, Sarais & Administrative Blueprint'],
  ]],
  ['8.', 'Consolidation & Zenith: Akbar the Great (1556–1605 CE)', [
    ['8.1.', 'Second Battle of Panipat, Bairam Khan, Territorial Expansion & Rajput Policy'],
    ['8.2.', 'Mansabdari System (Zat & Sawar), Zabti/Dahsala (Todar Mal) & Suba-Sarkar-Pargana Structure'],
    ['8.3.', 'Religious Policy: Abolition of Jizya, Ibadat Khana, Mahzar, Sulh-i-Kul, Tauhid-i-Ilahi & Navaratnas'],
  ]],
  ['9.', 'Mughal Empire Under Jahangir, Shah Jahan & Aurangzeb (1605–1707 CE)', [
    ['9.1.', 'Jahangir: Chain of Justice, Nur Jahan Junta, Mewar Settlement, Sir Thomas Roe & Painting'],
    ['9.2.', 'Shah Jahan: Deccan & Balkh Campaigns, Golden Age of Architecture & War of Succession'],
    ['9.3.', 'Aurangzeb: Orthodox Turn, Re-imposition of Jizya, Deccan Ulcer (Bijapur/Golconda) & Rebellions'],
  ]],
  ['10.', 'Mughal Administration, Economy, Society & Crisis of the Empire', [
    ['10.1.', 'Mughal State Apparatus: Mir Bakshi, Diwan-i-Kul, Jagirdari vs Zamindari & Agrarian Classes'],
    ['10.2.', 'Mughal Economy: Cash Crops, Proto-Industrial Textiles, Hundis, European Companies & Silver Inflow'],
    ['10.3.', 'Historiography of Mughal Decline: Jagirdari Crisis (Satish Chandra), Agrarian Crisis (Irfan Habib)'],
  ]],
  ['11.', 'Indo-Islamic Art, Architecture, Painting, Music & Literature (1206–1707 CE)', [
    ['11.1.', 'Sultanate Architecture: Arcuate Style, Qutb Complex, Alai Darwaza, Tughlaq Batter & Lodi Double Dome'],
    ['11.2.', 'Mughal Architecture: Charbagh, Humayun’s Tomb, Fatehpur Sikri, Pietra Dura & Taj Mahal'],
    ['11.3.', 'Mughal & Regional Paintings (Hamzanama, Jahangir Albums), Hindustani Music (Tansen) & Literature'],
  ]],
  ['12.', 'Rise of the Marathas (Shivaji) & Regional Powers (Sikhs, Jats, Rajputs, Ahom)', [
    ['12.1.', 'Chhatrapati Shivaji Maharaj: Swarajya, Guerrilla Warfare, Ashtapradhan, Chauth & Sardeshmukhi'],
    ['12.2.', 'Maratha Navy (Kanhoji Angre), Sambhaji, Rajaram, Tarabai & Transition to the Peshwas'],
    ['12.3.', 'Regional Resistance & State-Building: Sikh Khalsa (Guru Gobind Singh), Jats, Bundelas & Ahoms (Lachit Borphukan)'],
  ]],
];

const tocRows = (slice) => slice.map(([num, title, subs]) => `
  <div style="margin-bottom: 3.1mm;">
    <div style="display:flex; align-items:baseline; font-size:9.2pt; font-weight:700; color:#0b1e47; margin-bottom:0.6mm;">
      <span style="min-width:7mm; color:#0047b3;">${num}</span>
      <span>${title}</span>
    </div>
    ${subs.map(([sn, st]) => `
      <div style="display:flex; align-items:baseline; font-size:8.3pt; color:#1e293b; padding-left:5.5mm; margin-bottom:0.35mm;">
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
<title>Notutorr — Medieval Indian History Contents</title>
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
  .toc-main { width:85%; padding:5.5mm 6mm 4mm 12mm; display:flex; flex-direction:column; }
  .toc-notes { width:15%; border-left:1px solid #94a3b8; padding:6mm 4mm; }
  .toc-footer { height:12mm; padding:0 12mm; border-top:1px solid #cbd5e1; display:flex; justify-content:space-between; align-items:center; font-size:7.8pt; color:#475569; }
</style>
</head>
<body>
  <section class="page">
    <div class="cover-top-bar"></div>
    <header class="cover-header">
      <img class="cover-logo" src="${LOGO_URI}" alt="Notutorr" />
      <div><div class="badge-pill">UPSC CSE &bull; GS Paper I</div><div class="badge-sub">Module 02 &bull; Prelims &amp; Mains Integrated</div></div>
    </header>
    <div class="cover-divider"></div>
    <div class="cover-title-block">
      <div class="cover-kicker">Comprehensive Course Material</div>
      <h1 class="cover-main-title">Medieval Indian History</h1>
      <p class="cover-subtitle">From the Tripartite Struggle &amp; Imperial Cholas through the Delhi Sultanate, Vijayanagara, Bhakti-Sufi Synthesis &amp; Mughal Empire to Maratha Swarajya (750 &ndash; 1707 CE)</p>
      <div class="cover-accent"></div>
    </div>
    <div class="cover-art">
      <div class="cover-svg-frame">
        <svg viewBox="0 0 600 220" width="100%" xmlns="http://www.w3.org/2000/svg">
          <rect x="20" y="20" width="170" height="180" rx="8" fill="#ffffff" stroke="#0b1e47" stroke-width="1.5"/>
          <text x="105" y="55" text-anchor="middle" fill="#ea580c" font-size="11" font-weight="800">750&ndash;1290 CE</text>
          <text x="105" y="85" text-anchor="middle" fill="#0b1e47" font-size="14" font-weight="800" font-family="Georgia">CHOLAS &amp;</text>
          <text x="105" y="105" text-anchor="middle" fill="#0b1e47" font-size="14" font-weight="800" font-family="Georgia">SULTANATE</text>
          <text x="105" y="138" text-anchor="middle" fill="#475569" font-size="10">Tripartite Struggle</text>
          <text x="105" y="155" text-anchor="middle" fill="#475569" font-size="10">Chola Local Polity</text>
          <text x="105" y="172" text-anchor="middle" fill="#475569" font-size="10">Iqta &amp; Mamluk State</text>

          <rect x="215" y="20" width="170" height="180" rx="8" fill="#0b1e47"/>
          <text x="300" y="55" text-anchor="middle" fill="#facc15" font-size="11" font-weight="800">1290&ndash;1556 CE</text>
          <text x="300" y="85" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="800" font-family="Georgia">DECCAN &amp;</text>
          <text x="300" y="105" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="800" font-family="Georgia">SYNTHESIS</text>
          <text x="300" y="138" text-anchor="middle" fill="#cbd5e1" font-size="10">Khalji &amp; Tughlaq Reforms</text>
          <text x="300" y="155" text-anchor="middle" fill="#cbd5e1" font-size="10">Vijayanagara &amp; Bahmani</text>
          <text x="300" y="172" text-anchor="middle" fill="#cbd5e1" font-size="10">Bhakti &amp; Sufi Movements</text>

          <rect x="410" y="20" width="170" height="180" rx="8" fill="#ffffff" stroke="#0047b3" stroke-width="1.5"/>
          <text x="495" y="55" text-anchor="middle" fill="#0047b3" font-size="11" font-weight="800">1526&ndash;1707 CE</text>
          <text x="495" y="85" text-anchor="middle" fill="#0b1e47" font-size="14" font-weight="800" font-family="Georgia">MUGHALS &amp;</text>
          <text x="495" y="105" text-anchor="middle" fill="#0b1e47" font-size="14" font-weight="800" font-family="Georgia">SWARAJYA</text>
          <text x="495" y="138" text-anchor="middle" fill="#475569" font-size="10">Akbar &amp; Mansabdari</text>
          <text x="495" y="155" text-anchor="middle" fill="#475569" font-size="10">Indo-Islamic Heritage</text>
          <text x="495" y="172" text-anchor="middle" fill="#475569" font-size="10">Shivaji, Sikhs &amp; Ahoms</text>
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
      <div style="font-size:8.5pt; font-weight:800; color:#0b1e47; text-transform:uppercase;">Medieval Indian History</div>
    </header>
    <div class="toc-body">
      <div class="toc-main">
        <div style="font-family:Georgia,serif; font-size:14pt; font-weight:700; color:#0b1e47; text-transform:uppercase;">Medieval Indian History</div>
        <div style="font-size:11pt; font-weight:700; color:#0047b3; border-bottom:1.5px solid #e2e8f0; padding-bottom:2mm; margin-bottom:4mm;">Contents &mdash; Module 02 (Chapters 1 to 12)</div>
        ${tocRows(chapters)}
        <div style="margin-top:auto; border:1px solid #94a3b8; background:#f8fafc; padding:3mm 4mm; font-size:7.4pt; color:#334155;">
          <strong>Copyright &copy; by Notutorr.</strong> All rights reserved. Designed exclusively for UPSC CSE Prelims &amp; Mains GS Paper I preparation.
        </div>
      </div>
      <aside class="toc-notes"><div style="font-size:8.5pt; font-weight:700; color:#0b1e47; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div></aside>
    </div>
    <footer class="toc-footer">
      <div style="font-weight:700; color:#0b1e47;">Notutorr &bull; Medieval Indian History</div>
      <div style="color:#0047b3; font-weight:600;">www.notutorr.com</div>
      <div style="font-weight:700; color:#0b1e47;">Page 2</div>
    </footer>
  </section>
</body>
</html>`;

const htmlPath = path.join(SCRATCH_DIR, 'med_ch00_contents.html');
fs.writeFileSync(htmlPath, tocHtmlPdf, 'utf-8');
const tmpPdf = path.join(os.tmpdir(), 'notutorr-med-toc-' + Date.now() + '.pdf');
const prof = path.join(os.tmpdir(), 'notutorr-edge-med-toc-' + Date.now());
execFileSync(EDGE_EXE, [
  '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
  `--user-data-dir=${prof}`, `--print-to-pdf=${tmpPdf}`,
  'file:///' + htmlPath.replace(/\\/g, '/').replace(/ /g, '%20'),
], { stdio: 'pipe', timeout: 60000 });

const pdfName = '00_Contents_Medieval_Indian_History.pdf';
fs.copyFileSync(tmpPdf, path.join(MOD2_DIR, pdfName));
fs.copyFileSync(tmpPdf, path.join(PUB_MOD2_DIR, pdfName));
const pdfBytes = fs.statSync(tmpPdf).size;
try { fs.unlinkSync(tmpPdf); fs.rmSync(prof, { recursive: true, force: true }); } catch {}

const webTocHtml = `<h2>Medieval Indian History &mdash; Module 02 Syllabus &amp; Contents</h2>
<p>Complete 12-chapter UPSC CSE Prelims &amp; Mains GS Paper I curriculum aligned with Satish Chandra Old NCERT, New NCERT Themes in Indian History Part II, and standard historiographical works — each chapter carrying Full Explanatory Study Material, Visual Quick Revision Notes, Verified 2015–2026 UPSC PYQs, 10 UPSC-Pattern Prelims MCQs, and 3 Mains Model Answers.</p>
${tocRows(chapters)}`;

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
try {
  await pool.query(
    `INSERT INTO ls_chapters (id, module_id, subject_id, chapter_number, title, subheading, estimated_minutes, sort_order, status)
     VALUES ('ih-mod2-ch-00', 'indian-history-mod-02', 'indian-history', 0, 'Contents', 'Medieval Indian History — Complete 12-Chapter Syllabus Index & Cover', 10, 1, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, subheading = EXCLUDED.subheading, status = 'published', updated_at = NOW()`
  );
  await pool.query(
    `INSERT INTO ls_study_materials (id, subject_id, module_id, chapter_id, title, description, html_content, pdf_url, sort_order, status)
     VALUES ('ih-mod2-ch00-notes', 'indian-history', 'indian-history-mod-02', 'ih-mod2-ch-00', 'Contents: Medieval Indian History (Module 02)', 'Vision-style syllabus index covering Chapters 01 to 12 of Medieval Indian History.', $1, $2, 1, 'published')
     ON CONFLICT (id) DO UPDATE SET html_content = EXCLUDED.html_content, pdf_url = EXCLUDED.pdf_url, status = 'published', updated_at = NOW()`,
    [webTocHtml, `/learning-space/medieval-history/${pdfName}`]
  );
  await pool.query(
    `INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload)
     VALUES ('ih-mod2-ch00-res-notes', 'ih-mod2-ch-00', 'notes', 'free', TRUE, $1::jsonb)
     ON CONFLICT (chapter_id, resource_type) DO UPDATE SET is_available = TRUE, payload = EXCLUDED.payload, updated_at = NOW()`,
    [JSON.stringify({ pdfDataUrl: `/learning-space/medieval-history/${pdfName}`, fileUrl: `/learning-space/medieval-history/${pdfName}` })]
  );
  console.log('MED_CH00_CONTENTS_OK:', pdfBytes, 'bytes');
} finally {
  await pool.end();
}
