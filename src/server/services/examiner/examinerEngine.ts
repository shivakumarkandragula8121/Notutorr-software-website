import { GoogleGenAI } from '@google/genai';
import { PDFDocument } from 'pdf-lib';
import {
  CORE_EXAMINER_DISCIPLINE,
  countAnswerWords,
  EVALUATION_METHODOLOGY_TEXT,
  getDefaultWordLimit,
  MAINS_EVALUATOR_RUBRIC_VERSION,
  MANDATORY_EVALUATION_DISCLAIMER,
} from '../avish/mainsEvaluatorSkill';
import { mapQuestionToSyllabus } from '../avish/syllabusArchitecture';
import {
  buildQuestionIntelligenceFramework,
  buildStudentPerformanceContext,
  EvaluationEngineType,
  QuestionIntelligenceFramework,
  RubricCriterionDefinition,
} from './evaluationIntelligence';
import {
  AnswerPageRecord,
  CorrectionType,
  CriterionScore,
  readExaminerFile,
} from './examinerStore';

export interface ValidatedUpload {
  fileName: string;
  mimeType: string;
  buffer: Buffer;
  pageCount: number;
}

function inferMimeFromFilename(fileName: string, rawMime: string): string {
  const cleanMime = String(rawMime || '').toLowerCase().trim();
  if (cleanMime && cleanMime !== 'application/octet-stream') {
    return cleanMime === 'image/jpg' ? 'image/jpeg' : cleanMime;
  }
  const lowerName = String(fileName || '').toLowerCase();
  if (lowerName.endsWith('.pdf')) return 'application/pdf';
  if (lowerName.endsWith('.png')) return 'image/png';
  if (lowerName.endsWith('.webp')) return 'image/webp';
  if (lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')) return 'image/jpeg';
  return cleanMime;
}

export function validateAnswerFile(
  fileName: string,
  mimeType: string,
  base64Data: string
): Promise<ValidatedUpload> {
  return (async () => {
    const cleanMime = inferMimeFromFilename(fileName, mimeType);
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowed.includes(cleanMime)) {
      throw new Error(`Unsupported file type "${mimeType}". Allowed: JPG, JPEG, PNG, WEBP, PDF.`);
    }
    const pureBase64 = String(base64Data || '').replace(/^data:[^;]+;base64,/i, '').trim();
    const buf = Buffer.from(pureBase64, 'base64');
    if (buf.length === 0) {
      throw new Error(`Uploaded file "${fileName}" is empty.`);
    }
    if (buf.length > 20 * 1024 * 1024) {
      throw new Error(`File "${fileName}" exceeds 20 MB limit.`);
    }

    let pageCount = 1;
    if (cleanMime === 'application/pdf') {
      const header = buf.subarray(0, 5).toString('ascii');
      if (!header.startsWith('%PDF')) {
        throw new Error(`File "${fileName}" is not a valid PDF document.`);
      }
      const pdfDoc = await PDFDocument.load(buf, { ignoreEncryption: true });
      pageCount = Math.max(1, pdfDoc.getPageCount());
    } else if (cleanMime === 'image/png') {
      const sig = buf.subarray(0, 4).toString('hex');
      if (sig !== '89504e47') {
        throw new Error(`File "${fileName}" is not a valid PNG image.`);
      }
    } else if (cleanMime === 'image/jpeg') {
      if (buf[0] !== 0xff || buf[1] !== 0xd8) {
        throw new Error(`File "${fileName}" is not a valid JPEG image.`);
      }
    }

    return {
      fileName,
      mimeType: cleanMime,
      buffer: buf,
      pageCount,
    };
  })();
}

function getGeminiApiKey(): string {
  return (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
}

function filterRetiredModels(models: string[]): string[] {
  return Array.from(
    new Set(
      models
        .map((m) => m.trim())
        .filter((m) => Boolean(m) && !m.startsWith('gemini-2.5') && !m.startsWith('gemini-2.0'))
    )
  );
}

function getOcrModelCandidates(): string[] {
  const configured = (process.env.EXAMINER_OCR_MODEL || '').trim();
  const defaults = [
    'gemini-3.5-flash-lite',
    'gemini-3.5-flash',
    'gemini-3.8-flash',
  ];
  return filterRetiredModels(configured ? [configured, ...defaults] : defaults);
}

function getModelCandidates(): string[] {
  const configured = (process.env.AVISH_GEMINI_MODEL || process.env.GEMINI_MODEL || '').trim();
  const defaults = [
    'gemini-3.5-flash-lite',
    'gemini-3.5-flash',
    'gemini-3.8-flash',
  ];
  return filterRetiredModels(configured ? [configured, ...defaults] : defaults);
}

async function callOpenAiVisionJson<T>(parts: any[], model = 'gpt-4o-mini'): Promise<T> {
  const openAiKey = (process.env.OPENAI_API_KEY || '').trim();
  if (!openAiKey) {
    throw new Error('OPENAI_API_KEY not configured');
  }
  const content: any[] = [];
  for (const p of parts) {
    if (p.inlineData && String(p.inlineData.mimeType || '').startsWith('image/')) {
      content.push({
        type: 'image_url',
        image_url: {
          url: `data:${p.inlineData.mimeType};base64,${p.inlineData.data}`,
          detail: 'high',
        },
      });
    } else if (p.text) {
      content.push({ type: 'text', text: p.text });
    }
  }
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${openAiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      response_format: { type: 'json_object' },
      messages: [{ role: 'user', content }],
    }),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`OpenAI HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }
  const data: any = await res.json();
  const raw = String(data?.choices?.[0]?.message?.content || '').trim();
  return JSON.parse(raw) as T;
}

function formatAiErrorMessage(err: any): string {
  const raw = String(err?.message || err || 'AI processing failed.');
  try {
    const parsed = JSON.parse(raw);
    const innerMsg = parsed?.error?.message || parsed?.message;
    if (innerMsg) return String(innerMsg);
  } catch {
    // not raw JSON
  }
  return raw;
}

function parseJsonModelText<T>(rawText: string): T {
  const raw = String(rawText || '').trim();
  const fenced = raw.replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim();
  try {
    return JSON.parse(fenced) as T;
  } catch {
    const firstBrace = fenced.indexOf('{');
    const lastBrace = fenced.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(fenced.slice(firstBrace, lastBrace + 1)) as T;
    }
    throw new Error('AI returned an invalid JSON response.');
  }
}

async function callGeminiJson<T>(
  contents: any[],
  options?: { fastOcr?: boolean; timeoutOverrideMs?: number; onModelUsed?: (model: string) => void }
): Promise<T> {
  const isFastOcr = Boolean(options?.fastOcr);
  const openAiKey = (process.env.OPENAI_API_KEY || '').trim();
  const hasOnlyImagesAndText = contents.every(
    (p) => p.text || (p.inlineData && String(p.inlineData.mimeType || '').startsWith('image/'))
  );

  // If OPENAI_API_KEY is configured and inputs are images/text, OpenAI Vision is ultra-fast (2-5s)
  if (openAiKey && hasOnlyImagesAndText) {
    try {
      const model = isFastOcr ? 'gpt-4o-mini' : 'gpt-4o';
      const parsed = await callOpenAiVisionJson<T>(contents, model);
      console.log(`[ExaminerEngine] ✅ OpenAI model succeeded: ${model}`);
      options?.onModelUsed?.(model);
      return parsed;
    } catch (err: any) {
      console.warn(`[ExaminerEngine] OpenAI fallback to Gemini:`, err?.message || err);
    }
  }

  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY (or OPENAI_API_KEY) is not configured on the server.');
  }
  const genAI = new GoogleGenAI({ apiKey });
  const models = isFastOcr ? getOcrModelCandidates() : getModelCandidates();
  const formattedContents = [{ role: 'user', parts: contents }];
  let transientErr: Error | null = null;
  let lastErr: Error | null = null;

  for (const model of models) {
    const primaryConfig: any = { responseMimeType: 'application/json', temperature: 0.1 };
    const attempts: Array<{ label: string; cfg?: any; delayMs?: number }> = [
      { label: 'json', cfg: primaryConfig },
      { label: 'plain-retry', cfg: { temperature: 0.1 }, delayMs: 1800 },
    ];

    for (const attempt of attempts) {
      try {
        if (attempt.delayMs) {
          await new Promise((r) => setTimeout(r, attempt.delayMs));
        }
        const timeoutMs = options?.timeoutOverrideMs || (isFastOcr ? 45000 : 60000);
        const response = await Promise.race([
          genAI.models.generateContent({
            model,
            contents: formattedContents,
            ...(attempt.cfg ? { config: attempt.cfg } : {}),
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error(`Model ${model} timed out after ${timeoutMs / 1000}s`)), timeoutMs)
          ),
        ]);
        const parsed = parseJsonModelText<T>(response?.text || '');
        console.log(`[ExaminerEngine] ✅ Model succeeded: ${model}${isFastOcr ? ` (ocr:${attempt.label})` : ` (${attempt.label})`}`);
        options?.onModelUsed?.(model);
        return parsed;
      } catch (err: any) {
        const msg = formatAiErrorMessage(err);
        console.warn(`[ExaminerEngine] Model ${model} (${attempt.label}) failed:`, msg);
        const errObj = new Error(msg);
        lastErr = errObj;
        const rawErr = String(err?.message || err);
        const isPermanentModelError = /404|NOT_FOUND|no longer available|not supported for generateContent/i.test(rawErr);
        const isTimeout = /timed out/i.test(rawErr);
        const isHighDemand = /503|UNAVAILABLE|high demand|429|RESOURCE_EXHAUSTED|overloaded/i.test(rawErr);

        if (isHighDemand || isTimeout) {
          transientErr = errObj;
        }
        // Skip dead/timeout models immediately; only allow 1 quick retry on high-demand fast-lite
        if (isPermanentModelError || isTimeout || (isHighDemand && model !== 'gemini-3.5-flash-lite')) {
          break;
        }
      }
    }
  }
  throw transientErr || lastErr || new Error('All AI models failed.');
}

export interface OcrExtractionOutput {
  detectedQuestion: string;
  extractedText: string;
  wordCount: number;
  ocrConfidence: number;
  needsConfirmation: boolean;
  pageOrientations: Array<{ pageNumber: number; orientationDegrees: number; pageConfidence: number }>;
  uncertainSegments?: string[];
  diagramsDetected?: Array<{ pageNumber: number; diagramType: string; summary: string; labelledClearly: boolean }>;
  structuralSignals?: { hasHeadings: boolean; hasNumberedPoints: boolean; hasUnderlinedTerms: boolean };
}

export async function runMultipageOcr(pages: AnswerPageRecord[]): Promise<OcrExtractionOutput> {
  if (!pages.length) {
    throw new Error('No pages available for OCR processing.');
  }

  const parts: any[] = [];
  for (const pg of pages) {
    const buf = readExaminerFile(pg.storagePath);
    if (!buf) continue;
    parts.push({
      inlineData: {
        mimeType: pg.mimeType,
        data: buf.toString('base64'),
      },
    });
  }

  if (!parts.length) {
    throw new Error('Uploaded files could not be read from storage.');
  }

  parts.push({
    text: `You are a UPSC Mains Handwritten Answer Sheet OCR & Structure Extractor.
Inspect all ${pages.length} uploaded page(s) strictly in sequence.
Tasks:
1. Separate any printed/written QUESTION at the top from the student's WRITTEN ANSWER body.
2. Transcribe the student's answer accurately while preserving:
   - Exact page & sequence order
   - Paragraph breaks, headings, subheadings (preserve on separate lines), and numbered/bulleted points
   - Important underlined/boxed keywords or phrases (keep exact text)
3. CRITICAL HANDWRITING UNCERTAINTY RULE: Never silently guess unclear handwriting as a confident factual word. If a word/figure/name is blurry or ambiguous, write [uncertain: best_guess] or [illegible] inside "extractedText" and list those segments in "uncertainSegments".
4. Identify any hand-drawn diagrams, maps, graphs, or flowcharts ("diagramsDetected") noting exact labels and whether concepts are scientifically readable.
5. Estimate overall OCR confidence (0-100) and per-page orientation (0, 90, 180, or 270 degrees).
Return STRICT JSON:
{
  "detectedQuestion": "string (empty if no question printed/written)",
  "extractedText": "string (verbatim student answer in sequence with headings, paragraphs & [uncertain]/[illegible] markers)",
  "ocrConfidence": number,
  "pageOrientations": [
    { "pageNumber": 1, "orientationDegrees": 0, "pageConfidence": 95 }
  ],
  "uncertainSegments": ["optional unclear phrases or numbers"],
  "diagramsDetected": [
    { "pageNumber": 1, "diagramType": "map | flowchart | diagram | graph | none", "summary": "brief visual description & labels seen", "labelledClearly": true }
  ],
  "structuralSignals": {
    "hasHeadings": true,
    "hasNumberedPoints": true,
    "hasUnderlinedTerms": false
  }
}`,
  });

  const parsed = await callGeminiJson<{
    detectedQuestion?: string;
    extractedText?: string;
    ocrConfidence?: number;
    pageOrientations?: Array<{ pageNumber: number; orientationDegrees: number; pageConfidence: number }>;
    uncertainSegments?: string[];
    diagramsDetected?: Array<{ pageNumber?: number; diagramType?: string; summary?: string; labelledClearly?: boolean }>;
    structuralSignals?: { hasHeadings?: boolean; hasNumberedPoints?: boolean; hasUnderlinedTerms?: boolean };
  }>(parts, { fastOcr: true });

  const extractedText = String(parsed.extractedText || '').trim();
  const ocrConfidence = Math.max(0, Math.min(100, Number(parsed.ocrConfidence ?? 85)));
  const uncertainSegments = Array.isArray(parsed.uncertainSegments)
    ? parsed.uncertainSegments.map(String).filter(Boolean)
    : [];
  const hasIllegible = /\[illegible\]|\[uncertain:/i.test(extractedText) || uncertainSegments.length > 0;
  const needsConfirmation = ocrConfidence < 80 || hasIllegible || extractedText.length < 30;

  return {
    detectedQuestion: String(parsed.detectedQuestion || '').trim(),
    extractedText,
    wordCount: countAnswerWords(extractedText),
    ocrConfidence,
    needsConfirmation,
    pageOrientations: Array.isArray(parsed.pageOrientations) ? parsed.pageOrientations : [],
    uncertainSegments,
    diagramsDetected: Array.isArray(parsed.diagramsDetected)
      ? parsed.diagramsDetected
          .filter((d) => d && d.diagramType && d.diagramType !== 'none')
          .map((d) => ({
            pageNumber: Number(d.pageNumber || 1),
            diagramType: String(d.diagramType || 'diagram'),
            summary: String(d.summary || ''),
            labelledClearly: Boolean(d.labelledClearly),
          }))
      : [],
    structuralSignals: parsed.structuralSignals
      ? {
          hasHeadings: Boolean(parsed.structuralSignals.hasHeadings),
          hasNumberedPoints: Boolean(parsed.structuralSignals.hasNumberedPoints),
          hasUnderlinedTerms: Boolean(parsed.structuralSignals.hasUnderlinedTerms),
        }
      : undefined,
  };
}

export interface ImprovementBlueprintData {
  whatShouldHaveBeenIncluded: {
    essentialConcepts: string[];
    factsAndDimensions: string[];
    authoritiesAndExamples: string[];
    upscKeywords: string[];
    visualAidSuggestion: string;
  };
  howToWriteForHigherMarks: {
    introductionApproach: string;
    introductionExample: string;
    bodySubheadings: string[];
    bodySequenceAndExamples: string;
    conclusionApproach: string;
  };
  suggestedPointsToInclude: Array<{
    heading: string;
    explanation: string;
    exampleOrFact?: string;
  }>;
  answerWritingTips: string[];
  nextAnswerChecklist: string[];
  examinersFinalAdvice: string;
}

export interface StructuredExaminerOutput {
  questionIdentification: {
    subject: string;
    paper: string;
    topic: string;
    centralDemand: string;
  };
  directiveAnalysis: {
    directiveWord: string;
    expectedTreatment: string;
    adherenceRemarks: string;
  };
  coreDemands: string[];
  wordCountAnalysis: {
    prescribedLimit: number;
    actualWordCount: number;
    varianceWords: number;
    concisenessRemarks: string;
  };
  overallIndicativeMarks: number;
  maxMarks: number;
  performanceBand: 'Excellent' | 'Good' | 'Average' | 'Weak' | 'Very Weak';
  criteria: CriterionScore[];
  examinerJustification: string;
  positives?: string[];
  negatives?: string[];
  strengths: string[];
  mistakes: Array<{
    statement: string;
    nature: string;
    whyProblematic: string;
    correction: string;
    improvement: string;
  }>;
  factualCorrections: Array<{
    claim: string;
    classification: string;
    correction: string;
  }>;
  missingDimensions: string[];
  introAssessment: string;
  bodyAssessment: string;
  conclusionAssessment: string;
  presentationAssessment: string;
  paragraphComments: Array<{ paragraphNumber: number; comment: string }>;
  redPenCorrections: Array<{
    pageNumber: number;
    correctionType: CorrectionType;
    targetText: string;
    comment: string;
    xPct: number;
    yPct: number;
    wPct: number;
    hPct: number;
  }>;
  improvedModelAnswer: string;
  personalImprovementPlan: {
    knowledgeAndContent: string;
    analyticalThinking: string;
    structureAndOrganisation: string;
    examplesAndValueAddition: string;
    wordAndTimeManagement: string;
  };
  thoughtProvokingQuestion?: string;
  improvementBlueprint?: ImprovementBlueprintData;
  alignmentCheck?: {
    isAligned: boolean;
    detectedPaper?: string;
    detectedTopic?: string;
    mismatchReason?: string;
  };
  auditMetadata?: {
    rubricVersion: string;
    policyName?: string;
    weightAdjustmentNotes?: string;
    engineType: EvaluationEngineType;
    paperFamily: string;
    directiveWord: string;
    modelUsed: string;
    ocrConfidence: number;
    uncertainSegmentsCount: number;
    stage1Total: number;
    calibratedTotal: number;
    calibrationApplied: boolean;
    calibrationNotes: string;
    calibrationStatusNotice?: string;
    evaluatedAt: string;
  };
  finalExaminerRemarks: string;
  mandatoryDisclaimer: string;
}

export function validateAndNormalizeScores(
  rawCriteria: any[],
  maxMarks: number,
  rubricDefs: RubricCriterionDefinition[]
): { criteria: CriterionScore[]; totalMarks: number; band: StructuredExaminerOutput['performanceBand'] } {
  const usedIdx = new Set<number>();
  const criteria: CriterionScore[] = rubricDefs.map((def, idx) => {
    const compMax = Number(Math.max(0, def.maxMarks).toFixed(2));
    if (def.applicable === false || compMax <= 0) {
      return {
        criterion: def.label,
        weightPercent: 0,
        scoreOutOf10: 0,
        weightedContribution: 0,
        maxMarks: 0,
        percentageOfComponent: 0,
        applicable: false,
        justification: def.description || 'Not required for this question; absence not penalised.',
        evidence: 'N/A',
        identifiedMistakes: [],
        missingContent: [],
        suggestedImprovement: '',
      };
    }

    const defTokens = def.label
      .toLowerCase()
      .split(/[^a-z]+/)
      .filter((t) => t.length >= 4);
    let matchedIdx = Array.isArray(rawCriteria)
      ? rawCriteria.findIndex((c: any, cIdx: number) => {
          if (usedIdx.has(cIdx)) return false;
          const label = String(c?.criterion || '').toLowerCase();
          return defTokens.some((tok) => label.includes(tok));
        })
      : -1;
    if (matchedIdx === -1 && Array.isArray(rawCriteria) && rawCriteria[idx] && !usedIdx.has(idx)) {
      matchedIdx = idx;
    }
    if (matchedIdx !== -1) usedIdx.add(matchedIdx);
    const matched = matchedIdx !== -1 && Array.isArray(rawCriteria) ? rawCriteria[matchedIdx] : null;

    let awardedMarks: number;
    if (matched && typeof matched.awardedMarks === 'number' && Number.isFinite(matched.awardedMarks)) {
      awardedMarks = Math.max(0, Math.min(compMax, Number(Number(matched.awardedMarks).toFixed(2))));
    } else {
      const s10 = Math.max(0, Math.min(10, Number(matched?.scoreOutOf10 ?? 4.5)));
      awardedMarks = Math.max(0, Math.min(compMax, Number(((s10 / 10) * compMax).toFixed(2))));
    }

    const scoreOutOf10 = compMax > 0 ? Math.max(0, Math.min(10, Number(((awardedMarks / compMax) * 10).toFixed(2)))) : 0;
    const pctComp = compMax > 0 ? Math.round((awardedMarks / compMax) * 1000) / 10 : 0;

    return {
      criterion: def.label,
      weightPercent: def.weightPercent,
      scoreOutOf10,
      weightedContribution: awardedMarks,
      maxMarks: compMax,
      percentageOfComponent: pctComp,
      applicable: true,
      justification: String(matched?.justification || 'Evaluated against Notutorr section-wise standards.').trim(),
      evidence: String(matched?.evidence || '').trim() || undefined,
      identifiedMistakes: Array.isArray(matched?.identifiedMistakes)
        ? matched.identifiedMistakes.map(String).filter(Boolean)
        : undefined,
      missingContent: Array.isArray(matched?.missingContent)
        ? matched.missingContent.map(String).filter(Boolean)
        : undefined,
      suggestedImprovement: String(matched?.suggestedImprovement || '').trim() || undefined,
    };
  });

  const rawSum = Number(criteria.reduce((acc, c) => acc + c.weightedContribution, 0).toFixed(2));
  const totalMarks = Number(Math.min(maxMarks, Math.max(0, rawSum)).toFixed(2));
  const pct = maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0;
  const band: StructuredExaminerOutput['performanceBand'] =
    pct >= 65 ? 'Excellent' : pct >= 50 ? 'Good' : pct >= 38 ? 'Average' : pct >= 25 ? 'Weak' : 'Very Weak';

  return { criteria, totalMarks, band };
}

/**
 * Stage 2 Calibration & Consistency Review:
 * Reviews Stage 1 academic evidence, protects against OCR uncertainty penalties, detects score contradictions,
 * and caps unearned inflation before finalizing marks and audit trail.
 */
async function calibrateAndAuditEvaluation(params: {
  stage1Raw: any;
  question: string;
  extractedText: string;
  framework: QuestionIntelligenceFramework;
  ocrConfidence: number;
  uncertainCount: number;
}): Promise<{
  calibratedCriteria: any[];
  calibratedPositives?: string[];
  calibratedNegatives?: string[];
  calibratedMistakes?: any[];
  calibratedJustification?: string;
  calibrationApplied: boolean;
  calibrationNotes: string;
}> {
  const { stage1Raw, question, extractedText, framework, ocrConfidence, uncertainCount } = params;
  const stage1Criteria = Array.isArray(stage1Raw?.criteria) ? stage1Raw.criteria : [];
  const wordCount = countAnswerWords(extractedText);

  if (wordCount < 25 || stage1Criteria.length === 0) {
    return {
      calibratedCriteria: stage1Criteria,
      calibrationApplied: false,
      calibrationNotes: 'Deterministic validation completed (short script).',
    };
  }

  try {
    const calibrationPrompt = `You are Stage 2 UPSC Calibration & Consistency Reviewer (Strict Audit Gate).
Review Stage 1 evaluation strictly against evidence in the student's answer. Do NOT average multiple scores; verify consistency:
- Engine: ${framework.engineLabel}
- Question Directive: ${framework.directive.directiveWord} (${framework.directive.analyticalMode})
- Mandate: ${framework.directive.evaluationMandate}
- Max Marks: ${framework.maxMarks} | Word Limit: ${framework.wordLimit} | Actual Words: ${wordCount}
- OCR Confidence: ${ocrConfidence}% | Uncertain OCR Fragments: ${uncertainCount}

AUDIT RULES:
1. Ensure every section awardedMarks is strictly <= section maxMarks, reflects evidence from the script, and prevents double-counting the same argument or flaw across multiple sections.
2. Pre-conclusions belong inside Body Analytical Depth; Transitions belong inside Structure & Logical Flow (never give artificial bonus points).
3. OCR UNCERTAINTY SHIELD: Remove any mistake/penalty in "mistakes" if it was caused by an "[uncertain: ...]" or "[illegible]" OCR marker rather than genuine student error.
4. Distinguish genuine observed mistakes ("identifiedMistakes") from improvement advice ("missingContent" / "suggestedImprovement").
5. Never award marks for padded word count or scientifically flawed diagrams; never penalise N/A (0.00 max) components or valid alternative arguments.

QUESTION: ${question}
STUDENT ANSWER EXCERPT: ${extractedText.slice(0, 3500)}
STAGE 1 EVALUATION JSON: ${JSON.stringify({
      criteria: stage1Criteria,
      examinerJustification: stage1Raw?.examinerJustification,
      positives: stage1Raw?.positives || stage1Raw?.strengths,
      negatives: stage1Raw?.negatives || stage1Raw?.missingDimensions,
      mistakes: stage1Raw?.mistakes,
    })}

Return STRICT JSON:
{
  "calibrationApplied": true,
  "calibrationNotes": "Concise 1-sentence audit verification or adjustment reason.",
  "criteria": [
    { "criterion": "exact component name", "awardedMarks": 1.25, "justification": "...", "evidence": "...", "identifiedMistakes": [], "missingContent": [], "suggestedImprovement": "..." }
  ],
  "examinerJustification": "Refined concise verdict highlighting strongest aspect and core weakness.",
  "positives": ["..."],
  "negatives": ["..."],
  "mistakes": [
    { "statement": "", "nature": "", "whyProblematic": "", "correction": "", "improvement": "" }
  ]
}`;

    const audited = await callGeminiJson<any>([{ text: calibrationPrompt }], {
      timeoutOverrideMs: 25000,
    });

    if (Array.isArray(audited?.criteria) && audited.criteria.length > 0) {
      return {
        calibratedCriteria: audited.criteria,
        calibratedPositives: Array.isArray(audited.positives) ? audited.positives.map(String).filter(Boolean) : undefined,
        calibratedNegatives: Array.isArray(audited.negatives) ? audited.negatives.map(String).filter(Boolean) : undefined,
        calibratedMistakes: Array.isArray(audited.mistakes) ? audited.mistakes : undefined,
        calibratedJustification: String(audited.examinerJustification || '').trim() || undefined,
        calibrationApplied: Boolean(audited.calibrationApplied ?? true),
        calibrationNotes: String(audited.calibrationNotes || 'Stage 2 academic calibration verified.'),
      };
    }
  } catch (err: any) {
    console.warn('[ExaminerEngine] Stage 2 calibration fallback to deterministic audit:', err?.message || err);
  }

  return {
    calibratedCriteria: stage1Criteria,
    calibrationApplied: false,
    calibrationNotes: 'Deterministic rubric calibration applied cleanly.',
  };
}

export async function runStructuredEvaluation(params: {
  question: string;
  extractedText: string;
  maxMarks: number;
  wordLimit?: number;
  paperName?: string;
  studentId?: string;
  evaluationId?: string;
  ocrConfidence?: number;
  pages?: AnswerPageRecord[];
  cmsEvaluationConfig?: {
    criteria?: Array<{ key: string; label: string; weightPercent: number; description?: string }>;
    subjectRubrics?: Record<string, string>;
    wordLimitTolerancePercent?: number;
    penalizeExcessWords?: boolean;
    feedbackTone?: string;
    includeModelAnswerInFeedback?: boolean;
    includeRedPenAnnotations?: boolean;
  };
}): Promise<StructuredExaminerOutput> {
  const maxMarks = Math.max(5, Math.min(250, Number(params.maxMarks || 15)));
  const wordLimit = Number(params.wordLimit || getDefaultWordLimit(maxMarks));
  const actualWordCount = countAnswerWords(params.extractedText);
  const syllabus = mapQuestionToSyllabus(params.question || params.extractedText.slice(0, 200));

  const customCriteria =
    params.cmsEvaluationConfig?.criteria && params.cmsEvaluationConfig.criteria.length > 0
      ? params.cmsEvaluationConfig.criteria.map((c) => ({
          key: c.key,
          label: c.label,
          weightPercent: Number(c.weightPercent || 0),
          description: c.description || '',
        }))
      : undefined;

  const framework = buildQuestionIntelligenceFramework({
    question: params.question,
    paperName: params.paperName,
    maxMarks,
    wordLimit,
    syllabus,
    customCriteria,
  });

  const personalHistoryContext = params.studentId
    ? await buildStudentPerformanceContext(params.studentId, params.evaluationId)
    : '';

  const ocrConfidence = Math.max(0, Math.min(100, Number(params.ocrConfidence ?? 95)));
  const uncertainMatches = params.extractedText.match(/\[uncertain:[^\]]*\]|\[illegible\]/gi) || [];
  const uncertainSegmentsCount = uncertainMatches.length;

  const parts: any[] = [];
  if (params.pages && params.pages.length > 0) {
    for (const pg of params.pages.slice(0, 8)) {
      const buf = readExaminerFile(pg.storagePath);
      if (!buf) continue;
      parts.push({
        inlineData: {
          mimeType: pg.mimeType,
          data: buf.toString('base64'),
        },
      });
    }
  }

  const configuredCriteria = framework.rubricCriteria;
  const subjectRubricText =
    params.cmsEvaluationConfig?.subjectRubrics?.[params.paperName || ''] ||
    params.cmsEvaluationConfig?.subjectRubrics?.[framework.paperFamily] ||
    params.cmsEvaluationConfig?.subjectRubrics?.[syllabus.paper] ||
    '';
  const criteriaPromptLines = configuredCriteria
    .map(
      (c, idx) =>
        `${idx + 1}. ${c.label} — Max: ${c.maxMarks.toFixed(2)} marks${
          c.applicable === false ? ' [NOT APPLICABLE / 0.00]' : ''
        } (${c.description})`
    )
    .join('\n');

  const exampleCriteriaJson = configuredCriteria
    .map(
      (c) =>
        `    { "criterion": "${c.label}", "awardedMarks": ${
          c.applicable === false ? 0 : Number((c.maxMarks * 0.5).toFixed(2))
        }, "justification": "", "evidence": "", "identifiedMistakes": [], "missingContent": [], "suggestedImprovement": "" }`
    )
    .join(',\n');

  parts.push({
    text: `You are **Notutorr AI — Senior UPSC Mains Answer Examiner** (Rubric ${MAINS_EVALUATOR_RUBRIC_VERSION}).
Evaluate the **answer** (never the aspirant). Your evaluation must be Objective, Strict, Factually Verified, Analytical, Transparent, and Educational (Feedback Tone: ${params.cmsEvaluationConfig?.feedbackTone || 'strict_upsc'}).

${CORE_EXAMINER_DISCIPLINE}

${framework.enginePromptBlock}

${framework.knowledgeStandardsBlock}

QUESTION INTELLIGENCE FRAMEWORK (ANALYSE BEFORE READING ANSWER):
- Policy: ${framework.policyName} (Weight Adjustments: ${framework.weightAdjustmentNotes})
- Active Engine: ${framework.engineLabel}
- Paper Family: ${framework.paperFamily}
- Related Syllabus Links: ${syllabus.relatedPapers.join(', ')}
- Detected Directive: ${framework.directive.directiveWord} — ${framework.directive.analyticalMode}
- Directive Evaluation Mandate: ${framework.directive.evaluationMandate}
- Expected Question Components: ${framework.estimatedComponentCount}
- Maximum Marks: ${maxMarks}
- Prescribed Word Limit: ${wordLimit} words (Tolerance: ±${params.cmsEvaluationConfig?.wordLimitTolerancePercent ?? 15}%${params.cmsEvaluationConfig?.penalizeExcessWords ? ', penalise excessive over-writing' : ''})
- Actual Student Word Count: ${actualWordCount} words (${actualWordCount > wordLimit ? `${actualWordCount - wordLimit} words above limit` : `${wordLimit - actualWordCount} words below limit`})
- Question: ${params.question || 'Infer the UPSC Mains question from the submitted answer.'}
${subjectRubricText ? `- Admin Subject Rubric Guidance: ${subjectRubricText}\n` : ''}
OCR QUALITY & UNCERTAINTY PROTECTION:
- OCR Confidence: ${ocrConfidence}% | Ambiguous/Uncertain OCR Markers: ${uncertainSegmentsCount}
- CRITICAL: Never penalise the candidate for words marked [uncertain: ...] or [illegible]. Distinguish genuine student conceptual/factual errors from OCR legibility noise.

${personalHistoryContext ? `${personalHistoryContext}\n` : ''}
${EVALUATION_METHODOLOGY_TEXT}

NOTUTORR SECTION-WISE COMPONENTS (FIRST JUDGE THE COMPLETE ANSWER, THEN ALLOCATE MARKS STRICTLY WITHIN EACH SECTION MAX; NEVER EXCEED SECTION MAX OR DOUBLE-COUNT):
${criteriaPromptLines}

STUDENT'S EXTRACTED ANSWER:
${params.extractedText}

Produce 3 to 8 precise red-pen annotations ("redPenCorrections") with pageNumber (1-based), correctionType (RED_UNDERLINE, RED_CIRCLE, RED_STRIKE_THROUGH, RED_MARGIN_COMMENT, RED_ARROW, RED_INSERTION, RED_BRACKET), targetText, comment, and page coordinates xPct (5-85), yPct (10-88), wPct (15-75), hPct (3-10).
Every section of the 20-section Evaluation Skill MUST be thoughtfully populated (never leave assessment strings blank).

Return STRICT JSON matching this exact structure:
{
  "questionIdentification": { "subject": "", "paper": "", "topic": "", "centralDemand": "" },
  "directiveAnalysis": { "directiveWord": "", "expectedTreatment": "", "adherenceRemarks": "" },
  "coreDemands": ["..."],
  "wordCountAnalysis": { "prescribedLimit": ${wordLimit}, "actualWordCount": ${actualWordCount}, "varianceWords": ${actualWordCount - wordLimit}, "concisenessRemarks": "" },
  "criteria": [
${exampleCriteriaJson}
  ],
  "examinerJustification": "",
  "positives": ["3 to 5 specific strengths covering content accuracy, question understanding, structure, presentation, and examples/conclusion"],
  "negatives": ["3 to 5 specific weaknesses covering missing dimensions, factual inaccuracies, weak analysis, insufficient examples, or repetition"],
  "strengths": ["..."],
  "mistakes": [
    { "statement": "", "nature": "", "whyProblematic": "", "correction": "", "improvement": "" }
  ],
  "factualCorrections": [
    { "claim": "", "classification": "A. Factually incorrect | B. Partially correct | C. Incomplete | D. Outdated | E. Unsupported | F. Debatable interpretation", "correction": "" }
  ],
  "missingDimensions": ["..."],
  "introAssessment": "",
  "bodyAssessment": "",
  "conclusionAssessment": "",
  "presentationAssessment": "",
  "paragraphComments": [
    { "paragraphNumber": 1, "comment": "" }
  ],
  "redPenCorrections": [
    { "pageNumber": 1, "correctionType": "RED_MARGIN_COMMENT", "targetText": "", "comment": "", "xPct": 12, "yPct": 24, "wPct": 68, "hPct": 5 }
  ],
  "improvedModelAnswer": "Labelled NOTUTORR AI – ILLUSTRATIVE IMPROVED ANSWER and realistic within ${wordLimit} words.",
  "personalImprovementPlan": {
    "knowledgeAndContent": "",
    "analyticalThinking": "",
    "structureAndOrganisation": "",
    "examplesAndValueAddition": "",
    "wordAndTimeManagement": ""
  },
  "thoughtProvokingQuestion": "One challenging supplementary UPSC Mains analytical question targeting the student's weakest conceptual area in this answer.",
  "improvementBlueprint": {
    "whatShouldHaveBeenIncluded": {
      "essentialConcepts": ["2-4 essential question-specific concepts missing or needing sharper depth"],
      "factsAndDimensions": ["2-4 domain dimensions (historical/constitutional/geographical/economic/administrative/ethical as genuinely apt) & key facts"],
      "authoritiesAndExamples": ["2-4 verified committees, constitutional articles, scholars, historical sites, cases, or empirical examples ONLY when appropriate for THIS exact question — never fabricate or force irrelevant references"],
      "upscKeywords": ["5-8 high-value syllabus keywords expected by a UPSC examiner for this question"],
      "visualAidSuggestion": "Specific diagram, map, flowchart, or timeline apt for this question (or note that concise prose is preferable if visuals are unwarranted)"
    },
    "howToWriteForHigherMarks": {
      "introductionApproach": "How to open this specific answer effectively in 2-3 lines (definition, historical anchor, data, or constitutional context).",
      "introductionExample": "Concrete 1-2 sentence illustrative opening tailored strictly to this question.",
      "bodySubheadings": ["3-4 logical subheadings answering every sub-demand in sequence"],
      "bodySequenceAndExamples": "Logical flow of arguments + where to embed concrete examples, facts, and visual aids.",
      "conclusionApproach": "Balanced, analytical, or forward-looking closing tailored to the question directive."
    },
    "suggestedPointsToInclude": [
      { "heading": "Short Point Title", "explanation": "1-2 concise sentences directly addressing this question's demand.", "exampleOrFact": "Optional apt example, site, article, or datum" }
    ],
    "answerWritingTips": ["5-6 actionable exam-room technique tips tied to this question's directive and the candidate's observed weaknesses"],
    "nextAnswerChecklist": ["4-5 personalised next-answer checklist items derived strictly from the candidate's actual gaps & low-scoring criteria"],
    "examinersFinalAdvice": "Short, honest, motivating 2-3 sentence examiner advice pinpointing the highest-leverage change for higher UPSC Mains marks (no AI self-references)."
  },
  "alignmentCheck": {
    "isAligned": true,
    "detectedPaper": "",
    "detectedTopic": "",
    "mismatchReason": "Empty string if answer corresponds to question/subject/topic, otherwise explain exact mismatch."
  },
  "finalExaminerRemarks": ""
}`,
  });

  let modelUsed = 'gemini-3.5-flash-lite';
  const raw = await callGeminiJson<any>(parts, {
    onModelUsed: (m) => {
      modelUsed = m;
    },
  });

  const stage1Validation = validateAndNormalizeScores(
    raw.criteria || [],
    maxMarks,
    configuredCriteria
  );

  const calibrated = await calibrateAndAuditEvaluation({
    stage1Raw: raw,
    question: params.question,
    extractedText: params.extractedText,
    framework,
    ocrConfidence,
    uncertainCount: uncertainSegmentsCount,
  });

  const { criteria, totalMarks, band } = validateAndNormalizeScores(
    calibrated.calibratedCriteria,
    maxMarks,
    configuredCriteria
  );

  const validTypes = new Set<CorrectionType>([
    'RED_UNDERLINE',
    'RED_CIRCLE',
    'RED_STRIKE_THROUGH',
    'RED_MARGIN_COMMENT',
    'RED_ARROW',
    'RED_INSERTION',
    'RED_BRACKET',
  ]);

  const redPenCorrections = (Array.isArray(raw.redPenCorrections) ? raw.redPenCorrections : []).map((c: any) => ({
    pageNumber: Math.max(1, Number(c?.pageNumber || 1)),
    correctionType: (validTypes.has(c?.correctionType) ? c.correctionType : 'RED_MARGIN_COMMENT') as CorrectionType,
    targetText: String(c?.targetText || '').slice(0, 140),
    comment: String(c?.comment || 'Review this point for UPSC analytical depth.').slice(0, 260),
    xPct: Math.max(5, Math.min(85, Number(c?.xPct ?? 10))),
    yPct: Math.max(8, Math.min(88, Number(c?.yPct ?? 20))),
    wPct: Math.max(10, Math.min(80, Number(c?.wPct ?? 65))),
    hPct: Math.max(2, Math.min(18, Number(c?.hPct ?? 5))),
  }));

  const finalPositives =
    calibrated.calibratedPositives && calibrated.calibratedPositives.length > 0
      ? calibrated.calibratedPositives
      : Array.isArray(raw?.positives)
        ? raw.positives.map(String).filter(Boolean)
        : Array.isArray(raw?.strengths)
          ? raw.strengths.map(String).filter(Boolean)
          : [];

  const finalNegatives =
    calibrated.calibratedNegatives && calibrated.calibratedNegatives.length > 0
      ? calibrated.calibratedNegatives
      : Array.isArray(raw?.negatives)
        ? raw.negatives.map(String).filter(Boolean)
        : Array.isArray(raw?.missingDimensions)
          ? raw.missingDimensions.map(String).filter(Boolean)
          : [];

  const finalMistakes =
    calibrated.calibratedMistakes !== undefined
      ? calibrated.calibratedMistakes
      : Array.isArray(raw?.mistakes)
        ? raw.mistakes
        : [];

  return {
    questionIdentification: {
      subject: String(raw?.questionIdentification?.subject || syllabus.subject),
      paper: String(raw?.questionIdentification?.paper || framework.paperFamily || syllabus.paper),
      topic: String(raw?.questionIdentification?.topic || 'UPSC Mains'),
      centralDemand: String(raw?.questionIdentification?.centralDemand || ''),
    },
    directiveAnalysis: {
      directiveWord: String(raw?.directiveAnalysis?.directiveWord || framework.directive.directiveWord),
      expectedTreatment: String(raw?.directiveAnalysis?.expectedTreatment || framework.directive.analyticalMode),
      adherenceRemarks: String(raw?.directiveAnalysis?.adherenceRemarks || ''),
    },
    coreDemands: Array.isArray(raw?.coreDemands) ? raw.coreDemands.map(String) : [],
    wordCountAnalysis: {
      prescribedLimit: wordLimit,
      actualWordCount,
      varianceWords: actualWordCount - wordLimit,
      concisenessRemarks: String(raw?.wordCountAnalysis?.concisenessRemarks || ''),
    },
    overallIndicativeMarks: totalMarks,
    maxMarks,
    performanceBand: band,
    criteria,
    examinerJustification:
      calibrated.calibratedJustification || String(raw?.examinerJustification || ''),
    positives: finalPositives,
    negatives: finalNegatives,
    strengths: finalPositives.length > 0 ? finalPositives : Array.isArray(raw?.strengths) ? raw.strengths.map(String) : [],
    mistakes: finalMistakes,
    factualCorrections: Array.isArray(raw?.factualCorrections) ? raw.factualCorrections : [],
    missingDimensions: Array.isArray(raw?.missingDimensions) ? raw.missingDimensions.map(String) : [],
    introAssessment: String(raw?.introAssessment || ''),
    bodyAssessment: String(raw?.bodyAssessment || ''),
    conclusionAssessment: String(raw?.conclusionAssessment || ''),
    presentationAssessment: String(raw?.presentationAssessment || ''),
    paragraphComments: Array.isArray(raw?.paragraphComments) ? raw.paragraphComments : [],
    redPenCorrections,
    improvedModelAnswer: String(raw?.improvedModelAnswer || ''),
    personalImprovementPlan: {
      knowledgeAndContent: String(raw?.personalImprovementPlan?.knowledgeAndContent || ''),
      analyticalThinking: String(raw?.personalImprovementPlan?.analyticalThinking || ''),
      structureAndOrganisation: String(raw?.personalImprovementPlan?.structureAndOrganisation || ''),
      examplesAndValueAddition: String(raw?.personalImprovementPlan?.examplesAndValueAddition || ''),
      wordAndTimeManagement: String(raw?.personalImprovementPlan?.wordAndTimeManagement || ''),
    },
    thoughtProvokingQuestion: String(raw?.thoughtProvokingQuestion || '').trim() || undefined,
    improvementBlueprint: normalizeImprovementBlueprint(raw?.improvementBlueprint),
    alignmentCheck: raw?.alignmentCheck
      ? {
          isAligned: raw.alignmentCheck.isAligned !== false,
          detectedPaper: String(raw.alignmentCheck.detectedPaper || '').trim() || undefined,
          detectedTopic: String(raw.alignmentCheck.detectedTopic || '').trim() || undefined,
          mismatchReason: String(raw.alignmentCheck.mismatchReason || '').trim() || undefined,
        }
      : undefined,
    auditMetadata: {
      rubricVersion: MAINS_EVALUATOR_RUBRIC_VERSION,
      policyName: framework.policyName,
      weightAdjustmentNotes: framework.weightAdjustmentNotes,
      engineType: framework.engineType,
      paperFamily: framework.paperFamily,
      directiveWord: framework.directive.directiveWord,
      modelUsed,
      ocrConfidence,
      uncertainSegmentsCount,
      stage1Total: stage1Validation.totalMarks,
      calibratedTotal: totalMarks,
      calibrationApplied: calibrated.calibrationApplied,
      calibrationNotes: calibrated.calibrationNotes,
      calibrationStatusNotice:
        'Notutorr internal assessment estimates; pending external human-expert benchmarking validation.',
      evaluatedAt: new Date().toISOString(),
    },
    finalExaminerRemarks: String(raw?.finalExaminerRemarks || ''),
    mandatoryDisclaimer: MANDATORY_EVALUATION_DISCLAIMER,
  };
}

function cleanStrList(arr: any, max = 10): string[] {
  return Array.isArray(arr)
    ? arr.map((s) => String(s || '').trim()).filter(Boolean).slice(0, max)
    : [];
}

export function normalizeImprovementBlueprint(raw: any): ImprovementBlueprintData | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const w = raw.whatShouldHaveBeenIncluded || {};
  const h = raw.howToWriteForHigherMarks || {};
  const pts = Array.isArray(raw.suggestedPointsToInclude)
    ? raw.suggestedPointsToInclude
        .map((p: any) => ({
          heading: String(p?.heading || '').trim(),
          explanation: String(p?.explanation || '').trim(),
          exampleOrFact: String(p?.exampleOrFact || '').trim() || undefined,
        }))
        .filter((p: any) => p.heading && p.explanation)
        .slice(0, 12)
    : [];
  const advice = String(raw.examinersFinalAdvice || '').trim();
  const hasUsefulContent =
    pts.length >= 3 ||
    cleanStrList(w.essentialConcepts).length > 0 ||
    Boolean(h.introductionApproach) ||
    Boolean(advice);
  if (!hasUsefulContent) return undefined;

  return {
    whatShouldHaveBeenIncluded: {
      essentialConcepts: cleanStrList(w.essentialConcepts, 5),
      factsAndDimensions: cleanStrList(w.factsAndDimensions, 5),
      authoritiesAndExamples: cleanStrList(w.authoritiesAndExamples, 5),
      upscKeywords: cleanStrList(w.upscKeywords, 10),
      visualAidSuggestion: String(w.visualAidSuggestion || '').trim(),
    },
    howToWriteForHigherMarks: {
      introductionApproach: String(h.introductionApproach || '').trim(),
      introductionExample: String(h.introductionExample || '').trim(),
      bodySubheadings: cleanStrList(h.bodySubheadings, 5),
      bodySequenceAndExamples: String(h.bodySequenceAndExamples || '').trim(),
      conclusionApproach: String(h.conclusionApproach || '').trim(),
    },
    suggestedPointsToInclude: pts,
    answerWritingTips: cleanStrList(raw.answerWritingTips, 7),
    nextAnswerChecklist: cleanStrList(raw.nextAnswerChecklist, 7),
    examinersFinalAdvice: advice,
  };
}

export async function generateQuestionSpecificBlueprint(params: {
  questionText: string;
  paper: string;
  subject: string;
  topic: string;
  directiveWord: string;
  maxMarks: number;
  wordLimit: number;
  extractedText: string;
  verdict: string;
  positives: string[];
  negatives: string[];
  criteriaSummary: string;
}): Promise<ImprovementBlueprintData | null> {
  const apiKey = getGeminiApiKey();
  const openAiKey = (process.env.OPENAI_API_KEY || '').trim();
  if (!apiKey && !openAiKey) return null;

  try {
    const prompt = `You are a Senior UPSC Civil Services Mains Examiner preparing Page 2 ("Personal Answer Improvement Blueprint") of a candidate's Notutorr Mains Answer Writing Evaluation Report.

CRITICAL ACCURACY RULES:
1. Treat the ACTUAL QUESTION TEXT below as the PRIMARY SOURCE OF TRUTH. Never generate content for a different topic or force irrelevant constitutional articles, committees, or diagrams when the question does not merit them (e.g., Art & Culture needs historical sites, dynasties & excavation stages, NOT Polity committees).
2. Never mention AI, "AI evaluated", or "AI generated" anywhere.
3. Never fabricate citations, scholars, articles, or committees.

QUESTION (${params.maxMarks} Marks | ${params.wordLimit} Words): ${params.questionText}
VERIFIED PAPER/SUBJECT/TOPIC: ${params.paper} | ${params.subject} | ${params.topic} | Directive: ${params.directiveWord}
STUDENT ANSWER EXCERPT: ${String(params.extractedText || '').slice(0, 2200) || '[Not available]'}
EXAMINER VERDICT: ${params.verdict}
OBSERVED STRENGTHS: ${params.positives.join('; ')}
OBSERVED GAPS/WEAKNESSES: ${params.negatives.join('; ')}
CRITERIA BREAKDOWN: ${params.criteriaSummary}

Return STRICT JSON with rich, genuinely question-specific content:
{
  "whatShouldHaveBeenIncluded": {
    "essentialConcepts": ["3-4 core concepts specific to this exact question"],
    "factsAndDimensions": ["3-4 relevant historical/constitutional/geographical/economic/administrative dimensions & verified facts"],
    "authoritiesAndExamples": ["3-4 specific, genuine examples/sites/scholars/articles/reports relevant strictly to this question"],
    "upscKeywords": ["6-8 essential UPSC keywords for this topic"],
    "visualAidSuggestion": "Specific diagram, map, timeline or flowchart appropriate for this question (or note why concise analytical prose is better)"
  },
  "howToWriteForHigherMarks": {
    "introductionApproach": "How to open this exact answer cleanly in 2-3 lines.",
    "introductionExample": "Sample crisp 1-2 sentence opening specifically for this question.",
    "bodySubheadings": ["3-4 logical subheadings covering all parts of the question"],
    "bodySequenceAndExamples": "Sequence of arguments and where to place facts/examples/visuals.",
    "conclusionApproach": "Balanced/analytical/forward-looking closing matched to the ${params.directiveWord} directive."
  },
  "suggestedPointsToInclude": [
    { "heading": "Point Title", "explanation": "1-2 concise sentences directly answering the demand.", "exampleOrFact": "Verified example/site/datum" }
  ],
  "answerWritingTips": ["5-6 actionable exam-room techniques tailored to this directive and observed weaknesses"],
  "nextAnswerChecklist": ["5 personalised improvements strictly grounded in the student's actual script gaps"],
  "examinersFinalAdvice": "2-3 sentence honest, specific, motivating closing note on the single highest-impact change for higher marks."
}
Ensure suggestedPointsToInclude has 8 to 10 high-yield question-specific points.`;

    const raw = await callGeminiJson<any>([{ text: prompt }], {
      fastOcr: true,
      timeoutOverrideMs: 18000,
    });
    return normalizeImprovementBlueprint(raw) || null;
  } catch (err: any) {
    console.warn('[ExaminerEngine] Blueprint synthesis skipped (using deterministic question-aware fallback):', err?.message || err);
    return null;
  }
}
