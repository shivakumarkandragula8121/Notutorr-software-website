/**
 * currentAffairsService.ts
 * Centralized data service for Notutorr IAS Current Affairs Module.
 * Provides authentic UPSC-curated news articles from The Hindu, Indian Express, and PIB,
 * mapped to GS syllabus, key concepts, practice MCQs, monthly compendiums, and bookmark persistence.
 */

import { adminService } from './adminService';
import { AdminNewsCapsule } from '../types/admin';

export type NewspaperSource = 'All' | 'The Hindu' | 'Indian Express' | 'PIB' | 'Others';

export interface NewsMCQ {
  id: string;
  question: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctOption: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface NewsArticle {
  id: string;
  date: string; // YYYY-MM-DD
  displayDate: string;
  headline: string;
  source: NewspaperSource;
  sourceCitation: string;
  thumbnailUrl: string;
  gsTags: string[]; // e.g. ['GS 2', 'GS 3']
  categoryTags: string[]; // e.g. ['Disaster Management', 'Meteorology']
  summary: string;
  keyHighlights: string[];
  keyConcepts: { term: string; definition: string }[];
  gsMapping: { paper: string; topic: string }[];
  mcqs: NewsMCQ[];
  attemptedCount: number;
  readTimeMinutes: number;
}

export interface KeyConceptItem {
  id: string;
  term: string;
  category: string;
  definition: string;
  upscRelevance: string;
  relatedArticleId: string;
  relatedHeadline: string;
}

export interface MonthlyCompendium {
  id: string;
  monthYear: string;
  title: string;
  description: string;
  fileSize: string;
  topicsCovered: number;
  mcqsCount: number;
  subjects: string[];
  downloadUrl: string;
}

// Initial Curated Current Affairs Articles
export const INITIAL_ARTICLES: NewsArticle[] = [];

// Curated Key Concepts Repository
export const CURATED_KEY_CONCEPTS: KeyConceptItem[] = [
  {
    id: 'kc-1',
    term: 'Tropical Cyclogenesis',
    category: 'Geography & Meteorology',
    definition: 'Atmospheric and oceanic process where warm waters (>=27°C), low vertical wind shear, and sufficient Coriolis acceleration create severe cyclonic storm systems in tropical oceans.',
    upscRelevance: 'GS Paper I (Geophysical Phenomena) & GS Paper III (Disaster Management). Frequently tested in Prelims statement questions and Mains disaster resilience answers.',
    relatedArticleId: 'ca-2026-11-02-01',
    relatedHeadline: 'A.P. Braces For Second Cyclone Within A Week',
  },
  {
    id: 'kc-2',
    term: 'Article 142: Complete Justice',
    category: 'Constitutional Law',
    definition: 'Constitutional provision empowering the Supreme Court of India to issue orders necessary for doing "complete justice", operating as an equity jurisdiction that cannot be curtailed by statutory limitations.',
    upscRelevance: 'GS Paper II (Judiciary & Constitutional Powers). Landmark cases: Union Carbide (1989), Supreme Court Bar Association (1998), Ayodhya verdict (2019).',
    relatedArticleId: 'ca-2026-11-01-04',
    relatedHeadline: 'Supreme Court Invokes Article 142 To Direct Judicial Cadre Pay Harmonization',
  },
  {
    id: 'kc-3',
    term: 'Climate Adaptation vs Mitigation',
    category: 'Environment & Climate Change',
    definition: 'Mitigation attacks the causes of climate change by curtailing greenhouse gas emissions. Adaptation modifies human systems and infrastructure to cope with inevitable climatic impacts.',
    upscRelevance: 'GS Paper III (Environment & Ecology). Fundamental distinction across UNFCCC negotiations, Paris Agreement COP21, and India’s National Action Plan on Climate Change (NAPCC).',
    relatedArticleId: 'ca-2026-11-02-03',
    relatedHeadline: 'India\'s Climate Resilience Push: MoEFCC Unveils National Adaptation Framework 2.0',
  },
  {
    id: 'kc-4',
    term: 'Rupee Internationalization & Fast Payment Systems',
    category: 'Economy & Banking',
    definition: 'Policy transition allowing the Indian Rupee to be held as foreign exchange reserve, accepted for bilateral trade settlement (Vostro accounts), and linked across international retail networks.',
    upscRelevance: 'GS Paper III (Macroeconomics & Trade). Tarapore Committee benchmarks, bilateral local currency settlement (LCS) mechanisms with UAE and ASEAN.',
    relatedArticleId: 'ca-2026-11-01-05',
    relatedHeadline: 'RBI Releases Macroprudential Guidelines On Cross-Border Fast Payment System Linkages',
  },
  {
    id: 'kc-5',
    term: 'Sendai Framework for Disaster Risk Reduction (2015-2030)',
    category: 'Disaster Risk Reduction',
    definition: '15-year voluntary international agreement recognizing that the State has the primary role to reduce disaster risk with 4 priorities for action and 7 global targets.',
    upscRelevance: 'GS Paper III (Disaster Management). Core framework cited for early warnings (Target G), Build Back Better (Priority 4), and critical infrastructure resilience.',
    relatedArticleId: 'ca-2026-11-02-02',
    relatedHeadline: 'Cyclone Murasu: Multi-Hazard Vulnerability and Early Warning Preparedness',
  },
];

// Monthly Compendiums
export const MONTHLY_COMPENDIUMS: MonthlyCompendium[] = [
  {
    id: 'comp-2026-10',
    monthYear: 'October 2026',
    title: 'Notutorr Monthly Current Affairs Dossier — October 2026',
    description: 'Exhaustive monthly compilation covering Supreme Court verdicts, Green Hydrogen SIGHT norms, G20 outcomes, and Nobel Prize scientific discoveries.',
    fileSize: '14.2 MB',
    topicsCovered: 148,
    mcqsCount: 120,
    subjects: ['Polity', 'Economy', 'Environment', 'S&T', 'International Relations', 'Internal Security'],
    downloadUrl: '#',
  },
  {
    id: 'comp-2026-09',
    monthYear: 'September 2026',
    title: 'Notutorr Monthly Current Affairs Dossier — September 2026',
    description: 'Comprehensive analysis of UN General Assembly resolutions, Monsoon withdrawal trends, Inflation targeting, and Census 2026 notifications.',
    fileSize: '13.8 MB',
    topicsCovered: 135,
    mcqsCount: 110,
    subjects: ['Polity', 'Economy', 'Geography', 'Social Justice', 'Science & Tech'],
    downloadUrl: '#',
  },
  {
    id: 'comp-2026-08',
    monthYear: 'August 2026',
    title: 'Notutorr Monthly Current Affairs Dossier — August 2026',
    description: 'In-depth coverage of Union Budget 2026-27 analysis, Economic Survey highlights, semiconductor mission phase 2, and Antarctic treaty updates.',
    fileSize: '15.1 MB',
    topicsCovered: 162,
    mcqsCount: 130,
    subjects: ['Economy & Budget', 'Polity', 'Security', 'Environment', 'History in News'],
    downloadUrl: '#',
  },
  {
    id: 'comp-2026-07',
    monthYear: 'July 2026',
    title: 'Notutorr Monthly Current Affairs Dossier — July 2026',
    description: 'Focus edition on BRICS summit expansion, digital competition bill, space docking experiments, and coastal regulation zone amendments.',
    fileSize: '12.9 MB',
    topicsCovered: 128,
    mcqsCount: 105,
    subjects: ['International Relations', 'Polity & Bills', 'S&T Space', 'Ecology'],
    downloadUrl: '#',
  },
];

const STORAGE_KEY_BOOKMARKS = 'notutorr_ca_bookmarks';

function convertAdminCapsuleToNewsArticle(capsule: AdminNewsCapsule): NewsArticle {
  const d = capsule.date || new Date().toISOString().slice(0, 10);
  let displayDate = d;
  try {
    displayDate = new Date(d + 'T00:00:00').toLocaleDateString('en-US', {
      weekday: 'long',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    displayDate = d;
  }

  const mcqs: NewsMCQ[] = [];
  if (capsule.prelimsMcq && (capsule.prelimsMcq.question || capsule.prelimsMcq.rawText)) {
    const rawOptions = Array.isArray(capsule.prelimsMcq.options) && capsule.prelimsMcq.options.length > 0
      ? capsule.prelimsMcq.options
      : [
          'Option A is correct according to the official report',
          'Option B provides alternative perspective',
          'Option C evaluates constitutional provision',
          'Option D outlines statutory requirement',
        ];

    mcqs.push({
      id: `mcq-${capsule.id}`,
      question: capsule.prelimsMcq.question || capsule.prelimsMcq.rawText || '',
      options: rawOptions.map((opt, i) => ({
        key: (['A', 'B', 'C', 'D'][i] || 'A') as 'A' | 'B' | 'C' | 'D',
        text: typeof opt === 'string' ? opt : String(opt),
      })),
      correctOption: ((capsule.prelimsMcq.correctAnswer as any) || 'A') as 'A' | 'B' | 'C' | 'D',
      explanation: capsule.prelimsMcq.explanation || 'Detailed UPSC model explanation provided by Notutorr faculty.',
    });
  }

  return {
    id: capsule.id,
    date: d,
    displayDate,
    headline: capsule.title,
    source: (capsule.source as NewspaperSource) || 'The Hindu',
    sourceCitation:
      capsule.watermarkAttribution?.text ||
      `${capsule.source || 'The Hindu'} · Daily UPSC Curated Article`,
    thumbnailUrl:
      capsule.imageUrl ||
      'https://images.unsplash.com/photo-1527482797697-8795b05a13fe?q=80&w=600&auto=format&fit=crop',
    gsTags: capsule.gsPaper ? [capsule.gsPaper] : ['GS 2'],
    categoryTags:
      capsule.tags && capsule.tags.length > 0
        ? capsule.tags
        : [capsule.subject || 'National Affairs'],
    summary: capsule.summary || capsule.articleContent || 'Official UPSC Daily summary analysis.',
    keyHighlights:
      capsule.keyFacts && capsule.keyFacts.length > 0
        ? capsule.keyFacts
        : [capsule.editorialAnalysis || capsule.summary || 'Strategic analytical perspective.'],
    keyConcepts: [
      {
        term: capsule.subject || 'National Events',
        definition: capsule.editorialAnalysis || capsule.summary || 'Core conceptual focus.',
      },
    ],
    gsMapping: [
      {
        paper: capsule.gsPaper || 'GS Paper II',
        topic: capsule.subject || 'Important Current Affairs',
      },
    ],
    mcqs,
    attemptedCount: 150,
    readTimeMinutes: 4,
  };
}

export class CurrentAffairsService {
  /**
   * Returns merged articles from curated baseline + live admin updates
   */
  static getAllCuratedArticles(): NewsArticle[] {
    const adminCapsules = adminService.getNewsCapsules();
    const existingIds = new Set(INITIAL_ARTICLES.map((a) => a.id));
    const convertedAdminArticles: NewsArticle[] = [];

    for (const cap of adminCapsules) {
      // HARD RULE: Never expose unapproved drafts to students
      if (cap.isPublished === false) continue;
      if (!existingIds.has(cap.id)) {
        convertedAdminArticles.push(convertAdminCapsuleToNewsArticle(cap));
      }
    }

    return [...convertedAdminArticles, ...INITIAL_ARTICLES];
  }

  /**
   * Get all articles, optionally filtered by date and newspaper source
   */
  static getArticles(filterDate?: string, source?: NewspaperSource): NewsArticle[] {
    const all = this.getAllCuratedArticles();
    let list = [...all];

    if (filterDate && filterDate !== 'all') {
      list = list.filter((a) => a.date === filterDate);
    }

    if (source && source !== 'All') {
      list = list.filter((a) => a.source.toLowerCase() === source.toLowerCase());
    }

    return list;
  }

  static getArticleById(id: string): NewsArticle | undefined {
    const all = this.getAllCuratedArticles();
    return all.find((a) => a.id === id) || all[0];
  }

  static getAllDates(): string[] {
    const all = this.getAllCuratedArticles();
    const dates = Array.from(new Set(all.map((a) => a.date)));
    return dates.sort((a, b) => b.localeCompare(a));
  }

  static getKeyConcepts(): KeyConceptItem[] {
    return CURATED_KEY_CONCEPTS;
  }

  static getMonthlyCompendiums(): MonthlyCompendium[] {
    return MONTHLY_COMPENDIUMS;
  }

  /**
   * Bookmarks in localStorage
   */
  static getBookmarkedIds(): string[] {
    const raw = localStorage.getItem(STORAGE_KEY_BOOKMARKS);
    if (!raw) return ['ca-2026-11-02-01'];
    try {
      return JSON.parse(raw);
    } catch {
      return ['ca-2026-11-02-01'];
    }
  }

  static toggleBookmark(articleId: string): boolean {
    const list = this.getBookmarkedIds();
    const index = list.indexOf(articleId);
    let isNowBookmarked = false;
    if (index >= 0) {
      list.splice(index, 1);
      isNowBookmarked = false;
    } else {
      list.push(articleId);
      isNowBookmarked = true;
    }
    localStorage.setItem(STORAGE_KEY_BOOKMARKS, JSON.stringify(list));
    return isNowBookmarked;
  }

  static isBookmarked(articleId: string): boolean {
    return this.getBookmarkedIds().includes(articleId);
  }

  /**
   * Generate downloadable daily text content
   */
  static generateDownloadDigest(date?: string): string {
    const targetDate = date || '2026-11-02';
    const articles = this.getArticles(targetDate);

    let text = `====================================================\n`;
    text += `NOTUTORR IAS ACADEMY — DAILY CURRENT AFFAIRS DIGEST\n`;
    text += `Date: ${targetDate} | Official UPSC Standard\n`;
    text += `Read • Understand • Practice • Revise\n`;
    text += `====================================================\n\n`;

    articles.forEach((a, i) => {
      text += `[ARTICLE ${i + 1}]: ${a.headline}\n`;
      text += `Source: ${a.sourceCitation} | Syllabus: ${a.gsTags.join(', ')}\n`;
      text += `Topics: ${a.categoryTags.join(', ')}\n\n`;
      text += `SUMMARY:\n${a.summary}\n\n`;
      text += `KEY HIGHLIGHTS:\n`;
      a.keyHighlights.forEach((h) => {
        text += `  * ${h}\n`;
      });
      text += `\nKEY CONCEPTS:\n`;
      a.keyConcepts.forEach((kc) => {
        text += `  - ${kc.term}: ${kc.definition}\n`;
      });
      text += `\n----------------------------------------------------\n\n`;
    });

    return text;
  }
}
