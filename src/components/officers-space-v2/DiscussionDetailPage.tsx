import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Heart,
  Repeat2,
  Bookmark,
  Share2,
  Flag,
  MessageSquare,
  Image as ImageIcon,
  Send,
  Trash2,
} from 'lucide-react';
import { officersSpaceService } from '../../services/officersSpaceService';
import { OfficerAvatar } from './OfficerAvatar';

interface DiscussionDetailPageProps {
  postId: string;
  onBack: () => void;
  onOpenProfile: (profileId: string) => void;
  onReport: (target: { reportedUserId: string; postId?: string; commentId?: string; label: string }) => void;
}

export const DiscussionDetailPage: React.FC<DiscussionDetailPageProps> = ({
  postId,
  onBack,
  onOpenProfile,
  onReport,
}) => {
  const [post, setPost] = useState<any | null>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [sort, setSort] = useState<'latest' | 'most-liked'>('latest');
  const [replyText, setReplyText] = useState('');
  const [replyImages, setReplyImages] = useState<string[]>([]);
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await officersSpaceService.getPostDetail(postId, sort);
      setPost(data.post);
      setComments(data.comments || []);
    } catch {
      setError('Failed to load discussion.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [postId, sort]);

  const handleUploadReplyImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) {
      setError('Only images are allowed in replies (no videos).');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const up = await officersSpaceService.uploadImage(file.name, String(reader.result || ''));
        if (up?.imageUrl) setReplyImages((prev) => [...prev, up.imageUrl].slice(0, 3));
      } catch (err: any) {
        setError(err?.message || 'Upload failed.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setError('');
    try {
      await officersSpaceService.addComment(postId, {
        content: replyText.trim(),
        parentCommentId: replyToId || undefined,
        images: replyImages,
      });
      setReplyText('');
      setReplyImages([]);
      setReplyToId(null);
      await load();
    } catch (err: any) {
      setError(err?.message || 'Unable to post reply.');
    }
  };

  const renderCommentNode = (c: any, depth = 0) => {
    const children = comments.filter((x) => x.parentCommentId === c.id);
    return (
      <div key={c.id} className={`${depth > 0 ? 'ml-5 sm:ml-8 pl-3 border-l-2 border-[#234361]' : ''} space-y-2`}>
        <div className="bg-[#122B49] border border-[#234361] rounded-xl p-3.5 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <button type="button" onClick={() => onOpenProfile(c.author.id)} className="flex items-center gap-2 font-bold text-[#F5F8FF] hover:text-[#20C7E8] cursor-pointer">
              <OfficerAvatar
                src={c.author.avatarUrl}
                username={c.author.username}
                className="w-6 h-6 rounded-full border border-[#234361]"
                textClassName="text-[10px]"
              />
              <span>@{c.author.username}</span>
            </button>
            <span className="text-[10px] text-[#A8B8CC]">{new Date(c.createdAt).toLocaleString()}</span>
          </div>
          <p className="text-sm text-[#D6E3F3] whitespace-pre-wrap">{c.content}</p>
          {c.images?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {c.images.map((im: string, i: number) => (
                <img key={i} src={im} alt="Reply" className="max-h-44 rounded-lg border border-[#234361]" />
              ))}
            </div>
          )}
          <div className="flex items-center gap-4 text-[11px] text-[#A8B8CC] pt-1">
            <button
              type="button"
              onClick={async () => { await officersSpaceService.toggleLike('comment', c.id); load(); }}
              className={`flex items-center gap-1 cursor-pointer ${c.isLiked ? 'text-rose-400 font-bold' : 'hover:text-rose-400'}`}
            >
              <Heart className={`w-3.5 h-3.5 ${c.isLiked ? 'fill-rose-400' : ''}`} /> {c.likesCount}
            </button>
            {depth < 3 && (
              <button type="button" onClick={() => setReplyToId(c.id)} className="hover:text-[#20C7E8] cursor-pointer">
                Reply
              </button>
            )}
            <button
              type="button"
              onClick={() => onReport({ reportedUserId: c.author.id, postId, commentId: c.id, label: 'Reply' })}
              className="hover:text-rose-400 cursor-pointer"
            >
              Report
            </button>
          </div>
        </div>
        {children.map((ch) => renderCommentNode(ch, depth + 1))}
      </div>
    );
  };

  if (loading && !post) {
    return <div className="p-8 text-center text-xs text-[#A8B8CC]">Loading discussion...</div>;
  }

  if (!post) {
    return (
      <div className="p-8 text-center space-y-3">
        <p className="text-sm text-[#A8B8CC]">Discussion not found.</p>
        <button type="button" onClick={onBack} className="px-4 py-2 rounded-xl bg-[#168BEE] text-xs font-bold cursor-pointer">Back</button>
      </div>
    );
  }

  const rootComments = comments.filter((c) => !c.parentCommentId);

  return (
    <div className="space-y-4">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0E2440] border border-[#234361] text-xs font-bold text-[#F5F8FF] hover:border-[#168BEE] cursor-pointer">
        <ArrowLeft className="w-3.5 h-3.5 text-[#20C7E8]" /> Back to Feed
      </button>

      {/* Original Post */}
      <div className="bg-[#0E2440] border border-[#234361] rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => onOpenProfile(post.author.id)} className="flex items-center gap-3 cursor-pointer">
            <OfficerAvatar
              src={post.author.avatarUrl}
              username={post.author.username}
              className="w-11 h-11 rounded-full border border-[#234361]"
            />
            <div className="text-left">
              <div className="text-sm font-bold text-[#F5F8FF]">@{post.author.username}</div>
              <div className="text-[11px] text-[#A8B8CC]">{post.categoryName} · {new Date(post.createdAt).toLocaleString()}</div>
            </div>
          </button>
          <button type="button" onClick={() => onReport({ reportedUserId: post.author.id, postId: post.id, label: 'Discussion' })} className="p-2 rounded-lg hover:bg-[#122B49] text-rose-400 cursor-pointer" title="Report">
            <Flag className="w-4 h-4" />
          </button>
        </div>

        {post.title && <h1 className="text-xl font-bold text-[#F5F8FF]">{post.title}</h1>}
        <p className="text-sm text-[#D6E3F3] whitespace-pre-wrap leading-relaxed">{post.content}</p>
        {post.images?.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {post.images.map((im: string, idx: number) => (
              <img key={idx} src={im} alt="Attachment" className="rounded-xl max-h-80 w-full object-cover border border-[#234361]" />
            ))}
          </div>
        )}

        <div className="pt-3 border-t border-[#234361] flex flex-wrap items-center gap-5 text-xs text-[#A8B8CC]">
          <button type="button" onClick={async () => { await officersSpaceService.toggleLike('post', post.id); load(); }} className={`flex items-center gap-1.5 cursor-pointer ${post.isLiked ? 'text-rose-400 font-bold' : ''}`}>
            <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-rose-400' : ''}`} /> {post.likesCount} Likes
          </button>
          <button type="button" onClick={async () => { await officersSpaceService.toggleRepost(post.id); load(); }} className={`flex items-center gap-1.5 cursor-pointer ${post.isReposted ? 'text-[#20C7E8] font-bold' : ''}`}>
            <Repeat2 className="w-4 h-4" /> {post.repostsCount} Reposts
          </button>
          <button type="button" onClick={async () => { await officersSpaceService.toggleBookmark(post.id); load(); }} className={`flex items-center gap-1.5 cursor-pointer ${post.isBookmarked ? 'text-amber-400 font-bold' : ''}`}>
            <Bookmark className={`w-4 h-4 ${post.isBookmarked ? 'fill-amber-400' : ''}`} /> Save
          </button>
          <button type="button" onClick={() => { navigator.clipboard?.writeText(window.location.href); alert('Link copied!'); }} className="flex items-center gap-1.5 cursor-pointer">
            <Share2 className="w-4 h-4" /> Share
          </button>
        </div>
      </div>

      {/* Reply Composer */}
      <form onSubmit={handleSubmitReply} className="bg-[#0E2440] border border-[#234361] rounded-2xl p-4 space-y-2.5 text-xs">
        {error && <div className="p-2 rounded-lg bg-rose-500/20 text-rose-300 font-semibold">{error}</div>}
        {replyToId && (
          <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#122B49] text-[#20C7E8]">
            <span>Replying to a comment thread</span>
            <button type="button" onClick={() => setReplyToId(null)} className="underline cursor-pointer">Cancel</button>
          </div>
        )}
        <textarea
          rows={3}
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder="Write a constructive reply (use @username to mention)..."
          className="w-full px-3 py-2 rounded-xl bg-[#091B32] border border-[#234361] text-sm text-[#F5F8FF] outline-none focus:border-[#168BEE]"
        />
        {replyImages.length > 0 && (
          <div className="flex gap-2">
            {replyImages.map((im, i) => (
              <div key={i} className="relative">
                <img src={im} alt="Reply" className="h-16 w-16 rounded-lg object-cover border border-[#234361]" />
                <button type="button" onClick={() => setReplyImages((prev) => prev.filter((_, idx) => idx !== i))} className="absolute -top-1 -right-1 p-0.5 rounded-full bg-black text-rose-400 cursor-pointer"><Trash2 className="w-3 h-3" /></button>
              </div>
            ))}
          </div>
        )}
        <div className="flex items-center justify-between">
          <div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUploadReplyImage} />
            <button type="button" onClick={() => fileRef.current?.click()} className="px-3 py-1.5 rounded-xl bg-[#122B49] border border-[#234361] text-[#A8B8CC] hover:text-white flex items-center gap-1.5 cursor-pointer">
              <ImageIcon className="w-3.5 h-3.5 text-[#20C7E8]" /> Attach Image
            </button>
          </div>
          <button type="submit" className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#168BEE] to-[#20C7E8] hover:brightness-110 text-white font-bold flex items-center gap-1.5 cursor-pointer">
            <Send className="w-3.5 h-3.5" /> Post Reply
          </button>
        </div>
      </form>

      {/* Replies List */}
      <div className="bg-[#0E2440] border border-[#234361] rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between text-xs border-b border-[#234361] pb-2.5">
          <span className="font-bold text-[#F5F8FF] flex items-center gap-1.5"><MessageSquare className="w-4 h-4 text-[#20C7E8]" /> {comments.length} Replies</span>
          <div className="flex gap-1.5">
            <button type="button" onClick={() => setSort('latest')} className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${sort === 'latest' ? 'bg-[#168BEE] text-white' : 'bg-[#122B49] text-[#A8B8CC]'}`}>Latest</button>
            <button type="button" onClick={() => setSort('most-liked')} className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${sort === 'most-liked' ? 'bg-[#168BEE] text-white' : 'bg-[#122B49] text-[#A8B8CC]'}`}>Most Liked</button>
          </div>
        </div>

        <div className="space-y-3">
          {rootComments.slice(0, visibleCount).map((c) => renderCommentNode(c, 0))}
          {rootComments.length > visibleCount && (
            <button type="button" onClick={() => setVisibleCount((v) => v + 20)} className="w-full py-2 rounded-xl bg-[#122B49] text-xs font-bold text-[#20C7E8] cursor-pointer">
              Load More Replies
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
