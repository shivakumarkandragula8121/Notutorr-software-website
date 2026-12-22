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
  BookOpen,
  Library,
  Search,
  FlaskConical,
  Dna,
  Brain,
  ChevronRight,
  Layers,
} from 'lucide-react';
import { LearningSpaceTrack, LearningSubjectItem } from '../../types/learningSpace';
import { LEARNING_SPACE_BANNER, LEARNING_SPACE_BANNER_PUBLIC } from '../../assets';
import { LearningSubjectDetailView } from './learning/LearningSubjectDetailView';
import { NotutorrWatermarkFooter } from '../layout/NotutorrWatermarkFooter';
import { PlanTier } from '../../services/subscriptionService';
import { adminService } from '../../services/adminService';
import { apiClient } from '../../services/apiClient';
import { useExam } from '../../context/ExamContext';
import { ExamScope, matchesExamFilter, normalizeExamScope } from '../../types/examination';
import {
  APPSC_LEARNING_SPACE_SUBJECTS,
  TGPSC_LEARNING_SPACE_SUBJECTS,
} from '../../data/learningSpaceExamCatalog';

export interface LearningSubjectNavItem extends LearningSubjectItem {
  icon: LucideIcon;
  isCustom?: boolean;
  track?: LearningSpaceTrack;
  classRange?: string;
}

export const NCERT_LEARNING_SPACE_SUBJECTS: LearningSubjectNavItem[] = [
  {
    id: 'ncert-history',
    name: 'NCERT History',
    paperCode: 'GS Paper 1',
    paperTag: 'NCERT · Ancient, Medieval & Modern',
    track: 'ncert',
    classRange: 'Class 6–12',
    icon: Scroll,
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-700',
    weightage: '~35-45 Marks',
    modulesCount: 3,
    lecturesCount: 13,
    estimatedHours: 36,
    description: 'Our Pasts I–III (Class 6–8) & Themes in Indian History I–III (Class 12) foundation modules.',
    syllabusTopics: ['Our Pasts Part I–III (VI–VIII)', 'Themes in Indian History I–III (XII)', 'Early Societies & Empires'],
  },
  {
    id: 'ncert-geography',
    name: 'NCERT Geography',
    paperCode: 'GS Paper 1',
    paperTag: 'NCERT · Physical & Indian Geography',
    track: 'ncert',
    classRange: 'Class 6–12',
    icon: Mountain,
    iconBg: 'bg-teal-100',
    iconColor: 'text-teal-600',
    weightage: '~30-40 Marks',
    modulesCount: 3,
    lecturesCount: 13,
    estimatedHours: 38,
    description: 'The Earth Our Habitat to Fundamentals of Physical Geography & India: Physical Environment.',
    syllabusTopics: ['Fundamentals of Physical Geography (XI)', 'India: Physical Environment (XI)', 'Human & Economic Geography (XII)'],
  },
  {
    id: 'ncert-polity',
    name: 'NCERT Indian Polity',
    paperCode: 'GS Paper 2',
    paperTag: 'NCERT · Constitution & Democracy',
    track: 'ncert',
    classRange: 'Class 6–12',
    icon: Building2,
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    weightage: '~45-60 Marks',
    modulesCount: 3,
    lecturesCount: 13,
    estimatedHours: 34,
    description: 'Democratic Politics I–II (Class 9–10), Indian Constitution at Work & Political Theory (Class 11–12).',
    syllabusTopics: ['Indian Constitution at Work (XI)', 'Political Theory (XI)', 'Politics in India Since Independence (XII)'],
  },
  {
    id: 'ncert-economy',
    name: 'NCERT Economy',
    paperCode: 'GS Paper 3',
    paperTag: 'NCERT · Macroeconomics & Development',
    track: 'ncert',
    classRange: 'Class 9–12',
    icon: TrendingUp,
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-700',
    weightage: '~40-55 Marks',
    modulesCount: 3,
    lecturesCount: 13,
    estimatedHours: 32,
    description: 'Understanding Economic Development (X), Indian Economic Development (XI) & Introductory Macroeconomics (XII).',
    syllabusTopics: ['Indian Economic Development (XI)', 'Introductory Macroeconomics (XII)', 'Money, Banking & Fiscal Deficit'],
  },
  {
    id: 'ncert-art-and-culture',
    name: 'NCERT Art & Culture',
    paperCode: 'GS Paper 1',
    paperTag: 'NCERT · Fine Arts & Heritage',
    track: 'ncert',
    classRange: 'Class 11–12',
    icon: Palette,
    iconBg: 'bg-rose-100',
    iconColor: 'text-rose-600',
    weightage: '~20-30 Marks',
    modulesCount: 3,
    lecturesCount: 13,
    estimatedHours: 24,
    description: 'An Introduction to Indian Art Part I & II, Living Craft Traditions and Heritage Crafts of India.',
    syllabusTopics: ['Prehistoric & Indus Arts', 'Mauryan & Temple Architecture', 'Indo-Islamic & Miniature Paintings'],
  },
  {
    id: 'ncert-science',
    name: 'NCERT General Science',
    paperCode: 'GS Paper 3',
    paperTag: 'NCERT · Physics, Chemistry & Everyday Tech',
    track: 'ncert',
    classRange: 'Class 6–10',
    icon: FlaskConical,
    iconBg: 'bg-violet-100',
    iconColor: 'text-violet-600',
    weightage: '~20-30 Marks',
    modulesCount: 3,
    lecturesCount: 13,
    estimatedHours: 28,
    description: 'Core General Science NCERT textbooks from Class 6 to Class 10 essential for Prelims Science concepts.',
    syllabusTopics: ['Motion, Optics & Electricity', 'Metals, Carbon & Reactions', 'Cell Biology & Human Physiology'],
  },
  {
    id: 'ncert-environment',
    name: 'NCERT Environment & Ecology',
    paperCode: 'GS Paper 3',
    paperTag: 'NCERT · Ecology Chapters & Biosphere',
    track: 'ncert',
    classRange: 'Class 12',
    icon: Trees,
    iconBg: 'bg-green-100',
    iconColor: 'text-green-600',
    weightage: '~25-35 Marks',
    modulesCount: 3,
    lecturesCount: 13,
    estimatedHours: 20,
    description: 'Class XII Biology Ecology Units (Organisms, Ecosystems, Biodiversity & Environmental Issues) & Chemistry Env.',
    syllabusTopics: ['Organisms & Populations', 'Ecosystem Energy Flow', 'Biodiversity & Conservation'],
  },
  {
    id: 'ncert-society',
    name: 'NCERT Indian Society',
    paperCode: 'GS Paper 1',
    paperTag: 'NCERT · Sociology & Social Change',
    track: 'ncert',
    classRange: 'Class 11–12',
    icon: Users,
    iconBg: 'bg-pink-100',
    iconColor: 'text-pink-600',
    weightage: '~25-35 Marks',
    modulesCount: 3,
    lecturesCount: 13,
    estimatedHours: 22,
    description: 'Introducing Sociology, Understanding Society (XI), Indian Society & Social Change and Development in India (XII).',
    syllabusTopics: ['Demographic Structure of India', 'Social Institutions & Caste', 'Cultural Change & Globalisation'],
  },
  {
    id: 'ncert-world-history',
    name: 'NCERT World History',
    paperCode: 'GS Paper 1',
    paperTag: 'NCERT · Contemporary World History',
    track: 'ncert',
    classRange: 'Class 9–12',
    icon: Landmark,
    iconBg: 'bg-indigo-100',
    iconColor: 'text-indigo-600',
    weightage: '~15-20 Marks',
    modulesCount: 3,
    lecturesCount: 13,
    estimatedHours: 22,
    description: 'India and the Contemporary World I & II (Class 9–10) & Themes in World History (Class 11).',
    syllabusTopics: ['French & Russian Revolutions', 'Industrial Revolution & Imperialism', 'Cold War & Bipolar World'],
  },
  {
    id: 'ncert-biology-biotech',
    name: 'NCERT Biology & Biotech',
    paperCode: 'GS Paper 3',
    paperTag: 'NCERT · Biotechnology & Genetics',
    track: 'ncert',
    classRange: 'Class 11–12',
    icon: Dna,
    iconBg: 'bg-cyan-100',
    iconColor: 'text-cyan-700',
    weightage: '~15-25 Marks',
    modulesCount: 3,
    lecturesCount: 13,
    estimatedHours: 20,
    description: 'High-yield Prelims Biology chapters on Human Health, Immunity, Microbes, Genetics & Biotechnology applications.',
    syllabusTopics: ['Human Health & Disease', 'Biotechnology Principles & Processes', 'GM Crops, RNAi & Gene Therapy'],
  },
  {
    id: 'ncert-ethics-psychology',
    name: 'NCERT Ethics & Psychology',
    paperCode: 'GS Paper 4',
    paperTag: 'NCERT · Attitude & Emotional Intelligence',
    track: 'ncert',
    classRange: 'Class 11–12',
    icon: Brain,
    iconBg: 'bg-rose-100',
    iconColor: 'text-rose-700',
    weightage: '~20-30 Marks',
    modulesCount: 3,
    lecturesCount: 13,
    estimatedHours: 18,
    description: 'Selected UPSC Ethics (GS-IV) foundations from NCERT Class 11–12 Psychology textbooks.',
    syllabusTopics: ['Self, Personality & Attitude', 'Emotional Intelligence & Empathy', 'Social Influence & Group Processes'],
  },
  {
    id: 'ncert-csat-maths',
    name: 'NCERT CSAT Foundation',
    paperCode: 'Prelims Paper 2',
    paperTag: 'NCERT · Class 6–10 Quantitative Base',
    track: 'ncert',
    classRange: 'Class 6–10',
    icon: Calculator,
    iconBg: 'bg-fuchsia-100',
    iconColor: 'text-fuchsia-700',
    weightage: 'Qualifying Base',
    modulesCount: 3,
    lecturesCount: 13,
    estimatedHours: 26,
    description: 'Essential Class 6–10 NCERT Mathematics chapters for CSAT Number System, Ratio, Algebra, Geometry & Mensuration.',
    syllabusTopics: ['Number System & Linear Equations', 'Percentage, Ratio & Profit/Loss', 'Combinatorics, Probability & Data'],
  },
];

export function mergeLearningSpaceSubjects(
  backendSubjects: any[] = [],
  deletedIds: string[] = [],
  trackFilter?: LearningSpaceTrack
): LearningSubjectNavItem[] {
  const deletedSet = new Set(deletedIds);
  const byId = new Map<string, any>();
  for (const bs of backendSubjects) {
    if (bs?.id) byId.set(String(bs.id), bs);
  }

  const baseCatalog: LearningSubjectNavItem[] = [
    ...LEARNING_SPACE_SUBJECTS.map((s) => ({
      ...s,
      track: 'study-material' as const,
      examScope: 'UPSC_CSE' as const,
    })),
    ...APPSC_LEARNING_SPACE_SUBJECTS.map((s) => ({
      ...s,
      track: 'study-material' as const,
      examScope: 'APPSC_GROUP_1' as const,
    })),
    ...TGPSC_LEARNING_SPACE_SUBJECTS.map((s) => ({
      ...s,
      track: 'study-material' as const,
      examScope: 'TGPSC_GROUP_1' as const,
    })),
    ...NCERT_LEARNING_SPACE_SUBJECTS.map((s) => ({
      ...s,
      examScope: 'SHARED' as const,
    })),
  ];

  const merged: LearningSubjectNavItem[] = [];
  const seen = new Set<string>();

  for (const base of baseCatalog) {
    if (deletedSet.has(base.id)) continue;
    const override = byId.get(base.id);
    const resolvedTrack: LearningSpaceTrack =
      override?.track === 'ncert' || override?.track === 'study-material'
        ? override.track
        : base.track;
    seen.add(base.id);

    if (override) {
      merged.push({
        ...base,
        name: override.name || base.name,
        paperCode: override.paperCode || base.paperCode,
        paperTag: override.paperName ? `${override.paperCode || base.paperCode} · ${override.paperName}` : base.paperTag,
        track: resolvedTrack,
        examScope: normalizeExamScope(
          override.examScope || override.metadata?.examScope,
          resolvedTrack === 'ncert' ? 'SHARED' : base.examScope || 'UPSC_CSE'
        ),
        classRange: override.classRange || base.classRange || '',
        weightage: override.mainsWeightageMarks || override.prelimsWeightageMarks || base.weightage,
        estimatedHours: Number(override.estimatedHours || base.estimatedHours),
        modulesCount: Number(override.modulesCount ?? base.modulesCount),
        description: override.description || base.description,
      });
    } else {
      merged.push(base);
    }
  }

  for (const bs of backendSubjects) {
    if (!bs?.id || seen.has(bs.id) || deletedSet.has(bs.id)) continue;
    seen.add(bs.id);
    const resolvedTrack: LearningSpaceTrack =
      bs.track === 'ncert' || String(bs.id).startsWith('ncert-') ? 'ncert' : 'study-material';
    merged.push({
      id: bs.id,
      name: bs.name || 'Untitled Subject',
      paperCode: bs.paperCode || (resolvedTrack === 'ncert' ? 'NCERT' : 'GS Paper 1'),
      paperTag: `${bs.paperCode || (resolvedTrack === 'ncert' ? 'NCERT' : 'GS Paper 1')} · ${
        bs.paperName || (resolvedTrack === 'ncert' ? 'NCERT Foundation' : 'General Studies')
      }`,
      track: resolvedTrack,
      examScope: normalizeExamScope(
        bs.examScope || bs.metadata?.examScope,
        resolvedTrack === 'ncert'
          ? 'SHARED'
          : String(bs.id).startsWith('appsc-')
            ? 'APPSC_GROUP_1'
            : String(bs.id).startsWith('tgpsc-')
              ? 'TGPSC_GROUP_1'
              : 'UPSC_CSE'
      ),
      classRange: bs.classRange || (resolvedTrack === 'ncert' ? 'Class 6–12' : ''),
      icon: resolvedTrack === 'ncert' ? Library : BookOpen,
      iconBg: resolvedTrack === 'ncert' ? 'bg-emerald-100' : 'bg-blue-100',
      iconColor: resolvedTrack === 'ncert' ? 'text-emerald-600' : 'text-blue-600',
      weightage: bs.mainsWeightageMarks || bs.prelimsWeightageMarks || '25-35 Marks',
      modulesCount: Number(bs.modulesCount || 0),
      lecturesCount: Number(bs.chaptersCount || 0),
      estimatedHours: Number(bs.estimatedHours || 30),
      description:
        bs.description ||
        (resolvedTrack === 'ncert'
          ? 'NCERT foundation textbook subject managed via Notutorr Admin Learning Space.'
          : 'UPSC CSE subject module managed via Notutorr Admin Learning Space.'),
      syllabusTopics: [],
      isCustom: true,
    });
  }

  return trackFilter ? merged.filter((s) => s.track === trackFilter) : merged;
}

// Exactly the 19 core Study Material subjects requested in precise order
export const LEARNING_SPACE_SUBJECTS: LearningSubjectNavItem[] = [
  {
    id: 'art-and-culture',
    name: 'Art and Culture',
    paperCode: 'GS Paper 1',
    paperTag: 'GS Paper 1 · Prelims & Mains',
    track: 'study-material',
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
  const { activeExam, activeMeta, prepMode, secondaryExam } = useExam();
  const [activeSubject, setActiveSubject] = useState<LearningSubjectNavItem | null>(null);
  const [activeMode, setActiveMode] = useState<LearningSpaceTrack>('study-material');
  const [ncertClassFilter, setNcertClassFilter] = useState<'all' | '6-10' | '11-12'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [subjects, setSubjects] = useState<LearningSubjectNavItem[]>(() =>
    mergeLearningSpaceSubjects([], [])
  );
  const [bannerUrl, setBannerUrl] = useState<string>(() => {
    return adminService.getConfig().pageBanners?.courses || LEARNING_SPACE_BANNER;
  });

  useEffect(() => {
    if (!activeSubject) return;
    const scope = activeSubject.examScope || (activeSubject.track === 'ncert' ? 'SHARED' : 'UPSC_CSE');
    if (
      !matchesExamFilter(scope, activeExam, {
        defaultWhenMissing: 'UPSC_CSE',
        prepMode,
        secondaryExam,
      })
    ) {
      setActiveSubject(null);
    }
  }, [activeExam, prepMode, secondaryExam]);

  const loadSubjects = async () => {
    try {
      const json = await apiClient.get<{ success?: boolean; data?: any[]; deletedIds?: string[] }>(
        '/learning-space/subjects'
      );
      if (json?.success) {
        setSubjects(mergeLearningSpaceSubjects(json.data || [], json.deletedIds || []));
      }
    } catch {
      // keep default catalog
    }
  };

  useEffect(() => {
    loadSubjects();
    const handleUpdate = () => {
      const cfg = adminService.getConfig();
      setBannerUrl(cfg.pageBanners?.courses || LEARNING_SPACE_BANNER);
      loadSubjects();
    };
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    window.addEventListener('notutorr:learning_space_updated', handleUpdate);
    return () => {
      window.removeEventListener('notutorr:admin_updated', handleUpdate);
      window.removeEventListener('notutorr:learning_space_updated', handleUpdate);
    };
  }, []);

  const studyMaterialSubjects = subjects.filter((s) => {
    if ((s.track || 'study-material') !== 'study-material') return false;
    const scope = s.examScope || 'UPSC_CSE';
    return matchesExamFilter(scope, activeExam, {
      defaultWhenMissing: 'UPSC_CSE',
      prepMode,
      secondaryExam,
    });
  });
  const ncertSubjects = subjects.filter((s) => s.track === 'ncert');

  const visibleSubjects = (activeMode === 'ncert' ? ncertSubjects : studyMaterialSubjects).filter((item) => {
    if (activeMode === 'ncert' && ncertClassFilter !== 'all') {
      const cr = (item.classRange || '').toLowerCase();
      if (ncertClassFilter === '6-10' && !cr.includes('6') && !cr.includes('9') && !cr.includes('10')) {
        return false;
      }
      if (ncertClassFilter === '11-12' && !cr.includes('11') && !cr.includes('12')) {
        return false;
      }
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.paperCode.toLowerCase().includes(q) ||
      (item.description || '').toLowerCase().includes(q) ||
      (item.classRange || '').toLowerCase().includes(q)
    );
  });

  // If a subject is selected, render its dedicated detail page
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

  // Default: New Two-Mode Learning Space Landing Page (Notutorr Study Material | NCERT)
  return (
    <div className="w-full h-full flex flex-col items-center overflow-hidden select-none animate-in fade-in duration-200 bg-transparent">
      {/* 1. COMPACT TOP ATTACHED HERO BANNER */}
      <section
        aria-label="Learning Space Header Banner"
        className="w-full shrink-0 relative h-[116px] sm:h-[130px] lg:h-[140px] overflow-hidden border-b border-[#293A52] bg-[#141B26]"
      >
        <img
          src={bannerUrl}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = LEARNING_SPACE_BANNER_PUBLIC;
          }}
          alt="Learning Space Foundation Banner"
          className="w-full h-full object-cover object-center opacity-85"
          width={1920}
          height={800}
          loading="eager"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#080C13] via-[#101319]/65 to-transparent flex flex-col items-center justify-center text-center p-3 sm:p-4 select-none">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#141B26]/90 backdrop-blur-md shadow-sm text-[#3294FF] text-[11px] font-bold mb-1 border border-[#293A52]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <CalendarCheck2 className="w-3 h-3 text-[#3294FF]" />
            <span>
              {activeMode === 'ncert'
                ? `${activeExam === 'UPSC_CSE' ? 'UPSC CSE 2027' : activeMeta.headerBadge} · Shared NCERT Foundation Library (Class VI – XII)`
                : activeExam === 'UPSC_CSE'
                  ? 'UPSC CSE 2027 · General Studies, Optional & CSAT'
                  : `${activeMeta.headerBadge} · State Group I & Core GS Study Material`}
            </span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-[#F4F7FC] drop-shadow-md tracking-tight">
            Learning Space
          </h1>

          <p className="text-[11px] sm:text-xs text-[#A6B1C2] font-medium max-w-lg mt-0.5 leading-normal">
            {activeMode === 'ncert'
              ? 'Build rock-solid conceptual clarity with structured Class 6–12 NCERT books, chapter notes & practice MCQs.'
              : 'Master foundational concepts, faculty lecture archives, and core syllabus subjects.'}
          </p>
        </div>
      </section>

      {/* 2. MODE SWITCH BAR + FILTER CONTROLS */}
      <section
        aria-label="Learning Space Mode Switcher"
        className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-3.5 pb-2 shrink-0"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#101622] border border-[#223047] rounded-2xl p-2 sm:p-2.5 shadow-sm">
          {/* Two-Mode Switch */}
          <div
            role="tablist"
            aria-label="Learning Space Curriculum Mode"
            className="inline-flex items-center p-1 rounded-xl bg-[#0A0F18] border border-[#1E2B40] gap-1 self-start sm:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'study-material'}
              onClick={() => {
                setActiveMode('study-material');
                setSearchQuery('');
              }}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeMode === 'study-material'
                  ? 'bg-[#1677F8] text-white shadow-md shadow-blue-950/50'
                  : 'text-[#A6B1C2] hover:text-white hover:bg-[#141D2E]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Notutorr Study Material</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                  activeMode === 'study-material'
                    ? 'bg-white/20 text-white'
                    : 'bg-[#172235] text-[#8E9BB0]'
                }`}
              >
                {studyMaterialSubjects.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'ncert'}
              onClick={() => {
                setActiveMode('ncert');
                setSearchQuery('');
              }}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeMode === 'ncert'
                  ? 'bg-[#1677F8] text-white shadow-md shadow-blue-950/50'
                  : 'text-[#A6B1C2] hover:text-white hover:bg-[#141D2E]'
              }`}
            >
              <Library className="w-3.5 h-3.5" />
              <span>NCERT</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                  activeMode === 'ncert'
                    ? 'bg-white/20 text-white'
                    : 'bg-[#172235] text-[#8E9BB0]'
                }`}
              >
                {ncertSubjects.length}
              </span>
            </button>
          </div>

          {/* Right: Optional Class Filter (NCERT mode) + Search */}
          <div className="flex flex-wrap items-center gap-2 flex-1 md:justify-end">
            {activeMode === 'ncert' && (
              <div className="inline-flex items-center gap-1 bg-[#0A0F18] border border-[#1E2B40] rounded-xl p-1">
                {(
                  [
                    { id: 'all', label: 'All Classes' },
                    { id: '6-10', label: 'Class 6–10' },
                    { id: '11-12', label: 'Class 11–12' },
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setNcertClassFilter(pill.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      ncertClassFilter === pill.id
                        ? 'bg-[#1B2B44] text-[#38BDF8] border border-[#3294FF]/40'
                        : 'text-[#8E9BB0] hover:text-white'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
            )}

            <div className="relative flex-1 sm:flex-initial sm:w-56">
              <Search className="w-3.5 h-3.5 text-[#7B8CA6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  activeMode === 'ncert' ? 'Search NCERT subjects...' : 'Search Study Material...'
                }
                className="w-full h-9 pl-8 pr-3 rounded-xl bg-[#0A0F18] border border-[#223047] text-xs text-[#F4F7FC] placeholder-[#6E7F9B] outline-none focus:border-[#3294FF]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. SUBJECT CARDS WORKSPACE (DYNAMICALLY SWITCHES BETWEEN STUDY MATERIAL & NCERT) */}
      <section
        aria-label={
          activeMode === 'ncert' ? 'NCERT Subject Modules' : 'Notutorr Study Material Modules'
        }
        className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-1.5 pb-4 flex-1 flex flex-col justify-start overflow-y-auto"
      >
        {visibleSubjects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#293A52] bg-[#101622] p-10 text-center my-4">
            <BookOpen className="w-9 h-9 text-[#3294FF]/60 mx-auto mb-2.5" />
            <div className="text-sm font-bold text-[#F4F7FC]">No subjects match your filter</div>
            <p className="text-xs text-[#8E9BB0] mt-1">
              Try clearing your search query or switching filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setNcertClassFilter('all');
              }}
              className="mt-3 px-4 py-1.5 rounded-xl bg-[#1677F8] text-white text-xs font-bold cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : activeMode === 'study-material' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5 gap-2.5 lg:gap-3 pt-1">
            {visibleSubjects.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSubject(item)}
                  title={item.name}
                  className="group flex items-center gap-2.5 px-3 py-2.5 sm:px-3.5 sm:py-3 rounded-xl sm:rounded-[14px] bg-[#141D2D] border border-[#24354F] shadow-sm hover:border-[#3294FF]/70 hover:bg-[#19253A] hover:scale-[1.015] active:scale-[0.98] transition-all duration-150 cursor-pointer text-left min-w-0"
                >
                  <div className="w-8 h-8 rounded-xl bg-[#0D1420] border border-[#253652] text-[#3294FF] flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 group-hover:border-[#1677F8] transition-all duration-200">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] sm:text-xs font-bold text-[#F4F7FC] group-hover:text-[#3294FF] transition-colors tracking-tight truncate">
                      {item.name}
                    </div>
                    <div className="text-[10px] text-[#7F91AB] truncate mt-0.5">
                      {item.paperCode}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 pt-1">
            {visibleSubjects.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSubject(item)}
                  title={item.name}
                  className="group flex flex-col justify-between p-4 rounded-2xl bg-[#111A2B] border border-[#24354F] shadow-sm hover:border-[#3294FF]/75 hover:bg-[#162238] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-150 cursor-pointer text-left"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="w-9 h-9 rounded-xl bg-[#0B121F] border border-[#253652] text-[#38BDF8] flex items-center justify-center shrink-0 group-hover:border-[#3294FF] group-hover:text-[#3294FF] transition-colors">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#3294FF]/15 border border-[#3294FF]/35 text-[#60B0FF] text-[10px] font-bold whitespace-nowrap">
                        {item.classRange || 'Class 6–12'}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-[#F4F7FC] group-hover:text-[#3294FF] transition-colors tracking-tight truncate">
                      {item.name}
                    </h3>
                    <p className="text-[11px] text-[#94A5BE] mt-1 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-3.5 pt-2.5 border-t border-[#1E2C42] flex items-center justify-between text-[11px]">
                    <span className="text-[#7F91AB] font-semibold flex items-center gap-1">
                      <Layers className="w-3 h-3 text-[#3294FF]" />
                      {item.modulesCount || 3} Modules · {item.paperCode}
                    </span>
                    <span className="inline-flex items-center gap-0.5 font-bold text-[#3294FF] group-hover:translate-x-0.5 transition-transform">
                      Study
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        text={
          activeExam === 'UPSC_CSE'
            ? 'Notutorr IAS Academy · CSE 2027 Learning Space Ecosystem'
            : `Notutorr Academy · ${activeMeta.name} Learning Space Ecosystem`
        }
      />
    </div>
  );
};
