import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import { AC_BASE_DIR, PUB_AC_DIR, IMG_DIR, SCRATCH_DIR, LOGO_URI } from 'file:///C:/Users/ACER/.gemini/antigravity/brain/264231f4-b28f-46b3-aac8-4abf54d26c3a/scratch/art_culture_pdf_engine.mjs';

const EDGE_EXE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const COVER_ART_DEST = path.join(IMG_DIR, 'art_culture_cover_art.jpg');
const COVER_ART_URI = 'file:///' + COVER_ART_DEST.replace(/\\/g, '/').replace(/ /g, '%20');

const modulesToc = [
  {
    mod: 'MODULE 01: INDIAN ARCHITECTURE, SCULPTURES, EDICTS & LEGENDARY CITIES',
    chapters: [
      ['1.', 'Prehistoric Cultures, Indus Valley Architecture, Sculptures & Pottery', [
        ['1.1.', 'Stone Age Cultures (Palaeolithic, Mesolithic, Neolithic, Chalcolithic) & Rock Art'],
        ['1.2.', 'Harappan Town Planning, Great Bath, Bronze Dancing Girl, Seals, Pottery & Ornaments'],
      ]],
      ['2.', 'Mauryan Art & Architecture: Court Art, Pillars, Stupas & Popular Caves', [
        ['2.1.', 'Palaces, Monolithic Chunar Pillars, Sarnath Lion Capital & Stupa Architecture'],
        ['2.2.', 'Barabar–Nagarjuni Caves, Yaksha/Yakshi (Didarganj) & Mauryan Pottery (NBPW)'],
      ]],
      ['3.', 'Post-Mauryan Trends & Three Sculpture Schools (Bharhut, Sanchi, Gandhara, Mathura, Amaravati)', [
        ['3.1.', 'Bharhut, Sanchi Toranas & Early Rock-Cut Chaityas/Viharas (Bhaja, Karla, Kanheri)'],
        ['3.2.', 'Comparative Iconography: Gandhara, Mathura & Amaravati (Vengi) Sculpture Schools'],
      ]],
      ['4.', 'Indian Cave Traditions: Ajanta, Ellora, Elephanta, Udayagiri, Bagh & Undavalli', [
        ['4.1.', 'Ajanta, Bagh, Junagadh, Mandapeshwar & Udayagiri (Vidisha) vs. Udayagiri–Khandagiri (Odisha)'],
        ['4.2.', 'Ellora (Hindu, Buddhist, Jain — Kailasa), Elephanta & Undavalli Monolithic Caves'],
      ]],
      ['5.', 'Temple Architecture: Gupta Five Stages & Nagara Style Schools', [
        ['5.1.', 'Five Stages of Gupta Temple Evolution, Sarnath/Gupta Sculpture & Terracotta'],
        ['5.2.', 'Nagara Regional Schools: Odisha (Kalinga), Khajuraho (Chandela) & Solanki (Maru-Gurjara)'],
      ]],
      ['6.', 'Dravida, Vesara, Chola, Vijayanagara & Nayaka Temple Traditions', [
        ['6.1.', 'Pallava Four Phases (Mahabalipuram), Imperial Chola Temples & Chola Nataraja Bronzes'],
        ['6.2.', 'Vesara (Badami, Pattadakal), Hoysala Stellate, Vijayanagara, Nayaka & Pala–Sena Styles'],
      ]],
      ['7.', 'Indo-Islamic, Mughal, Parsi, Colonial & Post-Independence Architecture', [
        ['7.1.', 'Delhi Sultanate Arcuate (Mamluk–Lodi) & Provincial Schools (Bengal, Jaunpur, Malwa, Bijapur)'],
        ['7.2.', 'Mughal Charbagh & Pietra Dura, Parsi Fire Temples, Colonial Indo-Saracenic & Modernism'],
      ]],
      ['8.', 'Edicts, Inscriptions, Indian Coinage & Legendary Cultural Cities', [
        ['8.1.', 'Ashokan & Post-Mauryan Edicts, Gupta Inscriptions & Hero Stones (Virakkal)'],
        ['8.2.', 'Indian Numismatics (Punch-Marked to Mughal) & Legendary Cities (Rajgir, Varanasi, Hampi, Seven Cities of Delhi)'],
      ]],
    ],
  },
  {
    mod: 'MODULE 02: VISUAL ARTS, PAINTINGS, HANDICRAFTS & GEOGRAPHICAL INDICATIONS',
    chapters: [
      ['1.', 'Principles of Indian Painting (Shadanga), Rock Art & Classical Murals', [
        ['1.1.', 'Prehistoric Rock Paintings (Upper Palaeolithic–Chalcolithic) & Vatsyayana’s Shadanga'],
        ['1.2.', 'Mural Traditions: Ajanta, Ellora, Bagh, Sittanavasal, Armamalai, Ravan Chhaya, Lepakshi & Chola'],
      ]],
      ['2.', 'Miniature Painting Traditions: Pala, Apabhramsa, Sultanate & Mughal Schools', [
        ['2.1.', 'Early Palm-Leaf Manuscripts (Pala Buddhist & Jain Apabhramsa) & Sultanate Nimatnama'],
        ['2.2.', 'Mughal Atelier: Humayun, Akbar (Taswir Khana), Jahangir (Muraqqa) & Shah Jahan'],
      ]],
      ['3.', 'Regional Miniature Schools: Rajasthani, Pahari, Deccani & Modern Painting', [
        ['3.1.', 'Rajasthani Schools (Mewar, Bundi-Kota, Kishangarh Bani Thani, Marwar) & Pahari (Basohli, Kangra)'],
        ['3.2.', 'Deccani Schools (Bijapur, Golconda), Company School, Raja Ravi Varma & Bengal School'],
      ]],
      ['4.', 'Folk Paintings, Indian Handicrafts & Geographical Indications (GI Tags)', [
        ['4.1.', 'Living Folk Paintings (Madhubani, Warli, Pattachitra, Kalamkari, Phad, Kalighat, Thangka) & Floor Art'],
        ['4.2.', 'Handicrafts (Textiles, Tie-Dye, Embroidery, Ivory, Pottery, Bronze, Bidri) & Latest GI Tags (2025)'],
      ]],
    ],
  },
  {
    mod: 'MODULE 03: PERFORMING ARTS — MUSIC, DANCE, THEATRE, PUPPETRY, MARTIAL ARTS & CINEMA',
    chapters: [
      ['1.', 'Indian Classical & Folk Music: Systems, Ragas, Talas, Gharanas & Instruments', [
        ['1.1.', 'Anatomy of Music (Swara, Raga, Tala, Thaat, Shruti) & Hindustani vs. Carnatic Systems'],
        ['1.2.', 'Dhrupad, Khayal, Thumri, Carnatic Trinity, Musical Instruments & Modern Institutions (SPIC MACAY)'],
      ]],
      ['2.', 'Indian Classical Dances: Natyashastra Foundations & Eight Classical Forms', [
        ['2.1.', 'Abhinaya Darpana, Tandava–Lasya, Mudras & Navarasa Theory'],
        ['2.2.', 'Bharatanatyam, Kuchipudi, Kathakali, Mohiniyattam, Odissi, Manipuri, Kathak & Sattriya'],
      ]],
      ['3.', 'Folk Dances, Traditional Theatre Forms & Four Puppetry Traditions', [
        ['3.1.', 'Regional Folk Dances (Chhau, Garba, Bihu, Kalbelia) & Classical/Folk Theatre (Koodiyattam, Yakshagana, Jatra)'],
        ['3.2.', 'Indian Puppetry (String, Shadow, Rod & Glove) & Indian Circus Heritage'],
      ]],
      ['4.', 'Traditional Martial Arts, Indian Cinema, Fairs & Festivals', [
        ['4.1.', 'Martial Arts (Kalaripayattu, Silambam, Thang-Ta, Mallakhamb, Gatka, Pari-Khanda, Musti Yuddha)'],
        ['4.2.', 'Indian Cinema Evolution (Cinematograph Act 1952), Kumbh Mela & National/Regional/NE Festivals'],
      ]],
    ],
  },
  {
    mod: 'MODULE 04: LITERARY ARTS, PHILOSOPHY, RELIGIONS, SCIENCE, LAW & UNESCO HERITAGE',
    chapters: [
      ['1.', 'Languages, Scripts & Indian Literature Through the Ages', [
        ['1.1.', 'Language Families, Classical Languages Status, Endangered Languages & Scripts (Indus to Modi/Ol Chiki)'],
        ['1.2.', 'Vedic, Sanskrit Drama, Buddhist, Jain, Sangam, Dravidian, Medieval Urdu/Hindi & Modern Literature'],
      ]],
      ['2.', 'Schools of Indian Philosophy: Orthodox (Astika) & Heterodox (Nastika)', [
        ['2.1.', 'Shad-Darshanas: Samkhya, Yoga, Nyaya, Vaisheshika, Purva Mimamsa & Vedanta Schools'],
        ['2.2.', 'Heterodox Philosophy: Buddhism, Jainism, Charvaka (Lokayata) & Ajivika Determinism'],
      ]],
      ['3.', 'Religions in India, Buddhism, Jainism & Bhakti–Sufi Synthesis', [
        ['3.1.', 'Constitutional Position of Religion; Hinduism, Islam, Christianity, Sikhism, Zoroastrianism & Judaism'],
        ['3.2.', 'Buddhism & Jainism Councils/Sects; Bhakti (Saguna/Nirguna, Lingayats) & Sufi Silsilahs (Malfuzat/Maktubat)'],
      ]],
      ['4.', 'Education, Science & Technology, Calendars & Foreign Travellers’ Accounts', [
        ['4.1.', 'Ancient Universities (Nalanda, Takshashila), Mathematics, Ayurveda (Charaka/Sushruta) & Calendars'],
        ['4.2.', 'Foreign Travellers (Megasthenes, Fa-Hien, Hiuen Tsang, Al-Biruni, Ibn Battuta, Paes, Bernier) & Cultural Trade'],
      ]],
      ['5.', 'UNESCO Heritage, Cultural Institutions, Awards & Law and Culture', [
        ['5.1.', 'UNESCO World Heritage Sites (till 2025) & Intangible Cultural Heritage List'],
        ['5.2.', 'Cultural Institutions (ASI, CCRT, Akademis), National Awards & Constitutional Culture Law (Arts. 29, 49, 51A(f))'],
      ]],
    ],
  },
];

const renderModuleBlock = (m) => `
  <div style="margin-bottom: 3.2mm;">
    <div style="background:#eff6ff; border-left:3.5px solid #0047b3; padding:1.2mm 2.5mm; font-size:8.4pt; font-weight:800; color:#0b1e47; letter-spacing:0.3px; margin-bottom:2mm;">
      ${m.mod}
    </div>
    ${m.chapters.map(([num, title, subs]) => `
      <div style="margin-bottom: 1.8mm;">
        <div style="display:flex; align-items:baseline; font-size:8.5pt; font-weight:700; color:#0b1e47; margin-bottom:0.35mm;">
          <span style="min-width:6.5mm; color:#0047b3;">${num}</span>
          <span>${title}</span>
        </div>
        ${subs.map(([sn, st]) => `
          <div style="display:flex; align-items:baseline; font-size:7.7pt; color:#1e293b; padding-left:5.5mm; margin-bottom:0.25mm;">
            <span style="min-width:8mm; color:#475569; font-weight:600;">${sn}</span>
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
<title>Notutorr — Indian Art and Culture Contents</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { margin: 0; padding: 0; font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; background: #ffffff; }
  .page { width: 210mm; height: 297mm; position: relative; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
  .cover-top-bar { height: 7mm; background: linear-gradient(90deg, #0b1e47 0%, #0047b3 72%, #ea580c 100%); }
  .cover-header { display:flex; justify-content:space-between; align-items:center; padding: 9mm 16mm 5mm 16mm; }
  .cover-logo { height: 15mm; width: auto; }
  .badge-pill { background:#eff6ff; color:#0047b3; border:1px solid #bfdbfe; font-size:8.5pt; font-weight:800; padding:1.6mm 4mm; border-radius:4px; text-transform:uppercase; letter-spacing:0.6px; }
  .badge-sub { font-size:7.6pt; color:#64748b; text-align:right; margin-top:1.5mm; font-weight:600; }
  .cover-divider { margin: 0 16mm; height: 1px; background: #cbd5e1; }
  .cover-title-block { padding: 10mm 16mm 6mm 16mm; }
  .cover-kicker { font-size:9.5pt; font-weight:800; color:#ea580c; text-transform:uppercase; letter-spacing:1.6px; margin-bottom:2mm; }
  .cover-main-title { font-family: Georgia, serif; font-size: 32pt; font-weight: 700; color: #0b1e47; margin: 0 0 3mm 0; line-height: 1.1; }
  .cover-subtitle { font-size: 11pt; color: #334155; margin: 0 0 4.5mm 0; line-height: 1.42; }
  .cover-accent { width: 32mm; height: 1.4mm; background: #0047b3; border-radius: 2px; }
  .cover-art { flex: 1; padding: 3mm 16mm 8mm 16mm; display:flex; align-items:center; justify-content:center; }
  .cover-art img { width: 100%; max-height: 142mm; object-fit: cover; border-radius: 8px; border: 1.5px solid #cbd5e1; box-shadow: 0 4px 16px rgba(11,30,71,0.08); }
  .cover-footer { margin-top:auto; border-top:2px solid #0b1e47; padding: 6mm 16mm 8mm 16mm; display:flex; justify-content:space-between; align-items:center; background:#f8fafc; }
  .toc-header { height:16mm; padding:0 12mm; border-bottom:1.5px solid #0b1e47; display:flex; justify-content:space-between; align-items:center; }
  .toc-body { display:flex; flex:1; }
  .toc-main { width:85%; padding:5mm 6mm 3.5mm 12mm; display:flex; flex-direction:column; }
  .toc-notes { width:15%; border-left:1px solid #94a3b8; padding:5mm 4mm; }
  .toc-footer { height:11mm; padding:0 12mm; border-top:1px solid #cbd5e1; display:flex; justify-content:space-between; align-items:center; font-size:7.8pt; color:#475569; }
</style>
</head>
<body>
  <section class="page">
    <div class="cover-top-bar"></div>
    <header class="cover-header">
      <img class="cover-logo" src="${LOGO_URI}" alt="Notutorr" />
      <div>
        <div class="badge-pill">UPSC CSE &bull; GS Paper I &amp; Prelims</div>
        <div class="badge-sub">Comprehensive Course Material &bull; 4 Modules &bull; 21 Chapters</div>
      </div>
    </header>
    <div class="cover-divider"></div>
    <div class="cover-title-block">
      <div class="cover-kicker">UPSC Civil Services Course Material</div>
      <h1 class="cover-main-title">Indian Art and Culture</h1>
      <p class="cover-subtitle">Architecture, Sculptures, Edicts &amp; Cities &bull; Visual Arts, Paintings &amp; GI Crafts &bull; Music, Dances, Theatre &amp; Martial Arts &bull; Literature, Philosophy, Science &amp; UNESCO Heritage</p>
      <div class="cover-accent"></div>
    </div>
    <div class="cover-art">
      <img src="${COVER_ART_URI}" alt="Indian Art and Culture Cover Illustration" />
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
      <div style="font-size:8.5pt; font-weight:800; color:#0b1e47; text-transform:uppercase;">Indian Art and Culture</div>
    </header>
    <div class="toc-body">
      <div class="toc-main">
        <div style="font-family:Georgia,serif; font-size:13.5pt; font-weight:700; color:#0b1e47; text-transform:uppercase;">Indian Art and Culture</div>
        <div style="font-size:10.5pt; font-weight:700; color:#0047b3; border-bottom:1.5px solid #e2e8f0; padding-bottom:1.5mm; margin-bottom:3.5mm;">Contents &mdash; Modules 01 &amp; 02 (Architecture, Sculptures &amp; Visual Arts)</div>
        ${renderModuleBlock(modulesToc[0])}
        ${renderModuleBlock(modulesToc[1])}
      </div>
      <aside class="toc-notes"><div style="font-size:8.2pt; font-weight:700; color:#0b1e47; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div></aside>
    </div>
    <footer class="toc-footer">
      <div style="font-weight:700; color:#0b1e47;">Notutorr &bull; Indian Art and Culture</div>
      <div style="color:#0047b3; font-weight:600;">www.notutorr.com</div>
      <div style="font-weight:700; color:#0b1e47;">Page 2</div>
    </footer>
  </section>

  <section class="page">
    <header class="toc-header">
      <div style="display:flex; align-items:center; gap:3mm;"><img src="${LOGO_URI}" style="height:8.5mm;" alt="Notutorr" /><span style="font-size:8pt; font-weight:700; color:#475569; text-transform:uppercase;">UPSC CSE Course Material</span></div>
      <div style="font-size:8.5pt; font-weight:800; color:#0b1e47; text-transform:uppercase;">Indian Art and Culture</div>
    </header>
    <div class="toc-body">
      <div class="toc-main">
        <div style="font-family:Georgia,serif; font-size:13.5pt; font-weight:700; color:#0b1e47; text-transform:uppercase;">Indian Art and Culture</div>
        <div style="font-size:10.5pt; font-weight:700; color:#0047b3; border-bottom:1.5px solid #e2e8f0; padding-bottom:1.5mm; margin-bottom:3.5mm;">Contents &mdash; Modules 03 &amp; 04 (Performing Arts, Literature, Philosophy &amp; Heritage)</div>
        ${renderModuleBlock(modulesToc[2])}
        ${renderModuleBlock(modulesToc[3])}
        <div style="margin-top:auto; border:1px solid #94a3b8; background:#f8fafc; padding:3mm 4mm; font-size:7.4pt; color:#334155;">
          <strong>Copyright &copy; by Notutorr.</strong> All rights reserved. Designed exclusively for UPSC CSE Prelims &amp; Mains GS Paper I preparation.
        </div>
      </div>
      <aside class="toc-notes"><div style="font-size:8.2pt; font-weight:700; color:#0b1e47; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div></aside>
    </div>
    <footer class="toc-footer">
      <div style="font-weight:700; color:#0b1e47;">Notutorr &bull; Indian Art and Culture</div>
      <div style="color:#0047b3; font-weight:600;">www.notutorr.com</div>
      <div style="font-weight:700; color:#0b1e47;">Page 3</div>
    </footer>
  </section>
</body>
</html>`;

const htmlPath = path.join(SCRATCH_DIR, 'ac_ch00_contents.html');
fs.writeFileSync(htmlPath, tocHtmlPdf, 'utf-8');
const tmpPdf = path.join(os.tmpdir(), 'notutorr-ac-toc-' + Date.now() + '.pdf');
const prof = path.join(os.tmpdir(), 'notutorr-edge-ac-toc-' + Date.now());
execFileSync(EDGE_EXE, [
  '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
  `--user-data-dir=${prof}`, `--print-to-pdf=${tmpPdf}`,
  'file:///' + htmlPath.replace(/\\/g, '/').replace(/ /g, '%20'),
], { stdio: 'pipe', timeout: 60000 });

const pdfName = '00_Contents_Indian_Art_and_Culture.pdf';
const finalName = '00_Contents_Indian_Art_and_Culture_Final.pdf';
fs.copyFileSync(tmpPdf, path.join(AC_BASE_DIR, finalName));
fs.copyFileSync(tmpPdf, path.join(PUB_AC_DIR, finalName));
try { fs.copyFileSync(tmpPdf, path.join(AC_BASE_DIR, pdfName)); } catch {}
try { fs.copyFileSync(tmpPdf, path.join(PUB_AC_DIR, pdfName)); } catch {}
const pdfBytes = fs.statSync(tmpPdf).size;
try { fs.unlinkSync(tmpPdf); fs.rmSync(prof, { recursive: true, force: true }); } catch {}
console.log('AC_UPDATED_CONTENTS_PDF_OK:', pdfBytes, 'bytes');
