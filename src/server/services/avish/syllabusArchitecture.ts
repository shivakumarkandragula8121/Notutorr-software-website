export const UPSC_SYLLABUS_VERSION = 'UPSC-CSE-2026-v1';

export interface SyllabusNode {
  paper: 'GS-I' | 'GS-II' | 'GS-III' | 'GS-IV' | 'Essay' | 'CSAT' | 'Geography Optional' | 'General Studies';
  subject: string;
  topics: string[];
  keywords: string[];
  relatedPapers: string[];
}

export const UPSC_SYLLABUS_ARCHITECTURE: SyllabusNode[] = [
  {
    paper: 'GS-I',
    subject: 'History, Art & Culture',
    topics: [
      'Ancient History',
      'Medieval History',
      'Modern Indian History',
      'Freedom Struggle',
      'Post-Independence India',
      'World History',
      'Art and Culture',
    ],
    keywords: [
      'indus', 'vedic', 'maurya', 'gupta', 'chola', 'mughal', 'maratha', 'bhakti', 'sufi',
      '1857', 'gandhi', 'nehru', 'congress', 'freedom struggle', 'partition', 'renaissance',
      'architecture', 'temple', 'sculpture', 'painting', 'dance', 'music', 'unesco', 'world history',
      'industrial revolution', 'cold war', 'post-independence',
    ],
    relatedPapers: ['GS-II (Constitutional evolution)', 'Essay (Cultural heritage)'],
  },
  {
    paper: 'GS-I',
    subject: 'Indian Society & Geography',
    topics: [
      'Indian Society',
      'Social Justice dimensions',
      'Physical Geography',
      'Indian Geography',
      'World Geography',
      'Human Geography',
    ],
    keywords: [
      'monsoon', 'el nino', 'la nina', 'enso', 'iod', 'cyclone', 'plate tectonics', 'volcano',
      'earthquake', 'soil', 'river', 'drainage', 'himalaya', 'western ghats', 'urbanisation',
      'caste', 'communalism', 'secularism', 'women empowerment', 'population', 'demography',
      'globalisation', 'jet stream', 'itcz',
    ],
    relatedPapers: ['GS-III (Environment & Disaster Management)', 'Geography Optional'],
  },
  {
    paper: 'GS-II',
    subject: 'Polity, Constitution & Governance',
    topics: [
      'Indian Constitution',
      'Constitutional Bodies',
      'Parliament',
      'State Legislatures',
      'Executive',
      'Judiciary',
      'Federalism',
      'Local Governance',
      'Constitutional and statutory institutions',
      'Governance',
      'Transparency and accountability',
      'Social Justice',
      'Welfare schemes',
    ],
    keywords: [
      'article', 'constitution', 'fundamental right', 'dpsp', 'basic structure', 'kesavananda',
      'parliament', 'lok sabha', 'rajya sabha', 'president', 'governor', 'supreme court',
      'high court', 'judicial review', 'writ', 'federalism', 'panchayat', 'municipality',
      '73rd', '74th', 'election commission', 'cag', 'upsc', 'niti aayog', 'rti', 'lokpal',
      'anti-defection', '10th schedule', 'ordinance', 'money bill', 'gst council',
    ],
    relatedPapers: ['GS-IV (Probity in Governance)', 'GS-I (Social Justice)', 'Essay'],
  },
  {
    paper: 'GS-II',
    subject: 'International Relations',
    topics: ['International Relations', "India's foreign policy"],
    keywords: [
      'foreign policy', 'bilateral', 'quad', 'brics', 'g20', 'asean', 'bimstec', 'sco',
      'united nations', 'unsc', 'indo-pacific', 'neighbourhood first', 'act east', 'china',
      'usa', 'russia', 'middle east', 'treaty', 'diaspora', 'wto', 'imf', 'world bank',
    ],
    relatedPapers: ['GS-III (Internal Security & Border Management)', 'GS-I (World History)'],
  },
  {
    paper: 'GS-III',
    subject: 'Economy, Agriculture & Infrastructure',
    topics: [
      'Indian Economy',
      'Planning',
      'Inclusive Growth',
      'Budgeting',
      'Banking',
      'Agriculture',
      'Infrastructure',
      'Investment',
    ],
    keywords: [
      'gdp', 'gnp', 'fiscal deficit', 'revenue deficit', 'frbm', 'budget', 'rbi', 'monetary policy',
      'repo rate', 'inflation', 'cpi', 'wpi', 'npa', 'banking', 'upi', 'msp', 'pds', 'fci',
      'crore', 'cropping', 'irrigation', 'gatishakti', 'pli', 'fdi', 'bop', 'rupee', 'sebi',
      'inclusive growth', 'unemployment', 'gini',
    ],
    relatedPapers: ['GS-II (Welfare & Governance)', 'Essay'],
  },
  {
    paper: 'GS-III',
    subject: 'Science, Tech, Environment & Security',
    topics: [
      'Science and Technology',
      'Artificial Intelligence',
      'Space Technology',
      'Biotechnology',
      'Intellectual Property',
      'Environment',
      'Biodiversity',
      'Climate Change',
      'Disaster Management',
      'Internal Security',
      'Cybersecurity',
      'Border Management',
    ],
    keywords: [
      'isro', 'chandrayaan', 'gaganyaan', 'aditya', 'quantum', 'artificial intelligence', 'semiconductor',
      'crispr', 'mrna', 'biotechnology', 'patent', 'ipr', 'biodiversity', 'iucn', 'ramsar',
      'cop28', 'cop29', 'cop30', 'paris agreement', 'ndc', 'net zero', 'eia', 'wildlife',
      'ndma', 'disaster', 'naxal', 'lwe', 'money laundering', 'pmla', 'cybersecurity', 'border',
      'afspa', 'uapa', 'dpdp', 'photosynthesis', 'chlorophyll', 'respiration', 'ecosystem',
      'cell', 'dna', 'rna', 'vaccine', 'virus', 'bacteria', 'enzyme', 'protein', 'science',
      'physics', 'chemistry', 'biology', 'nuclear', 'hydrogen', 'solar', 'renewable',
    ],
    relatedPapers: ['GS-I (Physical Geography)', 'GS-II (International Treaties)'],
  },
  {
    paper: 'GS-IV',
    subject: 'Ethics, Integrity & Aptitude',
    topics: [
      'Ethics',
      'Human Values',
      'Attitude',
      'Aptitude',
      'Emotional Intelligence',
      'Integrity',
      'Probity in Governance',
      'Accountability',
      'Ethical Thinkers',
      'Applied Ethics',
      'Case Studies',
    ],
    keywords: [
      'ethics', 'integrity', 'probity', 'emotional intelligence', 'attitude', 'aptitude',
      'kant', 'aristotle', 'mill', 'utilitarian', 'deontology', 'virtue ethics', 'gandhian',
      'conflict of interest', 'citizen charter', 'code of conduct', 'case study', 'dilemma',
      'compassion', 'empathy', 'objectivity', 'whistleblower',
    ],
    relatedPapers: ['GS-II (Governance & Accountability)', 'Essay'],
  },
  {
    paper: 'Essay',
    subject: 'Essay Writing',
    topics: [
      'Philosophical essays',
      'Social essays',
      'Political essays',
      'Economic essays',
      'Science and technology essays',
      'Abstract topics',
      'Multidimensional argument construction',
    ],
    keywords: ['essay', 'philosophical', 'quote', 'abstract', '1000 words', '1200 words'],
    relatedPapers: ['GS-I', 'GS-II', 'GS-III', 'GS-IV'],
  },
  {
    paper: 'CSAT',
    subject: 'CSAT (Paper II)',
    topics: [
      'Reading Comprehension',
      'Logical Reasoning',
      'Analytical Ability',
      'Decision Making',
      'Quantitative Aptitude',
      'Data Interpretation',
    ],
    keywords: [
      'csat', 'comprehension', 'syllogism', 'permutation', 'combination', 'probability',
      'percentage', 'ratio', 'time and work', 'speed distance', 'data interpretation',
      'logical reasoning', 'assumption', 'inference', 'corollary',
    ],
    relatedPapers: ['Prelims Qualifying Paper II'],
  },
  {
    paper: 'Geography Optional',
    subject: 'Geography Optional (Paper I & II)',
    topics: [
      'Complete Paper I',
      'Complete Paper II',
      'Geographical thought',
      'Physical Geography',
      'Human Geography',
      'Indian Geography',
      'Regional planning',
      'Mapping',
      'Diagrams',
      'Models and theories',
      'Answer-writing techniques',
    ],
    keywords: [
      'geography optional', 'geomorphology', 'climatology', 'oceanography', 'biogeography',
      'christaller', 'central place', 'von thunen', 'weber', 'losch', 'rostow', 'heartland',
      'rimland', 'mackinder', 'spykman', 'davis', 'penck', 'regional planning', 'geographical thought',
      'quantitative revolution', 'behaviouralism', 'radicalism', 'welfare geography', 'map',
    ],
    relatedPapers: ['GS-I (Geography)', 'GS-III (Environment & Agriculture)'],
  },
];

export interface SyllabusMatch {
  syllabusVersion: string;
  paper: SyllabusNode['paper'];
  subject: string;
  matchedTopics: string[];
  relatedPapers: string[];
}

export function mapQuestionToSyllabus(question: string): SyllabusMatch {
  const q = question.toLowerCase();
  let bestNode = UPSC_SYLLABUS_ARCHITECTURE[2]; // Default GS-II / General
  let bestScore = 0;

  for (const node of UPSC_SYLLABUS_ARCHITECTURE) {
    let score = 0;
    for (const kw of node.keywords) {
      if (q.includes(kw)) {
        score += kw.includes(' ') ? 3 : 1.5;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestNode = node;
    }
  }

  if (bestScore === 0) {
    return {
      syllabusVersion: UPSC_SYLLABUS_VERSION,
      paper: 'General Studies',
      subject: 'Conceptual & Interdisciplinary Studies',
      matchedTopics: ['Conceptual Clarity', 'Interdisciplinary UPSC Context'],
      relatedPapers: ['GS-I', 'GS-II', 'GS-III'],
    };
  }

  return {
    syllabusVersion: UPSC_SYLLABUS_VERSION,
    paper: bestNode.paper,
    subject: bestNode.subject,
    matchedTopics: bestNode.topics.slice(0, 4),
    relatedPapers: bestNode.relatedPapers,
  };
}
