import { GoogleGenAI } from '@google/genai';
import { db } from '../../database/db';
import { AdminMockQuestion, AdminMockTest } from '../../../types/admin';
import {
  AgentRunLog,
  MentorshipAgentRunRequest,
  MentorshipPlanResult,
  NotutorrAiAgentRunRequest,
  NotutorrAiAuditResult,
  TestSeriesAgentRunRequest,
} from '../../../types/agents';
import { recordRunLog } from './caAgentService';

function getGeminiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'none') {
    throw new Error('GEMINI_API_KEY is not configured in .env. Please add a valid Gemini API key.');
  }
  return new GoogleGenAI({ apiKey });
}

function getTodayDate(): string {
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
}

// ============================================================================
// 1. TEST SERIES AGENT (TS-02)
// ============================================================================
export async function runTestSeriesAgent(req: TestSeriesAgentRunRequest): Promise<{
  run: AgentRunLog;
  test: AdminMockTest;
}> {
  const count = Math.min(25, Math.max(2, Number(req.questionCount) || 5));
  const runId = `ts-run-${Date.now()}`;
  const startedAt = new Date().toISOString();
  const runLog: AgentRunLog = {
    id: runId,
    agentId: 'test-series-agent',
    startedAt,
    status: 'running',
    summary: `Generating ${count} ${req.category} questions for ${req.subject}...`,
    itemsFetched: 0,
    itemsGenerated: 0,
    createdIds: [],
  };
  recordRunLog(runLog);

  try {
    const ai = getGeminiClient();

    const recentCa = req.includeRecentCa
      ? (db.get().currentAffairs || [])
          .slice(0, 10)
          .map((c) => `- [${c.date}] (${c.gsPaper}) ${c.title}: ${c.summary.slice(0, 180)}`)
      : [];
    runLog.itemsFetched = recentCa.length;

    const isPrelims = req.category === 'Prelims';
    const prompt = `You are the Notutorr Test Series Agent — an expert UPSC CSE ${req.category} Paper Setter.

Test Parameters:
- Category: ${req.category}
- Paper Type: ${req.paperType}
- Subject: ${req.subject}
- Topic Focus: ${req.topic || 'Comprehensive coverage of high-yield UPSC syllabus topics'}
- Question Count: ${count}
- Difficulty: ${req.difficulty}

${recentCa.length > 0 ? `Recent Current Affairs to weave in where relevant:\n${recentCa.join('\n')}` : ''}

Return ONLY a valid JSON object with this exact structure (no markdown fences):
{
  "title": "${req.title?.trim() || `${req.subject} - ${req.category} Practice Test`}",
  "questions": [
    ${
      isPrelims
        ? `{
      "questionNumber": 1,
      "questionText": "UPSC Prelims style statement-based or analytical question",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctOptionIndex": 0,
      "correctAnswer": "A",
      "explanation": "Detailed UPSC-standard explanation citing facts/articles/reports",
      "topic": "Specific sub-topic",
      "difficulty": "medium"
    }`
        : `{
      "questionNumber": 1,
      "questionText": "UPSC Mains analytical question with directive (Examine/Critically analyze/Discuss)",
      "marks": 15,
      "wordLimit": 250,
      "modelAnswer": "Structured Intro -> Core Arguments -> Challenges -> Way Forward",
      "topic": "Specific sub-topic",
      "difficulty": "medium"
    }`
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.35,
      },
    });

    const raw = (response.text || '').trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(raw) as { title?: string; questions?: any[] };

    if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) {
      throw new Error('Test Series Agent returned no questions.');
    }

    const testId = `ts-agent-${Date.now()}`;
    const questions: AdminMockQuestion[] = parsed.questions.slice(0, count).map((q, idx) => {
      const correctIdx =
        typeof q.correctOptionIndex === 'number'
          ? q.correctOptionIndex
          : ['A', 'B', 'C', 'D'].indexOf(String(q.correctAnswer || 'A').toUpperCase());
      const safeIdx = correctIdx >= 0 && correctIdx <= 3 ? correctIdx : 0;

      return {
        id: `${testId}-q${idx + 1}`,
        questionNumber: idx + 1,
        questionText: String(q.questionText || '').trim(),
        options: isPrelims
          ? (Array.isArray(q.options) && q.options.length === 4 ? q.options : ['A', 'B', 'C', 'D'])
          : undefined,
        correctOptionIndex: isPrelims ? safeIdx : undefined,
        correctAnswer: isPrelims ? (['A', 'B', 'C', 'D'][safeIdx] as 'A' | 'B' | 'C' | 'D') : undefined,
        explanation: q.explanation ? String(q.explanation) : undefined,
        marks: isPrelims ? 2 : Number(q.marks) || 15,
        wordLimit: isPrelims ? undefined : Number(q.wordLimit) || 250,
        modelAnswer: q.modelAnswer ? String(q.modelAnswer) : undefined,
        subject: req.subject,
        paper: req.paperType,
        topic: q.topic ? String(q.topic) : req.topic || req.subject,
        difficulty: q.difficulty === 'easy' || q.difficulty === 'hard' ? q.difficulty : 'medium',
      };
    });

    const totalMarks = questions.reduce((sum, q) => sum + (q.marks || (isPrelims ? 2 : 15)), 0);
    const newTest: AdminMockTest = {
      id: testId,
      title: (req.title?.trim() || parsed.title || `${req.subject} ${req.category} Test`).trim(),
      category: req.category,
      prelimsType: isPrelims ? (req.paperType.toUpperCase().includes('CSAT') ? 'CSAT' : 'GS') : undefined,
      paperType: req.paperType,
      subject: req.subject,
      topic: req.topic || req.subject,
      year: new Date().getFullYear(),
      totalQuestions: questions.length,
      durationMinutes: isPrelims ? Math.max(10, questions.length * 2) : Math.max(15, questions.length * 10),
      totalMarks,
      negativeMarksPerWrong: isPrelims ? 0.66 : 0,
      requiredPlan: req.requiredPlan || 'Free',
      scheduledDate: getTodayDate(),
      isLive: Boolean(req.publishLive),
      questions,
      createdAt: new Date().toISOString(),
    };

    db.update((draft) => {
      draft.testSeries.unshift(newTest);
    });

    const finishedRun: AgentRunLog = {
      ...runLog,
      finishedAt: new Date().toISOString(),
      status: 'completed',
      summary: `Generated "${newTest.title}" with ${questions.length} ${req.category} questions (${newTest.isLive ? 'Live' : 'Draft'}).`,
      itemsGenerated: questions.length,
      createdIds: [newTest.id],
    };
    recordRunLog(finishedRun);

    return { run: finishedRun, test: newTest };
  } catch (err: any) {
    const failedRun: AgentRunLog = {
      ...runLog,
      finishedAt: new Date().toISOString(),
      status: 'failed',
      summary: err?.message || 'Test Series Agent failed',
      error: err?.message || String(err),
    };
    recordRunLog(failedRun);
    throw err;
  }
}

// ============================================================================
// 2. NOTUTORR AI AGENT (AI-03)
// ============================================================================
export async function runNotutorrAiAgent(req: NotutorrAiAgentRunRequest): Promise<{
  run: AgentRunLog;
  audit: NotutorrAiAuditResult;
}> {
  const runId = `ai-run-${Date.now()}`;
  const startedAt = new Date().toISOString();
  const runLog: AgentRunLog = {
    id: runId,
    agentId: 'notutorr-ai-agent',
    startedAt,
    status: 'running',
    summary: `Running Notutorr AI Knowledge & Quality Audit (${req.focusArea})...`,
    itemsFetched: 0,
    itemsGenerated: 0,
    createdIds: [],
  };
  recordRunLog(runLog);

  try {
    const ai = getGeminiClient();
    const state = db.get();
    const recentCa = (state.currentAffairs || []).slice(0, 15);
    const totalCa = (state.currentAffairs || []).length;
    const totalTests = (state.testSeries || []).length;
    runLog.itemsFetched = recentCa.length;

    const prompt = `You are the Notutorr AI Agent — the internal quality & knowledge-engine auditor for the Notutorr UPSC CSE platform (Avish AI Tutor).

Focus Mode: ${req.focusArea}
Optional Topic Query: ${req.topicQuery || 'General platform audit'}

Platform Snapshot:
- Total Current Affairs Capsules: ${totalCa}
- Total Test Series Papers: ${totalTests}
- Recent Current Affairs Topics:
${recentCa.map((c) => `- [${c.gsPaper}] ${c.title} (${c.subject || 'General'})`).join('\n') || 'None'}

Task:
Analyze the recent Current Affairs topics and UPSC syllabus coverage, identify high-yield Knowledge Engine brief gaps that Avish AI Tutor should have ready for students, and provide actionable maintenance recommendations.

Return ONLY valid JSON (no markdown fences):
{
  "summary": "2-3 sentence executive summary of AI Tutor & knowledge readiness",
  "gapTopics": ["Topic 1 needing a structured Knowledge Brief", "Topic 2", "Topic 3", "Topic 4"],
  "recommendations": [
    "Actionable recommendation 1 for AI Tutor / Knowledge Engine",
    "Actionable recommendation 2",
    "Actionable recommendation 3"
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.25,
      },
    });

    const raw = (response.text || '').trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(raw) as {
      summary?: string;
      gapTopics?: string[];
      recommendations?: string[];
    };

    const audit: NotutorrAiAuditResult = {
      checkedAt: new Date().toISOString(),
      geminiConnected: true,
      totalKnowledgeBriefs: totalCa + totalTests,
      totalCurrentAffairs: totalCa,
      gapTopics: Array.isArray(parsed.gapTopics) ? parsed.gapTopics : [],
      recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
      summary: parsed.summary || 'Notutorr AI Knowledge Audit completed.',
    };

    const finishedRun: AgentRunLog = {
      ...runLog,
      finishedAt: new Date().toISOString(),
      status: 'completed',
      summary: audit.summary,
      itemsGenerated: audit.gapTopics.length + audit.recommendations.length,
      createdIds: [],
    };
    recordRunLog(finishedRun, { lastAiAudit: audit });

    return { run: finishedRun, audit };
  } catch (err: any) {
    const failedRun: AgentRunLog = {
      ...runLog,
      finishedAt: new Date().toISOString(),
      status: 'failed',
      summary: err?.message || 'Notutorr AI Agent audit failed',
      error: err?.message || String(err),
    };
    recordRunLog(failedRun);
    throw err;
  }
}

// ============================================================================
// 3. MENTORSHIP AI AGENT (MN-04)
// ============================================================================
export async function runMentorshipAgent(req: MentorshipAgentRunRequest): Promise<{
  run: AgentRunLog;
  plan: MentorshipPlanResult;
}> {
  const daysHorizon = Math.min(14, Math.max(3, Number(req.daysHorizon) || 7));
  const runId = `mn-run-${Date.now()}`;
  const startedAt = new Date().toISOString();
  const runLog: AgentRunLog = {
    id: runId,
    agentId: 'mentorship-agent',
    startedAt,
    status: 'running',
    summary: `Building ${daysHorizon}-day mentorship plan (${req.focusGoal})...`,
    itemsFetched: 0,
    itemsGenerated: 0,
    createdIds: [],
  };
  recordRunLog(runLog);

  try {
    const ai = getGeminiClient();
    const state = db.get();
    const aspirants = state.aspirants || [];
    const activeAspirants = aspirants.filter((a) => a.membership?.status === 'Active').length;
    const paidAspirants = aspirants.filter((a) => a.membership?.plan && a.membership.plan !== 'Free').length;

    const selectedAspirant =
      req.aspirantId && req.aspirantId !== 'cohort'
        ? aspirants.find((a) => a.id === req.aspirantId)
        : undefined;

    const targetLabel = selectedAspirant
      ? `${selectedAspirant.name} (${selectedAspirant.membership?.plan || 'Free'})`
      : `All Aspirants Cohort (${aspirants.length} total)`;

    runLog.itemsFetched = aspirants.length;

    const recentCaTitles = (state.currentAffairs || [])
      .slice(0, 6)
      .map((c) => `${c.gsPaper}: ${c.title}`)
      .join('; ');

    const prompt = `You are the Notutorr Mentorship AI Agent — a senior UPSC CSE mentor.

Target: ${targetLabel}
${
  selectedAspirant
    ? `Aspirant Profile: Plan=${selectedAspirant.membership?.plan || 'Free'}, Status=${selectedAspirant.membership?.status || 'Active'}, Joined=${selectedAspirant.membership?.joinedDate || selectedAspirant.enrolledDate || 'N/A'}`
    : `Cohort Stats: Total=${aspirants.length}, Active=${activeAspirants}, Paid=${paidAspirants}`
}
Mentorship Goal: ${req.focusGoal || 'Prelims + Mains balanced revision and daily answer writing'}
Horizon: ${daysHorizon} days
Recent Platform Current Affairs: ${recentCaTitles || 'General UPSC Current Affairs'}

Return ONLY valid JSON (no markdown fences):
{
  "insights": [
    "Key mentorship observation 1",
    "Key mentorship observation 2",
    "Key mentorship observation 3"
  ],
  "actionPlan": [
    { "day": "Day 1", "focus": "Subject / Paper", "task": "Specific actionable study + PYQ + CA task" }
  ],
  "nudgeMessage": "Short motivating 2-sentence mentor nudge message ready to send to the student/cohort"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.35,
      },
    });

    const raw = (response.text || '').trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(raw) as {
      insights?: string[];
      actionPlan?: Array<{ day: string; focus: string; task: string }>;
      nudgeMessage?: string;
    };

    const plan: MentorshipPlanResult = {
      generatedAt: new Date().toISOString(),
      targetLabel,
      cohortStats: {
        totalAspirants: aspirants.length,
        activeAspirants,
        paidAspirants,
      },
      insights: Array.isArray(parsed.insights) ? parsed.insights : [],
      actionPlan: Array.isArray(parsed.actionPlan) ? parsed.actionPlan.slice(0, daysHorizon) : [],
      nudgeMessage: parsed.nudgeMessage || 'Stay consistent with daily Current Affairs and 2 Mains answers!',
    };

    const finishedRun: AgentRunLog = {
      ...runLog,
      finishedAt: new Date().toISOString(),
      status: 'completed',
      summary: `Generated ${plan.actionPlan.length}-day mentorship plan for ${targetLabel}.`,
      itemsGenerated: plan.actionPlan.length,
      createdIds: [],
    };
    recordRunLog(finishedRun, { lastMentorshipPlan: plan });

    return { run: finishedRun, plan };
  } catch (err: any) {
    const failedRun: AgentRunLog = {
      ...runLog,
      finishedAt: new Date().toISOString(),
      status: 'failed',
      summary: err?.message || 'Mentorship AI Agent failed',
      error: err?.message || String(err),
    };
    recordRunLog(failedRun);
    throw err;
  }
}
