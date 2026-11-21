import React, { useState } from 'react';
import {
  Sparkles,
  Upload,
  User,
  Shield,
  Check,
  AlertCircle,
  Eye,
  ArrowRight,
  X,
} from 'lucide-react';
import {
  DiscussionService,
  PublicAvatar,
  PREDEFINED_AVATARS,
} from '../../../services/discussionService';

interface AvatarOnboardingModalProps {
  isOpen: boolean;
  onComplete: (avatar: PublicAvatar) => void;
}

export const AvatarOnboardingModal: React.FC<AvatarOnboardingModalProps> = ({
  isOpen,
  onComplete,
}) => {
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('UPSC CSE Aspirant | Dedicated to deep academic mastery and peer learning.');
  const [category, setCategory] = useState<PublicAvatar['category']>('UPSC CSE');
  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState(PREDEFINED_AVATARS[0].url);
  const [customAvatarPreview, setCustomAvatarPreview] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  if (!isOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 2 * 1024 * 1024) {
        setErrorMsg('Image size should be less than 2MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setCustomAvatarPreview(event.target.result as string);
          setSelectedAvatarUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUsernameChange = (val: string) => {
    // Force lowercase alphanumeric and underscore
    const cleaned = val.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
    setUsername(cleaned);
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setErrorMsg('Please enter a display name.');
      return;
    }
    if (!username.trim()) {
      setErrorMsg('Please choose a public username.');
      return;
    }
    if (username.length < 3) {
      setErrorMsg('Username must be at least 3 characters long.');
      return;
    }

    const fullUsername = `@${username.replace(/^@/, '')}`;
    if (DiscussionService.isUsernameTaken(fullUsername)) {
      setErrorMsg('This username is already taken. Please choose another.');
      return;
    }

    const newAvatar: PublicAvatar = {
      id: `avatar_${Date.now()}`,
      displayName: displayName.trim(),
      username: fullUsername,
      avatarUrl: customAvatarPreview || selectedAvatarUrl,
      bio: bio.trim(),
      category,
      joinedDate: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      followersCount: 0,
      followingCount: 0,
      discussionsCount: 0,
      repliesCount: 0,
    };

    DiscussionService.savePublicAvatar(newAvatar);
    onComplete(newAvatar);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-white rounded-3xl border border-[#E8EBF0] shadow-2xl overflow-hidden my-8 animate-in zoom-in-95 duration-200">
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-[#257AF3] via-[#3B82F6] to-[#7046DC] p-6 text-white relative">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-white text-[11px] font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>All-India Academic Community</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Create Your Public Avatar
          </h2>
          <p className="text-xs sm:text-sm text-blue-100 mt-1 font-medium leading-relaxed">
            Choose how you want to appear to fellow aspirants across India.
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* 1. Profile Picture Choice */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-[#191919] uppercase tracking-wider">
              1. Profile Picture
            </label>
            <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-[#FAFCFF] border border-[#E8EBF0]">
              <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-[#257AF3] shadow-md shrink-0">
                <img
                  src={customAvatarPreview || selectedAvatarUrl}
                  alt="Avatar preview"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 space-y-2 text-center sm:text-left">
                <p className="text-xs text-[#858A91]">
                  Pick a predefined illustration or upload your own avatar picture (Max 2MB).
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                  {PREDEFINED_AVATARS.map((av) => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => {
                        setSelectedAvatarUrl(av.url);
                        setCustomAvatarPreview(null);
                      }}
                      className={`w-9 h-9 rounded-xl overflow-hidden border-2 transition-transform hover:scale-105 cursor-pointer ${
                        selectedAvatarUrl === av.url && !customAvatarPreview
                          ? 'border-[#257AF3] ring-2 ring-[#257AF3]/30 scale-105'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                      title={av.label}
                    >
                      <img src={av.url} alt={av.label} className="w-full h-full object-cover" />
                    </button>
                  ))}

                  <label className="px-3 py-1.5 rounded-xl border border-[#D0E1FD] bg-[#E7EFFC] hover:bg-[#D9E7FD] text-[#257AF3] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageUpload}
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Display Name & 3. Public Username */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#191919]">
                Display Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Ananya Deshmukh"
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-[#E8EBF0] bg-white text-[#191919] placeholder-[#858A91] focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#191919]">
                Public Username <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#858A91]">
                  @
                </span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => handleUsernameChange(e.target.value)}
                  placeholder="politylearner27"
                  className="w-full text-xs sm:text-sm pl-8 pr-3.5 py-2.5 rounded-xl border border-[#E8EBF0] bg-white text-[#191919] placeholder-[#858A91] focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3] font-mono"
                />
              </div>
            </div>
          </div>

          {/* 4. About Me */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#191919]">
              About Me <span className="text-[#858A91] font-normal">(Optional short bio)</span>
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="e.g. UPSC Aspirant | Interested in Governance, PSIR & Constitutional Law."
              className="w-full text-xs sm:text-sm p-3 rounded-xl border border-[#E8EBF0] bg-white text-[#191919] placeholder-[#858A91] focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3] resize-none"
            />
          </div>

          {/* 5. Preparation Category */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#191919]">
              Preparation Category
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  'UPSC CSE',
                  'State PSC',
                  'Other competitive examinations',
                  'General Learner',
                ] as const
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer ${
                    category === cat
                      ? 'border-[#257AF3] bg-[#E7EFFC] text-[#257AF3] shadow-2xs'
                      : 'border-[#E8EBF0] bg-white text-[#858A91] hover:border-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Live Profile Preview Pill */}
          {isPreviewMode && (
            <div className="p-4 rounded-2xl bg-[#EFF6E9] border border-[#CDE5BA] space-y-2 animate-in fade-in">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#79B44B] flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>Live Card Preview</span>
              </span>
              <div className="flex items-center gap-3">
                <img
                  src={customAvatarPreview || selectedAvatarUrl}
                  alt="avatar"
                  className="w-12 h-12 rounded-xl object-cover border border-[#CDE5BA]"
                />
                <div>
                  <h4 className="text-sm font-bold text-[#191919]">{displayName || 'Your Name'}</h4>
                  <p className="text-xs font-mono text-[#257AF3]">@{username || 'username'}</p>
                  <p className="text-[11px] text-[#858A91] mt-0.5">{category}</p>
                </div>
              </div>
            </div>
          )}

          {/* Mandatory Privacy Notice */}
          <div className="p-3.5 rounded-2xl bg-[#FAFCFF] border border-[#E8EBF0] text-[11px] text-[#858A91] flex items-start gap-2.5 leading-relaxed">
            <Shield className="w-4 h-4 text-[#257AF3] shrink-0 mt-0.5" />
            <p>
              <strong className="text-[#191919]">Privacy Guarantee:</strong> Your public avatar is completely separate from your private Notutorr account. Your email address, phone number, login credentials, and personal student records will never appear on your public profile.
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-2 border-t border-[#E8EBF0]">
            <button
              type="button"
              onClick={() => setIsPreviewMode(!isPreviewMode)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-[#858A91] hover:text-[#191919] hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{isPreviewMode ? 'Hide Preview' : 'Preview Profile'}</span>
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#257AF3] hover:bg-blue-600 text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
            >
              <span>Create Avatar &amp; Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
