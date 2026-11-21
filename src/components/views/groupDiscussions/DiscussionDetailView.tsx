import React, { useState } from 'react';
import {
  ArrowLeft,
  Heart,
  MessageSquare,
  Bookmark,
  Share2,
  Flag,
  Send,
  Upload,
  CornerDownRight,
  ChevronDown,
  ChevronUp,
  Check,
  ImageIcon,
  Sparkles,
  MoreHorizontal,
  Trash2,
} from 'lucide-react';
import {
  DiscussionPost,
  DiscussionReply,
  DiscussionService,
  PublicAvatar,
  DiscussionAttachment,
} from '../../../services/discussionService';

interface DiscussionDetailViewProps {
  postId: string;
  currentAvatar: PublicAvatar | null;
  onBack: () => void;
  onOpenProfile: (avatar: PublicAvatar) => void;
  onOpenReportPost: (post: DiscussionPost) => void;
  onOpenReportReply: (reply: DiscussionReply) => void;
  onRequireAvatar?: () => void;
}

export const DiscussionDetailView: React.FC<DiscussionDetailViewProps> = ({
  postId,
  currentAvatar,
  onBack,
  onOpenProfile,
  onOpenReportPost,
  onOpenReportReply,
  onRequireAvatar,
}) => {
  const [post, setPost] = useState<DiscussionPost | null>(() =>
    DiscussionService.getDiscussionById(postId)
  );
  const [replies, setReplies] = useState<DiscussionReply[]>(() =>
    DiscussionService.getReplies(postId)
  );
  const [sortOrder, setSortOrder] = useState<'relevant' | 'latest'>('relevant');

  // Main reply state
  const [replyText, setReplyText] = useState('');
  const [attachedImage, setAttachedImage] = useState<DiscussionAttachment | null>(null);

  // Nested active reply state: replyId -> text
  const [activeNestedReplyId, setActiveNestedReplyId] = useState<string | null>(null);
  const [nestedReplyText, setNestedReplyText] = useState('');

  // Post like/save
  const [isLiked, setIsLiked] = useState(post?.isLiked || false);
  const [likesCount, setLikesCount] = useState(post?.likesCount || 0);
  const [isSaved, setIsSaved] = useState(post?.isSaved || false);
  const [copiedShare, setCopiedShare] = useState(false);

  if (!post) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-[#E8EBF0] space-y-4">
        <p className="text-sm font-bold text-[#191919]">Discussion not found or has been removed.</p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-[#257AF3] text-white rounded-xl text-xs font-bold"
        >
          Return to Feed
        </button>
      </div>
    );
  }

  const handleToggleLike = () => {
    const result = DiscussionService.toggleLikeDiscussion(post.id);
    setIsLiked(result.isLiked);
    setLikesCount(result.count);
  };

  const handleToggleSave = () => {
    const saved = DiscussionService.toggleSaveDiscussion(post.id);
    setIsSaved(saved);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setAttachedImage({
            id: `att_${Date.now()}`,
            url: event.target!.result as string,
            name: file.name,
            type: 'image',
          });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    if (!currentAvatar) {
      if (onRequireAvatar) onRequireAvatar();
      return;
    }

    const newReply = DiscussionService.addReply({
      discussionId: post.id,
      parentId: null,
      author: currentAvatar,
      content: replyText,
      attachments: attachedImage ? [attachedImage] : undefined,
    });

    setReplies((prev) => [...prev, newReply]);
    setReplyText('');
    setAttachedImage(null);

    // Refresh post
    const updatedPost = DiscussionService.getDiscussionById(post.id);
    if (updatedPost) setPost(updatedPost);
  };

  const handleSubmitNestedReply = (parentId: string) => {
    if (!nestedReplyText.trim()) return;
    if (!currentAvatar) {
      if (onRequireAvatar) onRequireAvatar();
      return;
    }

    DiscussionService.addReply({
      discussionId: post.id,
      parentId,
      author: currentAvatar,
      content: nestedReplyText,
    });

    const refreshed = DiscussionService.getReplies(post.id);
    setReplies(refreshed);
    setNestedReplyText('');
    setActiveNestedReplyId(null);

    const updatedPost = DiscussionService.getDiscussionById(post.id);
    if (updatedPost) setPost(updatedPost);
  };

  const handleToggleLikeReply = (replyId: string) => {
    DiscussionService.toggleLikeReply(post.id, replyId);
    const refreshed = DiscussionService.getReplies(post.id);
    setReplies(refreshed);
  };

  // Sort replies
  const sortedReplies = [...replies].sort((a, b) => {
    if (sortOrder === 'latest') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    return b.likesCount - a.likesCount;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200 select-text pb-12">
      {/* Back button */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-[#E8EBF0] bg-white hover:bg-slate-50 text-xs font-bold text-[#191919] transition-all shadow-2xs hover:shadow-xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#257AF3]" />
          <span>Back to Discussions</span>
        </button>

        <span className="text-[11px] font-bold text-[#257AF3] bg-[#E7EFFC] px-3 py-1 rounded-full">
          {post.category}
        </span>
      </div>

      {/* ============================================================== */}
      {/* 1. ORIGINAL DISCUSSION CARD                                    */}
      {/* ============================================================== */}
      <article className="bg-white rounded-3xl border border-[#E8EBF0] shadow-[0_4px_24px_rgba(37,122,243,0.04)] p-6 sm:p-8 space-y-5">
        {/* Author Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <img
              src={post.author.avatarUrl}
              alt={post.author.displayName}
              onClick={() => onOpenProfile(post.author)}
              className="w-12 h-12 rounded-2xl object-cover border border-[#257AF3]/30 cursor-pointer hover:ring-2 hover:ring-[#257AF3] transition-all"
            />
            <div>
              <div className="flex items-center gap-2">
                <span
                  onClick={() => onOpenProfile(post.author)}
                  className="text-sm sm:text-base font-extrabold text-[#191919] hover:text-[#257AF3] cursor-pointer"
                >
                  {post.author.displayName}
                </span>
                <span className="text-xs font-mono text-[#858A91]">
                  {post.author.username}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#858A91] mt-0.5">
                <span>{post.author.category}</span>
                <span>•</span>
                <span>Published {post.timestamp}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onOpenReportPost(post)}
            className="p-2 rounded-xl text-[#858A91] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            title="Report discussion"
          >
            <Flag className="w-4 h-4" />
          </button>
        </div>

        {/* Title */}
        <h1 className="text-lg sm:text-xl font-black text-[#191919] leading-snug">
          {post.title}
        </h1>

        {/* Content Body */}
        <div className="text-xs sm:text-sm text-[#334155] leading-relaxed whitespace-pre-line space-y-3">
          {post.content}
        </div>

        {/* Attachments */}
        {post.attachments && post.attachments.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {post.attachments.map((att) => (
              <div
                key={att.id}
                className="rounded-2xl overflow-hidden border border-[#E8EBF0] bg-slate-50"
              >
                <img src={att.url} alt={att.name} className="w-full object-cover max-h-96" />
                <div className="p-2 text-[11px] text-[#858A91] bg-white border-t border-[#E8EBF0]">
                  {att.name}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs font-semibold text-[#257AF3] bg-[#E7EFFC] border border-[#D0E1FD] px-2.5 py-1 rounded-lg"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Engagement Row */}
        <div className="flex items-center justify-between pt-4 border-t border-[#F0F1F4] text-xs text-[#858A91]">
          <div className="flex items-center gap-4">
            <button
              onClick={handleToggleLike}
              className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl transition-all cursor-pointer ${
                isLiked ? 'text-rose-600 bg-rose-50 font-bold' : 'hover:bg-slate-100 hover:text-[#191919]'
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
              <span>{likesCount} Likes</span>
            </button>

            <button
              onClick={handleToggleSave}
              className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl transition-all cursor-pointer ${
                isSaved ? 'text-[#257AF3] bg-blue-50 font-bold' : 'hover:bg-slate-100 hover:text-[#191919]'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              <span>{isSaved ? 'Bookmarked' : 'Save'}</span>
            </button>
          </div>

          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 py-1.5 px-3 rounded-xl hover:bg-blue-50 hover:text-[#257AF3] transition-all cursor-pointer"
          >
            {copiedShare ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-600 font-bold">Link Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </>
            )}
          </button>
        </div>
      </article>

      {/* ============================================================== */}
      {/* 2. MAIN REPLY COMPOSER                                         */}
      {/* ============================================================== */}
      <div className="bg-white rounded-2xl border border-[#E8EBF0] shadow-sm p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2.5">
          {currentAvatar ? (
            <>
              <img
                src={currentAvatar.avatarUrl}
                alt={currentAvatar.displayName}
                className="w-8 h-8 rounded-xl object-cover border border-[#257AF3]"
              />
              <span className="text-xs font-bold text-[#191919]">
                Answer or share your peer insights as{' '}
                <span className="text-[#257AF3]">{currentAvatar.username}</span>
              </span>
            </>
          ) : (
            <button
              type="button"
              onClick={onRequireAvatar}
              className="text-xs font-bold text-[#257AF3] hover:underline cursor-pointer flex items-center gap-1"
            >
              <span>Create your public avatar to participate in discussions →</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSubmitReply} className="space-y-3">
          <textarea
            rows={3}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Share your structured points, case laws, or flowchart recommendations..."
            className="w-full text-xs sm:text-sm p-3.5 rounded-xl border border-[#E8EBF0] bg-[#FAFCFF] focus:bg-white text-[#191919] placeholder-[#858A91] focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3] resize-none leading-relaxed"
          />

          {attachedImage && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#E7EFFC] border border-[#D0E1FD] text-xs text-[#257AF3] font-semibold">
              <ImageIcon className="w-3.5 h-3.5" />
              <span>{attachedImage.name}</span>
              <button
                type="button"
                onClick={() => setAttachedImage(null)}
                className="hover:text-red-500 font-bold ml-1 cursor-pointer"
              >
                ×
              </button>
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <label className="inline-flex items-center gap-1.5 text-xs text-[#858A91] hover:text-[#257AF3] cursor-pointer font-semibold">
              <Upload className="w-3.5 h-3.5" />
              <span>Attach Diagram</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
            </label>

            <button
              type="submit"
              disabled={!replyText.trim()}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#257AF3] hover:bg-blue-600 disabled:opacity-40 text-white font-bold text-xs shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Answer</span>
            </button>
          </div>
        </form>
      </div>

      {/* ============================================================== */}
      {/* 3. THREADED REPLIES FEED                                       */}
      {/* ============================================================== */}
      <div className="space-y-4">
        {/* Reply count & Sorting bar */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-extrabold text-[#191919]">
              Academic Answers &amp; Peer Reviews
            </span>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[#858A91] text-xs font-bold font-mono">
              {replies.length}
            </span>
          </div>

          <div className="flex items-center gap-1 text-xs">
            <span className="text-[#858A91] mr-1">Sort by:</span>
            <button
              onClick={() => setSortOrder('relevant')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                sortOrder === 'relevant'
                  ? 'bg-[#E7EFFC] text-[#257AF3]'
                  : 'text-[#858A91] hover:text-[#191919]'
              }`}
            >
              Most Relevant
            </button>
            <button
              onClick={() => setSortOrder('latest')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                sortOrder === 'latest'
                  ? 'bg-[#E7EFFC] text-[#257AF3]'
                  : 'text-[#858A91] hover:text-[#191919]'
              }`}
            >
              Latest
            </button>
          </div>
        </div>

        {/* Replies List */}
        {sortedReplies.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-[#E8EBF0] space-y-2">
            <MessageSquare className="w-8 h-8 text-[#D0E1FD] mx-auto" />
            <p className="text-xs font-bold text-[#191919]">No answers submitted yet.</p>
            <p className="text-[11px] text-[#858A91]">
              Be the first to share your academic perspective on this question!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedReplies.map((reply) => (
              <div
                key={reply.id}
                className="bg-white rounded-2xl border border-[#E8EBF0] p-4 sm:p-5 space-y-3 shadow-2xs"
              >
                {/* Reply Author */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={reply.author.avatarUrl}
                      alt={reply.author.displayName}
                      onClick={() => onOpenProfile(reply.author)}
                      className="w-8 h-8 rounded-xl object-cover border border-[#E8EBF0] cursor-pointer"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span
                          onClick={() => onOpenProfile(reply.author)}
                          className="text-xs font-bold text-[#191919] hover:text-[#257AF3] cursor-pointer"
                        >
                          {reply.author.displayName}
                        </span>
                        <span className="text-[11px] font-mono text-[#858A91]">
                          {reply.author.username}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#858A91]">{reply.timestamp}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => onOpenReportReply(reply)}
                    className="p-1 text-[#858A91] hover:text-red-600 transition-colors cursor-pointer"
                    title="Report answer"
                  >
                    <Flag className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Reply Content */}
                <p className="text-xs sm:text-sm text-[#334155] leading-relaxed whitespace-pre-line">
                  {reply.content}
                </p>

                {/* Reply Attachment */}
                {reply.attachments && reply.attachments.length > 0 && (
                  <div className="pt-1">
                    {reply.attachments.map((att) => (
                      <img
                        key={att.id}
                        src={att.url}
                        alt={att.name}
                        className="rounded-xl border border-[#E8EBF0] max-h-72 object-cover"
                      />
                    ))}
                  </div>
                )}

                {/* Reply Actions */}
                <div className="flex items-center gap-3 pt-2 text-xs text-[#858A91] border-t border-[#F0F1F4]">
                  <button
                    onClick={() => handleToggleLikeReply(reply.id)}
                    className={`flex items-center gap-1 px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                      reply.isLiked ? 'text-rose-600 font-bold bg-rose-50' : 'hover:text-[#191919]'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${reply.isLiked ? 'fill-current' : ''}`} />
                    <span>{reply.likesCount}</span>
                  </button>

                  <button
                    onClick={() => {
                      if (activeNestedReplyId === reply.id) {
                        setActiveNestedReplyId(null);
                      } else {
                        setActiveNestedReplyId(reply.id);
                        setNestedReplyText(`@${reply.author.username.replace(/^@/, '')} `);
                      }
                    }}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg hover:text-[#257AF3] hover:bg-blue-50 transition-colors cursor-pointer font-medium"
                  >
                    <CornerDownRight className="w-3.5 h-3.5" />
                    <span>Reply to this answer</span>
                  </button>
                </div>

                {/* Inline Nested Composer */}
                {activeNestedReplyId === reply.id && (
                  <div className="pl-4 border-l-2 border-[#257AF3] pt-2 space-y-2 animate-in fade-in">
                    <div className="flex items-start gap-2">
                      <textarea
                        rows={2}
                        value={nestedReplyText}
                        onChange={(e) => setNestedReplyText(e.target.value)}
                        placeholder="Add your peer counter-point or affirmation..."
                        className="flex-1 text-xs p-2.5 rounded-xl border border-[#E8EBF0] bg-white focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3] resize-none"
                      />
                      <button
                        onClick={() => handleSubmitNestedReply(reply.id)}
                        disabled={!nestedReplyText.trim()}
                        className="px-3 py-2 bg-[#257AF3] hover:bg-blue-600 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer"
                      >
                        Send
                      </button>
                    </div>
                  </div>
                )}

                {/* Nested Threaded Comments (Visually connected with left thread lines) */}
                {reply.replies && reply.replies.length > 0 && (
                  <div className="pl-4 sm:pl-6 border-l-2 border-[#E8EBF0] space-y-3 pt-2 mt-2">
                    {reply.replies.map((nested) => (
                      <div
                        key={nested.id}
                        className="bg-[#FAFCFF] rounded-xl border border-[#E8EBF0] p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <img
                              src={nested.author.avatarUrl}
                              alt={nested.author.displayName}
                              onClick={() => onOpenProfile(nested.author)}
                              className="w-6 h-6 rounded-lg object-cover cursor-pointer"
                            />
                            <span
                              onClick={() => onOpenProfile(nested.author)}
                              className="font-bold text-[#191919] hover:text-[#257AF3] cursor-pointer"
                            >
                              {nested.author.displayName}
                            </span>
                            <span className="text-[10px] text-[#858A91]">{nested.timestamp}</span>
                          </div>

                          <button
                            onClick={() => onOpenReportReply(nested)}
                            className="text-[#858A91] hover:text-red-600 cursor-pointer"
                          >
                            <Flag className="w-3 h-3" />
                          </button>
                        </div>

                        <p className="text-xs text-[#334155] leading-relaxed whitespace-pre-line">
                          {nested.content}
                        </p>

                        <div className="flex items-center gap-2 text-[11px] text-[#858A91] pt-1">
                          <button
                            onClick={() => handleToggleLikeReply(nested.id)}
                            className={`flex items-center gap-1 px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
                              nested.isLiked ? 'text-rose-600 font-bold' : 'hover:text-[#191919]'
                            }`}
                          >
                            <Heart className={`w-3 h-3 ${nested.isLiked ? 'fill-current' : ''}`} />
                            <span>{nested.likesCount || 0}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
