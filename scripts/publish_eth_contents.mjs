import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import pg from 'pg';

const EDGE_EXE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SCRATCH_DIR = 'C:/Users/ACER/.gemini/antigravity/brain/264231f4-b28f-46b3-aac8-4abf54d26c3a/scratch';
const ETH_BASE_DIR = 'F:/My Projects/Notutorr Dashboard/Learning Space/Ethics and Integrity';
const PUB_ETH_DIR = 'F:/My Projects/Notutorr Dashboard/public/learning-space/ethics-and-integrity';
const LOGO_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/Notutorr%20Logo.jpg';
const COVER_ART_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/public/learning-space/ethics-and-integrity/images/eth_cover_art.jpg';

fs.mkdirSync(SCRATCH_DIR, { recursive: true });
fs.mkdirSync(ETH_BASE_DIR, { recursive: true });
fs.mkdirSync(PUB_ETH_DIR, { recursive: true });

const chaptersToc = [
  ['1.', 'Ethics and Human Interface: Essence, Determinants, Theories & Human Values', [
    ['1.1.', 'Ethics vs. Morality vs. Law; Essence, Determinants, Consequences & Normative Ethical Theories'],
    ['1.2.', 'Private vs. Public Relationships; Human Values & Role of Family, Society and Educational Institutions'],
  ]],
  ['2.', 'Lessons from the Lives and Teachings of Great Leaders, Reformers & Administrators', [
    ['2.1.', 'Great Leaders & Social Reformers (Gandhi, Ambedkar, Vivekananda, Phule, Raja Ram Mohan Roy, Mandela, MLK Jr.)'],
    ['2.2.', 'Exemplary Indian Administrators (Sardar Patel, T.N. Seshan, E. Sreedharan, Verghese Kurien, Armstrong Pame, Satyendra Dubey)'],
  ]],
  ['3.', 'Attitude: Content, Structure, Function, Social Influence, Persuasion & Nudges', [
    ['3.1.', 'CAB Structure, Katz’s Functions, Cognitive Dissonance, Moral & Political Attitudes'],
    ['3.2.', 'Social Influence (Conformity, Compliance, Obedience), Persuasion (ELM, Cialdini) & Behavioural Nudges (Thaler)'],
  ]],
  ['4.', 'Aptitude and Foundational Values for Civil Service (Nolan Principles & 2nd ARC)', [
    ['4.1.', 'Aptitude vs. Attitude vs. Intelligence; Nolan Committee’s 7 Principles of Public Life & 2nd ARC 4th Report'],
    ['4.2.', 'Integrity, Impartiality, Non-Partisanship, Objectivity, Dedication to Public Service, Empathy, Tolerance & Compassion'],
  ]],
  ['5.', 'Emotional Intelligence: Models, Measurement & Application in Governance', [
    ['5.1.', 'Mayer–Salovey Ability Model, Daniel Goleman’s 5 Pillars, EQ vs. IQ & Measurement/Cultivation of EI'],
    ['5.2.', 'EI in Public Administration (Crisis Management, Disaster Relief, Public Protests, Political–Bureaucratic Conflict)'],
  ]],
  ['6.', 'Western Moral Thinkers and Philosophers (Socrates to Hannah Arendt)', [
    ['6.1.', 'Classical Greek (Socrates, Plato, Aristotle) & Modern/Enlightenment (Machiavelli, Social Contract, Kant, Bentham & Mill)'],
    ['6.2.', 'Contemporary Moral Philosophy (John Rawls’ Theory of Justice & Veil of Ignorance, Hannah Arendt’s Banality of Evil, Peter Singer)'],
  ]],
  ['7.', 'Indian Moral Thinkers, Traditions and Philosophers (Bhagavad Gita to Amartya Sen)', [
    ['7.1.', 'Classical Indian Traditions (Bhagavad Gita — Nishkama Karma, Buddhism, Jainism, Kautilya, Thiruvalluvar & Ashoka’s Dhamma)'],
    ['7.2.', 'Modern Indian Thinkers (Vivekananda, Tagore, Gandhi’s Seven Sins & Talisman, Ambedkar’s Constitutional Morality, Amartya Sen)'],
  ]],
  ['8.', 'Public/Civil Service Values, Ethical Dilemmas & Sources of Ethical Guidance', [
    ['8.1.', 'Status & Problems of Ethics in Public Administration; Ethical Dilemmas in Government & Private Institutions'],
    ['8.2.', 'Laws, Rules, Regulations & Conscience (Crisis of Conscience); Accountability & Strengthening Ethical Governance'],
  ]],
  ['9.', 'Ethical Issues in International Relations, Funding & Corporate Governance', [
    ['9.1.', 'Ethics in International Relations (Realism vs. Cosmopolitanism, Climate/Vaccine Justice) & Ethics of International Funding'],
    ['9.2.', 'Corporate Governance (Cadbury & Kotak Committees, Independent Directors, CSR Sec. 135, ESG & Crony Capitalism)'],
  ]],
  ['10.', 'Probity in Governance — I: Philosophical Basis, RTI, Codes & Citizen’s Charters', [
    ['10.1.', 'Concept of Public Service & Philosophical Basis of Probity; Transparency & RTI Act 2005 (2019 Amendment, Sec. 4, OSA)'],
    ['10.2.', 'Code of Ethics vs. Code of Conduct (AIS Conduct Rules, Draft Public Services Bill), Citizen’s Charters & Sevottam'],
  ]],
  ['11.', 'Probity in Governance — II: Work Culture, Service Delivery, Public Funds & Corruption', [
    ['11.1.', 'Work Culture (Mission Karmayogi, Lateral Entry), Quality of Service Delivery (e-Governance, DBT, CPGRAMS) & Public Funds (CAG/Social Audit)'],
    ['11.2.', 'Challenges of Corruption (Coercive vs. Collusive, PCA 1988/2018, Lokpal, CVC, Whistleblowers Protection & 2nd ARC)'],
  ]],
  ['12.', 'Contemporary Applied Ethics: AI, Data, Media, Bioethics, Environment & Social Ethics', [
    ['12.1.', 'AI & Data Ethics (Algorithmic Bias, Deepfakes, Surveillance vs. Privacy) & Media Ethics (Paid News, Trial by Media)'],
    ['12.2.', 'Bioethics (CRISPR, Surrogacy, Euthanasia, Organ Trade), Environmental Ethics (Ecocentrism) & Social/Gender Ethics'],
  ]],
  ['13.', 'Case Study Mastery — I: Administrative, Conflict of Interest, Whistleblowing & Corruption', [
    ['13.1.', '5-Step UPSC Case Study Solving Architecture (Facts, Stakeholders, Ethical Dilemmas, Options Matrix & Defensible Action)'],
    ['13.2.', 'Solved UPSC-Caliber Case Studies: Conflict of Interest, Public Procurement, Whistleblowing, Political Pressure & Healthcare Triage'],
  ]],
  ['14.', 'Case Study Mastery — II: Disaster Relief, Public Protest, Corporate, Environment & Social Justice', [
    ['14.1.', 'Solved UPSC-Caliber Case Studies: Disaster Resource Allocation, Law & Order Protests, Corporate Pollution & Land Acquisition'],
    ['14.2.', 'Solved UPSC-Caliber Case Studies: Tribal/Forest Rights vs. Development, Gender/Caste Inclusion & Tech Surveillance Dilemmas'],
  ]],
];

const renderChapterRows = (list) => list.map(([num, title, subs]) => `
  <div style="margin-bottom: 1.6mm;">
    <div style="display:flex; align-items:baseline; font-size:8.0pt; font-weight:700; color:#6b1d4a; margin-bottom:0.25mm;">
      <span style="min-width:6.5mm; color:#b45309;">${num}</span>
      <span>${title}</span>
    </div>
    ${subs.map(([sn, st]) => `
      <div style="display:flex; align-items:baseline; font-size:7.1pt; color:#1e293b; padding-left:5.5mm; margin-bottom:0.15mm;">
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
<title>Notutorr — Ethics, Integrity & Aptitude Contents</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { margin: 0; padding: 0; font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; background: #ffffff; }
  .page { width: 210mm; height: 297mm; position: relative; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
  .cover-top-bar { height: 7mm; background: linear-gradient(90deg, #6b1d4a 0%, #9d174d 62%, #b45309 100%); }
  .cover-header { display:flex; justify-content:space-between; align-items:center; padding: 9mm 16mm 5mm 16mm; }
  .cover-logo { height: 15mm; width: auto; }
  .badge-pill { background:#fdf2f8; color:#6b1d4a; border:1px solid #fbcfe8; font-size:8.5pt; font-weight:800; padding:1.6mm 4mm; border-radius:4px; text-transform:uppercase; letter-spacing:0.6px; }
  .badge-sub { font-size:7.6pt; color:#64748b; text-align:right; margin-top:1.5mm; font-weight:600; }
  .cover-divider { margin: 0 16mm; height: 1px; background: #cbd5e1; }
  .cover-title-block { padding: 10mm 16mm 6mm 16mm; }
  .cover-kicker { font-size:9.5pt; font-weight:800; color:#b45309; text-transform:uppercase; letter-spacing:1.6px; margin-bottom:2mm; }
  .cover-main-title { font-family: Georgia, serif; font-size: 30pt; font-weight: 700; color: #6b1d4a; margin: 0 0 3mm 0; line-height: 1.12; }
  .cover-subtitle { font-size: 10.3pt; color: #334155; margin: 0 0 4.5mm 0; line-height: 1.45; }
  .cover-accent { width: 34mm; height: 1.4mm; background: #b45309; border-radius: 2px; }
  .cover-art { flex: 1; padding: 3mm 16mm 8mm 16mm; display:flex; align-items:center; justify-content:center; }
  .cover-art img { width: 100%; max-height: 132mm; object-fit: cover; border-radius: 8px; border: 1.5px solid #cbd5e1; box-shadow: 0 4px 16px rgba(15,23,42,0.09); }
  .cover-footer { margin-top:auto; border-top:2px solid #6b1d4a; padding: 6mm 16mm 8mm 16mm; display:flex; justify-content:space-between; align-items:center; background:#f8fafc; }
  .toc-header { height:14mm; padding:0 12mm; border-bottom:1.5px solid #6b1d4a; display:flex; justify-content:space-between; align-items:center; }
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
        <div class="badge-pill">UPSC CSE &bull; GS Paper IV (250 Marks)</div>
        <div class="badge-sub">Complete Theory + Case Studies &bull; 14 Chapters</div>
      </div>
    </header>
    <div class="cover-divider"></div>
    <div class="cover-title-block">
      <div class="cover-kicker">UPSC Civil Services General Studies (GS Paper IV Complete)</div>
      <h1 class="cover-main-title">Ethics, Integrity &amp; Aptitude</h1>
      <p class="cover-subtitle">Complete Unified GS Paper IV Course — Ethical Theory, Moral Thinkers (World &amp; India), Emotional Intelligence, Nolan Principles, Probity, Applied Ethics &amp; Solved Case Studies Mastery</p>
      <div class="cover-accent"></div>
    </div>
    <div class="cover-art">
      <img src="${COVER_ART_URI}" alt="Ethics, Integrity and Aptitude Cover Illustration" />
    </div>
    <footer class="cover-footer">
      <div>
        <div style="font-weight:800; color:#6b1d4a; font-size:11pt;">NOTUTORR</div>
        <div style="font-size:8pt; color:#475569;">UPSC Civil Services Examination &mdash; General Studies Series</div>
      </div>
      <div style="text-align:right;">
        <div style="color:#b45309; font-weight:700; font-size:9.5pt;">www.notutorr.com</div>
        <div style="font-size:7.6pt; color:#64748b;">Full Theory + Case Studies &bull; Thinker Visuals &bull; Verified 2015&ndash;2026 PYQs &bull; MCQs &amp; Mains</div>
      </div>
    </footer>
  </section>

  <section class="page">
    <header class="toc-header">
      <div style="display:flex; align-items:center; gap:3mm;"><img src="${LOGO_URI}" style="height:8.2mm;" alt="Notutorr" /><span style="font-size:8pt; font-weight:700; color:#475569; text-transform:uppercase;">UPSC CSE GS Course Material</span></div>
      <div style="font-size:8.5pt; font-weight:800; color:#6b1d4a; text-transform:uppercase;">Ethics, Integrity &amp; Aptitude</div>
    </header>
    <div class="toc-body">
      <div class="toc-main">
        <div style="font-family:Georgia,serif; font-size:13pt; font-weight:700; color:#6b1d4a; text-transform:uppercase;">Ethics, Integrity &amp; Aptitude (Complete GS Paper IV)</div>
        <div style="font-size:9.5pt; font-weight:700; color:#b45309; border-bottom:1.5px solid #e2e8f0; padding-bottom:1mm; margin-bottom:3mm;">Contents &mdash; Chapters 1 to 14 (Section A Theory + Section B Case Studies Mastery)</div>
        ${renderChapterRows(chaptersToc)}
        <div style="margin-top:auto; border:1px solid #94a3b8; background:#f8fafc; padding:2.5mm 3.5mm; font-size:7.2pt; color:#334155;">
          <strong>Copyright &copy; by Notutorr.</strong> All rights reserved. Designed exclusively for UPSC CSE General Studies Paper IV (Ethics, Integrity, Aptitude &amp; Case Studies) preparation.
        </div>
      </div>
      <aside class="toc-notes"><div style="font-size:8pt; font-weight:700; color:#6b1d4a; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div></aside>
    </div>
    <footer class="toc-footer">
      <div style="font-weight:700; color:#6b1d4a;">Notutorr &bull; Ethics, Integrity &amp; Aptitude</div>
      <div style="color:#b45309; font-weight:600;">www.notutorr.com</div>
      <div style="font-weight:700; color:#6b1d4a;">Page 2</div>
    </footer>
  </section>
</body>
</html>`;

const htmlPath = path.join(SCRATCH_DIR, 'eth_ch00_contents.html');
fs.writeFileSync(htmlPath, tocHtmlPdf, 'utf-8');
const tmpPdf = path.join(os.tmpdir(), 'notutorr-eth-toc-' + Date.now() + '.pdf');
const prof = path.join(os.tmpdir(), 'notutorr-edge-eth-toc-' + Date.now());
execFileSync(EDGE_EXE, [
  '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
  `--user-data-dir=${prof}`, `--print-to-pdf=${tmpPdf}`,
  'file:///' + htmlPath.replace(/\\/g, '/').replace(/ /g, '%20'),
], { stdio: 'pipe', timeout: 60000 });

const pdfName = '00_Contents_Ethics_and_Integrity.pdf';
try { fs.copyFileSync(tmpPdf, path.join(ETH_BASE_DIR, pdfName)); } catch {
  fs.copyFileSync(tmpPdf, path.join(ETH_BASE_DIR, '00_Contents_Ethics_and_Integrity_Final.pdf'));
}
try { fs.copyFileSync(tmpPdf, path.join(PUB_ETH_DIR, pdfName)); } catch {}
const pdfBytes = fs.statSync(tmpPdf).size;
try { fs.unlinkSync(tmpPdf); fs.rmSync(prof, { recursive: true, force: true }); } catch {}

const webTocHtml = `<h2>Ethics, Integrity &amp; Aptitude &mdash; Complete 14-Chapter GS Paper IV Syllabus (Theory + Case Studies)</h2>
<p>100% unified UPSC GS Paper IV curriculum combining <strong>Section A Theory (Chapters 1&ndash;12)</strong> and <strong>Section B Case Studies Mastery (Chapters 13&ndash;14)</strong> — aligned with 2nd ARC 4th Report, Vision IAS VAM (11 Booklets + 80 Case Studies), LotusArise &amp; Legacy IAS (flat layout without modules).</p>
${renderChapterRows(chaptersToc)}`;

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
try {
  // Remove separate 'ethics-case-studies' subject from Learning Space as requested by Admin
  await pool.query(`DELETE FROM ls_pyq_questions WHERE subject_id = 'ethics-case-studies'`);
  await pool.query(`DELETE FROM ls_mcq_questions WHERE subject_id = 'ethics-case-studies'`);
  await pool.query(`DELETE FROM ls_study_materials WHERE subject_id = 'ethics-case-studies'`);
  await pool.query(`DELETE FROM ls_revision_notes WHERE subject_id = 'ethics-case-studies'`);
  await pool.query(`DELETE FROM ls_chapters WHERE subject_id = 'ethics-case-studies'`);
  await pool.query(`DELETE FROM ls_modules WHERE subject_id = 'ethics-case-studies'`);
  await pool.query(`DELETE FROM ls_subjects WHERE id = 'ethics-case-studies'`);

  await pool.query(
    `INSERT INTO ls_subjects (id, name, paper_name, paper_number, paper_code, prelims_weightage_marks, mains_weightage_marks, estimated_hours, description, sort_order, is_published, status, is_active, track, exam_scope)
     VALUES ('ethics-and-integrity', 'Ethics, Integrity & Aptitude', 'GS Paper 4', 'Paper 4', 'GS Paper 4', 'Mains GS-IV', '250 Marks', 55.0, 'Complete UPSC CSE GS Paper IV (Theory + Case Studies Mastery) in 14 Chapters — Ethics & Human Interface, Attitude, Emotional Intelligence, Moral Thinkers, Public Administration, Probity, Applied Ethics & Solved Case Studies.', 14, TRUE, 'published', TRUE, 'study-material', 'UPSC_CSE')
     ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, mains_weightage_marks = EXCLUDED.mains_weightage_marks, description = EXCLUDED.description, status = 'published', is_published = TRUE, is_active = TRUE, updated_at = NOW()`
  );

  await pool.query(`DELETE FROM ls_chapters WHERE subject_id = 'ethics-and-integrity'`);
  await pool.query(`DELETE FROM ls_modules WHERE subject_id = 'ethics-and-integrity'`);

  await pool.query(
    `INSERT INTO ls_modules (id, subject_id, module_number, title, description, sort_order, status)
     VALUES ('ethics-and-integrity-mod-01', 'ethics-and-integrity', 1, 'Ethics, Integrity & Aptitude — Complete GS Paper IV Course (Chapters 01–14)', 'Complete 14-Chapter UPSC GS Paper IV Curriculum uniting Section A Theory (Ch 01–12) and Section B Case Studies Mastery (Ch 13–14).', 1, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, status = 'published', updated_at = NOW()`
  );

  await pool.query(
    `INSERT INTO ls_chapters (id, module_id, subject_id, chapter_number, title, subheading, estimated_minutes, sort_order, status)
     VALUES ('ethics-and-integrity-m1-ch-00', 'ethics-and-integrity-mod-01', 'ethics-and-integrity', 0, 'Contents', 'Ethics, Integrity & Aptitude (Full GS Paper IV — 250 Marks) — Complete 14-Chapter Syllabus Index & Cover', 10, 0, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, subheading = EXCLUDED.subheading, status = 'published', updated_at = NOW()`
  );

  await pool.query(
    `INSERT INTO ls_study_materials (id, subject_id, module_id, chapter_id, title, description, html_content, pdf_url, sort_order, status)
     VALUES ('ethics-and-integrity-m1-ch00-notes', 'ethics-and-integrity', 'ethics-and-integrity-mod-01', 'ethics-and-integrity-m1-ch-00', 'Contents: Ethics, Integrity & Aptitude (14 Chapters)', 'Vision-style syllabus index covering Chapters 1 to 14 (Section A Theory + Section B Case Studies Mastery).', $1, $2, 1, 'published')
     ON CONFLICT (id) DO UPDATE SET html_content = EXCLUDED.html_content, pdf_url = EXCLUDED.pdf_url, status = 'published', updated_at = NOW()`,
    [webTocHtml, `/learning-space/ethics-and-integrity/${pdfName}`]
  );

  await pool.query(
    `INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload)
     VALUES ('ethics-and-integrity-m1-ch00-res-notes', 'ethics-and-integrity-m1-ch-00', 'notes', 'free', TRUE, $1::jsonb)
     ON CONFLICT (chapter_id, resource_type) DO UPDATE SET is_available = TRUE, payload = EXCLUDED.payload, updated_at = NOW()`,
    [JSON.stringify({ pdfDataUrl: `/learning-space/ethics-and-integrity/${pdfName}`, fileUrl: `/learning-space/ethics-and-integrity/${pdfName}` })]
  );

  console.log(`PUBLISHED_ETH_CONTENTS_OK pdfBytes=${pdfBytes} (ethics-case-studies removed cleanly)`);
} finally {
  await pool.end();
}
