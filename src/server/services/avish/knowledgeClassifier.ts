import type {
  DomainTemplateType,
  TopicClassificationResult,
  UpscKnowledgeCategory,
} from '../../../types/knowledgeEngine';
import { slugifyTopic } from './knowledgeEngineStore';

interface CategoryRule {
  category: UpscKnowledgeCategory;
  gsPapers: string[];
  domainHint?: DomainTemplateType;
  optionalHint?: string;
  keywords: RegExp;
}

const CATEGORY_RULES: CategoryRule[] = [
  {
    category: 'Science and Technology',
    gsPapers: ['GS-III', 'Prelims'],
    domainHint: 'science',
    optionalHint: 'Chemistry / Physics / Botany / Zoology Optional (where applicable)',
    keywords: /\b(atom|carbon|molecule|electron|proton|neutron|isotope|allotrope|tetravalen|catenation|chemistry|physics|biology|quantum|ai|artificial intelligence|isro|space|satellite|crispr|dna|rna|vaccine|hydrogen|green hydrogen|semiconductor|nuclear|biotech|photosynthesis|nanotech|enzyme|cell)\b/i,
  },
  {
    category: 'International Organisations',
    gsPapers: ['GS-II'],
    domainHint: 'international_org',
    optionalHint: 'PSIR Optional Paper II',
    keywords: /\b(united nations|unsc|security council|unga|unesco|unicef|who|wto|imf|world bank|brics|g20|g7|quad|asean|bimstec|sco|nato|iaea|icj|fatf|ilo|fao|saarc|au|african union|eu|european union|multilateral)\b/i,
  },
  {
    category: 'International Relations',
    gsPapers: ['GS-II'],
    domainHint: 'international_org',
    optionalHint: 'PSIR Optional Paper II',
    keywords: /\b(unsc|united nations|brics|quad|bilateral|foreign policy|diploma|geopolitic|indo-pacific|south china sea|treaty|summit|g4|veto|sanctions|neighbourhood first|act east|diaspora|global south)\b/i,
  },
  {
    category: 'Indian Polity and Constitution',
    gsPapers: ['GS-II', 'Prelims'],
    domainHint: 'constitution',
    optionalHint: 'PSIR Optional Paper I-B / Law Optional',
    keywords: /\b(article \d+|constitution|fundamental right|writ|habeas corpus|mandamus|certiorari|prohibition|quo warranto|supreme court|high court|parliament|lok sabha|rajya sabha|dpsp|basic structure|amendment|president|governor|federalism|election commission|cag|upsc|judiciary|kesavananda|minerva mills|panchayat|73rd|74th|anti-defection|schedule)\b/i,
  },
  {
    category: 'Governance',
    gsPapers: ['GS-II'],
    domainHint: 'constitution',
    keywords: /\b(governance|e-governance|rti|transparency|accountability|citizen charter|lokpal|ombudsman|niti aayog|civil service|decentralisation|regulatory|dpdp|data protection|statutory body)\b/i,
  },
  {
    category: 'Government Schemes',
    gsPapers: ['GS-II', 'GS-III', 'Prelims'],
    domainHint: 'scheme',
    keywords: /\b(yojana|mission|scheme|abhiyan|pm-|pmay|pmgsy|mnrega|mgnrega|ayushman|jal jeevan|ujjwala|pli|swachh bharat|make in india|digital india|samagra shiksha|poshan|kisan|mudra|atal|national green hydrogen mission)\b/i,
  },
  {
    category: 'Physical and Human Geography',
    gsPapers: ['GS-I', 'Prelims'],
    domainHint: 'geography',
    optionalHint: 'Geography Optional Paper I & II',
    keywords: /\b(monsoon|itcz|el nino|la nina|enso|iod|indian ocean dipole|jet stream|cyclone|plate tectonics|volcano|earthquake|tsunami|glacier|river|drainage|himalaya|western ghats|soil|koppen|climate|urbanisation|migration|settlement|demographic|ocean current)\b/i,
  },
  {
    category: 'Geography',
    gsPapers: ['GS-I', 'Prelims'],
    domainHint: 'geography',
    optionalHint: 'Geography Optional',
    keywords: /\b(monsoon|rainfall|imd|climate|topography|plateau|basin|delta|coast|strait|pass|desert|forest|mountain|geography|continent|ocean|latitude|longitude)\b/i,
  },
  {
    category: 'Geography Optional',
    gsPapers: ['Geography Optional'],
    domainHint: 'geography',
    optionalHint: 'Geography Optional Paper I & II',
    keywords: /\b(monsoon|geomorphology|climatology|oceanography|biogeography|christaller|von thunen|weber|davis|penck|mackinder|spykman|central place|regional planning|human geography|environmental geography)\b/i,
  },
  {
    category: 'Environment and Ecology',
    gsPapers: ['GS-III', 'Prelims'],
    optionalHint: 'Geography Optional (Biogeography / Environmental Geography)',
    keywords: /\b(environment|ecology|ecosystem|biodiversity|climate change|carbon cycle|net zero|decarboni|greenhouse|cop28|cop29|cop30|paris agreement|unfccc|iucn|ramsar|wetland|mangrove|tiger reserve|national park|biosphere|pollution|eia|ozone|wildlife|green hydrogen|renewable)\b/i,
  },
  {
    category: 'Indian Economy',
    gsPapers: ['GS-III', 'Prelims'],
    domainHint: 'economy',
    optionalHint: 'Economics Optional',
    keywords: /\b(inflation|cpi|wpi|gdp|gnp|rbi|monetary policy|repo rate|fiscal deficit|revenue deficit|budget|economic survey|tax|gst|fdi|bop|rupee|sebi|banking|npa|upi|unemployment|msme|infrastructure|tariff|trade|recession|stagflation|deflation)\b/i,
  },
  {
    category: 'History',
    gsPapers: ['GS-I', 'Prelims'],
    domainHint: 'history',
    optionalHint: 'History Optional',
    keywords: /\b(indus valley|harappa|mohenjo|vedic|maurya|ashoka|gupta|chola|vijayanagara|mughal|maratha|1857|revolt|gandhi|nehru|subhas|quit india|non-cooperation|civil disobedience|partition|british raj|east india|world war|french revolution|industrial revolution|cold war)\b/i,
  },
  {
    category: 'Art and Culture',
    gsPapers: ['GS-I', 'Prelims'],
    domainHint: 'history',
    keywords: /\b(indus valley|architecture|temple|nagara|dravida|vesara|stupa|ajanta|ellora|sculpture|bronze|nataraja|painting|miniature|classical dance|bharatanatyam|kathak|hindustani|carnatic|unesco heritage|bhakti|sufi|craft|seal|terracotta)\b/i,
  },
  {
    category: 'Agriculture',
    gsPapers: ['GS-III', 'Prelims'],
    keywords: /\b(agricultur|msp|minimum support price|cropping|kharif|rabi|zaid|green revolution|irrigation|fertilizer|soil health|fci|pds|horticulture|agroforestry|farmer|food security|monsoon)\b/i,
  },
  {
    category: 'Disaster Management',
    gsPapers: ['GS-III'],
    keywords: /\b(disaster|ndma|ndrf|sendai|flood|drought|cyclone|landslide|earthquake|heatwave|wildfire|early warning)\b/i,
  },
  {
    category: 'Security',
    gsPapers: ['GS-III'],
    keywords: /\b(security|cybersecurity|terrorism|naxal|lwe|insurgency|border management|afspa|uapa|pmla|money laundering|maritime security|defence|drdo)\b/i,
  },
  {
    category: 'Social Justice',
    gsPapers: ['GS-II'],
    keywords: /\b(social justice|affirmative action|reservation|sc\/st|obc|minority|disability|healthcare|education|malnutrition|poverty|inequality|welfare)\b/i,
  },
  {
    category: 'Society',
    gsPapers: ['GS-I'],
    optionalHint: 'Sociology Optional / Anthropology Optional',
    keywords: /\b(indian society|caste|women empowerment|gender|secularism|communalism|regionalism|joint family|tribal|urbanisation|ageing|middle class)\b/i,
  },
  {
    category: 'Ethics',
    gsPapers: ['GS-IV'],
    keywords: /\b(ethics|integrity|probity|emotional intelligence|attitude|aptitude|deontology|utilitarian|virtue ethics|kant|aristotle|gandhian|conflict of interest|case study|moral|conscience)\b/i,
  },
  {
    category: 'Current Affairs',
    gsPapers: ['Prelims', 'GS-II', 'GS-III'],
    keywords: /\b(latest|recent|2024|2025|2026|2027|summit|report|index|bill|budget|policy|judgment|crisis)\b/i,
  },
];

export function classifyKnowledgeTopic(rawQuery: string): TopicClassificationResult {
  const normalizedTopic = String(rawQuery || '').trim().slice(0, 220);
  const q = normalizedTopic.toLowerCase();
  const slug = slugifyTopic(normalizedTopic);

  const categories: UpscKnowledgeCategory[] = [];
  const gsPaperSet = new Set<string>();
  const optionalSet = new Set<string>();
  const domainCounts = new Map<DomainTemplateType, number>();

  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.test(q)) {
      if (!categories.includes(rule.category)) {
        categories.push(rule.category);
      }
      for (const p of rule.gsPapers) gsPaperSet.add(p);
      if (rule.optionalHint) optionalSet.add(rule.optionalHint);
      if (rule.domainHint) {
        domainCounts.set(rule.domainHint, (domainCounts.get(rule.domainHint) || 0) + 1);
      }
    }
  }

  if (categories.length === 0) {
    categories.push('Current Affairs');
    gsPaperSet.add('GS-II');
    gsPaperSet.add('GS-III');
  }

  // Determine primary adaptive domain template carefully
  let primaryDomain: DomainTemplateType = 'general';
  if (categories.includes('Science and Technology') && !categories.includes('Indian Economy')) {
    primaryDomain = 'science';
  } else if (categories.includes('International Organisations') || categories.includes('International Relations')) {
    primaryDomain = 'international_org';
  } else if (categories.includes('Indian Polity and Constitution')) {
    primaryDomain = 'constitution';
  } else if (categories.includes('Physical and Human Geography') || categories.includes('Geography')) {
    primaryDomain = 'geography';
  } else if (categories.includes('History') || categories.includes('Art and Culture')) {
    primaryDomain = 'history';
  } else if (categories.includes('Government Schemes')) {
    primaryDomain = 'scheme';
  } else if (categories.includes('Indian Economy')) {
    primaryDomain = 'economy';
  }

  // Contemporary relevance: true for almost all UPSC topics except pure ancient chronology, still include climate/decarbonisation for carbon
  const hasContemporaryRelevance =
    !categories.every((c) => c === 'History') ||
    /\b(unesco|heritage|museum|archaeolog|repatriation|rakhigarhi|dholavira)\b/i.test(q);

  return {
    normalizedTopic,
    slug,
    categories,
    primaryDomain,
    gsPapers: Array.from(gsPaperSet),
    optionalRelevance: Array.from(optionalSet),
    associatedConcepts: [],
    hasContemporaryRelevance,
    requiresLiveResearch: true,
  };
}

export function buildDomainAdaptiveInstructions(
  domain: DomainTemplateType,
  categories: UpscKnowledgeCategory[]
): string {
  switch (domain) {
    case 'science':
      return `ADAPTIVE DOMAIN FOCUS (SCIENCE & TECHNOLOGY):
- Prioritise exact scientific definitions, atomic/molecular structure (shells, valence electrons, bonding, isotopes, allotropes if element), mechanisms/reactions, properties, real-world technological applications, and environmental linkages (e.g. biogeochemical cycles, climate change, decarbonisation, clean energy in India).
- Include accurate NCERT-grounded fundamentals alongside India's scientific missions and policy initiatives.`;

    case 'international_org':
      return `ADAPTIVE DOMAIN FOCUS (INTERNATIONAL ORGANISATIONS & IR):
- Prioritise founding charter/treaty, year & headquarters, objectives, exact membership counts (permanent vs non-permanent/regional seats if applicable), decision-making & voting procedures (e.g. veto power), key organs, major achievements, institutional limitations, India's membership/participation status, India's reform demands (e.g. G4, Global South voice), and latest summits/resolutions.`;

    case 'constitution':
      return `ADAPTIVE DOMAIN FOCUS (CONSTITUTION, POLITY & GOVERNANCE):
- Prioritise exact Constitutional Articles, Parts, Schedules, Constituent Assembly context, Amendment Acts, statutory provisions, landmark Supreme Court rulings (exact case names and principles — never invent citations), writ/jurisdictional comparisons (e.g. Art. 32 vs Art. 226), institutional checks & balances, and recent judicial/legislative developments.`;

    case 'geography':
      return `ADAPTIVE DOMAIN FOCUS (GEOGRAPHY & GEOGRAPHY OPTIONAL):
- Prioritise physical processes, thermodynamic/atmospheric mechanisms, spatial distribution across India and the world, influencing oscillators/factors (e.g. ITCZ, Jet Streams, ENSO, IOD, physiography), monsoon/climate regional variability, agrarian & ecological impact, climate-change trends, IMD/MoES observations, and explicit Geography Optional Paper I & II theoretical linkages.`;

    case 'history':
      return `ADAPTIVE DOMAIN FOCUS (HISTORY & ART/CULTURE):
- Prioritise accurate chronology, archaeological/textual sources, socio-economic and cultural life, town planning/art/architecture, causes & evolution, prominent sites/personalities, historiography debates, recent excavations/UNESCO listings, and clear historical significance without forcing irrelevant current-affairs claims.`;

    case 'scheme':
      return `ADAPTIVE DOMAIN FOCUS (GOVERNMENT SCHEMES & PUBLIC POLICY):
- Prioritise launch year, nodal Ministry/Department, exact objectives, target beneficiaries, eligibility rules, funding pattern (Central Sector vs Centrally Sponsored), implementation architecture, official progress statistics (PIB/Budget/Economic Survey), audit/CAG/parliamentary challenges, and reform way forward.`;

    case 'economy':
      return `ADAPTIVE DOMAIN FOCUS (ECONOMY & MACROECONOMICS):
- Prioritise formal economic definitions, formulas/transmission mechanisms, RBI / Finance Ministry / NITI Aayog institutional roles, latest verified macroeconomic indicators (MoSPI, RBI Bulletin, Economic Survey, IMF, World Bank), structural bottlenecks, and policy trade-offs.`;

    default:
      return `ADAPTIVE DOMAIN FOCUS (${categories.join(', ')}):
- Balance conceptual clarity, historical context, institutional functioning, Indian policy relevance, and verified contemporary developments.`;
  }
}
