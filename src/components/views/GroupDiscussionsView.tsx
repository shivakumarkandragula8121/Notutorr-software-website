import React, { useState, useEffect } from 'react';
import {
  Compass,
  TrendingUp,
  Clock,
  Users2,
  Bookmark,
  FileText,
  MessageSquare,
  Plus,
  Search,
  Bell,
  Sparkles,
  ChevronDown,
  Shield,
  Scale,
  BookOpen,
  Filter,
  Flame,
  ArrowRight,
  ExternalLink,
  ShieldAlert,
  UserCheck,
  Award,
} from 'lucide-react';
import {
  DiscussionService,
  PublicAvatar,
  DiscussionPost,
  DiscussionNotification,
  DISCUSSION_CATEGORIES,
} from '../../services/discussionService';

// Subcomponents
import { AvatarOnboardingModal } from './groupDiscussions/AvatarOnboardingModal';
import { EditAvatarModal } from './groupDiscussions/EditAvatarModal';
import { PublicProfileModal } from './groupDiscussions/PublicProfileModal';
import { CreateDiscussionModal } from './groupDiscussions/CreateDiscussionModal';
import { DiscussionCard } from './groupDiscussions/DiscussionCard';
import { DiscussionDetailView } from './groupDiscussions/DiscussionDetailView';
import { AccountReviewModal } from './groupDiscussions/AccountReviewModal';
import { ReportContentModal } from './groupDiscussions/ReportContentModal';
import { AdminModerationModal } from './groupDiscussions/AdminModerationModal';
import { CommunityGuidelinesModal } from './groupDiscussions/CommunityGuidelinesModal';
import { DiscussionNotificationsPopover } from './groupDiscussions/DiscussionNotificationsPopover';

type LeftNavSection =
  | 'explore'
  | 'trending'
  | 'latest'
  | 'following'
  | 'my-discussions'
  | 'my-replies'
  | 'saved';

type FeedTab = 'for-you' | 'trending' | 'latest' | 'following';

export const GroupDiscussionsView: React.FC = () => {
  // Public Avatar state (determines onboarding)
  const [avatar, setAvatar] = useState<PublicAvatar | null>(() =>
    DiscussionService.getPublicAvatar()
  );
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  // Discussions feed state
  const [discussions, setDiscussions] = useState<DiscussionPost[]>(() =>
    DiscussionService.getDiscussions()
  );
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  // Navigation & Filtering
  const [activeNav, setActiveNav] = useState<LeftNavSection>('explore');
  const [activeFeedTab, setActiveFeedTab] = useState<FeedTab>('for-you');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditAvatarOpen, setIsEditAvatarOpen] = useState(false);
  const [isAccountReviewOpen, setIsAccountReviewOpen] = useState(false);
  const [isGuidelinesOpen, setIsGuidelinesOpen] = useState(false);
  const [isAdminModerationOpen, setIsAdminModerationOpen] = useState(false);

  // Profile modal state
  const [viewingProfileAvatar, setViewingProfileAvatar] = useState<PublicAvatar | null>(null);

  // Reporting modal state
  const [reportingContent, setReportingContent] = useState<{
    id: string;
    type: 'discussion' | 'reply' | 'profile';
    snippet: string;
    author: PublicAvatar;
  } | null>(null);

  // Notifications
  const [notifications, setNotifications] = useState<DiscussionNotification[]>(() =>
    DiscussionService.getNotifications()
  );
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Avatar Dropdown Menu
  const [isAvatarMenuOpen, setIsAvatarMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Check if first-time user
  useEffect(() => {
    if (!avatar) {
      setIsOnboardingOpen(true);
    }
  }, [avatar]);

  // Toast trigger
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleAvatarCreated = (newAvatar: PublicAvatar) => {
    setAvatar(newAvatar);
    setIsOnboardingOpen(false);
    showToast(`Welcome to the All-India Network, ${newAvatar.displayName}!`);
  };

  const handlePostPublished = (post: DiscussionPost) => {
    setDiscussions([post, ...discussions]);
    setActiveNav('latest');
    setActiveFeedTab('latest');
    showToast('Your academic discussion has been published successfully.');
  };

  const handleReportSubmitted = (caseId: string) => {
    showToast(`Report logged securely under Case ${caseId}. Moderation board notified.`);
  };

  const handleMarkAllNotifsRead = () => {
    DiscussionService.markAllNotificationsRead();
    setNotifications(DiscussionService.getNotifications());
  };

  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  // Filtered discussions list based on activeNav, activeFeedTab, category, and search
  const filteredDiscussions = discussions.filter((post) => {
    if (post.status === 'removed') return false;

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchesTitle = post.title.toLowerCase().includes(q);
      const matchesContent = post.content.toLowerCase().includes(q);
      const matchesAuthor =
        post.author.displayName.toLowerCase().includes(q) ||
        post.author.username.toLowerCase().includes(q);
      const matchesCategory = post.category.toLowerCase().includes(q);
      const matchesTags = post.tags?.some((t) => t.toLowerCase().includes(q));

      if (!matchesTitle && !matchesContent && !matchesAuthor && !matchesCategory && !matchesTags) {
        return false;
      }
    }

    // Category filter
    if (selectedCategoryFilter && post.category !== selectedCategoryFilter) {
      return false;
    }

    // Left Navigation Section filter
    if (activeNav === 'trending') {
      return post.likesCount > 20 || post.repliesCount > 5;
    }
    if (activeNav === 'latest') {
      return true; // sorted by timestamp below
    }
    if (activeNav === 'following') {
      return post.author.id && DiscussionService.isFollowing(post.author.id);
    }
    if (activeNav === 'my-discussions') {
      return avatar && post.author.username === avatar.username;
    }
    if (activeNav === 'saved') {
      return post.isSaved;
    }

    // Center Feed Tab filter (when in explore)
    if (activeFeedTab === 'trending') {
      return post.likesCount > 20 || post.repliesCount > 5;
    }
    if (activeFeedTab === 'following') {
      return post.author.id && DiscussionService.isFollowing(post.author.id);
    }

    return true;
  });

  return (
    <div className="w-full min-h-[calc(100vh-6rem)] flex flex-col justify-between select-text animate-in fade-in duration-200">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-8 z-50 bg-[#172554] text-white px-4 py-2.5 rounded-2xl shadow-xl border border-white/20 text-xs font-semibold flex items-center gap-2 animate-in slide-in-from-top duration-300">
          <Sparkles className="w-4 h-4 text-[#257AF3]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Global Community Header */}
      <header className="w-full bg-white border-b border-[#E8EBF0] px-4 sm:px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-0 z-30 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-black text-[#191919] tracking-tight">
              Group Discussions
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#EFF6E9] border border-[#CDE5BA] text-[#79B44B] text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-[#79B44B] animate-pulse" />
              <span>All-India Academic Network</span>
            </span>
          </div>
          <p className="text-xs text-[#858A91] mt-0.5 font-medium">
            A focused discussion space for UPSC aspirants across India.
          </p>
        </div>

        {/* Right header actions: Public indicator, Notifications, Avatar Profile Menu */}
        <div className="flex items-center gap-3 self-end md:self-auto">
          {/* Active Aspirants Counter */}
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAFCFF] border border-[#E8EBF0] text-xs font-semibold text-[#475569]">
            <Users2 className="w-3.5 h-3.5 text-[#257AF3]" />
            <span>2,480 Aspirants Active</span>
          </div>

          {/* Notifications Icon Button */}
          <div className="relative">
            <button
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className="p-2.5 rounded-xl border border-[#E8EBF0] bg-white hover:bg-[#FAFCFF] text-[#191919] transition-colors relative cursor-pointer shadow-2xs"
              title="Discussion notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#257AF3] text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-pulse">
                  {unreadNotifCount}
                </span>
              )}
            </button>

            <DiscussionNotificationsPopover
              isOpen={isNotificationsOpen}
              onClose={() => setIsNotificationsOpen(false)}
              notifications={notifications}
              onNotificationClick={(notif) => {
                if (notif.referenceDiscussionId) {
                  setSelectedPostId(notif.referenceDiscussionId);
                } else if (notif.referenceCaseId) {
                  setIsAccountReviewOpen(true);
                }
              }}
              onMarkAllRead={handleMarkAllNotifsRead}
            />
          </div>

          {/* Public Avatar Menu */}
          {avatar ? (
            <div className="relative">
              <button
                onClick={() => setIsAvatarMenuOpen(!isAvatarMenuOpen)}
                className="flex items-center gap-2 p-1.5 pr-3 rounded-2xl border border-[#E8EBF0] bg-white hover:bg-[#FAFCFF] transition-all cursor-pointer shadow-2xs group"
              >
                <img
                  src={avatar.avatarUrl}
                  alt={avatar.displayName}
                  className="w-8 h-8 rounded-xl object-cover border border-[#257AF3]"
                />
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-bold text-[#191919] group-hover:text-[#257AF3] transition-colors truncate max-w-[120px]">
                    {avatar.displayName}
                  </p>
                  <p className="text-[10px] font-mono text-[#858A91]">{avatar.username}</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#858A91]" />
              </button>

              {/* Avatar Dropdown Menu (Section 8) */}
              {isAvatarMenuOpen && (
                <div className="absolute right-0 top-12 w-56 bg-white rounded-2xl border border-[#E8EBF0] shadow-2xl p-2 z-40 animate-in fade-in zoom-in-95">
                  <div className="p-2.5 border-b border-[#E8EBF0] mb-1">
                    <p className="text-xs font-bold text-[#191919]">{avatar.displayName}</p>
                    <p className="text-[11px] font-mono text-[#257AF3]">{avatar.username}</p>
                  </div>

                  <button
                    onClick={() => {
                      setViewingProfileAvatar(avatar);
                      setIsAvatarMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-semibold text-[#191919] hover:bg-[#FAFCFF] hover:text-[#257AF3] rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>My Public Profile</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsEditAvatarOpen(true);
                      setIsAvatarMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-semibold text-[#191919] hover:bg-[#FAFCFF] hover:text-[#257AF3] rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Edit Avatar</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveNav('my-discussions');
                      setSelectedPostId(null);
                      setIsAvatarMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-semibold text-[#191919] hover:bg-[#FAFCFF] hover:text-[#257AF3] rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>My Discussions</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveNav('saved');
                      setSelectedPostId(null);
                      setIsAvatarMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-semibold text-[#191919] hover:bg-[#FAFCFF] hover:text-[#257AF3] rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>Saved Discussions</span>
                  </button>

                  <div className="border-t border-[#E8EBF0] my-1" />

                  <button
                    onClick={() => {
                      setIsAccountReviewOpen(true);
                      setIsAvatarMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-semibold text-[#191919] hover:bg-[#E7EFFC] hover:text-[#257AF3] rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <Scale className="w-3.5 h-3.5 text-[#257AF3]" />
                    <span>Account &amp; Review</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsGuidelinesOpen(true);
                      setIsAvatarMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-semibold text-[#858A91] hover:bg-[#FAFCFF] hover:text-[#191919] rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Community Guidelines</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => setIsOnboardingOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#257AF3] hover:bg-blue-600 text-white font-bold text-xs shadow-xs"
            >
              Create Avatar
            </button>
          )}
        </div>
      </header>

      {/* ============================================================== */}
      {/* MAIN THREE-COLUMN WORKSPACE                                    */}
      {/* 20% Left Nav | 55% Centre Feed | 25% Right Discovery Panel     */}
      {/* ============================================================== */}
      <div className="flex-1 max-w-7xl mx-auto w-full p-4 sm:p-6 lg:p-8">
        {selectedPostId ? (
          /* ========================================================== */
          /* DETAIL THREAD VIEW (Quora & X conversation inspired)       */
          /* ========================================================== */
          <DiscussionDetailView
            postId={selectedPostId}
            currentAvatar={avatar}
            onBack={() => setSelectedPostId(null)}
            onOpenProfile={(author) => setViewingProfileAvatar(author)}
            onRequireAvatar={() => setIsOnboardingOpen(true)}
            onOpenReportPost={(p) =>
              setReportingContent({
                id: p.id,
                type: 'discussion',
                snippet: p.title,
                author: p.author,
              })
            }
            onOpenReportReply={(r) =>
              setReportingContent({
                id: r.id,
                type: 'reply',
                snippet: r.content,
                author: r.author,
              })
            }
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* ======================================================== */}
            {/* 1. LEFT COLUMN — DISCUSSION NAVIGATION (~20% on desktop)  */}
            {/* ======================================================== */}
            <aside className="lg:col-span-3 space-y-4">
              {/* Prominent Action Button: Create Discussion */}
              <button
                onClick={() => {
                  if (!avatar) {
                    setIsOnboardingOpen(true);
                  } else {
                    setIsCreateModalOpen(true);
                  }
                }}
                className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#257AF3] to-[#7046DC] hover:opacity-95 text-white font-extrabold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create Discussion</span>
              </button>

              {/* Navigation Links Card */}
              <div className="bg-white rounded-2xl border border-[#E8EBF0] p-2 space-y-1 shadow-2xs">
                {[
                  { id: 'explore', label: 'Explore', icon: Compass },
                  { id: 'trending', label: 'Trending Discussions', icon: TrendingUp },
                  { id: 'latest', label: 'Latest Discussions', icon: Clock },
                  { id: 'following', label: 'Following', icon: UserCheck },
                  { id: 'my-discussions', label: 'My Discussions', icon: FileText },
                  { id: 'saved', label: 'Saved Discussions', icon: Bookmark },
                ].map((item) => {
                  const Icon = item.icon;
                  const isActive = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveNav(item.id as LeftNavSection);
                        setSelectedCategoryFilter(null);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
                        isActive
                          ? 'bg-[#E7EFFC] text-[#257AF3] shadow-2xs font-extrabold'
                          : 'text-[#475569] hover:bg-[#FAFCFF] hover:text-[#191919]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? 'text-[#257AF3]' : 'text-[#858A91]'}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Transparency & Admin Moderation Center Shortcut Card */}
              <div className="bg-gradient-to-br from-[#FAFCFF] to-[#F0EBFC] rounded-2xl border border-[#D5DCFB] p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#172554]">
                  <Scale className="w-4 h-4 text-[#257AF3]" />
                  <span>Account &amp; Review</span>
                </div>
                <p className="text-[11px] text-[#475569] leading-relaxed">
                  Transparent records of content reports, user explanations, and independent appeals.
                </p>
                <button
                  onClick={() => setIsAccountReviewOpen(true)}
                  className="w-full py-2 px-3 rounded-xl bg-white hover:bg-[#E7EFFC] text-[#257AF3] border border-[#D0E1FD] text-xs font-bold transition-all shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Open Review Centre</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Moderation Board / Admin Mode Toggle */}
              <button
                onClick={() => setIsAdminModerationOpen(true)}
                className="w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                <span>Admin Moderation Centre</span>
              </button>
            </aside>

            {/* ======================================================== */}
            {/* 2. CENTRE COLUMN — MAIN DISCUSSION FEED (~55% on desktop)*/}
            {/* ======================================================== */}
            <main className="lg:col-span-6 space-y-4">
              {/* Search Bar */}
              <div className="relative w-full">
                <Search className="w-4 h-4 text-[#858A91] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search topics, questions, usernames, or tags..."
                  className="w-full text-xs sm:text-sm pl-10 pr-9 py-3 rounded-2xl border border-[#E8EBF0] bg-white text-[#191919] placeholder-[#858A91] focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3] shadow-2xs"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#858A91] hover:text-[#191919]"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Top Create Discussion Composer Card */}
              {avatar && (
                <div
                  onClick={() => setIsCreateModalOpen(true)}
                  className="bg-white rounded-2xl border border-[#E8EBF0] hover:border-[#257AF3]/40 p-4 transition-all duration-200 shadow-2xs hover:shadow-xs cursor-pointer flex items-center gap-3.5 group"
                >
                  <img
                    src={avatar.avatarUrl}
                    alt={avatar.displayName}
                    className="w-10 h-10 rounded-xl object-cover border border-[#257AF3]/30 shrink-0"
                  />
                  <div className="flex-1 bg-[#FAFCFF] group-hover:bg-[#E7EFFC]/30 border border-[#E8EBF0] rounded-xl px-4 py-2.5 text-xs text-[#858A91] group-hover:text-[#191919] transition-colors font-medium">
                    What would you like to discuss with fellow aspirants?
                  </div>
                  <button className="px-4 py-2 rounded-xl bg-[#257AF3] group-hover:bg-blue-600 text-white font-bold text-xs transition-all shrink-0">
                    Post
                  </button>
                </div>
              )}

              {/* Category Filter Active Indicator */}
              {selectedCategoryFilter && (
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#E7EFFC] border border-[#D0E1FD] text-xs text-[#257AF3]">
                  <span className="font-bold">
                    Filtering Category: {selectedCategoryFilter}
                  </span>
                  <button
                    onClick={() => setSelectedCategoryFilter(null)}
                    className="text-xs font-bold hover:underline"
                  >
                    Clear Filter
                  </button>
                </div>
              )}

              {/* Feed Filter Tabs */}
              <div className="flex items-center justify-between border-b border-[#E8EBF0] bg-white rounded-2xl p-1 px-2 shadow-2xs">
                <div className="flex items-center gap-1 text-xs">
                  {[
                    { id: 'for-you', label: 'For You' },
                    { id: 'trending', label: 'Trending' },
                    { id: 'latest', label: 'Latest' },
                    { id: 'following', label: 'Following' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveFeedTab(tab.id as FeedTab)}
                      className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                        activeFeedTab === tab.id
                          ? 'bg-[#E7EFFC] text-[#257AF3]'
                          : 'text-[#858A91] hover:text-[#191919]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <span className="text-[11px] text-[#858A91] pr-2 font-mono">
                  {filteredDiscussions.length} Discussions
                </span>
              </div>

              {/* Discussion Feed Cards */}
              <div className="space-y-4">
                {filteredDiscussions.length === 0 ? (
                  <div className="p-12 text-center bg-white rounded-2xl border border-[#E8EBF0] space-y-3">
                    <MessageSquare className="w-10 h-10 text-[#D0E1FD] mx-auto" />
                    <h3 className="text-sm font-bold text-[#191919]">No discussions found</h3>
                    <p className="text-xs text-[#858A91] max-w-sm mx-auto">
                      {searchQuery
                        ? `No results matched "${searchQuery}". Try searching for other UPSC terms.`
                        : 'No discussions match this category filter yet.'}
                    </p>
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategoryFilter(null);
                        setActiveNav('explore');
                      }}
                      className="px-4 py-2 bg-[#257AF3] text-white text-xs font-bold rounded-xl"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  filteredDiscussions.map((post) => (
                    <DiscussionCard
                      key={post.id}
                      post={post}
                      currentAvatar={avatar}
                      onOpenDetail={(id) => setSelectedPostId(id)}
                      onOpenProfile={(auth) => setViewingProfileAvatar(auth)}
                      onOpenReport={(p) =>
                        setReportingContent({
                          id: p.id,
                          type: 'discussion',
                          snippet: p.title,
                          author: p.author,
                        })
                      }
                      onDelete={(id) => {
                        setDiscussions(discussions.filter((d) => d.id !== id));
                        showToast('Discussion deleted.');
                      }}
                    />
                  ))
                )}
              </div>
            </main>

            {/* ======================================================== */}
            {/* 3. RIGHT COLUMN — DISCOVERY PANEL (~25% on desktop)      */}
            {/* ======================================================== */}
            <aside className="lg:col-span-3 space-y-5">
              {/* Card A: Trending Discussions */}
              <div className="bg-white rounded-2xl border border-[#E8EBF0] p-4 sm:p-5 space-y-3 shadow-2xs">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#191919] uppercase tracking-wider">
                  <Flame className="w-4 h-4 text-[#E18D30]" />
                  <span>Trending Discussions</span>
                </div>

                <div className="space-y-2.5 pt-1">
                  {discussions.slice(0, 3).map((disc) => (
                    <div
                      key={disc.id}
                      onClick={() => setSelectedPostId(disc.id)}
                      className="p-2.5 rounded-xl bg-[#FAFCFF] hover:bg-[#E7EFFC]/40 border border-[#E8EBF0] transition-colors cursor-pointer space-y-1"
                    >
                      <span className="text-[10px] font-bold text-[#257AF3] bg-white px-2 py-0.5 rounded border border-[#D0E1FD]">
                        {disc.category}
                      </span>
                      <h4 className="text-xs font-bold text-[#191919] line-clamp-2 leading-snug">
                        {disc.title}
                      </h4>
                      <p className="text-[10px] text-[#858A91]">
                        {disc.likesCount} upvotes • {disc.repliesCount} answers
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card B: Popular Categories */}
              <div className="bg-white rounded-2xl border border-[#E8EBF0] p-4 sm:p-5 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between text-xs font-extrabold text-[#191919] uppercase tracking-wider">
                  <span>Popular Categories</span>
                  {selectedCategoryFilter && (
                    <button
                      onClick={() => setSelectedCategoryFilter(null)}
                      className="text-[10px] text-[#257AF3] hover:underline"
                    >
                      All
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {DISCUSSION_CATEGORIES.slice(0, 9).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        setSelectedCategoryFilter(cat === selectedCategoryFilter ? null : cat);
                        setSelectedPostId(null);
                      }}
                      className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        selectedCategoryFilter === cat
                          ? 'bg-[#257AF3] text-white shadow-2xs'
                          : 'bg-[#FAFCFF] hover:bg-[#E7EFFC] text-[#475569] hover:text-[#257AF3] border border-[#E8EBF0]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Card C: Community Guidelines Summary */}
              <div className="bg-white rounded-2xl border border-[#E8EBF0] p-4 sm:p-5 space-y-3 shadow-2xs">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#191919] uppercase tracking-wider">
                  <Shield className="w-4 h-4 text-[#79B44B]" />
                  <span>Academic Code</span>
                </div>

                <ul className="text-[11px] text-[#475569] space-y-1.5 list-disc pl-4 leading-relaxed">
                  <li>Keep discussions strictly relevant to UPSC syllabus.</li>
                  <li>Respect all fellow aspirants with collegiate courtesy.</li>
                  <li>No promotional links, spam or pirated materials.</li>
                  <li>Never post private phone numbers or personal information.</li>
                </ul>

                <button
                  onClick={() => setIsGuidelinesOpen(true)}
                  className="w-full py-2 text-center text-xs font-bold text-[#257AF3] hover:underline cursor-pointer block pt-1"
                >
                  View Full 8 Guidelines →
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* ALL MODALS & DIALOGS                                           */}
      {/* ============================================================== */}

      {/* 1. Mandatory Avatar Onboarding Modal */}
      <AvatarOnboardingModal
        isOpen={isOnboardingOpen}
        onComplete={handleAvatarCreated}
      />

      {/* 2. Edit Avatar Modal */}
      {avatar && (
        <EditAvatarModal
          isOpen={isEditAvatarOpen}
          onClose={() => setIsEditAvatarOpen(false)}
          avatar={avatar}
          onSaved={(updated) => {
            setAvatar(updated);
            showToast('Your public avatar has been updated.');
          }}
        />
      )}

      {/* 3. Create Discussion Modal */}
      {avatar && (
        <CreateDiscussionModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          author={avatar}
          onPublished={handlePostPublished}
          onOpenGuidelines={() => setIsGuidelinesOpen(true)}
        />
      )}

      {/* 4. Public Profile Modal */}
      {viewingProfileAvatar && (
        <PublicProfileModal
          isOpen={!!viewingProfileAvatar}
          onClose={() => setViewingProfileAvatar(null)}
          avatar={viewingProfileAvatar}
          currentUserId={avatar?.id}
          onSelectDiscussion={(id) => {
            setSelectedPostId(id);
            setViewingProfileAvatar(null);
          }}
          onOpenReport={(auth) => {
            setReportingContent({
              id: auth.id,
              type: 'profile',
              snippet: `Profile of ${auth.displayName} (${auth.username})`,
              author: auth,
            });
            setViewingProfileAvatar(null);
          }}
        />
      )}

      {/* 5. Account & Review Centre Modal */}
      {avatar && (
        <AccountReviewModal
          isOpen={isAccountReviewOpen}
          onClose={() => setIsAccountReviewOpen(false)}
          avatar={avatar}
        />
      )}

      {/* 6. Report Content Modal */}
      <ReportContentModal
        isOpen={!!reportingContent}
        onClose={() => setReportingContent(null)}
        targetContent={reportingContent}
        onReportSubmitted={handleReportSubmitted}
      />

      {/* 7. Admin Moderation Centre Modal */}
      <AdminModerationModal
        isOpen={isAdminModerationOpen}
        onClose={() => setIsAdminModerationOpen(false)}
        onActionComplete={() => {
          setDiscussions(DiscussionService.getDiscussions());
        }}
      />

      {/* 8. Full Community Guidelines Modal */}
      <CommunityGuidelinesModal
        isOpen={isGuidelinesOpen}
        onClose={() => setIsGuidelinesOpen(false)}
      />
    </div>
  );
};
