import React, { useState, useEffect, useRef } from 'react';
import {
  UserPlus,
  UserMinus,
  Ban,
  VolumeX,
  Flag,
  Share2,
  Bell,
  CheckCheck,
  Trash2,
  ShieldCheck,
  Save,
  Camera,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { officersSpaceService } from '../../services/officersSpaceService';
import { PostCard } from './PostCard';
import { OfficerAvatar } from './OfficerAvatar';

function resizeAvatarToDataUrl(file: File): Promise<{ fileName: string; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.onload = () => {
        const maxDim = 360;
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round((img.width || maxDim) * scale));
        const h = Math.max(1, Math.round((img.height || maxDim) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas compression unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        resolve({ fileName: 'avatar.jpg', dataUrl });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

// ============================================================================
// 1. AVATAR PROFILE PAGE
// ============================================================================

export const OfficersProfilePage: React.FC<{
  profileId: string;
  onOpenPost: (postId: string) => void;
  onOpenProfile: (profileId: string) => void;
  onReport: (target: any) => void;
  onProfileUpdated?: () => void;
  onOpenCreatePost?: () => void;
}> = ({ profileId, onOpenPost, onOpenProfile, onReport, onProfileUpdated, onOpenCreatePost }) => {
  const [data, setData] = useState<any>(null);
  const [tab, setTab] = useState<'posts' | 'replies' | 'media' | 'likes'>('posts');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarFeedback, setAvatarFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const avatarFileRef = useRef<HTMLInputElement>(null);

  const load = () => officersSpaceService.getProfile(profileId).then(setData).catch(() => {});
  useEffect(() => { load(); }, [profileId]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAvatarFeedback({ ok: false, text: 'Only PNG, JPG, WEBP, or GIF images are allowed.' });
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setAvatarFeedback({ ok: false, text: 'Image must be smaller than 8 MB.' });
      return;
    }
    setUploadingAvatar(true);
    setAvatarFeedback(null);
    try {
      const resized = await resizeAvatarToDataUrl(file);
      const up = await officersSpaceService.uploadImage(resized.fileName, resized.dataUrl);
      if (!up?.imageUrl) throw new Error('Image upload did not return a URL.');
      await officersSpaceService.updateMe({ avatarUrl: up.imageUrl });
      await load();
      onProfileUpdated?.();
      setAvatarFeedback({ ok: true, text: 'Profile photo updated!' });
    } catch (err: any) {
      setAvatarFeedback({ ok: false, text: err?.message || 'Failed to upload profile photo.' });
    } finally {
      setUploadingAvatar(false);
    }
  };

  if (!data?.profile) return <div className="p-8 text-center text-xs text-[#A6B1C2]">Loading profile...</div>;
  const p = data.profile;
  const mediaPosts = (data.posts || []).filter((x: any) => x.images?.length > 0);

  return (
    <div className="space-y-4">
      <div className="bg-[#0E2440] border border-[#234361] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <OfficerAvatar
                src={p.avatarUrl}
                username={p.username}
                className="w-16 h-16 rounded-full border-2 border-[#168BEE]"
                textClassName="text-lg"
              />
              {p.isMe && (
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  onClick={() => avatarFileRef.current?.click()}
                  title="Upload profile photo"
                  aria-label="Upload profile photo"
                  className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#168BEE] hover:bg-[#20C7E8] text-white border-2 border-[#0E2440] flex items-center justify-center shadow-md transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
              )}
              <input
                ref={avatarFileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#F5F8FF]">@{p.username}</h2>
              <div className="text-xs text-[#20C7E8] font-semibold">
                {p.prepCategory}{p.optionalSubject ? ` · Optional: ${p.optionalSubject}` : ''}
              </div>
              <div className="text-[11px] text-[#A8B8CC] mt-0.5">
                Joined {new Date(p.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {p.isMe && (
              <>
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  onClick={() => avatarFileRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl bg-[#122B49] hover:bg-[#17365B] border border-[#234361] hover:border-[#20C7E8]/60 text-[#20C7E8] font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60 transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingAvatar ? 'Uploading...' : 'Upload Photo'}</span>
                </button>
                {onOpenCreatePost && (
                  <button
                    type="button"
                    onClick={onOpenCreatePost}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#168BEE] to-[#20C7E8] hover:brightness-110 text-white font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Post Image</span>
                  </button>
                )}
              </>
            )}
            {!p.isMe && (
              <>
                <button
                  type="button"
                  onClick={async () => { await officersSpaceService.toggleFollow(p.id); load(); }}
                  className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer ${
                    p.isFollowing ? 'bg-[#122B49] border border-[#234361] text-[#F5F8FF]' : 'bg-gradient-to-r from-[#168BEE] to-[#20C7E8] text-white'
                  }`}
                >
                  {p.isFollowing ? <UserMinus className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                  <span>{p.isFollowing ? 'Following' : 'Follow'}</span>
                </button>
                <button type="button" onClick={async () => { await officersSpaceService.toggleMute(p.id); load(); }} className="p-2 rounded-xl bg-[#122B49] border border-[#234361] text-[#A8B8CC] hover:text-white cursor-pointer" title={p.isMuted ? 'Unmute' : 'Mute'}>
                  <VolumeX className="w-4 h-4" />
                </button>
                <button type="button" onClick={async () => { await officersSpaceService.toggleBlock(p.id); load(); }} className="p-2 rounded-xl bg-[#122B49] border border-[#234361] text-rose-400 cursor-pointer" title={p.isBlocked ? 'Unblock' : 'Block'}>
                  <Ban className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => onReport({ reportedUserId: p.id, label: `@${p.username}` })} className="p-2 rounded-xl bg-[#122B49] border border-[#234361] text-rose-400 cursor-pointer" title="Report Account">
                  <Flag className="w-4 h-4" />
                </button>
              </>
            )}
            <button type="button" onClick={() => { navigator.clipboard?.writeText(`${window.location.origin}/app?officer=${p.username}`); alert('Profile link copied!'); }} className="p-2 rounded-xl bg-[#122B49] border border-[#234361] text-[#A8B8CC] hover:text-white cursor-pointer" title="Share Profile">
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {avatarFeedback && (
          <div
            className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
              avatarFeedback.ok
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
            }`}
          >
            {avatarFeedback.ok ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{avatarFeedback.text}</span>
          </div>
        )}

        {p.bio && <p className="text-sm text-[#D6E3F3]">{p.bio}</p>}

        <div className="flex flex-wrap gap-5 pt-2 border-t border-[#234361] text-xs">
          <span><strong className="text-[#F5F8FF]">{p.followersCount}</strong> <span className="text-[#A8B8CC]">Followers</span></span>
          <span><strong className="text-[#F5F8FF]">{p.followingCount}</strong> <span className="text-[#A8B8CC]">Following</span></span>
          <span><strong className="text-[#F5F8FF]">{p.postsCount}</strong> <span className="text-[#A8B8CC]">Discussions</span></span>
          <span><strong className="text-[#F5F8FF]">{p.repliesCount}</strong> <span className="text-[#A8B8CC]">Replies</span></span>
        </div>
      </div>

      {/* Profile Tabs */}
      <div className="flex gap-2 text-xs">
        {(['posts', 'replies', 'media', 'likes'] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className={`px-4 py-2 rounded-xl font-bold capitalize cursor-pointer ${tab === t ? 'bg-[#168BEE] text-white' : 'bg-[#0E2440] border border-[#234361] text-[#A8B8CC]'}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {(tab === 'posts' ? data.posts : tab === 'media' ? mediaPosts : tab === 'likes' ? data.likedPosts : []).map((post: any) => (
          <PostCard
            key={post.id}
            post={post}
            onOpenPost={onOpenPost}
            onOpenProfile={onOpenProfile}
            onLike={async (id) => { await officersSpaceService.toggleLike('post', id); load(); }}
            onRepost={async (id) => { await officersSpaceService.toggleRepost(id); load(); }}
            onBookmark={async (id) => { await officersSpaceService.toggleBookmark(id); load(); }}
            onReport={(x) => onReport({ reportedUserId: x.author.id, postId: x.id, label: 'Post' })}
            onHide={() => {}}
          />
        ))}
        {tab === 'replies' && (data.replies || []).map((r: any) => (
          <div key={r.id} onClick={() => onOpenPost(r.post_id)} className="bg-[#0E2440] border border-[#234361] rounded-2xl p-4 text-xs cursor-pointer hover:border-[#168BEE]">
            <p className="text-sm text-[#F5F8FF]">{r.content}</p>
            <span className="text-[10px] text-[#A8B8CC] mt-1 block">{new Date(r.created_at).toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 2. NOTIFICATIONS CENTER
// ============================================================================

export const OfficersNotificationsPage: React.FC<{
  onOpenPost: (postId: string) => void;
  onRefreshCount: () => void;
}> = ({ onOpenPost, onRefreshCount }) => {
  const [items, setItems] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');

  const load = async () => {
    const list = await officersSpaceService.listNotifications();
    setItems(list);
    onRefreshCount();
  };
  useEffect(() => { load(); }, []);

  const filtered = filter === 'all' ? items : items.filter((n) => n.notification_type === filter);

  return (
    <div className="space-y-4 text-xs">
      <div className="bg-[#0E2440] border border-[#234361] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-sm text-[#F5F8FF]">
          <Bell className="w-4 h-4 text-[#20C7E8]" /> Notifications
        </div>
        <button
          type="button"
          onClick={async () => { await officersSpaceService.readAllNotifications(); load(); }}
          className="px-3 py-1.5 rounded-xl bg-[#122B49] border border-[#234361] text-[#20C7E8] font-bold flex items-center gap-1 cursor-pointer"
        >
          <CheckCheck className="w-3.5 h-3.5" /> Mark all as read
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'all', label: 'All' },
          { id: 'mention', label: 'Mentions' },
          { id: 'reply', label: 'Replies' },
          { id: 'like', label: 'Likes' },
          { id: 'follow', label: 'Followers' },
          { id: 'warning', label: 'System' },
        ].map((t) => (
          <button key={t.id} type="button" onClick={() => setFilter(t.id)} className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer ${filter === t.id ? 'bg-[#168BEE] text-white' : 'bg-[#0E2440] border border-[#234361] text-[#A8B8CC]'}`}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-[#A8B8CC] bg-[#0E2440] border border-[#234361] rounded-2xl">No notifications in this category.</div>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              onClick={() => n.target_id && n.notification_type !== 'follow' && n.notification_type !== 'warning' && onOpenPost(n.target_id)}
              className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer ${
                n.is_read ? 'bg-[#0E2440] border-[#234361]' : 'bg-[#122B49] border-[#168BEE]'
              }`}
            >
              <div>
                <p className="font-semibold text-[#F5F8FF]">{n.message}</p>
                <span className="text-[10px] text-[#A8B8CC]">{new Date(n.created_at).toLocaleString()}</span>
              </div>
              <button
                type="button"
                onClick={async (e) => { e.stopPropagation(); await officersSpaceService.deleteNotification(n.id); load(); }}
                className="p-1.5 text-rose-400 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 3. SETTINGS PAGE
// ============================================================================

export const OfficersSettingsPage: React.FC<{
  meData: any;
  onSaved: () => void;
}> = ({ meData, onSaved }) => {
  const prof = meData?.profile || {};
  const [username, setUsername] = useState(prof.username || '');
  const [avatarUrl, setAvatarUrl] = useState(prof.avatarUrl || '');
  const [bio, setBio] = useState(prof.bio || '');
  const [optionalSubject, setOptionalSubject] = useState(prof.optionalSubject || '');
  const [prepCategory, setPrepCategory] = useState(prof.prepCategory || 'CSE 2027');
  const [privacy, setPrivacy] = useState(prof.privacySettings || { visibility: 'public', whoCanReply: 'everyone', whoCanMention: 'everyone' });
  const [notif, setNotif] = useState(prof.notificationSettings || { likes: true, replies: true, mentions: true, followers: true, reposts: true });
  const [appealText, setAppealText] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const settingsAvatarRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!meData?.profile) return;
    const p = meData.profile;
    setUsername(p.username || '');
    setAvatarUrl(p.avatarUrl || '');
    setBio(p.bio || '');
    setOptionalSubject(p.optionalSubject || '');
    setPrepCategory(p.prepCategory || 'CSE 2027');
    if (p.privacySettings) setPrivacy(p.privacySettings);
    if (p.notificationSettings) setNotif(p.notificationSettings);
  }, [meData?.profile?.id]);

  const handleSettingsAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setStatusMsg({ ok: false, text: 'Only PNG, JPG, WEBP, or GIF images are allowed.' });
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setStatusMsg({ ok: false, text: 'Image must be smaller than 8 MB.' });
      return;
    }
    setUploadingAvatar(true);
    setStatusMsg(null);
    try {
      const resized = await resizeAvatarToDataUrl(file);
      const up = await officersSpaceService.uploadImage(resized.fileName, resized.dataUrl);
      if (!up?.imageUrl) throw new Error('Image upload did not return a URL.');
      setAvatarUrl(up.imageUrl);
      await officersSpaceService.updateMe({ avatarUrl: up.imageUrl });
      setStatusMsg({ ok: true, text: 'Profile photo uploaded and saved!' });
      onSaved();
    } catch (err: any) {
      setStatusMsg({ ok: false, text: err?.message || 'Image upload failed.' });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    try {
      await officersSpaceService.updateMe({
        username,
        avatarUrl: avatarUrl || undefined,
        bio,
        optionalSubject,
        prepCategory,
        privacySettings: privacy,
        notificationSettings: notif,
      });
      setStatusMsg({ ok: true, text: 'Settings saved!' });
      onSaved();
    } catch (err: any) {
      setStatusMsg({ ok: false, text: err?.message || 'Save failed' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 text-xs">
      <form onSubmit={handleSave} className="bg-[#0E2440] border border-[#234361] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-[#234361] pb-2.5">
          <h2 className="text-sm font-bold text-[#F5F8FF]">Officers Space Account & Privacy Settings</h2>
          {statusMsg && (
            <span className={`font-bold ${statusMsg.ok ? 'text-[#20C7E8]' : 'text-rose-400'}`}>
              {statusMsg.text}
            </span>
          )}
        </div>

        {/* Avatar Photo Upload */}
        <div className="flex flex-wrap items-center gap-4 p-3 rounded-xl bg-[#091B32] border border-[#234361]">
          <OfficerAvatar
            src={avatarUrl || prof.avatarUrl}
            username={username || 'Avatar'}
            className="w-14 h-14 rounded-full border-2 border-[#168BEE]"
            textClassName="text-base"
          />
          <div className="flex-1 min-w-[180px]">
            <div className="font-bold text-[#F5F8FF]">Profile Photo</div>
            <div className="text-[11px] text-[#A8B8CC]">
              Upload PNG, JPG, WEBP, or GIF (automatically optimized)
            </div>
          </div>
          <input
            ref={settingsAvatarRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleSettingsAvatarUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploadingAvatar}
            onClick={() => settingsAvatarRef.current?.click()}
            className="px-3.5 py-2 rounded-xl bg-[#122B49] hover:bg-[#17365B] border border-[#234361] text-[#20C7E8] font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{uploadingAvatar ? 'Uploading...' : 'Upload Photo'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-[#A8B8CC] block mb-1">Unique Avatar Username</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-[#091B32] border border-[#234361] text-[#F5F8FF]" />
          </div>
          <div>
            <label className="font-bold text-[#A8B8CC] block mb-1">Optional Subject</label>
            <input type="text" value={optionalSubject} onChange={(e) => setOptionalSubject(e.target.value)} placeholder="e.g. PSIR, Geography, Sociology" className="w-full px-3 py-2 rounded-xl bg-[#091B32] border border-[#234361] text-[#F5F8FF]" />
          </div>
        </div>

        <div>
          <label className="font-bold text-[#A8B8CC] block mb-1">Biography (No personal phone/email)</label>
          <textarea rows={2} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-[#091B32] border border-[#234361] text-[#F5F8FF]" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-[#A8B8CC] block mb-1">Profile Visibility</label>
            <select value={privacy.visibility} onChange={(e) => setPrivacy({ ...privacy, visibility: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#091B32] border border-[#234361] text-[#F5F8FF]">
              <option value="public">Public to Officers Space</option>
              <option value="followers">Followers Only</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-[#A8B8CC] block mb-1">Who Can Reply</label>
            <select value={privacy.whoCanReply} onChange={(e) => setPrivacy({ ...privacy, whoCanReply: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#091B32] border border-[#234361] text-[#F5F8FF]">
              <option value="everyone">Everyone</option>
              <option value="following">People I Follow</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          {(['likes', 'replies', 'mentions', 'followers', 'reposts'] as const).map((k) => (
            <label key={k} className="flex items-center gap-1.5 bg-[#122B49] px-3 py-1.5 rounded-xl border border-[#234361] cursor-pointer capitalize">
              <input type="checkbox" checked={Boolean(notif[k])} onChange={(e) => setNotif({ ...notif, [k]: e.target.checked })} />
              <span>Notify {k}</span>
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={saving || uploadingAvatar}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#168BEE] to-[#20C7E8] hover:brightness-110 disabled:opacity-60 text-white font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>

          {statusMsg && (
            <span
              role="status"
              className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                statusMsg.ok ? 'text-emerald-300' : 'text-rose-400'
              }`}
            >
              {statusMsg.ok ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <AlertCircle className="w-4 h-4" />
              )}
              <span>{statusMsg.text}</span>
            </span>
          )}
        </div>
      </form>

      {/* Safety & Appeal Section */}
      <div className="bg-[#0E2440] border border-[#234361] rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 font-bold text-sm text-[#F5F8FF]">
          <ShieldCheck className="w-4 h-4 text-[#20C7E8]" /> Safety, Account Standing & Appeals
        </div>
        <div className="text-[#A8B8CC]">
          Account Status: <strong className="text-[#F5F8FF] uppercase">{prof.accountStatus || 'active'}</strong> · Violations: <strong className="text-[#F5F8FF]">{prof.violationCount || 0}</strong>
        </div>
        <div className="flex gap-2">
          <input type="text" value={appealText} onChange={(e) => setAppealText(e.target.value)} placeholder="Submit an appeal or explanation to moderators..." className="flex-1 px-3 py-2 rounded-xl bg-[#091B32] border border-[#234361] text-[#F5F8FF]" />
          <button
            type="button"
            onClick={async () => {
              if (!appealText.trim()) return;
              await officersSpaceService.submitAppeal({ appealText: appealText.trim() });
              setAppealText('');
              alert('Appeal submitted for review.');
            }}
            className="px-4 py-2 rounded-xl bg-[#122B49] border border-[#234361] text-[#20C7E8] font-bold cursor-pointer"
          >
            Submit Appeal
          </button>
        </div>
      </div>
    </div>
  );
};
