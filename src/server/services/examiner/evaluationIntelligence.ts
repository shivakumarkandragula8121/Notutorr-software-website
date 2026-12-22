import { SyllabusMatch } from '../avish/syllabusArchitecture';
import { examinerStore } from './examinerStore';

export type EvaluationEngineType = 'gs' | 'optional' | 'essay';

export interface RubricCriterionDefinition {
  key: string;
  label: string;
  weightPercent: number;
  maxMarks: number;
  applicable?: boolean;
  description: string;
}

export interface DirectiveProfile {
  directiveWord: string;
  analyticalMode:
    | 'Balanced Multi-Angle Discussion'
    | 'Deep Inspection & Causes/Implications'
    | 'Deconstruction into Components & Interrelations'
    | 'Balanced Critique (Merits + Flaws + Alternatives)'
    | 'Merit/Effectiveness Judgment'
    | 'Clear Exposition & Simplification'
    | 'Reasoned Opinion & Critical Stand'
    | 'Evidence-Backed Proof'
    | 'Structured Similarities & Differences'
    | 'Concrete Examples & Cases'
    | 'Holistic Essay Thesis & Synthesis';
  evaluationMandate: string;
}

export interface QuestionCharacteristics {
  requiresCriticalAnalysis: boolean;
  requiresDiagrams: boolean;
  requiresExamples: boolean;
  requiresWayForwardConclusion: boolean;
  isProcessOrMechanism: boolean;
  isEthicsCaseStudy: boolean;
}

export interface QuestionIntelligenceFramework {
  engineType: EvaluationEngineType;
  engineLabel: string;
  paperFamily: string;
  optionalSubjectName?: string;
  policyName: string;
  directive: DirectiveProfile;
  characteristics: QuestionCharacteristics;
  estimatedComponentCount: number;
  wordLimit: number;
  maxMarks: number;
  rubricCriteria: RubricCriterionDefinition[];
  weightAdjustmentNotes: string;
  enginePromptBlock: string;
  knowledgeStandardsBlock: string;
}

const DIRECTIVE_RULES: Array<{ pattern: RegExp; profile: DirectiveProfile }> = [
  {
    pattern: /\bcritically\s+(examine|analyse|analyze|evaluate)\b/i,
    profile: {
      directiveWord: 'Critically Examine / Analyse',
      analyticalMode: 'Balanced Critique (Merits + Flaws + Alternatives)',
      evaluationMandate:
        'Must go beyond description: rigorously probe strengths, structural weaknesses, unintended consequences, counterarguments, and balanced way forward. Penalise purely descriptive praise or one-sided bias.',
    },
  },
  {
    pattern: /\bcompare\s+and\s+contrast\b/i,
    profile: {
      directiveWord: 'Compare and Contrast',
      analyticalMode: 'Structured Similarities & Differences',
      evaluationMandate:
        'Must systematically contrast BOTH similarities and differences across explicit analytical parameters rather than writing two separate isolated essays.',
    },
  },
  {
    pattern: /\bexamine\b/i,
    profile: {
      directiveWord: 'Examine',
      analyticalMode: 'Deep Inspection & Causes/Implications',
      evaluationMandate:
        'Must probe deeply into causes, underlying mechanisms, institutional/conceptual implications, and limitations—do not accept surface-level listing.',
    },
  },
  {
    pattern: /\banaly[sz]e\b/i,
    profile: {
      directiveWord: 'Analyse',
      analyticalMode: 'Deconstruction into Components & Interrelations',
      evaluationMandate:
        'Must break the issue into distinct constituent elements, show causal linkages (how/why each interacts), and weigh impact.',
    },
  },
  {
    pattern: /\bevaluate\b|\bassess\b/i,
    profile: {
      directiveWord: 'Evaluate / Assess',
      analyticalMode: 'Merit/Effectiveness Judgment',
      evaluationMandate:
        'Must deliver an evidence-based judgment on effectiveness, achievements vs gaps, and net value—supported by empirical criteria.',
    },
  },
  {
    pattern: /\belucidate\b|\bexplain\b|\belaborate\b/i,
    profile: {
      directiveWord: 'Elucidate / Explain',
      analyticalMode: 'Clear Exposition & Simplification',
      evaluationMandate:
        'Must unpack complex concepts lucidly, establish logical chain of reasoning, and clarify nuances without circular definitions.',
    },
  },
  {
    pattern: /\bsubstantiate\b/i,
    profile: {
      directiveWord: 'Substantiate',
      analyticalMode: 'Evidence-Backed Proof',
      evaluationMandate:
        'Must prove the central premise using concrete empirical data, constitutional articles, judgments, committees, or case studies. Unsubstantiated claims lose heavy marks.',
    },
  },
  {
    pattern: /\billustrate\b/i,
    profile: {
      directiveWord: 'Illustrate',
      analyticalMode: 'Concrete Examples & Cases',
      evaluationMandate:
        'Must clarify principles primarily through apt historical, contemporary, spatial, or institutional examples and schematic diagrams where helpful.',
    },
  },
  {
    pattern: /\bcomment\b/i,
    profile: {
      directiveWord: 'Comment',
      analyticalMode: 'Reasoned Opinion & Critical Stand',
      evaluationMandate:
        'Must adopt a reasoned, non-extreme stand backed by arguments and counter-considerations rather than passive narration.',
    },
  },
  {
    pattern: /\bdiscuss\b/i,
    profile: {
      directiveWord: 'Discuss',
      analyticalMode: 'Balanced Multi-Angle Discussion',
      evaluationMandate:
        'Must examine multiple dimensions, viewpoints, enablers, and constraints constructively before synthesising a balanced conclusion.',
    },
  },
];

// ============================================================================
// NOTUTORR INTERNAL SECTION-WISE MARKING POLICIES
// ============================================================================

const GS_10_BASE: Array<{ key: string; label: string; marks: number; description: string }> = [
  { key: 'interpretation', label: 'Question interpretation and relevance', marks: 1.0, description: 'Directive interpretation, sub-demands, focus & zero irrelevant filler.' },
  { key: 'introduction', label: 'Introduction', marks: 0.75, description: 'Concise conceptual context, definition where apt, or contemporary anchor establishing framework.' },
  { key: 'knowledge', label: 'Body: Knowledge and conceptual accuracy', marks: 2.0, description: 'Conceptual clarity, constitutional/statutory/scientific/theoretical accuracy.' },
  { key: 'analysis', label: 'Body: Analytical depth and arguments', marks: 2.0, description: 'Cause-effect reasoning, critique, implications, comparisons & counter-perspectives.' },
  { key: 'dimensions', label: 'Body: Dimensions and completeness', marks: 1.0, description: 'Relevant political/economic/social/institutional/environmental dimensions without forcing fillers.' },
  { key: 'examples', label: 'Examples, facts, data and evidence', marks: 1.0, description: 'Verified reports, SC judgments, Articles, schemes, statistics & case studies.' },
  { key: 'diagrams', label: 'Diagrams, flowcharts, maps and graphical representation', marks: 0.5, description: 'Relevant, accurately labelled explanatory visuals (never penalise if unnecessary).' },
  { key: 'structure', label: 'Structure, transitions and logical flow', marks: 0.75, description: 'Logical headings, paragraph continuity, smooth transitions & zero repetition.' },
  { key: 'conclusion', label: 'Conclusion / way forward', marks: 1.0, description: 'Direct synthesis or pragmatic way forward matched to question demand.' },
];

const GS_15_BASE: Array<{ key: string; label: string; marks: number; description: string }> = [
  { key: 'interpretation', label: 'Question interpretation and relevance', marks: 1.5, description: 'Directive interpretation, all sub-demands covered & focused discussion.' },
  { key: 'introduction', label: 'Introduction', marks: 1.0, description: 'Crisp contextual or conceptual framing without demanding rigid definitions.' },
  { key: 'knowledge', label: 'Body: Knowledge and conceptual accuracy', marks: 3.0, description: 'Depth of accurate subject knowledge, terminology, articles & committees.' },
  { key: 'analysis', label: 'Body: Analytical depth and arguments', marks: 3.0, description: 'Cause-and-effect depth, critical appraisal, pre-conclusion synthesis within body.' },
  { key: 'dimensions', label: 'Body: Dimensions and completeness', marks: 1.5, description: 'Balanced coverage of relevant dimensions without forced padding.' },
  { key: 'examples', label: 'Examples, facts, data and evidence', marks: 1.5, description: 'Concrete judgments, committee reports, empirical data & initiatives.' },
  { key: 'diagrams', label: 'Diagrams, flowcharts, maps and graphical representation', marks: 0.75, description: 'Clear explanatory diagrams/maps integrated with text (reallocated if unnecessary).' },
  { key: 'structure', label: 'Structure, transitions and logical flow', marks: 1.0, description: 'Coherent sequencing, smooth transitions & presentation economy.' },
  { key: 'conclusion', label: 'Conclusion / way forward', marks: 1.75, description: 'Meaningful balanced synthesis and relevant closing insight.' },
];

const GEOG_OPT_10_BASE: Array<{ key: string; label: string; marks: number; description: string }> = [
  { key: 'interpretation', label: 'Question interpretation', marks: 0.5, description: 'Geographical demand, spatial context & directive adherence.' },
  { key: 'introduction', label: 'Introduction and conceptual framework', marks: 1.0, description: 'Precise geographical framing & core paradigm/scope.' },
  { key: 'theory', label: 'Theoretical understanding', marks: 2.0, description: 'Mastery of geographical models, laws, thinkers & processes.' },
  { key: 'technical', label: 'Technical accuracy and terminology', marks: 1.5, description: 'Exact discipline terminology, physical/human mechanisms & scholar citations.' },
  { key: 'analysis', label: 'Analysis and critical evaluation', marks: 2.0, description: 'Critical appraisal of theories, assumptions, spatial deviations & contemporary relevance.' },
  { key: 'examples', label: 'Examples and case studies', marks: 1.0, description: 'Authentic Indian and global regional applications & empirical studies.' },
  { key: 'diagrams', label: 'Diagrams, maps and models', marks: 1.0, description: 'Scientifically accurate, neatly labelled spatial diagrams/maps with explanatory value.' },
  { key: 'structure', label: 'Structure and conclusion', marks: 1.0, description: 'Logical geographical progression and coherent theoretical/applied synthesis.' },
];

// Normalized cleanly from Section 6B 15-mark base so component maxMarks add up strictly to 15.00
const GEOG_OPT_15_BASE: Array<{ key: string; label: string; marks: number; description: string }> = [
  { key: 'interpretation', label: 'Question interpretation', marks: 1.0, description: 'Precise decoding of geographical scope and directive.' },
  { key: 'introduction', label: 'Introduction and conceptual framework', marks: 1.0, description: 'Crisp disciplinary positioning and conceptual setup.' },
  { key: 'theory', label: 'Theoretical understanding', marks: 3.0, description: 'Deep understanding of geographical thinkers, laws, models & systems.' },
  { key: 'technical', label: 'Technical accuracy and terminology', marks: 2.5, description: 'Scientific precision, accurate spatial processes & specialist terminology.' },
  { key: 'analysis', label: 'Analysis and critical evaluation', marks: 3.0, description: 'Critical examination of theoretical assumptions, exceptions & India applicability.' },
  { key: 'examples', label: 'Examples and case studies', marks: 1.5, description: 'Targeted Indian/global regional case studies and quantitative evidence.' },
  { key: 'diagrams', label: 'Diagrams, maps and models', marks: 1.5, description: 'Technically sound maps, cross-sections & spatial diagrams integrated in prose.' },
  { key: 'structure', label: 'Structure and conclusion', marks: 1.5, description: 'Coherent academic layout and reasoned geographical conclusion.' },
];

// Extensible rubric for non-Geography Optional subjects (never applies Geography criteria)
const EXTENSIBLE_OPTIONAL_BASE: Array<{ key: string; label: string; marks: number; description: string }> = [
  { key: 'interpretation', label: 'Question interpretation', marks: 0.75, description: 'Accurate reading of specialist subject demand and directive.' },
  { key: 'introduction', label: 'Introduction and conceptual framework', marks: 1.25, description: 'Subject-appropriate theoretical opening and scope.' },
  { key: 'theory', label: 'Theoretical understanding and thinkers', marks: 3.25, description: 'Discipline thinkers, schools of thought, core models & theoretical depth.' },
  { key: 'technical', label: 'Technical accuracy and discipline terminology', marks: 2.5, description: 'Exact subject vocabulary, primary concepts & scholarly accuracy.' },
  { key: 'analysis', label: 'Analysis and critical evaluation', marks: 3.25, description: 'Debates, critiques, inter-linkages & balanced methodological appraisal.' },
  { key: 'examples', label: 'Empirical examples and case studies', marks: 2.25, description: 'Authentic subject-relevant cases, studies & historical/contemporary applications.' },
  { key: 'structure', label: 'Structure, clarity and conclusion', marks: 1.75, description: 'Academic organization, clear argumentation & cohesive conclusion.' },
];

// Normalized Essay policy summing strictly to 250.00 (scaled smoothly if 125-mark single essay mode)
const ESSAY_250_BASE: Array<{ key: string; label: string; marks: number; description: string }> = [
  { key: 'interpretation', label: 'Topic interpretation and relevance', marks: 25, description: 'Nuanced interpretation of explicit and implicit prompt meaning without topic drift.' },
  { key: 'introduction', label: 'Introduction and thesis development', marks: 25, description: 'Engaging opening that sets up a unifying central thesis across the composition.' },
  { key: 'analysis', label: 'Depth of arguments and analysis', marks: 55, description: 'Philosophical & analytical depth, counterarguments, paradoxes & sustained reasoning.' },
  { key: 'dimensions', label: 'Multidimensional coverage', marks: 40, description: 'Organic breadth across social, political, economic, ethical, historical & global lenses.' },
  { key: 'examples', label: 'Examples, illustrations and evidence', marks: 25, description: 'Authentic historical/contemporary anecdotes, thinkers & empirical illustrations.' },
  { key: 'flow', label: 'Logical flow and paragraph transitions', marks: 30, description: 'Connected composition with seamless paragraph continuity (not disconnected GS lists).' },
  { key: 'language', label: 'Language, clarity and expression', marks: 25, description: 'Precision, readability, intellectual restraint & balanced academic prose.' },
  { key: 'conclusion', label: 'Conclusion and synthesis', marks: 25, description: 'Resonant synthesis reinforcing the central thesis and balanced closing thought.' },
];

function scaleAndNormalizeBase(
  base: Array<{ key: string; label: string; marks: number; description: string }>,
  targetMaxMarks: number
): RubricCriterionDefinition[] {
  const baseSum = base.reduce((acc, item) => acc + item.marks, 0) || targetMaxMarks;
  const rows = base.map((item) => {
    const rawMarks = (item.marks / baseSum) * targetMaxMarks;
    const roundedMarks = Math.round(rawMarks * 4) / 4; // clean 0.25 increments where natural
    return {
      key: item.key,
      label: item.label,
      weightPercent: Number(((rawMarks / targetMaxMarks) * 100).toFixed(2)),
      maxMarks: Number(roundedMarks.toFixed(2)),
      applicable: true,
      description: item.description,
    };
  });

  // Reconcile rounding residue onto the largest body criterion so sum(maxMarks) === targetMaxMarks strictly
  const sum = Number(rows.reduce((acc, r) => acc + r.maxMarks, 0).toFixed(2));
  const diff = Number((targetMaxMarks - sum).toFixed(2));
  if (Math.abs(diff) >= 0.01 && rows.length > 0) {
    let maxIdx = 0;
    for (let i = 1; i < rows.length; i++) {
      if (rows[i].maxMarks > rows[maxIdx].maxMarks) maxIdx = i;
    }
    rows[maxIdx].maxMarks = Number(Math.max(0.25, rows[maxIdx].maxMarks + diff).toFixed(2));
  }
  rows.forEach((r) => {
    r.weightPercent = targetMaxMarks > 0 ? Number(((r.maxMarks / targetMaxMarks) * 100).toFixed(2)) : 0;
  });
  return rows;
}

export function resolveEvaluationEngine(params: {
  paperName?: string;
  question: string;
  maxMarks: number;
  wordLimit?: number;
  syllabus: SyllabusMatch;
}): {
  engineType: EvaluationEngineType;
  paperFamily: string;
  optionalSubjectName?: string;
} {
  const pLower = String(params.paperName || '').toLowerCase();
  const qLower = String(params.question || '').toLowerCase();
  const combined = `${pLower} ${qLower}`;

  if (
    pLower.includes('essay') ||
    (pLower.includes('paper 1') && pLower.includes('essay')) ||
    params.syllabus.paper === 'Essay' ||
    Number(params.maxMarks) >= 100 ||
    Number(params.wordLimit || 0) >= 600
  ) {
    return { engineType: 'essay', paperFamily: 'Essay Paper' };
  }

  if (
    pLower.includes('optional') ||
    (pLower.includes('geography') && !pLower.includes('gs') && !pLower.includes('general studies')) ||
    params.syllabus.paper === 'Geography Optional' ||
    /\b(christaller|von thunen|losch|mackinder|spykman|heartland|rimland|davis|penck|central place theory|quantitative revolution|welfare geography|behaviouralism in geography)\b/i.test(
      combined
    )
  ) {
    const isGeog =
      combined.includes('geography') || params.syllabus.paper === 'Geography Optional';
    return {
      engineType: 'optional',
      paperFamily: isGeog ? 'Geography Optional' : params.paperName || 'Optional Subject',
      optionalSubjectName: isGeog
        ? 'Geography Optional'
        : (params.paperName || 'Optional Subject').trim(),
    };
  }

  let paperFamily = 'General Studies';
  if (
    /\bgs[\s-]*iv\b|\bethics\b|\bgeneral studies[\s-]*(4|iv)\b|\bcase study\b/i.test(combined) ||
    params.syllabus.paper === 'GS-IV'
  ) {
    paperFamily = 'GS-IV (Ethics, Integrity & Aptitude)';
  } else if (
    /\bgs[\s-]*iii\b|\bgeneral studies[\s-]*(3|iii)\b/i.test(combined) ||
    params.syllabus.paper === 'GS-III'
  ) {
    paperFamily = 'GS-III (Economy, Agri, S&T, Env & Security)';
  } else if (
    /\bgs[\s-]*ii\b|\bgeneral studies[\s-]*(2|ii)\b/i.test(combined) ||
    params.syllabus.paper === 'GS-II'
  ) {
    paperFamily = 'GS-II (Polity, Constitution, Governance & IR)';
  } else if (
    /\bgs[\s-]*i\b|\bgeneral studies[\s-]*(1|i)\b/i.test(combined) ||
    params.syllabus.paper === 'GS-I'
  ) {
    paperFamily = 'GS-I (History, Culture, Society & Geography)';
  } else if (params.syllabus.paper && params.syllabus.paper !== 'General Studies') {
    paperFamily = params.syllabus.paper;
  }

  return { engineType: 'gs', paperFamily };
}

function detectDirective(question: string, engineType: EvaluationEngineType): DirectiveProfile {
  if (engineType === 'essay') {
    return {
      directiveWord: 'Essay Composition',
      analyticalMode: 'Holistic Essay Thesis & Synthesis',
      evaluationMandate:
        'Evaluate as ONE cohesive intellectual essay built around a central thesis, multi-dimensional depth, paragraph transitions, counterarguments, and closing synthesis—never isolated GS mini-notes.',
    };
  }
  for (const rule of DIRECTIVE_RULES) {
    if (rule.pattern.test(question)) {
      return rule.profile;
    }
  }
  return {
    directiveWord: 'Examine / Discuss',
    analyticalMode: 'Deep Inspection & Causes/Implications',
    evaluationMandate:
      'Examine all core conceptual demands thoroughly, substantiate claims with evidence, and balance analytical depth with structured synthesis.',
  };
}

function analyzeQuestionCharacteristics(params: {
  question: string;
  paperFamily: string;
  engineType: EvaluationEngineType;
  directive: DirectiveProfile;
}): QuestionCharacteristics {
  const q = String(params.question || '').toLowerCase();
  const pf = String(params.paperFamily || '').toLowerCase();
  const isCritical = /critically|evaluate|assess|comment|debate|pros and cons/i.test(q);
  const isProcess = /monsoon|mechanism|cyclone|plate tectonic|geomorph|climatolog|oceanograph|process|cycle|formation|drainage|landform|jet stream|itcz|workflow|circuit/i.test(
    `${q} ${pf}`
  );
  const isEthicsCase =
    params.engineType === 'gs' &&
    (pf.includes('gs-iv') || /\b(case study|dilemma|stakeholder|you are posted|as district magistrate|ias officer)\b/i.test(q));
  const diagramCue =
    params.engineType === 'optional' && pf.includes('geography')
      ? !/\b(purely methodological|philosophical debate only)\b/i.test(q)
      : /\b(diagram|map|flowchart|draw|illustrate spatially|monsoon|tectonic|river|drainage|himalaya|supply chain|cycle|structure|architecture|economy)\b/i.test(
          q
        );
  const requiresWayForward =
    params.engineType === 'gs' &&
    !/\b(1857|revolt|ancient|medieval|sangam|mughal|ashoka|chola|harappa|world war|industrial revolution)\b/i.test(
      q
    );

  return {
    requiresCriticalAnalysis: isCritical || params.engineType !== 'gs',
    requiresDiagrams: diagramCue && !isEthicsCase && params.engineType !== 'essay',
    requiresExamples: true,
    requiresWayForwardConclusion: requiresWayForward,
    isProcessOrMechanism: isProcess,
    isEthicsCaseStudy: isEthicsCase,
  };
}

function applyQuestionSpecificWeightAdjustment(params: {
  baseRows: RubricCriterionDefinition[];
  engineType: EvaluationEngineType;
  characteristics: QuestionCharacteristics;
  maxMarks: number;
}): { adjusted: RubricCriterionDefinition[]; adjustmentNotes: string } {
  const rows = params.baseRows.map((r) => ({ ...r }));
  const notes: string[] = [];

  if (params.engineType === 'essay') {
    return {
      adjusted: rows,
      adjustmentNotes: 'Applied holistic Essay 8-component composition rubric calibrated to narrative & thesis unity.',
    };
  }

  const findRow = (key: string) => rows.find((r) => r.key === key);

  // Rule 1: If diagrams are NOT necessary for this question, reallocate diagram marks cleanly into Analysis & Knowledge
  const diagRow = findRow('diagrams');
  if (diagRow && !params.characteristics.requiresDiagrams) {
    const freed = diagRow.maxMarks;
    diagRow.maxMarks = 0;
    diagRow.applicable = false;
    diagRow.description = 'Not required for this question; absence not penalised and allocation shifted to Analysis/Knowledge.';
    const analysisRow = findRow('analysis') || findRow('theory');
    const knowledgeRow = findRow('knowledge') || findRow('technical') || findRow('examples');
    if (analysisRow && knowledgeRow) {
      const half = Number((freed / 2).toFixed(2));
      const rest = Number((freed - half).toFixed(2));
      analysisRow.maxMarks = Number((analysisRow.maxMarks + half).toFixed(2));
      knowledgeRow.maxMarks = Number((knowledgeRow.maxMarks + rest).toFixed(2));
    } else if (analysisRow) {
      analysisRow.maxMarks = Number((analysisRow.maxMarks + freed).toFixed(2));
    }
    notes.push(`Reallocated ${freed.toFixed(2)} diagram marks to Analytical/Conceptual depth (diagram unnecessary for this prompt).`);
  }

  // Rule 2: Geographical / scientific process boosts conceptual/technical precision & diagrams
  if (params.characteristics.isProcessOrMechanism) {
    const knowledgeRow = findRow('knowledge') || findRow('theory');
    const structRow = findRow('structure');
    if (knowledgeRow && structRow && structRow.maxMarks >= 0.5) {
      const shift = Math.min(0.25, Number((structRow.maxMarks * 0.25).toFixed(2)));
      if (shift > 0) {
        structRow.maxMarks = Number((structRow.maxMarks - shift).toFixed(2));
        knowledgeRow.maxMarks = Number((knowledgeRow.maxMarks + shift).toFixed(2));
        notes.push(`Boosted conceptual/theoretical accuracy (+${shift.toFixed(2)}) for mechanism/process question.`);
      }
    }
  }

  // Rule 3: Critical examination directive boosts Analytical Depth
  if (params.characteristics.requiresCriticalAnalysis) {
    const analysisRow = findRow('analysis');
    const introRow = findRow('introduction');
    if (analysisRow && introRow && introRow.maxMarks >= 0.75) {
      const shift = params.maxMarks >= 15 ? 0.25 : 0.25;
      introRow.maxMarks = Number((introRow.maxMarks - shift).toFixed(2));
      analysisRow.maxMarks = Number((analysisRow.maxMarks + shift).toFixed(2));
      notes.push(`Emphasised critical/analytical evaluation (+${shift.toFixed(2)}) per directive requirement.`);
    }
  }

  // Rule 4: Ethics Case Study focus
  if (params.characteristics.isEthicsCaseStudy) {
    const interp = findRow('interpretation');
    const analysis = findRow('analysis');
    const conc = findRow('conclusion');
    if (interp) interp.description = 'Stakeholder identification & ethical dilemma framing.';
    if (analysis) analysis.description = 'Evaluation of alternative courses of action, ethical principles & consequences.';
    if (conc) conc.description = 'Defensible administrative decision & actionable probity justification.';
    notes.push('Adapted GS-IV Ethics Case Study assessment emphasis (stakeholders, dilemmas, alternatives & final decision).');
  }

  // Re-normalize percentages & ensure exact total invariant
  const exactSum = Number(rows.reduce((s, r) => s + r.maxMarks, 0).toFixed(2));
  const diff = Number((params.maxMarks - exactSum).toFixed(2));
  if (Math.abs(diff) >= 0.01) {
    const target = rows.find((r) => r.applicable !== false && r.maxMarks > 0) || rows[0];
    target.maxMarks = Number(Math.max(0, target.maxMarks + diff).toFixed(2));
  }
  rows.forEach((r) => {
    r.weightPercent = params.maxMarks > 0 ? Number(((r.maxMarks / params.maxMarks) * 100).toFixed(2)) : 0;
  });

  return {
    adjusted: rows,
    adjustmentNotes:
      notes.length > 0 ? notes.join(' ') : 'Default Notutorr section-wise distribution matched question demands cleanly.',
  };
}

function countQuestionComponents(question: string): number {
  const clean = String(question || '').trim();
  if (!clean) return 1;
  const parts = clean
    .split(/\?(?=\s+[A-Z])|;\s+|\band\s+(?=(discuss|examine|analyse|analyze|evaluate|explain|suggest|highlight|mention|state|comment|what|how|why))/i)
    .filter((s) => s && s.trim().length > 6);
  return Math.max(1, Math.min(4, parts.length));
}

export function buildQuestionIntelligenceFramework(params: {
  question: string;
  paperName?: string;
  maxMarks: number;
  wordLimit: number;
  syllabus: SyllabusMatch;
  customCriteria?: Array<{ key: string; label: string; weightPercent: number; description?: string }>;
}): QuestionIntelligenceFramework {
  const { engineType, paperFamily, optionalSubjectName } = resolveEvaluationEngine({
    paperName: params.paperName,
    question: params.question,
    maxMarks: params.maxMarks,
    wordLimit: params.wordLimit,
    syllabus: params.syllabus,
  });

  const directive = detectDirective(params.question, engineType);
  const estimatedComponentCount = countQuestionComponents(params.question);
  const characteristics = analyzeQuestionCharacteristics({
    question: params.question,
    paperFamily,
    engineType,
    directive,
  });

  const maxMarks = Math.max(5, Number(params.maxMarks || 15));
  let policyName = '';
  let baseRows: RubricCriterionDefinition[];

  const isLegacy5Seed =
    Boolean(params.customCriteria) &&
    params.customCriteria!.length === 5 &&
    params.customCriteria![0]?.key === 'demand' &&
    params.customCriteria![4]?.key === 'critical_depth';

  if (engineType === 'essay') {
    policyName = `Notutorr Essay Section Policy (${maxMarks} Marks)`;
    baseRows = scaleAndNormalizeBase(ESSAY_250_BASE, maxMarks);
  } else if (engineType === 'optional') {
    const isGeog =
      (optionalSubjectName || '').toLowerCase().includes('geography') ||
      paperFamily.toLowerCase().includes('geography');
    if (isGeog) {
      policyName = `Notutorr Geography Optional Policy (${maxMarks} Marks)`;
      baseRows = scaleAndNormalizeBase(maxMarks <= 10 ? GEOG_OPT_10_BASE : GEOG_OPT_15_BASE, maxMarks);
    } else {
      policyName = `Notutorr ${optionalSubjectName || 'Optional Subject'} Policy (${maxMarks} Marks)`;
      baseRows = scaleAndNormalizeBase(EXTENSIBLE_OPTIONAL_BASE, maxMarks);
    }
  } else if (params.customCriteria && params.customCriteria.length > 0 && !isLegacy5Seed) {
    policyName = `Notutorr Custom GS CMS Policy (${maxMarks} Marks)`;
    baseRows = params.customCriteria.map((c) => ({
      key: c.key,
      label: c.label,
      weightPercent: Number(c.weightPercent || 0),
      maxMarks: Number(((Number(c.weightPercent || 0) / 100) * maxMarks).toFixed(2)),
      applicable: true,
      description: c.description || '',
    }));
  } else {
    policyName =
      maxMarks <= 10
        ? 'Notutorr GS 10-Mark / 150-Word Policy'
        : maxMarks <= 15
          ? 'Notutorr GS 15-Mark / 250-Word Policy'
          : `Notutorr GS Scaled Section Policy (${maxMarks} Marks)`;
    baseRows = scaleAndNormalizeBase(maxMarks <= 10 ? GS_10_BASE : GS_15_BASE, maxMarks);
  }

  const { adjusted: rubricCriteria, adjustmentNotes } = applyQuestionSpecificWeightAdjustment({
    baseRows,
    engineType,
    characteristics,
    maxMarks,
  });

  let enginePromptBlock = '';
  if (engineType === 'gs') {
    enginePromptBlock = `ENGINE A — GENERAL STUDIES SECTION-WISE EVALUATOR (${paperFamily}):
Apply Notutorr's internal section-wise policy (${policyName} — NOT an official UPSC marking formula):
- First evaluate the intellectual quality of the COMPLETE answer, then distribute evidence-backed marks across the components without double-counting the same flaw or awarding mechanical bonus points.
- Transitions are assessed under "Structure, transitions and logical flow"; pre-conclusions are assessed as synthesis within "Body: Analytical depth" (zero separate bonus marks).
- Introductions: do not force a rigid textbook definition when context/data works better.
- Conclusions: ${characteristics.requiresWayForwardConclusion ? 'balanced synthesis or pragmatic way forward' : 'meaningful closing synthesis without forcing an artificial policy way-forward paragraph'}.
- Diagrams: ${characteristics.requiresDiagrams ? 'reward scientifically accurate, clearly integrated visuals only' : 'NOT necessary for this prompt (0.00 max allocation; never penalise absence)'}.`;
  } else if (engineType === 'optional') {
    const isGeog = (optionalSubjectName || '').toLowerCase().includes('geography');
    enginePromptBlock = isGeog
      ? `ENGINE B — GEOGRAPHY OPTIONAL EVALUATOR (${policyName}):
Apply Post-Graduate Geography Optional rigour:
- Assess Geographers/Scholars, Models/Theories/Laws (Davis, Penck, King, Christaller, Von Thunen, Weber, Losch, Mackinder, Spykman, Koppen, quantitative/behavioural/radical/welfare thought), physical/human processes, Indian & global case studies, and regional applications.
- DIAGRAMS, MAPS & MODELS RULE: Score strictly for scientific accuracy, spatial precision, neat labelling, and explanatory utility—never for decorative or scientifically flawed sketches. Acknowledge when a purely conceptual theory question needs deeper prose critique rather than forced maps.`
      : `ENGINE B — OPTIONAL SUBJECT EVALUATOR (${optionalSubjectName || 'Optional Subject'}):
Apply specialist ${optionalSubjectName || 'Optional'} criteria ONLY (do NOT apply Geography criteria). Assess thinkers, canonical theories, discipline terminology, critical debates, empirical case studies, and coherent scholarly presentation.`;
  } else {
    enginePromptBlock = `ENGINE C — UPSC ESSAY EVALUATOR (${policyName}):
Evaluate the ENTIRE essay as ONE unified intellectual composition across 8 sections (250-mark scale or scaled session limit):
- Assess Topic Interpretation, Central Thesis Development, Argument Depth & Counterarguments, Multidimensional Breadth (social, political, economic, ethical, historical), Authentic Illustrations, Paragraph Transitions & Logical Flow, Language/Expression Clarity, and Conclusion Synthesis.
- Explicitly detect disconnected GS-style bullet fragments, topic drift, or lack of a unifying central thesis.`;
  }

  const knowledgeStandardsBlock = `AUTHORITATIVE KNOWLEDGE, UNCERTAINTY & DISCIPLINE:
- Verify claims against UPSC official syllabus/PYQs, NCERTs, authoritative textbooks, Constitution of India, SC judgments, 2nd ARC/Parliamentary/Finance Commission reports, Economic Survey, Budget, PIB/RBI/NITI Aayog/IPCC/UN data.
- Distinguish verified factual errors from subjective interpretation and separate observed script mistakes from optional recommendations.
- Never fabricate citations, statistics, or court rulings. Disclose uncertainty whenever handwriting ([uncertain:] / [illegible]) or claim verification is unclear.`;

  return {
    engineType,
    engineLabel:
      engineType === 'essay'
        ? 'Engine C — UPSC Essay Evaluator'
        : engineType === 'optional'
          ? `Engine B — ${optionalSubjectName || 'Optional'} Evaluator`
          : `Engine A — General Studies Evaluator (${paperFamily})`,
    paperFamily,
    optionalSubjectName,
    policyName,
    directive,
    characteristics,
    estimatedComponentCount,
    wordLimit: params.wordLimit,
    maxMarks,
    rubricCriteria,
    weightAdjustmentNotes: adjustmentNotes,
    enginePromptBlock,
    knowledgeStandardsBlock,
  };
}

/**
 * Fetches recurring performance patterns STRICTLY for the same authenticated studentId.
 * Never mixes anonymous guest evaluations ('aspirant-current') or another student's private records.
 */
export async function buildStudentPerformanceContext(
  studentId: string,
  currentEvaluationId?: string
): Promise<string> {
  if (!studentId || studentId === 'aspirant-current' || studentId === 'anonymous') {
    return '';
  }
  try {
    const history = await examinerStore.listHistory(studentId, 12);
    const completed = history.filter(
      (h) =>
        h.evaluation.id !== currentEvaluationId &&
        h.evaluation.status === 'completed' &&
        h.evaluation.studentId === studentId &&
        h.score
    );
    if (completed.length === 0) return '';

    const critStats: Record<string, { sum: number; count: number }> = {};
    const recurringWeaknesses: string[] = [];
    for (const item of completed.slice(0, 5)) {
      const crits = item.score?.criteria || [];
      for (const c of crits) {
        if (c.applicable === false) continue;
        if (!critStats[c.criterion]) critStats[c.criterion] = { sum: 0, count: 0 };
        critStats[c.criterion].sum += Number(c.scoreOutOf10 || 0);
        critStats[c.criterion].count += 1;
      }
      const full = await examinerStore.getFullResult(item.evaluation.id).catch(() => null);
      const rpt: any = full?.report?.reportJson;
      if (rpt?.negatives?.[0]) recurringWeaknesses.push(String(rpt.negatives[0]));
      else if (rpt?.missingDimensions?.[0]) recurringWeaknesses.push(String(rpt.missingDimensions[0]));
    }

    const weakestAvgs = Object.entries(critStats)
      .map(([name, st]) => ({ name, avg: st.sum / Math.max(1, st.count) }))
      .sort((a, b) => a.avg - b.avg)
      .slice(0, 2)
      .map((x) => `${x.name} (avg ${x.avg.toFixed(1)}/10)`);

    const lines = [
      `PERSONAL PERFORMANCE CONTEXT (STRICTLY FROM THIS STUDENT'S ${completed.length} PRIOR SCRIPTS):`,
      weakestAvgs.length > 0 ? `- Recurring weakest sections: ${weakestAvgs.join('; ')}` : '',
      recurringWeaknesses.length > 0
        ? `- Recent recurring patterns observed: ${recurringWeaknesses.slice(0, 3).join(' | ')}`
        : '',
      '- Use this ONLY to tailor Personal Improvement Plan priorities; NEVER penalise current marks based on prior scripts.',
    ].filter(Boolean);

    return lines.join('\n');
  } catch {
    return '';
  }
}
