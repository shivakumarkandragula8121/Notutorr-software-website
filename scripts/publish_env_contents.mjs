import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import pg from 'pg';

const EDGE_EXE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SCRATCH_DIR = 'C:/Users/ACER/.gemini/antigravity/brain/264231f4-b28f-46b3-aac8-4abf54d26c3a/scratch';
const ENV_BASE_DIR = 'F:/My Projects/Notutorr Dashboard/Learning Space/Environment and Ecology';
const PUB_ENV_DIR = 'F:/My Projects/Notutorr Dashboard/public/learning-space/environment-and-ecology';
const LOGO_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/Notutorr%20Logo.jpg';
const COVER_ART_URI = 'file:///F:/My%20Projects/Notutorr%20Dashboard/public/learning-space/environment-and-ecology/images/env_ecology_cover_art.jpg';

fs.mkdirSync(SCRATCH_DIR, { recursive: true });
fs.mkdirSync(ENV_BASE_DIR, { recursive: true });
fs.mkdirSync(PUB_ENV_DIR, { recursive: true });

const modulesToc = [
  {
    mod: 'MODULE 01: ECOLOGY, ECOSYSTEMS & SUSTAINABLE AGRICULTURE',
    chapters: [
      ['1.', 'Fundamentals of Ecology, Energy Flow & Biogeochemical Cycles', [
        ['1.1.', 'Levels of Ecological Organisation, Habitat vs. Niche, Ecotone, Edge Effect & Carrying Capacity'],
        ['1.2.', 'Trophic Levels, 10% Law, Ecological Pyramids, Succession, Bioaccumulation & Nutrient Cycles (C, N, P, S)'],
      ]],
      ['2.', 'Terrestrial & Aquatic Ecosystems: Forests, Wetlands, Estuaries, Coral Reefs & Mangroves', [
        ['2.1.', 'Terrestrial Biomes (Tundra, Taiga, Grasslands, Deserts, Tropical Forests) & Indian Natural Vegetation'],
        ['2.2.', 'Aquatic Ecosystems: Lentic/Lotic, Wetlands, Estuaries, Mangroves (MISHTI) & Coral Bleaching'],
      ]],
      ['3.', 'Indian Forest Types, ISFR Assessment & Forest Governance', [
        ['3.1.', 'Champion & Seth Classification, Latest ISFR Forest/Tree Cover & Bamboo/Carbon Stock Trends'],
        ['3.2.', 'National Forest Policy 1988, Social/Agroforestry, Green India Mission, CAMPA & Green Credit Programme'],
      ]],
      ['4.', 'Sustainable Agriculture, Soil Health & Climate-Smart Farming', [
        ['4.1.', 'Mulching, Zero Tillage, ZBNF, Organic Farming, Permaculture, Hydroponics & Aquaponics'],
        ['4.2.', 'Integrated Pest Management (IPM), NMSA, Soil Health Card, Millets & Climate-Smart Agriculture'],
      ]],
    ],
  },
  {
    mod: 'MODULE 02: BIODIVERSITY & CONSERVATION IN INDIA',
    chapters: [
      ['1.', 'Biodiversity Fundamentals, Measurement, Biogeographic Zones & Hotspots', [
        ['1.1.', 'Genetic, Species & Ecosystem Diversity; Alpha/Beta/Gamma Diversity; Latitudinal & Altitudinal Gradients'],
        ['1.2.', '10 Biogeographic Zones of India, 4 Global Biodiversity Hotspots & Endemism'],
      ]],
      ['2.', 'Plant & Animal Diversity of India, IUCN Red List & Invasive Alien Species', [
        ['2.1.', 'Indian Fauna & Flora (Monotremes, Marsupials, Critically Endangered Species, Insectivorous Plants)'],
        ['2.2.', 'IUCN Red List Categories, Marine Organisms (Seagrass, Phytoplankton) & Invasive Alien Species'],
      ]],
      ['3.', 'Protected Area Network: National Parks, Wildlife Sanctuaries, Biosphere Reserves & Ramsar Sites', [
        ['3.1.', 'In-Situ vs. Ex-Situ Conservation; NP vs. WLS vs. Conservation/Community Reserves & Eco-Sensitive Zones'],
        ['3.2.', 'Biosphere Reserves (18 / 12 MAB), Coastal/Marine Protected Areas, Sacred Groves & Ramsar Wetlands (85+)'],
      ]],
      ['4.', 'Species Conservation Projects, Human-Wildlife Conflict & Global Biodiversity Frameworks', [
        ['4.1.', 'Project Tiger (NTCA, 57+ Reserves), Project Elephant (MIKE), Cheetah, Snow Leopard, Rhino, Vulture & Dolphin'],
        ['4.2.', 'Human-Wildlife Conflict, CBD (Nagoya/Cartagena), Kunming-Montreal GBF (30x30), CITES & CMS (Bonn)'],
      ]],
    ],
  },
  {
    mod: 'MODULE 03: ENVIRONMENTAL POLLUTION, WASTE MANAGEMENT & EIA',
    chapters: [
      ['1.', 'Air, Atmospheric & Noise Pollution', [
        ['1.1.', 'Primary/Secondary Pollutants, Smog, Acid Rain, Fly Ash, Indoor Air Pollution & NAAQS / AQI'],
        ['1.2.', 'NCAP, BS-VI Norms, GRAP, Stubble Burning Mitigation & Noise Pollution Rules 2000'],
      ]],
      ['2.', 'Water, Marine, Thermal, Soil & Radiation Pollution & Water Conservation', [
        ['2.1.', 'BOD/COD, Eutrophication, Algal Blooms, Arsenic/Fluoride/Nitrate Contamination, Oil Spills & Marine Litter'],
        ['2.2.', 'Namami Gange, Jal Shakti Abhiyan, Watershed Management & Decentralized Water Conservation'],
      ]],
      ['3.', 'Waste Management Rules & Global Chemical/Hazardous Conventions', [
        ['3.1.', 'Solid, Plastic (SUP Ban & EPR), E-Waste (2022), Bio-Medical, Construction & Battery Waste Rules'],
        ['3.2.', 'Waste-to-Energy, Circular Economy, Basel, Rotterdam, Stockholm (POPs) & Minamata Conventions'],
      ]],
      ['4.', 'Environmental Impact Assessment (EIA), Land Degradation & Environmental Health', [
        ['4.1.', 'EIA Process, EIA Notification 2006 vs. 2020 Draft, Public Hearing, Strategic EA & Carrying Capacity'],
        ['4.2.', 'Desertification, Land Degradation Neutrality (UNCCD), Toxicology & Environmental Diseases'],
      ]],
    ],
  },
  {
    mod: 'MODULE 04: CLIMATE CHANGE, SCIENCE & GLOBAL GOVERNANCE',
    chapters: [
      ['1.', 'Climate Change Science, Greenhouse Gases, Ocean Acidification & Ozone Depletion', [
        ['1.1.', 'Greenhouse Effect, Global Warming Potential (GWP), Carbon/Black Carbon, Albedo & Tipping Points'],
        ['1.2.', 'Ocean Acidification, Stratospheric Ozone Depletion, Vienna Convention, Montreal Protocol & Kigali Amendment'],
      ]],
      ['2.', 'Climate Change Impacts on India & Mitigation Strategies', [
        ['2.1.', 'Impacts on Indian Monsoon, Himalayan Glaciers (GLOFs), Agriculture, Coastal Zones & Heatwaves'],
        ['2.2.', 'Carbon Sequestration (Blue/Green Carbon), Carbon Capture (CCUS), Geo-Engineering & Carbon Markets'],
      ]],
      ['3.', 'India’s Climate Policy & Institutional Architecture', [
        ['3.1.', 'NAPCC (8 National Missions), SAPCC, Panchamrit Targets, Updated NDCs & Net-Zero 2070 Roadmap'],
        ['3.2.', 'Carbon Credit Trading Scheme (CCTS), National Green Hydrogen Mission, ISA, CDRI & LiFE Mission'],
      ]],
      ['4.', 'International Climate Governance, COP Outcomes & Climate Finance', [
        ['4.1.', 'UNFCCC, CBDR-RC, Kyoto Protocol (CDM/JI), Paris Agreement (Art. 6), REDD+ & IPCC Reports'],
        ['4.2.', 'COP28–COP30 Outcomes, Loss & Damage Fund, NCQG, GEF, Green Climate Fund & Carbon Border Taxes (CBAM)'],
      ]],
    ],
  },
  {
    mod: 'MODULE 05: ENVIRONMENTAL LAWS, INSTITUTIONS & SUSTAINABLE DEVELOPMENT',
    chapters: [
      ['1.', 'Major Environmental Acts of India & Constitutional Provisions', [
        ['1.1.', 'Articles 21, 48A & 51A(g); Wildlife Protection Act 1972 (2022 Amend) & Environment Protection Act 1986'],
        ['1.2.', 'Forest Conservation Act 1980 (2023 Amend), Biological Diversity Act 2002 (2023 Amend), FRA 2006, CRZ & NGT 2010'],
      ]],
      ['2.', 'Indian Environmental Institutions, Authorities & Grassroots Movements', [
        ['2.1.', 'MoEFCC, CPCB/SPCB, NBA, WCCB, CZA, BSI, ZSI, FSI, Genetic Engineering Appraisal Committee (GEAC)'],
        ['2.2.', 'Chipko, Appiko, Silent Valley, Narmada Bachao & Environmental Jurisprudence (Public Trust, Polluter Pays)'],
      ]],
      ['3.', 'International Environmental Organizations, Treaties & Heritage Systems', [
        ['3.1.', 'UNEP, IUCN, WWF, TRAFFIC, BirdLife, Global Tiger Forum, UNFF, ITTO & International Whaling Commission'],
        ['3.2.', 'GIAHS (FAO), Arctic/Antarctic Treaties, BBNJ (High Seas) Treaty & Global Plastics Treaty Negotiations'],
      ]],
      ['4.', 'Sustainable Development, SDGs, Green Economy & Environmental Ethics', [
        ['4.1.', 'Brundtland Report, Rio Earth Summit (Agenda 21), Rio+20, MDGs vs. 17 SDGs & NITI Aayog SDG India Index'],
        ['4.2.', 'Green GDP, Natural Capital Accounting, Circular Economy, ESG Governance & Gandhian Environmental Ethics'],
      ]],
    ],
  },
];

const renderModuleBlock = (m) => `
  <div style="margin-bottom: 2.8mm;">
    <div style="background:#ecfdf5; border-left:3.5px solid #047857; padding:1mm 2.5mm; font-size:8.2pt; font-weight:800; color:#064e3b; letter-spacing:0.3px; margin-bottom:1.6mm;">
      ${m.mod}
    </div>
    ${m.chapters.map(([num, title, subs]) => `
      <div style="margin-bottom: 1.4mm;">
        <div style="display:flex; align-items:baseline; font-size:8.2pt; font-weight:700; color:#0b1e47; margin-bottom:0.25mm;">
          <span style="min-width:6mm; color:#047857;">${num}</span>
          <span>${title}</span>
        </div>
        ${subs.map(([sn, st]) => `
          <div style="display:flex; align-items:baseline; font-size:7.4pt; color:#1e293b; padding-left:5mm; margin-bottom:0.2mm;">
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
<title>Notutorr — Environment and Ecology Contents</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { margin: 0; padding: 0; font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; background: #ffffff; }
  .page { width: 210mm; height: 297mm; position: relative; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }

  /* Shankar IAS Inspired Minimalist Cover */
  .cover-page {
    background: #d7dbde;
    position: relative;
  }
  .cover-bg-art {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 42%;
    z-index: 0;
  }
  .cover-overlay {
    position: relative;
    z-index: 1;
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 16mm 16mm 14mm 16mm;
  }
  .cover-top-title {
    text-align: center;
    margin-top: 2mm;
  }
  .cover-title-text {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 38pt;
    font-weight: 700;
    letter-spacing: 1.5px;
    color: #1e293b;
    margin: 0;
    line-height: 1.05;
    text-transform: uppercase;
  }
  .cover-edition-row {
    display: flex;
    justify-content: flex-end;
    margin-top: 2.5mm;
    padding-right: 4mm;
  }
  .cover-edition-pill {
    font-family: "Segoe UI", Arial, sans-serif;
    font-size: 11pt;
    font-weight: 600;
    color: #334155;
    letter-spacing: 0.4px;
  }
  .cover-bottom-brand {
    margin-top: auto;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    text-align: right;
  }
  .cover-seal-wrap {
    display: flex;
    align-items: center;
    gap: 3.5mm;
    margin-bottom: 3mm;
  }
  .cover-seal-logo {
    height: 16mm;
    width: auto;
    border-radius: 6px;
    border: 1.5px solid #047857;
    box-shadow: 0 3px 10px rgba(0,0,0,0.12);
    background: #ffffff;
    padding: 1mm;
  }
  .cover-pub-name {
    font-family: "Segoe UI", Arial, sans-serif;
    font-size: 15pt;
    font-weight: 900;
    letter-spacing: 1.2px;
    color: #0f172a;
    text-transform: uppercase;
    line-height: 1.15;
  }
  .cover-pub-sub {
    font-size: 11.5pt;
    font-weight: 700;
    letter-spacing: 1px;
    color: #065f46;
    text-transform: uppercase;
  }
  .cover-rule {
    width: 105mm;
    height: 1.5px;
    background: #047857;
    margin: 2mm 0 2.5mm 0;
  }
  .cover-meta {
    font-size: 8.8pt;
    color: #1e293b;
    font-weight: 600;
    line-height: 1.45;
  }

  /* Vision-style Contents Pages */
  .toc-header { height:15mm; padding:0 12mm; border-bottom:1.5px solid #064e3b; display:flex; justify-content:space-between; align-items:center; }
  .toc-body { display:flex; flex:1; }
  .toc-main { width:85%; padding:4.5mm 6mm 3mm 12mm; display:flex; flex-direction:column; }
  .toc-notes { width:15%; border-left:1px solid #94a3b8; padding:4.5mm 4mm; }
  .toc-footer { height:10mm; padding:0 12mm; border-top:1px solid #cbd5e1; display:flex; justify-content:space-between; align-items:center; font-size:7.8pt; color:#475569; }
</style>
</head>
<body>
  <section class="page cover-page">
    <img class="cover-bg-art" src="${COVER_ART_URI}" alt="Environment and Ecology Cover" />
    <div class="cover-overlay">
      <div class="cover-top-title">
        <h1 class="cover-title-text">ENVIRONMENT<br/>&amp; ECOLOGY</h1>
      </div>
      <div class="cover-edition-row">
        <div class="cover-edition-pill">UPSC CSE Course Material &bull; GS Paper III &amp; Prelims</div>
      </div>

      <div class="cover-bottom-brand">
        <div class="cover-seal-wrap">
          <img class="cover-seal-logo" src="${LOGO_URI}" alt="Notutorr" />
        </div>
        <div class="cover-pub-name">NOTUTORR</div>
        <div class="cover-pub-sub">COURSE PUBLICATIONS</div>
        <div class="cover-rule"></div>
        <div class="cover-meta">
          5 Modules &bull; 20 Comprehensive Chapters &bull; 2015&ndash;2026 PYQs<br/>
          Full Study Material &bull; Visual Revision Notes &bull; Prelims &amp; Mains Practice<br/>
          <span style="color:#065f46; font-weight:700;">www.notutorr.com</span>
        </div>
      </div>
    </div>
  </section>

  <section class="page">
    <header class="toc-header">
      <div style="display:flex; align-items:center; gap:3mm;"><img src="${LOGO_URI}" style="height:8.5mm;" alt="Notutorr" /><span style="font-size:8pt; font-weight:700; color:#475569; text-transform:uppercase;">UPSC CSE Course Material</span></div>
      <div style="font-size:8.5pt; font-weight:800; color:#064e3b; text-transform:uppercase;">Environment and Ecology</div>
    </header>
    <div class="toc-body">
      <div class="toc-main">
        <div style="font-family:Georgia,serif; font-size:13pt; font-weight:700; color:#0b1e47; text-transform:uppercase;">Environment and Ecology</div>
        <div style="font-size:10pt; font-weight:700; color:#047857; border-bottom:1.5px solid #e2e8f0; padding-bottom:1.2mm; margin-bottom:3mm;">Contents &mdash; Modules 01, 02 &amp; 03 (Ecology, Biodiversity &amp; Pollution)</div>
        ${renderModuleBlock(modulesToc[0])}
        ${renderModuleBlock(modulesToc[1])}
        ${renderModuleBlock(modulesToc[2])}
      </div>
      <aside class="toc-notes"><div style="font-size:8.2pt; font-weight:700; color:#0b1e47; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div></aside>
    </div>
    <footer class="toc-footer">
      <div style="font-weight:700; color:#0b1e47;">Notutorr &bull; Environment and Ecology</div>
      <div style="color:#047857; font-weight:600;">www.notutorr.com</div>
      <div style="font-weight:700; color:#0b1e47;">Page 2</div>
    </footer>
  </section>

  <section class="page">
    <header class="toc-header">
      <div style="display:flex; align-items:center; gap:3mm;"><img src="${LOGO_URI}" style="height:8.5mm;" alt="Notutorr" /><span style="font-size:8pt; font-weight:700; color:#475569; text-transform:uppercase;">UPSC CSE Course Material</span></div>
      <div style="font-size:8.5pt; font-weight:800; color:#064e3b; text-transform:uppercase;">Environment and Ecology</div>
    </header>
    <div class="toc-body">
      <div class="toc-main">
        <div style="font-family:Georgia,serif; font-size:13pt; font-weight:700; color:#0b1e47; text-transform:uppercase;">Environment and Ecology</div>
        <div style="font-size:10pt; font-weight:700; color:#047857; border-bottom:1.5px solid #e2e8f0; padding-bottom:1.2mm; margin-bottom:3mm;">Contents &mdash; Modules 04 &amp; 05 (Climate Change, Laws &amp; Sustainable Development)</div>
        ${renderModuleBlock(modulesToc[3])}
        ${renderModuleBlock(modulesToc[4])}
        <div style="margin-top:auto; border:1px solid #94a3b8; background:#f8fafc; padding:3mm 4mm; font-size:7.4pt; color:#334155;">
          <strong>Copyright &copy; by Notutorr.</strong> All rights reserved. Designed exclusively for UPSC CSE Prelims &amp; Mains GS Paper III preparation.
        </div>
      </div>
      <aside class="toc-notes"><div style="font-size:8.2pt; font-weight:700; color:#0b1e47; border-bottom:1px solid #cbd5e1; padding-bottom:1mm;">Student Notes:</div></aside>
    </div>
    <footer class="toc-footer">
      <div style="font-weight:700; color:#0b1e47;">Notutorr &bull; Environment and Ecology</div>
      <div style="color:#047857; font-weight:600;">www.notutorr.com</div>
      <div style="font-weight:700; color:#0b1e47;">Page 3</div>
    </footer>
  </section>
</body>
</html>`;

const htmlPath = path.join(SCRATCH_DIR, 'env_ch00_contents.html');
fs.writeFileSync(htmlPath, tocHtmlPdf, 'utf-8');
const tmpPdf = path.join(os.tmpdir(), 'notutorr-env-toc-' + Date.now() + '.pdf');
const prof = path.join(os.tmpdir(), 'notutorr-edge-env-toc-' + Date.now());
execFileSync(EDGE_EXE, [
  '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
  `--user-data-dir=${prof}`, `--print-to-pdf=${tmpPdf}`,
  'file:///' + htmlPath.replace(/\\/g, '/').replace(/ /g, '%20'),
], { stdio: 'pipe', timeout: 60000 });

const pdfName = '00_Contents_Environment_and_Ecology.pdf';
fs.copyFileSync(tmpPdf, path.join(ENV_BASE_DIR, pdfName));
fs.copyFileSync(tmpPdf, path.join(PUB_ENV_DIR, pdfName));
const pdfBytes = fs.statSync(tmpPdf).size;
try { fs.unlinkSync(tmpPdf); fs.rmSync(prof, { recursive: true, force: true }); } catch {}

const webTocHtml = `<h2>Environment and Ecology &mdash; Complete 5-Module Syllabus &amp; Contents</h2>
<p>Comprehensive 20-chapter UPSC CSE Prelims &amp; Mains GS Paper III curriculum aligned with Shankar IAS (6th &amp; 8th Editions), Vision IAS VAM, NCERT Class 6&ndash;12, and 2025&ndash;2026 MoEFCC/UNFCCC updates &mdash; each chapter featuring Full Explanatory Study Material, Visual Quick Revision Notes, Verified 2015&ndash;2026 UPSC PYQs, 10 UPSC-Pattern Prelims MCQs, and 3 Mains Model Answers.</p>
${modulesToc.map(renderModuleBlock).join('')}`;

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
try {
  await pool.query(
    `INSERT INTO ls_chapters (id, module_id, subject_id, chapter_number, title, subheading, estimated_minutes, sort_order, status)
     VALUES ('environment-and-ecology-m01-ch-00', 'environment-and-ecology-mod-01', 'environment-and-ecology', 0, 'Contents', 'Environment and Ecology — Complete 5-Module, 20-Chapter Syllabus Index & Cover', 10, 0, 'published')
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, subheading = EXCLUDED.subheading, status = 'published', updated_at = NOW()`
  );
  await pool.query(
    `INSERT INTO ls_study_materials (id, subject_id, module_id, chapter_id, title, description, html_content, pdf_url, sort_order, status)
     VALUES ('environment-and-ecology-m01-ch00-notes', 'environment-and-ecology', 'environment-and-ecology-mod-01', 'environment-and-ecology-m01-ch-00', 'Contents: Environment and Ecology (5 Modules)', 'Vision-style syllabus index covering Modules 01 to 05 (20 Chapters) of Environment and Ecology.', $1, $2, 1, 'published')
     ON CONFLICT (id) DO UPDATE SET html_content = EXCLUDED.html_content, pdf_url = EXCLUDED.pdf_url, status = 'published', updated_at = NOW()`,
    [webTocHtml, `/learning-space/environment-and-ecology/${pdfName}`]
  );
  await pool.query(
    `INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload)
     VALUES ('environment-and-ecology-m01-ch00-res-notes', 'environment-and-ecology-m01-ch-00', 'notes', 'free', TRUE, $1::jsonb)
     ON CONFLICT (chapter_id, resource_type) DO UPDATE SET is_available = TRUE, payload = EXCLUDED.payload, updated_at = NOW()`,
    [JSON.stringify({ pdfDataUrl: `/learning-space/environment-and-ecology/${pdfName}`, fileUrl: `/learning-space/environment-and-ecology/${pdfName}` })]
  );
  console.log('ENV_COVER_AND_CONTENTS_PDF_AND_DB_OK:', pdfBytes, 'bytes');
} finally {
  await pool.end();
}
