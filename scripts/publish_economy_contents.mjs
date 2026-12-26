import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import pg from 'pg';

const EDGE_EXE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SCRATCH_DIR = 'C:/Users/ACER/.gemini/antigravity/brain/264231f4-b28f-46b3-aac8-4abf54d26c3a/scratch';
const ECON_BASE_DIR = 'F:/My Projects/Notutorr Dashboard/Learning Space/Economy';
const PUB_ECON_DIR = 'F:/My Projects/Notutorr Dashboard/public/learning-space/economy';
const LOGO_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/Notutorr%20Logo.jpg';
const COVER_ART_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/public/learning-space/economy/images/economy_cover_art.jpg';

fs.mkdirSync(SCRATCH_DIR, { recursive: true });
fs.mkdirSync(ECON_BASE_DIR, { recursive: true });
fs.mkdirSync(PUB_ECON_DIR, { recursive: true });

const chaptersPart1 = [
  ['1.', 'Introduction to Economics & National Income Accounting (Ramesh Singh Ch. 1 + NCERT XII Micro & Macro)', [
    ['1.1.', 'Microeconomics Essentials (Demand/Supply, Elasticity, Giffen/Veblen/Public Goods, Market Structures) & Keynesian Multiplier'],
    ['1.2.', 'National Income Accounting: Circular Flow, GDP, GNP, NDP, NNP, GVA vs. GDP, Nominal vs. Real GDP, Deflator & Green GDP'],
  ]],
  ['2.', 'Economic Growth, Development, Inclusive Growth & Happiness (Ramesh Singh Ch. 2 + Vision VAM)', [
    ['2.1.', 'Growth vs. Development, Structural vs. Cyclical Growth, Inclusive Growth, Gini Coefficient, Lorenz Curve & Backwash/Spread Effects'],
    ['2.2.', 'Measuring Development: HDI, IHDI, GII, Multidimensional Poverty Index (MPI), Gross National Happiness & World Happiness Report'],
  ]],
  ['3.', 'Evolution of the Indian Economy (Ramesh Singh Ch. 3 + NCERT XI Ch. 1 & 10)', [
    ['3.1.', 'Indian Economy on the Eve of Independence, Post-1947 Mixed Economy, Prime Mover Debate (Industry vs. Agriculture) & IPR 1956'],
    ['3.2.', 'Structural Transformation (Primary to Services Leapfrog) & Comparative Development: India vs. China vs. Pakistan'],
  ]],
  ['4.', 'Economic Planning in India & NITI Aayog (Ramesh Singh Ch. 4–5 + Vision VAM)', [
    ['4.1.', 'Types of Planning (Indicative vs. Imperative), Pre-Independence Plans (Bombay/Gandhian/People’s) & Five-Year Plans (1st–12th)'],
    ['4.2.', 'NITI Aayog vs. Planning Commission, Cooperative & Competitive Federalism, Aspirational Districts & Vision Viksit Bharat 2047'],
  ]],
  ['5.', 'Economic Reforms: 1991 LPG, Disinvestment & New Generation Reforms (Ramesh Singh Ch. 6)', [
    ['5.1.', '1991 BoP Crisis, Washington Consensus, Liberalisation–Privatisation–Globalisation (LPG) & Industrial Delicensing'],
    ['5.2.', 'Disinvestment & Strategic Sale (DIPAM), Maharatna/Navratna CPSEs, Second-Generation Factor Market Reforms & IBC/GST'],
  ]],
  ['6.', 'Inflation, Price Indices & Business Cycles (Ramesh Singh Ch. 7 + Mrunal + Sriram)', [
    ['6.1.', 'Demand-Pull vs. Cost-Push, Core/Headline/Skewflation/Stagflation/Deflation, Phillips Curve & Base Effect'],
    ['6.2.', 'CPI (Combined/Rural/Urban), WPI, IIP, GDP Deflator, Inflation Targeting (4% ± 2%) & Business Cycles (Recession, Recovery, Boom)'],
  ]],
  ['7.', 'Indian Agriculture: Land Reforms, Cropping Patterns, Irrigation, E-Tech & Animal Rearing (Ramesh Singh Ch. 8A)', [
    ['7.1.', 'Land Reforms, Conclusive Titling (SVAMITVA), Cropping Patterns, Irrigation Systems (PMKSY) & E-Technology in Aid of Farmers'],
    ['7.2.', 'Agricultural Credit (KCC, NABARD, PMFBY), Green/Evergreen Revolution, Natural Farming (ZBNF) & Economics of Animal Rearing'],
  ]],
  ['8.', 'Food Management: MSP, Farm Subsidies, PDS, Storage/Marketing & Food Processing (Ramesh Singh Ch. 8B)', [
    ['8.1.', 'MSP (CACP: A2, A2+FL, C2), Farm Subsidies (Input vs. Direct), FCI, Buffer Stocks, PDS, ONORC & National Food Security Act'],
    ['8.2.', 'Agricultural Marketing (APMC, e-NAM, FPOs), Storage/Cold-Chain & Food Processing (Upstream–Downstream, Mega Food Parks)'],
  ]],
  ['9.', 'Industry, Infrastructure & Investment Models (Ramesh Singh Ch. 9 + Vision VAM)', [
    ['9.1.', 'Industrial Policies, MSMEs, Start-up India, Make in India, PLI Scheme, Ease of Doing Business & National Monetisation Pipeline'],
    ['9.2.', 'Infrastructure (Energy, Roads, Rail, Ports, Aviation, Digital) & Investment Models (PPP: BOT, BOOT, HAM, EPC, TOT, VGF, InvITs)'],
  ]],
  ['10.', 'Services Sector in India (Ramesh Singh Ch. 10)', [
    ['10.1.', 'Services-Led Growth, IT/BPM & Global Capability Centres (GCCs), Digital Public Infrastructure (DPI), FinTech & Space Economy'],
    ['10.2.', 'Tourism, Healthcare, Logistics & Global Trade in Services (WTO GATS Modes 1–4, India’s Services Export Advantage)'],
  ]],
];

const chaptersPart2 = [
  ['11.', 'Indian Financial Market & Money Market Architecture (Ramesh Singh Ch. 11 + Mrunal)', [
    ['11.1.', 'Organised vs. Unorganised Financial System, Financial Intermediaries, Regulators (RBI, SEBI, IRDAI, PFRDA, IFSCA) & FSDC'],
    ['11.2.', 'Money Market Instruments: Call/Notice Money, Treasury Bills (T-Bills), CMBs, Commercial Paper (CP), CDs, Repo & Tri-Party Repo'],
  ]],
  ['12.', 'Banking in India, RBI & Monetary Policy (Ramesh Singh Ch. 12 + NCERT XII Macro)', [
    ['12.1.', 'Money Supply (M0–M4), Money Multiplier, RBI & MPC, Quantitative Tools (Repo, SDF, MSF, CRR, SLR, OMO, MSS) & CBDC (e₹)'],
    ['12.2.', 'SCBs, RRBs, Co-operatives, SFBs, Payments Banks, NBFCs, AIFIs; NPAs, IBC 2016, NARCL, PCA, Basel III & Financial Inclusion (UPI)'],
  ]],
  ['13.', 'Insurance & Pension Sector in India (Ramesh Singh Ch. 13)', [
    ['13.1.', 'Life vs. General Insurance, LIC, IRDAI Reforms (Bima Sugam, 100% FDI), Insurance Penetration/Density & PMJJBY/PMSBY/PMFBY'],
    ['13.2.', 'Pension Architecture: PFRDA, National Pension System (NPS), Atal Pension Yojana (APY), OPS vs. NPS vs. Unified Pension Scheme (UPS)'],
  ]],
  ['14.', 'Security & Capital Market in India (Ramesh Singh Ch. 14 + Mrunal)', [
    ['14.1.', 'Primary vs. Secondary Markets (IPO, FPO, Rights, QIP), Equity vs. Debt/Bonds (G-Secs, Green Bonds, Masala Bonds, Yield–Price)'],
    ['14.2.', 'SEBI, Stock Exchanges (BSE/NSE, Sensex/Nifty, T+0/T+1), Mutual Funds, Derivatives, REITs/InvITs, AIFs & GIFT City (IFSCA)'],
  ]],
  ['15.', 'External Sector in India: BoP, Exchange Rate, Forex, FDI/FPI & Trade (Ramesh Singh Ch. 15 + NCERT XII)', [
    ['15.1.', 'Balance of Payments (Current vs. Capital Account), CAD & Twin Deficit, FDI vs. FPI, ECBs, FEMA & External Debt'],
    ['15.2.', 'Exchange Rate (Fixed, Floating, Managed Float, NEER/REER, Depreciation vs. Devaluation), Rupee Convertibility & Forex Reserves'],
  ]],
  ['16.', 'International Economic Organisations, WTO & Regional Trade Agreements (Ramesh Singh Ch. 16 + Mrunal)', [
    ['16.1.', 'Bretton Woods Twins: IMF (SDRs, Quotas) & World Bank Group (IBRD, IDA, IFC, MIGA, ICSID); ADB, AIIB & NDB (BRICS)'],
    ['16.2.', 'WTO (AoA Amber/Blue/Green Box, Peace Clause, TRIPS, TRIMS, Dispute Settlement) & Trade Blocs (PTA, FTA, Customs Union, India’s FTAs)'],
  ]],
  ['17.', 'Tax Structure in India, GST Architecture & Fiscal Federalism (Ramesh Singh Ch. 17)', [
    ['17.1.', 'Direct vs. Indirect Taxes, Tax Buoyancy/Elasticity, Laffer Curve, Corporate/Income Tax Reforms, GAAR, BEPS & Pillar Two'],
    ['17.2.', 'GST Architecture (CGST/SGST/IGST, GST Council, ITC, Cess) & Fiscal Federalism (15th & 16th Finance Commission Devolution)'],
  ]],
  ['18.', 'Public Finance, Government Budgeting & Fiscal Policy (Ramesh Singh Ch. 18 + Vision VAM)', [
    ['18.1.', 'Constitutional Budget Process (Art. 112, 266, 267), Revenue vs. Capital Accounts, Budget Types (Gender, Outcome, Zero-Based)'],
    ['18.2.', 'Fiscal, Revenue, Effective Revenue & Primary Deficits, FRBM Act (N.K. Singh Committee), Crowding Out, Public Debt & Deficit Financing'],
  ]],
  ['19.', 'Sustainability, Climate Change & Climate Finance: India and the World (Ramesh Singh Ch. 19)', [
    ['19.1.', 'Green Economy, Circular Economy, Green GDP (Dasgupta Committee), Carbon Credit Trading Scheme (CCTS) & EU CBAM Impact'],
    ['19.2.', 'Climate Finance (GCF, Loss & Damage, NCQG), Sovereign Green Bonds, ESG/BRSR, Energy Transition & India’s Net-Zero 2070'],
  ]],
  ['20.', 'Human Development, Poverty, Unemployment & Burning Socio-Economic Issues (Ramesh Singh Ch. 20–21)', [
    ['20.1.', 'Poverty Estimation (Alagh to Rangarajan & MPI), Unemployment & PLFS, Informalisation, Gig Economy, UBI & Demographic Dividend'],
    ['20.2.', 'Social Sector Infrastructure (Education NEP 2020, Health Ayushman Bharat), Women’s LFPR & Consumer Rights (COPRA 2019/CCPA)'],
  ]],
];

const renderChapterRows = (list) => list.map(([num, title, subs]) => `
  <div style="margin-bottom: 2.5mm;">
    <div style="display:flex; align-items:baseline; font-size:8.65pt; font-weight:700; color:#064e3b; margin-bottom:0.35mm;">
      <span style="min-width:7.5mm; color:#b45309;">${num}</span>
      <span>${title}</span>
    </div>
    ${subs.map(([sn, st]) => `
      <div style="display:flex; align-items:baseline; font-size:7.65pt; color:#1e293b; padding-left:6.5mm; margin-bottom:0.25mm;">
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
<title>Notutorr — Indian Economy Contents</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { margin: 0; padding: 0; font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; background: #ffffff; }
  .page { width: 210mm; height: 297mm; position: relative; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
  .cover-top-bar { height: 7mm; background: linear-gradient(90deg, #064e3b 0%, #0f766e 62%, #b45309 100%); }
  .cover-header { display:flex; justify-content:space-between; align-items:center; padding: 9mm 16mm 5mm 16mm; }
  .cover-logo { height: 15mm; width: auto; }
  .badge-pill { background:#fffbeb; color:#92400e; border:1px solid #fde68a; font-size:8.5pt; font-weight:800; padding:1.6mm 4mm; border-radius:4px; text-transform:uppercase; letter-spacing:0.6px; }
  .badge-sub { font-size:7.6pt; color:#64748b; text-align:right; margin-top:1.5mm; font-weight:600; }
  .cover-divider { margin: 0 16mm; height: 1px; background: #cbd5e1; }
  .cover-title-block { padding: 10mm 16mm 6mm 16mm; }
  .cover-kicker { font-size:9.5pt; font-weight:800; color:#b45309; text-transform:uppercase; letter-spacing:1.6px; margin-bottom:2mm; }
  .cover-main-title { font-family: Georgia, serif; font-size: 32pt; font-weight: 700; color: #064e3b; margin: 0 0 3mm 0; line-height: 1.12; }
  .cover-subtitle { font-size: 10.3pt; color: #334155; margin: 0 0 4.5mm 0; line-height: 1.45; }
  .cover-accent { width: 34mm; height: 1.4mm; background: #b45309; border-radius: 2px; }
  .cover-art { flex: 1; padding: 3mm 16mm 8mm 16mm; display:flex; align-items:center; justify-content:center; }
  .cover-art img { width: 100%; max-height: 132mm; object-fit: cover; border-radius: 8px; border: 1.5px solid #cbd5e1; box-shadow: 0 4px 16px rgba(15,23,42,0.09); }
  .cover-footer { margin-top:auto; border-top:2px solid #064e3b; padding: 6mm 16mm 8mm 16mm; display:flex; justify-content:space-between; align-items:center; background:#f8fafc; }
  .toc-header { height:15mm; padding:0 12mm; border-bottom:1.5px solid #064e3b; display:flex; justify-content:space-between; align-items:center; }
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
        <div class="badge-pill">UPSC CSE &bull; GS Paper III &amp; Prelims</div>
        <div class="badge-sub">General Studies Course Material &bull; 20 Comprehensive Chapters</div>
      </div>
    </header>
    <div class="cover-divider"></div>
    <div class="cover-title-block">
      <div class="cover-kicker">UPSC Civil Services General Studies (Prelims &amp; Mains)</div>
      <h1 class="cover-main-title">Indian Economy</h1>
      <p class="cover-subtitle">100% Aligned with Ramesh Singh (Ch. 1&ndash;21), NCERT Class IX&ndash;XII (Micro, Macro &amp; Indian Economic Development), Sanjiv Verma, Mrunal Conceptual Frameworks, Vision IAS GS-III Value Addition &amp; Economic Survey / Union Budget Trends</p>
      <div class="cover-accent"></div>
    </div>
    <div class="cover-art">
      <img src="${COVER_ART_URI}" alt="Indian Economy Cover Illustration" />
    </div>
    <footer class="cover-footer">
      <div>
        <div style="font-weight:800; color:#064e3b; font-size:11pt;">NOTUTORR</div>
        <div style="font-size:8pt; color:#475569;">UPSC Civil Services Examination &mdash; General Studies Series</div>
      </div>
      <div style="text-align:right;">
        <div style="color:#b45309; font-weight:700; font-size:9.5pt;">www.notutorr.com</div>
        <div style="font-size:7.6pt; color:#64748b;">Full Study Material &bull; Maps &amp; Economic Curves &bull; Verified 2015&ndash;2026 PYQs &bull; MCQs &amp; Mains</div>
      </div>
    </footer>
  </section>

  <section class="page">
    <header class="toc-header">
      <div style="display:flex; align-items:center; gap:3mm;"><img src="${LOGO_URI}" style="height:8.5mm;" alt="Notutorr" /><span style="font-size:8pt; font-weight:700; color:#475569; text-transform:uppercase;">UPSC CSE GS Course Material</span></div>
      <div style="font-size:8.5pt; font-weight:800; color:#064e3b; text-transform:uppercase;">Indian Economy</div>
    </header>
    <div class="toc-body">
      <div class="toc-main">
        <div style="font-family:Georgia,serif; font-size:13.5pt; font-weight:700; color:#064e3b; text-transform:uppercase;">Indian Economy</div>
        <div style="font-size:10pt; font-weight:700; color:#b45309; border-bottom:1.5px solid #e2e8f0; padding-bottom:1.2mm; margin-bottom:4mm;">Contents &mdash; Chapters 1 to 10 (Ramesh Singh Ch. 1&ndash;10 + NCERT IX&ndash;XII + Vision VAM)</div>
        ${renderChapterRows(chaptersPart1)}
      </div>
      <aside class="toc-notes"><div style="font-size:8.2pt; font-weight:700; color:#064e3b; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div></aside>
    </div>
    <footer class="toc-footer">
      <div style="font-weight:700; color:#064e3b;">Notutorr &bull; Indian Economy</div>
      <div style="color:#b45309; font-weight:600;">www.notutorr.com</div>
      <div style="font-weight:700; color:#064e3b;">Page 2</div>
    </footer>
  </section>

  <section class="page">
    <header class="toc-header">
      <div style="display:flex; align-items:center; gap:3mm;"><img src="${LOGO_URI}" style="height:8.5mm;" alt="Notutorr" /><span style="font-size:8pt; font-weight:700; color:#475569; text-transform:uppercase;">UPSC CSE GS Course Material</span></div>
      <div style="font-size:8.5pt; font-weight:800; color:#064e3b; text-transform:uppercase;">Indian Economy</div>
    </header>
    <div class="toc-body">
      <div class="toc-main">
        <div style="font-size:10pt; font-weight:700; color:#b45309; border-bottom:1.5px solid #e2e8f0; padding-bottom:1.2mm; margin-bottom:4mm;">Contents (Continued) &mdash; Chapters 11 to 20 (Ramesh Singh Ch. 11&ndash;21 + NCERT XII Macro)</div>
        ${renderChapterRows(chaptersPart2)}
        <div style="margin-top:auto; border:1px solid #94a3b8; background:#f8fafc; padding:3mm 4mm; font-size:7.4pt; color:#334155;">
          <strong>Copyright &copy; by Notutorr.</strong> All rights reserved. Designed exclusively for UPSC CSE General Studies Prelims &amp; Mains GS Paper III preparation.
        </div>
      </div>
      <aside class="toc-notes"><div style="font-size:8.2pt; font-weight:700; color:#064e3b; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div></aside>
    </div>
    <footer class="toc-footer">
      <div style="font-weight:700; color:#064e3b;">Notutorr &bull; Indian Economy</div>
      <div style="color:#b45309; font-weight:600;">www.notutorr.com</div>
      <div style="font-weight:700; color:#064e3b;">Page 3</div>
    </footer>
  </section>
</body>
</html>`;

const htmlPath = path.join(SCRATCH_DIR, 'economy_ch00_contents.html');
fs.writeFileSync(htmlPath, tocHtmlPdf, 'utf-8');
const tmpPdf = path.join(os.tmpdir(), 'notutorr-econ-toc-' + Date.now() + '.pdf');
const prof = path.join(os.tmpdir(), 'notutorr-edge-econ-toc-' + Date.now());
execFileSync(EDGE_EXE, [
  '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
  `--user-data-dir=${prof}`, `--print-to-pdf=${tmpPdf}`,
  'file:///' + htmlPath.replace(/\\/g, '/').replace(/ /g, '%20'),
], { stdio: 'pipe', timeout: 60000 });

const pdfName = '00_Contents_Indian_Economy.pdf';
try { fs.copyFileSync(tmpPdf, path.join(ECON_BASE_DIR, pdfName)); } catch {
  fs.copyFileSync(tmpPdf, path.join(ECON_BASE_DIR, '00_Contents_Indian_Economy_Final.pdf'));
}
try { fs.copyFileSync(tmpPdf, path.join(PUB_ECON_DIR, pdfName)); } catch {}
const pdfBytes = fs.statSync(tmpPdf).size;
try { fs.unlinkSync(tmpPdf); fs.rmSync(prof, { recursive: true, force: true }); } catch {}

const webTocHtml = `<h2>Indian Economy &mdash; Complete 20-Chapter GS Syllabus &amp; Contents</h2>
<p>Focused strictly on <strong>UPSC CSE General Studies Prelims &amp; Mains GS Paper III</strong> (100% aligned with Ramesh Singh Ch. 1&ndash;21, NCERT Class IX&ndash;XII Micro, Macro &amp; Indian Economic Development, Sanjiv Verma, Mrunal Notes &amp; 12 Vision IAS VAM booklets &mdash; flat 20-chapter layout without modules).</p>
${renderChapterRows([...chaptersPart1, ...chaptersPart2])}`;

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
try {
  await pool.query(
    `INSERT INTO ls_subjects (id, name, paper_name, paper_number, paper_code, prelims_weightage_marks, mains_weightage_marks, estimated_hours, description, sort_order, is_published, status, is_active, track, exam_scope)
     VALUES ('economy', 'Economy', 'GS Paper 3', 'Paper 3', 'GS Paper 3', '~35-45 Marks', '~90-110 Marks', 60.0, 'Complete UPSC CSE General Studies Indian Economy in 20 Chapters — 100% aligned with Ramesh Singh (Ch. 1–21), NCERT Class IX–XII (Micro, Macro & IED), Sanjiv Verma, Mrunal Notes & Vision IAS GS-III.', 2, TRUE, 'published', TRUE, 'study-material', 'UPSC_CSE')
     ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, status = 'published', is_published = TRUE, is_active = TRUE, updated_at = NOW()`
  );
  await pool.query(
    `INSERT INTO ls_modules (id, subject_id, module_number, title, description, sort_order, status)
     VALUES ('economy-mod-01', 'economy', 1, 'Indian Economy (Chapters 01–20)', 'Complete UPSC CSE General Studies Indian Economy — Ramesh Singh (Ch. 1–21), NCERT IX–XII Micro/Macro/IED, Mrunal & Vision IAS GS-III.', 1, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, status = 'published', updated_at = NOW()`
  );
  await pool.query(
    `INSERT INTO ls_chapters (id, module_id, subject_id, chapter_number, title, subheading, estimated_minutes, sort_order, status)
     VALUES ('economy-m1-ch-00', 'economy-mod-01', 'economy', 0, 'Contents', 'Indian Economy (GS Paper III & Prelims) — Complete 20-Chapter Ramesh Singh-Aligned Syllabus Index & Cover', 10, 0, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, subheading = EXCLUDED.subheading, status = 'published', updated_at = NOW()`
  );
  await pool.query(
    `INSERT INTO ls_study_materials (id, subject_id, module_id, chapter_id, title, description, html_content, pdf_url, sort_order, status)
     VALUES ('economy-m1-ch00-notes', 'economy', 'economy-mod-01', 'economy-m1-ch-00', 'Contents: Indian Economy (20 Chapters)', 'Vision-style syllabus index covering Chapters 1 to 20 of Indian Economy aligned with Ramesh Singh & NCERT IX–XII.', $1, $2, 1, 'published')
     ON CONFLICT (id) DO UPDATE SET html_content = EXCLUDED.html_content, pdf_url = EXCLUDED.pdf_url, status = 'published', updated_at = NOW()`,
    [webTocHtml, `/learning-space/economy/${pdfName}`]
  );
  await pool.query(
    `INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload)
     VALUES ('economy-m1-ch00-res-notes', 'economy-m1-ch-00', 'notes', 'free', TRUE, $1::jsonb)
     ON CONFLICT (chapter_id, resource_type) DO UPDATE SET is_available = TRUE, payload = EXCLUDED.payload, updated_at = NOW()`,
    [JSON.stringify({ pdfDataUrl: `/learning-space/economy/${pdfName}`, fileUrl: `/learning-space/economy/${pdfName}` })]
  );
  console.log('ECONOMY_20CH_CONTENTS_OK:', pdfBytes, 'bytes');
} finally {
  await pool.end();
}
