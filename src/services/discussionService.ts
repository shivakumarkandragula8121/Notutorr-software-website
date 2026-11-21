/**
 * discussionService.ts
 * Complete data model and persistence engine for the Notutorr Group Discussions module.
 * Exclusively designed for UPSC CSE aspirants with public avatars, threaded replies,
 * community guidelines, reporting, transparent account review, and admin moderation.
 */

export interface PublicAvatar {
  id: string;
  displayName: string;
  username: string; // e.g. @politylearner27
  avatarUrl: string;
  bio: string;
  category: 'UPSC CSE' | 'State PSC' | 'Other competitive examinations' | 'General Learner';
  joinedDate: string;
  targetYear?: string;
  optionalSubject?: string;
  followersCount: number;
  followingCount: number;
  discussionsCount: number;
  repliesCount: number;
}

export interface DiscussionAttachment {
  id: string;
  url: string;
  name: string;
  type: 'image';
  sizeFormatted?: string;
}

export interface DiscussionReply {
  id: string;
  discussionId: string;
  parentId: string | null; // null for top-level, or reply.id for nested
  author: PublicAvatar;
  content: string;
  attachments?: DiscussionAttachment[];
  createdAt: string;
  timestamp: string;
  likesCount: number;
  isLiked?: boolean;
  replies?: DiscussionReply[];
}

export interface DiscussionPost {
  id: string;
  author: PublicAvatar;
  title: string;
  content: string;
  category: string;
  tags: string[];
  attachments?: DiscussionAttachment[];
  createdAt: string;
  timestamp: string;
  likesCount: number;
  repliesCount: number;
  savedCount: number;
  isLiked?: boolean;
  isSaved?: boolean;
  isFollowingAuthor?: boolean;
  status: 'active' | 'under_review' | 'removed';
}

export interface ModerationCase {
  id: string; // e.g. CASE-2026-0842
  contentId: string;
  contentType: 'discussion' | 'reply' | 'profile';
  contentSnippet: string;
  contentAuthorId: string;
  contentAuthorName: string;
  contentAuthorUsername: string;
  reportedByAnonymousId: string;
  reason: string;
  reporterExplanation?: string;
  date: string;
  status: 'report_received' | 'under_review' | 'awaiting_user_explanation' | 'no_violation_found' | 'violation_confirmed' | 'resolved';
  moderationNotes?: string;
  actionTaken?: 'none' | 'content_approved' | 'content_removed' | 'warning_issued' | 'temporary_suspension';
  userExplanation?: {
    submittedAt: string;
    text: string;
    appealRequested?: boolean;
    appealText?: string;
    appealStatus?: 'pending' | 'accepted' | 'rejected';
  };
  moderatorDecisionTimestamp?: string;
}

export interface DiscussionNotification {
  id: string;
  type: 'reply' | 'nested_reply' | 'follow' | 'moderation_notice' | 'case_update' | 'appeal_decision';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  referenceDiscussionId?: string;
  referenceCaseId?: string;
}

// Predefined avatar illustrations for onboarding
export const PREDEFINED_AVATARS = [
  {
    id: 'ashoka-blue',
    label: 'Civil Servant Blue',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
    color: '#257AF3',
  },
  {
    id: 'scholar-teal',
    label: 'Academic Scholar',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
    color: '#27A6B4',
  },
  {
    id: 'diplomat-purple',
    label: 'IFS Aspirant',
    url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
    color: '#7046DC',
  },
  {
    id: 'constitutionalist-gold',
    label: 'Constitutional Law',
    url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80',
    color: '#E18D30',
  },
  {
    id: 'geographer-green',
    label: 'Environment & Geo',
    url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=250&q=80',
    color: '#79B44B',
  },
  {
    id: 'ethics-rose',
    label: 'Philosophy & Ethics',
    url: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=250&q=80',
    color: '#A43B4C',
  },
];

export const DISCUSSION_CATEGORIES = [
  'GS Paper 1',
  'GS Paper 2',
  'GS Paper 3',
  'GS Paper 4',
  'Current Affairs',
  'Essay Writing',
  'Geography Optional',
  'Other Optional Subjects',
  'Prelims Preparation',
  'Mains Answer Writing',
  'International Relations',
  'Science & Technology',
  'Economy',
  'Ethics and Case Studies',
  'General Academic Discussion',
];

export const REPORT_REASONS = [
  'Unrelated content',
  'Abusive language',
  'Harassment or bullying',
  'Hate speech or discrimination',
  'Spam or promotional content',
  'Misinformation',
  'Impersonation',
  'Inappropriate images',
  'Personal information exposure',
  'Other',
];

const STORAGE_KEY_AVATAR = 'notutorr_discussion_avatar_v2';
const STORAGE_KEY_POSTS = 'notutorr_discussions_posts_v2';
const STORAGE_KEY_REPLIES = 'notutorr_discussions_replies_v2';
const STORAGE_KEY_CASES = 'notutorr_moderation_cases_v2';
const STORAGE_KEY_NOTIFS = 'notutorr_discussion_notifs_v2';
const STORAGE_KEY_FOLLOWS = 'notutorr_discussion_follows_v2';

// Seed initial public avatars
const SEED_AVATARS: Record<string, PublicAvatar> = {
  ananya: {
    id: 'user_ananya_101',
    displayName: 'Ananya Deshmukh',
    username: '@ananya_ias27',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
    bio: 'UPSC CSE 2027 Aspirant | PSIR Optional | NLU Alum passionate about Indian Constitutional Jurisprudence.',
    category: 'UPSC CSE',
    joinedDate: 'Jan 2026',
    targetYear: '2027',
    optionalSubject: 'PSIR',
    followersCount: 384,
    followingCount: 112,
    discussionsCount: 14,
    repliesCount: 88,
  },
  vikram: {
    id: 'user_vikram_102',
    displayName: 'Vikramaditya Rathore',
    username: '@vikram_geo',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
    bio: 'Geography Optional | Focused on Geomorphology diagrams, Map pointing & Climatology mechanisms.',
    category: 'UPSC CSE',
    joinedDate: 'Feb 2026',
    targetYear: '2027',
    optionalSubject: 'Geography',
    followersCount: 290,
    followingCount: 65,
    discussionsCount: 9,
    repliesCount: 62,
  },
  pooja: {
    id: 'user_pooja_103',
    displayName: 'Pooja Sundaram',
    username: '@pooja_ethics',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
    bio: 'Mains Answer Writing & Ethics Case Studies daily contributor. Sociology Optional.',
    category: 'UPSC CSE',
    joinedDate: 'Dec 2025',
    targetYear: '2027',
    optionalSubject: 'Sociology',
    followersCount: 512,
    followingCount: 140,
    discussionsCount: 22,
    repliesCount: 145,
  },
  rohit: {
    id: 'user_rohit_104',
    displayName: 'Rohit Kulkarni',
    username: '@rohit_eco_macro',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80',
    bio: 'Economics Enthusiast | Following RBI Monetary Policy, Fiscal Consolidation & External Sector trends.',
    category: 'UPSC CSE',
    joinedDate: 'Mar 2026',
    targetYear: '2027',
    optionalSubject: 'Economics',
    followersCount: 195,
    followingCount: 80,
    discussionsCount: 7,
    repliesCount: 41,
  },
};

// Initial Seed Discussions
const SEED_DISCUSSIONS: DiscussionPost[] = [
  {
    id: 'disc_1',
    author: SEED_AVATARS.ananya,
    title: 'Article 356 (President’s Rule): How to structure a 15-marker answer incorporating S.R. Bommai (1994) guidelines?',
    content: `When answering questions on Article 356 in GS Paper 2, what is the best flow to score above average marks?\n\nIn recent mock evaluations, mentors highlighted that many candidates cite Article 356 and S.R. Bommai case but miss out on the specific constitutional procedural safeguards laid down by Justice P.B. Sawant and Justice Kuldip Singh.\n\nSpecifically:\n1. The Legislative Assembly cannot be dissolved until Parliament approves the Presidential proclamation under Article 356(3).\n2. Floor Test in the Assembly is the sole constitutional acid test of majority (no governor discretionary headcounts).\n3. Judicial review extends to the material on which the President formed satisfaction.\n\nDo you recommend integrating a concise flowchart showing the transition stages (Suspended Animation vs Final Dissolution) or keeping it in concise numbered points? Sharing my drafted structure below for peer feedback!`,
    category: 'GS Paper 2',
    tags: ['Polity', 'Constitution', 'Article356', 'SRBommai', 'AnswerWriting'],
    attachments: [
      {
        id: 'att_1',
        url: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=800&q=80',
        name: 'Article356_Flowchart_Draft.jpg',
        type: 'image',
        sizeFormatted: '420 KB',
      },
    ],
    createdAt: new Date(Date.now() - 36 * 60 * 1000).toISOString(),
    timestamp: '36m ago',
    likesCount: 68,
    repliesCount: 14,
    savedCount: 29,
    isLiked: false,
    isSaved: false,
    status: 'active',
  },
  {
    id: 'disc_2',
    author: SEED_AVATARS.vikram,
    title: 'Plate Tectonics: Wilson Cycle schematic comparison for 15-marker Geomorphology questions',
    content: `For Geography Optional aspirants: I often find standard textbook descriptions of the Wilson Cycle (ocean basin evolution from embryonic rift to relict suture) too textual.\n\nHere is a handy 6-stage summary I drew for mains revision:\n1. Embryonic (East African Rift Valley)\n2. Juvenile (Red Sea)\n3. Mature (Atlantic Ocean)\n4. Declining (Pacific Ocean - subduction rings)\n5. Terminal (Mediterranean Sea)\n6. Suturing/Relict (Himalayan orogeny)\n\nDrawing this 6-panel schematic took me barely 2.5 minutes in test conditions and fetched top remarks from senior evaluators. Would love to know if anyone adds specific plate boundary stress vectors to their diagrams!`,
    category: 'Geography Optional',
    tags: ['GeographyOptional', 'Geomorphology', 'WilsonCycle', 'Diagrams'],
    attachments: [
      {
        id: 'att_2',
        url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
        name: 'WilsonCycle_Schematic.jpg',
        type: 'image',
        sizeFormatted: '580 KB',
      },
    ],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    timestamp: '2h ago',
    likesCount: 94,
    repliesCount: 22,
    savedCount: 53,
    isLiked: true,
    isSaved: true,
    status: 'active',
  },
  {
    id: 'disc_3',
    author: SEED_AVATARS.pooja,
    title: 'Ethics GS-4 Case Study: Balancing political pressure on sand-mining clearance vs administrative deadlocks',
    content: `Consider this recurring scenario in district administration:\n\nA newly appointed Sub-Divisional Magistrate (SDM) discovers unauthorized mechanized riverbed sand mining backed by influential regional figures. When strict stop-work notices and vehicle impoundments are ordered, high-level administrative pressure arrives through informal calls hinting at punitive transfers and vigilance inquiries.\n\nKey questions for our discussion:\n1. What exact provisions of the Central Civil Services (Conduct) Rules 1964 should guide written communications versus oral directives?\n2. How should the officer leverage digital GIS surveillance, Drone mining audits, and public grievance portals to create an institutional audit trail that insulates the administration against unilateral interference?\n3. How to address this case study with both deontological principles (Kantian duty) and consequentialist balance?`,
    category: 'GS Paper 4',
    tags: ['Ethics', 'CaseStudies', 'ConductRules', 'Governance'],
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    timestamp: '5h ago',
    likesCount: 112,
    repliesCount: 38,
    savedCount: 71,
    isLiked: false,
    isSaved: false,
    status: 'active',
  },
  {
    id: 'disc_4',
    author: SEED_AVATARS.rohit,
    title: 'Fiscal Deficit vs Primary Deficit: Is India’s glide path to 4.5% by FY26 on track amidst global commodity swings?',
    content: `A critical topic for GS-3 Economy: The Union Budget reiterated the resolve to bring the fiscal deficit below 4.5% of GDP by FY 2025-26.\n\nLet us analyze the three fiscal pillars:\n- Capex Multiplier effect (states vs centre allocations)\n- Quality of Deficit (Revenue Deficit as percentage of Fiscal Deficit)\n- Debt-to-GDP ratio stabilization as recommended by the N.K. Singh FRBM Review Committee.\n\nWhat are the major downside risks? Crude price volatility, fertilizer subsidy burden, or sluggish non-tax disinvestment receipts? Let us debate the economic arguments and statistical facts.`,
    category: 'GS Paper 3',
    tags: ['Economy', 'FiscalDeficit', 'FRBM', 'UnionBudget', 'GS3'],
    createdAt: new Date(Date.now() - 14 * 60 * 60 * 1000).toISOString(),
    timestamp: '14h ago',
    likesCount: 76,
    repliesCount: 19,
    savedCount: 34,
    isLiked: false,
    isSaved: false,
    status: 'active',
  },
];

// Seed Initial Threaded Replies
const SEED_REPLIES: Record<string, DiscussionReply[]> = {
  disc_1: [
    {
      id: 'rep_1_1',
      discussionId: 'disc_1',
      parentId: null,
      author: SEED_AVATARS.vikram,
      content: `A flowchart is absolutely the game changer here, Ananya! In fact, drawing a 2-inch vertical timeline showing:
[Report of Governor / Other Material]
  -> [Presidential Proclamation]
  -> [Automatic Suspension of Assembly - NOT Dissolution]
  -> [Parliamentary Approval within 2 Months]
  -> [Dissolution only if both Houses approve]

This proves to the examiner in 5 seconds that you understand the nuanced constitutional difference. Don't forget to cite Rameshwar Prasad (2006) as well for political governor misreports!`,
      createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
      timestamp: '25m ago',
      likesCount: 18,
      isLiked: false,
      replies: [
        {
          id: 'rep_1_1_1',
          discussionId: 'disc_1',
          parentId: 'rep_1_1',
          author: SEED_AVATARS.ananya,
          content: `Thank you Vikram! Excellent point regarding Rameshwar Prasad (Bihar Assembly dissolution case). I will definitely add the 2-month parliamentary window step to the flowchart diagram!`,
          createdAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
          timestamp: '18m ago',
          likesCount: 9,
          isLiked: false,
        },
        {
          id: 'rep_1_1_2',
          discussionId: 'disc_1',
          parentId: 'rep_1_1',
          author: SEED_AVATARS.pooja,
          content: `Also ensure you highlight Sarkaria Commission (1988) recommendation 4.14 that Article 356 must be used strictly as an "ultimate measure" (extrema ratio) only after all warnings under Article 355 fail.`,
          createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
          timestamp: '10m ago',
          likesCount: 12,
          isLiked: false,
        },
      ],
    },
    {
      id: 'rep_1_2',
      discussionId: 'disc_1',
      parentId: null,
      author: SEED_AVATARS.rohit,
      content: `From a political economy viewpoint, also mention the misuse of Article 356 dropped drastically after 1994 Bommai judgment (from over 100 times pre-1994 to fewer than 10 times in recent decades). Empirical trends earn extra credit in GS-2!`,
      createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      timestamp: '15m ago',
      likesCount: 14,
      isLiked: false,
      replies: [],
    },
  ],
  disc_2: [
    {
      id: 'rep_2_1',
      discussionId: 'disc_2',
      parentId: null,
      author: SEED_AVATARS.ananya,
      content: `Your diagram of the Wilson Cycle is super clean! Could you share which pen and color coding you use for the subduction zone arrows?`,
      createdAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
      timestamp: '1h ago',
      likesCount: 7,
      isLiked: false,
      replies: [],
    },
  ],
  disc_3: [
    {
      id: 'rep_3_1',
      discussionId: 'disc_3',
      parentId: null,
      author: SEED_AVATARS.rohit,
      content: `Rule 3(2)(iii) of the All India Services (Conduct) Rules 1968 specifically states that an officer receiving oral instructions from an official superior shall confirm them in writing at the earliest opportunity. Creating digital transparency removes individual vulnerability.`,
      createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      timestamp: '3h ago',
      likesCount: 31,
      isLiked: false,
      replies: [],
    },
  ],
  disc_4: [],
};

// Seed Moderation Cases for transparency and Admin demo
const SEED_CASES: ModerationCase[] = [
  {
    id: 'CASE-2026-0419',
    contentId: 'demo_flagged_1',
    contentType: 'discussion',
    contentSnippet: 'Telegram channel link for pirated test series PDFs with discount coupon...',
    contentAuthorId: 'user_unknown_99',
    contentAuthorName: 'Aspirant998',
    contentAuthorUsername: '@aspirant998',
    reportedByAnonymousId: 'anon_reporter_44',
    reason: 'Spam or promotional content',
    reporterExplanation: 'Posting unauthorized third-party commercial links and pirated materials contrary to academic rules.',
    date: '2026-11-01',
    status: 'violation_confirmed',
    moderationNotes: 'Promotional spam link verified. Content removed and 7-day posting caution issued.',
    actionTaken: 'content_removed',
    moderatorDecisionTimestamp: '2026-11-01 14:20 IST',
  },
  {
    id: 'CASE-2026-0524',
    contentId: 'disc_review_sample',
    contentType: 'discussion',
    contentSnippet: 'Debate on controversial border treaty claim lacking authentic sovereign citations...',
    contentAuthorId: 'user_review_test',
    contentAuthorName: 'GeopoliticsTracker',
    contentAuthorUsername: '@geopolitics_tracker',
    reportedByAnonymousId: 'anon_reporter_12',
    reason: 'Misinformation',
    reporterExplanation: 'Quoted unverified social media blog post instead of MEA official statements.',
    date: '2026-11-02',
    status: 'awaiting_user_explanation',
    moderationNotes: 'Under fact-checking review. User notified to provide official MEA / UN reference.',
    actionTaken: 'none',
    userExplanation: {
      submittedAt: '2026-11-02 10:15 IST',
      text: 'My intention was to summarize the diplomatic claims made during the recent bilateral ministerial meeting. I have now appended the official Press Information Bureau (PIB) release link.',
      appealRequested: false,
    },
  },
];

// Seed Notifications
const SEED_NOTIFICATIONS: DiscussionNotification[] = [
  {
    id: 'notif_1',
    type: 'nested_reply',
    title: 'New Reply on Article 356 Discussion',
    message: '@vikram_geo replied to your discussion on Article 356 answer structuring.',
    timestamp: '25m ago',
    read: false,
    referenceDiscussionId: 'disc_1',
  },
  {
    id: 'notif_2',
    type: 'follow',
    title: 'New Aspirant Follower',
    message: '@pooja_ethics started following your academic contributions.',
    timestamp: '2h ago',
    read: false,
  },
  {
    id: 'notif_3',
    type: 'moderation_notice',
    title: 'Community Review Update',
    message: 'Your discussion on GS-2 was reviewed and approved under Academic Excellence guidelines.',
    timestamp: '1d ago',
    read: true,
    referenceCaseId: 'CASE-2026-0312',
  },
];

export class DiscussionService {
  /**
   * Load or initialize public avatar
   */
  static getPublicAvatar(): PublicAvatar | null {
    const raw = localStorage.getItem(STORAGE_KEY_AVATAR);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  /**
   * Save newly created or updated public avatar
   */
  static savePublicAvatar(avatar: PublicAvatar): PublicAvatar {
    localStorage.setItem(STORAGE_KEY_AVATAR, JSON.stringify(avatar));
    return avatar;
  }

  /**
   * Check if username is taken (validates against known seed and custom users)
   */
  static isUsernameTaken(username: string, currentAvatarId?: string): boolean {
    const normalized = username.trim().toLowerCase().replace(/^@/, '');
    const current = this.getPublicAvatar();
    if (current && current.id === currentAvatarId && current.username.replace(/^@/, '').toLowerCase() === normalized) {
      return false;
    }
    const seedValues = Object.values(SEED_AVATARS);
    return seedValues.some((a) => a.username.replace(/^@/, '').toLowerCase() === normalized);
  }

  /**
   * Get all discussions with real-time updates and persistence
   */
  static getDiscussions(): DiscussionPost[] {
    const raw = localStorage.getItem(STORAGE_KEY_POSTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(SEED_DISCUSSIONS));
      return SEED_DISCUSSIONS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return SEED_DISCUSSIONS;
    }
  }

  /**
   * Save discussions list
   */
  static saveDiscussions(posts: DiscussionPost[]): void {
    localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(posts));
  }

  /**
   * Create a new discussion
   */
  static createDiscussion(data: {
    author: PublicAvatar;
    title: string;
    content: string;
    category: string;
    tags: string[];
    attachments?: DiscussionAttachment[];
  }): DiscussionPost {
    const currentPosts = this.getDiscussions();
    const newPost: DiscussionPost = {
      id: `disc_${Date.now()}`,
      author: data.author,
      title: data.title.trim(),
      content: data.content.trim(),
      category: data.category,
      tags: data.tags,
      attachments: data.attachments || [],
      createdAt: new Date().toISOString(),
      timestamp: 'Just now',
      likesCount: 0,
      repliesCount: 0,
      savedCount: 0,
      isLiked: false,
      isSaved: false,
      status: 'active',
    };

    const updated = [newPost, ...currentPosts];
    this.saveDiscussions(updated);

    // Update avatar discussionsCount
    const avatar = this.getPublicAvatar();
    if (avatar && avatar.id === data.author.id) {
      avatar.discussionsCount = (avatar.discussionsCount || 0) + 1;
      this.savePublicAvatar(avatar);
    }

    return newPost;
  }

  /**
   * Get single discussion by ID
   */
  static getDiscussionById(id: string): DiscussionPost | null {
    const posts = this.getDiscussions();
    return posts.find((p) => p.id === id) || null;
  }

  /**
   * Toggle Like on Discussion
   */
  static toggleLikeDiscussion(id: string): { isLiked: boolean; count: number } {
    const posts = this.getDiscussions();
    let isLiked = false;
    let count = 0;

    const updated = posts.map((p) => {
      if (p.id === id) {
        isLiked = !p.isLiked;
        count = isLiked ? p.likesCount + 1 : Math.max(0, p.likesCount - 1);
        return { ...p, isLiked, likesCount: count };
      }
      return p;
    });

    this.saveDiscussions(updated);
    return { isLiked, count };
  }

  /**
   * Toggle Save / Bookmark
   */
  static toggleSaveDiscussion(id: string): boolean {
    const posts = this.getDiscussions();
    let isSaved = false;

    const updated = posts.map((p) => {
      if (p.id === id) {
        isSaved = !p.isSaved;
        const savedCount = isSaved ? p.savedCount + 1 : Math.max(0, p.savedCount - 1);
        return { ...p, isSaved, savedCount };
      }
      return p;
    });

    this.saveDiscussions(updated);
    return isSaved;
  }

  /**
   * Delete discussion (by owner or moderator)
   */
  static deleteDiscussion(id: string): boolean {
    const posts = this.getDiscussions();
    const filtered = posts.filter((p) => p.id !== id);
    this.saveDiscussions(filtered);
    return true;
  }

  /**
   * Get replies for a discussion
   */
  static getReplies(discussionId: string): DiscussionReply[] {
    const raw = localStorage.getItem(`${STORAGE_KEY_REPLIES}_${discussionId}`);
    if (!raw) {
      const seeded = SEED_REPLIES[discussionId] || [];
      localStorage.setItem(`${STORAGE_KEY_REPLIES}_${discussionId}`, JSON.stringify(seeded));
      return seeded;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return SEED_REPLIES[discussionId] || [];
    }
  }

  /**
   * Save replies for a discussion
   */
  static saveReplies(discussionId: string, replies: DiscussionReply[]): void {
    localStorage.setItem(`${STORAGE_KEY_REPLIES}_${discussionId}`, JSON.stringify(replies));

    // Update parent discussion repliesCount
    const countTotal = (list: DiscussionReply[]): number => {
      return list.reduce((acc, curr) => acc + 1 + (curr.replies ? countTotal(curr.replies) : 0), 0);
    };

    const totalReplies = countTotal(replies);
    const posts = this.getDiscussions();
    const updated = posts.map((p) => {
      if (p.id === discussionId) {
        return { ...p, repliesCount: totalReplies };
      }
      return p;
    });
    this.saveDiscussions(updated);
  }

  /**
   * Add a top-level or nested reply
   */
  static addReply(data: {
    discussionId: string;
    parentId: string | null;
    author: PublicAvatar;
    content: string;
    attachments?: DiscussionAttachment[];
  }): DiscussionReply {
    const existing = this.getReplies(data.discussionId);
    const newReply: DiscussionReply = {
      id: `rep_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      discussionId: data.discussionId,
      parentId: data.parentId,
      author: data.author,
      content: data.content.trim(),
      attachments: data.attachments || [],
      createdAt: new Date().toISOString(),
      timestamp: 'Just now',
      likesCount: 0,
      isLiked: false,
      replies: [],
    };

    if (!data.parentId) {
      // Top-level reply
      const updated = [...existing, newReply];
      this.saveReplies(data.discussionId, updated);
    } else {
      // Nested reply insertion
      const insertNested = (list: DiscussionReply[]): DiscussionReply[] => {
        return list.map((item) => {
          if (item.id === data.parentId) {
            return {
              ...item,
              replies: [...(item.replies || []), newReply],
            };
          }
          if (item.replies && item.replies.length > 0) {
            return {
              ...item,
              replies: insertNested(item.replies),
            };
          }
          return item;
        });
      };
      const updated = insertNested(existing);
      this.saveReplies(data.discussionId, updated);
    }

    // Update avatar replies count
    const avatar = this.getPublicAvatar();
    if (avatar && avatar.id === data.author.id) {
      avatar.repliesCount = (avatar.repliesCount || 0) + 1;
      this.savePublicAvatar(avatar);
    }

    return newReply;
  }

  /**
   * Toggle Like on Reply
   */
  static toggleLikeReply(discussionId: string, replyId: string): boolean {
    const replies = this.getReplies(discussionId);
    let state = false;

    const toggle = (list: DiscussionReply[]): DiscussionReply[] => {
      return list.map((r) => {
        if (r.id === replyId) {
          state = !r.isLiked;
          return {
            ...r,
            isLiked: state,
            likesCount: state ? r.likesCount + 1 : Math.max(0, r.likesCount - 1),
          };
        }
        if (r.replies && r.replies.length > 0) {
          return {
            ...r,
            replies: toggle(r.replies),
          };
        }
        return r;
      });
    };

    const updated = toggle(replies);
    this.saveReplies(discussionId, updated);
    return state;
  }

  /**
   * Report Content & create Moderation Case
   */
  static submitReport(data: {
    contentId: string;
    contentType: 'discussion' | 'reply' | 'profile';
    contentSnippet: string;
    contentAuthor: PublicAvatar;
    reason: string;
    reporterExplanation?: string;
  }): { success: boolean; caseId: string } {
    const cases = this.getModerationCases();
    const caseId = `CASE-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const newCase: ModerationCase = {
      id: caseId,
      contentId: data.contentId,
      contentType: data.contentType,
      contentSnippet: data.contentSnippet.slice(0, 160),
      contentAuthorId: data.contentAuthor.id,
      contentAuthorName: data.contentAuthor.displayName,
      contentAuthorUsername: data.contentAuthor.username,
      reportedByAnonymousId: `reporter_${Math.floor(100 + Math.random() * 900)}`,
      reason: data.reason,
      reporterExplanation: data.reporterExplanation,
      date: new Date().toISOString().split('T')[0],
      status: 'report_received',
    };

    const updatedCases = [newCase, ...cases];
    this.saveModerationCases(updatedCases);

    return { success: true, caseId };
  }

  /**
   * Get Moderation Cases
   */
  static getModerationCases(): ModerationCase[] {
    const raw = localStorage.getItem(STORAGE_KEY_CASES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_CASES, JSON.stringify(SEED_CASES));
      return SEED_CASES;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return SEED_CASES;
    }
  }

  /**
   * Save Moderation Cases
   */
  static saveModerationCases(cases: ModerationCase[]): void {
    localStorage.setItem(STORAGE_KEY_CASES, JSON.stringify(cases));
  }

  /**
   * Submit User Explanation for a Moderation Case
   */
  static submitExplanation(caseId: string, explanationText: string): boolean {
    const cases = this.getModerationCases();
    const updated = cases.map((c) => {
      if (c.id === caseId) {
        return {
          ...c,
          status: 'under_review' as const,
          userExplanation: {
            submittedAt: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
            text: explanationText.trim(),
            appealRequested: false,
          },
        };
      }
      return c;
    });
    this.saveModerationCases(updated);
    return true;
  }

  /**
   * Submit Appeal for an adverse decision
   */
  static submitAppeal(caseId: string, appealText: string): boolean {
    const cases = this.getModerationCases();
    const updated = cases.map((c) => {
      if (c.id === caseId && c.userExplanation) {
        return {
          ...c,
          status: 'under_review' as const,
          userExplanation: {
            ...c.userExplanation,
            appealRequested: true,
            appealText: appealText.trim(),
            appealStatus: 'pending' as const,
          },
        };
      }
      return c;
    });
    this.saveModerationCases(updated);
    return true;
  }

  /**
   * Admin Moderator Actions on a Case
   */
  static executeModerationAction(caseId: string, action: 'approve' | 'remove' | 'warn' | 'suspend', notes?: string): boolean {
    const cases = this.getModerationCases();
    const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

    const updated = cases.map((c) => {
      if (c.id === caseId) {
        let newStatus: ModerationCase['status'] = 'resolved';
        let actionTaken: ModerationCase['actionTaken'] = 'none';

        if (action === 'approve') {
          newStatus = 'no_violation_found';
          actionTaken = 'content_approved';
        } else if (action === 'remove') {
          newStatus = 'violation_confirmed';
          actionTaken = 'content_removed';
          // Also set the post status to removed
          if (c.contentType === 'discussion') {
            const posts = this.getDiscussions();
            const filteredPosts = posts.filter((p) => p.id !== c.contentId);
            this.saveDiscussions(filteredPosts);
          }
        } else if (action === 'warn') {
          newStatus = 'violation_confirmed';
          actionTaken = 'warning_issued';
        } else if (action === 'suspend') {
          newStatus = 'violation_confirmed';
          actionTaken = 'temporary_suspension';
        }

        return {
          ...c,
          status: newStatus,
          actionTaken,
          moderationNotes: notes || c.moderationNotes,
          moderatorDecisionTimestamp: timestamp,
        };
      }
      return c;
    });

    this.saveModerationCases(updated);
    return true;
  }

  /**
   * Notifications
   */
  static getNotifications(): DiscussionNotification[] {
    const raw = localStorage.getItem(STORAGE_KEY_NOTIFS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_NOTIFS, JSON.stringify(SEED_NOTIFICATIONS));
      return SEED_NOTIFICATIONS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return SEED_NOTIFICATIONS;
    }
  }

  static markAllNotificationsRead(): void {
    const notifs = this.getNotifications().map((n) => ({ ...n, read: true }));
    localStorage.setItem(STORAGE_KEY_NOTIFS, JSON.stringify(notifs));
  }

  /**
   * Follow or Unfollow a Public Avatar
   */
  static toggleFollow(targetAvatarId: string): boolean {
    const raw = localStorage.getItem(STORAGE_KEY_FOLLOWS);
    let follows: string[] = raw ? JSON.parse(raw) : [];

    const isFollowing = follows.includes(targetAvatarId);
    if (isFollowing) {
      follows = follows.filter((id) => id !== targetAvatarId);
    } else {
      follows.push(targetAvatarId);
    }

    localStorage.setItem(STORAGE_KEY_FOLLOWS, JSON.stringify(follows));

    // Update avatar stats
    const me = this.getPublicAvatar();
    if (me) {
      me.followingCount = follows.length;
      this.savePublicAvatar(me);
    }

    return !isFollowing;
  }

  static isFollowing(targetAvatarId: string): boolean {
    const raw = localStorage.getItem(STORAGE_KEY_FOLLOWS);
    const follows: string[] = raw ? JSON.parse(raw) : [];
    return follows.includes(targetAvatarId);
  }

  /**
   * Get public profile by username or id
   */
  static getPublicProfile(idOrUsername: string): PublicAvatar | null {
    const me = this.getPublicAvatar();
    if (me && (me.id === idOrUsername || me.username === idOrUsername)) {
      return me;
    }
    const seed = Object.values(SEED_AVATARS).find(
      (a) => a.id === idOrUsername || a.username === idOrUsername
    );
    return seed || null;
  }
}
