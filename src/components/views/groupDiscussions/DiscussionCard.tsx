import React, { useState } from 'react';
import {
  Heart,
  MessageSquare,
  Bookmark,
  Share2,
  MoreHorizontal,
  Flag,
  Trash2,
  Check,
  Tag,
  ExternalLink,
} from 'lucide-react';
import {
  DiscussionPost,
  DiscussionService,
  PublicAvatar,
} from '../../../services/discussionService';

interface DiscussionCardProps {
  post: DiscussionPost;
  currentAvatar: PublicAvatar | null;
  onOpenDetail: (postId: string) => void;
  onOpenProfile: (avatar: PublicAvatar) => void;
  onOpenReport: (post: DiscussionPost) => void;
  onDelete?: (postId: string) => void;
}

export const DiscussionCard: React.FC<DiscussionCardProps> = ({
  post,
  currentAvatar,
  onOpenDetail,
  onOpenProfile,
  onOpenReport,
  onDelete,
}) => {
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [isSaved, setIsSaved] = useState(post.isSaved || false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const isOwner = Boolean(currentAvatar && post.author.username === currentAvatar.username);

  const handleToggleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    const result = DiscussionService.toggleLikeDiscussion(post.id);
    setIsLiked(result.isLiked);
    setLikesCount(result.count);
  };

  const handleToggleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    const saved = DiscussionService.toggleSaveDiscussion(post.id);
    setIsSaved(saved);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(
      `${window.location.origin}?discussion=${post.id}`
    );
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
    setIsMenuOpen(false);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to remove this discussion?')) {
      DiscussionService.deleteDiscussion(post.id);
      if (onDelete) onDelete(post.id);
    }
    setIsMenuOpen(false);
  };

  return (
    <article
      onClick={() => onOpenDetail(post.id)}
      className="bg-white rounded-2xl border border-[#E8EBF0] hover:border-[#257AF3]/35 shadow-[0_2px_12px_rgba(37,122,243,0.03)] hover:shadow-[0_6px_20px_rgba(37,122,243,0.06)] p-5 sm:p-6 transition-all duration-200 cursor-pointer space-y-3.5 group select-text"
    >
      {/* 1-6. Top Author Row & Category Badge */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src={post.author.avatarUrl}
            alt={post.author.displayName}
            onClick={(e) => {
              e.stopPropagation();
              onOpenProfile(post.author);
            }}
            className="w-10 h-10 rounded-xl object-cover border border-[#E8EBF0] hover:ring-2 hover:ring-[#257AF3]/40 transition-all shrink-0 cursor-pointer"
          />

          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenProfile(post.author);
                }}
                className="text-xs sm:text-sm font-bold text-[#191919] hover:text-[#257AF3] transition-colors cursor-pointer"
              >
                {post.author.displayName}
              </span>

              <span className="text-[11px] font-mono text-[#858A91]">
                {post.author.username}
              </span>

              {post.author.category && (
                <span className="hidden sm:inline-block text-[10px] text-[#858A91] bg-[#FAFCFF] border border-[#E8EBF0] px-1.5 py-0.5 rounded font-medium">
                  {post.author.category}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-[11px] text-[#858A91] mt-0.5">
              <span>{post.timestamp}</span>
              <span>•</span>
              <span className="text-[#257AF3] font-bold bg-[#E7EFFC] px-2 py-0.5 rounded-full text-[10px]">
                {post.category}
              </span>
            </div>
          </div>
        </div>

        {/* Top Right Actions & 3-Dot Menu */}
        <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-1.5 rounded-lg text-[#858A91] hover:text-[#191919] hover:bg-slate-100 transition-colors cursor-pointer"
            title="Options"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 top-8 w-44 bg-white rounded-xl border border-[#E8EBF0] shadow-xl p-1 z-20 animate-in fade-in zoom-in-95">
              <button
                onClick={handleToggleSave}
                className="w-full text-left px-3 py-1.5 text-xs font-semibold text-[#191919] hover:bg-[#FAFCFF] hover:text-[#257AF3] rounded-lg transition-colors flex items-center gap-2"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{isSaved ? 'Remove Bookmark' : 'Save Discussion'}</span>
              </button>

              <button
                onClick={handleShare}
                className="w-full text-left px-3 py-1.5 text-xs font-semibold text-[#191919] hover:bg-[#FAFCFF] hover:text-[#257AF3] rounded-lg transition-colors flex items-center gap-2"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share Link</span>
              </button>

              {isOwner && (
                <button
                  onClick={handleDelete}
                  className="w-full text-left px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Discussion</span>
                </button>
              )}

              <div className="border-t border-[#E8EBF0] my-1" />

              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  onOpenReport(post);
                }}
                className="w-full text-left px-3 py-1.5 text-xs font-semibold text-[#858A91] hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>Report Content</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 7. Discussion Title */}
      <h3 className="text-sm sm:text-base font-extrabold text-[#191919] group-hover:text-[#257AF3] transition-colors leading-snug">
        {post.title}
      </h3>

      {/* 8. Discussion Content Snippet */}
      <p className="text-xs sm:text-sm text-[#475569] leading-relaxed line-clamp-3">
        {post.content}
      </p>

      {/* 9. Attached Images Gallery */}
      {post.attachments && post.attachments.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
          {post.attachments.map((att) => (
            <div
              key={att.id}
              className="relative rounded-xl overflow-hidden border border-[#E8EBF0] aspect-video bg-slate-50 group/img"
            >
              <img
                src={att.url}
                alt={att.name}
                className="w-full h-full object-cover transition-transform group-hover/img:scale-105"
              />
            </div>
          ))}
        </div>
      )}

      {/* 10. Topic Tags Chips */}
      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] font-semibold text-[#858A91] hover:text-[#257AF3] bg-[#FAFCFF] border border-[#E8EBF0] px-2 py-0.5 rounded-md transition-colors"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* 11. Engagement Actions Row */}
      <div className="flex items-center justify-between pt-3 border-t border-[#F0F1F4] text-xs text-[#858A91]">
        <div className="flex items-center gap-4">
          {/* Like */}
          <button
            onClick={handleToggleLike}
            className={`flex items-center gap-1.5 py-1 px-2 rounded-lg transition-colors cursor-pointer ${
              isLiked ? 'text-rose-600 bg-rose-50 font-bold' : 'hover:text-[#191919] hover:bg-slate-100'
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            <span>{likesCount}</span>
          </button>

          {/* Reply */}
          <div className="flex items-center gap-1.5 py-1 px-2 rounded-lg hover:text-[#257AF3] hover:bg-blue-50 transition-colors">
            <MessageSquare className="w-4 h-4" />
            <span>{post.repliesCount} Replies</span>
          </div>

          {/* Save */}
          <button
            onClick={handleToggleSave}
            className={`flex items-center gap-1.5 py-1 px-2 rounded-lg transition-colors cursor-pointer ${
              isSaved ? 'text-[#257AF3] bg-blue-50 font-bold' : 'hover:text-[#191919] hover:bg-slate-100'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
            <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
          </button>
        </div>

        {/* Share Button with Live Copied Feedback */}
        <button
          onClick={handleShare}
          className="flex items-center gap-1 py-1 px-2 rounded-lg hover:text-[#257AF3] hover:bg-blue-50 transition-colors cursor-pointer"
          title="Copy link to discussion"
        >
          {copiedShare ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-emerald-600 font-bold text-[11px]">Link Copied</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5" />
              <span className="text-[11px]">Share</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
};
