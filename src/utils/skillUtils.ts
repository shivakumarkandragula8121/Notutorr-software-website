import {
  Skill,
  ProficiencyLevel,
  SkillStatus,
  SkillSortOption,
  SkillFilterStatus,
} from '../types/skillMatrix';

export const PROFICIENCY_LEVELS: ProficiencyLevel[] = [
  'Beginner',
  'Developing',
  'Intermediate',
  'Advanced',
  'Mastery',
];

export const PREDEFINED_CATEGORIES = [
  'Professional',
  'Technical',
  'Communication',
  'Creative',
  'Business',
  'Personal Development',
  'Language',
  'Academic',
  'Sports & Fitness',
  'Other',
];

export const CATEGORY_EMOJIS: Record<string, string> = {
  Professional: '💼',
  Technical: '💻',
  Communication: '🗣️',
  Creative: '🎨',
  Business: '📈',
  'Personal Development': '🌱',
  Language: '🌐',
  Academic: '📚',
  'Sports & Fitness': '⚡',
  Other: '🎯',
  'Prelims GS': '🏛️',
  'Mains Writing': '✍️',
  'Optional Mastery': '🗺️',
  'Interview & Ethics': '⚖️',
};

export const getCategoryEmoji = (category: string, customEmoji?: string): string => {
  if (customEmoji && customEmoji.trim().length > 0) return customEmoji;
  return CATEGORY_EMOJIS[category] || '🎯';
};

export const getProficiencyIndex = (level: ProficiencyLevel): number => {
  return PROFICIENCY_LEVELS.indexOf(level);
};

export const getProficiencyBadge = (level: ProficiencyLevel): { bg: string; text: string; border: string } => {
  switch (level) {
    case 'Beginner':
      return { bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-200' };
    case 'Developing':
      return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' };
    case 'Intermediate':
      return { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' };
    case 'Advanced':
      return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' };
    case 'Mastery':
      return { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' };
    default:
      return { bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-200' };
  }
};

export const getStatusBadge = (status: SkillStatus): { bg: string; text: string; border: string; dot: string } => {
  switch (status) {
    case 'Active':
      return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500' };
    case 'Paused':
      return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500' };
    case 'Mastered':
      return { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-500' };
    case 'Not Started':
    default:
      return { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200', dot: 'bg-slate-400' };
  }
};

export const getMilestoneCounts = (skill: Skill): { total: number; completed: number; remaining: number } => {
  let total = 0;
  let completed = 0;

  if (skill.phases && Array.isArray(skill.phases)) {
    skill.phases.forEach((phase) => {
      if (phase.milestones && Array.isArray(phase.milestones)) {
        phase.milestones.forEach((m) => {
          total += 1;
          if (m.completed) completed += 1;
        });
      }
    });
  }

  return { total, completed, remaining: total - completed };
};

export const calculateSkillProgress = (skill: Skill): number => {
  const { total, completed } = getMilestoneCounts(skill);
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
};

export const calculateSkillPracticeMinutes = (skill: Skill): number => {
  if (!skill.practiceSessions || !Array.isArray(skill.practiceSessions)) return 0;
  return skill.practiceSessions.reduce((acc, sess) => acc + (sess.durationMinutes || 0), 0);
};

export const formatPracticeDuration = (minutes: number): string => {
  if (minutes <= 0) return '0m';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs > 0 && mins > 0) return `${hrs}h ${mins}m`;
  if (hrs > 0) return `${hrs}h`;
  return `${mins}m`;
};

export const getLastPracticedDate = (skill: Skill): string => {
  if (!skill.practiceSessions || skill.practiceSessions.length === 0) return 'Never';
  const sorted = [...skill.practiceSessions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const latestDateStr = sorted[0].date;
  const today = new Date().toISOString().split('T')[0];
  if (latestDateStr === today) return 'Today';

  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  if (latestDateStr === yesterday) return 'Yesterday';

  return latestDateStr;
};

export const calculateTotalStats = (skills: Skill[]) => {
  const totalSkills = skills.length;
  const activeSkills = skills.filter((s) => s.status === 'Active').length;
  const masteredSkills = skills.filter((s) => s.status === 'Mastered').length;

  const totalPracticeMinutes = skills.reduce(
    (acc, skill) => acc + calculateSkillPracticeMinutes(skill),
    0
  );

  const totalHours = Math.round((totalPracticeMinutes / 60) * 10) / 10;

  return {
    totalSkills,
    activeSkills,
    masteredSkills,
    totalPracticeHours: totalHours > 0 ? `${totalHours} hrs` : '0 hrs',
    totalPracticeMinutes,
  };
};

export const filterAndSortSkills = (
  skills: Skill[],
  searchQuery: string,
  selectedCategory: string,
  selectedStatus: SkillFilterStatus,
  sortBy: SkillSortOption
): Skill[] => {
  const query = searchQuery.trim().toLowerCase();

  return skills
    .filter((skill) => {
      // Search
      if (query) {
        const matchesName = skill.name.toLowerCase().includes(query);
        const matchesDesc = skill.description?.toLowerCase().includes(query);
        const matchesGoal = skill.learningGoal?.toLowerCase().includes(query);
        if (!matchesName && !matchesDesc && !matchesGoal) return false;
      }

      // Category
      if (selectedCategory !== 'all' && skill.category !== selectedCategory) {
        return false;
      }

      // Status
      if (selectedStatus !== 'all' && skill.status !== selectedStatus) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'alpha':
          return a.name.localeCompare(b.name);
        case 'most_practiced':
          return calculateSkillPracticeMinutes(b) - calculateSkillPracticeMinutes(a);
        case 'highest_progress':
          return calculateSkillProgress(b) - calculateSkillProgress(a);
        case 'lowest_progress':
          return calculateSkillProgress(a) - calculateSkillProgress(b);
        case 'target_date': {
          if (!a.targetCompletionDate && !b.targetCompletionDate) return 0;
          if (!a.targetCompletionDate) return 1;
          if (!b.targetCompletionDate) return -1;
          return new Date(a.targetCompletionDate).getTime() - new Date(b.targetCompletionDate).getTime();
        }
        case 'recent':
        default:
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      }
    });
};
