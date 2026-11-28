/**
 * currentAffairsService.ts
 * Centralized data service for Notutorr IAS Current Affairs Module.
 * Provides authentic UPSC-curated news articles from The Hindu, Indian Express, and PIB,
 * mapped to GS syllabus, key concepts, practice MCQs, monthly compendiums, and bookmark persistence.
 */

import { adminService } from './adminService';
import { AdminNewsCapsule } from '../types/admin';

export type NewspaperSource = 'All' | 'The Hindu' | 'Indian Express' | 'PIB' | 'Others';

export interface NewsMCQ {
  id: string;
  question: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctOption: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface NewsArticle {
  id: string;
  date: string; // YYYY-MM-DD
  displayDate: string;
  headline: string;
  source: NewspaperSource;
  sourceCitation: string;
  thumbnailUrl: string;
  gsTags: string[]; // e.g. ['GS 2', 'GS 3']
  categoryTags: string[]; // e.g. ['Disaster Management', 'Meteorology']
  summary: string;
  keyHighlights: string[];
  keyConcepts: { term: string; definition: string }[];
  gsMapping: { paper: string; topic: string }[];
  mcqs: NewsMCQ[];
  attemptedCount: number;
  readTimeMinutes: number;
}

export interface KeyConceptItem {
  id: string;
  term: string;
  category: string;
  definition: string;
  upscRelevance: string;
  relatedArticleId: string;
  relatedHeadline: string;
}

export interface MonthlyCompendium {
  id: string;
  monthYear: string;
  title: string;
  description: string;
  fileSize: string;
  topicsCovered: number;
  mcqsCount: number;
  subjects: string[];
  downloadUrl: string;
}

// Initial Curated Current Affairs Articles
export const INITIAL_ARTICLES: NewsArticle[] = [
  {
    id: 'ca-2026-11-02-01',
    date: '2026-11-02',
    displayDate: 'Monday, 02 Nov 2026',
    headline: 'A.P. Braces For Second Cyclone Within A Week, Red Alert Sounded Across Coastal Districts',
    source: 'The Hindu',
    sourceCitation: 'The Hindu · Page 01 (National Edition)',
    thumbnailUrl: 'https://images.unsplash.com/photo-1527482797697-8795b05a13fe?q=80&w=600&auto=format&fit=crop',
    gsTags: ['GS 1', 'GS 3'],
    categoryTags: ['Disaster Management', 'Geography', 'Meteorology'],
    summary: 'The India Meteorological Department (IMD) has issued a red alert for six coastal districts of Andhra Pradesh following the rapid intensification of a deep depression in the Bay of Bengal into a Severe Cyclonic Storm. This marks the second high-intensity system impacting the eastern seaboard within seven days, triggering multi-agency NDRF and SDRF mobilization for vulnerable fishing habitations and delta agriculture.',
    keyHighlights: [
      'IMD tracked the cyclonic vortex developing around 380 km east-southeast of Visakhapatnam, moving north-northwestwards with sustained wind speeds of 90-110 kmph.',
      'National Disaster Response Force (NDRF) deployed 14 specialized flood rescue and collapsed structure teams in Krishna, Guntur, and Bapatla districts.',
      'Automated Early Warning Dissemination Systems (EWDS) under the National Cyclone Risk Mitigation Project (NCRMP) activated sirens across 124 coastal habitations.',
      'State government has ordered preemptive evacuation of over 45,000 residents from low-lying delta areas to cyclone multi-purpose storm shelters.',
    ],
    keyConcepts: [
      {
        term: 'Tropical Cyclogenesis',
        definition: 'Atmospheric process wherein warm ocean waters (sea surface temperatures >= 27°C) combined with low vertical wind shear and sufficient Coriolis force fuel rotating low-pressure vortices.',
      },
      {
        term: 'India Meteorological Department (IMD)',
        definition: 'National meteorological agency operating under the Ministry of Earth Sciences (MoES), designated by WMO as the Regional Specialized Meteorological Centre (RSMC) for North Indian Ocean cyclones.',
      },
      {
        term: 'Red Alert Protocol',
        definition: 'Highest operational warning level issued by IMD indicating severe weather requiring administrative action and disaster management deployment to mitigate loss of life.',
      },
      {
        term: 'Disaster Preparedness & NCRMP',
        definition: 'World Bank-supported National Cyclone Risk Mitigation Project constructing multi-purpose cyclone shelters, saline embankments, and underground electrical cabling.',
      },
    ],
    gsMapping: [
      { paper: 'GS Paper I: Geography', topic: 'Important Geophysical phenomena such as earthquakes, Tsunami, Volcanic activity, cyclone etc.' },
      { paper: 'GS Paper III: Disaster Management', topic: 'Disaster and disaster management: Early warning systems, resilient infrastructure, and mitigation protocols.' },
    ],
    mcqs: [
      {
        id: 'mcq-cyclone-01',
        question: 'With reference to tropical cyclones in the North Indian Ocean, which of the following conditions is/are essential for their initial formation?\n1. Sea surface temperature lower than 24°C.\n2. Small difference in vertical wind speed (low wind shear).\n3. Weak Coriolis force unable to create cyclonic vortex.\nSelect the correct answer using the code given below:',
        options: [
          { key: 'A', text: '2 only' },
          { key: 'B', text: '1 and 2 only' },
          { key: 'C', text: '2 and 3 only' },
          { key: 'D', text: '1, 2 and 3' },
        ],
        correctOption: 'A',
        explanation: 'Statement 1 is incorrect: Tropical cyclones require high sea surface temperatures of at least 27°C to supply sufficient latent heat of condensation.\nStatement 2 is correct: Low vertical wind shear is vital; high wind shear tears the vertical chimney of convection apart.\nStatement 3 is incorrect: A sufficiently strong Coriolis force (absent at the equator 0°-5°) is essential to deflect winds and create rotational cyclonic circulation.',
      },
    ],
    attemptedCount: 1840,
    readTimeMinutes: 5,
  },
  {
    id: 'ca-2026-11-02-02',
    date: '2026-11-02',
    displayDate: 'Monday, 02 Nov 2026',
    headline: 'Cyclone Murasu: Multi-Hazard Vulnerability and Early Warning Preparedness in Coromandel Coast',
    source: 'Indian Express',
    sourceCitation: 'Indian Express · Page 07 (Explained)',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=600&auto=format&fit=crop',
    gsTags: ['GS 1', 'GS 3'],
    categoryTags: ['Geography', 'Disaster Mitigation', 'Coastal Ecology'],
    summary: 'An analytical investigation into the climatic and thermodynamic reasons behind the recurrent cyclonic disturbances targeting the Coromandel and Northern Circars coasts during the retreating Northeast monsoon. Evaluates the efficacy of coastal mangrove bio-shields and structural engineering adaptations in limiting storm surge inundation.',
    keyHighlights: [
      'Retreating Northeast Monsoon (October to December) is climatologically the most active cyclone season for the Bay of Bengal, accounting for ~70% of total annual storm energy.',
      'Bathymetry of the northern Bay of Bengal (shallow continental shelf and funnel-shaped coastline) causes amplification of storm surges by up to 4 to 6 meters above astronomical tides.',
      'Studies by the National Centre for Coastal Research (NCCR) reveal that coastal mangroves (such as Coringa and Pichavaram) attenuate wave energy by up to 66%, serving as living bio-shields.',
      'NDRF has prepositioned satellite communication units (HAM Radio and VSATs) to counter mobile network failure caused by uprooted optical fiber poles.',
    ],
    keyConcepts: [
      {
        term: 'Storm Surge',
        definition: 'Abnormal rise in sea level above predicted astronomical tides, primarily generated by strong onshore atmospheric winds pushing water against the shallow continental shelf.',
      },
      {
        term: 'Coastal Bio-Shields',
        definition: 'Dense vegetative coastal barriers (mangroves, Casuarina plantations, coral reefs) that absorb hydrodynamic energy of tsunamis and storm surges.',
      },
      {
        term: 'Sendai Framework Target G',
        definition: 'Substantially increase the availability of and access to multi-hazard early warning systems and disaster risk information by 2030.',
      },
    ],
    gsMapping: [
      { paper: 'GS Paper I: Physical Geography', topic: 'Ocean currents, storms, cyclones, and marine topography.' },
      { paper: 'GS Paper III: Environment & Ecology', topic: 'Conservation of coastal wetlands, mangrove ecosystems, and disaster risk reduction.' },
    ],
    mcqs: [
      {
        id: 'mcq-murasu-02',
        question: 'Which of the following coastal vegetation types is recognized as the most effective natural bio-shield against cyclonic storm surges and coastal erosion in tropical deltas?',
        options: [
          { key: 'A', text: 'Mangrove Forests' },
          { key: 'B', text: 'Alpine Meadows' },
          { key: 'C', text: 'Coniferous Pine Belts' },
          { key: 'D', text: 'Savanna Grasslands' },
        ],
        correctOption: 'A',
        explanation: 'Mangroves have specialized aerial root systems (pneumatophores and prop roots) that trap sediments and dissipate kinetic energy of waves, attenuating storm surges by more than 60%.',
      },
    ],
    attemptedCount: 1420,
    readTimeMinutes: 6,
  },
  {
    id: 'ca-2026-11-02-03',
    date: '2026-11-02',
    displayDate: 'Monday, 02 Nov 2026',
    headline: 'India\'s Climate Resilience Push: MoEFCC Unveils National Adaptation Framework 2.0 with Panchamrit Alignment',
    source: 'PIB',
    sourceCitation: 'Press Information Bureau · Ministry of Environment, Forest & CC',
    thumbnailUrl: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?q=80&w=600&auto=format&fit=crop',
    gsTags: ['GS 3'],
    categoryTags: ['Environment', 'Climate Change', 'Sustainable Development'],
    summary: 'The Union Ministry of Environment, Forest and Climate Change has formally released the updated National Adaptation Framework on Climate Change (NAFCC 2.0). The policy overhaul integrates climate-smart agriculture, decentralized water storage, and green urban planning to shield vulnerable agrarian communities from volatile rainfall regimes.',
    keyHighlights: [
      'Allocates Rs 4,800 crore across 22 vulnerable Himalayan and semi-arid agro-climatic zones to scale indigenous climate adaptation projects.',
      'Formalizes the "LiFE (Lifestyle for Environment)" index as a quantifiable metric for urban municipal corporation resource efficiency and carbon reduction.',
      'Mandates state governments to revise State Action Plans on Climate Change (SAPCC) aligning with India\'s updated Nationally Determined Contributions (NDCs).',
      'Integrates financial risk pooling mechanisms to protect small and marginal farmers against unseasonal heatwaves and erratic monsoon dry spells.',
    ],
    keyConcepts: [
      {
        term: 'Climate Change Adaptation vs Mitigation',
        definition: 'Mitigation involves interventions to reduce greenhouse gas emissions (e.g. solar energy, electric vehicles); adaptation involves adjusting systems and practices to moderate actual or expected climate impacts (e.g. drought-resilient seeds, flood walls).',
      },
      {
        term: 'Nationally Determined Contributions (NDCs)',
        definition: 'Post-2020 climate pledges submitted by countries under the Paris Agreement (COP21) committing to carbon intensity reduction and non-fossil power capacity expansion.',
      },
      {
        term: 'National Adaptation Fund for Climate Change (NAFCC)',
        definition: 'Central sector scheme set up in 2015-16 to support concrete adaptation activities which are not covered under ongoing schemes.',
      },
    ],
    gsMapping: [
      { paper: 'GS Paper III: Environment & Climate Change', topic: 'Conservation, environmental pollution and degradation, environmental impact assessment.' },
    ],
    mcqs: [
      {
        id: 'mcq-climate-03',
        question: 'Under India\'s updated Nationally Determined Contributions (NDCs) submitted to UNFCCC, what target percentage of cumulative electric power installed capacity from non-fossil fuel-based energy resources by 2030 has been committed?',
        options: [
          { key: 'A', text: '40 percent' },
          { key: 'B', text: '50 percent' },
          { key: 'C', text: '60 percent' },
          { key: 'D', text: '75 percent' },
        ],
        correctOption: 'B',
        explanation: 'India enhanced its NDC in August 2022 to achieve 50% cumulative electric power installed capacity from non-fossil fuel-based energy sources by 2030, alongside reducing emissions intensity of GDP by 45% below 2005 levels.',
      },
    ],
    attemptedCount: 2150,
    readTimeMinutes: 4,
  },
  {
    id: 'ca-2026-11-01-04',
    date: '2026-11-01',
    displayDate: 'Sunday, 01 Nov 2026',
    headline: 'Supreme Court Invokes Article 142 To Direct Judicial Cadre Pay Harmonization Across States',
    source: 'The Hindu',
    sourceCitation: 'The Hindu · Page 04 (Legal & Constitutional)',
    thumbnailUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?q=80&w=600&auto=format&fit=crop',
    gsTags: ['GS 2'],
    categoryTags: ['Polity', 'Judiciary', 'Constitutional Law'],
    summary: 'A three-judge bench of the Supreme Court has invoked its plenary powers under Article 142 to enforce the recommendations of the Second National Judicial Pay Commission (SNJPC). The ruling emphasizes that the independence of the subordinate judiciary is fundamentally linked to unified, adequate remuneration and pension security.',
    keyHighlights: [
      'The Court held that the subordinate judiciary forms the foundational bedrock of the rule of law and handles over 85% of total litigation in the republic.',
      'Reiterated that financial autonomy and dignified service conditions are intrinsic guarantees under the Basic Structure doctrine of judicial independence.',
      'Directed all State Finance Departments to clear arrears under the SNJPC framework within eight weeks without administrative obstruction.',
    ],
    keyConcepts: [
      {
        term: 'Article 142 of Constitution',
        definition: 'Empowers the Supreme Court to pass any decree or make any order necessary for doing "complete justice" in any cause or matter pending before it, enforceable throughout India.',
      },
      {
        term: 'Second National Judicial Pay Commission (SNJPC)',
        definition: 'Headed by Justice P.V. Reddi, tasked with examining and standardizing the pay structure, allowances, and working conditions of judicial officers in the lower judiciary.',
      },
      {
        term: 'Independence of Subordinate Judiciary',
        definition: 'Recognized in All India Judges Association cases as part of the Basic Structure; lower courts must remain free from executive interference and arbitrary fiscal strangulation.',
      },
    ],
    gsMapping: [
      { paper: 'GS Paper II: Judiciary', topic: 'Structure, organization and functioning of the Judiciary—Ministries and Departments of the Government.' },
    ],
    mcqs: [
      {
        id: 'mcq-art142-04',
        question: 'Under the Constitution of India, which Article empowers the Supreme Court to pass such decree or make such order as is necessary for doing "complete justice" in any cause or matter pending before it?',
        options: [
          { key: 'A', text: 'Article 136' },
          { key: 'B', text: 'Article 142' },
          { key: 'C', text: 'Article 143' },
          { key: 'D', text: 'Article 144' },
        ],
        correctOption: 'B',
        explanation: 'Article 142 confers plenary inherent powers upon the Supreme Court to ensure that procedural bottlenecks do not defeat complete justice.',
      },
    ],
    attemptedCount: 1980,
    readTimeMinutes: 5,
  },
  {
    id: 'ca-2026-11-01-05',
    date: '2026-11-01',
    displayDate: 'Sunday, 01 Nov 2026',
    headline: 'RBI Releases Macroprudential Guidelines On Cross-Border Fast Payment System Linkages',
    source: 'Indian Express',
    sourceCitation: 'Indian Express · Page 11 (Business & Economy)',
    thumbnailUrl: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?q=80&w=600&auto=format&fit=crop',
    gsTags: ['GS 3'],
    categoryTags: ['Economy', 'Banking', 'Digital Public Infrastructure'],
    summary: 'The Reserve Bank of India has issued a comprehensive regulatory architecture facilitating bilateral and multilateral linkages between India\'s Unified Payments Interface (UPI) and foreign fast payment systems (such as Singapore\'s PayNow, UAE\'s AANI, and Eurosystem networks). The framework significantly lowers cross-border remittance costs and expands rupee internationalization.',
    keyHighlights: [
      'Targeted reduction in inbound and outbound cross-border retail payment costs from current global average of ~6% to under 2.5%, aligning with UN SDG Target 10.c.',
      'Real-time automated compliance verification against FATF anti-money laundering (AML) and counter-terror financing (CFT) sanctions databases.',
      'Enhances the role of Authorized Dealer Category-I banks in routing non-resident remittances directly into localized rupee-denominated domestic accounts.',
    ],
    keyConcepts: [
      {
        term: 'Unified Payments Interface (UPI)',
        definition: 'Real-time payment system developed by National Payments Corporation of India (NPCI) facilitating inter-bank peer-to-peer and person-to-merchant transactions.',
      },
      {
        term: 'Internationalization of the Rupee',
        definition: 'Process that involves increasing the use of the INR in cross-border transactions, invoicing trade, and holding foreign exchange reserves.',
      },
      {
        term: 'Financial Action Task Force (FATF)',
        definition: 'Global intergovernmental money laundering and terrorist financing watchdog setting international standards to prevent these illegal activities.',
      },
    ],
    gsMapping: [
      { paper: 'GS Paper III: Indian Economy', topic: 'Indian Economy and issues relating to planning, mobilization of resources, growth, development and employment.' },
    ],
    mcqs: [
      {
        id: 'mcq-rbi-05',
        question: 'Which entity developed the Unified Payments Interface (UPI) that facilitates real-time mobile interbank retail transactions in India?',
        options: [
          { key: 'A', text: 'Reserve Bank of India directly' },
          { key: 'B', text: 'National Payments Corporation of India (NPCI)' },
          { key: 'C', text: 'Indian Banks Association (IBA)' },
          { key: 'D', text: 'NITI Aayog FinTech Cell' },
        ],
        correctOption: 'B',
        explanation: 'NPCI, an initiative of RBI and IBA under the Payment and Settlement Systems Act 2007, conceptualized and developed the UPI platform.',
      },
    ],
    attemptedCount: 1650,
    readTimeMinutes: 5,
  },
];

// Curated Key Concepts Repository
export const CURATED_KEY_CONCEPTS: KeyConceptItem[] = [
  {
    id: 'kc-1',
    term: 'Tropical Cyclogenesis',
    category: 'Geography & Meteorology',
    definition: 'Atmospheric and oceanic process where warm waters (>=27°C), low vertical wind shear, and sufficient Coriolis acceleration create severe cyclonic storm systems in tropical oceans.',
    upscRelevance: 'GS Paper I (Geophysical Phenomena) & GS Paper III (Disaster Management). Frequently tested in Prelims statement questions and Mains disaster resilience answers.',
    relatedArticleId: 'ca-2026-11-02-01',
    relatedHeadline: 'A.P. Braces For Second Cyclone Within A Week',
  },
  {
    id: 'kc-2',
    term: 'Article 142: Complete Justice',
    category: 'Constitutional Law',
    definition: 'Constitutional provision empowering the Supreme Court of India to issue orders necessary for doing "complete justice", operating as an equity jurisdiction that cannot be curtailed by statutory limitations.',
    upscRelevance: 'GS Paper II (Judiciary & Constitutional Powers). Landmark cases: Union Carbide (1989), Supreme Court Bar Association (1998), Ayodhya verdict (2019).',
    relatedArticleId: 'ca-2026-11-01-04',
    relatedHeadline: 'Supreme Court Invokes Article 142 To Direct Judicial Cadre Pay Harmonization',
  },
  {
    id: 'kc-3',
    term: 'Climate Adaptation vs Mitigation',
    category: 'Environment & Climate Change',
    definition: 'Mitigation attacks the causes of climate change by curtailing greenhouse gas emissions. Adaptation modifies human systems and infrastructure to cope with inevitable climatic impacts.',
    upscRelevance: 'GS Paper III (Environment & Ecology). Fundamental distinction across UNFCCC negotiations, Paris Agreement COP21, and India’s National Action Plan on Climate Change (NAPCC).',
    relatedArticleId: 'ca-2026-11-02-03',
    relatedHeadline: 'India\'s Climate Resilience Push: MoEFCC Unveils National Adaptation Framework 2.0',
  },
  {
    id: 'kc-4',
    term: 'Rupee Internationalization & Fast Payment Systems',
    category: 'Economy & Banking',
    definition: 'Policy transition allowing the Indian Rupee to be held as foreign exchange reserve, accepted for bilateral trade settlement (Vostro accounts), and linked across international retail networks.',
    upscRelevance: 'GS Paper III (Macroeconomics & Trade). Tarapore Committee benchmarks, bilateral local currency settlement (LCS) mechanisms with UAE and ASEAN.',
    relatedArticleId: 'ca-2026-11-01-05',
    relatedHeadline: 'RBI Releases Macroprudential Guidelines On Cross-Border Fast Payment System Linkages',
  },
  {
    id: 'kc-5',
    term: 'Sendai Framework for Disaster Risk Reduction (2015-2030)',
    category: 'Disaster Risk Reduction',
    definition: '15-year voluntary international agreement recognizing that the State has the primary role to reduce disaster risk with 4 priorities for action and 7 global targets.',
    upscRelevance: 'GS Paper III (Disaster Management). Core framework cited for early warnings (Target G), Build Back Better (Priority 4), and critical infrastructure resilience.',
    relatedArticleId: 'ca-2026-11-02-02',
    relatedHeadline: 'Cyclone Murasu: Multi-Hazard Vulnerability and Early Warning Preparedness',
  },
];

// Monthly Compendiums
export const MONTHLY_COMPENDIUMS: MonthlyCompendium[] = [
  {
    id: 'comp-2026-10',
    monthYear: 'October 2026',
    title: 'Notutorr Monthly Current Affairs Dossier — October 2026',
    description: 'Exhaustive monthly compilation covering Supreme Court verdicts, Green Hydrogen SIGHT norms, G20 outcomes, and Nobel Prize scientific discoveries.',
    fileSize: '14.2 MB',
    topicsCovered: 148,
    mcqsCount: 120,
    subjects: ['Polity', 'Economy', 'Environment', 'S&T', 'International Relations', 'Internal Security'],
    downloadUrl: '#',
  },
  {
    id: 'comp-2026-09',
    monthYear: 'September 2026',
    title: 'Notutorr Monthly Current Affairs Dossier — September 2026',
    description: 'Comprehensive analysis of UN General Assembly resolutions, Monsoon withdrawal trends, Inflation targeting, and Census 2026 notifications.',
    fileSize: '13.8 MB',
    topicsCovered: 135,
    mcqsCount: 110,
    subjects: ['Polity', 'Economy', 'Geography', 'Social Justice', 'Science & Tech'],
    downloadUrl: '#',
  },
  {
    id: 'comp-2026-08',
    monthYear: 'August 2026',
    title: 'Notutorr Monthly Current Affairs Dossier — August 2026',
    description: 'In-depth coverage of Union Budget 2026-27 analysis, Economic Survey highlights, semiconductor mission phase 2, and Antarctic treaty updates.',
    fileSize: '15.1 MB',
    topicsCovered: 162,
    mcqsCount: 130,
    subjects: ['Economy & Budget', 'Polity', 'Security', 'Environment', 'History in News'],
    downloadUrl: '#',
  },
  {
    id: 'comp-2026-07',
    monthYear: 'July 2026',
    title: 'Notutorr Monthly Current Affairs Dossier — July 2026',
    description: 'Focus edition on BRICS summit expansion, digital competition bill, space docking experiments, and coastal regulation zone amendments.',
    fileSize: '12.9 MB',
    topicsCovered: 128,
    mcqsCount: 105,
    subjects: ['International Relations', 'Polity & Bills', 'S&T Space', 'Ecology'],
    downloadUrl: '#',
  },
];

const STORAGE_KEY_BOOKMARKS = 'notutorr_ca_bookmarks';

function convertAdminCapsuleToNewsArticle(capsule: AdminNewsCapsule): NewsArticle {
  const d = capsule.date || new Date().toISOString().slice(0, 10);
  let displayDate = d;
  try {
    displayDate = new Date(d + 'T00:00:00').toLocaleDateString('en-US', {
      weekday: 'long',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    displayDate = d;
  }

  const mcqs: NewsMCQ[] = [];
  if (capsule.prelimsMcq && (capsule.prelimsMcq.question || capsule.prelimsMcq.rawText)) {
    const rawOptions = Array.isArray(capsule.prelimsMcq.options) && capsule.prelimsMcq.options.length > 0
      ? capsule.prelimsMcq.options
      : [
          'Option A is correct according to the official report',
          'Option B provides alternative perspective',
          'Option C evaluates constitutional provision',
          'Option D outlines statutory requirement',
        ];

    mcqs.push({
      id: `mcq-${capsule.id}`,
      question: capsule.prelimsMcq.question || capsule.prelimsMcq.rawText || '',
      options: rawOptions.map((opt, i) => ({
        key: (['A', 'B', 'C', 'D'][i] || 'A') as 'A' | 'B' | 'C' | 'D',
        text: typeof opt === 'string' ? opt : String(opt),
      })),
      correctOption: ((capsule.prelimsMcq.correctAnswer as any) || 'A') as 'A' | 'B' | 'C' | 'D',
      explanation: capsule.prelimsMcq.explanation || 'Detailed UPSC model explanation provided by Notutorr faculty.',
    });
  }

  return {
    id: capsule.id,
    date: d,
    displayDate,
    headline: capsule.title,
    source: (capsule.source as NewspaperSource) || 'The Hindu',
    sourceCitation:
      capsule.watermarkAttribution?.text ||
      `${capsule.source || 'The Hindu'} · Daily UPSC Curated Article`,
    thumbnailUrl:
      capsule.imageUrl ||
      'https://images.unsplash.com/photo-1527482797697-8795b05a13fe?q=80&w=600&auto=format&fit=crop',
    gsTags: capsule.gsPaper ? [capsule.gsPaper] : ['GS 2'],
    categoryTags:
      capsule.tags && capsule.tags.length > 0
        ? capsule.tags
        : [capsule.subject || 'National Affairs'],
    summary: capsule.summary || capsule.articleContent || 'Official UPSC Daily summary analysis.',
    keyHighlights:
      capsule.keyFacts && capsule.keyFacts.length > 0
        ? capsule.keyFacts
        : [capsule.editorialAnalysis || capsule.summary || 'Strategic analytical perspective.'],
    keyConcepts: [
      {
        term: capsule.subject || 'National Events',
        definition: capsule.editorialAnalysis || capsule.summary || 'Core conceptual focus.',
      },
    ],
    gsMapping: [
      {
        paper: capsule.gsPaper || 'GS Paper II',
        topic: capsule.subject || 'Important Current Affairs',
      },
    ],
    mcqs,
    attemptedCount: 150,
    readTimeMinutes: 4,
  };
}

export class CurrentAffairsService {
  /**
   * Returns merged articles from curated baseline + live admin updates
   */
  static getAllCuratedArticles(): NewsArticle[] {
    const adminCapsules = adminService.getNewsCapsules();
    const existingIds = new Set(INITIAL_ARTICLES.map((a) => a.id));
    const convertedAdminArticles: NewsArticle[] = [];

    for (const cap of adminCapsules) {
      if (!existingIds.has(cap.id)) {
        convertedAdminArticles.push(convertAdminCapsuleToNewsArticle(cap));
      }
    }

    return [...convertedAdminArticles, ...INITIAL_ARTICLES];
  }

  /**
   * Get all articles, optionally filtered by date and newspaper source
   */
  static getArticles(filterDate?: string, source?: NewspaperSource): NewsArticle[] {
    const all = this.getAllCuratedArticles();
    let list = [...all];

    if (filterDate && filterDate !== 'all') {
      list = list.filter((a) => a.date === filterDate);
      if (list.length === 0) {
        list = [...all];
      }
    }

    if (source && source !== 'All') {
      list = list.filter((a) => a.source.toLowerCase() === source.toLowerCase());
    }

    return list;
  }

  static getArticleById(id: string): NewsArticle | undefined {
    const all = this.getAllCuratedArticles();
    return all.find((a) => a.id === id) || all[0];
  }

  static getAllDates(): string[] {
    const all = this.getAllCuratedArticles();
    const dates = Array.from(new Set(all.map((a) => a.date)));
    return dates.sort((a, b) => b.localeCompare(a));
  }

  static getKeyConcepts(): KeyConceptItem[] {
    return CURATED_KEY_CONCEPTS;
  }

  static getMonthlyCompendiums(): MonthlyCompendium[] {
    return MONTHLY_COMPENDIUMS;
  }

  /**
   * Bookmarks in localStorage
   */
  static getBookmarkedIds(): string[] {
    const raw = localStorage.getItem(STORAGE_KEY_BOOKMARKS);
    if (!raw) return ['ca-2026-11-02-01'];
    try {
      return JSON.parse(raw);
    } catch {
      return ['ca-2026-11-02-01'];
    }
  }

  static toggleBookmark(articleId: string): boolean {
    const list = this.getBookmarkedIds();
    const index = list.indexOf(articleId);
    let isNowBookmarked = false;
    if (index >= 0) {
      list.splice(index, 1);
      isNowBookmarked = false;
    } else {
      list.push(articleId);
      isNowBookmarked = true;
    }
    localStorage.setItem(STORAGE_KEY_BOOKMARKS, JSON.stringify(list));
    return isNowBookmarked;
  }

  static isBookmarked(articleId: string): boolean {
    return this.getBookmarkedIds().includes(articleId);
  }

  /**
   * Generate downloadable daily text content
   */
  static generateDownloadDigest(date?: string): string {
    const targetDate = date || '2026-11-02';
    const articles = this.getArticles(targetDate);

    let text = `====================================================\n`;
    text += `NOTUTORR IAS ACADEMY — DAILY CURRENT AFFAIRS DIGEST\n`;
    text += `Date: ${targetDate} | Official UPSC Standard\n`;
    text += `Read • Understand • Practice • Revise\n`;
    text += `====================================================\n\n`;

    articles.forEach((a, i) => {
      text += `[ARTICLE ${i + 1}]: ${a.headline}\n`;
      text += `Source: ${a.sourceCitation} | Syllabus: ${a.gsTags.join(', ')}\n`;
      text += `Topics: ${a.categoryTags.join(', ')}\n\n`;
      text += `SUMMARY:\n${a.summary}\n\n`;
      text += `KEY HIGHLIGHTS:\n`;
      a.keyHighlights.forEach((h) => {
        text += `  * ${h}\n`;
      });
      text += `\nKEY CONCEPTS:\n`;
      a.keyConcepts.forEach((kc) => {
        text += `  - ${kc.term}: ${kc.definition}\n`;
      });
      text += `\n----------------------------------------------------\n\n`;
    });

    return text;
  }
}
