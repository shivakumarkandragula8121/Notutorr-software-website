import React, { useState } from 'react';
import {
  X,
  UserCheck,
  UserPlus,
  Flag,
  MessageSquare,
  FileText,
  Calendar,
  BookOpen,
  Award,
  ShieldCheck,
} from 'lucide-react';
import {
  PublicAvatar,
  DiscussionPost,
  DiscussionService,
} from '../../../services/discussionService';

interface PublicProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  avatar: PublicAvatar;
  currentUserId?: string;
  onSelectDiscussion: (id: string) => void;
  onOpenReport: (avatar: PublicAvatar) => void;
}

export const PublicProfileModal: React.FC<PublicProfileModalProps> = ({
  isOpen,
  onClose,
  avatar,
  currentUserId,
  onSelectDiscussion,
  onOpenReport,
}) => {
  const [activeTab, setActiveTab] = useState<'discussions' | 'replies'>('discussions');
  const [isFollowing, setIsFollowing] = useState(() => DiscussionService.isFollowing(avatar.id));
  const [followersCount, setFollowersCount] = useState(avatar.followersCount);

  if (!isOpen) return null;

  const isSelf = currentUserId === avatar.id;

  const handleToggleFollow = () => {
    const nextState = DiscussionService.toggleFollow(avatar.id);
    setIsFollowing(nextState);
    setFollowersCount((prev) => (nextState ? prev + 1 : Math.max(0, prev - 1)));
  };

  const allPosts = DiscussionService.getDiscussions();
  const userPosts = allPosts.filter((p) => p.author.username === avatar.username);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl border border-[#E8EBF0] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 my-8">
        {/* Cover Banner */}
        <div className="h-32 bg-gradient-to-r from-[#257AF3] via-[#4DA4E2] to-[#7046DC] relative p-4 flex justify-end items-start">
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-black/20 hover:bg-black/40 text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Card Header */}
        <div className="px-6 pb-6 pt-0 relative">
          {/* Avatar Photo Floating over Cover */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-14 mb-4">
            <div className="relative w-24 h-24 rounded-2xl overflow-hidden border-4 border-white shadow-lg bg-white shrink-0">
              <img
                src={avatar.avatarUrl}
                alt={avatar.displayName}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center gap-2">
              {!isSelf && (
                <>
                  <button
                    onClick={handleToggleFollow}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${
                      isFollowing
                        ? 'bg-[#E7EFFC] text-[#257AF3] border border-[#D0E1FD] hover:bg-blue-100'
                        : 'bg-[#257AF3] hover:bg-blue-600 text-white'
                    }`}
                  >
                    {isFollowing ? (
                      <>
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Following</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Follow Aspirant</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => onOpenReport(avatar)}
                    className="p-2 rounded-xl border border-[#E8EBF0] hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-[#858A91] transition-colors cursor-pointer"
                    title="Report profile for academic misconduct"
                  >
                    <Flag className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Name & Bio */}
          <div className="space-y-2">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-extrabold text-[#191919]">{avatar.displayName}</h3>
                <span className="px-2 py-0.5 rounded-full bg-[#EFF6E9] text-[#79B44B] border border-[#CDE5BA] text-[10px] font-bold">
                  Verified Aspirant
                </span>
              </div>
              <p className="text-xs font-mono text-[#257AF3] font-bold">{avatar.username}</p>
            </div>

            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              {avatar.bio || 'Active participant in UPSC academic discussions and answer evaluations.'}
            </p>

            {/* Badges / Metadata */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[#858A91]">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAFCFF] border border-[#E8EBF0] font-medium text-[11px]">
                <Award className="w-3.5 h-3.5 text-[#257AF3]" />
                <span>{avatar.category}</span>
              </span>

              {avatar.optionalSubject && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F0EBFC] border border-[#E0D4FA] text-[#7046DC] font-medium text-[11px]">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{avatar.optionalSubject} Optional</span>
                </span>
              )}

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAFCFF] border border-[#E8EBF0] text-[11px]">
                <Calendar className="w-3.5 h-3.5" />
                <span>Joined {avatar.joinedDate}</span>
              </span>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-4 gap-2 pt-3 border-y border-[#E8EBF0] my-4 text-center">
              <div className="py-2">
                <p className="text-sm sm:text-base font-extrabold text-[#191919]">
                  {avatar.discussionsCount || userPosts.length}
                </p>
                <p className="text-[10px] uppercase font-bold text-[#858A91]">Discussions</p>
              </div>
              <div className="py-2">
                <p className="text-sm sm:text-base font-extrabold text-[#191919]">
                  {avatar.repliesCount || 12}
                </p>
                <p className="text-[10px] uppercase font-bold text-[#858A91]">Replies</p>
              </div>
              <div className="py-2">
                <p className="text-sm sm:text-base font-extrabold text-[#191919]">
                  {followersCount}
                </p>
                <p className="text-[10px] uppercase font-bold text-[#858A91]">Followers</p>
              </div>
              <div className="py-2">
                <p className="text-sm sm:text-base font-extrabold text-[#191919]">
                  {avatar.followingCount}
                </p>
                <p className="text-[10px] uppercase font-bold text-[#858A91]">Following</p>
              </div>
            </div>

            {/* Privacy notice banner */}
            <div className="p-2.5 rounded-xl bg-[#FAFCFF] border border-[#E8EBF0] text-[10px] text-[#858A91] flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-[#257AF3] shrink-0" />
              <span>Public Profile • Private contact info &amp; student records are never exposed.</span>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-[#E8EBF0] gap-4 pt-2">
              <button
                onClick={() => setActiveTab('discussions')}
                className={`pb-2.5 text-xs font-bold transition-colors cursor-pointer border-b-2 flex items-center gap-1.5 ${
                  activeTab === 'discussions'
                    ? 'border-[#257AF3] text-[#257AF3]'
                    : 'border-transparent text-[#858A91] hover:text-[#191919]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Discussions ({userPosts.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('replies')}
                className={`pb-2.5 text-xs font-bold transition-colors cursor-pointer border-b-2 flex items-center gap-1.5 ${
                  activeTab === 'replies'
                    ? 'border-[#257AF3] text-[#257AF3]'
                    : 'border-transparent text-[#858A91] hover:text-[#191919]'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Academic Contributions</span>
              </button>
            </div>

            {/* Tab Contents */}
            <div className="pt-2 max-h-60 overflow-y-auto space-y-2.5">
              {activeTab === 'discussions' ? (
                userPosts.length === 0 ? (
                  <p className="text-xs text-[#858A91] text-center py-6">
                    No public discussions started yet.
                  </p>
                ) : (
                  userPosts.map((post) => (
                    <div
                      key={post.id}
                      onClick={() => {
                        onSelectDiscussion(post.id);
                        onClose();
                      }}
                      className="p-3.5 rounded-xl border border-[#E8EBF0] hover:border-[#257AF3]/40 bg-[#FAFCFF] hover:bg-white transition-all cursor-pointer space-y-1"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="px-2 py-0.5 rounded bg-[#E7EFFC] text-[#257AF3] font-bold">
                          {post.category}
                        </span>
                        <span className="text-[#858A91]">{post.timestamp}</span>
                      </div>
                      <h4 className="text-xs font-bold text-[#191919] line-clamp-1">{post.title}</h4>
                      <p className="text-[11px] text-[#475569] line-clamp-2">{post.content}</p>
                    </div>
                  ))
                )
              ) : (
                <div className="p-4 rounded-xl bg-[#FAFCFF] border border-[#E8EBF0] text-center space-y-1">
                  <p className="text-xs font-bold text-[#191919]">Active Peer Reviewer</p>
                  <p className="text-[11px] text-[#858A91]">
                    Regular contributor to GS-2 Constitutional answers and GS-4 Ethics case studies.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
