import fs from 'fs';
import path from 'path';
import { PDFDocument, PDFImage, PDFPage, StandardFonts, degrees, rgb } from 'pdf-lib';
import {
  AnswerEvaluationRecord,
  EvaluationScoreRecord,
  ExtractedAnswerRecord,
  saveExaminerFile,
} from './examinerStore';
import {
  ImprovementBlueprintData,
  StructuredExaminerOutput,
  normalizeImprovementBlueprint,
} from './examinerEngine';
import { mapQuestionToSyllabus, SyllabusMatch } from '../avish/syllabusArchitecture';
import { db } from '../../database/db';

const BRAND = {
  deepNavy: rgb(8 / 255, 43 / 255, 89 / 255), // #082B59
  royalBlue: rgb(18 / 255, 101 / 255, 216 / 255), // #1265D8
  gold: rgb(245 / 255, 166 / 255, 35 / 255), // #F5A623
  white: rgb(1, 1, 1), // #FFFFFF
  posGreen: rgb(22 / 255, 133 / 255, 107 / 255), // #16856B
  posSoft: rgb(238 / 255, 249 / 255, 245 / 255),
  negRed: rgb(195 / 255, 75 / 255, 75 / 255), // #C34B4B
  negSoft: rgb(253 / 255, 242 / 255, 242 / 255),
  ink: rgb(20 / 255, 32 / 255, 51 / 255),
  muted: rgb(88 / 255, 102 / 255, 124 / 255),
  surfaceSoft: rgb(245 / 255, 248 / 255, 253 / 255),
  border: rgb(212 / 255, 224 / 255, 240 / 255),
  goldSoft: rgb(255 / 255, 249 / 255, 236 / 255),
  track: rgb(225 / 255, 233 / 255, 244 / 255),
  watermarkGrey: rgb(156 / 255, 166 / 255, 180 / 255),
};

export interface MarkSheetCriterionRow {
  criterion: string;
  weightPercent: number;
  scoreOutOf10: number;
  marksObtained: number;
  maxMarks: number;
  justification: string;
}

export interface MarkSheetData {
  evaluationId: string;
  generatedAt: string;
  studentName: string;
  examination: string;
  paper: string;
  subject: string;
  topic: string;
  directiveWord: string;
  directiveTreatment: string;
  questionText: string;
  maxMarks: number;
  marksObtained: number;
  percentage: number;
  performanceBand: string;
  wordLimit: number;
  actualWords: number;
  verdict: string;
  positives: string[];
  negatives: string[];
  criteria: MarkSheetCriterionRow[];
  keyCorrection: {
    hasError: boolean;
    incorrectStatement: string;
    correctedStatement: string;
    whyItMatters: string;
  };
  improvementPlan: string[];
  thoughtProvokingQuestion: string;
  blueprint: ImprovementBlueprintData;
  validation: {
    isValid: boolean;
    mismatchFlags: string[];
  };
}

function stripAiBranding(text: string): string {
  return String(text || '')
    .replace(/\bNOTUTORR\s+AI\b/gi, 'NOTUTORR')
    .replace(/\bNotutorr\s+AI\b/gi, 'Notutorr')
    .replace(/\bNotutor\s+AI\b/gi, 'Notutorr')
    .replace(/\bNotutor\b/gi, 'Notutorr')
    .replace(/\bAI[\s-]+(?:Evaluated|Evaluation|Generated|Examiner|Indicative)\b/gi, 'Examiner Assessment');
}

function sanitizePdfText(text: string): string {
  return stripAiBranding(text)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '*')
    .replace(/\u2192/g, '->')
    .replace(/[^\x20-\x7E\n]/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function truncateClean(text: string, maxChars: number): string {
  const clean = sanitizePdfText(text);
  if (clean.length <= maxChars) return clean;
  const sliced = clean.slice(0, Math.max(12, maxChars - 3));
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > maxChars * 0.55 ? sliced.slice(0, lastSpace) : sliced).trim() + '...';
}

function wrapTextByWidth(text: string, font: any, fontSize: number, maxWidth: number): string[] {
  const clean = sanitizePdfText(text);
  if (!clean) return [];
  const paragraphs = clean.split('\n');
  const lines: string[] = [];
  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;
    const words = trimmed.split(/\s+/);
    let current = '';
    for (const w of words) {
      const candidate = current ? `${current} ${w}` : w;
      if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        if (font.widthOfTextAtSize(w, fontSize) > maxWidth) {
          let chunk = '';
          for (const ch of w) {
            if (font.widthOfTextAtSize(chunk + ch, fontSize) > maxWidth && chunk) {
              lines.push(chunk);
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          current = chunk;
        } else {
          current = w;
        }
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function extractGsPaperTag(paperText: string): string | null {
  const s = String(paperText || '').toLowerCase();
  if (/\bessay\b/.test(s)) return 'ESSAY';
  if (/\bethics\b|\bgs[\s-]*iv\b|\bgeneral studies[\s-]*(4|iv)\b/.test(s)) return 'GS4';
  if (/\bgs[\s-]*iii\b|\bgeneral studies[\s-]*(3|iii)\b/.test(s)) return 'GS3';
  if (/\bgs[\s-]*ii\b|\bgeneral studies[\s-]*(2|ii)\b/.test(s)) return 'GS2';
  if (/\bgs[\s-]*i\b|\bgeneral studies[\s-]*(1|i)\b/.test(s)) return 'GS1';
  return null;
}

function detectDirectiveFromQuestion(question: string): { word: string; treatment: string } {
  const q = String(question || '').toLowerCase();
  if (/\bcritically\s+(examine|analyse|analyze|evaluate)\b/.test(q)) {
    return {
      word: 'Critically Examine',
      treatment: 'Probe strengths, structural limitations, counter-perspectives & balanced synthesis',
    };
  }
  if (/\bcompare\s+and\s+contrast\b/.test(q)) {
    return {
      word: 'Compare & Contrast',
      treatment: 'Explicit parameter-wise similarities and differences rather than isolated descriptions',
    };
  }
  if (/\bexamine\b/.test(q)) {
    return {
      word: 'Examine',
      treatment: 'Inspect underlying evolution, causes, mechanisms, significance & gaps in depth',
    };
  }
  if (/\banaly[sz]e\b/.test(q)) {
    return {
      word: 'Analyse',
      treatment: 'Break into component elements, establish cause-effect links & assess implications',
    };
  }
  if (/\bevaluate\b|\bassess\b/.test(q)) {
    return {
      word: 'Evaluate',
      treatment: 'Deliver evidence-backed judgment balancing achievements against shortcomings',
    };
  }
  if (/\belucidate\b|\bexplain\b|\belaborate\b/.test(q)) {
    return {
      word: 'Elucidate',
      treatment: 'Unpack key concepts clearly with logical causal chain & apt examples',
    };
  }
  if (/\bcomment\b/.test(q)) {
    return {
      word: 'Comment',
      treatment: 'Adopt a reasoned, balanced academic stand supported by facts and counterviews',
    };
  }
  if (/\bdiscuss\b/.test(q)) {
    return {
      word: 'Discuss',
      treatment: 'Present multi-angle examination weighing enablers, constraints & balanced close',
    };
  }
  return {
    word: 'Examine / Discuss',
    treatment: 'Address all explicit sub-demands systematically with conceptual depth & examples',
  };
}

/**
 * Primary Source of Truth Rule:
 * Always treat actual questionText as ground truth for Subject/Paper/Topic classification.
 */
function classifyQuestionTruthfully(
  questionText: string,
  reportedPaper: string,
  reportedSubject: string,
  reportedTopic: string
): {
  paper: string;
  subject: string;
  topic: string;
  syllabus: SyllabusMatch;
  correctedFlag?: string;
} {
  const qLower = String(questionText || '').toLowerCase();
  let syllabus = mapQuestionToSyllabus(questionText);
  let truthTopic = reportedTopic;

  // High-precision domain overrides from question text
  if (
    /\b(rock-cut|cave architecture|dravida|nagara|vesara|pallava|chalukya|rashtrakuta|chola|mahabalipuram|ellora|ajanta|badami|barabar|stupa|chaitya|vihara|temple architecture|sculpture|painting|indus valley|maurya|gupta|bhakti|sufi)\b/i.test(
      qLower
    )
  ) {
    syllabus = {
      ...syllabus,
      paper: 'GS-I',
      subject: 'History, Art & Culture',
      matchedTopics: ['Art and Culture', 'Ancient & Early Medieval Architecture'],
      relatedPapers: ['Essay (Cultural Heritage)'],
    };
    if (!truthTopic || /constitution|polity|economy|ethics|environment|current/i.test(truthTopic)) {
      truthTopic = /\b(rock-cut|dravida|temple)\b/i.test(qLower)
        ? 'Rock-Cut & Temple Architecture'
        : 'Indian Art & Culture';
    }
  } else if (/\b(1857|revolt|sepoy|national movement|gandhi|freedom struggle|colonial)\b/i.test(qLower)) {
    syllabus = {
      ...syllabus,
      paper: 'GS-I',
      subject: 'Modern Indian History',
      matchedTopics: ['Freedom Struggle', 'Modern Indian History'],
      relatedPapers: ['GS-II (Constitutional evolution)'],
    };
    if (!truthTopic || /constitution|economy|geography|ethics/i.test(truthTopic)) {
      truthTopic = 'Revolt of 1857 & Nationalist Transition';
    }
  }

  const qSpecificTag = extractGsPaperTag(syllabus.paper);
  const metaTag = extractGsPaperTag(reportedPaper);

  const paperConflict =
    Boolean(qSpecificTag) &&
    Boolean(metaTag) &&
    syllabus.paper !== 'General Studies' &&
    qSpecificTag !== metaTag;

  const subjectConflict =
    syllabus.paper !== 'General Studies' &&
    reportedSubject &&
    ((syllabus.paper === 'GS-I' && /polity|constitution|economy|ethics/i.test(reportedSubject)) ||
      (syllabus.paper === 'GS-II' && /history|culture|geography|chemistry|physics/i.test(reportedSubject)) ||
      (syllabus.paper === 'GS-III' && /history|art|ethics|polity/i.test(reportedSubject)) ||
      (syllabus.paper === 'GS-IV' && /geography|economy|history/i.test(reportedSubject)));

  if (paperConflict || subjectConflict) {
    const correctedPaper =
      syllabus.paper === 'GS-I'
        ? 'General Studies I'
        : syllabus.paper === 'GS-II'
          ? 'General Studies II'
          : syllabus.paper === 'GS-III'
            ? 'General Studies III'
            : syllabus.paper === 'GS-IV'
              ? 'General Studies IV'
              : syllabus.paper;
    return {
      paper: correctedPaper,
      subject: syllabus.subject,
      topic: truthTopic || syllabus.matchedTopics[0] || 'Core Syllabus Topic',
      syllabus,
      correctedFlag: `Metadata aligned to question text: classified as ${correctedPaper} (${syllabus.subject}) instead of "${reportedPaper || reportedSubject}".`,
    };
  }

  return {
    paper: reportedPaper || syllabus.paper,
    subject: reportedSubject || syllabus.subject,
    topic: truthTopic || syllabus.matchedTopics[0] || 'Analytical Answer Writing',
    syllabus,
  };
}

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'what', 'how', 'why',
  'when', 'which', 'examine', 'discuss', 'critically', 'analyse', 'analyze', 'explain',
  'evaluate', 'elaborate', 'comment', 'india', 'indian', 'role', 'impact', 'significance',
  'measures', 'challenges', 'context', 'reference', 'suitable', 'examples', 'your', 'their',
  'early', 'mature', 'illustrate', 'prominent', 'evolved', 'structural',
]);

function extractKeywords(text: string): string[] {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOPWORDS.has(w));
}

function countWordsQuick(text: string): number {
  return String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function resolveStudentName(studentId: string, overrideName?: string): string {
  if (overrideName && overrideName.trim()) return overrideName.trim();
  if (!studentId || studentId === 'aspirant-current') return 'UPSC Aspirant';
  try {
    const data: any = db.get();
    const aspirants = Array.isArray(data?.aspirants) ? data.aspirants : [];
    const matchAspirant = aspirants.find(
      (a: any) => a?.id === studentId || a?.registrationCode === studentId
    );
    if (matchAspirant?.name) return String(matchAspirant.name).trim();
    const users = Array.isArray(data?.studentUsers) ? data.studentUsers : [];
    const matchUser = users.find((u: any) => u?.id === studentId || u?.aspirantId === studentId);
    if (matchUser?.name) return String(matchUser.name).trim();
  } catch {
    // non-fatal fallback
  }
  return 'UPSC Aspirant';
}

function loadOwlLogoBytes(): Buffer | null {
  const candidates = [
    path.resolve(process.cwd(), 'public/assets/images/colorful_owl_logo.png'),
    path.resolve(process.cwd(), 'src/assets/images/colorful_owl_logo.png'),
    path.resolve(process.cwd(), 'dist/assets/colorful_owl_logo.png'),
    path.resolve(process.cwd(), 'public/Colorful Owl Scholar Logo.png'),
    path.resolve(process.cwd(), 'Colorful Owl Scholar Logo.png'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      return fs.readFileSync(p);
    }
  }
  return null;
}

/**
 * Builds a genuinely question-specific deterministic Page 2 blueprint from evaluated data
 * whenever report.improvementBlueprint is absent or incomplete.
 */
function buildDeterministicBlueprint(params: {
  questionText: string;
  paper: string;
  subject: string;
  topic: string;
  directiveWord: string;
  directiveTreatment: string;
  wordLimit: number;
  actualWords: number;
  report: StructuredExaminerOutput;
  criteria: MarkSheetCriterionRow[];
  positives: string[];
  negatives: string[];
  isAligned: boolean;
}): ImprovementBlueprintData {
  const {
    questionText,
    paper,
    subject,
    topic,
    directiveWord,
    directiveTreatment,
    wordLimit,
    actualWords,
    report,
    criteria,
    negatives,
    isAligned,
  } = params;
  const qLower = questionText.toLowerCase();
  const sLower = `${paper} ${subject} ${topic}`.toLowerCase();
  const isArtArch = /\b(rock-cut|temple|architecture|dravida|nagara|vesara|cave|stupa|sculpture|painting|culture|heritage)\b/i.test(
    `${qLower} ${sLower}`
  );
  const isGeog = /\b(monsoon|cyclone|plateau|geography|tectonic|soil|drainage|climate|ocean)\b/i.test(
    `${qLower} ${sLower}`
  );
  const isPolity = /\b(constitution|article|parliament|judiciary|supreme court|federal|governor|panchayat|polity|governance)\b/i.test(
    `${qLower} ${sLower}`
  );
  const isHistory = !isArtArch && /\b(history|1857|revolt|gandhi|freedom|colonial|nationalism|empire|dynasty)\b/i.test(
    `${qLower} ${sLower}`
  );
  const isEthics = /\b(ethics|integrity|probity|case study|dilemma|stakeholder|compassion|aptitude)\b/i.test(
    `${qLower} ${sLower}`
  );

  // Extract question-specific keywords cleanly
  const qTerms = extractKeywords(questionText).slice(0, 7);
  const coreDemands = (Array.isArray(report.coreDemands) ? report.coreDemands : [])
    .map((d) => sanitizePdfText(d))
    .filter(Boolean);
  const missingDims = (Array.isArray(report.missingDimensions) ? report.missingDimensions : [])
    .map((d) => sanitizePdfText(d))
    .filter(Boolean);

  // Domain-matched authorities/examples (only verified, relevant to the question)
  let domainConcepts: string[] = [];
  let domainDimensions: string[] = [];
  let domainAuthorities: string[] = [];
  let domainKeywords: string[] = [];
  let visualSuggestion = '';
  let sampleIntroOpening = '';
  let bodySubheadings: string[] = [];
  let suggestedPts: Array<{ heading: string; explanation: string; exampleOrFact?: string }> = [];

  if (isArtArch && /rock-cut|dravida|peninsular|temple/i.test(qLower)) {
    domainConcepts = [
      'Chronological transition from rock-excavated shrines to freestanding monolithic & structural temples',
      'Core Dravida architectural grammar: Vimana, Garbhagriha, Mandapa, Gopuram, Kudu & Kudavarai niches',
      'Sub-regional stylistic synthesis across Tamil Nadu (Pallava-Chola) and Deccan (Badami Chalukya-Rashtrakuta)',
    ];
    domainDimensions = [
      'Technique: Subtraction/excavation from top-down monolithic hills vs additive stone-block masonry',
      'Spatial evolution: Single-cell pillared mandapa rock caves -> Ratha monoliths -> Structural pyramidal vimanas',
      'Patronage & ideology: Royal legitimisation, Agama temple traditions, and guild artisan mastery',
    ];
    domainAuthorities = [
      'Earliest prototypes: Barabar Caves (Lomash Rishi) & Udayagiri Caves showing wooden-to-stone facade mimicry',
      'Pallava phases (Mahendravarman-Mamalla): Mandagapattu, Mahendravadi caves & Mahabalipuram Pancha Rathas + Shore Temple',
      'Deccan Chalukyas & Rashtrakutas: Badami Caves (1-4) & Ellora Cave 16 (Kailasanatha Temple monolithic zenith)',
      'Chola culmination: Structural granite Dravida monumentality at Brihadisvara Temple (Thanjavur)',
    ];
    domainKeywords = [
      'Kudavarai (Rock-cut)', 'Monolithic Ratha', 'Top-down Excavation', 'Vimana & Stupi', 'Chaitya Facade',
      'Badami Caves', 'Mahabalipuram', 'Ellora Kailasanatha',
    ];
    visualSuggestion =
      'Include a 3-stage evolutionary flow diagram (Pallava Mandapa Caves -> Monolithic Rathas & Ellora Kailasanatha -> Structural Chola Vimana) plus an outline Peninsular India sketch marking Badami, Aihole, Mahabalipuram & Ellora.';
    sampleIntroOpening =
      'Rock-cut architecture in Peninsular India bridged early wooden/cave construction and classical stone-built temples, evolving from austere Pallava and Chalukya cave excavations into freestanding monoliths like Ellora Cave 16 before culminating in structural Chola Dravida monumentality.';
    bodySubheadings = [
      '1. Early Experimentation: Barabar Precedents, Satavahana-Western Deccan Caves & Badami (6th Century)',
      '2. Pallava Trajectory: Mahendra Mandapa Caves to Mamalla Monolithic Rathas at Mahabalipuram',
      '3. Zenith of Monolithic Rock-Cut Engineering: Rashtrakuta Kailasanatha at Ellora',
      '4. Transition to Mature Structural Dravida Monumentality & Synthesis',
    ];
    suggestedPts = [
      { heading: 'Earliest Prototypes', explanation: 'Note how Mauryan Barabar (Lomash Rishi) & early western Deccan chaityas/viharas translated timber-frame forms into living rock.', exampleOrFact: 'Barabar Caves, Bhaja & Karle' },
      { heading: 'Pallava Mahendra Phase', explanation: 'Begin with pillared rock-cut mandapas hollowed into granite cliffs with simple sanctums and Dvarapalas.', exampleOrFact: 'Mandagapattu & Pallavaram Caves' },
      { heading: 'Badami Chalukya Caves', explanation: 'Highlight multi-sectarian Brahmanical & Jain rock-cut caves blending northern and southern sculptural motifs.', exampleOrFact: 'Badami Caves 1-4 (Karnataka)' },
      { heading: 'Mamalla Phase Monoliths', explanation: 'Explain sculptural shift toward freestanding rock-carved rathas showcasing proto-Dravida shikhara & kudu profiles.', exampleOrFact: 'Pancha Rathas, Mahabalipuram' },
      { heading: 'Structural Transition Bridge', explanation: 'Trace the leap from living rock subtraction to dressed-granite block assembly under later Pallavas.', exampleOrFact: 'Shore Temple (Mahabalipuram) & Kailasanatha (Kanchi)' },
      { heading: 'Ellora Monolithic Zenith', explanation: 'Examine top-down vertical trench excavation creating multi-storey courtyard, vimana & sculptural narrative panels.', exampleOrFact: 'Cave 16 Kailasanatha (Krishna I, Rashtrakuta)' },
      { heading: 'Elemental Morphology', explanation: 'Specify key components: octagonal/square vimana tiers, ardha-mandapa, maha-mandapa & compound prakara.', exampleOrFact: 'Kudu, Sala & Kuta miniature shrines' },
      { heading: 'Chola Dravida Maturity', explanation: 'Conclude evolution with towering axial stone vimanas integrating ritual space, bronzes & regional administration.', exampleOrFact: 'Brihadisvara Temple, Thanjavur (Rajaraja I)' },
    ];
  } else {
    // Question-adaptive synthesis using extracted model answer + evaluation report
    const cleanModelSentences = sanitizePdfText(report.improvedModelAnswer || '')
      .replace(/NOTUTORR(?:\s+AI)?\s*[-\u2013]\s*ILLUSTRATIVE IMPROVED ANSWER/gi, '')
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 35 && s.length < 220);

    domainConcepts =
      coreDemands.length > 0
        ? coreDemands.slice(0, 4)
        : [
            `Direct interpretation of "${directiveWord}" with reference to ${topic}`,
            `Conceptual clarity linking ${subject} fundamentals to core demands of the prompt`,
          ];

    domainDimensions =
      missingDims.length > 0
        ? missingDims.slice(0, 4)
        : [
            isPolity
              ? 'Constitutional provisions, federal/institutional checks, & administrative accountability'
              : isGeog
                ? 'Spatial distribution, physical mechanism, human impact & Indian regional variation'
                : isHistory
                  ? 'Chronological phases, socio-economic drivers, regional spread & historical legacy'
                  : isEthics
                    ? 'Stakeholder analysis, foundational civil service values, dilemma resolution & accountability'
                    : `Analytical, institutional, empirical & contemporary dimensions of ${topic}`,
          ];

    const factExamples = (report.factualCorrections || [])
      .map((f) => sanitizePdfText(f.correction))
      .filter(Boolean);
    domainAuthorities =
      factExamples.length > 0
        ? factExamples.slice(0, 4)
        : criteria
            .filter((c) => /example|value|diagram|technical|case/i.test(c.criterion) && c.justification)
            .map((c) => sanitizePdfText(c.justification))
            .slice(0, 3);
    if (domainAuthorities.length === 0) {
      domainAuthorities = [
        isPolity
          ? 'Relevant Constitutional Articles, landmark Supreme Court verdicts & commission recommendations directly tied to this demand'
          : isGeog
            ? 'Named Indian/global regional examples, physical indices & standard geographical mechanisms'
            : isHistory
              ? 'Primary historical sites, movements, inscriptions or contemporary source references directly related to the period'
              : isEthics
                ? 'Civil service foundational values, Administrative Reforms Commission guidance & real-world administrative dilemmas'
                : `Verified contemporary cases, institutional evidence & authoritative data relevant to ${topic}`,
      ];
    }

    domainKeywords = Array.from(
      new Set([...qTerms.map((w) => w.charAt(0).toUpperCase() + w.slice(1)), topic, directiveWord])
    ).slice(0, 8);

    visualSuggestion =
      criteria.some((c) => /diagram|map|flowchart/i.test(c.criterion) && c.maxMarks <= 0)
        ? 'Focused, well-structured analytical prose with sharp subheadings is more effective here than forced diagrams.'
        : `Add a crisp, labelled ${isGeog ? 'map or process schematic' : 'flowchart / comparison matrix'} illustrating key relationships in ${topic}.`;

    sampleIntroOpening =
      cleanModelSentences[0] ||
      `Address the core premise of ${topic} directly in 2-3 lines by framing its conceptual scope and relevance to "${truncateClean(questionText, 95)}".`;

    bodySubheadings =
      coreDemands.length >= 2
        ? coreDemands.slice(0, 4).map((d, i) => `${i + 1}. ${truncateClean(d, 58)}`)
        : [
            `1. Conceptual Framework & Historical/Institutional Context of ${topic}`,
            `2. Core Analysis: Addressing the "${directiveWord}" Mandate`,
            `3. Dimensions, Evidence & Contemporary/Regional Illustrations`,
          ];

    // Derive up to 8 checklist points from missingContent, coreDemands, missingDimensions & model answer sentences
    const candidatePts: Array<{ heading: string; explanation: string; exampleOrFact?: string }> = [];
    for (const c of criteria) {
      const mList = Array.isArray((report.criteria.find((rc) => rc.criterion === c.criterion) || {}).missingContent)
        ? (report.criteria.find((rc) => rc.criterion === c.criterion) as any).missingContent
        : [];
      for (const m of mList) {
        if (candidatePts.length < 4 && String(m).trim()) {
          candidatePts.push({
            heading: truncateClean(c.criterion.replace(/^Body:\s*/i, ''), 26),
            explanation: sanitizePdfText(m),
          });
        }
      }
    }
    for (const md of missingDims) {
      if (candidatePts.length < 8) {
        candidatePts.push({
          heading: `Missing Dimension`,
          explanation: truncateClean(md, 115),
        });
      }
    }
    for (const s of cleanModelSentences.slice(1)) {
      if (candidatePts.length >= 8) break;
      candidatePts.push({
        heading: truncateClean(s.split(/[:,-]/)[0] || `Key Argument ${candidatePts.length + 1}`, 28),
        explanation: truncateClean(s, 120),
      });
    }
    while (candidatePts.length < 8) {
      const idx = candidatePts.length + 1;
      candidatePts.push({
        heading: idx <= coreDemands.length ? truncateClean(coreDemands[idx - 1], 28) : `Focused Pillar ${idx}`,
        explanation:
          coreDemands[idx - 1] ||
          `Address key causal linkage, institutional role or evidence relevant to ${topic} within concise phrasing.`,
      });
    }
    suggestedPts = candidatePts.slice(0, 10);
  }

  // Personalized Next Answer Checklist strictly from observed script weaknesses
  const lowCriteria = [...criteria]
    .filter((c) => c.maxMarks > 0)
    .sort((a, b) => a.scoreOutOf10 - b.scoreOutOf10);
  const pip = report.personalImprovementPlan;
  const rawChecklist = [
    ...(!isAligned
      ? [
          'Verify prompt alignment first: spend 30 seconds mapping every keyword of the printed question before writing.',
        ]
      : []),
    lowCriteria[0]
      ? `Strengthen "${lowCriteria[0].criterion}" (${lowCriteria[0].marksObtained.toFixed(2)}/${lowCriteria[0].maxMarks.toFixed(2)}): ${truncateClean(lowCriteria[0].justification, 85)}`
      : '',
    lowCriteria[1]
      ? `Upgrade "${lowCriteria[1].criterion}" (${lowCriteria[1].marksObtained.toFixed(2)}/${lowCriteria[1].maxMarks.toFixed(2)}): ${truncateClean(lowCriteria[1].justification, 85)}`
      : '',
    pip?.knowledgeAndContent ? `Content depth: ${truncateClean(pip.knowledgeAndContent, 90)}` : '',
    pip?.analyticalThinking ? `Analytical linkage: ${truncateClean(pip.analyticalThinking, 90)}` : '',
    pip?.examplesAndValueAddition ? `Examples/evidence: ${truncateClean(pip.examplesAndValueAddition, 90)}` : '',
    negatives[0] ? `Fix key gap: ${truncateClean(negatives[0], 95)}` : '',
  ]
    .map((s) => sanitizePdfText(s))
    .filter(Boolean);

  const tips = [
    `Decode the "${directiveWord}" directive: ${truncateClean(directiveTreatment, 95)}.`,
    `Pre-outline for 45 seconds: break the prompt into subheadings matching all explicit parts of "${truncateClean(topic, 38)}".`,
    actualWords > wordLimit * 1.15
      ? `Trim word bloat (${actualWords}/${wordLimit} words): replace narrative background with crisp bulleted arguments.`
      : actualWords < wordLimit * 0.65
        ? `Expand analytical density (${actualWords}/${wordLimit} words): elaborate each sub-demand with causes and evidence.`
        : `Stay disciplined around the ${wordLimit}-word target by allocating ~15% intro, ~70% body, ~15% conclusion.`,
    `Substantiate every claim with a concrete example, chronological phase, site or institutional reference rather than generic statements.`,
    `Close with a directive-aligned conclusion tying back to the core demand—never repeat body points verbatim.`,
  ];

  const finalAdvice =
    sanitizePdfText(report.finalExaminerRemarks) ||
    (lowCriteria[0]
      ? `Your primary lever for higher UPSC Mains marks is upgrading ${lowCriteria[0].criterion}. Anchor every paragraph directly to the question directive, pair each argument with a verified example, and maintain strict structural discipline.`
      : `Anchor your preparation to precision: address every sub-demand explicitly, substantiate points with verified examples, and structure answers cleanly for examiner readability.`);

  return {
    whatShouldHaveBeenIncluded: {
      essentialConcepts: domainConcepts,
      factsAndDimensions: domainDimensions,
      authoritiesAndExamples: domainAuthorities,
      upscKeywords: domainKeywords,
      visualAidSuggestion: visualSuggestion,
    },
    howToWriteForHigherMarks: {
      introductionApproach:
        sanitizePdfText(report.introAssessment) ||
        `Open in 2-3 crisp lines defining the core theme of ${topic} and establishing direct relevance to the "${directiveWord}" demand.`,
      introductionExample: sampleIntroOpening,
      bodySubheadings,
      bodySequenceAndExamples:
        sanitizePdfText(report.bodyAssessment) ||
        `Present arguments chronologically or thematically under bold subheadings, backing every claim with a specific factual illustration or diagram.`,
      conclusionApproach:
        sanitizePdfText(report.conclusionAssessment) ||
        `Conclude with a balanced, analytical synthesis summing up the long-term significance or practical takeaway tied to ${topic}.`,
    },
    suggestedPointsToInclude: suggestedPts,
    answerWritingTips: tips.slice(0, 6),
    nextAnswerChecklist: rawChecklist.slice(0, 6),
    examinersFinalAdvice: finalAdvice,
  };
}

export function prepareMarkSheetData(params: {
  evaluation: AnswerEvaluationRecord;
  extracted?: ExtractedAnswerRecord | null;
  score?: EvaluationScoreRecord | null;
  report: StructuredExaminerOutput;
  studentName?: string;
}): MarkSheetData {
  const { evaluation, extracted, score, report } = params;
  const maxMarks = Math.max(5, Number(report.maxMarks || evaluation.maxMarks || 15));
  const wordLimit = Math.max(
    50,
    Number(report.wordCountAnalysis?.prescribedLimit || evaluation.wordLimit || 250)
  );
  const actualWords = Math.max(
    0,
    Number(report.wordCountAnalysis?.actualWordCount ?? extracted?.wordCount ?? 0)
  );

  const rawCriteria =
    Array.isArray(report.criteria) && report.criteria.length > 0
      ? report.criteria
      : Array.isArray(score?.criteria)
        ? score.criteria
        : [];

  const criteria: MarkSheetCriterionRow[] = rawCriteria.map((c: any) => {
    const weightPercent = Number(c.weightPercent || 0);
    const criterionMax =
      typeof c.maxMarks === 'number' && Number.isFinite(c.maxMarks)
        ? Number(Math.max(0, Number(c.maxMarks)).toFixed(2))
        : Number(((weightPercent / 100) * maxMarks).toFixed(2));
    const criterionObtained = Math.min(
      criterionMax,
      Math.max(0, Number(Number(c.weightedContribution || 0).toFixed(2)))
    );
    const score10 =
      criterionMax > 0
        ? Math.max(0, Math.min(10, Number(((criterionObtained / criterionMax) * 10).toFixed(2))))
        : 0;
    return {
      criterion: sanitizePdfText(String(c.criterion || 'Criterion')),
      weightPercent,
      scoreOutOf10: Number(Number(c.scoreOutOf10 ?? score10).toFixed(2)),
      marksObtained: criterionObtained,
      maxMarks: criterionMax,
      justification: sanitizePdfText(String(c.justification || '').trim()),
    };
  });

  // Exact mathematical reconciliation: final marks always equal sum of displayed criteria marks
  const criteriaSum = Number(
    criteria.reduce((acc, c) => acc + c.marksObtained, 0).toFixed(2)
  );
  const marksObtained =
    criteria.length > 0
      ? Math.min(maxMarks, Math.max(0, criteriaSum))
      : Math.min(maxMarks, Math.max(0, Number(Number(report.overallIndicativeMarks || 0).toFixed(2))));

  const percentage = maxMarks > 0 ? Math.round((marksObtained / maxMarks) * 1000) / 10 : 0;
  const performanceBand =
    report.performanceBand ||
    (percentage >= 65
      ? 'Excellent'
      : percentage >= 50
        ? 'Good'
        : percentage >= 38
          ? 'Average'
          : percentage >= 25
            ? 'Weak'
            : 'Very Weak');

  const questionText = sanitizePdfText(
    String(evaluation.questionText || '').trim() ||
      String(extracted?.detectedQuestion || '').trim() ||
      String(report.questionIdentification?.centralDemand || '').trim() ||
      'UPSC Mains Practice Question'
  );

  const rawPaper =
    String(report.questionIdentification?.paper || '').trim() ||
    String(evaluation.paperName || 'UPSC Mains GS').trim();
  const rawSubject = String(report.questionIdentification?.subject || rawPaper || 'General Studies').trim();
  const rawTopic = String(report.questionIdentification?.topic || '').trim();

  // Primary Source of Truth: Verify classification against actual question text
  const classified = classifyQuestionTruthfully(questionText, rawPaper, rawSubject, rawTopic);
  const paper = sanitizePdfText(classified.paper);
  const subject = sanitizePdfText(classified.subject);
  const topic = sanitizePdfText(classified.topic);

  const detectedDir = detectDirectiveFromQuestion(questionText);
  const directiveWord = sanitizePdfText(
    String(report.directiveAnalysis?.directiveWord || '').trim() || detectedDir.word
  );
  const directiveTreatment = sanitizePdfText(
    String(report.directiveAnalysis?.expectedTreatment || '').trim() || detectedDir.treatment
  );

  // Alignment Validation
  const mismatchFlags: string[] = [];
  if (classified.correctedFlag) {
    mismatchFlags.push(classified.correctedFlag);
  }
  if (report.alignmentCheck && report.alignmentCheck.isAligned === false) {
    mismatchFlags.push(
      sanitizePdfText(
        report.alignmentCheck.mismatchReason ||
          'Evaluated answer content does not appear to address the configured question/topic.'
      )
    );
  }
  const configuredPaperTag =
    evaluation.paperName && evaluation.paperName !== 'Auto-Detect'
      ? extractGsPaperTag(evaluation.paperName)
      : null;
  const identifiedPaperTag = extractGsPaperTag(paper);
  if (configuredPaperTag && identifiedPaperTag && configuredPaperTag !== identifiedPaperTag && !classified.correctedFlag) {
    mismatchFlags.push(
      `Paper mismatch: configured "${evaluation.paperName}", while actual question aligns with "${paper}".`
    );
  }
  const qWords = extractKeywords(`${questionText} ${subject} ${topic}`);
  const ansText = String(extracted?.extractedText || '').trim();
  const demandScore = criteria[0]?.scoreOutOf10 ?? 5;
  if (ansText && countWordsQuick(ansText) >= 15 && qWords.length > 0 && demandScore < 2.5) {
    const ansLower = ansText.toLowerCase();
    const overlaps = qWords.filter((kw) => ansLower.includes(kw));
    if (overlaps.length === 0) {
      mismatchFlags.push(
        `Low question-answer correspondence: submitted answer does not address key terms from "${truncateClean(questionText, 65)}".`
      );
    }
  }
  if (!ansText && actualWords === 0) {
    mismatchFlags.push('Evaluated answer text is empty or could not be extracted.');
  }

  const sortedByScore = [...criteria].sort((a, b) => a.scoreOutOf10 - b.scoreOutOf10);
  const weakestCrit = sortedByScore[0];
  const strongestCrit = sortedByScore[sortedByScore.length - 1];

  let verdict = sanitizePdfText(String(report.examinerJustification || '').trim());
  if (!verdict && strongestCrit && weakestCrit) {
    verdict = sanitizePdfText(
      `Strongest area: ${strongestCrit.criterion} (${strongestCrit.scoreOutOf10}/10). Primary gap: ${weakestCrit.criterion} (${weakestCrit.scoreOutOf10}/10). ${
        report.finalExaminerRemarks || ''
      }`
    );
  }

  const rawPositives =
    Array.isArray(report.positives) && report.positives.length > 0
      ? report.positives
      : Array.isArray(report.strengths)
        ? report.strengths
        : [];
  const positives = rawPositives.map((s) => sanitizePdfText(String(s || ''))).filter(Boolean).slice(0, 5);
  if (positives.length === 0 && strongestCrit) {
    positives.push(
      `${strongestCrit.criterion}: ${strongestCrit.justification || `${strongestCrit.scoreOutOf10}/10 achieved.`}`
    );
  }

  const rawNegatives: string[] = [];
  if (Array.isArray(report.negatives) && report.negatives.length > 0) {
    rawNegatives.push(...report.negatives);
  } else {
    if (Array.isArray(report.missingDimensions)) {
      rawNegatives.push(...report.missingDimensions);
    }
    if (Array.isArray(report.mistakes)) {
      report.mistakes.slice(0, 2).forEach((m) => {
        if (m?.whyProblematic || m?.statement) {
          rawNegatives.push(m.whyProblematic || `Inaccuracy: ${m.statement}`);
        }
      });
    }
  }
  const negatives = rawNegatives.map((s) => sanitizePdfText(String(s || ''))).filter(Boolean).slice(0, 5);
  if (negatives.length === 0 && weakestCrit) {
    negatives.push(
      `${weakestCrit.criterion} (${weakestCrit.scoreOutOf10}/10): ${weakestCrit.justification}`
    );
  }

  // Key Correction
  const primaryMistake = Array.isArray(report.mistakes) ? report.mistakes[0] : undefined;
  const primaryFact = Array.isArray(report.factualCorrections) ? report.factualCorrections[0] : undefined;
  let keyCorrection: MarkSheetData['keyCorrection'];
  if (primaryMistake && (primaryMistake.statement || primaryMistake.correction)) {
    keyCorrection = {
      hasError: true,
      incorrectStatement: sanitizePdfText(
        String(primaryMistake.statement || 'Imprecise conceptual claim observed.')
      ),
      correctedStatement: sanitizePdfText(
        String(
          primaryMistake.correction || primaryMistake.improvement || 'Refine with verified syllabus facts.'
        )
      ),
      whyItMatters: sanitizePdfText(
        String(
          primaryMistake.whyProblematic ||
            primaryMistake.improvement ||
            `Affects ${primaryMistake.nature || 'conceptual accuracy and UPSC examiner confidence'}.`
        )
      ),
    };
  } else if (primaryFact && (primaryFact.claim || primaryFact.correction)) {
    keyCorrection = {
      hasError: true,
      incorrectStatement: sanitizePdfText(String(primaryFact.claim || 'Unverified factual assertion.')),
      correctedStatement: sanitizePdfText(String(primaryFact.correction || 'Cite authoritative source data.')),
      whyItMatters: sanitizePdfText(
        `Classification: ${primaryFact.classification || 'Factual precision required in UPSC Mains.'}`
      ),
    };
  } else {
    const gapNote =
      (Array.isArray(report.missingDimensions) && report.missingDimensions[0]) ||
      report.directiveAnalysis?.adherenceRemarks ||
      (weakestCrit ? `Strengthen ${weakestCrit.criterion} with concrete empirical examples.` : '');
    keyCorrection = {
      hasError: false,
      incorrectStatement: 'No major factual or conceptual contradiction flagged in the evaluated text.',
      correctedStatement: sanitizePdfText(
        gapNote || 'Maintain accuracy while expanding multidimensional UPSC linkages.'
      ),
      whyItMatters:
        'Verified facts protect baseline marks; adding structured analytical depth elevates an average answer into top percentile.',
    };
  }

  const pip = report.personalImprovementPlan;
  const improvementPlan = [
    pip?.knowledgeAndContent ? `Knowledge & Content: ${sanitizePdfText(pip.knowledgeAndContent)}` : '',
    pip?.analyticalThinking ? `Analytical Thinking: ${sanitizePdfText(pip.analyticalThinking)}` : '',
    pip?.structureAndOrganisation ? `Structure & Organisation: ${sanitizePdfText(pip.structureAndOrganisation)}` : '',
    pip?.examplesAndValueAddition ? `Examples & Value Addition: ${sanitizePdfText(pip.examplesAndValueAddition)}` : '',
    pip?.wordAndTimeManagement ? `Word & Time Management: ${sanitizePdfText(pip.wordAndTimeManagement)}` : '',
  ].filter(Boolean);

  const weakestAreaLabel =
    negatives[0] || weakestCrit?.criterion || topic || 'multidimensional analysis';
  const thoughtProvokingQuestion = sanitizePdfText(
    String(report.thoughtProvokingQuestion || '').trim() ||
      `With reference to ${topic} (${subject}), examine the core conceptual dimension highlighted by "${truncateClean(weakestAreaLabel, 75)}" within ${wordLimit} words.`
  );

  // Page 2 Improvement Blueprint: use evaluated blueprint when valid, otherwise question-specific fallback
  const existingBp = normalizeImprovementBlueprint(report.improvementBlueprint);
  const blueprint =
    existingBp ||
    buildDeterministicBlueprint({
      questionText,
      paper,
      subject,
      topic,
      directiveWord,
      directiveTreatment,
      wordLimit,
      actualWords,
      report,
      criteria,
      positives,
      negatives,
      isAligned: report.alignmentCheck?.isAligned !== false,
    });

  return {
    evaluationId: evaluation.id,
    generatedAt: evaluation.completedAt || evaluation.updatedAt || new Date().toISOString(),
    studentName: sanitizePdfText(resolveStudentName(evaluation.studentId, params.studentName)),
    examination: 'UPSC Civil Services Examination (Mains)',
    paper,
    subject,
    topic,
    directiveWord,
    directiveTreatment,
    questionText,
    maxMarks,
    marksObtained,
    percentage,
    performanceBand,
    wordLimit,
    actualWords,
    verdict,
    positives,
    negatives,
    criteria,
    keyCorrection,
    improvementPlan,
    thoughtProvokingQuestion,
    blueprint,
    validation: {
      isValid: mismatchFlags.length === 0,
      mismatchFlags,
    },
  };
}

function drawScoreCircle(
  page: PDFPage,
  cx: number,
  cy: number,
  radius: number,
  pct: number,
  bandColor: any,
  fontBold: any,
  marksObtained: number,
  maxMarks: number,
  bandLabel: string
) {
  const segments = 64;
  for (let i = 0; i < segments; i++) {
    const a1 = (i / segments) * Math.PI * 2;
    const a2 = ((i + 1) / segments) * Math.PI * 2;
    page.drawLine({
      start: { x: cx + Math.cos(a1) * radius, y: cy + Math.sin(a1) * radius },
      end: { x: cx + Math.cos(a2) * radius, y: cy + Math.sin(a2) * radius },
      thickness: 6,
      color: BRAND.track,
    });
  }

  const clampedPct = Math.max(0, Math.min(100, pct));
  const activeSegments = Math.max(1, Math.round((clampedPct / 100) * segments));
  if (clampedPct > 0) {
    for (let i = 0; i < activeSegments; i++) {
      const a1 = Math.PI / 2 - (i / segments) * Math.PI * 2;
      const a2 = Math.PI / 2 - ((i + 1) / segments) * Math.PI * 2;
      page.drawLine({
        start: { x: cx + Math.cos(a1) * radius, y: cy + Math.sin(a1) * radius },
        end: { x: cx + Math.cos(a2) * radius, y: cy + Math.sin(a2) * radius },
        thickness: 6,
        color: bandColor,
      });
    }
  }

  const scoreStr = `${marksObtained}/${maxMarks}`;
  const scoreSize = scoreStr.length > 7 ? 9.5 : 11.2;
  const scoreW = fontBold.widthOfTextAtSize(scoreStr, scoreSize);
  page.drawText(scoreStr, {
    x: cx - scoreW / 2,
    y: cy + 3,
    size: scoreSize,
    font: fontBold,
    color: BRAND.deepNavy,
  });

  const pctStr = `${clampedPct.toFixed(1).replace(/\.0$/, '')}%`;
  const pctW = fontBold.widthOfTextAtSize(pctStr, 8.2);
  page.drawText(pctStr, {
    x: cx - pctW / 2,
    y: cy - 8.5,
    size: 8.2,
    font: fontBold,
    color: bandColor,
  });

  const bandClean = sanitizePdfText(bandLabel).toUpperCase();
  const bandW = fontBold.widthOfTextAtSize(bandClean, 7.2);
  page.drawText(bandClean, {
    x: cx - bandW / 2,
    y: cy - radius - 12,
    size: 7.2,
    font: fontBold,
    color: bandColor,
  });
}

function drawDiagonalWatermark(page: PDFPage, pageW: number, pageH: number, fontBold: any) {
  const wmText = 'NOTUTORR';
  const wmSize = 96;
  const angleDeg = 42;
  const rad = (angleDeg * Math.PI) / 180;
  const tw = fontBold.widthOfTextAtSize(wmText, wmSize);
  const th = wmSize * 0.72;
  const cx = pageW / 2;
  const cy = pageH / 2;
  const x = cx - (tw / 2) * Math.cos(rad) + (th / 2) * Math.sin(rad);
  const y = cy - (tw / 2) * Math.sin(rad) - (th / 2) * Math.cos(rad);

  page.drawText(wmText, {
    x,
    y,
    size: wmSize,
    font: fontBold,
    color: rgb(156 / 255, 166 / 255, 182 / 255),
    opacity: 0.36,
    rotate: degrees(angleDeg),
  });
}

function drawSharedHeaderAndFooter(params: {
  page: PDFPage;
  pageW: number;
  pageH: number;
  marginX: number;
  headerH: number;
  footerH: number;
  pageNumber: 1 | 2;
  badgeText: string;
  sublineText: string;
  owlImg: PDFImage | null;
  fontBold: any;
  fontRegular: any;
}) {
  const {
    page,
    pageW,
    pageH,
    marginX,
    headerH,
    footerH,
    pageNumber,
    badgeText,
    sublineText,
    owlImg,
    fontBold,
    fontRegular,
  } = params;
  const contentW = pageW - marginX * 2;

  // White canvas + centered diagonal NOTUTORR watermark behind content
  page.drawRectangle({ x: 0, y: 0, width: pageW, height: pageH, color: BRAND.white });
  drawDiagonalWatermark(page, pageW, pageH, fontBold);

  // Header bar (Deep Navy + Royal Blue + Gold accent strips)
  page.drawRectangle({
    x: 0,
    y: pageH - headerH,
    width: pageW,
    height: headerH,
    color: BRAND.deepNavy,
  });
  page.drawRectangle({ x: 0, y: pageH - headerH, width: pageW, height: 3, color: BRAND.gold });
  page.drawRectangle({ x: 0, y: pageH - headerH + 3, width: pageW, height: 2, color: BRAND.royalBlue });

  if (owlImg) {
    page.drawRectangle({
      x: marginX,
      y: pageH - headerH + 12,
      width: 38,
      height: 38,
      color: BRAND.white,
      borderColor: BRAND.gold,
      borderWidth: 1.2,
    });
    page.drawImage(owlImg, {
      x: marginX + 3,
      y: pageH - headerH + 15,
      width: 32,
      height: 32,
    });
  }

  const titleX = owlImg ? marginX + 47 : marginX;
  page.drawText('NOTUTORR MAINS ANSWER WRITING EVALUATION REPORT', {
    x: titleX,
    y: pageH - 25.5,
    size: 12.2,
    font: fontBold,
    color: BRAND.white,
  });

  const badgeW = fontBold.widthOfTextAtSize(badgeText, 6.8) + 12;
  page.drawRectangle({
    x: titleX,
    y: pageH - 46.5,
    width: badgeW,
    height: 13.5,
    color: BRAND.gold,
  });
  page.drawText(badgeText, {
    x: titleX + 6,
    y: pageH - 42.3,
    size: 6.8,
    font: fontBold,
    color: BRAND.deepNavy,
  });

  page.drawText(truncateClean(sublineText, 76), {
    x: titleX + badgeW + 8,
    y: pageH - 42.3,
    size: 7.1,
    font: fontRegular,
    color: rgb(215 / 255, 228 / 255, 248 / 255),
  });

  // Footer with thin blue separator line above footer (consistent across both pages, zero AI wording)
  page.drawRectangle({
    x: 0,
    y: 0,
    width: pageW,
    height: footerH,
    color: BRAND.surfaceSoft,
    opacity: 0.9,
  });
  page.drawLine({
    start: { x: marginX, y: footerH },
    end: { x: pageW - marginX, y: footerH },
    thickness: 1.2,
    color: BRAND.royalBlue,
  });

  page.drawText('NOTUTORR | Built by Aspirants, Built for Aspirants.', {
    x: marginX,
    y: footerH - 13,
    size: 7.8,
    font: fontBold,
    color: BRAND.deepNavy,
  });

  const motivLines = wrapTextByWidth(
    '"Every answer you write is an opportunity to improve. Analyse your mistakes, strengthen your arguments and move one step closer to your dream of becoming a civil servant."',
    fontRegular,
    6.3,
    contentW - 88
  );
  let my = footerH - 23;
  for (const ln of motivLines.slice(0, 2)) {
    page.drawText(ln, {
      x: marginX,
      y: my,
      size: 6.3,
      font: fontRegular,
      color: BRAND.muted,
    });
    my -= 8.5;
  }

  const pageLabel = `Page ${pageNumber} of 2`;
  const pillW = fontBold.widthOfTextAtSize(pageLabel, 7.6) + 14;
  page.drawRectangle({
    x: pageW - marginX - pillW,
    y: (footerH - 17) / 2,
    width: pillW,
    height: 17,
    color: BRAND.deepNavy,
  });
  page.drawText(pageLabel, {
    x: pageW - marginX - pillW + 7,
    y: (footerH - 17) / 2 + 5.5,
    size: 7.6,
    font: fontBold,
    color: BRAND.white,
  });
}

// ============================================================================
// PAGE 1 LAYOUT & RENDERER
// ============================================================================

interface Page1Preset {
  bodyFont: number;
  titleFont: number;
  lineH: number;
  gap: number;
  pad: number;
  verdictMaxChars: number;
  bulletMaxChars: number;
  justMaxLines: number;
  corrMaxChars: number;
  questionMaxChars: number;
}

const PAGE1_PRESETS: Page1Preset[] = [
  {
    bodyFont: 8.2,
    titleFont: 8.8,
    lineH: 10.6,
    gap: 8,
    pad: 7,
    verdictMaxChars: 420,
    bulletMaxChars: 145,
    justMaxLines: 2,
    corrMaxChars: 210,
    questionMaxChars: 290,
  },
  {
    bodyFont: 7.7,
    titleFont: 8.3,
    lineH: 9.7,
    gap: 6.5,
    pad: 6,
    verdictMaxChars: 340,
    bulletMaxChars: 120,
    justMaxLines: 2,
    corrMaxChars: 175,
    questionMaxChars: 250,
  },
  {
    bodyFont: 7.2,
    titleFont: 7.8,
    lineH: 8.9,
    gap: 5,
    pad: 5,
    verdictMaxChars: 270,
    bulletMaxChars: 96,
    justMaxLines: 2,
    corrMaxChars: 145,
    questionMaxChars: 210,
  },
  {
    bodyFont: 6.8,
    titleFont: 7.4,
    lineH: 8.2,
    gap: 4,
    pad: 4.2,
    verdictMaxChars: 220,
    bulletMaxChars: 80,
    justMaxLines: 1,
    corrMaxChars: 120,
    questionMaxChars: 180,
  },
];

function renderPage1(params: {
  page: PDFPage;
  data: MarkSheetData;
  pageW: number;
  pageH: number;
  marginX: number;
  headerH: number;
  footerH: number;
  owlImg: PDFImage | null;
  fontBold: any;
  fontRegular: any;
}) {
  const { page, data, pageW, pageH, marginX, headerH, footerH, owlImg, fontBold, fontRegular } = params;
  const contentW = pageW - marginX * 2;
  const bodyTopLimit = pageH - headerH - 9;
  const bodyBottomLimit = footerH + 8;
  const availableBodyH = bodyTopLimit - bodyBottomLimit;

  const dateLabel = new Date(data.generatedAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  drawSharedHeaderAndFooter({
    page,
    pageW,
    pageH,
    marginX,
    headerH,
    footerH,
    pageNumber: 1,
    badgeText: 'UPSC MAINS EVALUATION',
    sublineText: `Candidate: ${data.studentName}  |  ${data.paper}  |  ${dateLabel}  |  ID: ${data.evaluationId}`,
    owlImg,
    fontBold,
    fontRegular,
  });

  const colCritW = 148;
  const colWtW = 30;
  const colMaxW = 38;
  const colMarksW = 40;
  const colRemarkW = contentW - colCritW - colWtW - colMaxW - colMarksW - 14;

  const measurePage1 = (p: Page1Preset) => {
    const qBoxW = contentW * 0.69;
    const scoreBoxW = contentW - qBoxW - 8;
    const colW = (contentW - 8) / 2;

    const qLines = wrapTextByWidth(
      truncateClean(data.questionText, p.questionMaxChars),
      fontBold,
      p.bodyFont + 0.3,
      qBoxW - p.pad * 2
    );
    const dirLines = wrapTextByWidth(
      `Directive: ${data.directiveWord} — ${truncateClean(data.directiveTreatment, 92)}`,
      fontRegular,
      p.bodyFont - 0.5,
      qBoxW - p.pad * 2
    );
    const metaLines = wrapTextByWidth(
      `Subject: ${data.subject}  |  Topic: ${data.topic}  |  Words: ${data.actualWords}/${data.wordLimit}  |  Max Marks: ${data.maxMarks}`,
      fontBold,
      p.bodyFont - 0.35,
      qBoxW - p.pad * 2
    );
    const topRowH = Math.max(
      96,
      24 +
        qLines.length * p.lineH +
        dirLines.length * (p.lineH - 0.8) +
        metaLines.length * (p.lineH - 0.7) +
        p.pad * 2
    );

    const validationLines = !data.validation.isValid
      ? wrapTextByWidth(
          `VALIDATION NOTICE: ${data.validation.mismatchFlags.join(' ')}`,
          fontBold,
          p.bodyFont - 0.3,
          contentW - p.pad * 2
        )
      : [];
    const validationH = validationLines.length > 0 ? validationLines.length * (p.lineH - 0.6) + p.pad * 1.5 : 0;

    const verdictLines = wrapTextByWidth(
      truncateClean(data.verdict, p.verdictMaxChars),
      fontRegular,
      p.bodyFont,
      contentW - p.pad * 2 - 4
    );
    const verdictH = 18 + Math.max(1, verdictLines.length) * p.lineH + p.pad;

    const posItemLines = data.positives.slice(0, 5).map((item) =>
      wrapTextByWidth(`+ ${truncateClean(item, p.bulletMaxChars)}`, fontRegular, p.bodyFont - 0.25, colW - p.pad * 2)
    );
    const negItemLines = data.negatives.slice(0, 5).map((item) =>
      wrapTextByWidth(`- ${truncateClean(item, p.bulletMaxChars)}`, fontRegular, p.bodyFont - 0.25, colW - p.pad * 2)
    );
    const posLinesTotal = posItemLines.reduce((s, arr) => s + arr.length, 0);
    const negLinesTotal = negItemLines.reduce((s, arr) => s + arr.length, 0);
    const posNegH = 22 + Math.max(posLinesTotal, negLinesTotal, 2) * (p.lineH - 0.6) + p.pad * 1.5;

    const wrappedRows = data.criteria.map((c) => {
      const remLines = wrapTextByWidth(c.justification || 'Evaluated per Notutorr rubric.', fontRegular, p.bodyFont - 0.6, colRemarkW).slice(
        0,
        p.justMaxLines
      );
      const critLines = wrapTextByWidth(c.criterion, fontBold, p.bodyFont - 0.45, colCritW - p.pad).slice(0, 2);
      const linesInRow = Math.max(1, remLines.length, critLines.length);
      const rowH = Math.max(12.5, linesInRow * (p.lineH - 1.1) + 4.5);
      return { crit: c, critLines, remLines, rowH };
    });
    const rowsHeightSum = wrappedRows.reduce((s, r) => s + r.rowH, 0);
    const tableH = 17 + 14 + rowsHeightSum + 17;

    const kcIncLines = wrapTextByWidth(
      `${data.keyCorrection.hasError ? 'Observed Issue' : 'Accuracy Check'}: ${truncateClean(data.keyCorrection.incorrectStatement, p.corrMaxChars)}`,
      fontRegular,
      p.bodyFont - 0.25,
      contentW - p.pad * 2 - 4
    );
    const kcCorLines = wrapTextByWidth(
      `Corrected Statement: ${truncateClean(data.keyCorrection.correctedStatement, p.corrMaxChars)}`,
      fontBold,
      p.bodyFont - 0.25,
      contentW - p.pad * 2 - 4
    );
    const kcWhyLines = wrapTextByWidth(
      `Why it matters: ${truncateClean(data.keyCorrection.whyItMatters, p.corrMaxChars)}`,
      fontRegular,
      p.bodyFont - 0.25,
      contentW - p.pad * 2 - 4
    );
    const kcH =
      18 + (kcIncLines.length + kcCorLines.length + kcWhyLines.length) * (p.lineH - 0.5) + p.pad * 1.4;

    const pointerH = 20;
    const gapsCount = validationH > 0 ? 6 : 5;
    const totalNeeded =
      validationH + topRowH + verdictH + posNegH + tableH + kcH + pointerH + gapsCount * p.gap;

    return {
      preset: p,
      qBoxW,
      scoreBoxW,
      colW,
      qLines,
      dirLines,
      metaLines,
      topRowH,
      validationLines,
      validationH,
      verdictLines,
      verdictH,
      posItemLines,
      negItemLines,
      posNegH,
      wrappedRows,
      tableH,
      kcIncLines,
      kcCorLines,
      kcWhyLines,
      kcH,
      pointerH,
      totalNeeded,
    };
  };

  let layout = measurePage1(PAGE1_PRESETS[0]);
  for (const preset of PAGE1_PRESETS) {
    const measured = measurePage1(preset);
    layout = measured;
    if (measured.totalNeeded <= availableBodyH) break;
  }

  const p = layout.preset;
  const scaleGap =
    layout.totalNeeded > availableBodyH
      ? Math.max(2.5, p.gap - (layout.totalNeeded - availableBodyH) / 5)
      : p.gap;

  let y = bodyTopLimit;

  if (layout.validationH > 0) {
    page.drawRectangle({
      x: marginX,
      y: y - layout.validationH,
      width: contentW,
      height: layout.validationH,
      color: BRAND.negSoft,
      opacity: 0.85,
      borderColor: BRAND.negRed,
      borderWidth: 0.9,
    });
    let vy = y - p.pad - 4;
    for (const ln of layout.validationLines) {
      page.drawText(ln, {
        x: marginX + p.pad,
        y: vy,
        size: p.bodyFont - 0.3,
        font: fontBold,
        color: BRAND.negRed,
      });
      vy -= p.lineH - 0.6;
    }
    y -= layout.validationH + scaleGap;
  }

  // Row 1: Question Info + Performance Score Gauge
  page.drawRectangle({
    x: marginX,
    y: y - layout.topRowH,
    width: layout.qBoxW,
    height: layout.topRowH,
    color: BRAND.white,
    opacity: 0.68,
    borderColor: BRAND.border,
    borderWidth: 0.9,
  });
  page.drawRectangle({
    x: marginX,
    y: y - 16,
    width: layout.qBoxW,
    height: 16,
    color: BRAND.surfaceSoft,
    opacity: 0.88,
  });
  page.drawText('QUESTION INFORMATION & DIRECTIVE', {
    x: marginX + p.pad,
    y: y - 11.2,
    size: p.titleFont - 0.6,
    font: fontBold,
    color: BRAND.deepNavy,
  });
  let qy = y - 27;
  for (const ln of layout.qLines) {
    page.drawText(ln, {
      x: marginX + p.pad,
      y: qy,
      size: p.bodyFont + 0.3,
      font: fontBold,
      color: BRAND.ink,
    });
    qy -= p.lineH;
  }
  qy -= 1.5;
  for (const ln of layout.dirLines) {
    page.drawText(ln, {
      x: marginX + p.pad,
      y: qy,
      size: p.bodyFont - 0.5,
      font: fontRegular,
      color: BRAND.muted,
    });
    qy -= p.lineH - 0.8;
  }
  qy -= 1.5;
  for (const ln of layout.metaLines) {
    page.drawText(ln, {
      x: marginX + p.pad,
      y: qy,
      size: p.bodyFont - 0.35,
      font: fontBold,
      color: BRAND.royalBlue,
    });
    qy -= p.lineH - 0.7;
  }

  const scoreX = marginX + layout.qBoxW + 8;
  page.drawRectangle({
    x: scoreX,
    y: y - layout.topRowH,
    width: layout.scoreBoxW,
    height: layout.topRowH,
    color: BRAND.surfaceSoft,
    opacity: 0.82,
    borderColor: BRAND.royalBlue,
    borderWidth: 1,
  });
  page.drawText('PERFORMANCE SCORE', {
    x: scoreX + (layout.scoreBoxW - fontBold.widthOfTextAtSize('PERFORMANCE SCORE', p.titleFont - 0.8)) / 2,
    y: y - 12.5,
    size: p.titleFont - 0.8,
    font: fontBold,
    color: BRAND.deepNavy,
  });
  const bandColor =
    data.percentage >= 50
      ? BRAND.posGreen
      : data.percentage >= 38
        ? BRAND.royalBlue
        : data.percentage >= 25
          ? BRAND.gold
          : BRAND.negRed;
  drawScoreCircle(
    page,
    scoreX + layout.scoreBoxW / 2,
    y - layout.topRowH / 2 - 2,
    25.5,
    data.percentage,
    bandColor,
    fontBold,
    data.marksObtained,
    data.maxMarks,
    data.performanceBand
  );
  y -= layout.topRowH + scaleGap;

  // Row 2: Examiner's Verdict
  page.drawRectangle({
    x: marginX,
    y: y - layout.verdictH,
    width: contentW,
    height: layout.verdictH,
    color: BRAND.white,
    opacity: 0.68,
    borderColor: BRAND.border,
    borderWidth: 0.9,
  });
  page.drawRectangle({
    x: marginX,
    y: y - layout.verdictH,
    width: 3.5,
    height: layout.verdictH,
    color: BRAND.royalBlue,
  });
  page.drawText("EXAMINER'S VERDICT", {
    x: marginX + p.pad + 3,
    y: y - 12,
    size: p.titleFont - 0.2,
    font: fontBold,
    color: BRAND.deepNavy,
  });
  let vdy = y - 23.5;
  for (const ln of layout.verdictLines) {
    page.drawText(ln, {
      x: marginX + p.pad + 3,
      y: vdy,
      size: p.bodyFont,
      font: fontRegular,
      color: BRAND.ink,
    });
    vdy -= p.lineH;
  }
  y -= layout.verdictH + scaleGap;

  // Row 3: Positives & Negatives
  page.drawRectangle({
    x: marginX,
    y: y - layout.posNegH,
    width: layout.colW,
    height: layout.posNegH,
    color: BRAND.posSoft,
    opacity: 0.72,
    borderColor: BRAND.posGreen,
    borderWidth: 0.85,
  });
  page.drawRectangle({
    x: marginX,
    y: y - 16,
    width: layout.colW,
    height: 16,
    color: BRAND.posGreen,
  });
  page.drawText('POSITIVES (STRENGTHS OBSERVED)', {
    x: marginX + p.pad,
    y: y - 11.2,
    size: p.titleFont - 0.5,
    font: fontBold,
    color: BRAND.white,
  });
  let py = y - 27;
  for (const lines of layout.posItemLines) {
    for (const ln of lines) {
      if (py < y - layout.posNegH + 4) break;
      page.drawText(ln, {
        x: marginX + p.pad,
        y: py,
        size: p.bodyFont - 0.25,
        font: fontRegular,
        color: BRAND.ink,
      });
      py -= p.lineH - 0.6;
    }
  }

  const negX = marginX + layout.colW + 8;
  page.drawRectangle({
    x: negX,
    y: y - layout.posNegH,
    width: layout.colW,
    height: layout.posNegH,
    color: BRAND.negSoft,
    opacity: 0.72,
    borderColor: BRAND.negRed,
    borderWidth: 0.85,
  });
  page.drawRectangle({
    x: negX,
    y: y - 16,
    width: layout.colW,
    height: 16,
    color: BRAND.negRed,
  });
  page.drawText('NEGATIVES (GAPS & ERRORS)', {
    x: negX + p.pad,
    y: y - 11.2,
    size: p.titleFont - 0.5,
    font: fontBold,
    color: BRAND.white,
  });
  let ny = y - 27;
  for (const lines of layout.negItemLines) {
    for (const ln of lines) {
      if (ny < y - layout.posNegH + 4) break;
      page.drawText(ln, {
        x: negX + p.pad,
        y: ny,
        size: p.bodyFont - 0.25,
        font: fontRegular,
        color: BRAND.ink,
      });
      ny -= p.lineH - 0.6;
    }
  }
  y -= layout.posNegH + scaleGap;

  // Row 4: Marks Breakdown Table
  page.drawRectangle({
    x: marginX,
    y: y - layout.tableH,
    width: contentW,
    height: layout.tableH,
    color: BRAND.white,
    opacity: 0.68,
    borderColor: BRAND.border,
    borderWidth: 0.9,
  });
  page.drawRectangle({
    x: marginX,
    y: y - 17,
    width: contentW,
    height: 17,
    color: BRAND.deepNavy,
  });
  page.drawText('MARKS BREAKDOWN (ASSESSMENT RUBRIC)', {
    x: marginX + p.pad,
    y: y - 11.8,
    size: p.titleFont - 0.3,
    font: fontBold,
    color: BRAND.white,
  });

  const colCritX = marginX + p.pad;
  const colWtX = marginX + p.pad + colCritW + 2;
  const colRemarkX = colWtX + colWtW + 4;
  const colMaxX = marginX + contentW - colMarksW - colMaxW - 2;
  const colScoreX = marginX + contentW - colMarksW;

  let ty = y - 27.5;
  page.drawRectangle({
    x: marginX + 0.5,
    y: ty - 3.5,
    width: contentW - 1,
    height: 14,
    color: BRAND.surfaceSoft,
    opacity: 0.88,
  });
  page.drawText('Evaluation Criterion', { x: colCritX, y: ty, size: p.bodyFont - 0.4, font: fontBold, color: BRAND.deepNavy });
  page.drawText('Wt%', { x: colWtX, y: ty, size: p.bodyFont - 0.4, font: fontBold, color: BRAND.deepNavy });
  page.drawText('Examiner Remarks', { x: colRemarkX, y: ty, size: p.bodyFont - 0.4, font: fontBold, color: BRAND.deepNavy });
  page.drawText('Max', { x: colMaxX, y: ty, size: p.bodyFont - 0.4, font: fontBold, color: BRAND.deepNavy });
  page.drawText('Marks', { x: colScoreX, y: ty, size: p.bodyFont - 0.4, font: fontBold, color: BRAND.deepNavy });
  ty -= 12.5;

  for (let i = 0; i < layout.wrappedRows.length; i++) {
    const r = layout.wrappedRows[i];
    const rowTopY = ty + 8;
    const rowBottomY = rowTopY - r.rowH;
    if (i % 2 === 1) {
      page.drawRectangle({
        x: marginX + 0.5,
        y: rowBottomY,
        width: contentW - 1,
        height: r.rowH,
        color: BRAND.surfaceSoft,
        opacity: 0.55,
      });
    }
    let cyLine = ty - 1;
    for (const cl of r.critLines) {
      page.drawText(cl, { x: colCritX, y: cyLine, size: p.bodyFont - 0.45, font: fontBold, color: BRAND.ink });
      cyLine -= p.lineH - 1.1;
    }
    page.drawText(
      r.crit.weightPercent > 0 ? `${Math.round(r.crit.weightPercent)}%` : 'N/A',
      { x: colWtX, y: ty - 1, size: p.bodyFont - 0.45, font: fontRegular, color: BRAND.muted }
    );
    let ryLine = ty - 1;
    for (const rl of r.remLines) {
      page.drawText(rl, { x: colRemarkX, y: ryLine, size: p.bodyFont - 0.6, font: fontRegular, color: BRAND.muted });
      ryLine -= p.lineH - 1.1;
    }
    page.drawText(r.crit.maxMarks <= 0 ? 'N/A' : r.crit.maxMarks.toFixed(2), {
      x: colMaxX,
      y: ty - 1,
      size: p.bodyFont - 0.25,
      font: fontRegular,
      color: BRAND.muted,
    });
    page.drawText(r.crit.maxMarks <= 0 ? '-' : r.crit.marksObtained.toFixed(2), {
      x: colScoreX,
      y: ty - 1,
      size: p.bodyFont - 0.2,
      font: fontBold,
      color: BRAND.royalBlue,
    });
    ty -= r.rowH;
  }

  // Final Total Row
  page.drawRectangle({
    x: marginX + 0.5,
    y: y - layout.tableH + 0.5,
    width: contentW - 1,
    height: 16.5,
    color: BRAND.goldSoft,
    opacity: 0.9,
  });
  page.drawText('FINAL TOTAL MARKS (EXACT SUM OF DIMENSIONS)', {
    x: colCritX,
    y: y - layout.tableH + 5.5,
    size: p.bodyFont - 0.2,
    font: fontBold,
    color: BRAND.deepNavy,
  });
  page.drawText(data.maxMarks.toFixed(2), {
    x: colMaxX,
    y: y - layout.tableH + 5.5,
    size: p.bodyFont,
    font: fontBold,
    color: BRAND.deepNavy,
  });
  page.drawText(data.marksObtained.toFixed(2), {
    x: colScoreX,
    y: y - layout.tableH + 5.5,
    size: p.bodyFont,
    font: fontBold,
    color: BRAND.royalBlue,
  });
  y -= layout.tableH + scaleGap;

  // Row 5: Key Correction
  page.drawRectangle({
    x: marginX,
    y: y - layout.kcH,
    width: contentW,
    height: layout.kcH,
    color: BRAND.white,
    opacity: 0.68,
    borderColor: data.keyCorrection.hasError ? BRAND.negRed : BRAND.royalBlue,
    borderWidth: 0.85,
  });
  page.drawRectangle({
    x: marginX,
    y: y - layout.kcH,
    width: 3.5,
    height: layout.kcH,
    color: data.keyCorrection.hasError ? BRAND.negRed : BRAND.gold,
  });
  page.drawText(
    data.keyCorrection.hasError
      ? 'KEY CORRECTION (MOST IMPORTANT FACTUAL / CONCEPTUAL MISTAKE)'
      : 'KEY CORRECTION & CONCEPTUAL ACCURACY CHECK',
    {
      x: marginX + p.pad + 3,
      y: y - 12,
      size: p.titleFont - 0.35,
      font: fontBold,
      color: data.keyCorrection.hasError ? BRAND.negRed : BRAND.deepNavy,
    }
  );
  let ky = y - 22.5;
  for (const ln of layout.kcIncLines) {
    page.drawText(ln, {
      x: marginX + p.pad + 3,
      y: ky,
      size: p.bodyFont - 0.25,
      font: fontRegular,
      color: data.keyCorrection.hasError ? BRAND.negRed : BRAND.posGreen,
    });
    ky -= p.lineH - 0.5;
  }
  for (const ln of layout.kcCorLines) {
    page.drawText(ln, {
      x: marginX + p.pad + 3,
      y: ky,
      size: p.bodyFont - 0.25,
      font: fontBold,
      color: BRAND.ink,
    });
    ky -= p.lineH - 0.5;
  }
  for (const ln of layout.kcWhyLines) {
    page.drawText(ln, {
      x: marginX + p.pad + 3,
      y: ky,
      size: p.bodyFont - 0.25,
      font: fontRegular,
      color: BRAND.muted,
    });
    ky -= p.lineH - 0.5;
  }
  y -= layout.kcH + scaleGap;

  // Row 6: Continuation callout pointing to Page 2 Personal Blueprint
  if (y - layout.pointerH >= bodyBottomLimit) {
    page.drawRectangle({
      x: marginX,
      y: y - layout.pointerH,
      width: contentW,
      height: layout.pointerH,
      color: BRAND.surfaceSoft,
      opacity: 0.88,
      borderColor: BRAND.royalBlue,
      borderWidth: 0.75,
    });
    page.drawText(
      'PAGE 2 -> Personal Answer Improvement Blueprint: Question-Specific Gaps, Ideal Structure, 8-10 Key Points & Next-Answer Checklist.',
      {
        x: marginX + p.pad,
        y: y - layout.pointerH + 7,
        size: p.bodyFont - 0.45,
        font: fontBold,
        color: BRAND.royalBlue,
      }
    );
  }
}

// ============================================================================
// PAGE 2 LAYOUT & RENDERER — PERSONAL ANSWER IMPROVEMENT BLUEPRINT
// ============================================================================

interface Page2Preset {
  bodyFont: number;
  titleFont: number;
  lineH: number;
  gap: number;
  pad: number;
  pointExplainChars: number;
  tipMaxChars: number;
  adviceMaxChars: number;
}

const PAGE2_PRESETS: Page2Preset[] = [
  {
    bodyFont: 7.45,
    titleFont: 8.15,
    lineH: 9.3,
    gap: 7,
    pad: 6,
    pointExplainChars: 145,
    tipMaxChars: 145,
    adviceMaxChars: 380,
  },
  {
    bodyFont: 7.1,
    titleFont: 7.8,
    lineH: 8.75,
    gap: 6,
    pad: 5.5,
    pointExplainChars: 128,
    tipMaxChars: 125,
    adviceMaxChars: 340,
  },
  {
    bodyFont: 6.75,
    titleFont: 7.45,
    lineH: 8.15,
    gap: 4.8,
    pad: 4.8,
    pointExplainChars: 108,
    tipMaxChars: 105,
    adviceMaxChars: 290,
  },
  {
    bodyFont: 6.4,
    titleFont: 7.1,
    lineH: 7.55,
    gap: 3.8,
    pad: 4,
    pointExplainChars: 92,
    tipMaxChars: 88,
    adviceMaxChars: 240,
  },
];

function renderPage2(params: {
  page: PDFPage;
  data: MarkSheetData;
  pageW: number;
  pageH: number;
  marginX: number;
  headerH: number;
  footerH: number;
  owlImg: PDFImage | null;
  fontBold: any;
  fontRegular: any;
}) {
  const { page, data, pageW, pageH, marginX, headerH, footerH, owlImg, fontBold, fontRegular } = params;
  const contentW = pageW - marginX * 2;
  const bodyTopLimit = pageH - headerH - 9;
  const bodyBottomLimit = footerH + 8;
  const availableBodyH = bodyTopLimit - bodyBottomLimit;
  const bp = data.blueprint;

  drawSharedHeaderAndFooter({
    page,
    pageW,
    pageH,
    marginX,
    headerH,
    footerH,
    pageNumber: 2,
    badgeText: 'PERSONAL IMPROVEMENT BLUEPRINT',
    sublineText: `${data.subject} | Directive: ${data.directiveWord} | ID: ${data.evaluationId}`,
    owlImg,
    fontBold,
    fontRegular,
  });

  const measurePage2 = (p: Page2Preset) => {
    const colW = (contentW - 8) / 2;

    // A. What You Should Have Included
    const aItems = [
      {
        label: 'Essential Concepts:',
        text: bp.whatShouldHaveBeenIncluded.essentialConcepts.join('; '),
      },
      {
        label: 'Relevant Dimensions & Facts:',
        text: bp.whatShouldHaveBeenIncluded.factsAndDimensions.join('; '),
      },
      {
        label: 'Key References & Examples:',
        text: bp.whatShouldHaveBeenIncluded.authoritiesAndExamples.join('; '),
      },
      {
        label: 'High-Value UPSC Keywords:',
        text: bp.whatShouldHaveBeenIncluded.upscKeywords.join('  |  '),
      },
      {
        label: 'Visuals / Diagrams:',
        text: bp.whatShouldHaveBeenIncluded.visualAidSuggestion,
      },
    ].filter((x) => x.text.trim().length > 0);

    const aWrapped = aItems.map((it) => {
      const fullLines = wrapTextByWidth(`${it.label} ${truncateClean(it.text, 280)}`, fontRegular, p.bodyFont - 0.15, contentW - p.pad * 2 - 12);
      return { label: it.label, lines: fullLines.slice(0, 3) };
    });
    const aLinesTotal = aWrapped.reduce((s, w) => s + w.lines.length, 0);
    const secAH = 20 + aLinesTotal * (p.lineH - 0.4) + p.pad * 1.4;

    // B. How To Write This Answer For Higher Marks
    const bRows = [
      {
        tag: '1. INTRO',
        text: `${bp.howToWriteForHigherMarks.introductionApproach} Example: "${bp.howToWriteForHigherMarks.introductionExample}"`,
      },
      {
        tag: '2. BODY',
        text: `Subheadings: ${bp.howToWriteForHigherMarks.bodySubheadings.join(' -> ')}. Sequence & Examples: ${bp.howToWriteForHigherMarks.bodySequenceAndExamples}`,
      },
      {
        tag: '3. CONCLUSION',
        text: bp.howToWriteForHigherMarks.conclusionApproach,
      },
    ];
    const bRightW = contentW - p.pad * 2 - 74;
    const bWrapped = bRows.map((r) => ({
      tag: r.tag,
      lines: wrapTextByWidth(truncateClean(r.text, 265), fontRegular, p.bodyFont - 0.15, bRightW).slice(0, 3),
    }));
    const bRowHeights = bWrapped.map((r) => Math.max(15, r.lines.length * (p.lineH - 0.4) + 5));
    const secBH = 21 + bRowHeights.reduce((s, h) => s + h, 0) + p.pad * 1.4;

    // C. Suggested Points To Include (8-10 items in 2-column checklist grid)
    const pts = bp.suggestedPointsToInclude.slice(0, 10);
    const half = Math.ceil(pts.length / 2);
    const leftPts = pts.slice(0, half);
    const rightPts = pts.slice(half);
    const formatPt = (pt: { heading: string; explanation: string; exampleOrFact?: string }) => {
      const ex = pt.exampleOrFact ? ` [Ex: ${pt.exampleOrFact}]` : '';
      return wrapTextByWidth(
        `[ ] ${pt.heading}: ${truncateClean(pt.explanation + ex, p.pointExplainChars)}`,
        fontRegular,
        p.bodyFont - 0.3,
        colW - p.pad * 2
      ).slice(0, 3);
    };
    const leftPtLines = leftPts.map(formatPt);
    const rightPtLines = rightPts.map(formatPt);
    const leftPtH = leftPtLines.reduce((s, arr) => s + arr.length * (p.lineH - 0.65) + 2.2, 0);
    const rightPtH = rightPtLines.reduce((s, arr) => s + arr.length * (p.lineH - 0.65) + 2.2, 0);
    const secCH = 20 + Math.max(leftPtH, rightPtH) + p.pad * 1.3;

    // D & E Side-by-Side Row (Tips + Personalised Next Answer Checklist)
    const dWrapped = bp.answerWritingTips.slice(0, 6).map((t, idx) =>
      wrapTextByWidth(`${idx + 1}. ${truncateClean(t, p.tipMaxChars)}`, fontRegular, p.bodyFont - 0.25, colW - p.pad * 2).slice(0, 3)
    );
    const eWrapped = bp.nextAnswerChecklist.slice(0, 6).map((c) =>
      wrapTextByWidth(`[ ] ${truncateClean(c, p.tipMaxChars)}`, fontRegular, p.bodyFont - 0.25, colW - p.pad * 2).slice(0, 3)
    );
    const dLinesTotal = dWrapped.reduce((s, arr) => s + arr.length, 0);
    const eLinesTotal = eWrapped.reduce((s, arr) => s + arr.length, 0);
    const secDEH = 21 + Math.max(dLinesTotal, eLinesTotal, 3) * (p.lineH - 0.55) + dWrapped.length * 1.6 + p.pad * 1.2;

    // F. Examiner's Final Advice (measure with fontBold matching render!)
    const fLines = wrapTextByWidth(
      truncateClean(bp.examinersFinalAdvice, p.adviceMaxChars),
      fontBold,
      p.bodyFont,
      contentW - p.pad * 2 - 6
    ).slice(0, 4);
    const secFH = 19 + Math.max(1, fLines.length) * p.lineH + p.pad * 1.2;

    const totalNeeded = secAH + secBH + secCH + secDEH + secFH + 4 * p.gap;

    return {
      preset: p,
      colW,
      aWrapped,
      secAH,
      bRightW,
      bWrapped,
      bRowHeights,
      secBH,
      leftPtLines,
      rightPtLines,
      secCH,
      dWrapped,
      eWrapped,
      secDEH,
      fLines,
      secFH,
      totalNeeded,
    };
  };

  let layout = measurePage2(PAGE2_PRESETS[0]);
  for (const preset of PAGE2_PRESETS) {
    const measured = measurePage2(preset);
    layout = measured;
    if (measured.totalNeeded <= availableBodyH) break;
  }

  const p = layout.preset;
  const scaleGap =
    layout.totalNeeded > availableBodyH
      ? Math.max(2.5, p.gap - (layout.totalNeeded - availableBodyH) / 4)
      : p.gap;

  let y = bodyTopLimit;

  // SECTION A — What You Should Have Included
  page.drawRectangle({
    x: marginX,
    y: y - layout.secAH,
    width: contentW,
    height: layout.secAH,
    color: BRAND.white,
    opacity: 0.68,
    borderColor: BRAND.border,
    borderWidth: 0.9,
  });
  page.drawRectangle({
    x: marginX,
    y: y - 16,
    width: contentW,
    height: 16,
    color: BRAND.deepNavy,
  });
  page.drawText('A. WHAT YOU SHOULD HAVE INCLUDED IN THIS ANSWER', {
    x: marginX + p.pad,
    y: y - 11.2,
    size: p.titleFont - 0.35,
    font: fontBold,
    color: BRAND.white,
  });
  let ay = y - 26;
  for (const item of layout.aWrapped) {
    for (let li = 0; li < item.lines.length; li++) {
      const lineStr = item.lines[li];
      if (ay < y - layout.secAH + 4) break;
      if (li === 0 && lineStr.startsWith(item.label)) {
        const rest = lineStr.slice(item.label.length);
        const lw = fontBold.widthOfTextAtSize(item.label, p.bodyFont - 0.15);
        page.drawText(item.label, {
          x: marginX + p.pad,
          y: ay,
          size: p.bodyFont - 0.15,
          font: fontBold,
          color: BRAND.royalBlue,
        });
        page.drawText(rest, {
          x: marginX + p.pad + lw,
          y: ay,
          size: p.bodyFont - 0.15,
          font: fontRegular,
          color: BRAND.ink,
        });
      } else {
        page.drawText(lineStr, {
          x: marginX + p.pad,
          y: ay,
          size: p.bodyFont - 0.15,
          font: fontRegular,
          color: BRAND.ink,
        });
      }
      ay -= p.lineH - 0.4;
    }
  }
  y -= layout.secAH + scaleGap;

  // SECTION B — How To Write This Answer For Higher Marks
  page.drawRectangle({
    x: marginX,
    y: y - layout.secBH,
    width: contentW,
    height: layout.secBH,
    color: BRAND.white,
    opacity: 0.68,
    borderColor: BRAND.border,
    borderWidth: 0.9,
  });
  page.drawRectangle({
    x: marginX,
    y: y - 16,
    width: contentW,
    height: 16,
    color: BRAND.royalBlue,
  });
  page.drawText('B. HOW TO WRITE THIS ANSWER FOR HIGHER MARKS (RECOMMENDED STRUCTURE)', {
    x: marginX + p.pad,
    y: y - 11.2,
    size: p.titleFont - 0.35,
    font: fontBold,
    color: BRAND.white,
  });
  let by = y - 21;
  for (let i = 0; i < layout.bWrapped.length; i++) {
    const row = layout.bWrapped[i];
    const rh = layout.bRowHeights[i];
    page.drawRectangle({
      x: marginX + p.pad,
      y: by - rh + 2,
      width: 66,
      height: rh - 3,
      color: i === 1 ? BRAND.surfaceSoft : BRAND.goldSoft,
      opacity: 0.88,
      borderColor: i === 1 ? BRAND.border : BRAND.gold,
      borderWidth: 0.6,
    });
    page.drawText(row.tag, {
      x: marginX + p.pad + 4,
      y: by - rh / 2 - 1,
      size: p.bodyFont - 0.45,
      font: fontBold,
      color: BRAND.deepNavy,
    });
    let rty = by - 7.5;
    for (const ln of row.lines) {
      page.drawText(ln, {
        x: marginX + p.pad + 72,
        y: rty,
        size: p.bodyFont - 0.15,
        font: fontRegular,
        color: BRAND.ink,
      });
      rty -= p.lineH - 0.4;
    }
    by -= rh;
  }
  y -= layout.secBH + scaleGap;

  // SECTION C — Suggested Points To Include (8-10 point checklist in 2 columns)
  page.drawRectangle({
    x: marginX,
    y: y - layout.secCH,
    width: contentW,
    height: layout.secCH,
    color: BRAND.white,
    opacity: 0.68,
    borderColor: BRAND.border,
    borderWidth: 0.9,
  });
  page.drawRectangle({
    x: marginX,
    y: y - 16,
    width: contentW,
    height: 16,
    color: BRAND.deepNavy,
  });
  page.drawText(
    `C. SUGGESTED POINTS TO INCLUDE (${bp.suggestedPointsToInclude.slice(0, 10).length} QUESTION-SPECIFIC CHECKLIST POINTS)`,
    {
      x: marginX + p.pad,
      y: y - 11.2,
      size: p.titleFont - 0.35,
      font: fontBold,
      color: BRAND.white,
    }
  );
  const drawChecklistCol = (ptList: string[][], colStartX: number) => {
    let cy = y - 26;
    for (const lines of ptList) {
      for (let li = 0; li < lines.length; li++) {
        if (cy < y - layout.secCH + 4) break;
        const ln = lines[li];
        if (li === 0 && ln.includes(':')) {
          const splitIdx = ln.indexOf(':') + 1;
          const headPart = ln.slice(0, splitIdx);
          const restPart = ln.slice(splitIdx).trimStart();
          const hw = fontBold.widthOfTextAtSize(`${headPart} `, p.bodyFont - 0.3);
          page.drawText(`${headPart} `, {
            x: colStartX,
            y: cy,
            size: p.bodyFont - 0.3,
            font: fontBold,
            color: BRAND.deepNavy,
          });
          page.drawText(restPart, {
            x: colStartX + hw,
            y: cy,
            size: p.bodyFont - 0.3,
            font: fontRegular,
            color: BRAND.ink,
          });
        } else {
          page.drawText(ln, {
            x: colStartX,
            y: cy,
            size: p.bodyFont - 0.3,
            font: fontRegular,
            color: BRAND.ink,
          });
        }
        cy -= p.lineH - 0.65;
      }
      cy -= 2.2;
    }
  };
  drawChecklistCol(layout.leftPtLines, marginX + p.pad);
  // Subtle middle vertical divider
  page.drawLine({
    start: { x: marginX + contentW / 2, y: y - 18 },
    end: { x: marginX + contentW / 2, y: y - layout.secCH + 4 },
    thickness: 0.6,
    color: BRAND.border,
  });
  drawChecklistCol(layout.rightPtLines, marginX + layout.colW + 8 + p.pad);
  y -= layout.secCH + scaleGap;

  // SECTION D (Left) & E (Right) Side-by-Side
  page.drawRectangle({
    x: marginX,
    y: y - layout.secDEH,
    width: layout.colW,
    height: layout.secDEH,
    color: BRAND.surfaceSoft,
    opacity: 0.72,
    borderColor: BRAND.border,
    borderWidth: 0.9,
  });
  page.drawRectangle({
    x: marginX,
    y: y - 16,
    width: layout.colW,
    height: 16,
    color: BRAND.royalBlue,
  });
  page.drawText('D. ANSWER WRITING TIPS & EXAM TECHNIQUES', {
    x: marginX + p.pad,
    y: y - 11.2,
    size: p.titleFont - 0.5,
    font: fontBold,
    color: BRAND.white,
  });
  let dy = y - 26;
  for (const lines of layout.dWrapped) {
    for (const ln of lines) {
      if (dy < y - layout.secDEH + 4) break;
      page.drawText(ln, {
        x: marginX + p.pad,
        y: dy,
        size: p.bodyFont - 0.25,
        font: fontRegular,
        color: BRAND.ink,
      });
      dy -= p.lineH - 0.55;
    }
    dy -= 1.6;
  }

  const colEX = marginX + layout.colW + 8;
  page.drawRectangle({
    x: colEX,
    y: y - layout.secDEH,
    width: layout.colW,
    height: layout.secDEH,
    color: BRAND.posSoft,
    opacity: 0.72,
    borderColor: BRAND.posGreen,
    borderWidth: 0.9,
  });
  page.drawRectangle({
    x: colEX,
    y: y - 16,
    width: layout.colW,
    height: 16,
    color: BRAND.posGreen,
  });
  page.drawText('E. HOW TO IMPROVE YOUR NEXT ANSWER', {
    x: colEX + p.pad,
    y: y - 11.2,
    size: p.titleFont - 0.5,
    font: fontBold,
    color: BRAND.white,
  });
  let ey = y - 26;
  for (const lines of layout.eWrapped) {
    for (const ln of lines) {
      if (ey < y - layout.secDEH + 4) break;
      page.drawText(ln, {
        x: colEX + p.pad,
        y: ey,
        size: p.bodyFont - 0.25,
        font: fontRegular,
        color: BRAND.ink,
      });
      ey -= p.lineH - 0.55;
    }
    ey -= 1.6;
  }
  y -= layout.secDEH + scaleGap;

  // SECTION F — Examiner's Final Advice
  page.drawRectangle({
    x: marginX,
    y: y - layout.secFH,
    width: contentW,
    height: layout.secFH,
    color: BRAND.goldSoft,
    opacity: 0.76,
    borderColor: BRAND.gold,
    borderWidth: 0.95,
  });
  page.drawRectangle({
    x: marginX,
    y: y - layout.secFH,
    width: 3.5,
    height: layout.secFH,
    color: BRAND.gold,
  });
  page.drawText("F. EXAMINER'S FINAL ADVICE", {
    x: marginX + p.pad + 3,
    y: y - 12,
    size: p.titleFont - 0.25,
    font: fontBold,
    color: BRAND.deepNavy,
  });
  let fy = y - 23;
  for (const ln of layout.fLines) {
    if (fy < bodyBottomLimit + 2) break;
    page.drawText(ln, {
      x: marginX + p.pad + 3,
      y: fy,
      size: p.bodyFont,
      font: fontBold,
      color: BRAND.ink,
    });
    fy -= p.lineH;
  }
}

export async function generateMarkSheetPdf(
  data: MarkSheetData
): Promise<{ pdfBuffer: Buffer; pdfStoragePath: string }> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle('NOTUTORR MAINS ANSWER WRITING EVALUATION REPORT');
  pdfDoc.setAuthor('Notutorr');
  pdfDoc.setSubject(`${data.paper} - ${data.subject}`);

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const logoBytes = loadOwlLogoBytes();
  let owlImg: PDFImage | null = null;
  if (logoBytes) {
    try {
      owlImg = await pdfDoc.embedPng(logoBytes);
    } catch {
      owlImg = null;
    }
  }

  const pageW = 595.28;
  const pageH = 841.89;
  const marginX = 24;
  const headerH = 60;
  const footerH = 44;

  const page1 = pdfDoc.addPage([pageW, pageH]);
  renderPage1({
    page: page1,
    data,
    pageW,
    pageH,
    marginX,
    headerH,
    footerH,
    owlImg,
    fontBold,
    fontRegular,
  });

  const page2 = pdfDoc.addPage([pageW, pageH]);
  renderPage2({
    page: page2,
    data,
    pageW,
    pageH,
    marginX,
    headerH,
    footerH,
    owlImg,
    fontBold,
    fontRegular,
  });

  const pdfBytes = await pdfDoc.save();
  const pdfBuffer = Buffer.from(pdfBytes);
  const pdfStoragePath = saveExaminerFile(`marksheet-v2-${data.evaluationId}.pdf`, pdfBuffer);

  return { pdfBuffer, pdfStoragePath };
}
