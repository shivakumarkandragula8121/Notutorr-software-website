import { apiClient } from './apiClient';
import type {
  LearningPath,
  PracticeSession,
  ProficiencyLevel,
  SkillCategory,
  SkillItem,
  SkillMilestone,
  SkillReminder,
  SkillResource,
  SkillsBootstrapPayload,
} from '../types/skillsWorkspace';

const CACHE_KEY = 'notutorr_skills_workspace_v2';

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Communication Skills',
  'Critical Thinking',
  'Analytical Skills',
  'Digital & Technical Skills',
  'Leadership & Management',
  'Creative Skills',
  'Personal Effectiveness',
  'Research Skills',
  'Language Skills',
  'Other',
];

export const PROFICIENCY_LEVELS: ProficiencyLevel[] = [
  'Beginner',
  'Elementary',
  'Intermediate',
  'Advanced',
  'Mastery',
];

export const SKILL_ICON_PRESETS = [
  '🎯', '🎤', '🧠', '📊', '💻', '🧭', '✍️', '⏱️', '📚', '🗣️', '⚡', '🌱', '🔍', '🎨', '🤝', '🏛️',
];

export interface ExploreSkillCatalogItem {
  id: string;
  name: string;
  group: 'COMMUNICATION' | 'INTELLECTUAL' | 'DIGITAL' | 'LEADERSHIP' | 'PERSONAL EFFECTIVENESS' | 'CREATIVE';
  category: SkillCategory;
  icon: string;
  description: string;
  difficulty: ProficiencyLevel;
  estimatedDuration: string;
  suggestedMilestones: Array<{ stageTitle: string; description: string; tasks: string[] }>;
}

export const EXPLORE_SKILLS_CATALOG: ExploreSkillCatalogItem[] = [
  // COMMUNICATION
  {
    id: 'cat-public-speaking',
    name: 'Public Speaking',
    group: 'COMMUNICATION',
    category: 'Communication Skills',
    icon: '🎤',
    description: 'Command rooms with clear structure, voice modulation, and confident delivery.',
    difficulty: 'Intermediate',
    estimatedDuration: '6–8 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Fundamentals', description: 'Core principles & structure', tasks: ['Understand communication principles', 'Learn speech structure', 'Understand voice modulation'] },
      { stageTitle: 'Stage 2: Foundation Practice', description: 'Short speaking drills', tasks: ['Speak for two minutes', 'Record a practice video', 'Improve body language'] },
      { stageTitle: 'Stage 3: Intermediate', description: 'Longer & impromptu delivery', tasks: ['Deliver five-minute speeches', 'Participate in discussions', 'Practise impromptu speaking'] },
      { stageTitle: 'Stage 4: Advanced', description: 'Structured presentations & Q&A', tasks: ['Deliver structured presentations', 'Handle audience questions', 'Conduct mock speeches'] },
      { stageTitle: 'Stage 5: Mastery', description: 'Full-length keynote', tasks: ['Deliver a fifteen-minute presentation', 'Evaluate performance', 'Complete a final practical assessment'] },
    ],
  },
  {
    id: 'cat-english-comm',
    name: 'English Communication',
    group: 'COMMUNICATION',
    category: 'Language Skills',
    icon: '🗣️',
    description: 'Build articulate, precise spoken and written English for interviews and essays.',
    difficulty: 'Beginner',
    estimatedDuration: '8 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Clarity & Vocabulary', description: 'Active vocabulary & grammar precision', tasks: ['Read 1 editorial daily and note 5 phrases', 'Practise crisp sentence framing'] },
      { stageTitle: 'Stage 2: Spoken Fluency', description: 'Think & speak without hesitation', tasks: ['Record 3-minute daily summaries', 'Eliminate filler words'] },
      { stageTitle: 'Stage 3: Interview & Panel Readiness', description: 'Formal articulation under pressure', tasks: ['Simulate 10-minute Q&A responses', 'Refine tone and pacing'] },
    ],
  },
  {
    id: 'cat-debate',
    name: 'Debate',
    group: 'COMMUNICATION',
    category: 'Communication Skills',
    icon: '⚖️',
    description: 'Construct balanced arguments, anticipate counterpoints, and defend positions.',
    difficulty: 'Intermediate',
    estimatedDuration: '5 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Argumentation', description: 'Claim, evidence, and warrant', tasks: ['Break down 5 editorial arguments', 'Practise steel-manning opposing views'] },
      { stageTitle: 'Stage 2: Rebuttal & Synthesis', description: 'Respond calmly with facts', tasks: ['Deliver 3-minute structured rebuttals', 'Summarise multi-stakeholder debates'] },
    ],
  },
  {
    id: 'cat-effective-writing',
    name: 'Effective Writing',
    group: 'COMMUNICATION',
    category: 'Communication Skills',
    icon: '✍️',
    description: 'Write concise, persuasive prose with strong openings and logical flow.',
    difficulty: 'Beginner',
    estimatedDuration: '6 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Precision', description: 'Cut fluff and sharpen verbs', tasks: ['Edit 300-word drafts down to 180 words', 'Practise topic sentences'] },
      { stageTitle: 'Stage 2: Structured Essays', description: 'Cohesive multi-paragraph flow', tasks: ['Write 2 structured opinion pieces', 'Review transitions and conclusions'] },
    ],
  },
  {
    id: 'cat-presentation',
    name: 'Presentation Skills',
    group: 'COMMUNICATION',
    category: 'Communication Skills',
    icon: '📽️',
    description: 'Design clear visual narratives and present insights persuasively.',
    difficulty: 'Intermediate',
    estimatedDuration: '4 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Storyboarding', description: 'One idea per slide', tasks: ['Draft a 6-slide narrative outline', 'Replace dense text with key takeaways'] },
      { stageTitle: 'Stage 2: Delivery', description: 'Timed walkthroughs', tasks: ['Rehearse with a 5-minute timer', 'Practise Q&A transitions'] },
    ],
  },
  // INTELLECTUAL
  {
    id: 'cat-critical-thinking',
    name: 'Critical Thinking',
    group: 'INTELLECTUAL',
    category: 'Critical Thinking',
    icon: '🧠',
    description: 'Question assumptions, spot cognitive biases, and evaluate evidence objectively.',
    difficulty: 'Intermediate',
    estimatedDuration: '6 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Bias Awareness', description: 'Identify common fallacies', tasks: ['Study 10 logical fallacies', 'Audit news articles for hidden assumptions'] },
      { stageTitle: 'Stage 2: First-Principles Analysis', description: 'Deconstruct complex policy issues', tasks: ['Analyse 3 policy briefs from first principles', 'Write pros/cons matrices'] },
    ],
  },
  {
    id: 'cat-analytical-reasoning',
    name: 'Analytical Reasoning',
    group: 'INTELLECTUAL',
    category: 'Analytical Skills',
    icon: '🔍',
    description: 'Break down multi-variable problems into clear, testable components.',
    difficulty: 'Intermediate',
    estimatedDuration: '5 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Pattern Recognition', description: 'Structured decomposition', tasks: ['Solve 15 logic & data sets', 'Map cause-and-effect chains'] },
      { stageTitle: 'Stage 2: Synthesis', description: 'Multi-dimensional conclusions', tasks: ['Synthesise 3 case studies into 1-page memos'] },
    ],
  },
  {
    id: 'cat-problem-solving',
    name: 'Problem Solving',
    group: 'INTELLECTUAL',
    category: 'Analytical Skills',
    icon: '🧩',
    description: 'Apply structured frameworks to resolve ambiguous administrative & real-world issues.',
    difficulty: 'Intermediate',
    estimatedDuration: '6 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Problem Framing', description: 'Define root causes clearly', tasks: ['Use 5-Whys on 3 real scenarios', 'Separate symptoms from causes'] },
      { stageTitle: 'Stage 2: Option Evaluation', description: 'Trade-offs & feasibility', tasks: ['Score 3 solutions on impact vs effort', 'Draft an execution plan'] },
    ],
  },
  {
    id: 'cat-research-method',
    name: 'Research Methodology',
    group: 'INTELLECTUAL',
    category: 'Research Skills',
    icon: '📚',
    description: 'Locate primary sources, verify data credibility, and synthesize literature.',
    difficulty: 'Intermediate',
    estimatedDuration: '5 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Source Evaluation', description: 'Primary vs secondary sources', tasks: ['Compare 3 government reports & datasets', 'Build a citation template'] },
      { stageTitle: 'Stage 2: Synthesis Brief', description: 'Evidence-backed notes', tasks: ['Produce a 1,000-word research brief with citations'] },
    ],
  },
  {
    id: 'cat-decision-making',
    name: 'Decision Making',
    group: 'INTELLECTUAL',
    category: 'Critical Thinking',
    icon: '🧭',
    description: 'Make sound, ethical decisions under time pressure and incomplete information.',
    difficulty: 'Advanced',
    estimatedDuration: '4 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Decision Matrices', description: 'Risk & stakeholder mapping', tasks: ['Evaluate 4 ethical case studies', 'Document second-order consequences'] },
      { stageTitle: 'Stage 2: Timed Judgement', description: 'Decide with clarity', tasks: ['Complete 5 timed case simulations'] },
    ],
  },
  // DIGITAL
  {
    id: 'cat-excel',
    name: 'Microsoft Excel',
    group: 'DIGITAL',
    category: 'Digital & Technical Skills',
    icon: '📊',
    description: 'Master formulas, pivot tables, data cleaning, and clear summary charts.',
    difficulty: 'Beginner',
    estimatedDuration: '4 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Core Formulas', description: 'SUMIFS, XLOOKUP, IF', tasks: ['Clean a sample dataset', 'Build 5 summary formulas'] },
      { stageTitle: 'Stage 2: Pivot Tables & Charts', description: 'Visual reporting', tasks: ['Create a dynamic pivot dashboard', 'Format print-ready tables'] },
    ],
  },
  {
    id: 'cat-data-analysis',
    name: 'Data Analysis',
    group: 'DIGITAL',
    category: 'Analytical Skills',
    icon: '📈',
    description: 'Interpret economic surveys, budget tables, and statistical trends accurately.',
    difficulty: 'Intermediate',
    estimatedDuration: '6 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Descriptive Metrics', description: 'Rates, ratios, and distributions', tasks: ['Interpret 3 Economic Survey charts', 'Spot misleading baselines'] },
      { stageTitle: 'Stage 2: Insight Storytelling', description: 'Turn numbers into policy insight', tasks: ['Write 2 data-backed briefs'] },
    ],
  },
  {
    id: 'cat-ai-tools',
    name: 'AI Tools',
    group: 'DIGITAL',
    category: 'Digital & Technical Skills',
    icon: '⚡',
    description: 'Use AI responsibly for research synthesis, structured practice, and verification.',
    difficulty: 'Beginner',
    estimatedDuration: '3 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Prompt Engineering', description: 'Clear context & constraints', tasks: ['Build 5 reusable study prompts', 'Verify outputs against primary sources'] },
      { stageTitle: 'Stage 2: Workflow Integration', description: 'Ethical productivity', tasks: ['Automate note summarization & flashcard drills'] },
    ],
  },
  {
    id: 'cat-basic-coding',
    name: 'Basic Coding',
    group: 'DIGITAL',
    category: 'Digital & Technical Skills',
    icon: '💻',
    description: 'Understand Python & automation fundamentals to solve practical data tasks.',
    difficulty: 'Beginner',
    estimatedDuration: '6 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Foundations', description: 'Variables, loops, functions', tasks: ['Write 5 small Python scripts', 'Parse a CSV file'] },
      { stageTitle: 'Stage 2: Mini Project', description: 'Build a useful utility', tasks: ['Create a simple CLI study tracker'] },
    ],
  },
  {
    id: 'cat-digital-literacy',
    name: 'Digital Literacy',
    group: 'DIGITAL',
    category: 'Digital & Technical Skills',
    icon: '🛡️',
    description: 'Manage digital knowledge, cybersecurity hygiene, and cloud workflows safely.',
    difficulty: 'Beginner',
    estimatedDuration: '3 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Knowledge Hygiene', description: 'Backups & security', tasks: ['Set up password manager & 2FA', 'Organize cloud folder taxonomy'] },
    ],
  },
  // LEADERSHIP
  {
    id: 'cat-leadership',
    name: 'Leadership',
    group: 'LEADERSHIP',
    category: 'Leadership & Management',
    icon: '🏛️',
    description: 'Lead with integrity, clarity of purpose, and calm accountability.',
    difficulty: 'Intermediate',
    estimatedDuration: '6 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Self-Leadership', description: 'Ownership & values', tasks: ['Define personal leadership principles', 'Reflect on 3 leadership case studies'] },
      { stageTitle: 'Stage 2: Leading Groups', description: 'Delegation & trust', tasks: ['Coordinate a peer study group session', 'Gather constructive feedback'] },
    ],
  },
  {
    id: 'cat-team-management',
    name: 'Team Management',
    group: 'LEADERSHIP',
    category: 'Leadership & Management',
    icon: '🤝',
    description: 'Align teams around clear goals, roles, and dependable follow-through.',
    difficulty: 'Intermediate',
    estimatedDuration: '5 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Coordination', description: 'Clear ownership & timelines', tasks: ['Run a structured 15-minute check-in', 'Document shared action items'] },
    ],
  },
  {
    id: 'cat-conflict-resolution',
    name: 'Conflict Resolution',
    group: 'LEADERSHIP',
    category: 'Leadership & Management',
    icon: '🕊️',
    description: 'De-escalate disagreements and find durable, fair compromises.',
    difficulty: 'Intermediate',
    estimatedDuration: '4 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Active Listening', description: 'Separate people from positions', tasks: ['Practise non-defensive paraphrasing', 'Map underlying interests in 2 disputes'] },
    ],
  },
  {
    id: 'cat-negotiation',
    name: 'Negotiation',
    group: 'LEADERSHIP',
    category: 'Leadership & Management',
    icon: '📜',
    description: 'Prepare BATNA, understand stakeholder incentives, and reach win-win outcomes.',
    difficulty: 'Advanced',
    estimatedDuration: '5 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Preparation', description: 'Interests & BATNA', tasks: ['Prepare a negotiation sheet for a mock scenario', 'Practise principled bargaining'] },
    ],
  },
  {
    id: 'cat-strategic-thinking',
    name: 'Strategic Thinking',
    group: 'LEADERSHIP',
    category: 'Leadership & Management',
    icon: '♟️',
    description: 'See long-term patterns, allocate limited resources, and anticipate shifts.',
    difficulty: 'Advanced',
    estimatedDuration: '6 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Systems View', description: 'Long-horizon planning', tasks: ['Draft a 90-day preparation roadmap', 'Identify top 2 bottleneck constraints'] },
    ],
  },
  // PERSONAL EFFECTIVENESS
  {
    id: 'cat-time-management',
    name: 'Time Management',
    group: 'PERSONAL EFFECTIVENESS',
    category: 'Personal Effectiveness',
    icon: '⏱️',
    description: 'Protect deep-work blocks, prioritize high-leverage tasks, and eliminate drift.',
    difficulty: 'Beginner',
    estimatedDuration: '4 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Time Audit', description: 'Track where hours actually go', tasks: ['Log 3 days of study blocks', 'Cut top 2 time leaks'] },
      { stageTitle: 'Stage 2: Weekly Timeboxing', description: 'Sustainable daily rhythm', tasks: ['Plan 2 consecutive weeks with fixed review slots'] },
    ],
  },
  {
    id: 'cat-concentration',
    name: 'Concentration',
    group: 'PERSONAL EFFECTIVENESS',
    category: 'Personal Effectiveness',
    icon: '🎯',
    description: 'Sustain 60–90 minute distraction-free focus sessions consistently.',
    difficulty: 'Beginner',
    estimatedDuration: '4 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Attention Baseline', description: 'Remove friction & notifications', tasks: ['Complete five 45-minute phone-free sessions', 'Track distraction triggers'] },
    ],
  },
  {
    id: 'cat-eq',
    name: 'Emotional Intelligence',
    group: 'PERSONAL EFFECTIVENESS',
    category: 'Personal Effectiveness',
    icon: '💙',
    description: 'Recognize emotional states, regulate stress, and respond with empathy.',
    difficulty: 'Intermediate',
    estimatedDuration: '6 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Self-Regulation', description: 'Pause before reacting', tasks: ['Keep a 7-day trigger & response log', 'Practise empathetic listening'] },
    ],
  },
  {
    id: 'cat-discipline',
    name: 'Discipline',
    group: 'PERSONAL EFFECTIVENESS',
    category: 'Personal Effectiveness',
    icon: '🪨',
    description: 'Build reliable daily execution independent of fleeting motivation.',
    difficulty: 'Beginner',
    estimatedDuration: '5 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Minimum Viable Routine', description: 'Never miss twice', tasks: ['Define a 20-minute non-negotiable floor', 'Complete 14 consecutive days'] },
    ],
  },
  {
    id: 'cat-stress-management',
    name: 'Stress Management',
    group: 'PERSONAL EFFECTIVENESS',
    category: 'Personal Effectiveness',
    icon: '🌿',
    description: 'Maintain composure, sleep quality, and steady energy across long exam cycles.',
    difficulty: 'Beginner',
    estimatedDuration: '4 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Recovery Protocols', description: 'Breathwork & boundaries', tasks: ['Practise 10 minutes of evening wind-down for 7 days', 'Audit sleep consistency'] },
    ],
  },
  // CREATIVE
  {
    id: 'cat-creative-writing',
    name: 'Creative Writing',
    group: 'CREATIVE',
    category: 'Creative Skills',
    icon: '✒️',
    description: 'Express ideas with vivid imagery, voice, and narrative momentum.',
    difficulty: 'Beginner',
    estimatedDuration: '6 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Voice & Observation', description: 'Show, don’t just tell', tasks: ['Write 3 short descriptive vignettes', 'Read and annotate 2 essays'] },
    ],
  },
  {
    id: 'cat-storytelling',
    name: 'Storytelling',
    group: 'CREATIVE',
    category: 'Creative Skills',
    icon: '📖',
    description: 'Frame essays, speeches, and case studies with compelling human arcs.',
    difficulty: 'Intermediate',
    estimatedDuration: '5 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Narrative Arc', description: 'Hook, tension, resolution', tasks: ['Outline 3 real-world stories for essays', 'Deliver a 3-minute story without notes'] },
    ],
  },
  {
    id: 'cat-content-creation',
    name: 'Content Creation',
    group: 'CREATIVE',
    category: 'Creative Skills',
    icon: '🎬',
    description: 'Research, script, and publish educational explainers with clarity.',
    difficulty: 'Beginner',
    estimatedDuration: '5 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Scripting', description: 'Clear hook and structure', tasks: ['Write 2 concise explainer scripts', 'Create visual summary notes'] },
    ],
  },
  {
    id: 'cat-visual-design',
    name: 'Visual Design',
    group: 'CREATIVE',
    category: 'Creative Skills',
    icon: '🎨',
    description: 'Apply hierarchy, spacing, and typography to make diagrams & slides effortless to read.',
    difficulty: 'Beginner',
    estimatedDuration: '4 weeks',
    suggestedMilestones: [
      { stageTitle: 'Stage 1: Layout & Hierarchy', description: 'Contrast, alignment, whitespace', tasks: ['Redesign 3 study mind-maps', 'Limit palette to 2–3 intentional tones'] },
    ],
  },
];

export function generateSuggestedMilestones(
  skillId: string,
  skillName: string,
  category: SkillCategory
): SkillMilestone[] {
  const match = EXPLORE_SKILLS_CATALOG.find(
    (c) => c.name.toLowerCase() === skillName.trim().toLowerCase()
  );
  if (match) {
    return match.suggestedMilestones.map((m, idx) => {
      const mId = `sm-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`;
      return {
        id: mId,
        skillId,
        stageTitle: m.stageTitle,
        description: m.description,
        sortOrder: idx,
        isCompleted: false,
        tasks: m.tasks.map((t, tIdx) => ({
          id: `st-${Date.now()}-${idx}-${tIdx}`,
          milestoneId: mId,
          skillId,
          title: t,
          isCompleted: false,
          sortOrder: tIdx,
        })),
      };
    });
  }

  const genericStages = [
    {
      stageTitle: 'Stage 1: Core Foundations',
      description: `Understand the fundamental principles of ${skillName || category}`,
      tasks: ['Study core concepts and terminology', 'Observe 2 high-quality examples'],
    },
    {
      stageTitle: 'Stage 2: Guided Practice',
      description: 'Apply fundamentals in small, focused drills',
      tasks: ['Complete 3 short practice exercises', 'Note recurring mistakes'],
    },
    {
      stageTitle: 'Stage 3: Independent Application',
      description: 'Perform realistic tasks without scaffolding',
      tasks: ['Complete a full independent session', 'Review and refine output'],
    },
    {
      stageTitle: 'Stage 4: Mastery & Review',
      description: 'Consistent execution under real conditions',
      tasks: ['Complete a timed practical assessment', 'Document key lessons learned'],
    },
  ];

  return genericStages.map((m, idx) => {
    const mId = `sm-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`;
    return {
      id: mId,
      skillId,
      stageTitle: m.stageTitle,
      description: m.description,
      sortOrder: idx,
      isCompleted: false,
      tasks: m.tasks.map((t, tIdx) => ({
        id: `st-${Date.now()}-${idx}-${tIdx}`,
        milestoneId: mId,
        skillId,
        title: t,
        isCompleted: false,
        sortOrder: tIdx,
      })),
    };
  });
}

export function recalculateSkillProgress(skill: SkillItem): SkillItem {
  if (skill.milestones.length === 0) {
    return skill;
  }
  const allTasks = skill.milestones.flatMap((m) => m.tasks);
  let progressPercent = 0;
  if (allTasks.length > 0) {
    const doneTasks = allTasks.filter((t) => t.isCompleted).length;
    progressPercent = Math.round((doneTasks / allTasks.length) * 100);
  } else {
    const doneMilestones = skill.milestones.filter((m) => m.isCompleted).length;
    progressPercent = Math.round((doneMilestones / skill.milestones.length) * 100);
  }
  const status =
    progressPercent >= 100
      ? 'completed'
      : progressPercent > 0 || skill.totalPracticeMinutes > 0
      ? 'in_progress'
      : 'not_started';

  return {
    ...skill,
    progressPercent,
    status,
    updatedAt: new Date().toISOString(),
  };
}

function loadCache(): SkillsBootstrapPayload | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveCache(payload: SkillsBootstrapPayload): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {}
}

export const skillsService = {
  saveLocalCache(payload: SkillsBootstrapPayload): void {
    saveCache(payload);
  },

  async bootstrap(): Promise<SkillsBootstrapPayload> {
    try {
      const res = await apiClient.get<{
        success: boolean;
        data: SkillsBootstrapPayload | null;
      }>('/skills/bootstrap');
      if (res.success && res.data) {
        saveCache(res.data);
        return res.data;
      }
    } catch {
      // Fallback to local cache
    }
    const cached = loadCache();
    if (cached) return cached;
    return {
      userId: 'aspirant-current',
      skills: [],
      practiceSessions: [],
      resources: [],
      learningPaths: [],
      reminders: [],
    };
  },

  async saveSkill(skill: SkillItem): Promise<void> {
    try {
      await apiClient.put(`/skills/skills/${skill.id}`, skill);
    } catch {}
  },

  async deleteSkill(skillId: string): Promise<void> {
    try {
      await apiClient.delete(`/skills/skills/${skillId}`);
    } catch {}
  },

  async logPractice(session: PracticeSession): Promise<void> {
    try {
      await apiClient.post('/skills/practice', session);
    } catch {}
  },

  async saveResource(resource: SkillResource): Promise<void> {
    try {
      await apiClient.put(`/skills/resources/${resource.id}`, resource);
    } catch {}
  },

  async deleteResource(resourceId: string): Promise<void> {
    try {
      await apiClient.delete(`/skills/resources/${resourceId}`);
    } catch {}
  },

  async saveLearningPath(path: LearningPath): Promise<void> {
    try {
      await apiClient.put(`/skills/paths/${path.id}`, path);
    } catch {}
  },

  async deleteLearningPath(pathId: string): Promise<void> {
    try {
      await apiClient.delete(`/skills/paths/${pathId}`);
    } catch {}
  },

  async saveReminder(reminder: SkillReminder): Promise<void> {
    try {
      await apiClient.put(`/skills/reminders/${reminder.id}`, reminder);
    } catch {}
  },

  async deleteReminder(reminderId: string): Promise<void> {
    try {
      await apiClient.delete(`/skills/reminders/${reminderId}`);
    } catch {}
  },

  async uploadEvidenceFile(file: File): Promise<{ fileName: string; fileUrl: string; mimeType: string; fileSize: number }> {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
    try {
      const res = await apiClient.post<{
        success: boolean;
        data: { fileName: string; fileUrl: string; mimeType: string; fileSize: number };
      }>('/skills/upload', {
        fileName: file.name,
        dataUrl,
        mimeType: file.type,
      });
      if (res.success && res.data) return res.data;
    } catch {}
    return {
      fileName: file.name,
      fileUrl: dataUrl,
      mimeType: file.type || 'application/octet-stream',
      fileSize: file.size,
    };
  },
};
