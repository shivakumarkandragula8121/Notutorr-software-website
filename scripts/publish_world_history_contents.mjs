import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import pg from 'pg';

const EDGE_EXE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SCRATCH_DIR = 'C:/Users/ACER/.gemini/antigravity/brain/264231f4-b28f-46b3-aac8-4abf54d26c3a/scratch';
const WH_BASE_DIR = 'F:/My Projects/Notutorr Dashboard/Learning Space/World History';
const PUB_WH_DIR = 'F:/My Projects/Notutorr Dashboard/public/learning-space/world-history';
const LOGO_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/Notutorr%20Logo.jpg';
const COVER_ART_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/public/learning-space/world-history/images/wh_cover_art.jpg';

fs.mkdirSync(SCRATCH_DIR, { recursive: true });
fs.mkdirSync(WH_BASE_DIR, { recursive: true });
fs.mkdirSync(PUB_WH_DIR, { recursive: true });

const chaptersToc = [
  ['1.', 'World Before the 18th Century, Renaissance, Enlightenment & Seven Years’ Global War (Topics 1–4)', [
    ['1.1.', 'Feudalism, The Medieval Church, Renaissance, Reformation, Age of Discovery, Mercantilism & Enlightenment'],
    ['1.2.', 'Transition to the Modern Era & Seven Years’ Global War (1754–1763): European, North American & Indian Theatres'],
  ]],
  ['2.', 'American Revolution (1765–1783) & American Civil War (Topic 5)', [
    ['2.1.', 'Mercantilist Causes, No Taxation Without Representation, Declaration of Independence (1776), War & US Constitution'],
    ['2.2.', 'Global Impact of American Revolution & American Civil War (1861–1865): Slavery, Lincoln & Reconstruction'],
  ]],
  ['3.', 'French Revolution (1789), Napoleonic Wars & Rise of Nationalism (Topics 6–7)', [
    ['3.1.', 'Three Estates, Enlightenment Thinkers, Storming of Bastille, Reign of Terror, Napoleon’s Reforms & Continental System'],
    ['3.2.', 'Congress of Vienna (1815), Metternich System, 1830 & 1848 Revolutions and the Rise & Impact of Nationalism'],
  ]],
  ['4.', 'Unification of Italy & Germany (1848–1871) (Topic 8)', [
    ['4.1.', 'Italian Unification (Risorgimento): Mazzini, Cavour, Garibaldi, Papal States & Completion of 1870'],
    ['4.2.', 'German Unification: Zollverein, Bismarck’s Blood & Iron, Austro-Prussian & Franco-Prussian Wars (1871)'],
  ]],
  ['5.', 'The Industrial Revolution (1750–1914) (Topic 9)', [
    ['5.1.', 'Why Britain First? Agricultural & Technological Triggers, Textiles/Steam/Railways & Spread to Europe, USA, Japan & Russia'],
    ['5.2.', 'Social, Urban, Economic, Feminist, Labour & Colonial Impacts of Industrialisation (De-industrialisation of Asia)'],
  ]],
  ['6.', 'Colonialism, New Imperialism & Scramble for Asia, Africa & Pacific (Topic 10 a–l)', [
    ['6.1.', 'Colonialism vs. Imperialism, Mercantile Capitalism, New Imperialism & Scramble for Africa (Berlin Conference 1884–85)'],
    ['6.2.', 'Colonialism in Pacific, Central & West Asia, China (Opium Wars/Open Door), Imperialist Japan (Meiji) & Imperialist USA'],
  ]],
  ['7.', 'World War I (1914–1918), Peace Treaties & The League of Nations (Topics 11–12)', [
    ['7.1.', 'Causes of European Friction, Alliances, Sarajevo Trigger, Course of WWI, Russian Exit, US Entry & Wilson’s 14 Points'],
    ['7.2.', 'Paris Peace Treaties (Versailles & Redrawal of Boundaries), Impact of WWI & League of Nations Successes and Failures'],
  ]],
  ['8.', 'Inter-War World (1919–1939), Great Depression & International Relations (Topics 13–21)', [
    ['8.1.', 'World 1919–23, Dawes/Locarno/Kellogg-Briand, Great Depression (1929) & Roosevelt’s New Deal'],
    ['8.2.', 'Bilateral Relations (France–Germany, Britain/Germany/France–USSR, US Isolationism) & Road to War 1933–39 (Appeasement)'],
  ]],
  ['9.', 'World War II (1939–1945) (Topic 22 a–h)', [
    ['9.1.', 'Necessary vs. Precipitating Causes, Blitzkrieg, Operation Barbarossa, Pearl Harbor, Stalingrad, Midway & D-Day'],
    ['9.2.', 'Role of Navy & Air Force, Axis Defeat, Atomic Bombs, Why Axis Lost, Impact of WWII & Birth of the United Nations'],
  ]],
  ['10.', 'Political Philosophies: Capitalism, Socialism, Russian Revolution, Stalinism & Chinese Communism (Topics 23–25)', [
    ['10.1.', 'Capitalism, Socialism & Karl Marx; 1917 Russian Revolution, Lenin’s NEP, Stalin’s FYPs, Collectivisation & De-Stalinization'],
    ['10.2.', 'Chinese Revolution (1949), Mao’s Great Leap & Cultural Revolution, Deng Reforms & Why Communism Survived in China vs. USSR'],
  ]],
  ['11.', 'Fascism, Nazism & Comparative Ideologies: Italy, Germany, Japan & Spain (Topics 26–29)', [
    ['11.1.', 'Mussolini’s Italy, Weimar Republic & Hitler’s Nazism, Japanese Military Fascism & Franco’s Spain'],
    ['11.2.', 'Philosophy of Fascism, Nazism vs. Italian Fascism & Commonalities and Differences Between Communism and Fascism'],
  ]],
  ['12.', 'The Cold War, Europe After 1945 & Decolonization of Asia, Africa & West Asia (Topics 30–32)', [
    ['12.1.', 'Cold War Origins & Phases (1945–91: Berlin, Korea, Cuba, Vietnam, Détente, Gorbachev) & Europe After 1945 (EEC, EU, Eurozone, Schengen)'],
    ['12.2.', 'Decolonization of Asia (Malaya/Indo-China), Africa, Middle East (Arab-Israeli/Suez), South Africa/Apartheid & Non-Aligned Movement'],
  ]],
];

const renderChapterRows = (list) => list.map(([num, title, subs]) => `
  <div style="margin-bottom: 2.2mm;">
    <div style="display:flex; align-items:baseline; font-size:8.45pt; font-weight:700; color:#7f1d1d; margin-bottom:0.3mm;">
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
<title>Notutorr — World History Contents</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { margin: 0; padding: 0; font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; background: #ffffff; }
  .page { width: 210mm; height: 297mm; position: relative; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
  .cover-top-bar { height: 7mm; background: linear-gradient(90deg, #7f1d1d 0%, #991b1b 60%, #b45309 100%); }
  .cover-header { display:flex; justify-content:space-between; align-items:center; padding: 9mm 16mm 5mm 16mm; }
  .cover-logo { height: 15mm; width: auto; }
  .badge-pill { background:#fef2f2; color:#7f1d1d; border:1px solid #fecaca; font-size:8.5pt; font-weight:800; padding:1.6mm 4mm; border-radius:4px; text-transform:uppercase; letter-spacing:0.6px; }
  .badge-sub { font-size:7.6pt; color:#64748b; text-align:right; margin-top:1.5mm; font-weight:600; }
  .cover-divider { margin: 0 16mm; height: 1px; background: #cbd5e1; }
  .cover-title-block { padding: 10mm 16mm 6mm 16mm; }
  .cover-kicker { font-size:9.5pt; font-weight:800; color:#b45309; text-transform:uppercase; letter-spacing:1.6px; margin-bottom:2mm; }
  .cover-main-title { font-family: Georgia, serif; font-size: 32pt; font-weight: 700; color: #7f1d1d; margin: 0 0 3mm 0; line-height: 1.12; }
  .cover-subtitle { font-size: 10.3pt; color: #334155; margin: 0 0 4.5mm 0; line-height: 1.45; }
  .cover-accent { width: 34mm; height: 1.4mm; background: #b45309; border-radius: 2px; }
  .cover-art { flex: 1; padding: 3mm 16mm 8mm 16mm; display:flex; align-items:center; justify-content:center; }
  .cover-art img { width: 100%; max-height: 132mm; object-fit: cover; border-radius: 8px; border: 1.5px solid #cbd5e1; box-shadow: 0 4px 16px rgba(15,23,42,0.09); }
  .cover-footer { margin-top:auto; border-top:2px solid #7f1d1d; padding: 6mm 16mm 8mm 16mm; display:flex; justify-content:space-between; align-items:center; background:#f8fafc; }
  .toc-header { height:15mm; padding:0 12mm; border-bottom:1.5px solid #7f1d1d; display:flex; justify-content:space-between; align-items:center; }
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
        <div class="badge-pill">UPSC CSE &bull; GS Paper I (Mains)</div>
        <div class="badge-sub">General Studies Course Material &bull; 12 Comprehensive Chapters</div>
      </div>
    </header>
    <div class="cover-divider"></div>
    <div class="cover-title-block">
      <div class="cover-kicker">UPSC Civil Services General Studies (Mains GS Paper I)</div>
      <h1 class="cover-main-title">Modern World History</h1>
      <p class="cover-subtitle">100% Aligned with the 32-Topic UPSC World History Syllabus: Industrial Revolution, World Wars, Redrawal of National Boundaries, Colonization, Decolonization, Political Philosophies &amp; Cold War Geopolitics</p>
      <div class="cover-accent"></div>
    </div>
    <div class="cover-art">
      <img src="${COVER_ART_URI}" alt="Modern World History Cover Illustration" />
    </div>
    <footer class="cover-footer">
      <div>
        <div style="font-weight:800; color:#7f1d1d; font-size:11pt;">NOTUTORR</div>
        <div style="font-size:8pt; color:#475569;">UPSC Civil Services Examination &mdash; General Studies Series</div>
      </div>
      <div style="text-align:right;">
        <div style="color:#b45309; font-weight:700; font-size:9.5pt;">www.notutorr.com</div>
        <div style="font-size:7.6pt; color:#64748b;">Full Study Material &bull; Historical Maps &amp; Visuals &bull; Verified 2015&ndash;2026 Mains PYQs &bull; MCQs &amp; Mains</div>
      </div>
    </footer>
  </section>

  <section class="page">
    <header class="toc-header">
      <div style="display:flex; align-items:center; gap:3mm;"><img src="${LOGO_URI}" style="height:8.5mm;" alt="Notutorr" /><span style="font-size:8pt; font-weight:700; color:#475569; text-transform:uppercase;">UPSC CSE GS Course Material</span></div>
      <div style="font-size:8.5pt; font-weight:800; color:#7f1d1d; text-transform:uppercase;">Modern World History</div>
    </header>
    <div class="toc-body">
      <div class="toc-main">
        <div style="font-family:Georgia,serif; font-size:13.5pt; font-weight:700; color:#7f1d1d; text-transform:uppercase;">Modern World History</div>
        <div style="font-size:10pt; font-weight:700; color:#b45309; border-bottom:1.5px solid #e2e8f0; padding-bottom:1.2mm; margin-bottom:4mm;">Contents &mdash; Chapters 1 to 12 (Complete 32-Topic GS Paper I Syllabus)</div>
        ${renderChapterRows(chaptersToc)}
        <div style="margin-top:auto; border:1px solid #94a3b8; background:#f8fafc; padding:3mm 4mm; font-size:7.4pt; color:#334155;">
          <strong>Copyright &copy; by Notutorr.</strong> All rights reserved. Designed exclusively for UPSC CSE General Studies Paper I (Mains) Modern World History preparation.
        </div>
      </div>
      <aside class="toc-notes"><div style="font-size:8.2pt; font-weight:700; color:#7f1d1d; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div></aside>
    </div>
    <footer class="toc-footer">
      <div style="font-weight:700; color:#7f1d1d;">Notutorr &bull; Modern World History</div>
      <div style="color:#b45309; font-weight:600;">www.notutorr.com</div>
      <div style="font-weight:700; color:#7f1d1d;">Page 2</div>
    </footer>
  </section>
</body>
</html>`;

const htmlPath = path.join(SCRATCH_DIR, 'world_history_ch00_contents.html');
fs.writeFileSync(htmlPath, tocHtmlPdf, 'utf-8');
const tmpPdf = path.join(os.tmpdir(), 'notutorr-wh-toc-' + Date.now() + '.pdf');
const prof = path.join(os.tmpdir(), 'notutorr-edge-wh-toc-' + Date.now());
execFileSync(EDGE_EXE, [
  '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
  `--user-data-dir=${prof}`, `--print-to-pdf=${tmpPdf}`,
  'file:///' + htmlPath.replace(/\\/g, '/').replace(/ /g, '%20'),
], { stdio: 'pipe', timeout: 60000 });

const pdfName = '00_Contents_World_History.pdf';
try { fs.copyFileSync(tmpPdf, path.join(WH_BASE_DIR, pdfName)); } catch {
  fs.copyFileSync(tmpPdf, path.join(WH_BASE_DIR, '00_Contents_World_History_Final.pdf'));
}
try { fs.copyFileSync(tmpPdf, path.join(PUB_WH_DIR, pdfName)); } catch {}
const pdfBytes = fs.statSync(tmpPdf).size;
try { fs.unlinkSync(tmpPdf); fs.rmSync(prof, { recursive: true, force: true }); } catch {}

const webTocHtml = `<h2>Modern World History &mdash; Complete 12-Chapter GS Paper I Syllabus &amp; Contents</h2>
<p>Covers <strong>100% of all 32 topics</strong> of UPSC CSE General Studies Paper I World History (18th century to present: Revolutions, Unifications, Industrial Revolution, Colonialism &amp; New Imperialism, World Wars I &amp; II, Political Philosophies, Cold War, Europe After 1945 &amp; Decolonization &mdash; flat 12-chapter layout without modules).</p>
${renderChapterRows(chaptersToc)}`;

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
try {
  await pool.query(
    `INSERT INTO ls_subjects (id, name, paper_name, paper_number, paper_code, prelims_weightage_marks, mains_weightage_marks, estimated_hours, description, sort_order, is_published, status, is_active, track, exam_scope)
     VALUES ('world-history', 'World History', 'GS Paper 1', 'Paper 1', 'GS Paper 1', 'Mains Only', '~15-30 Marks', 32.0, 'Complete UPSC CSE GS Paper I Modern World History in 12 Chapters — 100% aligned with the 32-topic syllabus covering 18th-century revolutions, unifications, Industrial Revolution, Colonialism, World Wars, Ideologies, Cold War & Decolonization.', 3, TRUE, 'published', TRUE, 'study-material', 'UPSC_CSE')
     ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, status = 'published', is_published = TRUE, is_active = TRUE, updated_at = NOW()`
  );
  await pool.query(
    `INSERT INTO ls_modules (id, subject_id, module_number, title, description, sort_order, status)
     VALUES ('world-history-mod-01', 'world-history', 1, 'Modern World History (Chapters 01–12)', 'Complete UPSC CSE GS Paper I Modern World History — 18th Century to Present (All 32 Syllabus Topics).', 1, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, status = 'published', updated_at = NOW()`
  );
  await pool.query(
    `INSERT INTO ls_chapters (id, module_id, subject_id, chapter_number, title, subheading, estimated_minutes, sort_order, status)
     VALUES ('world-history-m1-ch-00', 'world-history-mod-01', 'world-history', 0, 'Contents', 'Modern World History (GS Paper I Mains) — Complete 12-Chapter Syllabus Index & Cover', 10, 0, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, subheading = EXCLUDED.subheading, status = 'published', updated_at = NOW()`
  );
  await pool.query(
    `INSERT INTO ls_study_materials (id, subject_id, module_id, chapter_id, title, description, html_content, pdf_url, sort_order, status)
     VALUES ('world-history-m1-ch00-notes', 'world-history', 'world-history-mod-01', 'world-history-m1-ch-00', 'Contents: Modern World History (12 Chapters)', 'Vision-style syllabus index covering Chapters 1 to 12 of Modern World History for GS Paper I Mains.', $1, $2, 1, 'published')
     ON CONFLICT (id) DO UPDATE SET html_content = EXCLUDED.html_content, pdf_url = EXCLUDED.pdf_url, status = 'published', updated_at = NOW()`,
    [webTocHtml, `/learning-space/world-history/${pdfName}`]
  );
  await pool.query(
    `INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload)
     VALUES ('world-history-m1-ch00-res-notes', 'world-history-m1-ch-00', 'notes', 'free', TRUE, $1::jsonb)
     ON CONFLICT (chapter_id, resource_type) DO UPDATE SET is_available = TRUE, payload = EXCLUDED.payload, updated_at = NOW()`,
    [JSON.stringify({ pdfDataUrl: `/learning-space/world-history/${pdfName}`, fileUrl: `/learning-space/world-history/${pdfName}` })]
  );
  console.log('WORLD_HISTORY_12CH_CONTENTS_OK:', pdfBytes, 'bytes');
} finally {
  await pool.end();
}
