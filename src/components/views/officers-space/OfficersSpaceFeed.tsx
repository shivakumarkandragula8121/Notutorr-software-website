import React, { useState } from 'react';
import {
  Star,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Flag,
  Share2,
  Sparkles,
  Send,
  Shield,
  Filter,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import {
  OfficerPost,
  OfficerComment,
  OfficerAvatarAccount,
  PostCategory,
} from '../../../types/officersSpace';
import { AVATAR_PRESETS } from '../../../data/officersSpaceData';

interface OfficersSpaceFeedProps {
  posts: OfficerPost[];
  currentAvatar: OfficerAvatarAccount;
  activeCategory: PostCategory;
  onSelectCategory: (cat: PostCategory) => void;
  onCreatePost: (newPost: OfficerPost) => void;
  onAddComment: (postId: string, comment: OfficerComment) => void;
  onToggleStarPost: (postId: string) => void;
  onToggleLikePost: (postId: string) => void;
  onToggleDislikePost: (postId: string) => void;
  onOpenReportModal: (postId: string, title: string, author: string) => void;
}

export const OfficersSpaceFeed: React.FC<OfficersSpaceFeedProps> = ({
  posts = [],
  currentAvatar,
  activeCategory = 'All',
  onSelectCategory,
  onCreatePost,
  onAddComment,
  onToggleStarPost,
  onToggleLikePost,
  onToggleDislikePost,
  onOpenReportModal,
}) => {
  // Compose form states
  const [isComposing, setIsComposing] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<PostCategory>('GS 4 Ethics Case Study');
  const [newContent, setNewContent] = useState('');

  // Comment expansion states
  const [expandedCommentsPostId, setExpandedCommentsPostId] = useState<string | null>(null);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  const categories: PostCategory[] = [
    'All',
    'GS 4 Ethics Case Study',
    'Editorial & Governance',
    'Mains Answer Structure',
    'Prelims Dilemma',
    'Constitutional Law',
    'Officer Mindset',
  ];

  const safePosts = Array.isArray(posts) ? posts : [];
  const filteredPosts = safePosts.filter((p) => {
    if (activeCategory === 'All') return true;
    return p.category === activeCategory;
  });

  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const post: OfficerPost = {
      id: 'post_' + Date.now(),
      author: {
        name: currentAvatar?.avatarName || 'Aspirant Officer',
        userId: currentAvatar?.avatarUserId || '@officer',
        avatarPic: currentAvatar?.avatarPic || 'ashoka_gold',
        cadre: currentAvatar?.cadre || 'IAS 2027',
        stars: currentAvatar?.starsReceived || 10,
      },
      category: newCategory,
      title: newTitle.trim(),
      content: newContent.trim(),
      timestamp: 'Just now',
      starsCount: 0,
      isStarredByMe: false,
      likesCount: 0,
      isLikedByMe: false,
      dislikesCount: 0,
      isDislikedByMe: false,
      commentsCount: 0,
      comments: [],
      reportsCount: 0,
      isReportedByMe: false,
    };

    onCreatePost(post);
    setNewTitle('');
    setNewContent('');
    setIsComposing(false);
  };

  const handleCommentSubmit = (postId: string, e: React.FormEvent) => {
    e.preventDefault();
    const text = (commentInputs[postId] || '').trim();
    if (!text) return;

    const comment: OfficerComment = {
      id: 'c_' + Date.now(),
      postId: postId,
      author: {
        name: currentAvatar?.avatarName || 'Aspirant Officer',
        userId: currentAvatar?.avatarUserId || '@officer',
        avatarPic: currentAvatar?.avatarPic || 'ashoka_gold',
        cadre: currentAvatar?.cadre || 'IAS 2027',
      },
      content: text,
      timestamp: 'Just now',
      starsCount: 0,
      isStarredByMe: false,
      likesCount: 0,
      isLikedByMe: false,
      reportsCount: 0,
      isReportedByMe: false,
    };

    onAddComment(postId, comment);
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
  };

  const userPreset =
    AVATAR_PRESETS.find((p) => p.id === currentAvatar?.avatarPic) || AVATAR_PRESETS[0];

  return (
    <div className="flex-1 flex flex-col gap-3 min-w-0 h-full overflow-hidden">
      {/* 1. TOP COMPOSE BOX (Quora + Twitter Style) */}
      <div className="shrink-0 rounded-2xl p-3.5 bg-white border border-[#E8E5DF] shadow-[0_4px_16px_-4px_rgba(100,116,139,0.06),inset_0_2px_4px_rgba(255,255,255,0.95)]">
        {!isComposing ? (
          <div
            onClick={() => setIsComposing(true)}
            className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 cursor-pointer hover:bg-white hover:border-amber-300 hover:shadow-xs transition-all"
          >
            <div
              className={`w-9 h-9 rounded-xl bg-gradient-to-br ${userPreset.bgGradient} flex items-center justify-center text-base shrink-0 shadow-xs`}
            >
              {userPreset.symbol}
            </div>
            <span className="text-xs sm:text-sm font-medium text-slate-500 flex-1">
              Share an intellectual insight, case study debate, or constitutional dilemma...
            </span>
            <button
              type="button"
              className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold shrink-0 hover:bg-slate-800 transition-colors shadow-xs"
            >
              Start Discussion
            </button>
          </div>
        ) : (
          <form onSubmit={handlePostSubmit} className="space-y-3.5 animate-in fade-in duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wide">
                Create Officer Discussion Post
              </span>
              <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md">
                Text Only · Dignified Prose
              </span>
            </div>

            {/* Category Selector */}
            <div className="flex flex-col sm:flex-row gap-2">
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as PostCategory)}
                className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/40 bg-white text-slate-800"
              >
                {categories
                  .filter((c) => c !== 'All')
                  .map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
              </select>

              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Discussion Title / Core Thesis Question"
                maxLength={120}
                className="flex-1 px-3.5 py-2 text-xs font-bold rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/40 bg-white"
                required
              />
            </div>

            {/* Content Textarea */}
            <div>
              <textarea
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Articulate your structured analysis, constitutional citations, or ethical arguments... (Image uploads are disabled to preserve academic sanctity)"
                rows={5}
                className="w-full p-3.5 text-xs sm:text-sm rounded-2xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/40 bg-white leading-relaxed font-medium"
                required
              />
            </div>

            {/* Strict Notice & Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <Shield className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>Text only. Adhere strictly to the Officer Integrity Charter.</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsComposing(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 text-white text-xs font-bold transition-all shadow-xs active:scale-95"
                >
                  Publish Discussion
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* 2. CATEGORY FILTER PILLS */}
      <div className="shrink-0 flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none select-none">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => onSelectCategory(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
              activeCategory === cat
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white border border-[#E8E5DF] text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 3. POSTS FEED LIST */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-3.5">
        {filteredPosts.length === 0 ? (
          <div className="rounded-3xl p-8 bg-white border border-[#E8E5DF] text-center text-slate-400">
            <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-50 text-amber-500" />
            <p className="text-xs font-bold text-slate-700">No discussions in this category yet.</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Be the first officer to initiate a debate in {activeCategory}.
            </p>
          </div>
        ) : (
          filteredPosts.map((post) => {
            const authorPreset =
              AVATAR_PRESETS.find((p) => p.id === post.author?.avatarPic) || AVATAR_PRESETS[0];
            const isCommentsOpen = expandedCommentsPostId === post.id;

            return (
              <article
                key={post.id}
                className="rounded-3xl p-5 sm:p-6 bg-white border border-[#E8E5DF] shadow-[0_10px_25px_-5px_rgba(100,116,139,0.06),inset_0_2px_4px_rgba(255,255,255,0.95)] transition-all hover:shadow-[0_12px_28px_-6px_rgba(100,116,139,0.08)] flex flex-col justify-between"
              >
                <div>
                  {/* Top Author Metadata */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${authorPreset.bgGradient} flex items-center justify-center text-lg shrink-0 shadow-xs`}
                      >
                        {authorPreset.symbol}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs sm:text-sm font-extrabold text-slate-900 leading-none">
                            {post.author?.name || 'Aspirant Officer'}
                          </span>
                          <span className="text-[11px] font-mono font-medium text-slate-400 leading-none">
                            {post.author?.userId || '@officer'}
                          </span>
                          <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200/60 leading-none">
                            {post.author?.cadre || 'IAS 2027'}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-medium block mt-1">
                          {post.timestamp}
                        </span>
                      </div>
                    </div>

                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full shrink-0">
                      {post.category}
                    </span>
                  </div>

                  {/* Post Title */}
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight leading-snug">
                    {post.title}
                  </h3>

                  {/* Post Body (Strictly Text-Only) */}
                  <div className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed mt-2.5 whitespace-pre-wrap">
                    {post.content}
                  </div>
                </div>

                {/* Engagement Action Bar */}
                <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap text-xs">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    {/* Stars Button (Award Stars to Helpful Officer!) */}
                    <button
                      type="button"
                      onClick={() => onToggleStarPost(post.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        post.isStarredByMe
                          ? 'bg-amber-100/90 text-amber-800 border border-amber-300 shadow-2xs scale-102'
                          : 'bg-amber-50/70 hover:bg-amber-100/60 text-amber-700 border border-amber-200/70'
                      }`}
                      title="Award Stars for insightful analysis"
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${
                          post.isStarredByMe ? 'fill-amber-500 text-amber-600' : 'text-amber-600'
                        }`}
                      />
                      <span>{post.starsCount} Stars</span>
                    </button>

                    {/* Likes & Dislikes */}
                    <div className="inline-flex items-center rounded-xl bg-slate-50 border border-slate-200 p-0.5">
                      <button
                        type="button"
                        onClick={() => onToggleLikePost(post.id)}
                        className={`px-2 py-1 rounded-lg inline-flex items-center gap-1 font-bold transition-colors ${
                          post.isLikedByMe
                            ? 'bg-white text-blue-600 shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                        title="Agree / Upvote"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>{post.likesCount}</span>
                      </button>
                      <div className="w-px h-3 bg-slate-200 mx-0.5" />
                      <button
                        type="button"
                        onClick={() => onToggleDislikePost(post.id)}
                        className={`px-2 py-1 rounded-lg inline-flex items-center gap-1 font-bold transition-colors ${
                          post.isDislikedByMe
                            ? 'bg-white text-rose-600 shadow-2xs'
                            : 'text-slate-400 hover:text-slate-700'
                        }`}
                        title="Constructive Disagreement"
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                        <span>{post.dislikesCount}</span>
                      </button>
                    </div>

                    {/* Comments Toggle */}
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedCommentsPostId(isCommentsOpen ? null : post.id)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold border border-slate-200 transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
                      <span>{(post.comments || []).length} Responses</span>
                    </button>
                  </div>

                  {/* Report Button */}
                  <button
                    type="button"
                    onClick={() => onOpenReportModal(post.id, post.title, post.author?.name || 'Officer')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors text-[11px] font-semibold"
                    title="Report post for misinformation or misconduct"
                  >
                    <Flag className="w-3 h-3" />
                    <span>Report</span>
                  </button>
                </div>

                {/* Quora-Style Comments Section */}
                {isCommentsOpen && (
                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-3 animate-in fade-in duration-150">
                    <span className="text-xs font-extrabold text-slate-800 block">
                      Peer Contributions & Critiques ({(post.comments || []).length}):
                    </span>

                    {/* Existing Comments List */}
                    {(post.comments || []).length === 0 ? (
                      <p className="text-[11px] text-slate-400 italic">
                        No responses yet. Add your structured argument below.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {(post.comments || []).map((comment) => {
                          const cPreset =
                            AVATAR_PRESETS.find((p) => p.id === comment.author?.avatarPic) ||
                            AVATAR_PRESETS[0];

                          return (
                            <div
                              key={comment.id}
                              className="p-3 rounded-2xl bg-slate-50/80 border border-slate-200/80 text-xs"
                            >
                              <div className="flex items-center justify-between mb-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-sm">{cPreset.symbol}</span>
                                  <span className="font-extrabold text-slate-900">
                                    {comment.author?.name || 'Officer'}
                                  </span>
                                  <span className="text-[10px] text-slate-400 font-mono font-medium">
                                    {comment.author?.userId || '@officer'}
                                  </span>
                                  <span className="text-[10px] text-amber-700 font-bold bg-amber-50 px-1 rounded">
                                    {comment.author?.cadre || 'IAS 2027'}
                                  </span>
                                </div>
                                <span className="text-[10px] text-slate-400">
                                  {comment.timestamp}
                                </span>
                              </div>
                              <p className="text-slate-700 leading-relaxed font-medium pl-1">
                                {comment.content}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Add Comment Input */}
                    <form
                      onSubmit={(e) => handleCommentSubmit(post.id, e)}
                      className="pt-2 flex gap-2"
                    >
                      <input
                        type="text"
                        value={commentInputs[post.id] || ''}
                        onChange={(e) =>
                          setCommentInputs((prev) => ({
                            ...prev,
                            [post.id]: e.target.value,
                          }))
                        }
                        placeholder="Contribute your counter-view or citation (Text only)..."
                        className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/40 bg-white"
                      />
                      <button
                        type="submit"
                        disabled={!(commentInputs[post.id] || '').trim()}
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 active:scale-95 flex items-center gap-1"
                      >
                        <span>Reply</span>
                        <Send className="w-3 h-3" />
                      </button>
                    </form>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};
