import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import pg from 'pg';

const EDGE_EXE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SCRATCH_DIR = 'C:/Users/ACER/.gemini/antigravity/brain/264231f4-b28f-46b3-aac8-4abf54d26c3a/scratch';
const PG_BASE_DIR = 'F:/My Projects/Notutorr Dashboard/Learning Space/Polity and Governance';
const PUB_PG_DIR = 'F:/My Projects/Notutorr Dashboard/public/learning-space/polity-and-governance';
const LOGO_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/Notutorr%20Logo.jpg';
const COVER_ART_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/public/learning-space/polity-and-governance/images/polity_gov_cover_art.jpg';

fs.mkdirSync(SCRATCH_DIR, { recursive: true });
fs.mkdirSync(PG_BASE_DIR, { recursive: true });
fs.mkdirSync(PUB_PG_DIR, { recursive: true });

const polityModulesToc = [
  {
    mod: 'SECTION I (INDIAN POLITY) • MODULE 01: CONSTITUTIONAL FRAMEWORK, RIGHTS & BASIC STRUCTURE (Laxmikanth Ch. 1–11)',
    chapters: [
      ['1.', 'Historical Background, Making of the Constitution & Salient Features (Ch. 1–3)', [
        ['1.1.', 'Historical Background (Company Rule 1773–1858 & Crown Rule 1858–1947) & Making of Constitution'],
        ['1.2.', 'Salient Features, Borrowed Features, Parts (I–XXII/XXV), Schedules (1–12) & Criticism'],
      ]],
      ['2.', 'Preamble, Union & Its Territory, Citizenship & Amendment Procedures (Ch. 4–6, 10)', [
        ['2.1.', 'Preamble (Keywords, Amendability — Kesavananda/LIC), Union & Territory (Art. 1–4) & Reorganisation'],
        ['2.2.', 'Citizenship (Art. 5–11, Act 1955, CAA 2019, OCI) & Amendment of the Constitution (Art. 368)'],
      ]],
      ['3.', 'Fundamental Rights (Articles 12–35), Writs & Landmark Jurisprudence (Ch. 7)', [
        ['3.1.', 'State (Art. 12), Laws Inconsistent (Art. 13), Equality (14–18), Freedoms (19–22) & Privacy'],
        ['3.2.', 'Exploitation (23–24), Religion (25–28), Minorities (29–30), 5 Writs (32), Martial Law & Property'],
      ]],
      ['4.', 'Directive Principles (DPSP), Fundamental Duties & Basic Structure Doctrine (Ch. 8–9, 11)', [
        ['4.1.', 'DPSPs (Socialistic, Gandhian, Liberal-Intellectual; New DPSPs; FR vs. DPSP Conflict)'],
        ['4.2.', 'Fundamental Duties (Swaran Singh & Verma Committees) & Basic Structure (Kesavananda Elements)'],
      ]],
    ],
  },
  {
    mod: 'SECTION I (INDIAN POLITY) • MODULE 02: SYSTEM OF GOVERNMENT, FEDERALISM & EXECUTIVE (Ch. 12–21, 30–32, 37, 40–41)',
    chapters: [
      ['1.', 'Parliamentary System, Federalism, Centre–State & Inter-State Relations (Ch. 12–15)', [
        ['1.1.', 'Parliamentary vs. Presidential; Federal vs. Unitary Features; Sarkaria & Punchhi Commissions'],
        ['1.2.', 'Centre–State (Legislative, Admin, Financial) & Inter-State Relations (Water, Councils, Zonal Councils)'],
      ]],
      ['2.', 'Emergency Provisions (Art. 352, 356, 360) & Special Provisions for States (Ch. 16, 37)', [
        ['2.1.', 'National Emergency (44th Amend), President’s Rule (S.R. Bommai) & Financial Emergency'],
        ['2.2.', 'Abrogation of Art. 370 (SC 2023) & Special Provisions for States (Art. 371–371J: MH/GJ to Karnataka)'],
      ]],
      ['3.', 'Union Executive: President, Vice-President, PM, Council of Ministers & Cabinet Committees (Ch. 17–21)', [
        ['3.1.', 'President (Election, Impeachment, Veto, Ordinance Art. 123, Pardoning Art. 72) & Vice-President'],
        ['3.2.', 'Prime Minister, Central Council of Ministers (Art. 74–75, 91st Amend) & Cabinet Committees/GoMs'],
      ]],
      ['4.', 'State Executive: Governor, Chief Minister, State Council, UTs & Scheduled/Tribal Areas (Ch. 30–32, 40–41)', [
        ['4.1.', 'Governor (Appointment, Discretion, Art. 200 Assent), Chief Minister & State Council of Ministers'],
        ['4.2.', 'Union Territories (Art. 239AA Delhi/Puducherry) & Scheduled/Tribal Areas (5th & 6th Schedules)'],
      ]],
    ],
  },
  {
    mod: 'SECTION I (INDIAN POLITY) • MODULE 03: LEGISLATURES, JUDICIARY, LOCAL GOVT & ELECTIONS (Ch. 22–29, 33–36, 38–39, 64–79)',
    chapters: [
      ['1.', 'Parliament, State Legislatures, Parliamentary Committees, Forums & Group (Ch. 22–25, 33)', [
        ['1.1.', 'Parliament & State Legislatures: Composition, Sessions, Motions, Bills, Budget & Privileges'],
        ['1.2.', 'Parliamentary Committees (PAC, Estimates, COPU, DRSCs), Parliamentary Forums & Group (IPU/CPA)'],
      ]],
      ['2.', 'Indian Judiciary: Supreme Court, High Courts, Judicial Review/Activism, PIL & Tribunals (Ch. 26–29, 34–36)', [
        ['2.1.', 'Supreme Court & High Courts (Collegium, NJAC, Jurisdictions), Judicial Review, Activism & PIL'],
        ['2.2.', 'Tribunals (Art. 323A/B), Subordinate Courts, NALSA, Lok Adalats, Family Courts & Gram Nyayalayas'],
      ]],
      ['3.', 'Local Self-Government: Panchayati Raj, Municipalities & Co-operative Societies (Ch. 38–39, 64)', [
        ['3.1.', '73rd Amendment (11th Schedule, Compulsory/Voluntary), PESA 1996 & State Finance Commissions'],
        ['3.2.', '74th Amendment (12th Schedule, 8 Urban Body Types) & Co-operative Societies (97th Amend, Part IXB)'],
      ]],
      ['4.', 'Elections, RPA 1950/1951, Parties, Anti-Defection, Language, Services & World Constitutions (Ch. 65–79)', [
        ['4.1.', 'Political/Regional Parties, Elections, RPA 1950/1951, Anti-Defection (10th Sch) & Electoral Reforms'],
        ['4.2.', 'Official Language (Ch. 65), Public Services (66), Govt Liabilities (67), Special Classes (68) & Foreign Constitutions'],
      ]],
    ],
  },
  {
    mod: 'SECTION I (INDIAN POLITY) • MODULE 04: CONSTITUTIONAL, STATUTORY & QUASI-JUDICIAL BODIES (Ch. 42–63)',
    chapters: [
      ['1.', 'Constitutional Bodies I: ECI, UPSC, SPSC, Finance Commission, GST Council & CAG (Ch. 42–46, 51)', [
        ['1.1.', 'Election Commission (2023 Act), UPSC, SPSC/JPSC, Finance Commission (16th FC) & GST Council'],
        ['1.2.', 'Comptroller and Auditor General of India (Art. 148–151, Duties, Appleby’s Critique)'],
      ]],
      ['2.', 'Constitutional Bodies II: NCSC, NCST, NCBC, Linguistic Minorities, AG & Adv. General (Ch. 47–50, 52–53)', [
        ['2.1.', 'NCSC (Art. 338), NCST (338A), NCBC (338B, 102nd Amend) & Special Officer for Linguistic Minorities'],
        ['2.2.', 'Attorney General of India (Art. 76), Solicitor General & Advocate General of the State (Art. 165)'],
      ]],
      ['3.', 'Non-Constitutional & Statutory Bodies: NHRC, SHRC, CIC, SIC, CVC, Lokpal, CBI, NIA & NDMA (Ch. 55–63)', [
        ['3.1.', 'NHRC/SHRC (2019 Amend), Central/State Information Commissions & Central Vigilance Commission'],
        ['3.2.', 'Lokpal & Lokayuktas Act 2013, CBI (DSPE Act), NIA (2019 Amend) & NDMA/SDMA/DDMA (2005)'],
      ]],
      ['4.', 'NITI Aayog, Quasi-Judicial Bodies, Tribunals & Sectoral Regulators (Ch. 54 & Reference Booklets)', [
        ['4.1.', 'NITI Aayog (Composition, Specialised Wings, Cooperative Federalism) vs. Planning Commission'],
        ['4.2.', 'Quasi-Judicial Bodies & Regulators (SEBI, CCI, TRAI, IRDAI, RBI, NGT, NCLAT, Bar Council)'],
      ]],
    ],
  },
];

const governanceModulesToc = [
  {
    mod: 'SECTION II (GOVERNANCE) • MODULE 05: GOOD GOVERNANCE, TRANSPARENCY, E-GOVERNANCE & CIVIL SERVICES',
    chapters: [
      ['1.', 'Concepts of Governance, Good Governance, Citizen’s Charter & Citizen-Centricity', [
        ['1.1.', 'UNDP/World Bank/ADB Governance Frameworks, 8 Pillars of Good Governance & Sevottam Model'],
        ['1.2.', 'Citizen’s Charters (6 Principles, 2nd ARC 12th Report), Citizen-Centric Initiatives & Social Capital'],
      ]],
      ['2.', 'Transparency & Accountability: RTI Act 2005, Social Audit & Whistleblowers Protection', [
        ['2.1.', 'RTI Act 2005 (Sec 4, 8, 2019 Amend), Proactive Disclosure & Right to Service Acts'],
        ['2.2.', 'Social Audit (MGNREGA/Meghalaya Model), Whistleblowers Protection Act 2014 & Grievance Redressal'],
      ]],
      ['3.', 'E-Governance, Digital Public Infrastructure (DPI) & Cyber/Data Governance', [
        ['3.1.', 'G2C, G2B, G2G, G2E Models, NeGP, e-Kranti, Bhoomi, e-Biz, UMANG, DigiLocker & India Stack'],
        ['3.2.', 'IT Act 2000/2008, DPDP Act 2023, Digital Divide & Cybersecurity in Governance'],
      ]],
      ['4.', 'Role of Civil Services in Democracy, 2nd ARC Reforms, Police Reforms & Ethics', [
        ['4.1.', 'Weberian Bureaucracy, Lateral Entry, Mission Karmayogi, Security of Tenure & Hota/Surinder Nath'],
        ['4.2.', 'Police Reforms (Prakash Singh 7 Directives), Foreign Service & 2nd ARC Ethics in Governance'],
      ]],
    ],
  },
  {
    mod: 'SECTION II (GOVERNANCE) • MODULE 06: DEVELOPMENT PROCESSES, WELFARE SCHEMES & ADMINISTRATION',
    chapters: [
      ['1.', 'Role of NGOs, SHGs, Microfinance, Civil Society & Development Processes', [
        ['1.1.', 'NGOs, Civil Society, FCRA Regulation, CSR & Public-Private-People Partnerships (4P)'],
        ['1.2.', 'Self-Help Groups (DAY-NRLM, Lakhpati Didi), Microfinance & Cooperatives in Rural Development'],
      ]],
      ['2.', 'Welfare Schemes & Protective Laws for Vulnerable Sections', [
        ['2.1.', 'Mechanisms, Laws & Institutions for Women, Children (POCSO, JJ Act) & Senior Citizens'],
        ['2.2.', 'SC/ST (PoA Act 1989, FRA 2006), OBC, Minorities (Sachar) & PwD (RPwD Act 2016) Welfare'],
      ]],
      ['3.', 'Central, State & District Administration, Financial & Accountability Controls', [
        ['3.1.', 'Central/Cabinet Secretariat, PMO, Chief Secretary, Divisional & District Collectorate Reforms'],
        ['3.2.', 'Financial Administration (Budget, FRBM, Outcome Budgeting) & Legislative/Executive/Judicial Control'],
      ]],
      ['4.', 'Separation of Powers, Pressure Groups, Corporate Governance & Delivery Reforms', [
        ['4.1.', 'Separation of Powers (Art. 50, Checks & Balances), Judicial Overreach & Tribunalization'],
        ['4.2.', 'Pressure Groups, Corporate Governance (Kotak Committee), Public Sector Reforms & DBT/JAM'],
      ]],
    ],
  },
];

const renderModuleBlock = (m, accent = '#0047b3', bg = '#eff6ff', titleColor = '#0b1e47') => `
  <div style="margin-bottom: 2.8mm;">
    <div style="background:${bg}; border-left:3.5px solid ${accent}; padding:1mm 2.5mm; font-size:8pt; font-weight:800; color:${titleColor}; letter-spacing:0.25px; margin-bottom:1.5mm;">
      ${m.mod}
    </div>
    ${m.chapters.map(([num, title, subs]) => `
      <div style="margin-bottom: 1.35mm;">
        <div style="display:flex; align-items:baseline; font-size:8.1pt; font-weight:700; color:#0b1e47; margin-bottom:0.2mm;">
          <span style="min-width:6mm; color:${accent};">${num}</span>
          <span>${title}</span>
        </div>
        ${subs.map(([sn, st]) => `
          <div style="display:flex; align-items:baseline; font-size:7.35pt; color:#1e293b; padding-left:5mm; margin-bottom:0.18mm;">
            <span style="min-width:7.5mm; color:#475569; font-weight:600;">${sn}</span>
            <span>${st}</span>
          </div>
        `).join('')}
      </div>
    `).join('')}
  </div>
`;

const tocHtmlPdf = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Notutorr — Indian Polity and Governance Contents</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { margin: 0; padding: 0; font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; background: #ffffff; }
  .page { width: 210mm; height: 297mm; position: relative; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
  .cover-top-bar { height: 7mm; background: linear-gradient(90deg, #0b1e47 0%, #0047b3 68%, #b45309 100%); }
  .cover-header { display:flex; justify-content:space-between; align-items:center; padding: 9mm 16mm 5mm 16mm; }
  .cover-logo { height: 15mm; width: auto; }
  .badge-pill { background:#eff6ff; color:#0047b3; border:1px solid #bfdbfe; font-size:8.5pt; font-weight:800; padding:1.6mm 4mm; border-radius:4px; text-transform:uppercase; letter-spacing:0.6px; }
  .badge-sub { font-size:7.6pt; color:#64748b; text-align:right; margin-top:1.5mm; font-weight:600; }
  .cover-divider { margin: 0 16mm; height: 1px; background: #cbd5e1; }
  .cover-title-block { padding: 9mm 16mm 5mm 16mm; }
  .cover-kicker { font-size:9.5pt; font-weight:800; color:#b45309; text-transform:uppercase; letter-spacing:1.6px; margin-bottom:2mm; }
  .cover-main-title { font-family: Georgia, serif; font-size: 30pt; font-weight: 700; color: #0b1e47; margin: 0 0 3mm 0; line-height: 1.12; }
  .cover-subtitle { font-size: 10.5pt; color: #334155; margin: 0 0 4.5mm 0; line-height: 1.45; }
  .cover-sections-grid { display:flex; gap:5mm; margin-bottom:4mm; }
  .sec-box { flex:1; border:1px solid #cbd5e1; border-left:3.5px solid #0047b3; background:#f8fafc; padding:2.5mm 3.5mm; border-radius:4px; }
  .sec-box.gov { border-left-color:#b45309; background:#fffbeb; }
  .cover-art { flex: 1; padding: 2mm 16mm 7mm 16mm; display:flex; align-items:center; justify-content:center; }
  .cover-art img { width: 100%; max-height: 118mm; object-fit: cover; border-radius: 8px; border: 1.5px solid #cbd5e1; box-shadow: 0 4px 16px rgba(11,30,71,0.08); }
  .cover-footer { margin-top:auto; border-top:2px solid #0b1e47; padding: 6mm 16mm 8mm 16mm; display:flex; justify-content:space-between; align-items:center; background:#f8fafc; }
  .toc-header { height:15mm; padding:0 12mm; border-bottom:1.5px solid #0b1e47; display:flex; justify-content:space-between; align-items:center; }
  .toc-body { display:flex; flex:1; }
  .toc-main { width:85%; padding:4.5mm 6mm 3mm 12mm; display:flex; flex-direction:column; }
  .toc-notes { width:15%; border-left:1px solid #94a3b8; padding:4.5mm 4mm; }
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
        <div class="badge-sub">Two-Section Course Material &bull; 6 Modules &bull; 24 Chapters</div>
      </div>
    </header>
    <div class="cover-divider"></div>
    <div class="cover-title-block">
      <div class="cover-kicker">UPSC Civil Services Course Material</div>
      <h1 class="cover-main-title">Indian Polity and Governance</h1>
      <p class="cover-subtitle">Aligned with M. Laxmikanth, Constitution of India (Bare Act), NCERTs (Class VI&ndash;XII), 2nd ARC Reports, M. Karthikeyan &amp; 2020&ndash;2026 Constitutional Amendments</p>
      <div class="cover-sections-grid">
        <div class="sec-box">
          <div style="font-size:8.2pt; font-weight:800; color:#0047b3; text-transform:uppercase;">Section I: Indian Polity</div>
          <div style="font-size:7.8pt; color:#334155; margin-top:0.8mm;">Modules 01&ndash;04 (16 Chapters): Constitutional Framework, Federalism, Executive, Legislatures, Judiciary, Local Govt &amp; Bodies</div>
        </div>
        <div class="sec-box gov">
          <div style="font-size:8.2pt; font-weight:800; color:#b45309; text-transform:uppercase;">Section II: Governance in India</div>
          <div style="font-size:7.8pt; color:#334155; margin-top:0.8mm;">Modules 05&ndash;06 (8 Chapters): Good Governance, RTI, E-Governance &amp; DPI, Civil Services, 2nd ARC, NGOs/SHGs &amp; Welfare</div>
        </div>
      </div>
    </div>
    <div class="cover-art">
      <img src="${COVER_ART_URI}" alt="Indian Polity and Governance Cover Illustration" />
    </div>
    <footer class="cover-footer">
      <div>
        <div style="font-weight:800; color:#0b1e47; font-size:11pt;">NOTUTORR</div>
        <div style="font-size:8pt; color:#475569;">UPSC Civil Services Examination &mdash; Course Material Series</div>
      </div>
      <div style="text-align:right;">
        <div style="color:#0047b3; font-weight:700; font-size:9.5pt;">www.notutorr.com</div>
        <div style="font-size:7.6pt; color:#64748b;">Full Study Material &bull; Visual Revision &bull; 2015&ndash;2026 PYQs &bull; MCQs &amp; Mains</div>
      </div>
    </footer>
  </section>

  <section class="page">
    <header class="toc-header">
      <div style="display:flex; align-items:center; gap:3mm;"><img src="${LOGO_URI}" style="height:8.5mm;" alt="Notutorr" /><span style="font-size:8pt; font-weight:700; color:#475569; text-transform:uppercase;">UPSC CSE Course Material</span></div>
      <div style="font-size:8.5pt; font-weight:800; color:#0b1e47; text-transform:uppercase;">Section I: Indian Polity</div>
    </header>
    <div class="toc-body">
      <div class="toc-main">
        <div style="font-family:Georgia,serif; font-size:13pt; font-weight:700; color:#0b1e47; text-transform:uppercase;">Section I &mdash; Indian Polity</div>
        <div style="font-size:9.8pt; font-weight:700; color:#0047b3; border-bottom:1.5px solid #e2e8f0; padding-bottom:1.2mm; margin-bottom:2.8mm;">Contents &mdash; Modules 01, 02 &amp; 03 (Constitution, Federalism, Executive, Parliament &amp; Judiciary)</div>
        ${renderModuleBlock(polityModulesToc[0])}
        ${renderModuleBlock(polityModulesToc[1])}
        ${renderModuleBlock(polityModulesToc[2])}
      </div>
      <aside class="toc-notes"><div style="font-size:8.2pt; font-weight:700; color:#0b1e47; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div></aside>
    </div>
    <footer class="toc-footer">
      <div style="font-weight:700; color:#0b1e47;">Notutorr &bull; Indian Polity and Governance</div>
      <div style="color:#0047b3; font-weight:600;">www.notutorr.com</div>
      <div style="font-weight:700; color:#0b1e47;">Page 2</div>
    </footer>
  </section>

  <section class="page">
    <header class="toc-header">
      <div style="display:flex; align-items:center; gap:3mm;"><img src="${LOGO_URI}" style="height:8.5mm;" alt="Notutorr" /><span style="font-size:8pt; font-weight:700; color:#475569; text-transform:uppercase;">UPSC CSE Course Material</span></div>
      <div style="font-size:8.5pt; font-weight:800; color:#0b1e47; text-transform:uppercase;">Section I (Cont.) &amp; Section II: Governance</div>
    </header>
    <div class="toc-body">
      <div class="toc-main">
        <div style="font-family:Georgia,serif; font-size:13pt; font-weight:700; color:#0b1e47; text-transform:uppercase;">Section I (Polity) &amp; Section II (Governance in India)</div>
        <div style="font-size:9.8pt; font-weight:700; color:#b45309; border-bottom:1.5px solid #e2e8f0; padding-bottom:1.2mm; margin-bottom:2.8mm;">Contents &mdash; Module 04 (Bodies) &amp; Modules 05&ndash;06 (Governance, E-Governance, Civil Services &amp; Welfare)</div>
        ${renderModuleBlock(polityModulesToc[3])}
        ${renderModuleBlock(governanceModulesToc[0], '#b45309', '#fffbeb', '#78350f')}
        ${renderModuleBlock(governanceModulesToc[1], '#b45309', '#fffbeb', '#78350f')}
        <div style="margin-top:auto; border:1px solid #94a3b8; background:#f8fafc; padding:2.5mm 3.5mm; font-size:7.3pt; color:#334155;">
          <strong>Copyright &copy; by Notutorr.</strong> All rights reserved. Designed exclusively for UPSC CSE Prelims &amp; Mains GS Paper II preparation.
        </div>
      </div>
      <aside class="toc-notes"><div style="font-size:8.2pt; font-weight:700; color:#0b1e47; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div></aside>
    </div>
    <footer class="toc-footer">
      <div style="font-weight:700; color:#0b1e47;">Notutorr &bull; Indian Polity and Governance</div>
      <div style="color:#0047b3; font-weight:600;">www.notutorr.com</div>
      <div style="font-weight:700; color:#0b1e47;">Page 3</div>
    </footer>
  </section>
</body>
</html>`;

const htmlPath = path.join(SCRATCH_DIR, 'pg_ch00_contents.html');
fs.writeFileSync(htmlPath, tocHtmlPdf, 'utf-8');
const tmpPdf = path.join(os.tmpdir(), 'notutorr-pg-toc-' + Date.now() + '.pdf');
const prof = path.join(os.tmpdir(), 'notutorr-edge-pg-toc-' + Date.now());
execFileSync(EDGE_EXE, [
  '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
  `--user-data-dir=${prof}`, `--print-to-pdf=${tmpPdf}`,
  'file:///' + htmlPath.replace(/\\/g, '/').replace(/ /g, '%20'),
], { stdio: 'pipe', timeout: 60000 });

const pdfName = '00_Contents_Polity_and_Governance.pdf';
try { fs.copyFileSync(tmpPdf, path.join(PG_BASE_DIR, pdfName)); } catch {
  fs.copyFileSync(tmpPdf, path.join(PG_BASE_DIR, '00_Contents_Polity_and_Governance_Final.pdf'));
}
try { fs.copyFileSync(tmpPdf, path.join(PUB_PG_DIR, pdfName)); } catch {
  fs.copyFileSync(tmpPdf, path.join(PUB_PG_DIR, '00_Contents_Polity_and_Governance_Final.pdf'));
}
const pdfBytes = fs.statSync(tmpPdf).size;
try { fs.unlinkSync(tmpPdf); fs.rmSync(prof, { recursive: true, force: true }); } catch {}

const webTocHtml = `<h2>Indian Polity and Governance &mdash; Complete Two-Section Syllabus &amp; Contents</h2>
<p>Comprehensive 24-chapter UPSC CSE Prelims &amp; Mains GS Paper II curriculum divided into <strong>Section I: Indian Polity (Modules 01&ndash;04)</strong> and <strong>Section II: Governance in India (Modules 05&ndash;06)</strong> &mdash; aligned with M. Laxmikanth, P.M. Bakshi Constitution Bare Act, NCERTs, 2nd ARC Reports, and 2020&ndash;2026 Amendments &amp; Supreme Court rulings.</p>
${polityModulesToc.map(m => renderModuleBlock(m)).join('')}
${governanceModulesToc.map(m => renderModuleBlock(m, '#b45309', '#fffbeb', '#78350f')).join('')}`;

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
try {
  await pool.query(
    `INSERT INTO ls_chapters (id, module_id, subject_id, chapter_number, title, subheading, estimated_minutes, sort_order, status)
     VALUES ('polity-and-governance-m1-ch-00', 'polity-and-governance-mod-01', 'polity-and-governance', 0, 'Contents', 'Indian Polity & Governance — Complete Two-Section, 6-Module Syllabus Index & Cover', 10, 0, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, subheading = EXCLUDED.subheading, status = 'published', updated_at = NOW()`
  );
  await pool.query(
    `INSERT INTO ls_study_materials (id, subject_id, module_id, chapter_id, title, description, html_content, pdf_url, sort_order, status)
     VALUES ('polity-and-governance-m1-ch00-notes', 'polity-and-governance', 'polity-and-governance-mod-01', 'polity-and-governance-m1-ch-00', 'Contents: Indian Polity & Governance (6 Modules)', 'Vision-style syllabus index covering Section I (Polity, Modules 01–04) and Section II (Governance, Modules 05–06).', $1, $2, 1, 'published')
     ON CONFLICT (id) DO UPDATE SET html_content = EXCLUDED.html_content, pdf_url = EXCLUDED.pdf_url, status = 'published', updated_at = NOW()`,
    [webTocHtml, `/learning-space/polity-and-governance/${pdfName}`]
  );
  await pool.query(
    `INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload)
     VALUES ('polity-and-governance-m1-ch00-res-notes', 'polity-and-governance-m1-ch-00', 'notes', 'free', TRUE, $1::jsonb)
     ON CONFLICT (chapter_id, resource_type) DO UPDATE SET is_available = TRUE, payload = EXCLUDED.payload, updated_at = NOW()`,
    [JSON.stringify({ pdfDataUrl: `/learning-space/polity-and-governance/${pdfName}`, fileUrl: `/learning-space/polity-and-governance/${pdfName}` })]
  );
  console.log('PG_COVER_AND_CONTENTS_PDF_AND_DB_OK:', pdfBytes, 'bytes');
} finally {
  await pool.end();
}
