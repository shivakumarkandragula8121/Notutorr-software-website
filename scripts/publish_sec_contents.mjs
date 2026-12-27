import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import pg from 'pg';

const EDGE_EXE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SCRATCH_DIR = 'C:/Users/ACER/.gemini/antigravity/brain/264231f4-b28f-46b3-aac8-4abf54d26c3a/scratch';
const SEC_BASE_DIR = 'F:/My Projects/Notutorr Dashboard/Learning Space/Defence and Security';
const PUB_SEC_DIR = 'F:/My Projects/Notutorr Dashboard/public/learning-space/defence-and-security';
const LOGO_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/Notutorr%20Logo.jpg';
const COVER_ART_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/public/learning-space/defence-and-security/images/sec_cover_art.jpg';

fs.mkdirSync(SCRATCH_DIR, { recursive: true });
fs.mkdirSync(SEC_BASE_DIR, { recursive: true });
fs.mkdirSync(PUB_SEC_DIR, { recursive: true });

const chaptersToc = [
  ['1.', 'Internal Security of India: Architecture, Doctrines & Emerging Threat Matrix', [
    ['1.1.', 'Internal vs. External Security Continuum, NSC, NSA, CCS & Hybrid/Grey-Zone Warfare Challenges'],
    ['1.2.', 'Police Reforms (Prakash Singh 2006, SMART Policing, Model Police Act) & Criminal Law Overhaul (BNS, BNSS, BSA 2023)'],
  ]],
  ['2.', 'Terrorism, Counter-Terrorism Laws & Terror Financing', [
    ['2.1.', 'Types of Terrorism (Cross-Border, Lone-Wolf, Drone/Cyber-Terror) & Anti-Terror Laws (UAPA 1967/2019, NIA, MAC, NATGRID, NSG)'],
    ['2.2.', 'Terror Financing (Hawala, FICN, Crypto, NPOs), FATF, UNSC 1267 Sanctions & India’s Push for UN CCIT'],
  ]],
  ['3.', 'Left-Wing Extremism (Naxalism) & Linkages Between Development and Extremism', [
    ['3.1.', 'Genesis (Naxalbari 1967 to CPI-Maoist 2004), Red Corridor Geography & Development–Tribal Alienation Linkages (PESA/FRA)'],
    ['3.2.', 'SAMADHAN Doctrine, Greyhounds, Aspirational Districts, Surrender Policy & 2026 Naxal-Free India Strategy'],
  ]],
  ['4.', 'Militancy in Jammu & Kashmir and Insurgency in North-East India', [
    ['4.1.', 'J&K Militancy: Proxy War, Post-Article 370 Security Architecture, Hybrid Terrorists, Jammu Shift & Winning Hearts and Minds'],
    ['4.2.', 'North-East Insurgency (Nagaland, Assam, Manipur Kuki–Meitei Crisis, Mizoram/Tripura Models), Peace Accords & AFSPA 1958'],
  ]],
  ['5.', 'Role of External State and Non-State Actors in Internal Security', [
    ['5.1.', 'External State Actors (Pakistan ISI Proxy War, China Grey-Zone & NE Insurgent Support) & Cross-Border Drones/Tunnels'],
    ['5.2.', 'Non-State Actors (LeT, JeM, ISIS-K, Khalistani Networks, Narco-Cartels & Foreign Radicalisation) & India’s Counter-Strategy'],
  ]],
  ['6.', 'Organised Crime, Narco-Terrorism & Transnational Frameworks (UNTOC & Interpol)', [
    ['6.1.', 'Anatomy of Organised Crime, Organised Crime–Terrorism Nexus (D-Company, Punjab Drone Narco-Terror) & Golden Crescent/Triangle'],
    ['6.2.', 'NDPS Act, Narcotics Control Bureau (NCB), UNTOC (Palermo Convention) & Interpol (Red Notices, CBI NCB)'],
  ]],
  ['7.', 'Money Laundering, Black Money & Financial Security Frameworks', [
    ['7.1.', 'Placement–Layering–Integration Cycle, Hawala, Shell Companies, Trade-Based ML, Crypto/VDAs & Tax Havens'],
    ['7.2.', 'PMLA 2002, Enforcement Directorate (ED), FIU-IND, Fugitive Economic Offenders Act, Benami Act & FATF 40 Recommendations'],
  ]],
  ['8.', 'Border Management: Challenges, Infrastructure & Smart Fencing', [
    ['8.1.', 'India’s 15,106.7 km Land Borders across 7 Neighbours (Pak, China LAC, Bangladesh, Nepal, Bhutan, Myanmar FMR Suspension)'],
    ['8.2.', 'One Border One Force, CIBMS (Smart Fencing), Vibrant Villages Programme, BRO, ICPs/LPAI & Madhukar Gupta Committee'],
  ]],
  ['9.', 'Coastal Security, Maritime Domain Awareness & Blue-Water Defence', [
    ['9.1.', '7,516.6 km Coastline, 26/11 Watershed & Three-Tier Coastal Security Architecture (Indian Navy, Coast Guard, Marine Police)'],
    ['9.2.', 'NC3I, IMAC, IFC-IOR, AIS Transponders, SAGAR, Anti-Piracy, IUU Fishing & Island Territories (A&N, Lakshadweep)'],
  ]],
  ['10.', 'Cyber Security, Critical Information Infrastructure & National Cyber Strategy', [
    ['10.1.', 'Ransomware, APTs, State-Sponsored Attacks, Critical Infrastructure (Power/Banking/Health) & Digital Arrest Frauds'],
    ['10.2.', 'CERT-In, NCIIPC, I4C, Defence Cyber Agency (DCyA), National Cyber Security Strategy & Budapest vs. UN Cybercrime Treaty'],
  ]],
  ['11.', 'Role of Media, Social Networking Sites, Fake News & Communication Networks', [
    ['11.1.', 'Communication Networks (Encrypted Apps, Dark Web, 5G/Telecom Act 2023) & Social Media Radicalisation, Disinformation & Deepfakes'],
    ['11.2.', 'Media Ethics in Crisis/Terror Reporting (26/11 Lessons), IT Rules 2021/2023, PIB Fact Check & Art. 19(1)(a) vs. 19(2) Balance'],
  ]],
  ['12.', 'Security Forces, Intelligence Agencies, Communal/Mob Violence & Defence Reforms', [
    ['12.1.', 'CAPFs (BSF, CRPF, CISF, ITBP, SSB, Assam Rifles, NSG, SPG) & Intelligence/Investigative Agencies (IB, R&AW, NTRO, NIA, CBI, ED)'],
    ['12.2.', 'Communal Violence & Mob Lynching (Tehseen Poonawalla, BNS Sec. 103(2)) & Higher Defence Reforms (CDS, DMA, Theatre Commands)'],
  ]],
];

const renderChapterRows = (list) => list.map(([num, title, subs]) => `
  <div style="margin-bottom: 2.2mm;">
    <div style="display:flex; align-items:baseline; font-size:8.45pt; font-weight:700; color:#1e3a2f; margin-bottom:0.3mm;">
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
<title>Notutorr — Defence and Internal Security Contents</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { margin: 0; padding: 0; font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; background: #ffffff; }
  .page { width: 210mm; height: 297mm; position: relative; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
  .cover-top-bar { height: 7mm; background: linear-gradient(90deg, #1e3a2f 0%, #047857 62%, #b45309 100%); }
  .cover-header { display:flex; justify-content:space-between; align-items:center; padding: 9mm 16mm 5mm 16mm; }
  .cover-logo { height: 15mm; width: auto; }
  .badge-pill { background:#ecfdf5; color:#1e3a2f; border:1px solid #a7f3d0; font-size:8.5pt; font-weight:800; padding:1.6mm 4mm; border-radius:4px; text-transform:uppercase; letter-spacing:0.6px; }
  .badge-sub { font-size:7.6pt; color:#64748b; text-align:right; margin-top:1.5mm; font-weight:600; }
  .cover-divider { margin: 0 16mm; height: 1px; background: #cbd5e1; }
  .cover-title-block { padding: 10mm 16mm 6mm 16mm; }
  .cover-kicker { font-size:9.5pt; font-weight:800; color:#b45309; text-transform:uppercase; letter-spacing:1.6px; margin-bottom:2mm; }
  .cover-main-title { font-family: Georgia, serif; font-size: 31pt; font-weight: 700; color: #1e3a2f; margin: 0 0 3mm 0; line-height: 1.12; }
  .cover-subtitle { font-size: 10.3pt; color: #334155; margin: 0 0 4.5mm 0; line-height: 1.45; }
  .cover-accent { width: 34mm; height: 1.4mm; background: #b45309; border-radius: 2px; }
  .cover-art { flex: 1; padding: 3mm 16mm 8mm 16mm; display:flex; align-items:center; justify-content:center; }
  .cover-art img { width: 100%; max-height: 132mm; object-fit: cover; border-radius: 8px; border: 1.5px solid #cbd5e1; box-shadow: 0 4px 16px rgba(15,23,42,0.09); }
  .cover-footer { margin-top:auto; border-top:2px solid #1e3a2f; padding: 6mm 16mm 8mm 16mm; display:flex; justify-content:space-between; align-items:center; background:#f8fafc; }
  .toc-header { height:15mm; padding:0 12mm; border-bottom:1.5px solid #1e3a2f; display:flex; justify-content:space-between; align-items:center; }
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
        <div class="badge-sub">General Studies Course Material &bull; 12 Strategic Chapters</div>
      </div>
    </header>
    <div class="cover-divider"></div>
    <div class="cover-title-block">
      <div class="cover-kicker">UPSC Civil Services General Studies (GS Paper III)</div>
      <h1 class="cover-main-title">Defence &amp; Internal Security</h1>
      <p class="cover-subtitle">100% Aligned with Vision IAS VAM Security (9 Modules), LotusArise (24 Topics), Legacy IAS GS-III, GS Score Media Security, BNS/BNSS/BSA 2023 &amp; India&rsquo;s 2025&ndash;2026 Strategic Security Architecture</p>
      <div class="cover-accent"></div>
    </div>
    <div class="cover-art">
      <img src="${COVER_ART_URI}" alt="Defence and Internal Security Cover Illustration" />
    </div>
    <footer class="cover-footer">
      <div>
        <div style="font-weight:800; color:#1e3a2f; font-size:11pt;">NOTUTORR</div>
        <div style="font-size:8pt; color:#475569;">UPSC Civil Services Examination &mdash; General Studies Series</div>
      </div>
      <div style="text-align:right;">
        <div style="color:#b45309; font-weight:700; font-size:9.5pt;">www.notutorr.com</div>
        <div style="font-size:7.6pt; color:#64748b;">Full Study Material &bull; Strategic Border Maps &amp; Agency Visuals &bull; Verified 2015&ndash;2026 PYQs &bull; MCQs &amp; Mains</div>
      </div>
    </footer>
  </section>

  <section class="page">
    <header class="toc-header">
      <div style="display:flex; align-items:center; gap:3mm;"><img src="${LOGO_URI}" style="height:8.5mm;" alt="Notutorr" /><span style="font-size:8pt; font-weight:700; color:#475569; text-transform:uppercase;">UPSC CSE GS Course Material</span></div>
      <div style="font-size:8.5pt; font-weight:800; color:#1e3a2f; text-transform:uppercase;">Defence &amp; Internal Security</div>
    </header>
    <div class="toc-body">
      <div class="toc-main">
        <div style="font-family:Georgia,serif; font-size:13.5pt; font-weight:700; color:#1e3a2f; text-transform:uppercase;">Defence &amp; Internal Security</div>
        <div style="font-size:10pt; font-weight:700; color:#b45309; border-bottom:1.5px solid #e2e8f0; padding-bottom:1.2mm; margin-bottom:4mm;">Contents &mdash; Chapters 1 to 12 (Complete GS Paper III Syllabus)</div>
        ${renderChapterRows(chaptersToc)}
        <div style="margin-top:auto; border:1px solid #94a3b8; background:#f8fafc; padding:3mm 4mm; font-size:7.4pt; color:#334155;">
          <strong>Copyright &copy; by Notutorr.</strong> All rights reserved. Designed exclusively for UPSC CSE General Studies Paper III (Internal Security &amp; Defence) preparation.
        </div>
      </div>
      <aside class="toc-notes"><div style="font-size:8.2pt; font-weight:700; color:#1e3a2f; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div></aside>
    </div>
    <footer class="toc-footer">
      <div style="font-weight:700; color:#1e3a2f;">Notutorr &bull; Defence &amp; Internal Security</div>
      <div style="color:#b45309; font-weight:600;">www.notutorr.com</div>
      <div style="font-weight:700; color:#1e3a2f;">Page 2</div>
    </footer>
  </section>
</body>
</html>`;

const htmlPath = path.join(SCRATCH_DIR, 'sec_ch00_contents.html');
fs.writeFileSync(htmlPath, tocHtmlPdf, 'utf-8');
const tmpPdf = path.join(os.tmpdir(), 'notutorr-sec-toc-' + Date.now() + '.pdf');
const prof = path.join(os.tmpdir(), 'notutorr-edge-sec-toc-' + Date.now());
execFileSync(EDGE_EXE, [
  '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
  `--user-data-dir=${prof}`, `--print-to-pdf=${tmpPdf}`,
  'file:///' + htmlPath.replace(/\\/g, '/').replace(/ /g, '%20'),
], { stdio: 'pipe', timeout: 60000 });

const pdfName = '00_Contents_Defence_and_Security.pdf';
try { fs.copyFileSync(tmpPdf, path.join(SEC_BASE_DIR, pdfName)); } catch {
  fs.copyFileSync(tmpPdf, path.join(SEC_BASE_DIR, '00_Contents_Defence_and_Security_Final.pdf'));
}
try { fs.copyFileSync(tmpPdf, path.join(PUB_SEC_DIR, pdfName)); } catch {}
const pdfBytes = fs.statSync(tmpPdf).size;
try { fs.unlinkSync(tmpPdf); fs.rmSync(prof, { recursive: true, force: true }); } catch {}

const webTocHtml = `<h2>Defence &amp; Internal Security &mdash; Complete 12-Chapter GS Paper III Syllabus</h2>
<p>100% aligned with <strong>Vision IAS VAM Security (9 Modules)</strong>, <strong>LotusArise (24 Topics)</strong>, <strong>Legacy IAS GS-III</strong>, <strong>GS Score Media Security</strong> &amp; contemporary 2024&ndash;2026 security reforms — featuring strategic border/insurgency maps and agency visuals across all 12 chapters (flat layout without modules).</p>
${renderChapterRows(chaptersToc)}`;

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
try {
  await pool.query(
    `INSERT INTO ls_subjects (id, name, paper_name, paper_number, paper_code, prelims_weightage_marks, mains_weightage_marks, estimated_hours, description, sort_order, is_published, status, is_active, track, exam_scope)
     VALUES ('defence-and-security', 'Defence and Security', 'GS Paper 3', 'Paper 3', 'GS Paper 3', 'Mains Focus', '~40-50 Marks', 32.0, 'Complete UPSC CSE GS Paper III Internal Security & Defence in 12 Strategic Chapters — Terrorism, LWE, J&K/NE Insurgency, External Actors, Organised Crime, Money Laundering, Border/Coastal Security, Cyber, Media & CAPFs.', 13, TRUE, 'published', TRUE, 'study-material', 'UPSC_CSE')
     ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, status = 'published', is_published = TRUE, is_active = TRUE, updated_at = NOW()`
  );

  await pool.query(`DELETE FROM ls_chapters WHERE subject_id = 'defence-and-security'`);
  await pool.query(`DELETE FROM ls_modules WHERE subject_id = 'defence-and-security'`);

  await pool.query(
    `INSERT INTO ls_modules (id, subject_id, module_number, title, description, sort_order, status)
     VALUES ('defence-and-security-mod-01', 'defence-and-security', 1, 'Defence & Internal Security — Complete GS Paper III Course (Chapters 01–12)', 'Complete 12-Chapter UPSC Internal Security & Defence Curriculum covering Terrorism, LWE, J&K & NE Insurgency, Organised Crime, Money Laundering, Border & Coastal Security, Cyber Security, Media & Security Forces.', 1, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, status = 'published', updated_at = NOW()`
  );

  await pool.query(
    `INSERT INTO ls_chapters (id, module_id, subject_id, chapter_number, title, subheading, estimated_minutes, sort_order, status)
     VALUES ('defence-and-security-m1-ch-00', 'defence-and-security-mod-01', 'defence-and-security', 0, 'Contents', 'Defence & Internal Security (GS Paper III) — Complete 12-Chapter Syllabus Index & Cover', 10, 0, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, subheading = EXCLUDED.subheading, status = 'published', updated_at = NOW()`
  );

  await pool.query(
    `INSERT INTO ls_study_materials (id, subject_id, module_id, chapter_id, title, description, html_content, pdf_url, sort_order, status)
     VALUES ('defence-and-security-m1-ch00-notes', 'defence-and-security', 'defence-and-security-mod-01', 'defence-and-security-m1-ch-00', 'Contents: Defence & Internal Security (12 Chapters)', 'Vision-style syllabus index covering Chapters 1 to 12 of Defence & Internal Security.', $1, $2, 1, 'published')
     ON CONFLICT (id) DO UPDATE SET html_content = EXCLUDED.html_content, pdf_url = EXCLUDED.pdf_url, status = 'published', updated_at = NOW()`,
    [webTocHtml, `/learning-space/defence-and-security/${pdfName}`]
  );

  await pool.query(
    `INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload)
     VALUES ('defence-and-security-m1-ch00-res-notes', 'defence-and-security-m1-ch-00', 'notes', 'free', TRUE, $1::jsonb)
     ON CONFLICT (chapter_id, resource_type) DO UPDATE SET is_available = TRUE, payload = EXCLUDED.payload, updated_at = NOW()`,
    [JSON.stringify({ pdfDataUrl: `/learning-space/defence-and-security/${pdfName}`, fileUrl: `/learning-space/defence-and-security/${pdfName}` })]
  );

  console.log(`PUBLISHED_SEC_CONTENTS_OK pdfBytes=${pdfBytes}`);
} finally {
  await pool.end();
}
