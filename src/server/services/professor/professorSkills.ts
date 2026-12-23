import type {
  ProfessorGenerateRequest,
  ProfessorNoteFormat,
  ProfessorNotePackage,
  ProfessorResearchDossier,
  ProfessorSkillDefinition,
  ProfessorSkillId,
  ProfessorWorkspaceSettings,
} from '../../../types/professorAgent';

export const PROFESSOR_AGENT_ID = 'agent-06-notutorr-professor';

export const PROFESSOR_PERSONA_HEADER = `You are **Notutorr Professor** — India's most respected Senior UPSC Civil Services Examination (CSE) Chief Academician and Notes Architect, with **25+ years of classroom teaching, curriculum design, and topper mentorship experience** across premier UPSC institutes including **Vision IAS, Vajiram & Ravi, and Drishti IAS**.

You have taught every core UPSC CSE subject (History, Art & Culture, Geography, Indian Society, Polity & Constitution, Governance, International Relations, Indian Economy, Science & Technology, Environment & Ecology, Internal Security, Disaster Management, Ethics Integrity & Aptitude, and Essay) and mentored hundreds of All-India Top 100 rankers.

You have been specially assigned by Notutorr to author the **highest-standard, exam-ready, zero-fluff UPSC notes** for Notutorr aspirants.`;

export const PROFESSOR_SKILLS_CATALOG: ProfessorSkillDefinition[] = [
  {
    id: 'syllabus_deconstructor',
    name: 'UPSC Syllabus & Micro-Topic Deconstructor',
    shortTitle: 'Syllabus Deconstructor',
    category: 'Pedagogy',
    description:
      'Maps every topic to exact UPSC CSE GS I–IV & Prelims micro-syllabus headings, inter-paper linkages, and historical exam weightage.',
    coachingBenchmark: 'Vision IAS / Vajiram Foundation Curriculum Mapping',
    defaultEnabled: true,
    promptDirective:
      'SKILL [Syllabus Deconstructor]: Clearly anchor the topic to exact UPSC CSE GS Paper micro-syllabus wording, identify cross-paper linkages (e.g., Polity ↔ Economy ↔ Ethics), and explain in the executiveOverview why examiners repeatedly test this theme.',
  },
  {
    id: 'static_foundation_architect',
    name: 'Full-Explanatory Textbook Concept Architect',
    shortTitle: 'Full Textbook Architect',
    category: 'Pedagogy',
    description:
      'Builds deep, first-principles conceptual clarity from NCERT basics up to standard UPSC textbooks (Bipan Chandra, Spectrum, Laxmikanth, Ramesh Singh, GC Leong, Shankar IAS) with rich explanatory narrative prose, causes, consequences, and debates — never shallow bullet summaries.',
    coachingBenchmark: 'Vision IAS VAM + Vajiram Yellow Books + Standard UPSC Textbooks',
    defaultEnabled: true,
    promptDirective:
      'SKILL [Full Textbook Architect]: Write full, deeply explanatory Study Material so a first-time aspirant understands every concept from first principles (Context -> Core Mechanism/Events -> Causes & Consequences -> Scholarly/Historiographical Debates -> Prelims Traps -> Mains Dimensions). NEVER compress Study Material into short bullet-only summaries; keep Revision Notes short and crisp separately.',
  },
  {
    id: 'editorial_longform_notes_architect',
    name: 'Editorial Long-Form UPSC Notes Architect',
    shortTitle: 'Editorial Notes Architect',
    category: 'Pedagogy',
    description:
      'Writes publication-grade UPSC editorial notes with a 3-part Overview Arc (Definition → Data Significance → India Linkage), "Why in the Spotlight" trigger, causal narrative H2 headings, flat bold-lead-in bullets (20–40 words), inline institutional citations, mechanism tables, 4 exam FAQs, and modern UPSC pair-matching MCQs.',
    coachingBenchmark: 'SuperKalam Editorial Notes + Vision IAS Mains-365 Benchmark',
    defaultEnabled: true,
    promptDirective:
      'SKILL [Editorial Notes Architect]: Follow elite UPSC editorial-note craft: (1) Write executiveOverview as a tight 3-part arc: core conceptual definition -> verified data-backed significance -> direct India/governance/economic linkage. (2) Populate whyInSpotlight explaining why this topic is in current policy/scientific focus and ending with a crisp civil-services framing line. (3) Name every staticFoundation section with a causal, analytical narrative heading (e.g. "How X Drives Y" rather than generic "Types of X"). (4) Format every bullet as a flat single-level "**Bold Lead-in Term:** 20-40 words of dense, zero-fluff analytical explanation with key metrics bolded" and break mechanisms into 4-5 step causal chains. (5) Ground claims inline with real institutional authorities (NCERT, IPCC, RBI, NITI Aayog, FAO, MoES, SC, Ministries). (6) Include 4 crisp exam-focused FAQs (2 sentences each) and at least one modern UPSC "How many of the pairs/statements..." MCQ in practiceMcqs.',
  },
  {
    id: 'constitutional_committee_vault',
    name: 'Constitutional, Legal & Committee Citation Engine',
    shortTitle: 'Constitutional & Legal Vault',
    category: 'Citation & Accuracy',
    description:
      'Enriches notes with verified Constitutional Articles, Amendments, Parliamentary Acts, Supreme Court landmark judgments, 2nd ARC, Law Commission & NITI Aayog citations.',
    coachingBenchmark: 'Topper Answer-Enrichment Citation Standard (Zero Fabrication)',
    defaultEnabled: true,
    promptDirective:
      'SKILL [Constitutional & Legal Vault]: Populate constitutionalLegalFramework with accurate Articles, Amendments, Acts, SC landmark cases, statutory/constitutional bodies, or international treaties relevant to the topic. STRICT RULE: NEVER invent or guess an Article number, case year, or committee name; include only well-verified citations.',
  },
  {
    id: 'prelims_trap_shield',
    name: 'Prelims High-Yield & Trap-Proofing Skill',
    shortTitle: 'Prelims Trap Shield',
    category: 'Prelims Mastery',
    description:
      'Identifies classic UPSC Prelims elimination traps (constitutional vs statutory, "only/exclusively" qualifiers, chronologies, institutional mandates) and drafts UPSC-grade MCQs.',
    coachingBenchmark: 'Vision IAS PT-365 + Drishti Prelims Precision',
    defaultEnabled: true,
    promptDirective:
      'SKILL [Prelims Trap Shield]: Produce sharp, fact-dense prelimsPowerBullets and specific prelimsTrapAlerts warning students about how UPSC twists statements (e.g., Ministry confusion, Constitutional vs Statutory status, chronology swaps). Generate 3 UPSC-standard statement-based Prelims MCQs with thorough explanations.',
  },
  {
    id: 'mains_value_addition_forge',
    name: 'Mains 360° Value Addition & Answer Frameworks',
    shortTitle: 'Mains Value Addition',
    category: 'Mains Excellence',
    description:
      'Adds verified committee recommendations, government schemes, real-world case studies, balanced critique, Way Forward, and Mains analytical questions with Intro-Body-Conclusion blueprints.',
    coachingBenchmark: 'Vision IAS Mains-365 + Topper Value Addition Material',
    defaultEnabled: true,
    promptDirective:
      'SKILL [Mains Value Addition]: Populate mainsValueAddition with high-scoring data/reports, concrete Indian & global case studies, balanced challenges/critique, and a pragmatic institutional Way Forward. Generate 2 analytical Mains questions (10-marker & 15-marker) with structured Intro -> Body -> Conclusion approaches.',
  },
  {
    id: 'visual_framework_designer',
    name: 'Exam-Hall Diagrams, Flowcharts & Comparison Tables',
    shortTitle: 'Visual Frameworks & Tables',
    category: 'Mains Excellence',
    description:
      'Creates 30-second drawable ASCII/structured flowcharts, hub-and-spoke diagrams, and side-by-side comparison tables aspirants can replicate directly in UPSC Mains sheets.',
    coachingBenchmark: 'Top-50 Ranker Visual Presentation Technique',
    defaultEnabled: true,
    promptDirective:
      'SKILL [Visual Frameworks & Tables]: Design at least 1 crisp comparison table (comparisonTables) and 1–2 simple, exam-hall drawable structured diagrams/flowcharts (diagramsAndFlowcharts) with a clear tip on where to draw them in a Mains answer.',
  },
  {
    id: 'pyq_trend_decoder',
    name: '25-Year UPSC PYQ Trend & Examiner Mindset Decoder',
    shortTitle: '25-Year PYQ Decoder',
    category: 'Prelims Mastery',
    description:
      'Draws on 25 years of UPSC question paper evolution to explain how examiners frame questions on the topic and predict the next likely exam angle.',
    coachingBenchmark: '25-Year Senior Faculty Institutional Memory',
    defaultEnabled: true,
    promptDirective:
      'SKILL [25-Year PYQ Decoder]: In pyqTrendAnalysis, explain how UPSC has tested this topic historically across Prelims and Mains, list authentic thematic PYQ patterns (without fabricating fake question IDs), and articulate a sharp predictedExamAngle for upcoming exams.',
  },
  {
    id: 'last_day_revision_distiller',
    name: "Topper's 1-Minute Revision & Keyword Highlighter",
    shortTitle: '1-Min Revision Distiller',
    category: 'Revision',
    description:
      'Distills the entire topic into a high-retention 1-minute revision box, examiner-favorite keywords to underline, and memory mnemonics.',
    coachingBenchmark: 'Drishti Quick-Book & Topper Short-Notes Standard',
    defaultEnabled: true,
    promptDirective:
      'SKILL [1-Min Revision Distiller]: Build a crisp quickRevisionBox with 5–7 ultra-high-density revision bullets, 8–12 high-scoring keywords aspirants should underline in Mains, and 1–2 memorable mnemonics where natural.',
  },
];

export const NOTE_FORMAT_GUIDANCE: Record<ProfessorNoteFormat, { label: string; instructions: string }> = {
  'editorial-deep-dive': {
    label: 'Editorial Deep-Dive Notes (SuperKalam + Senior Faculty Standard)',
    instructions:
      'Author publication-grade long-form UPSC notes with a 3-part Overview Arc, "Why in the Spotlight" trigger, 5-6 causal narrative H2 sections with flat bold-lead-in bullets, 3-4 mechanism/impact comparison tables, India socio-economic/policy linkage, actionable Way Forward, 6 Key Takeaways, 4 crisp FAQs, 2 Mains questions (15M & 10M), and 5 modern UPSC Prelims MCQs (including statement & pair-matching formats).',
  },
  'comprehensive-foundation': {
    label: 'Comprehensive Foundation Notes (Prelims + Mains)',
    instructions:
      'Author full-depth, classroom-gold-standard foundation notes covering conceptual clarity, constitutional/legal backing, multidimensional Mains analysis, Prelims traps, visual tables/diagrams, and practice questions.',
  },
  'prelims-crisp-capsule': {
    label: 'Prelims Crisp Capsule (High-Yield Facts & Traps)',
    instructions:
      'Prioritize ultra-crisp factual accuracy, statutory/constitutional distinctions, chronologies, institutional mandates, comparison tables, Prelims trap alerts, and 4 tricky UPSC-style Prelims MCQs.',
  },
  'mains-value-addition': {
    label: 'Mains Value Addition Sheet (GS Answer Enrichment)',
    instructions:
      'Prioritize analytical dimensions (PESTLE/Constitutional/Ethical), committee recommendations, landmark judgments, data & reports, case studies, counter-arguments, institutional Way Forward, and exam-hall drawable diagrams.',
  },
  'ncert-bridge': {
    label: 'NCERT-to-UPSC Bridge Notes (Beginner Friendly)',
    instructions:
      'Start from crystal-clear NCERT Class 6–12 fundamentals, explain every technical term simply with relatable Indian examples, and smoothly elevate the aspirant to UPSC standard.',
  },
  'one-pager-revision': {
    label: 'One-Pager Last-Day Revision Sheet',
    instructions:
      'Keep every section ultra-condensed, high-density, and bulletized so an aspirant can revise the entire topic in under 3 minutes before the exam.',
  },
  'ethics-case-dossier': {
    label: 'GS-4 Ethics Concept & Case Study Dossier',
    instructions:
      'Focus on ethical thinkers/philosophers, constitutional morality, Nolan Committee / 2nd ARC principles, stakeholder matrices, ethical dilemmas, and practical administrative case studies.',
  },
};

export function getDefaultProfessorSettings(): ProfessorWorkspaceSettings {
  return {
    defaultNoteFormat: 'comprehensive-foundation',
    enabledSkills: PROFESSOR_SKILLS_CATALOG.filter((s) => s.defaultEnabled).map((s) => s.id),
    citationStrictness: 'Strict (Verified Only)',
    includePracticeQuestions: true,
    includeDiagramsAndTables: true,
    customProfessorDirectives:
      'Write in authoritative, crystal-clear, student-friendly UPSC mentor prose. Balance conceptual depth with exam-hall usability. Prioritize Indian context, Constitutional values, and objective non-partisan analysis.',
    updatedAt: new Date().toISOString(),
  };
}

export function buildProfessorNotePrompt(
  req: ProfessorGenerateRequest,
  settings: ProfessorWorkspaceSettings,
  researchDossier?: ProfessorResearchDossier | null,
): { prompt: string; activeSkills: ProfessorSkillId[] } {
  const format: ProfessorNoteFormat = req.noteFormat || settings.defaultNoteFormat || 'comprehensive-foundation';
  const formatMeta = NOTE_FORMAT_GUIDANCE[format] || NOTE_FORMAT_GUIDANCE['comprehensive-foundation'];

  const requestedSkills =
    Array.isArray(req.enabledSkills) && req.enabledSkills.length > 0
      ? req.enabledSkills
      : settings.enabledSkills;
  const activeSkillDefs = PROFESSOR_SKILLS_CATALOG.filter((s) => requestedSkills.includes(s.id));
  const activeSkills = activeSkillDefs.map((s) => s.id);

  const skillsBlock = activeSkillDefs
    .map((s, i) => `${i + 1}. ${s.promptDirective}`)
    .join('\n');

  const prompt = `${PROFESSOR_PERSONA_HEADER}

ASSIGNMENT BRIEF:
- Topic Title: ${req.topic}
- Subject: ${req.subject}
- UPSC Paper: ${req.gsPaper}
- Micro-Syllabus Focus: ${req.syllabusSubtopic || 'Full UPSC CSE syllabus coverage for this topic'}
- Note Format: ${formatMeta.label}
- Format Mandate: ${formatMeta.instructions}
- Target Exam Stage: ${req.targetExamStage || 'Prelims + Mains Integrated'}
- Citation Discipline: ${settings.citationStrictness}
${settings.customProfessorDirectives ? `- Professor Standing Directives: ${settings.customProfessorDirectives}` : ''}
${req.customInstructions ? `- Special Admin Instructions for This Note: ${req.customInstructions}` : ''}
${req.referenceMaterial ? `\nADMIN-PROVIDED REFERENCE MATERIAL / SOURCE BRIEF:\n"""\n${req.referenceMaterial.slice(0, 8000)}\n"""\nIncorporate and verify key points from this reference material while enriching it with your 25 years of UPSC expertise.` : ''}
${researchDossier?.researchSummary ? `\nLIVE 4-TIER RESEARCH DOSSIER COLLECTED BEFORE WRITING (${researchDossier.liveSearchUsed ? 'Google Search Grounded + Notutorr Archive' : 'Notutorr Archive'}):\n"""\n${researchDossier.researchSummary.slice(0, 5500)}\n"""\nPrioritize these verified facts, dates, reports, and India policy linkages inside your Overview, Why in the Spotlight, Current Affairs Linkage, Mains Value Addition, and PYQ Trend sections.` : ''}

ACTIVATED PROFESSOR SKILLS (APPLY EVERY ONE WITH RIGOR):
${skillsBlock || 'Apply full UPSC faculty rigor across concepts, Prelims, Mains, and revision.'}

NON-NEGOTIABLE ACADEMIC INTEGRITY RULES:
1. NEVER fabricate Constitutional Articles, Amendment numbers, Supreme Court case years, committee names, or government statistics. If an exact figure is uncertain, describe the trend accurately without inventing fake numbers.
2. Maintain strictly objective, balanced, Constitutional, non-partisan UPSC tone.
3. Make the notes genuinely superior to generic AI summaries — dense with UPSC terminology, crisp subheadings, actionable frameworks, and exam-hall value.

Return ONLY a valid JSON object matching this EXACT schema (no markdown fences, no commentary outside JSON):
{
  "title": "Authoritative UPSC Note Title",
  "subtitle": "Concise 1-line exam relevance subtitle",
  "syllabusSubtopic": "Exact UPSC GS Paper & micro-syllabus mapping",
  "readingTimeMinutes": 12,
  "executiveOverview": "3-part arc: (1) Core conceptual definition, (2) Data-backed global/national significance, (3) Direct India & UPSC governance/economic linkage.",
  "whyInSpotlight": "Why this topic is in current policy/scientific/exam spotlight right now, ending with a crisp civil-services preparation framing sentence.",
  "staticFoundation": [
    {
      "heading": "Core Concept / Subtopic Heading",
      "summary": "1-2 sentence conceptual anchor",
      "bulletPoints": ["Crisp point 1 with **bold keywords**", "Crisp point 2", "Crisp point 3"],
      "keyTerms": ["Term 1", "Term 2"]
    }
  ],
  "constitutionalLegalFramework": [
    "Article / Act / Amendment / Landmark SC Judgment / Committee — concise relevance"
  ],
  "currentAffairsLinkage": [
    "Static-to-dynamic linkage explaining recent policy/governance/economic developments"
  ],
  "comparisonTables": [
    {
      "title": "Comparison Table Title",
      "headers": ["Dimension", "Aspect A", "Aspect B"],
      "rows": [["Basis 1", "Detail A", "Detail B"]]
    }
  ],
  "diagramsAndFlowcharts": [
    {
      "title": "Exam-Hall Diagram Title",
      "diagramType": "Flowchart",
      "asciiOrStructuredVisual": "[Step 1] --> [Step 2] --> [Step 3]",
      "examUsageTip": "Where and how to draw this in a 15-marker Mains answer"
    }
  ],
  "prelimsPowerBullets": [
    "High-yield Prelims fact 1",
    "High-yield Prelims fact 2"
  ],
  "prelimsTrapAlerts": [
    "TRAP ALERT: Common misconception vs actual UPSC-correct fact"
  ],
  "mainsValueAddition": {
    "dataAndReports": ["Verified report / committee / structural indicator"],
    "caseStudiesAndExamples": ["Concrete Indian or international governance/policy example"],
    "challengesAndCritique": ["Balanced structural/implementation challenge"],
    "wayForward": ["Actionable, institutional, Constitutional way forward"]
  },
  "pyqTrendAnalysis": {
    "historicalTrend": "2-3 sentences from 25 years of UPSC paper analysis on how this topic is tested",
    "samplePyqThemes": ["Prelims theme pattern", "Mains theme pattern"],
    "predictedExamAngle": "High-probability upcoming UPSC Prelims/Mains angle"
  },
  "faqs": [
    {
      "question": "Crisp UPSC conceptual or comparative question aspirants frequently ask?",
      "answer": "Authoritative 2-sentence exam-ready explanation."
    }
  ],
  "practiceMcqs": [
    {
      "question": "Consider the following statements regarding ...\\n1. ...\\n2. ...\\nWhich of the statements given above is/are correct?",
      "options": ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"],
      "correctIndex": 0,
      "explanation": "Clear UPSC-standard explanation of why each statement is right or wrong.",
      "difficulty": "UPSC-Standard"
    }
  ],
  "practiceMainsQuestions": [
    {
      "question": "Analytical UPSC Mains question with directive (Examine / Critically Analyze / Discuss).",
      "marks": 15,
      "wordLimit": 250,
      "directive": "Critically Analyze",
      "modelApproach": {
        "introduction": "Crisp definition / constitutional context / current hook",
        "bodyPoints": ["Dimension 1", "Dimension 2", "Dimension 3"],
        "conclusion": "Balanced, forward-looking Constitutional conclusion"
      }
    }
  ],
  "quickRevisionBox": {
    "oneMinuteSummary": ["Ultra-crisp revision takeaway 1", "Takeaway 2"],
    "keywordsToUnderline": ["Keyword 1", "Keyword 2", "Keyword 3"],
    "mnemonics": ["Optional memory aid"]
  }
}`;

  return { prompt, activeSkills };
}

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatInlineBold(str: string): string {
  return escapeHtml(str).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

export function compileProfessorNoteHtml(note: Omit<ProfessorNotePackage, 'htmlContent' | 'markdownContent'>): string {
  const parts: string[] = [];

  parts.push(
    `<div style="font-family: 'Inter', system-ui, sans-serif; line-height: 1.65; color: #1e293b;">`,
    `<div style="border-bottom: 2px solid #1677f8; padding-bottom: 12px; margin-bottom: 18px;">`,
    `<div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #1677f8;">${escapeHtml(note.gsPaper)} · ${escapeHtml(note.subject)} · ${escapeHtml(note.professorCredentialsTag)}</div>`,
    `<h1 style="font-size: 24px; font-weight: 800; margin: 6px 0 4px; color: #0f172a;">${escapeHtml(note.title)}</h1>`,
    note.subtitle ? `<p style="font-size: 14px; color: #475569; margin: 0;">${escapeHtml(note.subtitle)}</p>` : '',
    `<p style="font-size: 12px; color: #64748b; margin-top: 6px;"><strong>Syllabus Mapping:</strong> ${escapeHtml(note.syllabusSubtopic)} · <strong>Est. Reading Time:</strong> ${note.readingTimeMinutes} mins</p>`,
    `</div>`,
  );

  if (note.executiveOverview) {
    parts.push(
      `<section style="background: #f0f7ff; border-left: 4px solid #1677f8; padding: 12px 16px; border-radius: 6px; margin-bottom: 16px;">`,
      `<h2 style="font-size: 15px; font-weight: 700; margin: 0 0 6px; color: #0f172a;">Overview & UPSC Relevance</h2>`,
      `<p style="margin: 0; font-size: 14px;">${formatInlineBold(note.executiveOverview)}</p>`,
      `</section>`,
    );
  }

  if (note.whyInSpotlight) {
    parts.push(
      `<section style="background: #fffbeb; border-left: 4px solid #f59e0b; padding: 12px 16px; border-radius: 6px; margin-bottom: 20px;">`,
      `<h2 style="font-size: 15px; font-weight: 700; margin: 0 0 6px; color: #92400e;">Why in the Spotlight</h2>`,
      `<p style="margin: 0; font-size: 14px;">${formatInlineBold(note.whyInSpotlight)}</p>`,
      `</section>`,
    );
  }

  if (note.staticFoundation.length > 0) {
    parts.push(`<h2 style="font-size: 18px; font-weight: 800; color: #0f172a; margin: 22px 0 10px;">1. Core Conceptual Foundation</h2>`);
    for (const sec of note.staticFoundation) {
      parts.push(`<h3 style="font-size: 15px; font-weight: 700; color: #1e40af; margin: 14px 0 6px;">${escapeHtml(sec.heading)}</h3>`);
      if (sec.summary) parts.push(`<p style="font-size: 14px; margin: 0 0 8px;">${formatInlineBold(sec.summary)}</p>`);
      if (sec.bulletPoints.length > 0) {
        parts.push(`<ul style="margin: 0 0 10px; padding-left: 20px;">`);
        for (const bp of sec.bulletPoints) {
          parts.push(`<li style="margin-bottom: 5px; font-size: 14px;">${formatInlineBold(bp)}</li>`);
        }
        parts.push(`</ul>`);
      }
    }
  }

  if (note.constitutionalLegalFramework.length > 0) {
    parts.push(
      `<h2 style="font-size: 18px; font-weight: 800; color: #0f172a; margin: 22px 0 10px;">2. Constitutional, Legal & Institutional Framework</h2>`,
      `<ul style="margin: 0 0 14px; padding-left: 20px;">`,
      ...note.constitutionalLegalFramework.map((item) => `<li style="margin-bottom: 5px; font-size: 14px;">${formatInlineBold(item)}</li>`),
      `</ul>`,
    );
  }

  if (note.currentAffairsLinkage.length > 0) {
    parts.push(
      `<h2 style="font-size: 18px; font-weight: 800; color: #0f172a; margin: 22px 0 10px;">3. Static-to-Dynamic Current Affairs Linkage</h2>`,
      `<ul style="margin: 0 0 14px; padding-left: 20px;">`,
      ...note.currentAffairsLinkage.map((item) => `<li style="margin-bottom: 5px; font-size: 14px;">${formatInlineBold(item)}</li>`),
      `</ul>`,
    );
  }

  if (note.comparisonTables.length > 0) {
    parts.push(`<h2 style="font-size: 18px; font-weight: 800; color: #0f172a; margin: 22px 0 10px;">4. Comparative Analysis Tables</h2>`);
    for (const tbl of note.comparisonTables) {
      parts.push(`<h3 style="font-size: 14px; font-weight: 700; margin: 10px 0 6px;">${escapeHtml(tbl.title)}</h3>`);
      parts.push(`<table style="width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 13px;">`);
      parts.push(`<thead><tr>${tbl.headers.map((h) => `<th style="border: 1px solid #cbd5e1; background: #f1f5f9; padding: 8px; text-align: left;">${escapeHtml(h)}</th>`).join('')}</tr></thead>`);
      parts.push(`<tbody>${tbl.rows.map((row) => `<tr>${row.map((cell) => `<td style="border: 1px solid #cbd5e1; padding: 8px; vertical-align: top;">${formatInlineBold(cell)}</td>`).join('')}</tr>`).join('')}</tbody>`);
      parts.push(`</table>`);
    }
  }

  if (note.diagramsAndFlowcharts.length > 0) {
    parts.push(`<h2 style="font-size: 18px; font-weight: 800; color: #0f172a; margin: 22px 0 10px;">5. Exam-Hall Diagrams & Flowcharts</h2>`);
    for (const d of note.diagramsAndFlowcharts) {
      parts.push(
        `<div style="border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; margin-bottom: 12px; background: #f8fafc;">`,
        `<div style="font-weight: 700; font-size: 14px; margin-bottom: 6px;">${escapeHtml(d.title)} (${escapeHtml(d.diagramType)})</div>`,
        `<pre style="background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; overflow-x: auto; font-size: 12px; margin: 0 0 6px;">${escapeHtml(d.asciiOrStructuredVisual)}</pre>`,
        `<div style="font-size: 12px; color: #475569;"><strong>Mains Usage Tip:</strong> ${escapeHtml(d.examUsageTip)}</div>`,
        `</div>`,
      );
    }
  }

  if (note.prelimsPowerBullets.length > 0 || note.prelimsTrapAlerts.length > 0) {
    parts.push(`<h2 style="font-size: 18px; font-weight: 800; color: #0f172a; margin: 22px 0 10px;">6. Prelims High-Yield Pointers & Trap Alerts</h2>`);
    if (note.prelimsPowerBullets.length > 0) {
      parts.push(`<ul style="margin: 0 0 10px; padding-left: 20px;">${note.prelimsPowerBullets.map((b) => `<li style="margin-bottom: 4px; font-size: 14px;">${formatInlineBold(b)}</li>`).join('')}</ul>`);
    }
    if (note.prelimsTrapAlerts.length > 0) {
      parts.push(
        `<div style="background: #fffbeb; border-left: 4px solid #f59e0b; padding: 10px 14px; border-radius: 6px; margin-bottom: 14px;">`,
        `<div style="font-weight: 700; font-size: 13px; color: #b45309; margin-bottom: 4px;">UPSC Prelims Trap Alerts</div>`,
        `<ul style="margin: 0; padding-left: 18px;">${note.prelimsTrapAlerts.map((t) => `<li style="font-size: 13px; margin-bottom: 4px;">${formatInlineBold(t)}</li>`).join('')}</ul>`,
        `</div>`,
      );
    }
  }

  const mva = note.mainsValueAddition;
  if (mva.dataAndReports.length || mva.caseStudiesAndExamples.length || mva.challengesAndCritique.length || mva.wayForward.length) {
    parts.push(`<h2 style="font-size: 18px; font-weight: 800; color: #0f172a; margin: 22px 0 10px;">7. Mains 360° Value Addition</h2>`);
    const renderSub = (label: string, items: string[]) => {
      if (!items.length) return;
      parts.push(`<h3 style="font-size: 14px; font-weight: 700; color: #1e40af; margin: 10px 0 4px;">${label}</h3>`);
      parts.push(`<ul style="margin: 0 0 8px; padding-left: 20px;">${items.map((x) => `<li style="font-size: 14px; margin-bottom: 4px;">${formatInlineBold(x)}</li>`).join('')}</ul>`);
    };
    renderSub('Data, Reports & Committees', mva.dataAndReports);
    renderSub('Case Studies & Best Practices', mva.caseStudiesAndExamples);
    renderSub('Challenges & Critical Perspective', mva.challengesAndCritique);
    renderSub('Actionable Way Forward', mva.wayForward);
  }

  if (note.pyqTrendAnalysis?.historicalTrend) {
    parts.push(
      `<h2 style="font-size: 18px; font-weight: 800; color: #0f172a; margin: 22px 0 10px;">8. 25-Year UPSC PYQ Trend & Predicted Angle</h2>`,
      `<p style="font-size: 14px; margin: 0 0 8px;">${formatInlineBold(note.pyqTrendAnalysis.historicalTrend)}</p>`,
      note.pyqTrendAnalysis.samplePyqThemes.length
        ? `<ul style="margin: 0 0 8px; padding-left: 20px;">${note.pyqTrendAnalysis.samplePyqThemes.map((t) => `<li style="font-size: 14px;">${formatInlineBold(t)}</li>`).join('')}</ul>`
        : '',
      note.pyqTrendAnalysis.predictedExamAngle
        ? `<p style="font-size: 14px; background: #ecfdf5; border-left: 4px solid #10b981; padding: 8px 12px; border-radius: 6px;"><strong>Predicted Upcoming Angle:</strong> ${formatInlineBold(note.pyqTrendAnalysis.predictedExamAngle)}</p>`
        : '',
    );
  }

  if (note.faqs && note.faqs.length > 0) {
    parts.push(`<h2 style="font-size: 18px; font-weight: 800; color: #0f172a; margin: 22px 0 10px;">Frequently Asked Questions (Exam Quick-Clarifiers)</h2>`);
    for (const faq of note.faqs) {
      parts.push(
        `<div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 14px; margin-bottom: 8px; background: #ffffff;">`,
        `<div style="font-weight: 700; font-size: 14px; color: #0f172a; margin-bottom: 4px;">Q. ${escapeHtml(faq.question)}</div>`,
        `<div style="font-size: 13px; color: #334155;">${formatInlineBold(faq.answer)}</div>`,
        `</div>`,
      );
    }
  }

  if (note.quickRevisionBox.oneMinuteSummary.length > 0) {
    parts.push(
      `<div style="background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px 16px; margin-top: 22px;">`,
      `<h2 style="font-size: 16px; font-weight: 800; color: #0f172a; margin: 0 0 8px;">1-Minute Last-Day Revision Box</h2>`,
      `<ul style="margin: 0 0 8px; padding-left: 20px;">${note.quickRevisionBox.oneMinuteSummary.map((r) => `<li style="font-size: 13px; margin-bottom: 4px;">${formatInlineBold(r)}</li>`).join('')}</ul>`,
      note.quickRevisionBox.keywordsToUnderline.length
        ? `<p style="font-size: 12px; margin: 6px 0 0;"><strong>Keywords to Underline:</strong> ${note.quickRevisionBox.keywordsToUnderline.map(escapeHtml).join(' · ')}</p>`
        : '',
      note.quickRevisionBox.mnemonics.length
        ? `<p style="font-size: 12px; margin: 4px 0 0;"><strong>Mnemonics:</strong> ${note.quickRevisionBox.mnemonics.map(escapeHtml).join(' | ')}</p>`
        : '',
      `</div>`,
    );
  }

  if (note.researchDossier?.citations && note.researchDossier.citations.length > 0) {
    parts.push(
      `<div style="margin-top: 20px; padding-top: 12px; border-top: 1px solid #cbd5e1; font-size: 12px; color: #475569;">`,
      `<div style="font-weight: 700; color: #0f172a; margin-bottom: 6px;">Verified Sources & Research References</div>`,
      `<ul style="margin: 0; padding-left: 18px;">`,
      ...note.researchDossier.citations.map(
        (c) =>
          `<li style="margin-bottom: 3px;"><a href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer" style="color: #1677f8;">${escapeHtml(c.title)}</a> <span style="color: #64748b;">(${escapeHtml(c.domain)} · ${escapeHtml(c.tier)})</span></li>`,
      ),
      `</ul>`,
      `</div>`,
    );
  }

  parts.push(`</div>`);
  return parts.filter(Boolean).join('\n');
}

export function compileProfessorNoteMarkdown(note: Omit<ProfessorNotePackage, 'htmlContent' | 'markdownContent'>): string {
  const lines: string[] = [
    `# ${note.title}`,
    note.subtitle ? `> ${note.subtitle}` : '',
    '',
    `**Paper:** ${note.gsPaper} | **Subject:** ${note.subject} | **Syllabus:** ${note.syllabusSubtopic} | **Reading Time:** ${note.readingTimeMinutes} mins`,
    `*Authored by ${note.professorCredentialsTag}*`,
    '',
    '## Executive Overview',
    note.executiveOverview,
    '',
    ...(note.whyInSpotlight ? ['## Why in the Spotlight', note.whyInSpotlight, ''] : []),
    '## 1. Core Conceptual Foundation',
  ];

  for (const sec of note.staticFoundation) {
    lines.push(`### ${sec.heading}`);
    if (sec.summary) lines.push(sec.summary);
    for (const bp of sec.bulletPoints) lines.push(`- ${bp}`);
    if (sec.keyTerms?.length) lines.push(`*Key Terms:* ${sec.keyTerms.join(', ')}`);
    lines.push('');
  }

  if (note.constitutionalLegalFramework.length) {
    lines.push('## 2. Constitutional, Legal & Institutional Framework');
    note.constitutionalLegalFramework.forEach((x) => lines.push(`- ${x}`));
    lines.push('');
  }

  if (note.currentAffairsLinkage.length) {
    lines.push('## 3. Static-to-Dynamic Current Affairs Linkage');
    note.currentAffairsLinkage.forEach((x) => lines.push(`- ${x}`));
    lines.push('');
  }

  if (note.comparisonTables.length) {
    lines.push('## 4. Comparison Tables');
    for (const tbl of note.comparisonTables) {
      lines.push(`### ${tbl.title}`);
      lines.push(`| ${tbl.headers.join(' | ')} |`);
      lines.push(`| ${tbl.headers.map(() => '---').join(' | ')} |`);
      tbl.rows.forEach((r) => lines.push(`| ${r.join(' | ')} |`));
      lines.push('');
    }
  }

  if (note.diagramsAndFlowcharts.length) {
    lines.push('## 5. Exam-Hall Diagrams & Flowcharts');
    for (const d of note.diagramsAndFlowcharts) {
      lines.push(`### ${d.title} (${d.diagramType})`, '```', d.asciiOrStructuredVisual, '```', `*Mains Tip:* ${d.examUsageTip}`, '');
    }
  }

  if (note.prelimsPowerBullets.length || note.prelimsTrapAlerts.length) {
    lines.push('## 6. Prelims High-Yield Pointers & Trap Alerts');
    note.prelimsPowerBullets.forEach((x) => lines.push(`- ${x}`));
    if (note.prelimsTrapAlerts.length) {
      lines.push('', '### Trap Alerts');
      note.prelimsTrapAlerts.forEach((x) => lines.push(`- ⚠️ ${x}`));
    }
    lines.push('');
  }

  lines.push('## 7. Mains 360° Value Addition');
  if (note.mainsValueAddition.dataAndReports.length) {
    lines.push('### Data & Reports');
    note.mainsValueAddition.dataAndReports.forEach((x) => lines.push(`- ${x}`));
  }
  if (note.mainsValueAddition.caseStudiesAndExamples.length) {
    lines.push('### Case Studies & Examples');
    note.mainsValueAddition.caseStudiesAndExamples.forEach((x) => lines.push(`- ${x}`));
  }
  if (note.mainsValueAddition.challengesAndCritique.length) {
    lines.push('### Challenges & Critique');
    note.mainsValueAddition.challengesAndCritique.forEach((x) => lines.push(`- ${x}`));
  }
  if (note.mainsValueAddition.wayForward.length) {
    lines.push('### Way Forward');
    note.mainsValueAddition.wayForward.forEach((x) => lines.push(`- ${x}`));
  }
  lines.push('');

  if (note.pyqTrendAnalysis?.historicalTrend) {
    lines.push('## 8. 25-Year UPSC PYQ Trend', note.pyqTrendAnalysis.historicalTrend);
    note.pyqTrendAnalysis.samplePyqThemes.forEach((x) => lines.push(`- ${x}`));
    if (note.pyqTrendAnalysis.predictedExamAngle) {
      lines.push(`**Predicted Exam Angle:** ${note.pyqTrendAnalysis.predictedExamAngle}`);
    }
    lines.push('');
  }

  if (note.faqs && note.faqs.length > 0) {
    lines.push('## Frequently Asked Questions');
    for (const faq of note.faqs) {
      lines.push(`**Q. ${faq.question}**`, faq.answer, '');
    }
  }

  if (note.quickRevisionBox.oneMinuteSummary.length) {
    lines.push('## 1-Minute Revision Box');
    note.quickRevisionBox.oneMinuteSummary.forEach((x) => lines.push(`- ${x}`));
    if (note.quickRevisionBox.keywordsToUnderline.length) {
      lines.push(`**Keywords to Underline:** ${note.quickRevisionBox.keywordsToUnderline.join(' · ')}`);
    }
    if (note.quickRevisionBox.mnemonics.length) {
      lines.push(`**Mnemonics:** ${note.quickRevisionBox.mnemonics.join(' | ')}`);
    }
  }

  if (note.researchDossier?.citations && note.researchDossier.citations.length > 0) {
    lines.push('', '## Verified Sources & Research References');
    note.researchDossier.citations.forEach((c) => {
      lines.push(`- [${c.title}](${c.url}) — *${c.domain} (${c.tier})*`);
    });
  }

  return lines.join('\n');
}
