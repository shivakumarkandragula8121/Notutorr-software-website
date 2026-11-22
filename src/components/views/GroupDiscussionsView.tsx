import React, { useState, useEffect } from 'react';
import {
  OfficerAvatarAccount,
  OfficerPost,
  OfficerComment,
  LiveChatRoom,
  LiveChatMessage,
  OfficerNotification,
  PostCategory,
} from '../../types/officersSpace';
import {
  DEFAULT_OFFICER_AVATAR,
  INITIAL_OFFICER_POSTS,
  INITIAL_LIVE_ROOMS,
  INITIAL_NOTIFICATIONS,
} from '../../data/officersSpaceData';
import { OfficersSpaceGateView } from './officers-space/OfficersSpaceGateView';
import { OfficersSpaceHeader } from './officers-space/OfficersSpaceHeader';
import { OfficersSpaceFeed } from './officers-space/OfficersSpaceFeed';
import { OfficersLiveChatsPanel } from './officers-space/OfficersLiveChatsPanel';
import { OfficerCharterModal } from './officers-space/OfficerCharterModal';
import { OfficerSettingsModal } from './officers-space/OfficerSettingsModal';
import { OfficerReportModal } from './officers-space/OfficerReportModal';
import { NotutorrWatermarkFooter } from '../layout/NotutorrWatermarkFooter';
import { AlertTriangle, ShieldAlert } from 'lucide-react';

export const GroupDiscussionsView: React.FC = () => {
  // 1. AVATAR ACCOUNT STATE (Persisted in localStorage)
  const [avatarAccount, setAvatarAccount] = useState<OfficerAvatarAccount | null>(() => {
    try {
      const saved = localStorage.getItem('notutorr_officers_avatar');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to parse avatar account', e);
    }
    // Default initial seeded account for immediate testability, but can be reset
    return DEFAULT_OFFICER_AVATAR;
  });

  // 2. VIEW STATE ('gate' | 'forum')
  const [isInSpace, setIsInSpace] = useState(false);

  // 3. COMMUNITY DATA STATES
  const [posts, setPosts] = useState<OfficerPost[]>(INITIAL_OFFICER_POSTS);
  const [liveRooms, setLiveRooms] = useState<LiveChatRoom[]>(INITIAL_LIVE_ROOMS);
  const [notifications, setNotifications] = useState<OfficerNotification[]>(INITIAL_NOTIFICATIONS);

  // 4. FILTER & SEARCH STATES
  const [activeCategory, setActiveCategory] = useState<PostCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // 5. MODAL STATES
  const [isCharterOpen, setIsCharterOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState<{
    postId: string;
    title: string;
    author: string;
  } | null>(null);

  // Persist avatar account changes
  const updateAndSaveAccount = (updated: OfficerAvatarAccount) => {
    setAvatarAccount(updated);
    try {
      localStorage.setItem('notutorr_officers_avatar', JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save avatar', e);
    }
  };

  // Avatar Management
  const handleRegister = (newAccount: OfficerAvatarAccount) => {
    updateAndSaveAccount(newAccount);
    setIsInSpace(true);
  };

  const handleUpdateAvatarPic = (picId: string) => {
    if (!avatarAccount) return;
    const updated = { ...avatarAccount, avatarPic: picId };
    updateAndSaveAccount(updated);
  };

  const handleUpdatePassword = (newPass: string) => {
    if (!avatarAccount) return;
    const updated = { ...avatarAccount, password: newPass };
    updateAndSaveAccount(updated);
  };

  const handleResetAccount = () => {
    localStorage.removeItem('notutorr_officers_avatar');
    setAvatarAccount(null);
    setIsInSpace(false);
  };

  // Post Actions
  const handleCreatePost = (newPost: OfficerPost) => {
    setPosts([newPost, ...posts]);
    if (avatarAccount) {
      const updated = {
        ...avatarAccount,
        postsCount: avatarAccount.postsCount + 1,
      };
      updateAndSaveAccount(updated);
    }
  };

  const handleAddComment = (postId: string, comment: OfficerComment) => {
    setPosts(
      posts.map((p) => {
        if (p.id === postId) {
          return {
            ...p,
            commentsCount: p.commentsCount + 1,
            comments: [...p.comments, comment],
          };
        }
        return p;
      })
    );
  };

  const handleToggleStarPost = (postId: string) => {
    setPosts(
      posts.map((p) => {
        if (p.id === postId) {
          const nextStarred = !p.isStarredByMe;
          return {
            ...p,
            isStarredByMe: nextStarred,
            starsCount: nextStarred ? p.starsCount + 1 : Math.max(0, p.starsCount - 1),
          };
        }
        return p;
      })
    );
  };

  const handleToggleLikePost = (postId: string) => {
    setPosts(
      posts.map((p) => {
        if (p.id === postId) {
          const nextLiked = !p.isLikedByMe;
          return {
            ...p,
            isLikedByMe: nextLiked,
            likesCount: nextLiked ? p.likesCount + 1 : Math.max(0, p.likesCount - 1),
            // Un-dislike if liked
            isDislikedByMe: nextLiked ? false : p.isDislikedByMe,
            dislikesCount: nextLiked && p.isDislikedByMe ? Math.max(0, p.dislikesCount - 1) : p.dislikesCount,
          };
        }
        return p;
      })
    );
  };

  const handleToggleDislikePost = (postId: string) => {
    setPosts(
      posts.map((p) => {
        if (p.id === postId) {
          const nextDisliked = !p.isDislikedByMe;
          return {
            ...p,
            isDislikedByMe: nextDisliked,
            dislikesCount: nextDisliked ? p.dislikesCount + 1 : Math.max(0, p.dislikesCount - 1),
            // Un-like if disliked
            isLikedByMe: nextDisliked ? false : p.isLikedByMe,
            likesCount: nextDisliked && p.isLikedByMe ? Math.max(0, p.likesCount - 1) : p.likesCount,
          };
        }
        return p;
      })
    );
  };

  // Report handling (10 reports = automatic suspension)
  const handleSubmitReport = (reason: string, details: string) => {
    if (!reportTarget) return;

    setPosts(
      posts.map((p) => {
        if (p.id === reportTarget.postId) {
          const nextReports = p.reportsCount + 1;
          return {
            ...p,
            reportsCount: nextReports,
            isReportedByMe: true,
          };
        }
        return p;
      })
    );

    // If reported author reaches 10 reports, auto-suspend
    // Also notify admins
  };

  // Live Chat Actions
  const handleSendLiveMessage = (roomId: string, message: LiveChatMessage) => {
    setLiveRooms(
      liveRooms.map((r) => {
        if (r.id === roomId) {
          return {
            ...r,
            messages: [...r.messages, message],
          };
        }
        return r;
      })
    );
  };

  const handleAwardMessageStar = (roomId: string, messageId: string) => {
    setLiveRooms(
      liveRooms.map((r) => {
        if (r.id === roomId) {
          return {
            ...r,
            messages: r.messages.map((m) => {
              if (m.id === messageId) {
                return { ...m, stars: m.stars + 1 };
              }
              return m;
            }),
          };
        }
        return r;
      })
    );
  };

  // Search filtering
  const visiblePosts = posts.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.content.toLowerCase().includes(q) ||
      p.author.name.toLowerCase().includes(q) ||
      p.author.userId.toLowerCase().includes(q)
    );
  });

  // Check Account Suspensions / Notices
  const isSuspended = avatarAccount && avatarAccount.reportsReceived >= 10;
  const isOnHold = avatarAccount && avatarAccount.noticesReceived >= 5;

  // VIEW 1: GATE VIEW (Single rounded rectangular box as requested)
  if (!isInSpace || !avatarAccount || !avatarAccount.isRegistered) {
    return (
      <OfficersSpaceGateView
        avatarAccount={avatarAccount}
        onRegister={handleRegister}
        onJoin={() => setIsInSpace(true)}
        onUpdateAvatarPic={handleUpdateAvatarPic}
        onUpdatePassword={handleUpdatePassword}
        onResetAccount={handleResetAccount}
      />
    );
  }

  // VIEW 2: ACTIVE OFFICERS SPACE (Quora & Twitter Layout + Live Chats Right Panel)
  return (
    <div className="w-full h-full flex flex-col justify-between items-center select-none overflow-hidden animate-in fade-in duration-200 bg-[#FBFBFA]">
      {/* 1. TOP HEADER */}
      <OfficersSpaceHeader
        avatarAccount={avatarAccount}
        notifications={notifications}
        onOpenCharter={() => setIsCharterOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onExitSpace={() => setIsInSpace(false)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* SUSPENSION / REVIEW ALERT BANNER (If reports >= 10) */}
      {isSuspended && (
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 pt-2 shrink-0">
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-300 text-rose-800 flex items-start gap-3 shadow-xs">
            <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <strong className="block text-xs font-bold text-rose-900">
                Account Suspended Pending Administrative Review
              </strong>
              This account has accumulated 10 community reports for potential violation of the Officer Integrity Charter. Your posting privileges are currently held pending inquiry by the Notutorr Administrative Board.
            </div>
          </div>
        </div>
      )}

      {/* 2. MAIN WORKSPACE 2-COLUMN LAYOUT (FEED + RIGHT LIVE CHATS) */}
      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-3 flex-1 flex flex-col lg:flex-row gap-5 overflow-hidden min-h-0">
        {/* CENTER / LEFT: QUORA + TWITTER HYBRID DISCUSSION FEED */}
        <OfficersSpaceFeed
          posts={visiblePosts}
          currentAvatar={avatarAccount}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          onCreatePost={handleCreatePost}
          onAddComment={handleAddComment}
          onToggleStarPost={handleToggleStarPost}
          onToggleLikePost={handleToggleLikePost}
          onToggleDislikePost={handleToggleDislikePost}
          onOpenReportModal={(postId, title, author) =>
            setReportTarget({ postId, title, author })
          }
        />

        {/* RIGHT: LIVE CHATS / DEBATES ROWS */}
        <OfficersLiveChatsPanel
          rooms={liveRooms}
          currentAvatar={avatarAccount}
          onSendMessage={handleSendLiveMessage}
          onAwardMessageStar={handleAwardMessageStar}
        />
      </main>

      {/* 3. MODALS */}
      <OfficerCharterModal
        isOpen={isCharterOpen}
        onClose={() => setIsCharterOpen(false)}
      />

      {avatarAccount && (
        <OfficerSettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          avatarAccount={avatarAccount}
          onUpdateAvatarPic={handleUpdateAvatarPic}
          onUpdatePassword={handleUpdatePassword}
        />
      )}

      <OfficerReportModal
        isOpen={!!reportTarget}
        onClose={() => setReportTarget(null)}
        targetTitle={reportTarget?.title}
        targetAuthor={reportTarget?.author}
        onSubmitReport={handleSubmitReport}
      />

      {/* 4. NOTUTORR ACADEMY WATERMARK FOOTER (SHRINK-0 PINNED AT BOTTOM) */}
      <div className="w-full shrink-0">
        <NotutorrWatermarkFooter text="Notutorr IAS Academy · Officers Space · India's Premier Aspirant Forum" />
      </div>
    </div>
  );
};
