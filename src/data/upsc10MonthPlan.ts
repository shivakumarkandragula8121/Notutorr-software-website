import {
  CustomPlanDraft,
  DailySubTask,
  GeneratedScheduleDay,
  MyPlanSubject,
  ScheduleCategory,
} from '../types/myPlan';

export interface UpscDailyStudyUnit {
  subject: string;
  chapterName: string;
  category: ScheduleCategory;
  bookRef: string;
  optionalTopic: string;
  csatOrCaFocus: string;
}

const SUBJECT_THEMES: Record<string, { bg1: string; bg2: string; accent: string; code: string }> = {
  Polity: { bg1: '#0F2942', bg2: '#1E40AF', accent: '#60A5FA', code: 'POL' },
  Geography: { bg1: '#064E3B', bg2: '#047857', accent: '#34D399', code: 'GEO' },
  History: { bg1: '#451A03', bg2: '#92400E', accent: '#FBBF24', code: 'HIS' },
  Economy: { bg1: '#1E1B4B', bg2: '#4338CA', accent: '#818CF8', code: 'ECO' },
  Environment: { bg1: '#134E4A', bg2: '#0F766E', accent: '#2DD4BF', code: 'ENV' },
  'Art & Culture': { bg1: '#581C87', bg2: '#7E22CE', accent: '#C084FC', code: 'ART' },
  'Science & Technology': { bg1: '#0C4A6E', bg2: '#0369A1', accent: '#38BDF8', code: 'S&T' },
  'International Relations': { bg1: '#172554', bg2: '#1D4ED8', accent: '#93C5FD', code: 'IR' },
  Governance: { bg1: '#1E293B', bg2: '#334155', accent: '#94A3B8', code: 'GOV' },
  'Social Justice': { bg1: '#3B0764', bg2: '#6B21A8', accent: '#D8B4FE', code: 'SOC' },
  Society: { bg1: '#4C0519', bg2: '#9F1239', accent: '#FDA4AF', code: 'IND' },
  'Internal Security': { bg1: '#312E81', bg2: '#4F46E5', accent: '#A5B4FC', code: 'SEC' },
  'Disaster Management': { bg1: '#7C2D12', bg2: '#C2410C', accent: '#FDBA74', code: 'DM' },
  Ethics: { bg1: '#3F2E05', bg2: '#854D0E', accent: '#FDE047', code: 'GS4' },
  CSAT: { bg1: '#083344', bg2: '#0E7490', accent: '#22D3EE', code: 'CSAT' },
  'Geography Optional': { bg1: '#022C22', bg2: '#065F46', accent: '#6EE7B7', code: 'OPT' },
  'Current Affairs': { bg1: '#1E3A8A', bg2: '#2563EB', accent: '#93C5FD', code: 'CA' },
  Essay: { bg1: '#311042', bg2: '#6D28D9', accent: '#DDD6FE', code: 'ESS' },
  Revision: { bg1: '#422006', bg2: '#A16207', accent: '#FDE047', code: 'REV' },
  'Mock Test': { bg1: '#4C0519', bg2: '#BE123C', accent: '#FDA4AF', code: 'MOCK' },
  Buffer: { bg1: '#0F172A', bg2: '#1E293B', accent: '#38BDF8', code: 'BUF' },
};

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function getTopicCardImageUrl(
  dayNumber: number,
  subject: string,
  category: ScheduleCategory,
  _chapterName?: string
): string {
  const matchedKey =
    Object.keys(SUBJECT_THEMES).find((k) => subject.toLowerCase().includes(k.toLowerCase())) ||
    (category === 'Mock Test'
      ? 'Mock Test'
      : category === 'Revision'
        ? 'Revision'
        : category === 'Essay'
          ? 'Essay'
          : category === 'Buffer'
            ? 'Buffer'
            : 'Polity');
  const theme = SUBJECT_THEMES[matchedKey] || SUBJECT_THEMES.Polity;
  const monthNum = Math.ceil(dayNumber / 30);
  const shortSubj = subject.length > 16 ? `${subject.slice(0, 15)}…` : subject;
  const catLabel = category.toUpperCase();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${theme.bg1}"/>
      <stop offset="100%" stop-color="${theme.bg2}"/>
    </linearGradient>
  </defs>
  <rect width="240" height="240" rx="28" fill="url(#g)"/>
  <circle cx="206" cy="34" r="46" fill="${theme.accent}" fill-opacity="0.14"/>
  <circle cx="32" cy="210" r="36" fill="${theme.accent}" fill-opacity="0.10"/>
  <rect x="16" y="16" width="108" height="26" rx="13" fill="#FFFFFF" fill-opacity="0.14"/>
  <text x="70" y="33" text-anchor="middle" font-family="system-ui,Segoe UI,sans-serif" font-size="11" font-weight="800" fill="#FFFFFF">DAY ${dayNumber} · M${monthNum}</text>
  <rect x="16" y="62" width="208" height="96" rx="18" fill="#000000" fill-opacity="0.22" stroke="${theme.accent}" stroke-opacity="0.35" stroke-width="1.5"/>
  <text x="120" y="106" text-anchor="middle" font-family="system-ui,Segoe UI,sans-serif" font-size="34" font-weight="900" letter-spacing="1.5" fill="${theme.accent}">${escapeXml(theme.code)}</text>
  <text x="120" y="138" text-anchor="middle" font-family="system-ui,Segoe UI,sans-serif" font-size="13.5" font-weight="700" fill="#F8FAFC">${escapeXml(shortSubj)}</text>
  <rect x="16" y="176" width="208" height="44" rx="12" fill="#FFFFFF" fill-opacity="0.10"/>
  <text x="120" y="195" text-anchor="middle" font-family="system-ui,Segoe UI,sans-serif" font-size="10.5" font-weight="800" letter-spacing="1" fill="${theme.accent}">${escapeXml(catLabel)}</text>
  <text x="120" y="211" text-anchor="middle" font-family="system-ui,Segoe UI,sans-serif" font-size="10" font-weight="600" fill="#CBD5E1">NOTUTORR 10-MONTH PLAN</text>
</svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// 240+ structured daily curriculum units across Months 1-10 (Prelims + Mains + Geography Optional)
export const UPSC_10_MONTH_CURRICULUM: UpscDailyStudyUnit[] = [
  // ================= MONTH 1: POLITY + PHYSICAL GEOGRAPHY + GEO OPTIONAL PAPER I (GEOMORPHOLOGY) =================
  {
    subject: 'Polity',
    chapterName: 'Historical Background, Regulating Acts & Making of Constitution',
    category: 'Prelims',
    bookRef: 'NCERT Class XI (Indian Constitution at Work) + M. Laxmikanth Ch. 1–2',
    optionalTopic: 'Geography Optional (Paper I — Geomorphology): Factors Controlling Landform Development & Endogenetic Forces (Savindra Singh Ch. 1–2)',
    csatOrCaFocus: '25 Polity Prelims MCQs + Notutorr 7:00 PM Daily Current Affairs',
  },
  {
    subject: 'Polity',
    chapterName: 'Salient Features, Preamble, Union & Territory, Citizenship',
    category: 'Prelims',
    bookRef: 'M. Laxmikanth Ch. 3–6 + Bare Act Articles 1–11',
    optionalTopic: 'Geography Optional (Paper I — Geomorphology): Origin & Evolution of Earth’s Crust, Continental Drift & Plate Tectonics',
    csatOrCaFocus: '25 Polity Prelims MCQs + 1 Mains Answer (Preamble/Citizenship)',
  },
  {
    subject: 'Polity',
    chapterName: 'Fundamental Rights (Articles 12–22): Equality & Freedom',
    category: 'Prelims',
    bookRef: 'M. Laxmikanth Ch. 7 + Landmark SC Judgments (Maneka Gandhi, Kesavananda)',
    optionalTopic: 'Geography Optional (Paper I — Geomorphology): Isostasy, Earthquakes, Tsunamis & Volcanism',
    csatOrCaFocus: '25 Fundamental Rights MCQs + 1 Mains Answer on Art. 19/21',
  },
  {
    subject: 'Polity',
    chapterName: 'Fundamental Rights (Articles 23–35), Writs & Basic Structure Doctrine',
    category: 'Prelims',
    bookRef: 'M. Laxmikanth Ch. 7 & 10–11',
    optionalTopic: 'Geography Optional (Paper I — Geomorphology): Geosynclines, Mountain Building (Kober, Holmes) & Geomorphic Cycles (Davis & Penck)',
    csatOrCaFocus: '25 Writs & Basic Structure MCQs + Daily Current Affairs',
  },
  {
    subject: 'Polity',
    chapterName: 'Directive Principles of State Policy (DPSP) & Fundamental Duties',
    category: 'Prelims',
    bookRef: 'M. Laxmikanth Ch. 8–9 + FR vs DPSP Constitutional Balance',
    optionalTopic: 'Geography Optional (Paper I — Geomorphology): Slope Development, Denudation Chronology & Channel Morphology',
    csatOrCaFocus: '25 DPSP/FD MCQs + 1 Mains Answer on Uniform Civil Code / Welfare State',
  },
  {
    subject: 'Polity',
    chapterName: 'Amendment Procedure, Parliamentary vs Presidential System & Federalism',
    category: 'Mains',
    bookRef: 'M. Laxmikanth Ch. 10, 12–13',
    optionalTopic: 'Geography Optional (Paper I — Geomorphology): Erosion Surfaces, Rejuvenation & Applied Geomorphology (Hydrology & Urban)',
    csatOrCaFocus: '2 Mains Answers on Cooperative Federalism + Daily CA',
  },
  {
    subject: 'Polity',
    chapterName: 'Centre-State & Inter-State Relations, Emergency Provisions (Art. 352–360)',
    category: 'Mains',
    bookRef: 'M. Laxmikanth Ch. 14–16 + Sarkaria & Punchhi Commission Recommendations',
    optionalTopic: 'Geography Optional (Paper I — Climatology): Temperature & Pressure Belts, Atmospheric Circulation & Planetary Winds',
    csatOrCaFocus: '25 Federalism/Emergency MCQs + 1 Mains Answer on Art. 356',
  },
  {
    subject: 'Polity',
    chapterName: 'Union Executive: President, Vice-President, Prime Minister & Council of Ministers',
    category: 'Prelims',
    bookRef: 'M. Laxmikanth Ch. 17–20',
    optionalTopic: 'Geography Optional (Paper I — Climatology): Monsoons, Jet Streams (Subtropical & Tropical Easterly) & ENSO/IOD',
    csatOrCaFocus: '25 Union Executive MCQs + Daily Current Affairs',
  },
  {
    subject: 'Polity',
    chapterName: 'Parliament: Composition, Sessions, Motions, Bills & Parliamentary Committees',
    category: 'Prelims',
    bookRef: 'M. Laxmikanth Ch. 22–23 (High-Weightage Prelims + Mains)',
    optionalTopic: 'Geography Optional (Paper I — Climatology): Air Masses, Frontogenesis, Temperate & Tropical Cyclones',
    csatOrCaFocus: '30 Parliament MCQs + 1 Mains Answer on Parliamentary Decline/Reforms',
  },
  {
    subject: 'Polity',
    chapterName: 'State Executive & State Legislature (Governor Discretionary Powers)',
    category: 'Mains',
    bookRef: 'M. Laxmikanth Ch. 30–33 + S.R. Bommai & Nabam Rebia Judgments',
    optionalTopic: 'Geography Optional (Paper I — Climatology): Koeppen’s & Thornthwaite’s Climatic Classification, Hydrological Cycle',
    csatOrCaFocus: '2 Mains Answers on Governor’s Role + Daily Current Affairs',
  },
  {
    subject: 'Polity',
    chapterName: 'Supreme Court, High Courts, Judicial Review, PIL & Tribunals',
    category: 'Prelims',
    bookRef: 'M. Laxmikanth Ch. 26, 28, 34–35',
    optionalTopic: 'Geography Optional (Paper I — Climatology): Global Climatic Change, Urban Heat Islands & Applied Climatology',
    csatOrCaFocus: '25 Judiciary MCQs + 1 Mains Answer on Collegium / Judicial Accountability',
  },
  {
    subject: 'Polity',
    chapterName: 'Panchayati Raj (73rd Amendment), Municipalities (74th Amendment) & PESA',
    category: 'Mains',
    bookRef: 'M. Laxmikanth Ch. 38–39 + 2nd ARC Local Governance',
    optionalTopic: 'Geography Optional (Paper I — Oceanography): Bottom Topography of Atlantic, Indian & Pacific Oceans',
    csatOrCaFocus: '25 Local Body MCQs + 1 Mains Answer on 3Fs (Funds, Functions, Functionaries)',
  },
  {
    subject: 'Polity',
    chapterName: 'Scheduled & Tribal Areas (5th/6th Schedule) + Special Provisions (Art. 371)',
    category: 'Prelims',
    bookRef: 'M. Laxmikanth Ch. 40–41 + Union Territories',
    optionalTopic: 'Geography Optional (Paper I — Oceanography): Temperature & Salinity of Oceans, Heat & Salt Budget',
    csatOrCaFocus: '25 Schedule V/VI MCQs + Daily Current Affairs',
  },
  {
    subject: 'Polity',
    chapterName: 'Constitutional Bodies: ECI, UPSC, CAG, Finance Commission, NCSC/NCST/NCBC',
    category: 'Prelims',
    bookRef: 'M. Laxmikanth Ch. 42–51 (Comparative Chart)',
    optionalTopic: 'Geography Optional (Paper I — Oceanography): Ocean Currents, Waves, Tides & Marine Deposits',
    csatOrCaFocus: '30 Constitutional Bodies MCQs + 1 Mains Answer on ECI/CAG Independence',
  },
  {
    subject: 'Polity',
    chapterName: 'Non-Constitutional Bodies, Anti-Defection Law (10th Schedule) & Elections',
    category: 'Prelims',
    bookRef: 'M. Laxmikanth Ch. 52–60, 67 + RPA 1950 & 1951',
    optionalTopic: 'Geography Optional (Paper I — Oceanography): Coral Reefs, Coral Bleaching, Sea-Level Changes & Law of the Sea (UNCLOS)',
    csatOrCaFocus: '25 RPA & Anti-Defection MCQs + Daily Current Affairs',
  },
  {
    subject: 'Geography',
    chapterName: 'Universe, Earth Interior, Rocks & Geomorphic Processes',
    category: 'Prelims',
    bookRef: 'NCERT Class XI (Fundamentals of Physical Geography) Ch. 1–6',
    optionalTopic: 'Geography Optional (Paper I — Biogeography): Genesis of Soils, Soil Profile & World Soil Classification',
    csatOrCaFocus: '25 Physical Geography MCQs + Atlas Mapping',
  },
  {
    subject: 'Geography',
    chapterName: 'Landforms & Their Evolution (Fluvial, Aeolian, Glacial, Karst & Coastal)',
    category: 'Prelims',
    bookRef: 'NCERT Class XI Physical Geography Ch. 7 + GC Leong Ch. 5–10',
    optionalTopic: 'Geography Optional (Paper I — Biogeography): Factors Influencing World Distribution of Plants & Animals, Social Forestry',
    csatOrCaFocus: '25 Landforms MCQs + Diagram Practice',
  },
  {
    subject: 'Geography',
    chapterName: 'Atmosphere: Composition, Insolation, Heat Budget & Pressure Belts',
    category: 'Prelims',
    bookRef: 'NCERT Class XI Physical Geography Ch. 8–10 + GC Leong Ch. 13',
    optionalTopic: 'Geography Optional (Paper I — Environmental Geography): Principle of Ecology, Human Ecological Adaptations & Ecosystem',
    csatOrCaFocus: '25 Climatology MCQs + Daily Current Affairs',
  },
  {
    subject: 'Geography',
    chapterName: 'Precipitation, Cyclones, World Climatic Regions & Vegetation Biomes',
    category: 'Prelims',
    bookRef: 'NCERT Class XI Physical Geography Ch. 11–12 + GC Leong Ch. 14–25',
    optionalTopic: 'Geography Optional (Paper I — Environmental Geography): Environmental Degradation, Management, Conservation & Sustainable Development',
    csatOrCaFocus: '25 World Climate MCQs + 1 Mains Answer on Tropical Cyclones',
  },
  {
    subject: 'Geography',
    chapterName: 'Oceans: Relief, Temperature, Salinity, Ocean Currents & Coral Ecosystems',
    category: 'Prelims',
    bookRef: 'NCERT Class XI Physical Geography Ch. 13–14 + GC Leong Ch. 12',
    optionalTopic: 'Geography Optional (Paper I Revision): Paper I Section A (Physical Geography) Full PYQ Review',
    csatOrCaFocus: '25 Oceanography MCQs + World Currents Map Practice',
  },
  {
    subject: 'Geography',
    chapterName: 'India: Location, Geological Structure & Physiographic Divisions (Himalayas, Plains, Plateau)',
    category: 'Prelims',
    bookRef: 'NCERT Class XI (India Physical Environment) Ch. 1–2 + Oxford Atlas',
    optionalTopic: 'Geography Optional (Paper I — Perspectives in Human Geography): Areal Differentiation, Regional Synthesis & Dichotomy',
    csatOrCaFocus: '25 Indian Physiography MCQs + Passes/Peaks Map Drill',
  },
  {
    subject: 'Geography',
    chapterName: 'Indian Drainage System: Himalayan vs Peninsular Rivers, Lakes & Interlinking',
    category: 'Prelims',
    bookRef: 'NCERT Class XI India Physical Environment Ch. 3 + Atlas',
    optionalTopic: 'Geography Optional (Paper I — Perspectives): Quantitative Revolution, Behaviouralism, Radicalism & Welfare Geography',
    csatOrCaFocus: '25 Rivers & Tributaries MCQs + 1 Mains Answer on River Interlinking',
  },
  {
    subject: 'Geography',
    chapterName: 'Indian Monsoon Mechanism, El-Nino/IOD, Soils & Natural Vegetation',
    category: 'Prelims',
    bookRef: 'NCERT Class XI India Physical Environment Ch. 4–6',
    optionalTopic: 'Geography Optional (Paper I — Perspectives): Languages, Religions, Secularisation & Cultural Regions of the World',
    csatOrCaFocus: '25 Monsoon & Soils MCQs + Daily Current Affairs',
  },
  {
    subject: 'Geography',
    chapterName: 'Human & Economic Geography: Primary, Secondary, Tertiary Activities & Minerals',
    category: 'Mains',
    bookRef: 'NCERT Class XII (Fundamentals of Human Geography + India People & Economy)',
    optionalTopic: 'Geography Optional (Paper I — Economic Geography): World Economic Development, Resources, Energy Crisis & Limits to Growth',
    csatOrCaFocus: '25 Resources/Minerals MCQs + 1 Mains Answer on Critical Minerals',
  },

  // ================= MONTH 2: HISTORY (ANCIENT + MODERN) + ECONOMY + GEO OPTIONAL PAPER I (HUMAN) =================
  {
    subject: 'History',
    chapterName: 'Prehistoric India, Indus Valley Civilization & Vedic Age',
    category: 'Prelims',
    bookRef: 'NCERT Class VI/XII (Themes Part I) + R.S. Sharma Ch. 5–11',
    optionalTopic: 'Geography Optional (Paper I — Economic Geography): World Agriculture Typologies (Whittlesey), Von Thunen Model & Food Security',
    csatOrCaFocus: '25 IVC/Vedic MCQs + Harappan Sites Map Drill',
  },
  {
    subject: 'History',
    chapterName: 'Mahajanapadas, Buddhism, Jainism & Mauryan Empire (Ashoka’s Dhamma)',
    category: 'Prelims',
    bookRef: 'R.S. Sharma Ch. 12–18 + NCERT Themes Part I',
    optionalTopic: 'Geography Optional (Paper I — Economic Geography): World Industries (Weber’s Industrial Location Theory) & World Trade Patterns',
    csatOrCaFocus: '30 Buddhism/Jainism/Mauryan MCQs + Daily Current Affairs',
  },
  {
    subject: 'History',
    chapterName: 'Post-Mauryan Era (Kushanas, Satavahanas), Sangam Age & Gupta Golden Age',
    category: 'Prelims',
    bookRef: 'R.S. Sharma Ch. 19–25',
    optionalTopic: 'Geography Optional (Paper I — Population & Settlement): Growth & Distribution of World Population, Demographic Transition',
    csatOrCaFocus: '25 Sangam/Gupta MCQs + 1 Mains Answer on Gupta Art & Science',
  },
  {
    subject: 'History',
    chapterName: 'Post-Gupta Period, Harsha, Pallavas, Chalukyas & Chola Administration',
    category: 'Prelims',
    bookRef: 'R.S. Sharma Ch. 26–29 + Tamil Nadu Class XI Ch. 10–12',
    optionalTopic: 'Geography Optional (Paper I — Population & Settlement): Migration Theories, Population Problems & Human Development Index',
    csatOrCaFocus: '25 Chola/Pallava MCQs + Daily Current Affairs',
  },
  {
    subject: 'History',
    chapterName: 'Advent of Europeans, Decline of Mughals & British Expansion (Bengal, Mysore, Marathas)',
    category: 'Prelims',
    bookRef: 'Spectrum Modern India Ch. 3–5',
    optionalTopic: 'Geography Optional (Paper I — Settlement Geography): Rural & Urban Settlements, Urbanization Trends & Primate City',
    csatOrCaFocus: '25 Modern History Expansion MCQs + Chronology Drill',
  },
  {
    subject: 'History',
    chapterName: 'British Economic Policies, Land Revenue Systems & Tribal/Peasant Uprisings',
    category: 'Mains',
    bookRef: 'Spectrum Modern India Ch. 6 + Bipan Chandra',
    optionalTopic: 'Geography Optional (Paper I — Settlement Geography): Central Place Theory (Christaller), Rank-Size Rule & Urban Morphology',
    csatOrCaFocus: '25 Uprisings MCQs + 1 Mains Answer on Drain of Wealth',
  },
  {
    subject: 'History',
    chapterName: 'Revolt of 1857: Causes, Centres, Leaders, Failure & Impact (Act of 1858)',
    category: 'Prelims',
    bookRef: 'Spectrum Modern India Ch. 7',
    optionalTopic: 'Geography Optional (Paper I — Regional Planning): Concept of Region, Types of Regions & Methods of Regionalisation',
    csatOrCaFocus: '25 Revolt 1857 MCQs + 1 Mains Answer on 1857 Nature & Legacy',
  },
  {
    subject: 'History',
    chapterName: 'Socio-Religious Reform Movements (Brahmo Samaj, Arya Samaj, Phule, Aligarh)',
    category: 'Prelims',
    bookRef: 'Spectrum Modern India Ch. 8–9',
    optionalTopic: 'Geography Optional (Paper I — Regional Planning): Growth Centres & Growth Poles (Perroux), Regional Imbalances',
    csatOrCaFocus: '30 Reformers MCQs + 1 Mains Answer on Women’s Emancipation',
  },
  {
    subject: 'History',
    chapterName: 'Rise of Nationalism, INC Formation, Moderate Phase & Swadeshi Movement (1885–1909)',
    category: 'Prelims',
    bookRef: 'Spectrum Modern India Ch. 10–12',
    optionalTopic: 'Geography Optional (Paper I — Regional Planning): Environmental Issues in Regional Planning & Sustainable Development Planning',
    csatOrCaFocus: '25 Swadeshi/Moderates MCQs + Daily Current Affairs',
  },
  {
    subject: 'History',
    chapterName: 'Revolutionary Extremism, Home Rule League, Lucknow Pact & Montagu-Chelmsford (1909–1919)',
    category: 'Prelims',
    bookRef: 'Spectrum Modern India Ch. 13–14',
    optionalTopic: 'Geography Optional (Paper I — Models & Laws): System Analysis in Geography, Malthusian/Marxian Models & Gravity Model',
    csatOrCaFocus: '25 Home Rule/Revolutionaries MCQs + Daily Current Affairs',
  },
  {
    subject: 'History',
    chapterName: 'Emergence of Gandhi: Champaran, Kheda, Rowlatt Satyagraha & Non-Cooperation (1915–1922)',
    category: 'Prelims',
    bookRef: 'Spectrum Modern India Ch. 15–16',
    optionalTopic: 'Geography Optional (Paper I — Models & Laws): Heartland (Mackinder) & Rimland (Spykman) Theories, Rostow’s Growth Model',
    csatOrCaFocus: '25 Gandhian Era MCQs + 1 Mains Answer on NCM Significance',
  },
  {
    subject: 'History',
    chapterName: 'Swarajists, Simon Commission, Bhagat Singh/HSRA & Civil Disobedience Movement (1923–1934)',
    category: 'Prelims',
    bookRef: 'Spectrum Modern India Ch. 17–19',
    optionalTopic: 'Geography Optional (Paper I Revision): Paper I Section B (Human Geography) Full PYQ Writing (2015–2026)',
    csatOrCaFocus: '25 CDM & Round Table MCQs + Daily Current Affairs',
  },
  {
    subject: 'History',
    chapterName: 'GOI Act 1935, Congress Ministries, Quit India Movement, INA & Independence (1935–1947)',
    category: 'Prelims',
    bookRef: 'Spectrum Modern India Ch. 20–25 + Constitutional Development Appendix',
    optionalTopic: 'Geography Optional (Paper I Full Mock): Write 4 Timed Questions from Paper I (2 Sec A + 2 Sec B)',
    csatOrCaFocus: '30 Quit India/Cabinet Mission MCQs + 1 Mains Answer on Subhas Bose & INA',
  },
  {
    subject: 'Economy',
    chapterName: 'National Income Accounting: GDP, GNP, NNP, Real vs Nominal & Potential GDP',
    category: 'Prelims',
    bookRef: 'NCERT Class XII Macroeconomics Ch. 1–2 + Vivek Singh Ch. 1',
    optionalTopic: 'Geography Optional (Paper II — Physical Setting of India): Space Relationship with Neighbours & Structure/Relief of India',
    csatOrCaFocus: '25 National Income MCQs + Daily Current Affairs',
  },
  {
    subject: 'Economy',
    chapterName: 'Money & Banking: Money Supply (M1–M4), RBI Monetary Policy Tools & Inflation',
    category: 'Prelims',
    bookRef: 'NCERT Class XII Macro Ch. 3 + Vivek Singh Ch. 2–3',
    optionalTopic: 'Geography Optional (Paper II — Physical Setting): Drainage Systems, Watersheds, Mechanism of Indian Monsoon & Climatic Regions',
    csatOrCaFocus: '30 RBI/Inflation MCQs + 1 Mains Answer on Monetary Policy Committee',
  },
  {
    subject: 'Economy',
    chapterName: 'Banking Sector Reforms, NPAs, IBC, Basel Norms, NBFCs & Digital Payments (UPI/CBDC)',
    category: 'Mains',
    bookRef: 'Vivek Singh Ch. 3 + RBI Financial Stability Report',
    optionalTopic: 'Geography Optional (Paper II — Physical Setting): Natural Vegetation, Soil Types & Distribution of India',
    csatOrCaFocus: '25 Banking/IBC MCQs + 1 Mains Answer on Financial Inclusion',
  },
  {
    subject: 'Economy',
    chapterName: 'Fiscal Policy, Union Budget, Deficit Indicators, FRBM & GST Architecture',
    category: 'Prelims',
    bookRef: 'NCERT Class XII Macro Ch. 5 + Vivek Singh Ch. 4',
    optionalTopic: 'Geography Optional (Paper II — Resources): Land, Surface & Ground Water, Energy, Minerals & Biotic Resources',
    csatOrCaFocus: '25 Budget/FRBM/GST MCQs + 1 Mains Answer on Capex-Led Growth',
  },
  {
    subject: 'Economy',
    chapterName: 'Agriculture: MSP, PDS, Buffer Stocks, Land Reforms, e-NAM & Food Processing',
    category: 'Mains',
    bookRef: 'Vivek Singh Ch. 6–7 + Ashok Dalwai Committee Notes',
    optionalTopic: 'Geography Optional (Paper II — Resources): Forest & Wildlife Resources and Conservation, Energy Crisis in India',
    csatOrCaFocus: '25 Agriculture/MSP MCQs + 1 Mains Answer on Crop Diversification',
  },
  {
    subject: 'Economy',
    chapterName: 'Industry, Infrastructure, PPP Models, PM Gati Shakti, MSMEs & PLI Schemes',
    category: 'Mains',
    bookRef: 'Vivek Singh Ch. 8 + Economic Survey Infrastructure Chapter',
    optionalTopic: 'Geography Optional (Paper II — Agriculture): Infrastructure (Irrigation, Seeds, Fertilizers), Institutional Factors & Land Holdings',
    csatOrCaFocus: '2 Mains Answers on Logistics/PLI + Daily Current Affairs',
  },
  {
    subject: 'Economy',
    chapterName: 'External Sector: Balance of Payments, Exchange Rate, Forex Reserves, FDI & FPI',
    category: 'Prelims',
    bookRef: 'NCERT Class XII Macro Ch. 6 + Vivek Singh Ch. 5',
    optionalTopic: 'Geography Optional (Paper II — Agriculture): Cropping Patterns, Agricultural Productivity, Green Revolution & Agro-Climatic Regions',
    csatOrCaFocus: '30 BoP/Exchange Rate MCQs + Daily Current Affairs',
  },
  {
    subject: 'Economy',
    chapterName: 'International Economic Institutions (IMF, World Bank, WTO AoA) & FTAs',
    category: 'Prelims',
    bookRef: 'Vivek Singh Ch. 5 (WTO Amber/Blue/Green Box Subsidies)',
    optionalTopic: 'Geography Optional (Paper II — Agriculture): Dryland Farming, Livestock Resources, White Revolution, Aquaculture & Agro-Forestry',
    csatOrCaFocus: '25 WTO/IMF MCQs + 1 Mains Answer on WTO Peace Clause & MSP',
  },
  {
    subject: 'Economy',
    chapterName: 'Inclusive Growth, Poverty Estimation, Inequality, Unemployment & Skill India',
    category: 'Mains',
    bookRef: 'Vivek Singh Ch. 9 + NITI Aayog Multidimensional Poverty Index',
    optionalTopic: 'Geography Optional (Paper II — Industry): Evolution of Industries, Locational Factors of Cotton, Jute, Iron & Steel, Aluminium',
    csatOrCaFocus: '25 Poverty/MPI MCQs + 1 Mains Answer on Demographic Dividend',
  },
  {
    subject: 'Economy',
    chapterName: 'Capital Markets (SEBI, Bonds, Derivatives, REITs/InvITs) & Gig Economy',
    category: 'Prelims',
    bookRef: 'Vivek Singh Capital Market Notes + Current Affairs',
    optionalTopic: 'Geography Optional (Paper II — Industry): Pharmaceutical, Automobile, Cottage/Agro-Based Industries, Industrial Complexes & SEZs',
    csatOrCaFocus: '25 Capital Market MCQs + Daily Current Affairs',
  },

  // ================= MONTH 3: ENVIRONMENT + MEDIEVAL & ART/CULTURE + GEO OPTIONAL PAPER II =================
  {
    subject: 'Environment',
    chapterName: 'Ecology Principles, Terrestrial & Aquatic Ecosystems (Wetlands, Mangroves, Estuaries)',
    category: 'Prelims',
    bookRef: 'PMF IAS / Shankar IAS Environment Ch. 1–4',
    optionalTopic: 'Geography Optional (Paper II — Transport, Comm & Trade): Road, Railway, Waterway, Airway & Pipeline Networks in India',
    csatOrCaFocus: '25 Ecology MCQs + Ramsar Sites Map Drill',
  },
  {
    subject: 'Environment',
    chapterName: 'Biodiversity, IUCN Red List, Protected Areas (NP, WLS, Biosphere Reserves, Tiger Reserves)',
    category: 'Prelims',
    bookRef: 'PMF IAS Environment + Wildlife Institute of India Map List',
    optionalTopic: 'Geography Optional (Paper II — Transport & Trade): Trade Policy, Ports & Their Hinterlands, Space & IT Communication',
    csatOrCaFocus: '30 Protected Areas MCQs + National Parks Map Drill',
  },
  {
    subject: 'Environment',
    chapterName: 'Environmental Acts & Bodies: WPA 1972, EPA 1986, Forest Acts, NGT, CAMPA & EIA',
    category: 'Prelims',
    bookRef: 'PMF IAS Environment (Acts & Policies Section)',
    optionalTopic: 'Geography Optional (Paper II — Cultural Setting): Historical Perspective of Indian Society, Racial, Linguistic & Ethnic Diversities',
    csatOrCaFocus: '25 Environmental Laws MCQs + 1 Mains Answer on EIA Reforms',
  },
  {
    subject: 'Environment',
    chapterName: 'Climate Change, UNFCCC COP Summits, Paris Agreement, Carbon Markets & NDCs',
    category: 'Prelims',
    bookRef: 'PMF IAS Environment (Climate Change & Summits)',
    optionalTopic: 'Geography Optional (Paper II — Cultural Setting): Religious Minorities, Major Tribes, Tribal Areas & Demographic Attributes',
    csatOrCaFocus: '25 Climate Conventions MCQs + 1 Mains Answer on India’s Net Zero 2070',
  },
  {
    subject: 'Environment',
    chapterName: 'International Conventions: CBD (Kunming-Montreal), CITES, CMS, Ramsar, Stockholm & Basel',
    category: 'Prelims',
    bookRef: 'PMF IAS Environment (International Conventions)',
    optionalTopic: 'Geography Optional (Paper II — Settlements): Types, Patterns & Morphology of Rural Settlements; Urbanisation & Functional Classification',
    csatOrCaFocus: '25 Conventions MCQs + Daily Current Affairs',
  },
  {
    subject: 'Environment',
    chapterName: 'Pollution (Air/Water/E-Waste/Plastic), National Green Hydrogen & Renewable Energy',
    category: 'Mains',
    bookRef: 'PMF IAS Environment + MNRE Annual Report Highlights',
    optionalTopic: 'Geography Optional (Paper II — Settlements): Conurbations, Metropolitan Regions, Urban Sprawl, Slums & Town Planning (Smart Cities)',
    csatOrCaFocus: '25 Pollution/Renewables MCQs + 1 Mains Answer on Urban Air Quality',
  },
  {
    subject: 'History',
    chapterName: 'Early Medieval India (Tripartite Struggle), Delhi Sultanate Administration & Economy',
    category: 'Prelims',
    bookRef: 'Satish Chandra Medieval India Ch. 1–7 + NCERT Themes Part II',
    optionalTopic: 'Geography Optional (Paper II — Regional Development & Planning): Experience of Regional Planning in India, Five-Year Plans & Command Area Dev',
    csatOrCaFocus: '25 Sultanate Terminology MCQs + Daily Current Affairs',
  },
  {
    subject: 'History',
    chapterName: 'Vijayanagara & Bahmani Kingdoms, Bhakti & Sufi Movements',
    category: 'Prelims',
    bookRef: 'Satish Chandra Ch. 8–10 + NCERT Themes Part II Ch. 6–7',
    optionalTopic: 'Geography Optional (Paper II — Regional Dev): Watershed Management, Multi-Level Planning, Decentralised Planning & Panchayati Raj',
    csatOrCaFocus: '25 Vijayanagara/Bhakti MCQs + 1 Mains Answer on Bhakti Syncretism',
  },
  {
    subject: 'History',
    chapterName: 'Mughal Empire: Akbar to Aurangzeb, Mansabdari, Jagirdari & Agrarian Crisis',
    category: 'Prelims',
    bookRef: 'Satish Chandra Ch. 11–18',
    optionalTopic: 'Geography Optional (Paper II — Regional Dev): Planning for Backward Areas, Desert, Drought-Prone, Hill & Tribal Area Dev; NITI Aayog',
    csatOrCaFocus: '25 Mughal Administration MCQs + Daily Current Affairs',
  },
  {
    subject: 'Art & Culture',
    chapterName: 'Indian Architecture: Harappan, Mauryan Pillars, Stupas, Cave & Rock-Cut Architecture',
    category: 'Prelims',
    bookRef: 'NCERT Class XI (An Introduction to Indian Art) Ch. 1–4 + Nitin Singhania',
    optionalTopic: 'Geography Optional (Paper II — Political Aspects): Geographical Basis of Indian Federalism, State Reorganisation & Emergence of New States',
    csatOrCaFocus: '25 Architecture MCQs + 1 Mains Answer on Rock-Cut Traditions',
  },
  {
    subject: 'Art & Culture',
    chapterName: 'Temple Architecture (Nagara, Dravida, Vesara) & Indo-Islamic/Mughal Architecture',
    category: 'Prelims',
    bookRef: 'NCERT Class XI Fine Arts Ch. 6–8 + Nitin Singhania Ch. 1',
    optionalTopic: 'Geography Optional (Paper II — Political Aspects): Regional Consciousness, Inter-State Disputes (River Water/Borders) & India’s International Boundaries',
    csatOrCaFocus: '25 Temple/Indo-Islamic MCQs + Visual Architecture Recall',
  },
  {
    subject: 'Art & Culture',
    chapterName: 'Indian Paintings (Mural, Ajanta, Mughal, Pahari, Rajput) & Sculptures (Gandhara/Mathura)',
    category: 'Prelims',
    bookRef: 'NCERT Class XI Fine Arts Ch. 5 + Nitin Singhania Ch. 2',
    optionalTopic: 'Geography Optional (Paper II — Political Aspects): Cross-Border Terrorism, India’s Role in World Affairs & Geopolitics of South Asia & Indian Ocean',
    csatOrCaFocus: '25 Paintings/Sculpture MCQs + Daily Current Affairs',
  },
  {
    subject: 'Art & Culture',
    chapterName: 'Classical Dances, Hindustani vs Carnatic Music, Puppetry & Theatre',
    category: 'Prelims',
    bookRef: 'Nitin Singhania Ch. 5–7',
    optionalTopic: 'Geography Optional (Paper II — Contemporary Issues): Ecological Issues (Landslides, Earthquakes, Tsunamis, Floods, Droughts)',
    csatOrCaFocus: '25 Performing Arts MCQs + Daily Current Affairs',
  },
  {
    subject: 'Art & Culture',
    chapterName: 'Indian Literature (Sanskrit, Sangam, Pali/Prakrit), Six Schools of Philosophy & UNESCO Sites',
    category: 'Prelims',
    bookRef: 'Nitin Singhania Ch. 12–16 + UNESCO List',
    optionalTopic: 'Geography Optional (Paper II — Contemporary Issues): Epidemics, Deforestation, Desertification, Soil Erosion & EIA',
    csatOrCaFocus: '25 Philosophy/Literature MCQs + 1 Mains Answer on Indian Heritage',
  },

  // ================= MONTH 4: GOVERNANCE + SOCIAL JUSTICE + IR + S&T + GEO OPTIONAL PAPER II COMPLETION =================
  {
    subject: 'Governance',
    chapterName: 'Good Governance, Transparency, RTI Act, Citizen’s Charters & Social Audit',
    category: 'Mains',
    bookRef: '2nd ARC 1st & 12th Reports + Laxmikanth Governance',
    optionalTopic: 'Geography Optional (Paper II — Contemporary Issues): Population Explosion, Food Security, Globalisation & Indian Economy',
    csatOrCaFocus: '2 Mains Answers on RTI & Social Audit + Daily CA',
  },
  {
    subject: 'Governance',
    chapterName: 'e-Governance (JAM Trinity, UMANG, Bhashini, DPI), Role of Civil Services in Democracy',
    category: 'Mains',
    bookRef: '2nd ARC 10th & 11th Reports + MeitY DPI Briefs',
    optionalTopic: 'Geography Optional (Paper II — Map Work): 20 Major Physical & River Sites on Outline Map of India (2015–2026 PYQ List)',
    csatOrCaFocus: '2 Mains Answers on Digital Public Infrastructure & Lateral Entry',
  },
  {
    subject: 'Governance',
    chapterName: 'Pressure Groups, NGOs, Self-Help Groups (SHGs), Regulatory & Quasi-Judicial Bodies',
    category: 'Mains',
    bookRef: 'Mains 365 Governance + NITI Aayog SHG Studies',
    optionalTopic: 'Geography Optional (Paper II — Map Work): 20 Major Passes, Biosphere Reserves, Ports & Industrial Centres on India Map',
    csatOrCaFocus: '2 Mains Answers on SHGs & Regulatory Accountability',
  },
  {
    subject: 'Social Justice',
    chapterName: 'Health & Nutrition (NFHS-5, Ayushman Bharat, POSHAN 2.0) & Education (NEP 2020)',
    category: 'Mains',
    bookRef: 'Economic Survey Social Sector Chapter + PIB Scheme Briefs',
    optionalTopic: 'Geography Optional (Paper II Full Revision): Revise Section A (Physical, Resources, Agriculture, Industry, Transport)',
    csatOrCaFocus: '2 Mains Answers on NEP 2020 & Primary Healthcare',
  },
  {
    subject: 'Social Justice',
    chapterName: 'Welfare Schemes for Vulnerable Sections (Women, Children, SC/ST, Elderly, PwDs)',
    category: 'Mains',
    bookRef: 'Ministry of Social Justice / WCD Annual Summaries',
    optionalTopic: 'Geography Optional (Paper II Full Revision): Revise Section B (Cultural, Settlements, Regional Dev, Political, Contemporary)',
    csatOrCaFocus: '2 Mains Answers on Gender Budgeting & Tribal Welfare',
  },
  {
    subject: 'International Relations',
    chapterName: 'India’s Foreign Policy Evolution, Neighbourhood First (Bangladesh, Sri Lanka, Nepal, Bhutan)',
    category: 'Mains',
    bookRef: 'MEA Annual Report + Notutorr IR Notes',
    optionalTopic: 'Geography Optional (Paper II Full Mock): Write 4 Timed Questions from Paper II + 10 Map Entries',
    csatOrCaFocus: '2 Mains Answers on Neighbourhood First & SAGAR',
  },
  {
    subject: 'International Relations',
    chapterName: 'India–China Border & Strategic Dynamics, India–Pakistan & Afghanistan',
    category: 'Mains',
    bookRef: 'MEA Briefs + Strategic Affairs Analysis',
    optionalTopic: 'Geography Optional (Interlinking): Prepare 1-Page Case-Study Bank linking Paper I Theories to Paper II Indian Examples',
    csatOrCaFocus: '2 Mains Answers on India–China & Indo-Pacific Balance',
  },
  {
    subject: 'International Relations',
    chapterName: 'India & Major Powers: USA (iCET/QUAD), Russia, European Union, Japan & France',
    category: 'Mains',
    bookRef: 'MEA Bilateral Briefs',
    optionalTopic: 'Geography Optional (Diagrams): Practice 15 High-Scoring Geographical Flowcharts & Cross-Sections',
    csatOrCaFocus: '2 Mains Answers on Multi-Alignment & iCET',
  },
  {
    subject: 'International Relations',
    chapterName: 'India & West Asia (Abraham Accords, I2U2, IMEC), Central Asia & Global South (Africa)',
    category: 'Mains',
    bookRef: 'MEA Briefs + Current Affairs',
    optionalTopic: 'Geography Optional (PYQs): Solve 2021–2026 Geography Optional Paper I & II Questions (Outline Mode)',
    csatOrCaFocus: '25 IR Geopolitics MCQs + 1 Mains Answer on IMEC & Global South',
  },
  {
    subject: 'International Relations',
    chapterName: 'International Institutions: UN Reforms (UNSC), BRICS+, G20, SCO, ASEAN & Diaspora',
    category: 'Prelims',
    bookRef: 'MEA Multilateral Briefs + Prelims Grouping Matrix',
    optionalTopic: 'Geography Optional (PYQs): Solve 2015–2020 Geography Optional Paper I & II Questions (Outline Mode)',
    csatOrCaFocus: '25 Multilateral Groupings MCQs + 1 Mains Answer on UNSC Reform',
  },
  {
    subject: 'Science & Technology',
    chapterName: 'Space Technology: ISRO Launch Vehicles (PSLV, GSLV, LVM3, SSLV), Chandrayaan, Aditya-L1, Gaganyaan',
    category: 'Prelims',
    bookRef: 'NCERT Class VIII–X Science + ISRO Mission Compendium',
    optionalTopic: 'Geography Optional (Revision): Geomorphology & Climatology Rapid Micro-Notes Revision',
    csatOrCaFocus: '25 Space Tech MCQs + Daily Current Affairs',
  },
  {
    subject: 'Science & Technology',
    chapterName: 'Biotechnology: DNA/RNA, CRISPR-Cas9, Gene Therapy, Stem Cells, GM Crops & Vaccines',
    category: 'Prelims',
    bookRef: 'NCERT Class XII Biology (Biotech Chapters) + S&T Current Affairs',
    optionalTopic: 'Geography Optional (Revision): Oceanography, Biogeography & Environmental Geography Rapid Revision',
    csatOrCaFocus: '25 Biotech MCQs + 1 Mains Answer on Genome India / GM Crops',
  },
  {
    subject: 'Science & Technology',
    chapterName: 'Emerging Tech: Artificial Intelligence, Quantum Computing, 5G/6G, Web3, Semiconductors',
    category: 'Prelims',
    bookRef: 'IndiaAI Mission + National Quantum Mission Briefs',
    optionalTopic: 'Geography Optional (Revision): Perspectives & Economic/Settlement Models Rapid Revision',
    csatOrCaFocus: '25 Emerging Tech MCQs + 1 Mains Answer on AI Regulation & Semicon',
  },
  {
    subject: 'Science & Technology',
    chapterName: 'Defence Tech (Missiles, Submarines, Aircrafts, Indigenization) & IPR (Patents, GI Tags)',
    category: 'Prelims',
    bookRef: 'DRDO Updates + IPR National Policy',
    optionalTopic: 'Geography Optional (Revision): Indian Resources, Agriculture & Regional Planning Rapid Revision',
    csatOrCaFocus: '25 Defence & IPR MCQs + Daily Current Affairs',
  },

  // ================= MONTH 5: INDIAN SOCIETY + POST-INDEPENDENCE + WORLD HISTORY + INTERNAL SECURITY + DM =================
  {
    subject: 'Society',
    chapterName: 'Salient Features of Indian Society, Unity in Diversity & Caste/Class Dynamics',
    category: 'Mains',
    bookRef: 'NCERT Class XII (Indian Society + Social Change & Development)',
    optionalTopic: 'Geography Optional (Answer Polish): Write 3 Timed 20-Markers (Paper I)',
    csatOrCaFocus: '2 Mains Answers on Caste Persistence & Diversity',
  },
  {
    subject: 'Society',
    chapterName: 'Role of Women & Women’s Organizations, Population Issues & Demographic Transition',
    category: 'Mains',
    bookRef: 'NCERT Class XII Society + Census/SRS Data',
    optionalTopic: 'Geography Optional (Answer Polish): Write 3 Timed 20-Markers (Paper II)',
    csatOrCaFocus: '2 Mains Answers on Female LFPR & Care Economy',
  },
  {
    subject: 'Society',
    chapterName: 'Urbanization: Problems, Remedies, Slums, Migration & Peri-Urban Challenges',
    category: 'Mains',
    bookRef: 'NITI Aayog Urban Planning Reforms Report',
    optionalTopic: 'Geography Optional (Map Practice): 25 India Map Entries with 30-Word Geographical Descriptions',
    csatOrCaFocus: '2 Mains Answers on Urban Mobility & Affordable Housing',
  },
  {
    subject: 'Society',
    chapterName: 'Effects of Globalization on Indian Society, Communalism, Regionalism & Secularism',
    category: 'Mains',
    bookRef: 'NCERT Class XII Social Change + Mains 365 Society',
    optionalTopic: 'Geography Optional (Thinker Bank): Revise Hartshorne, Schaefer, Harvey, Christaller, Von Thunen, Weber',
    csatOrCaFocus: '2 Mains Answers on Indian Secularism vs Western Secularism',
  },
  {
    subject: 'History',
    chapterName: 'Post-Independence India: Integration of Princely States, Linguistic States & Green Revolution',
    category: 'Mains',
    bookRef: 'NCERT Class XII (Politics in India Since Independence) + Bipan Chandra',
    optionalTopic: 'Geography Optional (Contemporary India): Climate Smart Agriculture & Smart Cities Geographical Analysis',
    csatOrCaFocus: '2 Mains Answers on Sardar Patel & Linguistic Reorganization',
  },
  {
    subject: 'History',
    chapterName: 'World History: Industrial Revolution, World Wars I & II & Redrawal of National Boundaries',
    category: 'Mains',
    bookRef: 'Arjun Dev (History of the World) + Norman Lowe Selective',
    optionalTopic: 'Geography Optional (Diagrams): Revise 20 Core Diagrams (Plate Tectonics, Tricellular Model, Urban Models)',
    csatOrCaFocus: '2 Mains Answers on Industrial Revolution & Inter-War Crisis',
  },
  {
    subject: 'History',
    chapterName: 'World History: Colonization, Decolonization & Political Philosophies (Communism, Capitalism)',
    category: 'Mains',
    bookRef: 'Arjun Dev + Cold War Era Summary',
    optionalTopic: 'Geography Optional (Test): Full-Length 250-Mark Paper I Mock (3 Hours)',
    csatOrCaFocus: '2 Mains Answers on Decolonization in Asia & Africa',
  },
  {
    subject: 'Internal Security',
    chapterName: 'Linkages Between Development & Extremism: Left-Wing Extremism (SAMADHAN) & North-East Insurgency',
    category: 'Mains',
    bookRef: 'Ashok Kumar (Challenges to Internal Security of India) Ch. 1–4',
    optionalTopic: 'Geography Optional (Test): Full-Length 250-Mark Paper II Mock (3 Hours)',
    csatOrCaFocus: '2 Mains Answers on LWE Decline & North-East Peace Accords',
  },
  {
    subject: 'Internal Security',
    chapterName: 'Border Management, Coastal Security, Terrorism, Money Laundering (PMLA/FATF) & Narco-Terror',
    category: 'Mains',
    bookRef: 'Ashok Kumar Ch. 5–9 + MHA Annual Report',
    optionalTopic: 'Geography Optional (Review): Detailed Error Analysis of Paper I & II Mocks',
    csatOrCaFocus: '2 Mains Answers on Smart Border Management & FATF',
  },
  {
    subject: 'Internal Security',
    chapterName: 'Cybersecurity Architecture (CERT-In, NCIIPC), Critical Infrastructure & Role of Security Forces',
    category: 'Mains',
    bookRef: 'Ashok Kumar Ch. 10–12 + Data Protection Act',
    optionalTopic: 'CSAT Practice: 2 Reading Comprehension Passages + 10 Number System Qs',
    csatOrCaFocus: '2 Mains Answers on Ransomware & Deepfakes in Security',
  },
  {
    subject: 'Disaster Management',
    chapterName: 'NDMA Act 2005, Sendai Framework (2015–30), Disaster Cycle & Early Warning Systems',
    category: 'Mains',
    bookRef: 'NDMA Guidelines + 2nd ARC 3rd Report (Crisis Management)',
    optionalTopic: 'CSAT Practice: 2 Reading Comprehension Passages + 10 Percentage/Ratio Qs',
    csatOrCaFocus: '2 Mains Answers on Sendai Framework & Community Resilience',
  },
  {
    subject: 'Disaster Management',
    chapterName: 'Urban Floods, Himalayan Landslides/GLOFs, Heatwaves, Cyclones & Industrial Disasters',
    category: 'Mains',
    bookRef: 'NDMA Specific Hazard Guidelines',
    optionalTopic: 'CSAT Practice: 2 Reading Comprehension Passages + 10 Logical Reasoning Qs',
    csatOrCaFocus: '2 Mains Answers on Joshimath/Himalayan Fragility & Urban Floods',
  },

  // ================= MONTH 6: ETHICS (GS-IV) + ESSAY MASTERY + OPTIONAL CONSOLIDATION =================
  {
    subject: 'Ethics',
    chapterName: 'Ethics & Human Interface: Essence, Determinants, Consequences & Dimensions of Ethics',
    category: 'Mains',
    bookRef: 'Lexicon / Subbarao Ch. 1 + 2nd ARC 4th Report (Ethics in Governance)',
    optionalTopic: 'CSAT Practice: Syllogisms, Blood Relations & Data Sufficiency (20 Qs)',
    csatOrCaFocus: '2 Ethics Section A Answers + Daily Current Affairs',
  },
  {
    subject: 'Ethics',
    chapterName: 'Attitude (Content, Structure, Function, Moral & Political) & Social Influence/Persuasion',
    category: 'Mains',
    bookRef: 'Lexicon Ch. 2–3 + Real-Life Behavioural Change Examples (Swachh Bharat)',
    optionalTopic: 'Geography Optional: Revise Geomorphology & Climatology Short Notes',
    csatOrCaFocus: '2 Ethics Answers + 15-Quote Moral Thinker Bank',
  },
  {
    subject: 'Ethics',
    chapterName: 'Aptitude & Foundational Values for Civil Service (Integrity, Impartiality, Empathy, Compassion)',
    category: 'Mains',
    bookRef: 'Lexicon Ch. 4 + Nolan Committee 7 Principles of Public Life',
    optionalTopic: 'Geography Optional: Revise Oceanography & Environmental Geography Short Notes',
    csatOrCaFocus: '2 Ethics Answers with Civil Servant Examples (E. Sreedharan, Armstrong Pame)',
  },
  {
    subject: 'Ethics',
    chapterName: 'Emotional Intelligence: Concepts, Utilities & Application in Administration and Governance',
    category: 'Mains',
    bookRef: 'Lexicon Ch. 5 + Daniel Goleman EI Framework',
    optionalTopic: 'Geography Optional: Revise Human & Economic Geography Models',
    csatOrCaFocus: '2 Ethics Answers on EI in Crisis & Conflict Resolution',
  },
  {
    subject: 'Ethics',
    chapterName: 'Contributions of Moral Thinkers & Philosophers from India and the World',
    category: 'Mains',
    bookRef: 'Gandhi, Vivekananda, Kautilya, Buddha, Aristotle, Kant, Mill, Rawls',
    optionalTopic: 'Geography Optional: Revise Indian Physical & Resource Geography Notes',
    csatOrCaFocus: '2 Ethics Quote-Based Questions (150 words each)',
  },
  {
    subject: 'Ethics',
    chapterName: 'Public/Civil Service Values & Ethics in Public Administration: Ethical Dilemmas & Accountability',
    category: 'Mains',
    bookRef: 'Lexicon Ch. 7 + 2nd ARC 4th Report',
    optionalTopic: 'Geography Optional: Revise Indian Agriculture, Industry & Regional Planning Notes',
    csatOrCaFocus: '2 Ethics Answers on Conflict of Interest & Ethical Governance',
  },
  {
    subject: 'Ethics',
    chapterName: 'Probity in Governance: Concept of Public Service, Work Culture, Citizen’s Charters & Corruption',
    category: 'Mains',
    bookRef: 'Lexicon Ch. 8 + Prevention of Corruption Act & Lokpal',
    optionalTopic: 'CSAT Practice: 25 Mixed Comprehension + Quantitative Aptitude Qs',
    csatOrCaFocus: '2 Ethics Answers on Probity & Utilization of Public Funds',
  },
  {
    subject: 'Ethics',
    chapterName: 'Case Studies Mastery Day 1: Administrative Dilemmas, Disaster Response & Whistleblowing',
    category: 'Mains',
    bookRef: 'UPSC Ethics PYQs (2015–2026) Case Study Templates',
    optionalTopic: 'CSAT Practice: 25 Mixed Logical Reasoning + Permutation/Combination Qs',
    csatOrCaFocus: 'Solve 3 Full-Length Ethics Case Studies (Stakeholders → Options → Merits/Demerits → Course of Action)',
  },
  {
    subject: 'Ethics',
    chapterName: 'Case Studies Mastery Day 2: Corporate Governance, Bio-Ethics & Environmental vs Development',
    category: 'Mains',
    bookRef: 'UPSC Ethics PYQs (2015–2026)',
    optionalTopic: 'Geography Optional: Final 100-Topic Checklist Verification',
    csatOrCaFocus: 'Solve 3 Full-Length Ethics Case Studies under 45-min Timer',
  },
  {
    subject: 'Essay',
    chapterName: 'Essay Workshop: Brainstorming PESTEL + Temporal + Philosophical Frameworks',
    category: 'Essay',
    bookRef: 'UPSC Essay PYQs (2015–2026)',
    optionalTopic: 'CSAT Practice: 1 Full-Length 80-Question CSAT PYQ Paper (2 Hours)',
    csatOrCaFocus: 'Write 1 Philosophical Essay + 1 Socio-Economic Essay Outline',
  },

  // ================= MONTH 7: 2ND REVISION (POLITY, ECONOMY, GEOGRAPHY, ENV) + 2015-2026 PYQ DRILLS + CSAT =================
  {
    subject: 'Polity',
    chapterName: '2nd Revision: Constitutional Framework, Preamble, FR, DPSP, FD & Amendments',
    category: 'Prelims',
    bookRef: 'M. Laxmikanth Ch. 1–11 + Notutorr Polity PYQs (2015–2026)',
    optionalTopic: 'CSAT Drill: 15 Inference & Assumption Reading Comprehension Passages',
    csatOrCaFocus: '50 Polity PYQs (2015–2026) + Error Log Update',
  },
  {
    subject: 'Polity',
    chapterName: '2nd Revision: Executive, Parliament, State Legislature, Judiciary & Federalism',
    category: 'Prelims',
    bookRef: 'M. Laxmikanth Ch. 12–35 + Notutorr Polity PYQs',
    optionalTopic: 'CSAT Drill: Number System, Divisibility & Remainder Theorems (25 Qs)',
    csatOrCaFocus: '50 Parliament & Judiciary PYQs + Daily Current Affairs',
  },
  {
    subject: 'Polity',
    chapterName: '2nd Revision: Local Bodies, Scheduled Areas, Constitutional & Statutory Bodies + RPA',
    category: 'Prelims',
    bookRef: 'M. Laxmikanth Ch. 38–67',
    optionalTopic: 'CSAT Drill: Percentages, Profit-Loss & Ratio-Proportion (25 Qs)',
    csatOrCaFocus: '50 Polity Mock MCQs + Error Log Patching',
  },
  {
    subject: 'Economy',
    chapterName: '2nd Revision: National Income, Money, Banking, Monetary Policy & Inflation',
    category: 'Prelims',
    bookRef: 'Vivek Singh Ch. 1–3 + Notutorr Economy PYQs (2015–2026)',
    optionalTopic: 'CSAT Drill: Time-Speed-Distance & Time-Work (25 Qs)',
    csatOrCaFocus: '50 Economy PYQs (2015–2026) + Daily Current Affairs',
  },
  {
    subject: 'Economy',
    chapterName: '2nd Revision: Fiscal Policy, Budget, External Sector (BoP/Forex), WTO & Capital Markets',
    category: 'Prelims',
    bookRef: 'Vivek Singh Ch. 4–5 + Budget Highlights',
    optionalTopic: 'CSAT Drill: Permutation, Combination & Probability (25 Qs)',
    csatOrCaFocus: '50 External Sector & Budget MCQs + Error Log Update',
  },
  {
    subject: 'Economy',
    chapterName: '2nd Revision: Agriculture, Subsidies, Infrastructure, Poverty Indices & Financial Regulators',
    category: 'Prelims',
    bookRef: 'Vivek Singh Ch. 6–9 + Economic Survey Key Charts',
    optionalTopic: 'CSAT Drill: Data Interpretation & Data Sufficiency (25 Qs)',
    csatOrCaFocus: '50 Economy Mock MCQs + Daily Current Affairs',
  },
  {
    subject: 'Geography',
    chapterName: '2nd Revision: Geomorphology, Climatology, Oceanography & World Climatic Regions',
    category: 'Prelims',
    bookRef: 'NCERT Class XI + GC Leong + Notutorr Geography PYQs (2015–2026)',
    optionalTopic: 'CSAT Drill: Coding-Decoding, Series & Syllogisms (25 Qs)',
    csatOrCaFocus: '50 Physical Geography PYQs + World Map Drill',
  },
  {
    subject: 'Geography',
    chapterName: '2nd Revision: Indian Physiography, Rivers, Soils, Monsoon, Minerals & Agriculture',
    category: 'Prelims',
    bookRef: 'NCERT Class XI India Physical + Atlas + Geography PYQs',
    optionalTopic: 'CSAT Drill: 1 Full-Length 80-Question CSAT Mock (Target 100+)',
    csatOrCaFocus: '50 Indian Geography PYQs + Passes/Rivers/Ports Map Drill',
  },
  {
    subject: 'Environment',
    chapterName: '2nd Revision: Ecosystems, Biodiversity, IUCN Species in News & Protected Areas',
    category: 'Prelims',
    bookRef: 'PMF IAS Environment + Notutorr Environment PYQs (2015–2026)',
    optionalTopic: 'CSAT Drill: 15 Logical & Analytical Comprehension Passages',
    csatOrCaFocus: '50 Environment PYQs + National Parks & Tiger Reserves Map',
  },
  {
    subject: 'Environment',
    chapterName: '2nd Revision: Climate Conventions, Environmental Acts, Pollution & Renewable Initiatives',
    category: 'Prelims',
    bookRef: 'PMF IAS Environment + International Conventions Table',
    optionalTopic: 'CSAT Drill: Venn Diagrams, Clocks, Calendars & Statements (25 Qs)',
    csatOrCaFocus: '50 Environment Mock MCQs + Daily Current Affairs',
  },

  // ================= MONTH 8: 2ND REVISION (HISTORY, ART & CULTURE, S&T) + BUDGET/SURVEY/SCHEMES + MAPS =================
  {
    subject: 'History',
    chapterName: '2nd Revision: Ancient India (IVC, Vedic, Buddhism, Jainism, Mauryas, Guptas, Sangam)',
    category: 'Prelims',
    bookRef: 'R.S. Sharma + NCERT Themes Part I + Notutorr History PYQs (2015–2026)',
    optionalTopic: 'CSAT Drill: 1 Full-Length CSAT PYQ Paper (2023/2024/2025/2026)',
    csatOrCaFocus: '50 Ancient History PYQs + Key Terms Glossary',
  },
  {
    subject: 'History',
    chapterName: '2nd Revision: Medieval India (Sultanate, Vijayanagara, Mughals, Bhakti-Sufi & Marathas)',
    category: 'Prelims',
    bookRef: 'Satish Chandra + NCERT Themes Part II + History PYQs',
    optionalTopic: 'CSAT Drill: Number System & Averages Hard Practice (25 Qs)',
    csatOrCaFocus: '50 Medieval History PYQs + Administrative Terms Table',
  },
  {
    subject: 'History',
    chapterName: '2nd Revision: Modern India (1757–1905) — British Policies, 1857 & Socio-Religious Reforms',
    category: 'Prelims',
    bookRef: 'Spectrum Ch. 3–11 + Notutorr Modern History PYQs',
    optionalTopic: 'CSAT Drill: 15 Reading Comprehension Passages (Main Idea & Corollary)',
    csatOrCaFocus: '50 Modern History PYQs + Reformers/Journals Table',
  },
  {
    subject: 'History',
    chapterName: '2nd Revision: Modern India (1905–1947) — Swadeshi, Gandhian Movements, Acts & Chronology',
    category: 'Prelims',
    bookRef: 'Spectrum Ch. 12–25 + Constitutional Acts Table',
    optionalTopic: 'CSAT Drill: 1 Full-Length CSAT Mock (2 Hours)',
    csatOrCaFocus: '60 Freedom Struggle PYQs + Viceroys/Sessions Checklist',
  },
  {
    subject: 'Art & Culture',
    chapterName: '2nd Revision: Architecture, Paintings, Dances, Music, Literature, Philosophy & UNESCO',
    category: 'Prelims',
    bookRef: 'NCERT Fine Arts + Nitin Singhania + Art & Culture PYQs (2015–2026)',
    optionalTopic: 'CSAT Drill: Mensuration, Geometry & Ratio Drills (25 Qs)',
    csatOrCaFocus: '50 Art & Culture PYQs + GI Tags & Heritage Sites',
  },
  {
    subject: 'Science & Technology',
    chapterName: '2nd Revision: Space, Biotech, AI/Quantum, Defence, Health/Diseases & IPR',
    category: 'Prelims',
    bookRef: 'S&T Notes + S&T PYQs (2015–2026)',
    optionalTopic: 'CSAT Drill: Logical Puzzles & Seating Arrangements (25 Qs)',
    csatOrCaFocus: '50 S&T PYQs + 1-Year Science Current Affairs',
  },
  {
    subject: 'Current Affairs',
    chapterName: 'Union Budget & Economic Survey Deep Prelims Synthesis (Sectoral Data, Schemes, Taxes)',
    category: 'Prelims',
    bookRef: 'Union Budget & Economic Survey Official Summaries',
    optionalTopic: 'CSAT Drill: 1 Full-Length CSAT Mock (Target 100+)',
    csatOrCaFocus: '40 Budget/Survey MCQs + Macro Trend Revision',
  },
  {
    subject: 'Current Affairs',
    chapterName: 'Government Schemes, Ministries, Portals & Constitutional/Statutory Commissions in News',
    category: 'Prelims',
    bookRef: 'Notutorr Daily CA & PIB Compilations',
    optionalTopic: 'CSAT Drill: 15 Comprehension Passages + 10 Quant Qs',
    csatOrCaFocus: '50 Schemes & Ministries MCQs + Error Log Review',
  },
  {
    subject: 'Current Affairs',
    chapterName: 'Global Reports, Indices, International Organisations & Summits (12-Month Compilation)',
    category: 'Prelims',
    bookRef: 'Notutorr Prelims Factly Compilation',
    optionalTopic: 'Geography Map Drill: Conflict Zones, Straits, Seas, Rivers & Borders in News',
    csatOrCaFocus: '50 Reports & Groupings MCQs',
  },
  {
    subject: 'CSAT',
    chapterName: 'CSAT Intensive: Comprehension Elimination + High-Yield Quant & Reasoning Formula Sheet',
    category: 'Prelims',
    bookRef: 'UPSC CSAT PYQs (2015–2026)',
    optionalTopic: 'CSAT Mock: Timed 80-Question Simulation + Accuracy Audit',
    csatOrCaFocus: 'Analyze CSAT Accuracy Rate (Aim >75% in Attempted Qs)',
  },

  // ================= MONTH 9 & 10: 3RD RAPID REVISION + FULL-LENGTH PRELIMS SPRINTS + MAINS BRIDGE =================
  {
    subject: 'Polity',
    chapterName: '3rd Rapid Revision: Articles 1–395 High-Yield List, Schedules, Writs & Parliamentary Procedures',
    category: 'Prelims',
    bookRef: 'Short Notes + Polity Error Log',
    optionalTopic: 'CSAT: 30-Min Rapid RC & Quant Warmup',
    csatOrCaFocus: '100-Question Polity Sectional Test + Analysis',
  },
  {
    subject: 'Economy',
    chapterName: '3rd Rapid Revision: RBI Rates, Inflation, BoP, Budget Numbers, Agri & WTO Boxes',
    category: 'Prelims',
    bookRef: 'Short Notes + Economy Error Log',
    optionalTopic: 'CSAT: 30-Min Rapid Quantitative Drill',
    csatOrCaFocus: '100-Question Economy Sectional Test + Analysis',
  },
  {
    subject: 'Environment',
    chapterName: '3rd Rapid Revision: Species in News, National Parks, Ramsar Sites & Climate Treaties',
    category: 'Prelims',
    bookRef: 'Short Notes + Environment Error Log',
    optionalTopic: 'Maps: Protected Areas & Biosphere Reserves Quick Scan',
    csatOrCaFocus: '100-Question Environment & Geography Sectional Test',
  },
  {
    subject: 'History',
    chapterName: '3rd Rapid Revision: Ancient/Medieval Terms, Modern Chronology & Art/Culture Matrix',
    category: 'Prelims',
    bookRef: 'Short Notes + History Error Log',
    optionalTopic: 'CSAT: 30-Min Rapid RC & Reasoning Drill',
    csatOrCaFocus: '100-Question History & Culture Sectional Test',
  },
  {
    subject: 'Current Affairs',
    chapterName: '3rd Rapid Revision: 12-Month Notutorr Current Affairs, S&T, Defence & Places in News',
    category: 'Prelims',
    bookRef: 'Notutorr Daily CA Factly + Prelims Error Log',
    optionalTopic: 'CSAT: Full-Length 2-Hour CSAT Simulation',
    csatOrCaFocus: '100-Question Current Affairs + S&T Full Test',
  },
  {
    subject: 'Revision',
    chapterName: 'Final Consolidation: Patching Weak Areas from 300-Day Error Log + Static Formula Recall',
    category: 'Revision',
    bookRef: 'Personal Smart Notebook Error Log',
    optionalTopic: 'Geography Optional: Keep Micro-Notes Ready for Day-After-Prelims Mains Sprint',
    csatOrCaFocus: 'Light Active Recall + Calm Exam-Day Readiness',
  },
];

export function buildCompleteUpsc10MonthDraft(startDate?: string): CustomPlanDraft {
  const today = startDate || new Date().toISOString().split('T')[0];

  const subjectMap = new Map<string, MyPlanSubject>();
  for (const unit of UPSC_10_MONTH_CURRICULUM) {
    if (!subjectMap.has(unit.subject)) {
      subjectMap.set(unit.subject, {
        id: `subj-${unit.subject.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
        name: unit.subject,
        chapters: [],
      });
    }
    const subj = subjectMap.get(unit.subject)!;
    const idx = subj.chapters.length;
    subj.chapters.push({
      id: `ch-10m-${subj.id}-${idx + 1}`,
      title: `${unit.chapterName} (${unit.bookRef})`,
      priority: idx < 4 ? 'High' : idx % 2 === 0 ? 'Medium' : 'Low',
      difficulty: idx % 3 === 0 ? 'Hard' : 'Medium',
    });
  }

  // Include Geography Optional explicitly in the draft subject list for Admin Panel visibility
  subjectMap.set('Geography Optional', {
    id: 'subj-geography-optional',
    name: 'Geography Optional',
    chapters: [
      { id: 'ch-opt-1', title: 'Paper I Sec A: Geomorphology & Climatology (Savindra Singh)', priority: 'High', difficulty: 'Hard' },
      { id: 'ch-opt-2', title: 'Paper I Sec A: Oceanography, Biogeography & Environmental Geography', priority: 'High', difficulty: 'Medium' },
      { id: 'ch-opt-3', title: 'Paper I Sec B: Perspectives, Economic, Population & Settlement Geography', priority: 'High', difficulty: 'Hard' },
      { id: 'ch-opt-4', title: 'Paper I Sec B: Regional Planning & Models/Theories (Christaller, Weber, Von Thunen)', priority: 'High', difficulty: 'Hard' },
      { id: 'ch-opt-5', title: 'Paper II: Physical Setting, Resources & Indian Agriculture (Khullar)', priority: 'High', difficulty: 'Medium' },
      { id: 'ch-opt-6', title: 'Paper II: Industry, Transport, Cultural Setting, Settlements & Regional Dev', priority: 'High', difficulty: 'Medium' },
      { id: 'ch-opt-7', title: 'Paper II: Political Aspects, Contemporary Issues & 40+ India Map Entries', priority: 'High', difficulty: 'Medium' },
    ],
  });

  return {
    examId: 'UPSC',
    name: 'Notutorr 10-Month (300-Day) Fool-Proof UPSC CSE Plan',
    totalDays: 300,
    startDate: today,
    subjects: Array.from(subjectMap.values()),
    examComponents: ['Prelims', 'Mains', 'Essay', 'Optional Subject'],
  };
}

export function buildCompleteUpsc10MonthSchedule(
  draft: CustomPlanDraft,
  addDaysFn: (startIso: string, offset: number) => string
): GeneratedScheduleDay[] {
  const totalDays = Math.max(7, Math.min(540, Number(draft.totalDays) || 300));
  const schedule: GeneratedScheduleDay[] = [];
  let unitIdx = 0;

  for (let day = 1; day <= totalDays; day++) {
    const date = addDaysFn(draft.startDate, day - 1);
    const weekNumber = Math.ceil(day / 7);
    const monthNumber = Math.ceil(day / 30);
    const dayOfWeek = ((day - 1) % 7) + 1;

    let category: ScheduleCategory = 'Prelims';
    let subject = '';
    let chapterName = '';
    const subTasks: DailySubTask[] = [];

    if (day % 30 === 0 || (day >= 100 && day % 21 === 0)) {
      category = 'Mock Test';
      subject = 'Full-Length Simulation';
      chapterName =
        day >= 210
          ? `Full-Length Prelims GS + CSAT Simulation Mock (Month ${monthNumber})`
          : `Full-Length Cumulative Mock Test (Prelims + Mains — Month ${monthNumber})`;
      subTasks.push(
        {
          id: `st-${day}-1`,
          label: 'Attempt Full Timed Mock Test (Real UPSC Exam Pattern)',
          type: 'mock',
          timeSlot: '09:30 AM – 11:30 AM',
          durationMinutes: 120,
          completed: false,
        },
        {
          id: `st-${day}-2`,
          label:
            day >= 210
              ? 'Attempt CSAT Paper II Simulation (2:30 PM – 4:30 PM)'
              : 'Write 10 Mains Questions under 90-min Timed Simulation',
          type: 'mock',
          timeSlot: '02:30 PM – 04:30 PM',
          durationMinutes: 120,
          completed: false,
        },
        {
          id: `st-${day}-3`,
          label: 'Detailed Error-Log Analysis & Smart Notebook Update',
          type: 'revision',
          timeSlot: '06:00 PM – 08:00 PM',
          durationMinutes: 120,
          completed: false,
        }
      );
    } else if (day % 14 === 0) {
      category = 'Buffer';
      subject = 'Buffer & Catch-Up';
      chapterName = 'Backlog Clearance, Geography Optional Map Drill & Weak Topic Consolidation';
      subTasks.push(
        {
          id: `st-${day}-1`,
          label: 'Clear any pending GS or Optional chapters from the last 2 weeks',
          type: 'revision',
          timeSlot: '08:00 AM – 11:00 AM',
          durationMinutes: 180,
          completed: false,
        },
        {
          id: `st-${day}-2`,
          label: 'Revise Smart Notebook micro-notes, flashcards & India/World maps',
          type: 'revision',
          timeSlot: '02:00 PM – 04:30 PM',
          durationMinutes: 150,
          completed: false,
        }
      );
    } else if (dayOfWeek === 7) {
      category = 'Revision';
      subject = `Week ${weekNumber} Revision`;
      chapterName = `Sunday Cumulative Revision, Geography Optional PYQs & 200-Mark Weekly Test`;
      subTasks.push(
        {
          id: `st-${day}-1`,
          label: `Active Recall: Revise all Week ${weekNumber} GS & Optional topics`,
          type: 'revision',
          timeSlot: '07:00 AM – 10:30 AM',
          durationMinutes: 210,
          completed: false,
        },
        {
          id: `st-${day}-2`,
          label: 'Attempt Weekly 200-Mark Prelims + Mains Combined Test',
          type: 'mock',
          timeSlot: '11:30 AM – 01:30 PM',
          durationMinutes: 120,
          completed: false,
        },
        {
          id: `st-${day}-3`,
          label: 'Optional Subject: Solve 2 Past-Year Questions (Geography Optional Paper I/II)',
          type: 'mains_answer',
          timeSlot: '04:00 PM – 05:30 PM',
          durationMinutes: 90,
          completed: false,
        }
      );
    } else if (dayOfWeek === 6 && weekNumber % 2 === 0) {
      category = 'Essay';
      subject = 'Essay';
      chapterName = `Essay Writing Practice — Philosophical & Socio-Economic Theme (Week ${weekNumber})`;
      subTasks.push(
        {
          id: `st-${day}-1`,
          label: 'Brainstorm & write 1 full-length UPSC Essay (1000–1200 words, 90 mins)',
          type: 'essay',
          timeSlot: '08:00 AM – 10:00 AM',
          durationMinutes: 120,
          completed: false,
        },
        {
          id: `st-${day}-2`,
          label: 'Geography Optional: Revise 15 key diagrams, scholars & case studies',
          type: 'chapter',
          timeSlot: '11:00 AM – 01:00 PM',
          durationMinutes: 120,
          completed: false,
        },
        {
          id: `st-${day}-3`,
          label: 'Read Notutorr 7:00 PM Daily Current Affairs + 10 Daily MCQs',
          type: 'prelims_mcq',
          timeSlot: '07:00 PM – 08:00 PM',
          durationMinutes: 60,
          completed: false,
        }
      );
    } else {
      const unit = UPSC_10_MONTH_CURRICULUM[unitIdx % UPSC_10_MONTH_CURRICULUM.length];
      unitIdx++;
      subject = unit.subject;
      chapterName = unit.chapterName;
      category = unit.category;

      subTasks.push(
        {
          id: `st-${day}-1`,
          label: `GS Study: ${unit.chapterName} — Ref: ${unit.bookRef}`,
          type: 'chapter',
          timeSlot: '06:30 AM – 09:30 AM',
          durationMinutes: 180,
          completed: false,
        },
        {
          id: `st-${day}-2`,
          label: unit.optionalTopic,
          type: 'chapter',
          timeSlot: '10:30 AM – 12:30 PM',
          durationMinutes: 120,
          completed: false,
        },
        {
          id: `st-${day}-3`,
          label: unit.csatOrCaFocus,
          type: 'prelims_mcq',
          timeSlot: '04:00 PM – 05:30 PM',
          durationMinutes: 90,
          completed: false,
        },
        {
          id: `st-${day}-4`,
          label: `Write 2 Mains Answers on ${subject} + 15-min Night Active Recall`,
          type: 'mains_answer',
          timeSlot: '08:30 PM – 09:30 PM',
          durationMinutes: 60,
          completed: false,
        }
      );
    }

    schedule.push({
      id: `day-${day}`,
      dayNumber: day,
      date,
      weekNumber,
      monthNumber,
      subject,
      chapterName,
      category,
      status: 'Pending',
      completed: false,
      imageUrl: getTopicCardImageUrl(day, subject, category, chapterName),
      subTasks,
    });
  }

  return schedule;
}
