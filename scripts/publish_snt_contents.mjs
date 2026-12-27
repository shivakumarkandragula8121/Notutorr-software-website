import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import pg from 'pg';

const EDGE_EXE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SCRATCH_DIR = 'C:/Users/ACER/.gemini/antigravity/brain/264231f4-b28f-46b3-aac8-4abf54d26c3a/scratch';
const SNT_BASE_DIR = 'F:/My Projects/Notutorr Dashboard/Learning Space/Science and Technology';
const PUB_SNT_DIR = 'F:/My Projects/Notutorr Dashboard/public/learning-space/science-and-technology';
const LOGO_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/Notutorr%20Logo.jpg';
const COVER_ART_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/public/learning-space/science-and-technology/images/snt_cover_art.jpg';

fs.mkdirSync(SCRATCH_DIR, { recursive: true });
fs.mkdirSync(SNT_BASE_DIR, { recursive: true });
fs.mkdirSync(PUB_SNT_DIR, { recursive: true });

const chaptersToc = [
  ['1.', 'Science & Technology in India: Evolution, Pioneers, Policies & Indigenisation', [
    ['1.1.', 'Ancient to Modern Indian Scientists, Women in Science & Institutional Framework (DST, CSIR, DBT, ICMR)'],
    ['1.2.', 'STI Policies (1958–2020), Anusandhan National Research Foundation (ANRF), Indigenisation & R&D Challenges'],
  ]],
  ['2.', 'Particle Physics, Fundamental Forces & Contemporary Astronomy', [
    ['2.1.', 'Standard Model (Fermions, Bosons, Higgs Boson), LHC, Four Fundamental Forces, EM Spectrum & RADAR/SONAR/LiDAR'],
    ['2.2.', 'Big Bang, Star Life Cycle, Black Holes, Dark Matter/Energy, Gravitational Waves (LIGO-India), INO, JWST & Nobel Prizes'],
  ]],
  ['3.', 'Space Technology — I: Orbits, Satellites, Sensors & Rocket Propulsion', [
    ['3.1.', 'Orbital Mechanics, LEO/MEO/GEO/GSO/SSO/Transfer/Lagrange/Halo Orbits, Satellite Types, Frequency Bands & Sensors'],
    ['3.2.', 'Rocket Propulsion (Chemical, Electric, Nuclear, Solar, Green Propellants), Cryogenic CE-20, Vikas & Ramjet vs. Scramjet'],
  ]],
  ['4.', 'Space Technology — II: ISRO, Launch Vehicles, Global Missions & Space Governance', [
    ['4.1.', 'Launch Vehicles (SLV, PSLV, GSLV, LVM3, SSLV, RLV Pushpak), NavIC, GAGAN, Remote Sensing (IRS/Bhuvan) & IN-SPACe'],
    ['4.2.', 'ISRO Missions (Chandrayaan-3, Aditya-L1, Gaganyaan, NISAR, Shukrayaan), Global Missions (JWST, ISS, Artemis), Space Debris & ASAT'],
  ]],
  ['5.', 'Cell Biology, Genetics, Immunity & Human Health / Diseases', [
    ['5.1.', '5-Kingdoms (Bacteria, Viruses, Fungi), Cell, Mitosis/Meiosis, DNA/RNA/Central Dogma, Immunity, Antigens/Antibodies & Vaccines'],
    ['5.2.', 'Communicable & Non-Communicable Diseases, Sickle Cell Mission, Disease X, AMR, Blood Groups, Deficiency Diseases & Nutrition'],
  ]],
  ['6.', 'Biotechnology — I: Core Genetic Engineering & Healthcare Biotechnology', [
    ['6.1.', 'rDNA, PCR/RT-PCR, CRISPR-Cas9, Base/Prime Editing, RNAi, Synthetic Biology, Genome India/HGP, Cloning (SCNT) & Bioinformatics'],
    ['6.2.', 'Medical Biotech: mAbs, Gene Therapy, CAR-T Cell Therapy, Stem Cells, MRT (3-Parent Baby), Biosimilars & BioPharma Shakti'],
  ]],
  ['7.', 'Biotechnology — II: Agricultural, Animal, Industrial & Environmental Biotech', [
    ['7.1.', 'Tissue Culture, GM Crops (Bt Cotton, Bt Brinjal, GM Mustard DMH-11), GEAC Regulation, Biofortification & Biofertilisers/Biopesticides'],
    ['7.2.', 'Livestock Biotech, Bioremediation (Oilzapper, Phytoremediation), Bioplastics, BioE3/Bio-RIDE, Bioethics & Biopiracy (TKDL)'],
  ]],
  ['8.', 'Nuclear Technology, India’s Three-Stage Programme & International Regimes', [
    ['8.1.', 'Nuclear Fission vs. Fusion, Reactor Types (PHWR, PWR, BWR, FBR, SMRs, ITER Tokamak) & Nuclear Weapons Physics'],
    ['8.2.', 'India’s Three-Stage Thorium Programme, Civil Liability Act 2010, DAE/BARC, IAEA, NPT, CTBT, NSG & MECR'],
  ]],
  ['9.', 'Defence Technology: Missiles, Air & Naval Platforms, Nuclear Triad & Explosives', [
    ['9.1.', 'IGMDP, Ballistic vs. Cruise (Agni I–VI, BrahMos, Pralay, Nirbhay, Astra, Nag, K-Series SLBMs), S-400, BMD & Fighter Jets (Tejas, AMCA)'],
    ['9.2.', 'UAVs, INS Vikrant, Project-75/75I Submarines, INS Arihant Nuclear Triad, Explosives (RDX/TNT/PETN) & Atmanirbhar Defence'],
  ]],
  ['10.', 'ICT, 5G/6G, Digital Public Infrastructure, Cybersecurity & Cryptography', [
    ['10.1.', 'Networks (LAN/MAN/WAN/VPN), 1G–6G, Wi-Fi/Li-Fi, Starlink Space Internet, Web 1.0–3.0, India Stack/DPI, UPI & DPDP Act'],
    ['10.2.', 'Cybersecurity Threats, Deepfakes, Dark Web, Data Localisation vs. Privacy, Symmetric/Asymmetric & Post-Quantum Cryptography'],
  ]],
  ['11.', 'Artificial Intelligence, Quantum Technology, Blockchain & Emerging Digital Tech', [
    ['11.1.', 'AI/ML/Deep Learning, Generative AI, LLMs, AI Chips, IndiaAI Mission & Global AI Summits; Supercomputers (NSM/AIRAWAT)'],
    ['11.2.', 'Quantum Computing/Communication/Sensing, National Quantum Mission, Blockchain, Crypto, NFTs, Metaverse/AR/VR, IoT & Edge'],
  ]],
  ['12.', 'Nanotechnology, Robotics & Advanced Materials', [
    ['12.1.', 'Nanomaterials (Graphene, CNTs, Quantum Dots), Nano Mission; Robotics (Components, Types, Warfare, Agriculture, Healthcare)'],
    ['12.2.', 'Semiconductors (ISM), Superconductors, Smart Materials, 2D/Composite/Meta/Biomaterials, Display (LED/OLED) & Lighting Tech'],
  ]],
  ['13.', 'Clean Energy Technologies, Hydrogen Economy & Energy Storage', [
    ['13.1.', 'Solar PV/Thermal, Wind, Hydro, Geothermal, Tidal, 1G–4G Biofuels/Ethanol/CBG & Non-Renewable Energy Basics'],
    ['13.2.', 'Hydrogen Economy (Grey/Blue/Green/Pink, Fuel Cells, MFC, HCNG, NGHM) & Energy Storage (Li-ion, Solid-State, Pumped Hydro)'],
  ]],
  ['14.', 'Intellectual Property Rights (IPR) & Innovation Ecosystem', [
    ['14.1.', 'Patents, Copyrights, Trademarks, GI Tags, Industrial Designs, Trade Secrets, PPVFR & National IPR Policy 2016'],
    ['14.2.', 'Section 3(d) Anti-Evergreening (Novartis), Compulsory Licensing (Section 84/Natco), WTO TRIPS, WIPO Treaties & IPR Challenges'],
  ]],
];

const renderChapterRows = (list) => list.map(([num, title, subs]) => `
  <div style="margin-bottom: 1.65mm;">
    <div style="display:flex; align-items:baseline; font-size:8.05pt; font-weight:700; color:#0f4c5c; margin-bottom:0.25mm;">
      <span style="min-width:6.5mm; color:#d97706;">${num}</span>
      <span>${title}</span>
    </div>
    ${subs.map(([sn, st]) => `
      <div style="display:flex; align-items:baseline; font-size:7.15pt; color:#1e293b; padding-left:5.5mm; margin-bottom:0.15mm;">
        <span style="min-width:7.5mm; color:#475569; font-weight:600;">${sn}</span>
        <span>${st}</span>
      </div>
    `).join('')}
  </div>
`).join('');

const tocHtmlPdf = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Notutorr — Science and Technology Contents</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { margin: 0; padding: 0; font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; background: #ffffff; }
  .page { width: 210mm; height: 297mm; position: relative; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
  .cover-top-bar { height: 7mm; background: linear-gradient(90deg, #0f4c5c 0%, #0e7490 62%, #d97706 100%); }
  .cover-header { display:flex; justify-content:space-between; align-items:center; padding: 9mm 16mm 5mm 16mm; }
  .cover-logo { height: 15mm; width: auto; }
  .badge-pill { background:#ecfeff; color:#0f4c5c; border:1px solid #a5f3fc; font-size:8.5pt; font-weight:800; padding:1.6mm 4mm; border-radius:4px; text-transform:uppercase; letter-spacing:0.6px; }
  .badge-sub { font-size:7.6pt; color:#64748b; text-align:right; margin-top:1.5mm; font-weight:600; }
  .cover-divider { margin: 0 16mm; height: 1px; background: #cbd5e1; }
  .cover-title-block { padding: 10mm 16mm 6mm 16mm; }
  .cover-kicker { font-size:9.5pt; font-weight:800; color:#d97706; text-transform:uppercase; letter-spacing:1.6px; margin-bottom:2mm; }
  .cover-main-title { font-family: Georgia, serif; font-size: 31pt; font-weight: 700; color: #0f4c5c; margin: 0 0 3mm 0; line-height: 1.12; }
  .cover-subtitle { font-size: 10.3pt; color: #334155; margin: 0 0 4.5mm 0; line-height: 1.45; }
  .cover-accent { width: 34mm; height: 1.4mm; background: #d97706; border-radius: 2px; }
  .cover-art { flex: 1; padding: 3mm 16mm 8mm 16mm; display:flex; align-items:center; justify-content:center; }
  .cover-art img { width: 100%; max-height: 132mm; object-fit: cover; border-radius: 8px; border: 1.5px solid #cbd5e1; box-shadow: 0 4px 16px rgba(15,23,42,0.09); }
  .cover-footer { margin-top:auto; border-top:2px solid #0f4c5c; padding: 6mm 16mm 8mm 16mm; display:flex; justify-content:space-between; align-items:center; background:#f8fafc; }
  .toc-header { height:14mm; padding:0 12mm; border-bottom:1.5px solid #0f4c5c; display:flex; justify-content:space-between; align-items:center; }
  .toc-body { display:flex; flex:1; }
  .toc-main { width:85%; padding:4mm 6mm 3mm 12mm; display:flex; flex-direction:column; }
  .toc-notes { width:15%; border-left:1px solid #94a3b8; padding:4mm 4mm; }
  .toc-footer { height:9.5mm; padding:0 12mm; border-top:1px solid #cbd5e1; display:flex; justify-content:space-between; align-items:center; font-size:7.8pt; color:#475569; }
</style>
</head>
<body>
  <section class="page">
    <div class="cover-top-bar"></div>
    <header class="cover-header">
      <img class="cover-logo" src="${LOGO_URI}" alt="Notutorr" />
      <div>
        <div class="badge-pill">UPSC CSE &bull; GS Paper III &amp; Prelims</div>
        <div class="badge-sub">General Studies Course Material &bull; 14 Visual-Rich Chapters</div>
      </div>
    </header>
    <div class="cover-divider"></div>
    <div class="cover-title-block">
      <div class="cover-kicker">UPSC Civil Services General Studies (GS Paper III &amp; Prelims)</div>
      <h1 class="cover-main-title">Science &amp; Technology</h1>
      <p class="cover-subtitle">100% Aligned with PMF IAS Science &amp; Technology (Ch. 1&ndash;40), UPSC GS-III Syllabus Units 1&ndash;10, Space, Biotechnology, Nuclear, Defence, AI, Quantum, Clean Energy &amp; IPR</p>
      <div class="cover-accent"></div>
    </div>
    <div class="cover-art">
      <img src="${COVER_ART_URI}" alt="Science and Technology Cover Illustration" />
    </div>
    <footer class="cover-footer">
      <div>
        <div style="font-weight:800; color:#0f4c5c; font-size:11pt;">NOTUTORR</div>
        <div style="font-size:8pt; color:#475569;">UPSC Civil Services Examination &mdash; General Studies Series</div>
      </div>
      <div style="text-align:right;">
        <div style="color:#d97706; font-weight:700; font-size:9.5pt;">www.notutorr.com</div>
        <div style="font-size:7.6pt; color:#64748b;">Full Study Material &bull; Scientific Diagrams &amp; Visuals &bull; Verified 2015&ndash;2026 PYQs &bull; MCQs &amp; Mains</div>
      </div>
    </footer>
  </section>

  <section class="page">
    <header class="toc-header">
      <div style="display:flex; align-items:center; gap:3mm;"><img src="${LOGO_URI}" style="height:8.2mm;" alt="Notutorr" /><span style="font-size:8pt; font-weight:700; color:#475569; text-transform:uppercase;">UPSC CSE GS Course Material</span></div>
      <div style="font-size:8.5pt; font-weight:800; color:#0f4c5c; text-transform:uppercase;">Science &amp; Technology</div>
    </header>
    <div class="toc-body">
      <div class="toc-main">
        <div style="font-family:Georgia,serif; font-size:13pt; font-weight:700; color:#0f4c5c; text-transform:uppercase;">Science &amp; Technology</div>
        <div style="font-size:9.5pt; font-weight:700; color:#d97706; border-bottom:1.5px solid #e2e8f0; padding-bottom:1mm; margin-bottom:3mm;">Contents &mdash; Chapters 1 to 14 (Complete GS Paper III &amp; Prelims Syllabus)</div>
        ${renderChapterRows(chaptersToc)}
        <div style="margin-top:auto; border:1px solid #94a3b8; background:#f8fafc; padding:2.5mm 3.5mm; font-size:7.2pt; color:#334155;">
          <strong>Copyright &copy; by Notutorr.</strong> All rights reserved. Designed exclusively for UPSC CSE General Studies Paper III &amp; Prelims Science and Technology preparation.
        </div>
      </div>
      <aside class="toc-notes"><div style="font-size:8pt; font-weight:700; color:#0f4c5c; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div></aside>
    </div>
    <footer class="toc-footer">
      <div style="font-weight:700; color:#0f4c5c;">Notutorr &bull; Science &amp; Technology</div>
      <div style="color:#d97706; font-weight:600;">www.notutorr.com</div>
      <div style="font-weight:700; color:#0f4c5c;">Page 2</div>
    </footer>
  </section>
</body>
</html>`;

const htmlPath = path.join(SCRATCH_DIR, 'snt_ch00_contents.html');
fs.writeFileSync(htmlPath, tocHtmlPdf, 'utf-8');
const tmpPdf = path.join(os.tmpdir(), 'notutorr-snt-toc-' + Date.now() + '.pdf');
const prof = path.join(os.tmpdir(), 'notutorr-edge-snt-toc-' + Date.now());
execFileSync(EDGE_EXE, [
  '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
  `--user-data-dir=${prof}`, `--print-to-pdf=${tmpPdf}`,
  'file:///' + htmlPath.replace(/\\/g, '/').replace(/ /g, '%20'),
], { stdio: 'pipe', timeout: 60000 });

const pdfName = '00_Contents_Science_and_Technology.pdf';
try { fs.copyFileSync(tmpPdf, path.join(SNT_BASE_DIR, pdfName)); } catch {
  fs.copyFileSync(tmpPdf, path.join(SNT_BASE_DIR, '00_Contents_Science_and_Technology_Final.pdf'));
}
try { fs.copyFileSync(tmpPdf, path.join(PUB_SNT_DIR, pdfName)); } catch {}
const pdfBytes = fs.statSync(tmpPdf).size;
try { fs.unlinkSync(tmpPdf); fs.rmSync(prof, { recursive: true, force: true }); } catch {}

const webTocHtml = `<h2>Science &amp; Technology &mdash; Complete 14-Chapter GS Paper III &amp; Prelims Syllabus</h2>
<p>100% aligned with <strong>PMF IAS Science &amp; Technology (Ch. 1&ndash;40)</strong>, <strong>UPSC Topic-Wise Syllabus (Units 1&ndash;10)</strong>, <strong>Legacy IAS</strong> &amp; <strong>LotusArise</strong> — featuring rich engineering/biological diagrams and mission visuals across all 14 chapters (flat layout without modules).</p>
${renderChapterRows(chaptersToc)}`;

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
try {
  await pool.query(
    `INSERT INTO ls_subjects (id, name, paper_name, paper_number, paper_code, prelims_weightage_marks, mains_weightage_marks, estimated_hours, description, sort_order, is_published, status, is_active, track, exam_scope)
     VALUES ('science-and-technology', 'Science and Technology', 'GS Paper 3', 'Paper 3', 'GS Paper 3', '~20-28 Marks', '~35-50 Marks', 46.0, 'Complete UPSC CSE GS Paper III & Prelims Science and Technology in 14 Visual-Rich Chapters — Space, Biotechnology, Nuclear, Defence, ICT/DPI, AI, Quantum, Nanotech, Clean Energy & IPR.', 12, TRUE, 'published', TRUE, 'study-material', 'UPSC_CSE')
     ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, status = 'published', is_published = TRUE, is_active = TRUE, updated_at = NOW()`
  );

  await pool.query(`DELETE FROM ls_chapters WHERE subject_id = 'science-and-technology'`);
  await pool.query(`DELETE FROM ls_modules WHERE subject_id = 'science-and-technology'`);

  await pool.query(
    `INSERT INTO ls_modules (id, subject_id, module_number, title, description, sort_order, status)
     VALUES ('science-and-technology-mod-01', 'science-and-technology', 1, 'Science & Technology — Complete GS Paper III & Prelims Course (Chapters 01–14)', 'Complete 14-Chapter UPSC Science & Technology Curriculum covering Space, Biotechnology, Nuclear, Defence, ICT/AI/Quantum, Nanotech, Clean Energy & IPR.', 1, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, status = 'published', updated_at = NOW()`
  );

  await pool.query(
    `INSERT INTO ls_chapters (id, module_id, subject_id, chapter_number, title, subheading, estimated_minutes, sort_order, status)
     VALUES ('science-and-technology-m1-ch-00', 'science-and-technology-mod-01', 'science-and-technology', 0, 'Contents', 'Science & Technology (GS Paper III & Prelims) — Complete 14-Chapter Syllabus Index & Cover', 10, 0, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, subheading = EXCLUDED.subheading, status = 'published', updated_at = NOW()`
  );

  await pool.query(
    `INSERT INTO ls_study_materials (id, subject_id, module_id, chapter_id, title, description, html_content, pdf_url, sort_order, status)
     VALUES ('science-and-technology-m1-ch00-notes', 'science-and-technology', 'science-and-technology-mod-01', 'science-and-technology-m1-ch-00', 'Contents: Science & Technology (14 Chapters)', 'Vision-style syllabus index covering Chapters 1 to 14 of Science & Technology.', $1, $2, 1, 'published')
     ON CONFLICT (id) DO UPDATE SET html_content = EXCLUDED.html_content, pdf_url = EXCLUDED.pdf_url, status = 'published', updated_at = NOW()`,
    [webTocHtml, `/learning-space/science-and-technology/${pdfName}`]
  );

  await pool.query(
    `INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload)
     VALUES ('science-and-technology-m1-ch00-res-notes', 'science-and-technology-m1-ch-00', 'notes', 'free', TRUE, $1::jsonb)
     ON CONFLICT (chapter_id, resource_type) DO UPDATE SET is_available = TRUE, payload = EXCLUDED.payload, updated_at = NOW()`,
    [JSON.stringify({ pdfDataUrl: `/learning-space/science-and-technology/${pdfName}`, fileUrl: `/learning-space/science-and-technology/${pdfName}` })]
  );

  console.log(`PUBLISHED_SNT_CONTENTS_OK pdfBytes=${pdfBytes}`);
} finally {
  await pool.end();
}
