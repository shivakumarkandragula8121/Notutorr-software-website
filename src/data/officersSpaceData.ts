/**
 * NOTUTORR IAS - Officers Space Mock Data & Presets
 */

import {
  OfficerAvatarAccount,
  OfficerPost,
  LiveChatRoom,
  OfficerNotification,
} from '../types/officersSpace';

// Dignified Avatar Badge Options
export interface AvatarPreset {
  id: string;
  name: string;
  symbol: string;
  bgGradient: string;
  borderColor: string;
  description: string;
}

export const AVATAR_PRESETS: AvatarPreset[] = [
  {
    id: 'ashoka_gold',
    name: 'Ashoka Lion Capital',
    symbol: '🏛️',
    bgGradient: 'from-amber-600 to-yellow-500',
    borderColor: 'border-amber-400',
    description: 'Emblem of Sovereign Authority & Constitutional Truth',
  },
  {
    id: 'justice_scales',
    name: 'Constitutional Scales',
    symbol: '⚖️',
    bgGradient: 'from-blue-700 to-indigo-600',
    borderColor: 'border-blue-400',
    description: 'Impartial Justice, Rule of Law & Equity',
  },
  {
    id: 'diplomatic_globe',
    name: 'Diplomatic Seal (IFS)',
    symbol: '🌐',
    bgGradient: 'from-teal-700 to-emerald-600',
    borderColor: 'border-teal-400',
    description: 'Global Diplomacy & Sovereign Foreign Policy',
  },
  {
    id: 'valour_shield',
    name: 'Valour Shield (IPS)',
    symbol: '🛡️',
    bgGradient: 'from-rose-800 to-red-600',
    borderColor: 'border-rose-400',
    description: 'Courage, Public Order & Steadfast Duty',
  },
  {
    id: 'admin_quill',
    name: 'Executive Quill (IAS)',
    symbol: '📜',
    bgGradient: 'from-slate-800 to-slate-900',
    borderColor: 'border-slate-400',
    description: 'District Governance, Policy Architecture & Leadership',
  },
  {
    id: 'sovereign_falcon',
    name: 'Sovereign Revenue (IRS)',
    symbol: '🦅',
    bgGradient: 'from-violet-800 to-purple-600',
    borderColor: 'border-purple-400',
    description: 'Fiscal Integrity, Economic Sovereignty & Governance',
  },
  {
    id: 'constitution_pillar',
    name: 'Parliamentary Pillar',
    symbol: '🏛️',
    bgGradient: 'from-cyan-800 to-blue-700',
    borderColor: 'border-cyan-400',
    description: 'Legislative Insight & Democratic Institutions',
  },
  {
    id: 'tri_chakra',
    name: 'Dharma Chakra Seal',
    symbol: '☸️',
    bgGradient: 'from-indigo-900 to-blue-800',
    borderColor: 'border-indigo-400',
    description: 'Continuous Righteous Progress & Public Service',
  },
];

// Initial mock current user avatar
export const DEFAULT_OFFICER_AVATAR: OfficerAvatarAccount = {
  id: 'usr_patel_01',
  avatarName: 'Arjun Vallabh',
  avatarUserId: '@arjun_ias27',
  avatarPic: 'ashoka_gold',
  cadre: 'IAS 2027',
  optionalSubject: 'Public Administration',
  password: '••••••••',
  starsReceived: 142,
  postsCount: 18,
  reportsReceived: 0,
  noticesReceived: 0,
  status: 'active',
  registeredDate: '12 Oct 2026',
  isRegistered: true,
};

// Seed Posts
export const INITIAL_OFFICER_POSTS: OfficerPost[] = [
  {
    id: 'post-1',
    author: {
      name: 'Priyadarshini Rao',
      userId: '@priya_ifs27',
      avatarPic: 'diplomatic_globe',
      cadre: 'IFS 2027',
      stars: 384,
    },
    category: 'GS 4 Ethics Case Study',
    title: 'Dilemma: District Magistrate facing unlawful sand mining cartel with political backing',
    content: `Colleagues, let us analyze a critical ethical dilemma frequently tested in UPSC GS Paper 4:\n\nYou are posted as the District Magistrate of an ecologically sensitive coastal district. Rapid illegal sand mining is eroding the river delta and endangering several fishing hamlets.\n\nThe key conspirator is closely related to a senior cabinet minister who controls district project sanctions. If you shut down the operations by seizing equipment, the minister threatens to block fund allocations for the district's district hospital and secondary schools, putting 40,000 citizens at immediate risk.\n\nQuestions for reflection:\n1. What are your fundamental constitutional duties under Article 21 and the Public Trust Doctrine?\n2. How will you decouple immediate law enforcement from vital fund disbursements?\n3. Would you deploy drone surveillance and register direct FIRs under the Environmental Protection Act, 1986 without prior ministerial clearance?\n\nLooking forward to structured, objective answers citing Nolan Principles of Integrity, Leadership, and Openness.`,
    timestamp: '25 mins ago',
    starsCount: 48,
    isStarredByMe: false,
    likesCount: 62,
    isLikedByMe: false,
    dislikesCount: 1,
    isDislikedByMe: false,
    commentsCount: 3,
    reportsCount: 0,
    isReportedByMe: false,
    comments: [
      {
        id: 'c-1-1',
        postId: 'post-1',
        author: {
          name: 'Vikramaditya IPS',
          userId: '@vikram_ips27',
          avatarPic: 'valour_shield',
          cadre: 'IPS 2027',
        },
        content:
          'Excellent prompt, Officer Rao. Rule of Law is non-negotiable. Environmental destruction violates Article 21 rights of future generations (Subhash Kumar v. State of Bihar). As DM, I would coordinate with the SP to issue Section 144 BNSS along the delta basin, file direct cases under the Mines and Minerals (Development and Regulation) Act, and report transparently to the Chief Secretary. For hospital funding, I would tap CSR funds and Central Sector allocations under PM-ABHIM to neutralize leverage.',
        timestamp: '18 mins ago',
        starsCount: 16,
        isStarredByMe: false,
        likesCount: 24,
        isLikedByMe: false,
        reportsCount: 0,
        isReportedByMe: false,
      },
      {
        id: 'c-1-2',
        postId: 'post-1',
        author: {
          name: 'Ananya Deshmukh',
          userId: '@ananya_ias27',
          avatarPic: 'admin_quill',
          cadre: 'IAS 2027',
        },
        content:
          'Crucial addition: Invoking the Public Trust Doctrine established in MC Mehta v. Kamal Nath. The executive cannot treat public ecological assets as private concessions. Documenting all communications in writing creates an indelible administrative trail.',
        timestamp: '10 mins ago',
        starsCount: 9,
        isStarredByMe: false,
        likesCount: 15,
        isLikedByMe: false,
        reportsCount: 0,
        isReportedByMe: false,
      },
    ],
  },
  {
    id: 'post-2',
    author: {
      name: 'Devavrata Sen',
      userId: '@sen_irs27',
      avatarPic: 'sovereign_falcon',
      cadre: 'IRS 2027',
      stars: 215,
    },
    category: 'Editorial & Governance',
    title: 'Cooperative Federalism: Resolving the 16th Finance Commission Horizontal Devolution Equation',
    content: `The debate around horizontal devolution parameters under the 16th Finance Commission has surfaced divergent concerns between Southern states (demanding greater weightage for demographic management & fiscal performance) and Northern states (demanding higher equalization for income distance and population pressure).\n\nKey pillars to incorporate in your GS Paper 2 & 3 answers:\n• Demographic Transition Weightage: Why penalizing states for achieving TFR below replacement rate (2.1) creates perverse incentives.\n• Fiscal Self-Reliance Factor: Rewarding states that maintain non-debt revenue mobilization.\n• Forest & Ecology: Compensating sub-national jurisdictions preserving carbon sinks (Green Horizon devolution).\n\nBalance is paramount: Vertical equity cannot compromise national unity, but fiscal meritocracy cannot be sidelined.`,
    timestamp: '1 hour ago',
    starsCount: 34,
    isStarredByMe: false,
    likesCount: 45,
    isLikedByMe: false,
    dislikesCount: 0,
    isDislikedByMe: false,
    commentsCount: 2,
    reportsCount: 0,
    isReportedByMe: false,
    comments: [
      {
        id: 'c-2-1',
        postId: 'post-2',
        author: {
          name: 'Kavitha Sundaram',
          userId: '@kavitha_ias27',
          avatarPic: 'justice_scales',
          cadre: 'IAS 2027',
        },
        content:
          'Spot-on analysis. Dr. B.R. Ambedkar noted that while the Centre must be strong in emergencies, finance commissions must preserve the financial autonomy of states during peacetime. Linking devolution to climate adaptation targets is an astute recommendation.',
        timestamp: '42 mins ago',
        starsCount: 11,
        isStarredByMe: false,
        likesCount: 18,
        isLikedByMe: false,
        reportsCount: 0,
        isReportedByMe: false,
      },
    ],
  },
  {
    id: 'post-3',
    author: {
      name: 'Aditya Chandel',
      userId: '@chandel_ias27',
      avatarPic: 'ashoka_gold',
      cadre: 'IAS 2027',
      stars: 178,
    },
    category: 'Mains Answer Structure',
    title: 'Organic Integration of DPSP in GS 2: Moving beyond mechanical bullet points',
    content: `Many aspirants lose marks in GS Paper 2 because they cite Directive Principles as a standalone checklist at the end of their answer.\n\nBetter practice: Weave them into the problem diagnosis:\n• While analyzing gig-worker social security, integrate Article 42 (just and humane conditions of work) directly into the introduction.\n• When debating cooperative federalism, cite Article 40 (local self-governance) and Article 43B (cooperative societies) as living constitutional mandates.\n• For Uniform Civil Code (UCC) discussions, balance Article 44 against Article 25 with jurisprudence from Shah Bano and Sarla Mudgal.\n\nDemonstrate to the evaluator that you think like a policy framer who sees the Constitution as a unified whole.`,
    timestamp: '2 hours ago',
    starsCount: 52,
    isStarredByMe: false,
    likesCount: 71,
    isLikedByMe: false,
    dislikesCount: 0,
    isDislikedByMe: false,
    commentsCount: 1,
    reportsCount: 0,
    isReportedByMe: false,
    comments: [],
  },
  {
    id: 'post-4',
    author: {
      name: 'Meenakshi Nair',
      userId: '@meenakshi_ips27',
      avatarPic: 'valour_shield',
      cadre: 'IPS 2027',
      stars: 129,
    },
    category: 'Officer Mindset',
    title: 'Sardar Patel’s Address at Metcalfe House (April 1947): The Soul of the "Steel Frame"',
    content: `As we prepare through late nights and intense revision, let us re-read what Sardar Vallabhbhai Patel said to the pioneering batch of IAS probationers:\n\n"You should not be partisan in your attitude; you should not look for personal advancement by pleasing politicians. A civil servant cannot afford to be partial. Maintain the highest dignity and incorruptibility, for you are the steel frame of this newborn republic."\n\nIn Officers Space, there are no masters, no rank pride, and no shortcuts. We build our character before we write our papers. Wishing steady focus to every brother and sister here today.`,
    timestamp: '4 hours ago',
    starsCount: 89,
    isStarredByMe: false,
    likesCount: 104,
    isLikedByMe: false,
    dislikesCount: 0,
    isDislikedByMe: false,
    commentsCount: 4,
    reportsCount: 0,
    isReportedByMe: false,
    comments: [],
  },
];

// Live Chat Rooms (Right-side Panel Rows)
export const INITIAL_LIVE_ROOMS: LiveChatRoom[] = [
  {
    id: 'room-1',
    title: 'GS 4 Ethics: Probity & Whistleblower Protections',
    topic: 'Case analysis on official secrets vs whistleblowing duty under Whistleblowers Protection Act, 2014.',
    category: 'GS 4 Ethics Live',
    activeParticipantsCount: 52,
    moderator: '@priya_ifs27',
    status: 'live',
    messages: [
      {
        id: 'm-1-1',
        senderName: 'Sanjay Verma',
        senderUserId: '@verma_ias27',
        senderAvatarPic: 'admin_quill',
        senderCadre: 'IAS 2027',
        text: 'Does official duty of confidentiality override the duty to prevent imminent loss of public life or treasury?',
        timestamp: '17:42',
        stars: 4,
      },
      {
        id: 'm-1-2',
        senderName: 'Priyadarshini Rao',
        senderUserId: '@priya_ifs27',
        senderAvatarPic: 'diplomatic_globe',
        senderCadre: 'IFS 2027',
        text: 'The Nolan Committee on Standards in Public Life states Openness is paramount. Whistleblower disclosures must follow designated statutory channels before external revelation.',
        timestamp: '17:44',
        stars: 7,
      },
      {
        id: 'm-1-3',
        senderName: 'Rohit Kulkarni',
        senderUserId: '@rohit_ips27',
        senderAvatarPic: 'valour_shield',
        senderCadre: 'IPS 2027',
        text: 'Agreed. Also refer to Section 5 of Official Secrets Act 1923 and Supreme Court observations in the Rafale deal case regarding public interest disclosures.',
        timestamp: '17:46',
        stars: 5,
      },
    ],
  },
  {
    id: 'room-2',
    title: 'Live Editorial: Semiconductor Mission & India Tech Sovereignty',
    topic: 'Evaluating Capex subsidies vs indigenous IP creation under India Semiconductor Mission (ISM 2.0).',
    category: 'GS 3 Economy & Tech',
    activeParticipantsCount: 41,
    moderator: '@sen_irs27',
    status: 'live',
    messages: [
      {
        id: 'm-2-1',
        senderName: 'Devavrata Sen',
        senderUserId: '@sen_irs27',
        senderAvatarPic: 'sovereign_falcon',
        senderCadre: 'IRS 2027',
        text: 'Fabrication is capital intensive with 4-5 year gestation. We should concurrently fund ATMP (Assembly, Testing, Marking and Packaging) and fabless design startups.',
        timestamp: '17:35',
        stars: 6,
      },
    ],
  },
  {
    id: 'room-3',
    title: 'Mains 2027 Answer Writing Review: Cooperative Federalism',
    topic: 'Critiquing 15-mark questions on Governor discretionary powers under Article 163.',
    category: 'Mains Peer Review',
    activeParticipantsCount: 36,
    moderator: '@ananya_ias27',
    status: 'live',
    messages: [
      {
        id: 'm-3-1',
        senderName: 'Ananya Deshmukh',
        senderUserId: '@ananya_ias27',
        senderAvatarPic: 'admin_quill',
        senderCadre: 'IAS 2027',
        text: 'Shamsher Singh v. State of Punjab and Nabam Rebia are the two cornerstones to cite in Governor discretion questions.',
        timestamp: '17:20',
        stars: 8,
      },
    ],
  },
  {
    id: 'room-4',
    title: 'PSIR & Political Theory: Gramscian Hegemony in Modern Governance',
    topic: 'Relating manufacturing consent and ideological state apparatuses to public perception management.',
    category: 'Optional Subject Room',
    activeParticipantsCount: 28,
    moderator: '@arjun_ias27',
    status: 'live',
    messages: [],
  },
  {
    id: 'room-5',
    title: 'CSAT Speed & Accuracy: Trap Elimination in Reading Comprehension',
    topic: 'Eliminating extreme qualifiers (never, only, completely) in UPSC CSAT inferences.',
    category: 'CSAT Focus Group',
    activeParticipantsCount: 31,
    moderator: '@vikram_ips27',
    status: 'live',
    messages: [],
  },
];

// Initial Notifications
export const INITIAL_NOTIFICATIONS: OfficerNotification[] = [
  {
    id: 'notif-1',
    type: 'star',
    title: 'Stars Awarded by Peers',
    message: 'Officer @priya_ifs27 and 3 others awarded 4 Stars to your analysis on Article 21.',
    timestamp: '10 mins ago',
    isRead: false,
  },
  {
    id: 'notif-2',
    type: 'comment',
    title: 'New Response on Your Discussion',
    message: 'Officer @vikram_ips27 replied to your GS 4 Ethics Case Study.',
    timestamp: '18 mins ago',
    isRead: false,
  },
  {
    id: 'notif-3',
    type: 'system',
    title: 'Welcome to Officers Space',
    message: 'Your Avatar @arjun_ias27 has been formally commissioned. Adhere to the Officer Integrity Charter.',
    timestamp: '2 hours ago',
    isRead: true,
  },
];

// Officer Integrity Charter Rules
export const OFFICER_INTEGRITY_CHARTER = [
  {
    number: '01',
    title: 'Strictly Text-Only Academic Medium',
    description:
      'Image sharing and media uploads are permanently prohibited in Officers Space. All discussions, debates, case study solutions, and queries must be communicated in dignified written prose.',
  },
  {
    number: '02',
    title: 'Total Equality — No Masters, No Juniors',
    description:
      'Every aspirant is an equal future civil servant. There are no coaching hierarchies or junior/senior statuses. Mutual respect, intellectual modesty, and dignified demeanor are mandatory.',
  },
  {
    number: '03',
    title: 'Zero Tolerance for Misinformation & Abuse',
    description:
      'Any post containing vulgar language, personal attacks, trolling, political vitriol, adult content, or deliberate misinformation will result in instant account termination.',
  },
  {
    number: '04',
    title: '10-Report Automated Suspension Protocol',
    description:
      'If any account receives 10 distinct community reports, it is automatically suspended by the system and escalated to the Administrative Board for formal review. Validated infractions result in 3-month, 6-month, or lifetime bans from Notutorr.',
  },
  {
    number: '05',
    title: 'Anti-Harassment False Report Protection',
    description:
      'Malicious or intentional false reporting of fellow officers is penalized. Users who file frivolous reports are flagged with Disciplinary Notices. Accumulating 5 notices places the reporter on immediate hold.',
  },
  {
    number: '06',
    title: 'Immutable Lifetime Avatar Identity',
    description:
      'Only one Avatar account is allowed per aspirant. To uphold absolute accountability, your Avatar Name and Avatar User ID are permanently locked lifetime upon registration. Only your Avatar picture and password can be updated.',
  },
];
