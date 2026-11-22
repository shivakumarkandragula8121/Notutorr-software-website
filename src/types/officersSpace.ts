/**
 * NOTUTORR IAS - Officers Space Type Definitions
 * India's Premier Aspirant Forum: Dignified, Equal, Text-Only Academic Community
 */

export type OfficerCadre = 'IAS 2027' | 'IPS 2027' | 'IFS 2027' | 'IRS 2027' | 'State Civil Services';

export type AccountStatus = 'active' | 'under_review' | 'held' | 'suspended_3m' | 'suspended_6m' | 'banned';

export interface OfficerAvatarAccount {
  id: string;
  avatarName: string; // LIFETIME IMMUTABLE
  avatarUserId: string; // LIFETIME IMMUTABLE (e.g., @patel_ias27)
  avatarPic: string; // Can be changed
  cadre: OfficerCadre;
  optionalSubject: string;
  password: string; // Can be changed
  starsReceived: number;
  postsCount: number;
  reportsReceived: number; // If >= 10, automated suspension under review
  noticesReceived: number; // If >= 5, account placed on hold
  status: AccountStatus;
  registeredDate: string;
  isRegistered: boolean;
}

export type PostCategory =
  | 'All'
  | 'GS 4 Ethics Case Study'
  | 'Editorial & Governance'
  | 'Mains Answer Structure'
  | 'Prelims Dilemma'
  | 'Constitutional Law'
  | 'Officer Mindset';

export interface OfficerComment {
  id: string;
  postId: string;
  author: {
    name: string;
    userId: string;
    avatarPic: string;
    cadre: OfficerCadre;
  };
  content: string; // STRICTLY TEXT ONLY
  timestamp: string;
  starsCount: number;
  isStarredByMe: boolean;
  likesCount: number;
  isLikedByMe: boolean;
  reportsCount: number;
  isReportedByMe: boolean;
}

export interface OfficerPost {
  id: string;
  author: {
    name: string;
    userId: string;
    avatarPic: string;
    cadre: OfficerCadre;
    stars: number;
  };
  category: PostCategory;
  title: string;
  content: string; // STRICTLY TEXT ONLY (NO IMAGES ALLOWED)
  timestamp: string;
  starsCount: number;
  isStarredByMe: boolean;
  likesCount: number;
  isLikedByMe: boolean;
  dislikesCount: number;
  isDislikedByMe: boolean;
  commentsCount: number;
  comments: OfficerComment[];
  reportsCount: number; // Auto-suspended if total author reports reach 10
  isReportedByMe: boolean;
}

export interface LiveChatMessage {
  id: string;
  senderName: string;
  senderUserId: string;
  senderAvatarPic: string;
  senderCadre: OfficerCadre;
  text: string; // STRICTLY TEXT ONLY
  timestamp: string;
  stars: number;
}

export interface LiveChatRoom {
  id: string;
  title: string;
  topic: string;
  category: string;
  activeParticipantsCount: number;
  moderator: string;
  status: 'live' | 'upcoming';
  messages: LiveChatMessage[];
}

export interface OfficerNotification {
  id: string;
  type: 'star' | 'comment' | 'report_notice' | 'system';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
}

export type OfficersSpaceViewMode = 'landing_gate' | 'forum_feed' | 'live_debate' | 'my_profile';
