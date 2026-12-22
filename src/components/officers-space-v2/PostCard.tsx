import React, { useState } from 'react';
import {
  Heart,
  MessageSquare,
  Repeat2,
  Bookmark,
  Share2,
  MoreHorizontal,
  Flag,
  Link2,
  EyeOff,
  Trash2,
} from 'lucide-react';
import { OfficerAvatar } from './OfficerAvatar';

interface PostCardProps {
  post: any;
  onOpenPost: (postId: string) => void;
  onOpenProfile: (profileId: string) => void;
  onLike: (postId: string) => void;
  onRepost: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onReport: (post: any) => void;
  onHide: (postId: string) => void;
  onDelete?: (postId: string) => void;
  onClickTag?: (tag: string) => void;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  onOpenPost,
  onOpenProfile,
  onLike,
  onRepost,
  onBookmark,
  onReport,
  onHide,
  onDelete,
  onClickTag,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleShare = () => {
    const url = `${window.location.origin}/app?officers_post=${post.id}`;
    if (navigator.share) {
      navigator.share({ title: post.title || 'Officers Space Discussion', url }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(url);
      alert('Discussion link copied!');
    }
  };

  return (
    <article className="bg-[#0E2440] border border-[#234361] hover:border-[#168BEE]/70 rounded-2xl p-4 sm:p-5 space-y-3 transition-colors">
      {/* Author Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button type="button" onClick={() => onOpenProfile(post.author.id)} className="shrink-0 cursor-pointer">
            <OfficerAvatar
              src={post.author.avatarUrl}
              username={post.author.username}
              className="w-10 h-10 rounded-full border border-[#234361]"
            />
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenProfile(post.author.id)}
                className="text-sm font-bold text-[#F5F8FF] hover:text-[#20C7E8] truncate cursor-pointer"
              >
                @{post.author.username}
              </button>
              <span className="px-2 py-0.5 rounded-full bg-[#168BEE]/15 border border-[#168BEE]/35 text-[#20C7E8] text-[10px] font-bold">
                {post.categoryName}
              </span>
            </div>
            <div className="text-[11px] text-[#A8B8CC] truncate">
              {post.author.prepCategory}{post.author.optionalSubject ? ` · ${post.author.optionalSubject}` : ''} · {new Date(post.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>

        {/* More Menu */}
        <div className="relative shrink-0">
          <button type="button" onClick={() => setMenuOpen((m) => !m)} className="p-1.5 rounded-lg hover:bg-[#122B49] text-[#A8B8CC] cursor-pointer">
            <MoreHorizontal className="w-4 h-4" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-1 w-44 bg-[#122B49] border border-[#234361] rounded-xl shadow-2xl py-1 z-30 text-xs">
              <button type="button" onClick={() => { setMenuOpen(false); handleShare(); }} className="w-full px-3 py-2 hover:bg-[#17365B] flex items-center gap-2 text-left cursor-pointer">
                <Link2 className="w-3.5 h-3.5 text-[#20C7E8]" /> Copy Link
              </button>
              <button type="button" onClick={() => { setMenuOpen(false); onHide(post.id); }} className="w-full px-3 py-2 hover:bg-[#17365B] flex items-center gap-2 text-left cursor-pointer">
                <EyeOff className="w-3.5 h-3.5 text-[#A8B8CC]" /> Hide Post
              </button>
              <button type="button" onClick={() => { setMenuOpen(false); onReport(post); }} className="w-full px-3 py-2 hover:bg-rose-500/20 text-rose-300 flex items-center gap-2 text-left cursor-pointer">
                <Flag className="w-3.5 h-3.5" /> Report Post
              </button>
              {post.isMine && onDelete && (
                <button type="button" onClick={() => { setMenuOpen(false); onDelete(post.id); }} className="w-full px-3 py-2 hover:bg-rose-500/20 text-rose-400 flex items-center gap-2 text-left cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" /> Delete Post
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <div onClick={() => onOpenPost(post.id)} className="cursor-pointer space-y-2">
        {post.title && <h3 className="text-base font-bold text-[#F5F8FF] leading-snug">{post.title}</h3>}
        <p className="text-sm text-[#D6E3F3] whitespace-pre-wrap leading-relaxed line-clamp-5">{post.content}</p>
      </div>

      {/* Images */}
      {post.images?.length > 0 && (
        <div className={`grid gap-2 ${post.images.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {post.images.map((im: string, idx: number) => (
            <img key={idx} src={im} alt="Attachment" onClick={() => onOpenPost(post.id)} className="rounded-xl max-h-72 w-full object-cover border border-[#234361] cursor-pointer" />
          ))}
        </div>
      )}

      {/* Hashtags */}
      {post.hashtags?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {post.hashtags.map((tag: string) => (
            <button key={tag} type="button" onClick={() => onClickTag?.(tag)} className="text-xs font-semibold text-[#20C7E8] hover:underline cursor-pointer">
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* Action Footer */}
      <div className="pt-2 border-t border-[#234361]/80 flex items-center justify-between text-xs text-[#A8B8CC]">
        <div className="flex items-center gap-4 sm:gap-6">
          <button type="button" onClick={() => onLike(post.id)} className={`flex items-center gap-1.5 cursor-pointer transition-colors ${post.isLiked ? 'text-rose-400 font-bold' : 'hover:text-rose-400'}`}>
            <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-rose-400' : ''}`} />
            <span>{post.likesCount}</span>
          </button>
          <button type="button" onClick={() => onOpenPost(post.id)} className="flex items-center gap-1.5 hover:text-[#20C7E8] cursor-pointer">
            <MessageSquare className="w-4 h-4" />
            <span>{post.commentsCount}</span>
          </button>
          <button type="button" onClick={() => onRepost(post.id)} className={`flex items-center gap-1.5 cursor-pointer transition-colors ${post.isReposted ? 'text-[#20C7E8] font-bold' : 'hover:text-[#20C7E8]'}`}>
            <Repeat2 className="w-4 h-4" />
            <span>{post.repostsCount}</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button type="button" onClick={() => onBookmark(post.id)} className={`cursor-pointer ${post.isBookmarked ? 'text-amber-400' : 'hover:text-amber-400'}`} title="Bookmark">
            <Bookmark className={`w-4 h-4 ${post.isBookmarked ? 'fill-amber-400' : ''}`} />
          </button>
          <button type="button" onClick={handleShare} className="hover:text-[#20C7E8] cursor-pointer" title="Share">
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
};
