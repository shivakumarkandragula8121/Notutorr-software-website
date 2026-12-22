import {
  MyPlanSubject,
  MyPlanChapter,
  ExamComponentType,
  GeneratedScheduleDay,
  SavedStudyPlan,
  CustomPlanDraft,
  DailySubTask,
  ScheduleCategory,
} from '../types/myPlan';
import { apiClient } from './apiClient';
import { ExamId, normalizeExamId } from '../types/examination';
import { APPSC_SYLLABUS_CATALOG, TGPSC_SYLLABUS_CATALOG } from '../data/examStudyCatalog';
import { buildCompleteUpsc10MonthDraft, buildCompleteUpsc10MonthSchedule } from '../data/upsc10MonthPlan';

const STORAGE_KEY_PLANS = 'notutorr_my_plans_v1';
export const MY_PLAN_UPDATED_EVENT = 'notutorr:myplan_updated';

export const PREDEFINED_UPSC_SUBJECTS = [
  'Polity',
  'History',
  'Geography',
  'Economy',
  'Environment',
  'Science & Technology',
  'Art & Culture',
  'International Relations',
  'Ethics',
  'Society',
  'Governance',
  'Social Justice',
  'Internal Security',
  'Disaster Management',
  'Essay',
  'Current Affairs',
] as const;

export const SAMPLE_CHAPTERS_BY_SUBJECT: Record<string, string[]> = {
  Polity: [
    'Historical Background & Making of Constitution',
    'Preamble, Fundamental Rights & DPSP',
    'Parliament, State Legislatures & Legislative Procedures',
    'Union & State Executive (President, PM, Governor)',
    'Supreme Court, High Courts & Judicial Review',
    'Federalism, Centre-State Relations & Panchayati Raj',
    'Constitutional & Statutory Bodies (ECI, CAG, UPSC)',
  ],
  History: [
    'Indus Valley, Vedic Age & Mauryan Empire',
    'Gupta Period, Bhakti & Sufi Movements',
    'Advent of Europeans & British Expansion',
    'Revolt of 1857 & Socio-Religious Reforms',
    'Indian National Movement (1885–1919)',
    'Gandhian Era & Mass Struggles (1919–1947)',
  ],
  Geography: [
    'Geomorphology, Earthquakes & Volcanoes',
    'Climatology, Monsoon Mechanism & Cyclones',
    'Oceanography & Marine Resources',
    'Indian Physiography, Drainage & Soils',
    'Indian Agriculture, Cropping Patterns & Minerals',
  ],
  Economy: [
    'National Income Accounting & Growth Indicators',
    'Monetary Policy, RBI & Banking Reforms',
    'Fiscal Policy, Union Budget & Taxation',
    'Inclusive Growth, Poverty & Employment',
    'External Sector, Balance of Payments & WTO',
  ],
  Environment: [
    'Ecology, Ecosystems & Biodiversity Conservation',
    'Protected Area Network (National Parks & Biosphere)',
    'Climate Change, UNFCCC & International Treaties',
    'Environmental Impact Assessment & Pollution Laws',
  ],
  'Science & Technology': [
    'Space Technology, ISRO Missions & Orbits',
    'Biotechnology, CRISPR & Health Innovations',
    'IT, AI, Quantum Computing & Cybersecurity',
    'Defence Technology & Indigenization',
  ],
  'Art & Culture': [
    'Indian Architecture (Temple, Cave & Indo-Islamic)',
    'Classical Dances, Music & Paintings',
    'Indian Literature, Philosophy & UNESCO Heritage',
  ],
  'International Relations': [
    'India and Its Neighbourhood Policy',
    'Bilateral Relations (USA, Russia, EU, Japan)',
    'Multilateral Groupings (UN, BRICS, G20, QUAD)',
  ],
  Ethics: [
    'Ethics & Human Interface, Attitude & Aptitude',
    'Emotional Intelligence & Moral Thinkers',
    'Probity in Governance & Case Studies',
  ],
  Society: [
    'Salient Features of Indian Society & Diversity',
    'Role of Women, Population & Urbanization',
    'Social Empowerment, Communalism & Secularism',
  ],
  Governance: [
    'Transparency, Accountability, RTI & Citizen Charters',
    'e-Governance Models & Role of Civil Services',
  ],
  'Social Justice': [
    'Welfare Schemes for Vulnerable Sections',
    'Health, Education & Human Resource Development',
  ],
  'Internal Security': [
    'Left-Wing Extremism, Insurgency & Border Management',
    'Cybersecurity, Money Laundering & Disaster Response',
  ],
  'Disaster Management': [
    'NDMA Framework, Sendai Framework & Mitigation',
    'Urban Floods, Earthquakes & Heatwave Preparedness',
  ],
  Essay: [
    'Philosophical & Abstract Essay Frameworks',
    'Socio-Economic & Governance Essay Practice',
  ],
  'Current Affairs': [
    'Monthly PIB, Economic & Policy Compilations',
    'Supreme Court Judgments & International Summits',
  ],
};

export function createSampleChaptersForSubject(subjectName: string, count?: number, examId?: ExamId): MyPlanChapter[] {
  const examChapters =
    examId === 'APPSC_GROUP_1'
      ? APPSC_SYLLABUS_CATALOG.chaptersBySubject[subjectName]
      : examId === 'TGPSC_GROUP_1'
        ? TGPSC_SYLLABUS_CATALOG.chaptersBySubject[subjectName]
        : undefined;
  const templates = examChapters || SAMPLE_CHAPTERS_BY_SUBJECT[subjectName] || [
    `${subjectName} — Core Foundations`,
    `${subjectName} — Conceptual Framework & PYQs`,
    `${subjectName} — Mains Answer Practice`,
    `${subjectName} — High-Yield Revision`,
  ];
  const targetCount = count && count > 0 ? count : templates.length;
  const chapters: MyPlanChapter[] = [];
  for (let i = 0; i < targetCount; i++) {
    const title = templates[i] || `${subjectName} — Chapter ${i + 1}`;
    chapters.push({
      id: `ch-${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${i}`,
      title,
      priority: i === 0 ? 'High' : i % 2 === 0 ? 'Medium' : 'Low',
      difficulty: i % 3 === 0 ? 'Hard' : i % 2 === 0 ? 'Medium' : 'Easy',
    });
  }
  return chapters;
}

export function addDaysIso(startDateStr: string, offsetDays: number): string {
  const d = new Date(`${startDateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) {
    const now = new Date();
    now.setDate(now.getDate() + offsetDays);
    return now.toISOString().split('T')[0];
  }
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

export function generateScheduleFromDraft(draft: CustomPlanDraft): GeneratedScheduleDay[] {
  const isUpscTenMonth =
    (!draft.examId || draft.examId === 'UPSC') &&
    Number(draft.totalDays) === 300 &&
    (draft.name.includes('10-Month') || draft.name.includes('Notutorr'));
  if (isUpscTenMonth) {
    return buildCompleteUpsc10MonthSchedule(draft, addDaysIso);
  }

  const totalDays = Math.max(7, Math.min(540, Number(draft.totalDays) || 120));
  const allChapters: Array<{ subject: string; chapterName: string; priority: string }> = [];

  for (const subj of draft.subjects) {
    if (subj.chapters.length === 0) {
      allChapters.push({ subject: subj.name, chapterName: `${subj.name} Core Overview`, priority: 'Medium' });
    } else {
      for (const ch of subj.chapters) {
        allChapters.push({ subject: subj.name, chapterName: ch.title, priority: ch.priority });
      }
    }
  }

  if (allChapters.length === 0) {
    allChapters.push({ subject: 'Polity', chapterName: 'Constitutional Framework', priority: 'High' });
  }

  const hasPrelims = draft.examComponents.includes('Prelims');
  const hasMains = draft.examComponents.includes('Mains');
  const hasEssay = draft.examComponents.includes('Essay');

  const schedule: GeneratedScheduleDay[] = [];
  let chIdx = 0;

  for (let day = 1; day <= totalDays; day++) {
    const date = addDaysIso(draft.startDate, day - 1);
    const weekNumber = Math.ceil(day / 7);
    const monthNumber = Math.ceil(day / 30);
    const dayOfWeek = ((day - 1) % 7) + 1; // 1..7

    let category: ScheduleCategory = hasPrelims ? 'Prelims' : 'Mains';
    let subject = '';
    let chapterName = '';
    const subTasks: DailySubTask[] = [];

    if (day % 30 === 0 || (day >= 100 && day % 21 === 0)) {
      category = 'Mock Test';
      subject = 'Full-Length Simulation';
      chapterName = `Full Mock Test (Cumulative Syllabus — Month ${monthNumber})`;
      subTasks.push(
        { id: `st-${day}-1`, label: 'Attempt Full Timed Mock Test (Real Exam Pattern)', type: 'mock', completed: false },
        { id: `st-${day}-2`, label: 'Analyze wrong answers & update error log', type: 'revision', completed: false }
      );
    } else if (day % 14 === 0) {
      category = 'Buffer';
      subject = 'Buffer & Catch-Up';
      chapterName = 'Backlog Clearance & Weak Topic Consolidation';
      subTasks.push(
        { id: `st-${day}-1`, label: 'Clear any pending chapters from the last 2 weeks', type: 'revision', completed: false },
        { id: `st-${day}-2`, label: 'Revise short notes & flashcards', type: 'revision', completed: false }
      );
    } else if (dayOfWeek === 7) {
      category = 'Revision';
      subject = `Week ${weekNumber} Revision`;
      chapterName = `Weekly Cumulative Revision & 200-Mark Test`;
      subTasks.push(
        { id: `st-${day}-1`, label: `Revise all Week ${weekNumber} completed chapters`, type: 'revision', completed: false },
        { id: `st-${day}-2`, label: 'Attempt Weekly 200-Mark Prelims + Mains Test', type: 'mock', completed: false }
      );
    } else if (hasEssay && dayOfWeek === 6 && weekNumber % 2 === 0) {
      category = 'Essay';
      subject = 'Essay';
      chapterName = `Essay Writing Practice — Philosophical & Socio-Economic Theme`;
      const essayLabel =
        draft.examId === 'APPSC_GROUP_1'
          ? 'Brainstorm & write 1 full-length APPSC Group I Essay'
          : draft.examId === 'TGPSC_GROUP_1'
            ? 'Brainstorm & write 1 full-length TGPSC Group I Essay'
            : 'Brainstorm & write 1 full-length UPSC Essay (1000–1200 words)';
      subTasks.push(
        { id: `st-${day}-1`, label: essayLabel, type: 'essay', completed: false },
        { id: `st-${day}-2`, label: 'Revise quotes, anecdotes & case studies', type: 'revision', completed: false }
      );
    } else {
      const item = allChapters[chIdx % allChapters.length];
      chIdx++;
      subject = item.subject;
      chapterName = item.chapterName;

      const mainsHeavy = ['Ethics', 'Society', 'Governance', 'Social Justice', 'Internal Security', 'Disaster Management', 'International Relations'];
      category = mainsHeavy.includes(subject) ? 'Mains' : hasPrelims && day % 2 === 1 ? 'Prelims' : hasMains ? 'Mains' : 'Prelims';

      subTasks.push({
        id: `st-${day}-1`,
        label: `Complete chapter: ${chapterName}`,
        type: 'chapter',
        timeSlot: '06:30 AM – 09:30 AM',
        durationMinutes: 180,
        completed: false,
      });
      if (hasPrelims) {
        subTasks.push({
          id: `st-${day}-2`,
          label: `Solve 25 Prelims MCQs on ${subject}`,
          type: 'prelims_mcq',
          timeSlot: '10:30 AM – 11:30 AM',
          durationMinutes: 60,
          completed: false,
        });
      }
      if (hasMains) {
        subTasks.push({
          id: `st-${day}-3`,
          label: `Write 2 Mains Answers (150/250 words) on ${subject}`,
          type: 'mains_answer',
          timeSlot: '04:00 PM – 05:30 PM',
          durationMinutes: 90,
          completed: false,
        });
      }
      subTasks.push({
        id: `st-${day}-4`,
        label: '15-min end-of-day active recall revision',
        type: 'revision',
        timeSlot: '09:00 PM – 09:30 PM',
        durationMinutes: 30,
        completed: false,
      });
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
      subTasks,
    });
  }

  return schedule;
}

export function buildNotutorr10MonthDraft(startDate?: string): CustomPlanDraft {
  return buildCompleteUpsc10MonthDraft(startDate);
}

class MyPlanStorageService {
  private syncTimers: Record<string, ReturnType<typeof setTimeout>> = {};

  private notify() {
    window.dispatchEvent(new CustomEvent(MY_PLAN_UPDATED_EVENT));
  }

  async hydrateFromBackend(): Promise<void> {
    try {
      const res = await apiClient.get<{ success: boolean; plans: SavedStudyPlan[] }>('/study-plans');
      if (res?.success && Array.isArray(res.plans) && res.plans.length > 0) {
        localStorage.setItem(STORAGE_KEY_PLANS, JSON.stringify(res.plans));
        this.notify();
      }
    } catch {
      // Fallback to localStorage when offline
    }
  }

  private schedulePlanSync(plan: SavedStudyPlan): void {
    if (this.syncTimers[plan.id]) clearTimeout(this.syncTimers[plan.id]);
    this.syncTimers[plan.id] = setTimeout(() => {
      apiClient.put(`/study-plans/${encodeURIComponent(plan.id)}`, { plan }).catch(() => {});
    }, 400);
  }

  getAllPlans(examId?: ExamId): SavedStudyPlan[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PLANS);
      if (!raw) return [];
      const all: SavedStudyPlan[] = JSON.parse(raw);
      if (!examId) return all;
      const target = normalizeExamId(examId);
      return all.filter((p) => normalizeExamId(p.examId) === target);
    } catch {
      return [];
    }
  }

  saveAllPlans(plans: SavedStudyPlan[]): void {
    localStorage.setItem(STORAGE_KEY_PLANS, JSON.stringify(plans));
    this.notify();
  }

  getActivePlan(examId?: ExamId): SavedStudyPlan | null {
    const plans = this.getAllPlans(examId);
    return plans.find((p) => p.status === 'active') || plans.find((p) => p.status === 'paused') || null;
  }

  getExamProgressSummary(examId: ExamId): {
    activePlanName: string | null;
    totalDays: number;
    completedDays: number;
    pendingDays: number;
    completionPercent: number;
    streakDays: number;
  } {
    const plan = this.getActivePlan(examId);
    if (!plan) {
      return {
        activePlanName: null,
        totalDays: 0,
        completedDays: 0,
        pendingDays: 0,
        completionPercent: 0,
        streakDays: 0,
      };
    }
    const totalDays = plan.schedule.length;
    const completedDays = plan.schedule.filter((d) => d.completed).length;
    let streakDays = 0;
    for (let i = plan.schedule.length - 1; i >= 0; i--) {
      if (plan.schedule[i].completed) streakDays++;
      else if (streakDays > 0) break;
    }
    return {
      activePlanName: plan.name,
      totalDays,
      completedDays,
      pendingDays: Math.max(0, totalDays - completedDays),
      completionPercent: totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0,
      streakDays,
    };
  }

  activateNewPlan(plan: SavedStudyPlan): SavedStudyPlan {
    const targetExam = normalizeExamId(plan.examId);
    const existing = this.getAllPlans().map((p) => {
      if (normalizeExamId(p.examId) === targetExam && (p.status === 'active' || p.status === 'paused')) {
        return { ...p, status: 'archived' as const };
      }
      return p;
    });
    const activePlan: SavedStudyPlan = {
      ...plan,
      examId: targetExam,
      status: 'active',
      personalNotes: plan.personalNotes || {},
      updatedAt: new Date().toISOString(),
    };
    this.saveAllPlans([activePlan, ...existing]);
    apiClient.post('/study-plans/activate', { plan: activePlan }).catch(() => {});
    return activePlan;
  }

  updatePlan(updated: SavedStudyPlan): void {
    const next = { ...updated, updatedAt: new Date().toISOString() };
    const plans = this.getAllPlans().map((p) => (p.id === next.id ? next : p));
    this.saveAllPlans(plans);
    this.schedulePlanSync(next);
  }

  pausePlan(planId: string): void {
    const plans = this.getAllPlans().map((p) => {
      if (p.id !== planId) return p;
      const next = { ...p, status: 'paused' as const, updatedAt: new Date().toISOString() };
      this.schedulePlanSync(next);
      return next;
    });
    this.saveAllPlans(plans);
  }

  resumePlan(planId: string): void {
    const all = this.getAllPlans();
    const targetPlan = all.find((p) => p.id === planId);
    const targetExam = normalizeExamId(targetPlan?.examId);
    const plans = all.map((p) => {
      if (p.id === planId) {
        const next = { ...p, status: 'active' as const, updatedAt: new Date().toISOString() };
        this.schedulePlanSync(next);
        return next;
      }
      if (normalizeExamId(p.examId) === targetExam && p.status === 'active') {
        return { ...p, status: 'archived' as const };
      }
      return p;
    });
    this.saveAllPlans(plans);
  }

  switchPlan(planId: string): void {
    this.resumePlan(planId);
  }

  deletePlan(planId: string): void {
    const remaining = this.getAllPlans().filter((p) => p.id !== planId);
    this.saveAllPlans(remaining);
    apiClient.delete(`/study-plans/${encodeURIComponent(planId)}`).catch(() => {});
  }

  saveDayNotes(planId: string, dayId: string, note: string): void {
    const plans = this.getAllPlans().map((p) => {
      if (p.id !== planId) return p;
      const next: SavedStudyPlan = {
        ...p,
        personalNotes: { ...(p.personalNotes || {}), [dayId]: note },
        updatedAt: new Date().toISOString(),
      };
      this.schedulePlanSync(next);
      return next;
    });
    this.saveAllPlans(plans);
  }

  toggleDayCompleted(planId: string, dayId: string): void {
    const plans = this.getAllPlans().map((p) => {
      if (p.id !== planId) return p;
      const schedule = p.schedule.map((d) => {
        if (d.id !== dayId) return d;
        const nextCompleted = !d.completed;
        return {
          ...d,
          completed: nextCompleted,
          status: nextCompleted ? ('Completed' as const) : ('Pending' as const),
          subTasks: d.subTasks.map((st) => ({ ...st, completed: nextCompleted })),
        };
      });
      const next = { ...p, schedule, updatedAt: new Date().toISOString() };
      this.schedulePlanSync(next);
      return next;
    });
    this.saveAllPlans(plans);
  }

  toggleSubTask(planId: string, dayId: string, subTaskId: string): void {
    const plans = this.getAllPlans().map((p) => {
      if (p.id !== planId) return p;
      const schedule = p.schedule.map((d) => {
        if (d.id !== dayId) return d;
        const subTasks = d.subTasks.map((st) =>
          st.id === subTaskId ? { ...st, completed: !st.completed } : st
        );
        const allDone = subTasks.length > 0 && subTasks.every((st) => st.completed);
        return {
          ...d,
          subTasks,
          completed: allDone,
          status: allDone ? ('Completed' as const) : ('Pending' as const),
        };
      });
      const next = { ...p, schedule, updatedAt: new Date().toISOString() };
      this.schedulePlanSync(next);
      return next;
    });
    this.saveAllPlans(plans);
  }

  /**
   * Redistributes missed/pending past-due tasks forward into upcoming Buffer/Revision or remaining days.
   */
  rescheduleMissedTasks(planId: string): { movedCount: number } {
    const today = new Date().toISOString().split('T')[0];
    let movedCount = 0;
    const plans = this.getAllPlans().map((p) => {
      if (p.id !== planId) return p;
      const missedItems: Array<{ subject: string; chapterName: string }> = [];
      const updatedSchedule = p.schedule.map((d) => {
        if (d.date < today && !d.completed) {
          movedCount++;
          missedItems.push({ subject: d.subject, chapterName: d.chapterName });
          return {
            ...d,
            status: 'Completed' as const,
            completed: true,
            chapterName: `${d.chapterName} (Rescheduled Forward)`,
          };
        }
        return d;
      });

      if (missedItems.length > 0) {
        let mIdx = 0;
        for (let i = 0; i < updatedSchedule.length && mIdx < missedItems.length; i++) {
          const d = updatedSchedule[i];
          if (d.date >= today && !d.completed) {
            const missed = missedItems[mIdx++];
            updatedSchedule[i] = {
              ...d,
              subTasks: [
                ...d.subTasks,
                {
                  id: `st-resched-${Date.now()}-${mIdx}`,
                  label: `[Rescheduled] ${missed.subject}: ${missed.chapterName}`,
                  type: 'chapter',
                  completed: false,
                },
              ],
            };
          }
        }
      }

      const next = { ...p, schedule: updatedSchedule, updatedAt: new Date().toISOString() };
      this.schedulePlanSync(next);
      return next;
    });
    this.saveAllPlans(plans);
    return { movedCount };
  }

  calculateCurrentStudyDayIndex(plan: SavedStudyPlan | null): number {
    if (!plan || plan.schedule.length === 0) return 0;
    const todayStr = new Date().toISOString().split('T')[0];
    const startMs = new Date(`${plan.startDate}T00:00:00`).getTime();
    const todayMs = new Date(`${todayStr}T00:00:00`).getTime();
    if (!Number.isFinite(startMs) || !Number.isFinite(todayMs)) return 0;
    const diffDays = Math.floor((todayMs - startMs) / (1000 * 60 * 60 * 24));
    if (diffDays <= 0) return 0;
    if (diffDays >= plan.schedule.length) return plan.schedule.length - 1;
    return diffDays;
  }

  getMissedDaysCount(plan: SavedStudyPlan | null): number {
    if (!plan) return 0;
    const todayStr = new Date().toISOString().split('T')[0];
    return plan.schedule.filter((d) => d.date < todayStr && !d.completed).length;
  }

  getTodaySchedule(plan: SavedStudyPlan | null): GeneratedScheduleDay | null {
    if (!plan || plan.schedule.length === 0) return null;
    const idx = this.calculateCurrentStudyDayIndex(plan);
    return plan.schedule[idx] || plan.schedule[0];
  }
}

export const myPlanStorage = new MyPlanStorageService();
