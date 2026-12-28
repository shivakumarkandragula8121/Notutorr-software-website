import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import pg from 'pg';

const EDGE_EXE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SCRATCH_DIR = 'C:/Users/ACER/.gemini/antigravity/brain/264231f4-b28f-46b3-aac8-4abf54d26c3a/scratch';
const CSAT_BASE_DIR = 'F:/My Projects/Notutorr Dashboard/Learning Space/CSAT';
const PUB_CSAT_DIR = 'F:/My Projects/Notutorr Dashboard/public/learning-space/csat';
const LOGO_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/Notutorr%20Logo.jpg';
const COVER_ART_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/public/learning-space/csat/images/csat_cover_art.jpg';

const MODULES = [
  {
    id: 'csat-mod-01',
    moduleNumber: 1,
    title: 'Module 1: Quantitative Aptitude & Data Interpretation',
    description: 'Complete Class X-to-UPSC conceptual mastery of Number System, Arithmetic, Algebra, Set Theory, P&C, Probability, Geometry, Mensuration, DI & Data Sufficiency.',
    localDir: `${CSAT_BASE_DIR}/Module_01_Quantitative_Aptitude_DI`,
    pubDir: `${PUB_CSAT_DIR}/module-1`,
    webBase: '/learning-space/csat/module-1',
    contentsFile: '00_Contents_CSAT_Module_01_Quantitative_Aptitude_DI.pdf',
    chapters: [
      ['1.', 'Number System I: Fundamentals, Primes, Divisibility, HCF & LCM', [
        ['1.1.', 'Classification of Numbers, Prime Testing (Root Algorithm), Co-Primes & Divisibility Rules (2 to 19)'],
        ['1.2.', 'Digit Reversal Identities (9|x-y|, 99|x-z|), Factors, Summation (Σn, Σn², Σn³), HCF & LCM Word Puzzles'],
      ]],
      ['2.', 'Number System II: Cyclicity, Unit Digit, Trailing Zeroes & Remainders', [
        ['2.1.', 'Power Cycles & Unit/Last-Two-Digit Shortcuts, Highest Power of a Prime in n! & Trailing Zeroes'],
        ['2.2.', 'Remainder Theorem, Negative Remainders, Euler/Fermat/Wilson/Chinese Remainder & Base Systems'],
      ]],
      ['3.', 'Percentage, Profit & Loss, Discount, Simple & Compound Interest', [
        ['3.1.', 'Fraction–Percentage Equivalents, Successive Changes, Election/Population & Tax/Consumption Problems'],
        ['3.2.', 'CP–SP–MP Chain, Dishonest Dealer Traps, Successive Discounts, SI vs. CI & Installment Logic'],
      ]],
      ['4.', 'Ratio, Proportion, Partnership, Averages, Ages & Mixtures–Alligations', [
        ['4.1.', 'Compound Ratios, Direct/Inverse Variation, Active vs. Sleeping Partnerships & Linear Age Equations'],
        ['4.2.', 'Weighted Averages, Deviation Method, Rule of Alligation & Repeated Dilution/Replacement Formula'],
      ]],
      ['5.', 'Time & Work, Pipes & Cisterns, Speed–Time–Distance, Trains & Boats', [
        ['5.1.', 'LCM Efficiency Method, Chain Rule (MDH), Alternate-Day Work, Wages & Inlet/Outlet Pipes'],
        ['5.2.', 'Relative Speed, Train Crossing Poles/Platforms, Circular Tracks, Races & Upstream/Downstream Boats'],
      ]],
      ['6.', 'Progressions (AP, GP, HP), Algebra & Set Theory (Venn Diagrams)', [
        ['6.1.', 'Arithmetic, Geometric & Harmonic Progressions, Infinite GP Sums & Algebraic Identities/Inequalities'],
        ['6.2.', 'Linear/Quadratic Word Problems, 2-Set & 3-Set Venn Diagrams, At-Least/At-Most Max–Min Overlap'],
      ]],
      ['7.', 'Permutation, Combination & Probability', [
        ['7.1.', 'Fundamental Counting Principle, Arrangements with Restrictions, Identical Objects, Circular & Stars-and-Bars'],
        ['7.2.', 'Classical & Complementary Probability, Conditional Probability, Bayes Logic, Dice/Cards/Balls & Derangements'],
      ]],
      ['8.', 'Geometry & Mensuration (2D & 3D)', [
        ['8.1.', 'Lines, Angles, Parallel Transversals, Triangles (Congruence/Similarity/Pythagoras), Circles & Polygons'],
        ['8.2.', '2D Areas/Perimeters & 3D Surface Area/Volume (Cube, Cuboid, Cylinder, Cone, Sphere, Frustum & Melting)'],
      ]],
      ['9.', 'Data Interpretation & Data Sufficiency', [
        ['9.1.', 'Rapid Approximation in Tables, Bar Graphs, Line Graphs, Pie Charts, Radar/Stacked Charts & Caselets'],
        ['9.2.', 'UPSC 2-Statement & 3-Statement Data Sufficiency Decision Tree & Uniqueness/Trap Verification'],
      ]],
    ],
  },
  {
    id: 'csat-mod-02',
    moduleNumber: 2,
    title: 'Module 2: Logical, Analytical & Non-Verbal Reasoning',
    description: 'High-ROI scoring mastery of Series, Missing Terms, Coding, Directions, Blood Relations, Clocks, Calendars, Cubes & Dice, Seating, Puzzles, Syllogism & Non-Verbal Reasoning.',
    localDir: `${CSAT_BASE_DIR}/Module_02_Logical_Analytical_Reasoning`,
    pubDir: `${PUB_CSAT_DIR}/module-2`,
    webBase: '/learning-space/csat/module-2',
    contentsFile: '00_Contents_CSAT_Module_02_Logical_Analytical_Reasoning.pdf',
    chapters: [
      ['1.', 'Number Series, Alphabetical Series, Missing Terms & Mathematical Operations', [
        ['1.1.', 'Multi-Level Difference, Prime/Square/Cube, Alternating & Wrong-Term Series + Matrix Missing Terms'],
        ['1.2.', 'Alphabetical Position EJOTY/Opposite-Pair Tricks & Symbol-Substitution BODMAS Operations'],
      ]],
      ['2.', 'Coding–Decoding, Direction Sense & Blood Relations', [
        ['2.1.', 'Letter-Shift, Reverse, Number/Symbol & Chinese/Substitution Coding + Multi-Step Direction & Shadow Geometry'],
        ['2.2.', 'Standard Family-Tree Notation, Coded Blood Relations & Pointing-to-a-Person Deduction'],
      ]],
      ['3.', 'Clocks, Calendars & Cubes–Dice', [
        ['3.1.', 'Clock Hand Angle Formula (|30H − 5.5M|), Coinciding/Right-Angle/Opposite Hands & Gaining/Losing Clocks'],
        ['3.2.', 'Odd-Day Calendar Method, Century Codes, Repeating Calendars, Painted Cube Cuts & Standard/Unfolded Dice'],
      ]],
      ['4.', 'Number Ranking, Ordering, Seating Arrangements & Complex Puzzles', [
        ['4.1.', 'Linear Rank, Position Interchange, Overlap Min/Max & Comparative Ordering Puzzles'],
        ['4.2.', 'Linear, Circular (Inward/Outward), Rectangular, Floor/Box & Multi-Attribute Distribution Puzzles'],
      ]],
      ['5.', 'Syllogism, Critical Reasoning & Interpersonal/Decision-Making Skills', [
        ['5.1.', 'Venn Diagram Syllogisms, Possibility Cases, Complementary Either–Or Pairs & Statement–Assumption/Conclusion'],
        ['5.2.', 'Course of Action, Cause–Effect, Administrative Decision-Making & Workplace Interpersonal Communication'],
      ]],
      ['6.', 'Non-Verbal & Visual Spatial Reasoning', [
        ['6.1.', 'Paper Cutting & Folding Symmetry, Mirror & Water Images (Alphanumeric & Geometric)'],
        ['6.2.', 'Embedded Figures, Figure Counting (Triangles/Squares/Rectangles) & Visual Pattern Completion'],
      ]],
    ],
  },
  {
    id: 'csat-mod-03',
    moduleNumber: 3,
    title: 'Module 3: Reading Comprehension & CSAT Exam Strategy',
    description: 'Precision critical-reading framework covering Assumption, Inference, Corollary, Implication, Crux, Tone, 6 UPSC Passage Domains, Vocabulary & 2-Hour Exam Execution Blueprint.',
    localDir: `${CSAT_BASE_DIR}/Module_03_Reading_Comprehension_Strategy`,
    pubDir: `${PUB_CSAT_DIR}/module-3`,
    webBase: '/learning-space/csat/module-3',
    contentsFile: '00_Contents_CSAT_Module_03_Reading_Comprehension_Strategy.pdf',
    chapters: [
      ['1.', 'Reading Comprehension I: Architecture, Core Terminology & Elimination Mastery', [
        ['1.1.', 'Strict UPSC Definitions: Assumption vs. Inference vs. Corollary vs. Implication vs. Crux & Message'],
        ['1.2.', 'The Negation Test, Scope-Creep Detection, Extreme-Word Traps & 10 Golden UPSC RC Elimination Rules'],
      ]],
      ['2.', 'Reading Comprehension II: Explicit, Implicit, Tone & 6 Recurring UPSC Passage Domains', [
        ['2.1.', 'Active Structural Reading of 150–350 Word Passages: Author’s Tone, Explicit vs. Implicit Traps & Close Options'],
        ['2.2.', 'Worked Dissections Across Economy, Environment, Governance, Science & Tech, Society & Philosophy/Ethics'],
      ]],
      ['3.', 'CSAT Exam Strategy, High-Frequency Vocabulary & Time-Management Blueprint', [
        ['3.1.', 'High-Frequency UPSC CSAT Vocabulary, Root-Word Families, Academic Connectors, Phrases & Idioms'],
        ['3.2.', 'The 3-Pass 120-Minute Attempt Strategy (Crossing 90+ Safely), Negative-Marking Math & Master Formula Compendium'],
      ]],
    ],
  },
];

for (const m of MODULES) {
  fs.mkdirSync(m.localDir, { recursive: true });
  fs.mkdirSync(m.pubDir, { recursive: true });
}

const renderChapterRows = (list) => list.map(([num, title, subs]) => `
  <div style="margin-bottom: 2.6mm;">
    <div style="display:flex; align-items:baseline; font-size:8.8pt; font-weight:700; color:#0f4c5c; margin-bottom:0.4mm;">
      <span style="min-width:7mm; color:#d97706;">${num}</span>
      <span>${title}</span>
    </div>
    ${subs.map(([sn, st]) => `
      <div style="display:flex; align-items:baseline; font-size:7.8pt; color:#1e293b; padding-left:6mm; margin-bottom:0.25mm;">
        <span style="min-width:8mm; color:#475569; font-weight:600;">${sn}</span>
        <span>${st}</span>
      </div>
    `).join('')}
  </div>
`).join('');

function buildModuleContentsHtml(m) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Notutorr — UPSC CSAT ${m.title}</title>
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
  .cover-title-block { padding: 9mm 16mm 5mm 16mm; }
  .cover-kicker { font-size:9.5pt; font-weight:800; color:#d97706; text-transform:uppercase; letter-spacing:1.6px; margin-bottom:2mm; }
  .cover-main-title { font-family: Georgia, serif; font-size: 27pt; font-weight: 700; color: #0f4c5c; margin: 0 0 3mm 0; line-height: 1.15; }
  .cover-subtitle { font-size: 10pt; color: #334155; margin: 0 0 4.5mm 0; line-height: 1.45; }
  .cover-accent { width: 34mm; height: 1.4mm; background: #d97706; border-radius: 2px; }
  .cover-art { flex: 1; padding: 3mm 16mm 8mm 16mm; display:flex; align-items:center; justify-content:center; }
  .cover-art img { width: 100%; max-height: 128mm; object-fit: cover; border-radius: 8px; border: 1.5px solid #cbd5e1; box-shadow: 0 4px 16px rgba(15,23,42,0.09); }
  .cover-footer { margin-top:auto; border-top:2px solid #0f4c5c; padding: 6mm 16mm 8mm 16mm; display:flex; justify-content:space-between; align-items:center; background:#f8fafc; }
  .toc-page { padding: 14mm 12mm 14mm 14mm; }
  .toc-header { display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #0f4c5c; padding-bottom:3mm; margin-bottom:4mm; }
  .toc-grid { width:100%; border-collapse:collapse; table-layout:fixed; flex:1; }
  .toc-grid td.left { width:85%; vertical-align:top; padding-right:4.5mm; }
  .toc-grid td.right { width:15%; vertical-align:top; border-left:1px dashed #cbd5e1; padding-left:3mm; }
  .toc-footer { margin-top:auto; border-top:1px solid #cbd5e1; padding-top:2.5mm; display:flex; justify-content:space-between; font-size:7.6pt; color:#475569; }
</style>
</head>
<body>
  <section class="page">
    <div class="cover-top-bar"></div>
    <div class="cover-header">
      <img class="cover-logo" src="${LOGO_URI}" alt="Notutorr" />
      <div>
        <div class="badge-pill">UPSC CSE PRELIMS PAPER II • CSAT</div>
        <div class="badge-sub">200 Marks • 80 Questions • Qualifying (33%)</div>
      </div>
    </div>
    <div class="cover-divider"></div>
    <div class="cover-title-block">
      <div class="cover-kicker">NOTUTORR UPSC COURSE MATERIAL • MODULE 0${m.moduleNumber}</div>
      <h1 class="cover-main-title">${m.title}</h1>
      <p class="cover-subtitle">${m.description}</p>
      <div class="cover-accent"></div>
    </div>
    <div class="cover-art">
      <img src="${COVER_ART_URI}" alt="UPSC CSAT Mastery Cover" />
    </div>
    <div class="cover-footer">
      <div>
        <div style="font-size:9.5pt; font-weight:800; color:#0f4c5c;">NOTUTORR PUBLICATION</div>
        <div style="font-size:7.8pt; color:#475569;">Logic-First Theory • Visual Diagrams • Worked Examples • 2015–2026 Verified PYQs</div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:8.5pt; font-weight:700; color:#d97706;">www.notutorr.com</div>
        <div style="font-size:7.5pt; color:#64748b;">Module 0${m.moduleNumber} of 03 • ${m.chapters.length} Platinum Chapters</div>
      </div>
    </div>
  </section>

  <section class="page toc-page" style="page-break-after:auto;">
    <div class="toc-header">
      <div style="display:flex; align-items:center; gap:3mm;">
        <img src="${LOGO_URI}" alt="Notutorr" style="height:9mm;" />
        <div>
          <div style="font-size:12pt; font-weight:800; color:#0f4c5c;">CONTENTS — ${m.title.toUpperCase()}</div>
          <div style="font-size:7.6pt; color:#64748b;">UPSC CSE Prelims Paper II (CSAT) • Complete Syllabus & Micro-Topics</div>
        </div>
      </div>
      <div class="badge-pill" style="font-size:7.4pt; padding:1.2mm 3mm;">MODULE 0${m.moduleNumber}</div>
    </div>
    <table class="toc-grid">
      <tbody>
        <tr>
          <td class="left">
            ${renderChapterRows(m.chapters)}
            <div style="margin-top:4mm; padding:3mm 3.5mm; background:#ecfeff; border-left:3px solid #0f4c5c; border-radius:4px; font-size:7.8pt; color:#0f172a;">
              <strong>CSAT Exam Benchmark (2023–2026 Standard):</strong> Every chapter includes first-principles derivations, non-formulaic logical shortcuts, visual SVG concept diagrams, worked UPSC-caliber examples, crisp Quick Revision sheets, 10 Prelims-caliber practice MCQs, and verified 2015–2026 official UPSC CSAT PYQs.
            </div>
          </td>
          <td class="right">
            <div style="font-size:7.8pt; font-weight:700; color:#0f4c5c; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div>
          </td>
        </tr>
      </tbody>
    </table>
    <div class="toc-footer">
      <span>Notutorr • UPSC CSE CSAT (Paper II)</span>
      <span style="color:#d97706; font-weight:600;">www.notutorr.com</span>
      <span>Contents • Module 0${m.moduleNumber}</span>
    </div>
  </section>
</body>
</html>`;
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });

try {
  for (const m of MODULES) {
    const html = buildModuleContentsHtml(m);
    const tmpHtml = path.join(SCRATCH_DIR, `csat_m${m.moduleNumber}_ch00_contents.html`);
    const localPdf = path.join(m.localDir, m.contentsFile);
    const pubPdf = path.join(m.pubDir, m.contentsFile);
    const webUrl = `${m.webBase}/${m.contentsFile}`;
    fs.writeFileSync(tmpHtml, html, 'utf-8');

    const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'notutorr-csat-toc-'));
    try {
      execFileSync(EDGE_EXE, [
        '--headless=new', '--disable-gpu', '--no-sandbox',
        `--user-data-dir=${tmpProfile}`,
        '--no-pdf-header-footer',
        `--print-to-pdf=${localPdf}`,
        `file:///${tmpHtml.replace(/\\/g, '/')}`,
      ], { stdio: 'pipe', timeout: 60000 });
    } finally {
      try { fs.rmSync(tmpProfile, { recursive: true, force: true }); } catch {}
    }
    fs.copyFileSync(localPdf, pubPdf);
    const pdfBytes = fs.statSync(localPdf).size;

    // Upsert ls_modules
    await pool.query(
      `INSERT INTO ls_modules (id, subject_id, module_number, title, description, sort_order, status)
       VALUES ($1, 'csat', $2, $3, $4, $5, 'published')
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title,
         description = EXCLUDED.description,
         sort_order = EXCLUDED.sort_order,
         status = 'published',
         updated_at = NOW()`,
      [m.id, String(m.moduleNumber).padStart(2, '0'), m.title, m.description, m.moduleNumber]
    );

    // Upsert Chapter 00 (Contents)
    const chId = `csat-m${m.moduleNumber}-ch-00`;
    const notesId = `csat-m${m.moduleNumber}-ch00-notes`;
    await pool.query(
      `INSERT INTO ls_chapters (id, module_id, subject_id, chapter_number, title, subheading, estimated_minutes, sort_order, status)
       VALUES ($1, $2, 'csat', 0, 'Contents & Syllabus Roadmap', $3, 15, 0, 'published')
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title, subheading = EXCLUDED.subheading, sort_order = 0, status = 'published', updated_at = NOW()`,
      [chId, m.id, `${m.title} — Complete Syllabus, Micro-Topics & Study Plan`]
    );

    const webHtml = `<div style="font-family:Segoe UI,Arial,sans-serif;">
      <h2 style="color:#0f4c5c;border-bottom:2px solid #0f4c5c;padding-bottom:6px;">${m.title}</h2>
      <p style="color:#334155;font-size:14px;">${m.description}</p>
      ${renderChapterRows(m.chapters)}
    </div>`;

    await pool.query(
      `INSERT INTO ls_study_materials (id, subject_id, module_id, chapter_id, title, description, html_content, pdf_url, sort_order, status)
       VALUES ($1, 'csat', $2, $3, $4, $5, $6, $7, 1, 'published')
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title, description = EXCLUDED.description, html_content = EXCLUDED.html_content, pdf_url = EXCLUDED.pdf_url, status = 'published', updated_at = NOW()`,
      [notesId, m.id, chId, `Contents — ${m.title}`, m.description, webHtml, webUrl]
    );

    console.log(`PUBLISHED_CSAT_M${m.moduleNumber}_CONTENTS_OK pdfBytes=${pdfBytes} url=${webUrl}`);
  }
} finally {
  await pool.end();
}
