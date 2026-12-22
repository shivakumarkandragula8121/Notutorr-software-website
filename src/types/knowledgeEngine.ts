export type UpscKnowledgeCategory =
  | 'History'
  | 'Indian Polity and Constitution'
  | 'Governance'
  | 'International Relations'
  | 'Geography'
  | 'Indian Economy'
  | 'Environment and Ecology'
  | 'Science and Technology'
  | 'Art and Culture'
  | 'Society'
  | 'Ethics'
  | 'Security'
  | 'Agriculture'
  | 'Disaster Management'
  | 'Social Justice'
  | 'Government Schemes'
  | 'International Organisations'
  | 'Current Affairs'
  | 'Physical and Human Geography'
  | 'Geography Optional';

export type DomainTemplateType =
  | 'science'
  | 'international_org'
  | 'history'
  | 'constitution'
  | 'geography'
  | 'scheme'
  | 'economy'
  | 'general';

export type AcademicSectionKey =
  | 'conceptual_intro'
  | 'background_evolution'
  | 'fundamentals'
  | 'detailed_explanation'
  | 'structure_mechanism'
  | 'india_connection'
  | 'international_context'
  | 'recent_developments'
  | 'data_reports'
  | 'policies_initiatives'
  | 'challenges_analysis'
  | 'way_forward'
  | 'syllabus_integration'
  | 'prelims_relevance'
  | 'mains_relevance'
  | 'previous_year_questions'
  | 'related_topics'
  | 'references';

export interface RecentDevelopmentItem {
  eventDate: string;
  publicationDate: string;
  headline: string;
  summary: string;
  background?: string;
  detailedExplanation: string;
  entitiesInvolved: string[];
  indiaPosition: string;
  significance: string;
  upscRelevance: string;
  statusTag: 'Confirmed Event' | 'Announcement' | 'Proposal' | 'Ongoing Negotiation' | 'Future Target';
  sourceUrl?: string;
  sourceName?: string;
}

export interface DataStatisticItem {
  metric: string;
  value: string;
  unit: string;
  referenceYear: string;
  organization: string;
  sourceUrl?: string;
}

export interface PrelimsMcqItem {
  question: string;
  options: [string, string, string, string];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface VerifiedPyqItem {
  id: string;
  year: number;
  examType: 'Prelims' | 'Mains';
  paper: string;
  questionText: string;
  relevanceNote: string;
  answerOrApproach: string;
  verifiedSource: 'notutorr_db' | 'upsc_verified';
}

export interface SyllabusMappingItem {
  paper: string;
  syllabusTheme: string;
  connection: string;
}

export interface TopicImageItem {
  id: string;
  url: string;
  thumbnailUrl?: string;
  caption: string;
  category: string;
  creatorOrOrg: string;
  sourcePageUrl: string;
  attribution: string;
  license: string;
  licenseUrl?: string;
}

export type SourceCategory =
  | 'Official Government Sources'
  | 'International Organisations'
  | 'Research Publications'
  | 'Reports and Documents'
  | 'Reputed Newspapers'
  | 'Encyclopaedia and Background References';

export interface SourceReferenceItem {
  id: string;
  title: string;
  url: string;
  domain: string;
  category: SourceCategory;
  priorityTier: 1 | 2 | 3 | 4;
  publicationDate?: string;
  verified: boolean;
}

export interface AcademicSectionContent {
  key: AcademicSectionKey;
  order: number;
  title: string;
  navGroup:
    | 'Overview'
    | 'Fundamentals'
    | 'Detailed Explanation'
    | 'India Connection'
    | 'Current Affairs'
    | 'Data and Reports'
    | 'Challenges'
    | 'UPSC Relevance'
    | 'PYQs'
    | 'Related Topics'
    | 'References';
  markdown: string;
}

export interface RelatedTopicItem {
  title: string;
  category: string;
  reason: string;
}

export interface TopicClassificationResult {
  normalizedTopic: string;
  slug: string;
  categories: UpscKnowledgeCategory[];
  primaryDomain: DomainTemplateType;
  gsPapers: string[];
  optionalRelevance: string[];
  associatedConcepts: string[];
  hasContemporaryRelevance: boolean;
  requiresLiveResearch: boolean;
}

export interface AcademicBrief {
  id: string;
  slug: string;
  topic: string;
  subtitle?: string;
  classification: TopicClassificationResult;
  sections: AcademicSectionContent[];
  recentDevelopments: RecentDevelopmentItem[];
  statistics: DataStatisticItem[];
  prelimsFacts: string[];
  prelimsTraps: string[];
  prelimsMcqs: PrelimsMcqItem[];
  mainsFramework: {
    relevantPaper: string;
    possibleThemes: string[];
    dimensions: string[];
    introFramework: string;
    bodyFramework: string;
    conclusionFramework: string;
  };
  syllabusMappings: SyllabusMappingItem[];
  pyqs: VerifiedPyqItem[];
  images: TopicImageItem[];
  relatedTopics: RelatedTopicItem[];
  references: SourceReferenceItem[];
  lastCheckedDate: string;
  liveResearchUsed: boolean;
  verificationNotice?: string;
  version: number;
  cached: boolean;
  flaggedForQuality?: boolean;
  qualityNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeSectionRule {
  key: AcademicSectionKey;
  label: string;
  enabled: boolean;
  order: number;
  customInstruction: string;
}

export interface TrustedSourceRule {
  id: string;
  name: string;
  domain: string;
  category: SourceCategory;
  priorityTier: 1 | 2 | 3 | 4;
  enabled: boolean;
}

export interface KnowledgeAdminConfig {
  researchProvider: 'gemini_grounding_and_wiki' | 'internal_only';
  imageProvider: 'wikimedia_commons' | 'disabled';
  enableImageRetrieval: boolean;
  maxImagesPerBrief: number;
  requireImageAttribution: boolean;
  currentAffairsWindowMonths: number;
  maxBriefOutputTokens: number;
  cacheTtlHours: number;
  sections: KnowledgeSectionRule[];
  trustedSources: TrustedSourceRule[];
  blockedDomains: string[];
}

export interface SearchHistoryEntry {
  id: string;
  query: string;
  slug: string;
  categories: string[];
  createdAt: string;
}

export interface SavedBookmarkEntry {
  id: string;
  briefId: string;
  slug: string;
  topic: string;
  categories: string[];
  createdAt: string;
}
