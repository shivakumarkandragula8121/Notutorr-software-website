import React, { useState, useEffect } from 'react';
import {
  Palette,
  Landmark,
  Scroll,
  Users,
  Mountain,
  MapPin,
  Building2,
  Globe,
  TrendingUp,
  Trees,
  ShieldAlert,
  Cpu,
  ShieldCheck,
  HeartHandshake,
  FileCheck2,
  PenTool,
  GraduationCap,
  Languages,
  Calculator,
  LucideIcon,
  CalendarCheck2,
} from 'lucide-react';
import { LearningSubjectItem } from '../../types/learningSpace';
import { LEARNING_SPACE_BANNER, LEARNING_SPACE_BANNER_PUBLIC } from '../../assets';
import { LearningSubjectDetailView } from './learning/LearningSubjectDetailView';
import { NotutorrWatermarkFooter } from '../layout/NotutorrWatermarkFooter';
import { PlanTier } from '../../services/subscriptionService';
import { adminService } from '../../services/adminService';

interface LearningSubjectNavItem extends LearningSubjectItem {
  icon: LucideIcon;
}

// Exactly the 19 buttons requested in precise order
export const LEARNING_SPACE_SUBJECTS: LearningSubjectNavItem[] = [
  {
    id: 'art-and-culture',
    name: 'Art and Culture',
    paperCode: 'GS Paper 1',
    paperTag: 'GS Paper 1 · Prelims & Mains',
    icon: Palette,
    iconBg: 'bg-rose-100',
    iconColor: 'text-rose-600',
    weightage: '~30-40 Marks',
    modulesCount: 6,
    lecturesCount: 24,
    estimatedHours: 32,
    description: 'Visual arts, performing arts, architecture, literature, festivals, and UNESCO intangible heritage.',
    syllabusTopics: ['Indian Architecture & Sculptures', 'Classical Dances & Music', 'Bhakti & Sufi Movements', 'Temple Styles & Rock-Cut Caves', 'Folk Paintings & Puppetry'],
  },
  {
    id: 'world-history',
    name: 'World History',
    paperCode: 'GS Paper 1',
    paperTag: 'GS Paper 1 · Mains Only',
    icon: Landmark,
    iconBg: 'bg-indigo-100',
    iconColor: 'text-indigo-600',
    weightage: '~15-25 Marks',
    modulesCount: 5,
    lecturesCount: 18,
    estimatedHours: 24,
    description: 'Industrial revolution, World Wars, decolonization, Russian revolution, fascism, and cold war geopolitics.',
    syllabusTopics: ['Industrial Revolution & Capitalism', 'American & French Revolutions', 'World War I & Treaty of Versailles', 'Nazism & World War II', 'Decolonization & Cold War'],
  },
  {
    id: 'indian-history',
    name: 'Indian History',
    paperCode: 'GS Paper 1',
    paperTag: 'GS Paper 1 · Ancient, Medieval & Modern',
    icon: Scroll,
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-700',
    weightage: '~40-50 Marks',
    modulesCount: 8,
    lecturesCount: 42,
    estimatedHours: 58,
    description: 'Harappan civilization, Vedic era, Mauryas, Delhi Sultanate, Mughals, freedom struggle, and post-independence.',
    syllabusTopics: ['Indus Valley & Vedic Period', 'Buddhism, Jainism & Ashoka', 'Delhi Sultanate & Mughal Empire', 'British Conquest & 1857 Revolt', 'Gandhian Mass Movements'],
  },
  {
    id: 'society-and-issues',
    name: 'Society & Issues and Justice',
    paperCode: 'GS Paper 1 & 2',
    paperTag: 'GS Paper 1 & 2 · Social Justice',
    icon: Users,
    iconBg: 'bg-pink-100',
    iconColor: 'text-pink-600',
    weightage: '~45-55 Marks',
    modulesCount: 6,
    lecturesCount: 22,
    estimatedHours: 28,
    description: 'Indian social fabric, diversity, women empowerment, poverty, urbanization, social justice, and vulnerable sections.',
    syllabusTopics: ['Salient Features of Indian Society', 'Women Organizations & Gender Issues', 'Poverty & Developmental Agendas', 'Urbanization & Remedial Measures', 'Communalism & Secularism'],
  },
  {
    id: 'physical-geography',
    name: 'Physical Geography',
    paperCode: 'GS Paper 1',
    paperTag: 'GS Paper 1 · Geomorphology & Climatology',
    icon: Mountain,
    iconBg: 'bg-teal-100',
    iconColor: 'text-teal-600',
    weightage: '~35-45 Marks',
    modulesCount: 7,
    lecturesCount: 28,
    estimatedHours: 36,
    description: 'Geomorphology, plate tectonics, climatology, ocean currents, biogeography, and global seismic zones.',
    syllabusTopics: ['Earth Interior & Continental Drift', 'Plate Tectonics & Volcanism', 'Atmospheric Circulation & Monsoons', 'Ocean Currents & El Nino/La Nina', 'Biomes & Global Soil Systems'],
  },
  {
    id: 'indian-geography',
    name: 'Indian Geography',
    paperCode: 'GS Paper 1',
    paperTag: 'GS Paper 1 · Physiography & Resources',
    icon: MapPin,
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
    weightage: '~30-40 Marks',
    modulesCount: 6,
    lecturesCount: 26,
    estimatedHours: 34,
    description: 'Physiographic divisions of India, river drainage basins, climate, mineral distribution, and transportation corridors.',
    syllabusTopics: ['Himalayan & Peninsular Drainage', 'Indian Monsoon Mechanisms', 'Mineral & Energy Resources', 'Agricultural Cropping Patterns', 'Industrial Corridors & Logistics'],
  },
  {
    id: 'polity-and-governance',
    name: 'Polity and Governance',
    paperCode: 'GS Paper 2',
    paperTag: 'GS Paper 2 · Constitution & Governance',
    icon: Building2,
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    weightage: '~100-115 Marks',
    modulesCount: 10,
    lecturesCount: 52,
    estimatedHours: 68,
    description: 'Constitutional framework, Fundamental Rights, Parliament, Judiciary, Federalism, statutory bodies, and governance reforms.',
    syllabusTopics: ['Preamble & Fundamental Rights', 'Federal Structure & Inter-State Relations', 'Parliamentary Procedures & Committees', 'Judicial Review & Basic Structure', 'E-Governance & Citizen Charters'],
  },
  {
    id: 'international-relations',
    name: 'International Relations',
    paperCode: 'GS Paper 2',
    paperTag: 'GS Paper 2 · Foreign Policy & Global Orgs',
    icon: Globe,
    iconBg: 'bg-sky-100',
    iconColor: 'text-sky-600',
    weightage: '~40-50 Marks',
    modulesCount: 6,
    lecturesCount: 24,
    estimatedHours: 30,
    description: 'India and its neighborhood, bilateral ties, multilateral groupings (Quad, BRICS, SCO), UN reforms, and Indian diaspora.',
    syllabusTopics: ['Neighborhood First Policy', 'Indo-Pacific & Strategic Partnerships', 'Global Groupings (G20, Quad, BRICS)', 'UN Reforms & Bretton Woods', 'Geopolitics of West Asia & Europe'],
  },
  {
    id: 'economy',
    name: 'Economy',
    paperCode: 'GS Paper 3',
    paperTag: 'GS Paper 3 · Macroeconomics & Growth',
    icon: TrendingUp,
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-700',
    weightage: '~90-110 Marks',
    modulesCount: 9,
    lecturesCount: 48,
    estimatedHours: 62,
    description: 'Macroeconomics, Union Budget, banking & monetary policy, taxation & GST, agriculture, infrastructure, and inclusive growth.',
    syllabusTopics: ['National Income & Inflation Dynamics', 'Banking Sector & RBI Monetary Policy', 'Union Budget & Fiscal Policy', 'Agriculture Subsidies & Food Security', 'External Trade & Forex Reserves'],
  },
  {
    id: 'environment-and-ecology',
    name: 'Environment and Ecology',
    paperCode: 'GS Paper 3',
    paperTag: 'GS Paper 3 · Biodiversity & Climate Change',
    icon: Trees,
    iconBg: 'bg-green-100',
    iconColor: 'text-green-600',
    weightage: '~45-55 Marks',
    modulesCount: 7,
    lecturesCount: 30,
    estimatedHours: 38,
    description: 'Ecosystems, biodiversity conservation, protected area network, climate change treaties, carbon markets, and pollution laws.',
    syllabusTopics: ['Ecosystem Functions & Food Webs', 'National Parks & Biosphere Reserves', 'UNFCCC COP & Paris Agreement', 'Wildlife Protection Act & Green Tribunals', 'Renewable Energy Transition'],
  },
  {
    id: 'disaster-management',
    name: 'Disaster management',
    paperCode: 'GS Paper 3',
    paperTag: 'GS Paper 3 · Resilience & NDMA',
    icon: ShieldAlert,
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-600',
    weightage: '~15-25 Marks',
    modulesCount: 4,
    lecturesCount: 14,
    estimatedHours: 18,
    description: 'Vulnerability profile of India, disaster mitigation frameworks, Sendai Framework, NDMA guidelines, and early warnings.',
    syllabusTopics: ['Geological & Hydrological Disasters', 'Sendai Framework & National Policy', 'Community-Based Disaster Preparedness', 'Urban Flooding Mitigation Strategies', 'Post-Disaster Recovery & Reconstruction'],
  },
  {
    id: 'science-and-technology',
    name: 'Science and Technology',
    paperCode: 'GS Paper 3',
    paperTag: 'GS Paper 3 · Space, AI & Biotech',
    icon: Cpu,
    iconBg: 'bg-violet-100',
    iconColor: 'text-violet-600',
    weightage: '~35-45 Marks',
    modulesCount: 6,
    lecturesCount: 26,
    estimatedHours: 32,
    description: 'Space missions (ISRO), defense technology, biotechnology & genetics, artificial intelligence, quantum computing, and IPR.',
    syllabusTopics: ['ISRO Space Missions & Deep Space', 'Biotechnology & CRISPR Gene Editing', 'Artificial Intelligence & Supercomputing', 'Nuclear Technology & Clean Energy', 'Intellectual Property Rights (IPR)'],
  },
  {
    id: 'defence-and-security',
    name: 'Defence and Security',
    paperCode: 'GS Paper 3',
    paperTag: 'GS Paper 3 · Internal Security',
    icon: ShieldCheck,
    iconBg: 'bg-slate-100',
    iconColor: 'text-slate-700',
    weightage: '~35-45 Marks',
    modulesCount: 5,
    lecturesCount: 20,
    estimatedHours: 26,
    description: 'Border management, cyber warfare, left-wing extremism, insurgency in northeast, money laundering, and security agencies.',
    syllabusTopics: ['Border Infrastructure & Integrated Check-Posts', 'Left Wing Extremism (LWE) Dynamics', 'Cyber Warfare & Critical Infrastructure', 'Terror Financing & PMLA Laws', 'Role of CAPF & Intelligence Agencies'],
  },
  {
    id: 'ethics-and-integrity',
    name: 'Ethics and Integrity',
    paperCode: 'GS Paper 4',
    paperTag: 'GS Paper 4 · Theory & Philosophers',
    icon: HeartHandshake,
    iconBg: 'bg-rose-100',
    iconColor: 'text-rose-700',
    weightage: '~120-130 Marks',
    modulesCount: 7,
    lecturesCount: 32,
    estimatedHours: 42,
    description: 'Ethics in human actions, emotional intelligence, moral thinkers, civil service values, Nolan principles, and probity in governance.',
    syllabusTopics: ['Determinants & Consequences of Ethics', 'Human Values & Lessons from Great Leaders', 'Emotional Intelligence & Utility in Governance', 'Nolan Principles of Public Life', 'Right to Information & Code of Conduct'],
  },
  {
    id: 'ethics-case-studies',
    name: 'Ethics Case studies',
    paperCode: 'GS Paper 4',
    paperTag: 'GS Paper 4 · Case Studies Mastery',
    icon: FileCheck2,
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    weightage: '~120-130 Marks',
    modulesCount: 6,
    lecturesCount: 28,
    estimatedHours: 36,
    description: 'Framework-based solving of dilemma case studies, administrative conflicts, ethical reasoning, stakeholder matrix, and course of action.',
    syllabusTopics: ['Conflict of Interest Dilemmas', 'Whistleblowing & Corruption Cases', 'Disaster Relief & Resource Allocation', 'Corporate Governance & Environmental Ethics', 'Public Protest & Law and Order Situations'],
  },
  {
    id: 'essay',
    name: 'Essay',
    paperCode: 'Essay Paper',
    paperTag: 'Mains Paper 1 · 250 Marks',
    icon: PenTool,
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-700',
    weightage: '250 Marks',
    modulesCount: 5,
    lecturesCount: 16,
    estimatedHours: 22,
    description: 'Philosophical essays, socio-economic themes, brainstorm methodology, multidimensional outlining, and high-impact conclusions.',
    syllabusTopics: ['Decoding Philosophical & Abstract Prompts', 'PESTLE & Multi-Dimensional Frameworks', 'Crafting Compelling Anecdotes & Quotes', 'Coherence, Flow & Transitions Mastery', 'Time Management in 3-Hour Exam Format'],
  },
  {
    id: 'optional-subjects',
    name: 'Optional Subjects',
    paperCode: 'Optional Papers 1 & 2',
    paperTag: 'Mains Papers 6 & 7 · 500 Marks',
    icon: GraduationCap,
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-700',
    weightage: '500 Marks',
    modulesCount: 12,
    lecturesCount: 65,
    estimatedHours: 90,
    description: 'Subject-specific specialization archives, foundational theories, scholars, paper 1 & 2 mapping, and previous 15 years papers.',
    syllabusTopics: ['Disciplinary Foundational Theories', 'Thinkers, Paradigms & Contemporary Research', 'Paper 1 & Paper 2 Synergistic Linking', 'Advanced Answer-Writing & Diagram Integration', 'High-Yield Micro-Notes & Value Enrichment'],
  },
  {
    id: 'languages',
    name: 'Languages',
    paperCode: 'Compulsory Papers A & B',
    paperTag: 'Qualifying Papers · 600 Marks',
    icon: Languages,
    iconBg: 'bg-cyan-100',
    iconColor: 'text-cyan-700',
    weightage: 'Qualifying (300 + 300)',
    modulesCount: 4,
    lecturesCount: 14,
    estimatedHours: 18,
    description: 'Compulsory English and Indian Languages (Eighth Schedule), precis writing, reading comprehension, grammar, and translation skills.',
    syllabusTopics: ['Reading Comprehension Precision Techniques', 'High-Scoring Precis Writing Framework', 'English to Regional Language Translation', 'Essential Functional Grammar & Vocabulary', 'Short Essay Composition for Qualifying Tests'],
  },
  {
    id: 'csat',
    name: 'Csat',
    paperCode: 'Prelims Paper 2',
    paperTag: 'Prelims Qualifying · 200 Marks (33% Cutoff)',
    icon: Calculator,
    iconBg: 'bg-fuchsia-100',
    iconColor: 'text-fuchsia-700',
    weightage: 'Qualifying 66.67+ Marks',
    modulesCount: 8,
    lecturesCount: 38,
    estimatedHours: 48,
    description: 'Quantitative aptitude, logical reasoning, reading comprehension, data interpretation, critical thinking, and speed techniques.',
    syllabusTopics: ['Number System, HCF/LCM & Remainders', 'Permutations, Combinations & Probability', 'Logical Deduction, Syllogisms & Seating', 'Reading Comprehension Elimination Rules', 'Data Interpretation Tables, Graphs & Charts'],
  },
];

interface NotutorrCoursesViewProps {
  userPlan?: string;
  onOpenUpgradePlan?: () => void;
  onInstantUnlock?: (tier: PlanTier) => void;
}

export const NotutorrCoursesView: React.FC<NotutorrCoursesViewProps> = ({
  userPlan = 'Free',
  onOpenUpgradePlan,
  onInstantUnlock,
}) => {
  const [activeSubject, setActiveSubject] = useState<LearningSubjectNavItem | null>(null);
  const [bannerUrl, setBannerUrl] = useState<string>(() => {
    return adminService.getConfig().pageBanners?.courses || LEARNING_SPACE_BANNER;
  });

  useEffect(() => {
    const handleUpdate = () => {
      const cfg = adminService.getConfig();
      setBannerUrl(cfg.pageBanners?.courses || LEARNING_SPACE_BANNER);
    };
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, []);

  // If a subject is selected, render its dedicated new page
  if (activeSubject) {
    return (
      <LearningSubjectDetailView
        subject={activeSubject}
        subjectIcon={activeSubject.icon}
        onBack={() => setActiveSubject(null)}
        userPlan={userPlan}
        onOpenUpgradePlan={onOpenUpgradePlan}
        onInstantUnlock={onInstantUnlock}
      />
    );
  }

  // Default: Learning Space Landing Page with all 19 subjects
  return (
    <div className="w-full h-full flex flex-col items-center overflow-hidden select-none animate-in fade-in duration-200">
      {/* 1. COMPACT TOP ATTACHED HERO BANNER (MATCHING STUDY PLAN BANNER HEIGHT) */}
      <section
        aria-label="Learning Space Header Banner"
        className="w-full shrink-0 relative h-[120px] sm:h-[135px] lg:h-[145px] overflow-hidden border-b-2 border-white shadow-[0_8px_20px_-6px_rgba(100,116,139,0.1)] bg-[#F8FAFC]"
      >
        <img
          src={bannerUrl}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = LEARNING_SPACE_BANNER_PUBLIC;
          }}
          alt="Learning Space Foundation Banner"
          className="w-full h-full object-cover object-center"
          width={1920}
          height={800}
          loading="eager"
        />

        {/* Soft Ambient Scrim & Integrated Playfair Heading */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-black/20 flex flex-col items-center justify-center text-center p-3 sm:p-5 select-none">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/90 backdrop-blur-md shadow-2xs text-amber-800 text-[11px] font-bold mb-1.5 border border-white/80">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <CalendarCheck2 className="w-3 h-3 text-amber-600" />
            <span>UPSC CSE 2027 · General Studies & CSAT</span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] tracking-tight">
            Learning Space
          </h1>

          <p className="text-[11px] sm:text-xs text-white/90 font-medium max-w-md mt-0.5 drop-shadow-xs leading-normal">
            Master foundational concepts, faculty lecture archives, and core syllabus subjects.
          </p>
        </div>
      </section>

      {/* 2. 19 SUBJECT BUTTONS GRID (DESIGNED TO FIT CANVAS WITH ZERO SCROLL) */}
      <section
        aria-label="Learning Space Subject Modules"
        className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-3 sm:pt-4 lg:pt-5 pb-3 flex-1 flex flex-col justify-start"
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5 gap-2 sm:gap-2.5 lg:gap-3">
          {LEARNING_SPACE_SUBJECTS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSubject(item)}
                title={item.name}
                className="group flex items-center gap-2.5 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl sm:rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_3px_10px_rgba(0,0,0,0.03),inset_0_2px_4px_rgba(255,255,255,0.95)] hover:border-slate-300 hover:shadow-[0_6px_16px_rgba(0,0,0,0.06)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-150 cursor-pointer text-left min-w-0"
              >
                <div
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl ${item.iconBg} ${item.iconColor} flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform duration-200`}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <span className="text-[11px] sm:text-xs font-bold text-slate-800 group-hover:text-slate-950 transition-colors tracking-tight truncate">
                  {item.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter text="Notutorr IAS Academy · CSE 2027 Learning Space Ecosystem" />
    </div>
  );
};
