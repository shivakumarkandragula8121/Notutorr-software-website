import React, { useState, useEffect, useRef } from 'react';
import {
  Home,
  Compass,
  MessageSquare,
  Bell,
  Bookmark,
  Users,
  User,
  Settings,
  Plus,
  Search,
  Image as ImageIcon,
  ShieldCheck,
  Flame,
  TrendingUp,
  Hash,
  AtSign,
  Send,
  Trash2,
  PenLine,
  ChevronRight,
} from 'lucide-react';
import { OFFICERS_BANNER_DOME, OFFICERS_PROMO_PEAK } from '../../assets';
import { officersSpaceService } from '../../services/officersSpaceService';
import { PostCard } from './PostCard';
import { OfficerAvatar } from './OfficerAvatar';
import { CreateDiscussionModal } from './CreateDiscussionModal';
import { DiscussionDetailPage } from './DiscussionDetailPage';
import {
  OfficersProfilePage,
  OfficersNotificationsPage,
  OfficersSettingsPage,
} from './ProfileAndSettingsPages';
import { ReportModal } from './ReportModal';

type NavTab =
  | 'home'
  | 'explore'
  | 'discussions'
  | 'notifications'
  | 'bookmarks'
  | 'following'
  | 'profile'
  | 'settings';

export const OfficersSpaceWorkspace: React.FC = () => {
  const [nav, setNav] = useState<NavTab>('home');
  const [feedTab, setFeedTab] = useState<'for-you' | 'following' | 'latest'>('for-you');
  const [discFilter, setDiscFilter] = useState<string>('all');
  const [discCategory, setDiscCategory] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [meData, setMeData] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [discovery, setDiscovery] = useState<any>({ trending: [], hashtags: [], members: [] });
  const [hiddenPostIds, setHiddenPostIds] = useState<string[]>([]);
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [feedError, setFeedError] = useState<string | null>(null);

  // Inline Composer
  const [composerText, setComposerText] = useState('');
  const [composerImages, setComposerImages] = useState<string[]>([]);
  const [composerError, setComposerError] = useState('');
  const composerFileRef = useRef<HTMLInputElement>(null);
  const composerTextRef = useRef<HTMLTextAreaElement>(null);

  const insertComposerToken = (token: '#' | '@') => {
    setComposerText((prev) => {
      const needsSpace = prev.length > 0 && !/\s$/.test(prev);
      return `${prev}${needsSpace ? ' ' : ''}${token}`;
    });
    setTimeout(() => composerTextRef.current?.focus(), 20);
  };

  // Detail & Modals
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [viewProfileId, setViewProfileId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState<any | null>(null);

  const loadMe = async () => {
    try {
      const data = await officersSpaceService.getMe();
      setMeData(data);
    } catch (err: any) {
      setFeedError(err?.message || 'Unable to load Officers Space profile. Please refresh.');
    }
  };

  const loadFeed = async () => {
    setLoadingFeed(true);
    setFeedError(null);
    try {
      const params: any = {};
      if (nav === 'home') params.tab = feedTab;
      else if (nav === 'following') params.tab = 'following';
      else if (nav === 'bookmarks') params.filter = 'bookmarked';
      else if (nav === 'explore') params.filter = 'trending';
      else if (nav === 'discussions') {
        if (discFilter !== 'all') params.filter = discFilter;
        if (discCategory) params.categoryId = discCategory;
      }
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const list = await officersSpaceService.getFeed(params);
      setPosts(Array.isArray(list) ? list : []);
    } catch (err: any) {
      setPosts([]);
      setFeedError(err?.message || 'Unable to load discussions right now.');
    } finally {
      setLoadingFeed(false);
    }
  };

  const loadDiscovery = () => {
    officersSpaceService.getDiscovery().then(setDiscovery).catch(() => {});
  };

  useEffect(() => {
    loadMe();
    loadDiscovery();
  }, []);

  useEffect(() => {
    if (nav === 'home' || nav === 'explore' || nav === 'discussions' || nav === 'bookmarks' || nav === 'following') {
      loadFeed();
    }
  }, [nav, feedTab, discFilter, discCategory, searchQuery]);

  const handleInlineImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setComposerError('Only images are supported. Video uploads are not allowed.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const up = await officersSpaceService.uploadImage(file.name, String(reader.result || ''));
        if (up?.imageUrl) setComposerImages((prev) => [...prev, up.imageUrl].slice(0, 4));
      } catch (err: any) {
        setComposerError(err?.message || 'Upload failed.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleInlinePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!composerText.trim()) return;
    setComposerError('');
    try {
      await officersSpaceService.createPost({
        content: composerText.trim(),
        images: composerImages,
        postType: 'post',
      });
      setComposerText('');
      setComposerImages([]);
      loadFeed();
      loadDiscovery();
    } catch (err: any) {
      setComposerError(err?.message || 'Unable to publish post.');
    }
  };

  const myProfile = meData?.profile;
  const categories = meData?.categories || [];
  const unreadCount = meData?.unreadNotifications || 0;
  const visiblePosts = posts.filter((p) => !hiddenPostIds.includes(p.id));

  const NAV_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'discussions', label: 'Discussions', icon: MessageSquare },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark },
    { id: 'following', label: 'Following', icon: Users },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const openProfile = (pid: string) => {
    setActivePostId(null);
    setViewProfileId(pid);
    setNav('profile');
  };

  const openPost = (postId: string) => {
    setViewProfileId(null);
    setActivePostId(postId);
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#061426] text-[#F5F8FF] overflow-hidden font-sans">
      <div className="flex-1 w-full flex min-h-0 overflow-hidden">
        {/* ============================================================== */}
        {/* LEFT SIDEBAR — NAVIGATION (Desktop & Tablet)                   */}
        {/* ============================================================== */}
        <aside className="hidden md:flex w-60 lg:w-64 bg-[#091B32] border-r border-[#234361]/80 flex-col justify-between p-3.5 shrink-0 overflow-y-auto">
          <nav className="space-y-1 pt-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                nav === item.id &&
                !activePostId &&
                (item.id !== 'profile' || !viewProfileId || viewProfileId === myProfile?.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActivePostId(null);
                    setViewProfileId(null);
                    setNav(item.id);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#168BEE]/30 via-[#168BEE]/15 to-transparent text-[#F5F8FF] border border-[#168BEE]/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                      : 'text-[#A8B8CC] hover:bg-[#0E2440]/80 hover:text-[#F5F8FF] border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className={`w-[17px] h-[17px] ${active ? 'text-[#20C7E8]' : 'text-[#8BA3C0]'}`} />
                    <span>{item.label}</span>
                  </span>
                  {item.badge ? (
                    <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#168BEE] text-white text-[10px] font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Bottom Officers Space Summit Promotional Card */}
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="group relative mt-4 w-full h-44 rounded-2xl overflow-hidden border border-[#234361] hover:border-[#168BEE]/70 shadow-lg text-center cursor-pointer shrink-0 transition-all"
          >
            <img
              src={OFFICERS_PROMO_PEAK}
              alt="Officers Space Summit"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
            />
            <div
              className="absolute inset-0 flex flex-col items-center justify-end p-3.5"
              style={{
                background:
                  'linear-gradient(180deg, rgba(6,20,38,0.05) 35%, rgba(6,20,38,0.78) 76%, rgba(6,20,38,0.96) 100%)',
              }}
            >
              <div className="text-sm font-bold text-[#F5F8FF] tracking-tight">Officers Space</div>
              <div className="text-[11px] text-[#A8B8CC] mt-0.5">Connect · Discuss · Learn · Grow</div>
            </div>
          </button>
        </aside>

        {/* ============================================================== */}
        {/* RIGHT WORKSPACE AREA (Header Banner + Center Feed + Discovery) */}
        {/* ============================================================== */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden bg-[#061426]">
          {/* Wide Institutional Officers Space Header Banner */}
          <div className="relative h-28 sm:h-32 shrink-0 border-b border-[#234361]/80 bg-[#061426] overflow-hidden">
            <img
              src={OFFICERS_BANNER_DOME}
              alt=""
              aria-hidden="true"
              className="absolute inset-y-0 right-0 w-full sm:w-3/4 h-full object-cover object-right opacity-90"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, #061426 0%, #091B32 40%, rgba(9,27,50,0.75) 68%, rgba(6,20,38,0.22) 100%)',
              }}
            />

            <div className="relative z-10 h-full px-4 sm:px-7 flex items-center justify-between gap-4">
              {/* Left Brand Emblem + Title + Subtitle */}
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-[#0E2440]/90 border border-[#234361] shadow-[0_0_24px_rgba(22,139,238,0.2)] flex items-center justify-center shrink-0">
                  <svg width="32" height="26" viewBox="0 0 36 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="18" cy="8.5" r="4" fill="#20C7E8" />
                    <path d="M10.5 23C10.5 18.8 13.9 15.8 18 15.8C22.1 15.8 25.5 18.8 25.5 23" fill="#168BEE" />
                    <circle cx="8.5" cy="11.5" r="3" fill="#6EDFFF" opacity="0.85" />
                    <path d="M3 23C3 19.7 5.5 17.5 8.5 17.5C10.1 17.5 11.4 18 12.4 18.9" fill="#168BEE" opacity="0.7" />
                    <circle cx="27.5" cy="11.5" r="3" fill="#6EDFFF" opacity="0.85" />
                    <path d="M33 23C33 19.7 30.5 17.5 27.5 17.5C25.9 17.5 24.6 18 23.6 18.9" fill="#168BEE" opacity="0.7" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <h1 className="text-xl sm:text-[26px] font-bold tracking-tight text-[#F5F8FF] leading-tight">
                    Officers Space
                  </h1>
                  <p className="text-xs sm:text-[13px] text-[#A8B8CC] mt-0.5 truncate">
                    A community for UPSC aspirants, mentors and officers.
                  </p>
                </div>
              </div>

              {/* Supporting Laurel Badge */}
              <div className="hidden md:flex items-center gap-2.5 pr-6 lg:pr-44 shrink-0">
                <svg width="26" height="36" viewBox="0 0 28 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-amber-300/90">
                  <path d="M18 35C11 30 8 22 9 12C10 8 12 5 15 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  <ellipse cx="7" cy="12" rx="3" ry="1.6" transform="rotate(-25 7 12)" fill="currentColor" />
                  <ellipse cx="6.5" cy="18" rx="3.2" ry="1.7" transform="rotate(-15 6.5 18)" fill="currentColor" />
                  <ellipse cx="8" cy="24" rx="3.2" ry="1.7" transform="rotate(5 8 24)" fill="currentColor" />
                  <ellipse cx="11.5" cy="29.5" rx="3" ry="1.6" transform="rotate(22 11.5 29.5)" fill="currentColor" />
                  <ellipse cx="12" cy="7.5" rx="2.6" ry="1.4" transform="rotate(-40 12 7.5)" fill="currentColor" />
                </svg>
                <div className="text-[11.5px] leading-[1.45] text-[#DCE7FA] font-medium">
                  <div>Learn from peers</div>
                  <div>Discuss ideas</div>
                  <div>Grow together</div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 flex min-h-0 overflow-hidden">
            {/* ============================================================== */}
            {/* CENTER COLUMN — SOCIAL FEED / DISCUSSIONS / DETAIL / PROFILE   */}
            {/* ============================================================== */}
            <main className="flex-1 min-w-0 overflow-y-auto px-3 sm:px-6 py-4 pb-24 md:pb-8 space-y-4 bg-[#061426]">
              {activePostId ? (
                <DiscussionDetailPage
                  postId={activePostId}
                  onBack={() => { setActivePostId(null); loadFeed(); }}
                  onOpenProfile={openProfile}
                  onReport={setReportTarget}
                />
              ) : nav === 'notifications' ? (
                <OfficersNotificationsPage onOpenPost={openPost} onRefreshCount={loadMe} />
              ) : nav === 'profile' && (viewProfileId || myProfile?.id) ? (
                <OfficersProfilePage
                  profileId={viewProfileId || myProfile.id}
                  onOpenPost={openPost}
                  onOpenProfile={openProfile}
                  onReport={setReportTarget}
                  onProfileUpdated={() => { loadMe(); loadFeed(); loadDiscovery(); }}
                  onOpenCreatePost={() => setCreateOpen(true)}
                />
              ) : nav === 'settings' ? (
                <OfficersSettingsPage
                  meData={meData}
                  onSaved={() => {
                    loadMe();
                    loadFeed();
                    loadDiscovery();
                  }}
                />
              ) : (
                <>
                  {/* MOBILE SEARCH BAR (Hidden on Desktop where Right Column hosts search) */}
                  {nav !== 'discussions' && (
                    <div className="lg:hidden relative">
                      <Search className="w-3.5 h-3.5 text-[#A8B8CC] absolute left-3.5 top-3" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search discussions, members, or hashtags..."
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0E2440] border border-[#234361] text-xs text-[#F5F8FF] placeholder-[#A8B8CC]/75 outline-none focus:border-[#168BEE]"
                      />
                    </div>
                  )}

                  {/* HOME FEED TABS & COMPOSER */}
                  {nav === 'home' && (
                    <>
                      <div className="bg-[#0E2440] border border-[#234361] rounded-2xl p-1.5 grid grid-cols-3 gap-1 text-[13px] font-semibold">
                        {[
                          { id: 'for-you' as const, label: 'For You' },
                          { id: 'following' as const, label: 'Following' },
                          { id: 'latest' as const, label: 'Latest' },
                        ].map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setFeedTab(t.id)}
                            className={`py-2 rounded-xl transition-all cursor-pointer ${
                              feedTab === t.id
                                ? 'bg-gradient-to-r from-[#168BEE] to-[#1A9CF2] text-white shadow-[0_2px_12px_rgba(22,139,238,0.35)]'
                                : 'text-[#A8B8CC] hover:text-[#F5F8FF]'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>

                      {/* Inline Post Composer */}
                      <form
                        onSubmit={handleInlinePost}
                        className="bg-[#0E2440] border border-[#234361] rounded-2xl p-4 space-y-3"
                      >
                        {composerError && (
                          <div className="text-xs text-rose-400 font-semibold">{composerError}</div>
                        )}
                        <div className="flex items-start gap-3">
                          <OfficerAvatar
                            src={myProfile?.avatarUrl}
                            username={myProfile?.username || 'Aspirant'}
                            className="w-10 h-10 rounded-full border border-[#234361]"
                          />
                          <div className="flex-1 bg-[#122B49] border border-[#234361] focus-within:border-[#168BEE] rounded-xl px-3.5 py-2.5 transition-colors">
                            <textarea
                              ref={composerTextRef}
                              rows={2}
                              value={composerText}
                              onChange={(e) => setComposerText(e.target.value)}
                              placeholder="What's happening in your preparation?"
                              className="w-full bg-transparent text-sm text-[#F5F8FF] placeholder-[#A8B8CC]/80 outline-none resize-none leading-relaxed"
                            />
                          </div>
                        </div>

                        {composerImages.length > 0 && (
                          <div className="flex flex-wrap gap-2 pl-13">
                            {composerImages.map((im, i) => (
                              <div key={i} className="relative">
                                <img
                                  src={im}
                                  alt="Preview"
                                  className="h-16 w-16 rounded-lg object-cover border border-[#234361]"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setComposerImages((prev) => prev.filter((_, idx) => idx !== i))
                                  }
                                  className="absolute -top-1 -right-1 p-0.5 rounded-full bg-[#061426] border border-[#234361] text-rose-400 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 pl-0 sm:pl-13 text-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => insertComposerToken('#')}
                              className="px-3 py-1.5 rounded-xl bg-[#122B49] hover:bg-[#17365B] border border-[#234361] text-[#A8B8CC] hover:text-[#F5F8FF] font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
                            >
                              <Hash className="w-3.5 h-3.5 text-[#A8B8CC]" />
                              <span>Hashtag</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => insertComposerToken('@')}
                              className="px-3 py-1.5 rounded-xl bg-[#122B49] hover:bg-[#17365B] border border-[#234361] text-[#A8B8CC] hover:text-[#F5F8FF] font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
                            >
                              <AtSign className="w-3.5 h-3.5 text-[#A8B8CC]" />
                              <span>Mention</span>
                            </button>
                            <input
                              ref={composerFileRef}
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleInlineImage}
                            />
                            <button
                              type="button"
                              onClick={() => composerFileRef.current?.click()}
                              className="px-3 py-1.5 rounded-xl bg-[#122B49] hover:bg-[#17365B] border border-[#234361] text-[#A8B8CC] hover:text-[#F5F8FF] font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
                            >
                              <ImageIcon className="w-3.5 h-3.5 text-[#A8B8CC]" />
                              <span>Image</span>
                            </button>
                          </div>

                          <button
                            type="submit"
                            className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#168BEE] to-[#20C7E8] hover:brightness-110 text-white font-semibold flex items-center gap-1.5 cursor-pointer shadow-[0_4px_14px_rgba(22,139,238,0.28)] transition-all"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Create Post</span>
                          </button>
                        </div>
                      </form>
                    </>
                  )}

                  {/* DISCUSSIONS PAGE HEADER, SEARCH, 7 FILTERS & 17 CATEGORIES */}
                  {nav === 'discussions' && (
                    <div className="bg-[#0E2440] border border-[#234361] rounded-2xl p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h2 className="text-lg font-bold text-[#F5F8FF]">Discussions</h2>
                          <p className="text-xs text-[#A8B8CC]">
                            Explore ideas, exchange knowledge and learn from fellow aspirants.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCreateOpen(true)}
                          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#168BEE] to-[#20C7E8] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer shadow-sm"
                        >
                          <Plus className="w-3.5 h-3.5" /> Create Discussion
                        </button>
                      </div>

                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-[#A8B8CC] absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search discussions by keyword, title, #hashtag, or @username..."
                          className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#091B32] border border-[#234361] text-xs text-[#F5F8FF] placeholder-[#A8B8CC]/70 outline-none focus:border-[#168BEE]"
                        />
                      </div>

                      <div className="flex flex-wrap gap-1.5 text-[11px]">
                        {[
                          { id: 'all', label: 'All Discussions' },
                          { id: 'mine', label: 'My Discussions' },
                          { id: 'following', label: 'Following' },
                          { id: 'trending', label: 'Trending' },
                          { id: 'latest', label: 'Latest' },
                          { id: 'most-discussed', label: 'Most Discussed' },
                          { id: 'bookmarked', label: 'Bookmarked' },
                        ].map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setDiscFilter(f.id)}
                            className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition-colors ${
                              discFilter === f.id
                                ? 'bg-[#168BEE] text-white'
                                : 'bg-[#122B49] border border-[#234361] text-[#A8B8CC] hover:text-[#F5F8FF]'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>

                      <select
                        value={discCategory}
                        onChange={(e) => setDiscCategory(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#091B32] border border-[#234361] text-xs text-[#F5F8FF] font-medium outline-none focus:border-[#168BEE]"
                      >
                        <option value="">All Categories ({categories.length || 20})</option>
                        {categories.map((c: any) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* ACCOUNT MODERATION STATUS BANNER */}
                  {myProfile && myProfile.accountStatus && myProfile.accountStatus !== 'active' && (
                    <div className="bg-amber-500/15 border border-amber-400/40 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200">
                      <span>
                        <strong>Account Standing ({myProfile.accountStatus.replace('_', ' ').toUpperCase()}):</strong>{' '}
                        {myProfile.accountStatus === 'under_review'
                          ? 'Posting is temporarily paused while moderators review community reports.'
                          : myProfile.accountStatus === 'blocked'
                          ? 'Your Officers Space posting access is permanently blocked.'
                          : 'Your Officers Space posting access is temporarily restricted.'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setNav('settings')}
                        className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold cursor-pointer"
                      >
                        Review / Appeal
                      </button>
                    </div>
                  )}

                  {/* FEED ERROR BANNER WITH RETRY */}
                  {feedError && (
                    <div className="bg-rose-500/15 border border-rose-500/40 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-200">
                      <span>{feedError}</span>
                      <button
                        type="button"
                        onClick={() => {
                          loadMe();
                          loadFeed();
                        }}
                        className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold cursor-pointer"
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  {/* EXPLORE / BOOKMARKS / FOLLOWING HEADER */}
                  {(nav === 'explore' || nav === 'bookmarks' || nav === 'following') && (
                    <div className="bg-[#0E2440] border border-[#234361] rounded-2xl p-4 flex items-center justify-between">
                      <h2 className="text-base font-bold text-[#F5F8FF] capitalize">
                        {nav === 'explore'
                          ? 'Explore Trending Discussions'
                          : nav === 'bookmarks'
                            ? 'Bookmarked Discussions'
                            : 'Following Feed'}
                      </h2>
                    </div>
                  )}

                  {/* POSTS LIST OR EMPTY STATE */}
                  {loadingFeed ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="h-36 rounded-2xl bg-[#0E2440] border border-[#234361] animate-pulse"
                        />
                      ))}
                    </div>
                  ) : visiblePosts.length === 0 ? (
                    <div className="bg-[#0E2440] border border-[#234361] rounded-2xl px-6 py-14 text-center flex flex-col items-center">
                      {/* Clean Academic Community Illustration */}
                      <div className="mb-5">
                        <svg width="112" height="96" viewBox="0 0 112 96" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <rect x="22" y="22" width="38" height="24" rx="7" fill="#1E3F66" opacity="0.65" />
                          <path d="M29 46L25 53L35 46H29Z" fill="#1E3F66" opacity="0.65" />
                          <rect x="44" y="12" width="46" height="30" rx="8" fill="url(#emptyBubbleGrad)" />
                          <path d="M56 42L51 50L63 42H56Z" fill="#168BEE" />
                          <line x1="53" y1="22" x2="80" y2="22" stroke="#D8F3FF" strokeWidth="2.4" strokeLinecap="round" />
                          <line x1="53" y1="29" x2="72" y2="29" stroke="#D8F3FF" strokeWidth="2.4" strokeLinecap="round" opacity="0.78" />
                          <circle cx="56" cy="59" r="7.5" fill="#4DB8FF" />
                          <path d="M43 81C43 73.5 48.8 68.5 56 68.5C63.2 68.5 69 73.5 69 81" fill="#168BEE" />
                          <circle cx="34" cy="63.5" r="6" fill="#2A5885" />
                          <path d="M23 81C23 75 27.6 71 34 71C37.2 71 39.8 72 41.7 73.6" fill="#1B3D63" />
                          <circle cx="78" cy="63.5" r="6" fill="#2A5885" />
                          <path d="M89 81C89 75 84.4 71 78 71C74.8 71 72.2 72 70.3 73.6" fill="#1B3D63" />
                          <defs>
                            <linearGradient id="emptyBubbleGrad" x1="44" y1="12" x2="90" y2="42" gradientUnits="userSpaceOnUse">
                              <stop offset="0%" stopColor="#20C7E8" />
                              <stop offset="100%" stopColor="#168BEE" />
                            </linearGradient>
                          </defs>
                        </svg>
                      </div>

                      <h3 className="text-xl font-bold text-[#F5F8FF] tracking-tight">
                        No discussions yet
                      </h3>
                      <p className="text-xs sm:text-[13px] text-[#A8B8CC] mt-1.5 max-w-md">
                        Start a conversation and connect with fellow UPSC aspirants.
                      </p>
                      <button
                        type="button"
                        onClick={() => setCreateOpen(true)}
                        className="mt-5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#168BEE] to-[#20C7E8] hover:brightness-110 text-white text-xs font-semibold flex items-center gap-2 shadow-[0_6px_20px_rgba(22,139,238,0.3)] cursor-pointer transition-all"
                      >
                        <PenLine className="w-3.5 h-3.5" />
                        <span>Create a Discussion</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {visiblePosts.map((post) => (
                        <PostCard
                          key={post.id}
                          post={post}
                          onOpenPost={openPost}
                          onOpenProfile={openProfile}
                          onLike={async (id) => { await officersSpaceService.toggleLike('post', id); loadFeed(); }}
                          onRepost={async (id) => { await officersSpaceService.toggleRepost(id); loadFeed(); }}
                          onBookmark={async (id) => { await officersSpaceService.toggleBookmark(id); loadFeed(); }}
                          onReport={(p) => setReportTarget({ reportedUserId: p.author.id, postId: p.id, label: 'Discussion' })}
                          onHide={(id) => setHiddenPostIds((prev) => [...prev, id])}
                          onDelete={async (id) => { await officersSpaceService.deletePost(id); loadFeed(); }}
                          onClickTag={(tag) => { setSearchQuery(tag); setNav('discussions'); }}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}
            </main>

            {/* ============================================================== */}
            {/* RIGHT COLUMN — COMMUNITY DISCOVERY (Desktop)                   */}
            {/* ============================================================== */}
            <aside className="hidden lg:flex w-80 bg-[#091B32] border-l border-[#234361]/80 flex-col overflow-y-auto p-4 space-y-4 shrink-0 text-xs">
              {/* Compact Search Discussions / Members / Hashtags */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#A8B8CC] absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search discussions, members, or hashtags"
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#0E2440] border border-[#234361] text-xs text-[#F5F8FF] placeholder-[#A8B8CC]/70 outline-none focus:border-[#168BEE]"
                />
              </div>

              {/* Trending Discussions */}
              <div className="bg-[#0E2440] border border-[#234361] rounded-2xl p-4 space-y-3">
                <div className="font-bold text-[13px] text-[#F5F8FF] flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400 fill-amber-400/20" />
                  <span>Trending Discussions</span>
                </div>
                {(discovery.trending || []).length === 0 ? (
                  <p className="text-[#A8B8CC] text-xs">No trending posts yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {discovery.trending.map((t: any) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => openPost(t.id)}
                        className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#122B49] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                      >
                        <span className="font-medium text-[#DCE7FA] line-clamp-1">
                          {t.title || t.content}
                        </span>
                        <span className="flex items-center gap-1 text-[11px] text-[#A8B8CC] shrink-0">
                          <TrendingUp className="w-3.5 h-3.5 text-[#20C7E8]" />
                          {t.comments_count ?? t.commentsCount ?? t.likes_count ?? ''}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Popular Hashtags */}
              <div className="bg-[#0E2440] border border-[#234361] rounded-2xl p-4 space-y-3">
                <div className="font-bold text-[13px] text-[#F5F8FF] flex items-center gap-2">
                  <Hash className="w-4 h-4 text-[#20C7E8]" />
                  <span>Popular Hashtags</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(discovery.hashtags || []).map((h: any) => (
                    <button
                      key={h.tag}
                      type="button"
                      onClick={() => { setSearchQuery(h.tag); setNav('discussions'); }}
                      className="px-2.5 py-1 rounded-lg bg-[#122B49] border border-[#234361] hover:border-[#168BEE] hover:bg-[#168BEE]/20 text-[#20C7E8] hover:text-[#F5F8FF] font-medium cursor-pointer transition-colors"
                    >
                      {h.tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Suggested Aspirants */}
              <div className="bg-[#0E2440] border border-[#234361] rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[13px] text-[#F5F8FF] flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#20C7E8]" />
                    <span>Suggested Aspirants</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setNav('explore')}
                    className="text-[11px] text-[#A8B8CC] hover:text-[#20C7E8] cursor-pointer"
                  >
                    View All
                  </button>
                </div>
                <div className="space-y-3">
                  {(discovery.members || []).map((m: any) => (
                    <div key={m.id} className="flex items-center justify-between gap-2.5">
                      <button
                        type="button"
                        onClick={() => openProfile(m.id)}
                        className="flex items-center gap-2.5 min-w-0 cursor-pointer text-left"
                      >
                        <OfficerAvatar
                          src={m.avatarUrl}
                          username={m.username}
                          className="w-8 h-8 rounded-full border border-[#234361]"
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-[#F5F8FF] truncate">@{m.username}</div>
                          <div className="text-[10.5px] text-[#A8B8CC] truncate">
                            {m.prepCategory || 'UPSC Aspirant'}
                            {m.optionalSubject ? ` · ${m.optionalSubject}` : ''}
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={async () => { await officersSpaceService.toggleFollow(m.id); loadDiscovery(); }}
                        className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer shrink-0 transition-colors ${
                          m.isFollowing
                            ? 'bg-[#168BEE]/20 border-[#168BEE]/60 text-[#20C7E8]'
                            : 'bg-[#122B49] hover:bg-[#168BEE] border-[#234361] text-[#F5F8FF]'
                        }`}
                      >
                        {m.isFollowing ? 'Following' : 'Follow'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Community Guidelines */}
              <div className="bg-[#0E2440] border border-[#234361] rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-[13px] text-[#F5F8FF] flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#20C7E8]" />
                    <span>Community Guidelines</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-[#A8B8CC]" />
                </div>
                <p className="text-[11px] text-[#A8B8CC] leading-relaxed">
                  Maintain civil and respectful environment. No misinformation, harassment, spam, or sharing personal contact details.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* MOBILE BOTTOM NAVIGATION + FLOATING CREATE BUTTON */}
      <div className="md:hidden fixed bottom-0 inset-x-0 bg-[#091B32] border-t border-[#234361] px-2 py-1.5 flex items-center justify-around z-30">
        {[
          { id: 'home' as NavTab, icon: Home },
          { id: 'explore' as NavTab, icon: Compass },
          { id: 'discussions' as NavTab, icon: MessageSquare },
          { id: 'notifications' as NavTab, icon: Bell },
          { id: 'profile' as NavTab, icon: User },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => { setActivePostId(null); setNav(item.id); }}
              className={`p-2 rounded-xl cursor-pointer ${nav === item.id ? 'text-[#20C7E8]' : 'text-[#A8B8CC]'}`}
            >
              <Icon className="w-5 h-5" />
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => setCreateOpen(true)}
        className="md:hidden fixed bottom-16 right-4 w-12 h-12 rounded-full bg-gradient-to-r from-[#168BEE] to-[#20C7E8] text-white shadow-xl flex items-center justify-center z-30 cursor-pointer"
        aria-label="Create Discussion"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Modals */}
      <CreateDiscussionModal
        isOpen={createOpen}
        categories={categories}
        onClose={() => setCreateOpen(false)}
        onPublished={() => { loadFeed(); loadDiscovery(); }}
      />

      <ReportModal
        target={reportTarget}
        onClose={() => setReportTarget(null)}
      />
    </div>
  );
};
