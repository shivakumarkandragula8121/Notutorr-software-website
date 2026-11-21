import React, { useState } from 'react';
import {
  X,
  Upload,
  Check,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import {
  DiscussionService,
  PublicAvatar,
  PREDEFINED_AVATARS,
} from '../../../services/discussionService';

interface EditAvatarModalProps {
  isOpen: boolean;
  onClose: () => void;
  avatar: PublicAvatar;
  onSaved: (updated: PublicAvatar) => void;
}

export const EditAvatarModal: React.FC<EditAvatarModalProps> = ({
  isOpen,
  onClose,
  avatar,
  onSaved,
}) => {
  const [displayName, setDisplayName] = useState(avatar.displayName);
  const [username, setUsername] = useState(avatar.username.replace(/^@/, ''));
  const [bio, setBio] = useState(avatar.bio || '');
  const [category, setCategory] = useState<PublicAvatar['category']>(avatar.category);
  const [targetYear, setTargetYear] = useState(avatar.targetYear || '2027');
  const [optionalSubject, setOptionalSubject] = useState(avatar.optionalSubject || '');
  const [avatarUrl, setAvatarUrl] = useState(avatar.avatarUrl);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
          setAvatarUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setErrorMsg('Display name is required.');
      return;
    }
    const cleanUsername = username.trim().toLowerCase().replace(/^@/, '');
    if (!cleanUsername || cleanUsername.length < 3) {
      setErrorMsg('Username must be at least 3 characters.');
      return;
    }

    const fullUsername = `@${cleanUsername}`;
    if (DiscussionService.isUsernameTaken(fullUsername, avatar.id)) {
      setErrorMsg('This username is already taken by another aspirant.');
      return;
    }

    const updated: PublicAvatar = {
      ...avatar,
      displayName: displayName.trim(),
      username: fullUsername,
      avatarUrl,
      bio: bio.trim(),
      category,
      targetYear,
      optionalSubject: optionalSubject.trim() || undefined,
    };

    DiscussionService.savePublicAvatar(updated);
    onSaved(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-3xl border border-[#E8EBF0] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-5 border-b border-[#E8EBF0] flex items-center justify-between bg-[#FAFCFF]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#E7EFFC] text-[#257AF3] flex items-center justify-center font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#191919]">Edit Public Avatar</h3>
              <p className="text-[11px] text-[#858A91]">Update your public academic persona</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#858A91] hover:text-[#191919] hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-5">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Avatar Picture Picker */}
          <div className="flex items-center gap-4">
            <img
              src={avatarUrl}
              alt={displayName}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-[#257AF3] shadow-xs shrink-0"
            />
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#191919]">Change Avatar Picture</span>
              <div className="flex items-center gap-2">
                {PREDEFINED_AVATARS.slice(0, 4).map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setAvatarUrl(av.url)}
                    className="w-7 h-7 rounded-lg overflow-hidden border hover:border-[#257AF3] transition-colors"
                  >
                    <img src={av.url} alt={av.label} className="w-full h-full object-cover" />
                  </button>
                ))}
                <label className="px-2.5 py-1 rounded-lg border border-[#D0E1FD] bg-[#E7EFFC] text-[#257AF3] text-[11px] font-bold cursor-pointer hover:bg-[#D9E7FD] flex items-center gap-1">
                  <Upload className="w-3 h-3" />
                  <span>Custom</span>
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

          {/* Display Name & Username */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#191919]">Display Name</label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-[#E8EBF0] focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3]"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#191919]">Username</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#858A91]">
                  @
                </span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                  className="w-full text-xs pl-7 pr-3 py-2 rounded-xl border border-[#E8EBF0] font-mono focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3]"
                />
              </div>
            </div>
          </div>

          {/* Bio */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-[#191919]">About Me</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full text-xs p-3 rounded-xl border border-[#E8EBF0] focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3] resize-none"
            />
          </div>

          {/* Optional Subject & Target Year */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#191919]">Optional Subject</label>
              <input
                type="text"
                value={optionalSubject}
                onChange={(e) => setOptionalSubject(e.target.value)}
                placeholder="e.g. Geography, PSIR, Sociology"
                className="w-full text-xs px-3 py-2 rounded-xl border border-[#E8EBF0] focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3]"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#191919]">Target Year</label>
              <select
                value={targetYear}
                onChange={(e) => setTargetYear(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-[#E8EBF0] bg-white focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3]"
              >
                <option value="2026">UPSC CSE 2026</option>
                <option value="2027">UPSC CSE 2027</option>
                <option value="2028">UPSC CSE 2028</option>
              </select>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E8EBF0]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#858A91] hover:text-[#191919] hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#257AF3] hover:bg-blue-600 text-white font-bold text-xs shadow-md transition-all active:scale-95 flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
