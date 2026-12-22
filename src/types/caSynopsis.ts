export type CaSynopsisStatus = 'draft' | 'scheduled' | 'published' | 'archived';

export type CaSynopsisSectionType = 'common_news' | 'key_topics';

export type CaSynopsisTopicStatus = 'pending_approval' | 'draft' | 'published' | 'archived';

export interface CaSynopsisTopic {
  id: string;
  sectionId: string;
  articleId: string | null;
  topicTitle: string;
  /** Stored in backend & admin for editorial tracking; never used to split student synopsis by newspaper */
  originalSource?: string;
  gsPaper: string;
  subject: string;
  displayOrder: number;
  status: CaSynopsisTopicStatus;
  articleMissing?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CaSynopsisSection {
  id: string;
  synopsisId: string;
  sectionType: CaSynopsisSectionType;
  displayOrder: number;
}

export interface DailyCaSynopsis {
  id: string;
  synopsisDate: string; // YYYY-MM-DD (IST)
  title: string;
  status: CaSynopsisStatus;
  totalTopics: number;
  scheduledFor?: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string | null;
}

export interface CaSynopsisDashboardMetrics {
  synopsisDate: string;
  totalCommonNews: number;
  totalKeyTopics: number;
  publishedTopics: number;
  draftTopics: number;
  pendingApproval: number;
  lastUpdated: string | null;
}

export interface DailyCaSynopsisDetail {
  synopsis: DailyCaSynopsis;
  sections: CaSynopsisSection[];
  commonNews: CaSynopsisTopic[];
  keyTopics: CaSynopsisTopic[];
  metrics: CaSynopsisDashboardMetrics;
}

export interface StudentCaSynopsisPayload {
  synopsis: DailyCaSynopsis | null;
  commonNews: Array<Omit<CaSynopsisTopic, 'originalSource'>>;
  keyTopics: Array<Omit<CaSynopsisTopic, 'originalSource'>>;
  totalTopics: number;
  selectedDate: string;
  availableDates: string[];
}

export interface CaEligibleArticleCandidate {
  articleId: string;
  title: string;
  date: string;
  gsPaper: string;
  subject: string;
  source: string;
  approvalState: 'Published' | 'Approved' | 'Pending Approval';
  isEligibleForSynopsis: boolean;
}
